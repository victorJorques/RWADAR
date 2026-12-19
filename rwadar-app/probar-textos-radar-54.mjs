/* =====================================================================
   RWAdar · textos del radar: 1exchange (migración 54, 19/12/2026)
   ---------------------------------------------------------------------
   Investigación del 19/12/2026: el directorio de entidades financieras de
   la MAS da a 1X Exchange Pte. Ltd. como mercado reconocido (Recognised
   Market Operator); el aval lo dice comprobado y la nota dice para quién
   es y que el acceso desde España no está confirmado. Antes, ahora,
   fuentes y literales: data/verificaciones/2026-12-19-v2/textos-radar-54.json.
   Mismo molde que la 53 (probar-textos-radar-53.mjs). Comprueba:
     - los datos: cada «antes» es lo que servía producción, cada cambio con
       su fuente leída hoy y sus literales en la copia, y con su inglés;
     - la forma de los SQL;
     - la 54 falla y no deja nada si falta la plataforma o un texto no cuadra;
     - la 54 aplica, deja los textos nuevos y no toca nada más;
     - repetirla no cambia nada.
       node probar-textos-radar-54.mjs
   ===================================================================== */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MIGRACIONES, baseConMigraciones, filas, informe } from './pruebas-soporte.mjs';

const raiz = path.dirname(fileURLToPath(import.meta.url));
process.chdir(raiz);
const leer = (ruta) => fs.readFileSync(path.join(raiz, ruta), 'utf8');

const ok = [], fail = [];
const paso = (texto, condicion) => (condicion ? ok : fail).push(texto);
const error = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };

const SQL54 = leer('db/54_textos_radar.sql');
const VERIFICAR54 = leer('db/54_textos_radar_verificar.sql');
const SEED = leer('db/02_seed.sql');
const CICLO = 'data/verificaciones/2026-12-19-v2';
const J = JSON.parse(leer(`${CICLO}/textos-radar-54.json`));
const PROD = JSON.parse(leer(`${CICLO}/lectura-publica/plataformas-v2.json`));
const COLUMNAS = ['aval', 'nota', 'acceso', 'web'];
const CAMBIOS = Object.entries(J.plataformas).flatMap(([slug, c]) =>
  Object.keys(c).filter((col) => COLUMNAS.includes(col)).map((col) => ({ slug, col, ...c[col] })));
const N = Object.keys(J.plataformas).length;
const sem = (s) => `'${s.replace(/'/g, "''")}'`;

/* ---------- La semilla de antes: la vigente con los textos viejos ---------- */
const filaDe = (texto, slug) => texto.match(new RegExp(`^insert into plataformas \\([^)]*\\) values \\('${slug}',.*$`, 'm'))?.[0];
const semillaCon = (cual, otro) => {
  let s = SEED;
  for (const slug of Object.keys(J.plataformas)) {
    let fila = filaDe(s, slug);
    for (const c of CAMBIOS.filter((x) => x.slug === slug)) fila = fila.replace(sem(c[otro]), () => sem(c[cual]));
    s = s.replace(filaDe(s, slug), () => fila);
  }
  return s;
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-54-'));
const guardar = (nombre, texto) => { fs.writeFileSync(path.join(tmp, nombre), texto); return path.relative(path.join(raiz, 'db'), path.join(tmp, nombre)); };
const SEED_VIEJO = guardar('02_seed_antes_54.sql', semillaCon('antes', 'ahora'));
const baseVieja = () => baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_VIEJO : m)));

/* ---------- Los datos ---------- */
{
  const prod = Object.fromEntries(PROD.map((p) => [p.slug, p]));
  paso('cada «antes» es lo que servía producción el 19/12 por la mañana', CAMBIOS.every((c) => prod[c.slug]?.[c.col] === c.antes));
  const tiene = (texto, cual) => CAMBIOS.every((c) => filaDe(texto, c.slug)?.includes(sem(c[cual])));
  paso('02_seed.sql trae o todos los textos de antes o todos los nuevos', tiene(SEED, 'antes') !== tiene(SEED, 'ahora'));
  paso(`textos-radar-54.json: ${N} plataformas, cada cambio con fuente y con un valor nuevo distinto`,
    N === 1 && CAMBIOS.length === 2 && Object.values(J.plataformas).every((p) => Array.isArray(p.fuentes) && p.fuentes.length > 0)
    && CAMBIOS.every((c) => typeof c.ahora === 'string' && c.ahora.trim() && c.ahora !== c.antes));
  const PROHIBIDO = /\boportunidad|rentabilidad|garantiz|\bl[ií]der\b|\bel mayor\b|\bla mayor\b|de referencia|primer nivel|m[aá]s institucional|m[aá]s conservadora/i;
  paso('ningún texto nuevo trae superlativos ni promesas', CAMBIOS.every((c) => !PROHIBIDO.test(c.ahora)));
  const valoresAcceso = new Set(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
  paso('acceso: solo valores que ya usa la tabla', CAMBIOS.filter((c) => c.col === 'acceso').every((c) => valoresAcceso.has(c.ahora)));
  paso('web: solo direcciones https', CAMBIOS.filter((c) => c.col === 'web').every((c) => /^https:\/\/[a-z0-9.-]+\//.test(c.ahora)));
  // Lo leído el 19/12 con HTTP 200: cada copia está en el repo, su SHA-256 cuadra y trae los literales que respaldan el texto.
  const LECT = ['lecturas-curl.json']
    .flatMap((n) => Object.values(JSON.parse(leer(`${CICLO}/fuentes/${n}`))));
  const copia = (url) => LECT.find((l) => l.url === url && l.archivo && l.http === 200 && l.horaUtc.startsWith('2026-12-19')
    && crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, CICLO, l.archivo))).digest('hex') === l.sha256);
  const todasLasFuentes = Object.values(J.plataformas).flatMap((p) => p.fuentes);
  paso(`las ${new Set(todasLasFuentes).size} fuentes de la 54 se leyeron el 19/12 con HTTP 200 y su copia cuadra con su SHA-256`,
    new Set(todasLasFuentes).size === 2 && todasLasFuentes.every((u) => copia(u)));
  const plano = (t) => t.replace(/\s+/g, ' ');
  const literales = Object.values(J.plataformas).flatMap((p) => p.literales);
  paso(`los ${literales.length} literales que respaldan los textos están en su copia`,
    literales.length >= 4 && literales.every((l) => copia(l.url) && plano(leer(`${CICLO}/${copia(l.url).archivo}`)).includes(plano(l.literal))));
  const P = J.plataformas;
  paso('1exchange: el aval con el registro de la MAS comprobado y la nota con quién puede y sin confirmar desde España',
    /La MAS de Singapur identifica a 1X Exchange Pte\. Ltd\./.test(P['1exchange'].aval.ahora) && !/no lo hemos comprobado/.test(P['1exchange'].aval.ahora)
    && /acreditados o institucionales en Singapur/.test(P['1exchange'].nota.ahora) && /no se ha confirmado el acceso desde España/.test(P['1exchange'].nota.ahora));
  // Los bloques del radar del lote 2026-12-19 dicen lo mismo que los textos base nuevos.
  const R = JSON.parse(leer(`${CICLO}/cambios-radar.json`)).plataformas;
  paso('los bloques del radar de la entrega 2026-12-19 van con la 54: 1exchange confirmada por la MAS y sin acceso confirmado desde España',
    R['1exchange'].licenciaRegistro.estado === 'confirmada_regulador' && R['1exchange'].licenciaRegistro.fuentes.includes('mas-1x-registro')
    && R['1exchange'].acceso.detalle.includes('No se ha confirmado el acceso desde España.'));
  const EN = JSON.parse(leer('../rwadar-editorial-source/plataformas/textos-en.json')).textos;
  paso('cada nota nueva tiene su inglés en textos-en.json', CAMBIOS.every((c) => (c.col === 'web' || c.col === 'acceso' ? c.ahoraEn === undefined : typeof c.ahoraEn === 'string' && EN[c.ahora] === c.ahoraEn)));
}

/* ---------- La forma de los SQL (el ensayo del flujo depende de ella) ---------- */
{
  const lineas = SQL54.trimEnd().split('\n');
  paso('54: una sola transacción (un begin; y termina en un único commit;)',
    (SQL54.match(/^begin;$/gm) || []).length === 1 && (SQL54.match(/^commit;$/gm) || []).length === 1 && lineas.at(-1) === 'commit;');
  paso(`54: un UPDATE por plataforma (${N}) y nada más que cambie datos`,
    (SQL54.match(/^update public\.plataformas set$/gm) || []).length === N
    && !/\b(insert into|delete from|drop |alter |truncate|create )/i.test(SQL54.replace(/^--.*$/gm, '')));
  paso('54: los UPDATE solo tocan las columnas de textos', [...SQL54.matchAll(/^ {7}([a-z_]+) = /gm)].every((m) => COLUMNAS.includes(m[1])));
  paso('54: solo toca 1exchange', [...SQL54.matchAll(/^ where slug = '([^']+)'$/gm)].map((m) => m[1]).join() === '1exchange');
  const v = VERIFICAR54.trimEnd().split('\n');
  paso('verificador: begin transaction read only; … rollback;',
    (VERIFICAR54.match(/^begin transaction read only;$/gm) || []).length === 1 && v.at(-1) === 'rollback;'
    && !/\b(update|insert into|delete from)\b/i.test(VERIFICAR54.replace(/^--.*$/gm, '').replace(/'[^']*'/g, "''")));
}

const foto = async (db) => filas(db, `select slug, estado, categoria_slug, region_slug, actor, acceso::text, ticket::text, cadenas, web,
  aval, nota, etiqueta_descarte, motivo_descarte, verificada_el::text, actualizada_el::text from public.plataformas order by slug`);
const valor = (f, slug, col) => f.find((x) => x.slug === slug)?.[col];
const todas = (f, cual) => CAMBIOS.every((c) => valor(f, c.slug, c.col) === c[cual]);
const sinColumnas = (f) => f.map((x) => {
  const y = { ...x }; delete y.actualizada_el;
  for (const c of CAMBIOS.filter((k) => k.slug === x.slug)) delete y[c.col];
  return y;
});

/* ---------- Una sola base (la prueba entra en la batería de la CI sin otra parte): primero los fallos, que no dejan
   nada, y después la 54 sobre los textos de antes ---------- */
{
  const db = await baseVieja();
  const antes = await foto(db);
  const sinFecha = (f) => JSON.stringify(f.map(({ actualizada_el: _, ...x }) => x));
  const fuentesAntes = (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n;
  paso('la base de prueba arranca con los textos viejos', todas(antes, 'antes'));

  const eV = await error(() => db.exec(VERIFICAR54));
  paso('antes de la 54, el verificador falla', /RWAdar 54: textos sin corregir/.test(eV?.message || ''));
  await db.exec('rollback');

  // Un «antes» que no cuadra: falla y no queda nada.
  await db.exec(`update public.plataformas set nota = 'Otro texto que nadie revisó.' where slug = '1exchange'`);
  const conOtro = await foto(db);
  const e1 = await error(() => db.exec(SQL54));
  paso('si una columna no tiene ni el texto de antes ni el nuevo, la 54 falla con su nombre',
    /RWAdar 54: 1exchange no tiene el texto de antes ni el nuevo/.test(e1?.message || ''));
  await db.exec('rollback');
  paso('… y no queda nada: la fila sigue como estaba', JSON.stringify(await foto(db)) === JSON.stringify(conOtro));
  await db.exec(`update public.plataformas set nota = ${sem(J.plataformas['1exchange'].nota.antes)} where slug = '1exchange'`);

  // Falta la plataforma (con otro slug, para poder devolverla).
  await db.exec(`update public.plataformas set slug = '1exchange-otra' where slug = '1exchange'`);
  const e0 = await error(() => db.exec(SQL54));
  paso('si falta la plataforma, la 54 falla', /RWAdar 54: no está la plataforma 1exchange/.test(e0?.message || ''));
  await db.exec('rollback');
  await db.exec(`update public.plataformas set slug = '1exchange' where slug = '1exchange-otra'`);
  const partida = await foto(db);
  paso('la base vuelve a estar como al principio (salvo la fecha de la fila tocada a mano)', sinFecha(partida) === sinFecha(antes));

  const avisos = [];
  const e = await error(() => db.exec(SQL54, { onNotice: (n) => avisos.push(n.message) }));
  paso('la 54 se aplica', !e);
  paso(`… y lo dice: «RWAdar 54 aplicada: ${N} plataformas…»`, avisos.some((m) => m === `RWAdar 54 aplicada: ${N} plataformas con sus textos nuevos`));
  const despues = await foto(db);
  paso('después, cada columna tiene su texto nuevo', todas(despues, 'ahora'));
  paso('no cambia nada más: ni otras columnas, ni otras plataformas, ni verificada_el', JSON.stringify(sinColumnas(partida)) === JSON.stringify(sinColumnas(despues)));
  paso('las plataformas sin cambios (Etherfuse entre ellas) conservan actualizada_el', partida.filter((x) => !J.plataformas[x.slug])
    .every((x) => valor(despues, x.slug, 'actualizada_el') === x.actualizada_el) && partida.some((x) => x.slug === 'etherfuse'));
  paso('ni las fuentes', (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n === fuentesAntes);

  const avisosOk = [];
  const eOk = await error(() => db.exec(VERIFICAR54, { onNotice: (n) => avisosOk.push(n.message) }));
  paso(`el verificador pasa: «RWAdar 54 OK: ${N} plataformas»`, !eOk && avisosOk.includes(`RWAdar 54 OK: ${N} plataformas`));
  await db.exec('rollback');

  // Ya con los textos nuevos (como la semilla después de sincronizar): repetirla no cambia nada.
  const e2 = await error(() => db.exec(SQL54));
  paso('repetir la 54 no falla y no cambia nada (ni actualizada_el)', !e2 && JSON.stringify(await foto(db)) === JSON.stringify(despues));
  await db.close();
}

fs.rmSync(tmp, { recursive: true, force: true });
informe('Textos del radar (migración 54)', ok, fail);
