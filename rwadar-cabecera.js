'use strict';
/* La cabecera, el menú de abajo y el pie de RWAdar (23/12/2026, prototipo navegable de Víctor): los mismos en todas las
   páginas. Ordenador: logo · secciones · país · entrar. Móvil: logo · país, y el menú de abajo. Aquí solo está el HTML;
   el aspecto, en assets/interfaz-20261223.css, y el comportamiento, en assets/cabecera-20261223.js.
   `node rwadar-cabecera.js` lo escribe en las páginas a mano, entre sus marcas (--comprobar: solo mira). */
const fs = require('node:fs');
const path = require('node:path');

const CSS = 'assets/interfaz-20261223.css', JS = 'assets/cabecera-20261223.js', DATOS = 'datos/cabecera.json';
const SECCIONES = Object.freeze([
  ['inicio', 'Inicio', '/'], ['ofertas', 'Ofertas', '/#emisiones'], ['noticias', 'Noticias', '/mercado/'],
  ['guardados', 'Guardados', '/#guardados'], ['academy', 'Academy', '/academy/'], ['perfil', 'Perfil', '/#perfil'],
]);
const trazo = (d, t = 20, g = 1.9) => '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + g + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
const ABAJO = Object.freeze([
  ['inicio', 'Inicio', '/', '<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/><path d="M10 20v-5h4v5"/>'],
  ['ofertas', 'Ofertas', '/#emisiones', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" opacity=".65"/><path d="M12 12l6.2-6.2"/>'],
  ['guardados', 'Guardados', '/#guardados', '<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4.2L6 20V5a1 1 0 0 1 1-1z"/>'],
  ['academy', 'Academy', '/academy/', '<path d="M12 5.5 2.8 10 12 14.5 21.2 10z"/><path d="M6.5 12.2V17c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.8"/><path d="M21.2 10v5"/>'],
  ['perfil', 'Perfil', '/#perfil', '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/>'],
]);
/* Solo las cuentas que existen (Víctor, 16/12/2026). Instagram, YouTube y Telegram se añaden aquí cuando las haya. */
const REDES = Object.freeze([
  ['X', 'https://x.com/RWAdarES', '<path fill="currentColor" stroke="none" d="M4 3h3.2l4.3 5.8L16.7 3H20l-6.9 8.2L20.5 21h-3.2l-4.7-6.3L7 21H3.7l7.4-8.8z"/>'],
  ['LinkedIn', 'https://www.linkedin.com/company/rwadar/', '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 10.5V17M8 7.4v.1M11.5 17v-3.6c0-1.5 1-2.6 2.4-2.6s2.4 1.1 2.4 2.6V17"/>'],
]);
const redes = () => '<div class="x-red-lista">' + REDES.map(([n, u, d]) => '<a class="x-red" href="' + u + '" target="_blank" rel="noopener" aria-label="RWAdar en ' + n + '">' + trazo(d, 19) + '</a>').join('') + '</div>';
const pais = () => '<div class="cb-pais" data-cab-pais><button class="cb-pais-btn" type="button" aria-expanded="false" aria-label="Cambiar tu país de residencia"><i></i><span translate="no">España</span></button></div>';
const campana = (id, n) => '<button class="campana" id="' + id + '" type="button" hidden aria-label="Avisos, ninguno sin leer">' + trazo('<path d="M6.7 9.8a5.3 5.3 0 0 1 10.6 0c0 6 2.2 6.2 2.2 7.2h-15c0-1 2.2-1.2 2.2-7.2z"/><path d="M9.7 20h4.6"/>', 20, 1.75) + '<span class="campana-n" id="' + n + '" aria-hidden="true" translate="no" hidden>0</span></button>';

function barraAbajo(activa = '', { pestanas = false } = {}) {
  return '<nav class="cb-abajo" id="cbAbajo" aria-label="Navegación principal">' + ABAJO.map(([id, n, h, d]) => '<a href="' + h + '" data-cb-ir="' + id + '"' + (id === activa ? ' aria-current="page"' : '') + '>' + trazo(d, 23) +
    (pestanas && id === 'perfil' ? '<span class="movil-nav-insignia movil-nav-insignia-avisos" id="movilGuardadosBadge" hidden>0</span>' : '') + '<span>' + n + '</span></a>').join('') + '</nav>';
}
/* activa: la sección en la que está la página. inicio: la portada, que lleva además la campana y la cuenta. */
function cabecera({ activa = '', abajo = true, inicio = false } = {}) {
  return '<header class="cb" id="cbCabecera" data-cabecera><div class="cb-in"><a class="cb-marca" href="/" data-cb-ir="inicio" aria-label="RWAdar · Inicio"><img src="/assets/marca-radar-20261201.svg" width="38" height="38" alt=""><span class="cb-nombre" translate="no">RWA<b>dar</b><small translate="yes">Ofertas y plataformas tokenizadas</small></span></a>' +
    '<nav class="cb-nav" aria-label="Secciones">' + SECCIONES.map(([id, n, h]) => '<a href="' + h + '" data-cb-ir="' + id + '"' + (id === activa ? ' aria-current="page"' : '') + '>' + n + '</a>').join('') + '</nav>' +
    '<div class="cb-der">' + (inicio ? campana('btnAvisos', 'btnAvisosN') : '') + pais() +
    (inicio ? '<button class="cb-entrar" id="btnCuenta" type="button" disabled>Entrar</button>' : '<a class="cb-entrar" href="/acceso" data-cb-entrar>Entrar</a>') + '</div></div></header>' +
    (abajo ? barraAbajo(activa, { pestanas: inicio }) : '');
}
const ENLACES_PIE = Object.freeze([['Noticias', '/mercado/'], ['Plataformas', '/#tool'], ['Mercado', '/mercado/#tokenizacion'], ['Aprende', '/aprende/'], ['Guías', '/guias/'], ['Comparar ofertas', '/comparar/'],
  ['Metodología', '/metodologia'], ['Quién está detrás', '/quienes-somos/'], ['Cómo gana dinero', '/como-gana-dinero/'], ['Preguntas frecuentes', '/preguntas/'], ['Novedades de RWAdar', '/novedades-rwadar/'],
  ['Transparencia comercial', '/transparencia-comercial'], ['Privacidad y aviso legal', '/privacidad'], ['Contacto', 'mailto:rwadares@gmail.com'], ['Crear cuenta', '/acceso?modo=registro']]);
const idiomaBotones = () => '<span class="x-idioma" role="group" aria-label="Idioma · Language"><button type="button" data-elegir-idioma="es" lang="es" translate="no" aria-label="Español">ES</button>' +
  '<button type="button" data-elegir-idioma="en" lang="en" translate="no" aria-label="English">EN</button></span>';
/* extra: los enlaces propios de las fichas (CSV, RSS…). idioma: false donde la página no se traduce. */
function pie({ idioma = true, extra = [], id = '' } = {}) {
  return '<footer class="x-pie"' + (id ? ' id="' + id + '"' : '') + '><div class="x-pie-in"><p><strong>RWAdar informa y compara.</strong> No ofrece asesoramiento financiero, no vende productos y no custodia dinero. RWAdar es gratuito. Hoy no cobramos nada: ni a ti ni a las plataformas por aparecer mejor. Invertir tiene riesgos, incluida la pérdida del capital.</p>' +
    '<nav aria-label="Más de RWAdar">' + [...ENLACES_PIE, ...extra].map(([n, h]) => '<a href="' + h + '">' + n + '</a>').join('') + '</nav>' +
    '<div class="x-pie-fin">' + redes() + (idioma ? idiomaBotones() : '') + '</div></div></footer>';
}
const ENLACE_CSS = '<link rel="stylesheet" href="/' + CSS + '">', ENLACE_JS = '<script src="/' + JS + '" defer></script>';

/* Los países del selector: código, nombre en los dos idiomas y cuántas ofertas principales puede contratar ya alguien de
   ese país (disponibles y con requisitos). Se pide al abrirlo. */
function datosCabecera(catalogo) {
  const { listaPaises, nombrePais, estadoEnPais } = require('./rwadar-movil/lib/disponibilidad-pais');
  const principales = catalogo.ofertas.filter(o => o.coleccion === 'principales');
  const cuenta = (c, e) => principales.filter(o => estadoEnPais(o, c).estado === e).length;
  return JSON.stringify({ revision: catalogo.revision, paises: listaPaises('es').map(p => [p.codigo, p.nombre, nombrePais(p.codigo, 'en'), cuenta(p.codigo, 'disponible'), cuenta(p.codigo, 'con_requisitos')]) }) + '\n';
}

/* ---- Páginas escritas a mano ---- */
const SITIO = path.join(__dirname, 'rwadar-site');
const A_MANO = Object.freeze({
  'index.html': { activa: 'inicio', inicio: true }, 'mercado/index.html': { activa: 'noticias' }, 'aprende/index.html': {}, 'noticias/index.html': { activa: 'noticias' },
  'novedades-rwadar/index.html': {}, 'privacidad.html': {}, 'transparencia-comercial.html': {}, 'para-empresas.html': {}, '404.html': {}, 'acceso.html': { idioma: false, activa: 'perfil' },
});
const TROZOS = Object.freeze({ cab: o => cabecera({ ...o, abajo: false }), pie: o => pie(o) + barraAbajo(o.activa, { pestanas: o.inicio }), redes });
function escribirAMano(html, opciones, nombre) {
  for (const [marca, hacer] of Object.entries(TROZOS)) {
    const re = new RegExp('<!--' + marca + ':ini-->[\\s\\S]*?<!--' + marca + ':fin-->');
    if (!re.test(html)) { if (marca === 'redes') continue; throw new Error(nombre + ': faltan las marcas ' + marca + ':ini y ' + marca + ':fin'); }
    html = html.replace(re, () => '<!--' + marca + ':ini-->' + hacer(opciones) + '<!--' + marca + ':fin-->');
  }
  return html;
}
const paginasAMano = () => new Map(Object.entries(A_MANO).map(([n, o]) => [n, escribirAMano(fs.readFileSync(path.join(SITIO, n), 'utf8'), o, n)]));
module.exports = { CSS, JS, DATOS, SECCIONES, REDES, ENLACE_CSS, ENLACE_JS, cabecera, barraAbajo, pie, redes, idiomaBotones, trazo, datosCabecera, paginasAMano, A_MANO };

if (require.main === module) {
  const comprobar = process.argv.includes('--comprobar');
  let n = 0;
  for (const [nombre, html] of paginasAMano()) {
    const ruta = path.join(SITIO, nombre);
    if (fs.readFileSync(ruta, 'utf8') === html) continue;
    n++;
    if (!comprobar) fs.writeFileSync(ruta, html, 'utf8');
  }
  if (comprobar && n) { console.error('Hay ' + n + ' página(s) con la cabecera antigua: ejecuta node rwadar-cabecera.js'); process.exit(1); }
  console.log(comprobar ? 'Cabecera única al día.' : 'Cabecera escrita en ' + n + ' página(s).');
}
