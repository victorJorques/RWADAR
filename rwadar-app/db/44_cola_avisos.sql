-- =====================================================================
-- RWAdar · 44 · cola de avisos: uno cada 2 horas, con el reloj de la base
-- ---------------------------------------------------------------------
-- Orden de Víctor del 07/12/2026: «que dividas todo lo que salga en el día
-- para que cada 2 horas salga una notificación» y, el 08/12, «quiero cada
-- 2 horas le salte notificación a la gente en el móvil», con el reloj en
-- Supabase («Sí, pásalo a Supabase»): el de GitHub llegaba con 10-13 h de
-- retraso y el 07/12 no soltó ninguno.
--
-- «Avisar novedad» (acción `encolar`) deja los avisos RETENIDOS con clave
-- `cola:…`. Esta función publica el más antiguo a las 10:00, 12:00, 14:00,
-- 16:00, 18:00, 20:00 y 22:00 de España (orden de Víctor del 08/12/2026:
-- «Última noticia del día que se lanza a las 10… de la noche»; hasta ese
-- día salían a las 9, 11, 13, 15, 17, 19 y 21), si:
--   · el último anuncio publicado (de cualquier tipo) salió hace 1 h 55 min
--     o más (un aviso urgente con `anunciar` corre el turno al siguiente);
--   · el aviso es DE HOY (entró en la cola hoy, día de España). Cada día
--     empieza con lo de ese día (Víctor, 08/12/2026: «si los de ayer se
--     pasaron, pues ya están pasados… empieza a partir de hoy»): una cola
--     atrasada ya no retrasa las noticias del día. Lo que no cupo ayer solo
--     puede salir a las 10 y a las 12, y solo mientras no haya nada de hoy
--     esperando; desde las 14 h, lo de ayer ya no sale (se queda retenido).
--     Hasta el 08/12 valía cualquier aviso con menos de 48 h y la cola llegó
--     a ir con día y medio de retraso.
-- Publicar es lo mismo que «publicar-retenido» (publicar_anuncio): la app
-- lo ve al momento y el push, la web y el correo salen con procesar(), el
-- reloj de envío de la 30 (cada 5 min). Los retenidos de ofertas
-- (`ofertas:…`) no son de la cola.
--
-- Esquema propio (rwadar_cola), para que el reloj no cuente como reloj de
-- envío de la 30: los scripts de encender, apagar y verificar de la 30
-- miran los relojes que llaman a `rwadar_novedades.` y no lo tocan.
-- Apagarlo: select cron.unschedule('rwadar-cola-avisos'); los avisos se
-- quedan retenidos. Volver a encenderlo: aplicar-44 otra vez.
--
-- Se aplica con «Avisos a registrados (base)» (ensayo-44, aplicar-44,
-- verificar-44). Se puede repetir. Comprobación: 44_cola_avisos_verificar.sql.
-- =====================================================================
begin;

do $requisitos$
begin
  if to_regclass('rwadar_novedades.anuncios') is null
     or to_regprocedure('rwadar_novedades.publicar_anuncio(bigint)') is null then
    raise exception using errcode = '55000', message = 'RWAdar 44: falta la 30 (anuncios y publicar_anuncio)';
  end if;
  if to_regclass('cron.job') is null or to_regprocedure('cron.schedule(text,text,text)') is null then
    raise exception using errcode = '55000', message = 'RWAdar 44: falta pg_cron';
  end if;
end
$requisitos$;

create schema if not exists rwadar_cola;
revoke all on schema rwadar_cola from public;

-- Suelta el siguiente aviso de la cola si toca. Devuelve qué hizo, en llano.
-- p_ahora solo para las pruebas (null = ahora).
create or replace function rwadar_cola.soltar(p_ahora timestamptz default null)
returns text
language plpgsql security definer set search_path = ''
as $funcion$
declare
  v_ahora timestamptz := coalesce(p_ahora, now());
  v_hora integer := extract(hour from v_ahora at time zone 'Europe/Madrid')::integer;
  v_hoy date := (v_ahora at time zone 'Europe/Madrid')::date;
  v_ultimo timestamptz;
  v_id bigint;
begin
  -- Dos llamadas a la vez no sueltan dos avisos.
  perform pg_advisory_xact_lock(hashtext('rwadar-cola-avisos'));

  if v_hora not in (10, 12, 14, 16, 18, 20, 22) then
    return format('No es hora de aviso (%s h en España): salen a las 10, 12, 14, 16, 18, 20 y 22.', v_hora);
  end if;

  select max(a.publicado_el) into v_ultimo
    from rwadar_novedades.anuncios a
   where a.estado = 'publicado';
  if v_ultimo is not null and v_ultimo > v_ahora - interval '115 minutes' then
    return format('El último aviso salió a las %s: este turno se salta.',
                  to_char(v_ultimo at time zone 'Europe/Madrid', 'HH24:MI'));
  end if;

  -- Primero lo de hoy (día de España), en el orden en que entró.
  select a.id into v_id
    from rwadar_novedades.anuncios a
   where a.estado = 'retenido' and a.clave like 'cola:%'
     and a.tipo in ('novedad', 'actualizacion')
     and (a.creado_el at time zone 'Europe/Madrid')::date = v_hoy
   order by a.creado_el, a.id
   limit 1
   for update skip locked;
  if v_id is not null then
    perform rwadar_novedades.publicar_anuncio(v_id);
    return format('Anuncio %s publicado desde la cola.', v_id);
  end if;

  -- Sin nada de hoy: a las 10 y a las 12 sale lo que no cupo ayer. Después,
  -- lo de ayer ya está pasado.
  if v_hora in (10, 12) then
    select a.id into v_id
      from rwadar_novedades.anuncios a
     where a.estado = 'retenido' and a.clave like 'cola:%'
       and a.tipo in ('novedad', 'actualizacion')
       and (a.creado_el at time zone 'Europe/Madrid')::date = v_hoy - 1
     order by a.creado_el, a.id
     limit 1
     for update skip locked;
    if v_id is not null then
      perform rwadar_novedades.publicar_anuncio(v_id);
      return format('Anuncio %s publicado desde la cola (quedó de ayer).', v_id);
    end if;
  end if;
  return 'La cola está vacía.';
end
$funcion$;

revoke all on function rwadar_cola.soltar(timestamptz) from public;
do $privilegios$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function rwadar_cola.soltar(timestamptz) from anon';
    execute 'revoke all on schema rwadar_cola from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function rwadar_cola.soltar(timestamptz) from authenticated';
    execute 'revoke all on schema rwadar_cola from authenticated';
  end if;
end
$privilegios$;

-- El reloj: a cada hora en punto (UTC); la función decide si es hora de
-- aviso en España, así vale igual en invierno y en verano.
select cron.unschedule(jobname) from cron.job where jobname = 'rwadar-cola-avisos';
select cron.schedule('rwadar-cola-avisos', '0 * * * *', 'select rwadar_cola.soltar()');

commit;
