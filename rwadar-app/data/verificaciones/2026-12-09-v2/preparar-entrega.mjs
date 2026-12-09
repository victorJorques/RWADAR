// Entrega del catálogo «2026-12-09» (sobre la 2026-12-08.2 publicada, 5bf4a476). Entrega documental: el radar y las 124
// plataformas no cambian. Releídas hoy en su fuente primaria (con copia, hora UTC y SHA-256 en fuentes/lecturas-*.json) las fichas
// que el vigía de las 12:32 UTC da como «cambia» (tres de Spiko, Boss Info, Switzerlend y seis de reventa de Brickwise) y las otras
// cinco de Brickwise que da como «no cambia» (re-fechadas; las lecturas del vigía, con segunVigia). mTBILL (su web da 403) y
// Aktionariat (operación nueva que la ficha no recoge) se quedan como estaban. Cartagena 16 y Hausera, idénticas byte a byte, y
// Cartagena 16 la primera. Preparación LOCAL, sin red. Reproducible.
//
//   node rwadar-app/data/verificaciones/2026-12-09-v2/preparar-entrega.mjs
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
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-09', FECHA = '2026-12-09', DESDE = '2026-12-08.2', HOY = '2026-12-09', FES = '09/12/2026';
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

// ---------------------------------------------------------------- partida: la 2026-12-08.2 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
const manifiestoBase = leer(path.join(base, 'manifiesto-catalogo.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length], [124, 48]);
const NP0 = 124, PROTEGIDA_O = 'hausera-cartagena-16', PROTEGIDA_P = 'hausera';
assert.equal(escaparateBase.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera de la base');

// Lo leído como visitante antes de preparar, con la 2026-12-08.2 publicada (precondición).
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

// ---------------------------------------------------------------- radar: igual (entrega documental)
// El radar no se vuelve a comprobar hoy: sigue con su comprobación entera del 08/12 (vale 20 días). catalogo-publico.js
// admite una entrega documental posterior al radar si la última revisión de documentación es de hoy.
assert.ok(!slugsP.length && !Object.keys(A.cambiosRadar || {}).length, 'entrega documental: sin altas ni cambios del radar');
const radar = structuredClone(radarBase);
const CAMBIADAS = new Set();
const RS = [];
// ---------------------------------------------------------------- ofertas
const { erroresDisponibilidad } = require(path.join(ROOT, 'rwadar-movil/lib/disponibilidad-pais.js'));
const CANONICA = /^(?:M[ií]nimo de inversi[oó]n|Acceso desde Espa[ñn]a|Salida|Reembolso)$/;
const plataformasRadar = new Set(radar.plataformas.map(p => p.slug));
const slugsBase = escaparateBase.ofertas.map(o => o.slug);
const slugsO = A.ofertas.map(x => x.oferta.slug);
assert.ok(slugsO.every(s => !slugsBase.includes(s)), 'oferta nueva que ya estaba publicada');
const ACT = A.actualizaciones, slugsAct = ACT.map(x => x.slug);
// Cada oferta caduca, como tarde, el día que su web da como cierre (02/12/2026). Ninguna releída hoy tiene cierre antes de 15 días.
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
// Las plataformas, idénticas (Hausera incluida): la entrega no toca el radar.
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
const ULTIMO = escaparate.ofertas.map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
// Lo que vale: las de la base, como estaban (CONDA devolo hasta el 10/12, por su web; Nomura hasta su cierre del 18/12; las
// demás, al menos hasta el 16/12). Ninguna vence hoy (09/12) ni antes.
const CIERRE_BASE = { 'conda-devolo-bono-2026': '2026-12-10', 'nomura-landport-tokai-obu-yokohama-sugita': '2026-12-18' };
for (const o of escaparate.ofertas) {
  const hasta = masDias(o.verificadaEl, o.vigenciaDias), cierre = CIERRES[o.slug] || CIERRE_BASE[o.slug];
  assert.ok(cierre ? hasta === cierre : hasta >= '2026-12-16', `${o.slug}: vale hasta el ${hasta}`);
}
assert.ok(ULTIMO > FECHA, 'ninguna ficha caduca hoy');
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}): releídas en su fuente tres de Spiko (valor liquidativo del 08/12), ` +
  `Boss Info, Switzerlend y once de reventa de Brickwise; el radar y las demás fichas no cambian. Cartagena 16 y Hausera, sin cambios.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal, verificadoEl: FECHA,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json`,
  nota: `Lote del ${FES} (entrega ${ETIQUETA}): ${escaparate.ofertas.length} fichas (${colecciones.principales} principales, ` +
    `${colecciones.secundario} de reventa y ${colecciones.en_camino} en camino) y ${radar.plataformas.length} plataformas.` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json` };
const manifiesto = { ...manifiestoBase, ofertas_esperadas: escaparate.ofertas.length, colecciones_esperadas: colecciones };
assert.deepEqual(colecciones, { principales: 31, secundario: 13, en_camino: 4 }, 'las mismas colecciones que la 2026-12-08.2');
const sinFechas = x => JSON.parse(JSON.stringify(x), (k, v) => (k === 'verificadoEl' || k === 'consultadaEl' ? undefined : v));
{ // Lo protegido, idéntico; lo demás que no cambia, igual.
  assert.equal(escaparate.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera');
  assert.deepEqual(escaparate.ofertas[0], escaparateBase.ofertas[0], 'Cartagena 16, idéntica');
  // Byte a byte (texto JSON) y la primera: oferta, documentación, plataforma en el radar y en el escaparate.
  assert.equal(JSON.stringify(escaparate.ofertas[0]), JSON.stringify(escaparateBase.ofertas[0]), 'Cartagena 16, byte a byte');
  assert.equal(JSON.stringify(documentos[PROTEGIDA_O]), JSON.stringify(docBase[PROTEGIDA_O]), 'documentación de Cartagena 16, byte a byte');
  assert.equal(JSON.stringify(radar.plataformas.find(p => p.slug === PROTEGIDA_P)), JSON.stringify(radarBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera en el radar, byte a byte');
  assert.equal(JSON.stringify(escaparate.plataformas.find(p => p.slug === PROTEGIDA_P)), JSON.stringify(escaparateBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera en el escaparate, byte a byte');
  assert.ok(!slugsAct.includes(PROTEGIDA_O) && !slugsRet.includes(PROTEGIDA_O), 'Cartagena 16 no se relee ni se retira');
  assert.deepEqual(documentos[PROTEGIDA_O], docBase[PROTEGIDA_O], 'documentación de Cartagena 16, idéntica');
  assert.deepEqual(radar.plataformas.find(p => p.slug === PROTEGIDA_P), radarBase.plataformas.find(p => p.slug === PROTEGIDA_P), 'Hausera en el radar, idéntica');
  assert.deepEqual(escaparate.plataformas, escaparateBase.plataformas, 'plataformas, idénticas (Hausera incluida)');
  assert.deepEqual(radar, radarBase, 'radar, idéntico');
  assert.deepEqual(escaparate.ofertas.map(o => o.slug), escaparateBase.ofertas.map(o => o.slug).filter(s => !slugsRet.includes(s)), 'las mismas ofertas, en su orden, sin las retiradas');
  for (const o of escaparateBase.ofertas) if (!slugsAct.includes(o.slug) && !slugsRet.includes(o.slug)) {
    assert.deepEqual(escaparate.ofertas.find(x => x.slug === o.slug), o, `${o.slug}: igual`);
    assert.deepEqual(documentos[o.slug], docBase[o.slug], `${o.slug}: documentación igual`);
  }
  for (const s of slugsRet) assert.ok(!escaparate.ofertas.some(o => o.slug === s) && !documentos[s], `${s}: retirada`);
}
escribir(path.join(DIR, 'radar-canonico-26.json'), radar);
escribir(path.join(DIR, 'escaparate-publicacion.json'), escaparate);
escribir(path.join(DIR, 'documentacion-ofertas.json'), documentos);
escribir(path.join(DIR, 'manifiesto-catalogo.json'), manifiesto);

// ---------------------------------------------------------------- SQL
const nueva = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: ETIQUETA, versionEsquema: 2 }));
assert.notEqual(nueva.revisionId, PREVIA);
assert.equal(nueva.fecha, '2026-12-08', 'el lote conserva la fecha del radar (08/12): entrega documental');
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
const bloquePublico = ''; // entrega documental: nada en public.*
const cuentaEn = (tabla, slugs, join) => !slugs.length ? '' : join
  ? `\n    or (select count(*) from rwadar_catalogo.plataformas c join public.plataformas p on p.id = c.plataforma_id
      where c.revision_id = v and p.slug in (${slugs.map(q).join(', ')})) <> ${slugs.length}`
  : `\n    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug in (${slugs.map(q).join(', ')})) <> ${slugs.length}`;
const resumenRef = `tres de Spiko, Boss Info, Switzerlend y once de Brickwise releídas; ${ACT.length} ofertas releídas, ${RET.length} retiradas`;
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
    aprobada_referencia = 'Entrega ${ETIQUETA} del ${FES}: ${resumenRef}, comprobada en su fuente ese día. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Ciclo con orden del responsable del proyecto del 09/12/2026.'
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
  `-- Entrega ${ETIQUETA} (preparada el ${FES}) sobre la revisión ${DESDE} (${PREVIA}). Ciclo con orden del responsable del proyecto (09/12/2026).\n` +
  `-- ${resumenRef}; Cartagena 16 y Hausera sin cambios. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}).\n` +
  `-- Generado por rwadar-app/data/verificaciones/${ETIQUETA}-v2/preparar-entrega.mjs; revisar antes de aplicar.\n` +
  nueva.sql.replace('-- El lote entra como BORRADOR. Este fichero nunca lo aprueba ni lo publica.',
    '-- Este aplicador importa y aprueba al final, únicamente si pasan todas las guardas.')
    .replace('begin;', () => 'begin isolation level serializable;\n' + guarda + bloquePublico)
    .replace(/commit;\n$/, () => aprobar + 'commit;\n'));
{
  const sql = fs.readFileSync(archivo, 'utf8');
  const publicas = [...sql.matchAll(/^\s*(insert\s+into|update|delete\s+from)\s+public\.(\w+)/gim)].map(m => `${m[1].toLowerCase()} ${m[2]}`);
  assert.deepEqual(publicas, [], 'nada en public.*');
  assert.doesNotMatch(sql, /^\s*(?:truncate|alter|drop|grant|revoke|create)\b/im, 'sin DDL ni permisos');
  assert.doesNotMatch(sql.split('\n').slice(0, 3).join('\n'), /V[ií]ctor/, 'cabecera sin nombres de personas');
  assert.doesNotMatch(sql, /current_date/i, 'la guarda cuenta el día en España');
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
  decision: 'Orden de la dirección del 09/12/2026 (entrega documental sobre la 2026-12-08.2): se releen en su fuente las fichas que el vigía de las 12:32 UTC da como «cambia» (Spiko EUTBL 2,43 → 2,42 % y USTBL 3,74 → 3,71 %, VL del 08/12 en las tres de Spiko; Boss Info, última operación 7,30 ZCHF el 07/12; Switzerlend, venta más barata 60,00 ZCHF; Brickwise: Plüddemanngasse, Stallhofstraße, Schwarzer Weg, Hinterstoder, Pottendorfer y Cohotel) y se re-fechan las otras cinco de Brickwise, sin cambio de cifras. mTBILL (web con 403) y Aktionariat (operación del 06/12 que la ficha no recoge) conservan su comprobación. El radar no cambia. Cartagena 16 y Hausera, idénticas byte a byte y Cartagena 16 la primera.',
  archivos: Object.fromEntries(['altas.json', ...ARCH_LECT.map(n => `fuentes/${n}`)].map(n => [n, sha(path.join(DIR, n))])),
  altas: { regiones: RS, plataformas: slugsP, ofertas: slugsO }, actualizaciones: slugsAct, notas: Object.fromEntries(ACT.map(x => [x.slug, x.nota])), descartes: A.descartes, retiradas: RET, cambiosRadar: [...CAMBIADAS],
  lecturasNoValidas: NO_LEIDAS, colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, fuentesRadar: radar.fuentes.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  altas: slugsO, plataformasNuevas: slugsP, releidas: slugsAct.length, retiradas: slugsRet, cambiosRadar: [...CAMBIADAS], lecturaPublica: lectura ? 'comprobada' : 'pendiente' }));
