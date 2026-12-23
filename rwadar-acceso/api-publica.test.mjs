/* API de lectura /api/v1 (21/12/2026). Sin red: base y fuentes simuladas. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { crearAccesoServidor } from './servidor.mjs';
const { construirWorker } = createRequire(import.meta.url)('./compilar.cjs');
const ORIGEN = 'https://rwadar.pages.dev';
const env = { SUPABASE_URL: 'https://exgpmjpaaebyoolpwced.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_prueba' };
const rss = (...items) => '<rss><channel>' + items.map(([t, l, f]) => `<item><title>${t}</title><link>${l}</link><pubDate>${f}</pubDate></item>`).join('') + '</channel></rss>';
const HOY = 'Mon, 21 Dec 2026 10:00:00 +0100';
const FUENTES = {
  'www.cnmv.es': '<div class="blocks-single"><p class="fecha-con-hora">20/12/2026</p><a href="/portal/x">Nota sobre valores <b>tokenizados</b></a></div>',
  'www.boe.es': '<r><fecha_publicacion>20261221</fecha_publicacion><item><titulo>Resolución sobre criptoactivos</titulo><url_html>https://www.boe.es/a</url_html></item><item><titulo>Licitación de una plataforma blockchain</titulo><url_html>https://www.boe.es/diario_boe/txt.php?id=BOE-B-2026-1</url_html></item><item><titulo>Otra cosa</titulo><url_html>https://www.boe.es/b</url_html></item></r>',
  'www.esma.europa.eu': rss(['MiCA &amp;lt;script&amp;gt; register &amp;amp; rules', 'https://www.esma.europa.eu/1', HOY], ['Crypto trampa', 'https://evil.example/2', HOY],
    ['Speech on tokenisation', 'https://www.esma.europa.eu/3', HOY], ['Formica panels', 'https://www.esma.europa.eu/4', HOY], ['Old crypto note', 'https://www.esma.europa.eu/5', 'Mon, 05 Oct 2026 10:00:00 GMT'],
    ['Crypto del futuro', 'https://www.esma.europa.eu/6', 'Fri, 25 Dec 2026 10:00:00 GMT'], ['Crypto js', 'javascript:alert(1)', HOY]),
  'www.eba.europa.eu': rss(['Interest rates', 'https://www.eba.europa.eu/1', HOY]),
  'www.ecb.europa.eu': rss(['Bank rates', 'https://www.ecb.europa.eu/1', HOY], ['Emerging risks to cryptography', 'https://www.ecb.europa.eu/2', HOY],
    ['Nombre Apellido: crypto and banks', 'https://www.ecb.europa.eu//press/key/date/2026/html/a.en.html', HOY]),
  'www.fca.org.uk': rss(['Fees', 'https://www.fca.org.uk/1', HOY]),
  'www.bankofengland.co.uk': rss(['Notes', 'https://www.bankofengland.co.uk/1', HOY]),
  'www.sec.gov': rss(['Filing', 'https://www.sec.gov/1', HOY]),
  'www.federalreserve.gov': rss(['Minutes', 'https://www.federalreserve.gov/1', HOY]),
  'es.cointelegraph.com': rss(['Acciones tokenizadas en París', 'https://cointelegraph.es/news/a?utm_source=rss_feed&amp;utm_medium=rss', HOY], ['Bitcoin sube', 'https://cointelegraph.es/news/b', HOY]),
  'news.bit2me.com': rss(['Acciones tokenizadas en París', 'https://news.bit2me.com/repetida', HOY], ['Fondo tokenizado de letras', 'https://news.bit2me.com/c', 'Sun, 20 Dec 2026 10:00:00 GMT']),
  'www.criptonoticias.com': rss(['Tokenización con trampa', 'https://otra.example/d', HOY]),
  'territorioblockchain.com': rss(['Tokenización antigua', 'https://territorioblockchain.com/e', 'Tue, 01 Dec 2026 10:00:00 GMT']),
  'feeds.elpais.com': rss(['La bolsa hoy', 'https://cincodias.elpais.com/f', HOY]),
  'www.fundssociety.com': rss(['Nuevo gestor', 'https://www.fundssociety.com/es/g', HOY]),
  'www.consilium.europa.eu': rss(['Fisheries', 'https://www.consilium.europa.eu/1', HOY]),
};
function montar() {
  const m = { t: Date.parse('2026-12-21T20:00:00Z'), llamadas: [], caidas: new Set(), retirado: false, esperadas: 1 };
  const servidor = crearAccesoServidor({ ahora: () => m.t, fetchImpl: async (url, init) => {
    const u = new URL(url); m.llamadas.push({ url: u, init });
    if (m.caidas.has(u.hostname)) return new Response('no', { status: 403 });
    if (u.hostname.endsWith('supabase.co')) {
      return Response.json(u.pathname.endsWith('/catalogo_publicacion') ? [{ retirado: m.retirado }]
        : u.pathname.includes('ofertas') ? [{ slug: 'o', revision_id: 'r', ofertas_esperadas: m.esperadas, plataformas_esperadas: 1 }] : [{ slug: 'p', revision_id: 'r' }]);
    }
    return new Response(FUENTES[u.hostname]);
  } });
  m.pedir = (ruta, init) => servidor.atender({ request: new Request(ORIGEN + ruta, init), env, waitUntil() {}, next: () => new Response('archivo'),
    activo: async () => Response.json({ actualizadoEl: '2026-12-21', noticias: [{ id: 'n' }] }) });
  return m;
}

test('ofertas y plataformas salen de la base, con copia de 5 minutos y sin reenviar la sesión de nadie', async () => {
  const m = montar();
  const r = await m.pedir('/api/v1/ofertas', { headers: { cookie: '__Host-rwadar-acceso=a.b.c', authorization: 'Bearer x' } });
  assert.equal(r.status, 200); assert.equal(r.headers.get('set-cookie'), null);
  const d = await r.json(); assert.equal(d.total, 1); assert.equal(d.ofertas[0].slug, 'o');
  assert.equal((await (await m.pedir('/api/v1/plataformas')).json()).plataformas[0].slug, 'p');
  assert.equal(m.llamadas.length, 3);
  for (const { init } of m.llamadas) { assert.equal(init.headers.Authorization, undefined); assert.equal(init.headers.cookie, undefined); }
  m.t += 5 * 60000; await m.pedir('/api/v1/ofertas'); assert.equal(m.llamadas.length, 6);
});
test('un catálogo retirado sale vacío; uno a medias o una base caída dan 503', async () => {
  const m = montar(); m.retirado = true;
  const d = await (await m.pedir('/api/v1/ofertas')).json(); assert.equal(d.retirado, true); assert.deepEqual(d.ofertas, []);
  const n = montar(); n.esperadas = 2; assert.equal((await n.pedir('/api/v1/ofertas')).status, 503);
  const c = montar(); c.caidas.add('exgpmjpaaebyoolpwced.supabase.co'); assert.equal((await c.pedir('/api/v1/plataformas')).status, 503);
});
test('noticias: solo lo del sector, con fecha válida, texto plano y enlace del propio organismo', async () => {
  const m = montar(); const d = await (await m.pedir('/api/v1/noticias')).json();
  assert.equal(d.edicion.noticias[0].id, 'n');
  assert.deepEqual(d.oficiales.map(n => n.enlace), ['https://www.boe.es/a', 'https://www.esma.europa.eu/1', 'https://www.cnmv.es/portal/x']);
  assert.equal(d.oficiales[2].titulo, 'Nota sobre valores tokenizados');
  for (const n of d.oficiales) assert.doesNotMatch(n.titulo, /[<>]/);
  assert.ok(d.fuentes.every(f => f.leida));
  assert.ok(m.llamadas.some(l => l.url.pathname.endsWith('/sumario/20261221')));
  await m.pedir('/api/v1/noticias'); assert.equal(m.llamadas.length, 16);
  // Prensa en español: solo tokenización, reciente, sin repetir titular, con enlace a su propia web y sin marcas de seguimiento.
  assert.deepEqual(d.prensa.map(n => [n.organismo, n.enlace]), [['Cointelegraph', 'https://cointelegraph.es/news/a'], ['Bit2Me News', 'https://news.bit2me.com/c']]);
});
test('una fuente caída no tumba las demás: se usa su copia y se dice; pasado un día, nada', async () => {
  const m = montar(); await m.pedir('/api/v1/noticias');
  m.caidas.add('www.cnmv.es'); m.t += 31 * 60000;
  let d = await (await m.pedir('/api/v1/noticias')).json();
  assert.equal(d.fuentes[0].leida, false); assert.equal(d.oficiales.length, 3);
  m.t += 25 * 3600000; d = await (await m.pedir('/api/v1/noticias')).json();
  assert.equal(d.oficiales.some(n => n.organismo === 'CNMV'), false); assert.equal(d.fuentes[0].leidaEl, null);
});
test('solo GET, sin parámetros y sin otras rutas; el worker la lleva dentro', async () => {
  const m = montar();
  assert.equal((await m.pedir('/api/v1')).status, 200);
  assert.equal((await m.pedir('/api/v1/ofertas', { method: 'POST' })).status, 405);
  assert.equal((await m.pedir('/api/v1/ofertas', { method: 'HEAD' })).status, 405);
  assert.equal((await m.pedir('/api/v1/ofertas?select=*')).status, 400);
  assert.equal((await m.pedir('/api/v1/usuarios')).status, 404);
  assert.equal((await m.pedir('/api/v10')).status, 404);
  assert.match(construirWorker(), /const crearApiPublicaServidor = /);
});
