'use strict';

/* «Sigue el radar cada día» (23/12/2026): la app lleva la misma franja que la web (#iniRedes), con los mismos enlaces y textos.
   Desde el 28/12/2026 también Instagram (@rwadares, la dirección la dio Víctor) y su Reel, solo en Inicio. */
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

const pie = web.slice(web.indexOf('<!--pie:ini-->'), web.indexOf('<!--pie:fin-->'));

test('los enlaces y los textos son los de la franja de la web, y no hay ninguna red que no exista', () => {
  assert.ok(bloqueWeb.length > 100, 'la web no tiene la franja #iniRedes');
  for (const clave of ['linkedin', 'x', 'instagram', 'reel']) assert.ok(bloqueWeb.includes(`href="${cadena(clave)}"`), clave);
  for (const t of TEXTOS) { assert.ok(bloqueWeb.includes(t), t); assert.ok(componente.includes(t), t); }
  assert.equal((bloqueWeb.match(/class="x-red"/g) || []).length, 2);
  assert.equal((bloqueWeb.match(/class="x-red ig-perfil"/g) || []).length, 1);
  assert.doesNotMatch(componente + bloqueWeb, /youtube\.com|t\.me\/|tiktok\.com|facebook\.com/i);
  // Las únicas direcciones de Instagram son el perfil y el Reel; el pie sigue con X y LinkedIn.
  for (const u of (componente + bloqueWeb).match(/https:\/\/www\.instagram\.com\/[^"' ]*/g)) assert.ok([cadena('instagram'), cadena('reel')].includes(u), u);
  assert.ok(pie.length > 100); assert.doesNotMatch(pie, /instagram\.com/);
});

test('va tras el radar y antes de las noticias, como en la web (28/12/2026), y abre los enlaces con onAbrirEnlace', () => {
  const i = inicio.indexOf('<RedesInicio onAbrirEnlace={onAbrirEnlace} />');
  const radar = inicio.indexOf('<RadarOfertas ofertas'), nt = inicio.indexOf('<NoticiasSector modo="compacta"');
  assert.ok(radar > 0 && i > radar && nt > i, 'tras el radar y antes de las noticias');
  assert.match(componente, /onAbrirEnlace\?\.\(url\)/);
  for (const clave of ['linkedin', 'x', 'instagram', 'reel']) assert.match(cadena(clave), /^https:\/\//);
  // El Reel abre Instagram con el mismo camino que los demás enlaces; el botón de Instagram, el perfil.
  assert.match(componente, /testID="redes-reel"[\s\S]{0,220}onAbrirEnlace\?\.\(REDES\.reel\)/);
  assert.match(componente, /testID="redes-instagram"[\s\S]{0,160}abrir\(REDES\.instagram\)/);
});

test('todos sus textos tienen inglés', () => {
  const fuente = leer(RAIZ, 'lib', 'idioma-en.js');
  for (const t of [...TEXTOS, 'RWAdar en LinkedIn', 'RWAdar en X', 'RWAdar en Instagram', 'Ver Reel en Instagram ↗', 'Ver el nuevo Reel de @rwadares en Instagram']) assert.ok(fuente.includes(JSON.stringify(t)), `sin inglés: ${t}`);
  assert.ok(dic);
});
