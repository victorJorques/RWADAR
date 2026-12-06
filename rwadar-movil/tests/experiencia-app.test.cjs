// Lo nuevo del 06/12/2026 en la app, pintado de verdad con react-native-web:
// «Avísame si cambia», «Ha cambiado en las ofertas que sigues», la historia
// de novedades, «Para ti», el chat y la ventana de avisos que pide el permiso.
// Y cómo lo engancha App.js. La lógica se prueba en tests/experiencia.test.cjs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');
const jsx = require('@babel/plugin-transform-react-jsx');

const RAIZ = path.resolve(__dirname, '..');
const leer = (...partes) => fs.readFileSync(path.join(RAIZ, ...partes), 'utf8');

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

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const rnw = require('react-native-web');
// El Modal de react-native-web necesita el DOM; aquí basta con pintar lo de dentro.
const nativo = { ...rnw, Modal: ({ visible, children }) => (visible === false ? null : React.createElement(rnw.View, null, children)) };
const area = {
  SafeAreaProvider: ({ children }) => React.createElement(rnw.View, null, children),
  SafeAreaView: ({ children, testID }) => React.createElement(rnw.View, { testID }, children),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
};
const idioma = require('../lib/idioma');
const MOCKS = {
  // El mismo gestor de idioma que la prueba (para cambiar a inglés).
  '../lib/idioma': idioma,
  'react-native': nativo,
  'react-native-safe-area-context': area,
  'react-native-svg': { __esModule: true, default: ({ children }) => React.createElement(rnw.View, null, children), Path: () => null },
  '../lib/tacto': { tacto: new Proxy({}, { get: () => () => Promise.resolve() }) },
  './Navegacion': { Icono: () => null },
};
const motor = require('../lib/experiencia');
const pintar = (componente, props) => renderToStaticMarkup(React.createElement(componente, props));
const ex = cargar('componentes/Experiencia.js', { ...MOCKS, './NovedadesRwadar': { IconoNovedad: () => null } });
const Historia = cargar('componentes/Historia.js', { ...MOCKS, './NovedadesRwadar': { IconoNovedad: () => null } }).default;

const OFERTA = {
  slug: 'pisos-madrid', titulo: 'Pisos en Madrid', plataformaSlug: 'casa', plataformaNombre: 'Casa',
  rentabilidad: { mostrada: '6 % anual' }, avisos: ['Capital en riesgo'],
  metricas: [{ etiqueta: 'Mínimo', valor: '100 €' }],
};

test('«Avísame si cambia»: el botón dice lo que hace en sus dos estados', () => {
  const apagado = pintar(ex.BotonAvisame, { activo: false, nombre: 'Pisos en Madrid' });
  assert.match(apagado, /Avísame si cambia/);
  assert.match(apagado, /Guardamos lo publicado hoy y te decimos qué cambia\./);
  assert.match(apagado, /aria-label="Avísame si cambia: Pisos en Madrid"/);
  const encendido = pintar(ex.BotonAvisame, { activo: true, nombre: 'Pisos en Madrid' });
  assert.match(encendido, /✓ Te avisamos si cambia/);
  assert.match(encendido, /aria-label="Dejar de seguir Pisos en Madrid"/);
});

test('«Ha cambiado en las ofertas que sigues»: antes y ahora de lo que cambió, y nada si no cambió nada', () => {
  const lista = motor.seguir([], 'oferta', OFERTA);
  const despues = { ...OFERTA, rentabilidad: { mostrada: '5 % anual' } };
  const cambios = motor.cambiosSeguidos(lista, { plataformas: [], ofertas: [despues] });
  assert.equal(cambios.length, 1);
  const html = pintar(ex.BloqueCambios, { cambios });
  assert.match(html, /Ha cambiado en las ofertas que sigues/);
  assert.match(html, /1 cambio desde la última vez/);
  assert.match(html, /Antes: 6 % anual/);
  assert.match(html, /Ahora: 5 % anual/);
  assert.match(html, /data-testid="cambiosEntendido"/);
  assert.equal(pintar(ex.BloqueCambios, { cambios: [] }), '');
  // «Entendido» deja la copia al día: ya no sale.
  const aceptada = motor.aceptarCambios(lista, { plataformas: [], ofertas: [despues] }, cambios);
  assert.equal(motor.cambiosSeguidos(aceptada, { plataformas: [], ofertas: [despues] }).length, 0);
});

test('«Para ti»: el chat siempre; «Tu año» solo en su temporada; la Academy con su nivel', () => {
  const academy = motor.estadoNiveles([{ slug: 'a', nivel: 'principiante' }], { leidas: [], tests: {} });
  const conAnio = pintar(ex.ParaTi, { anio: 2026, academy });
  assert.match(conAnio, /Para ti/);
  assert.match(conAnio, /Pregunta a RWAdar/);
  assert.match(conAnio, /Tu 2026 en RWAdar/);
  assert.match(conAnio, /Nivel 1/);
  const sinAnio = pintar(ex.ParaTi, { anio: null, academy });
  assert.doesNotMatch(sinAnio, /en RWAdar<\/div>/);
  assert.doesNotMatch(sinAnio, /tarjetaAnio/);
});

test('el cartel de Inicio y la historia de novedades se hacen con novedades-producto.json', () => {
  const datos = JSON.parse(fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'datos', 'novedades-producto.json'), 'utf8'));
  const historia = motor.historiaNovedades(datos, 'es');
  assert.ok(historia.segundos >= 30 && historia.segundos <= 95, String(historia.segundos));
  const cartel = pintar(ex.CartelHistoria, { encabezado: historia.diapositivas[0].titulo, titulo: 'Pregunta a RWAdar' });
  assert.match(cartel, /Nuevo en RWAdar/);
  assert.match(cartel, new RegExp(`Novedades de RWAdar ${historia.etiqueta}`));
  const html = pintar(Historia, { visible: true, diapositivas: historia.diapositivas, etiqueta: 'RWAdar', acciones: [] });
  assert.match(html, /data-testid="historia"/);
  assert.match(html, /data-testid="historiaDiapositiva-portada"/);
  assert.equal((html.match(/data-testid="historiaBarras"/g) || []).length, 1);
  assert.match(html, /Toca a la derecha para pasar · mantén para parar/);
  assert.equal(pintar(Historia, { visible: false, diapositivas: historia.diapositivas }), '');
});

test('«Pregunta a RWAdar»: avisa de que no recomienda ni envía nada, y ofrece preguntas', () => {
  const html = pintar(ex.PantallaChat, { visible: true, contexto: {} });
  assert.match(html, /Respondo solo con lo publicado en RWAdar, sin inventar\./);
  assert.match(html, /Lo que escribes no sale de tu dispositivo\./);
  assert.match(html, /data-testid="chatEntrada"/);
  for (const q of motor.SUGERENCIAS.es) assert.ok(html.includes(q), q);
});

test('en inglés, lo nuevo sale en inglés', async () => {
  await idioma.cambiarIdioma('en');
  try {
    const boton = pintar(ex.BotonAvisame, { activo: false, nombre: 'X' });
    assert.match(boton, /Tell me if it changes/);
    assert.doesNotMatch(boton, /Avísame/);
    const academy = motor.estadoNiveles([{ slug: 'a', nivel: 'principiante' }], { leidas: [], tests: {} }, 'en');
    const paraTi = pintar(ex.ParaTi, { anio: 2026, academy });
    for (const t of ['For you', 'Ask RWAdar', 'Your 2026 on RWAdar', 'Level 1', 'Until 31 January']) assert.ok(paraTi.includes(t), t);
    const chat = pintar(ex.PantallaChat, { visible: true, contexto: {} });
    assert.match(chat, /I only answer with what RWAdar has published/);
    assert.match(chat, /placeholder="Type your question"/);
  } finally {
    await idioma.cambiarIdioma('es');
  }
});

test('la ventana de avisos del principio pide el permiso aquí mismo, con el texto que se acepta', () => {
  const nov = cargar('componentes/NovedadesRwadar.js', MOCKS);
  const texto = 'Quiero recibir avisos de RWAdar.';
  const html = pintar(nov.VentanaAvisos, { visible: true, textoPermiso: texto, onActivar() {}, onAhoraNo() {} });
  assert.match(html, /Activa los avisos/);
  assert.match(html, /Activar avisos/);
  assert.match(html, /Ahora no/);
  assert.ok(html.includes(texto));
  assert.match(html, /aria-label="Activar avisos"/);
  const ocupada = pintar(nov.VentanaAvisos, { visible: true, procesando: true, onActivar() {}, onAhoraNo() {} });
  assert.match(ocupada, /role="progressbar"|aria-busy|progressbar/);
});

test('App engancha lo nuevo: historia, permiso, «Avísame si cambia», chat, «Tu año» y Academy', () => {
  const app = leer('App.js');
  // Activar avisos de la ventana: el permiso del móvil aquí; si no sale bien, a Perfil › Avisos.
  assert.match(app, /const r = await novedadesCuenta\.activarTodo\(\);\s*novedadesRwadar\.cerrarAvisos\(\);\s*if \(!r\?\.ok\) irAAvisosPerfil\(\);/);
  assert.match(app, /<VentanaAvisos visible=\{novedadesRwadar\.ventanaAvisos\} textoPermiso=\{textoPermisoAvisos\}/);
  // «Avísame si cambia»: en la ficha de la oferta, guardado por cuenta y comparado solo con un catálogo cargado.
  assert.match(app, /onAvisame=\{\(\) => ofertaAbierta && alternarAvisame\(ofertaAbierta\)\}/);
  assert.match(app, /cargando \|\| !radar\.length \|\| !todasOfertas\.length \? \[\]/);
  assert.match(app, /leerAvisame\(\)\.then/);
  // El cartel solo sus 14 primeros días; Perfil y los avisos abren la historia.
  assert.match(app, /bannerHistoriaVisible\(novedadesRwadar\.datos\?\.version\)/);
  assert.match(app, /else if \(destino === 'novedades'\) \{ tacto\.abrir\(\); novedadesRwadar\.verHistoria\(\); \}/);
  // El chat: botón en Inicio y Buscar; las fichas se abren con el chat cerrado.
  assert.match(app, /\{pestana === 'inicio' \|\| pestana === 'buscar' \? \(\s*<BotonChat/);
  assert.match(app, /const abrirDesdeChat = \(t\) => \{\s*setChatAbierto\(false\);/);
  // «Tu año»: solo del 1 de diciembre al 31 de enero, y se comparte con el texto del motor.
  assert.match(app, /const anio = anioResumen\(new Date\(\)\);/);
  assert.match(app, /Share\.share\(\{ message: resumenDelAnio\.compartir \}\)/);
  // Inicio: cartel arriba, cambios con los demás cambios y «Para ti».
  const inicio = leer('componentes', 'Inicio.js');
  assert.ok(inicio.indexOf('{cartel}') < inicio.indexOf('{/* 1 · Cabecera'));
  assert.ok(inicio.indexOf('{extraCambios}') < inicio.indexOf('<RecienAnadidas'));
  assert.ok(inicio.indexOf('{paraTi}') < inicio.indexOf('{/* 3 · Mercado y noticias'));
  // Academy: el bloqueo solo con el progreso leído y siempre se puede leer igualmente.
  const academy = leer('componentes', 'Academy.js');
  assert.match(academy, /const bloqueo = leccion && cargado && !igualmente\.includes\(leccion\.slug\)/);
  assert.match(academy, /testID="bloqueoIgualmente"/);
  assert.match(academy, /hitosNuevos\(PUBLICADAS, progreso, siguiente, lengua\)/);
  // Borrar datos del dispositivo también borra lo que sigues.
  assert.match(leer('lib', 'acceso-obligatorio.js'), /avisame\\\.v1/);
});

test('lo nuevo no rompe la OTA: sin dependencias ni código nativo nuevos', () => {
  for (const archivo of ['componentes/Experiencia.js', 'componentes/Historia.js', 'lib/experiencia.js']) {
    const codigo = leer(...archivo.split('/'));
    const importa = [...codigo.matchAll(/from '([^']+)'/g)].map((m) => m[1]).filter((m) => !m.startsWith('.'));
    for (const m of importa) assert.ok(['react', 'react-native', 'react-native-safe-area-context'].includes(m), `${archivo}: ${m}`);
    assert.doesNotMatch(codigo, /\bIntl\./, archivo);
  }
});
