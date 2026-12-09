// Entrega del catálogo «2026-12-09.3» (sobre la 2026-12-09.2 publicada, 9b14f6b0): las altas del documento de la dirección
// del 09/12/2026 (segundo barrido) y la retirada de CONDA devolo. Orden: «lanza la actualización de todo el informe completo».
//   (1) El radar entero, comprobado hoy (comprobar-radar.mjs → radar-contraste-2026-12-09.json, con las lecturas a mano y
//       los textos con cifras del día de cambios-radar.json): sus fuentes y sus plataformas pasan al 09/12/2026, porque
//       entran dos plataformas nuevas con fuentes de hoy.
//   (2) altas.mjs → altas.json: 7 ofertas nuevas (Spiko Smart Cash dólar, libra y franco suizo; DBS oro físico en token;
//       NORVAULT Bacon Series 001, hasta su cierre del 11/12; HashKey JX y grBENJI, solo profesionales), 2 plataformas
//       nuevas (DBS y NORVAULT) y 1 retirada (CONDA devolo: su campaña termina esta medianoche), cada dato leído hoy en su
//       fuente (fuentes/lecturas-*.json, con copia, hora UTC, HTTP y SHA-256).
// Las 41 ofertas restantes, idénticas byte a byte (datos, fecha, orden y documentación). Cartagena 16 queda idéntica y la
// primera; Hausera, idéntica en el radar (en el escaparate solo cambia la fecha de comprobación del radar, como en todas).
// Liqi no se re-fecha (su fuente primaria da 403). Preparación LOCAL, sin red. Reproducible.
//
//   node rwadar-app/data/verificaciones/2026-12-09.3-v2/preparar-entrega.mjs
//
// El SQL lo hace todo en una transacción con guardas: en public.* solo inserta las dos plataformas nuevas.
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
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-09.3', FECHA = '2026-12-09', DESDE = '2026-12-09.2', HOY = '2026-12-09', FES = '09/12/2026';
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

// ---------------------------------------------------------------- partida: la 2026-12-09.2 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
assert.equal(PREVIA, '9b14f6b0-0017-cb30-1d14-91a35b28a160', 'la partida es la 2026-12-09.2 publicada');
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length, radarBase.fuentes.length], [124, 48, 266]);
const NP0 = 124, PROTEGIDA_O = 'hausera-cartagena-16', PROTEGIDA_P = 'hausera';
assert.equal(escaparateBase.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera de la base');

// Lo leído como visitante antes de preparar, con la 2026-12-09.2 publicada (precondición).
const lp = path.join(DIR, 'lectura-publica');
let lectura = null;
if (fs.existsSync(lp)) {
  const pubO = leer(path.join(lp, 'ofertas-v2.json')), pubP = leer(path.join(lp, 'plataformas-v2.json'));
  assert.ok([...pubO, ...pubP].every(x => x.revision_id === PREVIA), `la publicada leída es la ${PREVIA.slice(0, 8)}`);
  assert.equal(pubO.length, 48); assert.equal(pubP.length, NP0);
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
const L = {}, NO_LEIDAS = [];
for (const n of ARCH_LECT) for (const [id, l] of Object.entries(leer(path.join(DIR, 'fuentes', n)))) {
  assert.ok(!L[id] || L[id].url === l.url, `${id}: id repetido con otra URL`);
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
assert.deepEqual(slugsP, ['dbs', 'norvault']);
assert.ok(slugsP.every(s => !existentes.has(s)), 'plataforma que ya estaba en el radar');

// ---------------------------------------------------------------- radar
// (1) cambios-radar.json: los textos con cifras del día y las lecturas a mano de lo que la captura no confirma.
const CAMBIOS_RADAR = leer(path.join(DIR, 'cambios-radar.json'));
assert.equal(CAMBIOS_RADAR.fecha, FECHA);
assert.deepEqual(Object.keys(CAMBIOS_RADAR.fuentes || {}), [], 'sin cambios de URL sueltos');
// Token City: su web de mercado respondió hoy 403 (sin eludir nada); se retira esa fuente y Token City queda con la CNMV.
const FUENTES_RETIRADAS = ['token-city-exchange'];
assert.deepEqual(Object.keys(CAMBIOS_RADAR.retiradas || {}), FUENTES_RETIRADAS, 'solo se retira la web de mercado de Token City');
assert.deepEqual(Object.keys(CAMBIOS_RADAR.sustituciones || {}), [], 'no se sustituye ninguna fuente');
assert.deepEqual(CAMBIOS_RADAR.fuentesNuevas || [], [], 'las fuentes nuevas son las de las plataformas nuevas');
for (const c of CAMBIOS_RADAR.comprobacionesCambiadas || []) {
  assert.deepEqual(COMPROBACIONES[c.id], c.ahora, `${c.id}: comprobaciones-fuentes.json no lleva lo apuntado en cambios-radar.json`);
  assert.notDeepEqual(c.antes, c.ahora, `${c.id}: apuntada como cambiada y es igual`);
}
const radar = structuredClone(radarBase);
radar.fuentes = radar.fuentes.filter(f => !FUENTES_RETIRADAS.includes(f.id));
assert.equal(radar.fuentes.length, radarBase.fuentes.length - FUENTES_RETIRADAS.length);
const CAMBIADAS = new Set();
for (const [slug, c] of Object.entries(CAMBIOS_RADAR.plataformas || {})) {
  assert.notEqual(slug, PROTEGIDA_P, 'Hausera no se toca');
  const p = radar.plataformas.find(x => x.slug === slug); assert.ok(p, slug);
  assert.ok(Object.keys(c).every(k => ['estadoOperativo', 'licenciaRegistro', 'acceso', 'alertasCriticas'].includes(k)), `${slug}: solo cambian los textos de la verificación`);
  Object.assign(p, c); CAMBIADAS.add(slug);
  assert.notDeepEqual(p, radarBase.plataformas.find(x => x.slug === slug), `${slug}: está en cambios-radar.json y no cambia`);
  assert.doesNotMatch(JSON.stringify(c), /oportunidad|garantiz|invierte|invertir en/i, `${slug}: texto que cambia`);
}
const usadasPor = p => [...['estadoOperativo', 'licenciaRegistro', 'acceso'].flatMap(c => p[c].fuentes), ...p.alertasCriticas.flatMap(a => a.fuentes)];
const CONTRASTE_HOY = leer(path.join(DIR, `radar-contraste-${FECHA}.json`));
assert.equal(CONTRASTE_HOY.fecha, FECHA);
assert.deepEqual([CONTRASTE_HOY.fuentes, CONTRASTE_HOY.correctas, CONTRASTE_HOY.bloqueos.length], [radar.fuentes.length, radar.fuentes.length, 0], 'todas las fuentes del radar, comprobadas hoy');
assert.deepEqual(CONTRASTE_HOY.contraste.map(c => [c.id, c.url]), radar.fuentes.map(f => [f.id, f.url]), 'el contraste de hoy es el de estas fuentes');
assert.ok(CONTRASTE_HOY.contraste.every(c => c.ok === true && String(c.capturadoEl || '').startsWith(FECHA)), 'cada fuente, con su lectura de hoy');
radar.verificadoEl = FECHA;
radar.fuentes = radar.fuentes.map(f => ({ ...f, consultadaEl: FECHA }));
const FUENTES_ANTES = radar.fuentes.length;

// (2) las fuentes de las plataformas nuevas, leídas hoy (copia, hora y SHA-256), con sus comprobaciones.
const contrasteNuevas = [];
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
assert.deepEqual(A.cambiosRadar, {}, 'la investigación no cambia plataformas que ya estaban');
for (const p of A.plataformas) {
  for (const f of p.fuentes) anadirFuente(f, p.comprobaciones[f.id]);
  const usadas = new Set(usadasPor(p.radar));
  assert.deepEqual([...usadas].sort(), p.fuentes.map(f => f.id).sort(), `${p.slug}: cada fuente declarada, citada`);
  assert.doesNotMatch(JSON.stringify(p), /oportunidad|garantiz|invierte|invertir en/i, `${p.slug}: texto del radar`);
  radar.plataformas.push({ slug: p.slug, nombre: p.nombre, fechaCanonicaConservada: FECHA, ...p.radar });
}
radar.plataformas.sort((a, b) => (a.slug < b.slug ? -1 : 1));
const idsRadar = new Set(radar.fuentes.map(f => f.id));
assert.equal(idsRadar.size, radar.fuentes.length, 'ids de fuente únicos');
for (const p of radar.plataformas) assert.ok(usadasPor(p).every(id => idsRadar.has(id)), `${p.slug}: usa una fuente que no está en el radar`);
const sinCitar = r => r.fuentes.filter(f => !r.plataformas.some(p => usadasPor(p).includes(f.id))).map(f => f.id);
assert.deepEqual(sinCitar(radar), sinCitar(radarBase), 'ninguna fuente más queda sin plataforma que la cite');
const nManual = CONTRASTE_HOY.contraste.filter(c => c.manual).length;
radar.alcance = `Revisión editorial de fuentes primarias del ${FES}: las ${FUENTES_ANTES} fuentes del radar se volvieron a consultar sin sesión y siguen diciendo lo que respaldan (${nManual} por lectura a mano; se retira la web de Token City, que no se dejó leer); la entrega ${ETIQUETA} añade ${A.plataformas.length} plataformas de la investigación del día y ${contrasteNuevas.length} fuentes leídas el mismo día. No acredita onboarding, oferta abierta ni rentabilidad.`;
assert.ok(radar.alcance.length <= 500, `alcance del radar: ${radar.alcance.length} caracteres`);
assert.equal(radar.vigenciaDias, 20);
const fuentePorId = new Map(radar.fuentes.map(f => [f.id, f]));
const conFuentes = campo => ({ ...campo, fuentes: campo.fuentes.map(id => fuentePorId.get(id)) });

// ---------------------------------------------------------------- ofertas
const { erroresDisponibilidad } = require(path.join(ROOT, 'rwadar-movil/lib/disponibilidad-pais.js'));
const CANONICA = /^(?:M[ií]nimo de inversi[oó]n|Acceso desde Espa[ñn]a|Salida|Reembolso)$/;
const plataformasRadar = new Set(radar.plataformas.map(p => p.slug));
const slugsBase = escaparateBase.ofertas.map(o => o.slug);
const slugsO = A.ofertas.map(x => x.oferta.slug);
assert.deepEqual(slugsO, ['spiko-smart-cash-dolar', 'spiko-smart-cash-libra', 'spiko-smart-cash-franco-suizo', 'dbs-oro-fisico-tokenizado',
  'norvault-bacon-series-001', 'hashkey-jx-sbi-dividendo-japon', 'hashkey-grbenji']);
assert.ok(slugsO.every(s => !slugsBase.includes(s)), 'oferta nueva que ya estaba publicada');
const ACT = A.actualizaciones, slugsAct = ACT.map(x => x.slug);
assert.deepEqual(slugsAct, [], 'hoy no se relee ninguna oferta publicada (Liqi no se re-fecha: su fuente primaria da 403)');
const RET = A.retiradas, slugsRet = RET.map(r => r.slug);
assert.deepEqual(slugsRet, ['conda-devolo-bono-2026']);
for (const s of slugsRet) { assert.ok(slugsBase.includes(s), `${s}: no estaba publicada`); assert.notEqual(s, PROTEGIDA_O, 'Cartagena 16 no se toca'); }
for (const r of RET) {
  assert.ok(urlLeida.has(r.url), `${r.slug}: la prueba de la retirada no se leyó hoy`);
  assert.equal(urlLeida.get(r.url).sha256, r.lectura.sha256, `${r.slug}: la prueba es la lectura apuntada`);
  for (const x of r.literales || []) assert.ok(copiaDe(r.url).includes(plano(x)), `${r.slug}: «${x}» no está en la copia`);
}
// Cada oferta caduca, como tarde, el día que su web da como cierre (02/12/2026): NORVAULT, el 11/12 según el emisor.
const CIERRES = Object.fromEntries(Object.entries(A.cierres || {}).map(([s, c]) => [s, c.fecha]));
assert.deepEqual(CIERRES, { 'norvault-bacon-series-001': '2026-12-11' });
for (const [s, c] of Object.entries(A.cierres)) {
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
// Spiko: España, igual que la ficha publicada del euro (misma prueba: la tabla de Spiko, columna Smart Cash).
{ const euro = docBase['spiko-smart-cash-euro'];
  for (const s of ['spiko-smart-cash-dolar', 'spiko-smart-cash-libra', 'spiko-smart-cash-franco-suizo']) {
    const x = A.ofertas.find(y => y.oferta.slug === s);
    assert.equal(x.oferta.disponibleEs, escaparateBase.ofertas.find(o => o.slug === 'spiko-smart-cash-euro').disponibleEs, `${s}: España como en el euro`);
    assert.deepEqual([x.documentacion.disponibilidad.admitidos, x.documentacion.disponibilidad.excluidos], [euro.disponibilidad.admitidos, euro.disponibilidad.excluidos], `${s}: países como en el euro`);
    assert.equal(x.documentacion.referencias.find(r => r.etiqueta === 'Acceso desde España').valor, euro.referencias.find(r => r.etiqueta === 'Acceso desde España').valor, `${s}: acceso como en el euro`);
  } }
for (const [s, d] of Object.entries(docBase)) assert.deepEqual(erroresDisponibilidad(d.disponibilidad), [], `${s}: disponibilidad publicada no válida`);
const CSP = /<style\b|\sstyle\s*=|\son[a-z]+\s*=|<script/i;
assert.ok(!CSP.test(JSON.stringify(A)), 'texto que la compuerta CSP rechazaría');

// ---------------------------------------------------------------- escaparate y manifiesto
// Cartagena 16, la primera (no se toca); después las ofertas nuevas; luego las de antes en su orden, sin la retirada.
const escaparate = structuredClone(escaparateBase);
const documentos = structuredClone(docBase);
escaparate.ofertas = [escaparateBase.ofertas[0], ...A.ofertas.map(x => x.oferta), ...escaparateBase.ofertas.slice(1).filter(o => !slugsRet.includes(o.slug))];
for (const s of slugsRet) delete documentos[s];
for (const x of A.ofertas) documentos[x.oferta.slug] = x.documentacion;
escaparate.plataformas = radar.plataformas.map(p => {
  const antes = escaparateBase.plataformas.find(x => x.slug === p.slug);
  return { slug: p.slug, verificacionLocal: { ...(antes ? antes.verificacionLocal : { conservaFechaCanonica: true }), verificadoEl: FECHA,
    estadoOperativo: conFuentes(p.estadoOperativo), licenciaRegistro: conFuentes(p.licenciaRegistro), acceso: conFuentes(p.acceso),
    alertasCriticas: p.alertasCriticas.map(conFuentes) } };
});
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
assert.deepEqual(colecciones, { principales: 37, secundario: 13, en_camino: 4 }, 'colecciones: 31 + 7 nuevas − CONDA');
// Al menos 15 días por delante (hasta el 16/12, como la base), salvo las que cierran antes según su web: NORVAULT (11/12)
// y Nomura Landport (18/12, ya en la base).
const CIERRE_BASE = { 'nomura-landport-tokai-obu-yokohama-sugita': '2026-12-18' };
for (const o of escaparate.ofertas) {
  const hasta = masDias(o.verificadaEl, o.vigenciaDias), cierre = CIERRES[o.slug] || CIERRE_BASE[o.slug];
  assert.ok(cierre ? hasta === cierre : hasta >= '2026-12-16', `${o.slug}: vale hasta el ${hasta}`);
}
const ULTIMO = escaparate.ofertas.map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
assert.equal(ULTIMO, '2026-12-11', 'la primera ficha que caduca: NORVAULT, en su cierre');
assert.ok(ULTIMO > FECHA, 'ninguna ficha caduca hoy');
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}): investigación del día sobre la entrega ${DESDE}: ` +
  `${A.ofertas.length} ofertas y ${A.plataformas.length} plataformas nuevas y ${RET.length} retirada (CONDA devolo, campaña que termina ese día); el radar se comprueba entero (sale la web de Token City, que no se dejó leer); Cartagena 16 y Hausera, sin cambios; las demás ofertas conservan su fecha de comprobación.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal, verificadoEl: FECHA,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json`,
  nota: `Lote del ${FES} (entrega ${ETIQUETA}): ${escaparate.ofertas.length} fichas (${colecciones.principales} principales, ` +
    `${colecciones.secundario} de reventa y ${colecciones.en_camino} en camino) y ${radar.plataformas.length} plataformas.` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json`, plataformas: radar.plataformas.length, fuentesPrimarias: radar.fuentes.length, verificadoEl: FECHA };
const manifiesto = { version_esquema: 2, plataformas_esperadas: radar.plataformas.length, ofertas_esperadas: escaparate.ofertas.length, colecciones_esperadas: colecciones };
const sinFechas = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'verificadoEl' || k === 'consultadaEl' ? undefined : v));
{ // Lo protegido, idéntico; lo demás que no cambia, igual byte a byte.
  assert.equal(escaparate.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera');
  assert.equal(JSON.stringify(escaparate.ofertas[0]), JSON.stringify(escaparateBase.ofertas[0]), 'Cartagena 16, byte a byte');
  assert.equal(JSON.stringify(documentos[PROTEGIDA_O]), JSON.stringify(docBase[PROTEGIDA_O]), 'documentación de Cartagena 16, byte a byte');
  assert.equal(JSON.stringify(radar.plataformas.find(p => p.slug === PROTEGIDA_P)), JSON.stringify(radarBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera en el radar, byte a byte');
  assert.deepEqual(sinFechas(escaparate.plataformas.find(p => p.slug === PROTEGIDA_P)), sinFechas(escaparateBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera, idéntica salvo la fecha de comprobación del radar');
  assert.ok(!CAMBIADAS.has(PROTEGIDA_P));
  const restantes = escaparateBase.ofertas.filter(o => !slugsRet.includes(o.slug));
  assert.equal(restantes.length, 47);
  assert.deepEqual(escaparate.ofertas.filter(o => !slugsO.includes(o.slug)).map(o => o.slug), restantes.map(o => o.slug), 'las de antes, en su orden, sin la retirada');
  for (const o of restantes) {
    assert.equal(JSON.stringify(escaparate.ofertas.find(x => x.slug === o.slug)), JSON.stringify(o), `${o.slug}: byte a byte`);
    assert.equal(JSON.stringify(documentos[o.slug]), JSON.stringify(docBase[o.slug]), `${o.slug}: documentación byte a byte`);
  }
  for (const s of slugsRet) assert.ok(!escaparate.ofertas.some(o => o.slug === s) && !documentos[s], `${s}: retirada`);
  assert.deepEqual(Object.keys(documentos).sort(), escaparate.ofertas.map(o => o.slug).sort());
  for (const p of escaparateBase.plataformas) {
    const n = escaparate.plataformas.find(x => x.slug === p.slug);
    if (!CAMBIADAS.has(p.slug)) assert.deepEqual(sinFechas(n), sinFechas(p), `${p.slug}: igual salvo las fechas`);
    assert.equal(n.verificacionLocal.verificadoEl, FECHA);
  }
  for (const p of radarBase.plataformas) if (!CAMBIADAS.has(p.slug)) assert.deepEqual(radar.plataformas.find(x => x.slug === p.slug), p, `${p.slug}: radar igual`);
  assert.ok(radar.fuentes.every(f => f.consultadaEl === FECHA), 'todas las fuentes, consultadas hoy');
  assert.deepEqual(radar.fuentes.slice(0, FUENTES_ANTES).map(({ consultadaEl, ...f }) => f), radarBase.fuentes.filter(f => !FUENTES_RETIRADAS.includes(f.id)).map(({ consultadaEl, ...f }) => f), 'las fuentes de antes, iguales salvo la fecha (sin la retirada)');
  for (const id of FUENTES_RETIRADAS) assert.ok(!radar.fuentes.some(f => f.id === id) && !JSON.stringify(radar.plataformas).includes(`"${id}"`), `${id}: retirada y sin citar`);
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
// Las ofertas que siguen entran en el SQL como en la 2026-12-09.2 (salvo la revisión).
{ const filas = (sql, id) => new Map(sql.split('\n').filter(l => l.startsWith('insert into rwadar_catalogo.ofertas ')).map(l => l.split(id).join('<revisión>'))
    .map(l => [l.match(/values \('<revisión>'::uuid,'([^']+)'/)[1], l]));
  const a = filas(previa.sql, PREVIA), b = filas(nueva.sql, nueva.revisionId);
  assert.equal(a.size, 48); assert.equal(b.size, 54);
  for (const [s, l] of a) if (!slugsRet.includes(s)) assert.equal(b.get(s), l, `${s}: la misma sentencia que en la ${DESDE}`);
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
  if ${HOY_SQL} > date '${HOY}' then
    raise exception 'Lote de otro día: retira CONDA devolo, cuya campaña terminaba el ${FES}, y lleva cifras de ese día. No aplicar este lote.';
  end if;
  if ${HOY_SQL} > date '${ULTIMO}' then
    raise exception 'Lote caducado: sus fichas valían hasta el ${ULTIMO.split('-').reverse().join('/')}. No aplicar este lote.';
  end if;
  if exists (select 1 from rwadar_catalogo.revisiones where id = '${nueva.revisionId}'::uuid
    and (contenido_sha256 <> '${nueva.hash}' or estado = 'retirada')) then
    raise exception 'La revisión destino existe con otra identidad o está retirada';
  end if;
end $guarda$;
`;
// public.plataformas: solo las 2 filas nuevas, con «on conflict do nothing»; si la fila ya existe, tiene que ser
// exactamente la de este lote (repetir el lote no cambia nada) y el resto del radar, como estaba.
const RS = A.regiones || [];
assert.deepEqual(RS, [], 'las regiones de las plataformas nuevas ya existen (asia-pacifico, liechtenstein)');
assert.ok(A.plataformas.every(p => p.publica.region_slug && p.publica.cadenas), 'región y cadenas en cada plataforma');
const COLS = ['slug', 'nombre', 'estado', 'categoria_slug', 'region_slug', 'actor', 'acceso', 'ticket', 'cadenas', 'web', 'aval', 'nota'];
const fila = p => ({ slug: p.slug, nombre: p.nombre, estado: 'en_radar', ...p.publica });
const comoEsperada = p => COLS.map(c => fila(p)[c] === null ? `p.${c} is null` : `p.${c}::text = ${q(fila(p)[c])}`).join(' and ');
const insertP = p => `insert into public.plataformas (${COLS.join(',')},verificada_el) values (${COLS.map(c => c === 'estado' ? `'en_radar'::rwa_estado`
  : c === 'actor' ? `${q(fila(p)[c])}::rwa_actor` : c === 'acceso' ? `${q(fila(p)[c])}::rwa_acceso` : c === 'ticket' ? `${q(fila(p)[c])}::rwa_ticket` : q(fila(p)[c])).join(',')},'${FECHA}'::date) on conflict (slug) do nothing;`;
const bloquePublico = `-- public.plataformas: las ${A.plataformas.length} plataformas nuevas del radar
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
end $publico_guarda$;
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
const resumenRef = `${A.ofertas.length} ofertas y ${A.plataformas.length} plataformas nuevas y ${RET.length} retirada (CONDA devolo, campaña que termina ese día)`;
const aprobar = `do $aprobar$
declare v uuid := '${nueva.revisionId}';
begin
  if (select count(*) from rwadar_catalogo.plataformas where revision_id = v) <> ${escaparate.plataformas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v) <> ${escaparate.ofertas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'principales') <> ${colecciones.principales}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'secundario') <> ${colecciones.secundario}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'en_camino') <> ${colecciones.en_camino}${cuentaEn('plataformas', slugsP, true)}${cuentaEn('ofertas', slugsO, false)}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug in (${slugsRet.map(q).join(', ')})) <> 0
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug = '${PROTEGIDA_O}') <> 1 then
    raise exception 'Catálogo incompleto: se conserva el lote anterior';
  end if;
  update rwadar_catalogo.revisiones set estado = 'aprobada', aprobada_el = now(),
    aprobada_referencia = 'Entrega ${ETIQUETA}: investigación del ${FES} (${resumenRef}), comprobadas en su fuente ese día; radar comprobado entero. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Puesta al día pedida por el responsable del proyecto el ${FES}.'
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
  assert.deepEqual(publicas, ['insert into plataformas', 'insert into plataformas'], 'en public.* solo se insertan las 2 plataformas nuevas');
  assert.doesNotMatch(sql, /^\s*(?:truncate|alter|drop|grant|revoke|create)\b/im, 'sin DDL ni permisos');
  assert.doesNotMatch(sql.split('\n').slice(0, 3).join('\n'), /V[ií]ctor/, 'cabecera sin nombres de personas');
  assert.doesNotMatch(sql, /current_date/i, 'la guarda cuenta el día en España');
}
escribir(path.join(destino, 'revision.json'), { versionEsquema: 2, revisionId: nueva.revisionId, hash: nueva.hash,
  revisionAnterior: PREVIA, hashRevisionAnterior: HASH_PREVIA, revisionAnteriorComprobadaEnRemoto: true,
  lecturaPublica: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/lectura-publica/`, etiqueta: ETIQUETA, fechaRadar: FECHA,
  revisionDocumental: HOY, plataformas: escaparate.plataformas.length, ofertas: escaparate.ofertas.length, colecciones,
  vigenciaDias: radar.vigenciaDias, venceTrasEl: ULTIMO, nuevasAltas: A.ofertas.length, ofertasAltas: slugsO, plataformasAltas: slugsP, ofertasReleidas: slugsAct,
  retiradas: RET.length, ofertasRetiradas: slugsRet, cierres: CIERRES, tablasPublicas: ['public.plataformas'],
  estado: 'borrador', aplicadoEnRemoto: false, publicacionWeb: false });
escribir(path.join(DIR, `contraste-${ETIQUETA}.json`), { tipo: 'altas', fecha: FECHA, etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: nueva.revisionId,
  decision: 'Orden de la dirección del 09/12/2026: «lanza la actualización de todo el informe completo», con el documento de investigación del día (segundo barrido). Entra lo que pasa sus fuentes primarias leídas hoy, sin rellenar datos desconocidos: tres clases de Spiko Smart Cash (España, como en la clase en euros, con la misma prueba), el oro en token de DBS, NORVAULT Bacon Series 001 (con los avisos de lo no leído, hasta su cierre del 11/12) y dos productos de HashKey solo para profesionales; dos plataformas nuevas (DBS y NORVAULT). Sale CONDA devolo: su campaña termina esta medianoche. El radar se comprueba entero; sale la web de mercado de Token City, que no se dejó leer, y Token City queda con lo que dice la CNMV. Cartagena 16 queda idéntica y la primera; Hausera, idéntica.',
  archivos: Object.fromEntries(['altas.json', `radar-contraste-${FECHA}.json`, 'cambios-radar.json', ...ARCH_LECT.map(n => `fuentes/${n}`)].map(n => [n, sha(path.join(DIR, n))])),
  altas: { regiones: RS, plataformas: slugsP, ofertas: slugsO }, actualizaciones: slugsAct, retiradas: RET, cierres: A.cierres, cambiosRadar: [...CAMBIADAS],
  lecturasNoValidas: NO_LEIDAS, colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, fuentesRadar: radar.fuentes.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  altas: slugsO, plataformasNuevas: slugsP, retiradas: slugsRet, cambiosRadar: [...CAMBIADAS], lecturaPublica: lectura ? 'comprobada' : 'pendiente' }));
