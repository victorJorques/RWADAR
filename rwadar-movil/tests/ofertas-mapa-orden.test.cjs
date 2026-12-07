'use strict';

/* Ofertas: los tres órdenes que faltaban y el mapa, como la web del móvil
   (07/12/2026, orden de Víctor: «toda la app, no dejes ninguna pestaña ni
   ninguna parte por copiar»). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');

const RAIZ = path.resolve(__dirname, '..');
const leer = (...ruta) => fs.readFileSync(path.join(RAIZ, ...ruta), 'utf8');
function cargar(ruta, mocks = {}) {
  const nombre = path.join(RAIZ, ruta);
  const codigo = babel.transformSync(fs.readFileSync(nombre, 'utf8'), {
    filename: nombre, babelrc: false, configFile: false, plugins: [commonjs],
  }).code;
  const salida = { exports: {} };
  new Function('module', 'exports', 'require', codigo)(salida, salida.exports, (d) => {
    if (Object.hasOwn(mocks, d)) return mocks[d];
    throw new Error(`Dependencia inesperada: ${d}`);
  });
  return salida.exports;
}

const COLOR_CATEGORIA = { Inmobiliario: '#F2B23C', Infraestructura: '#9AA6BF' };
const m = cargar('lib/mapa-ofertas.js', {
  './tema': { COLOR_CATEGORIA }, './leaflet-incrustado': { LEAFLET_JS: 'var L={};', LEAFLET_CSS: '.leaflet{}' },
});
const DOC = JSON.parse(fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'assets', 'mapa-ubicaciones-20261027.json'), 'utf8'));

test('el fichero de ubicaciones de la web pasa el contrato y se une a las ofertas por su slug', () => {
  const ubicaciones = m.validarUbicaciones(DOC);
  assert.ok(ubicaciones.length >= 10);
  assert.equal(new Set(ubicaciones.map((u) => u.slug)).size, ubicaciones.length);
  const ofertas = [{ slug: ubicaciones[0].slug, titulo: 'Con punto', categoria: 'Inmobiliario' }, { slug: 'sin-punto', titulo: 'Sin punto' }];
  const filas = m.unirOfertas(ofertas, ubicaciones);
  assert.deepEqual(filas.map((f) => f.oferta.titulo), ['Con punto']);
  assert.equal(filas[0].ubicacion.lat, ubicaciones[0].lat);
});

test('un fichero que no cumple no da mapa: sin fuente https, con coordenadas imposibles o repetido', () => {
  const base = { slug: 'a-b', lat: 40, lng: -3, precision: 'activo', lugar: 'L', localidad: 'M', pais: 'P', fuente: 'https://ejemplo.es/x', fechaConsulta: '2026-10-23' };
  assert.equal(m.validarUbicaciones({ version: 1, ubicaciones: [base] }).length, 1);
  for (const mala of [{ ...base, fuente: 'http://ejemplo.es' }, { ...base, fuente: 'javascript:alert(1)' }, { ...base, lat: 120 },
    { ...base, precision: 'otra' }, { ...base, slug: 'Mal Slug' }, { ...base, fechaConsulta: 'ayer' }]) {
    assert.throws(() => m.validarUbicaciones({ version: 1, ubicaciones: [mala] }));
  }
  assert.throws(() => m.validarUbicaciones({ version: 1, ubicaciones: [base, base] }), 'slug repetido');
  assert.throws(() => m.validarUbicaciones({ version: 2, ubicaciones: [] }));
});

test('la búsqueda por zona y «Buscar aquí» recortan las filas', () => {
  const fila = (slug, titulo, localidad, pais, lat, lng) => ({ oferta: { slug, titulo, plataformaNombre: 'Casa' }, ubicacion: { lugar: `${localidad}, ${pais}`, localidad, pais, lat, lng } });
  const filas = [fila('a', 'Piso', 'Wien', 'Austria', 48.2, 16.3), fila('b', 'Local', 'Graz', 'Austria', 47.0, 15.4), fila('c', 'Torre', 'Dubái', 'Emiratos', 25.2, 55.3)];
  assert.deepEqual(m.buscarEnZona(filas, 'austria').map((f) => f.oferta.slug), ['a', 'b']);
  assert.deepEqual(m.buscarEnZona(filas, 'Viena').map((f) => f.oferta.slug), ['a'], '«Viena» encuentra «Wien»');
  assert.deepEqual(m.buscarEnZona(filas, 'DUBAI').map((f) => f.oferta.slug), ['c'], 'sin tildes ni mayúsculas');
  assert.equal(m.buscarEnZona(filas, '  ').length, 3);
  assert.deepEqual(m.dentroDeLimites(filas, { sur: 46, norte: 49, oeste: 14, este: 17 }).map((f) => f.oferta.slug), ['a', 'b']);
  assert.equal(m.dentroDeLimites(filas, null).length, 3);
  assert.equal(m.fechaMapa('2026-10-23'), '23/10/2026');
});

test('la página del mapa: Leaflet va dentro, solo pide teselas a OpenStreetMap y ningún texto puede cerrar el script', () => {
  const filas = [{ oferta: { slug: 'a', titulo: '</script><img src=x onerror=alert(1)>', categoria: 'Inmobiliario' }, ubicacion: { lat: 1, lng: 2, precision: 'ciudad' } }];
  const puntos = m.puntosParaMapa(filas);
  assert.deepEqual(puntos, [{ slug: 'a', lat: 1, lng: 2, color: '#F2B23C', titulo: '</script><img src=x onerror=alert(1)>', aprox: true }]);
  const html = m.htmlMapa(puntos);
  assert.equal(html.split('</script>').length - 1, 2, 'solo cierran los dos scripts de la página');
  assert.ok(!html.includes('<img'), 'el título va escapado dentro del JSON');
  assert.ok(html.includes('var L={};') && html.includes('.leaflet{}'), 'Leaflet y su hoja de estilos van dentro');
  const urls = [...html.matchAll(/https?:\/\/[^\s"'<>)]+/g)].map((x) => new URL(x[0]).hostname);
  assert.deepEqual([...new Set(urls)].sort(), ['tile.openstreetmap.org', 'www.openstreetmap.org']);
  assert.ok(!/<script[^>]+src=|<link[^>]+href=/.test(html), 'no carga código ni estilos de fuera');
  assert.ok(m.htmlMapa([], { js: 'a</script>b', css: 'c</style>d' }).includes('a<\\/script>b'));
});

test('Leaflet incrustado es la copia literal de la web', () => {
  const dentro = cargar('lib/leaflet-incrustado.js');
  assert.equal(dentro.LEAFLET_JS, leer('..', 'rwadar-site', 'assets', 'leaflet-1.9.4.js'));
  assert.equal(dentro.LEAFLET_CSS, leer('..', 'rwadar-site', 'assets', 'leaflet-1.9.4.css'));
});

test('el mapa de la app pide permiso antes de cargar, no navega fuera y no usa la ubicación del teléfono', () => {
  const mapa = leer('componentes', 'OfertasMapa.js');
  for (const texto of ['Dónde están los activos', 'Al cargarlo, OpenStreetMap recibe tu IP. RWAdar no guarda tu ubicación.', 'Cargar mapa',
    'Más información', 'Ciudad, país o dirección', 'Ver todo', 'Buscar aquí', 'Varias ofertas juntas', 'Volver a Lista', 'Ver ficha →',
    'La cercanía no confirma que puedas invertir.']) {
    assert.ok(mapa.includes(texto), texto);
    }
  // El WebView solo existe después de «Cargar mapa».
  assert.match(mapa, /if \(!html\) \{[\s\S]+?Cargar mapa[\s\S]+?\n  \}\n/);
  assert.ok(mapa.indexOf('if (!html) {') < mapa.indexOf('<WebView'));
  assert.match(mapa, /onShouldStartLoadWithRequest=\{alNavegar\}/);
  assert.match(mapa, /geolocationEnabled=\{false\}/);
  assert.match(mapa, /incognito/);
  assert.doesNotMatch(mapa, /expo-location|navigator\.geolocation/);
  const app = leer('App.js');
  assert.match(app, /<VistaOfertas vista=\{vistaOfertas\}/);
  assert.match(app, /<OfertasMapa colecciones=\{coleccionesMapa\}/);
});

test('los tres órdenes nuevos: rentabilidad publicada, mínimo en euros y empresa', () => {
  const ofertas = leer('componentes', 'Ofertas.js');
  const inicio = ofertas.indexOf('function numeroPublicado');
  const fin = ofertas.indexOf('export function agruparOfertasLectura');
  assert.ok(inicio > 0 && fin > inicio);
  const resumenes = {
    a: { cifrasVigentes: true, minimo: { euros: 500 } }, b: { cifrasVigentes: true, minimo: { euros: 50 } },
    c: { cifrasVigentes: false, minimo: {} }, d: { cifrasVigentes: true, minimo: { euros: 50 } },
  };
  const codigo = `${ofertas.slice(inicio, fin).replace(/export function/g, 'function')}; return ordenarOfertasPor;`;
  const ordenarOfertasPor = new Function('ordenarOfertasLectura', 'resumenOferta', codigo)(
    (lista) => lista.slice(), (oferta) => resumenes[oferta.slug]);
  const lista = [
    { slug: 'a', plataformaNombre: 'Zeta', titulo: 'Uno', rentabilidad: '7,5 %' },
    { slug: 'b', plataformaNombre: 'Alfa', titulo: 'Dos', rentabilidad: { valor: '11 % anual' } },
    { slug: 'c', plataformaNombre: 'Beta', titulo: 'Tres', rentabilidad: '99 %' },
    { slug: 'd', plataformaNombre: 'Alfa', titulo: 'Cuatro', rentabilidad: null },
  ];
  const slugs = (orden) => ordenarOfertasPor(lista, orden).map((o) => o.slug);
  assert.deepEqual(slugs('rent'), ['b', 'a', 'c', 'd'], 'la que no tiene cifras vigentes no compite aunque diga 99 %');
  assert.deepEqual(slugs('min'), ['b', 'd', 'a', 'c'], 'menor mínimo primero; sin mínimo en euros, al final');
  assert.deepEqual(slugs('az'), ['d', 'b', 'c', 'a'], 'por empresa y, dentro, por título');
  assert.deepEqual(slugs('aldia'), ['a', 'b', 'c', 'd'], 'los otros órdenes no pasan por aquí');
  assert.equal(lista[0].slug, 'a', 'no cambia la lista');
});

/* 1.4.3 · «Usar mi ubicación» (07/12/2026, Víctor: «compila para el permiso de
   ubicación»): se pide solo al pulsar, una vez, y no se guarda. */
test('ubicación: distancia, orden por cercanía y textos de la web', () => {
  const m = cargar('lib/mapa-ofertas.js', { './tema': { COLOR_CATEGORIA: {} }, './leaflet-incrustado': { LEAFLET_JS: '', LEAFLET_CSS: '' } });
  const madrid = { lat: 40.4168, lng: -3.7038 }, viena = { lat: 48.2082, lng: 16.3738 }, graz = { lat: 47.0707, lng: 15.4395 };
  assert.ok(Math.abs(m.distanciaKm(madrid, viena) - 1809) < 15, 'Madrid–Viena ronda los 1.809 km');
  assert.equal(m.distanciaKm(madrid, { lat: 'x', lng: 1 }), null);
  const filas = [
    { oferta: { slug: 'v', titulo: 'Viena' }, ubicacion: viena },
    { oferta: { slug: 'g', titulo: 'Graz' }, ubicacion: graz },
  ];
  assert.deepEqual(m.ordenarPorDistancia(filas, viena).map((f) => f.oferta.slug), ['v', 'g']);
  assert.deepEqual(m.ordenarPorDistancia(filas, graz).map((f) => f.oferta.slug), ['g', 'v']);
  assert.equal(m.textoKm(0.4), '< 1 km');
  assert.match(m.textoKm(1809.4), /^1\.?809 km$/);
  const centro = m.centroDe(filas);
  assert.ok(Math.abs(centro.lat - (viena.lat + graz.lat) / 2) < 1e-9);
  assert.equal(m.centroDe([]), null);
  // La página del mapa recibe el punto de la app; ella no pide la ubicación.
  const html = m.htmlMapa([]);
  assert.match(html, /window\.ubicar=function/);
  assert.match(html, /window\.quitarUbicacion=function/);
  assert.doesNotMatch(html, /navigator\.geolocation/);
});

test('ubicación: se pide al pulsar, una vez, con tope de tiempo, y nunca lanza', async () => {
  const u = cargar('lib/ubicacion.js', {});
  const modulo = (permiso, posicion) => {
    const llamadas = [];
    return { llamadas, Accuracy: { Low: 2 },
      requestForegroundPermissionsAsync: async () => { llamadas.push('permiso'); return permiso; },
      getCurrentPositionAsync: async (o) => { llamadas.push(['posicion', o]); return typeof posicion === 'function' ? posicion() : posicion; } };
  };
  const bien = modulo({ granted: true }, { coords: { latitude: 39.47, longitude: -0.38 } });
  assert.deepEqual(await u.pedirUbicacionUnaVez({ modulo: bien }), { ok: true, punto: { lat: 39.47, lng: -0.38 } });
  assert.deepEqual(bien.llamadas, ['permiso', ['posicion', { accuracy: 2 }]], 'precisión baja, una sola lectura');
  const negado = modulo({ granted: false }, null);
  assert.deepEqual(await u.pedirUbicacionUnaVez({ modulo: negado }), { ok: false, motivo: 'permiso' });
  assert.deepEqual(negado.llamadas, ['permiso'], 'sin permiso no se lee la posición');
  assert.deepEqual(await u.pedirUbicacionUnaVez({ modulo: modulo({ granted: true }, { coords: { latitude: 999, longitude: 0 } }) }), { ok: false, motivo: 'invalida' });
  assert.deepEqual(await u.pedirUbicacionUnaVez({ modulo: modulo({ granted: true }, () => new Promise(() => {})), espera: 20 }), { ok: false, motivo: 'tiempo' });
  assert.deepEqual(await u.pedirUbicacionUnaVez({ modulo: modulo({ granted: true }, () => { throw new Error('x'); }) }), { ok: false, motivo: 'error' });
  assert.deepEqual(await u.pedirUbicacionUnaVez({ modulo: null }), { ok: false, motivo: 'error' }, 'sin el módulo nativo (binario antiguo) no hay ubicación');
  assert.equal(u.TEXTO_UBICACION.usada, 'Ubicación usada una vez. Mostramos las fichas ordenadas por distancia; la posición no se guarda.');
  const codigo = fs.readFileSync(path.join(RAIZ, 'lib/ubicacion.js'), 'utf8');
  assert.doesNotMatch(codigo, /AsyncStorage|SecureStore|fetch\(|watchPositionAsync|startLocationUpdatesAsync|Background/, 'ni se guarda, ni se envía, ni se sigue');
});

test('ubicación: el botón está en el mapa y solo él pide el permiso', () => {
  const mapa = fs.readFileSync(path.join(RAIZ, 'componentes/OfertasMapa.js'), 'utf8');
  assert.match(mapa, /onPress=\{usarUbicacion\}[^>]*>/);
  assert.match(mapa, /accessibilityLabel="Usar mi ubicación"/);
  assert.match(mapa, /Quitar mi ubicación/);
  assert.match(mapa, /', por distancia a tu ubicación'/);
  assert.match(mapa, /Distancias en línea recta desde tu ubicación, que no se guarda\./);
  assert.equal((mapa.match(/pedirUbicacionUnaVez\(/g) || []).length, 1, 'un solo sitio pide la ubicación');
  assert.match(mapa, /geolocationEnabled=\{false\}/, 'la página del mapa sigue sin acceso a la ubicación');
  // Nadie más en la app importa el módulo de ubicación.
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  assert.doesNotMatch(app, /expo-location|pedirUbicacionUnaVez/);
});
