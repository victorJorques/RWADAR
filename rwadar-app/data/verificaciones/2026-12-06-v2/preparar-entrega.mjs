// Entrega del catálogo «2026-12-06»: el tercer barrido internacional del 06/12/2026 de la dirección, sobre la 2026-12-04 publicada.
// Orden: «Aquí tienes la actualización de hoy» (con el tercer barrido del 06/12: B3-O31 a B3-O44, plataformas, noticias y
// gráfico; Cartagena 16 de Hausera, exclusión absoluta: si el lote la toca, se aborta).
//   (1) El radar entero, comprobado hoy (comprobar-radar.mjs → radar-contraste-2026-12-06.json, con las lecturas a mano,
//       la web nueva de NexBridge como fuente y los textos con cifras del día de cambios-radar.json).
//   (2) altas.py → altas.json: lo de cada grupo (grupos/*.py): 1 oferta nueva «en camino» (Bondea, Laisvės 59 tramo II),
//       2 de Brickwise releídas hoy, 1 plataforma nueva (OZTokenize) y 3 cambios del radar (NexBridge, Luxivana, Axiology),
//       cada dato leído hoy en su fuente (fuentes/lecturas-*.json, con copia y SHA-256).
// La oferta Cartagena 16 queda idéntica y la primera; la plataforma Hausera, idéntica (en el escaparate solo cambia la fecha
// de comprobación del radar, que se re-comprobó entero hoy, como todas) y la primera del radar en la web y la app (su
// destacada no cambia). Preparación LOCAL, sin red. Reproducible.
//
//   node rwadar-app/data/verificaciones/2026-12-06-v2/preparar-entrega.mjs
//
// El SQL lo hace todo en una transacción con guardas: en public.* solo inserta las plataformas nuevas.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../../../..');
const require = createRequire(import.meta.url);
const { cargarFuentesLocales, construirSqlImportacion } = require('../../../catalogo-publico.js');
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-06', FECHA = '2026-12-06', DESDE = '2026-12-04', HOY = '2026-12-06', FES = '06/12/2026';
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const escribir = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n'); };
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const q = v => v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`;
const base = path.resolve(DIR, `../${DESDE}-v2`);
const plano = t => t.replace(/\s+/g, ' ');
const DIA = 86400000;
const masDias = (f, n) => new Date(Date.parse(f + 'T00:00:00Z') + n * DIA).toISOString().slice(0, 10);

// ---------------------------------------------------------------- partida: la 2026-12-04 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length], [123, 48]);
const NP0 = 123, PROTEGIDA_O = 'hausera-cartagena-16', PROTEGIDA_P = 'hausera';
assert.equal(escaparateBase.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera de la base');

// Lo leído como visitante antes de preparar, con la 2026-12-04 publicada (precondición).
const lp = path.join(DIR, 'lectura-publica');
let lectura = null;
if (fs.existsSync(lp)) {
  const pubO = leer(path.join(lp, 'ofertas-v2.json')), pubP = leer(path.join(lp, 'plataformas-v2.json'));
  assert.ok([...pubO, ...pubP].every(x => x.revision_id === PREVIA), `la publicada leída es la ${PREVIA.slice(0, 8)}`);
  assert.equal(pubO.length, 48); assert.equal(pubP.length, 123);
  for (const o of pubO) assert.deepEqual(o.documentacion, docBase[o.slug], `${o.slug}: documentación publicada = base local`);
  lectura = fs.readFileSync(path.join(lp, 'hora-lectura.txt'), 'utf8').split('\n')[0];
}

// ---------------------------------------------------------------- altas.json y las lecturas de hoy
const A = leer(path.join(DIR, 'altas.json'));
assert.equal(A.fecha, FECHA);
const ARCH_LECT = fs.readdirSync(path.join(DIR, 'fuentes')).filter(n => /^lecturas-.*\.json$/.test(n)).sort();
const L = {}, NO_LEIDAS = [];
for (const n of ARCH_LECT) for (const [id, l] of Object.entries(leer(path.join(DIR, 'fuentes', n)))) {
  assert.ok(!L[id] || L[id].url === l.url, `${id}: id repetido con otra URL`);
  if (l.horaUtc.startsWith(FECHA) && l.http === 200) {
    assert.equal(sha(path.join(DIR, l.archivo)), l.sha256, `${id}: copia con su SHA-256`);
    L[id] = l;
  } else NO_LEIDAS.push({ id, url: l.url, http: l.http, nota: l.nota });
}
const urlLeida = new Map(Object.values(L).map(l => [l.url, l]));
const copiaDe = url => Object.values(L).filter(l => l.url === url).map(l => plano(fs.readFileSync(path.join(DIR, l.archivo), 'utf8'))).join(' ');
const COMPROBACIONES = leer(path.join(ROOT, 'rwadar-app/data/comprobaciones-fuentes.json')).fuentes;
const existentes = new Set(radarBase.plataformas.map(p => p.slug));
const slugsP = A.plataformas.map(p => p.slug);
assert.ok(slugsP.every(s => !existentes.has(s)), 'plataforma que ya estaba en el radar');
assert.equal(new Set(slugsP).size, slugsP.length, 'plataforma nueva repetida');

// ---------------------------------------------------------------- radar
// (1) cambios-radar.json: sustituciones de fuentes que bloquean y su texto ajustado; lecturas a mano.
const CAMBIOS_RADAR = leer(path.join(DIR, 'cambios-radar.json'));
assert.equal(CAMBIOS_RADAR.fecha, FECHA);
assert.deepEqual(Object.keys(CAMBIOS_RADAR.fuentes), [], 'sin cambios de URL');
const radar = structuredClone(radarBase);
for (const [id, s] of Object.entries(CAMBIOS_RADAR.sustituciones || {})) {
  const i = radar.fuentes.findIndex(f => f.id === id); assert.ok(i >= 0, id);
  assert.equal(sha(path.join(DIR, s.lectura.archivo)), s.lectura.sha256, `${s.nueva.id}: copia con su SHA-256`);
  assert.ok(s.lectura.horaUtc.startsWith(FECHA) && s.lectura.http === 200, `${s.nueva.id}: lectura de hoy`);
  assert.deepEqual(COMPROBACIONES[s.nueva.id], s.comprobaciones, `${s.nueva.id}: comprobaciones-fuentes.json`);
  radar.fuentes[i] = { ...s.nueva, primaria: true, consultadaEl: FECHA };
}
for (const id of Object.keys(CAMBIOS_RADAR.retiradas || {})) {
  const i = radar.fuentes.findIndex(f => f.id === id); assert.ok(i >= 0, id); radar.fuentes.splice(i, 1);
}
const CAMBIADAS = new Set();
for (const [slug, c] of Object.entries(CAMBIOS_RADAR.plataformas || {})) {
  assert.notEqual(slug, PROTEGIDA_P, 'Hausera no se toca');
  const p = radar.plataformas.find(x => x.slug === slug); assert.ok(p, slug); Object.assign(p, c); CAMBIADAS.add(slug);
}
const idsRadar = new Set(radar.fuentes.map(f => f.id));
for (const p of radar.plataformas) {
  const usadas = [...['estadoOperativo', 'licenciaRegistro', 'acceso'].flatMap(c => p[c].fuentes), ...p.alertasCriticas.flatMap(a => a.fuentes)];
  assert.ok(usadas.every(id => idsRadar.has(id)), `${p.slug}: usa una fuente que ya no está en el radar`);
}
const CONTRASTE_HOY = leer(path.join(DIR, `radar-contraste-${FECHA}.json`));
assert.equal(CONTRASTE_HOY.fecha, FECHA);
assert.deepEqual([CONTRASTE_HOY.fuentes, CONTRASTE_HOY.correctas, CONTRASTE_HOY.bloqueos.length], [radar.fuentes.length, radar.fuentes.length, 0], 'todas las fuentes del radar, comprobadas hoy');
assert.deepEqual(CONTRASTE_HOY.contraste.map(c => [c.id, c.url]), radar.fuentes.map(f => [f.id, f.url]), 'el contraste de hoy es el de estas fuentes');
radar.verificadoEl = FECHA;
radar.fuentes = radar.fuentes.map(f => ({ ...f, consultadaEl: FECHA }));
const FUENTES_ANTES = radar.fuentes.length;

// (2) fuentes nuevas leídas hoy: de las plataformas nuevas y de los cambios de grupo en plataformas que ya estaban.
const contrasteNuevas = [];
const anadirFuente = (f, comprobaciones) => {
  // El radar ya admite la misma URL con dos id (blocksquare, REGAFI): un id por plataforma. El id sí es único.
  assert.ok(!radar.fuentes.some(x => x.id === f.id), `${f.id}: ya estaba en el radar`);
  const l = urlLeida.get(f.url); assert.ok(l, `${f.id}: sin lectura de hoy`);
  assert.deepEqual(COMPROBACIONES[f.id], comprobaciones, `${f.id}: comprobaciones-fuentes.json`);
  const texto = copiaDe(f.url);
  for (const pat of COMPROBACIONES[f.id]) assert.match(texto, new RegExp(pat, 'i'), `${f.id}: la copia de hoy no dice /${pat}/`);
  contrasteNuevas.push({ id: f.id, url: f.url, horaUtc: l.horaUtc, copia: l.archivo, sha256: l.sha256, comprobaciones: COMPROBACIONES[f.id], ok: true });
  radar.fuentes.push({ ...f, primaria: true, consultadaEl: FECHA });
};
for (const [slug, c] of Object.entries(A.cambiosRadar || {})) {
  assert.notEqual(slug, PROTEGIDA_P, 'Hausera no se toca');
  const p = radar.plataformas.find(x => x.slug === slug); assert.ok(p, `${slug}: cambio de una plataforma que no está`);
  for (const f of c.fuentesNuevas || []) anadirFuente(f, c.comprobaciones[f.id]);
  for (const a of c.alertasNuevas || []) { assert.ok(!p.alertasCriticas.some(x => x.codigo === a.codigo), `${slug}: alerta repetida`); p.alertasCriticas.push(a); }
  Object.assign(p, c.campos || {});
  CAMBIADAS.add(slug);
}
for (const p of A.plataformas) {
  for (const f of p.fuentes) anadirFuente(f, p.comprobaciones[f.id]);
  const usadas = new Set([...['estadoOperativo', 'licenciaRegistro', 'acceso'].flatMap(c => p.radar[c].fuentes), ...p.radar.alertasCriticas.flatMap(a => a.fuentes)]);
  assert.ok([...usadas].every(id => p.fuentes.some(f => f.id === id)), `${p.slug}: fuente sin declarar`);
  radar.plataformas.push({ slug: p.slug, nombre: p.nombre, fechaCanonicaConservada: FECHA, ...p.radar });
}
radar.plataformas.sort((a, b) => (a.slug < b.slug ? -1 : 1));
const idsFinal = new Set(radar.fuentes.map(f => f.id));
for (const p of radar.plataformas) {
  const usadas = [...['estadoOperativo', 'licenciaRegistro', 'acceso'].flatMap(c => p[c].fuentes), ...p.alertasCriticas.flatMap(a => a.fuentes)];
  assert.ok(usadas.every(id => idsFinal.has(id)), `${p.slug}: usa una fuente que no está en el radar`);
}
const nManual = Object.keys(CAMBIOS_RADAR.verificacionesManuales || {}).length, nSust = Object.keys(CAMBIOS_RADAR.sustituciones || {}).length;
radar.alcance = `Revisión editorial de fuentes primarias del ${FES}: las ${FUENTES_ANTES} fuentes del radar se volvieron a consultar sin sesión y siguen diciendo lo que respaldan (${nManual} por lectura a mano y ${nSust} sustituidas por otra fuente primaria); la entrega ${ETIQUETA} añade ${A.plataformas.length} plataformas de la investigación del día y ${contrasteNuevas.length} fuentes leídas el mismo día. No acredita onboarding, oferta abierta ni rentabilidad.`;
assert.ok(radar.alcance.length <= 500, `alcance del radar: ${radar.alcance.length} caracteres`);
const fuentePorId = new Map(radar.fuentes.map(f => [f.id, f]));
const conFuentes = campo => ({ ...campo, fuentes: campo.fuentes.map(id => fuentePorId.get(id)) });

// ---------------------------------------------------------------- ofertas
const { erroresDisponibilidad } = require(path.join(ROOT, 'rwadar-movil/lib/disponibilidad-pais.js'));
const CANONICA = /^(?:M[ií]nimo de inversi[oó]n|Acceso desde Espa[ñn]a|Salida|Reembolso)$/;
const plataformasRadar = new Set(radar.plataformas.map(p => p.slug));
const slugsBase = escaparateBase.ofertas.map(o => o.slug);
const slugsO = A.ofertas.map(x => x.oferta.slug);
assert.ok(slugsO.every(s => !slugsBase.includes(s)), 'oferta nueva que ya estaba publicada');
const ACT = A.actualizaciones, slugsAct = ACT.map(x => x.slug);
// Cada oferta caduca, como tarde, el día que su web da como cierre (02/12/2026). Hoy no se relee ninguna con cierre propio.
const CIERRES = {};
const RET = A.retiradas, slugsRet = RET.map(r => r.slug);
assert.equal(new Set([...slugsAct, ...slugsRet, ...slugsO]).size, slugsAct.length + slugsRet.length + slugsO.length, 'una oferta en dos listas');
for (const s of [...slugsAct, ...slugsRet]) { assert.ok(slugsBase.includes(s), `${s}: no estaba publicada`); assert.notEqual(s, PROTEGIDA_O, 'Cartagena 16 no se toca'); }
for (const r of RET) {
  assert.ok(urlLeida.has(r.url), `${r.slug}: la prueba de la retirada no se leyó hoy`);
  for (const x of r.literales || []) assert.ok(copiaDe(r.url).includes(plano(x)), `${r.slug}: «${x}» no está en la copia`);
}
for (const { oferta: o, documentacion: d } of A.ofertas) {
  assert.ok(plataformasRadar.has(o.plataformaSlug), `${o.slug}: plataforma fuera del radar`);
  assert.equal(o.verificadaEl, FECHA); assert.equal(o.vigenciaDias, 15);
  assert.equal(o.avisos[0].texto, escaparateBase.ofertas[0].avisos[0].texto, `${o.slug}: el primer aviso es el editorial común`);
  for (const u of [o.url, ...o.fuentesActuales, ...d.fuentes]) assert.ok(urlLeida.has(u), `${o.slug}: ${u} no se leyó hoy`);
  const t = d.referencias.filter(r => CANONICA.test(r.etiqueta)).map(r => r.etiqueta);
  assert.equal(t.filter(e => /^M[ií]nimo/.test(e)).length, 1, `${o.slug}: mínimo`);
  assert.equal(t.filter(e => /^Acceso/.test(e)).length, 1, `${o.slug}: acceso`);
  assert.equal(t.filter(e => /^(Salida|Reembolso)$/.test(e)).length, 1, `${o.slug}: salida o reembolso`);
  assert.ok(o.coleccion === 'principales' || o.rentabilidad === null, `${o.slug}: en camino sin rentabilidad`);
  assert.deepEqual(erroresDisponibilidad(d.disponibilidad), [], `${o.slug}: disponibilidad no válida`);
  for (const f of d.disponibilidad.fuentes) {
    assert.ok(urlLeida.has(f.url) && f.consultadaEl === FECHA, `${o.slug}: fuente de disponibilidad no leída hoy`);
    const partes = f.literal.split(/ … | · /).filter(x => x.trim());
    assert.ok(partes.every(x => copiaDe(f.url).includes(plano(x))), `${o.slug}: la cita de disponibilidad no está en la copia`);
  }
}
for (const { slug, oferta: o, documentacion: d } of ACT) {
  assert.equal(o.slug, slug); assert.equal(o.verificadaEl, FECHA); assert.equal(d.revisadaEl, FECHA);
  assert.ok(o.vigenciaDias === 15 || CIERRES[slug] === masDias(FECHA, o.vigenciaDias), `${slug}: 15 días o hasta el cierre de su web`);
  const urls = new Set(JSON.stringify({ o, d }).match(/https?:\/\/[^"\s]+/g));
  for (const u of urls) assert.ok(urlLeida.has(u), `${slug}: ${u} no se leyó hoy`);
  assert.deepEqual(erroresDisponibilidad(d.disponibilidad), [], `${slug}: disponibilidad no válida`);
  for (const f of d.disponibilidad.fuentes) {
    assert.equal(f.consultadaEl, FECHA);
    const partes = f.literal.split(/ … | · /).filter(x => x.trim());
    assert.ok(partes.every(x => copiaDe(f.url).includes(plano(x))), `${slug}: la cita de disponibilidad no está en la copia de hoy (${f.url})`);
  }
  const antes = escaparateBase.ofertas.find(x => x.slug === slug);
  for (const k of ['slug', 'tipo', 'plataformaSlug', 'categoria', 'pais', 'moneda']) assert.deepEqual(o[k], antes[k], `${slug}: ${k} no cambia`);
  // El enlace puede cambiar si el de antes bloquea hoy (ALTERNA): el nuevo, leído hoy (arriba).
  if (o.url !== antes.url) assert.ok(urlLeida.has(o.url) && !urlLeida.has(antes.url), `${slug}: cambia de enlace sin motivo`);
}
for (const [s, d] of Object.entries(docBase)) assert.deepEqual(erroresDisponibilidad(d.disponibilidad), [], `${s}: disponibilidad publicada no válida`);
const CSP = /<style\b|\sstyle\s*=|\son[a-z]+\s*=|<script/i;
assert.ok(!CSP.test(JSON.stringify(A)), 'texto que la compuerta CSP rechazaría');

// ---------------------------------------------------------------- escaparate y manifiesto
// Cartagena 16, la primera (no se toca); después las ofertas nuevas; luego las de antes en su orden, con las releídas hoy
// en su sitio y sin las retiradas.
const escaparate = structuredClone(escaparateBase);
const documentos = structuredClone(docBase);
const porSlug = new Map(ACT.map(x => [x.slug, x]));
escaparate.ofertas = [escaparateBase.ofertas[0], ...A.ofertas.map(x => x.oferta),
  ...escaparateBase.ofertas.slice(1).filter(o => !slugsRet.includes(o.slug)).map(o => porSlug.has(o.slug) ? porSlug.get(o.slug).oferta : o)];
for (const s of slugsRet) delete documentos[s];
for (const x of A.ofertas) documentos[x.oferta.slug] = x.documentacion;
for (const x of ACT) documentos[x.slug] = x.documentacion;
escaparate.plataformas = radar.plataformas.map(p => {
  const antes = escaparateBase.plataformas.find(x => x.slug === p.slug);
  return { slug: p.slug, verificacionLocal: { ...(antes ? antes.verificacionLocal : { conservaFechaCanonica: true }), verificadoEl: FECHA,
    estadoOperativo: conFuentes(p.estadoOperativo), licenciaRegistro: conFuentes(p.licenciaRegistro), acceso: conFuentes(p.acceso),
    alertasCriticas: p.alertasCriticas.map(conFuentes) } };
});
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
const ULTIMO = escaparate.ofertas.map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
// Al menos 15 días por delante, salvo las que cierran antes según su web (CIERRES, la CONDA devolo de la 2026-12-02.2 y Kioicho
// de la 2026-12-03).
const CIERRE_BASE = { 'conda-devolo-bono-2026': '2026-12-10', 'mufg-realty-token-kioicho': '2026-12-08' };
for (const o of escaparate.ofertas) {
  const hasta = masDias(o.verificadaEl, o.vigenciaDias), cierre = CIERRES[o.slug] || CIERRE_BASE[o.slug];
  assert.ok(cierre ? hasta === cierre : hasta >= '2026-12-16', `${o.slug}: vale hasta el ${hasta}`);
}
assert.ok(ULTIMO > FECHA, 'ninguna ficha caduca hoy');
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}): investigación del día sobre la entrega ${DESDE}: ` +
  `${A.ofertas.length} ofertas y ${A.plataformas.length} plataformas nuevas, ${ACT.length} ofertas releídas ese día y ${RET.length} retiradas; Cartagena 16 y Hausera, sin cambios; las demás conservan su fecha de comprobación.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal, verificadoEl: FECHA,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json`,
  nota: `Lote del ${FES} (entrega ${ETIQUETA}): ${escaparate.ofertas.length} fichas (${colecciones.principales} principales, ` +
    `${colecciones.secundario} de reventa y ${colecciones.en_camino} en camino) y ${radar.plataformas.length} plataformas.` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json`, plataformas: radar.plataformas.length, fuentesPrimarias: radar.fuentes.length, verificadoEl: FECHA };
const manifiesto = { version_esquema: 2, plataformas_esperadas: radar.plataformas.length, ofertas_esperadas: escaparate.ofertas.length, colecciones_esperadas: colecciones };
const sinFechas = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'verificadoEl' || k === 'consultadaEl' ? undefined : v));
{ // Lo protegido, idéntico; lo demás que no cambia, igual.
  assert.equal(escaparate.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera');
  assert.deepEqual(escaparate.ofertas[0], escaparateBase.ofertas[0], 'Cartagena 16, idéntica');
  assert.deepEqual(documentos[PROTEGIDA_O], docBase[PROTEGIDA_O], 'documentación de Cartagena 16, idéntica');
  assert.deepEqual(radar.plataformas.find(p => p.slug === PROTEGIDA_P), radarBase.plataformas.find(p => p.slug === PROTEGIDA_P), 'Hausera en el radar, idéntica');
  assert.deepEqual(sinFechas(escaparate.plataformas.find(p => p.slug === PROTEGIDA_P)), sinFechas(escaparateBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera, idéntica salvo la fecha de comprobación del radar');
  for (const o of escaparateBase.ofertas) if (!slugsAct.includes(o.slug) && !slugsRet.includes(o.slug)) {
    assert.deepEqual(escaparate.ofertas.find(x => x.slug === o.slug), o, `${o.slug}: igual`);
    assert.deepEqual(documentos[o.slug], docBase[o.slug], `${o.slug}: documentación igual`);
  }
  for (const s of slugsRet) assert.ok(!escaparate.ofertas.some(o => o.slug === s) && !documentos[s], `${s}: retirada`);
  for (const p of escaparateBase.plataformas) {
    const n = escaparate.plataformas.find(x => x.slug === p.slug);
    if (!CAMBIADAS.has(p.slug)) assert.deepEqual(sinFechas(n), sinFechas(p), `${p.slug}: igual salvo las fechas`);
    assert.equal(n.verificacionLocal.verificadoEl, FECHA);
  }
  for (const p of radarBase.plataformas) if (!CAMBIADAS.has(p.slug)) assert.deepEqual(radar.plataformas.find(x => x.slug === p.slug), p, `${p.slug}: radar igual`);
  assert.ok(radar.fuentes.every(f => f.consultadaEl === FECHA), 'todas las fuentes, consultadas hoy');
}
escribir(path.join(DIR, 'radar-canonico-26.json'), radar);
escribir(path.join(DIR, 'escaparate-publicacion.json'), escaparate);
escribir(path.join(DIR, 'documentacion-ofertas.json'), documentos);
escribir(path.join(DIR, 'manifiesto-catalogo.json'), manifiesto);
escribir(path.join(DIR, `radar-contraste-altas-${ETIQUETA}.json`), { fecha: FECHA, fuentesNuevas: contrasteNuevas.length, correctas: contrasteNuevas.length, contraste: contrasteNuevas,
  nota: `Las ${FUENTES_ANTES} fuentes de antes se comprobaron hoy: radar-contraste-${FECHA}.json (comprobar-radar.mjs y cambios-radar.json).` });

// ---------------------------------------------------------------- SQL
const nueva = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: ETIQUETA, versionEsquema: 2 }));
assert.notEqual(nueva.revisionId, PREVIA);
assert.equal(nueva.fecha, FECHA);
const destino = path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${ETIQUETA}-v2`);
escribir(path.join(destino, 'catalogo.sql'), nueva.sql);
const guarda = `do $guarda$
declare actual uuid; retirada boolean;
begin
  select revision_id into actual from rwadar_catalogo.publicacion_v2 where unica for update;
  if actual is null or actual not in ('${PREVIA}'::uuid, '${nueva.revisionId}'::uuid) then
    raise exception 'Publicación distinta de la revisión anterior prevista: %. No aplicar este lote.', actual;
  end if;
  if actual = '${PREVIA}'::uuid and not exists (select 1 from rwadar_catalogo.revisiones where id = '${PREVIA}'::uuid
    and contenido_sha256 = '${HASH_PREVIA}' and estado = 'aprobada') then
    raise exception 'La revisión publicada no tiene la identidad prevista o no está aprobada. No aplicar este lote.';
  end if;
  select retirado into retirada from public.catalogo_publicacion where unica for update;
  if retirada is distinct from false then
    raise exception 'Catálogo retirado o control ausente: este lote no autoriza reactivarlo.';
  end if;
  if current_date < date '${HOY}' then raise exception 'Revisión futura'; end if;
  if current_date > date '${ULTIMO}' then
    raise exception 'Lote caducado: sus fichas valían hasta el ${ULTIMO.split('-').reverse().join('/')}. No aplicar este lote.';
  end if;
  if exists (select 1 from rwadar_catalogo.revisiones where id = '${nueva.revisionId}'::uuid
    and (contenido_sha256 <> '${nueva.hash}' or estado = 'retirada')) then
    raise exception 'La revisión destino existe con otra identidad o está retirada';
  end if;
end $guarda$;
`;
// public.regiones y public.plataformas: solo filas nuevas, con «on conflict do nothing»; si la fila ya existe, tiene que
// ser exactamente la de este lote (repetir el lote no cambia nada) y el resto del radar, como estaba.
const RS = A.regiones || [];
assert.ok(A.plataformas.every(p => p.publica.region_slug && p.publica.cadenas), 'región y cadenas en cada plataforma');
const COLS = ['slug', 'nombre', 'estado', 'categoria_slug', 'region_slug', 'actor', 'acceso', 'ticket', 'cadenas', 'web', 'aval', 'nota'];
const fila = p => ({ slug: p.slug, nombre: p.nombre, estado: 'en_radar', ...p.publica });
const comoEsperada = p => COLS.map(c => fila(p)[c] === null ? `p.${c} is null` : `p.${c}::text = ${q(fila(p)[c])}`).join(' and ');
const insertP = p => `insert into public.plataformas (${COLS.join(',')},verificada_el) values (${COLS.map(c => c === 'estado' ? `'en_radar'::rwa_estado`
  : c === 'actor' ? `${q(fila(p)[c])}::rwa_actor` : c === 'acceso' ? `${q(fila(p)[c])}::rwa_acceso` : c === 'ticket' ? `${q(fila(p)[c])}::rwa_ticket` : q(fila(p)[c])).join(',')},'${FECHA}'::date) on conflict (slug) do nothing;`;
const bloquePublico = !A.plataformas.length ? '' : `-- public.plataformas: las ${A.plataformas.length} plataformas nuevas del radar
-- (${slugsP.join(', ')}). Solo filas nuevas; ninguna fila existente cambia. Insertar una plataforma no crea cambios de
-- estado ni avisos (los disparadores son de update de estado).
do $publico_guarda$
begin
  if (select count(*) from public.plataformas where estado = 'en_radar') <> ${NP0} and
     (select count(*) from public.plataformas where estado = 'en_radar') <> ${NP0 + A.plataformas.length} then
    raise exception 'El radar no tiene ${NP0} plataformas (ni las ${NP0 + A.plataformas.length} de este lote): no aplicar.';
  end if;
  if (select count(*) from public.plataformas where estado = 'descartada') <> 5 then
    raise exception 'Tiene que haber 5 plataformas descartadas: no aplicar.';
  end if;
${A.plataformas.map(p => `  if exists (select 1 from public.plataformas p where p.slug = ${q(p.slug)} and not (${comoEsperada(p)})) then
    raise exception 'La plataforma ${p.slug} ya existe con otros datos: no aplicar.';
  end if;`).join('\n')}
${RS.map(R => `  if exists (select 1 from public.regiones where slug = ${q(R.slug)} and nombre <> ${q(R.nombre)}) then
    raise exception 'La región ${R.slug} ya existe con otro nombre: no aplicar.';
  end if;`).join('\n')}
end $publico_guarda$;
${RS.map(R => `insert into public.regiones (slug,nombre) values (${q(R.slug)},${q(R.nombre)}) on conflict (slug) do nothing;`).join('\n')}
${A.plataformas.map(insertP).join('\n')}
do $publico_comprobar$
begin
${A.plataformas.map(p => `  if not exists (select 1 from public.plataformas p where p.slug = ${q(p.slug)} and ${comoEsperada(p)}) then
    raise exception 'La plataforma ${p.slug} no quedó como se esperaba.';
  end if;`).join('\n')}
  if (select count(*) from public.plataformas where estado = 'en_radar') <> ${NP0 + A.plataformas.length}
    or (select count(*) from public.plataformas where estado = 'descartada') <> 5 then
    raise exception 'Cuentas del radar inesperadas tras las altas.';
  end if;
end $publico_comprobar$;
`;
const cuentaEn = (tabla, slugs, join) => !slugs.length ? '' : join
  ? `\n    or (select count(*) from rwadar_catalogo.plataformas c join public.plataformas p on p.id = c.plataforma_id
      where c.revision_id = v and p.slug in (${slugs.map(q).join(', ')})) <> ${slugs.length}`
  : `\n    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug in (${slugs.map(q).join(', ')})) <> ${slugs.length}`;
const resumenRef = `${A.ofertas.length} ofertas y ${A.plataformas.length} plataformas nuevas, ${ACT.length} ofertas releídas y ${RET.length} retiradas`;
const aprobar = `do $aprobar$
declare v uuid := '${nueva.revisionId}';
begin
  if (select count(*) from rwadar_catalogo.plataformas where revision_id = v) <> ${escaparate.plataformas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v) <> ${escaparate.ofertas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'principales') <> ${colecciones.principales}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'secundario') <> ${colecciones.secundario}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'en_camino') <> ${colecciones.en_camino}${cuentaEn('plataformas', slugsP, true)}${cuentaEn('ofertas', slugsO, false)}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug = '${PROTEGIDA_O}') <> 1 then
    raise exception 'Catálogo incompleto: se conserva el lote anterior';
  end if;
  update rwadar_catalogo.revisiones set estado = 'aprobada', aprobada_el = now(),
    aprobada_referencia = 'Entrega ${ETIQUETA}: investigación del ${FES} (${resumenRef}), comprobadas en su fuente ese día. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Puesta al día pedida por el responsable del proyecto el ${FES}.'
    where id = v and estado = 'borrador';
  if not exists (select 1 from rwadar_catalogo.revision_publicable_v2 where id = v) then
    raise exception 'Entrega no publicable: se deshace la transacción completa';
  end if;
  if (select revision_id from rwadar_catalogo.publicacion_v2 where unica) is distinct from v then
    raise exception 'La revisión nueva no quedó publicada: se deshace la transacción completa';
  end if;
end $aprobar$;
`;
const archivo = path.join(destino, 'aplicar-y-aprobar.sql');
escribir(archivo,
  `-- Entrega ${ETIQUETA} (preparada el ${FES}) sobre la revisión ${DESDE} (${PREVIA}). Ciclo pedido y autorizado por el responsable del proyecto.\n` +
  `-- ${resumenRef}; Cartagena 16 y Hausera sin cambios. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}).\n` +
  `-- Generado por rwadar-app/data/verificaciones/${ETIQUETA}-v2/preparar-entrega.mjs; revisar antes de aplicar.\n` +
  nueva.sql.replace('-- El lote entra como BORRADOR. Este fichero nunca lo aprueba ni lo publica.',
    '-- Este aplicador importa y aprueba al final, únicamente si pasan todas las guardas.')
    .replace('begin;', () => 'begin isolation level serializable;\n' + guarda + bloquePublico)
    .replace(/commit;\n$/, () => aprobar + 'commit;\n'));
{
  const sql = fs.readFileSync(archivo, 'utf8');
  const publicas = [...sql.matchAll(/^\s*(insert\s+into|update|delete\s+from)\s+public\.(\w+)/gim)].map(m => `${m[1].toLowerCase()} ${m[2]}`);
  assert.deepEqual([...new Set(publicas)].sort(), [...(RS.length ? ['insert into regiones'] : []), ...(A.plataformas.length ? ['insert into plataformas'] : [])].sort(), 'en public.* solo se insertan las regiones y plataformas nuevas');
  assert.equal(publicas.filter(x => x === 'insert into plataformas').length, A.plataformas.length);
  assert.equal(publicas.filter(x => x === 'insert into regiones').length, RS.length);
  assert.doesNotMatch(sql, /^\s*(?:truncate|alter|drop|grant|revoke|create)\b/im, 'sin DDL ni permisos');
  assert.doesNotMatch(sql.split('\n').slice(0, 3).join('\n'), /V[ií]ctor/, 'cabecera sin nombres de personas');
}
escribir(path.join(destino, 'revision.json'), { versionEsquema: 2, revisionId: nueva.revisionId, hash: nueva.hash,
  revisionAnterior: PREVIA, hashRevisionAnterior: HASH_PREVIA, revisionAnteriorComprobadaEnRemoto: true,
  lecturaPublica: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/lectura-publica/`, etiqueta: ETIQUETA, fechaRadar: FECHA,
  revisionDocumental: HOY, plataformas: escaparate.plataformas.length, ofertas: escaparate.ofertas.length, colecciones,
  vigenciaDias: radar.vigenciaDias, venceTrasEl: ULTIMO, nuevasAltas: A.ofertas.length, ofertasAltas: slugsO, plataformasAltas: slugsP, ofertasReleidas: slugsAct,
  retiradas: RET.length, ofertasRetiradas: slugsRet, tablasPublicas: A.plataformas.length ? ['public.plataformas', ...(RS.length ? ['public.regiones'] : [])] : [],
  estado: 'borrador', aplicadoEnRemoto: false, publicacionWeb: false });
escribir(path.join(DIR, `contraste-${ETIQUETA}.json`), { tipo: 'altas', fecha: FECHA, etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: nueva.revisionId,
  decision: 'Orden de la dirección del 06/12/2026: «Aquí tienes la actualización de hoy», con su tercer barrido internacional; Cartagena 16 de Hausera, exclusión absoluta (si el lote la toca, se aborta). Entra lo del barrido que pasa sus fuentes primarias leídas hoy, sin rellenar datos desconocidos; se releen las ofertas de Brickwise cuyas cifras se movieron según el vigía; el radar se comprueba entero. Cartagena 16 queda idéntica y la primera; Hausera, idéntica.',
  archivos: Object.fromEntries(['altas.json', `radar-contraste-${FECHA}.json`, 'cambios-radar.json', ...ARCH_LECT.map(n => `fuentes/${n}`)].map(n => [n, sha(path.join(DIR, n))])),
  altas: { regiones: RS, plataformas: slugsP, ofertas: slugsO }, actualizaciones: slugsAct, retiradas: RET, cambiosRadar: [...CAMBIADAS],
  lecturasNoValidas: NO_LEIDAS, colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, fuentesRadar: radar.fuentes.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  altas: slugsO, plataformasNuevas: slugsP, releidas: slugsAct.length, retiradas: slugsRet, cambiosRadar: [...CAMBIADAS], lecturaPublica: lectura ? 'comprobada' : 'pendiente' }));
