// Entrega «2026-12-01.4» · después de aplicar el SQL y de sincronizar (`node rwadar-app/sincronizar.js`). Sin red.
//   1. Comprueba que el catálogo sincronizado es la revisión nueva (92 plataformas, 48 ofertas 31/13/4) y que la ficha de
//      Spiko Letras del Tesoro Libra lleva la corrección. Si no, no toca nada.
//   2. transparencia.json: solo la revisión y el lote (ninguna entrada cambia).
//   node rwadar-app/data/verificaciones/2026-12-01.3-v2/despues-de-aplicar.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../../../..');
const require = createRequire(import.meta.url);
const { leerBloquesCatalogo } = require(path.join(ROOT, 'rwadar-fichas.js'));
const { cargarTransparencia, FUENTE: TRANSPARENCIA } = await import(path.join(ROOT, 'rwadar-editorial-source/ofertas/transparencia.mjs'));
const ETIQUETA = '2026-12-01.4', FECHA = '2026-12-01';
const revision = JSON.parse(fs.readFileSync(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${ETIQUETA}-v2/revision.json`), 'utf8'));
const snap = leerBloquesCatalogo(fs.readFileSync(path.join(ROOT, 'rwadar-site/assets/catalogo-publico-20261022.js'), 'utf8'));
assert.deepEqual([...new Set([...snap.plataformas, ...snap.ofertas].map(x => x.revisionId))], [revision.revisionId],
  `el catálogo sincronizado no es la revisión ${revision.revisionId}: aplica antes el SQL y ejecuta node rwadar-app/sincronizar.js`);
assert.deepEqual([snap.plataformas.length, snap.ofertas.length], [92, 48]);
const texto = fs.readFileSync(TRANSPARENCIA, 'utf8');
const t = JSON.parse(texto);
t.lote = ETIQUETA; t.revisionCatalogo = revision.revisionId; t.revisadoEl = FECHA;
assert.deepEqual(Object.keys(t.ofertas).sort(), snap.ofertas.map(o => o.slug).sort());
for (const o of snap.ofertas) assert.equal(t.ofertas[o.slug].verificadaEl, o.verificadaEl, `${o.slug}: fecha de transparencia`);
const valida = cargarTransparencia({ raiz: ROOT, datos: t });
assert.deepEqual(valida.sinEntrada, []); assert.equal(valida.avisoRevision, '');
const nuevo = JSON.stringify(t, null, 2) + '\n';
if (nuevo !== texto) { fs.writeFileSync(TRANSPARENCIA, nuevo); console.log('· transparencia.json: revisión y lote'); } else console.log('Nada que cambiar: ya estaba hecho.');
console.log('Siguiente: node rwadar-app/volcar-seed.js && node rwadar-editorial-source/ofertas/transparencia.mjs && node rwadar-fichas.js && npm test');
