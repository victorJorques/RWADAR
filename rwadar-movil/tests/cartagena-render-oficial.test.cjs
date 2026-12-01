'use strict';

/* Cartagena 16 (Hausera): la imagen de su tarjeta y de su ficha es el render oficial del proyecto, no una foto generada
   (01/12/2026, Hausera: «Es necesario que se use alguno de los oficiales que os hicimos llegar»). Mismo archivo que el
   render principal de su Ficha clara, recortado por generar.mjs, y un texto que no dice «generada con IA». */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const RAIZ = path.resolve(__dirname, '..', '..');
const leer = (r) => fs.readFileSync(path.join(RAIZ, r));

test('la tarjeta de Cartagena 16 sale del render oficial de Hausera y lo dice', () => {
  const fotos = JSON.parse(leer('rwadar-editorial-source/ofertas/fotos.json'));
  const foto = fotos.fotos['hausera-cartagena-16'];
  assert.equal(fotos.modelos[foto.modelo].oficial, true, 'el encargo de la foto es el render oficial');
  const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
  assert.equal(hash(leer('rwadar-editorial-source/ofertas/fotos/hausera-cartagena-16.webp')),
    hash(leer('rwadar-site/campanas/cartagena-16/img/principal-horizontal.webp')), 'mismo archivo que el render principal de la Ficha clara');
  const manifiesto = JSON.parse(leer('rwadar-movil/assets/ofertas-editoriales/manifest.json'));
  const e = manifiesto.fichas.find((x) => x.slug === 'hausera-cartagena-16');
  assert.equal(e.origen, 'render-oficial');
  assert.match(e.alt, /render oficial/);
  assert.doesNotMatch(e.alt, /generada con IA/);
  const ficha = leer('rwadar-site/ofertas/hausera-cartagena-16.html').toString();
  assert.match(ficha, /<figcaption>Render oficial del proyecto, facilitado por el promotor\./);
});
