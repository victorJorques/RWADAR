/* Mudanza a rwadar.app (06/12/2026): mudanzaDominio (servidor.mjs) y el
   worker compilado. Qué recibe la página puente y qué sigue igual. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mudanzaDominio } from './servidor.mjs';

const pedir = (url, cabeceras = {}, method = 'GET') => mudanzaDominio(new Request(url, { method, headers: cabeceras }));
const documento = { 'sec-fetch-dest': 'document' };

test('una página de rwadar.pages.dev da la página puente a la misma página en rwadar.app', async () => {
  for (const [antes, despues] of [
    ['https://rwadar.pages.dev/', 'https://rwadar.app/'],
    ['https://rwadar.pages.dev/privacidad', 'https://rwadar.app/privacidad'],
    ['https://rwadar.pages.dev/ofertas/spiko?via=enlace', 'https://rwadar.app/ofertas/spiko?via=enlace'],
    ['https://rwadar.pages.dev/academy/', 'https://rwadar.app/academy/'],
    ['https://rwadar.pages.dev/cambios.html', 'https://rwadar.app/cambios.html'],
  ]) {
    const r = pedir(antes, documento);
    assert.ok(r, antes);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('cache-control'), 'no-store');
    assert.equal(r.headers.get('link'), `<${despues}>; rel="canonical"`);
    const html = await r.text();
    assert.ok(html.includes(`<link rel="canonical" href="${despues}">`));
    assert.ok(html.includes('<script src="/traslado.js"></script>'));
    assert.ok(html.includes(`<noscript><meta http-equiv="refresh" content="0;url=${despues}"></noscript>`));
    assert.doesNotMatch(html, /<style|\sstyle=|\son[a-z]+=|noindex/);
  }
  // Sin Sec-Fetch-Dest (buscadores, vistas previas de enlaces, curl): 301 a la misma ruta.
  const robot = pedir('https://rwadar.pages.dev/ofertas/spiko?via=enlace');
  assert.equal(robot.status, 301);
  assert.equal(robot.headers.get('location'), 'https://rwadar.app/ofertas/spiko?via=enlace');
  assert.equal(pedir('https://rwadar.pages.dev/', {}, 'HEAD').status, 301);
  // Pero no lo que se queda: API, datos, archivos, la web instalada.
  for (const url of ['https://rwadar.pages.dev/api/tokenizacion', 'https://rwadar.pages.dev/datos/noticias-v2.json', 'https://rwadar.pages.dev/sw.js'])
    assert.equal(pedir(url), null, url);
  assert.equal(pedir('https://rwadar.pages.dev/', { cookie: 'rwadar-quedarse=1' }), null);
  // HEAD, sin cuerpo.
  const head = pedir('https://rwadar.pages.dev/', documento, 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('el destino no se puede inyectar en el HTML', async () => {
  const html = await pedir('https://rwadar.pages.dev/x?a="><script>alert(1)</script>&b=1', documento).text();
  assert.doesNotMatch(html, /<script>alert/);
  assert.ok(!/href="[^"]*"[^>]*><script>/.test(html));
});

test('la app, sus datos, la API, los archivos y las notificaciones siguen en rwadar.pages.dev', () => {
  for (const url of [
    'https://rwadar.pages.dev/api/tokenizacion', 'https://rwadar.pages.dev/api/acceso/sesion', 'https://rwadar.pages.dev/api/interno/webpush',
    'https://rwadar.pages.dev/datos/noticias-v2.json', 'https://rwadar.pages.dev/sw.js', 'https://rwadar.pages.dev/manifest.webmanifest',
    'https://rwadar.pages.dev/icono-192.png', 'https://rwadar.pages.dev/sitemap.xml', 'https://rwadar.pages.dev/robots.txt',
    'https://rwadar.pages.dev/.well-known/security.txt', 'https://rwadar.pages.dev/traslado.js', 'https://rwadar.pages.dev/traslado',
    'https://rwadar.pages.dev/noticias-editoriales/x.webp',
  ]) assert.equal(pedir(url, documento), null, url);
  // Lo que no es una navegación (fetch, imágenes, iframes) tampoco.
  for (const dest of ['empty', 'image', 'script', 'iframe']) assert.equal(pedir('https://rwadar.pages.dev/', { 'sec-fetch-dest': dest }), null, dest);
  // POST (entrar, salir…), nunca.
  assert.equal(pedir('https://rwadar.pages.dev/', documento, 'POST'), null);
});

test('la WebView de la app Android y la web instalada se quedan en rwadar.pages.dev', () => {
  const webview = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A; wv) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';
  assert.equal(pedir('https://rwadar.pages.dev/', { ...documento, 'user-agent': webview }), null);
  assert.equal(pedir('https://rwadar.pages.dev/', { ...documento, cookie: 'rwadar-quedarse=1' }), null);
  assert.equal(pedir('https://rwadar.pages.dev/', { ...documento, cookie: 'otra=1; rwadar-quedarse=1' }), null);
  assert.ok(pedir('https://rwadar.pages.dev/', { ...documento, cookie: 'rwadar-quedarse=0' }));
});

test('las vistas previas y rwadar.app no se tocan, salvo /traslado en la nueva', async () => {
  for (const url of ['https://revision.rwadar.pages.dev/', 'https://abcd1234.rwadar.pages.dev/privacidad',
    'https://rwadar.app/', 'https://rwadar.app/privacidad', 'http://127.0.0.1:8080/']) assert.equal(pedir(url, documento), null, url);
  const recogida = pedir('https://rwadar.app/traslado', documento);
  assert.equal(recogida.status, 200);
  const html = await recogida.text();
  assert.ok(html.includes('<script src="/traslado.js"></script>') && html.includes('href="https://rwadar.app/"'));
});

test('www.rwadar.app lleva con 301 a rwadar.app, misma ruta y consulta', () => {
  const r = pedir('https://www.rwadar.app/ofertas/spiko?via=enlace', documento);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), 'https://rwadar.app/ofertas/spiko?via=enlace');
  assert.equal(pedir('https://www.rwadar.app/api/acceso/entrar', {}, 'POST').status, 301);
});

test('el worker compilado atiende la mudanza antes que nada y le pone las cabeceras de seguridad', async () => {
  const { construirWorker } = await import('./compilar.cjs').then(m => m.default || m);
  const codigo = construirWorker();
  const i = codigo.indexOf('export default { async fetch(request, env, executionCtx) {');
  assert.ok(i > 0);
  const cuerpo = codigo.slice(i);
  assert.ok(cuerpo.indexOf('mudanzaDominio(request)') < cuerpo.indexOf('accesoRWAdar.atender'));
  assert.match(cuerpo, /if \(mudanza\) \{ const h = new Headers\(mudanza\.headers\);\s*for \(const \[nombre, valor\] of Object\.entries\(cabecerasRWAdar\)\) h\.set\(nombre, valor\);/);
});

test('traslado.js: solo lleva lo permitido, sin sesión ni marca de notificaciones, y vuelve a una ruta propia', () => {
  const js = fs.readFileSync(new URL('../rwadar-site/traslado.js', import.meta.url), 'utf8');
  assert.match(js, /var NUEVO = 'https:\/\/rwadar\.app';/);
  assert.doesNotMatch(js, /rwadar\.avisos\.sin-cuenta|access_token|refresh_token/);
  assert.match(js, /r\.charAt\(0\) === '\/' && r\.charAt\(1\) !== '\/'/);
  assert.match(js, /rwadar-quedarse=1; Max-Age=31536000; Path=\/; Secure; SameSite=Lax/);
});
