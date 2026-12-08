-- =====================================================================
-- RWAdar · 45 · comprobar que el día del catálogo es el de España (solo lee)
-- ---------------------------------------------------------------------
-- Lee cómo han quedado las 4 vistas, las 14 políticas y la función del
-- anuncio de ofertas: ninguna puede seguir contando el día con current_date
-- y todas tienen que contarlo con Europe/Madrid. Mira también que las vistas
-- siguen siendo security_invoker, que anon y authenticated siguen leyendo lo
-- mismo que antes y que la base sabe cuándo cambia el día en España (en
-- invierno y en verano). Termina en rollback: no cambia nada.
-- =====================================================================
begin transaction read only;

do $verificar$
declare
  r record;
  v_mal text[] := '{}';
  v_vistas integer := 0;
  v_politicas integer := 0;
  v_funcion text;
  v_hoy date := (now() at time zone 'Europe/Madrid')::date;
begin
  -- Las vistas: las dos que escogen el lote y las dos que leen los clientes.
  for r in
    select c.oid::regclass::text as nombre, pg_get_viewdef(c.oid) as definicion,
           coalesce(c.reloptions::text, '') as opciones
      from pg_class c
     where c.relkind = 'v'
       and c.oid in (to_regclass('rwadar_catalogo.revision_publicable'), to_regclass('rwadar_catalogo.revision_publicable_v2'),
                     to_regclass('public.catalogo_ofertas_publicas'), to_regclass('public.catalogo_ofertas_publicas_v2'))
  loop
    v_vistas := v_vistas + 1;
    if r.definicion ~* 'current_date' then
      v_mal := v_mal || (r.nombre || ' sigue con current_date')::text;
    end if;
    if r.definicion !~ 'Europe/Madrid' then
      v_mal := v_mal || (r.nombre || ' no cuenta el día con Europe/Madrid')::text;
    end if;
    if r.opciones !~ 'security_invoker=(true|on)' then
      v_mal := v_mal || (r.nombre || ' ha dejado de ser security_invoker')::text;
    end if;
  end loop;
  if v_vistas <> 4 then
    v_mal := v_mal || ('faltan vistas del catálogo: hay ' || v_vistas || ' de 4')::text;
  end if;
  -- Las dos vistas públicas se siguen pudiendo leer sin cuenta y con cuenta.
  for r in
    select v.vista, q.rol
      from (values ('public.catalogo_ofertas_publicas'), ('public.catalogo_ofertas_publicas_v2'),
                   ('rwadar_catalogo.revision_publicable_v2')) v(vista)
     cross join (values ('anon'), ('authenticated')) q(rol)
     where to_regclass(v.vista) is not null and exists (select 1 from pg_roles where rolname = q.rol)
  loop
    if not has_table_privilege(r.rol, r.vista, 'select') then
      v_mal := v_mal || (r.rol || ' ya no puede leer ' || r.vista)::text;
    end if;
  end loop;

  -- Las políticas: 7 de V2 y 7 de V1, de lectura, para anon y authenticated.
  for r in
    select p.policyname as nombre, p.tablename as tabla, coalesce(p.qual, '') as condicion, p.cmd, p.permissive,
           p.roles::text[] as roles
      from pg_policies p
     where p.schemaname = 'rwadar_catalogo'
       and (p.policyname ~ '_publicada_v2$' or p.policyname ~ '_de_revision_vigente$'
            or p.policyname = 'revisiones_aprobadas_vigentes')
  loop
    v_politicas := v_politicas + 1;
    if r.condicion ~* 'current_date' then
      v_mal := v_mal || ('la política ' || r.nombre || ' sigue con current_date')::text;
    end if;
    if r.condicion !~ 'Europe/Madrid' then
      v_mal := v_mal || ('la política ' || r.nombre || ' no cuenta el día con Europe/Madrid')::text;
    end if;
    if r.cmd <> 'SELECT' or r.permissive <> 'PERMISSIVE'
       or not (r.roles @> array['anon', 'authenticated'] and r.roles <@ array['anon', 'authenticated']) then
      v_mal := v_mal || ('la política ' || r.nombre || ' ya no es de lectura para anon y authenticated')::text;
    end if;
  end loop;
  if v_politicas <> 14 then
    v_mal := v_mal || ('faltan políticas del catálogo: hay ' || v_politicas || ' de 14')::text;
  end if;

  -- La función del anuncio de ofertas nuevas: la clave del día, en España.
  if to_regprocedure('rwadar_novedades.avisar_ofertas_nuevas()') is null then
    v_mal := v_mal || 'falta rwadar_novedades.avisar_ofertas_nuevas()'::text;
  else
    v_funcion := pg_get_functiondef('rwadar_novedades.avisar_ofertas_nuevas()'::regprocedure);
    if v_funcion ~* 'current_date' then
      v_mal := v_mal || 'avisar_ofertas_nuevas sigue con current_date'::text;
    end if;
    if position('''ofertas:'' || to_char((now() at time zone ''Europe/Madrid'')::date, ''YYYY-MM-DD'')' in v_funcion) = 0 then
      v_mal := v_mal || 'avisar_ofertas_nuevas no fecha la clave con el día de España'::text;
    end if;
    if not exists (select 1 from pg_proc f
                    where f.oid = 'rwadar_novedades.avisar_ofertas_nuevas()'::regprocedure and f.prosecdef
                      and coalesce(f.proconfig && array['search_path=""', 'search_path='], false)) then
      v_mal := v_mal || 'avisar_ofertas_nuevas debe seguir siendo security definer con search_path vacío'::text;
    end if;
  end if;

  -- La base sabe cuándo cambia el día en España: 23:00 UTC en invierno y 22:00 UTC en verano.
  if (timestamptz '2026-12-10 22:59:59+00' at time zone 'Europe/Madrid')::date <> date '2026-12-10'
     or (timestamptz '2026-12-10 23:00:00+00' at time zone 'Europe/Madrid')::date <> date '2026-12-11'
     or (timestamptz '2026-07-10 21:59:59+00' at time zone 'Europe/Madrid')::date <> date '2026-07-10'
     or (timestamptz '2026-07-10 22:00:00+00' at time zone 'Europe/Madrid')::date <> date '2026-07-11'
     or (timestamptz '2026-03-28 23:00:00+00' at time zone 'Europe/Madrid')::date <> date '2026-03-29'
     or (timestamptz '2026-10-25 22:59:59+00' at time zone 'Europe/Madrid')::date <> date '2026-10-25' then
    v_mal := v_mal || 'la base no cambia de día a las 00:00 de España'::text;
  end if;

  if cardinality(v_mal) > 0 then
    raise exception '45 sin aplicar o distinta (aplicar-45): %', array_to_string(v_mal, ' | ');
  end if;
  raise notice 'RWAdar 45 OK: 4 vistas, 14 políticas y el anuncio de ofertas cuentan el día en España (Europe/Madrid); hoy es %.', v_hoy;
end
$verificar$;

-- Para verlo de un vistazo: el día en España, el día en UTC y qué lote se publica.
select (now() at time zone 'Europe/Madrid')::date as hoy_en_espana,
       (now() at time zone 'UTC')::date as hoy_en_utc,
       to_char(now() at time zone 'Europe/Madrid', 'HH24:MI') as hora_en_espana,
       (select verificado_el from rwadar_catalogo.revision_publicable_v2) as lote_publicado,
       (select verificado_el + vigencia_dias from rwadar_catalogo.revision_publicable_v2) as ultimo_dia_del_lote;

rollback;
