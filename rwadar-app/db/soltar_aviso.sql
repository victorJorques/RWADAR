-- =====================================================================
-- RWAdar · «Soltar avisos» (lo ejecuta .github/workflows/soltar-avisos.yml)
-- ---------------------------------------------------------------------
-- Orden de Víctor del 07/12/2026: las novedades del día no salen todas de
-- golpe; se reparten y sale una notificación cada 2 horas. Los avisos se
-- guardan RETENIDOS en la cola («Avisar novedad», acción `encolar`, clave
-- `cola:…`) y este SQL publica el más antiguo si:
--
--   · es de día en España: de 09:00 a 21:59 (Europe/Madrid); de noche no
--     sale nada y la cola sigue a la mañana siguiente;
--   · el último anuncio publicado (de cualquier tipo, también los de
--     `anunciar` y los de ofertas) salió hace 1 h 55 min o más: el reloj
--     pasa cada 30 min y GitHub lo retrasa unos minutos, así que en la
--     práctica sale uno cada 2 horas;
--   · el aviso entró en la cola hace menos de 48 h: uno más viejo ya no es
--     «lo de hoy». Se queda retenido (no se ve ni se envía) y se dice aquí.
--
-- Publicarlo es lo mismo que «publicar-retenido»
-- (rwadar_novedades.publicar_anuncio): la app lo ve al momento y el push,
-- la web y el correo salen en la siguiente vuelta de procesar(). Los
-- retenidos de ofertas (clave `ofertas:…`) no son de la cola: no se tocan.
--
--   psql "$SUPABASE_DB_URL" -X -v ON_ERROR_STOP=1 -v ahora= -f rwadar-app/db/soltar_aviso.sql
--
-- `ahora` vacío = now(); las pruebas lo fijan para mirar el horario. Un
-- cerrojo de transacción impide que dos ejecuciones suelten dos a la vez.
-- =====================================================================
\set ON_ERROR_STOP on
begin;

create temporary table soltar_entrada on commit drop as
  select :'ahora'::text as ahora;

select pg_advisory_xact_lock(hashtext('rwadar-soltar-avisos'));

do $soltar$
declare
  v_ahora timestamptz;
  v_hora integer;
  v_ultimo timestamptz;
  v_id bigint;
  v_viejos integer;
begin
  select coalesce(nullif(btrim(s.ahora), '')::timestamptz, now()) into v_ahora
    from pg_temp.soltar_entrada s;
  v_hora := extract(hour from v_ahora at time zone 'Europe/Madrid')::integer;

  select count(*) into v_viejos
    from rwadar_novedades.anuncios a
   where a.estado = 'retenido' and a.clave like 'cola:%'
     and a.creado_el < v_ahora - interval '48 hours';
  if v_viejos > 0 then
    raise notice 'Hay % aviso(s) en la cola con más de 48 h: no salen (siguen retenidos).', v_viejos;
  end if;

  if v_hora < 9 or v_hora >= 22 then
    raise notice 'De noche en España (% h): no sale nada.', v_hora;
    return;
  end if;

  select max(a.publicado_el) into v_ultimo
    from rwadar_novedades.anuncios a
   where a.estado = 'publicado';
  if v_ultimo is not null and v_ultimo > v_ahora - interval '115 minutes' then
    raise notice 'El último aviso salió a las % (Madrid): el siguiente, a partir de las %.',
      to_char(v_ultimo at time zone 'Europe/Madrid', 'HH24:MI'),
      to_char((v_ultimo + interval '115 minutes') at time zone 'Europe/Madrid', 'HH24:MI');
    return;
  end if;

  select a.id into v_id
    from rwadar_novedades.anuncios a
   where a.estado = 'retenido' and a.clave like 'cola:%'
     and a.tipo in ('novedad', 'actualizacion')
     and a.creado_el >= v_ahora - interval '48 hours'
   order by a.id
   limit 1
   for update;
  if v_id is null then
    raise notice 'La cola está vacía: no sale nada.';
    return;
  end if;

  if rwadar_novedades.publicar_anuncio(v_id) then
    raise notice 'Anuncio % publicado desde la cola.', v_id;
  end if;
end
$soltar$;

-- Para el registro del flujo (sin datos personales): lo que queda en la cola
-- y los tres últimos publicados.
select id, tipo, estado, titulo, creado_el, publicado_el
  from rwadar_novedades.anuncios
 where estado = 'retenido' and clave like 'cola:%'
 order by id;
select id, tipo, titulo, publicado_el
  from rwadar_novedades.anuncios
 where estado = 'publicado'
 order by publicado_el desc
 limit 3;

commit;
