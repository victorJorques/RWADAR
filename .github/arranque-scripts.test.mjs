// Un programa que no arranca y acaba con código 0 parece que ha ido bien. El 16/12/2026 se vio que varios no hacían nada en
// Windows porque comparaban import.meta.url con «file://» más la ruta, a mano. Aquí se ejecutan de verdad, sin red.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ejecutar = (...argumentos) => spawnSync(process.execPath, argumentos, { cwd: RAIZ, encoding: 'utf8' });

test('informe-medicion.mjs hace el informe al ejecutarlo, y sin archivo explica el uso', () => {
  const guion = path.join(RAIZ, 'rwadar-app', 'informe-medicion.mjs');
  const sinArchivo = ejecutar(guion);
  assert.equal(sinArchivo.status, 1);
  assert.match(sinArchivo.stderr, /Uso: node/);
  const datos = 'dia,variante,accion,detalle,n\n2026-12-16,web-a,ficha_vista,directo,5\n';
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-informe-'));
  try {
    fs.writeFileSync(path.join(carpeta, 'datos.csv'), datos);
    const r = ejecutar(guion, path.join(carpeta, 'datos.csv'));
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Visitas a la oferta:\*\* 5/);
  } finally {
    fs.rmSync(carpeta, { recursive: true });
  }
});

test('indexnow.mjs manda las direcciones al ejecutarlo (con una red de mentira)', () => {
  const red = `globalThis.fetch = async (url, opciones) => {
    if (url.endsWith('/sitemap.xml')) return new Response('<loc>https://rwadar.app/</loc>');
    if (url.endsWith('.txt')) return new Response(url.split('/').pop().replace('.txt', ''));
    if (url === 'https://api.indexnow.org/indexnow' && opciones.method === 'POST') return new Response('', { status: 202 });
    throw new Error('dirección inesperada: ' + url);
  };`;
  const r = ejecutar('--import', `data:text/javascript,${encodeURIComponent(red)}`, path.join(RAIZ, '.github', 'indexnow.mjs'));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /IndexNow: 1 direcciones enviadas, respuesta 202/);
});

test('ningún programa del repositorio vuelve a comparar con «file://» escrito a mano', () => {
  const archivos = execFileSync('git', ['ls-files', '-z', '--', '*.mjs', '*.js'], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean);
  assert.ok(archivos.length > 50);
  const malos = archivos.filter(a => fs.existsSync(path.join(RAIZ, a)) && /file:\/\/\/?\$\{\s*process\.argv/.test(fs.readFileSync(path.join(RAIZ, a), 'utf8')));
  assert.deepEqual(malos, []);
});
