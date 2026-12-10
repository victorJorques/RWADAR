/* =====================================================================
   RWAdar · textos del radar: Cashlink, Tangany y Superstate
   (migración 48, 10/12/2026)
   ---------------------------------------------------------------------
   Del documento de la dirección del 10/12/2026: el aval de Cashlink y el
   de Tangany decían «dice tener…» y la base de datos de la BaFin, leída
   ese día, las inscribe con sus permisos; la nota de Cashlink suma el
   piloto con BayernLB y dwpbank, y la de Superstate, el fondo APRIME. La
   48 cambia solo esos cuatro textos en la tabla base public.plataformas,
   con lo de data/verificaciones/2026-12-10-v2/textos-radar-48.json.
   Mismo molde y mismas garantías que la 38, la 43, la 46 y la 48
   (probar-textos-radar-48.mjs).

   Postgres real en WebAssembly (PGlite) con la cadena de migraciones de
   las pruebas. 02_seed.sql se regenera desde producción: esta prueba
   vale tanto si todavía trae los textos de antes como si ya trae los
   nuevos (monta la semilla de antes a partir de la vigente):
     - el «antes» es lo que leía un visitante el 10/12 por la mañana;
     - la 48 aplica, deja los textos nuevos y no toca nada más;
     - repetirla no cambia nada (ni actualizada_el);
     - si el «antes» no cuadra, falla y no queda nada;
     - el verificador pasa después y falla antes.

       node probar-textos-radar-48.mjs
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

const SQL48 = leer('db/48_textos_radar.sql');
const VERIFICAR48 = leer('db/48_textos_radar_verificar.sql');
const SEED = leer('db/02_seed.sql');
const CICLO = 'data/verificaciones/2026-12-10-v2';
const J = JSON.parse(leer(`${CICLO}/textos-radar-48.json`));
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-48-'));
const guardar = (nombre, texto) => { fs.writeFileSync(path.join(tmp, nombre), texto); return path.relative(path.join(raiz, 'db'), path.join(tmp, nombre)); };
const SEED_VIEJO = guardar('02_seed_antes_48.sql', semillaCon('antes', 'ahora'));
const baseVieja = () => baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_VIEJO : m)));

/* ---------- Los datos ---------- */
{
  const prod = Object.fromEntries(PROD.map((p) => [p.slug, p]));
  paso('cada «antes» es lo que servía producción el 10/12 por la mañana', CAMBIOS.every((c) => prod[c.slug]?.[c.col] === c.antes));
  const tiene = (texto, cual) => CAMBIOS.every((c) => filaDe(texto, c.slug)?.includes(sem(c[cual])));
  paso('02_seed.sql trae o todos los textos de antes o todos los nuevos', tiene(SEED, 'antes') !== tiene(SEED, 'ahora'));
  paso(`textos-radar-48.json: ${N} plataformas, cada cambio con fuente y con un valor nuevo distinto`,
    N === 3 && CAMBIOS.length === 4 && Object.values(J.plataformas).every((p) => Array.isArray(p.fuentes) && p.fuentes.length > 0)
    && CAMBIOS.every((c) => typeof c.ahora === 'string' && c.ahora.trim() && c.ahora !== c.antes));
  const PROHIBIDO = /\boportunidad|rentabilidad|garantiz|\bl[ií]der\b|\bel mayor\b|\bla mayor\b|de referencia|primer nivel|m[aá]s institucional|m[aá]s conservadora/i;
  paso('ningún texto nuevo trae superlativos ni promesas', CAMBIOS.every((c) => !PROHIBIDO.test(c.ahora)));
  const valoresAcceso = new Set(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
  paso('acceso: solo valores que ya usa la tabla', CAMBIOS.filter((c) => c.col === 'acceso').every((c) => valoresAcceso.has(c.ahora)));
  paso('web: solo direcciones https', CAMBIOS.filter((c) => c.col === 'web').every((c) => /^https:\/\/[a-z0-9.-]+\//.test(c.ahora)));
  // Lo leído el 10/12 con HTTP 200: cada copia está en el repo, su SHA-256 cuadra y trae los literales que respaldan el texto.
  const LECT = Object.values(JSON.parse(leer(`${CICLO}/fuentes/lecturas-altas.json`)));
  const copia = (url) => LECT.find((l) => l.url === url && l.archivo && l.http === 200 && l.horaUtc.startsWith('2026-12-10')
    && crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, CICLO, l.archivo))).digest('hex') === l.sha256);
  const todasLasFuentes = Object.values(J.plataformas).flatMap((p) => p.fuentes);
  paso(`las ${new Set(todasLasFuentes).size} fuentes de la 48 se leyeron el 10/12 con HTTP 200 y su copia cuadra con su SHA-256`,
    new Set(todasLasFuentes).size === 7 && todasLasFuentes.every((u) => copia(u)));
  const plano = (t) => t.replace(/\s+/g, ' ');
  const literales = Object.values(J.plataformas).flatMap((p) => p.literales);
  paso(`los ${literales.length} literales que respaldan los textos están en su copia`,
    literales.length >= 10 && literales.every((l) => copia(l.url) && plano(leer(`${CICLO}/${copia(l.url).archivo}`)).includes(plano(l.literal))));
  const bafin = (slug) => plano(leer(`${CICLO}/grupos/plataformas/fuentes/bafin-${slug}.txt`));
  paso('la BaFin da a Cashlink (10160302) el registro de criptovalores desde el 26/06/2024 y la custodia cualificada desde el 30/12/2024',
    bafin('cashlink').includes('10160302') && /Kryptowertpapierregisterführung[^|]*\(§ 1 Abs\. 1a Satz 2 Nr\. 8 KWG\)\s+26\.06\.2024/.test(bafin('cashlink'))
    && /qualifiziertes Kryptoverwahrgeschäft[^|]*\(§ 1 Abs\. 1a Satz 2 Nr\. 6 KWG\)\s+30\.12\.2024/.test(bafin('cashlink')));
  paso('… y a Tangany (50085612) la custodia cualificada desde el 30/12/2024 y el permiso MiCA desde el 08/08/2025',
    bafin('tangany').includes('50085612') && /qualifiziertes Kryptoverwahrgeschäft[^|]*\(§ 1 Abs\. 1a Satz 2 Nr\. 6 KWG\)\s+30\.12\.2024/.test(bafin('tangany'))
    && /08\.08\.2025/.test(bafin('tangany')));
  paso('los avales nuevos dejan de decir «dice tener» y citan la base de datos de la BaFin',
    ['cashlink', 'tangany'].every((s) => /dice tener/.test(J.plataformas[s].aval.antes) && !/dice tener/.test(J.plataformas[s].aval.ahora)
      && J.plataformas[s].aval.ahora.startsWith('La base de datos de la BaFin inscribe a ')));
  paso('la nota de Superstate dice que APRIME solo admite «qualified purchasers»', J.plataformas.superstate.nota.ahora.includes('solo admite «qualified purchasers»'));
  paso('la nota de Cashlink habla de un piloto con un grupo escogido, no de una oferta abierta',
    /En un piloto con BayernLB y dwpbank/.test(J.plataformas.cashlink.nota.ahora) && /un grupo escogido de clientes/.test(J.plataformas.cashlink.nota.ahora));
  const EN = JSON.parse(leer('../rwadar-editorial-source/plataformas/textos-en.json')).textos;
  paso('cada texto nuevo tiene su inglés en textos-en.json', CAMBIOS.every((c) => EN[c.ahora] === c.ahoraEn));
}

/* ---------- La forma de los SQL (el ensayo del flujo depende de ella) ---------- */
{
  const lineas = SQL48.trimEnd().split('\n');
  paso('48: una sola transacción (un begin; y termina en un único commit;)',
    (SQL48.match(/^begin;$/gm) || []).length === 1 && (SQL48.match(/^commit;$/gm) || []).length === 1 && lineas.at(-1) === 'commit;');
  paso(`48: un UPDATE por plataforma (${N}) y nada más que cambie datos`,
    (SQL48.match(/^update public\.plataformas set$/gm) || []).length === N
    && !/\b(insert into|delete from|drop |alter |truncate|create )/i.test(SQL48.replace(/^--.*$/gm, '')));
  paso('48: los UPDATE solo tocan las columnas de textos', [...SQL48.matchAll(/^ {7}([a-z_]+) = /gm)].every((m) => COLUMNAS.includes(m[1])));
  paso('48: no toca Hausera', !/hausera/i.test(SQL48) && !/hausera/i.test(VERIFICAR48));
  const v = VERIFICAR48.trimEnd().split('\n');
  paso('verificador: begin transaction read only; … rollback;',
    (VERIFICAR48.match(/^begin transaction read only;$/gm) || []).length === 1 && v.at(-1) === 'rollback;'
    && !/\b(update|insert into|delete from)\b/i.test(VERIFICAR48.replace(/^--.*$/gm, '').replace(/'[^']*'/g, "''")));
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
   nada, y después la 48 sobre los textos de antes ---------- */
{
  const db = await baseVieja();
  const antes = await foto(db);
  const sinFecha = (f) => JSON.stringify(f.map(({ actualizada_el: _, ...x }) => x));
  const fuentesAntes = (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n;
  paso('la base de prueba arranca con los textos viejos', todas(antes, 'antes'));

  const eV = await error(() => db.exec(VERIFICAR48));
  paso('antes de la 48, el verificador falla', /RWAdar 48: textos sin corregir/.test(eV?.message || ''));
  await db.exec('rollback');

  // Un «antes» que no cuadra: falla y no queda nada.
  await db.exec(`update public.plataformas set aval = 'Otro texto que nadie revisó.' where slug = 'cashlink'`);
  const conOtro = await foto(db);
  const e1 = await error(() => db.exec(SQL48));
  paso('si una columna no tiene ni el texto de antes ni el nuevo, la 48 falla con su nombre',
    /RWAdar 48: cashlink no tiene el texto de antes ni el nuevo/.test(e1?.message || ''));
  await db.exec('rollback');
  paso('… y no queda nada: la fila sigue como estaba', JSON.stringify(await foto(db)) === JSON.stringify(conOtro));
  await db.exec(`update public.plataformas set aval = ${sem(J.plataformas.cashlink.aval.antes)} where slug = 'cashlink'`);

  // Falta la plataforma (con otro slug, para poder devolverla).
  await db.exec(`update public.plataformas set slug = 'cashlink-otra' where slug = 'cashlink'`);
  const e0 = await error(() => db.exec(SQL48));
  paso('si falta la plataforma, la 48 falla', /RWAdar 48: no está la plataforma cashlink/.test(e0?.message || ''));
  await db.exec('rollback');
  await db.exec(`update public.plataformas set slug = 'cashlink' where slug = 'cashlink-otra'`);
  const partida = await foto(db);
  paso('la base vuelve a estar como al principio (salvo la fecha de la fila tocada a mano)', sinFecha(partida) === sinFecha(antes));

  const avisos = [];
  const e = await error(() => db.exec(SQL48, { onNotice: (n) => avisos.push(n.message) }));
  paso('la 48 se aplica', !e);
  paso(`… y lo dice: «RWAdar 48 aplicada: ${N} plataformas…»`, avisos.some((m) => m === `RWAdar 48 aplicada: ${N} plataformas con sus textos nuevos`));
  const despues = await foto(db);
  paso('después, cada columna tiene su texto nuevo', todas(despues, 'ahora'));
  paso('no cambia nada más: ni otras columnas, ni otras plataformas, ni verificada_el', JSON.stringify(sinColumnas(partida)) === JSON.stringify(sinColumnas(despues)));
  paso('las plataformas sin cambios (Hausera entre ellas) conservan actualizada_el', partida.filter((x) => !J.plataformas[x.slug])
    .every((x) => valor(despues, x.slug, 'actualizada_el') === x.actualizada_el) && partida.some((x) => x.slug === 'hausera'));
  paso('ni las fuentes', (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n === fuentesAntes);

  const avisosOk = [];
  const eOk = await error(() => db.exec(VERIFICAR48, { onNotice: (n) => avisosOk.push(n.message) }));
  paso(`el verificador pasa: «RWAdar 48 OK: ${N} plataformas»`, !eOk && avisosOk.includes(`RWAdar 48 OK: ${N} plataformas`));
  await db.exec('rollback');

  // Ya con los textos nuevos (como la semilla después de sincronizar): repetirla no cambia nada.
  const e2 = await error(() => db.exec(SQL48));
  paso('repetir la 48 no falla y no cambia nada (ni actualizada_el)', !e2 && JSON.stringify(await foto(db)) === JSON.stringify(despues));
  await db.close();
}

fs.rmSync(tmp, { recursive: true, force: true });
informe('Textos del radar (migración 48)', ok, fail);
