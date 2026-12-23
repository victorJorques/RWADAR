/* La cabecera, el pie y la barra de abajo salen de un solo sitio (rwadar-cabecera.js, 23/12/2026): si alguien los toca a
   mano en una página, falla aquí. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));

test('todas las páginas llevan la cabecera, el pie y la barra de rwadar-cabecera.js', () => {
  assert.doesNotThrow(() => execFileSync('node', ['rwadar-cabecera.js', '--comprobar'], { cwd: RAIZ, stdio: 'pipe' }));
});
