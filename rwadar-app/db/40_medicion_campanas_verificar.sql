-- RWAdar 40 · verificador. Lanza una excepción si algo no está como debe.
do $v$
declare
  v_t text; v_f text; v_acl text; v_def boolean; v_cfg text[];
begin
  -- Tablas, RLS y ningún permiso para los clientes.
  foreach v_t in array array['ajustes', 'campanas', 'recuentos'] loop
    if to_regclass('rwadar_medicion.' || v_t) is null then raise exception '40: falta rwadar_medicion.%', v_t; end if;
    if not (select relrowsecurity from pg_class where oid = ('rwadar_medicion.' || v_t)::regclass) then
      raise exception '40: rwadar_medicion.% sin RLS', v_t; end if;
    if has_table_privilege('anon', 'rwadar_medicion.' || v_t, 'select,insert,update,delete')
       or has_table_privilege('authenticated', 'rwadar_medicion.' || v_t, 'select,insert,update,delete') then
      raise exception '40: rwadar_medicion.% tiene permisos para clientes', v_t; end if;
  end loop;
  if has_schema_privilege('anon', 'rwadar_medicion', 'usage') or has_schema_privilege('authenticated', 'rwadar_medicion', 'usage') then
    raise exception '40: el esquema rwadar_medicion está abierto a clientes'; end if;
  if (select count(*) from rwadar_medicion.ajustes) <> 1 then raise exception '40: ajustes debe tener una fila'; end if;

  -- Funciones: security definer, search_path vacío y permisos exactos.
  foreach v_f in array array['public.medir_campana(text,text,text,text)', 'public.medicion_campana(text)',
      'public.campanas_medidas()', 'rwadar_medicion.hoy()', 'rwadar_medicion.detalle_valido(text,text)',
      'rwadar_medicion.limpiar()'] loop
    if to_regprocedure(v_f) is null then raise exception '40: falta %', v_f; end if;
    select prosecdef, proconfig into v_def, v_cfg from pg_proc where oid = to_regprocedure(v_f);
    if not v_def then raise exception '40: % no es security definer', v_f; end if;
    if v_cfg is null or not ('search_path=""' = any (v_cfg)) then raise exception '40: % sin search_path vacío', v_f; end if;
    if has_function_privilege('public', v_f, 'execute') then raise exception '40: % abierta a public', v_f; end if;
  end loop;
  if not has_function_privilege('anon', 'public.medir_campana(text,text,text,text)', 'execute') then
    raise exception '40: anon debe poder medir'; end if;
  if has_function_privilege('anon', 'public.medicion_campana(text)', 'execute')
     or has_function_privilege('anon', 'public.campanas_medidas()', 'execute') then
    raise exception '40: la lectura no puede estar abierta a anon'; end if;
  if not has_function_privilege('authenticated', 'public.medicion_campana(text)', 'execute') then
    raise exception '40: authenticated (administradores) debe poder leer'; end if;
  foreach v_f in array array['rwadar_medicion.hoy()', 'rwadar_medicion.detalle_valido(text,text)', 'rwadar_medicion.limpiar()'] loop
    if has_function_privilege('anon', v_f, 'execute') or has_function_privilege('authenticated', v_f, 'execute') then
      raise exception '40: % abierta a clientes', v_f; end if;
  end loop;
  -- La lectura pasa por es_admin.
  select pg_get_functiondef(to_regprocedure('public.medicion_campana(text)')) into v_acl;
  if position('es_admin()' in v_acl) = 0 then raise exception '40: medicion_campana no comprueba es_admin'; end if;

  raise notice 'RWAdar 40 OK: medición de campañas %; % campañas (% activas); solo sumas por día, sin datos personales',
    (select case when activa then 'ENCENDIDA' else 'apagada' end from rwadar_medicion.ajustes),
    (select count(*) from rwadar_medicion.campanas), (select count(*) from rwadar_medicion.campanas where activa);
end
$v$;
