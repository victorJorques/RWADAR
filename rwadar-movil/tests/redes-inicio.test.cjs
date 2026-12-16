'use strict';

/* «Nuestras redes» en Inicio (16/12/2026): la app lleva la misma franja que la web (#iniRedes), con los mismos
   enlaces, imagen, fecha y texto; va justo después de la cabecera y todos sus textos tienen inglés. */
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

test('los enlaces, la imagen y los textos son los de la franja de la web', () => {
  assert.ok(bloqueWeb.length > 100, 'la web no tiene la franja #iniRedes');
  for (const clave of ['url', 'linkedin', 'x']) assert.ok(bloqueWeb.includes(`href="${cadena(clave)}"`), clave);
  assert.ok(bloqueWeb.includes(new URL(cadena('imagen')).pathname), 'imagen');
  for (const clave of ['meta', 'titulo', 'alt']) assert.ok(bloqueWeb.includes(cadena(clave)), clave);
});

test('va justo después de la cabecera, antes de Ofertas por país, y abre los enlaces con onAbrirEnlace', () => {
  const i = inicio.indexOf('<RedesInicio onAbrirEnlace={onAbrirEnlace} />');
  assert.ok(i > inicio.indexOf('{t.portada.aviso}'), 'después de la cabecera');
  assert.ok(i < inicio.indexOf('<PaisInicio'), 'antes de Ofertas por país');
  assert.match(componente, /onAbrirEnlace\?\.\(url\)/);
  for (const clave of ['url', 'linkedin', 'x', 'imagen']) assert.match(cadena(clave), /^https:\/\//);
});

test('todos sus textos tienen inglés', () => {
  const textos = [cadena('meta'), cadena('titulo'), cadena('alt'), 'Nuestras redes', 'Opina en LinkedIn', 'Síguenos',
    'RWAdar en LinkedIn', '@RWAdarES en X'];
  const fuente = leer(RAIZ, 'lib', 'idioma-en.js');
  for (const t of textos) assert.ok(fuente.includes(JSON.stringify(t)), `sin inglés: ${t}`);
  assert.ok(dic);
});
