// /api/medir y /api/acceso/medicion · medición de campañas (27/11/2026).
// Plan: docs/tareas/MEDICION-CAMPANAS-2026-11-27.md. Sin red: Supabase es un doble.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearAccesoServidor } from './servidor.mjs';
import { crearMedicionServidor } from './medicion-servidor.mjs';

const ORIGIN = 'https://rwadar.pages.dev';
const ENV = { SUPABASE_URL: 'https://exgpmjpaaebyoolpwced.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_prueba' };
const BIEN = { campana: 'campana-prueba', variante: 'web-b', accion: 'clic_salida', detalle: 'barra' };
const NAVEGADOR = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';

function entorno({ rpc } = {}) {
  const llamadas = [];
  const servidor = crearAccesoServidor({ fetchImpl: async (url, init) => {
    llamadas.push({ url, init, cuerpo: init.body ? JSON.parse(init.body) : null });
    if (!/\/rest\/v1\/rpc\/medir_campana$/.test(url)) throw new Error('ruta inesperada ' + url);
    return rpc ? rpc() : Response.json(true);
  } });
  async function pedir(ruta, { method = 'POST', datos, cuerpo, tipo = 'text/plain;charset=UTF-8', origin = ORIGIN, cabeceras = {}, ip = '203.0.113.9' } = {}) {
    const headers = { 'cf-connecting-ip': ip, 'user-agent': NAVEGADOR, ...cabeceras };
    if (origin !== null) headers.origin = origin;
    if (datos !== undefined || cuerpo !== undefined) headers['content-type'] = tipo;
    return servidor.atender({ env: ENV, request: new Request(ORIGIN + ruta, { method, headers,
      ...(datos !== undefined ? { body: JSON.stringify(datos) } : cuerpo !== undefined ? { body: cuerpo } : {}) }),
      next: async () => { throw new Error('no debe servir archivos'); } });
  }
  return { pedir, llamadas };
}

test('un aviso de la web (sendBeacon, text/plain) llega a la RPC con la clave publicable y da 204 sin cuerpo', async () => {
  const e = entorno();
  const r = await e.pedir('/api/medir', { datos: BIEN });
  assert.equal(r.status, 204);
  assert.equal(await r.text(), '');
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.equal(e.llamadas.length, 1);
  assert.deepEqual(e.llamadas[0].cuerpo, { p_campana: 'campana-prueba', p_variante: 'web-b', p_accion: 'clic_salida', p_detalle: 'barra' });
  assert.equal(e.llamadas[0].init.headers.apikey, 'sb_publishable_prueba');
  assert.equal(e.llamadas[0].init.headers.Authorization, undefined);
});

test('la app (fetch, JSON, sin Origin) también cuenta; sin detalle va vacío', async () => {
  const e = entorno();
  const r = await e.pedir('/api/medir', { datos: { campana: 'campana-prueba', variante: 'app-a', accion: 'ficha_vista' }, tipo: 'application/json', origin: null });
  assert.equal(r.status, 204);
  assert.equal(e.llamadas[0].cuerpo.p_detalle, '');
});

test('las cookies de la persona nunca viajan a Supabase', async () => {
  const e = entorno();
  await e.pedir('/api/medir', { datos: BIEN, cabeceras: { cookie: '__Host-rwadar-acceso=eyJ.a.b; __Host-rwadar-renovar=p.x' } });
  assert.equal(e.llamadas.length, 1);
  assert.equal(JSON.stringify(e.llamadas[0].init.headers).includes('eyJ'), false);
});

test('mal formado: 400 o 413, y no llama a la base', async () => {
  const e = entorno();
  const malos = [
    { ...BIEN, otra: 1 }, { ...BIEN, campana: 'A' }, { ...BIEN, campana: 'x'.repeat(42) }, { ...BIEN, variante: 'tv-a' },
    { ...BIEN, accion: 'compra' }, { ...BIEN, detalle: 'Con Mayúsculas' }, { ...BIEN, detalle: 'x'.repeat(25) }, { ...BIEN, detalle: 3 },
    { campana: 'campana-prueba', variante: 'web-a' }, [BIEN], null,
  ];
  for (const m of malos) assert.equal((await e.pedir('/api/medir', { datos: m })).status, 400, JSON.stringify(m));
  assert.equal((await e.pedir('/api/medir', { cuerpo: '{no es json' })).status, 400);
  assert.equal((await e.pedir('/api/medir', { datos: BIEN, tipo: 'application/x-www-form-urlencoded' })).status, 400);
  assert.equal((await e.pedir('/api/medir', { cuerpo: JSON.stringify({ ...BIEN, relleno: 'x'.repeat(2000) }) })).status, 413);
  assert.equal((await e.pedir('/api/medir?x=1', { datos: BIEN })).status, 400);
  assert.equal((await e.pedir('/api/medir', { method: 'GET' })).status, 405);
  assert.equal(e.llamadas.length, 0);
});

test('desde otro sitio: 403', async () => {
  const e = entorno();
  assert.equal((await e.pedir('/api/medir', { datos: BIEN, origin: 'https://otra.example' })).status, 403);
  assert.equal((await e.pedir('/api/medir', { datos: BIEN, cabeceras: { 'sec-fetch-site': 'cross-site' } })).status, 403);
  assert.equal(e.llamadas.length, 0);
});

test('«No rastrear», Global Privacy Control y robots: 204 sin contar', async () => {
  const e = entorno();
  assert.equal((await e.pedir('/api/medir', { datos: BIEN, cabeceras: { dnt: '1' } })).status, 204);
  assert.equal((await e.pedir('/api/medir', { datos: BIEN, cabeceras: { 'sec-gpc': '1' } })).status, 204);
  for (const ua of ['Googlebot/2.1 (+http://www.google.com/bot.html)', 'Mozilla/5.0 HeadlessChrome/120', 'curl/8.5.0', 'python-requests/2.31', 'facebookexternalhit/1.1 (preview)']) {
    assert.equal((await e.pedir('/api/medir', { datos: BIEN, cabeceras: { 'user-agent': ua } })).status, 204, ua);
  }
  assert.equal(e.llamadas.length, 0);
});

test('si la base falla o no tiene la 40, la página no se entera: 204', async () => {
  for (const estado of [401, 404, 500, 503]) {
    const e = entorno({ rpc: () => new Response('no', { status: estado }) });
    assert.equal((await e.pedir('/api/medir', { datos: BIEN })).status, 204, String(estado));
  }
  const caida = entorno({ rpc: () => { throw new Error('red caída'); } });
  assert.equal((await caida.pedir('/api/medir', { datos: BIEN })).status, 204);
});

test('cupo por visitante: por encima no se cuenta, y no se le dice', async () => {
  const e = entorno();
  let vistos = 0;
  for (let i = 0; i < 260; i++) if ((await e.pedir('/api/medir', { datos: BIEN })).status === 204) vistos++;
  assert.equal(vistos, 260);
  assert.equal(e.llamadas.length, 240);
  // Otro visitante sigue contando.
  await e.pedir('/api/medir', { datos: BIEN, ip: '198.51.100.4' });
  assert.equal(e.llamadas.length, 241);
});

test('panel interno sin sesión: 401 y sin llamar a la base', async () => {
  const e = entorno();
  const r = await e.pedir('/api/acceso/medicion?campana=campana-prueba', { method: 'GET' });
  assert.equal(r.status, 401);
  assert.equal(e.llamadas.length, 0);
});

// La lectura con sesión, con dobles de la sesión y de la API.
function lector({ admin = true, falla } = {}) {
  const llamadas = [];
  const respuesta = (data, status = 200, headers = {}, cookies = []) => {
    const h = new Headers({ 'Content-Type': 'application/json', ...headers }); for (const c of cookies) h.append('Set-Cookie', c);
    return new Response(JSON.stringify(data), { status, headers: h });
  };
  const api = async (env, ruta, opciones) => {
    llamadas.push({ ruta, opciones });
    if (falla) throw falla;
    if (!admin) { const e = new Error('auth_rechazado'); e.status = 403; throw e; }
    return ruta.endsWith('campanas_medidas') ? [{ campana: 'campana-prueba', activa: true, desde: '2026-12-16', hasta: '2026-12-31' }]
      : [{ dia: '2026-12-16', variante: 'web-a', accion: 'tarjeta_vista', detalle: '', n: 12 }];
  };
  const m = crearMedicionServidor({ api, respuesta, reservarIntento: () => {}, sesion: async () => ({ token: 'pase', cookies: ['__Host-rwadar-acceso=nuevo; Path=/'] }) });
  const pedir = (q = '') => m.leer({ request: new Request(ORIGIN + '/api/acceso/medicion' + q), env: ENV, url: new URL(ORIGIN + '/api/acceso/medicion' + q) });
  return { pedir, llamadas };
}

test('administrador: lee las sumas y la lista, con su pase y la cookie renovada', async () => {
  const l = lector();
  const r = await l.pedir('?campana=campana-prueba');
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).filas[0], { dia: '2026-12-16', variante: 'web-a', accion: 'tarjeta_vista', detalle: '', n: 12 });
  assert.match(r.headers.get('set-cookie'), /rwadar-acceso=nuevo/);
  assert.equal(l.llamadas[0].opciones.token, 'pase');
  assert.deepEqual(l.llamadas[0].opciones.data, { p_campana: 'campana-prueba' });
  const lista = await l.pedir('');
  assert.equal((await lista.json()).campanas[0].campana, 'campana-prueba');
});

test('no administrador: 403; parámetros raros: 400; base sin la 40: 404', async () => {
  assert.equal((await lector({ admin: false }).pedir('?campana=campana-prueba')).status, 403);
  const l = lector();
  for (const q of ['?campana=A', '?campana=x&otra=1', '?otra=1']) assert.equal((await l.pedir(q)).status, 400, q);
  const sin40 = new Error('auth_rechazado'); sin40.status = 404;
  assert.equal((await lector({ falla: sin40 }).pedir('?campana=campana-prueba')).status, 404);
});

test('42: el botón Compartir de la ficha cuenta («compartir», por dónde) y una visita llegada por enlace compartido también', async () => {
  const e = entorno();
  const r1 = await e.pedir('/api/medir', { datos: { campana: 'campana-prueba', variante: 'web-a', accion: 'compartir', detalle: 'whatsapp' } });
  const r2 = await e.pedir('/api/medir', { datos: { campana: 'campana-prueba', variante: 'web-a', accion: 'ficha_vista', detalle: 'compartido-whatsapp' } });
  assert.equal(r1.status, 204); assert.equal(r2.status, 204);
  assert.deepEqual(e.llamadas.map(l => l.cuerpo.p_accion + ':' + l.cuerpo.p_detalle), ['compartir:whatsapp', 'ficha_vista:compartido-whatsapp']);
});
