-- =====================================================================
-- RWAdar · «Avisar novedad» (lo ejecuta .github/workflows/avisar-novedad.yml)
-- ---------------------------------------------------------------------
-- Uso, siempre con orden expresa de Víctor:
--
--   psql "$SUPABASE_DB_URL" -X -v ON_ERROR_STOP=1 \
--     -v accion="$ACCION" -v tipo="$TIPO" -v titulo="$TITULO" \
--     -v texto="$TEXTO" -v enlace="$ENLACE" -v id="$ID" \
--     -f rwadar-app/db/anunciar.sql
--
-- accion = anunciar           → crea un anuncio `actualizacion` o `novedad`
--                               ya publicado (rwadar_novedades.anunciar).
-- accion = publicar-retenido  → publica el anuncio retenido `id`
--                               (rwadar_novedades.publicar_anuncio).
-- accion = encolar            → lo deja RETENIDO en la cola de avisos (clave
--                               `cola:…`): no se ve ni se envía hasta que
--                               el reloj de la base (44, rwadar_cola.soltar) lo
--                               publica, uno cada 2 horas (Víctor, 07/12/2026:
--                               «que cada 2 horas salga una notificación»). Es lo normal;
--                               `anunciar` queda para lo que no puede esperar.
--
-- Las entradas llegan como variables de psql y se usan SOLO como literales
-- (`:'variable'`, que psql escapa): nunca se pegan en el SQL. psql no
-- sustituye variables dentro de un bloque `do $…$`, así que pasan por una
-- tabla temporal. Una sola transacción: un fallo no deja nada.
--
-- El anuncio aparece en la app al momento; el correo y el push salen solo si
-- están encendidos (30_avisos_registrados_activar_*.sql) y solo a quien se
-- apuntó. La clave (tipo:fecha:huella) impide repetir el mismo aviso el
-- mismo día si el flujo se lanza dos veces.
--
-- La base rechaza (23514) un título o texto con «oportunidad», «rentabilidad»,
-- «garantiz…», %, «rendimiento», APY, APR, «sin riesgo», «exclusiv…», «últimas
-- plazas», «no te lo pierdas», «gana…» (al empezar palabra), «regalo», «bono»
-- (suelto), «descuento» o «autorizad…», sin distinguir mayúsculas: p. ej.,
-- «mejoras de rendimiento» no pasa; «la app va más rápida», sí. La validación
-- en bash del flujo solo mira las cuatro primeras: el resto lo para la base.
-- Los anuncios no se borran nunca: son la copia de lo enviado.
-- =====================================================================
\set ON_ERROR_STOP on
begin;

create temporary table avisar_entrada on commit drop as
  select :'accion'::text as accion,
         :'tipo'::text as tipo,
         :'titulo'::text as titulo,
         :'texto'::text as texto,
         :'enlace'::text as enlace,
         :'id'::text as id;

do $flujo$
declare
  e record;
  v_id bigint;
  v_n integer;
begin
  select * into e from pg_temp.avisar_entrada;
  if e.accion = 'anunciar' then
    v_id := rwadar_novedades.anunciar(
      e.tipo,
      e.tipo || ':' || to_char((now() at time zone 'Europe/Madrid')::date, 'YYYY-MM-DD') || ':'
        || left(md5(coalesce(e.titulo, '') || E'\n' || coalesce(e.texto, '') || E'\n'
                    || coalesce(e.enlace, '')), 12),
      e.titulo, e.texto, e.enlace);
    raise notice 'Anuncio % publicado. El correo y el push salen solo si están encendidos.', v_id;
  elsif e.accion = 'encolar' then
    -- Mismas reglas que anunciar() (tipo, clave única y las restricciones de
    -- la tabla: longitudes, enlace y palabras vetadas), pero retenido.
    if e.tipo is null or e.tipo not in ('actualizacion', 'novedad') then
      raise exception using errcode = '22023',
        message = 'tipo de anuncio no válido: solo actualizacion o novedad';
    end if;
    if exists (select 1 from rwadar_novedades.anuncios a
                where a.estado = 'retenido' and a.clave like 'cola:%'
                  and (a.creado_el at time zone 'Europe/Madrid')::date
                      >= (now() at time zone 'Europe/Madrid')::date - 1
                  and a.titulo = btrim(e.titulo) and a.texto = btrim(e.texto)
                  and a.enlace = btrim(e.enlace)) then
      raise exception using errcode = '23505',
        message = 'ese aviso ya está en la cola: no se repite';
    end if;
    insert into rwadar_novedades.anuncios (tipo, clave, estado, titulo, texto, enlace)
    values (e.tipo,
            'cola:' || e.tipo || ':' || to_char((now() at time zone 'Europe/Madrid')::date, 'YYYY-MM-DD') || ':'
              || left(md5(coalesce(e.titulo, '') || E'\n' || coalesce(e.texto, '') || E'\n'
                          || coalesce(e.enlace, '')), 12),
            'retenido', btrim(e.titulo), btrim(e.texto), btrim(e.enlace))
    on conflict (clave) do nothing
    returning id into v_id;
    if v_id is null then
      raise exception using errcode = '23505',
        message = 'ya existe un anuncio con esa clave: no se repite';
    end if;
    -- «Por salir» = los de hoy (día de España) que esperan, este incluido:
    -- es su puesto en la cola del día (encolar-avisos.mjs lo lee).
    raise notice 'Anuncio % en la cola (% por salir). Sale a las 8, 10, 12, 14, 16, 18, 20 o 22 h (uno cada 2 horas); lo que no salga hoy se retira a las 22 h.', v_id,
      (select count(*) from rwadar_novedades.anuncios a
        where a.estado = 'retenido' and a.clave like 'cola:%'
          and (a.creado_el at time zone 'Europe/Madrid')::date
              = (now() at time zone 'Europe/Madrid')::date);
  elsif e.accion = 'publicar-retenido' then
    if e.id is null or e.id !~ '^[1-9][0-9]{0,17}$' then
      raise exception using errcode = '22023', message = 'id de anuncio no válido';
    end if;
    if rwadar_novedades.publicar_anuncio(e.id::bigint) then
      raise notice 'Anuncio % publicado.', e.id;
    else
      raise notice 'El anuncio % ya estaba publicado: no cambia nada.', e.id;
    end if;
  elsif e.accion = 'vaciar-cola' then
    -- Retira de la cola los avisos que esperan, hasta ese id incluido (Víctor,
    -- 08/12/2026: «si los de ayer se pasaron, pues ya están pasados… quita
    -- los de la cola y empieza a partir de hoy»). No se borra nada: siguen
    -- guardados y retenidos, con la clave marcada (descartado:<id>:cola:…, el
    -- id para que retirar dos veces el mismo aviso no choque), y el reloj ya
    -- no los ve.
    if e.id is null or e.id !~ '^[1-9][0-9]{0,17}$' then
      raise exception using errcode = '22023', message = 'id de anuncio no válido';
    end if;
    update rwadar_novedades.anuncios a
       set clave = 'descartado:' || a.id || ':' || a.clave
     where a.estado = 'retenido' and a.clave like 'cola:%' and a.id <= e.id::bigint;
    get diagnostics v_n = row_count;
    raise notice '% aviso(s) retirado(s) de la cola (hasta el %). Quedan % por salir.', v_n, e.id,
      (select count(*) from rwadar_novedades.anuncios a
        where a.estado = 'retenido' and a.clave like 'cola:%'
          and (a.creado_el at time zone 'Europe/Madrid')::date
              = (now() at time zone 'Europe/Madrid')::date);
  else
    raise exception using errcode = '22023',
      message = 'acción no válida: encolar, anunciar, publicar-retenido o vaciar-cola';
  end if;
end
$flujo$;

-- Lo que queda, para el registro del flujo (sin datos personales).
select id, tipo, estado, titulo, enlace, creado_el, publicado_el
  from rwadar_novedades.anuncios
 order by id desc
 limit 3;

-- La cola de hoy (día de España), en el orden en que sale.
select id, titulo, creado_el
  from rwadar_novedades.anuncios
 where estado = 'retenido' and clave like 'cola:%'
   and (creado_el at time zone 'Europe/Madrid')::date = (now() at time zone 'Europe/Madrid')::date
 order by creado_el, id;

commit;
