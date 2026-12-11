/* =====================================================================
   RWAdar · textos del radar: Bit2Me STX, Securitize, Figure, Reality y
   Zamanat (migración 49, 11/12/2026)
   ---------------------------------------------------------------------
   Del documento de la dirección del 11/12/2026 y de la comprobación del
   radar de ese día: el aval de Bit2Me STX decía «según Bit2Me» y el
   registro de la CNMV y la lista DLT de la ESMA, leídos ese día, la
   inscriben; el de Securitize suma su filial española; la nota de Figure,
   su emisión del 10/12; el aval de Reality deja de dar como actual lo que
   su portada ya no dice, y Zamanat, que retiró el anuncio de su fondo,
   cambia aval, nota y enlace. La 49 cambia solo esos siete textos en la
   tabla base public.plataformas, con lo de
   data/verificaciones/2026-12-11-v2/textos-radar-49.json.
   Mismo molde y mismas garantías que la 38, la 43, la 46, la 47 y la 48
   (probar-textos-radar-49.mjs).

   Postgres real en WebAssembly (PGlite) con la cadena de migraciones de
   las pruebas. 02_seed.sql se regenera desde producción: esta prueba
   vale tanto si todavía trae los textos de antes como si ya trae los
   nuevos (monta la semilla de antes a partir de la vigente):
     - el «antes» es lo que leía un visitante el 11/12 por la mañana;
     - la 49 aplica, deja los textos nuevos y no toca nada más;
     - repetirla no cambia nada (ni actualizada_el);
     - si el «antes» no cuadra, falla y no queda nada;
     - el verificador pasa después y falla antes.

       node probar-textos-radar-49.mjs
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

const SQL49 = leer('db/49_textos_radar.sql');
const VERIFICAR49 = leer('db/49_textos_radar_verificar.sql');
const SEED = leer('db/02_seed.sql');
const CICLO = 'data/verificaciones/2026-12-11-v2';
const J = JSON.parse(leer(`${CICLO}/textos-radar-49.json`));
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-49-'));
const guardar = (nombre, texto) => { fs.writeFileSync(path.join(tmp, nombre), texto); return path.relative(path.join(raiz, 'db'), path.join(tmp, nombre)); };
const SEED_VIEJO = guardar('02_seed_antes_49.sql', semillaCon('antes', 'ahora'));
const baseVieja = () => baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_VIEJO : m)));

/* ---------- Los datos ---------- */
{
  const prod = Object.fromEntries(PROD.map((p) => [p.slug, p]));
  paso('cada «antes» es lo que servía producción el 11/12 por la mañana', CAMBIOS.every((c) => prod[c.slug]?.[c.col] === c.antes));
  const tiene = (texto, cual) => CAMBIOS.every((c) => filaDe(texto, c.slug)?.includes(sem(c[cual])));
  paso('02_seed.sql trae o todos los textos de antes o todos los nuevos', tiene(SEED, 'antes') !== tiene(SEED, 'ahora'));
  paso(`textos-radar-49.json: ${N} plataformas, cada cambio con fuente y con un valor nuevo distinto`,
    N === 5 && CAMBIOS.length === 7 && Object.values(J.plataformas).every((p) => Array.isArray(p.fuentes) && p.fuentes.length > 0)
    && CAMBIOS.every((c) => typeof c.ahora === 'string' && c.ahora.trim() && c.ahora !== c.antes));
  const PROHIBIDO = /\boportunidad|rentabilidad|garantiz|\bl[ií]der\b|\bel mayor\b|\bla mayor\b|de referencia|primer nivel|m[aá]s institucional|m[aá]s conservadora/i;
  paso('ningún texto nuevo trae superlativos ni promesas', CAMBIOS.every((c) => !PROHIBIDO.test(c.ahora)));
  const valoresAcceso = new Set(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
  paso('acceso: solo valores que ya usa la tabla', CAMBIOS.filter((c) => c.col === 'acceso').every((c) => valoresAcceso.has(c.ahora)));
  paso('web: solo direcciones https', CAMBIOS.filter((c) => c.col === 'web').every((c) => /^https:\/\/[a-z0-9.-]+\//.test(c.ahora)));
  // Lo leído el 11/12 con HTTP 200: cada copia está en el repo, su SHA-256 cuadra y trae los literales que respaldan el texto.
  const LECT = ['lecturas-altas.json', 'lecturas-radar-2026-12-11.json', 'lecturas-radar-nuevas.json']
    .flatMap((n) => Object.values(JSON.parse(leer(`${CICLO}/fuentes/${n}`))));
  const copia = (url) => LECT.find((l) => l.url === url && l.archivo && l.http === 200 && l.horaUtc.startsWith('2026-12-11')
    && crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, CICLO, l.archivo))).digest('hex') === l.sha256);
  const todasLasFuentes = Object.values(J.plataformas).flatMap((p) => p.fuentes);
  paso(`las ${new Set(todasLasFuentes).size} fuentes de la 49 se leyeron el 11/12 con HTTP 200 y su copia cuadra con su SHA-256`,
    new Set(todasLasFuentes).size === 6 && todasLasFuentes.every((u) => copia(u)));
  const plano = (t) => t.replace(/\s+/g, ' ');
  const literales = Object.values(J.plataformas).flatMap((p) => p.literales);
  paso(`los ${literales.length} literales que respaldan los textos están en su copia`,
    literales.length >= 15 && literales.every((l) => copia(l.url) && plano(leer(`${CICLO}/${copia(l.url).archivo}`)).includes(plano(l.literal))));
  const de = (archivo) => plano(leer(`${CICLO}/${archivo}`));
  const cnmv = de('grupos/plataformas/fuentes/cnmv-bit2me-stx.txt'), esma = de('grupos/plataformas/fuentes/esma-dlt-autorizadas.txt');
  paso('la CNMV inscribe a Bit2Me STX como agencia de valores n.º 343 el 18/09/2026',
    cnmv.includes('BIT2ME SECURITY TOKENS EXCHANGE STX, A.V., S.A.') && cnmv.includes('Sociedades y Agencias de Valores') && /343\s+18\/09\/2026/.test(cnmv));
  paso('… y la lista de la ESMA le da el permiso DLT desde el 27/10/2026, y a la filial española de Securitize desde el 26/11/2025',
    /Bit2Me STX DLT TSS\s+Spain\s+27 October 2026/.test(esma) && /Securitize Europe DLT TSS\s+Spain\s+26 November 2025/.test(esma));
  paso('el aval nuevo de Bit2Me STX deja de decir «según Bit2Me» y da la fecha del registro, no la del texto anterior',
    /^Según Bit2Me/.test(J.plataformas['bit2me-stx'].aval.antes) && !/Según Bit2Me|noviembre de 2025/.test(J.plataformas['bit2me-stx'].aval.ahora)
    && J.plataformas['bit2me-stx'].aval.ahora.includes('n.º 343 (registro oficial del 18/09/2026)'));
  paso('el aval de Securitize conserva lo de la filial de EE. UU. y dice «la lista de la ESMA da» para la española',
    J.plataformas.securitize.aval.ahora.startsWith('Su filial Securitize Markets, LLC es bróker-dealer registrado ante la SEC')
    && J.plataformas.securitize.aval.ahora.includes('la lista de la ESMA da a su filial española'));
  paso('la nota de Figure dice que son colocaciones privadas, no una oferta abierta',
    J.plataformas.figure.nota.ahora.startsWith(J.plataformas.figure.nota.antes) && J.plataformas.figure.nota.ahora.includes('colocaciones privadas'));
  const reality = de('fuentes/radar-reality-web.txt');
  paso('la portada de Reality leída el 11/12 ya no nombra a la sociedad emisora, y su aval lo cuenta como lo que decía hasta el 10/12',
    !/Salvador/.test(reality) && /^Hasta el 10\/12\/2026 su web decía/.test(J.plataformas.reality.aval.ahora) && J.plataformas.reality.aval.ahora.includes('el 11/12/2026 ya no lo dice'));
  const zamanat = de('fuentes/zamanat-web.txt') + ' ' + de('fuentes/zamanat-preguntas.txt');
  const noValidas = JSON.parse(leer(`${CICLO}/fuentes/lecturas-radar-no-validas.json`));
  paso('el anuncio del fondo de Zamanat respondió 404 el 11/12 y su web de hoy no nombra el fondo',
    noValidas['radar-zamanat-fondo-404'].http === 404 && noValidas['radar-zamanat-fondo-404'].url === J.plataformas.zamanat.web.antes
    && !/CEIC|ZM1 |DFSA-regulated/.test(zamanat));
  paso('Zamanat: el enlace pasa a su portada y los textos nuevos no dan el fondo por vigente',
    J.plataformas.zamanat.web.ahora === 'https://www.zamanathq.com/' && /ya no figura en su web/.test(J.plataformas.zamanat.nota.ahora)
    && /ya no estaba en su web el 11\/12\/2026/.test(J.plataformas.zamanat.aval.ahora));
  const EN = JSON.parse(leer('../rwadar-editorial-source/plataformas/textos-en.json')).textos;
  paso('cada texto nuevo tiene su inglés en textos-en.json (el enlace no se traduce)', CAMBIOS.every((c) => (c.col === 'web' ? c.ahoraEn === undefined : typeof c.ahoraEn === 'string' && EN[c.ahora] === c.ahoraEn)));
}

/* ---------- La forma de los SQL (el ensayo del flujo depende de ella) ---------- */
{
  const lineas = SQL49.trimEnd().split('\n');
  paso('49: una sola transacción (un begin; y termina en un único commit;)',
    (SQL49.match(/^begin;$/gm) || []).length === 1 && (SQL49.match(/^commit;$/gm) || []).length === 1 && lineas.at(-1) === 'commit;');
  paso(`49: un UPDATE por plataforma (${N}) y nada más que cambie datos`,
    (SQL49.match(/^update public\.plataformas set$/gm) || []).length === N
    && !/\b(insert into|delete from|drop |alter |truncate|create )/i.test(SQL49.replace(/^--.*$/gm, '')));
  paso('49: los UPDATE solo tocan las columnas de textos', [...SQL49.matchAll(/^ {7}([a-z_]+) = /gm)].every((m) => COLUMNAS.includes(m[1])));
  paso('49: no toca Hausera', !/hausera/i.test(SQL49) && !/hausera/i.test(VERIFICAR49));
  const v = VERIFICAR49.trimEnd().split('\n');
  paso('verificador: begin transaction read only; … rollback;',
    (VERIFICAR49.match(/^begin transaction read only;$/gm) || []).length === 1 && v.at(-1) === 'rollback;'
    && !/\b(update|insert into|delete from)\b/i.test(VERIFICAR49.replace(/^--.*$/gm, '').replace(/'[^']*'/g, "''")));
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
   nada, y después la 49 sobre los textos de antes ---------- */
{
  const db = await baseVieja();
  const antes = await foto(db);
  const sinFecha = (f) => JSON.stringify(f.map(({ actualizada_el: _, ...x }) => x));
  const fuentesAntes = (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n;
  paso('la base de prueba arranca con los textos viejos', todas(antes, 'antes'));

  const eV = await error(() => db.exec(VERIFICAR49));
  paso('antes de la 49, el verificador falla', /RWAdar 49: textos sin corregir/.test(eV?.message || ''));
  await db.exec('rollback');

  // Un «antes» que no cuadra: falla y no queda nada.
  await db.exec(`update public.plataformas set aval = 'Otro texto que nadie revisó.' where slug = 'bit2me-stx'`);
  const conOtro = await foto(db);
  const e1 = await error(() => db.exec(SQL49));
  paso('si una columna no tiene ni el texto de antes ni el nuevo, la 49 falla con su nombre',
    /RWAdar 49: bit2me-stx no tiene el texto de antes ni el nuevo/.test(e1?.message || ''));
  await db.exec('rollback');
  paso('… y no queda nada: la fila sigue como estaba', JSON.stringify(await foto(db)) === JSON.stringify(conOtro));
  await db.exec(`update public.plataformas set aval = ${sem(J.plataformas['bit2me-stx'].aval.antes)} where slug = 'bit2me-stx'`);

  // Falta la plataforma (con otro slug, para poder devolverla).
  await db.exec(`update public.plataformas set slug = 'bit2me-stx-otra' where slug = 'bit2me-stx'`);
  const e0 = await error(() => db.exec(SQL49));
  paso('si falta la plataforma, la 49 falla', /RWAdar 49: no está la plataforma bit2me-stx/.test(e0?.message || ''));
  await db.exec('rollback');
  await db.exec(`update public.plataformas set slug = 'bit2me-stx' where slug = 'bit2me-stx-otra'`);
  const partida = await foto(db);
  paso('la base vuelve a estar como al principio (salvo la fecha de la fila tocada a mano)', sinFecha(partida) === sinFecha(antes));

  const avisos = [];
  const e = await error(() => db.exec(SQL49, { onNotice: (n) => avisos.push(n.message) }));
  paso('la 49 se aplica', !e);
  paso(`… y lo dice: «RWAdar 49 aplicada: ${N} plataformas…»`, avisos.some((m) => m === `RWAdar 49 aplicada: ${N} plataformas con sus textos nuevos`));
  const despues = await foto(db);
  paso('después, cada columna tiene su texto nuevo', todas(despues, 'ahora'));
  paso('no cambia nada más: ni otras columnas, ni otras plataformas, ni verificada_el', JSON.stringify(sinColumnas(partida)) === JSON.stringify(sinColumnas(despues)));
  paso('las plataformas sin cambios (Hausera entre ellas) conservan actualizada_el', partida.filter((x) => !J.plataformas[x.slug])
    .every((x) => valor(despues, x.slug, 'actualizada_el') === x.actualizada_el) && partida.some((x) => x.slug === 'hausera'));
  paso('ni las fuentes', (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n === fuentesAntes);

  const avisosOk = [];
  const eOk = await error(() => db.exec(VERIFICAR49, { onNotice: (n) => avisosOk.push(n.message) }));
  paso(`el verificador pasa: «RWAdar 49 OK: ${N} plataformas»`, !eOk && avisosOk.includes(`RWAdar 49 OK: ${N} plataformas`));
  await db.exec('rollback');

  // Ya con los textos nuevos (como la semilla después de sincronizar): repetirla no cambia nada.
  const e2 = await error(() => db.exec(SQL49));
  paso('repetir la 49 no falla y no cambia nada (ni actualizada_el)', !e2 && JSON.stringify(await foto(db)) === JSON.stringify(despues));
  await db.close();
}

fs.rmSync(tmp, { recursive: true, force: true });
informe('Textos del radar (migración 49)', ok, fail);
