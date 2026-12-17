// Entrega del catálogo «2026-12-17» (sobre la 2026-12-16.3 publicada, 2525cfac), con la investigación V2 del 17/12/2026.
// Entran 3 plataformas en el radar (CCB Asia · Ensemble TX, WAVIST y Binaryx) y 3 ofertas (TOHKN US Public Markets, STAC y
// HLSCOPE de Securitize); se releen 6 fichas publicadas (las tres de Spiko, IROXX, HINC y Kraken xStocks, releidas/*.py). El radar
// se comprueba entero hoy (371 fuentes, cambios-radar.py): cifras del día y los textos de Hausera (ya no nombra Cartagena 16,
// retirada del catálogo el 17/12/2026 por orden de la dirección), Norvault y Polymesh. Preparación LOCAL, sin red.
//
//   python3 grupos/plataformas/propuestas.py && python3 cambios-radar.py && python3 ofertas.py && python3 montar-altas.py && python3 altas.py && node preparar-entrega.mjs
//
// El SQL lo hace todo en una transacción con guardas: en public.* no escribe nada.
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
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-17', FECHA = '2026-12-17', DESDE = '2026-12-16.3', HOY = '2026-12-17', FES = '17/12/2026';
// «Hoy» en la guarda: el día de España, como la base desde la migración 45 (aplicada el 08/12/2026), la web y la app.
const HOY_SQL = "(now() at time zone 'Europe/Madrid')::date";
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const escribir = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n'); };
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const q = v => v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`;
const base = path.resolve(DIR, `../${DESDE}-v2`);
const plano = t => t.replace(/\s+/g, ' ');
const DIA = 86400000;
const masDias = (f, n) => new Date(Date.parse(f + 'T00:00:00Z') + n * DIA).toISOString().slice(0, 10);

// ---------------------------------------------------------------- partida: la 2026-12-16.3 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
assert.equal(PREVIA, '2525cfac-128d-8ef0-d1ad-205aaecb5f21', 'la partida es la 2026-12-16.3 publicada');
assert.equal(HASH_PREVIA, '2525cfac128d8ef0d1ad205aaecb5f21bf12a7fd21e7c867004dd0335469505a', 'con su huella');
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length, radarBase.fuentes.length], [171, 76, 371]);
const NO0 = 76, COL0 = { principales: 48, secundario: 25, en_camino: 3 };
// Cartagena 16 salió del catálogo el 17/12/2026 (entrega 2026-12-16.3) y no vuelve: la guarda de aprobar lo exige.
const NP0 = 171, RETIRADA = 'hausera-cartagena-16';
assert.ok(!escaparateBase.ofertas.some(o => o.slug === RETIRADA), 'Cartagena 16 ya no está en la base');

// Lo leído como visitante antes de preparar, con la 2026-12-16.3 publicada (precondición).
const lp = path.join(DIR, 'lectura-publica');
let lectura = null;
if (fs.existsSync(lp)) {
  const pubO = leer(path.join(lp, 'ofertas-v2.json')), pubP = leer(path.join(lp, 'plataformas-v2.json'));
  assert.ok([...pubO, ...pubP].every(x => x.revision_id === PREVIA), `la publicada leída es la ${PREVIA.slice(0, 8)}`);
  assert.equal(pubO.length, NO0); assert.equal(pubP.length, NP0);
  for (const o of pubO) {
    assert.deepEqual(o.documentacion, docBase[o.slug], `${o.slug}: documentación publicada = base local`);
    const b = escaparateBase.ofertas.find(x => x.slug === o.slug);
    assert.deepEqual([o.verificada_el, o.vigencia_dias, o.coleccion], [b.verificadaEl, b.vigenciaDias, b.coleccion], `${o.slug}: fecha, vigencia y colección publicadas = base local`);
  }
  for (const p of pubP) {
    const b = radarBase.plataformas.find(x => x.slug === p.slug); assert.ok(b, `${p.slug}: en el radar local`);
    for (const c of ['estadoOperativo', 'licenciaRegistro', 'acceso']) assert.deepEqual([p.verificacion_local[c].estado, p.verificacion_local[c].detalle], [b[c].estado, b[c].detalle], `${p.slug}: ${c} publicado = base local`);
    const alertas = l => l.map(a => `${a.codigo} · ${a.detalle}`).sort();
    assert.deepEqual(alertas(p.verificacion_local.alertasCriticas), alertas(b.alertasCriticas), `${p.slug}: alertas publicadas = base local`);
  }
  lectura = fs.readFileSync(path.join(lp, 'hora-lectura.txt'), 'utf8').split('\n')[0];
}

// ---------------------------------------------------------------- altas.json y las lecturas de hoy
const A = leer(path.join(DIR, 'altas.json'));
assert.equal(A.fecha, FECHA);
const ARCH_LECT = fs.readdirSync(path.join(DIR, 'fuentes')).filter(n => /^lecturas-.*\.json$/.test(n)).sort();
const L = {}, NO_LEIDAS = [], SIN_COPIA = [];
for (const n of ARCH_LECT) for (const [id, l] of Object.entries(leer(path.join(DIR, 'fuentes', n)))) {
  assert.ok(!L[id] || L[id].url === l.url, `${id}: id repetido con otra URL`);
  // Lecturas de los investigadores sin copia en Git (candidatas en vigilancia): constan con su SHA-256, pero no se citan.
  if (String(l.horaUtc).startsWith(FECHA) && l.http === 200 && l.archivo === null && l.grupo) { SIN_COPIA.push(id); continue; }
  if (String(l.horaUtc).startsWith(FECHA) && l.http === 200 && l.archivo) {
    assert.equal(sha(path.join(DIR, l.archivo)), l.sha256, `${id}: copia con su SHA-256`);
    L[id] = l;
  } else NO_LEIDAS.push({ id, url: l.url, http: l.http, nota: l.nota });
}
const urlLeida = new Map(Object.values(L).map(l => [l.url, l]));
const copiaDe = url => Object.values(L).filter(l => l.url === url && !/\.(pdf|bin)$/.test(l.archivo)).map(l => plano(fs.readFileSync(path.join(DIR, l.archivo), 'utf8'))).join(' ');
const COMPROBACIONES = leer(path.join(ROOT, 'rwadar-app/data/comprobaciones-fuentes.json')).fuentes;
const existentes = new Set(radarBase.plataformas.map(p => p.slug));
const slugsP = A.plataformas.map(p => p.slug);
assert.equal(new Set(slugsP).size, slugsP.length, 'plataforma nueva repetida');
assert.ok(slugsP.every(s => !existentes.has(s)), 'plataforma que ya estaba en el radar');

// ---------------------------------------------------------------- radar
// (1) cambios-radar.json: los textos con cifras del día, las fuentes que salen y las lecturas a mano de lo que la captura
// no confirma. Si no trae nada y no hay plataformas nuevas, el radar no cambia (entrega documental).
const CAMBIOS_RADAR = leer(path.join(DIR, 'cambios-radar.json'));
assert.equal(CAMBIOS_RADAR.fecha, FECHA);
assert.deepEqual(Object.keys(CAMBIOS_RADAR.fuentes || {}), [], 'sin cambios de URL sueltos');
// Hoy no sale ninguna plataforma ni ninguna fuente del radar.
const FUENTES_RETIRADAS = Object.keys(CAMBIOS_RADAR.retiradas || {}).sort();
assert.deepEqual(FUENTES_RETIRADAS, []);
for (const [id, r] of Object.entries(CAMBIOS_RADAR.retiradas)) {
  assert.ok([403, 404].includes(r.lectura.http) && r.lectura.horaUtc.startsWith(FECHA), `${id}: la lectura que no se dejó hacer es de hoy`);
  assert.equal(sha(path.join(DIR, r.lectura.archivo)), r.lectura.sha256, `${id}: copia de la lectura bloqueada con su SHA-256`);
}
assert.deepEqual(Object.keys(CAMBIOS_RADAR.sustituciones || {}), [], 'no se sustituye ninguna fuente');
// Fuentes nuevas de plataformas que ya estaban (si la investigación del día las trae): solo si el radar se comprueba entero.
const FUENTES_NUEVAS = CAMBIOS_RADAR.fuentesNuevas || [];
for (const c of CAMBIOS_RADAR.comprobacionesCambiadas || []) {
  assert.deepEqual(COMPROBACIONES[c.id], c.ahora, `${c.id}: comprobaciones-fuentes.json no lleva lo apuntado en cambios-radar.json`);
  assert.notDeepEqual(c.antes, c.ahora, `${c.id}: apuntada como cambiada y es igual`);
}
assert.deepEqual(A.cambiosRadar || {}, {}, 'los textos del radar que cambian van en cambios-radar.json');
const RADAR_CAMBIA = slugsP.length > 0 || FUENTES_RETIRADAS.length > 0 || FUENTES_NUEVAS.length > 0 || Object.keys(CAMBIOS_RADAR.plataformas || {}).length > 0;
const radar = structuredClone(radarBase);
radar.fuentes = radar.fuentes.filter(f => !FUENTES_RETIRADAS.includes(f.id));
assert.equal(radar.fuentes.length, radarBase.fuentes.length - FUENTES_RETIRADAS.length);
const CAMBIADAS = new Set();
for (const [slug, c] of Object.entries(CAMBIOS_RADAR.plataformas || {})) {
  const p = radar.plataformas.find(x => x.slug === slug); assert.ok(p, slug);
  assert.ok(Object.keys(c).every(k => ['estadoOperativo', 'licenciaRegistro', 'acceso', 'alertasCriticas'].includes(k)), `${slug}: solo cambian los textos de la verificación`);
  Object.assign(p, c); CAMBIADAS.add(slug);
  assert.notDeepEqual(p, radarBase.plataformas.find(x => x.slug === slug), `${slug}: está en cambios-radar.json y no cambia`);
  // Solo lo que se lee: los ids de fuente («hausera-oportunidades») no son texto publicado.
  const leido = [...['estadoOperativo', 'licenciaRegistro', 'acceso'].filter(k => c[k]).map(k => c[k].detalle), ...(c.alertasCriticas || []).map(a => a.detalle)].join(' ');
  assert.doesNotMatch(leido, /oportunidad|garantiz|invierte|invertir en/i, `${slug}: texto que cambia`);
}
const usadasPor = p => [...['estadoOperativo', 'licenciaRegistro', 'acceso'].flatMap(c => p[c].fuentes), ...p.alertasCriticas.flatMap(a => a.fuentes)];
const FUENTES_ANTES = radar.fuentes.length;
const contrasteNuevas = [];
let nManual = 0;
if (RADAR_CAMBIA) {
  // El radar cambia: cada fuente tiene que estar consultada hoy (contrato del catálogo): comprobar-radar.mjs con la captura de hoy.
  const CONTRASTE_HOY = leer(path.join(DIR, `radar-contraste-${FECHA}.json`));
  assert.equal(CONTRASTE_HOY.fecha, FECHA);
  for (const n of FUENTES_NUEVAS) {
    assert.ok(existentes.has(n.plataforma), `${n.fuente.id}: fuente nueva de una plataforma que no estaba`);
    assert.ok(!radar.fuentes.some(x => x.id === n.fuente.id), `${n.fuente.id}: ya estaba en el radar`);
    assert.deepEqual(Object.keys(n.fuente).sort(), ['id', 'tipo', 'titulo', 'url']);
    const l = urlLeida.get(n.fuente.url); assert.ok(l, `${n.fuente.id}: sin lectura de hoy`);
    assert.deepEqual([l.archivo, l.sha256], [n.lectura.archivo, n.lectura.sha256], `${n.fuente.id}: la lectura apuntada`);
    assert.deepEqual(COMPROBACIONES[n.fuente.id], n.comprobaciones, `${n.fuente.id}: comprobaciones-fuentes.json`);
    assert.ok(usadasPor(radar.plataformas.find(p => p.slug === n.plataforma)).includes(n.fuente.id), `${n.fuente.id}: su plataforma no la cita`);
    radar.fuentes.push({ ...n.fuente, primaria: true, consultadaEl: FECHA });
  }
  // El contraste de hoy: las 360 fuentes del radar publicado, leídas esta mañana, y las 4 nuevas de EX.IO y OSL.
  const CONTRASTE_QUEDAN = CONTRASTE_HOY.contraste.filter(c => !FUENTES_RETIRADAS.includes(c.id));
  assert.deepEqual(CONTRASTE_HOY.contraste.filter(c => c.ok !== true).map(c => c.id), [], 'no falla ninguna');
  // comprobar-radar.mjs ya contrasta el radar sin las fuentes que salen y con las nuevas (cambios-radar.json).
  assert.ok(FUENTES_RETIRADAS.every(id => !CONTRASTE_HOY.contraste.some(c => c.id === id)), 'las que salen no se contrastan');
  assert.deepEqual([CONTRASTE_HOY.fuentes, CONTRASTE_HOY.correctas, CONTRASTE_HOY.bloqueos.length], [radar.fuentes.length, radar.fuentes.length, 0], 'todas las fuentes del radar, comprobadas hoy');
  assert.deepEqual(CONTRASTE_QUEDAN.map(c => [c.id, c.url]), radar.fuentes.map(f => [f.id, f.url]), 'el contraste de hoy es el de estas fuentes');
  assert.ok(CONTRASTE_QUEDAN.every(c => c.ok === true && String(c.capturadoEl || '').startsWith(FECHA)), 'cada fuente, con su lectura de hoy');
  nManual = CONTRASTE_QUEDAN.filter(c => c.manual).length;
  radar.verificadoEl = FECHA;
  radar.fuentes = radar.fuentes.map(f => ({ ...f, consultadaEl: FECHA }));
  // (2) las fuentes de las plataformas nuevas, leídas hoy (copia, hora y SHA-256), con sus comprobaciones.
  const anadirFuente = (f, comprobaciones) => {
    assert.ok(!radar.fuentes.some(x => x.id === f.id), `${f.id}: ya estaba en el radar`);
    const l = urlLeida.get(f.url); assert.ok(l, `${f.id}: sin lectura de hoy`);
    assert.deepEqual(COMPROBACIONES[f.id], comprobaciones, `${f.id}: comprobaciones-fuentes.json`);
    const texto = copiaDe(f.url);
    for (const pat of COMPROBACIONES[f.id]) assert.match(texto, new RegExp(pat, 'i'), `${f.id}: la copia de hoy no dice /${pat}/`);
    contrasteNuevas.push({ id: f.id, url: f.url, horaUtc: l.horaUtc, copia: l.archivo, sha256: l.sha256, comprobaciones: COMPROBACIONES[f.id], ok: true });
    assert.deepEqual(Object.keys(f).sort(), ['consultadaEl', 'id', 'primaria', 'tipo', 'titulo', 'url']);
    radar.fuentes.push({ ...f, primaria: true, consultadaEl: FECHA });
  };
  for (const p of A.plataformas) {
    for (const f of p.fuentes) anadirFuente(f, p.comprobaciones[f.id]);
    // Una fuente puede valer para dos plataformas nuevas (el 10/12, las notas de la OJK para GORO y GOIDR): la declara la primera.
    const usadas = new Set(usadasPor(p.radar));
    for (const id of p.fuentesCompartidas || []) assert.ok(radar.fuentes.some(x => x.id === id) && !p.fuentes.some(f => f.id === id), `${p.slug}: ${id} compartida, declarada antes`);
    assert.deepEqual([...usadas].sort(), [...p.fuentes.map(f => f.id), ...(p.fuentesCompartidas || [])].sort(), `${p.slug}: cada fuente declarada, citada`);
    // Los patrones de las comprobaciones son literales de la fuente (no se publican): se mira lo que se publica.
    assert.doesNotMatch(JSON.stringify({ ...p, comprobaciones: undefined }), /oportunidad|garantiz|invierte|invertir en/i, `${p.slug}: texto del radar`);
    radar.plataformas.push({ slug: p.slug, nombre: p.nombre, fechaCanonicaConservada: FECHA, ...p.radar });
  }
  radar.plataformas.sort((a, b) => (a.slug < b.slug ? -1 : 1));
  assert.deepEqual([A.plataformas.length, contrasteNuevas.length], [3, A.plataformas.reduce((n, p) => n + p.fuentes.length, 0)], 'entran 3 plataformas, con sus fuentes leídas hoy');
  assert.deepEqual(FUENTES_NUEVAS, [], 'hoy no entra ninguna fuente en plataformas que ya estaban');
  // Hausera: el título de la fuente de su documento de emisión ya no nombra Cartagena 16 (retirada del catálogo): misma URL y mismo documento.
  const fC16 = radar.fuentes.find(f => f.id === 'hausera-c16-emision');
  assert.equal(fC16.titulo, 'Hausera · documento de emisión de Cartagena 16');
  fC16.titulo = 'Hausera · documento de emisión de su proyecto en preventa';
  radar.alcance = `Revisión editorial de fuentes primarias del ${FES}: las ${FUENTES_ANTES} fuentes del radar se consultaron sin sesión ese día y seguían diciendo lo que respaldan (${nManual} por lectura a mano); entran ${A.plataformas.length} plataformas con ${contrasteNuevas.length} fuentes. No acredita onboarding, oferta abierta ni rentabilidad.`;
  assert.ok(radar.alcance.length <= 500, `alcance del radar: ${radar.alcance.length} caracteres`);
} else assert.deepEqual(radar, radarBase, 'entrega documental: el radar, idéntico');
const idsRadar = new Set(radar.fuentes.map(f => f.id));
assert.equal(idsRadar.size, radar.fuentes.length, 'ids de fuente únicos');
for (const p of radar.plataformas) assert.ok(usadasPor(p).every(id => idsRadar.has(id)), `${p.slug}: usa una fuente que no está en el radar`);
const sinCitar = r => r.fuentes.filter(f => !r.plataformas.some(p => usadasPor(p).includes(f.id))).map(f => f.id);
assert.deepEqual(sinCitar(radar), sinCitar(radarBase), 'ninguna fuente más queda sin plataforma que la cite');
assert.equal(radar.vigenciaDias, 20);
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
// Las releídas que hoy pasan de «en camino» a principales (abre su plazo de solicitud), con lo único que cambia de identidad.
const PASA_A_PRINCIPALES = {};
const ESPERADAS = ['kraken-xstocks', 'securitize-hinc', 'spiko-letras-del-tesoro-dolar', 'spiko-letras-del-tesoro-euro', 'spiko-smart-cash-dolar', 'superstate-invesco-iroxx'];
assert.deepEqual([...slugsAct].sort(), ESPERADAS, 'las 6 fichas que hoy se releen');
// Avisos nuevos de la investigación V2: HINC (red Injective, 16/12) y Kraken (mercados nuevos, 16/12), al final; los demás, solo de fecha.
const AVISO_CAMBIA = { 'securitize-hinc': [5], 'kraken-xstocks': [10] }, URL_CAMBIA = {};
// Kraken amplía xStocks a acciones de Europa y Hong Kong (16/12): cambia el título de su ficha, y nada más de su identidad.
const TITULO_CAMBIA = { 'kraken-xstocks': 'xStocks: certificados tokenizados que siguen el precio de acciones de EE. UU., Europa y Hong Kong' };
const RET = A.retiradas, slugsRet = RET.map(r => r.slug);
assert.equal(new Set([...slugsAct, ...slugsRet, ...slugsO]).size, slugsAct.length + slugsRet.length + slugsO.length, 'una oferta en dos listas');
for (const s of [...slugsAct, ...slugsRet]) { assert.ok(slugsBase.includes(s), `${s}: no estaba publicada`); }
assert.deepEqual(slugsRet, [], 'hoy no se retira ninguna oferta');
for (const r of RET) {
  assert.ok(urlLeida.has(r.url), `${r.slug}: la prueba de la retirada no se leyó hoy`);
  assert.equal(urlLeida.get(r.url).sha256, r.lectura.sha256, `${r.slug}: la prueba es la lectura apuntada`);
  for (const x of r.literales || []) assert.ok(copiaDe(r.url).includes(plano(x)), `${r.slug}: «${x}» no está en la copia`);
}
// Cada oferta caduca, como tarde, el día que su web da como cierre (02/12/2026). Los cierres de las altas de hoy, con su prueba.
const CIERRES = Object.fromEntries(Object.entries(A.cierres || {}).map(([s, c]) => [s, c.fecha]));
for (const [s, c] of Object.entries(A.cierres || {})) {
  assert.ok(slugsO.includes(s) || slugsAct.includes(s), `${s}: cierre de una oferta que hoy no entra ni se relee`);
  const l = urlLeida.get(c.prueba.url); assert.ok(l, `${s}: la prueba del cierre no se leyó hoy`);
  assert.deepEqual([l.archivo, l.sha256], [c.prueba.copia.archivo, c.prueba.copia.sha256], `${s}: la prueba del cierre es la copia apuntada`);
  for (const x of [c.prueba.literal, ...c.prueba.copia.contiene]) assert.ok(copiaDe(c.prueba.url).includes(plano(x)), `${s}: «${x}» no está en la copia`);
  assert.ok(c.fecha > FECHA, `${s}: cierra hoy o ya cerró: no entra`);
}
for (const { oferta: o, documentacion: d } of A.ofertas) {
  assert.ok(plataformasRadar.has(o.plataformaSlug), `${o.slug}: plataforma fuera del radar`);
  assert.equal(o.verificadaEl, FECHA); assert.equal(d.revisadaEl, FECHA);
  assert.ok(o.vigenciaDias === 15 || CIERRES[o.slug] === masDias(FECHA, o.vigenciaDias), `${o.slug}: 15 días o hasta el cierre de su web`);
  assert.equal(o.avisos[0].texto, escaparateBase.ofertas[0].avisos[0].texto, `${o.slug}: el primer aviso es el editorial común`);
  for (const u of [o.url, ...o.fuentesActuales, ...d.fuentes]) assert.ok(urlLeida.has(u), `${o.slug}: ${u} no se leyó hoy`);
  for (const r of d.referencias) if (r.fuente) assert.ok(urlLeida.has(r.fuente), `${o.slug}: la referencia «${r.etiqueta}» cita ${r.fuente}, que no se leyó hoy`);
  const t = d.referencias.filter(r => CANONICA.test(r.etiqueta)).map(r => r.etiqueta);
  assert.equal(t.filter(e => /^M[ií]nimo/.test(e)).length, 1, `${o.slug}: mínimo`);
  assert.equal(t.filter(e => /^Acceso/.test(e)).length, 1, `${o.slug}: acceso`);
  assert.equal(t.filter(e => /^(Salida|Reembolso)$/.test(e)).length, 1, `${o.slug}: salida o reembolso`);
  assert.ok(o.coleccion === 'principales' || o.rentabilidad === null, `${o.slug}: en camino sin rentabilidad`);
  assert.deepEqual(erroresDisponibilidad(d.disponibilidad), [], `${o.slug}: disponibilidad no válida`);
  for (const f of d.disponibilidad.fuentes) {
    assert.ok(urlLeida.has(f.url) && f.consultadaEl === FECHA, `${o.slug}: fuente de disponibilidad no leída hoy (${f.url})`);
    const partes = f.literal.split(/ … | · /).filter(x => x.trim());
    for (const x of partes) assert.ok(copiaDe(f.url).includes(plano(x)) || /^\(.*\)$/.test(x.trim()), `${o.slug}: la cita de disponibilidad «${x}» no está en la copia (${f.url})`);
  }
  assert.doesNotMatch(JSON.stringify({ o, d }), /oportunidad|garantizad[oa]s?\b(?! )|invierte en|invertir en/i, `${o.slug}: texto con promesa o invitación`);
}
// Las ofertas publicadas que se releen hoy: todas sus URL leídas hoy, sus citas de disponibilidad en la copia de hoy y sin
// cambiar de identidad.
for (const { slug, oferta: o, documentacion: d, transparencia: tr } of ACT) {
  assert.equal(o.slug, slug); assert.equal(o.verificadaEl, FECHA); assert.equal(d.revisadaEl, FECHA); assert.equal(tr.verificadaEl, FECHA);
  assert.ok(o.vigenciaDias === 15 || CIERRES[slug] === masDias(FECHA, o.vigenciaDias), `${slug}: 15 días o hasta el cierre de su web`);
  const urls = new Set(JSON.stringify({ o, d, tr }).match(/https?:\/\/[^"\s]+/g));
  for (const u of urls) assert.ok(urlLeida.has(u), `${slug}: ${u} no se leyó hoy`);
  assert.deepEqual(erroresDisponibilidad(d.disponibilidad), [], `${slug}: disponibilidad no válida`);
  for (const f of d.disponibilidad.fuentes) {
    assert.equal(f.consultadaEl, FECHA);
    const partes = f.literal.split(/ … | · /).filter(x => x.trim());
    for (const x of partes) assert.ok(copiaDe(f.url).includes(plano(x)) || /^\(.*\)$/.test(x.trim()), `${slug}: la cita de disponibilidad «${x}» no está en la copia de hoy (${f.url})`);
  }
  const antes = escaparateBase.ofertas.find(x => x.slug === slug);
  const pasa = PASA_A_PRINCIPALES[slug];
  for (const k of ['slug', 'tipo', 'titulo', 'plataformaSlug', 'categoria', 'pais', 'moneda', 'coleccion', 'disponibleEs', 'url', 'estadoRevision'])
    if (k === 'url' && URL_CAMBIA[slug]) assert.deepEqual([o.url, urlLeida.get(o.url).http], [URL_CAMBIA[slug], 200], `${slug}: enlace nuevo, leído hoy`);
    else if (k === 'titulo' && TITULO_CAMBIA[slug]) assert.deepEqual([o.titulo, o.imagenAlt === antes.imagenAlt || o.imagenAlt === o.titulo], [TITULO_CAMBIA[slug], true], `${slug}: título nuevo`);
    else if (!(pasa && ['titulo', 'coleccion', 'estadoRevision'].includes(k))) assert.deepEqual(o[k], antes[k], `${slug}: ${k} no cambia`);
  if (pasa) {
    // 2026-12-14: Touchstone abre su plazo de solicitud: de «en camino» a principales; cambian el título, el estado y el aviso
    // del plazo (uno), y nada más de los avisos.
    assert.deepEqual([antes.coleccion, antes.estadoRevision, o.coleccion, o.estadoRevision], ['en_camino', 'no_verificable', 'principales', 'actual'], `${slug}: pasa a principales`);
    assert.equal(o.titulo, pasa.titulo, `${slug}: título`); assert.equal(o.imagenAlt, o.titulo, `${slug}: texto alternativo = título`);
    assert.ok(o.rentabilidad === null && o.precio === null && o.disponibleEs === null, `${slug}: sin rentabilidad ni precio; disponibilidad en España, como estaba`);
    const dif = o.avisos.map((a, i) => a.texto !== antes.avisos[i].texto ? i : -1).filter(i => i >= 0);
    assert.equal(o.avisos.length, antes.avisos.length); assert.deepEqual(dif, [pasa.aviso], `${slug}: solo cambia el aviso del plazo`);
    assert.doesNotMatch(JSON.stringify({ o, d }), /todavía no se pueden pedir/, `${slug}: queda el texto de «en camino»`);
  } else if (AVISO_CAMBIA[slug]) {
    const f = x => x?.texto.replace(/\d\d\/12\/2026/g, '#');
    const dif = o.avisos.map((a, i) => f(a) !== f(antes.avisos[i]) ? i : -1).filter(i => i >= 0);
    assert.ok(o.avisos.length >= antes.avisos.length, `${slug}: no se quita ningún aviso`); assert.deepEqual(dif, AVISO_CAMBIA[slug], `${slug}: solo cambian los avisos previstos`);
  } else assert.deepEqual(o.avisos.map(a => a.texto.replace(/\d\d\/12\/2026/g, '#')), antes.avisos.map(a => a.texto.replace(/\d\d\/12\/2026/g, '#')), `${slug}: los avisos solo cambian de fecha`);
  assert.ok(o.coleccion === 'principales' || (o.rentabilidad === null && o.precio === null), `${slug}: reventa o en camino, sin rentabilidad ni precio principal`);
  // Sin palabras de promesa o invitación que la ficha publicada no llevara ya («para quien invierte en euros» es de la publicada).
  const cuenta = x => (JSON.stringify(x).match(/oportunidad|garantizad[oa]s?\b(?! )|invierte en|invertir en/gi) || []).length;
  assert.equal(cuenta({ o, d }), cuenta({ o: antes, d: docBase[slug] }), `${slug}: texto con promesa o invitación que no estaba`);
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
escaparate.ofertas = [...A.ofertas.map(x => x.oferta),
  ...escaparateBase.ofertas.filter(o => !slugsRet.includes(o.slug)).map(o => porSlug.has(o.slug) ? porSlug.get(o.slug).oferta : o)];
for (const s of slugsRet) delete documentos[s];
for (const x of A.ofertas) documentos[x.oferta.slug] = x.documentacion;
for (const x of ACT) documentos[x.slug] = x.documentacion;
// Las plataformas: si el radar no cambia, idénticas (con su fecha); si cambia, todas con la comprobación de hoy.
if (RADAR_CAMBIA) escaparate.plataformas = radar.plataformas.map(p => {
  const antes = escaparateBase.plataformas.find(x => x.slug === p.slug);
  return { slug: p.slug, verificacionLocal: { ...(antes ? antes.verificacionLocal : { conservaFechaCanonica: true }), verificadoEl: FECHA,
    estadoOperativo: conFuentes(p.estadoOperativo), licenciaRegistro: conFuentes(p.licenciaRegistro), acceso: conFuentes(p.acceso),
    alertasCriticas: p.alertasCriticas.map(conFuentes) } };
});
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
{ const esperadas = { ...COL0 };
  for (const x of A.ofertas) esperadas[x.oferta.coleccion]++;
  for (const s of slugsRet) esperadas[escaparateBase.ofertas.find(o => o.slug === s).coleccion]--;
  for (const s of Object.keys(PASA_A_PRINCIPALES)) { esperadas.en_camino--; esperadas.principales++; }
  assert.deepEqual(colecciones, esperadas, 'colecciones: las de la base, más las altas, menos las retiradas');
  assert.deepEqual(colecciones, { principales: 51, secundario: 25, en_camino: 3 }); }  // tres altas, en principales
// En cada oferta de Spiko, la métrica y la referencia de la rentabilidad publicada dicen lo mismo que rentabilidad.mostrada
// (aserción de la 2026-12-09.2).
{ const RENT = /^(?:Rentabilidad publicada|Rendimiento neto publicado)\b/;
  const spiko = escaparate.ofertas.filter(o => o.plataformaSlug === 'spiko');
  assert.ok(spiko.length >= 7);
  for (const o of spiko) {
    const r = documentos[o.slug].referencias.filter(x => RENT.test(x.etiqueta));
    assert.ok(o.rentabilidad?.mostrada && r.length >= 1, `${o.slug}: rentabilidad mostrada y su referencia`);
    for (const x of [...o.metricas.filter(x => RENT.test(x.etiqueta)), ...r]) assert.equal(x.valor, o.rentabilidad.mostrada, `${o.slug}: «${x.etiqueta}» dice ${x.valor} y la rentabilidad mostrada ${o.rentabilidad.mostrada}`);
  } }
// Reventa y en camino: sin rentabilidad ni precio principal; el mínimo de la tarjeta de reventa, «Desde X € la participación en reventa (DD/MM)».
for (const o of escaparate.ofertas) if (o.coleccion !== 'principales') assert.ok(o.rentabilidad === null && o.precio === null, `${o.slug}: sin rentabilidad ni precio principal`);
for (const x of ACT.filter(x => x.oferta.plataformaSlug === 'brickwise')) {
  const min = x.documentacion.referencias.filter(r => /^M[ií]nimo de inversi[oó]n$/.test(r.etiqueta));
  assert.equal(min.length, 1, `${x.slug}: una referencia de mínimo`);
  assert.match(min[0].valor, new RegExp(`^Desde [\\d.,]+ € la participación en reventa \\(${FES.slice(0, 5)}\\)$`), `${x.slug}: mínimo de la tarjeta «${min[0].valor}»`);
}
// Liqi y mTBILL vencieron el 16/12 (sus webs responden 403): siguen en el lote como estaban y la base las enseña sin cifras.
const VENCIDAS = ['liqi-creditos-empresas', 'mtbill'];
assert.deepEqual(escaparate.ofertas.filter(o => masDias(o.verificadaEl, o.vigenciaDias) < FECHA).map(o => o.slug).sort(), VENCIDAS, 'las dos únicas fichas vencidas');
// Las demás, al menos hasta el 17/12, salvo las que cierran antes según su web: Nomura Landport (18/12), ya en la
// base y sin tocar, y los cierres de las altas de hoy.
const CIERRE_BASE = { 'nomura-landport-tokai-obu-yokohama-sugita': '2026-12-18' };
for (const s of Object.keys(CIERRE_BASE)) assert.ok(!slugsAct.includes(s), `${s}: no se re-fecha más allá de su cierre`);
for (const o of escaparate.ofertas) {
  const hasta = masDias(o.verificadaEl, o.vigenciaDias), cierre = CIERRES[o.slug] || CIERRE_BASE[o.slug];
  assert.ok(cierre ? hasta === cierre : hasta >= '2026-12-17' || VENCIDAS.includes(o.slug), `${o.slug}: vale hasta el ${hasta}`);
  if (slugsAct.includes(o.slug)) assert.equal(hasta, CIERRES[o.slug] || masDias(FECHA, 15), `${o.slug}: releída hoy, vale 15 días o hasta su cierre`);
}
const ULTIMO = escaparate.ofertas.filter(o => !VENCIDAS.includes(o.slug)).map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
assert.deepEqual([slugsRet, slugsO], [[], ['tohkn-us-public-markets', 'securitize-stac', 'securitize-hlscope']], 'entran TOHKN US Public Markets, STAC y HLSCOPE; nada se retira');
assert.deepEqual([...slugsP].sort(), ['binaryx', 'ccb-asia-ensemble-tx', 'wavist'], '3 plataformas nuevas');
const CAMBIADAS_ESPERADAS = [...new Set(['hausera', 'norvault', 'polymesh', ...(CAMBIOS_RADAR.cifrasDelDia || [])])].sort();
assert.deepEqual([CAMBIOS_RADAR.retoques, CAMBIOS_RADAR.porFuentesRetiradas], [[], []]);
assert.deepEqual([[...CAMBIADAS].sort(), RADAR_CAMBIA], [CAMBIADAS_ESPERADAS, true], 'el radar cambia: las tres altas, las cifras del día y los textos de Hausera, Norvault y Polymesh');

assert.equal(ULTIMO, '2026-12-18', 'la primera ficha vigente que caduca, el 18/12 (Nomura)');
assert.ok(ULTIMO >= FECHA, 'ninguna ficha ha caducado ya');
const partes = ['3 plataformas nuevas en el radar (CCB Asia · Ensemble TX, WAVIST y Binaryx)', '3 ofertas nuevas (TOHKN US Public Markets, STAC y HLSCOPE de Securitize)', '6 ofertas publicadas releídas (Spiko, IROXX, HINC y Kraken xStocks)', 'los textos del radar de Hausera, Norvault y Polymesh, al día'];
if (RET.length) partes.push(`${RET.length} ${RET.length === 1 ? 'retirada' : 'retiradas'}`);
if ((CAMBIOS_RADAR.cifrasDelDia || []).length) partes.push(`${CAMBIOS_RADAR.cifrasDelDia.length} ${CAMBIOS_RADAR.cifrasDelDia.length === 1 ? 'texto' : 'textos'} del radar con la cifra del día`);
const RESUMEN = partes.join('; ');
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}), sobre la ${DESDE}: ${RESUMEN}; ` +
  `${RADAR_CAMBIA ? 'el radar se comprobó entero esa mañana' : 'el radar no cambia'}; las demás ofertas conservan su fecha de comprobación.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal, verificadoEl: FECHA,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json`,
  nota: `Lote del ${FES} (entrega ${ETIQUETA}): ${escaparate.ofertas.length} fichas (${colecciones.principales} principales, ` +
    `${colecciones.secundario} de reventa y ${colecciones.en_camino} en camino) y ${radar.plataformas.length} plataformas.` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json`, plataformas: radar.plataformas.length, fuentesPrimarias: radar.fuentes.length,
  ...(RADAR_CAMBIA ? { verificadoEl: FECHA } : {}) };
const manifiesto = { version_esquema: 2, plataformas_esperadas: radar.plataformas.length, ofertas_esperadas: escaparate.ofertas.length, colecciones_esperadas: colecciones };
const sinFechas = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'verificadoEl' || k === 'consultadaEl' ? undefined : v));
{ // Lo protegido, idéntico; lo demás que no cambia, igual byte a byte.
  assert.ok(!JSON.stringify(documentos).includes(RETIRADA), 'sin rastro de Cartagena 16 en la documentación');
  if (!RADAR_CAMBIA) assert.equal(JSON.stringify(escaparate.plataformas), JSON.stringify(escaparateBase.plataformas), 'plataformas del escaparate, byte a byte (Hausera incluida)');
  const restantes = escaparateBase.ofertas.filter(o => !slugsRet.includes(o.slug));
  assert.equal(restantes.length, NO0 - slugsRet.length);
  assert.deepEqual(escaparate.ofertas.filter(o => !slugsO.includes(o.slug)).map(o => o.slug), restantes.map(o => o.slug), 'las de antes, en su orden, sin las retiradas');
  for (const o of restantes) if (!slugsAct.includes(o.slug)) {
    assert.equal(JSON.stringify(escaparate.ofertas.find(x => x.slug === o.slug)), JSON.stringify(o), `${o.slug}: byte a byte`);
    assert.equal(JSON.stringify(documentos[o.slug]), JSON.stringify(docBase[o.slug]), `${o.slug}: documentación byte a byte`);
  }
  for (const s of slugsRet) assert.ok(!escaparate.ofertas.some(o => o.slug === s) && !documentos[s], `${s}: retirada`);
  assert.deepEqual(Object.keys(documentos).sort(), escaparate.ofertas.map(o => o.slug).sort());
  for (const p of escaparateBase.plataformas) {
    const n = escaparate.plataformas.find(x => x.slug === p.slug);
    if (!CAMBIADAS.has(p.slug)) assert.deepEqual(sinFechas(n), sinFechas(p), `${p.slug}: igual salvo las fechas`);
    assert.equal(n.verificacionLocal.verificadoEl, RADAR_CAMBIA ? FECHA : p.verificacionLocal.verificadoEl);
  }
  for (const p of radarBase.plataformas) if (!CAMBIADAS.has(p.slug)) assert.deepEqual(radar.plataformas.find(x => x.slug === p.slug), p, `${p.slug}: radar igual`);
  assert.ok(radar.fuentes.every(f => f.consultadaEl === (RADAR_CAMBIA ? FECHA : radarBase.verificadoEl)), 'todas las fuentes, con la fecha del radar');
  assert.deepEqual(radar.fuentes.slice(0, FUENTES_ANTES).map(({ consultadaEl, ...f }) => f), radarBase.fuentes.filter(f => !FUENTES_RETIRADAS.includes(f.id)).map(({ consultadaEl, ...f }) => f.id === 'hausera-c16-emision' ? { ...f, titulo: 'Hausera · documento de emisión de su proyecto en preventa' } : f), 'las fuentes de antes, iguales salvo la fecha (y el título de la de Hausera)');
  for (const id of FUENTES_RETIRADAS) assert.ok(!radar.fuentes.some(f => f.id === id) && !JSON.stringify(radar.plataformas).includes(`"${id}"`), `${id}: retirada y sin citar`);
}
escribir(path.join(DIR, 'radar-canonico-26.json'), radar);
escribir(path.join(DIR, 'escaparate-publicacion.json'), escaparate);
escribir(path.join(DIR, 'documentacion-ofertas.json'), documentos);
escribir(path.join(DIR, 'manifiesto-catalogo.json'), manifiesto);
if (RADAR_CAMBIA) escribir(path.join(DIR, `radar-contraste-altas-${ETIQUETA}.json`), { fecha: FECHA, fuentesNuevas: contrasteNuevas.length, correctas: contrasteNuevas.length, contraste: contrasteNuevas,
  nota: `Las ${FUENTES_ANTES} fuentes de antes se comprobaron hoy: radar-contraste-${FECHA}.json (reutiliza el contraste de la entrega 2026-12-16, de esta mañana, y suma las 4 fuentes nuevas).` });

// ---------------------------------------------------------------- SQL
const nueva = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: ETIQUETA, versionEsquema: 2 }));
assert.notEqual(nueva.revisionId, PREVIA);
assert.equal(nueva.fecha, RADAR_CAMBIA ? FECHA : radarBase.verificadoEl, 'la fecha del lote es la del radar (entrega documental: la de su última comprobación entera)');
// Las ofertas que siguen sin releerse entran en el SQL como en la publicada (salvo la revisión).
{ const filas = (sql, id) => new Map(sql.split('\n').filter(l => l.startsWith('insert into rwadar_catalogo.ofertas ')).map(l => l.split(id).join('<revisión>'))
    .map(l => [l.match(/values \('<revisión>'::uuid,'([^']+)'/)[1], l]));
  const a = filas(previa.sql, PREVIA), b = filas(nueva.sql, nueva.revisionId);
  assert.equal(a.size, NO0); assert.equal(b.size, escaparate.ofertas.length);
  for (const [s, l] of a) if (!slugsRet.includes(s) && !slugsAct.includes(s)) assert.equal(b.get(s), l, `${s}: la misma sentencia que en la ${DESDE}`);
  for (const s of slugsAct) assert.notEqual(b.get(s), a.get(s), `${s}: releída y sin cambio en el SQL`);
  for (const s of slugsRet) assert.ok(!b.has(s), `${s}: fuera del SQL`); }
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
  if ${HOY_SQL} < date '${HOY}' then raise exception 'Revisión futura'; end if;
  if ${HOY_SQL} > date '${ULTIMO}' then
    raise exception 'Lote caducado: sus fichas valían hasta el ${ULTIMO.split('-').reverse().join('/')}. No aplicar este lote.';
  end if;
  if exists (select 1 from rwadar_catalogo.revisiones where id = '${nueva.revisionId}'::uuid
    and (contenido_sha256 <> '${nueva.hash}' or estado = 'retirada')) then
    raise exception 'La revisión destino existe con otra identidad o está retirada';
  end if;
end $guarda$;
`;
// public.plataformas: solo las filas nuevas (si hay plataformas nuevas), con «on conflict do nothing»; si la fila ya existe,
// tiene que ser exactamente la de este lote (repetir el lote no cambia nada) y el resto del radar, como estaba.
const RS = A.regiones || [];
assert.deepEqual(RS, [], 'las regiones de las plataformas nuevas ya existen');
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
  -- Antes del lote (${NP0} en el radar y 6 descartadas) o ya aplicado (${NP0 + A.plataformas.length} y 6).
  if (select count(*) from public.plataformas where estado = 'descartada') <> 6
     or (select count(*) from public.plataformas where estado = 'en_radar') not in (${NP0}, ${NP0 + A.plataformas.length}) then
    raise exception 'El radar no está como antes del lote ni como después: no aplicar.';
  end if;
${A.plataformas.map(p => `  if exists (select 1 from public.plataformas p where p.slug = ${q(p.slug)} and not (${comoEsperada(p)})) then
    raise exception 'La plataforma ${p.slug} ya existe con otros datos: no aplicar.';
  end if;`).join('\n')}
end $publico_guarda$;
${A.plataformas.map(insertP).join('\n')}
do $publico_comprobar$
begin
${A.plataformas.map(p => `  if not exists (select 1 from public.plataformas p where p.slug = ${q(p.slug)} and ${comoEsperada(p)}) then
    raise exception 'La plataforma ${p.slug} no quedó como se esperaba.';
  end if;`).join('\n')}
  if (select count(*) from public.plataformas where estado = 'en_radar') <> ${NP0 + A.plataformas.length}
    or (select count(*) from public.plataformas where estado = 'descartada') <> 6 then
    raise exception 'Cuentas del radar inesperadas tras las altas.';
  end if;
end $publico_comprobar$;
`;
const cuentaEn = (tabla, slugs, join) => !slugs.length ? '' : join
  ? `\n    or (select count(*) from rwadar_catalogo.plataformas c join public.plataformas p on p.id = c.plataforma_id
      where c.revision_id = v and p.slug in (${slugs.map(q).join(', ')})) <> ${slugs.length}`
  : `\n    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug in (${slugs.map(q).join(', ')})) <> ${slugs.length}`;
const resumenRef = RESUMEN;
const aprobar = `do $aprobar$
declare v uuid := '${nueva.revisionId}';
begin
  if (select count(*) from rwadar_catalogo.plataformas where revision_id = v) <> ${escaparate.plataformas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v) <> ${escaparate.ofertas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'principales') <> ${colecciones.principales}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'secundario') <> ${colecciones.secundario}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'en_camino') <> ${colecciones.en_camino}${cuentaEn('plataformas', slugsP, true)}${cuentaEn('ofertas', slugsO, false)}${slugsRet.length ? `\n    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug in (${slugsRet.map(q).join(', ')})) <> 0` : ''}${slugsAct.length ? `\n    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and verificada_el = date '${FECHA}' and slug in (${slugsAct.map(q).join(', ')})) <> ${slugsAct.length}` : ''}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug = '${RETIRADA}') <> 0 then
    raise exception 'Catálogo incompleto: se conserva el lote anterior';
  end if;
  update rwadar_catalogo.revisiones set estado = 'aprobada', aprobada_el = now(),
    aprobada_referencia = 'Entrega ${ETIQUETA} del ${FES}: ${resumenRef}; ${RADAR_CAMBIA ? 'radar comprobado entero esa mañana' : 'el radar no cambia'}. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Puesta al día pedida por el responsable del proyecto el ${FES}.'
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
  `-- ${resumenRef}. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}).\n` +
  `-- Generado por rwadar-app/data/verificaciones/${ETIQUETA}-v2/preparar-entrega.mjs; revisar antes de aplicar.\n` +
  nueva.sql.replace('-- El lote entra como BORRADOR. Este fichero nunca lo aprueba ni lo publica.',
    '-- Este aplicador importa y aprueba al final, únicamente si pasan todas las guardas.')
    .replace('begin;', () => 'begin isolation level serializable;\n' + guarda + bloquePublico)
    .replace(/commit;\n$/, () => aprobar + 'commit;\n'));
{
  const sql = fs.readFileSync(archivo, 'utf8');
  const publicas = [...sql.matchAll(/^\s*(insert\s+into|update|delete\s+from)\s+public\.(\w+)/gim)].map(m => `${m[1].toLowerCase()} ${m[2]}`);
  assert.deepEqual(publicas, A.plataformas.map(() => 'insert into plataformas'), 'en public.* solo se insertan las plataformas nuevas');
  assert.doesNotMatch(sql, /^\s*(?:truncate|alter|drop|grant|revoke|create)\b/im, 'sin DDL ni permisos');
  assert.doesNotMatch(sql.split('\n').slice(0, 3).join('\n'), /V[ií]ctor/, 'cabecera sin nombres de personas');
  assert.doesNotMatch(sql, /current_date/i, 'la guarda cuenta el día en España');
}
escribir(path.join(destino, 'revision.json'), { versionEsquema: 2, revisionId: nueva.revisionId, hash: nueva.hash,
  revisionAnterior: PREVIA, hashRevisionAnterior: HASH_PREVIA, revisionAnteriorComprobadaEnRemoto: true,
  lecturaPublica: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/lectura-publica/`, etiqueta: ETIQUETA, fechaRadar: FECHA,
  revisionDocumental: HOY, plataformas: escaparate.plataformas.length, ofertas: escaparate.ofertas.length, colecciones,
  vigenciaDias: radar.vigenciaDias, venceTrasEl: ULTIMO, nuevasAltas: A.ofertas.length, ofertasAltas: slugsO, plataformasAltas: slugsP, ofertasReleidas: slugsAct,
  retiradas: RET.length, ofertasRetiradas: slugsRet, cierres: CIERRES, radarComprobadoEntero: RADAR_CAMBIA, tablasPublicas: A.plataformas.length ? ['public.plataformas'] : [],
  estado: 'borrador', aplicadoEnRemoto: false, publicacionWeb: false });
const DECISION = fs.existsSync(path.join(DIR, 'decision.txt')) ? fs.readFileSync(path.join(DIR, 'decision.txt'), 'utf8').trim() : '';
assert.ok(DECISION.length > 80 && !/V[ií]ctor/.test(DECISION), 'decision.txt: la decisión del día, sin nombres de personas');
escribir(path.join(DIR, `contraste-${ETIQUETA}.json`), { tipo: 'altas', fecha: FECHA, etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: nueva.revisionId, decision: DECISION,
  archivos: Object.fromEntries(['altas.json', 'cambios-radar.json', ...(RADAR_CAMBIA ? [`radar-contraste-${FECHA}.json`] : []), ...ARCH_LECT.map(n => `fuentes/${n}`)].map(n => [n, sha(path.join(DIR, n))])),
  altas: { regiones: RS, plataformas: slugsP, ofertas: slugsO }, actualizaciones: slugsAct, notas: Object.fromEntries(ACT.map(x => [x.slug, x.nota])),
  descartes: A.descartes, retiradas: RET, cierres: A.cierres || {}, cambiosRadar: [...CAMBIADAS], fuentesRetiradas: FUENTES_RETIRADAS, radarComprobadoEntero: RADAR_CAMBIA,
  lecturasNoValidas: NO_LEIDAS, colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, fuentesRadar: radar.fuentes.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  altas: slugsO, plataformasNuevas: slugsP, releidas: slugsAct.length, retiradas: slugsRet, cambiosRadar: [...CAMBIADAS], radarComprobadoEntero: RADAR_CAMBIA, lecturaPublica: lectura ? 'comprobada' : 'pendiente' }));
