import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { direccionesDelMapa, cuerpoIndexNow, LLAVE } from './indexnow.mjs';

test('IndexNow: solo direcciones de rwadar.app, sin repetir, y la llave publicada', () => {
  const xml = '<urlset><url><loc>https://rwadar.app/</loc></url><url><loc>https://rwadar.app/a?x=1&amp;y=2</loc></url>' +
    '<url><loc>https://rwadar.app/</loc></url><url><loc>https://rwadar.pages.dev/b</loc></url><url><loc>https://rwadar.app.evil.com/</loc></url></urlset>';
  assert.deepEqual(direccionesDelMapa(xml), ['https://rwadar.app/', 'https://rwadar.app/a?x=1&y=2']);
  const c = cuerpoIndexNow(['https://rwadar.app/']);
  assert.equal(c.host, 'rwadar.app');
  assert.equal(c.keyLocation, `https://rwadar.app/${LLAVE}.txt`);
  assert.equal(fs.readFileSync(new URL(`../rwadar-site/${LLAVE}.txt`, import.meta.url), 'utf8').trim(), LLAVE);
});

test('el mapa del sitio real da direcciones para IndexNow', () => {
  const urls = direccionesDelMapa(fs.readFileSync(new URL('../rwadar-site/sitemap.xml', import.meta.url), 'utf8'));
  assert.ok(urls.length > 50 && urls.includes('https://rwadar.app/'));
});
