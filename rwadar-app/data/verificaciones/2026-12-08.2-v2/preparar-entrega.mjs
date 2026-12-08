// Entrega del catálogo «2026-12-08.2» (sobre la 2026-12-08 publicada, 41fcbe34). Orden de Víctor del 08/12/2026: «el radar
// todavía cita la página que ya no existe. Pues si ya no existe...». Entrega SOLO DEL RADAR:
//   (1) El radar entero, comprobado hoy (comprobar-radar.mjs → radar-contraste-2026-12-08.json, con las lecturas a mano y
//       los textos con cifras del día de cambios-radar.json): sus fuentes y sus plataformas pasan al 08/12/2026.
//   (2) Daiwa Securities deja de citar la página del MUFG Realty Token Kioicho, que hoy responde 404: su fuente pasa a ser
//       la página de valores tokenizados de Daiwa, leída hoy, y su texto se reescribe con lo que dice esa página.
// Las ofertas NO cambian: mismos datos, mismas fechas, mismo orden y misma documentación (se comprueba byte a byte). No hay
// altas ni retiradas. Cartagena 16 queda idéntica y la primera; Hausera, idéntica (en el escaparate solo cambia la fecha
// de comprobación del radar, como en todas). Si algo las toca, aborta. Preparación LOCAL, sin red. Reproducible.
//
//   node rwadar-app/data/verificaciones/2026-12-08.2-v2/preparar-entrega.mjs
//
// El SQL lo hace todo en una transacción con guardas: no escribe nada en public.*.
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
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-08.2', FECHA = '2026-12-08', DESDE = '2026-12-08', HOY = '2026-12-08', FES = '08/12/2026';
// «Hoy» en la guarda: el día de España, como la base desde la migración 45 (aplicada el 08/12/2026), la web y la app.
const HOY_SQL = "(now() at time zone 'Europe/Madrid')::date";
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const escribir = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n'); };
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const base = path.resolve(DIR, `../${DESDE}-v2`);
const DIA = 86400000;
const masDias = (f, n) => new Date(Date.parse(f + 'T00:00:00Z') + n * DIA).toISOString().slice(0, 10);

// ---------------------------------------------------------------- partida: la 2026-12-08 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
assert.equal(PREVIA, '41fcbe34-eb5d-d913-9c70-c270058bfd95', 'la partida es la 2026-12-08 publicada');
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
const manifiestoBase = leer(path.join(base, 'manifiesto-catalogo.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length, radarBase.fuentes.length], [124, 48, 265]);
const PROTEGIDA_O = 'hausera-cartagena-16', PROTEGIDA_P = 'hausera';
assert.equal(escaparateBase.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera de la base');

// Lo leído como visitante antes de preparar, con la 2026-12-08 publicada (precondición).
const lp = path.join(DIR, 'lectura-publica');
let lectura = null;
if (fs.existsSync(lp)) {
  const pubO = leer(path.join(lp, 'ofertas-v2.json')), pubP = leer(path.join(lp, 'plataformas-v2.json'));
  assert.ok([...pubO, ...pubP].every(x => x.revision_id === PREVIA), `la publicada leída es la ${PREVIA.slice(0, 8)}`);
  assert.equal(pubO.length, 48); assert.equal(pubP.length, 124);
  for (const o of pubO) {
    assert.deepEqual(o.documentacion, docBase[o.slug], `${o.slug}: documentación publicada = base local`);
    const b = escaparateBase.ofertas.find(x => x.slug === o.slug);
    assert.deepEqual([o.verificada_el, o.vigencia_dias, o.coleccion], [b.verificadaEl, b.vigenciaDias, b.coleccion], `${o.slug}: fecha, vigencia y colección publicadas = base local`);
  }
  // El radar publicado es el de la base local (texto a texto), para que lo que cambia salga de lo que hay de verdad.
  for (const p of pubP) {
    const b = radarBase.plataformas.find(x => x.slug === p.slug); assert.ok(b, `${p.slug}: en el radar local`);
    for (const c of ['estadoOperativo', 'licenciaRegistro', 'acceso']) assert.deepEqual([p.verificacion_local[c].estado, p.verificacion_local[c].detalle], [b[c].estado, b[c].detalle], `${p.slug}: ${c} publicado = base local`);
    const alertas = l => l.map(a => `${a.codigo} · ${a.detalle}`).sort(); // la vista no garantiza el orden de las alertas
    assert.deepEqual(alertas(p.verificacion_local.alertasCriticas), alertas(b.alertasCriticas), `${p.slug}: alertas publicadas = base local`);
  }
  lectura = fs.readFileSync(path.join(lp, 'hora-lectura.txt'), 'utf8').split('\n')[0];
}

// ---------------------------------------------------------------- radar
// cambios-radar.json: la fuente sustituida (Daiwa) y los textos que cambian; lecturas a mano de lo que la captura no confirma.
const COMPROBACIONES = leer(path.join(ROOT, 'rwadar-app/data/comprobaciones-fuentes.json')).fuentes;
const CAMBIOS_RADAR = leer(path.join(DIR, 'cambios-radar.json'));
assert.equal(CAMBIOS_RADAR.fecha, FECHA);
assert.deepEqual(Object.keys(CAMBIOS_RADAR.fuentes), [], 'sin cambios de URL sueltos');
assert.deepEqual(Object.keys(CAMBIOS_RADAR.retiradas), [], 'no se retira ninguna fuente');
for (const c of CAMBIOS_RADAR.comprobacionesCambiadas || []) {
  assert.deepEqual(COMPROBACIONES[c.id], c.ahora, `${c.id}: comprobaciones-fuentes.json no lleva lo apuntado en cambios-radar.json`);
  assert.notDeepEqual(c.antes, c.ahora, `${c.id}: apuntada como cambiada y es igual`);
}
const radar = structuredClone(radarBase);
const SUSTITUIDAS = [];
for (const [id, s] of Object.entries(CAMBIOS_RADAR.sustituciones || {})) {
  const i = radar.fuentes.findIndex(f => f.id === id); assert.ok(i >= 0, id);
  assert.deepEqual([radar.fuentes[i].id, radar.fuentes[i].url], [s.antes.id, s.antes.url], `${id}: la fuente de partida`);
  assert.equal(sha(path.join(DIR, s.lectura.archivo)), s.lectura.sha256, `${s.nueva.id}: copia con su SHA-256`);
  assert.ok(s.lectura.horaUtc.startsWith(FECHA) && s.lectura.http === 200, `${s.nueva.id}: lectura de hoy`);
  assert.deepEqual(COMPROBACIONES[s.nueva.id], s.comprobaciones, `${s.nueva.id}: comprobaciones-fuentes.json`);
  if (s.nueva.id !== id) {
    assert.ok(!radar.fuentes.some(f => f.id === s.nueva.id), `${s.nueva.id}: ya estaba en el radar`);
    assert.ok(!(id in COMPROBACIONES), `${id}: la fuente retirada sigue en comprobaciones-fuentes.json`);
  }
  // La página de antes, leída hoy: ya no existe (404). Por eso se sustituye.
  assert.equal(sha(path.join(DIR, s.antes.lectura.archivo)), s.antes.lectura.sha256, `${id}: copia de la página de antes`);
  assert.ok(s.antes.lectura.horaUtc.startsWith(FECHA) && s.antes.lectura.http === 404, `${id}: la página de antes respondió hoy 404`);
  radar.fuentes[i] = { ...s.nueva, primaria: true, consultadaEl: FECHA };
  SUSTITUIDAS.push({ antes: id, ahora: s.nueva.id });
}
// Fuentes que se añaden hoy: una página a la que ahora remite otra fuente del radar, leída hoy (copia, hora y SHA-256).
const NUEVAS = [];
for (const n of CAMBIOS_RADAR.fuentesNuevas || []) {
  const f = n.fuente;
  assert.deepEqual(Object.keys(f).sort(), ['id', 'tipo', 'titulo', 'url']);
  assert.ok(!radar.fuentes.some(x => x.id === f.id || x.url === f.url), `${f.id}: ya estaba en el radar`);
  assert.equal(sha(path.join(DIR, n.lectura.archivo)), n.lectura.sha256, `${f.id}: copia con su SHA-256`);
  assert.ok(n.lectura.horaUtc.startsWith(FECHA) && n.lectura.http === 200, `${f.id}: lectura de hoy`);
  assert.deepEqual(COMPROBACIONES[f.id], n.comprobaciones, `${f.id}: comprobaciones-fuentes.json`);
  const copia = fs.readFileSync(path.join(DIR, n.lectura.archivo), 'utf8').replace(/\s+/g, ' ');
  for (const pat of n.comprobaciones) assert.match(copia, new RegExp(pat, 'i'), `${f.id}: la copia de hoy no dice /${pat}/`);
  radar.fuentes.push({ ...f, primaria: true, consultadaEl: FECHA });
  NUEVAS.push(f.id);
}
const CAMBIADAS = new Set();
for (const [slug, c] of Object.entries(CAMBIOS_RADAR.plataformas || {})) {
  assert.notEqual(slug, PROTEGIDA_P, 'Hausera no se toca');
  const p = radar.plataformas.find(x => x.slug === slug); assert.ok(p, slug);
  assert.ok(Object.keys(c).every(k => ['estadoOperativo', 'licenciaRegistro', 'acceso', 'alertasCriticas'].includes(k)), `${slug}: solo cambian los textos de la verificación`);
  Object.assign(p, c); CAMBIADAS.add(slug);
  assert.notDeepEqual(p, radarBase.plataformas.find(x => x.slug === slug), `${slug}: está en cambios-radar.json y no cambia`);
}
const idsRadar = new Set(radar.fuentes.map(f => f.id));
assert.equal(idsRadar.size, radar.fuentes.length, 'ids de fuente únicos');
const usadasPor = p => [...['estadoOperativo', 'licenciaRegistro', 'acceso'].flatMap(c => p[c].fuentes), ...p.alertasCriticas.flatMap(a => a.fuentes)];
for (const p of radar.plataformas) assert.ok(usadasPor(p).every(id => idsRadar.has(id)), `${p.slug}: usa una fuente que ya no está en el radar`);
// El radar de partida ya trae 5 fuentes que ninguna plataforma cita en su verificación; esta entrega no deja ninguna más.
const sinCitar = r => r.fuentes.filter(f => !r.plataformas.some(p => usadasPor(p).includes(f.id))).map(f => f.id);
assert.deepEqual(sinCitar(radar), sinCitar(radarBase), 'ninguna fuente más queda sin plataforma que la cite');
const CONTRASTE_HOY = leer(path.join(DIR, `radar-contraste-${FECHA}.json`));
assert.equal(CONTRASTE_HOY.fecha, FECHA);
assert.deepEqual([CONTRASTE_HOY.fuentes, CONTRASTE_HOY.correctas, CONTRASTE_HOY.bloqueos.length], [radar.fuentes.length, radar.fuentes.length, 0], 'todas las fuentes del radar, comprobadas hoy');
assert.deepEqual(CONTRASTE_HOY.contraste.map(c => [c.id, c.url]), radar.fuentes.map(f => [f.id, f.url]), 'el contraste de hoy es el de estas fuentes');
assert.ok(CONTRASTE_HOY.contraste.every(c => c.ok === true && String(c.capturadoEl || '').startsWith(FECHA)), 'cada fuente, con su lectura de hoy');
radar.verificadoEl = FECHA;
radar.fuentes = radar.fuentes.map(f => ({ ...f, consultadaEl: FECHA }));
const nManual = CONTRASTE_HOY.contraste.filter(c => c.manual).length, nSust = SUSTITUIDAS.length;
assert.equal(NUEVAS.length, 1, 'el texto del alcance está escrito para una fuente nueva');
radar.alcance = `Revisión editorial de fuentes primarias del ${FES}: las ${radar.fuentes.length - NUEVAS.length} fuentes del radar se volvieron a consultar sin sesión y siguen diciendo lo que respaldan (${nManual} por lectura a mano y ${nSust} sustituida por otra página primaria de la misma entidad, porque la de antes ya no existe). La entrega ${ETIQUETA} no añade plataformas y añade ${NUEVAS.length} fuente leída el mismo día. No acredita onboarding, oferta abierta ni rentabilidad.`;
assert.ok(radar.alcance.length <= 500, `alcance del radar: ${radar.alcance.length} caracteres`);
assert.equal(radar.vigenciaDias, 20);
const fuentePorId = new Map(radar.fuentes.map(f => [f.id, f]));
const conFuentes = campo => ({ ...campo, fuentes: campo.fuentes.map(id => fuentePorId.get(id)) });
// La página que ya no existe no queda citada en ningún sitio del radar.
assert.ok(!JSON.stringify(radar).includes('mufg_kioicho'), 'el radar ya no cita la página de Kioicho');
{ const d = radar.plataformas.find(p => p.slug === 'daiwa-securities');
  assert.deepEqual([...new Set(usadasPor(d))].map(id => fuentePorId.get(id).url), ['https://www.daiwa.jp/products/securitytoken/'], 'Daiwa cita solo su página de valores tokenizados');
  assert.ok(!/Kioicho|MUFG|01\/12 al 08\/12/.test(JSON.stringify(d)), 'Daiwa ya no habla de la emisión cerrada'); }
// Sin promesas ni invitaciones en los textos que cambian.
for (const [slug, c] of Object.entries(CAMBIOS_RADAR.plataformas)) assert.doesNotMatch(JSON.stringify(c), /oportunidad|garantiz|invierte|invertir en/i, `${slug}: texto que cambia`);

// ---------------------------------------------------------------- ofertas: iguales
const escaparate = structuredClone(escaparateBase);
const documentos = structuredClone(docBase);
escaparate.plataformas = radar.plataformas.map(p => {
  const antes = escaparateBase.plataformas.find(x => x.slug === p.slug); assert.ok(antes, `${p.slug}: ya estaba`);
  return { slug: p.slug, verificacionLocal: { ...antes.verificacionLocal, verificadoEl: FECHA,
    estadoOperativo: conFuentes(p.estadoOperativo), licenciaRegistro: conFuentes(p.licenciaRegistro), acceso: conFuentes(p.acceso),
    alertasCriticas: p.alertasCriticas.map(conFuentes) } };
});
assert.deepEqual(escaparate.plataformas.map(p => p.slug), escaparateBase.plataformas.map(p => p.slug), 'las mismas plataformas, en su orden');
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
assert.deepEqual(colecciones, { principales: 31, secundario: 13, en_camino: 4 });
const ULTIMO = escaparate.ofertas.map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
assert.equal(ULTIMO, revisionDesde.venceTrasEl, 'la primera ficha que caduca es la misma que en la 2026-12-08');
assert.ok(ULTIMO > FECHA, 'ninguna ficha caduca hoy');
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}): el radar se comprueba entero ese día y Daiwa Securities deja de citar la ` +
  `página del MUFG Realty Token Kioicho, que ya no existe (pasa a su página de valores tokenizados); las ofertas no cambian. Cartagena 16 y Hausera, sin cambios.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal, verificadoEl: FECHA,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json`,
  nota: `Lote del ${FES} (entrega ${ETIQUETA}): ${escaparate.ofertas.length} fichas (${colecciones.principales} principales, ` +
    `${colecciones.secundario} de reventa y ${colecciones.en_camino} en camino) y ${radar.plataformas.length} plataformas.` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json`, plataformas: radar.plataformas.length, fuentesPrimarias: radar.fuentes.length, verificadoEl: FECHA };
const manifiesto = structuredClone(manifiestoBase);
const sinFechas = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'verificadoEl' || k === 'consultadaEl' ? undefined : v));
{ // Lo protegido, idéntico; las ofertas, idénticas; lo demás que no cambia, igual.
  assert.equal(escaparate.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera');
  assert.deepEqual(escaparate.ofertas[0], escaparateBase.ofertas[0], 'Cartagena 16, idéntica');
  assert.deepEqual(documentos[PROTEGIDA_O], docBase[PROTEGIDA_O], 'documentación de Cartagena 16, idéntica');
  assert.deepEqual(radar.plataformas.find(p => p.slug === PROTEGIDA_P), radarBase.plataformas.find(p => p.slug === PROTEGIDA_P), 'Hausera en el radar, idéntica');
  assert.deepEqual(sinFechas(escaparate.plataformas.find(p => p.slug === PROTEGIDA_P)), sinFechas(escaparateBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera, idéntica salvo la fecha de comprobación del radar');
  assert.ok(!CAMBIADAS.has(PROTEGIDA_P));
  assert.equal(JSON.stringify(escaparate.ofertas), JSON.stringify(escaparateBase.ofertas), 'las ofertas, idénticas y en su orden');
  assert.equal(JSON.stringify(documentos), JSON.stringify(docBase), 'la documentación de las ofertas, idéntica');
  for (const p of escaparateBase.plataformas) {
    const n = escaparate.plataformas.find(x => x.slug === p.slug);
    if (!CAMBIADAS.has(p.slug)) assert.deepEqual(sinFechas(n), sinFechas(p), `${p.slug}: igual salvo las fechas`);
    assert.equal(n.verificacionLocal.verificadoEl, FECHA);
  }
  for (const p of radarBase.plataformas) if (!CAMBIADAS.has(p.slug)) assert.deepEqual(radar.plataformas.find(x => x.slug === p.slug), p, `${p.slug}: radar igual`);
  assert.deepEqual(radar.plataformas.map(p => [p.slug, p.nombre, p.fechaCanonicaConservada]), radarBase.plataformas.map(p => [p.slug, p.nombre, p.fechaCanonicaConservada]), 'las mismas plataformas, con su fecha canónica');
  assert.ok(radar.fuentes.every(f => f.consultadaEl === FECHA), 'todas las fuentes, consultadas hoy');
  // Las fuentes que no se sustituyen conservan su id, su tipo, su título y su URL.
  const sust = new Set([...SUSTITUIDAS.map(s => s.ahora), ...NUEVAS]);
  assert.equal(radar.fuentes.length, radarBase.fuentes.length + NUEVAS.length);
  assert.deepEqual(radar.fuentes.filter(f => !sust.has(f.id)).map(({ consultadaEl, ...f }) => f),
    radarBase.fuentes.filter(f => !SUSTITUIDAS.some(s => s.antes === f.id)).map(({ consultadaEl, ...f }) => f), 'las demás fuentes, iguales salvo la fecha');
  assert.ok(!JSON.stringify(escaparate.plataformas).includes('mufg_kioicho'), 'ninguna plataforma cita ya la página de Kioicho');
}
escribir(path.join(DIR, 'radar-canonico-26.json'), radar);
escribir(path.join(DIR, 'escaparate-publicacion.json'), escaparate);
escribir(path.join(DIR, 'documentacion-ofertas.json'), documentos);
escribir(path.join(DIR, 'manifiesto-catalogo.json'), manifiesto);
assert.equal(sha(path.join(DIR, 'documentacion-ofertas.json')), sha(path.join(base, 'documentacion-ofertas.json')), 'documentacion-ofertas.json, byte a byte la de la 2026-12-08');
assert.equal(sha(path.join(DIR, 'manifiesto-catalogo.json')), sha(path.join(base, 'manifiesto-catalogo.json')), 'manifiesto, byte a byte el de la 2026-12-08');

// ---------------------------------------------------------------- SQL
const nueva = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: ETIQUETA, versionEsquema: 2 }));
assert.notEqual(nueva.revisionId, PREVIA);
assert.equal(nueva.fecha, FECHA, 'el lote lleva la fecha del radar comprobado hoy');
// Las 48 ofertas entran en el SQL exactamente como en la 2026-12-08 (salvo el identificador de la revisión).
{ const filasOfertas = (sql, id) => sql.split('\n').filter(l => l.startsWith('insert into rwadar_catalogo.ofertas ')).map(l => l.split(id).join('<revisión>'));
  const a = filasOfertas(previa.sql, PREVIA), b = filasOfertas(nueva.sql, nueva.revisionId);
  assert.equal(b.length, 48); assert.deepEqual(b, a, 'las ofertas del SQL, byte a byte las de la 2026-12-08'); }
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
const resumenRef = `el radar entero, comprobado ese día (${radar.fuentes.length} fuentes, ${NUEVAS.length} nueva); Daiwa Securities deja de citar la página del MUFG Realty Token Kioicho, que ya no existe; ${CAMBIADAS.size} plataformas con texto del radar cambiado; las ofertas no cambian`;
const aprobar = `do $aprobar$
declare v uuid := '${nueva.revisionId}';
begin
  if (select count(*) from rwadar_catalogo.plataformas where revision_id = v) <> ${escaparate.plataformas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v) <> ${escaparate.ofertas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'principales') <> ${colecciones.principales}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'secundario') <> ${colecciones.secundario}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'en_camino') <> ${colecciones.en_camino}
    or (select count(*) from rwadar_catalogo.fuentes where revision_id = v) <> ${radar.fuentes.length}
    or (select count(*) from rwadar_catalogo.fuentes where revision_id = v and url like '%mufg_kioicho%') <> 0
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug = '${PROTEGIDA_O}') <> 1 then
    raise exception 'Catálogo incompleto: se conserva el lote anterior';
  end if;
  update rwadar_catalogo.revisiones set estado = 'aprobada', aprobada_el = now(),
    aprobada_referencia = 'Entrega ${ETIQUETA} del ${FES}: ${resumenRef}. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Ciclo con orden del responsable del proyecto del ${FES}.'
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
  `-- Entrega ${ETIQUETA} (preparada el ${FES}) sobre la revisión ${DESDE} (${PREVIA}). Ciclo con orden del responsable del proyecto (${FES}).\n` +
  `-- Solo el radar: ${resumenRef}; Cartagena 16 y Hausera sin cambios. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}).\n` +
  `-- Generado por rwadar-app/data/verificaciones/${ETIQUETA}-v2/preparar-entrega.mjs; revisar antes de aplicar.\n` +
  nueva.sql.replace('-- El lote entra como BORRADOR. Este fichero nunca lo aprueba ni lo publica.',
    '-- Este aplicador importa y aprueba al final, únicamente si pasan todas las guardas.')
    .replace('begin;', () => 'begin isolation level serializable;\n' + guarda)
    .replace(/commit;\n$/, () => aprobar + 'commit;\n'));
{
  const sql = fs.readFileSync(archivo, 'utf8');
  const publicas = [...sql.matchAll(/^\s*(insert\s+into|update|delete\s+from)\s+public\.(\w+)/gim)].map(m => `${m[1].toLowerCase()} ${m[2]}`);
  assert.deepEqual(publicas, [], 'nada en public.*');
  assert.doesNotMatch(sql, /^\s*(?:truncate|alter|drop|grant|revoke|create)\b/im, 'sin DDL ni permisos');
  assert.doesNotMatch(sql.split('\n').slice(0, 3).join('\n'), /V[ií]ctor/, 'cabecera sin nombres de personas');
  assert.doesNotMatch(sql, /current_date/i, 'la guarda cuenta el día en España');
  assert.ok(!nueva.sql.includes('mufg_kioicho'), 'ningún insert lleva la página de Kioicho');
  assert.equal(sql.split('mufg_kioicho').length - 1, 1, 'solo la nombra la comprobación final, que exige que no esté');
}
escribir(path.join(destino, 'revision.json'), { versionEsquema: 2, revisionId: nueva.revisionId, hash: nueva.hash,
  revisionAnterior: PREVIA, hashRevisionAnterior: HASH_PREVIA, revisionAnteriorComprobadaEnRemoto: true,
  lecturaPublica: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/lectura-publica/`, etiqueta: ETIQUETA, fechaRadar: FECHA,
  revisionDocumental: HOY, plataformas: escaparate.plataformas.length, ofertas: escaparate.ofertas.length, colecciones,
  vigenciaDias: radar.vigenciaDias, venceTrasEl: ULTIMO, nuevasAltas: 0, ofertasAltas: [], plataformasAltas: [], ofertasReleidas: [],
  retiradas: 0, ofertasRetiradas: [], cambiosRadar: [...CAMBIADAS], fuentesSustituidas: SUSTITUIDAS, fuentesNuevas: NUEVAS, fuentesRadar: radar.fuentes.length, tablasPublicas: [],
  estado: 'borrador', aplicadoEnRemoto: false, publicacionWeb: false });
escribir(path.join(DIR, `contraste-${ETIQUETA}.json`), { tipo: 'radar', fecha: FECHA, etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: nueva.revisionId,
  decision: 'Orden de la dirección del 08/12/2026: «el radar todavía cita la página que ya no existe. Pues si ya no existe...». Entrega solo del radar: se comprueba entero hoy (sus fuentes y sus plataformas pasan al 08/12/2026) y Daiwa Securities deja de citar la página del MUFG Realty Token Kioicho, que responde 404, y cita su página de valores tokenizados, leída hoy, con el texto que esa página respalda. Los textos del radar con una cifra del día se ponen al día solo donde su comprobación ya no cuadraba. Las ofertas no cambian (datos, fechas, orden y documentación idénticos); no hay altas ni retiradas. Cartagena 16 y Hausera, idénticas y las primeras.',
  archivos: Object.fromEntries([`radar-contraste-${FECHA}.json`, 'cambios-radar.json', ...fs.readdirSync(path.join(DIR, 'fuentes')).filter(n => /^lecturas-.*\.json$/.test(n)).sort().map(n => `fuentes/${n}`)].map(n => [n, sha(path.join(DIR, n))])),
  altas: { regiones: [], plataformas: [], ofertas: [] }, actualizaciones: [], retiradas: [], cambiosRadar: [...CAMBIADAS], fuentesSustituidas: SUSTITUIDAS, fuentesNuevas: NUEVAS,
  comprobacionesCambiadas: (CAMBIOS_RADAR.comprobacionesCambiadas || []).map(c => c.id), lecturasAMano: nManual, colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, fuentesRadar: radar.fuentes.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  altas: [], plataformasNuevas: [], releidas: 0, retiradas: [], cambiosRadar: [...CAMBIADAS], fuentesSustituidas: SUSTITUIDAS, fuentesNuevas: NUEVAS, lecturasAMano: nManual,
  lecturaPublica: lectura ? 'comprobada' : 'pendiente' }));
