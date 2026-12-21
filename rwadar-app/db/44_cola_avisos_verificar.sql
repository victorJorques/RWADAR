-- =====================================================================
-- RWAdar · 44 · verificación de la cola de avisos (solo lee)
-- ---------------------------------------------------------------------
-- La función rwadar_cola.soltar existe, es security definer con
-- search_path vacío y nadie de fuera la puede llamar; hay un solo reloj
-- rwadar-cola-avisos, a cada hora en punto, encendido, que la llama, y la
-- función cierra el día a las 22 h. Al final enseña la cola de hoy y los
-- últimos publicados.
-- =====================================================================
begin transaction read only;

do $verificar$
declare
  v_funcion record;
  v_relojes integer;
begin
  select p.prosecdef, p.proconfig into v_funcion
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'rwadar_cola' and p.proname = 'soltar'
     and pg_get_function_identity_arguments(p.oid) = 'p_ahora timestamp with time zone';
  if not found then
    raise exception '44: falta rwadar_cola.soltar(timestamptz) (aplicar-44)';
  end if;
  if not v_funcion.prosecdef
     or not coalesce(v_funcion.proconfig && array['search_path=""', 'search_path='], false) then
    raise exception '44: rwadar_cola.soltar debe ser security definer con search_path vacío';
  end if;
  if has_function_privilege('public', 'rwadar_cola.soltar(timestamptz)', 'execute')
     or (exists (select 1 from pg_roles where rolname = 'anon')
         and has_function_privilege('anon', 'rwadar_cola.soltar(timestamptz)', 'execute'))
     or (exists (select 1 from pg_roles where rolname = 'authenticated')
         and has_function_privilege('authenticated', 'rwadar_cola.soltar(timestamptz)', 'execute')) then
    raise exception '44: rwadar_cola.soltar no puede estar abierta a public, anon ni authenticated';
  end if;

  select count(*) into v_relojes from cron.job
   where jobname = 'rwadar-cola-avisos' or lower(coalesce(command, '')) like '%rwadar_cola.%';
  if v_relojes <> 1 or not exists (
       select 1 from cron.job
        where jobname = 'rwadar-cola-avisos' and schedule = '0 * * * *' and active
          and lower(btrim(command)) = 'select rwadar_cola.soltar()') then
    raise exception '44: debe haber un solo reloj rwadar-cola-avisos, a cada hora en punto y encendido';
  end if;
  -- Las horas de la función instalada son las de hoy (8 a 22, cada 2 horas).
  if position('(8, 10, 12, 14, 16, 18, 20, 22)' in pg_get_functiondef('rwadar_cola.soltar(timestamptz)'::regprocedure)) = 0 then
    raise exception '44: rwadar_cola.soltar no tiene las horas 8, 10, 12, 14, 16, 18, 20 y 22 (aplicar-44)';
  end if;
  -- Y el día se cierra a las 22 h: solo sale lo de hoy y lo que queda se retira
  -- (Víctor, 09/12/2026: «Después de las 10 no tiene que quedar ni una»).
  if position('v_hoy - 1' in pg_get_functiondef('rwadar_cola.soltar(timestamptz)'::regprocedure)) > 0
     or position('48 hours' in pg_get_functiondef('rwadar_cola.soltar(timestamptz)'::regprocedure)) > 0
     or position('if v_hora >= 22 then' in pg_get_functiondef('rwadar_cola.soltar(timestamptz)'::regprocedure)) = 0
     or position('''descartado:'' || a.id' in pg_get_functiondef('rwadar_cola.soltar(timestamptz)'::regprocedure)) = 0 then
    raise exception '44: rwadar_cola.soltar no tiene la regla «el día se cierra a las 22 h» (aplicar-44)';
  end if;
  raise notice 'RWAdar 44 OK: un aviso de la cola a las 8, 10, 12, 14, 16, 18, 20 y 22 h de España; solo lo de hoy, y a las 22 h se retira lo que quede.';
end
$verificar$;

-- La cola viva: solo lo de hoy (día de España); lo de otros días ya no sale.
select id, tipo, titulo, creado_el
  from rwadar_novedades.anuncios
 where estado = 'retenido' and clave like 'cola:%'
   and (creado_el at time zone 'Europe/Madrid')::date = (now() at time zone 'Europe/Madrid')::date
 order by creado_el, id;

-- Lo que sigue con clave cola: de otro día (debería ser 0: el reloj lo retira cada hora).
select count(*) as de_otros_dias
  from rwadar_novedades.anuncios
 where estado = 'retenido' and clave like 'cola:%'
   and (creado_el at time zone 'Europe/Madrid')::date < (now() at time zone 'Europe/Madrid')::date;

select id, tipo, titulo, publicado_el
  from rwadar_novedades.anuncios
 where estado = 'publicado'
 order by publicado_el desc
 limit 3;

rollback;
