// Entrega «2026-12-08.2» (solo radar: las 48 ofertas no cambian) · lo que cambia en el repositorio DESPUÉS de aplicar
// el SQL en Supabase y de sincronizar (`node rwadar-app/sincronizar.js`). Sin red: solo lee y escribe archivos del
// repositorio. Adaptado del de la 2026-12-08.
//
//   1. Comprueba que el catálogo sincronizado es la revisión nueva: 124 plataformas y las mismas 48 ofertas, con sus
//      fechas de comprobación de antes, y que Daiwa Securities ya no cita la página del producto que dejó de existir.
//      Si no, no toca nada.
//   2. Lista cerrada de fichas (rwadar-fichas-manifiesto.js): no entra ni sale ninguna página; solo se comprueba.
//   3. rwadar-editorial-source/ofertas/transparencia.json: ninguna entrada cambia; solo la revisión, el lote y la
//      fecha de revisión.
//
// No hay plataformas nuevas: no hay portadas que generar. Se puede repetir: si ya está hecho, no cambia nada.
//
//   node rwadar-app/data/verificaciones/2026-12-08.2-v2/despues-de-aplicar.mjs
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
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const ETIQUETA = '2026-12-08.2', FECHA = '2026-12-08';
// Entrega solo de radar: ni altas, ni bajas, ni ofertas releídas.
const A = { ofertas: [], plataformas: [], retiradas: [], actualizaciones: [] };
const ALTAS = A.ofertas.map(x => x.oferta.slug), PALTAS = A.plataformas.map(p => p.slug), RET = A.retiradas.map(r => r.slug);
const revision = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${ETIQUETA}-v2/revision.json`));
const cambios = [];

// 1 · el catálogo sincronizado es el de la entrega
const snap = leerBloquesCatalogo(fs.readFileSync(path.join(ROOT, 'rwadar-site/assets/catalogo-publico-20261022.js'), 'utf8'));
assert.deepEqual([...new Set([...snap.plataformas, ...snap.ofertas].map(x => x.revisionId))], [revision.revisionId],
  `el catálogo sincronizado no es la revisión ${revision.revisionId}: aplica antes el SQL y ejecuta node rwadar-app/sincronizar.js`);
assert.equal(snap.plataformas.length, revision.plataformas);
assert.equal(snap.ofertas.length, revision.ofertas);
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of snap.ofertas) colecciones[o.coleccion]++;
assert.deepEqual(colecciones, revision.colecciones);
assert.ok(ALTAS.every(s => snap.ofertas.some(o => o.slug === s)), 'falta una oferta nueva en el catálogo sincronizado');
assert.ok(PALTAS.every(s => snap.plataformas.some(p => p.slug === s)), 'falta una plataforma nueva en el catálogo sincronizado');
const BASE = leer(path.join(DIR, '../2026-12-08-v2/escaparate-publicacion.json'));
assert.deepEqual(snap.ofertas.map(o => o.slug).sort(), BASE.ofertas.map(o => o.slug).sort(), 'las ofertas son las mismas 48 de la 2026-12-08');
assert.ok(RET.every(s => !snap.ofertas.some(o => o.slug === s)), 'una oferta retirada sigue en el catálogo sincronizado');
const ACT = A.actualizaciones;
assert.ok(snap.ofertas.every(o => o.verificadaEl === (ACT.some(x => x.slug === o.slug) ? FECHA : (BASE.ofertas.find(b => b.slug === o.slug)?.verificadaEl ?? FECHA))), 'fechas de comprobación de las ofertas sincronizadas');
const CAMBIOS = leer(path.join(DIR, 'cambios-radar.json'));
assert.deepEqual(revision.cambiosRadar, Object.keys(CAMBIOS.plataformas), 'las plataformas del radar que cambian');
assert.ok(!JSON.stringify(snap.plataformas).includes('mufg_kioicho'), 'ninguna plataforma cita ya la página del producto de Daiwa que dejó de existir');
{
  const daiwa = snap.plataformas.find(p => p.slug === 'daiwa-securities');
  assert.ok(daiwa && JSON.stringify(daiwa).includes('https://www.daiwa.jp/products/securitytoken/'), 'Daiwa Securities cita su página de valores tokenizados');
  const RADAR = leer(path.join(DIR, 'radar-canonico-26.json'));
  for (const p of RADAR.plataformas) {
    const s = snap.plataformas.find(x => x.slug === p.slug);
    assert.ok(s, `${p.slug}: falta en el catálogo sincronizado`);
    const v = s.verificacionLocal;
    for (const campo of ['estadoOperativo', 'licenciaRegistro', 'acceso']) assert.equal(v[campo].detalle, p[campo].detalle, `${p.slug}: ${campo}`);
    assert.deepEqual(v.alertasCriticas.map(a => a.detalle).sort(), p.alertasCriticas.map(a => a.detalle).sort(), `${p.slug}: alertas`);
  }
}

// 2 · lista cerrada de fichas
const MANIFIESTO = path.join(ROOT, 'rwadar-fichas-manifiesto.js');
const antes = fs.readFileSync(MANIFIESTO, 'utf8');
const inicio = 'module.exports = Object.freeze([\n', fin = ']);\n';
assert.ok(antes.includes(inicio) && antes.endsWith(fin), 'formato de rwadar-fichas-manifiesto.js inesperado');
const cabecera = antes.slice(0, antes.indexOf(inicio));
const rutas = JSON.parse('[' + antes.slice(antes.indexOf(inicio) + inicio.length, -fin.length).trim().replace(/,$/, '') + ']');
const escribirLista = l => cabecera + inicio + l.map(r => `  ${JSON.stringify(r)},`).join('\n') + '\n' + fin;
assert.equal(escribirLista(rutas), antes, 'rwadar-fichas-manifiesto.js no se puede reescribir sin cambiar su formato');
assert.deepEqual([...rutas].sort(), rutas, 'la lista cerrada estaba en orden alfabético');
const nuevas = [...new Set([...rutas.filter(r => !RET.some(s => r === `ofertas/${s}.html`)), ...ALTAS.map(s => `ofertas/${s}.html`), ...PALTAS.map(s => `plataformas/${s}.html`)])].sort();
assert.equal(nuevas.filter(r => r.startsWith('ofertas/')).length, revision.ofertas);
assert.equal(nuevas.filter(r => r.startsWith('plataformas/')).length, revision.plataformas);
assert.deepEqual(nuevas.filter(r => r.startsWith('ofertas/')), snap.ofertas.map(o => `ofertas/${o.slug}.html`).sort());
assert.deepEqual(nuevas.filter(r => r.startsWith('plataformas/')), snap.plataformas.map(p => `plataformas/${p.slug}.html`).sort());
if (escribirLista(nuevas) !== antes) {
  fs.writeFileSync(MANIFIESTO, escribirLista(nuevas));
  cambios.push(`rwadar-fichas-manifiesto.js: ${ALTAS.length + PALTAS.length} fichas nuevas y ${RET.length} retiradas`);
}

// 3 · transparencia.json
{
  const texto = fs.readFileSync(TRANSPARENCIA, 'utf8');
  const t = JSON.parse(texto);
  assert.equal(JSON.stringify(t, null, 2) + '\n', texto, 'formato de transparencia.json inesperado');
  for (const { oferta: o, transparencia: e } of A.ofertas) {
    if (t.ofertas[o.slug]) assert.deepEqual(t.ofertas[o.slug], e, `${o.slug}: ya tenía otra entrada`);
    t.ofertas[o.slug] = e;
  }
  for (const s of RET) delete t.ofertas[s];
  for (const x of ACT) { assert.ok(t.ofertas[x.slug], x.slug); assert.equal(x.transparencia.anadidaEl, t.ofertas[x.slug].anadidaEl); t.ofertas[x.slug] = x.transparencia; }
  assert.ok(!ACT.some(x => x.slug === 'hausera-cartagena-16'));
  // Las de antes no cambian: conservan su entrada y su fecha.
  for (const o of snap.ofertas) assert.equal(t.ofertas[o.slug].verificadaEl, o.verificadaEl, `${o.slug}: fecha de transparencia`);
  t.lote = ETIQUETA; t.revisionCatalogo = revision.revisionId; t.revisadoEl = FECHA;
  assert.deepEqual(Object.keys(t.ofertas).sort(), snap.ofertas.map(o => o.slug).sort(), 'transparencia.json no casa con las ofertas');
  const valida = cargarTransparencia({ raiz: ROOT, datos: t });
  assert.deepEqual(valida.sinEntrada, []); assert.equal(valida.avisoRevision, '');
  for (const s of ALTAS) assert.ok(valida.ofertas[s], `${s}: la entrada no pasa transparencia.mjs`);
  const nuevo = JSON.stringify(t, null, 2) + '\n';
  if (nuevo !== texto) { fs.writeFileSync(TRANSPARENCIA, nuevo); cambios.push(`transparencia.json: ${ALTAS.length} entradas nuevas, ${ACT.length} releídas, ${RET.length} retiradas, revisión y lote`); }
}

assert.equal(A.plataformas.length, 0); // sin plataformas nuevas no hay portadas

console.log(cambios.length ? cambios.map(c => '· ' + c).join('\n') : 'Nada que cambiar: ya estaba hecho.');
console.log('Siguiente: node rwadar-app/volcar-seed.js && node rwadar-editorial-source/ofertas/transparencia.mjs && node rwadar-fichas.js && npm test');
