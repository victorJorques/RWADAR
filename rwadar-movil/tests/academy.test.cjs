// Rótulos en frase normal, sin mayúsculas (GUIA-ACABADOS §5, aplicada a la web el 04/11/2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');
const jsx = require('@babel/plugin-transform-react-jsx');
const ignore = require('ignore');

const RAIZ = path.resolve(__dirname, '..');
const RAIZ_REPO = path.resolve(RAIZ, '..');
const leer = (...partes) => fs.readFileSync(path.join(RAIZ, ...partes), 'utf8');

/* Carga un módulo ESM/JSX de la app con babel, sustituyendo dependencias
   nativas por dobles de prueba. Los módulos propios no simulados se cargan
   también transformados. */
function cargar(ruta, mocks = {}) {
  const propio = (archivo) => archivo.startsWith(RAIZ + path.sep) && !archivo.includes(`${path.sep}node_modules${path.sep}`);
  const cargarOriginal = Module._load;
  const jsOriginal = Module._extensions['.js'];
  Module._load = function (pedido, padre, esPrincipal) {
    if (Object.hasOwn(mocks, pedido)) return mocks[pedido];
    return cargarOriginal.call(this, pedido, padre, esPrincipal);
  };
  Module._extensions['.js'] = function (modulo, archivo) {
    if (!propio(archivo)) return jsOriginal(modulo, archivo);
    const { code } = babel.transformSync(fs.readFileSync(archivo, 'utf8'), {
      filename: archivo, babelrc: false, configFile: false, plugins: [jsx, commonjs],
    });
    modulo._compile(code, archivo);
  };
  for (const clave of Object.keys(require.cache)) if (propio(clave)) delete require.cache[clave];
  try {
    return require(path.join(RAIZ, ruta));
  } finally {
    Module._load = cargarOriginal;
    Module._extensions['.js'] = jsOriginal;
  }
}

const contenido = cargar('lib/academy-contenido.js');
/* Los dobles con los que se pinta la Academy en Node: React Native para la web, el
   tacto, los iconos, los datos del dispositivo, los dibujos SVG y la foto de la
   tarjeta del índice (28/12/2026). */
function doblesAcademy(extra = {}) {
  const React = require('react');
  const hueco = ({ children }) => React.createElement(React.Fragment, null, children);
  return {
    'react-native': require('react-native-web'),
    'react-native-svg': { __esModule: true, default: hueco, Defs: () => null, LinearGradient: () => null, Stop: () => null,
      Rect: () => null, Path: () => null },
    '../assets/inicio/academy.webp': { uri: 'academy.webp' },
    '../lib/tacto': { tacto: new Proxy({}, { get: () => () => Promise.resolve() }) },
    './Navegacion': { Icono: ({ nombre }) => React.createElement('i', { 'data-icono': nombre }) },
    '../lib/datos': { leerProgresoAcademy: async () => ({ leidas: [], tests: {} }), guardarProgresoAcademy: async (p) => p },
    ...extra,
  };
}
const tituloCorto = (l) => l.tituloCorto || l.titulo;
const comoHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const progreso = cargar('lib/academy-progreso.js');
const publicadas = contenido.LECCIONES.filter((l) => l.publicado);

test('el contenido de la app sale del mismo generador que la web y está al día', () => {
  const academy = require(path.join(RAIZ_REPO, 'rwadar-academy.js'));
  const pendientes = academy.comprobar();
  assert.deepEqual(pendientes.filter((p) => p.includes('rwadar-movil')), []);
  assert.match(leer('lib', 'academy-contenido.js'), /^\/\* GENERADO por rwadar-academy\.js/);
});

test('la app trae las nueve lecciones y solo el texto completo de las publicadas', () => {
  assert.equal(contenido.LECCIONES.length, 9);
  // Las nueve publicadas desde el 06/11/2026 (orden de Víctor: «Publicar las 9 ya»).
  assert.equal(publicadas.length, 9);
  assert.deepEqual(publicadas.map((l) => l.modulo), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const l of contenido.LECCIONES) {
    assert.match(l.url, /^https:\/\/rwadar\.app\/academy\/[a-z0-9-]+$/);
    if (l.publicado) {
      assert.equal(l.tldr.length, 3, l.slug);
      assert.ok(l.cuerpo.length > 10, l.slug);
      assert.ok(l.quiz.length >= 1, l.slug);
      for (const p of l.quiz) {
        assert.ok(p.correcta >= 0 && p.correcta < p.opciones.length, l.slug);
        assert.ok(p.explicacion.length > 0, `${l.slug}: la explicación es obligatoria`);
      }
    } else {
      for (const campo of ['tldr', 'cuerpo', 'quiz', 'glosario', 'siguientePaso', 'notaLegal']) {
        assert.equal(l[campo], undefined, `${l.slug} no debe incluir ${campo}`);
      }
    }
  }
  assert.equal(contenido.NIVELES.length, 3);
  assert.equal(contenido.AVISO_COMUN.length, 3);
});

test('cada botón de una lección lleva al radar, a la web o a «Próximamente»', () => {
  const claves = new Set();
  const recorrer = (valor) => {
    if (Array.isArray(valor)) valor.forEach(recorrer);
    else if (valor && typeof valor === 'object') {
      if (typeof valor.a === 'string') claves.add(valor.a);
      Object.values(valor).forEach(recorrer);
    }
  };
  publicadas.forEach(recorrer);
  assert.ok(claves.size >= 4);
  for (const clave of claves) {
    const leccion = clave.match(/^leccion:(.+)$/);
    if (leccion) {
      assert.ok(contenido.LECCIONES.some((l) => l.slug === leccion[1]), clave);
      continue;
    }
    const destino = contenido.DESTINOS[clave];
    assert.ok(destino, `destino desconocido: ${clave}`);
    if (destino.estado === 'proximamente') assert.equal(destino.app, undefined, clave);
    else if (destino.app === 'web') assert.match(destino.url, /^https:\/\/rwadar\.app\/#[a-z]+$/, clave);
    else assert.equal(destino.app, 'radar', clave);
  }
  assert.equal(contenido.DESTINOS['evaluador-viabilidad'].estado, 'proximamente');
  assert.equal(contenido.DESTINOS['checklist-expediente'].estado, 'proximamente');
  // La lección 8 lleva a la checklist y al Evaluador; la 9, al Evaluador: los dos, «Próximamente».
  const clavesDe = (slug) => { const c = new Set(); const r = (v) => {
    if (Array.isArray(v)) v.forEach(r); else if (v && typeof v === 'object') { if (typeof v.a === 'string') c.add(v.a); Object.values(v).forEach(r); } };
    r(contenido.LECCIONES.find((l) => l.slug === slug)); return c; };
  assert.ok(clavesDe('expediente-de-tokenizacion').has('checklist-expediente'));
  assert.ok(clavesDe('expediente-de-tokenizacion').has('evaluador-viabilidad'));
  assert.ok(clavesDe('despues-de-emitir-ciclo-de-vida').has('evaluador-viabilidad'));
});

test('el progreso se valida al leerlo y no admite valores manipulados', () => {
  const { normalizarProgreso, alternarLeida, registrarTest, progresoVacio } = progreso;
  assert.deepEqual(normalizarProgreso(null), progresoVacio());
  assert.deepEqual(normalizarProgreso('texto'), progresoVacio());
  assert.deepEqual(normalizarProgreso({
    leidas: ['buena', 'buena', '../mala', 7, 'Mayus'],
    tests: { buena: { aciertos: 2, total: 3 }, otra: { aciertos: 5, total: 3 }, '__proto__': { aciertos: 1, total: 1 } },
  }), { leidas: ['buena'], tests: { buena: { aciertos: 2, total: 3 } } });
  assert.deepEqual(normalizarProgreso({ leidas: ['a', 'b'] }, ['a']).leidas, ['a']);
  const marcado = alternarLeida(progresoVacio(), 'leccion-uno');
  assert.deepEqual(marcado.leidas, ['leccion-uno']);
  assert.deepEqual(alternarLeida(marcado, 'leccion-uno').leidas, []);
  assert.deepEqual(registrarTest(progresoVacio(), 'leccion-uno', 3, 3).tests, { 'leccion-uno': { aciertos: 3, total: 3 } });
  assert.deepEqual(registrarTest(progresoVacio(), 'leccion-uno', 4, 3).tests, {});
});

test('el progreso vive en el dispositivo y se borra con «Borrar datos del dispositivo»', () => {
  const datos = leer('lib', 'datos.js');
  assert.match(datos, /const PROGRESO_ACADEMY = `\$\{PREFIJO\}academy\.progreso\.v1`;/);
  assert.match(datos, /CACHE_EXCLUSIONES, CACHE_FECHA, CACHE_SIGO, CACHE_PENDIENTES, PROGRESO_ACADEMY,/);
  assert.match(datos, /export async function leerProgresoAcademy/);
  const app = leer('App.js');
  assert.match(app, /las inversiones registradas de todas las cuentas en este dispositivo, el progreso de la Academy y las cachés del catálogo/);
  assert.match(app, /progreso de RWAdar Academy \(lecciones leídas y aciertos del test\)/);
  const componente = leer('componentes', 'Academy.js');
  assert.doesNotMatch(componente, /supabase|fetch\(|Linking/);
  assert.match(componente, /guardarProgresoAcademy/);
});

test('la Academy es una pestaña y sus botones solo llevan a Buscar o a la web', () => {
  const app = leer('App.js');
  assert.match(app, /<Academy\b/);
  assert.match(app, /const \[leccion, setLeccion\] = useState\(''\)/);
  assert.match(app, /\{pestana === 'academy' \? \(\s*<Academy\s+slug=\{leccion \|\| null\}/);
  assert.match(app, /const abrirAcademy = \(\) => \{ tacto\.abrir\(\); setLeccion\(''\); setPestana\('academy'\); \};/);
  assert.match(app, /if \(destino\.app === 'radar'\) \{\s*setPestana\('buscar'\);\s*setVistaBuscar\('empresas'\);/);
  assert.match(app, /else if \(destino\.app === 'web' && destino\.url\) \{\s*abrirEnlace\(destino\.url\);/);
  assert.doesNotMatch(app, /Modal visible=\{academy/);
  assert.match(leer('componentes', 'Academy.js'), /\{onCerrar \? \(/);
  assert.match(leer('componentes', 'Navegacion.js'), /nombre === 'academy'/);
});

test('EAS empaqueta la Academy de la app', () => {
  const filtro = ignore().add(fs.readFileSync(path.join(RAIZ_REPO, '.easignore'), 'utf8'));
  for (const ruta of ['rwadar-movil/componentes/Academy.js', 'rwadar-movil/lib/academy-contenido.js',
    'rwadar-movil/lib/academy-progreso.js']) {
    assert.equal(filtro.ignores(ruta), false, ruta);
    assert.ok(fs.existsSync(path.join(RAIZ_REPO, ruta)), ruta);
  }
});

/* Pinta la pantalla de verdad con react-native-web: si un bloque de una
   lección no se pudiera dibujar, esta prueba lo detecta. */
test('la Academy se pinta: índice y todas las lecciones publicadas', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const academy = cargar('componentes/Academy.js', doblesAcademy());
  const Academy = academy.default;
  const props = { onAbrirLeccion() {}, onVolver() {}, onCerrar() {}, onAccion() {}, onExplicar() {} };
  const sinProgreso = { leidas: [], tests: {} };

  const indice = renderToStaticMarkup(React.createElement(Academy, { ...props, slug: null }));
  // 28/12/2026: el índice enseña las lecciones del nivel elegido (al abrir, el primero) y las demás al
  // tocar su pestaña. Entre los tres niveles salen las nueve, cada una una sola vez.
  const primerNivel = contenido.NIVELES[0].id;
  for (const l of contenido.LECCIONES) {
    assert.equal(indice.includes(`>${comoHtml(tituloCorto(l))}<`), l.nivel === primerNivel, l.slug);
  }
  const pintadas = [];
  for (const n of contenido.NIVELES) {
    const filas = renderToStaticMarkup(React.createElement(academy.LeccionesNivel, { nivel: n.id, progreso: sinProgreso, onAbrirLeccion() {} }));
    for (const l of contenido.LECCIONES) {
      const sale = filas.includes(`>${comoHtml(tituloCorto(l))}<`);
      assert.equal(sale, l.nivel === n.id, `${l.slug} en ${n.id}`);
      if (sale) pintadas.push(l.slug);
    }
    assert.equal((filas.match(/role="button"/g) || []).length, contenido.LECCIONES.filter((l) => l.nivel === n.id && l.publicado).length, n.id);
    assert.ok(!filas.includes('undefined'), n.id);
  }
  assert.deepEqual(pintadas, contenido.LECCIONES.map((l) => l.slug));
  // Con las nueve publicadas, el índice ya no tiene ninguna fila «Próximamente».
  assert.equal((indice.match(/>Próximamente</g) || []).length, contenido.LECCIONES.length - publicadas.length);
  assert.equal(contenido.LECCIONES.length - publicadas.length, 0);
  // Arriba, cuántas hay; lo leído se cuenta en «Ver mi progreso», que nace plegado.
  assert.ok(indice.includes('>9 lecciones<'));
  assert.ok(!indice.includes('lecciones leídas'));
  const progresoPintado = renderToStaticMarkup(React.createElement(academy.ProgresoIndice, { leidas: 0 }));
  assert.ok(progresoPintado.includes('>0 de 9 lecciones leídas en este dispositivo<'));

  for (const l of publicadas) {
    const html = renderToStaticMarkup(React.createElement(Academy, { ...props, slug: l.slug }));
    assert.ok(html.includes('En 30 segundos'), l.slug);
    assert.ok(html.includes('Comprueba lo que has aprendido'), l.slug);
    assert.ok(html.includes('Da el siguiente paso'), l.slug);
    assert.ok(html.includes(`Contenido revisado el ${l.revisionLegalTexto}`), l.slug);
    assert.equal(html.includes('Aviso reforzado para esta lección'), l.avisoReforzado, l.slug);
    assert.ok(!html.includes('undefined'), `${l.slug} pinta «undefined»`);
  }
  // Lecciones 8 y 9: sus destinos que aún no existen se pintan como «Próximamente».
  const leccion8 = renderToStaticMarkup(React.createElement(Academy, { ...props, slug: 'expediente-de-tokenizacion' }));
  const leccion9 = renderToStaticMarkup(React.createElement(Academy, { ...props, slug: 'despues-de-emitir-ciclo-de-vida' }));
  assert.ok(leccion8.includes('Checklist del expediente') && leccion8.includes('Evaluador de Viabilidad') && leccion8.includes('>Próximamente<'));
  assert.ok(leccion9.includes('Evaluador de Viabilidad') && leccion9.includes('>Próximamente<'));
  assert.ok(leccion8.includes('Lección 8 de 9'), 'la lección 8 se cuenta sobre 9');
  assert.equal(academy.resolverDestino('evaluador-viabilidad').estado, 'proximamente');
  assert.equal(academy.resolverDestino('leccion:marco-legal-cuando-tu-token-es-un-valor').app, 'leccion');
  assert.equal(academy.resolverDestino('leccion:como-leer-el-radar').app, 'leccion');
  assert.equal(academy.resolverDestino('leccion:expediente-de-tokenizacion').app, 'leccion');
  assert.equal(academy.resolverDestino('leccion:despues-de-emitir-ciclo-de-vida').app, 'leccion');
  // Una lección que no existe nunca es un botón: «Próximamente».
  assert.equal(academy.resolverDestino('leccion:inventada').estado, 'proximamente');
  assert.equal(academy.resolverDestino('checklist-expediente').estado, 'proximamente');
});

/* 07/12/2026 · Víctor: «usa la versión de mi iPhone y pon todas las versiones
   móviles como está». La lección sigue a su página de la web.
   28/12/2026 · Víctor, con su boceto de la pestaña: «Y esto actualízalo así y
   que funcione todo a la perfección». El índice: «Academy» y cuántas lecciones
   hay, la tarjeta con foto de la primera, la fila del tutorial 3D, «Tu
   recorrido» con una pestaña por nivel y «Ver mi progreso». */
test('la pestaña Academy sigue el boceto del 28/12: mismos bloques, mismo orden, datos reales y sin frases de navegador', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const dobles = doblesAcademy();
  const academy = cargar('componentes/Academy.js', dobles);
  const { PASOS } = cargar('componentes/ExplicadorNativo.js', dobles);
  // Como pestaña (sin onCerrar), igual que la monta App.js.
  const props = { onAbrirLeccion() {}, onVolver() {}, onAccion() {}, onExplicar() {} };
  const pestana = renderToStaticMarkup(React.createElement(academy.default, { ...props, slug: null }));

  const [primera, segunda, tercera] = publicadas;
  const dos = (n) => String(n).padStart(2, '0');
  const orden = [
    '>Academy<', `>${publicadas.length} lecciones<`,
    // La tarjeta: la primera lección publicada, con su número y sus minutos de verdad.
    `>Lección ${dos(primera.modulo)} · ${primera.minutos} min<`, `>${comoHtml(tituloCorto(primera))}<`, '>Empezar gratis →<',
    'aria-label="Empezar tutorial 3D"', '>Tutorial 3D<', `>${PASOS.length} pasos<`, 'data-icono="flecha"',
    '>Tu recorrido<', 'role="tablist"', '>Principiante<', '>Intermedio<', '>Avanzado<',
    `>${dos(primera.modulo)}<`, `>${comoHtml(tituloCorto(primera))}<`, `>${primera.minutos} min<`,
    `>${dos(segunda.modulo)}<`, `>${comoHtml(tituloCorto(segunda))}<`, `>${segunda.minutos} min<`,
    `>${dos(tercera.modulo)}<`, `>${comoHtml(tituloCorto(tercera))}<`, `>${tercera.minutos} min<`,
    '>Ver mi progreso<', 'Aviso importante',
  ];
  let desde = 0;
  for (const pieza of orden) {
    const sitio = pestana.indexOf(pieza, desde);
    assert.ok(sitio >= 0, `falta «${pieza}» o va antes de tiempo`);
    desde = sitio + pieza.length;
  }
  assert.equal(PASOS.length, 4);
  assert.deepEqual(contenido.NIVELES.map((n) => n.nombre), ['Principiante', 'Intermedio', 'Avanzado']);
  assert.deepEqual([primera, segunda, tercera].map((l) => l.nivel), Array(3).fill(contenido.NIVELES[0].id));

  // Tres pestañas, una por nivel. (Cuál está elegida lo dice accessibilityState, que el doble de
  // la web no pinta: se comprueba abajo, en el código.)
  assert.equal((pestana.match(/role="tab"/g) || []).length, contenido.NIVELES.length);
  assert.equal((pestana.match(/role="tablist"/g) || []).length, 1);
  // Cada lección del nivel es un botón con su nombre; ninguna de otro nivel sale sin elegirlo.
  assert.ok(pestana.includes(`aria-label="${comoHtml(`Lección ${segunda.modulo}: ${tituloCorto(segunda)}. ${segunda.minutos} minutos.`)}"`));
  assert.ok(!pestana.includes('>04<') && !pestana.includes('>09<'));
  // «Ver mi progreso» es un botón y nace plegado: la barra no está hasta que se toca.
  assert.match(pestana, /<button [^>]*role="button"[^>]*>(?:<[^>]+>)*Ver mi progreso</);
  assert.ok(!pestana.includes('role="progressbar"') && !pestana.includes('lecciones leídas'));

  // El diseño anterior ya no está: ni el del 07/12 ni los de antes.
  for (const viejo of ['Volver a las lecciones', '>Lecciones<', 'Entiende la tokenización antes de decidir',
    'Mira cómo se tokeniza un edificio', 'tutorial guiado', 'RWAdar Academy', '>Empezar tutorial 3D<',
    'Lección en 3D: qué es tokenizar', 'Lecciones desbloqueadas', 'lecciones disponibles', 'Cada nivel responde a una pregunta',
    'Nivel 1 · Entender', 'Ver todas las lecciones', 'De momento no hay vídeos', 'data-icono="academy"']) {
    assert.ok(!pestana.includes(viejo), `sigue «${viejo}»`);
  }
  // En la app se entra con cuenta y el progreso vive en el dispositivo: nada de «este navegador»,
  // ni «Sin cuenta» / «Cuenta gratuita» en las filas (el boceto las trae de la web).
  for (const falso of ['este navegador', 'Crea tu cuenta gratis', 'Gratis con tu cuenta', 'Sin cuenta', 'Cuenta gratuita', 'en RWAdar ↗']) {
    assert.ok(!pestana.includes(falso), `la app dice «${falso}»`);
  }
  assert.match(leer('App.js'), /if \(fuentesListas && !usuarioAdmitido\) \{\s*return <SafeAreaProvider>[\s\S]{0,120}<AccesoObligatorio/);
  assert.ok(!pestana.includes('undefined'));

  // Lo que despliega «Ver mi progreso»: la barra y la cuenta de este dispositivo, sin salir de la app.
  const progreso3 = renderToStaticMarkup(React.createElement(academy.ProgresoIndice, { leidas: 3 }));
  assert.match(progreso3, /role="progressbar"/);
  assert.ok(progreso3.includes('aria-label="3 de 9 lecciones leídas en este dispositivo" role="progressbar"'));
  assert.match(progreso3, /width:33%/);
  assert.ok(progreso3.includes('>3 de 9 lecciones leídas en este dispositivo<'));
  assert.ok(progreso3.includes('Tu progreso se guarda solo en este dispositivo, separado por cuenta'));
  assert.match(renderToStaticMarkup(React.createElement(academy.ProgresoIndice, { leidas: 9 })), /width:100%/);
  assert.match(renderToStaticMarkup(React.createElement(academy.ProgresoIndice, { leidas: 0 })), /width:0%/);

  // Con progreso, cada fila lo dice en verde, como antes.
  const conProgreso = { leidas: [primera.slug], tests: { [primera.slug]: { aciertos: 2, total: 3 }, [segunda.slug]: { aciertos: 1, total: 3 } } };
  const filas = renderToStaticMarkup(React.createElement(academy.LeccionesNivel, { nivel: primera.nivel, progreso: conProgreso, onAbrirLeccion() {} }));
  assert.ok(filas.includes('>✓ Leída · Test 2/3<') && filas.includes('>Test 1/3<'));
  assert.ok(filas.includes(`aria-label="${comoHtml(`Lección ${primera.modulo}: ${tituloCorto(primera)}. ${primera.minutos} minutos. ✓ Leída · Test 2/3.`)}"`));

  const codigo = leer('componentes', 'Academy.js');
  // Nada abre ya el índice de la web: «Ver mi progreso» despliega el progreso aquí.
  assert.doesNotMatch(codigo, /URL_INDICE|onTodas/);
  assert.match(codigo, /onPress=\{\(\) => \{ tacto\.eleccion\(\); setProgresoAbierto\(!progresoAbierto\); \}\}[\s\S]{0,160}accessibilityRole="button" accessibilityState=\{\{ expanded: progresoAbierto \}\}/);
  assert.match(codigo, /\{progresoAbierto \? <ProgresoIndice leidas=\{leidas\} \/> : null\}/);
  assert.match(codigo, /accessibilityRole="progressbar" accessibilityLabel=\{frase\}\s+accessibilityValue=\{\{ min: 0, max: total, now: leidas \}\}/);
  assert.match(codigo, /const leidas = PUBLICADAS\.filter\(\(l\) => progreso\.leidas\.includes\(l\.slug\)\)\.length;/);
  // El tutorial 3D sigue entrando por onExplicar, con su etiqueta accesible, y sus pasos se cuentan.
  assert.match(codigo, /onPress=\{\(\) => \{ tacto\.abrir\(\); onExplicar\(\); \}\}[\s\S]{0,200}accessibilityLabel="Empezar tutorial 3D"/);
  assert.match(codigo, /<Text style=\{e\.tutorialPasos\}>\{PASOS\.length\} pasos<\/Text>/);
  // «Empezar gratis» abre la primera lección publicada.
  assert.match(codigo, /const primera = PUBLICADAS\[0\];/);
  assert.match(codigo, /onPress=\{\(\) => \{ tacto\.abrir\(\); onAbrirLeccion\(primera\.slug\); \}\}/);
  assert.match(codigo, /\{`\$\{PUBLICADAS\.length\} lecciones`\}/);
  // Las pestañas: una por nivel, la primera elegida, y cada una dice si lo está.
  assert.match(codigo, /const \[nivel, setNivel\] = useState\(NIVELES\[0\]\.id\);/);
  // El nivel elegido vive en Academy, no en el índice (que se desmonta al abrir una lección): al
  // volver de una lección del nivel avanzado se sigue en «Avanzado».
  assert.match(codigo, /export default function Academy\([^)]*\) \{[\s\S]{0,900}const \[nivel, setNivel\] = useState\(NIVELES\[0\]\.id\);/);
  assert.match(codigo, /<Indice progreso=\{progreso\} nivel=\{nivel\} onNivel=\{setNivel\} /);
  assert.match(codigo, /function Indice\(\{ progreso, nivel, onNivel, onAbrirLeccion, onExplicar \}\)/);
  assert.match(codigo, /onPress=\{\(\) => \{ if \(!elegido\) \{ tacto\.eleccion\(\); onNivel\(n\.id\); \} \}\}/);
  assert.match(codigo, /const elegido = n\.id === nivel;/);
  assert.match(codigo, /const \[progresoAbierto, setProgresoAbierto\] = useState\(false\);/);
  assert.match(codigo, /accessibilityRole="tablist"/);
  assert.match(codigo, /accessibilityRole="tab" accessibilityState=\{\{ selected: elegido \}\}/);
  assert.match(codigo, /<LeccionesNivel nivel=\{nivel\} progreso=\{progreso\} onAbrirLeccion=\{onAbrirLeccion\} \/>/);
  // El título corto, y si la lección no lo trae, el entero.
  assert.match(codigo, /const tituloCorto = \(l\) => l\.tituloCorto \|\| l\.titulo;/);
  assert.match(codigo, /leida \? '✓ Leída' : ''/);
  // La foto es la del banner de Inicio, dentro de un hueco absoluto (suelta, el móvil la estira).
  assert.match(codigo, /const FOTO_ACADEMY = require\('\.\.\/assets\/inicio\/academy\.webp'\);/);
  assert.ok(fs.existsSync(path.join(RAIZ, 'assets', 'inicio', 'academy.webp')));
  assert.match(codigo, /<View pointerEvents="none" style=\{StyleSheet\.absoluteFill\}>\s*<Image source=\{FOTO_ACADEMY\} style=\{e\.portadaFoto\} resizeMode="cover" accessible=\{false\} \/>/);
  // Dianas de 44 o más: el botón verde, la fila del tutorial, las pestañas, las filas y «Ver mi progreso».
  for (const [estilo, minimo] of [['portadaBoton', 'UI\\.boton'], ['tutorial', '58'], ['nivelTab', '44'], ['fila', '68'], ['verProgreso', 'UI\\.tactil']]) {
    assert.match(codigo, new RegExp(`\\n  ${estilo}: \\{[^}]*minHeight: ${minimo}\\b`), estilo);
  }

  // Cada texto nuevo tiene su inglés.
  const idioma = require(path.join(RAIZ, 'lib', 'idioma.js'));
  for (const [es, en] of [['Empezar gratis', 'Start for free'], ['Tutorial 3D', '3D tutorial'], [' pasos', ' steps'],
    ['Tu recorrido', 'Your path'], ['Ver mi progreso', 'See my progress'], ['Lección', 'Lesson'], ['9 lecciones', '9 lessons'],
    ['Principiante', 'Beginner'], ['Intermedio', 'Intermediate'], ['Avanzado', 'Advanced'],
    ['3 de 9 lecciones leídas en este dispositivo', '3 of 9 lessons read on this device'],
    ['Empezar tutorial 3D', 'Start the 3D tutorial'], ['✓ Leída · Test 2/3', '✓ Read · Test 2/3']]) {
    assert.equal(idioma.ingles(es), en, es);
  }
  assert.match(idioma.ingles(`Lección 2: ${segunda.titulo}. 14 minutos. Empezar gratis.`), /^Lesson 2: .+\. 14 minutes\. Start for free\.$/);

  // La lección: sobrelínea de la web, los cinco datos, los atajos y «En esta lección».
  const leccion = renderToStaticMarkup(React.createElement(academy.default, { ...props, slug: 'quien-es-quien-actores-tokenizacion' }));
  let sitio = 0;
  for (const pieza of ['Volver a las lecciones', 'Lección 2 de 9 · Nivel 1 · Entender', 'Quién es quién en una tokenización',
    '>Nivel<', '>Lectura<', '>Categoría<', '>Última revisión legal<', '>Jurisdicción<',
    'En 30 segundos', '¿Con esto te basta? Ve directo al', 'test de 3 preguntas', 'siguiente paso', 'En esta lección',
    'Glosario', 'Comprueba lo que has aprendido', 'Da el siguiente paso', 'Marcar como leída',
    'Tu progreso se guarda solo en este dispositivo', '← Anterior · Lección 1', 'Siguiente → · Lección 3', 'Aviso importante']) {
    const encontrado = leccion.indexOf(pieza, sitio);
    assert.ok(encontrado >= 0, `la lección no tiene «${pieza}» en su sitio`);
    sitio = encontrado + pieza.length;
  }
  assert.ok(!leccion.includes('este navegador'));
  // El índice de la lección nace plegado; sus atajos bajan con el desplazamiento de la pantalla.
  assert.match(codigo, /const \[indiceAbierto, setIndiceAbierto\] = useState\(false\);/);
  assert.match(codigo, /desplazamiento\.current\?\.scrollTo\?\.\(\{ y: Math\.max\(0, y\), animated: true \}\)/);
});

/* El título corto y las lecciones sin publicar, con un contenido de prueba: la
   primera trae «tituloCorto», la segunda no (se queda con su título entero) y
   la tercera aún no está publicada. */
test('el índice usa el título corto si la lección lo trae, cae al título entero y no deja pulsar lo no publicado', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const LECCIONES = contenido.LECCIONES.map((l, k) => {
    const { tituloCorto: _corto, ...sinCorto } = l;
    if (k === 0) return { ...sinCorto, tituloCorto: 'Título corto de prueba' };
    if (k === 2) return { slug: l.slug, modulo: l.modulo, titulo: l.titulo, nivel: l.nivel, categoria: l.categoria, minutos: l.minutos, url: l.url, publicado: false };
    return sinCorto;
  });
  const academy = cargar('componentes/Academy.js', doblesAcademy({ '../lib/academy-contenido': { ...contenido, LECCIONES } }));
  const props = { onAbrirLeccion() {}, onVolver() {}, onAccion() {}, onExplicar() {} };
  const pestana = renderToStaticMarkup(React.createElement(academy.default, { ...props, slug: null }));
  // El corto, en la tarjeta y en su fila; el entero de esa lección no sale.
  assert.equal((pestana.match(/>Título corto de prueba</g) || []).length, 2);
  assert.ok(!pestana.includes(comoHtml(contenido.LECCIONES[0].titulo)));
  assert.ok(pestana.includes(`aria-label="Lección 1: Título corto de prueba. ${LECCIONES[0].minutos} minutos. Empezar gratis."`));
  // Sin corto, el título entero.
  assert.ok(pestana.includes(`>${comoHtml(contenido.LECCIONES[1].titulo)}<`));
  // La cuenta de arriba es la de las publicadas de verdad.
  assert.ok(pestana.includes('>8 lecciones<'));
  // La no publicada: «Próximamente», con su nombre accesible, y no es un botón ni lleva flecha.
  assert.equal((pestana.match(/>Próximamente</g) || []).length, 1);
  assert.ok(pestana.includes(`aria-label="${comoHtml(`Lección 3: ${LECCIONES[2].titulo}. Próximamente`)}"`));
  const filas = renderToStaticMarkup(React.createElement(academy.LeccionesNivel, { nivel: LECCIONES[2].nivel, progreso: { leidas: [], tests: {} }, onAbrirLeccion() {} }));
  assert.equal((filas.match(/role="button"/g) || []).length, 2);
  assert.equal((filas.match(/data-icono="flecha"/g) || []).length, 2);
  assert.ok(!pestana.includes('undefined'));
});

test('App: la pestaña Academy lleva la cabecera de la app; dentro de una lección, la de la Academy', () => {
  const app = leer('App.js');
  assert.match(app, /\{pestana !== 'academy' \|\| !LECCIONES\.some\(\(l\) => l\.publicado && l\.slug === leccion\) \? \(\s*<Cabecera/);
  assert.match(leer('componentes', 'Academy.js'), /\{leccion \|\| onCerrar \? \(\s*<View style=\{e\.cab\}>/);
});
