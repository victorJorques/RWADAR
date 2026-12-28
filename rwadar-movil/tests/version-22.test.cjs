'use strict';

/* Versión 22 del prototipo (25/12/2026): la cuenta del coste y lo que no se puede afirmar. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { COSTES_CORTOS, COSTES_PARTES, costeEnEuros, costePartes, resumenOferta } = require('../lib/ficha-editorial');
const RAIZ = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'assets', 'catalogo-publico-20261022.js'), 'utf8');
const { EMI } = new Function(`${src};return {P,FUERA,EMI};`)();

test('el coste en euros: entrada, años y salida; lo que falta es null y nunca cuenta como cero', () => {
  assert.deepEqual(costeEnEuros([0, 0.35, 0], 1000, 3), { entrada: 0, anual: 10.5, salida: 0, total: 10.5, completo: true, nota: '' });
  assert.deepEqual(costeEnEuros([4, null, 6], 1000, 3), { entrada: 40, anual: null, salida: 60, total: 100, completo: false, nota: '' });
  assert.equal(costeEnEuros([null, null, null], 1000, 3), null);
  assert.equal(costeEnEuros(null, 1000, 3), null);
  assert.equal(costeEnEuros([1, 1, 1], 0, 3), null);
});

test('cada coste en números repite cifras de su texto corto, y sin ese texto en la fuente no hay cuenta', () => {
  for (const [slug, partes] of Object.entries(COSTES_PARTES)) {
    assert.ok(Object.hasOwn(COSTES_CORTOS, slug), slug);
    assert.ok(partes.slice(0, 3).some(Number.isFinite), slug);
    assert.ok(Object.isFrozen(COSTES_PARTES));
  }
  const con = EMI.filter((o) => costePartes(o, resumenOferta(o, [], new Date(`${o.verificadaEl || '2026-12-24'}T12:00:00Z`))));
  assert.ok(con.length >= 1, 'el catálogo de hoy tiene costes publicados');
  assert.equal(costePartes({ slug: 'spiko-smart-cash-euro' }, {}), null, 'sin su fuente, nada');
});

test('en Inicio no hay redes que no existen, avisos por tipo ni cifras del prototipo', () => {
  for (const f of ['Inicio.js', 'BloquesInicio.js', 'CalculadoraCoste.js', 'RadarOfertas.js']) {
    const c = fs.readFileSync(path.join(RAIZ, 'componentes', f), 'utf8');
    assert.doesNotMatch(c, /Instagram|YouTube|Telegram|41\.770|\b181\b|XP\b/, f);
  }
});

/* La regla única de vigencia del comparador y la calculadora (27/12/2026): cuenta el día de España, no el UTC. */
const { condicionesVigentes, paraComparar, sinCifrasEnLaBase, tituloVigente, tituloNeutro } = require('../lib/ficha-editorial');
const FILA = { slug: 'x', titulo: 'Oro desde 1 gramo, al 3 %', plataforma: 'DBS', categoria: 'Materias primas', coleccion: 'principales', estadoRevision: 'actual', caduca: '2026-12-31',
  minimo: '1 gramo de oro', salida: 'Venta 24/7', costes: 'Hasta el 3 %', coste: [0, 0, 0], adquiere: 'Un token.', documentacion: { disponibilidad: { admitidos: ['ES'] } } };

test('vigente hasta las 23:59:59 del último día en España y vencida un segundo después', () => {
  const ultimo = new Date('2026-12-31T23:59:59+01:00'), siguiente = new Date('2027-01-01T00:00:00+01:00');
  assert.equal(condicionesVigentes(FILA, ultimo), true);
  assert.equal(paraComparar(FILA, ultimo), FILA);
  assert.equal(condicionesVigentes(FILA, siguiente), false);
  const v = paraComparar(FILA, siguiente);
  assert.deepEqual([v.minimo, v.salida, v.costes, v.coste, v.documentacion.disponibilidad], ['', '', '', undefined, null]);
  assert.equal(v.titulo, 'DBS · Materias primas (por volver a comprobar)');
  assert.doesNotMatch(JSON.stringify(v), /1 gramo|3 %|24\/7/);
  assert.equal(costeEnEuros(v.coste, 1000, 3), null, 'un hueco no es cero');
});

test('sin fecha, con fuentes que no coinciden o sin cifras en la base no hay condiciones; la reventa vigente sí las enseña', () => {
  const hoy = new Date('2026-12-27T12:00:00Z');
  for (const o of [{ ...FILA, caduca: undefined }, { ...FILA, estadoRevision: 'fuentes_en_conflicto' }, { ...FILA, estadoRevision: 'no_verificable' }, { ...FILA, cifrasPendientes: true }])
    assert.equal(condicionesVigentes(o, hoy), false);
  assert.equal(condicionesVigentes({ ...FILA, coleccion: 'secundario', estadoRevision: 'no_verificable' }, hoy), true);
  assert.equal(condicionesVigentes(FILA, new Date('nada')), false);
});

test('los datos publicados del comparador no llevan condiciones de lo que la base da sin cifras', () => {
  const { ofertas } = JSON.parse(fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'datos', 'comparar.json'), 'utf8'));
  const sin = EMI.filter(sinCifrasEnLaBase).map((o) => o.slug);
  for (const s of sin) {
    const f = ofertas.find((o) => o.slug === s);
    assert.deepEqual([f.minimo, f.salida, f.costes, f.coste, f.documentacion.disponibilidad], ['', '', '', undefined, null], s);
    assert.match(f.titulo, /por volver a comprobar/, s);
  }
  assert.ok(ofertas.every((o) => o.caduca && o.estadoRevision), 'cada fila lleva su último día y su estado');
});

/* 28/12/2026: Liqi, DBS y HashKey JX seguían con «en captación (20,98 % anual en reales)» o «desde 1 gramo» en el título. */
test('sin cifras en la base, el título comercial se cambia por el neutro; lo vigente y la reventa conservan el suyo', () => {
  const liqi = { slug: 'liqi-creditos-empresas', titulo: 'Liqi: 7 emisiones en captación (20,98 % anual en reales)', plataformaNombre: 'Liqi', categoria: 'Crédito privado', coleccion: 'principales', cifrasPendientes: true };
  assert.equal(tituloVigente(liqi), 'Liqi · créditos a empresas tokenizados');
  assert.equal(tituloVigente({ ...liqi, slug: 'otra' }), 'Liqi · Crédito privado');
  assert.equal(tituloVigente({ ...liqi, cifrasPendientes: false }), liqi.titulo);
  assert.equal(tituloVigente({ ...liqi, cifrasPendientes: false }, true), 'Liqi · créditos a empresas tokenizados');
  assert.equal(tituloVigente({ ...liqi, coleccion: 'secundario' }, true), liqi.titulo);
  for (const o of EMI.filter(sinCifrasEnLaBase)) {
    assert.doesNotMatch(tituloNeutro(o), /\d+\s*%|captación|desde \d|abiert/i, o.slug);
    for (const n of ['ofertas/' + o.slug + '.html', 'plataformas/' + o.plataformaSlug + '.html', 'ofertas/index.html']) {
      const visible = fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', n), 'utf8').replaceAll('&amp;', '&');
      if (tituloNeutro(o) !== o.titulo) assert.ok(!visible.includes(o.titulo), `${n}: queda el título comercial de ${o.slug}`);
      assert.ok(visible.includes(tituloNeutro(o)), `${n}: falta el neutro de ${o.slug}`);
    }
  }
  const acred = EMI.find((o) => o.slug === 'securitize-acred');
  if (!sinCifrasEnLaBase(acred)) assert.equal(tituloVigente(acred), acred.titulo, 'ACRED, vigente, no se toca');
});
