/* =====================================================================
   RWAdar · textos del radar: Daiwa Securities (migración 46, 08/12/2026)
   ---------------------------------------------------------------------
   Orden de Víctor del 08/12/2026 («el radar todavía cita la página que
   ya no existe»). La 46 cambia la web, el aval y la nota de Daiwa
   Securities en la tabla base public.plataformas (salían de la página
   del MUFG Realty Token Kioicho, que ya da 404), con los textos de
   data/verificaciones/2026-12-08-v2/textos-radar-46.json. Mismo molde y
   mismas garantías que la 38 y la 43 (probar-textos-radar-43.mjs).

   Postgres real en WebAssembly (PGlite) con la cadena de migraciones de
   las pruebas. 02_seed.sql se regenera desde producción: esta prueba
   vale tanto si todavía trae los textos de antes como si ya trae los
   nuevos (monta la semilla de antes a partir de la vigente):
     - los «antes» son lo que leía un visitante el 08/12 tras la entrega;
     - la 46 aplica, deja los textos nuevos y no toca nada más;
     - repetirla no cambia nada (ni actualizada_el);
     - si un «antes» no cuadra, falla y no queda nada;
     - el verificador pasa después y falla antes.

       node probar-textos-radar-46.mjs
   ===================================================================== */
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

const SQL43 = leer('db/46_textos_radar.sql');
const VERIFICAR43 = leer('db/46_textos_radar_verificar.sql');
const SEED = leer('db/02_seed.sql');
const J = JSON.parse(leer('data/verificaciones/2026-12-08-v2/textos-radar-46.json'));
const PROD = JSON.parse(leer('data/verificaciones/2026-12-08-v2/lectura-despues-de-aplicar/plataformas-v2.json'));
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-46-'));
const guardar = (nombre, texto) => { fs.writeFileSync(path.join(tmp, nombre), texto); return path.relative(path.join(raiz, 'db'), path.join(tmp, nombre)); };
const SEED_VIEJO = guardar('02_seed_antes_46.sql', semillaCon('antes', 'ahora'));
const baseVieja = () => baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_VIEJO : m)));

/* ---------- Los datos ---------- */
{
  const prod = Object.fromEntries(PROD.map((p) => [p.slug, p]));
  paso('cada «antes» es lo que servía producción el 08/12 después de la entrega', CAMBIOS.every((c) => prod[c.slug]?.[c.col] === c.antes));
  const tiene = (texto, cual) => CAMBIOS.every((c) => filaDe(texto, c.slug)?.includes(sem(c[cual])));
  paso('02_seed.sql trae o todos los textos de antes o todos los nuevos', tiene(SEED, 'antes') !== tiene(SEED, 'ahora'));
  paso(`textos-radar-46.json: ${N} plataformas, cada cambio con fuente y con un valor nuevo distinto`,
    N === 1 && Object.values(J.plataformas).every((p) => Array.isArray(p.fuentes) && p.fuentes.length > 0)
    && CAMBIOS.every((c) => typeof c.ahora === 'string' && c.ahora.trim() && c.ahora !== c.antes));
  const PROHIBIDO = /\boportunidad|rentabilidad|garantiz|\bl[ií]der\b|\bel mayor\b|\bla mayor\b|de referencia|primer nivel|m[aá]s institucional|m[aá]s conservadora/i;
  paso('ningún texto nuevo trae superlativos ni promesas', CAMBIOS.every((c) => !PROHIBIDO.test(c.ahora)));
  const valoresAcceso = new Set(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
  paso('acceso: solo valores que ya usa la tabla', CAMBIOS.filter((c) => c.col === 'acceso').every((c) => valoresAcceso.has(c.ahora)));
  paso('web: solo direcciones https', CAMBIOS.filter((c) => c.col === 'web').every((c) => /^https:\/\/[a-z0-9.-]+\//.test(c.ahora)));
  // La dirección nueva es la que se leyó ese día con HTTP 200; la vieja, la que da 404.
  const LECT = JSON.parse(leer('data/verificaciones/2026-12-08-v2/fuentes/lecturas-kioicho.json'));
  const web = J.plataformas['daiwa-securities'].web;
  paso('la web nueva se leyó el 08/12 con HTTP 200 y la de antes daba 404',
    Object.values(LECT).some((l) => l.url === web.ahora && l.http === 200 && l.horaUtc.startsWith('2026-12-08'))
    && Object.values(LECT).some((l) => l.url === web.antes && l.http === 404));
  const copia = leer('data/verificaciones/2026-12-08-v2/fuentes/daiwa-st.txt').replace(/\s+/g, ' ');
  paso('la copia de ese día dice lo que cuentan el aval y la nota (registro n.º 108, solicitud en línea, ninguna emisión abierta)',
    ['関東財務局長（金商）第108号', 'オンライントレードでのお申込方法', 'ただいまお取扱いしている銘柄はございません。'].every((x) => copia.includes(x)));
}

/* ---------- La forma de los SQL (el ensayo del flujo depende de ella) ---------- */
{
  const lineas = SQL43.trimEnd().split('\n');
  paso('46: una sola transacción (un begin; y termina en un único commit;)',
    (SQL43.match(/^begin;$/gm) || []).length === 1 && (SQL43.match(/^commit;$/gm) || []).length === 1 && lineas.at(-1) === 'commit;');
  paso(`46: un UPDATE por plataforma (${N}) y nada más que cambie datos`,
    (SQL43.match(/^update public\.plataformas set$/gm) || []).length === N
    && !/\b(insert into|delete from|drop |alter |truncate|create )/i.test(SQL43.replace(/^--.*$/gm, '')));
  paso('46: los UPDATE solo tocan las columnas de textos', [...SQL43.matchAll(/^ {7}([a-z_]+) = /gm)].every((m) => COLUMNAS.includes(m[1])));
  paso('46: no toca Hausera', !/hausera/i.test(SQL43) && !/hausera/i.test(VERIFICAR43));
  const v = VERIFICAR43.trimEnd().split('\n');
  paso('verificador: begin transaction read only; … rollback;',
    (VERIFICAR43.match(/^begin transaction read only;$/gm) || []).length === 1 && v.at(-1) === 'rollback;'
    && !/\b(update|insert into|delete from)\b/i.test(VERIFICAR43.replace(/^--.*$/gm, '').replace(/'[^']*'/g, "''")));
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
   nada, y después la 46 sobre los textos de antes ---------- */
{
  const db = await baseVieja();
  const antes = await foto(db);
  const sinFecha = (f) => JSON.stringify(f.map(({ actualizada_el: _, ...x }) => x));
  const fuentesAntes = (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n;
  paso('la base de prueba arranca con los textos viejos', todas(antes, 'antes'));

  const eV = await error(() => db.exec(VERIFICAR43));
  paso('antes de la 46, el verificador falla', /RWAdar 46: textos sin corregir/.test(eV?.message || ''));
  await db.exec('rollback');

  // Un «antes» que no cuadra: falla y no queda nada.
  await db.exec(`update public.plataformas set nota = 'Otro texto que nadie revisó.' where slug = 'daiwa-securities'`);
  const conOtro = await foto(db);
  const e1 = await error(() => db.exec(SQL43));
  paso('si una columna no tiene ni el texto de antes ni el nuevo, la 46 falla con su nombre',
    /RWAdar 46: daiwa-securities no tiene el texto de antes ni el nuevo/.test(e1?.message || ''));
  await db.exec('rollback');
  paso('… y no queda nada: la web y el aval siguen como estaban', JSON.stringify(await foto(db)) === JSON.stringify(conOtro));
  await db.exec(`update public.plataformas set nota = ${sem(J.plataformas['daiwa-securities'].nota.antes)} where slug = 'daiwa-securities'`);

  // Falta la plataforma (con otro slug, para poder devolverla).
  await db.exec(`update public.plataformas set slug = 'daiwa-otra' where slug = 'daiwa-securities'`);
  const e0 = await error(() => db.exec(SQL43));
  paso('si falta la plataforma, la 46 falla', /RWAdar 46: no está la plataforma daiwa-securities/.test(e0?.message || ''));
  await db.exec('rollback');
  await db.exec(`update public.plataformas set slug = 'daiwa-securities' where slug = 'daiwa-otra'`);
  const partida = await foto(db);
  paso('la base vuelve a estar como al principio (salvo la fecha de la fila tocada a mano)', sinFecha(partida) === sinFecha(antes));

  const avisos = [];
  const e = await error(() => db.exec(SQL43, { onNotice: (n) => avisos.push(n.message) }));
  paso('la 46 se aplica', !e);
  paso(`… y lo dice: «RWAdar 46 aplicada: ${N} plataformas…»`, avisos.some((m) => m === `RWAdar 46 aplicada: ${N} plataformas con sus textos nuevos`));
  const despues = await foto(db);
  paso('después, cada columna tiene su texto nuevo', todas(despues, 'ahora'));
  paso('no cambia nada más: ni otras columnas, ni otras plataformas, ni verificada_el', JSON.stringify(sinColumnas(partida)) === JSON.stringify(sinColumnas(despues)));
  paso('las plataformas sin cambios (Hausera entre ellas) conservan actualizada_el', partida.filter((x) => !J.plataformas[x.slug])
    .every((x) => valor(despues, x.slug, 'actualizada_el') === x.actualizada_el) && partida.some((x) => x.slug === 'hausera'));
  paso('ni las fuentes', (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n === fuentesAntes);

  const avisosOk = [];
  const eOk = await error(() => db.exec(VERIFICAR43, { onNotice: (n) => avisosOk.push(n.message) }));
  paso(`el verificador pasa: «RWAdar 46 OK: ${N} plataformas»`, !eOk && avisosOk.includes(`RWAdar 46 OK: ${N} plataformas`));
  await db.exec('rollback');

  // Ya con los textos nuevos (como la semilla después de sincronizar): repetirla no cambia nada.
  const e2 = await error(() => db.exec(SQL43));
  paso('repetir la 46 no falla y no cambia nada (ni actualizada_el)', !e2 && JSON.stringify(await foto(db)) === JSON.stringify(despues));
  await db.close();
}

fs.rmSync(tmp, { recursive: true, force: true });
informe('Textos del radar (migración 46)', ok, fail);
