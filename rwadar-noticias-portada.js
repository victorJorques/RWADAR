'use strict';
/* =====================================================================
   RWAdar · las noticias de Inicio, ya escritas en el HTML (14/11/2026)
   ---------------------------------------------------------------------
   «Noticias que entran por los ojos»: la primera noticia es una portada con
   foto grande. En una tableta o una pantalla grande esa foto es lo más
   grande de la primera pantalla (el LCP), y si la pintara el JavaScript
   llegaría después del JS y del JSON: la carga tardaría el triple (medido el
   13/11). Por eso el publicador escribe en el index.html PUBLICADO la portada
   y las dos tarjetas en castellano, con el mismo marcado que pinta
   assets/noticias-sector-20261110.js, y el JS solo las rehace si hace falta
   (otro idioma u otra edición: modelo.debeRepintar).

   - Nunca se escribe en rwadar-site/index.html: allí la lista sigue vacía y
     con hidden. Así una edición nueva de noticias solo cambia los JSON.
   - Funciones puras: sin reloj, sin Intl y sin leer nada del entorno. La
     misma edición da los mismos bytes en cualquier máquina; sin «Hoy» ni
     «Ayer», que dependen del día de quien mira (los pone el JS).
   - Todo texto va escapado (& < > " ' y =): validarNoticias() ya rechaza < y
     >, pero esto no se fía. El = escapado impide que un titular dispare la
     regla de la CSP (validaMarcadoEstricto busca «on…=» en todo el HTML).
   - Sin atributos style (la CSP es style-src 'self'): el color de la
     categoría va en una clase.
   - validaMarcadoEstricto vive aquí (antes estaba dentro del publicador) para
     que las noticias automáticas hagan, antes de abrir su PR, el mismo camino
     que el publicador: prepararInicioPublicado(html real, edición).
   - Créditos de las fotos (22/11/2026): debajo de cada tarjeta, fuera de su
     enlace, el crédito corto de la foto real («Foto: autor · licencia ·
     Wikimedia Commons», con la licencia enlazada a su texto y «Wikimedia
     Commons» a la página del archivo) o «Ilustración
     generada con IA», como credito() del JS; y la nota de debajo dice la
     verdad de las tres fotos que se ven (modelo.notaFotos). Los créditos son
     los de /datos/fotos-noticias.json del mismo despliegue (el publicador
     los valida); sin ellos, una foto real va sin crédito, nunca con uno falso.
   - sinNoticiasInicio(html) deja el index.html publicado como si no llevara
     noticias: para comparar `main` con producción aunque las noticias de una
     y otra sean de días distintos.
   ===================================================================== */
const modelo = require('./rwadar-movil/lib/noticias-sector');

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '=': '&#61;' };
const esc = valor => String(valor).replace(/[&<>"'=]/g, c => ESCAPES[c]);
const atributos = obj => Object.entries(obj).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');

/* La regla de la CSP de las páginas: sin <style>, sin style= ni on…= y sin
   scripts en línea salvo JSON-LD. */
function validaMarcadoEstricto(nombre, contenido) {
  if (/<style\b/i.test(contenido) || /\sstyle\s*=/i.test(contenido) ||
      /\son[a-z]+\s*=/i.test(contenido)) {
    throw new Error(`${nombre} contiene CSS o manejadores inline incompatibles con la CSP`);
  }
  for (const m of contenido.matchAll(/<script\b([^>]*)>/gi)) {
    const attrs = m[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    if (/\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
    throw new Error(`${nombre} contiene un script ejecutable inline`);
  }
}

/* La foto con los atributos del modelo (los mismos que pone el JS). */
function foto(n, clase, papel) {
  const a = modelo.atributosFoto(n, papel);
  if (!a) return `<span class="${clase} nt-foto--sin" aria-hidden="true"></span>`;
  const { src, srcset, sizes, width, height, decoding, loading } = a;
  const img = { alt: '', width, height, decoding, ...(loading ? { loading } : {}), src, srcset, sizes };
  return `<span class="${clase}" aria-hidden="true"><img${atributos(img)}></span>`;
}
/* El crédito, como credito() del JS (fuera del enlace de la tarjeta). */
function credito(n, creditos) {
  const c = modelo.creditoFoto(n, creditos, 'es');
  if (!c) return '';
  if (c.origen === 'ia') return `<span class="nt-credito nt-credito--ia" translate="no" lang="es">${esc(c.texto)}</span>`;
  // La licencia enlaza a su texto (si tiene dirección) y «Wikimedia Commons», a la página del archivo.
  const trozos = c.partes.map(x => (x.enlace
    ? `<a class="nt-credito-enl" href="${esc(x.enlace)}" target="_blank" rel="noopener noreferrer">${esc(x.texto)}</a>` : esc(x.texto)));
  return `<span class="nt-credito nt-credito--foto" translate="no" lang="es">${trozos.join('')}</span>`;
}
/* «CNMV · 11/11/2026», como metaFuente del JS. */
function meta(n) {
  const traducida = modelo.fuenteTraducida(n, 'es');
  return `<span class="nt-meta x-nc-meta"><span class="nt-fuente-corta" lang="${traducida ? 'en' : 'es'}" translate="no">${esc(modelo.fuenteCorta(n, 'es'))}</span>` +
    ` · <time translate="no" lang="es" datetime="${esc(n.fecha)}">${esc(modelo.fechaCorta(n.fecha, 'es'))}</time></span>`;
}

/* Las cuatro de Inicio (una destacada y tres tarjetas), en castellano. Recibe la edición
   (la valida otra vez: misma entrada, misma salida). */
function htmlNoticiasInicio(datos, creditos = null) {
  const limpios = modelo.validarNoticias(datos);
  return limpios.noticias.slice(0, modelo.EN_INICIO).map((n, i) => `<li><a class="x-nc x-cat-${esc(n.categoria)}" href="${esc('/mercado/#' + encodeURIComponent(n.id))}" data-nt-id="${esc(n.id)}">` +
    `${foto(n, 'x-nc-foto', i === 0 ? 'portada' : 'tarjeta')}<span class="x-nc-txt"><span class="x-nc-ante"><span translate="no" lang="es">${esc(modelo.antetitulo(n, 'es'))}</span></span>` +
    `<span class="x-nc-tit" translate="no" lang="es">${esc(n.titulo)}</span><span class="x-nc-porque"><b>Por qué te importa:</b> <span translate="no" lang="es">${esc(n.porQueImporta)}</span></span>${meta(n)}</span></a>${credito(n, creditos)}</li>`).join('');
}
/* La franja «Novedades de hoy» de arriba del todo: el primer titular. */
const TIRA = '<a class="x-tira" id="iniTira" href="/mercado/#noticias" hidden>', TIRA_TXT = '<span class="x-tira-t" id="iniTiraTxt" translate="no" lang="es"></span>';

const LISTA = /<ul class="x-nt x-nt--inicio" id="ntLista"([^>]*)><\/ul>/g;
const ESTADO = '<p class="nt-estado" id="ntEstado" role="status">Cargando las noticias…</p>';
// La nota de la fuente (rwadar-site/index.html): sin saber qué fotos se ven, solo «ilustrativas».
const NOTA_FUENTE = modelo.NOTAS_FOTOS.ilustrativas.es;
const NOTA = `<p class="nt-nota" id="ntNota" hidden>${NOTA_FUENTE}</p>`;
const NOTA_PUBLICADA = /<p class="nt-nota" id="ntNota" translate="no" lang="es">[^<]*<\/p>/;
function unaVez(html, buscado, que) {
  const n = html.split(buscado).length - 1;
  if (n !== 1) throw new Error(`index.html: ${que} aparece ${n} veces (se espera 1)`);
}
/* Mete las noticias en la lista de Inicio (vacía y con hidden en la fuente),
   le quita hidden, le pone la firma, oculta «Cargando las noticias…» y
   enseña la nota de las fotos (la de las tres que se ven). Si algo no está
   como se espera, lanza (el publicador se para). «creditos»: los de
   /datos/fotos-noticias.json, ya validados (modelo.validarCreditosFotos). */
function inyectarNoticiasInicio(html, datos, creditos = null) {
  const listas = [...html.matchAll(LISTA)];
  if (listas.length !== 1) throw new Error(`index.html: la lista de noticias vacía (<ul … id="ntLista" … hidden>) aparece ${listas.length} veces (se espera 1)`);
  const attrs = listas[0][1];
  if (!/\shidden(?=\s|$)/.test(attrs) || /data-nt-prepintado/.test(attrs)) throw new Error('index.html: la lista de noticias de la fuente debe estar vacía y con hidden');
  unaVez(html, ESTADO, '«Cargando las noticias…»');
  unaVez(html, NOTA, 'la nota de las fotos');
  unaVez(html, TIRA, 'la franja de novedades'); unaVez(html, TIRA_TXT, 'el titular de la franja');
  const firma = modelo.firmaPrepintado(modelo.validarNoticias(datos));
  const items = htmlNoticiasInicio(datos, creditos), primera = modelo.validarNoticias(datos).noticias[0];
  const textoNota = modelo.notaFotos(modelo.validarNoticias(datos).noticias.slice(0, modelo.EN_INICIO), creditos, 'es');
  return html
    .replace(TIRA, () => `<a class="x-tira" id="iniTira" href="${esc('/mercado/#' + encodeURIComponent(primera.id))}">`)
    .replace(TIRA_TXT, () => TIRA_TXT.replace('></span>', `>${esc(primera.titulo)}</span>`))
    .replace(LISTA, () => `<ul class="x-nt x-nt--inicio" id="ntLista"${attrs.replace(/\shidden(?=\s|$)/, '')} data-nt-prepintado="${firma}">${items}</ul>`)
    .replace(ESTADO, ESTADO.replace('role="status"', 'role="status" hidden'))
    .replace(NOTA, () => `<p class="nt-nota" id="ntNota" translate="no" lang="es">${esc(textoNota)}</p>`);
}
/* El camino del publicador entero: inyectar y pasar la regla de la CSP. */
function prepararInicioPublicado(html, datos, creditos = null) {
  const salida = inyectarNoticiasInicio(html, datos, creditos);
  validaMarcadoEstricto('index.html con las noticias', salida);
  return salida;
}
/* El index.html publicado, sin las noticias (como lo deja la fuente). */
function sinNoticiasInicio(html) {
  return String(html)
    .replace(/<a class="x-tira" id="iniTira" href="[^"]*">/, () => TIRA)
    .replace(/<span class="x-tira-t" id="iniTiraTxt" translate="no" lang="es">[^<]*<\/span>/, () => TIRA_TXT)
    .replace(/<ul class="x-nt x-nt--inicio" id="ntLista"([^>]*?) data-nt-prepintado="[0-9a-f]{8}">[\s\S]*?<\/ul>/, '<ul class="x-nt x-nt--inicio" id="ntLista"$1 hidden></ul>')
    .replace(ESTADO.replace('role="status"', 'role="status" hidden'), ESTADO)
    .replace(NOTA_PUBLICADA, NOTA);
}

module.exports = { NOTA_FUENTE, esc, validaMarcadoEstricto, htmlNoticiasInicio, inyectarNoticiasInicio, prepararInicioPublicado, sinNoticiasInicio };
