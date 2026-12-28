'use strict';
/* Fichas en inglés en /en/ (06/12/2026, orden de Víctor: «ponlo en inglés,
   que salgamos en todos lados»).

   Cada ficha de oferta o plataforma y los dos índices se publican también en
   https://rwadar.app/en/…, en HTML fijo, para que los buscadores en inglés las
   encuentren. La traducción sale de:
   - el motor de la web y la app (rwadar-movil/lib/idioma.js, con su
     diccionario y sus plantillas),
   - las etiquetas propias de las fichas de la web (uiConsulta de
     rwadar-site/assets/idioma-web-20261022.js),
   - rwadar-fichas-en.json: las frases del catálogo (descripciones, riesgos,
     fuentes) traducidas y revisadas. Una entrada igual en los dos idiomas
     marca un nombre que no se traduce.

   REGLA: una página en inglés solo se publica si TODO su texto tiene
   traducción. Si una revisión del catálogo trae frases nuevas, esa ficha deja
   de tener versión en inglés (y su hreflang) hasta que se traduzcan: nunca
   sale una página a medias. `node rwadar-fichas-en.js --faltan` escribe las
   frases pendientes en rwadar-fichas-en-faltan.json para traducirlas.

   La lista de páginas en inglés publicadas va en rwadar-fichas-en-manifiesto.json
   (la escribe rwadar-fichas.js al generar; la leen el publicador y el
   comprobador). */
const fs = require('fs');
const path = require('path');
const { ingles } = require('./rwadar-movil/lib/idioma.js');
const { resumenOferta, rotuloReferencia } = require('./rwadar-movil/lib/ficha-editorial.js');

const RAIZ = __dirname;
const ORIGEN = 'https://rwadar.app';
const TRADUCCIONES = path.join(RAIZ, 'rwadar-fichas-en.json');
const MANIFIESTO = path.join(RAIZ, 'rwadar-fichas-en-manifiesto.json');
const FALTAN = path.join(RAIZ, 'rwadar-fichas-en-faltan.json');
const CARPETAS = ['ofertas', 'plataformas'];

const CASTELLANO = /\b(?:de|del|la|las|los|que|el|con|por|para|una|sin|desde|según|también|está|son)\b/i;
const normalizar = t => String(t).replace(/\s+/g, ' ').trim();
const decodificar = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const codificarTexto = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const codificarAtributo = t => codificarTexto(t).replace(/"/g, '&quot;');

function etiquetasConsulta() {
  const fuente = fs.readFileSync(path.join(RAIZ, 'rwadar-site/assets/idioma-web-20261022.js'), 'utf8');
  const literal = fuente.match(/const uiConsulta=(\{[\s\S]*?\});/);
  if (!literal) throw new Error('No encuentro uiConsulta en idioma-web-20261022.js');
  return new Function('return ' + literal[1])();
}

function crearTraductor(traducciones = fs.existsSync(TRADUCCIONES) ? JSON.parse(fs.readFileSync(TRADUCCIONES, 'utf8')) : {}) {
  const mapa = new Map();
  for (const [es, en] of Object.entries(etiquetasConsulta())) mapa.set(normalizar(es), en);
  for (const [es, en] of Object.entries(traducciones)) mapa.set(normalizar(es), en);
  const faltan = new Set();
  let enPagina = null; // las que faltan en la página que se está traduciendo
  /* Texto sin letras, una dirección web o un dominio no necesita traducción. */
  const neutro = t => !/[a-záéíóúüñ]{2}/i.test(t) || /^(?:https?:\/\/\S+|[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/\S*)?)(?: ↗| ·)?$/i.test(t);
  function traducir(texto) {
    const limpio = normalizar(texto);
    if (!limpio || neutro(limpio)) return texto;
    let resultado = mapa.get(limpio);
    // «1.000.000 USD»: solo cambian los puntos de los miles.
    if (resultado === undefined && /^\d{1,3}(?:\.\d{3})*(?:,\d+)? [A-Z]{3}$/.test(limpio)) resultado = limpio.replace(/[.,]/g, c => (c === '.' ? ',' : '.'));
    if (resultado === undefined) {
      const motor = ingles(limpio);
      /* Algunas plantillas del motor traducen solo el principio de una frase
         larga («Verified on de nuevo en la fuente…»): si al resultado le
         quedan palabras en castellano, no vale y la frase va a traducirse. */
      if (motor !== limpio && !CASTELLANO.test(motor)) resultado = motor;
    }
    if (resultado === undefined) { faltan.add(limpio); if (enPagina) enPagina.add(limpio); return texto; }
    return (texto.match(/^\s*/)[0]) + resultado + (texto.match(/\s*$/)[0]);
  }
  /* Sin traducción devuelve null y la apunta en las que faltan, pero la página sale igual. */
  function traducirSuelta(texto) {
    const previa = enPagina, limpio = normalizar(texto); enPagina = null;
    const probar = t => { const estaba = faltan.has(t), en = traducir(t), falta = faltan.has(t); if (!estaba) faltan.delete(t); return falta ? null : en; };
    let en = probar(limpio);
    // «Salida: …» y «Comisiones: …; Gastos: …» se juntan al pintar: se traducen por partes, que ya están en la ficha.
    const m = en === null && limpio.match(/^([^:]{3,60}): (.+)$/);
    if (m) {
      const suelta = (r, v) => { const x = probar(r), y = probar(v); return x === null || y === null ? null : x + ': ' + y; };
      en = suelta(m[1], m[2]);
      if (en === null && m[2].includes('; ')) {
        const partes = limpio.split('; ').map(x => { const q = x.match(/^([^:]{3,60}): (.+)$/); return q ? suelta(q[1], q[2]) : null; });
        if (partes.every(x => x !== null)) en = partes.join('; ');
      }
    }
    enPagina = previa;
    if (en === null) faltan.add(limpio);
    return en;
  }
  const empezarPagina = () => { enPagina = new Set(); };
  const terminarPagina = () => { const n = enPagina.size; enPagina = null; return n; };
  return { traducir, traducirSuelta, faltan, empezarPagina, terminarPagina };
}

/* Lo que ficha-pagina-20261022.js repinta al abrir la ficha (vigencia, fuentes, estado), en inglés: hoy y con la
   revisión vencida. Va en data-textos-en para que la página inglesa no vuelva al castellano. */
const DINAMICOS = ['Disponible', 'Con requisitos', 'No disponible', 'Sin confirmar', 'Por volver a comprobar', 'Guardar', 'Guardada',
  'Consulta técnica', 'Fuente', 'consultada el', 'Sí', 'Ir a la web del proveedor (sales de RWAdar) ↗',
  'Pendiente de volver a comprobar: la revisión semanal ha caducado.', 'Mínimo y salida por volver a comprobar: la revisión semanal ha caducado.',
  'Sí: la revisión está vigente y las fuentes coinciden.',
  'No: la revisión semanal ha caducado o no se pudo confirmar; consulta las condiciones en la fuente.'];
function textosDinamicos(oferta, traductor) {
  const textos = new Set([...DINAMICOS, oferta.categoria].filter(Boolean)), dia = Date.parse(oferta.verificadaEl || '') || Date.now();
  for (const momento of [dia + 43200000, Date.now(), dia + 400 * 86400000]) {
    const resumen = resumenOferta(oferta, [], new Date(momento));
    for (const nombre of ['minimo', 'accesoEspana', 'salida', 'costes', 'estado']) {
      const campo = resumen[nombre]; if (!campo) continue;
      for (const t of [campo.texto, campo.unidadDocumentada, ...(campo.referencias || []).map(r => rotuloReferencia(r.etiqueta))]) if (typeof t === 'string' && t) textos.add(t);
    }
  }
  const mapa = {};
  for (const t of textos) { const en = traductor.traducirSuelta(t); if (en !== null && en !== t) mapa[t] = en; }
  return mapa;
}

const rutaPublica = nombre => '/' + nombre.slice(0, -5).replace(/(^|\/)index$/, '$1');
const ATRIBUTOS = /\b(alt|title|aria-label|placeholder)="([^"]*)"/g;
const METAS = /(<meta (?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description)" content=")([^"]*)(")/g;

/* Devuelve el HTML en inglés de una página, o null si le falta alguna traducción. */
function paginaIngles(nombre, html, enIngles, traductor) {
  const { traducir, empezarPagina, terminarPagina } = traductor;
  empezarPagina();
  const rutaEs = rutaPublica(nombre), rutaEn = '/en' + rutaEs;
  const enlaceEn = ruta => enIngles.has(ruta) ? '/en' + ruta : ruta;
  let salida = ''; let enlaceIdioma = false;
  const trozos = html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]+>)/);
  for (const trozo of trozos) {
    if (!trozo) continue;
    if (trozo.startsWith('<script')) {
      if (/^<script type="application\/ld\+json">/.test(trozo)) {
        const datos = JSON.parse(trozo.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''));
        const recorrer = v => {
          if (Array.isArray(v)) return v.map(recorrer);
          if (v && typeof v === 'object') {
            const r = {};
            for (const [k, x] of Object.entries(v)) {
              if (k === 'inLanguage') r[k] = 'en';
              else if ((k === 'url' || k === 'item') && typeof x === 'string' && x.startsWith(ORIGEN + '/')) r[k] = ORIGEN + enlaceEn(x.slice(ORIGEN.length));
              else if ((k === 'name' || k === 'description') && typeof x === 'string') r[k] = traducir(x);
              else r[k] = recorrer(x);
            }
            return r;
          }
          return v;
        };
        salida += '<script type="application/ld+json">' + JSON.stringify(recorrer(datos)).replace(/</g, '\\u003c') + '</script>';
      } else if (/idioma(?:-previo|-web)?-\d+\.js/.test(trozo)) {
        // La página ya está en inglés: sin el traductor del navegador.
      } else salida += trozo;
      continue;
    }
    if (trozo.startsWith('<style')) { salida += trozo; continue; }
    if (trozo.startsWith('<')) {
      let tag = trozo;
      if (/^<html\b/.test(tag)) tag = tag.replace('lang="es"', 'lang="en"');
      if (/^<link rel="stylesheet" href="\/assets\/idioma-\d+\.css">$/.test(tag)) continue;
      const conOferta = tag.match(/^<main\b[^>]* data-oferta="([^"]*)"/);
      if (conOferta) tag = tag.slice(0, -1) + ' data-textos-en="' + codificarAtributo(JSON.stringify(textosDinamicos(JSON.parse(decodificar(conOferta[1])), traductor))) + '">';
      tag = tag.replace(/ data-idioma-fuente="es" lang="es" translate="no"/g, '');
      if (/^<link rel="canonical"/.test(tag)) tag = '<link rel="canonical" href="' + ORIGEN + rutaEn + '">';
      if (/^<meta property="og:url"/.test(tag)) tag = '<meta property="og:url" content="' + ORIGEN + rutaEn + '">';
      tag = tag.replace(METAS, (m, a, valor, z) => {
        const es = decodificar(valor);
        let en = traducir(es);
        // La descripción en castellano va cortada a 160 caracteres: en inglés se corta en palabra entera.
        if (en !== es && es.length >= 155 && !/[.!?…»)]$/.test(es.trim())) en = en.replace(/\s+\S*$/, '').replace(/[\s,;:·-]+$/, '') + '…';
        return a + codificarAtributo(en) + z;
      });
      if (!/^<meta /.test(tag)) tag = tag.replace(ATRIBUTOS, (m, nombreAtr, valor) => nombreAtr + '="' + codificarAtributo(traducir(decodificar(valor))) + '"');
      // Enlaces internos a otras fichas que también están en inglés.
      tag = tag.replace(/\bhref="(\/(?:ofertas|plataformas)\/[^"#?]*)"/, (m, r) => 'href="' + enlaceEn(r) + '"');
      // Botones de compartir: la dirección compartida es la inglesa.
      tag = tag.replace(/https%3A%2F%2Frwadar\.app%2F((?:ofertas|plataformas)%2F[^%"&]*)/g, (m, r) => {
        const ruta = '/' + decodeURIComponent(r);
        return enIngles.has(ruta) ? 'https%3A%2F%2Frwadar.app%2Fen%2F' + r : m;
      });
      // Los botones de idioma de la cabecera: aquí son enlaces, porque la página ya está traducida.
      if (/^<button type="button" data-elegir-idioma="es"/.test(tag)) { salida += '<a href="' + rutaEs + '" hreflang="es" lang="es" translate="no" aria-label="Español">'; enlaceIdioma = true; continue; }
      if (/^<button type="button" data-elegir-idioma="en"/.test(tag)) { salida += '<a href="' + rutaEn + '" hreflang="en" lang="en" translate="no" aria-label="English" aria-current="true">'; enlaceIdioma = true; continue; }
      if (enlaceIdioma && tag === '</button>') { salida += '</a>'; enlaceIdioma = false; continue; }
      // En vez del selector del navegador, un enlace fijo a la versión en castellano.
      if (tag === '<div data-selector-idioma>') {
        tag = '<div class="idioma-enlace"><a href="' + rutaEs + '" hreflang="es" lang="es">Leer en español</a>';
      }
      salida += tag;
      continue;
    }
    salida += codificarTexto(traducir(decodificar(trozo)));
  }
  // El título en inglés puede salir más largo: como en castellano, 55 caracteres y « · RWAdar».
  salida = salida.replace(/<title>([\s\S]*?)<\/title>/, (m, titulo) => {
    if (titulo.length <= 65) return m;
    const base = titulo.replace(/ · RWAdar$/, '');
    const corto = base.slice(0, 54).replace(/\s+\S*$/, '').replace(/[\s,;:·&-]+$/, '').replace(/&[a-z#0-9]*$/, '');
    return '<title>' + corto + '… · RWAdar</title>';
  });
  return terminarPagina() === 0 ? salida : null;
}

/* Las etiquetas hreflang que llevan la página española y la inglesa. */
function alternas(nombre) {
  const ruta = rutaPublica(nombre);
  return '<link rel="alternate" hreflang="es" href="' + ORIGEN + ruta + '">' +
    '<link rel="alternate" hreflang="en" href="' + ORIGEN + '/en' + ruta + '">' +
    '<link rel="alternate" hreflang="x-default" href="' + ORIGEN + ruta + '">';
}
const conAlternas = (html, nombre) => html.replace('<link rel="icon"', alternas(nombre) + '<link rel="icon"');

/* Recibe las salidas en castellano de rwadar-fichas.js y devuelve
   { paginas: Map('en/…' → html), espanol: Map(nombre → html con hreflang), faltan }. */
function construirIngles(salidas, traductor = crearTraductor()) {
  const candidatas = [...salidas.keys()].filter(n => CARPETAS.some(c => n.startsWith(c + '/')) && n.endsWith('.html')).sort();
  /* Primero se prueba cada página sola; luego se generan con los enlaces
     cruzados solo hacia las que sí salen en inglés. */
  const enIngles = new Set();
  for (const nombre of candidatas) {
    if (paginaIngles(nombre, salidas.get(nombre), new Set(), traductor) !== null) enIngles.add(rutaPublica(nombre));
  }
  const paginas = new Map(), espanol = new Map();
  for (const nombre of candidatas) {
    if (!enIngles.has(rutaPublica(nombre))) continue;
    const html = paginaIngles(nombre, conAlternas(salidas.get(nombre), nombre), enIngles, traductor);
    paginas.set('en/' + nombre, html);
    espanol.set(nombre, conAlternas(salidas.get(nombre), nombre));
  }
  return { paginas, espanol, faltan: [...traductor.faltan].sort(), candidatas: candidatas.length };
}

const leerManifiesto = () => { try { return JSON.parse(fs.readFileSync(MANIFIESTO, 'utf8')); } catch { return []; } };

module.exports = { construirIngles, crearTraductor, paginaIngles, leerManifiesto, MANIFIESTO, TRADUCCIONES, FALTAN, rutaPublica };

if (require.main === module) {
  const { construirSalidas } = require('./rwadar-fichas');
  const { faltan, paginas, candidatas } = construirIngles(construirSalidas({ sinIngles: true }));
  console.log(`Páginas en inglés: ${paginas.size} de ${candidatas}. Frases sin traducir: ${faltan.length}.`);
  if (process.argv.includes('--faltan')) {
    fs.writeFileSync(FALTAN, JSON.stringify(faltan, null, 1) + '\n');
    console.log('Escritas en ' + path.relative(RAIZ, FALTAN) + ': tradúcelas y añádelas a rwadar-fichas-en.json.');
  }
}
