/* =====================================================================
   /api/medir y /api/acceso/medicion · medición de campañas
   ---------------------------------------------------------------------
   Encargo de la dirección (27/11/2026): medir de verdad cómo funciona una
   oferta presentada con una empresa (piloto A/B en la web y en la app) y
   cuánta gente pasa a su web. Base: migración 40
   (rwadar-app/db/40_medicion_campanas.sql), que nace apagada. Plan:
   docs/tareas/MEDICION-CAMPANAS-2026-11-27.md.

     POST /api/medir   {campana, variante, accion, detalle?}
       La página (navigator.sendBeacon, que manda text/plain) o la app (fetch
       con application/json) avisan de una acción. Sin sesión ni cookies; a
       Supabase solo va la clave publicable y la RPC medir_campana, que es la
       barrera de verdad y guarda solo sumas por día. Contesta siempre 204 sin
       cuerpo salvo a una petición mal formada (400/413) o de otro sitio
       (403): medir nunca rompe la página. Con «No rastrear» (DNT: 1) o Global
       Privacy Control (Sec-GPC: 1), con un robot evidente o por encima del
       cupo por visitante, contesta 204 y no cuenta.
     GET /api/acceso/medicion[?campana=…]
       Para el panel interno: con la sesión de la web y solo para
       administradores (la base lo comprueba con es_admin). Sin campaña, la
       lista de campañas; con campaña, sus sumas por día.

   El botón a la web de la empresa NO pasa por aquí: va directo a su enlace
   (con utm_content). Si este contador fallara, la persona llega igual.

   Autónomo (compilar.cjs lo mete en _worker.js en su propio ámbito): sin
   importaciones y solo exporta crearMedicionServidor.
   ===================================================================== */
const MAX_MEDIR = 1024;
const CAMPANA_M = /^[a-z0-9][a-z0-9-]{2,40}$/;
const VARIANTE_M = /^(web|app)-[a-z]$/;
const DETALLE_M = /^[a-z0-9-]{0,24}$/;
const ACCIONES_M = Object.freeze(['tarjeta_vista', 'tarjeta_abierta', 'ficha_vista', 'lectura', 'tiempo', 'simulador',
  'planta', 'foto', 'documento', 'guardar', 'clic_salida',
  // Migración 42 (01/12/2026): el botón Compartir de la ficha (whatsapp, correo, enlace u otro).
  'compartir']);
const ROBOT_M = /bot\b|bot\/|crawler|spider|slurp|preview|headless|lighthouse|pagespeed|curl\/|wget\/|python-requests|httpclient|go-http-client|axios\//i;

function falloMedir(mensaje, estado) { const e = new Error(mensaje); e.estadoMedir = estado; return e; }

async function cuerpoMedir(request) {
  const tipo = (request.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
  if (tipo !== 'application/json' && tipo !== 'text/plain') throw falloMedir('solicitud_invalida', 400);
  if (Number(request.headers.get('content-length')) > MAX_MEDIR) throw falloMedir('solicitud_excesiva', 413);
  const lector = request.body?.getReader();
  if (!lector) throw falloMedir('solicitud_invalida', 400);
  const trozos = []; let tamano = 0;
  try {
    while (true) {
      const parte = await lector.read(); if (parte.done) break;
      tamano += parte.value.byteLength;
      if (tamano > MAX_MEDIR) { await lector.cancel(); throw falloMedir('solicitud_excesiva', 413); }
      trozos.push(parte.value);
    }
  } finally { lector.releaseLock(); }
  const bytes = new Uint8Array(tamano); let en = 0;
  for (const t of trozos) { bytes.set(t, en); en += t.length; }
  let d;
  try { d = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); } catch { throw falloMedir('solicitud_invalida', 400); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw falloMedir('solicitud_invalida', 400);
  const claves = Object.keys(d).sort().join();
  if (claves !== 'accion,campana,variante' && claves !== 'accion,campana,detalle,variante') throw falloMedir('solicitud_invalida', 400);
  const detalle = d.detalle === undefined ? '' : d.detalle;
  if (typeof d.campana !== 'string' || !CAMPANA_M.test(d.campana) || typeof d.variante !== 'string' || !VARIANTE_M.test(d.variante)
    || !ACCIONES_M.includes(d.accion) || typeof detalle !== 'string' || !DETALLE_M.test(detalle)) throw falloMedir('solicitud_invalida', 400);
  return { p_campana: d.campana, p_variante: d.variante, p_accion: d.accion, p_detalle: detalle };
}

const SIN_CUERPO = Object.freeze({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff' });
const vacia = (estado = 204) => new Response(null, { status: estado, headers: SIN_CUERPO });

// sesion(env, request): la del servidor de acceso ({ token, cookies }).
export function crearMedicionServidor({ api, respuesta, reservarIntento, sesion }) {
  async function medir({ request, env, url }) {
    if (request.method !== 'POST') return respuesta({ error: 'metodo_no_permitido' }, 405, { Allow: 'POST' });
    if (url.search) return respuesta({ error: 'solicitud_invalida' }, 400);
    // La app nativa no manda Origin; si llega, tiene que ser este sitio.
    const origen = request.headers.get('origin');
    if ((origen !== null && origen !== url.origin) || request.headers.get('sec-fetch-site') === 'cross-site') {
      return respuesta({ error: 'origen_no_permitido' }, 403);
    }
    let datos;
    try { datos = await cuerpoMedir(request); }
    catch (error) { return respuesta({ error: error.estadoMedir ? error.message : 'solicitud_invalida' }, error.estadoMedir || 400); }
    if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1') return vacia();
    if (ROBOT_M.test(request.headers.get('user-agent') || '')) return vacia();
    try { reservarIntento('/api/medir', request); } catch { return vacia(); }
    try { await api(env, '/rest/v1/rpc/medir_campana', { method: 'POST', data: datos, maxBytes: 64 }); }
    catch { /* Base sin la 40, cerrada o caída: no se cuenta y la página sigue. */ }
    return vacia();
  }

  async function leer({ request, env, url }) {
    let cookies = [];
    const r = (data, estado, cab) => respuesta(data, estado, { Vary: 'Cookie', ...(cab || {}) }, cookies);
    if (request.method !== 'GET') return r({ error: 'metodo_no_permitido' }, 405);
    if (request.headers.get('sec-fetch-site') === 'cross-site') return r({ error: 'origen_no_permitido' }, 403);
    const claves = [...url.searchParams.keys()];
    const campana = url.searchParams.get('campana');
    if (claves.some(k => k !== 'campana') || claves.length > 1 || (campana !== null && !CAMPANA_M.test(campana))) {
      return r({ error: 'solicitud_invalida' }, 400);
    }
    let token;
    try { const s = await sesion(env, request); cookies = s.cookies || []; token = s.token; }
    catch (error) {
      cookies = error.cookies || [];
      if (['sin_sesion', 'correo_invalido'].includes(error.message) || (error.message === 'auth_rechazado' && [401, 403].includes(error.status))) {
        return r({ error: 'sesion_necesaria' }, 401);
      }
      return r({ error: 'servicio_no_disponible' }, 503, { 'Retry-After': '30' });
    }
    try {
      const filas = campana === null
        ? await api(env, '/rest/v1/rpc/campanas_medidas', { token, method: 'POST', data: {} })
        : await api(env, '/rest/v1/rpc/medicion_campana', { token, method: 'POST', data: { p_campana: campana }, maxBytes: 2 * 1024 * 1024 });
      if (!Array.isArray(filas)) return r({ error: 'medicion_no_disponible' }, 502);
      return r(campana === null ? { campanas: filas } : { campana, filas });
    } catch (error) {
      // 42501 (solo administradores) llega de PostgREST como 401 o 403.
      if (error?.message === 'auth_rechazado' && [401, 403].includes(error.status)) return r({ error: 'solo_administradores' }, 403);
      if (error?.message === 'auth_rechazado' && error.status === 404) return r({ error: 'medicion_no_instalada' }, 404);
      return r({ error: 'medicion_no_disponible' }, 502);
    }
  }

  return { medir, leer };
}
