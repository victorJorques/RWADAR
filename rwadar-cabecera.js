'use strict';
/* La cabecera, el menú de abajo y el pie de RWAdar (23/12/2026, prototipo navegable de Víctor): los mismos en todas las
   páginas. Ordenador: logo · secciones · país · entrar. Móvil: logo · país, y el menú de abajo. Aquí solo está el HTML;
   el aspecto, en assets/interfaz-20261223.css, y el comportamiento, en assets/cabecera-20261223.js.
   `node rwadar-cabecera.js` lo escribe en las páginas a mano, entre sus marcas (--comprobar: solo mira). */
const fs = require('node:fs');
const path = require('node:path');

const CSS = 'assets/interfaz-20261223.css', JS = 'assets/cabecera-20261223.js', DATOS = 'datos/cabecera.json';
const SECCIONES = Object.freeze([
  ['inicio', 'Inicio', '/'], ['ofertas', 'Ofertas', '/#emisiones'], ['guardados', 'Guardados', '/#guardados'], ['academy', 'Academy', '/academy/'],
  ['perfil', 'Perfil', '/#perfil'], ['noticias', 'Noticias', '/mercado/'], ['mercado', 'Mercado', '/mercado/#tokenizacion'], ['plataformas', 'Plataformas', '/#tool'],
]);
const trazo = (d, t = 20, g = 1.9) => '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + g + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
const ABAJO = Object.freeze([
  ['inicio', 'Inicio', '/', '<path fill="currentColor" stroke="none" d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z"/>'],
  ['ofertas', 'Ofertas', '/#emisiones', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><path d="M12 12l6.5-6.5"/>'],
  ['guardados', 'Guardados', '/#guardados', '<path fill="currentColor" stroke="none" d="M12 21s-7-4.6-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.4 12 21 12 21z"/>'],
  ['academy', 'Academy', '/academy/', '<path fill="currentColor" stroke="none" d="M12 4 2 9l10 5 10-5zM6 11.9V16c0 2.6 12 2.6 12 0v-4.1l-6 3z"/>'],
  ['perfil', 'Perfil', '/#perfil', '<path fill="currentColor" stroke="none" d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm-9 9c1-4 5-6 9-6s8 2 9 6z"/>'],
]);
/* Solo las cuentas que existen (Víctor, 16/12/2026). YouTube y Telegram se añaden aquí cuando las haya. */
const REDES = Object.freeze([
  ['X', 'https://x.com/RWAdarES', '<path fill="currentColor" stroke="none" d="M4 3h3.2l4.3 5.8L16.7 3H20l-6.9 8.2L20.5 21h-3.2l-4.7-6.3L7 21H3.7l7.4-8.8z"/>'],
  ['LinkedIn', 'https://www.linkedin.com/company/rwadar/', '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8 10.5V17M8 7.4v.1M11.5 17v-3.6c0-1.5 1-2.6 2.4-2.6s2.4 1.1 2.4 2.6V17"/>'],
]);
// Glifo de Instagram de Simple Icons. El Reel solo se abre a petición del usuario.
const instagramInicio = '<a class="x-red ig-perfil" href="https://www.instagram.com/rwadares/" target="_blank" rel="noopener noreferrer" aria-label="RWAdar en Instagram"><svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg></a>';
/* El Reel de @rwadares (28/12/2026, Víctor: «que se vea directamente desde la pestaña y pulsando dos veces o al icono de
   Instagram que te lleve ya a la página de insta»). Con el archivo del vídeo en rwadar-site/assets/inicio/ (REEL.video) se
   reproduce dentro, con sonido y al tocar; sin él, la portada real del Reel abre Instagram. Nunca empieza solo.
   El día que llegue el vídeo: admitirlo en ARCHIVOS_PUBLICABLES (rwadar-publicacion-segura.js), H.264/AAC con «faststart» y
   muy por debajo de los 25 MiB de Cloudflare Pages, y probar sonido, pausa, pantalla completa y los dos toques a 320 px. */
const REEL = Object.freeze({ enlace: 'https://www.instagram.com/reel/DhfnehvAASD/', portada: '/assets/inicio/reel-portada-20261228.webp', video: 'assets/inicio/reel-rwadares-20261228.mp4' });
const hayVideoReel = () => fs.existsSync(path.join(__dirname, 'rwadar-site', REEL.video));
const reelInicio = () => {
  const destino = '<a class="rw-destino" translate="no" href="' + REEL.enlace + '" target="_blank" rel="noopener noreferrer"><span lang="es">Ver Reel en Instagram ↗</span><span lang="en">Watch on Instagram ↗</span></a>';
  const fondo = '<img class="rw-reel-fondo" src="' + REEL.portada + '" width="720" height="1280" loading="lazy" decoding="async" alt="">';
  const play = '<span class="rw-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 5.2v13.6L19 12z"/></svg></span>';
  const medio = hayVideoReel()
    ? '<video class="rw-reel-medio" playsinline preload="none" poster="' + REEL.portada + '" src="/' + REEL.video + '" width="720" height="1280"></video>' +
      '<button class="rw-reel-toque" type="button" data-reel-toque aria-pressed="false" aria-label="Reproducir el Reel de @rwadares. Con dos toques se abre en Instagram">' + play + '</button>' +
      '<span class="rw-reel-mandos"><button type="button" data-reel-sonido aria-pressed="false" aria-label="Quitar el sonido">' + trazo('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/>', 18) + '</button>' +
      '<button type="button" data-reel-completa aria-label="Ver a pantalla completa">' + trazo('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 18) + '</button></span>'
    : '<a class="rw-reel-toque" href="' + REEL.enlace + '" target="_blank" rel="noopener noreferrer" aria-label="Ver el nuevo Reel de @rwadares en Instagram"><img class="rw-reel-medio" src="' + REEL.portada + '" width="720" height="1280" loading="lazy" decoding="async" alt="">' + play + '</a>';
  return '<div class="rw-publicacion"><div class="rw-reel" data-reel="' + REEL.enlace + '">' + fondo + medio + '<strong translate="no">@rwadares</strong>' + destino + '</div></div>';
};
const redes = (opciones = {}) => '<div class="x-red-lista">' + REDES.map(([n, u, d]) => '<a class="x-red" href="' + u + '" target="_blank" rel="noopener" aria-label="RWAdar en ' + n + '">' + trazo(d, 19) + '</a>').join('') + (opciones.inicio ? instagramInicio : '') + '</div>' + (opciones.inicio ? reelInicio() : '');
const pais = () => '<div class="cb-pais" data-cab-pais><button class="cb-pais-btn" type="button" aria-expanded="false" aria-label="Cambiar tu país de residencia"><i aria-hidden="true">🇪🇸</i><span translate="no">España</span></button></div>';
/* La franja verde de debajo de la cabecera y la lupa (25/12/2026, versión 22 del prototipo de Víctor). */
const franja = () => '<p class="cb-gratis"><b>Gratuito.</b> <span>Hoy no cobramos nada: ni a ti ni a las plataformas por aparecer mejor.</span></p>';
const lupa = () => '<a class="cb-lupa" href="/#emisiones" data-cb-buscar aria-label="Buscar ofertas">' + trazo('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', 20, 2.2) + '</a>';
const campana = (id, n) => '<button class="campana" id="' + id + '" type="button" hidden aria-label="Avisos, ninguno sin leer">' + trazo('<path d="M6.7 9.8a5.3 5.3 0 0 1 10.6 0c0 6 2.2 6.2 2.2 7.2h-15c0-1 2.2-1.2 2.2-7.2z"/><path d="M9.7 20h4.6"/>', 20, 1.75) + '<span class="campana-n" id="' + n + '" aria-hidden="true" translate="no" hidden>0</span></button>';

function barraAbajo(activa = '', { pestanas = false } = {}) {
  return '<nav class="cb-abajo" id="cbAbajo" aria-label="Navegación principal">' + ABAJO.map(([id, n, h, d]) => '<a href="' + h + '" data-cb-ir="' + id + '"' + (id === activa ? ' aria-current="page"' : '') + '>' + trazo(d, 23) +
    (pestanas && id === 'perfil' ? '<span class="movil-nav-insignia movil-nav-insignia-avisos" id="movilGuardadosBadge" hidden>0</span>' : '') + '<span>' + n + '</span></a>').join('') + '</nav>';
}
/* activa: la sección en la que está la página. inicio: la portada, que lleva además la campana y la cuenta. */
function cabecera({ activa = '', abajo = true, inicio = false } = {}) {
  return '<header class="cb" id="cbCabecera" data-cabecera><div class="cb-in"><a class="cb-marca" href="/" data-cb-ir="inicio" aria-label="RWAdar · Inicio"><img src="/assets/marca-radar-20261201.svg" width="38" height="38" alt=""><span class="cb-nombre" translate="no">RWA<b>dar</b><small translate="yes">Ofertas y plataformas tokenizadas</small></span></a>' +
    '<nav class="cb-nav" aria-label="Secciones">' + SECCIONES.map(([id, n, h]) => '<a href="' + h + '" data-cb-ir="' + id + '"' + (id === activa ? ' aria-current="page"' : '') + '>' + n + '</a>').join('') + '</nav>' +
    '<div class="cb-der">' + (inicio ? campana('btnAvisos', 'btnAvisosN') : '') + lupa() + pais() +
    (inicio ? '<button class="cb-entrar" id="btnCuenta" type="button" disabled>Entrar</button>' : '<a class="cb-entrar" href="/acceso" data-cb-entrar>Entrar</a>') + '</div></div></header>' + franja() +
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
module.exports = { CSS, JS, DATOS, SECCIONES, REDES, REEL, ENLACE_CSS, ENLACE_JS, cabecera, barraAbajo, pie, redes, idiomaBotones, trazo, datosCabecera, paginasAMano, A_MANO };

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
