// Candado de las lecciones en la web (petición de Víctor del 08/11/2026): «que
// esté bloqueado Academy, que solo se desbloquee al crearse la cuenta, que salga
// difuminada la página con un candado y que al registrarse y entrar se
// desbloquee». Desde su plan «Escalón 2» (23/12/2026) ya no se difumina nada: el
// índice /academy/ y el bloque de la portada se leen enteros, la primera lección
// se abre sin cuenta y un recuadro invita a crearla para el resto; solo una sesión
// confirmada por /api/acceso/sesion lo quita (assets/academy-candado-20261108.js,
// con la pasarela acceso-privado.js).
// Desde el boceto de Víctor del 28/12/2026 el índice es «Academy», la primera lección en una tarjeta, el tutorial 3D y
// «Tu recorrido» (una pestaña por nivel): el candado envuelve «Tu recorrido» y su recuadro va DETRÁS de las lecciones.
// La puerta de las lecciones sigue en el servidor (academy-cuenta.test.mjs).
//
// Tres partes: el HTML generado, el script en una VM con la pasarela de verdad
// (siempre) y Chromium con el worker local (solo si Playwright está instalado;
// en CI no lo está y esa parte se omite).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const SITIO = path.join(RAIZ, 'rwadar-site');
const PUBLICADO = path.join(RAIZ, 'rwadar-publicado');
const academyMod = require('../rwadar-academy.js');
const { ingles } = require('../rwadar-movil/lib/idioma.js');
const { ARCHIVOS_PUBLICABLES } = require('../rwadar-publicacion-segura.js');
const lee = relativa => fs.readFileSync(path.join(SITIO, ...relativa.split('/')), 'utf8');
const bridge = lee('assets/acceso-privado.js');
const candadoJS = lee('assets/academy-candado-20261108.js');
const candadoCSS = lee('assets/academy-candado-20261108.css');
const indice = lee('academy/index.html');
const portada = lee('index.html');
const bloquePortada = portada.slice(portada.indexOf('<!--academy:ini-->'), portada.indexOf('<!--academy:fin-->'));
const FALLO = 'No hemos podido comprobar tu sesión. Recarga la página.';
const TEXTOS = {
  'La primera lección, sin cuenta. El resto, con tu cuenta gratuita': 'The first lesson, no account needed. The rest, with your free account',
  'Es gratis: solo necesitas un correo y una contraseña.': "It's free: all you need is an email address and a password.",
  'Crear cuenta gratis': 'Create a free account',
  'Ya tengo cuenta: entrar': 'I already have an account: sign in',
  [FALLO]: "We couldn't check your session. Reload the page.",
  // Revisión del 08/11/2026: «comprobando» y textos con cuenta del índice y de la portada.
  'Comprobando tu sesión…': 'Checking your session…',
  'Gratis con tu cuenta': 'Free with your account',
  'Lecciones desbloqueadas': 'Lessons unlocked',
  'Cada nivel responde a una pregunta. Ya puedes abrir todas las lecciones: un resumen de 30 segundos, un test corto y la fecha de la última revisión legal.':
    'Each level answers a question. You can now open every lesson: a 30-second summary, a short quiz and the latest legal review date.',
};

// El candado de una página: el recuadro (fuera) y las lecciones (dentro). En el bloque de la portada del sitio el
// recuadro va delante de las lecciones; en el índice /academy/ (28/12/2026), detrás de «Tu recorrido».
function partesCandado(html) {
  const ini = html.indexOf('<div class="candado" data-academy-candado data-estado="bloqueado">');
  assert.ok(ini > 0, 'el candado nace bloqueado en el HTML');
  const marcaContenido = '<div class="candado-contenido" data-academy-candado-contenido>';
  const iniContenido = html.indexOf(marcaContenido, ini);
  assert.ok(iniContenido > ini, 'el contenido nace a la vista, sin inert ni aria-hidden');
  const iniCapa = html.indexOf('<div class="candado-capa" data-academy-candado-capa>', ini);
  assert.ok(iniCapa > ini, 'el recuadro va dentro del candado');
  if (iniCapa < iniContenido) return { caja: html.slice(ini, iniContenido), resto: html.slice(iniContenido), ini, antes: html.slice(0, iniContenido), detras: false };
  const finCaja = html.indexOf('</section>', iniCapa) + '</section>'.length;
  return { caja: html.slice(iniCapa, finCaja), resto: html.slice(iniContenido, iniCapa), ini, antes: html.slice(0, iniContenido), detras: true, finCaja };
}

test('el índice y la portada enseñan todas las lecciones y un recuadro que dice cuál es abierta y cuáles piden cuenta', () => {
  for (const [nombre, html, nivelTitulo] of [['academy/index.html', indice, 'h2'], ['index.html (bloque de lecciones)', bloquePortada, 'h4']]) {
    const enIndice = nombre === 'academy/index.html';
    const { caja, resto, antes: previo, detras } = partesCandado(html);
    // En el índice el recuadro va detrás de «Tu recorrido», sin taparlo; en la portada del sitio, delante.
    assert.equal(detras, enIndice, nombre);
    // Las nueve lecciones van dentro del contenido del candado, ninguna en el recuadro.
    const lecciones = [...resto.matchAll(/href="\/academy\/([a-z0-9-]+)"/g)].map(m => m[1]);
    assert.equal(lecciones.length, 9, nombre);
    assert.equal(new Set(lecciones).size, 9, nombre);
    assert.doesNotMatch(caja, /href="\/academy\/[a-z0-9-]+"/, nombre);
    // Desde el 28/12/2026 (boceto de Víctor) el índice abre con la tarjeta de la primera lección, la que se lee sin cuenta.
    const antes = [...previo.matchAll(/href="\/academy\/([a-z0-9-]+)"/g)].map(m => m[1]);
    assert.deepEqual(antes, enIndice ? lecciones.slice(0, 1) : [], nombre + ': antes del bloque, solo la lección abierta');
    // Solo la primera lección dice que se abre sin cuenta; las demás, con la cuenta gratuita.
    const [sinCuenta, conCuenta] = enIndice ? ['<span data-academy-sin-cuenta>Sin cuenta</span>', '<span data-academy-sin-cuenta>Cuenta gratuita</span>']
      : ['Ábrela sin cuenta', '>Con cuenta gratuita<'];
    assert.equal(resto.split(sinCuenta).length - 1, 1, nombre);
    assert.equal(resto.split(conCuenta).length - 1, 8, nombre);
    assert.ok(resto.indexOf(sinCuenta) < resto.indexOf(conCuenta), nombre);
    // El recuadro: candado SVG sin emoji, título, «es gratis», dos botones y la línea del fallo de red.
    assert.match(caja, /<svg class="candado-icono"[^>]*aria-hidden="true" focusable="false">/);
    assert.match(caja, new RegExp(`<${nivelTitulo} class="candado-tit" id="candado(?:Academy|Portada)Tit">La primera lección, sin cuenta\\. El resto, con tu cuenta gratuita</${nivelTitulo}>`));
    assert.match(caja, /<section class="candado-caja" aria-labelledby="candado(?:Academy|Portada)Tit">/);
    assert.ok(caja.includes('<p class="candado-espera">Comprobando tu sesión…</p>\n          <p class="candado-txt">Es gratis: solo necesitas un correo y una contraseña.</p>'),
      nombre + ': «Comprobando tu sesión…» va antes del texto y los botones');
    assert.ok(caja.includes('<a class="candado-boton candado-boton-p" href="/acceso?volver=/academy/">Crear cuenta gratis</a>'));
    assert.ok(caja.includes('<a class="candado-boton candado-boton-s" href="/acceso?volver=/academy/&amp;vista=entrar">Ya tengo cuenta: entrar</a>'));
    assert.ok(caja.includes('<p class="candado-error" data-academy-candado-error role="status"></p>'), 'la línea del fallo nace vacía');
    // El recuadro no es inerte ni se oculta al lector: es lo único que oye del bloque.
    assert.ok(!/\sinert[\s>]/.test(caja) && !/<(?:div|section|p|h\d)[^>]*aria-hidden/.test(caja));
    assert.doesNotMatch(caja, /[\u{1F300}-\u{1FAFF}]/u, 'sin emojis');
    // Y el contenido bloqueado se cierra antes de que acabe el bloque.
    assert.equal((resto.match(/data-academy-candado-contenido/g) || []).length, 1);
  }
  assert.equal(academyMod.ALTA_ACADEMY, '/acceso?volver=/academy/');
  assert.equal(academyMod.ENTRAR_ACADEMY, '/acceso?volver=/academy/&vista=entrar');
  // El tutorial 3D sigue nítido y público: fuera del candado en las dos páginas. En el índice
  // (28/12/2026) es una fila bajo la tarjeta de la primera lección, antes de «Tu recorrido».
  assert.equal((indice.match(/href="\/#explain"/g) || []).length, 1);
  assert.ok(indice.indexOf('<a class="ac-ini-tut" href="/#explain">') > 0 && indice.indexOf('<a class="ac-ini-tut" href="/#explain">') < partesCandado(indice).ini);
  assert.ok(portada.indexOf('Empezar tutorial 3D') < portada.indexOf('data-academy-candado'));
  assert.equal((portada.match(/data-academy-candado /g) || []).length, 1, 'un solo candado en la portada: el de las lecciones');
});

// Boceto de Víctor del 28/12/2026 (antes, revisión del 08/11/2026, hallazgos 4, 5 y 6).
test('el índice abre con «Academy», la primera lección y el tutorial 3D; «Tu recorrido» va dentro del candado y el recuadro, detrás', () => {
  const { resto, ini, finCaja } = partesCandado(indice);
  const iniCab = indice.indexOf('<header class="ac-portada-cab ac-ini-cab">'), finCab = indice.indexOf('</header>', iniCab);
  assert.ok(iniCab > 0 && finCab > iniCab && finCab < ini);
  const cabecera = indice.slice(iniCab, finCab);
  // La cabecera: «Academy» y el número real de lecciones; ni invita a crear la cuenta ni repite el botón del recuadro.
  assert.ok(cabecera.includes('<h1>Academy</h1>\n    <p class="ac-ini-n">9 lecciones</p>'));
  assert.ok(!cabecera.includes('/acceso') && !cabecera.includes('data-academy-sin-cuenta') && !cabecera.includes('href='));
  // Entre la cabecera y el candado, solo la tarjeta de la primera lección y la fila del tutorial 3D.
  assert.deepEqual([...indice.slice(finCab, ini).matchAll(/<section[^>]*>/g)].map(m => m[0]), ['<section class="ac-ini-hero" aria-labelledby="iniLecTit">']);
  assert.deepEqual([...indice.slice(finCab, ini).matchAll(/href="([^"]+)"/g)].map(m => m[1]), ['/academy/que-significa-tokenizar-un-activo', '/#explain']);
  // Dentro del candado: «Tu recorrido», sus pestañas (ocultas sin JavaScript), los tres niveles en orden y «Ver mi progreso».
  const orden = ['<section class="ac-rec" aria-labelledby="recTit" data-academy-recorrido>', '<h2 id="recTit">Tu recorrido</h2>',
    '<p class="ac-rec-abierto" data-academy-con-cuenta hidden>Lecciones desbloqueadas</p>', '<div class="ac-rec-pest" role="tablist" aria-labelledby="recTit" hidden>',
    '<section class="ac-rec-panel" id="principiante"', '<section class="ac-rec-panel" id="intermedio"', '<section class="ac-rec-panel" id="avanzado"',
    '<details class="ac-prog">', 'data-academy-progreso>'].map(marca => resto.indexOf(marca));
  assert.ok(orden.every((p, i) => p >= 0 && (i === 0 || p > orden[i - 1])), JSON.stringify(orden));
  // Ningún nivel nace oculto: sin JavaScript se leen los tres.
  assert.doesNotMatch(resto, /<section class="ac-rec-panel"[^>]*\shidden/);
  // Detrás del recuadro, la nota del progreso y el aviso legal; nada de la portada anterior.
  assert.ok(finCaja < indice.indexOf('<p class="ac-nota">') && indice.indexOf('<p class="ac-nota">') < indice.indexOf('<section class="ac-legal" id="aviso-legal"'));
  assert.doesNotMatch(indice, /Entiende el RWA|Ruta gratuita|Empieza aquí: fundamentos|class="x-ruta|class="ac-tarjeta|class="ac-saltos|ac-hero/);
  // La portada marca lo que solo vale sin cuenta y trae su versión con cuenta, oculta.
  for (const marca of ['<p class="etiq" data-academy-sin-cuenta>Gratis con tu cuenta</p>', '<p class="etiq" data-academy-con-cuenta hidden>Lecciones desbloqueadas</p>',
    '<p data-academy-sin-cuenta>Cada nivel responde a una pregunta. Lee la primera sin cuenta y crea la tuya gratis para abrir el resto',
    '<p data-academy-con-cuenta hidden>Cada nivel responde a una pregunta. Ya puedes abrir todas las lecciones:']) assert.ok(bloquePortada.includes(marca), marca);
  // Con "publico", la misma portada sin candado ni coletillas de cuenta: las nueve filas, a la vista.
  const academy = academyMod.cargarAcademy();
  const publico = academyMod.construirSalidas({ ...academy, acceso: 'publico' }).get(path.join(SITIO, 'academy', 'index.html'));
  assert.ok(publico.includes('<section class="ac-rec" aria-labelledby="recTit" data-academy-recorrido>') && publico.includes('<a class="ac-ini-tut" href="/#explain">'));
  assert.equal((publico.match(/<a class="ac-rec-fila" href="\/academy\/[a-z0-9-]+" data-academy-tarjeta=/g) || []).length, 9);
  assert.ok(!publico.includes('data-academy-sin-cuenta') && !publico.includes('data-academy-con-cuenta') && !/Cuenta gratuita|Sin cuenta/.test(publico));
});

test('las dos páginas cargan la misma hoja y el mismo script del candado, publicables y con huella', () => {
  for (const html of [indice, portada]) {
    assert.equal((html.match(/<link rel="stylesheet" href="\/assets\/academy-candado-20261108\.css">/g) || []).length, 1);
    // En <head> y sin defer, justo detrás de idioma-previo: marca html.candado-comprobando
    // antes de pintar (revisión del 08/11/2026). Pregunta por la sesión en DOMContentLoaded,
    // con la pasarela (diferida) ya cargada.
    assert.equal((html.match(/<script src="\/assets\/academy-candado-20261108\.js"><\/script>/g) || []).length, 1);
    assert.equal((html.match(/academy-candado-20261108\.js/g) || []).length, 1);
    // idioma-previo lleva el diccionario inglés en data-idioma-en (Inicio, también el de la campana).
    assert.match(html, /<script src="\/assets\/idioma-previo-20261104\.js" data-idioma-en="\/assets\/idioma-en-20261022\.js(?: \/assets\/idioma-en-avisos-20261112\.js)?"><\/script>\n<script src="\/assets\/academy-candado-20261108\.js"><\/script>/);
    assert.ok(html.indexOf('/assets/academy-candado-20261108.js') < html.indexOf('</head>'));
  }
  assert.match(candadoJS, /if \(document\.readyState === 'loading'\) document\.addEventListener\('DOMContentLoaded', iniciar, \{ once: true \}\);/);
  assert.ok(ARCHIVOS_PUBLICABLES.includes('assets/academy-candado-20261108.css'));
  assert.ok(ARCHIVOS_PUBLICABLES.includes('assets/academy-candado-20261108.js'));
  // Las lecciones no lo cargan: allí la puerta es del servidor.
  const leccion = lee('academy/que-significa-tokenizar-un-activo.html');
  assert.ok(!leccion.includes('academy-candado') && !leccion.includes('data-academy-candado'));
  assert.equal(academyMod.CANDADO_CSS, '/assets/academy-candado-20261108.css');
  assert.equal(academyMod.CANDADO_JS, '/assets/academy-candado-20261108.js');
});

test('con "acceso": "publico" no hay candado en ninguna de las dos páginas', () => {
  const academy = academyMod.cargarAcademy();
  const salidas = academyMod.construirSalidas({ ...academy, acceso: 'publico' });
  for (const nombre of ['academy/index.html', 'index.html']) {
    const html = salidas.get(path.join(SITIO, ...nombre.split('/')));
    assert.ok(!html.includes('data-academy-candado') && !html.includes('candado-contenido'), nombre);
  }
  assert.ok(!salidas.get(path.join(SITIO, 'academy', 'index.html')).includes('academy-candado-20261108'));
});

test('el recuadro no difumina ni tapa las lecciones, respeta el movimiento reducido y no usa estilos en línea', () => {
  assert.doesNotMatch(candadoCSS, /blur\(|pointer-events:none|user-select:none|max-height:640px|position:sticky/);
  assert.match(candadoCSS, /@media \(prefers-reduced-motion:reduce\)\{\s*\.candado \.candado-boton\{transition:none\}/);
  assert.match(candadoCSS, /\.candado-capa\[hidden\]\{display:none!important\}/);
  assert.match(candadoCSS, /--candado-verde:#25E39A/);
  // Comprobando: sin invitaciones, con «Comprobando tu sesión…».
  assert.match(candadoCSS, /html\.candado-comprobando \.candado \.candado-espera\{display:block\}/);
  assert.match(candadoCSS, /html\.candado-comprobando \.candado \.candado-txt,html\.candado-comprobando \.candado \.candado-acciones\{display:none\}/);
  assert.match(candadoCSS, /\[data-academy-sin-cuenta\]\[hidden\],\[data-academy-con-cuenta\]\[hidden\]\{display:none!important\}/);
  for (const html of [indice, bloquePortada]) assert.doesNotMatch(partesCandado(html).caja, /\sstyle=|\son[a-z]+=|<style/i);
  // El script no lee cookies, no pinta HTML y no llama a la red por su cuenta: usa la pasarela.
  assert.doesNotMatch(candadoJS, /innerHTML|fetch\(|XMLHttpRequest|document\.cookie|localStorage|sessionStorage/);
  assert.match(candadoJS, /acceso\.verificar\(\)/);
});

test('los textos del candado tienen su inglés en el diccionario de la web y la app', () => {
  for (const [es, en] of Object.entries(TEXTOS)) assert.equal(ingles(es), en, es);
  assert.ok(candadoJS.includes(`const FALLO = '${FALLO}';`));
  const web = lee('assets/idioma-en-20261022.js');
  assert.equal(web, fs.readFileSync(path.join(RAIZ, 'rwadar-movil', 'lib', 'idioma-en.js'), 'utf8'), 'copia de la web al día');
});

/* ---- El script con la pasarela de verdad, en una VM ---- */
const tick = async (veces = 8) => { for (let i = 0; i < veces; i++) await new Promise(resolver => setImmediate(resolver)); };
function elemento(documento, atributos = {}) {
  const attrs = new Map(Object.entries(atributos));
  return { hidden: false, textContent: '', attrs,
    getAttribute: n => attrs.has(n) ? attrs.get(n) : null, hasAttribute: n => attrs.has(n),
    setAttribute(n, v) { attrs.set(n, String(v)); }, removeAttribute(n) { attrs.delete(n); },
    focus() { documento.activeElement = this; } };
}
// Un candado: la raíz, la capa con el recuadro (título y botón) y el contenido
// (el primer enlace y el destino de un ancla, #intermedio).
function candadoFalso(documento) {
  const e = atributos => elemento(documento, atributos);
  const raiz = e({ 'data-academy-candado': '', 'data-estado': 'bloqueado' });
  const contenido = e({ 'data-academy-candado-contenido': '' });
  const capa = e({ 'data-academy-candado-capa': '' });
  const linea = e({ 'data-academy-candado-error': '', role: 'status' });
  const titulo = e({ class: 'candado-tit' }), boton = e({ href: '/acceso?volver=/academy/' });
  const primerEnlace = e({ href: '/academy/que-significa-tokenizar-un-activo' }), destino = e({ id: 'intermedio' });
  capa.contains = x => [capa, titulo, boton].includes(x);
  contenido.contains = x => [contenido, primerEnlace, destino].includes(x);
  contenido.querySelector = sel => sel === 'a[href]' ? primerEnlace : null;
  raiz.querySelector = sel => ({ '[data-academy-candado-contenido]': contenido, '[data-academy-candado-capa]': capa,
    '[data-academy-candado-error]': linea, '.candado-tit': titulo })[sel] || null;
  const estado = () => ({ estado: raiz.getAttribute('data-estado'), inert: contenido.hasAttribute('inert'),
    ariaHidden: contenido.getAttribute('aria-hidden'), capaOculta: capa.hidden, linea: linea.textContent });
  return { raiz, estado, titulo, boton, primerEnlace, destino };
}
const BLOQUEADO = { estado: 'bloqueado', inert: false, ariaHidden: null, capaOculta: false, linea: '' };
const ABIERTO = { estado: 'abierto', inert: false, ariaHidden: null, capaOculta: true, linea: '' };
const SESION = { autenticada: true, usuario: { id: '11111111-1111-4111-8111-111111111111', correo: 'qa@ejemplo.test' } };
const SIN_SESION = () => Response.json({ error: 'sesion_necesaria' }, { status: 401 });

// respuestas: una función por llamada a /api/acceso/sesion (la última se repite).
function pagina({ respuestas = [() => Response.json(SESION)], conPasarela = true, webView = false, pathname = '/academy/', hash = '',
  foco = null } = {}) {
  const llamadas = [], eventos = new Map(), temporizadores = [], clases = new Set();
  const body = { tag: 'body' };
  const documento = { activeElement: body, body, addEventListener() {}, visibilityState: 'visible', readyState: 'complete',
    documentElement: { replaceChildren() {}, classList: { add: c => clases.add(c), remove: c => clases.delete(c), contains: c => clases.has(c) } } };
  const candados = [candadoFalso(documento), candadoFalso(documento)];
  // Lo marcado para quien no tiene cuenta (invitaciones) y para quien sí (oculto).
  const sinCuenta = [elemento(documento), elemento(documento)], conCuenta = [elemento(documento), elemento(documento)];
  for (const el of conCuenta) el.hidden = true;
  documento.querySelectorAll = sel => ({ '[data-academy-candado]': candados.map(c => c.raiz),
    '[data-academy-sin-cuenta]': sinCuenta, '[data-academy-con-cuenta]': conCuenta })[sel] || [];
  documento.getElementById = id => id === 'intermedio' ? candados[0].destino : null;
  if (foco) documento.activeElement = foco(candados[0]);
  const window = { addEventListener: (tipo, fn) => eventos.set(tipo, [...(eventos.get(tipo) || []), fn]) };
  if (webView) window.ReactNativeWebView = { postMessage() {} };
  const context = vm.createContext({ window, URLSearchParams, document: documento,
    location: { pathname, hash, search: '', replace() {}, assign() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setInterval() {},
    setTimeout: (fn, ms) => { temporizadores.push({ fn, ms }); return temporizadores.length; }, requestAnimationFrame: fn => fn(),
    fetch: async (ruta, opciones) => {
      llamadas.push({ ruta, opciones });
      assert.equal(ruta, '/api/acceso/sesion');
      const respuesta = respuestas[Math.min(llamadas.length - 1, respuestas.length - 1)];
      return respuesta();
    } });
  if (conPasarela) vm.runInContext(bridge, context);
  vm.runInContext(candadoJS, context);
  return { llamadas, documento, candados, sinCuenta, conCuenta, temporizadores,
    comprobando: () => clases.has('candado-comprobando'),
    estados: () => candados.map(c => c.estado()),
    pageshow: persisted => (eventos.get('pageshow') || []).forEach(fn => fn({ persisted })) };
}

test('con una sesión válida se abre: sin inert, sin aria-hidden, sin capa y nítido', async () => {
  const p = pagina();
  assert.deepEqual(p.estados(), [BLOQUEADO, BLOQUEADO], 'antes de la respuesta, con el recuadro');
  assert.equal(p.comprobando(), true, 'antes de la respuesta, «Comprobando tu sesión…»');
  await tick();
  assert.deepEqual(p.estados(), [ABIERTO, ABIERTO]);
  assert.equal(p.comprobando(), false);
  // La pasarela y el candado comparten una sola pregunta al servidor.
  assert.equal(p.llamadas.length, 1);
  assert.equal(p.llamadas[0].opciones.credentials, 'same-origin');
  assert.equal(p.llamadas[0].opciones.cache, 'no-store');
  // Fuera la invitación a crear cuenta; dentro «Lecciones desbloqueadas» (portada y cabecera del índice).
  assert.deepEqual(p.sinCuenta.map(e => e.hidden), [true, true]);
  assert.deepEqual(p.conCuenta.map(e => e.hidden), [false, false]);
  assert.equal(p.documento.activeElement, p.documento.body, 'el foco no se mueve si no estaba en el recuadro');
});

test('sin sesión (401/403) o con una respuesta que no es una sesión válida, sigue bloqueado y sin aviso', async () => {
  for (const respuesta of [
    SIN_SESION,
    () => Response.json({ error: 'origen_no_permitido' }, { status: 403 }),
    () => Response.json({ autenticada: false }),
    () => Response.json({ autenticada: true, usuario: { id: '' } }),
    () => Response.json({ autenticada: 'true', usuario: { id: 'x' } }),
    () => new Response('<html>no es JSON</html>', { status: 200 }),
  ]) {
    const p = pagina({ respuestas: [respuesta] });
    await tick();
    assert.deepEqual(p.estados(), [BLOQUEADO, BLOQUEADO], String(respuesta));
    // Ya se sabe: se ven los botones; la invitación sigue y lo «desbloqueado», oculto.
    assert.equal(p.comprobando(), false, String(respuesta));
    assert.deepEqual(p.sinCuenta.map(e => e.hidden), [false, false]);
    assert.deepEqual(p.conCuenta.map(e => e.hidden), [true, true]);
  }
});

test('si la red o el servicio fallan, sigue bloqueado y lo dice en una línea', async () => {
  for (const respuesta of [
    () => { throw new TypeError('Failed to fetch'); },
    () => Response.json({ error: 'servicio_no_disponible' }, { status: 503 }),
    () => Response.json({ error: 'intentos_excedidos' }, { status: 429 }),
    () => new Response('', { status: 500 }),
  ]) {
    const p = pagina({ respuestas: [respuesta] });
    await tick();
    assert.deepEqual(p.estados(), [{ ...BLOQUEADO, linea: FALLO }, { ...BLOQUEADO, linea: FALLO }], String(respuesta));
    assert.equal(p.comprobando(), false, 'con el fallo se ven los botones');
  }
});

test('si la respuesta no llega, a los 8 s se ven igual los botones (no se queda en «Comprobando»)', async () => {
  const p = pagina({ respuestas: [() => new Promise(() => {})] });
  await tick();
  assert.equal(p.comprobando(), true);
  const tope = p.temporizadores.find(t => t.ms === 8000);
  assert.ok(tope, 'hay un tope de 8 s');
  tope.fn();
  assert.equal(p.comprobando(), false);
  assert.deepEqual(p.estados(), [BLOQUEADO, BLOQUEADO]);
});

test('sin la pasarela de sesión no pregunta a nadie y sigue bloqueado', async () => {
  const p = pagina({ conPasarela: false });
  await tick();
  assert.equal(p.llamadas.length, 0);
  assert.deepEqual(p.estados(), [BLOQUEADO, BLOQUEADO]);
  assert.equal(p.comprobando(), false, 'sin pasarela, los botones se ven');
});

test('dentro del tutorial 3D de la app (WebView en /#explain) no se pregunta por la sesión', async () => {
  const p = pagina({ webView: true, pathname: '/', hash: '#explain' });
  await tick();
  p.pageshow(true);
  await tick();
  assert.equal(p.llamadas.length, 0);
  assert.deepEqual(p.estados(), [BLOQUEADO, BLOQUEADO]);
  assert.equal(p.comprobando(), false);
});

test('al volver con «Atrás» desde /acceso ya con sesión, vuelve a preguntar y se abre', async () => {
  const p = pagina({ respuestas: [SIN_SESION, () => Response.json(SESION)] });
  await tick();
  assert.deepEqual(p.estados(), [BLOQUEADO, BLOQUEADO]);
  p.pageshow(false);
  await tick();
  assert.equal(p.llamadas.length, 1, 'una carga normal no repite la pregunta');
  p.pageshow(true);
  await tick();
  assert.deepEqual(p.estados(), [ABIERTO, ABIERTO]);
  // Un fallo de red anterior se borra al abrirse.
  const q = pagina({ respuestas: [() => { throw new TypeError('offline'); }, () => Response.json(SESION)] });
  await tick();
  assert.equal(q.estados()[0].linea, FALLO);
  q.pageshow(true);
  await tick();
  assert.deepEqual(q.estados(), [ABIERTO, ABIERTO]);
});

// Revisión del 08/11/2026 (hallazgos 2 y 4): el foco.
test('si el foco estaba en el recuadro al abrirse, pasa al primer enlace de lo que se abre', async () => {
  const p = pagina({ foco: c => c.boton });
  await tick();
  assert.deepEqual(p.estados(), [ABIERTO, ABIERTO]);
  assert.equal(p.documento.activeElement, p.candados[0].primerEnlace);
});

test('con un ancla a un nivel (#intermedio) el foco no se toca: las lecciones se ven con y sin sesión', async () => {
  for (const respuestas of [[SIN_SESION], [() => Response.json(SESION)]]) {
    const p = pagina({ hash: '#intermedio', respuestas });
    await tick();
    assert.equal(p.documento.activeElement, p.documento.body);
  }
});

/* ---- Chromium con el worker local (rwadar-publicado/, Auth simulado) ---- */
function cargarPlaywright() {
  for (const intento of [() => require('playwright'),
    () => createRequire(path.join(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), 'x.js'))('playwright')]) {
    try { return intento(); } catch { /* siguiente */ }
  }
  return null;
}
const playwright = cargarPlaywright();
const sinNavegador = playwright ? false : 'Playwright no está instalado (en CI no lo está): se omite la prueba en Chromium';
const SIN_PUBLICADO = 'ejecuta antes npm run test:web (o node rwadar-publicar.js --local --sin-sincronizar).';

/* Revisión del 08/11/2026 (hallazgo 9): lanzada sola, esta prueba usaba
   rwadar-publicado/ tal como estuviera. Ahora exige que esté construido con el
   código de hoy: la hoja y el script del candado con la huella que les daría la
   publicación, las dos páginas apuntando a ellos y el HTML del candado igual
   que el de rwadar-site/. */
function publicadoDesfasado(raiz = PUBLICADO) {
  const { adelgazarJS, adelgazarCSS } = require('../rwadar-adelgazar.js');
  const { nombreAssetVersionado } = require('../rwadar-publicacion-segura.js');
  const fallos = [];
  const esperados = [['assets/academy-candado-20261108.js', adelgazarJS(candadoJS)], ['assets/academy-candado-20261108.css', adelgazarCSS(candadoCSS)]]
    .map(([nombre, reducido]) => ({ versionado: nombreAssetVersionado(nombre, reducido), reducido }));
  for (const { versionado, reducido } of esperados) {
    const ruta = path.join(raiz, ...versionado.split('/'));
    if (!fs.existsSync(ruta) || fs.readFileSync(ruta, 'utf8') !== reducido) fallos.push(`falta ${versionado}`);
  }
  const trozo = (html, ini, fin) => { const a = html.indexOf(ini); return a < 0 ? null : html.slice(a, html.indexOf(fin, a)); };
  for (const [nombre, ini, fin] of [['academy/index.html', '<main', '</main>'], ['index.html', '<!--academy:ini-->', '<!--academy:fin-->']]) {
    const ruta = path.join(raiz, ...nombre.split('/'));
    if (!fs.existsSync(ruta)) { fallos.push(`falta ${nombre}`); continue; }
    const html = fs.readFileSync(ruta, 'utf8');
    for (const { versionado } of esperados) if (!html.includes(`"/${versionado}"`)) fallos.push(`${nombre} no carga /${versionado}`);
    const fuente = trozo(lee(nombre), ini, fin);
    if (!fuente || fuente !== trozo(html, ini, fin)) fallos.push(`${nombre}: el HTML del candado no es el de rwadar-site/`);
  }
  return fallos;
}

test('la comprobación de que rwadar-publicado/ está al día detecta un script, una hoja o un HTML viejos', { skip: fs.existsSync(path.join(PUBLICADO, 'academy', 'index.html')) ? false : 'sin rwadar-publicado/' }, () => {
  // Sobre una copia de lo que mira: las dos páginas y la hoja y el script con huella.
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-candado-al-dia-'));
  try {
    const archivos = ['academy/index.html', 'index.html', ...fs.readdirSync(path.join(PUBLICADO, 'assets'))
      .filter(n => n.startsWith('academy-candado-20261108.')).map(n => 'assets/' + n)];
    for (const nombre of archivos) {
      fs.mkdirSync(path.dirname(path.join(copia, nombre)), { recursive: true });
      fs.copyFileSync(path.join(PUBLICADO, ...nombre.split('/')), path.join(copia, ...nombre.split('/')));
    }
    assert.deepEqual(publicadoDesfasado(copia), [], 'recién construido, al día');
    const cambiar = (nombre, cambio) => { const ruta = path.join(copia, ...nombre.split('/')); const antes = fs.readFileSync(ruta, 'utf8');
      fs.writeFileSync(ruta, cambio(antes)); return () => fs.writeFileSync(ruta, antes); };
    const script = archivos.find(n => n.endsWith('.js')), hoja = archivos.find(n => n.endsWith('.css'));
    for (const [que, mutar, esperado] of [
      ['el script con huella de otra construcción', () => cambiar(script, t => t.replace("'data-estado', 'abierto'", "'data-estado', 'x'")), /falta assets\/academy-candado-20261108\.[0-9a-f]{12}\.js/],
      ['la hoja con huella de otra construcción', () => cambiar(hoja, t => t + ' '), /falta assets\/academy-candado-20261108\.[0-9a-f]{12}\.css/],
      ['el índice sin la línea «Comprobando»', () => cambiar('academy/index.html', t => t.replace('<p class="candado-espera">Comprobando tu sesión…</p>', '')), /academy\/index\.html: el HTML del candado no es el de rwadar-site/],
      ['la portada sin los textos con cuenta', () => cambiar('index.html', t => t.replace(' data-academy-con-cuenta hidden', '')), /index\.html: el HTML del candado no es el de rwadar-site/],
      ['la portada con el script viejo', () => cambiar('index.html', t => t.replace(/academy-candado-20261108\.[0-9a-f]{12}\.js/, 'academy-candado-20261108.000000000000.js')), /index\.html no carga/],
    ]) {
      const deshacer = mutar();
      const fallos = publicadoDesfasado(copia);
      deshacer();
      assert.ok(fallos.some(f => esperado.test(f)), que + ': ' + JSON.stringify(fallos));
    }
    assert.deepEqual(publicadoDesfasado(copia), []);
  } finally { fs.rmSync(copia, { recursive: true, force: true }); }
});

test('en Chromium: sin sesión se leen las lecciones con su recuadro (también sin JS y con la red caída), con sesión se quita, y entrar desde él lo abre', { skip: sinNavegador, timeout: 240000 }, async () => {
  assert.ok(fs.existsSync(path.join(PUBLICADO, '_worker.js')) && fs.existsSync(path.join(PUBLICADO, 'academy', 'index.html')),
    'Falta rwadar-publicado/: ' + SIN_PUBLICADO);
  const desfasado = publicadoDesfasado();
  assert.deepEqual(desfasado, [], 'rwadar-publicado/ no está construido con el código actual: ' + SIN_PUBLICADO);
  const { arrancarWorkerLocal, CORREO_PRUEBA, CLAVE_PRUEBA } = await import('./probar-worker-local.mjs');
  const sin = await arrancarWorkerLocal({ raiz: PUBLICADO, puerto: 0 });
  const con = await arrancarWorkerLocal({ raiz: PUBLICADO, puerto: 0, conSesion: true });
  let browser;
  try {
    browser = await playwright.chromium.launch();
    async function abrir(base, ruta, { javaScriptEnabled = true, red = null, ancho = 390, alto = 844, local = false, retraso = 0 } = {}) {
      const contexto = await browser.newContext({ javaScriptEnabled, viewport: { width: ancho, height: alto } });
      const page = await contexto.newPage();
      const violaciones = [];
      page.on('console', m => { if (/Content Security Policy|Refused to/i.test(m.text())) violaciones.push(m.text()); });
      // Nada sale de la máquina (la analítica de Cloudflare, por ejemplo).
      await page.route(u => !/^http:\/\/(?:127\.0\.0\.1|localhost):/.test(u.href), r => r.abort());
      if (red === 'caida') await page.route('**/api/acceso/sesion', r => r.abort('internetdisconnected'));
      // Una ida y vuelta lenta al servidor (la del usuario con cuenta que recarga).
      let soltar = () => {};
      if (retraso) {
        const espera = new Promise(r => { soltar = r; setTimeout(r, retraso); });
        await page.route('**/api/acceso/sesion', async r => { await espera; await r.continue(); });
      }
      // La respuesta del servidor a la pregunta por la sesión (la de la pasarela y el candado).
      const sesion = javaScriptEnabled && red !== 'caida'
        ? page.waitForResponse(r => r.url().endsWith('/api/acceso/sesion'), { timeout: 15000 }).catch(() => null) : Promise.resolve(null);
      const url = (local ? base.url.replace('127.0.0.1', 'localhost') : base.url) + ruta;
      await page.goto(url, { waitUntil: retraso ? 'domcontentloaded' : 'load' });
      return { page, contexto, violaciones, sesion, soltar };
    }
    const estado = page => page.evaluate(() => [...document.querySelectorAll('[data-academy-candado]')].map(c => {
      const contenido = c.querySelector('[data-academy-candado-contenido]');
      const capa = c.querySelector('[data-academy-candado-capa]');
      const enlace = contenido.querySelector('a[href^="/academy/"]');
      enlace.focus();
      return { estado: c.dataset.estado, inert: contenido.inert, ariaHidden: contenido.getAttribute('aria-hidden'),
        difuminado: getComputedStyle(contenido).filter.includes('blur'), capaVisible: getComputedStyle(capa).display !== 'none',
        enfocable: document.activeElement === enlace, linea: c.querySelector('[data-academy-candado-error]').textContent };
    }));
    // Qué enseña el recuadro: «Comprobando tu sesión…» o el texto y los botones.
    const recuadro = page => page.evaluate(() => {
      const caja = document.querySelector('.candado-caja'), ver = s => getComputedStyle(caja.querySelector(s)).display !== 'none';
      return { comprobando: document.documentElement.classList.contains('candado-comprobando'), espera: ver('.candado-espera'),
        texto: ver('.candado-txt'), botones: ver('.candado-acciones') };
    });
    const ESPERANDO = { comprobando: true, espera: true, texto: false, botones: false };
    const CON_BOTONES = { comprobando: false, espera: false, texto: true, botones: true };
    const decidido = page => page.waitForFunction(() => !document.documentElement.classList.contains('candado-comprobando'), null, { timeout: 15000 });
    const esperarEstado = (page, valor) => page.waitForFunction(v => [...document.querySelectorAll('[data-academy-candado]')]
      .every(c => c.dataset.estado === v), valor, { timeout: 15000 });
    // Lo marcado para quien no tiene cuenta y para quien sí: ¿se ve?
    const marcas = page => page.evaluate(() => ({
      sinCuenta: [...document.querySelectorAll('[data-academy-sin-cuenta]')].map(e => getComputedStyle(e).display !== 'none'),
      conCuenta: [...document.querySelectorAll('[data-academy-con-cuenta]')].map(e => getComputedStyle(e).display !== 'none') }));
    const activo = page => page.evaluate(() => document.activeElement?.textContent.trim() || document.activeElement?.tagName);

    // Sin sesión, tras la respuesta 401: el recuadro y todas las lecciones, para el ojo, el teclado y el lector.
    {
      const { page, contexto, violaciones, sesion } = await abrir(sin, '/academy/');
      assert.equal((await sesion)?.status(), 401, 'el servidor dice «sin sesión»');
      await decidido(page);
      await page.waitForTimeout(300);
      const [indiceEstado] = await estado(page);
      assert.deepEqual(indiceEstado, { estado: 'bloqueado', inert: false, ariaHidden: null, difuminado: false, capaVisible: true, enfocable: true, linea: '' });
      assert.deepEqual(await recuadro(page), CON_BOTONES, 'tras el 401 se ven los botones');
      const m0 = await marcas(page);
      assert.ok(m0.sinCuenta.length === 10 && m0.sinCuenta.every(Boolean), 'la coletilla de las nueve lecciones y la nota del progreso');
      assert.deepEqual(m0.conCuenta, [false]);
      // «Tu recorrido»: las pestañas a la vista, la primera elegida y solo su nivel desplegado; el recuadro, debajo, sin tapar nada.
      assert.deepEqual(await page.evaluate(() => {
        const visible = e => e.getClientRects().length > 0, caja = document.querySelector('.candado-caja').getBoundingClientRect();
        return { pestanas: [...document.querySelectorAll('[role=tablist] [role=tab]')].map(p => p.textContent + ':' + p.getAttribute('aria-selected') + ':' + visible(p)),
          paneles: [...document.querySelectorAll('.ac-rec-panel')].map(p => p.getAttribute('role') + ':' + p.getAttribute('aria-labelledby') + ':' + visible(p)),
          filas: [...document.querySelectorAll('.ac-rec-fila')].filter(visible).map(f => f.querySelector('small').textContent),
          debajo: [...document.querySelectorAll('.ac-rec-fila')].filter(visible).every(f => f.getBoundingClientRect().bottom <= caja.top) };
      }), { pestanas: ['Principiante:true:true', 'Intermedio:false:true', 'Avanzado:false:true'],
        paneles: ['tabpanel:pest-principiante:true', 'tabpanel:pest-intermedio:false', 'tabpanel:pest-avanzado:false'],
        filas: ['10 minSin cuenta✓ Leída', '14 minCuenta gratuita✓ Leída', '15 minCuenta gratuita✓ Leída'], debajo: true });
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('[data-academy-leida]')].every(e => e.hidden)), true, 'sin cuenta no hay nada marcado como leído');
      // Cada pestaña enseña sus tres lecciones.
      for (const [nivel, primera] of [['intermedio', 'marco-legal-cuando-tu-token-es-un-valor'], ['avanzado', 'como-leer-el-radar'], ['principiante', 'que-significa-tokenizar-un-activo']]) {
        await page.click('#pest-' + nivel);
        assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.ac-rec-panel')].filter(p => p.getClientRects().length).map(p => p.id + ':' + p.querySelectorAll('a.ac-rec-fila').length + ':' + p.querySelector('a.ac-rec-fila').getAttribute('href'))),
          [nivel + ':3:/academy/' + primera]);
      }
      // «Ver mi progreso» despliega el recuento real.
      assert.equal(await page.locator('[data-academy-progreso]').isVisible(), false);
      await page.click('.ac-prog summary');
      assert.equal(await page.locator('#progresoTxt').isVisible(), true);
      assert.equal(await page.locator('#progresoTxt').textContent(), '0 de 9 lecciones leídas en este navegador');
      await page.click('.ac-prog summary');
      // Con el teclado se llega a la primera lección, al tutorial, a las pestañas, a las filas y al recuadro.
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      const enfocados = [];
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press('Tab');
        enfocados.push(await page.evaluate(() => document.activeElement?.getAttribute('href') || document.activeElement?.id || document.activeElement?.tagName));
      }
      assert.ok(enfocados.includes('/acceso?volver=/academy/') && enfocados.includes('/acceso?volver=/academy/&vista=entrar'), enfocados.join(' '));
      assert.ok(enfocados.includes('pest-principiante') && enfocados.includes('/#explain') && enfocados.includes('/academy/es-tu-activo-tokenizable'), enfocados.join(' '));
      // De las tres pestañas, el tabulador solo para en la elegida; entre ellas se va con las flechas.
      assert.ok(!enfocados.includes('pest-intermedio') && !enfocados.includes('pest-avanzado'), enfocados.join(' '));
      // Desde el enlace de saltar al contenido, el orden de la página: primera lección, tutorial, pestaña, sus tres filas, el progreso y el recuadro.
      const desdeArriba = enfocados.slice(enfocados.indexOf('#contenido') + 1).filter(e => /^\/academy\/.|^\/#explain$|^pest-|^SUMMARY$|^\/acceso\?volver/.test(e)).slice(0, 9);
      assert.deepEqual(desdeArriba, ['/academy/que-significa-tokenizar-un-activo', '/#explain', 'pest-principiante', '/academy/que-significa-tokenizar-un-activo',
        '/academy/quien-es-quien-actores-tokenizacion', '/academy/es-tu-activo-tokenizable', 'SUMMARY', '/acceso?volver=/academy/', '/acceso?volver=/academy/&vista=entrar'], enfocados.join(' '));
      // La primera lección se abre sin cuenta; otra lleva a crear la cuenta y guarda la vuelta.
      const abierta = await contexto.newPage();
      await abierta.goto(sin.url + '/academy/que-significa-tokenizar-un-activo', { waitUntil: 'load' });
      assert.match(abierta.url(), /\/academy\/que-significa-tokenizar-un-activo$/);
      assert.ok(await abierta.locator('h1').isVisible());
      await abierta.goto(sin.url + '/academy/expediente-de-tokenizacion', { waitUntil: 'load' });
      assert.match(abierta.url(), /\/acceso\?volver=\/academy\/expediente-de-tokenizacion$/);
      await abierta.close();
      const arbol = await page.locator('main').ariaSnapshot();
      assert.match(arbol, /La primera lección, sin cuenta\. El resto, con tu cuenta gratuita/);
      assert.match(arbol, /link "Crear cuenta gratis"/);
      assert.match(arbol, /Quién es quién en una tokenización/, 'el lector también oye las filas');
      assert.match(arbol, /tablist "Tu recorrido"/);
      assert.match(arbol, /tab "Principiante" \[selected\]/);
      assert.match(arbol, /tabpanel "Principiante"/);
      assert.doesNotMatch(arbol, /Comprobando tu sesión/, 'ya no dice «Comprobando»');
      assert.deepEqual(violaciones, []);
      await contexto.close();
    }
    // Sin JavaScript: lo mismo (el HTML nace así), con los botones desde el principio.
    {
      const { page, contexto } = await abrir(sin, '/academy/', { javaScriptEnabled: false });
      const datos = await page.evaluate(() => {
        const c = document.querySelector('[data-academy-candado]'), contenido = c.querySelector('[data-academy-candado-contenido]');
        return { estado: c.dataset.estado, inert: contenido.inert, difuminado: getComputedStyle(contenido).filter.includes('blur'),
          capaVisible: getComputedStyle(c.querySelector('[data-academy-candado-capa]')).display !== 'none' };
      });
      // Playwright evalúa aunque la página tenga el JavaScript apagado: lo que se mide es el HTML y la hoja.
      assert.deepEqual(datos, { estado: 'bloqueado', inert: false, difuminado: false, capaVisible: true });
      assert.deepEqual(await recuadro(page), CON_BOTONES, 'sin JavaScript no hay «Comprobando»: los botones se ven');
      const arbol = await page.locator('main').ariaSnapshot();
      assert.match(arbol, /La primera lección, sin cuenta\. El resto, con tu cuenta gratuita/);
      assert.match(arbol, /Quién es quién en una tokenización/);
      // Sin JavaScript no hay pestañas: los tres niveles seguidos, cada uno con su título y sus tres lecciones.
      assert.deepEqual(await page.evaluate(() => ({ pestanas: document.querySelector('[role=tablist]').getClientRects().length,
        niveles: [...document.querySelectorAll('.ac-rec-panel')].map(p => p.querySelector('h3').textContent + ':' + [...p.querySelectorAll('a.ac-rec-fila')].filter(a => a.getClientRects().length).length) })),
        { pestanas: 0, niveles: ['Principiante:3', 'Intermedio:3', 'Avanzado:3'] });
      assert.match(arbol, /heading "Avanzado" \[level=3\]/);
      assert.match(arbol, /Después de emitir: qué viene/);
      assert.doesNotMatch(arbol, /tablist|tabpanel/);
      await contexto.close();
    }
    // Red caída: el recuadro, con los botones y la línea discreta.
    {
      const { page, contexto } = await abrir(sin, '/academy/', { red: 'caida' });
      await page.waitForFunction(() => document.querySelector('[data-academy-candado-error]').textContent !== '', null, { timeout: 15000 });
      const [indiceEstado] = await estado(page);
      assert.deepEqual(indiceEstado, { estado: 'bloqueado', inert: false, ariaHidden: null, difuminado: false, capaVisible: true, enfocable: true,
        linea: 'No hemos podido comprobar tu sesión. Recarga la página.' });
      assert.deepEqual(await recuadro(page), CON_BOTONES);
      await contexto.close();
    }
    // Con sesión: abierto, nítido y con las lecciones enfocables, en el índice y en la portada.
    for (const [ruta, ancho] of [['/academy/', 390], ['/academy/', 1280], ['/', 1280], ['/', 390]]) {
      const { page, contexto, violaciones } = await abrir(con, ruta, { ancho });
      await esperarEstado(page, 'abierto');
      // Las lecciones de la portada van debajo del tutorial 3D (/#explain).
      if (ruta === '/') { await page.evaluate(() => { location.hash = '#explain'; }); await page.waitForTimeout(300); }
      await page.waitForTimeout(450); // fin de la transición del difuminado
      for (const e of await estado(page)) {
        assert.deepEqual(e, { estado: 'abierto', inert: false, ariaHidden: null, difuminado: false, capaVisible: false, enfocable: true, linea: '' }, ruta);
      }
      // Fuera la invitación a crear cuenta; dentro «Lecciones desbloqueadas» (hallazgos 5 y 6).
      const m = await marcas(page);
      assert.ok(m.sinCuenta.length >= 1 && m.sinCuenta.every(v => !v), ruta + ' ' + JSON.stringify(m));
      assert.ok(m.conCuenta.length >= 1 && m.conCuenta.every(Boolean), ruta + ' ' + JSON.stringify(m));
      if (ruta === '/academy/') {
        // Abierto: el nivel elegido a la vista, las nueve lecciones en sus pestañas, sin coletilla de cuenta y con «Lecciones desbloqueadas».
        const r = await page.evaluate(() => ({ filas: [...document.querySelectorAll('a.ac-rec-fila')].filter(f => f.getClientRects().length).map(f => f.querySelector('small').innerText),
          total: document.querySelectorAll('[data-academy-candado-contenido] a.ac-rec-fila').length,
          etiqueta: [...document.querySelectorAll('.ac-rec-cab [data-academy-con-cuenta]')].filter(e => e.getClientRects().length).map(e => e.textContent) }));
        assert.deepEqual(r, { filas: ['10 min', '14 min', '15 min'], total: 9, etiqueta: ['Lecciones desbloqueadas'] });
      }
      if (ruta === '/') {
        const textos = await page.evaluate(() => [...document.querySelectorAll('.academia-lecciones-cab > *')]
          .filter(e => getComputedStyle(e).display !== 'none').map(e => e.textContent.trim()));
        assert.ok(!textos.some(t => /Crea tu cuenta gratis/.test(t)), textos.join(' | '));
        assert.ok(textos.includes('Lecciones desbloqueadas'), textos.join(' | '));
      }
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('candado-comprobando')), false);
      assert.deepEqual(violaciones, [], ruta);
      // Sin desbordar a lo ancho en el móvil.
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), ruta + ' sin scroll horizontal');
      await contexto.close();
    }
    // Hallazgo 2: con sesión y una ida y vuelta lenta, mientras tanto no se invita a crear cuenta.
    {
      const { page, contexto, soltar } = await abrir(con, '/academy/', { retraso: 5000 });
      await page.waitForTimeout(150);
      assert.deepEqual(await recuadro(page), ESPERANDO, 'antes de la respuesta: «Comprobando tu sesión…», sin botones');
      assert.equal((await estado(page))[0].estado, 'bloqueado');
      const arbol = await page.locator('main').ariaSnapshot();
      assert.match(arbol, /Comprobando tu sesión…/);
      assert.doesNotMatch(arbol, /link "Crear cuenta gratis"|link "Ya tengo cuenta: entrar"/);
      // Mientras se comprueba, las lecciones siguen a la vista.
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('a.ac-rec-fila')].filter(f => f.getClientRects().length).length), 3);
      soltar();
      await esperarEstado(page, 'abierto');
      assert.equal(await page.evaluate(() => document.documentElement.classList.contains('candado-comprobando')), false);
      await contexto.close();
    }
    // Con sesión, recargar a mitad de la lista con la respuesta lenta vuelve al mismo sitio.
    {
      const { page, contexto } = await abrir(con, '/academy/', { ancho: 390, alto: 844 });
      await esperarEstado(page, 'abierto');
      // Primero, con la respuesta rápida: dónde deja Chromium la página al recargar. Desde el 28/12/2026 la página es
      // corta (un nivel a la vista) y el recuadro va detrás de las lecciones: al quitarse no mueve nada de lo de encima.
      const recargar = async () => {
        await page.evaluate(() => window.scrollTo(0, 420));
        await page.waitForTimeout(200);
        await page.reload({ waitUntil: 'load' });
        await esperarEstado(page, 'abierto');
        await page.waitForTimeout(450);
        return page.evaluate(() => scrollY);
      };
      const rapida = await recargar();
      assert.ok(Math.abs(rapida - 420) < 60, 'con respuesta rápida vuelve a ' + rapida);
      // Con 600 ms de espera, igual: el recuadro que se quita no mueve la página.
      await page.route('**/api/acceso/sesion', async r => { await new Promise(res => setTimeout(res, 600)); await r.continue(); });
      const lenta = await recargar();
      assert.ok(Math.abs(lenta - 420) < 60, `con respuesta lenta vuelve a ${lenta} (rápida: ${rapida})`);
      await contexto.close();
    }
    // La primera pantalla, sin desplazar, enseña «Academy» y la tarjeta de la primera lección con su botón (boceto de Víctor); el
    // recuadro, con sus dos botones, cabe en una pantalla y va debajo de las lecciones, sin pisarlas.
    for (const [ancho, alto] of [[390, 844], [1280, 800], [1920, 1080]]) {
      const { page, contexto } = await abrir(sin, '/academy/', { ancho, alto });
      await decidido(page);
      const r = await page.evaluate(() => {
        const rect = e => e.getBoundingClientRect(), dentro = c => c.top >= 0 && c.bottom <= innerHeight && c.height > 0;
        const contenido = document.querySelector('[data-academy-candado-contenido]');
        const primera = scrollY === 0 && ['h1', '#iniLecTit', '.ac-ini-ir'].map(q => dentro(rect(document.querySelector(q))));
        document.querySelector('.candado-caja').scrollIntoView({ block: 'center' });
        return { primera, titulo: dentro(rect(document.querySelector('.candado-tit'))),
          botones: [...document.querySelectorAll('.candado-boton')].map(b => dentro(rect(b))),
          sinPisar: rect(contenido).bottom <= rect(document.querySelector('.candado-caja')).top, nitido: getComputedStyle(contenido).filter === 'none' };
      });
      assert.deepEqual(r, { primera: [true, true, true], titulo: true, botones: [true, true], sinPisar: true, nitido: true }, `${ancho}×${alto}`);
      await contexto.close();
    }
    // El foco: desde el título, el Tab va a la primera lección (la abierta) y al tutorial; las pestañas se mueven con las flechas;
    // tras «Ver mi progreso», los dos botones del recuadro; con un ancla de nivel (las migas de cada lección) se abre su pestaña.
    {
      const { page, contexto } = await abrir(sin, '/academy/', { ancho: 1280, alto: 800 });
      await decidido(page);
      await page.click('.ac-ini-cab h1');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.className + ' ' + document.activeElement.getAttribute('href')), 'x-b ac-ini-ir /academy/que-significa-tokenizar-un-activo', 'lo primero, la lección abierta');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '/#explain');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'pest-principiante');
      const elegida = () => page.evaluate(() => document.activeElement.id + ':' + document.activeElement.getAttribute('aria-selected') + ':' +
        [...document.querySelectorAll('.ac-rec-panel')].filter(p => p.getClientRects().length).map(p => p.id).join());
      const recorridas = [];
      for (const tecla of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'Home', 'End']) { await page.keyboard.press(tecla); recorridas.push(await elegida()); }
      assert.deepEqual(recorridas, ['pest-intermedio:true:intermedio', 'pest-avanzado:true:avanzado', 'pest-principiante:true:principiante',
        'pest-avanzado:true:avanzado', 'pest-principiante:true:principiante', 'pest-avanzado:true:avanzado']);
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '/academy/como-leer-el-radar', 'de la pestaña se entra en su panel');
      assert.equal(await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + ' ' + s.outlineWidth; }), 'solid 2px', 'el foco se ve');
      await page.locator('.ac-prog summary').focus();
      const orden = [];
      for (let i = 0; i < 2; i++) { await page.keyboard.press('Tab'); orden.push(await activo(page)); }
      assert.deepEqual(orden, ['Crear cuenta gratis', 'Ya tengo cuenta: entrar']);
      await contexto.close();
      const nivelAbierto = pagina => pagina.evaluate(() => ({ elegida: [...document.querySelectorAll('[role=tab][aria-selected=true]')].map(p => p.id).join(),
        paneles: [...document.querySelectorAll('.ac-rec-panel')].filter(p => p.getClientRects().length).map(p => p.id).join(),
        pestanasALaVista: (r => r.top >= 0 && r.bottom <= innerHeight)(document.querySelector('[role=tablist]').getBoundingClientRect()) }));
      const otra = await abrir(sin, '/academy/#intermedio', { ancho: 1280, alto: 800 });
      await decidido(otra.page);
      await otra.page.waitForTimeout(300);
      assert.deepEqual(await nivelAbierto(otra.page), { elegida: 'pest-intermedio', paneles: 'intermedio', pestanasALaVista: true });
      await otra.page.keyboard.press('Tab');
      assert.equal(await otra.page.evaluate(() => !!document.activeElement.closest('#intermedio')), true);
      await otra.contexto.close();
      // En el móvil y con sesión, el ancla sigue funcionando: se abre su pestaña y el Tab entra en ese nivel.
      const abierta = await abrir(con, '/academy/#avanzado', { ancho: 390, alto: 844 });
      await esperarEstado(abierta.page, 'abierto');
      await abierta.page.waitForTimeout(300);
      assert.deepEqual(await nivelAbierto(abierta.page), { elegida: 'pest-avanzado', paneles: 'avanzado', pestanasALaVista: true });
      await abierta.page.keyboard.press('Tab');
      assert.equal(await abierta.page.evaluate(() => !!document.activeElement.closest('#avanzado')), true);
      await abierta.contexto.close();
    }
    // Sin desbordar ni cortar nada a 320, 360, 390 y 430 px, con objetivos táctiles de 44 px o más; y en inglés, traducida.
    for (const ancho of [320, 360, 390, 430]) {
      const { page, contexto } = await abrir(sin, '/academy/', { ancho, alto: 800 });
      await decidido(page);
      const r = await page.evaluate(() => ({ ancho: document.documentElement.scrollWidth <= innerWidth,
        fuera: [...document.querySelectorAll('main *')].filter(e => { const c = e.getBoundingClientRect(); return c.width && (c.right > innerWidth + 1 || c.left < -1); }).map(e => e.className),
        cortados: [...document.querySelectorAll('.ac-inicio :is(h1,h2,b,small,[role=tab],summary,.ac-ini-n,.ac-ini-sobre,.ac-ini-ir,.ac-ini-tut)')].filter(e => e.getClientRects().length && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim()),
        pequenos: [...document.querySelectorAll('.ac-inicio :is(a,button,summary)')].filter(e => e.getClientRects().length).map(e => { const c = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(c.width), Math.round(c.height)]; }).filter(x => x[1] < 44 || x[2] < 44) }));
      assert.deepEqual(r, { ancho: true, fuera: [], cortados: [], pequenos: [] }, ancho + ' px');
      await contexto.close();
    }
    {
      const contexto = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await contexto.addInitScript(() => { try { localStorage.setItem('rwadar.idioma', 'en'); } catch { /* sin almacenamiento */ } });
      const page = await contexto.newPage();
      await page.route(u => !/^http:\/\/(?:127\.0\.0\.1|localhost):/.test(u.href), r => r.abort());
      await page.goto(sin.url + '/academy/', { waitUntil: 'load' });
      await decidido(page);
      await page.waitForFunction(() => document.documentElement.lang === 'en', null, { timeout: 15000 });
      assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.ac-ini-cab h1,.ac-ini-n,.ac-ini-sobre,.ac-ini-hero h2,.ac-ini-ir,.ac-ini-tut b,.ac-ini-tut-n,.ac-rec-cab h2,[role=tab],.ac-rec-panel:not([hidden]) li:first-child small,.ac-prog summary')]
        .filter(e => e.getClientRects().length).map(e => e.textContent.replace(/\s+/g, ' ').trim())),
        ['Academy', '9 lessons', 'Lesson 01 · 10 min', 'What does tokenising an asset mean?', 'Start for free →', '3D tutorial', '4 steps', 'Your path',
          'Beginner', 'Intermediate', 'Advanced', '10 minNo account✓ Read', 'See my progress']);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'en inglés tampoco desborda');
      await contexto.close();
    }
    // Hallazgo 7: «Cuenta confirmada: Academy desbloqueada» solo con la sesión confirmada; el fragmento se quita siempre.
    for (const [base, opciones, aviso, valor] of [[sin, {}, false, 'bloqueado'], [sin, { red: 'caida' }, false, 'bloqueado'], [con, {}, true, 'abierto']]) {
      const { page, contexto } = await abrir(base, '/academy/#cuenta-confirmada', opciones);
      await page.waitForFunction(() => location.hash === '', null, { timeout: 15000 });
      await esperarEstado(page, valor);
      const r = await page.evaluate(() => [...document.querySelectorAll('.ac-confirmada')].map(e => e.textContent));
      assert.deepEqual(r, aviso ? ['Cuenta confirmada: Academy desbloqueada'] : [], JSON.stringify(opciones) + ' ' + valor);
      await contexto.close();
    }
    // En la portada sin sesión, el bloque de lecciones también se lee entero, con su recuadro.
    {
      const { page, contexto, sesion } = await abrir(sin, '/', { ancho: 1280 });
      assert.equal((await sesion)?.status(), 401);
      await decidido(page);
      await page.waitForTimeout(300);
      const [bloque] = await estado(page);
      assert.equal(bloque.estado, 'bloqueado'); assert.equal(bloque.inert, false); assert.equal(bloque.difuminado, false); assert.equal(bloque.capaVisible, true);
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.academia-destacada')).filter), 'none');
      const m1 = await marcas(page);
      assert.ok(m1.sinCuenta.length === 11 && m1.sinCuenta.every(Boolean), 'los dos textos y la etiqueta de las nueve lecciones');
      assert.deepEqual(m1.conCuenta, [false, false]);
      await contexto.close();
    }
    // De principio a fin: «Ya tengo cuenta: entrar» → /acceso abierto en «Entrar» → vuelve a /academy/ abierto.
    // (localhost: Chromium solo guarda la cookie __Host- de la sesión en http si el origen es localhost.)
    {
      const { page, contexto, sesion } = await abrir(sin, '/academy/', { local: true, ancho: 1280 });
      assert.equal((await sesion)?.status(), 401);
      await decidido(page);
      assert.equal((await estado(page))[0].estado, 'bloqueado');
      await page.getByRole('link', { name: 'Ya tengo cuenta: entrar' }).first().click();
      await page.waitForURL(/\/acceso\?volver=\/academy\/&vista=entrar$/);
      assert.equal(await page.locator('#enviar').textContent(), 'Entrar');
      assert.equal(await page.locator('#introduccion').textContent(), 'Las lecciones son gratis con cuenta. Si ya la tienes, entra.');
      assert.equal(await page.locator('#acciones [data-vista="registrar"]').isVisible(), true, '«Crear cuenta gratis» sigue a mano');
      assert.equal(await page.locator('#acciones [data-vista="entrar"]').isVisible(), false, 'no repite «Ya tengo cuenta»');
      await page.fill('#correo', CORREO_PRUEBA);
      await page.fill('#clave', CLAVE_PRUEBA);
      await page.click('#enviar');
      await page.waitForURL(/\/academy\/$/, { timeout: 15000 });
      await esperarEstado(page, 'abierto');
      await page.waitForTimeout(450); // fin de la transición del difuminado
      // Arriba del todo, sin bajar, se ve que se ha abierto (hallazgo 5): «Lecciones desbloqueadas» y la primera lección.
      assert.deepEqual(await page.evaluate(() => {
        const salto = document.querySelector('a.ac-rec-fila'), c = salto.getBoundingClientRect();
        const etiqueta = document.querySelector('.ac-rec-cab [data-academy-con-cuenta]');
        return { scrollY, etiqueta: getComputedStyle(etiqueta).display !== 'none' && etiqueta.textContent, salto: c.bottom <= innerHeight,
          nitido: getComputedStyle(document.querySelector('[data-academy-candado-contenido]')).filter };
      }), { scrollY: 0, etiqueta: 'Lecciones desbloqueadas', salto: true, nitido: 'none' });
      const [tras] = await estado(page);
      assert.equal(tras.inert, false); assert.equal(tras.enfocable, true);
      // «Crear cuenta gratis» abre el alta con la misma vuelta.
      await contexto.close();
      const otra = await abrir(sin, '/academy/', { local: true, ancho: 390 });
      await decidido(otra.page);
      await otra.page.getByRole('link', { name: 'Crear cuenta gratis' }).first().click();
      await otra.page.waitForURL(/\/acceso\?volver=\/academy\/$/);
      assert.equal(await otra.page.locator('#enviar').textContent(), 'Crear cuenta gratis');
      await otra.contexto.close();
    }
    // Hallazgo 1, en el navegador: tras entrar con volver=/.//<otra web>, se queda en este origen.
    {
      const { page, contexto } = await abrir(sin, '/acceso?volver=/.//atacante.test/&vista=entrar', { local: true, ancho: 1280 });
      await page.locator('[data-vista="entrar"]').first().click().catch(() => {});
      await page.fill('#correo', CORREO_PRUEBA);
      await page.fill('#clave', CLAVE_PRUEBA);
      await page.click('#enviar');
      await page.waitForURL(u => !u.pathname.startsWith('/acceso'), { timeout: 15000 });
      const destino = new URL(page.url());
      assert.equal(destino.hostname, 'localhost');
      assert.equal(destino.pathname, '/');
      await contexto.close();
    }
  } finally {
    await browser?.close();
    await sin.cerrar();
    await con.cerrar();
  }
});
