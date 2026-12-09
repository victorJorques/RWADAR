/* =====================================================================
   RWAdar · textos del radar: Etherfuse (migración 47, 09/12/2026)
   ---------------------------------------------------------------------
   Pendiente del documento de la dirección del 09/12/2026: el aval de
   Etherfuse decía «prueba de reservas semanal» y su web, leída ese día,
   dice «mensual». La 47 cambia solo ese aval en la tabla base
   public.plataformas, con el texto de
   data/verificaciones/2026-12-09-v2/textos-radar-47.json. Mismo molde y
   mismas garantías que la 38, la 43 y la 46 (probar-textos-radar-46.mjs).

   Postgres real en WebAssembly (PGlite) con la cadena de migraciones de
   las pruebas. 02_seed.sql se regenera desde producción: esta prueba
   vale tanto si todavía trae el texto de antes como si ya trae el nuevo
   (monta la semilla de antes a partir de la vigente):
     - el «antes» es lo que leía un visitante el 09/12 tras la entrega;
     - la 47 aplica, deja el texto nuevo y no toca nada más;
     - repetirla no cambia nada (ni actualizada_el);
     - si el «antes» no cuadra, falla y no queda nada;
     - el verificador pasa después y falla antes.

       node probar-textos-radar-47.mjs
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

const SQL47 = leer('db/47_textos_radar.sql');
const VERIFICAR47 = leer('db/47_textos_radar_verificar.sql');
const SEED = leer('db/02_seed.sql');
const J = JSON.parse(leer('data/verificaciones/2026-12-09-v2/textos-radar-47.json'));
const PROD = JSON.parse(leer('data/verificaciones/2026-12-09-v2/lectura-despues-de-aplicar/plataformas-v2.json'));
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-47-'));
const guardar = (nombre, texto) => { fs.writeFileSync(path.join(tmp, nombre), texto); return path.relative(path.join(raiz, 'db'), path.join(tmp, nombre)); };
const SEED_VIEJO = guardar('02_seed_antes_47.sql', semillaCon('antes', 'ahora'));
const baseVieja = () => baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_VIEJO : m)));

/* ---------- Los datos ---------- */
{
  const prod = Object.fromEntries(PROD.map((p) => [p.slug, p]));
  paso('cada «antes» es lo que servía producción el 09/12 después de la entrega', CAMBIOS.every((c) => prod[c.slug]?.[c.col] === c.antes));
  const tiene = (texto, cual) => CAMBIOS.every((c) => filaDe(texto, c.slug)?.includes(sem(c[cual])));
  paso('02_seed.sql trae o todos los textos de antes o todos los nuevos', tiene(SEED, 'antes') !== tiene(SEED, 'ahora'));
  paso(`textos-radar-47.json: ${N} plataformas, cada cambio con fuente y con un valor nuevo distinto`,
    N === 1 && Object.values(J.plataformas).every((p) => Array.isArray(p.fuentes) && p.fuentes.length > 0)
    && CAMBIOS.every((c) => typeof c.ahora === 'string' && c.ahora.trim() && c.ahora !== c.antes));
  const PROHIBIDO = /\boportunidad|rentabilidad|garantiz|\bl[ií]der\b|\bel mayor\b|\bla mayor\b|de referencia|primer nivel|m[aá]s institucional|m[aá]s conservadora/i;
  paso('ningún texto nuevo trae superlativos ni promesas', CAMBIOS.every((c) => !PROHIBIDO.test(c.ahora)));
  const valoresAcceso = new Set(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
  paso('acceso: solo valores que ya usa la tabla', CAMBIOS.filter((c) => c.col === 'acceso').every((c) => valoresAcceso.has(c.ahora)));
  paso('web: solo direcciones https', CAMBIOS.filter((c) => c.col === 'web').every((c) => /^https:\/\/[a-z0-9.-]+\//.test(c.ahora)));
  // Lo que dice la web, leído el 09/12 con HTTP 200: la copia está en el repo y su SHA-256 cuadra.
  const LECT = JSON.parse(leer('data/verificaciones/2026-12-09-v2/fuentes/lecturas-etherfuse.json'));
  const fuentes = J.plataformas.etherfuse.fuentes;
  paso('las dos fuentes de la 47 se leyeron el 09/12 con HTTP 200 y su copia cuadra con su SHA-256',
    fuentes.length === 2 && fuentes.every((u) => Object.values(LECT).some((l) => l.url === u && l.http === 200 && l.horaUtc.startsWith('2026-12-09')
      && crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, 'data/verificaciones/2026-12-09-v2', l.archivo))).digest('hex') === l.sha256)));
  const web = leer('data/verificaciones/2026-12-09-v2/fuentes/etherfuse-web.txt').replace(/\s+/g, ' ');
  const por = leer('data/verificaciones/2026-12-09-v2/fuentes/etherfuse-por.txt').replace(/\s+/g, ' ');
  paso('la web de ese día dice «mensual» y «cada mes», y en ningún sitio «semanal»',
    web.includes('Prueba de reservas mensual, custodios regulados') && web.includes('PRUEBA DE RESERVAS INDEPENDIENTE CADA MES')
    && !/semanal|weekly/i.test(web + por));
  paso('su página de prueba de reservas lista el último reporte del 25/11/2026 y el anterior del 26/10/2026',
    por.includes('25 de noviembre de 2026 CETES, EUROB, GILTS, TESOURO, USTRY') && por.includes('26 de octubre de 2026 CETES, EUROB, GILTS, TESOURO, USTRY'));
  const aval = J.plataformas.etherfuse.aval;
  paso('el aval solo cambia «semanal» por «mensual»', aval.antes.replace('prueba de reservas semanal', 'prueba de reservas mensual') === aval.ahora);
}

/* ---------- La forma de los SQL (el ensayo del flujo depende de ella) ---------- */
{
  const lineas = SQL47.trimEnd().split('\n');
  paso('47: una sola transacción (un begin; y termina en un único commit;)',
    (SQL47.match(/^begin;$/gm) || []).length === 1 && (SQL47.match(/^commit;$/gm) || []).length === 1 && lineas.at(-1) === 'commit;');
  paso(`47: un UPDATE por plataforma (${N}) y nada más que cambie datos`,
    (SQL47.match(/^update public\.plataformas set$/gm) || []).length === N
    && !/\b(insert into|delete from|drop |alter |truncate|create )/i.test(SQL47.replace(/^--.*$/gm, '')));
  paso('47: los UPDATE solo tocan las columnas de textos', [...SQL47.matchAll(/^ {7}([a-z_]+) = /gm)].every((m) => COLUMNAS.includes(m[1])));
  paso('47: no toca Hausera', !/hausera/i.test(SQL47) && !/hausera/i.test(VERIFICAR47));
  const v = VERIFICAR47.trimEnd().split('\n');
  paso('verificador: begin transaction read only; … rollback;',
    (VERIFICAR47.match(/^begin transaction read only;$/gm) || []).length === 1 && v.at(-1) === 'rollback;'
    && !/\b(update|insert into|delete from)\b/i.test(VERIFICAR47.replace(/^--.*$/gm, '').replace(/'[^']*'/g, "''")));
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
   nada, y después la 47 sobre los textos de antes ---------- */
{
  const db = await baseVieja();
  const antes = await foto(db);
  const sinFecha = (f) => JSON.stringify(f.map(({ actualizada_el: _, ...x }) => x));
  const fuentesAntes = (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n;
  paso('la base de prueba arranca con los textos viejos', todas(antes, 'antes'));

  const eV = await error(() => db.exec(VERIFICAR47));
  paso('antes de la 47, el verificador falla', /RWAdar 47: textos sin corregir/.test(eV?.message || ''));
  await db.exec('rollback');

  // Un «antes» que no cuadra: falla y no queda nada.
  await db.exec(`update public.plataformas set aval = 'Otro texto que nadie revisó.' where slug = 'etherfuse'`);
  const conOtro = await foto(db);
  const e1 = await error(() => db.exec(SQL47));
  paso('si una columna no tiene ni el texto de antes ni el nuevo, la 47 falla con su nombre',
    /RWAdar 47: etherfuse no tiene el texto de antes ni el nuevo/.test(e1?.message || ''));
  await db.exec('rollback');
  paso('… y no queda nada: la fila sigue como estaba', JSON.stringify(await foto(db)) === JSON.stringify(conOtro));
  await db.exec(`update public.plataformas set aval = ${sem(J.plataformas.etherfuse.aval.antes)} where slug = 'etherfuse'`);

  // Falta la plataforma (con otro slug, para poder devolverla).
  await db.exec(`update public.plataformas set slug = 'etherfuse-otra' where slug = 'etherfuse'`);
  const e0 = await error(() => db.exec(SQL47));
  paso('si falta la plataforma, la 47 falla', /RWAdar 47: no está la plataforma etherfuse/.test(e0?.message || ''));
  await db.exec('rollback');
  await db.exec(`update public.plataformas set slug = 'etherfuse' where slug = 'etherfuse-otra'`);
  const partida = await foto(db);
  paso('la base vuelve a estar como al principio (salvo la fecha de la fila tocada a mano)', sinFecha(partida) === sinFecha(antes));

  const avisos = [];
  const e = await error(() => db.exec(SQL47, { onNotice: (n) => avisos.push(n.message) }));
  paso('la 47 se aplica', !e);
  paso(`… y lo dice: «RWAdar 47 aplicada: ${N} plataformas…»`, avisos.some((m) => m === `RWAdar 47 aplicada: ${N} plataformas con sus textos nuevos`));
  const despues = await foto(db);
  paso('después, cada columna tiene su texto nuevo', todas(despues, 'ahora'));
  paso('no cambia nada más: ni otras columnas, ni otras plataformas, ni verificada_el', JSON.stringify(sinColumnas(partida)) === JSON.stringify(sinColumnas(despues)));
  paso('las plataformas sin cambios (Hausera entre ellas) conservan actualizada_el', partida.filter((x) => !J.plataformas[x.slug])
    .every((x) => valor(despues, x.slug, 'actualizada_el') === x.actualizada_el) && partida.some((x) => x.slug === 'hausera'));
  paso('ni las fuentes', (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n === fuentesAntes);

  const avisosOk = [];
  const eOk = await error(() => db.exec(VERIFICAR47, { onNotice: (n) => avisosOk.push(n.message) }));
  paso(`el verificador pasa: «RWAdar 47 OK: ${N} plataformas»`, !eOk && avisosOk.includes(`RWAdar 47 OK: ${N} plataformas`));
  await db.exec('rollback');

  // Ya con los textos nuevos (como la semilla después de sincronizar): repetirla no cambia nada.
  const e2 = await error(() => db.exec(SQL47));
  paso('repetir la 47 no falla y no cambia nada (ni actualizada_el)', !e2 && JSON.stringify(await foto(db)) === JSON.stringify(despues));
  await db.close();
}

fs.rmSync(tmp, { recursive: true, force: true });
informe('Textos del radar (migración 47)', ok, fail);
