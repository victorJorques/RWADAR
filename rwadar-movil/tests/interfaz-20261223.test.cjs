'use strict';

/* La interfaz del 23/12/2026 (el prototipo navegable de Víctor): tarjeta de
   oferta, grupos por país, radar de ofertas y Guardados. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');
const jsx = require('@babel/plugin-transform-react-jsx');
const idioma = require('../lib/idioma');

const RAIZ = path.resolve(__dirname, '..');
const NUEVOS = ['TarjetaOferta', 'OfertasPais', 'RadarOfertas', 'Guardados', 'SelectorCabecera', 'Inicio', 'Comparador', 'BloquesInicio', 'CalculadoraCoste'];
const leer = (n) => fs.readFileSync(path.join(RAIZ, 'componentes', `${n}.js`), 'utf8');

/* El módulo de verdad, con React y React Native de mentira. */
function cargar(nombre, mocks = {}) {
  const codigo = babel.transformSync(leer(nombre), { filename: nombre, babelrc: false, configFile: false, plugins: [commonjs, jsx] }).code;
  const salida = { exports: {} };
  const comodin = new Proxy({}, { get: (_, k) => (k === '__esModule' ? true : k === 'default' ? 'Comodin' : String(k)) });
  const base = {
    react: { __esModule: true, default: { createElement: (type, props, ...children) => ({ type, props: props || {}, children }) },
      useState: (v) => [typeof v === 'function' ? v() : v, () => {}], useMemo: (f) => f(), useEffect() {}, useRef: (v) => ({ current: v }) },
    'react-native': { StyleSheet: { create: (s) => s, absoluteFillObject: {}, absoluteFill: {} }, RefreshControl: 'RefreshControl', ScrollView: 'ScrollView',
      Animated: { Value: class {}, View: 'AnimatedView' }, Easing: {}, AccessibilityInfo: {}, useWindowDimensions: () => ({ width: 390 }) },
    './Idioma': { Pressable: 'Pressable', ScrollView: 'ScrollView', Text: 'Text', View: 'View', useIdioma: () => 'es' },
    '../lib/idioma': idioma,
    '../lib/tema': { C: {}, F: {}, R: {}, T: {}, UI: { margen: 16, tactil: 44, boton: 48 }, pulsado: () => ({}),
      COLOR_CATEGORIA: { 'Inmobiliario': '#e8a13c', 'Tesoro y fondos': '#3cc7e8' } },
    '../lib/tacto': { tacto: { abrir() {}, eleccion() {} } },
    ...mocks,
  };
  new Function('module', 'exports', 'require', codigo)(salida, salida.exports, (d) => base[d] || comodin);
  return salida.exports;
}
const nodos = (n) => (Array.isArray(n) ? n.flatMap(nodos) : n && typeof n === 'object' ? [n, ...nodos(n.children || [])] : []);
const texto = (n) => (Array.isArray(n) ? n.map(texto).join('') : n && typeof n === 'object' ? texto(n.children || []) : typeof n === 'string' || typeof n === 'number' ? String(n) : '');

const estados = { a: 'disponible', b: 'con_requisitos', c: 'sin_confirmar', d: 'no_disponible', e: 'disponible' };
const fechas = { a: '2026-12-10', e: '2026-12-20' };
const pais = cargar('OfertasPais', {
  './TarjetaOferta': { estadoOfertaPais: (o, { catalogoCaducado } = {}) => (catalogoCaducado ? 'sin_confirmar' : estados[o.slug]) },
  '../lib/recien-anadidas': { fechaTarjeta: (o) => (fechas[o.slug] ? { fecha: fechas[o.slug] } : null) },
});
const O = (slug) => ({ slug, titulo: slug });
const principales = ['a', 'b', 'c', 'd', 'e'].map(O), secundario = ['r1', 'r2'].map(O), enCamino = [O('p1')];

test('Ofertas: grupos por país con su cuenta; las no disponibles, la reventa y las próximas, plegadas', () => {
  const filas = pais.filasPorPais({ principales, secundario, enCamino });
  assert.deepEqual(filas.map((f) => f.slug), ['cabecera:disponible', 'disponible:a', 'disponible:e', 'cabecera:con_requisitos', 'con_requisitos:b',
    'cabecera:sin_confirmar', 'sin_confirmar:c', 'plegable:no_disponible', 'plegable:secundario', 'plegable:en_camino']);
  assert.deepEqual(filas.filter((f) => f.tipo !== 'ofertas').map((f) => f.total), [2, 1, 1, 1, 2, 1]);
  assert.ok(filas.filter((f) => f.tipo === 'plegable').every((f) => !f.abierto && f.nota), 'cada bloque plegado dice qué no confirma');
  assert.equal(new Set(filas.map((f) => f.slug)).size, filas.length, 'claves únicas');
});

test('Ofertas: al desplegar o al buscar se ven; «Todas» las enseña todas, con la reventa y las próximas; una píldora, solo su estado', () => {
  const slugs = (o) => pais.filasPorPais({ principales, secundario, enCamino, ...o }).filter((f) => f.tipo === 'ofertas').flatMap((f) => f.ofertas.map((x) => x.slug));
  assert.deepEqual(slugs({ abiertos: { secundario: true } }), ['a', 'e', 'b', 'c', 'r1', 'r2']);
  assert.deepEqual(slugs({ buscando: true }), ['a', 'e', 'b', 'c', 'd', 'r1', 'r2', 'p1']);
  assert.deepEqual(slugs({ vista: 'todo' }), ['a', 'e', 'b', 'c', 'd', 'r1', 'r2', 'p1']);
  assert.deepEqual(slugs({ vista: 'todo', abiertos: { secundario: false } }), ['a', 'e', 'b', 'c', 'd', 'p1'], 'y se pueden plegar');
  assert.deepEqual(slugs({ vista: 'disponible' }), ['a', 'e']);
  assert.deepEqual(slugs({ vista: 'con_requisitos' }), ['b']);
  // En pantallas anchas, de dos en dos y sin perder ninguna.
  assert.deepEqual(pais.filasPorPais({ principales, columnas: 2, vista: 'disponible' }).map((f) => f.ofertas.length), [2]);
  // Con el catálogo caducado no se afirma que ninguna esté disponible.
  assert.deepEqual(pais.filasPorPais({ principales, catalogoCaducado: true }).map((f) => f.slug).filter((x) => x.startsWith('cabecera')), ['cabecera:sin_confirmar']);
});

test('Ofertas: el resumen suma todo el catálogo y «Recomendado para ti» pone antes lo revisado más tarde', () => {
  const n = pais.recuentoPais({ principales, secundario, enCamino });
  assert.deepEqual(n, { disponible: 2, con_requisitos: 1, sin_confirmar: 1, no_disponible: 1, total: 8, secundario: 2, en_camino: 1 });
  assert.equal(n.disponible + n.con_requisitos + n.sin_confirmar + n.no_disponible + n.secundario + n.en_camino, n.total);
  assert.deepEqual(pais.ordenarParaTi(principales).map((o) => o.slug), ['e', 'a', 'b', 'c', 'd']);
});

test('el radar: un punto por oferta, dentro del círculo, siempre en el mismo sitio y sin pisar los rótulos', () => {
  const { puntosRadarOfertas } = cargar('RadarOfertas');
  const lote = Array.from({ length: 40 }, (_, i) => ({ slug: `o${i}`, categoria: i % 3 ? 'Inmobiliario' : 'Tesoro y fondos' }));
  const grupos = puntosRadarOfertas([...lote, { slug: 'x', categoria: 'Desconocida' }]);
  assert.deepEqual(grupos.map((g) => g.total), [26, 14]);
  const puntos = grupos.flatMap((g) => g.puntos);
  assert.equal(puntos.length, 40);
  for (const p of puntos) assert.ok(Math.hypot(p.x - 220, p.y - 220) <= 198, p.o.slug);
  assert.deepEqual(puntosRadarOfertas([...lote].reverse()), puntosRadarOfertas(lote), 'el orden de llegada no lo mueve');
  assert.deepEqual(puntosRadarOfertas([]), []);
});

test('Guardados: vacío invita a explorar; con guardadas, sus tarjetas, las plataformas y las que ya no están', () => {
  const Guardados = cargar('Guardados', { './TarjetaOferta': { __esModule: true, default: 'TarjetaOferta' }, './TarjetaPlataforma': { __esModule: true, default: 'TarjetaPlataforma' },
    './Colaboradoras': { __esModule: true, default: 'Colaboradoras' }, './Pais': { usePais: () => ({ version: 1 }) } }).default;
  let explorar = 0;
  const vacio = Guardados({ onExplorar: () => { explorar++; } });
  assert.match(texto(vacio), /Aún no has guardado ninguna oferta/);
  nodos(vacio).find((n) => n.type === 'Pressable').props.onPress(); assert.equal(explorar, 1);
  const quitadas = [];
  const lleno = Guardados({ ofertas: [O('a'), O('b')], plataformas: [{ slug: 'p' }], retiradas: 1, onQuitarOferta: (o) => quitadas.push(o.slug) });
  const tarjetas = nodos(lleno).filter((n) => n.type === 'TarjetaOferta');
  assert.equal(tarjetas.length, 2); assert.ok(tarjetas.every((n) => n.props.guardada === true));
  tarjetas[1].props.onGuardar(tarjetas[1].props.oferta); assert.deepEqual(quitadas, ['b']);
  assert.equal(nodos(lleno).filter((n) => n.type === 'TarjetaPlataforma').length, 1);
  assert.match(texto(lleno), /Una oferta guardada ya no está/);
  assert.match(texto(lleno), /Tu lista se queda en este dispositivo/);
});

test('todos los textos de las pantallas nuevas tienen su inglés', () => {
  const faltan = new Set();
  for (const n of NUEVOS) {
    const ast = babel.parseSync(leer(n), { babelrc: false, configFile: false, sourceType: 'module', parserOpts: { plugins: ['jsx'] } });
    babel.traverse(ast, {
      StringLiteral(r) {
        const v = r.node.value.trim();
        if (r.parentPath.isImportDeclaration() || r.parentPath.isObjectProperty({ key: r.node })) return;
        // Un par escrito a mano en los dos idiomas (`en ? 'New arrivals' : 'Recién llegadas'`) ya trae su inglés.
        if (r.findParent((p) => p.isConditionalExpression() && p.get('test').isIdentifier({ name: 'en' }))) return;
        if (/^[A-ZÁÉÍÓÚ¿«]/.test(v) && /[a-záéíóú]{2}/.test(v) && idioma.ingles(v) === v) faltan.add(`${n}: ${v}`);
      },
      JSXText(r) { const v = r.node.value.replace(/\s+/g, ' ').trim(); if (/[a-záéíóú]{3}/.test(v) && idioma.ingles(v) === v) faltan.add(`${n}: ${v}`); },
    });
  }
  // Iguales en los dos idiomas (o nombres de componentes y marcas).
  for (const x of [...faltan]) if (/: (?:radar|Blockchains|Academy|RWAdar · https:\/\/rwadar\.app)$/.test(x)) faltan.delete(x);
  assert.deepEqual([...faltan], []);
});

test('La foto de la tarjeta no la estira en el móvil: hueco absoluto y ningún absoluteFillObject (React Native ya no lo tiene)', () => {
  const fs = require('node:fs'), path = require('node:path'), raiz = path.join(__dirname, '..');
  assert.match(fs.readFileSync(path.join(raiz, 'componentes', 'TarjetaOferta.js'), 'utf8'),
    /<View style=\{StyleSheet\.absoluteFill\}><ImagenOferta oferta=\{oferta\} decorativa estilo=\{e\.imagen\} \/><\/View>/);
  // En el navegador sí existe, y por eso las capturas salían bien (23/12/2026).
  const archivos = ['App.js', ...fs.readdirSync(path.join(raiz, 'componentes')).filter((f) => f.endsWith('.js')).map((f) => `componentes/${f}`)];
  for (const f of archivos) assert.doesNotMatch(fs.readFileSync(path.join(raiz, f), 'utf8'), /absoluteFillObject/, f);
});
