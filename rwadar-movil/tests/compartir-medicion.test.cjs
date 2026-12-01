// Compartir mide lo compartido (migración 42, 01/12/2026): el enlace lleva ?via=… y alCompartir avisa de por dónde.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');
const jsx = require('@babel/plugin-transform-react-jsx');

const RAIZ = path.resolve(__dirname, '..');
function cargar(mocks) {
  const archivo = path.join(RAIZ, 'componentes/Compartir.js');
  const codigo = babel.transformSync(fs.readFileSync(archivo, 'utf8'), { filename: archivo, babelrc: false, configFile: false, plugins: [commonjs, jsx] }).code;
  const modulo = { exports: {} };
  new Function('module', 'exports', 'require', codigo)(modulo, modulo.exports, (n) => {
    assert.ok(Object.hasOwn(mocks, n), `Dependencia inesperada: ${n}`); return mocks[n];
  });
  return modulo.exports;
}
const compartidos = [];
const abiertos = [];
const RN = {
  Linking: { openURL: async (u) => { abiertos.push(u); } },
  Share: { share: async (o) => { compartidos.push(o); } },
  StyleSheet: { create: (x) => x },
};
const C = cargar({ react: { useState: (v) => [v, () => {}] , createElement: () => null }, 'react-native': RN, 'react-native-svg': {}, './Idioma': {}, '../lib/tema': { C: {}, F: {} } });
const URL_C16 = 'https://rwadar.pages.dev/campanas/cartagena-16/';

test('el enlace compartido lleva por dónde salió, sin tocar el resto de la dirección', () => {
  const e = C.enlacesCompartir(URL_C16, 'Cartagena 16');
  assert.ok(decodeURIComponent(e.whatsapp).endsWith(`${URL_C16}?via=whatsapp`));
  assert.ok(decodeURIComponent(e.correo).endsWith(`${URL_C16}?via=correo`));
  assert.equal(e.enlace, `${URL_C16}?via=enlace`);
  assert.equal(C.conVia(`${URL_C16}?via=correo`, 'otro'), `${URL_C16}?via=otro`);
  assert.equal(C.conVia('https://rwadar.pages.dev/x?a=1#h', 'enlace'), 'https://rwadar.pages.dev/x?a=1&via=enlace#h');
  assert.equal(C.sinVia(`${URL_C16}?via=whatsapp`), URL_C16);
});

test('copiar enlace copia la dirección marcada «enlace»; sin portapapeles, el menú del sistema con «otro»', async () => {
  let copiado = '';
  assert.equal(C.copiarEnlace(URL_C16, 'Cartagena 16', { setString: (u) => { copiado = u; } }), true);
  assert.equal(copiado, `${URL_C16}?via=enlace`);
  assert.equal(C.copiarEnlace(URL_C16, 'Cartagena 16', null), false);
  await new Promise((r) => setImmediate(r));
  assert.equal(compartidos.at(-1).url, `${URL_C16}?via=otro`);
});

test('las vías y la forma de marcar el enlace son las mismas que en la web', () => {
  const web = require('../../rwadar-site/assets/compartir-20261201.js');
  assert.deepEqual(C.VIAS, web.VIAS);
  for (const v of C.VIAS) assert.equal(C.conVia(URL_C16, v), web.conVia(URL_C16, v));
  const sql = fs.readFileSync(path.join(RAIZ, '../rwadar-app/db/42_medicion_compartir.sql'), 'utf8');
  assert.match(sql, /p_accion = 'compartir' then p_detalle in \('whatsapp', 'correo', 'enlace', 'otro'\)/);
  for (const v of C.VIAS) assert.ok(sql.includes(`'compartido-${v}'`), v);
});

test('la Ficha clara de la app pasa alCompartir y avisa a la página con una de las cuatro vías', () => {
  const f = fs.readFileSync(path.join(RAIZ, 'componentes/FichaPropia.js'), 'utf8');
  assert.match(f, /alCompartir=\{alCompartir\}/);
  assert.match(f, /if \(!VIAS\.includes\(via\)\) return;/);
  assert.match(f, /rwadar:compartir/);
  assert.match(f, /ref=\{web\}/);
});
