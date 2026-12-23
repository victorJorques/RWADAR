/* API de lectura de RWAdar (orden de Víctor del 21/12/2026: «crea los apis…
   si no estamos gastando uso de la IA»). Solo programa: ninguna IA.

     GET /api/v1               qué hay y dónde
     GET /api/v1/ofertas       las ofertas publicadas, de la base
     GET /api/v1/plataformas   las plataformas del radar, de la base
     GET /api/v1/noticias      la edición publicada y lo último de los
                               organismos oficiales y de la prensa del sector
                               en español, leído de sus RSS y API

   Pública, sin sesión ni cookies, solo GET y sin parámetros. No escribe nada.
   - El catálogo sale de las mismas vistas públicas que la web y la app: lo que
     la base caduca o retira, aquí tampoco sale. Se guarda 5 minutos.
   - Las fuentes oficiales se guardan 30 minutos. Titular, fecha y enlace tal
     como los publica el organismo: no se traducen, resumen ni completan.
   - Una fuente que falla no tumba las demás: sale en «fuentes» con leida:false
     y, si hay copia de hace menos de 24 h, con su hora.
   El gráfico del mercado ya tiene sus rutas: /api/tokenizacion y
   /api/tokenizacion/directo. Autónomo: compilar.cjs lo mete en _worker.js. */
const CATALOGO_MS = 5 * 60000;
const FUENTES_MS = 30 * 60000;
const FUENTES_FALLO_MS = 5 * 60000;
const COPIA_MAX_MS = 24 * 3600000;
const PLAZO_FUENTE_MS = 8000;
const MAX_FUENTE = 6 * 1024 * 1024;
const DIAS = 30;
const MAX_OFICIALES = 40;
const DIAS_PRENSA = 10;
const MAX_PRENSA = 12;
const USER_AGENT = 'RWAdar/1.0 (+https://rwadar.pages.dev)';
const AVISO = 'Información con su fuente al lado. No es asesoramiento ni una recomendación de inversión.';

const FUENTES = Object.freeze([
  { id: 'cnmv', nombre: 'CNMV', idioma: 'es', servidor: 'cnmv.es', lector: 'cnmv', url: 'https://www.cnmv.es/portal/aldia/notasprensa' },
  { id: 'boe', nombre: 'BOE', idioma: 'es', servidor: 'boe.es', lector: 'boe', accept: 'application/xml', url: 'https://www.boe.es/datosabiertos/api/boe/sumario/{HOY}' },
  { id: 'esma', nombre: 'ESMA', idioma: 'en', servidor: 'esma.europa.eu', lector: 'rss', url: 'https://www.esma.europa.eu/rss.xml' },
  { id: 'eba', nombre: 'EBA', idioma: 'en', servidor: 'eba.europa.eu', lector: 'rss', url: 'https://www.eba.europa.eu/rss.xml' },
  { id: 'bce', nombre: 'BCE', idioma: 'en', servidor: 'ecb.europa.eu', lector: 'rss', url: 'https://www.ecb.europa.eu/rss/press.html' },
  { id: 'consejo', nombre: 'Consejo de la UE', idioma: 'en', servidor: 'consilium.europa.eu', lector: 'rss', url: 'https://www.consilium.europa.eu/en/rss/pressreleases.ashx' },
  { id: 'fca', nombre: 'FCA (Reino Unido)', idioma: 'en', servidor: 'fca.org.uk', lector: 'rss', url: 'https://www.fca.org.uk/news/rss.xml' },
  { id: 'boe-uk', nombre: 'Banco de Inglaterra', idioma: 'en', servidor: 'bankofengland.co.uk', lector: 'rss', url: 'https://www.bankofengland.co.uk/rss/news' },
  { id: 'sec', nombre: 'SEC (EE. UU.)', idioma: 'en', servidor: 'sec.gov', lector: 'rss', url: 'https://www.sec.gov/news/pressreleases.rss' },
  { id: 'fed', nombre: 'Reserva Federal (EE. UU.)', idioma: 'en', servidor: 'federalreserve.gov', lector: 'rss', url: 'https://www.federalreserve.gov/feeds/press_all.xml' },
]);
// Prensa en español con RSS público (23/12/2026): titular, fecha y enlace a su web, nada más. La lista es cerrada.
const PRENSA = Object.freeze([
  { id: 'cointelegraph', nombre: 'Cointelegraph', idioma: 'es', servidor: 'cointelegraph.es', lector: 'rss', prensa: true, url: 'https://es.cointelegraph.com/rss' },
  { id: 'bit2me', nombre: 'Bit2Me News', idioma: 'es', servidor: 'news.bit2me.com', lector: 'rss', prensa: true, url: 'https://news.bit2me.com/feed' },
  { id: 'criptonoticias', nombre: 'CriptoNoticias', idioma: 'es', servidor: 'criptonoticias.com', lector: 'rss', prensa: true, url: 'https://www.criptonoticias.com/feed/' },
  { id: 'territorio', nombre: 'Territorio Blockchain', idioma: 'es', servidor: 'territorioblockchain.com', lector: 'rss', prensa: true, url: 'https://territorioblockchain.com/feed' },
  { id: 'cincodias', nombre: 'Cinco Días', idioma: 'es', servidor: 'cincodias.elpais.com', lector: 'rss', prensa: true, url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/portada' },
  { id: 'funds-society', nombre: 'Funds Society', idioma: 'es', servidor: 'fundssociety.com', lector: 'rss', prensa: true, url: 'https://www.fundssociety.com/es/feed/' },
]);
// En la prensa, solo tokenización y su norma: el precio de las criptomonedas no es de este radar.
const SECTOR_PRENSA = /tokeniz|activos? del mundo real|(?<![\p{L}\d])(?:RWA|MiCA)(?![\p{L}\d])/iu;
// Licitaciones y anuncios del BOE (sección V): compras de la Administración, no novedades del sector.
const ANUNCIO_BOE = /BOE-B-/;
// Solo lo del sector, y con palabras que no dejan dudas.
const SECTOR = /tokeni[sz]|criptoactiv|criptomoned|crypto(?!gra)|stablecoin|blockchain|cadena de bloques|distributed ledger|registros? distribuidos?|activos? digital(?:es)?|digital assets?|(?<![\p{L}\d])(?:MiCA|DLT)(?![\p{L}\d])/iu;
// Discursos y entrevistas: su titular casi siempre lleva el nombre de quien habla.
const PERSONALES = /(?<!\p{L})(?:speech|keynote|interview|remarks|blog post|podcast|hearing|testimony|discurso|entrevista|comparecencia|nombra|cese|appoint\p{L}*)(?!\p{L})/iu;

// Los discursos del BCE no lo dicen en el titular: se reconocen por su carpeta.
const RUTA_PERSONAL = /\/(?:press\/key|speech(?:es)?|interviews?)\//i;

const MESES = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const codigo = n => { try { return n > 31 ? String.fromCodePoint(n) : ' '; } catch { return ' '; } };
const entidades = t => t.replace(/&#x([0-9a-f]{1,6});/gi, (_, n) => codigo(parseInt(n, 16))).replace(/&#(\d{1,7});/g, (_, n) => codigo(Number(n)))
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
// Texto plano: también sin etiquetas que vinieran escritas como entidades.
const limpio = t => entidades(String(t || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' ')
  .replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim();
const etiqueta = (b, n) => (new RegExp('<' + n + '\\b[^>]*>([\\s\\S]*?)</' + n + '>', 'i').exec(b) || [])[1] || '';
function fechaDe(texto) {
  const t = limpio(texto);
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(t);
  if (iso) return iso[0];
  const rfc = /(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})/.exec(t);
  const mes = rfc && MESES[rfc[2].toLowerCase()];
  return mes ? rfc[3] + '-' + String(mes).padStart(2, '0') + '-' + rfc[1].padStart(2, '0') : null;
}
const elementos = t => [...t.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(m => m[1]);
const LECTORES = {
  rss: t => elementos(t).map(b => ({ titulo: limpio(etiqueta(b, 'title')), enlace: limpio(etiqueta(b, 'link')),
    fecha: fechaDe(etiqueta(b, 'pubDate') || etiqueta(b, 'a10:updated') || etiqueta(b, 'dc:date') || (/datetime=(?:"|&quot;)([^"&]+)/.exec(b) || [])[1]) })),
  boe: t => {
    const f = /<fecha_publicacion>(\d{4})(\d{2})(\d{2})<\/fecha_publicacion>/.exec(t);
    return elementos(t).map(b => ({ titulo: limpio(etiqueta(b, 'titulo')), enlace: limpio(etiqueta(b, 'url_html')), fecha: f ? f.slice(1).join('-') : null }));
  },
  cnmv: t => t.split(/class="blocks-single"/).slice(1).map(b => {
    const f = /class="fecha-con-hora">\s*(\d{2})\/(\d{2})\/(\d{4})/.exec(b);
    const a = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(b);
    return { titulo: limpio(a?.[2]), enlace: limpio(a?.[1]), fecha: f ? f[3] + '-' + f[2] + '-' + f[1] : null };
  }),
};
const diaEspana = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
// Sin las marcas de seguimiento que añaden algunos RSS.
function sinRastreo(u) { for (const k of [...u.searchParams.keys()]) if (/^utm_/i.test(k)) u.searchParams.delete(k); return u; }
// Un enlace solo vale si es https y del propio organismo.
function enlaceDe(enlace, fuente) {
  try {
    const u = new URL(enlace, fuente.url);
    if (u.protocol === 'http:') u.protocol = 'https:';
    return u.protocol === 'https:' && !u.username && !u.port && (u.hostname === fuente.servidor || u.hostname.endsWith('.' + fuente.servidor)) ? sinRastreo(u).href : null;
  } catch { return null; }
}

export function crearApiPublicaServidor({ fetchImpl, api, ahora = Date.now, respuesta, leerTexto }) {
  const guardado = new Map(), enVuelo = new Map();
  // Las peticiones que llegan a la vez comparten una sola lectura.
  async function conCopia(clave, vigenciaMs, leer) {
    const copia = guardado.get(clave);
    if (copia && ahora() - copia.leidoEn < vigenciaMs) return copia.valor;
    if (!enVuelo.has(clave)) {
      enVuelo.set(clave, leer().then(valor => { guardado.set(clave, { valor, leidoEn: ahora() }); return valor; })
        .finally(() => enVuelo.delete(clave)));
    }
    return enVuelo.get(clave);
  }

  const catalogo = env => conCopia('catalogo', CATALOGO_MS, async () => {
    const leer = ruta => api(env, '/rest/v1/' + ruta, { maxBytes: 8 * 1024 * 1024 });
    const [plataformas, ofertas, orden] = await Promise.all([leer('catalogo_plataformas_publicas_v2?select=*&limit=1001'),
      leer('catalogo_ofertas_publicas_v2?select=*&limit=1001'), leer('catalogo_publicacion?select=retirado&limit=1')]);
    if (!Array.isArray(plataformas) || !Array.isArray(ofertas) || !Array.isArray(orden)) throw new Error('catalogo_ilegible');
    const retirado = orden[0]?.retirado === true;
    // Una lectura a medias (justo al publicar otro catálogo) no se enseña.
    if (!retirado && (!ofertas.length || !plataformas.length || new Set([...plataformas, ...ofertas].map(f => f.revision_id)).size !== 1 ||
      ofertas.length !== ofertas[0].ofertas_esperadas || plataformas.length !== ofertas[0].plataformas_esperadas)) throw new Error('catalogo_incompleto');
    return { retirado, leidoEl: new Date(ahora()).toISOString(), plataformas: retirado ? [] : plataformas, ofertas: retirado ? [] : ofertas };
  });

  async function leerFuente(fuente) {
    const t = ahora(), url = fuente.url.replace('{HOY}', diaEspana(t).replaceAll('-', ''));
    const copia = guardado.get('fuente:' + fuente.id);
    if (copia && t < copia.repetirDesde) return copia;
    const clave = 'fuente:' + fuente.id;
    if (enVuelo.has(clave)) return enVuelo.get(clave);
    const lectura = (async () => {
      const abort = new AbortController(), reloj = setTimeout(() => abort.abort(), PLAZO_FUENTE_MS);
      try {
        const r = await fetchImpl(url, { method: 'GET', redirect: 'follow', signal: abort.signal,
          headers: { Accept: fuente.accept || '*/*', 'User-Agent': USER_AGENT } });
        // Domingos y festivos sin BOE: 404 es «hoy no hay edición».
        const sinEdicion = fuente.id === 'boe' && r.status === 404;
        if (!r.ok && !sinEdicion) throw new Error('http_' + r.status);
        const crudos = sinEdicion ? [] : LECTORES[fuente.lector](await leerTexto(r, MAX_FUENTE));
        if (!sinEdicion && !crudos.length) throw new Error('sin_elementos');
        const hoy = diaEspana(t), desde = diaEspana(t - (fuente.prensa ? DIAS_PRENSA : DIAS) * 86400000), sector = fuente.prensa ? SECTOR_PRENSA : SECTOR;
        const noticias = crudos.map(n => ({ titulo: n.titulo.slice(0, 300), fecha: n.fecha, enlace: enlaceDe(n.enlace, fuente),
          organismo: fuente.nombre, idioma: fuente.idioma }))
          .filter(n => n.titulo && n.enlace && n.fecha && n.fecha >= desde && n.fecha <= hoy && sector.test(n.titulo) && !PERSONALES.test(n.titulo) &&
            !RUTA_PERSONAL.test(n.enlace) && !ANUNCIO_BOE.test(n.enlace));
        return { noticias, leidoEn: t, repetirDesde: t + FUENTES_MS, leida: true };
      } catch {
        // Sin copia o con una de más de un día no se enseña nada de esa fuente.
        const vale = copia?.leidoEn && t - copia.leidoEn < COPIA_MAX_MS;
        return { noticias: vale ? copia.noticias : [], leidoEn: vale ? copia.leidoEn : null, repetirDesde: t + FUENTES_FALLO_MS, leida: false };
      } finally { clearTimeout(reloj); }
    })().then(v => { guardado.set(clave, v); return v; }).finally(() => enVuelo.delete(clave));
    enVuelo.set(clave, lectura);
    return lectura;
  }

  async function noticias(url, activo) {
    const edicion = (async () => {
      if (!activo) throw new Error('sin_archivo');
      const r = await activo(url.origin + '/datos/noticias-v2.json');
      if (!r.ok) throw new Error('sin_archivo');
      const d = JSON.parse(await leerTexto(r, 2 * 1024 * 1024));
      if (!Array.isArray(d.noticias)) throw new Error('edicion_ilegible');
      return { actualizadaEl: d.actualizadoEl, noticias: d.noticias };
    })().catch(() => null);
    const todas = [...FUENTES, ...PRENSA], lecturas = await Promise.all(todas.map(leerFuente));
    const vistas = new Set();
    const juntar = (desde, hasta, max) => lecturas.slice(desde, hasta).flatMap(l => l.noticias)
      .filter(n => { const claves = [n.enlace, n.titulo.toLowerCase()]; if (claves.some(k => vistas.has(k))) return false; claves.forEach(k => vistas.add(k)); return true; })
      .sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, max);
    const oficiales = juntar(0, FUENTES.length, MAX_OFICIALES), prensa = juntar(FUENTES.length, todas.length, MAX_PRENSA);
    return { version: 1, aviso: AVISO, edicion: await edicion, oficiales, prensa,
      fuentes: todas.map((f, i) => ({ nombre: f.nombre, leida: lecturas[i].leida,
        leidaEl: lecturas[i].leidoEn ? new Date(lecturas[i].leidoEn).toISOString() : null })) };
  }

  return async function atender({ request, env, url, path, activo }) {
    if (request.method !== 'GET') return respuesta({ error: 'metodo_no_permitido' }, 405, { Allow: 'GET' });
    if (url.search) return respuesta({ error: 'solicitud_invalida' }, 400);
    try {
      if (path === '/api/v1') {
        return respuesta({ version: 1, nombre: 'API de RWAdar', aviso: AVISO, rutas: { ofertas: '/api/v1/ofertas', plataformas: '/api/v1/plataformas',
          noticias: '/api/v1/noticias', mercado: '/api/tokenizacion', mercadoEnDirecto: '/api/tokenizacion/directo' } });
      }
      if (path === '/api/v1/ofertas' || path === '/api/v1/plataformas') {
        const c = await catalogo(env), tipo = path.slice('/api/v1/'.length);
        return respuesta({ version: 1, aviso: AVISO, leidoEl: c.leidoEl, retirado: c.retirado, total: c[tipo].length, [tipo]: c[tipo] });
      }
      if (path === '/api/v1/noticias') return respuesta(await noticias(url, activo));
      return respuesta({ error: 'ruta_no_permitida' }, 404);
    } catch { return respuesta({ error: 'servicio_no_disponible' }, 503, { 'Retry-After': '60' }); }
  };
}
