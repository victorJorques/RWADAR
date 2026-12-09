// Entrega del catálogo «2026-12-09.2» (corrección sobre la 2026-12-09 publicada, 6ba6941a). En la 2026-12-09 se puso al día
// la rentabilidad mostrada de dos fichas de Spiko (EUTBL 2,43 → 2,42 % y USTBL 3,74 → 3,71 %, valor liquidativo del 08/12),
// pero en esas dos fichas quedaron con la cifra vieja y la fecha nueva la métrica «Rentabilidad publicada · 31 días ·
// 08/12/2026» y la referencia «Rentabilidad publicada · 31 días» (fechaDato 2026-12-08) de la documentación. Esta entrega
// cambia SOLO esos cuatro valores, con las lecturas de hoy de la 2026-12-09 (no se vuelve a leer ninguna fuente: se
// comprueban sus copias, hora y SHA-256 en ../2026-12-09-v2/fuentes/). Lo demás, idéntico: radar, plataformas, manifiesto,
// las otras 46 ofertas y su documentación byte a byte; Cartagena 16 y Hausera idénticas y Cartagena 16 la primera. Comprueba
// además que en cada oferta de Spiko la métrica y la referencia de la rentabilidad publicada dicen lo mismo que
// `rentabilidad.mostrada`. Preparación LOCAL, sin red. Reproducible.
//
//   node rwadar-app/data/verificaciones/2026-12-09.2-v2/preparar-entrega.mjs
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
const ETIQUETA = process.env.RWADAR_ETIQUETA || '2026-12-09.2', FECHA = '2026-12-09', DESDE = '2026-12-09', HOY = '2026-12-09', FES = '09/12/2026';
// «Hoy» en la guarda: el día de España, como la base desde la migración 45 (aplicada el 08/12/2026), la web y la app.
const HOY_SQL = "(now() at time zone 'Europe/Madrid')::date";
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const escribir = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n'); };
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const base = path.resolve(DIR, `../${DESDE}-v2`);
const plano = t => t.replace(/\s+/g, ' ');
const DIA = 86400000;
const masDias = (f, n) => new Date(Date.parse(f + 'T00:00:00Z') + n * DIA).toISOString().slice(0, 10);

// ---------------------------------------------------------------- partida: la 2026-12-09 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
assert.equal(PREVIA, '6ba6941a-3682-517f-7a4c-afa66aaed2ca', 'la partida es la 2026-12-09 publicada');
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
const manifiestoBase = leer(path.join(base, 'manifiesto-catalogo.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length], [124, 48]);
const PROTEGIDA_O = 'hausera-cartagena-16', PROTEGIDA_P = 'hausera';
assert.equal(escaparateBase.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera de la base');

// Lo leído como visitante antes de preparar, con la 2026-12-09 publicada (precondición).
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
    // (la vista pública oculta las cifras de algunas fichas; las de Spiko se publican tal cual)
    if (o.plataforma_slug === 'spiko') assert.deepEqual([o.metricas, o.rentabilidad], [b.metricas, b.rentabilidad], `${o.slug}: métricas y rentabilidad publicadas = base local`);
  }
  // Lo que se corrige está de verdad publicado así.
  assert.equal(pubO.find(o => o.slug === 'spiko-letras-del-tesoro-euro').metricas.at(-1).valor, '2,43 %', 'publicado: EUTBL con la cifra vieja');
  assert.equal(pubO.find(o => o.slug === 'spiko-letras-del-tesoro-dolar').metricas.at(-1).valor, '3,74 %', 'publicado: USTBL con la cifra vieja');
  lectura = fs.readFileSync(path.join(lp, 'hora-lectura.txt'), 'utf8').split('\n')[0];
}

// ---------------------------------------------------------------- las lecturas de hoy (las de la 2026-12-09, sin releer)
const LECT_BASE = ['lecturas-curl.json', 'lecturas-releidas.json'];
const L = {};
for (const n of LECT_BASE) Object.assign(L, leer(path.join(base, 'fuentes', n)));
const copiaHoy = id => {
  const l = L[id]; assert.ok(l, `${id}: sin lectura en la ${DESDE}`);
  assert.ok(l.horaUtc.startsWith(FECHA) && l.http === 200, `${id}: lectura de hoy con HTTP 200`);
  assert.equal(sha(path.join(base, l.archivo)), l.sha256, `${id}: copia con su SHA-256`);
  return { ...l, texto: plano(fs.readFileSync(path.join(base, l.archivo), 'utf8')) };
};
// Cada corrección: la cifra que da la API pública de Spiko (monthlyYield, publicada el 08/12) y la que enseña su página.
const CORRECCIONES = [
  { slug: 'spiko-letras-del-tesoro-euro', antes: '2,43 %', ahora: '2,42 %', api: 'spiko-api-eutbl-yield', pagina: 'spiko-data-eutbl',
    yield: '0.0242', literalPagina: ['30D YIELD 2.42% Annualised', 'LATEST NAV 1.0646 2026-12-08'],
    metrica: 'Rentabilidad publicada · 31 días · 08/12/2026', referencia: 'Rentabilidad publicada · 31 días', fuenteRef: 'https://data.spiko.io/eutbl/' },
  { slug: 'spiko-letras-del-tesoro-dolar', antes: '3,74 %', ahora: '3,71 %', api: 'spiko-api-ustbl-yield', pagina: 'spiko-data-ustbl',
    yield: '0.0371', literalPagina: ['30D YIELD 3.71% Annualised', 'LATEST NAV 1.1056 2026-12-08'],
    metrica: 'Rentabilidad publicada · 31 días · 08/12/2026 · en USD', referencia: 'Rentabilidad publicada · 31 días', fuenteRef: 'https://data.spiko.io/ustbl/' },
];
const LECTURAS = {};
for (const c of CORRECCIONES) {
  const a = copiaHoy(c.api), p = copiaHoy(c.pagina);
  assert.ok(a.texto.includes(`"monthlyYield":"${c.yield}"`) && a.texto.includes('"updatedAt":"2026-12-08T'), `${c.slug}: la API de hoy no da ${c.yield} publicado el 08/12`);
  for (const x of c.literalPagina) assert.ok(p.texto.includes(x), `${c.slug}: la página de hoy no dice «${x}»`);
  assert.equal((Number(c.yield) * 100).toFixed(2).replace('.', ',') + ' %', c.ahora, `${c.slug}: ${c.yield} es ${c.ahora}`);
  assert.equal(p.url, c.fuenteRef, `${c.slug}: la referencia cita la página leída`);
  for (const [id, l] of [[c.api, a], [c.pagina, p]]) LECTURAS[id] = { url: l.url, horaUtc: l.horaUtc, http: l.http, archivo: `../${DESDE}-v2/${l.archivo}`, sha256: l.sha256 };
}

// ---------------------------------------------------------------- las dos fichas, corregidas
const escaparate = structuredClone(escaparateBase);
const documentos = structuredClone(docBase);
const CAMBIOS = [];
for (const c of CORRECCIONES) {
  const o = escaparate.ofertas.find(x => x.slug === c.slug), d = documentos[c.slug];
  assert.equal(o.rentabilidad.mostrada, c.ahora, `${c.slug}: la 2026-12-09 ya muestra ${c.ahora}`);
  assert.deepEqual([o.verificadaEl, o.vigenciaDias, d.revisadaEl], [FECHA, 15, FECHA], `${c.slug}: releída el ${FES} (no cambia)`);
  const m = o.metricas.filter(x => x.etiqueta === c.metrica); assert.equal(m.length, 1, `${c.slug}: métrica «${c.metrica}»`);
  assert.equal(m[0].valor, c.antes, `${c.slug}: la métrica tenía la cifra vieja`);
  m[0].valor = c.ahora; CAMBIOS.push({ slug: c.slug, campo: `oferta.metricas[«${c.metrica}»].valor`, antes: c.antes, ahora: c.ahora });
  const r = d.referencias.filter(x => x.etiqueta === c.referencia); assert.equal(r.length, 1, `${c.slug}: referencia «${c.referencia}»`);
  assert.deepEqual([r[0].valor, r[0].fechaDato, r[0].fechaConsulta, r[0].fuente], [c.antes, '2026-12-08', FECHA, c.fuenteRef], `${c.slug}: la referencia tenía la cifra vieja con fecha nueva`);
  r[0].valor = c.ahora; CAMBIOS.push({ slug: c.slug, campo: `documentacion.referencias[«${c.referencia}»].valor`, antes: c.antes, ahora: c.ahora });
  // Ni en español («2,43 %») ni en inglés («2.43%») queda la cifra vieja en la ficha.
  const viejo = c.antes.replace(' %', ''), viejoEn = viejo.replace(',', '.');
  assert.ok(!JSON.stringify({ o, d }).includes(viejo) && !JSON.stringify({ o, d }).includes(viejoEn + '%') && !JSON.stringify({ o, d }).includes(viejoEn + ' %'), `${c.slug}: queda la cifra vieja`);
  // Lo demás de la ficha, igual: solo esos dos valores.
  const ob = structuredClone(escaparateBase.ofertas.find(x => x.slug === c.slug)), db = structuredClone(docBase[c.slug]);
  ob.metricas.find(x => x.etiqueta === c.metrica).valor = c.ahora; db.referencias.find(x => x.etiqueta === c.referencia).valor = c.ahora;
  assert.equal(JSON.stringify(o), JSON.stringify(ob), `${c.slug}: solo cambia la métrica`);
  assert.equal(JSON.stringify(d), JSON.stringify(db), `${c.slug}: solo cambia la referencia`);
}
assert.equal(CAMBIOS.length, 4);
// En cada oferta de Spiko, la métrica y la referencia de la rentabilidad publicada dicen lo mismo que rentabilidad.mostrada.
const RENT = /^(?:Rentabilidad publicada|Rendimiento neto publicado)\b/;
const SPIKO = escaparate.ofertas.filter(o => o.plataformaSlug === 'spiko');
assert.ok(SPIKO.length >= 4, 'las ofertas de Spiko');
for (const o of SPIKO) {
  const m = o.metricas.filter(x => RENT.test(x.etiqueta)), r = documentos[o.slug].referencias.filter(x => RENT.test(x.etiqueta));
  assert.ok(o.rentabilidad?.mostrada && r.length >= 1, `${o.slug}: rentabilidad mostrada y su referencia`);
  for (const x of [...m, ...r]) assert.equal(x.valor, o.rentabilidad.mostrada, `${o.slug}: «${x.etiqueta}» dice ${x.valor} y la rentabilidad mostrada ${o.rentabilidad.mostrada}`);
}
const SLUGS = CORRECCIONES.map(c => c.slug);

// ---------------------------------------------------------------- escaparate y manifiesto
const radar = structuredClone(radarBase);
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
const ULTIMO = escaparate.ofertas.map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
assert.equal(ULTIMO, revisionDesde.venceTrasEl, 'la primera ficha que caduca es la misma que en la 2026-12-09');
assert.ok(ULTIMO > FECHA, 'ninguna ficha caduca hoy');
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}): corrección de dos fichas de Spiko que la ${DESDE} dejó a medias: ` +
  `la métrica y la referencia de su rentabilidad publicada (valor liquidativo del 08/12) pasan a la cifra que ya mostraban ` +
  `(Letras del Tesoro euro 2,42 % y dólar 3,71 %); nada más cambia. Cartagena 16 y Hausera, sin cambios.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json` };
const manifiesto = structuredClone(manifiestoBase);
assert.deepEqual(colecciones, { principales: 31, secundario: 13, en_camino: 4 }, 'las mismas colecciones que la 2026-12-09');
{ // Lo protegido, idéntico byte a byte; lo demás, igual.
  assert.equal(escaparate.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera');
  assert.equal(JSON.stringify(escaparate.ofertas[0]), JSON.stringify(escaparateBase.ofertas[0]), 'Cartagena 16, byte a byte');
  assert.equal(JSON.stringify(documentos[PROTEGIDA_O]), JSON.stringify(docBase[PROTEGIDA_O]), 'documentación de Cartagena 16, byte a byte');
  assert.equal(JSON.stringify(radar.plataformas.find(p => p.slug === PROTEGIDA_P)), JSON.stringify(radarBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera en el radar, byte a byte');
  assert.equal(JSON.stringify(escaparate.plataformas.find(p => p.slug === PROTEGIDA_P)), JSON.stringify(escaparateBase.plataformas.find(p => p.slug === PROTEGIDA_P)), 'Hausera en el escaparate, byte a byte');
  assert.ok(!SLUGS.includes(PROTEGIDA_O));
  assert.equal(JSON.stringify(escaparate.plataformas), JSON.stringify(escaparateBase.plataformas), 'plataformas, byte a byte (Hausera incluida)');
  assert.deepEqual(escaparate.ofertas.map(o => o.slug), escaparateBase.ofertas.map(o => o.slug), 'las mismas ofertas, en su orden');
  for (const [i, o] of escaparateBase.ofertas.entries()) if (!SLUGS.includes(o.slug)) {
    assert.equal(JSON.stringify(escaparate.ofertas[i]), JSON.stringify(o), `${o.slug}: byte a byte`);
    assert.equal(JSON.stringify(documentos[o.slug]), JSON.stringify(docBase[o.slug]), `${o.slug}: documentación byte a byte`);
  }
  assert.deepEqual(Object.keys(documentos), Object.keys(docBase));
  const { fuente: f1, ofertas: o1, ...resto1 } = escaparate, { fuente: f0, ofertas: o0, ...resto0 } = escaparateBase;
  assert.equal(JSON.stringify(resto1), JSON.stringify(resto0), 'el resto del escaparate, igual');
  const { notaOrigen: n1, actualizacionLocal: a1, actualizacionRadarLocal: r1, ...ff1 } = f1, { notaOrigen: n0, actualizacionLocal: a0, actualizacionRadarLocal: r0, ...ff0 } = f0;
  assert.equal(JSON.stringify(ff1), JSON.stringify(ff0), 'la fuente del escaparate, igual salvo la nota y los archivos de la entrega');
}
escribir(path.join(DIR, 'radar-canonico-26.json'), radar);
escribir(path.join(DIR, 'escaparate-publicacion.json'), escaparate);
escribir(path.join(DIR, 'documentacion-ofertas.json'), documentos);
escribir(path.join(DIR, 'manifiesto-catalogo.json'), manifiesto);
for (const n of ['radar-canonico-26.json', 'manifiesto-catalogo.json']) assert.equal(sha(path.join(DIR, n)), sha(path.join(base, n)), `${n}, byte a byte el de la ${DESDE}`);
// Para comprobar-entrega.mjs y despues-de-aplicar.mjs (con la forma de altas.json): las dos fichas corregidas.
const A = { fecha: FECHA, regiones: [], plataformas: [], ofertas: [], retiradas: [], descartes: [], cambiosRadar: {},
  actualizaciones: CORRECCIONES.map(c => ({ slug: c.slug, oferta: escaparate.ofertas.find(o => o.slug === c.slug), documentacion: documentos[c.slug],
    nota: `Corrección: la métrica «${c.metrica}» y la referencia «${c.referencia}» (dato del 08/12/2026) pasan de ${c.antes} a ${c.ahora}, la cifra que ya mostraba la ficha y que da la API pública de Spiko leída el ${FES}.` })) };
escribir(path.join(DIR, 'correcciones.json'), A);
const ACT = A.actualizaciones, slugsAct = SLUGS, slugsO = [], slugsP = [], slugsRet = [], RET = [], RS = [];
const CAMBIADAS = new Set();

// ---------------------------------------------------------------- SQL
const nueva = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: ETIQUETA, versionEsquema: 2 }));
assert.notEqual(nueva.revisionId, PREVIA);
assert.equal(nueva.fecha, '2026-12-08', 'el lote conserva la fecha del radar (08/12): entrega documental');
// Las ofertas entran en el SQL como en la 2026-12-09 (salvo la revisión), menos las dos corregidas.
{ const filasOfertas = (sql, id) => sql.split('\n').filter(l => l.startsWith('insert into rwadar_catalogo.ofertas ')).map(l => l.split(id).join('<revisión>'));
  const a = filasOfertas(previa.sql, PREVIA), b = filasOfertas(nueva.sql, nueva.revisionId);
  assert.equal(b.length, 48); assert.equal(a.length, 48);
  for (const [i, l] of a.entries()) { const s = l.match(/values \('<revisión>'::uuid,'([^']+)'/)[1];
    if (SLUGS.includes(s)) assert.notEqual(b[i], l, s); else assert.equal(b[i], l, `${s}: la misma sentencia que en la ${DESDE}`); }
  const resto = (sql, id) => sql.split('\n').filter(l => /^insert into rwadar_catalogo\.(?!ofertas |revisiones )/.test(l)).map(l => l.split(id).join('<revisión>'));
  assert.deepEqual(resto(nueva.sql, nueva.revisionId), resto(previa.sql, PREVIA), 'plataformas, fuentes y alertas del SQL, byte a byte las de la 2026-12-09'); }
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
const resumenRef = `corrección de dos fichas de Spiko (métrica y referencia de la rentabilidad publicada: Letras del Tesoro euro 2,43 → 2,42 % y dólar 3,74 → 3,71 %, valor liquidativo del 08/12)`;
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
    aprobada_referencia = 'Entrega ${ETIQUETA} del ${FES}: ${resumenRef}, con las lecturas de su fuente de ese día. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Ciclo con orden del responsable del proyecto del ${FES}.'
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
  vigenciaDias: radar.vigenciaDias, venceTrasEl: ULTIMO, nuevasAltas: 0, ofertasAltas: [], plataformasAltas: [], ofertasReleidas: [], ofertasCorregidas: slugsAct, valoresCorregidos: CAMBIOS,
  retiradas: RET.length, ofertasRetiradas: slugsRet, tablasPublicas: [],
  estado: 'borrador', aplicadoEnRemoto: false, publicacionWeb: false });
escribir(path.join(DIR, `contraste-${ETIQUETA}.json`), { tipo: 'correccion', fecha: FECHA, etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: nueva.revisionId,
  decision: `Corrección sobre la ${DESDE} publicada: en Spiko Letras del Tesoro euro y dólar la ${DESDE} puso al día la rentabilidad mostrada (2,42 % y 3,71 %, valor liquidativo del 08/12) pero dejó la cifra anterior (2,43 % y 3,74 %) con la fecha nueva en la métrica «Rentabilidad publicada · 31 días · 08/12/2026» y en la referencia «Rentabilidad publicada · 31 días» de la documentación. Se cambian solo esos cuatro valores, con las lecturas de la API pública y de la página de Spiko del ${FES} (las de la ${DESDE}, sin volver a leer). Lo demás, idéntico; Cartagena 16 y Hausera, idénticas byte a byte y Cartagena 16 la primera.`,
  lecturas: LECTURAS,
  archivos: Object.fromEntries([...['correcciones.json'].map(n => [n, sha(path.join(DIR, n))]), ...LECT_BASE.map(n => [`../${DESDE}-v2/fuentes/${n}`, sha(path.join(base, 'fuentes', n))])]),
  cambios: CAMBIOS, altas: { regiones: [], plataformas: [], ofertas: [] }, actualizaciones: [], correcciones: slugsAct, retiradas: [], cambiosRadar: [],
  colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, fuentesRadar: radar.fuentes.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  cambios: CAMBIOS.map(c => `${c.slug} · ${c.campo}: ${c.antes} → ${c.ahora}`), lecturaPublica: lectura ? 'comprobada' : 'pendiente' }));
