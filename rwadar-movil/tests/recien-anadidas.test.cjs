'use strict';

/* «Recién añadidas» (04/11/2026): el carrusel de Inicio sale con las altas de
   los últimos 30 días, de la más nueva a la más antigua y 6 como mucho, y no
   sale si no hay ninguna o el catálogo ha caducado. Funcional: no fija textos
   (decisión de Víctor, 04/11/2026). La web usa las mismas reglas. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');

const RAIZ = path.resolve(__dirname, '..');
function cargar(ruta, mocks = {}, cambiar = (texto) => texto) {
  const nombre = path.join(RAIZ, ruta);
  const codigo = babel.transformSync(cambiar(fs.readFileSync(nombre, 'utf8')), {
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

const contenido = cargar('lib/transparencia-contenido.js');
// Hoy no hay ninguna oferta destacada (Cartagena 16 se retiró el 17/12/2026): se prueba el mecanismo con una de ejemplo.
const publicada = cargar('lib/destacadas.js');
const destacadas = cargar('lib/destacadas.js', {}, (texto) => {
  const con = texto.replace("{ slug: '', hasta: '', colabora: '' }", "{ slug: 'destacada', hasta: '2026-12-23', colabora: 'x' }")
    .replace('FICHAS_PROPIAS = Object.freeze({})', "FICHAS_PROPIAS = Object.freeze({ destacada: 'https://rwadar.pages.dev/campanas/destacada/' })");
  assert.notEqual(con, texto);
  return con;
});
const r = cargar('lib/recien-anadidas.js', { './transparencia-contenido': contenido, './destacadas': destacadas });
// El mediodía UTC de un día: en España es ese mismo día (las 13:00 o las 14:00).
const dia = (iso) => new Date(`${iso}T12:00:00Z`);
const oferta = (slug, plataformaNombre = 'P', titulo = slug) => ({ slug, plataformaNombre, titulo });

test('salen las altas de los últimos 30 días, de la más nueva a la más antigua y 6 como mucho', () => {
  const tabla = {
    a: { anadidaEl: '2026-11-03' }, b: { anadidaEl: '2026-11-03' }, c: { anadidaEl: '2026-11-02' },
    d: { anadidaEl: '2026-10-10' }, e: { anadidaEl: '2026-10-06' }, f: { anadidaEl: '2026-10-05' },
    g: { anadidaEl: '2026-10-20' }, h: { anadidaEl: '2026-10-21' }, i: { anadidaEl: '2026-11-05' }, j: { anadidaEl: 'mal' },
  };
  const ofertas = ['f', 'e', 'd', 'c', 'b', 'a', 'g', 'h', 'i', 'j', 'k'].map((s) => oferta(s, s === 'a' ? 'Zeta' : 'Alfa'));
  const ahora = dia('2026-11-04');
  const lista = r.recienAnadidas(ofertas, { ahora, tabla });
  // a y b el mismo día: por proveedor. La de hace 30 días (f), la futura (i) y las sin fecha, fuera;
  // la de hace 29 (e) entra, pero es la séptima.
  assert.deepEqual(lista.map((o) => o.slug), ['b', 'a', 'c', 'h', 'g', 'd']);
  assert.ok(lista.length <= r.MAX_RECIEN);
  assert.deepEqual(r.recienAnadidas(ofertas.filter((o) => o.slug !== 'h'), { ahora, tabla, max: 99 }).map((o) => o.slug),
    ['b', 'a', 'c', 'g', 'd', 'e']);
  // «Nueva» en Ofertas: 14 días.
  assert.equal(r.esNueva(oferta('a'), { ahora, tabla }), true);
  assert.equal(r.esNueva(oferta('h'), { ahora: dia('2026-11-03'), tabla }), true);
  assert.equal(r.esNueva(oferta('h'), { ahora: dia('2026-11-04'), tabla }), false);
  // «Más nuevas primero» deja al final las que no tienen fecha de alta.
  assert.deepEqual(r.ordenarMasNuevas(ofertas, tabla).slice(0, 3).map((o) => o.slug), ['i', 'b', 'a']);
  assert.deepEqual(r.ordenarMasNuevas(ofertas, tabla).slice(-2).map((o) => o.slug).sort(), ['j', 'k']);
});

test('los días se cuentan en España (Europe/Madrid), no en UTC ni en la zona del teléfono', () => {
  const tabla = { a: { anadidaEl: '2026-11-21' }, v: { anadidaEl: '2026-07-01' } };
  const a = oferta('a'), v = oferta('v');
  // Invierno (UTC+1). Un alta del 21/11 no existe hasta las 00:00 de España del 21/11 (23:00 UTC del 20/11)…
  assert.equal(r.esNueva(a, { ahora: new Date('2026-11-20T22:59:59Z'), tabla }), false);
  assert.equal(r.esNueva(a, { ahora: new Date('2026-11-20T23:00:00Z'), tabla }), true);
  // …es «nueva» 14 días (hasta el 04/12 de España incluido) y «reciente» 30 (hasta el 20/12 incluido).
  assert.equal(r.esNueva(a, { ahora: new Date('2026-12-04T22:59:59Z'), tabla }), true);
  assert.equal(r.esNueva(a, { ahora: new Date('2026-12-04T23:00:00Z'), tabla }), false);
  assert.equal(r.recienAnadidas([a], { ahora: new Date('2026-12-20T22:59:59Z'), tabla }).length, 1);
  assert.equal(r.recienAnadidas([a], { ahora: new Date('2026-12-20T23:00:00Z'), tabla }).length, 0);
  // Verano (UTC+2): el día cambia a las 22:00 UTC.
  assert.equal(r.esNueva(v, { ahora: new Date('2026-06-30T21:59:59Z'), tabla }), false);
  assert.equal(r.esNueva(v, { ahora: new Date('2026-06-30T22:00:00Z'), tabla }), true);
  assert.equal(r.esNueva(v, { ahora: new Date('2026-07-14T21:59:59Z'), tabla }), true);
  assert.equal(r.esNueva(v, { ahora: new Date('2026-07-14T22:00:00Z'), tabla }), false);
  // La fecha de la tarjeta sigue el mismo día: una revisión del 21/11 no se enseña hasta las 00:00 de España del 21/11.
  const revisada = { slug: 'x', estadoRevision: 'actual', verificadaEl: '2026-11-21' };
  assert.equal(r.fechaTarjeta(revisada, { ahora: new Date('2026-11-20T22:59:59Z'), tabla: {} }), null);
  assert.deepEqual(r.fechaTarjeta(revisada, { ahora: new Date('2026-11-20T23:00:00Z'), tabla: {} }), { tipo: 'verificada', fecha: '2026-11-21' });
});

test('la oferta destacada lo es hasta su último día de España incluido: deja de serlo a las 00:00 de España del día siguiente', () => {
  const { OFERTA_DESTACADA, ofertaDestacada } = destacadas;
  const lista = [oferta('otra'), oferta(OFERTA_DESTACADA.slug)];
  assert.equal(OFERTA_DESTACADA.hasta, '2026-12-23');
  // Invierno: el 23/12 de España acaba a las 22:59:59 UTC (antes, la app la quitaba a las 00:00 UTC del 24/12).
  assert.equal(ofertaDestacada(lista, { ahora: new Date('2026-12-23T22:59:59Z') })?.slug, OFERTA_DESTACADA.slug);
  assert.equal(ofertaDestacada(lista, { ahora: new Date('2026-12-23T23:00:00Z') }), null);
  assert.equal(ofertaDestacada(lista, { ahora: new Date('no es una fecha') }), null);
});

test('sin altas recientes o con el catálogo caducado, el carrusel no sale', () => {
  const tabla = { a: { anadidaEl: '2026-09-30' } };
  assert.deepEqual(r.recienAnadidas([oferta('a')], { ahora: dia('2026-11-04'), tabla }), []);
  assert.deepEqual(r.recienAnadidas([], { ahora: dia('2026-11-04') }), []);
  const hoy = { a: { anadidaEl: '2026-11-04' } };
  assert.equal(r.recienAnadidas([oferta('a')], { ahora: dia('2026-11-04'), tabla: hoy }).length, 1);
  assert.deepEqual(r.recienAnadidas([oferta('a')], { ahora: dia('2026-11-04'), tabla: hoy, catalogoCaducado: true }), []);
  assert.equal(r.esNueva(oferta('a'), { ahora: dia('2026-11-04'), tabla: hoy, catalogoCaducado: true }), false);
  // Solo Principales: es la lista que abre «Ver todas las ofertas nuevas».
  const reventa = { ...oferta('a'), coleccion: 'secundario' }, proxima = { ...oferta('a'), coleccion: 'en_camino' };
  assert.deepEqual(r.recienAnadidas([reventa, proxima], { ahora: dia('2026-11-04'), tabla: hoy }), []);
  assert.equal(r.recienAnadidas([{ ...oferta('a'), coleccion: 'principales' }], { ahora: dia('2026-11-04'), tabla: hoy }).length, 1);
});

test('con el catálogo publicado, las altas recientes son las de transparencia.json', () => {
  const src = fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'assets', 'catalogo-publico-20261022.js'), 'utf8');
  const { EMI } = new Function(`${src};return {EMI};`)();
  const ahora = dia(EMI[0].verificado_lote_el);
  const tabla = contenido.TRANSPARENCIA_POR_SLUG;
  const esperadas = EMI.filter((o) => o.coleccion === 'principales').filter((o) => {
    const f = tabla[o.slug]?.anadidaEl;
    const d = f ? Math.round((Date.parse(`${EMI[0].verificado_lote_el}T00:00:00Z`) - Date.parse(`${f}T00:00:00Z`)) / 86400000) : -1;
    return d >= 0 && d < 30;
  }).map((o) => [tabla[o.slug].anadidaEl, o.plataformaNombre, o.titulo, o.slug])
    .sort((a, b) => b[0].localeCompare(a[0]) || a[1].localeCompare(b[1], 'es') || a[2].localeCompare(b[2], 'es'))
    .slice(0, 6).map((x) => x[3]);
  const lista = r.recienAnadidas(EMI, { ahora });
  assert.deepEqual(lista.map((o) => o.slug), esperadas);
});

test('Ofertas de Inicio (21/11/2026): Principales por fecha de alta, de la más nueva a la más antigua, 6 como mucho', () => {
  const { ofertasDestacadas } = r;
  const tabla = { a: { anadidaEl: '2026-11-03' }, b: { anadidaEl: '2026-11-02' }, c: { anadidaEl: '2026-09-30' }, d: { anadidaEl: '2026-09-30' },
    e: { anadidaEl: '2026-09-30' }, f: { anadidaEl: '2026-09-30' }, g: { anadidaEl: '2026-09-30' }, h: { anadidaEl: '2026-11-20' } };
  const o = (slug, plataformaNombre = slug, coleccion = 'principales') => ({ slug, plataformaNombre, titulo: slug, coleccion });
  const todas = [o('c'), o('d'), o('a'), o('e'), o('b'), o('f'), o('g'), o('h', 'h', 'secundario')];
  // La más nueva primero; a igual fecha, la de la Selección y después por proveedor; Reventa no entra; 6 como mucho.
  assert.deepEqual(ofertasDestacadas(todas, [o('f')], { tabla }).map((x) => x.slug), ['a', 'b', 'f', 'c', 'd', 'e']);
  // Sin huecos guardados: con muchas nuevas, las antiguas de la Selección no las desplazan.
  const nuevas = ['1', '2', '3', '4', '5', '6', '7'].map((n, i) => ({ slug: n, plataformaNombre: n, titulo: n, coleccion: 'principales' }));
  const tabla2 = Object.fromEntries(nuevas.map((x, i) => [x.slug, { anadidaEl: `2026-11-1${i}` }]));
  tabla2.viejo = { anadidaEl: '2026-09-30' };
  assert.deepEqual(ofertasDestacadas([...nuevas, o('viejo')], [o('viejo')], { tabla: tabla2 }).map((x) => x.slug), ['7', '6', '5', '4', '3', '2']);
  assert.deepEqual(ofertasDestacadas([o('a'), o('a')], [], { tabla }).map((x) => x.slug), ['a'], 'la repetida, una vez');
  assert.deepEqual(ofertasDestacadas([o('a')], [], { tabla, catalogoCaducado: true }), [], 'con el catálogo caducado, ninguna');
  assert.deepEqual(ofertasDestacadas([], []), []);
  assert.deepEqual(ofertasDestacadas(null, null).map((x) => x.slug), []);
  assert.deepEqual(ofertasDestacadas([null, { slug: 7 }, o('a')], [], { tabla }).map((x) => x.slug), ['a'], 'lo que no tiene slug no entra');
  // La web hace lo mismo (ofertasInicio de rwadar-20260820.js).
  const web = fs.readFileSync(path.join(RAIZ, '../rwadar-site/assets/rwadar-20260820.js'), 'utf8');
  assert.match(web, /function ofertasInicio\(c\)\{[\s\S]*?o\.coleccion==='principales'[\s\S]*?altaOferta\(b\)\.localeCompare\(altaOferta\(a\)\)\|\|\(enSel\.has\(b\.slug\)\?1:0\)-\(enSel\.has\(a\.slug\)\?1:0\)\|\|masNuevasPrimero\(a,b\)\);\n return \(destacada\?\[destacada,\.\.\.resto\]:resto\)\.slice\(0,6\)/);
  assert.match(web, /function ofertasInicio\(c\)\{[\s\S]*?destacada=typeof ofertaDestacadaLocal===.function.\?ofertaDestacadaLocal\(\):null/);
});

// 21/11/2026, orden de Víctor: la tarjeta de Inicio pone la fecha más reciente: «Añadida el», «Verificada el»
// (solo si la revisión pudo verificarla) o «Actualizada el» (la documentación).
test('fechaTarjeta: la más reciente entre el alta, la verificación del catálogo y la documentación', () => {
  const tabla = { vieja: { anadidaEl: '2026-11-03' }, hoy: { anadidaEl: '2026-11-20' }, despues: { anadidaEl: '2026-11-21' },
    mala: { anadidaEl: 'mal' } };
  const con = (slug, verificadaEl, extra = {}) => ({ ...oferta(slug), verificadaEl, estadoRevision: 'actual', ...extra });
  const ahora = dia('2026-11-21');
  // Añadida el 3 y verificada el 20: «Verificada el 20».
  assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-20'), { ahora, tabla }), { tipo: 'verificada', fecha: '2026-11-20' });
  // Añadida el mismo día que se verificó, o después: «Añadida».
  assert.deepEqual(r.fechaTarjeta(con('hoy', '2026-11-20'), { ahora, tabla }), { tipo: 'anadida', fecha: '2026-11-20' });
  assert.deepEqual(r.fechaTarjeta(con('despues', '2026-11-20'), { ahora, tabla }), { tipo: 'anadida', fecha: '2026-11-21' });
  // Sin alta válida, la verificación; sin verificación válida (o futura), el alta; sin ninguna, nada.
  assert.deepEqual(r.fechaTarjeta(con('mala', '2026-11-20'), { ahora, tabla }), { tipo: 'verificada', fecha: '2026-11-20' });
  assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-30'), { ahora, tabla }), { tipo: 'anadida', fecha: '2026-11-03' });
  assert.deepEqual(r.fechaTarjeta(con('vieja', 'mal'), { ahora, tabla }), { tipo: 'anadida', fecha: '2026-11-03' });
  assert.equal(r.fechaTarjeta(con('nada', 'mal'), { ahora, tabla }), null);
  // Si la revisión no pudo verificarla (fuentes en conflicto, no verificable), nunca «Verificada».
  for (const estadoRevision of ['fuentes_en_conflicto', 'no_verificable', undefined]) {
    assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-20', { estadoRevision }), { ahora, tabla }), { tipo: 'anadida', fecha: '2026-11-03' });
    assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-20', { estadoRevision, documentacion: { revisadaEl: '2026-11-20' } }), { ahora, tabla }),
      { tipo: 'actualizada', fecha: '2026-11-20' });
  }
  // La documentación, si es lo más reciente: «Actualizada»; a igual fecha gana «Verificada»; futura, no cuenta.
  assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-10', { documentacion: { revisadaEl: '2026-11-20' } }), { ahora, tabla }),
    { tipo: 'actualizada', fecha: '2026-11-20' });
  assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-20', { documentacion: { revisadaEl: '2026-11-20' } }), { ahora, tabla }),
    { tipo: 'verificada', fecha: '2026-11-20' });
  assert.deepEqual(r.fechaTarjeta(con('vieja', '2026-11-20', { documentacion: { revisadaEl: '2026-12-01' } }), { ahora, tabla }),
    { tipo: 'verificada', fecha: '2026-11-20' });
  // Con el catálogo caducado, ninguna fecha.
  assert.equal(r.fechaTarjeta(con('vieja', '2026-11-20'), { ahora, tabla, catalogoCaducado: true }), null);
});

test('sin oferta destacada, ninguna sale la primera ni tiene ficha propia', () => {
  assert.equal(publicada.OFERTA_DESTACADA.slug, '');
  for (const slug of ['a', '', 'hausera-cartagena-16']) {
    assert.equal(publicada.ofertaDestacada([oferta(slug)], { ahora: dia('2026-12-17') }), null);
    assert.equal(publicada.esDestacada(oferta(slug)), false);
    assert.equal(publicada.fichaPropia(oferta(slug)), null);
  }
});

/* La oferta destacada (01/12/2026): la primera en Inicio aunque esté «en camino», hasta su
   último día; con el catálogo caducado o después, como siempre. */
test('la oferta destacada va la primera en Inicio mientras dura', () => {
  const tabla = { a: { anadidaEl: '2026-11-29' }, b: { anadidaEl: '2026-11-28' }, destacada: { anadidaEl: '2026-12-01' } };
  const ofertas = [{ ...oferta('a'), coleccion: 'principales' }, { ...oferta('b'), coleccion: 'principales' },
    { ...oferta('destacada'), coleccion: 'en_camino' }];
  assert.deepEqual(r.ofertasDestacadas(ofertas, [], { tabla, ahora: dia('2026-12-01') }).map((o) => o.slug), ['destacada', 'a', 'b']);
  assert.deepEqual(r.ofertasDestacadas(ofertas, [], { tabla, ahora: dia('2026-12-24') }).map((o) => o.slug), ['a', 'b']);
  assert.deepEqual(r.ofertasDestacadas(ofertas, [], { tabla, ahora: dia('2026-12-01'), catalogoCaducado: true }), []);
  assert.equal(destacadas.fichaPropia({ slug: 'destacada' }), 'https://rwadar.pages.dev/campanas/destacada/');
  assert.equal(destacadas.fichaPropia({ slug: 'a' }), null);
});
