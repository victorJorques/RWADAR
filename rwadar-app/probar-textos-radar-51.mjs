/* =====================================================================
   RWAdar · textos del radar: Etherfuse (migración 51, 12/12/2026)
   ---------------------------------------------------------------------
   Orden de la dirección del 12/12/2026 («corrige los textos que estén
   mal»): la nota y el acceso de Etherfuse decían que era solo para
   empresas, y sus cinco fichas publicadas ese día dicen que atiende a
   particulares salvo en 23 países. La 51 cambia solo esos dos textos en
   la tabla base public.plataformas, con lo de
   data/verificaciones/2026-12-12.4-v2/textos-radar-51.json.
   Mismo molde y mismas garantías que la 38, la 43, la 46, la 47, la 48,
   la 49 y la 51 (probar-textos-radar-51.mjs).

   Postgres real en WebAssembly (PGlite) con la cadena de migraciones de
   las pruebas. 02_seed.sql se regenera desde producción: esta prueba
   vale tanto si todavía trae los textos de antes como si ya trae los
   nuevos (monta la semilla de antes a partir de la vigente):
     - el «antes» es lo que leía un visitante el 12/12 por la tarde;
     - la 51 aplica, deja los textos nuevos y no toca nada más;
     - repetirla no cambia nada (ni actualizada_el);
     - si el «antes» no cuadra, falla y no queda nada;
     - el verificador pasa después y falla antes.

       node probar-textos-radar-51.mjs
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

const SQL51 = leer('db/51_textos_radar.sql');
const VERIFICAR51 = leer('db/51_textos_radar_verificar.sql');
const SEED = leer('db/02_seed.sql');
const CICLO = 'data/verificaciones/2026-12-12.4-v2';
const J = JSON.parse(leer(`${CICLO}/textos-radar-51.json`));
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-51-'));
const guardar = (nombre, texto) => { fs.writeFileSync(path.join(tmp, nombre), texto); return path.relative(path.join(raiz, 'db'), path.join(tmp, nombre)); };
const SEED_VIEJO = guardar('02_seed_antes_51.sql', semillaCon('antes', 'ahora'));
const baseVieja = () => baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_VIEJO : m)));

/* ---------- Los datos ---------- */
{
  const prod = Object.fromEntries(PROD.map((p) => [p.slug, p]));
  paso('cada «antes» es lo que servía producción el 12/12 por la tarde', CAMBIOS.every((c) => prod[c.slug]?.[c.col] === c.antes));
  const tiene = (texto, cual) => CAMBIOS.every((c) => filaDe(texto, c.slug)?.includes(sem(c[cual])));
  paso('02_seed.sql trae o todos los textos de antes o todos los nuevos', tiene(SEED, 'antes') !== tiene(SEED, 'ahora'));
  paso(`textos-radar-51.json: ${N} plataformas, cada cambio con fuente y con un valor nuevo distinto`,
    N === 1 && CAMBIOS.length === 2 && Object.values(J.plataformas).every((p) => Array.isArray(p.fuentes) && p.fuentes.length > 0)
    && CAMBIOS.every((c) => typeof c.ahora === 'string' && c.ahora.trim() && c.ahora !== c.antes));
  const PROHIBIDO = /\boportunidad|rentabilidad|garantiz|\bl[ií]der\b|\bel mayor\b|\bla mayor\b|de referencia|primer nivel|m[aá]s institucional|m[aá]s conservadora/i;
  paso('ningún texto nuevo trae superlativos ni promesas', CAMBIOS.every((c) => !PROHIBIDO.test(c.ahora)));
  const valoresAcceso = new Set(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
  paso('acceso: solo valores que ya usa la tabla', CAMBIOS.filter((c) => c.col === 'acceso').every((c) => valoresAcceso.has(c.ahora)));
  paso('web: solo direcciones https', CAMBIOS.filter((c) => c.col === 'web').every((c) => /^https:\/\/[a-z0-9.-]+\//.test(c.ahora)));
  // Lo leído el 12/12 con HTTP 200: cada copia está en el repo, su SHA-256 cuadra y trae los literales que respaldan el texto.
  const LECT = ['lecturas-radar-2026-12-12.json']
    .flatMap((n) => Object.values(JSON.parse(leer(`${CICLO}/fuentes/${n}`))));
  const copia = (url) => LECT.find((l) => l.url === url && l.archivo && l.http === 200 && l.horaUtc.startsWith('2026-12-12')
    && crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, CICLO, l.archivo))).digest('hex') === l.sha256);
  const todasLasFuentes = Object.values(J.plataformas).flatMap((p) => p.fuentes);
  paso(`las ${new Set(todasLasFuentes).size} fuentes de la 51 se leyeron el 12/12 con HTTP 200 y su copia cuadra con su SHA-256`,
    new Set(todasLasFuentes).size === 2 && todasLasFuentes.every((u) => copia(u)));
  const plano = (t) => t.replace(/\s+/g, ' ');
  const literales = Object.values(J.plataformas).flatMap((p) => p.literales);
  paso(`los ${literales.length} literales que respaldan los textos están en su copia`,
    literales.length >= 4 && literales.every((l) => copia(l.url) && plano(leer(`${CICLO}/${copia(l.url).archivo}`)).includes(plano(l.literal))));
  const de = (archivo) => plano(leer(`${CICLO}/${archivo}`));
  const web = de('fuentes/etherfuse-web.txt'), legal = de('fuentes/etherfuse-legal.txt');
  paso('la portada de Etherfuse leída el 12/12 remite a su aplicación a quien compra para sí y nombra a quién se dirige',
    web.includes('¿Compras para ti? Comienza en la app') && web.includes('Fintechs y neobancos') && web.includes('Empresas de remesas y transferencias')
    && web.includes('Tesorerías corporativas'));
  const lista = legal.split('not available to individuals in the following countries:')[1].split('Business (institutional)')[0].split(';').filter((x) => x.trim());
  paso('sus preguntas legales dan 23 países a cuyos particulares no atiende, Estados Unidos entre ellos, y España no está',
    lista.length === 23 && lista.some((x) => x.trim() === 'United States') && !lista.some((x) => /Spain/.test(x)));
  const E = J.plataformas.etherfuse;
  paso('la nota nueva ya no dice que sea solo para empresas y cuenta lo de los particulares y los 23 países',
    /de empresas\.$/.test(E.nota.antes) && E.nota.ahora.includes('también deja empezar a particulares desde su aplicación')
    && E.nota.ahora.includes('los 23 países que excluye') && E.nota.ahora.includes('empresas, fintechs y remesadoras'));
  paso('el acceso pasa de «Empresas» a «Minorista»', E.acceso.antes === 'Empresas' && E.acceso.ahora === 'Minorista');
  // Los bloques del radar del lote 2026-12-12.4 dicen lo mismo que los textos base nuevos.
  const R = JSON.parse(leer(`${CICLO}/cambios-radar.json`)).plataformas.etherfuse;
  paso('los bloques del radar de la entrega 2026-12-12.4 van con la 51: nombran a la sociedad y ya no dicen «no a particulares»',
    R.licenciaRegistro.detalle.includes('Etherfuse Mx, S.A. de C.V.') && R.acceso.detalle.includes('23 países')
    && !/no a particulares|no identifica/.test(JSON.stringify(R)));
  const EN = JSON.parse(leer('../rwadar-editorial-source/plataformas/textos-en.json')).textos;
  // El acceso («Minorista») ya tiene su inglés en el diccionario común (idioma-en.js); el enlace no se traduce.
  paso('la nota nueva tiene su inglés en textos-en.json', CAMBIOS.every((c) => (c.col === 'web' || c.col === 'acceso' ? c.ahoraEn === undefined : typeof c.ahoraEn === 'string' && EN[c.ahora] === c.ahoraEn)));
}

/* ---------- La forma de los SQL (el ensayo del flujo depende de ella) ---------- */
{
  const lineas = SQL51.trimEnd().split('\n');
  paso('51: una sola transacción (un begin; y termina en un único commit;)',
    (SQL51.match(/^begin;$/gm) || []).length === 1 && (SQL51.match(/^commit;$/gm) || []).length === 1 && lineas.at(-1) === 'commit;');
  paso(`51: un UPDATE por plataforma (${N}) y nada más que cambie datos`,
    (SQL51.match(/^update public\.plataformas set$/gm) || []).length === N
    && !/\b(insert into|delete from|drop |alter |truncate|create )/i.test(SQL51.replace(/^--.*$/gm, '')));
  paso('51: los UPDATE solo tocan las columnas de textos', [...SQL51.matchAll(/^ {7}([a-z_]+) = /gm)].every((m) => COLUMNAS.includes(m[1])));
  paso('51: no toca Hausera', !/hausera/i.test(SQL51) && !/hausera/i.test(VERIFICAR51));
  const v = VERIFICAR51.trimEnd().split('\n');
  paso('verificador: begin transaction read only; … rollback;',
    (VERIFICAR51.match(/^begin transaction read only;$/gm) || []).length === 1 && v.at(-1) === 'rollback;'
    && !/\b(update|insert into|delete from)\b/i.test(VERIFICAR51.replace(/^--.*$/gm, '').replace(/'[^']*'/g, "''")));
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
   nada, y después la 51 sobre los textos de antes ---------- */
{
  const db = await baseVieja();
  const antes = await foto(db);
  const sinFecha = (f) => JSON.stringify(f.map(({ actualizada_el: _, ...x }) => x));
  const fuentesAntes = (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n;
  paso('la base de prueba arranca con los textos viejos', todas(antes, 'antes'));

  const eV = await error(() => db.exec(VERIFICAR51));
  paso('antes de la 51, el verificador falla', /RWAdar 51: textos sin corregir/.test(eV?.message || ''));
  await db.exec('rollback');

  // Un «antes» que no cuadra: falla y no queda nada.
  await db.exec(`update public.plataformas set nota = 'Otro texto que nadie revisó.' where slug = 'etherfuse'`);
  const conOtro = await foto(db);
  const e1 = await error(() => db.exec(SQL51));
  paso('si una columna no tiene ni el texto de antes ni el nuevo, la 51 falla con su nombre',
    /RWAdar 51: etherfuse no tiene el texto de antes ni el nuevo/.test(e1?.message || ''));
  await db.exec('rollback');
  paso('… y no queda nada: la fila sigue como estaba', JSON.stringify(await foto(db)) === JSON.stringify(conOtro));
  await db.exec(`update public.plataformas set nota = ${sem(J.plataformas.etherfuse.nota.antes)} where slug = 'etherfuse'`);

  // Falta la plataforma (con otro slug, para poder devolverla).
  await db.exec(`update public.plataformas set slug = 'etherfuse-otra' where slug = 'etherfuse'`);
  const e0 = await error(() => db.exec(SQL51));
  paso('si falta la plataforma, la 51 falla', /RWAdar 51: no está la plataforma etherfuse/.test(e0?.message || ''));
  await db.exec('rollback');
  await db.exec(`update public.plataformas set slug = 'etherfuse' where slug = 'etherfuse-otra'`);
  const partida = await foto(db);
  paso('la base vuelve a estar como al principio (salvo la fecha de la fila tocada a mano)', sinFecha(partida) === sinFecha(antes));

  const avisos = [];
  const e = await error(() => db.exec(SQL51, { onNotice: (n) => avisos.push(n.message) }));
  paso('la 51 se aplica', !e);
  paso(`… y lo dice: «RWAdar 51 aplicada: ${N} plataformas…»`, avisos.some((m) => m === `RWAdar 51 aplicada: ${N} plataformas con sus textos nuevos`));
  const despues = await foto(db);
  paso('después, cada columna tiene su texto nuevo', todas(despues, 'ahora'));
  paso('no cambia nada más: ni otras columnas, ni otras plataformas, ni verificada_el', JSON.stringify(sinColumnas(partida)) === JSON.stringify(sinColumnas(despues)));
  paso('las plataformas sin cambios (Hausera entre ellas) conservan actualizada_el', partida.filter((x) => !J.plataformas[x.slug])
    .every((x) => valor(despues, x.slug, 'actualizada_el') === x.actualizada_el) && partida.some((x) => x.slug === 'hausera'));
  paso('ni las fuentes', (await filas(db, 'select count(*)::int n from public.fuentes'))[0].n === fuentesAntes);

  const avisosOk = [];
  const eOk = await error(() => db.exec(VERIFICAR51, { onNotice: (n) => avisosOk.push(n.message) }));
  paso(`el verificador pasa: «RWAdar 51 OK: ${N} plataformas»`, !eOk && avisosOk.includes(`RWAdar 51 OK: ${N} plataformas`));
  await db.exec('rollback');

  // Ya con los textos nuevos (como la semilla después de sincronizar): repetirla no cambia nada.
  const e2 = await error(() => db.exec(SQL51));
  paso('repetir la 51 no falla y no cambia nada (ni actualizada_el)', !e2 && JSON.stringify(await foto(db)) === JSON.stringify(despues));
  await db.close();
}

fs.rmSync(tmp, { recursive: true, force: true });
informe('Textos del radar (migración 51)', ok, fail);
