-- RWAdar 42 · Medición de campañas: lo que se comparte (01/12/2026).
--
-- Petición de Víctor: «cuando se pone compartir en la de Hausera… que cuantifique también las entradas… las del
-- link… y las compartidas». Permiso expreso para tocar la base: «Tienes mi permiso para tocar lo que necesites».
--
-- Amplía la lista cerrada de la 40 (rwadar_medicion.detalle_valido) con dos cosas, sin tocar nada más:
--
--   1. Una acción nueva, «compartir»: alguien pulsa WhatsApp, Correo, Copiar enlace o «Más opciones» (el menú del
--      teléfono) en el botón Compartir de la ficha. Detalle: whatsapp, correo, enlace u otro.
--   2. Cuatro orígenes nuevos de la visita (ficha_vista): la persona llegó con un enlace compartido desde la ficha
--      (el enlace lleva ?via=whatsapp, correo, enlace u otro). Hasta ahora esas visitas se mezclaban con «directo».
--
-- Igual que en la 40: solo sumas por día. Ni quién comparte, ni con quién, ni IP, ni identificadores.
-- Idempotente (create or replace). Requiere la 40.

do $guarda42$
begin
  if to_regprocedure('rwadar_medicion.detalle_valido(text,text)') is null
     or to_regprocedure('public.medir_campana(text,text,text,text)') is null then
    raise exception '42: falta la medición de campañas (db/40).';
  end if;
end $guarda42$;

-- La lista cerrada: qué acciones existen y qué detalle admite cada una (la de la 40, más «compartir» y los
-- orígenes «compartido-…»).
create or replace function rwadar_medicion.detalle_valido(p_accion text, p_detalle text) returns boolean
language sql immutable security definer set search_path = '' as $f$
  select case
    when p_accion is null or p_detalle is null then false
    when p_accion in ('tarjeta_vista', 'tarjeta_abierta') then p_detalle = ''
    -- La visita a la página guarda cómo se llegó: desde el catálogo, con un
    -- enlace directo (sin página de origen), desde un buscador, desde redes
    -- sociales, desde otra web, desde la app o (42) con un enlace compartido
    -- desde la propia ficha y por dónde salió. Nunca la dirección de origen.
    when p_accion = 'ficha_vista' then p_detalle in ('', 'catalogo', 'directo', 'buscador', 'redes', 'otra-web', 'app',
      'compartido-whatsapp', 'compartido-correo', 'compartido-enlace', 'compartido-otro')
    when p_accion = 'lectura' then p_detalle in ('25', '50', '75', '100')
    when p_accion = 'tiempo' then p_detalle in ('15', '30', '60', '120')
    when p_accion = 'planta' then p_detalle ~ '^[a-z0-9]{1,3}$'
    when p_accion in ('documento', 'simulador', 'foto', 'guardar', 'clic_salida') then p_detalle ~ '^[a-z0-9-]{1,24}$'
    -- (42) El botón Compartir de la ficha: por dónde se compartió.
    when p_accion = 'compartir' then p_detalle in ('whatsapp', 'correo', 'enlace', 'otro')
    else false
  end
$f$;
revoke all on function rwadar_medicion.detalle_valido(text, text) from public, anon, authenticated;
