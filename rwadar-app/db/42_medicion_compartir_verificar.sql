-- RWAdar 42 · verificador (solo lee). Lanza una excepción si la lista cerrada no admite lo compartido o si la
-- función perdió sus garantías de la 40.
do $v$
declare
  v_def boolean; v_cfg text[];
begin
  if to_regprocedure('rwadar_medicion.detalle_valido(text,text)') is null then raise exception '42: falta detalle_valido'; end if;
  select prosecdef, proconfig into v_def, v_cfg from pg_proc where oid = to_regprocedure('rwadar_medicion.detalle_valido(text,text)');
  if not v_def then raise exception '42: detalle_valido no es security definer'; end if;
  if v_cfg is null or not ('search_path=""' = any (v_cfg)) then raise exception '42: detalle_valido sin search_path vacío'; end if;
  if has_function_privilege('anon', 'rwadar_medicion.detalle_valido(text,text)', 'execute')
     or has_function_privilege('authenticated', 'rwadar_medicion.detalle_valido(text,text)', 'execute')
     or has_function_privilege('public', 'rwadar_medicion.detalle_valido(text,text)', 'execute') then
    raise exception '42: detalle_valido abierta a clientes'; end if;

  -- Lo nuevo se admite.
  if not (rwadar_medicion.detalle_valido('compartir', 'whatsapp') and rwadar_medicion.detalle_valido('compartir', 'correo')
          and rwadar_medicion.detalle_valido('compartir', 'enlace') and rwadar_medicion.detalle_valido('compartir', 'otro')) then
    raise exception '42: «compartir» no se admite'; end if;
  if not (rwadar_medicion.detalle_valido('ficha_vista', 'compartido-whatsapp') and rwadar_medicion.detalle_valido('ficha_vista', 'compartido-correo')
          and rwadar_medicion.detalle_valido('ficha_vista', 'compartido-enlace') and rwadar_medicion.detalle_valido('ficha_vista', 'compartido-otro')) then
    raise exception '42: los orígenes «compartido-…» no se admiten'; end if;
  -- La lista sigue cerrada.
  if rwadar_medicion.detalle_valido('compartir', '') or rwadar_medicion.detalle_valido('compartir', 'telegram')
     or rwadar_medicion.detalle_valido('ficha_vista', 'compartido-telegram') or rwadar_medicion.detalle_valido('compra', '') then
    raise exception '42: la lista cerrada admite de más'; end if;
  -- Lo de la 40 sigue igual.
  if not (rwadar_medicion.detalle_valido('ficha_vista', 'directo') and rwadar_medicion.detalle_valido('clic_salida', 'barra')
          and rwadar_medicion.detalle_valido('lectura', '75')) then
    raise exception '42: se ha perdido algo de la 40'; end if;

  raise notice 'RWAdar 42 OK: la medición cuenta lo compartido (whatsapp, correo, enlace, otro) y las visitas que llegan por enlace compartido';
end
$v$;
