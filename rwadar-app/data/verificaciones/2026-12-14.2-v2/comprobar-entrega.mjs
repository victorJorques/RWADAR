// Ensayo local de la entrega «2026-12-14.2» (17 plataformas y 2 ofertas nuevas; el radar se comprueba entero)
// sobre una base como producción (seed de antes de ARTEX y los lotes del 22/10 a la 2026-12-14, con la migración 38 tras el
// 2026-11-20, la 41 tras la 2026-12-01.3, la 43 tras la 2026-12-06, la 46 y la 45 tras la 2026-12-08, la 47 tras la
// 2026-12-09.3, la 48 tras la 2026-12-10, la 49 tras la 2026-12-11, la 50 tras la 2026-12-12 y la 51 tras la 2026-12-12.4).
// Adaptado de la 2026-12-12.4. Entrega documental (el radar no cambia) que admite altas, retiradas y cambios del radar si
// altas.json los trae. Comprueba además que Cartagena 16 y Hausera quedan byte a byte iguales, que Cartagena 16 es la primera
// oferta del lote, que las ofertas no releídas conservan su sentencia y que en cada oferta de Spiko la métrica y la referencia
// de la rentabilidad publicada dicen lo mismo que la rentabilidad mostrada.
//   node rwadar-app/data/verificaciones/2026-12-14.2-v2/comprobar-entrega.mjs [--exportar=DIR]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../../../..');
const APP = path.join(ROOT, 'rwadar-app');
process.chdir(APP);
const require = createRequire(import.meta.url);
const { baseCatalogoHistorico, filas, sesion, aplicarDiaEspana } = await import('../../../pruebas-soporte.mjs');
const { cargarFuentesLocales, construirSqlImportacion, validarLotePublicoV2, MANIFIESTO_CATALOGO_V2 } = require('../../../catalogo-publico.js');
const { sincronizar } = require('../../../sincronizar.js');
const { resumenOferta } = require(path.join(ROOT, 'rwadar-site/assets/ficha-editorial-20261022.js'));
const fichas = require(path.join(ROOT, 'rwadar-fichas.js'));
const manifiestoFichas = require(path.join(ROOT, 'rwadar-fichas-manifiesto.js'));
const { construirWorker } = require(path.join(ROOT, 'rwadar-acceso/compilar.cjs'));
const { adaptarCatalogoV2 } = require(path.join(ROOT, 'rwadar-movil/lib/catalogo-remoto.js'));
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-14.2', FECHA = '2026-12-14', DESDE = '2026-12-14', RADAR_BASE = '2026-12-12';
const es = d => d.slice(8, 10) + '/' + d.slice(5, 7); // 2026-12-12 → 11/12
const HOY_SQL = "(now() at time zone 'Europe/Madrid')::date"; // la guarda cuenta el día en España (migración 45)
const exportar = (process.argv.find(a => a.startsWith('--exportar=')) || '').slice('--exportar='.length);
const lote = path.join(APP, `data/importaciones/catalogo-${ETIQUETA}-v2`);
const SQL = fs.readFileSync(path.join(lote, 'aplicar-y-aprobar.sql'), 'utf8');
const SHA = crypto.createHash('sha256').update(SQL).digest('hex');
const revision = leer(path.join(lote, 'revision.json'));
const ULTIMO = revision.venceTrasEl;
// LOTE: la fecha del radar. Si el radar no cambia (entrega documental), la de su última comprobación entera (10/12).
const LOTE = revision.radarComprobadoEntero ? FECHA : RADAR_BASE;
const PREVIA = revision.revisionAnterior, NUEVA = revision.revisionId, HASH_PREVIA = revision.hashRevisionAnterior;
const nueva = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: ETIQUETA, versionEsquema: 2 }));
assert.equal(nueva.revisionId, NUEVA); assert.equal(nueva.hash, revision.hash);
assert.equal(fs.readFileSync(path.join(lote, 'catalogo.sql'), 'utf8'), nueva.sql);
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA]);
const D26 = leer(path.join(APP, 'data/verificaciones/2026-11-26-v2/decisiones.json'));
const LOTES = [...D26.cadena, '2026-11-26', '2026-11-26.2', '2026-11-26.3', '2026-11-26.4', '2026-11-27', '2026-11-27.2', '2026-11-27.3', '2026-11-28', '2026-11-29', '2026-12-01', '2026-12-01.2', '2026-12-01.3', '2026-12-01.4', '2026-12-02', '2026-12-02.2', '2026-12-03', '2026-12-04', '2026-12-06', '2026-12-07', '2026-12-07.2', '2026-12-08', '2026-12-08.2', '2026-12-09', '2026-12-09.2', '2026-12-09.3', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-12.2', '2026-12-12.3', '2026-12-12.4', DESDE];
const REV_264 = leer(path.join(APP, 'data/importaciones/catalogo-2026-12-02.2-v2/revision.json')).revisionId;
const A = leer(path.join(DIR, 'altas.json'));
const ALTAS = A.ofertas.map(x => x.oferta.slug), PALTAS = A.plataformas.map(p => p.slug), RS = A.regiones;
const RET = A.retiradas.map(r => r.slug);
const NP0 = 147, NO0 = 73, NP = NP0 - 1 + PALTAS.length, NO = NO0 + ALTAS.length - RET.length;
const ESC_NUEVO = leer(path.join(DIR, 'escaparate-publicacion.json'));
const COL = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of ESC_NUEVO.ofertas) COL[o.coleccion]++;
assert.deepEqual(COL, revision.colecciones);
const CAMBIADAS = leer(path.join(DIR, `contraste-${ETIQUETA}.json`)).cambiosRadar;
const ACT = A.actualizaciones.map(x => x.slug);
const CIERRES = Object.fromEntries(Object.entries(A.cierres || {}).map(([s, c]) => [s, c.fecha]));
const masDiasF = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
// Tras la 2026-12-08 se aplicaron en producción, ese mismo día, la 46 (textos base de Daiwa) y la 45 (el día del catálogo, el de España);
// el 09/12, la 47 (Etherfuse, «mensual»); el 10/12, la 48 (Cashlink, Tangany y Superstate); el 11/12, la 49 (Bit2Me STX, Securitize, Figure, Reality y Zamanat);
// el 12/12, la 50 (AMINA, Finstreet y Libeara) tras la 2026-12-12 y la 51 (Etherfuse) tras la 2026-12-12.4.
let MIGRACIONES_TRAS_LOTE = { '2026-11-20': ['db/38_textos_radar.sql'], '2026-12-01.3': ['db/41_vigencia_catalogo.sql'], '2026-12-06': ['db/43_textos_radar.sql'],
  '2026-12-08': ['db/46_textos_radar.sql', 'db/45_dia_espana.sql'], '2026-12-09.3': ['db/47_textos_radar.sql'], '2026-12-10': ['db/48_textos_radar.sql'], '2026-12-11': ['db/49_textos_radar.sql'], '2026-12-12': ['db/50_textos_radar.sql'], '2026-12-12.4': ['db/51_textos_radar.sql'] };
const base26 = path.join(APP, `data/verificaciones/${DESDE}-v2`);
const esc26 = leer(path.join(base26, 'escaparate-publicacion.json')), doc26 = leer(path.join(base26, 'documentacion-ofertas.json'));
const informe = { tipo: 'ensayo_local_pglite', ejecutadoEl: new Date().toISOString(), etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: NUEVA, sha256AplicarYAprobar: SHA, pruebas: [], casos: [] };
const ok = t => { informe.pruebas.push(t); console.log('  OK   ', t); };


// ---------------------------------------------------------------- 1 · inventario del SQL
const PROHIBIDO = /\b(delete\s+from|truncate|alter\s+(?:table|role|type|policy|function|default)|drop\s|create\s+(?:or\s+replace\s+)?(?:table|function|policy|type|view|trigger|role|schema|extension|index)|grant\s|revoke\s|security\s+definer|set\s+role|auth\.)\b/i;
assert.doesNotMatch(SQL, PROHIBIDO);
const bloques = [...SQL.matchAll(/^do \$(\w+)\$\n([\s\S]*?)^end \$\1\$;$/gm)];
assert.deepEqual(bloques.map(b => b[1]), PALTAS.length ? ['guarda', 'publico_guarda', 'publico_comprobar', 'aprobar'] : ['guarda', 'aprobar']);
for (const b of bloques.slice(0, -1)) assert.doesNotMatch(b[2], /\b(?:update\s+(?!.*\bfor\s+update)|insert\s+into|delete\s+from|execute\b)/i, `${b[1]}: solo lee`);
assert.equal([...bloques.at(-1)[2].matchAll(/\bupdate\s+([\w.]+)/gi)].map(m => m[1]).join(), 'rwadar_catalogo.revisiones', 'la aprobación solo cambia el estado de la revisión');
assert.doesNotMatch(bloques.at(-1)[2], /\b(?:insert\s+into|delete\s+from|execute\b)/i);
const sinBloques = SQL.replace(/^do \$(\w+)\$\n[\s\S]*?^end \$\1\$;$/gm, '');
const sentencias = sinBloques.split('\n').filter(l => l.trim() && !l.startsWith('--'));
const MESH_FUENTE = "insert into public.fuentes (plataforma_id,url,titulo,consultada_el) select id, 'https://www.mesh.trade/about-us/', 'Mesh · Sobre nosotros (no respondía el 14/12/2026)', '2026-12-14'::date from public.plataformas where slug = 'mesh' on conflict (plataforma_id,url) do nothing;";
const publicas = sentencias.filter(l => /^insert into public\./.test(l) && l !== MESH_FUENTE);
// Fuera de los bloques, inserts y una sola sentencia más: Mesh sale del radar (pasa a «descartada» con su motivo).
const MESH_SALE = ["update public.plataformas set estado = 'descartada'::rwa_estado, etiqueta_descarte = 'Sin web', motivo_descarte = 'Sale del radar el 14/12/2026: su web (mesh.trade) dejó de responder ese día y no se pudo comprobar nada de lo que publicaba.'",
  " where slug = 'mesh' and estado = 'en_radar';"];
assert.deepEqual(sentencias.filter(l => !/^insert into (?:rwadar_catalogo|public)\.\w+ \(/.test(l) || l === MESH_FUENTE), ['begin isolation level serializable;', ...MESH_SALE, MESH_FUENTE, 'commit;'],
  'fuera de los bloques solo hay inserts y la salida de Mesh');
assert.equal(publicas.length, RS.length + PALTAS.length);
for (const [i, R] of RS.entries()) assert.equal(publicas[i], `insert into public.regiones (slug,nombre) values ('${R.slug}','${R.nombre}') on conflict (slug) do nothing;`);
for (const [i, s] of PALTAS.entries()) assert.ok(publicas[i + RS.length].startsWith(`insert into public.plataformas (slug,nombre,estado,`) &&
  publicas[i + RS.length].includes(`values ('${s}',`) && publicas[i + RS.length].endsWith(` on conflict (slug) do nothing;`), `${s}: alta idempotente en public.plataformas`);

const catalogo = sentencias.filter(l => /^insert into rwadar_catalogo\./.test(l));
const escrituras = catalogo.map(l => l.match(/^insert into ([\w.]+)/)?.[1]);
const cuenta = Object.fromEntries([...new Set(escrituras)].map(e => [e, escrituras.filter(x => x === e).length]));
assert.deepEqual(Object.keys(cuenta).sort(), ['rwadar_catalogo.alerta_fuentes', 'rwadar_catalogo.alertas', 'rwadar_catalogo.fuentes',
  'rwadar_catalogo.ofertas', 'rwadar_catalogo.plataforma_fuentes', 'rwadar_catalogo.plataformas', 'rwadar_catalogo.revisiones']);
assert.equal(cuenta['rwadar_catalogo.revisiones'], 1); assert.equal(cuenta['rwadar_catalogo.plataformas'], NP);
assert.equal(cuenta['rwadar_catalogo.ofertas'], NO); assert.equal(cuenta['rwadar_catalogo.fuentes'], leer(path.join(DIR, 'radar-canonico-26.json')).fuentes.length);
assert.ok(catalogo.every(l => / on conflict \((?:id|revision_id,id|revision_id,plataforma_id|revision_id,slug)\) do nothing;$| on conflict do nothing;$/.test(l)), 'todos los inserts son idempotentes');
assert.ok(catalogo.every(l => l.includes(`'${NUEVA}'::uuid`)), 'todos los inserts del catálogo son de la revisión nueva');
for (const s of ALTAS) assert.equal(catalogo.filter(l => l.startsWith('insert into rwadar_catalogo.ofertas') && l.includes(`'${s}'`)).length, 1, `${s}: entra en el lote`);
assert.match(SQL, /^begin isolation level serializable;$/m);
assert.ok(SQL.endsWith('end $aprobar$;\ncommit;\n'));
assert.ok(bloques[0][2].includes(`contenido_sha256 = '${HASH_PREVIA}' and estado = 'aprobada'`), 'la guarda exige la huella de la publicada');
const TOPE = `  if ${HOY_SQL} > date '${revision.venceTrasEl}' then\n    raise exception 'Lote caducado`;
assert.doesNotMatch(SQL, /current_date/i, 'la guarda cuenta el día en España, no con current_date');
assert.ok(bloques[0][2].includes(`if ${HOY_SQL} < date '${FECHA}' then raise exception 'Revisión futura'`), 'la guarda no deja aplicarla antes de su fecha');
assert.equal(bloques[0][2].split(HOY_SQL).length - 1, 2, 'la guarda mira el día dos veces (futura y caducada)');
assert.doesNotMatch(SQL, /Lote de otro día/, 'sin tope de un solo día: vale hasta la primera ficha que caduca');
// Cartagena 16, la primera oferta del lote y, salvo la revisión, la misma sentencia que en la 2026-12-11 (byte a byte);
// las ofertas no releídas, también; las releídas, con otra sentencia (la de hoy); las retiradas, fuera; las nuevas, dentro.
{
  const SQL_PREVIA = fs.readFileSync(path.join(APP, `data/importaciones/catalogo-${DESDE}-v2/aplicar-y-aprobar.sql`), 'utf8');
  const ofertasDe = (sql, rev) => sql.split('\n').filter(l => l.startsWith('insert into rwadar_catalogo.ofertas')).map(l => l.split(`'${rev}'::uuid`).join("'REV'::uuid"));
  const o1 = ofertasDe(SQL, NUEVA), o0 = ofertasDe(SQL_PREVIA, PREVIA);
  assert.ok(o1[0].includes("'hausera-cartagena-16'") && o0[0].includes("'hausera-cartagena-16'"), 'Cartagena 16, la primera oferta del lote');
  assert.equal(o1[0], o0[0], 'Cartagena 16: la misma sentencia, byte a byte, salvo la revisión');
  const pl = (sql, rev) => sql.split('\n').filter(l => l.startsWith('insert into rwadar_catalogo.plataformas') && l.includes("'hausera'")).map(l => l.split(`'${rev}'::uuid`).join("'REV'::uuid"));
  assert.equal(pl(SQL, NUEVA).length, 1); assert.deepEqual(pl(SQL, NUEVA), pl(SQL_PREVIA, PREVIA), 'Hausera: la misma sentencia, byte a byte, salvo la revisión');
  const porSlug = l => new Map(l.map(x => [x.match(/values \('REV'::uuid,'([^']+)'/)[1], x]));
  const m1 = porSlug(o1), m0 = porSlug(o0);
  for (const [s, l] of m0) if (RET.includes(s)) assert.ok(!m1.has(s), `${s}: retirada, fuera del lote`);
    else if (ACT.includes(s)) { assert.ok(m1.has(s) && m1.get(s) !== l, `${s}: releída, con la sentencia de hoy`); assert.ok(m1.get(s).includes(`'${FECHA}'`), `${s}: con la fecha de hoy`); }
    else assert.equal(m1.get(s), l, `${s}: misma sentencia que en la ${DESDE}`);
  assert.ok(!ACT.includes('hausera-cartagena-16') && ACT.every(s => m0.has(s)), 'las releídas ya estaban publicadas y Cartagena 16 no se toca');
  assert.deepEqual([...m1.keys()].filter(s => m0.has(s)), [...m0.keys()].filter(s => !RET.includes(s)), 'las de antes, en su orden');
  assert.deepEqual([...m1.keys()].filter(s => !m0.has(s)), ALTAS, 'las nuevas, justo después de Cartagena 16 y en su orden');
  assert.deepEqual([...m1.keys()].slice(1, 1 + ALTAS.length), ALTAS);
  assert.equal(o1.length, o0.length + ALTAS.length - RET.length);
}
assert.equal(revision.venceTrasEl, ULTIMO);
assert.equal(bloques[0][2].split(TOPE).length, 2, 'la guarda tiene la fecha tope');
assert.equal(catalogo.filter(l => l.startsWith('insert into rwadar_catalogo.ofertas') && l.includes("'hausera-cartagena-16'")).length, 1);
informe.inventario = { ...cuenta, 'public.regiones': RS.length, 'public.plataformas': PALTAS.length };
ok(`inventario: una transacción serializable; guarda (publicada ${PREVIA.slice(0, 8)} con su huella ${HASH_PREVIA.slice(0, 12)}…, catálogo no retirado, no antes del ${es(FECHA)} ni después del ${es(ULTIMO)} (día de España: la primera ficha que caduca), destino sin otra identidad); en public.* ${PALTAS.length ? `solo inserts idempotentes de filas nuevas (las ${PALTAS.length} plataformas, con guarda y comprobación)` : 'no se escribe nada'}; en rwadar_catalogo, ${catalogo.length} inserts idempotentes de la revisión nueva (${NP} plataformas, ${NO} ofertas, ${cuenta['rwadar_catalogo.fuentes']} fuentes); Cartagena 16, la primera oferta y con la misma sentencia que en la ${DESDE}; Hausera, también; las ${NO0 - ACT.length - RET.length} ofertas no releídas, con su sentencia de la ${DESDE}; las ${ACT.length} releídas, con la de hoy; sin borrados, sin DDL y sin current_date`);

// ---------------------------------------------------------------- base como producción
async function base() {
  const db = await baseCatalogoHistorico();
  await db.exec('alter default privileges grant all on tables to anon, authenticated');
  for (const a of ['db/24_catalogo_publico_verificado.sql', 'db/25_servicios_editoriales_solo_lectura.sql',
    'supabase/migrations/20260930084133_ofertas_documentacion_publica.sql',
    'supabase/migrations/20260930090621_catalogo_v2_colecciones.sql',
    'supabase/migrations/20261001150000_catalogo_siempre_disponible.sql']) await db.exec(fs.readFileSync(a, 'utf8'));
  for (const f of LOTES) {
    const sql = fs.readFileSync(`data/importaciones/catalogo-${f}-v2/aplicar-y-aprobar.sql`, 'utf8');
    await db.exec(sql.replace(/current_date > date '(\d{4}-\d{2}-\d{2})'/g, `date '${f.slice(0, 10)}' > date '$1'`)
      .split(`${HOY_SQL} > date '`).join(`date '${f.slice(0, 10)}' > date '`));
    for (const m of MIGRACIONES_TRAS_LOTE[f] || []) { if (m === 'db/45_dia_espana.sql') await aplicarDiaEspana(db); else await db.exec(fs.readFileSync(m, 'utf8')); }
  }
  return db;
}
const api = x => JSON.parse(JSON.stringify(x, (k, v) => v instanceof Date ? v.toISOString() : v), (k, v) =>
  ['verificado_lote_el', 'verificada_el'].includes(k) && typeof v === 'string' ? v.slice(0, 10) : v);
const DESCARTADAS = `select p.nombre, p.etiqueta_descarte, p.motivo_descarte,
    coalesce((select json_agg(json_build_object('url', f.url, 'titulo', f.titulo) order by f.url) from public.fuentes f where f.plataforma_id = p.id), '[]') as fuentes
    from public.plataformas p where p.estado = 'descartada' order by p.nombre`;
async function vistas(db) {
  await sesion(db, null, 'anon');
  const p = api(await filas(db, 'select * from public.catalogo_plataformas_publicas_v2')).sort((a, b) => a.nombre.localeCompare(b.nombre, 'en'));
  const o = api(await filas(db, 'select * from public.catalogo_ofertas_publicas_v2'));
  const d = await filas(db, DESCARTADAS);
  const t = await filas(db, 'select slug, nombre, estado, cadenas from public.plataformas order by slug');
  await sesion(db);
  return { p, o, d, t };
}
const COLS = 'slug, nombre, estado, categoria_slug, region_slug, actor, acceso, ticket, cadenas, web, aval, nota, etiqueta_descarte, motivo_descarte';
async function foto(db) {
  await sesion(db);
  const q = async s => JSON.stringify(await filas(db, s));
  return {
    publicacion: await q('select revision_id from rwadar_catalogo.publicacion_v2'),
    retirado: await q('select retirado from public.catalogo_publicacion'),
    revisiones: await q('select id, estado, contenido_sha256, aprobada_el from rwadar_catalogo.revisiones order by id'),
    catalogo: await q(`select (select count(*)::int from rwadar_catalogo.plataformas) p, (select count(*)::int from rwadar_catalogo.ofertas) o,
      (select count(*)::int from rwadar_catalogo.fuentes) f, (select count(*)::int from rwadar_catalogo.alertas) a`),
    plataformas: await q('select * from public.plataformas order by slug'),
    regiones: await q('select * from public.regiones order by slug'),
    fuentes: await q('select id, plataforma_id, url, titulo, publicada_el::text, consultada_el::text from public.fuentes order by plataforma_id, url'),
    cambios: await q('select plataforma_id, estado_anterior, estado_nuevo, titular, detalle from cambios_estado order by id'),
    avisosCorreo: await q('select usuario_id, cambio_id, enviado_el from avisos_correo order by id'),
    avisosPush: await q('select count(*)::int c from avisos_push'),
    emisiones: await q('select slug, estado from public.emisiones order by slug'),
  };
}
async function caso(nombre, preparar, esperaFallo, extra, sql = SQL) {
  const db = await base();
  try {
    if (preparar) { await sesion(db); await db.exec(preparar); }
    const antes = await foto(db);
    let error = null;
    try { await db.exec(sql); } catch (e) { error = e.message; try { await db.exec('rollback'); } catch {} }
    const despues = await foto(db);
    if (esperaFallo) {
      assert.ok(error, `${nombre}: tenía que fallar`);
      if (esperaFallo instanceof RegExp) assert.match(error, esperaFallo, nombre);
      for (const k of Object.keys(antes)) assert.equal(despues[k], antes[k], `${nombre}: ${k} cambió pese al fallo`);
      informe.casos.push({ caso: nombre, falla: true, error: error.split('\n')[0], todoIgual: true });
      ok(`falla y no deja nada: ${nombre} → ${error.split('\n')[0]}`);
    } else {
      assert.equal(error, null, `${nombre}: no tenía que fallar (${error})`);
      informe.casos.push({ caso: nombre, falla: false, ...(extra ? await extra(db, antes, despues) : {}) });
    }
  } finally { await db.close(); }
}
const pinta = (x, hoy) => {
  const s = resumenOferta({ ...x, verificadaEl: x.verificada_el, vigenciaDias: x.vigencia_dias, estadoRevision: x.estado_revision,
    disponibleEs: x.disponible_es, plataformaSlug: x.plataforma_slug }, [], new Date(`${hoy}T12:00:00Z`));
  return { minimo: s.minimo.unidadDocumentada || s.minimo.texto, espana: s.accesoEspana.texto, salida: s.salida.texto,
    estado: s.estado.texto, vencida: s.vencida };
};
const NUEVAS_PAGINAS = [...ALTAS.map(s => `ofertas/${s}.html`), ...PALTAS.map(s => `plataformas/${s}.html`), 'fuera-del-radar/mesh.html'];
const listaDespues = [...new Set([...manifiestoFichas.filter(r => !RET.some(s => r === `ofertas/${s}.html`) && r !== 'plataformas/mesh.html'), ...NUEVAS_PAGINAS])].sort();

// ---------------------------------------------------------------- 2 y 3 · producción como se espera
{
  const db = await base();
  try {
    const f0 = await foto(db), v0 = await vistas(db);
    assert.equal(JSON.parse(f0.publicacion)[0].revision_id, PREVIA);
    ok(`cadena de producción (seed antes de ARTEX + ${LOTES.length} lotes, del ${LOTES[0]} a la ${DESDE}): la publicada es la ${PREVIA.slice(0, 8)}`);
    assert.equal(v0.o.length, NO0); assert.equal(v0.p.length, NP0);
    for (const o of v0.o) {
      assert.deepEqual(o.documentacion, doc26[o.slug], `${o.slug}: documentación = ${DESDE} local`);
      const b = esc26.ofertas.find(x => x.slug === o.slug);
      assert.deepEqual([o.coleccion, o.verificada_el, o.vigencia_dias, o.estado_revision], [b.coleccion, b.verificadaEl, b.vigenciaDias, b.estadoRevision], o.slug);
    }
    const lp = path.join(DIR, 'lectura-publica');
    let conLectura = false;
    if (fs.existsSync(lp)) {
      const pubO = leer(path.join(lp, 'ofertas-v2.json')), pubP = leer(path.join(lp, 'plataformas-v2.json')), pubT = leer(path.join(lp, 'plataformas-todas.json'));
      const orden = l => [...l].sort((a, b) => (a.slug < b.slug ? -1 : 1));
      const sinPublicadaEl = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'publicadaEl' ? undefined : v));
      const fuentesOrdenadas = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'fuentes' && Array.isArray(v)
        ? [...v].sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1) : v));
      const comparable = l => fuentesOrdenadas(sinPublicadaEl(orden(l)));
      assert.deepEqual(comparable(v0.o), comparable(pubO), 'ofertas: PGlite = producción');
      for (const p of v0.p) {
        const r = pubP.find(x => x.slug === p.slug);
        const { verificacion_local: a, plataforma_id: ia, ...restoA } = p, { verificacion_local: b, plataforma_id: ib, ...restoB } = r;
        assert.deepEqual(restoA, restoB, `${p.slug}: PGlite = producción`);
        assert.deepEqual(fuentesOrdenadas(sinPublicadaEl(a)), fuentesOrdenadas(sinPublicadaEl(b)), `${p.slug}: verificación`);
      }
      assert.deepEqual(v0.t, [...pubT].sort((a, b) => (a.slug < b.slug ? -1 : 1)), 'public.plataformas = producción');
      conLectura = true;
    }
    ok(`antes de aplicar, PGlite enseña la ${DESDE} local (${NP0} plataformas, ${NO0} ofertas 38/13/4, documentación idéntica; migraciones 46 y 45 aplicadas tras la 2026-12-08, 47 tras la 2026-12-09.3 y 48 tras la ${DESDE})` +
      (conLectura ? ' y lo leído como visitante en lectura-publica/' : ' (lectura-publica/ pendiente)'));
    informe.lecturaPublica = conLectura;

    await db.exec(SQL);
    const f1 = await foto(db), v1 = await vistas(db);
    await db.exec(SQL);
    assert.deepEqual(await foto(db), f1, 'idempotencia');
    ok('idempotente: aplicarla dos veces da lo mismo');

    assert.equal(JSON.parse(f1.publicacion)[0].revision_id, NUEVA);
    assert.equal(f1.retirado, f0.retirado);
    const revs0 = JSON.parse(f0.revisiones), revs1 = JSON.parse(f1.revisiones);
    assert.deepEqual(revs1.filter(r => r.id !== NUEVA), revs0, 'las revisiones anteriores, intactas (historial)');
    assert.equal(revs1.find(r => r.id === NUEVA).estado, 'aprobada');
    for (const k of ['avisosCorreo', 'avisosPush', 'emisiones']) assert.equal(f1[k], f0[k], `public: ${k} intacto`);
    { const s0 = JSON.parse(f0.fuentes), s1 = JSON.parse(f1.fuentes);
      assert.equal(s1.length, s0.length + 1, 'public.fuentes: una más, la de Mesh');
      assert.ok(s1.some(x => x.url === 'https://www.mesh.trade/about-us/' && x.titulo === 'Mesh · Sobre nosotros (no respondía el 14/12/2026)'), 'la fuente de la salida de Mesh'); }
    // Cambios de estado: los de antes y uno más, «Mesh sale del radar» con su motivo (lo apunta el disparador).
    { const c0 = JSON.parse(f0.cambios), c1 = JSON.parse(f1.cambios);
      assert.deepEqual(c1.slice(0, c0.length), c0, 'cambios de estado de antes, intactos');
      assert.deepEqual(c1.slice(c0.length).map(c => [c.estado_anterior, c.estado_nuevo, c.titular, c.detalle]),
        [['en_radar', 'descartada', 'Mesh sale del radar', 'Sale del radar el 14/12/2026: su web (mesh.trade) dejó de responder ese día y no se pudo comprobar nada de lo que publicaba.']]); }
    // public.plataformas: las de antes, idénticas; las nuevas, exactamente como las define altas.json.
    const pl0 = JSON.parse(f0.plataformas), pl1 = JSON.parse(f1.plataformas);
    assert.deepEqual(pl1.filter(p => !PALTAS.includes(p.slug) && p.slug !== 'mesh'), pl0.filter(p => p.slug !== 'mesh'), 'public.plataformas de antes, idénticas (salvo Mesh)');
    { const m0 = pl0.find(p => p.slug === 'mesh'), m1 = pl1.find(p => p.slug === 'mesh');
      assert.ok(m1.actualizada_el >= m0.actualizada_el); assert.deepEqual({ ...m1, actualizada_el: null }, { ...m0, actualizada_el: null, estado: 'descartada', etiqueta_descarte: 'Sin web', motivo_descarte: 'Sale del radar el 14/12/2026: su web (mesh.trade) dejó de responder ese día y no se pudo comprobar nada de lo que publicaba.' }, 'Mesh: solo cambia a descartada'); }
    for (const p of A.plataformas) {
      const r = pl1.find(x => x.slug === p.slug);
      assert.ok(r, `${p.slug}: en public.plataformas`);
      assert.deepEqual(Object.fromEntries(COLS.split(', ').map(c => [c, r[c]])),
        { slug: p.slug, nombre: p.nombre, estado: 'en_radar', etiqueta_descarte: null, motivo_descarte: null, ...Object.fromEntries(Object.entries(p.publica).filter(([k]) => COLS.split(', ').includes(k))) }, `${p.slug}: fila`);
    }
    assert.equal(pl1.filter(p => p.estado === 'en_radar').length, NP); assert.equal(pl1.filter(p => p.estado === 'descartada').length, 6);
    assert.deepEqual(JSON.parse(f1.regiones).filter(r => !RS.some(x => x.slug === r.slug)), JSON.parse(f0.regiones));
    for (const R of RS) assert.ok(JSON.parse(f1.regiones).some(r => r.slug === R.slug && r.nombre === R.nombre), R.slug);
    ok(`public.plataformas: las ${pl0.length} de antes, idénticas${PALTAS.length ? `, y las ${PALTAS.length} nuevas exactas` : ''} (${NP} en el radar y 6 descartadas: Mesh sale); regiones, igual; public.fuentes, avisos y emisiones, intactos; un cambio de estado, el de Mesh; las revisiones anteriores se conservan y la nueva queda aprobada`);

    assert.ok([...v1.p, ...v1.o].every(x => x.revision_id === NUEVA) && v1.p.length === NP && v1.o.length === NO);
    assert.ok([...v1.p, ...v1.o].every(x => x.plataformas_esperadas === NP && x.ofertas_esperadas === NO &&
      isDeepStrictEqual(x.colecciones_esperadas, COL)));
    const col = Object.fromEntries(['principales', 'secundario', 'en_camino'].map(c => [c, v1.o.filter(o => o.coleccion === c).length]));
    assert.deepEqual(col, COL);
    assert.deepEqual(v1.o.map(o => o.slug).sort(), [...v0.o.map(o => o.slug).filter(s => !RET.includes(s)), ...ALTAS].sort(), 'las de antes sin las retiradas, y las nuevas');
    assert.ok(PALTAS.every(s => v1.p.some(p => p.slug === s)), 'la plataforma nueva, dentro');
    // Las releídas y las nuevas, de hoy y 15 días (o hasta el cierre de su web); las demás conservan su fecha; el lote, la del radar.
    for (const o of v1.o) { const b = esc26.ofertas.find(x => x.slug === o.slug);
      if (ACT.includes(o.slug) || ALTAS.includes(o.slug)) assert.deepEqual([o.verificada_el, CIERRES[o.slug] ? masDiasF(FECHA, o.vigencia_dias) : o.vigencia_dias], [FECHA, CIERRES[o.slug] || 15], o.slug);
      else assert.deepEqual([o.verificada_el, o.vigencia_dias], [b.verificadaEl, b.vigenciaDias], o.slug); }
    const bondea = v1.o.find(o => o.slug === 'bondea-laisves-59-tramo-ii');
    assert.deepEqual([bondea.coleccion, bondea.estado_revision, bondea.rentabilidad], ['principales', 'actual', null], 'Bondea: principales, al día, sin rentabilidad (el interés anunciado va en sus cifras)');
    assert.ok(v1.p.every(p => p.verificado_lote_el === LOTE));
    assert.ok(v1.p.every(p => p.verificacion_local.verificadoEl === LOTE), 'verificación de cada plataforma: la del radar');
    const sinFechas = x => JSON.parse(JSON.stringify(x), (k, v) => (['verificadoEl', 'consultadaEl', 'verificado_lote_el'].includes(k) ? undefined : v));
    const sinLote = x => { const { revision_id, plataformas_esperadas, ofertas_esperadas, colecciones_esperadas, vigencia_lote_dias, ...r } = sinFechas(x); return r; };
    for (const o of v0.o) if (!ACT.includes(o.slug) && !RET.includes(o.slug)) assert.deepEqual(sinLote(v1.o.find(x => x.slug === o.slug)), sinLote(o), `${o.slug}: igual que en la ${DESDE}`);
    assert.deepEqual(v1.o.find(x => x.slug === 'hausera-cartagena-16'), { ...v0.o.find(x => x.slug === 'hausera-cartagena-16'), ...Object.fromEntries(['revision_id', 'plataformas_esperadas', 'ofertas_esperadas', 'colecciones_esperadas', 'verificado_lote_el', 'vigencia_lote_dias', 'vigencia_dias', 'cifras_vigentes'].filter(k => k in v1.o[0]).map(k => [k, v1.o.find(x => x.slug === 'hausera-cartagena-16')[k]])) }, 'Cartagena 16: idéntica salvo la vigencia y los datos del lote');
    assert.deepEqual(sinLote(v1.p.find(x => x.slug === 'hausera')), sinLote(v0.p.find(x => x.slug === 'hausera')), 'Hausera: idéntica');
    // Byte a byte en las tablas: Cartagena 16 (todas las columnas salvo revisión e id) y Hausera (rwadar_catalogo y public).
    {
      const sinId = x => JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'revision_id' && k !== 'id')));
      const q = async (rev, t, w) => (await filas(db, `select * from rwadar_catalogo.${t} where revision_id = '${rev}' and ${w}`)).map(sinId);
      assert.deepEqual(await q(NUEVA, 'ofertas', "slug = 'hausera-cartagena-16'"), await q(PREVIA, 'ofertas', "slug = 'hausera-cartagena-16'"), 'Cartagena 16, byte a byte en rwadar_catalogo.ofertas');
      const pid = (await filas(db, "select id from public.plataformas where slug = 'hausera'"))[0].id;
      assert.deepEqual(await q(NUEVA, 'plataformas', `plataforma_id = '${pid}'`), await q(PREVIA, 'plataformas', `plataforma_id = '${pid}'`), 'Hausera, byte a byte en rwadar_catalogo.plataformas');
      const fh = async rev => (await filas(db, `select f.id, f.tipo, f.titulo, f.url, f.primaria from rwadar_catalogo.fuentes f join rwadar_catalogo.plataforma_fuentes pf on pf.revision_id = f.revision_id and pf.fuente_id = f.id
        where f.revision_id = '${rev}' and pf.plataforma_id = '${pid}' order by f.id`)).map(x => JSON.stringify(x));
      assert.deepEqual(await fh(NUEVA), await fh(PREVIA), 'Hausera: sus fuentes, iguales salvo la fecha de consulta');
      assert.equal(JSON.stringify(v1.t.find(p => p.slug === 'hausera')), JSON.stringify(v0.t.find(p => p.slug === 'hausera')), 'Hausera, igual en public.plataformas');
    }
    for (const x of A.actualizaciones) {
      const o = v1.o.find(y => y.slug === x.slug), e = x.oferta;
      assert.deepEqual([o.titulo, o.coleccion, o.rentabilidad?.mostrada ?? null, o.verificada_el, o.url], [e.titulo, e.coleccion, e.rentabilidad?.mostrada ?? null, FECHA, e.url], `${x.slug}: releída como en altas.json`);
      assert.deepEqual(o.documentacion, x.documentacion, `${x.slug}: documentación de altas.json`);
    }
    assert.ok(v1.p.every(p => p.vigencia_lote_dias === 20), 'la revisión vale 20 días');
    assert.ok(!v1.p.some(x => x.slug === 'mesh'), 'Mesh, fuera del catálogo publicado');
    for (const p of v0.p) if (!CAMBIADAS.includes(p.slug) && p.slug !== 'mesh') assert.deepEqual(sinLote(v1.p.find(x => x.slug === p.slug)), sinLote(p), `${p.slug}: igual que en la ${DESDE}`);
    for (const { oferta: x } of A.ofertas) {
      const o = v1.o.find(y => y.slug === x.slug);
      assert.deepEqual([o.titulo, o.plataforma_slug, o.coleccion, o.rentabilidad?.mostrada ?? null, o.disponible_es, o.url],
        [x.titulo, x.plataformaSlug, x.coleccion, x.rentabilidad?.mostrada ?? null, x.disponibleEs, x.url], `${x.slug}: como en altas.json`);
    }
    assert.deepEqual(v1.d.filter(x => x.nombre !== 'Mesh'), v0.d, 'las 5 descartadas, iguales'); assert.equal(v1.d.length, v0.d.length + 1, 'y Mesh, descartada');
    // Publicada, cada oferta de Spiko (las 7, releídas hoy) dice en su métrica y en su referencia de rentabilidad publicada
    // lo mismo que muestra; las 3 clases de Smart Cash en otra divisa dan España como la clase en euros.
    { const RENT = /^(?:Rentabilidad publicada|Rendimiento neto publicado)\b/;
      const spiko = v1.o.filter(o => o.plataforma_slug === 'spiko'); assert.equal(spiko.length, 7);
      for (const o of spiko) { const r = o.documentacion.referencias.filter(x => RENT.test(x.etiqueta));
        assert.ok(o.rentabilidad?.mostrada && r.length >= 1, o.slug);
        for (const x of [...o.metricas.filter(x => RENT.test(x.etiqueta)), ...r]) assert.equal(x.valor, o.rentabilidad.mostrada, `${o.slug}: «${x.etiqueta}» = rentabilidad mostrada`); }
      const euro = v1.o.find(o => o.slug === 'spiko-smart-cash-euro');
      for (const s of ['spiko-smart-cash-dolar', 'spiko-smart-cash-libra', 'spiko-smart-cash-franco-suizo']) { const o = v1.o.find(x => x.slug === s);
        assert.deepEqual([o.disponible_es, o.documentacion.disponibilidad.admitidos, pinta(o, FECHA).espana], [euro.disponible_es, euro.documentacion.disponibilidad.admitidos, pinta(euro, FECHA).espana], `${s}: España como en el euro`); }
      informe.spiko = Object.fromEntries(spiko.map(o => [o.slug, { mostrada: o.rentabilidad.mostrada, verificadaEl: o.verificada_el, releida: ACT.includes(o.slug) }]));
      ok(`Spiko, publicada: en sus 7 ofertas (${spiko.filter(o => ACT.includes(o.slug)).length} releídas hoy) la métrica y la referencia de la rentabilidad publicada dicen lo mismo que la rentabilidad mostrada; las 3 clases de Smart Cash en dólares, libras y francos dan España como la clase en euros («${pinta(euro, FECHA).espana}»)`); }
    // Reventa y «próximas»: sin rentabilidad ni precio de portada; Brickwise releída, con su mínimo de reventa de hoy.
    { for (const o of v1.o.filter(o => o.coleccion !== 'principales')) assert.deepEqual([o.rentabilidad ?? null, o.precio ?? null], [null, null], `${o.slug}: sin rentabilidad ni precio`);
      const bw = v1.o.filter(o => o.plataforma_slug === 'brickwise' && ACT.includes(o.slug));
      const HOY_ES = es(FECHA).replace('/', '\\/');
      informe.minimosBrickwise = {};
      for (const o of bw) { const m = o.documentacion.referencias.filter(x => x.etiqueta === 'Mínimo de inversión');
        assert.equal(m.length, 1, o.slug); assert.match(m[0].valor, new RegExp(`^Desde [\\d.,]+ € la participación en reventa \\(${HOY_ES}\\)$`), o.slug);
        informe.minimosBrickwise[o.slug] = m[0].valor; }
      ok(`reventa y próximas (${v1.o.filter(o => o.coleccion !== 'principales').length}): ninguna con rentabilidad ni precio de portada; las ${bw.length} de Brickwise releídas dicen «Desde X € la participación en reventa (${es(FECHA)})»`); }
    ok(`publicada la revisión nueva: ${NP} plataformas y ${NO} ofertas (${COL.principales} principales, ${COL.secundario} de reventa y ${COL.en_camino} en camino); ${ACT.length} releídas hoy (${es(FECHA)}, 15 días), ${ALTAS.length} nuevas y ${RET.length} retiradas${RET.length ? ` (${RET.join(', ')})` : ''}; Cartagena 16 y Hausera, idénticas byte a byte; las demás ofertas y plataformas, iguales a la ${DESDE} salvo la revisión y el manifiesto del lote; el lote (radar), del ${es(LOTE)}`);

    const lector = hoy => validarLotePublicoV2(v1.p, v1.o, { manifiesto: MANIFIESTO_CATALOGO_V2, hoy, permitirAmpliacion: true });
    const r = lector(FECHA);
    assert.equal(r.fecha, LOTE); assert.equal(r.manifiesto.ofertasEsperadas, NO);
    assert.deepEqual(r.manifiesto.coleccionesEsperadas, COL);
    // El lote vale 20 días más el suyo desde la fecha del radar; cada oferta, lo que vale desde su propia fecha.
    lector(ULTIMO); lector(masDiasF(LOTE, 20));
    assert.throws(() => lector(masDiasF(LOTE, 21)), /caducad/);
    const masDias = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
    const ultimoDe = o => masDias(o.verificada_el, o.vigencia_dias), trasUltimo = o => masDias(o.verificada_el, o.vigencia_dias + 1);
    assert.ok(v1.o.every(o => ultimoDe(o) >= ULTIMO && !pinta(o, ultimoDe(o)).vencida && pinta(o, trasUltimo(o)).vencida), 'cada tarjeta vale hasta su día y caduca al siguiente');
    const movil = adaptarCatalogoV2({ version: 2, plataformas: v1.p, ofertas: v1.o }, new Date(`${FECHA}T12:00:00Z`));
    assert.equal(movil.plataformas.length, NP); assert.equal(movil.ofertas.length, NO);
    assert.equal(movil.ofertas.filter(o => o.coleccion === 'en_camino').length, COL.en_camino);
    for (const o of v0.o.filter(o => !ACT.includes(o.slug) && !RET.includes(o.slug))) { const a = pinta(v1.o.find(x => x.slug === o.slug), FECHA), b = pinta(o, FECHA);
      if (o.plataforma_slug === 'brickwise') { a.minimo = b.minimo = '(libro)'; }
      assert.deepEqual(a, b, `${o.slug}: la tarjeta no cambia`); }
    const tarjetas = Object.fromEntries(ALTAS.map(s => [s, pinta(v1.o.find(o => o.slug === s), FECHA)]));
    informe.tarjetasNuevas = tarjetas;
    informe.tarjetasReleidas = Object.fromEntries(ACT.map(s => [s, pinta(v1.o.find(o => o.slug === s), FECHA)]));
    for (const [s, t] of Object.entries(informe.tarjetasReleidas)) assert.ok(t.minimo && t.espana && t.salida && !t.vencida, `${s}: tarjeta completa y al día`);
    for (const [s, t] of Object.entries(tarjetas)) assert.ok(t.minimo && t.espana && t.salida, `${s}: tarjeta completa`);
    ok(`lector de la web (validarLotePublicoV2) y de la app (adaptarCatalogoV2): aceptan ${NP} plataformas y ${NO} ofertas con ${COL.en_camino} en camino; el lote vale del ${es(LOTE)} al ${es(masDiasF(LOTE, 20))} y caduca al día siguiente; cada tarjeta vale como mínimo hasta el ${es(ULTIMO)}; las tarjetas no releídas no cambian y las ${ACT.length} releídas salen completas y al día`);

    const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-1211-'));
    try {
      const jsPath = path.join(temporal, 'catalogo.js');
      fs.copyFileSync(path.join(ROOT, 'rwadar-site/assets/catalogo-publico-20261022.js'), jsPath);
      const fetchFn = async url => ({ ok: true, json: async () => structuredClone(
        url.includes('catalogo_plataformas_publicas_v2') ? v1.p : url.includes('catalogo_ofertas_publicas_v2') ? v1.o : v1.d) });
      const log = console.log; console.log = () => {};
      try { await sincronizar({ fetchFn, jsPath, csvPath: path.join(temporal, 'rwadar.csv'), hoy: new Date(`${FECHA}T12:00:00Z`),
        versionEsquema: 2, manifiesto: MANIFIESTO_CATALOGO_V2, permitirAmpliacion: true }); } finally { console.log = log; }
      const snap = fichas.leerBloquesCatalogo(fs.readFileSync(jsPath, 'utf8'));
      assert.equal(snap.plataformas.length, NP); assert.equal(snap.ofertas.length, NO); assert.equal(snap.fuera.length, 6);
      assert.ok([...snap.plataformas, ...snap.ofertas].every(x => x.revisionId === NUEVA));
      const csv = fs.readFileSync(path.join(temporal, 'rwadar.csv'), 'utf8').trim().split('\n');
      assert.equal(csv.length, 1 + NP + 6);
      const faltan = NUEVAS_PAGINAS.filter(r => !manifiestoFichas.includes(r));
      if (faltan.length) assert.throws(() => fichas.construirSalidas({ catalogo: snap }), /manifiesto cerrado/i, 'sin ampliar la lista cerrada no se publica');
      const salidas = fichas.construirSalidas({ catalogo: snap, paginasPermitidas: listaDespues });
      // Los índices /ofertas/ y /plataformas/ (06/12) no son fichas: van fuera de la lista cerrada.
      const paginas = [...salidas.keys()].filter(n => /^(ofertas|plataformas|fuera-del-radar)\//.test(n) && !/\/index\.html$/.test(n));
      assert.deepEqual(paginas.sort(), listaDespues.filter(r => /^(ofertas|plataformas|fuera-del-radar)\//.test(r)).sort());
      for (const r of NUEVAS_PAGINAS) {
        assert.ok(salidas.has(r), `${r}: página`);
        assert.ok(salidas.get('sitemap.xml').includes(`/${r.replace(/\.html$/, '')}<`), `${r}: en el sitemap`);
      }
      ok(`sincronizador real con estas vistas: ${NP} plataformas, ${NO} ofertas y 6 descartadas, Mesh incluida (CSV de ${csv.length - 1} filas); ${faltan.length ? `sin añadir las ${faltan.length} páginas nuevas a la lista cerrada las fichas no se generan; ` : ''}con la lista nueva salen ${paginas.length} páginas, las ${NUEVAS_PAGINAS.length} nuevas incluidas y en el sitemap`);

      const worker = (await import('data:text/javascript;base64,' + Buffer.from(construirWorker(path.join(ROOT, 'rwadar-acceso'), { fichas: listaDespues })).toString('base64'))).default;
      for (const r of NUEVAS_PAGINAS) {
        const ruta = '/' + r.replace(/\.html$/, '');
        const res = await worker.fetch(new Request('https://rwadar.app' + ruta), { ASSETS: { fetch: async () => new Response('contenido') } }, { waitUntil() {} });
        assert.equal(res.status, 200, ruta);
      }
      ok(NUEVAS_PAGINAS.length ? `worker con la lista nueva: las ${NUEVAS_PAGINAS.length} fichas nuevas (ofertas y plataformas) se sirven` : 'worker: se construye con la lista de fichas de siempre (no hay páginas nuevas)');
    } finally { fs.rmSync(temporal, { recursive: true, force: true }); }

    if (exportar) {
      fs.mkdirSync(exportar, { recursive: true });
      await sesion(db, null, 'anon');
      const escribe = (nombre, datos) => fs.writeFileSync(path.join(exportar, nombre), JSON.stringify(datos));
      escribe('catalogo_plataformas_publicas_v2.json', v1.p);
      escribe('catalogo_ofertas_publicas_v2.json', v1.o);
      escribe('descartadas-sincronizar.json', await filas(db, DESCARTADAS.replace(' order by f.url', '')));
      escribe('catalogo_publicacion.json', await filas(db, 'select retirado, motivo from public.catalogo_publicacion'));
      // Lo que lee volcar-seed.js (con las plataformas y la región nuevas).
      escribe('categorias.json', await filas(db, 'select * from public.categorias order by orden'));
      escribe('regiones.json', await filas(db, 'select * from public.regiones order by slug'));
      escribe('radar_publico.json', api(await filas(db, 'select * from public.radar_publico')));
      escribe('descartadas-volcar.json', api(await filas(db, `select p.slug, p.nombre, p.etiqueta_descarte, p.motivo_descarte, p.verificada_el,
        coalesce((select json_agg(json_build_object('url', f.url, 'titulo', f.titulo, 'publicada_el', f.publicada_el, 'consultada_el', f.consultada_el))
          from public.fuentes f where f.plataforma_id = p.id), '[]') as fuentes
        from public.plataformas p where p.estado = 'descartada' order by p.slug`)));
      await sesion(db);
      ok(`exportado a ${exportar} lo que leería un visitante después de aplicar`);
    }
  } finally { await db.close(); }
}

await caso('la revisión nueva ya estaba importada como borrador (con sus plataformas)',
  `${PALTAS.length ? bloquePublicoDe(SQL) + '\n' : ''}${fs.readFileSync(path.join(lote, 'catalogo.sql'), 'utf8')}`, false,
  async (db, antes, despues) => {
    assert.equal(JSON.parse(antes.publicacion)[0].revision_id, PREVIA);
    assert.equal(JSON.parse(despues.publicacion)[0].revision_id, NUEVA);
    assert.equal(despues.catalogo, antes.catalogo, 'no duplica filas');
    assert.equal(despues.plataformas, antes.plataformas, 'no duplica ni cambia plataformas');
    ok('si la revisión nueva y sus plataformas ya estaban dentro, el aplicador la aprueba y la publica sin duplicar ni cambiar filas');
    return { publicada: NUEVA };
  });
function bloquePublicoDe(sql) {
  const i = sql.indexOf('do $publico_guarda$'), j = sql.indexOf('end $publico_comprobar$;') + 'end $publico_comprobar$;'.length;
  assert.ok(i > 0 && j > i); return sql.slice(i, j);
}

// ---------------------------------------------------------------- 4 · producción distinta
await caso(`la publicada no es la ${DESDE} (es la 2026-12-02.2, ${REV_264.slice(0, 8)})`, `update rwadar_catalogo.publicacion_v2 set revision_id = '${REV_264}';`, /Publicación distinta/);
await caso('la revisión publicada con otra huella',
  `set session_replication_role = replica; update rwadar_catalogo.revisiones set contenido_sha256 = repeat('0', 64) where id = '${PREVIA}'; set session_replication_role = origin;`,
  /identidad prevista/);
await caso('el catálogo está retirado', 'update public.catalogo_publicacion set retirado = true;', /Catálogo retirado/);
await caso('la revisión destino ya existe con otra huella',
  `set session_replication_role = replica; insert into rwadar_catalogo.revisiones (id, version_esquema, verificado_el, contenido_sha256, origen, plataformas_esperadas, ofertas_esperadas, colecciones_esperadas)
   values ('${NUEVA}', 2, '${FECHA}', repeat('1', 64), 'Revisión de prueba con otra identidad', 32, 32, '{"principales":17,"secundario":13,"en_camino":2}'); set session_replication_role = origin;`,
  /otra identidad/);
{
  const caducado = SQL.replace(TOPE, TOPE.replace(`'${revision.venceTrasEl}'`, "'2026-11-25'"));
  assert.notEqual(caducado, SQL);
  await caso('aplicada después del último día vigente (lote caducado)', null, /Lote caducado/, null, caducado);
}
await caso('una plataforma del radar no está en public.plataformas (catálogo incompleto)',
  `set session_replication_role = replica; update public.plataformas set slug = 'addx-prueba' where slug = 'addx'; set session_replication_role = origin;`,
  /incompleto|null value|no tiene 1\d\d/);
{
  const futura = SQL.replace(`if ${HOY_SQL} < date '${FECHA}' then raise exception 'Revisión futura'`, `if date '2026-12-11' < date '${FECHA}' then raise exception 'Revisión futura'`);
  assert.notEqual(futura, SQL);
  await caso('aplicada antes de su fecha (el 10/12: revisión futura)', null, /Revisión futura/, null, futura);
}
// Las migraciones 48 y 49 (textos base) ya están en producción desde el 10/12 y el 11/12: van en la base.
informe.resultado = 'correcto';
fs.writeFileSync(path.join(DIR, 'pruebas-locales.json'), JSON.stringify(informe, null, 2) + '\n');
console.log(JSON.stringify({ resultado: 'correcto', etiqueta: ETIQUETA, revisionId: NUEVA, sha256: SHA, pruebas: informe.pruebas.length,
  casosDeFallo: informe.casos.filter(c => c.falla).length, lecturaPublica: informe.lecturaPublica }, null, 1));
