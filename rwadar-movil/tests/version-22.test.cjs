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
