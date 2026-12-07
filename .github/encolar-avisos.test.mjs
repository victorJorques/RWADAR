// Pruebas sin red de rwadar-app/encolar-avisos.mjs: comprueba los avisos con
// las mismas reglas que la base antes de lanzar nada.
// Uso: node --test .github/encolar-avisos.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { comprobarAviso } from '../rwadar-app/encolar-avisos.mjs';

const bueno = { titulo: 'Hay un token de Tesla que no te hace dueño de nada. ¿Sabías cuál?', texto: 'Te lo contamos en la app.',
  enlace: 'https://rwadar.pages.dev/' };

test('acepta avisos con gancho que la base acepta', () => {
  assert.deepEqual(comprobarAviso(bueno), []);
  assert.deepEqual(comprobarAviso({ ...bueno, tipo: 'actualizacion', enlace: 'https://rwadar.pages.dev/plataformas/' }), []);
  assert.deepEqual(comprobarAviso({ ...bueno, texto: 'Bonos tokenizados, abonos y la organización: aprende en la Academy.' }), []);
});

test('rechaza lo que la base rechazaría', () => {
  for (const malo of [
    { ...bueno, titulo: 'Una gran oportunidad' }, { ...bueno, texto: 'Sube un 5 %' }, { ...bueno, texto: 'Gana dinero' },
    { ...bueno, texto: 'Un bono de entrada' }, { ...bueno, texto: 'Hasta 7 APY' }, { ...bueno, titulo: 'No te lo pierdas' },
    { ...bueno, texto: 'Plataforma autorizada' }, { ...bueno, texto: 'Últimas plazas' }, { ...bueno, titulo: 'No' },
    { ...bueno, titulo: 'x'.repeat(91) }, { ...bueno, texto: 'Dos\nlíneas' }, { ...bueno, enlace: 'https://evil.example/' },
    { ...bueno, enlace: 'https://rwadar.app/' }, { ...bueno, tipo: 'ofertas' }, null,
  ]) assert.notDeepEqual(comprobarAviso(malo), [], JSON.stringify(malo));
});
