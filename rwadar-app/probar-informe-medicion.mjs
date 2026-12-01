/* Prueba de informe-medicion.mjs con datos inventados (sin red). */
import assert from 'node:assert/strict';
import { leerFilas, calcular, comparar, informe } from './informe-medicion.mjs';
const filas = [
  ['2026-12-16', 'web-a', 'ficha_vista', 'catalogo', 300], ['2026-12-16', 'web-a', 'ficha_vista', 'directo', 100], ['2026-12-16', 'web-a', 'clic_salida', 'barra', 20],
  ['2026-12-16', 'web-b', 'ficha_vista', 'catalogo', 280], ['2026-12-16', 'web-b', 'ficha_vista', 'redes', 120], ['2026-12-16', 'web-b', 'clic_salida', 'cierre', 44],
  ['2026-12-17', 'app-a', 'ficha_vista', 'app', 20], ['2026-12-17', 'app-b', 'ficha_vista', 'app', 10], ['2026-12-17', 'web-a', 'documento', 'emision', 7],
].map(([dia, variante, accion, detalle, n]) => ({ dia, variante, accion, detalle, n }));
const r = calcular(filas);
assert.equal(r.total.visitas, 830); assert.equal(r.total.directo, 100); assert.equal(r.total.clics, 64); assert.equal(r.dias, 2);
const a = r.variantes.find(v => v.variante === 'web-a'), b = r.variantes.find(v => v.variante === 'web-b');
assert.equal(a.visitas, 400); assert.equal(b.clics, 44);
assert.equal(comparar(a, b).veredicto, 'diferencia clara');           // 5 % frente a 11 %
assert.equal(comparar({ visitas: 10, clics: 1 }, { visitas: 400, clics: 9 }).veredicto, 'pocos datos');
assert.equal(comparar({ visitas: 400, clics: 20 }, { visitas: 400, clics: 22 }).veredicto, 'puede ser casualidad');
const csv = 'dia,variante,accion,detalle,n\n2026-12-16,web-a,ficha_vista,directo,5\n"2026-12-16","web-b","clic_salida","barra","2"\n';
assert.deepEqual(leerFilas(csv).map(f => f.n), [5, 2]);
const json = JSON.stringify({ campana: 'x', filas: [{ dia: '2026-12-16', variante: 'web-a', accion: 'ficha_vista', detalle: 'directo', n: 3 }] });
assert.equal(leerFilas(json)[0].n, 3);
const md = informe(filas, 'Prueba');
assert.match(md, /Visitas a la oferta:\*\* 830/); assert.match(md, /Enlace directo/); assert.match(md, /la diferencia es clara/);
// Migración 42: lo compartido y las visitas que llegan por enlace compartido.
const conCompartir = [...filas, ...[
  ['2026-12-17', 'web-a', 'compartir', 'whatsapp', 6], ['2026-12-17', 'app-a', 'compartir', 'enlace', 2],
  ['2026-12-17', 'web-a', 'ficha_vista', 'compartido-whatsapp', 9], ['2026-12-17', 'web-a', 'ficha_vista', 'compartido-enlace', 3],
].map(([dia, variante, accion, detalle, n]) => ({ dia, variante, accion, detalle, n }))];
const rc = calcular(conCompartir);
assert.equal(rc.total.compartidas, 8); assert.equal(rc.total.llegadasCompartidas, 12); assert.equal(rc.total.visitas, 842);
assert.equal(rc.variantes.find(v => v.variante === 'web-a').compartidas, 6);
const mdc = informe(conCompartir, 'Prueba');
assert.match(mdc, /Veces compartida desde la ficha:\*\* 8/); assert.match(mdc, /\| WhatsApp \| 6 \|/);
assert.match(mdc, /Enlace compartido desde la ficha · WhatsApp \| 9/); assert.match(mdc, /1,5 visitas llegaron/);
assert.doesNotMatch(md, /## Compartida desde la ficha/);
console.log('informe-medicion: 22 comprobaciones bien');
