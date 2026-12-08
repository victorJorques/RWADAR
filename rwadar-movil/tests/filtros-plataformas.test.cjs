'use strict';

/* Plataformas: los filtros, el orden y la tabla de la web (07/12/2026, orden
   de Víctor: «toda la app, no dejes ninguna pestaña ni ninguna parte por
   copiar»). La regla es la de `filtered()` y `renderMatrix()` de la web. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');

const RAIZ = path.resolve(__dirname, '..');
function cargar(ruta, mocks = {}) {
  const nombre = path.join(RAIZ, ruta);
  const codigo = babel.transformSync(fs.readFileSync(nombre, 'utf8'), {
    filename: nombre, babelrc: false, configFile: false, plugins: [commonjs],
  }).code;
  const salida = { exports: {} };
  new Function('module', 'exports', 'require', codigo)(salida, salida.exports, (d) => {
    if (d === './dia-espana' || d === '../lib/dia-espana') return require('../lib/dia-espana'); // el día de España: el módulo de verdad (no tiene dependencias)
    if (Object.hasOwn(mocks, d)) return mocks[d];
    throw new Error(`Dependencia inesperada: ${d}`);
  });
  return salida.exports;
}

const COLOR_CATEGORIA = { Inmobiliario: '#1', 'Crédito privado': '#2', 'Tesoro y fondos': '#3' };
const altas = { ALTA_PLATAFORMA_POR_SLUG: { a: '2026-09-21', b: '2026-11-27', c: '2026-11-26', d: '2026-10-01' } };
const orden = cargar('lib/orden-plataformas.js', { './altas-plataformas-contenido': altas });
const f = cargar('lib/filtros-plataformas.js', { './tema': { COLOR_CATEGORIA }, './orden-plataformas': orden });

const sinComprobar = { acceso: { estado: 'no_verificable' } };
const LISTA = [
  { slug: 'a', nombre: 'Zeta', categoria: 'Inmobiliario', region: 'España', acceso: 'Minorista', ticket: 'Bajo' },
  { slug: 'b', nombre: 'Alfa', categoria: 'Inmobiliario', region: 'Suiza', acceso: 'Acreditado', ticket: 'Alto' },
  { slug: 'c', nombre: 'Ómicron', categoria: 'Tesoro y fondos', region: 'EE. UU.', acceso: 'Institucional', ticket: 'No aplica' },
  { slug: 'd', nombre: 'Beta', categoria: 'Tesoro y fondos', region: 'España', acceso: 'Minorista', ticket: 'Bajo', verificacionLocal: sinComprobar },
];

test('los textos de los desplegables son los de la web', () => {
  assert.deepEqual(f.ACCESOS.map(f.etiquetaAcceso), ['Minorista', 'Inversor acreditado', 'Institucional', 'Empresas']);
  assert.deepEqual(f.TICKETS.map(f.etiquetaTicket), ['Mínimo bajo', 'Mínimo medio', 'Mínimo alto', 'Mínimo: no aplica']);
  assert.deepEqual(f.ORDENES_PLATAFORMAS, [['nuevas', 'Más nuevas primero'], ['nombre', 'Por nombre (A-Z)']]);
  const diccionario = fs.readFileSync(path.join(RAIZ, 'lib', 'idioma-en.js'), 'utf8');
  for (const texto of ['Región: todas', 'Tipo de inversor: todos', 'Mínimo: cualquiera', 'Mínimo bajo', 'Mínimo: no aplica',
    'Inversor acreditado', 'Por nombre (A-Z)', 'Limpiar filtros', 'Sin comprobar', 'Fichas', 'Tabla', 'Filtros']) {
    assert.ok(diccionario.includes(texto), `«${texto}» está en el diccionario de la web`);
  }
});

test('las regiones salen del catálogo, sin repetir y por orden alfabético', () => {
  assert.deepEqual(f.regionesDe(LISTA), ['EE. UU.', 'España', 'Suiza']);
  assert.deepEqual(f.regionesDe(null), []);
});

test('cada filtro quita lo que no cumple; «sin comprobar» no cuenta como su tipo de inversor', () => {
  const pasa = (filtros) => LISTA.filter((p) => f.cumpleFiltros(p, { ...f.FILTROS_VACIOS, ...filtros })).map((p) => p.slug);
  assert.deepEqual(pasa({}), ['a', 'b', 'c', 'd']);
  assert.deepEqual(pasa({ region: 'España' }), ['a', 'd']);
  assert.deepEqual(pasa({ acceso: 'Minorista' }), ['a'], 'la d dice Minorista pero no se pudo comprobar');
  assert.deepEqual(pasa({ ticket: 'Bajo' }), ['a', 'd']);
  assert.deepEqual(pasa({ region: 'España', acceso: 'Minorista', ticket: 'Bajo' }), ['a']);
  assert.equal(f.filtrosActivos({ region: 'España', acceso: '', ticket: 'Bajo' }), 2);
  assert.equal(f.filtrosActivos(), 0);
});

test('el orden: las más nuevas primero o por nombre, sin tocar la lista', () => {
  assert.deepEqual(f.ordenarPlataformas(LISTA, 'nuevas').map((p) => p.slug), ['b', 'c', 'd', 'a']);
  assert.deepEqual(f.ordenarPlataformas(LISTA, 'nombre').map((p) => p.nombre), ['Alfa', 'Beta', 'Ómicron', 'Zeta']);
  assert.deepEqual(f.ordenarPlataformas(LISTA).map((p) => p.slug), ['b', 'c', 'd', 'a']);
  assert.equal(LISTA[0].slug, 'a');
});

test('la tabla: una fila por tipo de activo, cinco columnas y cada plataforma en una sola celda', () => {
  const m = f.matrizPlataformas(LISTA);
  assert.deepEqual(m.columnas.map((c) => c.titulo), ['Minorista', 'Acreditado', 'Institucional', 'Empresas', 'Sin comprobar']);
  assert.deepEqual(m.filas.map((fila) => fila.categoria), Object.keys(COLOR_CATEGORIA), 'también las filas vacías');
  const slugs = (fila) => fila.celdas.map((celda) => celda.map((p) => p.slug));
  assert.deepEqual(slugs(m.filas[0]), [['a'], ['b'], [], [], []]);
  assert.deepEqual(slugs(m.filas[1]), [[], [], [], [], []]);
  assert.deepEqual(slugs(m.filas[2]), [[], [], ['c'], [], ['d']]);
  assert.equal(m.filas.flatMap((fila) => fila.celdas.flat()).length, LISTA.length);
});

test('la pantalla de Plataformas usa los mandos y la regla nuevos', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  for (const pieza of ['<VistaPlataformas', '<BotonFiltros', '<PanelFiltrosPlataformas', '<TablaPlataformas',
    'cumpleFiltros(p, filtrosPlataformas)', 'ordenarPlataformas(', 'Portadas ilustrativas, no logotipos ni fotos de la empresa']) {
    assert.ok(app.includes(pieza), pieza);
  }
  const mandos = fs.readFileSync(path.join(RAIZ, 'componentes', 'PlataformasMandos.js'), 'utf8');
  for (const texto of ['Región: todas', 'Tipo de inversor: todos', 'Mínimo: cualquiera', 'Limpiar filtros', 'Tipo de activo ↓', 'Quién puede entrar →']) {
    assert.ok(mandos.includes(texto), texto);
  }
});

test('la respuesta táctil se puede apagar desde el Perfil y se recuerda', async () => {
  const llamadas = [];
  const Haptics = {
    selectionAsync: () => { llamadas.push('eleccion'); return Promise.resolve(); },
    impactAsync: () => { llamadas.push('impacto'); return Promise.resolve(); },
    notificationAsync: () => Promise.resolve(),
    ImpactFeedbackStyle: { Light: 1, Rigid: 2, Soft: 3 }, NotificationFeedbackType: { Success: 1 },
  };
  const t = cargar('lib/tacto.js', { 'react-native': { Platform: { OS: 'android' } }, 'expo-haptics': Haptics });
  const guardado = new Map();
  const almacen = { getItem: async (k) => guardado.get(k) ?? null, setItem: async (k, v) => { guardado.set(k, v); } };
  assert.equal(t.tactoActivo(), true, 'encendida de fábrica');
  await t.tacto.eleccion();
  assert.deepEqual(llamadas, ['eleccion']);
  assert.equal(await t.ponerTacto(false, almacen), false);
  await t.tacto.eleccion(); await t.tacto.abrir();
  assert.deepEqual(llamadas, ['eleccion'], 'apagada, no vibra nada');
  assert.equal(await t.cargarTacto(almacen), false, 'lo recuerda');
  await t.ponerTacto(true, almacen);
  await t.tacto.abrir();
  assert.deepEqual(llamadas, ['eleccion', 'impacto']);
  assert.equal(await t.cargarTacto({ getItem: async () => { throw new Error('sin almacén'); } }), true);
});

/* El comparador de la web, dentro de la app (07/12/2026, Víctor: «te he pedido
   que sean exactamente iguales todas»). */
test('comparar: hasta tres plataformas, y el «+» de la tarjeta añade y quita', () => {
  const resumenOferta = (o) => o.resumen;
  const c = cargar('lib/comparar-plataformas.js', { './ficha-editorial': { resumenOferta } });
  assert.equal(c.TOPE_COMPARAR, 3);
  assert.equal(c.AVISO_TOPE_COMPARAR, 'Puedes comparar hasta tres plataformas a la vez.');
  let r = c.alternarComparada([], 'a');
  assert.deepEqual(r, { elegidas: ['a'], lleno: false });
  r = c.alternarComparada(['a', 'b'], 'a');
  assert.deepEqual(r.elegidas, ['b']);
  r = c.alternarComparada(['a', 'b', 'c'], 'd');
  assert.deepEqual(r, { elegidas: ['a', 'b', 'c'], lleno: true });

  // El mínimo: el más bajo en euros entre sus ofertas con la revisión vigente.
  const oferta = (slug, euros, vigente = true) => ({ plataformaSlug: slug,
    resumen: { cifrasVigentes: vigente, minimo: euros === null ? { texto: 'No documentado en euros' } : { euros, texto: `${euros} €` } } });
  assert.equal(c.minimoPlataformaTexto({ slug: 'x', ticket: 'No aplica' }, []), 'No aplica');
  assert.equal(c.minimoPlataformaTexto({ slug: 'x', ticket: 'Bajo' }, [oferta('y', 50)]), 'Sin documentar');
  assert.equal(c.minimoPlataformaTexto({ slug: 'x' }, [oferta('x', 50, false), oferta('x', null)]), 'Sin documentar');
  assert.deepEqual(c.minimoPlataformaTexto({ slug: 'x' }, [oferta('x', 100)]), { desde: false, texto: '100 €' });
  assert.deepEqual(c.minimoPlataformaTexto({ slug: 'x' }, [oferta('x', 100), oferta('x', 50), oferta('y', 1)]), { desde: true, texto: '50 €' });
});

test('comparar: la tarjeta, la barra y la tabla «Comparativa» están en la pantalla, con los textos de la web', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  const tarjeta = fs.readFileSync(path.join(RAIZ, 'componentes/TarjetaPlataforma.js'), 'utf8');
  const comparador = fs.readFileSync(path.join(RAIZ, 'componentes/Comparador.js'), 'utf8');
  assert.match(tarjeta, /Añadir \$\{p\.nombre\} a la comparación/);
  assert.match(tarjeta, /Quitar \$\{p\.nombre\} de la comparación/);
  assert.match(tarjeta, /\[p\.actor, p\.region\]/); // «tipo · región», como la web
  assert.doesNotMatch(tarjeta, /onSeguir/);
  assert.match(app, /<TarjetaPlataforma[^>]+comparada=\{comparadas\.includes\(item\.slug\)\}/);
  assert.match(app, /<BarraComparar plataformas=\{plataformasComparadas\}/);
  assert.match(app, /<Comparativa visible=\{comparativaAbierta && plataformasComparadas\.length >= 2\}/);
  assert.match(app, /Alert\.alert\(traducir\(AVISO_TOPE_COMPARAR\)\)/);
  for (const texto of ['1 seleccionada · elige otra', 'seleccionadas', 'Comparar', 'Vaciar la comparación', 'Comparativa',
    'Tipo de activo', 'Tipo de empresa', 'Región y normativa', 'Estado de acceso', 'Mínimo', 'Blockchains',
    'Licencia o registro', 'Actividad', 'Avisos importantes', 'Revisión']) {
    assert.ok(comparador.includes(texto), `falta «${texto}» en el comparador`);
  }
  assert.match(comparador, /disabled=\{!listo\}/); // «Comparar» no se pulsa con una sola
  assert.match(comparador, /\^https:/); // solo se abre una web https
});
