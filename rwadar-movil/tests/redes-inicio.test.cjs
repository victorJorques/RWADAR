'use strict';

/* «Sigue el radar cada día» (23/12/2026): la app lleva la misma franja que la web (#iniRedes), con los mismos enlaces y textos. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..');
const leer = (...r) => fs.readFileSync(path.join(...r), 'utf8');
const componente = leer(RAIZ, 'componentes', 'RedesInicio.js');
const inicio = leer(RAIZ, 'componentes', 'Inicio.js');
const web = leer(RAIZ, '..', 'rwadar-site', 'index.html');
const en = require('../lib/idioma-en');
const dic = en.default || en.EN || en;

const cadena = (clave) => {
  const m = componente.match(new RegExp(`${clave}: '([^']+)'`));
  assert.ok(m, `falta ${clave}`);
  return m[1];
};
const bloqueWeb = web.slice(web.indexOf('id="iniRedes"'), web.indexOf('</section>', web.indexOf('id="iniRedes"')));

const TEXTOS = ['Sigue el radar cada día', 'Novedades, nuevas ofertas y avisos de disponibilidad en tu país, también en redes.'];

test('los enlaces y los textos son los de la franja de la web, y no hay ninguna red que no exista', () => {
  assert.ok(bloqueWeb.length > 100, 'la web no tiene la franja #iniRedes');
  for (const clave of ['linkedin', 'x']) assert.ok(bloqueWeb.includes(`href="${cadena(clave)}"`), clave);
  for (const t of TEXTOS) { assert.ok(bloqueWeb.includes(t), t); assert.ok(componente.includes(t), t); }
  assert.equal((bloqueWeb.match(/class="x-red"/g) || []).length, 2);
  assert.doesNotMatch(componente + bloqueWeb, /instagram\.com|youtube\.com|t\.me\//i);
});

test('va después de las ofertas, como en la web, y abre los enlaces con onAbrirEnlace', () => {
  const i = inicio.indexOf('<RedesInicio onAbrirEnlace={onAbrirEnlace} />');
  assert.ok(i > inicio.indexOf('<RecienAnadidas'), 'después de las ofertas');
  assert.match(componente, /onAbrirEnlace\?\.\(url\)/);
  for (const clave of ['linkedin', 'x']) assert.match(cadena(clave), /^https:\/\//);
});

test('todos sus textos tienen inglés', () => {
  const fuente = leer(RAIZ, 'lib', 'idioma-en.js');
  for (const t of [...TEXTOS, 'RWAdar en LinkedIn', 'RWAdar en X']) assert.ok(fuente.includes(JSON.stringify(t)), `sin inglés: ${t}`);
  assert.ok(dic);
});
