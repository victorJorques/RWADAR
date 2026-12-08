-- =====================================================================
-- RWAdar · 45 · el día del catálogo es el día de España (Europe/Madrid)
-- ---------------------------------------------------------------------
-- Orden de Víctor del 08/12/2026: «el día del catálogo se queda en hora
-- universal, no en la de España… Sí, eso cámbialo, que sea a la misma hora
-- y así evitaremos problemas futuros».
--
-- Hasta hoy «hoy» era current_date, y la sesión de Supabase va en UTC: el
-- catálogo cambiaba de día a la 01:00 de España en invierno y a las 02:00 en
-- verano. Desde aquí «hoy» es
--     (now() at time zone 'Europe/Madrid')::date
-- en TODO lo vigente del catálogo público, y la web, la app y las
-- herramientas cuentan igual (rwadar-movil/lib/dia-espana.js): una ficha
-- «válida hasta el 10/12 incluido» deja de enseñar cifras a las 00:00 de
-- España del 11/12, en los tres sitios a la vez.
--
-- Qué cambia (solo esa expresión; ni una columna, opción, rol ni permiso):
--   1. Catálogo V2 (lo que leen la web y la app): las 7 políticas
--      *_publicada_v2, rwadar_catalogo.revision_publicable_v2 y
--      public.catalogo_ofertas_publicas_v2 (cifras_vigentes).
--   2. Catálogo V1 (los APK antiguos): las 7 políticas de revisión vigente,
--      rwadar_catalogo.revision_publicable y public.catalogo_ofertas_publicas.
--   3. La clave del anuncio de ofertas nuevas (`ofertas:AAAA-MM-DD`) de
--      rwadar_novedades.avisar_ofertas_nuevas(): el día de España.
--
-- Expresión en línea y no una función: las políticas y las vistas
-- (security_invoker) las evalúan anon y authenticated, y así no hace falta
-- dar ningún permiso nuevo. Las políticas se cambian con ALTER POLICY (no
-- toca roles ni orden) y las vistas con CREATE OR REPLACE VIEW (conserva
-- propietario y permisos), partiendo de su definición vigente:
--   · políticas V2 y revision_publicable_v2: 20261001150000_catalogo_siempre_disponible.sql
--   · catalogo_ofertas_publicas_v2 y revision_publicable: 20260930090621_catalogo_v2_colecciones.sql
--   · catalogo_ofertas_publicas: 20260930084133_ofertas_documentacion_publica.sql
--   · políticas V1: db/24_catalogo_publico_verificado.sql
--   · avisar_ofertas_nuevas: db/30_avisos_registrados.sql (que desde hoy
--     lleva la misma expresión; .github/relojes.test.mjs compara los cuerpos).
--
-- Fallo cerrado: antes de terminar, la propia migración comprueba contra la
-- base en la que corre que cada vista, política y función ha quedado igual
-- que estaba salvo esa expresión, con las mismas opciones, roles, dueño y
-- permisos. Si la base tuviera otra definición, falla y no cambia nada.
--
-- Se aplica con «Vigencia del catálogo (base)» (ensayo-45, aplicar-45,
-- verificar-45). Una sola transacción; se puede repetir. Comprobación:
-- 45_dia_espana_verificar.sql.
-- =====================================================================
begin;

do $requisitos$
declare
  v_falta text;
begin
  select string_agg(x.nombre, ', ') into v_falta
    from (values ('rwadar_catalogo.revisiones'), ('rwadar_catalogo.fuentes'), ('rwadar_catalogo.plataformas'),
                 ('rwadar_catalogo.plataforma_fuentes'), ('rwadar_catalogo.alertas'), ('rwadar_catalogo.alerta_fuentes'),
                 ('rwadar_catalogo.ofertas'), ('rwadar_catalogo.publicacion_v2'),
                 ('rwadar_catalogo.revision_publicable'), ('rwadar_catalogo.revision_publicable_v2'),
                 ('public.catalogo_ofertas_publicas'), ('public.catalogo_ofertas_publicas_v2'),
                 ('public.catalogo_publicacion')) x(nombre)
   where to_regclass(x.nombre) is null;
  if v_falta is not null then
    raise exception using errcode = '55000',
      message = 'RWAdar 45: falta el catálogo público (db/24 y las migraciones V2): ' || v_falta;
  end if;
  if (select count(*) from pg_policies
       where schemaname = 'rwadar_catalogo'
         and (policyname ~ '_publicada_v2$' or policyname ~ '_de_revision_vigente$'
              or policyname = 'revisiones_aprobadas_vigentes')) <> 14 then
    raise exception using errcode = '55000',
      message = 'RWAdar 45: no están las 14 políticas del catálogo (7 de V1 y 7 de V2)';
  end if;
  if to_regprocedure('rwadar_novedades.avisar_ofertas_nuevas()') is null then
    raise exception using errcode = '55000', message = 'RWAdar 45: falta la 30 (avisar_ofertas_nuevas)';
  end if;
  -- El servidor conoce la zona y sus cambios de hora.
  if (timestamptz '2026-12-10 22:59:59+00' at time zone 'Europe/Madrid')::date <> date '2026-12-10'
     or (timestamptz '2026-12-10 23:00:00+00' at time zone 'Europe/Madrid')::date <> date '2026-12-11'
     or (timestamptz '2026-07-10 21:59:59+00' at time zone 'Europe/Madrid')::date <> date '2026-07-10'
     or (timestamptz '2026-07-10 22:00:00+00' at time zone 'Europe/Madrid')::date <> date '2026-07-11' then
    raise exception using errcode = '55000', message = 'RWAdar 45: la base no conoce la zona Europe/Madrid';
  end if;
end
$requisitos$;

-- ---------------------------------------------------------------------
-- 0 · Foto de cómo está todo antes (para la comprobación del final)
-- ---------------------------------------------------------------------
create temp table rwadar45_antes on commit drop as
select 'vista'::text as tipo, c.oid::regclass::text as nombre,
       pg_get_viewdef(c.oid) as definicion,
       coalesce(c.reloptions::text, '') as opciones,
       c.relowner::regrole::text as dueno, coalesce(c.relacl::text, '') as permisos
  from pg_class c
 where c.oid in ('rwadar_catalogo.revision_publicable'::regclass, 'rwadar_catalogo.revision_publicable_v2'::regclass,
                 'public.catalogo_ofertas_publicas'::regclass, 'public.catalogo_ofertas_publicas_v2'::regclass)
union all
select 'politica', p.policyname || ' on ' || p.schemaname || '.' || p.tablename,
       coalesce(p.qual, ''), p.permissive || ' ' || p.cmd || ' ' || coalesce(p.with_check, ''),
       '', array_to_string(p.roles, ',')
  from pg_policies p
 where p.schemaname = 'rwadar_catalogo'
   and (p.policyname ~ '_publicada_v2$' or p.policyname ~ '_de_revision_vigente$'
        or p.policyname = 'revisiones_aprobadas_vigentes')
union all
select 'funcion', f.oid::regprocedure::text, f.prosrc,
       f.prosecdef::text || ' ' || coalesce(f.proconfig::text, '') || ' ' || f.provolatile::text,
       f.proowner::regrole::text, coalesce(f.proacl::text, '')
  from pg_proc f
 where f.oid = 'rwadar_novedades.avisar_ofertas_nuevas()'::regprocedure;

-- ---------------------------------------------------------------------
-- 1 · Catálogo V2: lo que leen la web y la app
-- ---------------------------------------------------------------------
-- Las 7 políticas que abren la revisión publicada (aprobada, de esquema 2 y
-- no futura). Igual que en «catálogo siempre disponible» salvo el día.
alter policy revisiones_publicada_v2 on rwadar_catalogo.revisiones
  using (estado = 'aprobada' and version_esquema = 2 and verificado_el <= (now() at time zone 'Europe/Madrid')::date
    and exists (select 1 from rwadar_catalogo.publicacion_v2 pub
                 where pub.revision_id = revisiones.id));
alter policy fuentes_de_revision_publicada_v2 on rwadar_catalogo.fuentes
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = fuentes.revision_id and r.estado = 'aprobada'
       and r.version_esquema = 2 and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and exists (select 1 from rwadar_catalogo.publicacion_v2 pub where pub.revision_id = r.id)));
alter policy plataformas_de_revision_publicada_v2 on rwadar_catalogo.plataformas
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = plataformas.revision_id and r.estado = 'aprobada'
       and r.version_esquema = 2 and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and exists (select 1 from rwadar_catalogo.publicacion_v2 pub where pub.revision_id = r.id)));
alter policy plataforma_fuentes_de_revision_publicada_v2 on rwadar_catalogo.plataforma_fuentes
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = plataforma_fuentes.revision_id and r.estado = 'aprobada'
       and r.version_esquema = 2 and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and exists (select 1 from rwadar_catalogo.publicacion_v2 pub where pub.revision_id = r.id)));
alter policy alertas_de_revision_publicada_v2 on rwadar_catalogo.alertas
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = alertas.revision_id and r.estado = 'aprobada'
       and r.version_esquema = 2 and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and exists (select 1 from rwadar_catalogo.publicacion_v2 pub where pub.revision_id = r.id)));
alter policy alerta_fuentes_de_revision_publicada_v2 on rwadar_catalogo.alerta_fuentes
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = alerta_fuentes.revision_id and r.estado = 'aprobada'
       and r.version_esquema = 2 and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and exists (select 1 from rwadar_catalogo.publicacion_v2 pub where pub.revision_id = r.id)));
alter policy ofertas_de_revision_publicada_v2 on rwadar_catalogo.ofertas
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = ofertas.revision_id and r.estado = 'aprobada'
       and r.version_esquema = 2 and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and exists (select 1 from rwadar_catalogo.publicacion_v2 pub where pub.revision_id = r.id)));

-- El lote publicable: aprobado, completo y no futuro (sin exigir vigencia).
create or replace view rwadar_catalogo.revision_publicable_v2 with (security_invoker = true) as
with candidatas as (
  select r.*
    from rwadar_catalogo.revisiones r
    join rwadar_catalogo.publicacion_v2 actual on actual.revision_id = r.id
   where r.version_esquema = 2 and r.estado = 'aprobada'
     and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
     and (select count(*) from rwadar_catalogo.plataformas p
           where p.revision_id = r.id) = r.plataformas_esperadas
     and (select count(*) from rwadar_catalogo.ofertas o
           where o.revision_id = r.id) = r.ofertas_esperadas
     and not exists (
       select 1 from jsonb_each_text(r.colecciones_esperadas) esperado
        where (select count(*) from rwadar_catalogo.ofertas o
                where o.revision_id = r.id and o.coleccion = esperado.key) <> esperado.value::integer)
     and not exists (
       select 1 from public.plataformas p
        where p.estado = 'en_radar'
          and not exists (
            select 1 from rwadar_catalogo.plataformas v
             where v.revision_id = r.id and v.plataforma_id = p.id))
     and not exists (
       select 1 from rwadar_catalogo.plataformas v
        join public.plataformas p on p.id = v.plataforma_id
       where v.revision_id = r.id
         and (p.estado <> 'en_radar'
           or v.fecha_canonica_conservada <> p.verificada_el
           or (select count(distinct pf.campo)
                 from rwadar_catalogo.plataforma_fuentes pf
                where pf.revision_id = v.revision_id
                  and pf.plataforma_id = v.plataforma_id) <> 3
           or not exists (
             select 1 from rwadar_catalogo.alertas a
              where a.revision_id = v.revision_id
                and a.plataforma_id = v.plataforma_id)
           or exists (
             select 1 from rwadar_catalogo.alertas a
              where a.revision_id = v.revision_id
                and a.plataforma_id = v.plataforma_id
                and not exists (
                  select 1 from rwadar_catalogo.alerta_fuentes af
                   where af.revision_id = a.revision_id
                     and af.plataforma_id = a.plataforma_id
                     and af.alerta_codigo = a.codigo))))
     and not exists (
       select 1 from rwadar_catalogo.fuentes f
        where f.revision_id = r.id and f.consultada_el <> r.verificado_el)
     and not exists (
       select 1 from rwadar_catalogo.ofertas o
        where o.revision_id = r.id
          and (o.documentacion is null or o.verificada_el > (now() at time zone 'Europe/Madrid')::date
            or o.verificada_el > r.verificado_el + r.vigencia_dias
            or o.vigencia_dias > r.vigencia_dias))
   order by r.verificado_el desc, r.creada_el desc
   limit 1
)
select * from candidatas;

-- La vista que piden la web y la app. cifras_vigentes: la oferta es de las
-- principales, su revisión es «actual» y hoy (día de España) está dentro de
-- su plazo, el último día incluido.
create or replace view public.catalogo_ofertas_publicas_v2 with (security_invoker = true) as
with ofertas_del_lote as (
  select o.*, rev.version_esquema,rev.plataformas_esperadas,rev.ofertas_esperadas,
         rev.colecciones_esperadas,rev.verificado_el as verificado_lote_el,
         rev.vigencia_dias as vigencia_lote_dias,
         (o.coleccion = 'principales' and o.estado_revision = 'actual'
           and o.verificada_el <= (now() at time zone 'Europe/Madrid')::date
           and (now() at time zone 'Europe/Madrid')::date <= o.verificada_el + o.vigencia_dias) as cifras_vigentes
    from rwadar_catalogo.revision_publicable_v2 rev
    join rwadar_catalogo.ofertas o on o.revision_id = rev.id
)
select o.revision_id, o.slug, o.tipo, o.titulo, o.plataforma_slug, o.plataforma_nombre,
       c.nombre as categoria, c.color, o.pais,
       case when o.cifras_vigentes then o.resumen
         else 'Condiciones pendientes de nueva revisión. Consulta la fuente oficial antes de tomar decisiones.' end as resumen,
       o.url, o.verificada_el, o.vigencia_dias, o.permanente,
       case when o.cifras_vigentes then o.disponible_es end as disponible_es,
       o.eu, o.fuera_ladrillo,
       case when o.cifras_vigentes then o.puntuacion end as puntuacion,
       case when o.cifras_vigentes then o.rentabilidad end as rentabilidad,
       case when o.cifras_vigentes then o.precio end as precio,
       case when o.cifras_vigentes then o.metricas
         else '[{"etiqueta":"Revisión","valor":"Cifras pendientes de nueva revisión"}]'::jsonb end as metricas,
       o.avisos, o.estado_revision, o.fuentes_actuales,
       o.patrocinada, o.documentacion, o.coleccion,
       o.version_esquema,o.plataformas_esperadas,o.ofertas_esperadas,
       o.colecciones_esperadas,o.verificado_lote_el,o.vigencia_lote_dias
  from ofertas_del_lote o
  join public.categorias c on c.slug = o.categoria_slug
 order by o.cifras_vigentes desc, o.plataforma_nombre, o.titulo;

-- ---------------------------------------------------------------------
-- 2 · Catálogo V1: lo que leen los APK antiguos
-- ---------------------------------------------------------------------
alter policy revisiones_aprobadas_vigentes on rwadar_catalogo.revisiones
  using (estado = 'aprobada'
    and verificado_el <= (now() at time zone 'Europe/Madrid')::date
    and (now() at time zone 'Europe/Madrid')::date <= verificado_el + vigencia_dias);
alter policy fuentes_de_revision_vigente on rwadar_catalogo.fuentes
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = revision_id and r.estado = 'aprobada'
       and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias));
alter policy plataformas_de_revision_vigente on rwadar_catalogo.plataformas
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = revision_id and r.estado = 'aprobada'
       and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias));
alter policy plataforma_fuentes_de_revision_vigente on rwadar_catalogo.plataforma_fuentes
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = revision_id and r.estado = 'aprobada'
       and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias));
alter policy alertas_de_revision_vigente on rwadar_catalogo.alertas
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = revision_id and r.estado = 'aprobada'
       and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias));
alter policy alerta_fuentes_de_revision_vigente on rwadar_catalogo.alerta_fuentes
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = revision_id and r.estado = 'aprobada'
       and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias));
alter policy ofertas_de_revision_vigente on rwadar_catalogo.ofertas
  using (exists (
    select 1 from rwadar_catalogo.revisiones r
     where r.id = revision_id and r.estado = 'aprobada'
       and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
       and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias));

create or replace view rwadar_catalogo.revision_publicable with (security_invoker = true) as
with candidatas as (
  select r.*
    from rwadar_catalogo.revisiones r
   where r.version_esquema = 1 and r.estado = 'aprobada'
     and r.verificado_el <= (now() at time zone 'Europe/Madrid')::date
     and (now() at time zone 'Europe/Madrid')::date <= r.verificado_el + r.vigencia_dias
     and (select count(*) from rwadar_catalogo.plataformas p
           where p.revision_id = r.id) = 26
     and (select count(*) from rwadar_catalogo.ofertas o
           where o.revision_id = r.id) = 28
     and not exists (
       select 1 from public.plataformas p
        where p.estado = 'en_radar'
          and not exists (
            select 1 from rwadar_catalogo.plataformas v
             where v.revision_id = r.id and v.plataforma_id = p.id))
     and not exists (
       select 1 from rwadar_catalogo.plataformas v
        join public.plataformas p on p.id = v.plataforma_id
       where v.revision_id = r.id
         and (p.estado <> 'en_radar'
           or v.fecha_canonica_conservada <> p.verificada_el
           or (select count(distinct pf.campo)
                 from rwadar_catalogo.plataforma_fuentes pf
                where pf.revision_id = v.revision_id
                  and pf.plataforma_id = v.plataforma_id) <> 3
           or not exists (
             select 1 from rwadar_catalogo.alertas a
              where a.revision_id = v.revision_id
                and a.plataforma_id = v.plataforma_id)
           or exists (
             select 1 from rwadar_catalogo.alertas a
              where a.revision_id = v.revision_id
                and a.plataforma_id = v.plataforma_id
                and not exists (
                  select 1 from rwadar_catalogo.alerta_fuentes af
                   where af.revision_id = a.revision_id
                     and af.plataforma_id = a.plataforma_id
                     and af.alerta_codigo = a.codigo))))
     and not exists (
       select 1 from rwadar_catalogo.fuentes f
        where f.revision_id = r.id and f.consultada_el <> r.verificado_el)
     and not exists (
       select 1 from rwadar_catalogo.ofertas o
        where o.revision_id = r.id
          and (o.verificada_el > (now() at time zone 'Europe/Madrid')::date
            or o.verificada_el > r.verificado_el + r.vigencia_dias
            or o.vigencia_dias > r.vigencia_dias))
   order by r.verificado_el desc, r.creada_el desc
   limit 1
)
select * from candidatas;

-- La vista vigente se escribió con «o.*» cuando la tabla aún no tenía la
-- columna coleccion (migración del 30/09/2026 de la documentación pública):
-- Postgres guardó la lista de columnas de entonces. Aquí va esa misma lista,
-- escrita, para que la vista quede exactamente igual salvo el día (con «o.*»
-- entraría además coleccion en la parte interna, y no se cambia nada más).
create or replace view public.catalogo_ofertas_publicas with (security_invoker = true) as
with ofertas_del_lote as (
  select o.revision_id, o.slug, o.tipo, o.titulo, o.plataforma_slug, o.plataforma_nombre,
         o.categoria_slug, o.pais, o.resumen, o.url, o.verificada_el, o.vigencia_dias,
         o.permanente, o.disponible_es, o.eu, o.fuera_ladrillo, o.puntuacion, o.rentabilidad,
         o.precio, o.metricas, o.avisos, o.estado_revision, o.fuentes_actuales, o.patrocinada,
         o.documentacion,
         (o.estado_revision = 'actual'
           and o.verificada_el <= (now() at time zone 'Europe/Madrid')::date
           and (now() at time zone 'Europe/Madrid')::date <= o.verificada_el + o.vigencia_dias) as cifras_vigentes
    from rwadar_catalogo.revision_publicable rev
    join rwadar_catalogo.ofertas o on o.revision_id = rev.id
)
select o.revision_id, o.slug, o.tipo, o.titulo, o.plataforma_slug, o.plataforma_nombre,
       c.nombre as categoria, c.color, o.pais,
       case when o.cifras_vigentes then o.resumen
         else 'Condiciones pendientes de nueva revisión. Consulta la fuente oficial antes de tomar decisiones.' end as resumen,
       o.url, o.verificada_el, o.vigencia_dias, o.permanente,
       case when o.cifras_vigentes then o.disponible_es end as disponible_es,
       o.eu, o.fuera_ladrillo,
       case when o.cifras_vigentes then o.puntuacion end as puntuacion,
       case when o.cifras_vigentes then o.rentabilidad end as rentabilidad,
       case when o.cifras_vigentes then o.precio end as precio,
       case when o.cifras_vigentes then o.metricas
         else '[{"etiqueta":"Revisión","valor":"Cifras pendientes de nueva revisión"}]'::jsonb end as metricas,
       o.avisos, o.estado_revision, o.fuentes_actuales,
       o.patrocinada, o.documentacion
  from ofertas_del_lote o
  join public.categorias c on c.slug = o.categoria_slug
 order by o.cifras_vigentes desc, o.plataforma_nombre, o.titulo;

-- ---------------------------------------------------------------------
-- 3 · El anuncio de ofertas nuevas: su clave lleva el día de España
-- ---------------------------------------------------------------------
-- El mismo cuerpo que db/30_avisos_registrados.sql (sección 4). Solo cambia
-- la fecha de la clave `ofertas:AAAA-MM-DD`: un lote aprobado a las 00:30 de
-- España ya es del día nuevo. CREATE OR REPLACE conserva dueño y permisos.
create or replace function rwadar_novedades.avisar_ofertas_nuevas()
returns trigger
language plpgsql security definer set search_path = ''
as $funcion$
declare
  v_anterior uuid;
  v_altas integer;
  v_automaticas boolean;
begin
  begin
    if new.estado::text <> 'aprobada' or old.estado::text = 'aprobada'
       or new.version_esquema <> 2 then
      return null;
    end if;
    select p.revision_id into v_anterior
      from rwadar_catalogo.publicacion_v2 p where p.unica;
    if v_anterior is null or v_anterior = new.id then
      return null;
    end if;
    -- Solo si esta aprobación pasa a ser la publicada (mismo orden que
    -- fijar_publicacion_v2); una revisión vieja reaprobada no se anuncia.
    if exists (select 1 from rwadar_catalogo.revisiones r
                where r.version_esquema = 2 and r.estado = 'aprobada' and r.id <> new.id
                  and (r.aprobada_el, r.creada_el, r.id) > (new.aprobada_el, new.creada_el, new.id)) then
      return null;
    end if;
    select count(*) into v_altas
      from (select o.slug from rwadar_catalogo.ofertas o where o.revision_id = new.id
            except
            select o.slug from rwadar_catalogo.ofertas o where o.revision_id = v_anterior) altas;
    if coalesce(v_altas, 0) = 0 then
      return null;
    end if;
    select c.ofertas_automaticas into v_automaticas
      from rwadar_novedades.configuracion c where c.unica;
    v_automaticas := coalesce(v_automaticas, false);

    -- Plantilla cerrada: no nombra productos ni emisores, sin «oportunidad»
    -- ni cifras económicas, con el aviso fijo y el riesgo delante.
    insert into rwadar_novedades.anuncios
      (tipo, clave, estado, titulo, texto, enlace, revision_id, publicado_el)
    values ('ofertas',
            'ofertas:' || to_char((now() at time zone 'Europe/Madrid')::date, 'YYYY-MM-DD'),
            case when v_automaticas then 'publicado' else 'retenido' end,
            case when v_altas = 1 then '1 ficha nueva en el radar de RWAdar'
                 else v_altas::text || ' fichas nuevas en el radar de RWAdar' end,
            'Información, no recomendación: aparecer en el radar no es un respaldo y puedes '
              || 'perder lo invertido. RWAdar no intermedia y nadie paga por aparecer en este '
              || 'aviso. Consulta en el radar qué ha entrado y con qué fuentes.',
            'https://rwadar.pages.dev/#emisiones',
            new.id,
            case when v_automaticas then now() end)
    on conflict (clave) do nothing;
  exception when others then
    raise warning 'rwadar_novedades: anuncio de ofertas no creado (sqlstate %)', sqlstate;
  end;
  return null;
end
$funcion$;

-- ---------------------------------------------------------------------
-- 4 · Fallo cerrado: nada ha cambiado salvo la expresión del día
-- ---------------------------------------------------------------------
do $comprobar$
declare
  -- Cómo escribe Postgres «hoy en España» al leer una definición (y la forma
  -- antigua, timezone(…), por si la versión la escribiera así).
  c_hoy constant text := '\(\(now\(\) AT TIME ZONE ''Europe/Madrid''::text\)\)::date|\(timezone\(''Europe/Madrid''::text, now\(\)\)\)::date';
  c_hoy_fuente constant text := '(now() at time zone ''Europe/Madrid'')::date';
  r record;
  v_mal text[] := '{}';
  v_vistos integer := 0;
begin
  for r in
    select a.tipo, a.nombre, a.definicion as antes, a.opciones as opciones_antes, a.dueno as dueno_antes,
           a.permisos as permisos_antes, d.definicion as despues, d.opciones, d.dueno, d.permisos
      from rwadar45_antes a
      left join (
        select 'vista'::text as tipo, c.oid::regclass::text as nombre, pg_get_viewdef(c.oid) as definicion,
               coalesce(c.reloptions::text, '') as opciones, c.relowner::regrole::text as dueno,
               coalesce(c.relacl::text, '') as permisos
          from pg_class c where c.relkind = 'v'
        union all
        select 'politica', p.policyname || ' on ' || p.schemaname || '.' || p.tablename, coalesce(p.qual, ''),
               p.permissive || ' ' || p.cmd || ' ' || coalesce(p.with_check, ''), '', array_to_string(p.roles, ',')
          from pg_policies p
        union all
        select 'funcion', f.oid::regprocedure::text, f.prosrc,
               f.prosecdef::text || ' ' || coalesce(f.proconfig::text, '') || ' ' || f.provolatile::text,
               f.proowner::regrole::text, coalesce(f.proacl::text, '')
          from pg_proc f where f.oid = 'rwadar_novedades.avisar_ofertas_nuevas()'::regprocedure
      ) d on d.tipo = a.tipo and d.nombre = a.nombre
  loop
    v_vistos := v_vistos + 1;
    if r.despues is null then
      v_mal := v_mal || (r.nombre || ': ha desaparecido');
    elsif r.opciones is distinct from r.opciones_antes or r.dueno is distinct from r.dueno_antes
          or r.permisos is distinct from r.permisos_antes then
      v_mal := v_mal || (r.nombre || ': cambian sus opciones, su dueño, sus roles o sus permisos');
    elsif r.tipo = 'funcion' then
      if replace(r.despues, c_hoy_fuente, 'current_date') is distinct from replace(r.antes, c_hoy_fuente, 'current_date')
         or replace(r.despues, c_hoy_fuente, '') ~* 'current_date' or position(c_hoy_fuente in r.despues) = 0 then
        v_mal := v_mal || (r.nombre || ': su cuerpo cambia en algo más que el día');
      end if;
    elsif regexp_replace(r.despues, c_hoy, 'CURRENT_DATE', 'g') is distinct from regexp_replace(r.antes, c_hoy, 'CURRENT_DATE', 'g') then
      v_mal := v_mal || (r.nombre || ': su definición cambia en algo más que el día (¿la base tenía otra?)');
    elsif r.despues ~* 'current_date' or r.despues !~ 'Europe/Madrid' then
      v_mal := v_mal || (r.nombre || ': sigue contando el día con current_date');
    end if;
  end loop;
  if v_vistos <> 19 then
    v_mal := v_mal || ('se esperaban 19 objetos (4 vistas, 14 políticas y 1 función) y hay ' || v_vistos);
  end if;
  if cardinality(v_mal) > 0 then
    raise exception using errcode = '55000',
      message = 'RWAdar 45: no se aplica. ' || array_to_string(v_mal, ' | ');
  end if;
end
$comprobar$;

notify pgrst, 'reload schema';

commit;
