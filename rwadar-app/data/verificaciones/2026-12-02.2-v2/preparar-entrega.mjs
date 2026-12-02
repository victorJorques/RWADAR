// Entrega del catálogo «2026-12-02.2»: cada oferta caduca, como tarde, el día que su web da como cierre (orden de Víctor
// del 02/12/2026: «que cada oferta caduque cuando ponga su web»). Sobre la 2026-12-02 publicada (a30763b2). Solo cambia la
// vigencia de las ofertas de altas.json (Kioicho, hasta el 08/12; CONDA devolo, hasta el 10/12); ningún dato, texto ni
// fecha de comprobación cambia, el radar es el mismo (comprobado hoy) y Cartagena 16 y Hausera quedan idénticas.
// Preparación LOCAL, sin red. Reproducible.
//
//   node rwadar-app/data/verificaciones/2026-12-02.2-v2/preparar-entrega.mjs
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
const ETIQUETA = '2026-12-02.2', FECHA = '2026-12-02', DESDE = '2026-12-02', HOY = '2026-12-02', FES = '02/12/2026';
const leer = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const escribir = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2) + '\n'); };
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const plano = t => t.replace(/\s+/g, ' ');
const masDias = (f, n) => new Date(Date.parse(f + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const base = path.resolve(DIR, `../${DESDE}-v2`);
const PROTEGIDA_O = 'hausera-cartagena-16', PROTEGIDA_P = 'hausera';

// ---------------------------------------------------------------- partida: la 2026-12-02 publicada
const revisionDesde = leer(path.join(ROOT, `rwadar-app/data/importaciones/catalogo-${DESDE}-v2/revision.json`));
const PREVIA = revisionDesde.revisionId, HASH_PREVIA = revisionDesde.hash;
const previa = construirSqlImportacion(cargarFuentesLocales(ROOT, { revision: DESDE, versionEsquema: 2 }));
assert.deepEqual([previa.revisionId, previa.hash], [PREVIA, HASH_PREVIA], `la ${DESDE} local no es la de su revision.json`);
const radarBase = leer(path.join(base, 'radar-canonico-26.json'));
const escaparateBase = leer(path.join(base, 'escaparate-publicacion.json'));
const docBase = leer(path.join(base, 'documentacion-ofertas.json'));
const manifiestoBase = leer(path.join(base, 'manifiesto-catalogo.json'));
assert.deepEqual([escaparateBase.plataformas.length, escaparateBase.ofertas.length], [105, 48]);
assert.equal(escaparateBase.ofertas[0].slug, PROTEGIDA_O, 'Cartagena 16, la primera de la base');

// Lo leído como visitante antes de preparar, con la 2026-12-02 publicada (precondición).
const lp = path.join(DIR, 'lectura-publica');
const pubO = leer(path.join(lp, 'ofertas-v2.json')), pubP = leer(path.join(lp, 'plataformas-v2.json'));
assert.ok([...pubO, ...pubP].every(x => x.revision_id === PREVIA), `la publicada leída es la ${PREVIA.slice(0, 8)}`);
assert.equal(pubO.length, 48); assert.equal(pubP.length, 105);
for (const o of pubO) {
  assert.deepEqual(o.documentacion, docBase[o.slug], `${o.slug}: documentación publicada = base local`);
  const b = escaparateBase.ofertas.find(x => x.slug === o.slug);
  assert.deepEqual([o.verificada_el, o.vigencia_dias], [b.verificadaEl, b.vigenciaDias], `${o.slug}: fecha y vigencia publicadas = base local`);
}
const lectura = fs.readFileSync(path.join(lp, 'hora-lectura.txt'), 'utf8').split('\n')[0];

// ---------------------------------------------------------------- los cierres (altas.json) y sus pruebas
const A = leer(path.join(DIR, 'altas.json'));
assert.equal(A.fecha, FECHA);
const SLUGS = A.cierres.map(c => c.slug);
assert.ok(SLUGS.length && !SLUGS.includes(PROTEGIDA_O), 'cierres, sin Cartagena 16');
for (const c of A.cierres) {
  const copia = path.resolve(DIR, '..', c.prueba.copia);
  assert.equal(sha(copia), c.prueba.sha256, `${c.slug}: la prueba con su SHA-256`);
  assert.ok(c.prueba.horaUtc.startsWith(FECHA), `${c.slug}: prueba de hoy`);
  assert.ok(plano(fs.readFileSync(copia, 'utf8')).includes(plano(c.prueba.literal)), `${c.slug}: la copia no dice «${c.prueba.literal}»`);
  const o = escaparateBase.ofertas.find(x => x.slug === c.slug); assert.ok(o, c.slug);
  assert.ok(c.cierre > FECHA, `${c.slug}: cierra hoy o ya cerró: hay que retirarla`);
  assert.equal(masDias(o.verificadaEl, c.vigenciaDias), c.cierre, `${c.slug}: vale hasta su cierre`);
  assert.ok(c.vigenciaDias >= 1 && c.vigenciaDias < o.vigenciaDias, `${c.slug}: la vigencia se acorta`);
}

// ---------------------------------------------------------------- escaparate (solo cambia la vigencia de esas ofertas)
const radar = structuredClone(radarBase);
const escaparate = structuredClone(escaparateBase);
const documentos = structuredClone(docBase);
for (const c of A.cierres) escaparate.ofertas.find(o => o.slug === c.slug).vigenciaDias = c.vigenciaDias;
escaparate.fuente.notaOrigen += ` Entrega ${ETIQUETA} (${FES}): cada oferta caduca, como tarde, el día que su web da como cierre ` +
  `(${A.cierres.map(c => `${c.slug} hasta el ${c.cierre.split('-').reverse().join('/')}`).join('; ')}); ningún dato cambia.`;
escaparate.fuente.actualizacionLocal = { ...escaparate.fuente.actualizacionLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/contraste-${ETIQUETA}.json` };
escaparate.fuente.actualizacionRadarLocal = { ...escaparate.fuente.actualizacionRadarLocal,
  archivo: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/radar-canonico-26.json` };
const colecciones = { principales: 0, secundario: 0, en_camino: 0 };
for (const o of escaparate.ofertas) colecciones[o.coleccion]++;
const ULTIMO = escaparate.ofertas.map(o => masDias(o.verificadaEl, o.vigenciaDias)).sort()[0];
{ // Nada más cambia.
  assert.deepEqual(escaparate.ofertas.map(o => o.slug), escaparateBase.ofertas.map(o => o.slug), 'las mismas ofertas, en su orden');
  for (const o of escaparateBase.ofertas) {
    const n = escaparate.ofertas.find(x => x.slug === o.slug);
    if (SLUGS.includes(o.slug)) assert.deepEqual({ ...n, vigenciaDias: o.vigenciaDias }, o, `${o.slug}: solo cambia la vigencia`);
    else assert.deepEqual(n, o, `${o.slug}: igual`);
  }
  assert.deepEqual(escaparate.ofertas[0], escaparateBase.ofertas[0], 'Cartagena 16, idéntica y la primera');
  assert.deepEqual(escaparate.plataformas, escaparateBase.plataformas, 'plataformas, iguales (Hausera incluida)');
  assert.deepEqual(radar, radarBase, 'radar, igual');
  assert.deepEqual(documentos, docBase, 'documentación, igual');
  assert.deepEqual(colecciones, manifiestoBase.colecciones_esperadas);
}
escribir(path.join(DIR, 'radar-canonico-26.json'), radar);
escribir(path.join(DIR, 'escaparate-publicacion.json'), escaparate);
escribir(path.join(DIR, 'documentacion-ofertas.json'), documentos);
escribir(path.join(DIR, 'manifiesto-catalogo.json'), manifiestoBase);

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
const aprobar = `do $aprobar$
declare v uuid := '${nueva.revisionId}';
begin
  if (select count(*) from rwadar_catalogo.plataformas where revision_id = v) <> ${escaparate.plataformas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v) <> ${escaparate.ofertas.length}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'principales') <> ${colecciones.principales}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'secundario') <> ${colecciones.secundario}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and coleccion = 'en_camino') <> ${colecciones.en_camino}
    or (select count(*) from rwadar_catalogo.ofertas where revision_id = v and slug = '${PROTEGIDA_O}') <> 1 then
    raise exception 'Catálogo incompleto: se conserva el lote anterior';
  end if;
  update rwadar_catalogo.revisiones set estado = 'aprobada', aprobada_el = now(),
    aprobada_referencia = 'Entrega ${ETIQUETA}: cada oferta caduca, como tarde, el día que su web da como cierre (${A.cierres.length} ofertas), sin cambiar ningún dato. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}); el resto, igual a la ${DESDE}. Puesta al día pedida por el responsable del proyecto el ${FES}.'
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
  `-- Vigencias: ${A.cierres.map(c => `${c.slug} hasta el ${c.cierre}`).join('; ')}; ningún dato cambia. ${escaparate.plataformas.length} plataformas y ${escaparate.ofertas.length} ofertas (${colecciones.principales}/${colecciones.secundario}/${colecciones.en_camino}).\n` +
  `-- Generado por rwadar-app/data/verificaciones/${ETIQUETA}-v2/preparar-entrega.mjs; revisar antes de aplicar.\n` +
  nueva.sql.replace('-- El lote entra como BORRADOR. Este fichero nunca lo aprueba ni lo publica.',
    '-- Este aplicador importa y aprueba al final, únicamente si pasan todas las guardas.')
    .replace('begin;', () => 'begin isolation level serializable;\n' + guarda)
    .replace(/commit;\n$/, () => aprobar + 'commit;\n'));
{
  const sql = fs.readFileSync(archivo, 'utf8');
  const publicas = [...sql.matchAll(/^\s*(insert\s+into|update|delete\s+from)\s+public\.(\w+)/gim)];
  assert.deepEqual(publicas, [], 'en public.* no se escribe nada');
  assert.doesNotMatch(sql, /^\s*(?:truncate|alter|drop|grant|revoke|create)\b/im, 'sin DDL ni permisos');
  assert.doesNotMatch(sql.split('\n').slice(0, 3).join('\n'), /V[ií]ctor/, 'cabecera sin nombres de personas');
}
escribir(path.join(destino, 'revision.json'), { versionEsquema: 2, revisionId: nueva.revisionId, hash: nueva.hash,
  revisionAnterior: PREVIA, hashRevisionAnterior: HASH_PREVIA, revisionAnteriorComprobadaEnRemoto: true,
  lecturaPublica: `rwadar-app/data/verificaciones/${ETIQUETA}-v2/lectura-publica/`, etiqueta: ETIQUETA, fechaRadar: FECHA,
  revisionDocumental: HOY, plataformas: escaparate.plataformas.length, ofertas: escaparate.ofertas.length, colecciones,
  vigenciaDias: radar.vigenciaDias, venceTrasEl: ULTIMO, nuevasAltas: 0, ofertasAltas: [], plataformasAltas: [], ofertasReleidas: [],
  vigenciasHastaElCierre: A.cierres.map(c => ({ slug: c.slug, cierre: c.cierre, vigenciaDias: c.vigenciaDias })),
  retiradas: 0, tablasPublicas: [], estado: 'borrador', aplicadoEnRemoto: false, publicacionWeb: false });
escribir(path.join(DIR, `contraste-${ETIQUETA}.json`), { tipo: 'vigencias', fecha: FECHA, etiqueta: ETIQUETA,
  revisionAnterior: PREVIA, revisionNueva: nueva.revisionId,
  decision: 'Orden de la dirección del 02/12/2026: «que cada oferta caduque cuando ponga su web». Las ofertas cuya web publica un cierre antes de que acabe su vigencia valen hasta ese día; ningún dato cambia.',
  archivos: { 'altas.json': sha(path.join(DIR, 'altas.json')) }, cierres: A.cierres, colecciones, lecturaPublica: lectura });
console.log(JSON.stringify({ etiqueta: ETIQUETA, revisionId: nueva.revisionId, hash: nueva.hash, previa: PREVIA, sha256: sha(archivo),
  plataformas: escaparate.plataformas.length, ofertas: escaparate.ofertas.length, colecciones, venceTrasEl: ULTIMO,
  cierres: A.cierres.map(c => `${c.slug} → ${c.cierre}`) }));
