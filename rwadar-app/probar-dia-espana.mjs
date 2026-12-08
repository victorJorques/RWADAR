/* =====================================================================
   RWAdar · 45 · el día del catálogo es el día de España (Europe/Madrid)
   ---------------------------------------------------------------------
   Prueba db/45_dia_espana.sql y su verificador sobre la cadena de
   producción del catálogo (01-22, 24, 25, las tres migraciones V2) con la
   función del anuncio de ofertas tal como estaba (current_date), y con la
   sesión en UTC, como en Supabase.

       node probar-dia-espana.mjs

   Orden de Víctor del 08/12/2026: «el día del catálogo se queda en hora
   universal, no en la de España… cámbialo, que sea a la misma hora». Aquí
   se comprueba que:
     · antes de la 45 el día era el de la sesión, y después es el de España
       sea cual sea la zona de la sesión;
     · el día cambia a las 00:00 de España: 23:00 UTC en invierno, 22:00 UTC
       en verano y también en los dos días de cambio de hora (con vistas
       gemelas de las instaladas, con el instante fijado);
     · la 45 no cambia nada más (columnas, opciones, roles, permisos), se
       puede repetir, falla sin cambiar nada si la base tiene otra
       definición, y el ensayo del flujo se deshace entero.
   ===================================================================== */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { baseCatalogoHistorico, filas, sesion, funcionAvisarOfertas, HOY_ESPANA_SQL } from './pruebas-soporte.mjs';

const require = createRequire(import.meta.url);
const { cargarFuentesLocales, construirSqlImportacion, MANIFIESTO_CATALOGO_V2 } = require('./catalogo-publico.js');
const { hoyEspana, sumarDias } = require('../rwadar-movil/lib/dia-espana.js');

const ok = [], fail = [];
const paso = (texto, condicion) => (condicion ? ok : fail).push(texto);
const leer = ruta => fs.readFileSync(ruta, 'utf8');
const SQL45 = leer('db/45_dia_espana.sql');
const VERIFICAR45 = leer('db/45_dia_espana_verificar.sql');
const SQL30 = leer('db/30_avisos_registrados.sql');
const FLUJO = leer('../.github/workflows/vigencia-base.yml');

/* ---------------------------------------------------------------------
   1 · Revisión estática
   --------------------------------------------------------------------- */
paso('las dos copias de la 45 son idénticas (db/ y supabase/migrations/)',
  SQL45 === leer('supabase/migrations/20261208130000_dia_espana.sql'));
paso('la 45 es una sola transacción (begin; … commit;)',
  (SQL45.match(/^begin;$/gm) || []).length === 1 && (SQL45.match(/^commit;$/gm) || []).length === 1 && SQL45.endsWith('\ncommit;\n'));
paso('el verificador solo lee: begin transaction read only … rollback',
  (VERIFICAR45.match(/^begin transaction read only;$/gm) || []).length === 1 && VERIFICAR45.endsWith('\nrollback;\n')
  && !/^\s*(?:insert|update|delete|alter|create|drop|grant|revoke|truncate)\b/im.test(VERIFICAR45));
{
  // Fuera de los comentarios y de la comprobación del final, la 45 no usa current_date.
  const sinComprobacion = SQL45.replace(/^do \$comprobar\$[\s\S]*?^\$comprobar\$;$/m, '');
  const codigo = sinComprobacion.split('\n').filter(l => !/^\s*--/.test(l)).join('\n');
  paso('la 45 no usa current_date en ninguna vista, política ni función', !/current_date/i.test(codigo));
  // 7 políticas V2 (1 cada una), 2 + 2 en las vistas V2, 14 en las 7 políticas V1, 3 + 2 en las vistas V1 y 1 en la función.
  paso('la 45 cuenta el día 31 veces con (now() at time zone \'Europe/Madrid\')::date',
    codigo.split(HOY_ESPANA_SQL).length - 1 === 31);
  paso('la 45 no da permisos, no crea ni borra políticas y no toca roles',
    !/^\s*(?:grant|revoke|create policy|drop policy|create role|alter role|alter default)\b/im.test(codigo)
    && (codigo.match(/^alter policy /gm) || []).length === 14 && !/\bto (?:anon|authenticated|public)\b/.test(codigo));
}
{
  // Cada definición de la 45 es la vigente del repositorio con la expresión del día cambiada, y nada más.
  const v2 = leer('supabase/migrations/20260930090621_catalogo_v2_colecciones.sql');
  const sd = leer('supabase/migrations/20261001150000_catalogo_siempre_disponible.sql');
  const doc = leer('supabase/migrations/20260930084133_ofertas_documentacion_publica.sql');
  const m24 = leer('db/24_catalogo_publico_verificado.sql');
  const trozo = (texto, ini, fin) => { const i = texto.indexOf(ini), j = texto.indexOf(fin, i); assert.ok(i >= 0 && j > i, ini); return texto.slice(i, j + fin.length); };
  const dia = sql => sql.split('current_date').join(HOY_ESPANA_SQL);
  const COLUMNAS_V1 = `  select o.revision_id, o.slug, o.tipo, o.titulo, o.plataforma_slug, o.plataforma_nombre,
         o.categoria_slug, o.pais, o.resumen, o.url, o.verificada_el, o.vigencia_dias,
         o.permanente, o.disponible_es, o.eu, o.fuera_ladrillo, o.puntuacion, o.rentabilidad,
         o.precio, o.metricas, o.avisos, o.estado_revision, o.fuentes_actuales, o.patrocinada,
         o.documentacion,
`;
  const FIN_REV = 'select * from candidatas;', FIN_OFE = ' order by o.cifras_vigentes desc, o.plataforma_nombre, o.titulo;';
  const vigentes = [
    trozo(sd, 'create or replace view rwadar_catalogo.revision_publicable_v2', FIN_REV),
    trozo(v2, 'create view public.catalogo_ofertas_publicas_v2', FIN_OFE).replace('create view', 'create or replace view'),
    trozo(v2, 'create or replace view rwadar_catalogo.revision_publicable with', FIN_REV),
    // La V1 se escribió con «o.*» antes de que la tabla tuviera la columna coleccion: la 45 escribe la lista que
    // Postgres guardó entonces (la sección 5 comprueba contra la base que la vista queda igual salvo el día).
    trozo(doc, 'create or replace view public.catalogo_ofertas_publicas with', FIN_OFE).replace('  select o.*,\n', COLUMNAS_V1),
  ];
  assert.ok(vigentes[3].includes(COLUMNAS_V1), 'la vista V1 vigente usa o.*');
  paso('las 4 vistas de la 45 son las vigentes del repositorio con el día cambiado y nada más',
    vigentes.every(v => v.includes('current_date') && SQL45.includes(dia(v))));
  const politicas = [...sd.matchAll(/create policy (\w+_publicada_v2) on (rwadar_catalogo\.\w+)\n\s+for select to anon, authenticated\s+using \(([\s\S]*?)\);\n/g),
    ...m24.matchAll(/create policy (\w+_vigentes?) on (rwadar_catalogo\.\w+)\n\s+for select to anon, authenticated\s+using \(([\s\S]*?)\);\n/g)];
  paso('las 14 políticas de la 45 llevan la condición vigente del repositorio con el día cambiado y nada más',
    politicas.length === 14 && politicas.every(p => p[3].includes('current_date')
      && SQL45.includes(`alter policy ${p[1]} on ${p[2]}\n  using (${dia(p[3].trim())});`)));
  paso('la función del anuncio de ofertas tiene el mismo cuerpo en la 45 y en la 30',
    SQL45.includes(funcionAvisarOfertas(SQL30)) && funcionAvisarOfertas(SQL30).split(HOY_ESPANA_SQL).length === 2
    && !/current_date/i.test(funcionAvisarOfertas(SQL30)));
  paso('db/anunciar.sql fecha sus dos claves con el día de España',
    leer('db/anunciar.sql').split(`to_char(${HOY_ESPANA_SQL}, 'YYYY-MM-DD')`).length === 3 && !/current_date/i.test(leer('db/anunciar.sql')));
}

/* ---------------------------------------------------------------------
   2 · La base, como producción antes de la 45
   --------------------------------------------------------------------- */
// Lote V2 sintético de 49 referencias, igual que probar-catalogo-siempre-disponible.mjs.
const legado = cargarFuentesLocales('..', { revision: '2026-09-30' });
const lote = (sufijo = '') => {
  const v2 = structuredClone(legado);
  v2.manifiesto = structuredClone(MANIFIESTO_CATALOGO_V2);
  v2.escaparate.versionEsquema = 2;
  v2.escaparate.ofertas = legado.escaparate.ofertas.slice(0, 24)
    .map(o => ({ ...structuredClone(o), coleccion: 'principales' }));
  for (const [coleccion, cantidad] of [['secundario', 21], ['en_camino', 4]]) {
    for (let i = 0; i < cantidad; i++) {
      const o = structuredClone(legado.escaparate.ofertas[i % legado.escaparate.ofertas.length]);
      v2.escaparate.ofertas.push({ ...o, slug: `prueba-${coleccion.replace('_', '-')}-${i + 1}`,
        titulo: `Referencia documental de prueba ${coleccion} ${i + 1}`, coleccion,
        estadoRevision: 'no_verificable', precio: null, rentabilidad: null, puntuacion: null, disponibleEs: null });
    }
  }
  if (sufijo) v2.escaparate.ofertas[0].documentacion.descripcion += ` ${sufijo}`;
  return construirSqlImportacion(v2);
};

const db = await baseCatalogoHistorico();
await db.exec("set time zone 'UTC'"); // como la sesión de Supabase
await db.exec('alter default privileges grant all on tables to anon, authenticated');
for (const archivo of ['db/24_catalogo_publico_verificado.sql', 'db/25_servicios_editoriales_solo_lectura.sql',
  'supabase/migrations/20260930084133_ofertas_documentacion_publica.sql',
  'supabase/migrations/20260930090621_catalogo_v2_colecciones.sql',
  'supabase/migrations/20261001150000_catalogo_siempre_disponible.sql']) await db.exec(leer(archivo));
// La función del anuncio de ofertas como está hoy en producción (la 30 de antes del 08/12/2026: current_date).
const FUNCION_ANTES = funcionAvisarOfertas(SQL30).split(HOY_ESPANA_SQL).join('current_date');
await db.exec('create schema rwadar_novedades; revoke all on schema rwadar_novedades from public;\n' + FUNCION_ANTES
  + '\nrevoke all on function rwadar_novedades.avisar_ofertas_nuevas() from public, anon, authenticated;');

// Fechas del lote: la revisión, sus fuentes y sus ofertas (con el último día válido de las cifras).
const fechar = async (id, { lote: f, oferta = f, vigencia = 7 }) => {
  await db.query('update rwadar_catalogo.revisiones set verificado_el=$2::date, vigencia_dias=7 where id=$1', [id, f]);
  await db.query('update rwadar_catalogo.fuentes set consultada_el=$2::date where revision_id=$1', [id, f]);
  await db.query('update rwadar_catalogo.ofertas set verificada_el=$2::date, vigencia_dias=$3 where revision_id=$1', [id, oferta, vigencia]);
};
let segundos = 0;
const aprobar = async id => db.query(`update rwadar_catalogo.revisiones
  set estado='aprobada',aprobada_el=now()+($2::integer * interval '1 second'),
  aprobada_referencia='Aprobación sintética exclusivamente local para ensayo' where id=$1`, [id, ++segundos]);
const comoVisitante = async (rol = 'anon') => {
  await sesion(db, null, rol);
  const ofertas = await filas(db, 'select slug, coleccion, estado_revision, rentabilidad, precio, resumen from public.catalogo_ofertas_publicas_v2');
  const [{ n: tabla }] = await filas(db, 'select count(*)::int n from rwadar_catalogo.ofertas');
  await sesion(db);
  return { ofertas, tabla, conCifras: ofertas.filter(o => o.rentabilidad !== null || o.precio !== null).length };
};
const verificar = async () => {
  const avisos = [];
  try { await db.exec(VERIFICAR45, { onNotice: n => avisos.push(n.message) }); return { ok: true, avisos }; }
  catch (e) { await db.exec('rollback'); return { ok: false, error: e.message }; }
};
// Lo que la 45 no puede cambiar: columnas, opciones, dueño y permisos de las vistas; roles y tipo de las políticas;
// y los atributos de la función.
const foto = async () => ({
  columnas: await filas(db, `select c.oid::regclass::text vista, a.attnum, a.attname, format_type(a.atttypid, a.atttypmod) tipo
    from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
   where c.oid in ('rwadar_catalogo.revision_publicable'::regclass,'rwadar_catalogo.revision_publicable_v2'::regclass,
     'public.catalogo_ofertas_publicas'::regclass,'public.catalogo_ofertas_publicas_v2'::regclass,
     'public.catalogo_plataformas_publicas'::regclass,'public.catalogo_plataformas_publicas_v2'::regclass) order by 1, 2`),
  vistas: await filas(db, `select c.oid::regclass::text vista, c.reloptions::text opciones, c.relowner::regrole::text dueno, c.relacl::text permisos
    from pg_class c where c.relkind = 'v' and c.relnamespace in ('public'::regnamespace, 'rwadar_catalogo'::regnamespace) order by 1`),
  politicas: await filas(db, `select schemaname, tablename, policyname, permissive, roles::text roles, cmd, with_check
    from pg_policies where schemaname in ('rwadar_catalogo', 'public') order by 1, 2, 3`),
  otrasPoliticas: await filas(db, `select tablename, policyname, qual from pg_policies where schemaname in ('rwadar_catalogo', 'public')
    and not (policyname ~ '_publicada_v2$' or policyname ~ '_de_revision_vigente$' or policyname = 'revisiones_aprobadas_vigentes') order by 1, 2`),
  otrasVistas: await filas(db, `select c.oid::regclass::text vista, pg_get_viewdef(c.oid) definicion from pg_class c
    where c.oid in ('public.catalogo_plataformas_publicas'::regclass,'public.catalogo_plataformas_publicas_v2'::regclass)`),
  funcion: await filas(db, `select prosecdef, proconfig::text config, provolatile, proowner::regrole::text dueno, proacl::text permisos,
    pg_get_function_result(oid) devuelve from pg_proc where oid = 'rwadar_novedades.avisar_ofertas_nuevas()'::regprocedure`),
  permisos: await filas(db, `select v.vista, q.rol, has_table_privilege(q.rol, v.vista, 'select') lee
    from (values ('public.catalogo_ofertas_publicas'),('public.catalogo_ofertas_publicas_v2'),('rwadar_catalogo.revision_publicable'),
      ('rwadar_catalogo.revision_publicable_v2')) v(vista) cross join (values ('anon'),('authenticated')) q(rol) order by 1, 2`),
  ejecutar: await filas(db, `select q.rol, has_function_privilege(q.rol, 'rwadar_novedades.avisar_ofertas_nuevas()', 'execute') puede
    from (values ('anon'),('authenticated')) q(rol) order by 1`),
});
const definiciones = async () => ({
  vistas: await filas(db, `select c.oid::regclass::text nombre, pg_get_viewdef(c.oid) d from pg_class c
    where c.oid in ('rwadar_catalogo.revision_publicable'::regclass,'rwadar_catalogo.revision_publicable_v2'::regclass,
      'public.catalogo_ofertas_publicas'::regclass,'public.catalogo_ofertas_publicas_v2'::regclass) order by 1`),
  politicas: await filas(db, `select policyname nombre, qual d from pg_policies where schemaname = 'rwadar_catalogo'
    and (policyname ~ '_publicada_v2$' or policyname ~ '_de_revision_vigente$' or policyname = 'revisiones_aprobadas_vigentes') order by 1`),
  funcion: await filas(db, "select prosrc d from pg_proc where oid = 'rwadar_novedades.avisar_ofertas_nuevas()'::regprocedure"),
});
const todas = d => [...d.vistas, ...d.politicas, ...d.funcion];

const HOY = hoyEspana();
const [{ hoy_sql: hoyBase }] = await filas(db, `select to_char(${HOY_ESPANA_SQL}, 'YYYY-MM-DD') hoy_sql`);
paso(`el día de España es el mismo en la base y en lib/dia-espana.js (${HOY})`, hoyBase === HOY || hoyBase === hoyEspana());
// Una zona de sesión en la que ahora mismo es OTRO día que en España: siempre hay una (UTC+14 o UTC−12).
const zonas = await filas(db, `select z, to_char((now() at time zone z)::date, 'YYYY-MM-DD') dia
  from (values ('Pacific/Kiritimati'), ('Etc/GMT+12')) v(z)`);
const otra = zonas.find(z => z.dia !== hoyBase);
assert.ok(otra, 'siempre hay una zona con otro día');
const adelantada = otra.dia > hoyBase; // en esa zona ya es mañana (o todavía es ayer)

const primera = lote();
await db.exec(primera.sql);
await fechar(primera.revisionId, { lote: hoyBase });
await aprobar(primera.revisionId);

const antes = await definiciones();
paso('antes de la 45: las 4 vistas, las 14 políticas y la función cuentan el día con current_date',
  todas(antes).length === 19 && todas(antes).every(x => /current_date/i.test(x.d) && !/Europe\/Madrid/.test(x.d)));
{
  const v = await verificar();
  paso('antes de la 45 el verificador falla y dice qué falta', !v.ok && /45 sin aplicar o distinta/.test(v.error) && /current_date/.test(v.error));
}
paso('antes de la 45, sesión en UTC: el lote de hoy se publica (49 referencias, con cifras)',
  await comoVisitante().then(r => r.ofertas.length === 49 && r.conCifras > 0 && r.tabla === 49));

// Antes de la 45 el día es el de la SESIÓN: en la otra zona el catálogo se equivoca de día.
await db.exec(`set time zone '${otra.z}'`);
if (adelantada) {
  // En esa zona ya es mañana: un lote fechado mañana (futuro en España) se publicaba.
  await fechar(primera.revisionId, { lote: sumarDias(hoyBase, 1) });
  paso(`antes de la 45 (sesión en ${otra.z}, donde ya es mañana): un lote de mañana se publica antes de tiempo`,
    await comoVisitante().then(r => r.ofertas.length === 49 && r.tabla === 49));
} else {
  // En esa zona todavía es ayer: el lote de hoy se toma por futuro y no se publica.
  paso(`antes de la 45 (sesión en ${otra.z}, donde todavía es ayer): el lote de hoy no se publica`,
    await comoVisitante().then(r => r.ofertas.length === 0 && r.tabla === 0));
}
await db.exec("set time zone 'UTC'");
await fechar(primera.revisionId, { lote: hoyBase });

/* ---------------------------------------------------------------------
   3 · Fallo cerrado: si la base tiene otra definición, la 45 no cambia nada
   --------------------------------------------------------------------- */
const aplicar45 = async () => {
  try { await db.exec(SQL45); return null; }
  catch (e) { await db.exec('rollback'); return e.message; }
};
{
  const original = antes.politicas.find(p => p.nombre === 'ofertas_de_revision_publicada_v2').d;
  // Una política con una condición de más (como si alguien la hubiera cambiado a mano en producción).
  await db.exec(`alter policy ofertas_de_revision_publicada_v2 on rwadar_catalogo.ofertas using ((${original}) and slug <> 'x')`);
  const cambiada = await definiciones();
  const error = await aplicar45();
  paso('si una política de la base no es la prevista, la 45 falla y dice cuál',
    !!error && /RWAdar 45: no se aplica/.test(error) && /ofertas_de_revision_publicada_v2/.test(error));
  paso('…y no deja nada cambiado (se deshace entera)', JSON.stringify(await definiciones()) === JSON.stringify(cambiada));
  await db.exec(`alter policy ofertas_de_revision_publicada_v2 on rwadar_catalogo.ofertas using (${original})`);
  assert.deepEqual(await definiciones(), antes, 'la política vuelve a ser la original');
}
{
  // Una vista con otra condición (aquí, sin la regla del último día).
  const def = antes.vistas.find(v => v.nombre === 'catalogo_ofertas_publicas_v2').d;
  const otraDef = def.replace('(CURRENT_DATE <= (o_1.verificada_el + (o_1.vigencia_dias)::integer))', '(CURRENT_DATE < (o_1.verificada_el + (o_1.vigencia_dias)::integer))');
  assert.notEqual(otraDef, def, 'la vista instalada tiene la regla del último día');
  await db.exec(`create or replace view public.catalogo_ofertas_publicas_v2 with (security_invoker = true) as ${otraDef}`);
  const cambiada = await definiciones();
  const error = await aplicar45();
  paso('si una vista de la base no es la prevista, la 45 falla y dice cuál',
    !!error && /RWAdar 45: no se aplica/.test(error) && /catalogo_ofertas_publicas_v2/.test(error));
  paso('…y tampoco deja nada cambiado', JSON.stringify(await definiciones()) === JSON.stringify(cambiada));
  await db.exec(`create or replace view public.catalogo_ofertas_publicas_v2 with (security_invoker = true) as ${def}`);
  assert.deepEqual(await definiciones(), antes, 'la vista vuelve a ser la original');
}
{
  // Sin la función de la 30 (o sin el catálogo), ni empieza.
  await db.exec('alter function rwadar_novedades.avisar_ofertas_nuevas() rename to avisar_ofertas_nuevas_apartada');
  const error = await aplicar45();
  paso('sin la función de la 30, la 45 no empieza', !!error && /RWAdar 45: falta la 30/.test(error));
  await db.exec('alter function rwadar_novedades.avisar_ofertas_nuevas_apartada() rename to avisar_ofertas_nuevas');
  assert.deepEqual(await definiciones(), antes);
}

/* ---------------------------------------------------------------------
   4 · El ensayo del flujo: la 45 y su verificador, y se deshace entero
   --------------------------------------------------------------------- */
{
  // Lo mismo que hace «Vigencia del catálogo (base)» con ensayo-45: quita el commit final de la 45, añade el
  // verificador sin su propia transacción y termina en rollback.
  const sinCommit = SQL45.split('\n').slice(0, -2).join('\n') + '\n';
  assert.ok(SQL45.split('\n').slice(-2).join('\n') === 'commit;\n' && !/^commit;$/m.test(sinCommit));
  const verificador = VERIFICAR45.split('\n').filter(l => l !== 'begin transaction read only;').slice(0, -2).join('\n') + '\n';
  assert.ok(!/^(?:begin transaction read only|rollback);$/m.test(verificador));
  const avisos = [];
  await db.exec(sinCommit + verificador + 'rollback;\n', { onNotice: n => avisos.push(n.message) });
  paso('ensayo: la 45 y su verificador pasan dentro de una transacción («RWAdar 45 OK»)', avisos.some(a => /^RWAdar 45 OK: /.test(a)));
  paso('ensayo: al terminar no ha cambiado nada (rollback)', JSON.stringify(await definiciones()) === JSON.stringify(antes));
  paso('el flujo hace ese ensayo con ensayo-45 y pide VIGENCIA para aplicar-45',
    /ensayo-45\)\s+SQL="\$D\/45_dia_espana\.sql";\s+CAMBIA=no; ENSAYO=si/.test(FLUJO)
    && /aplicar-45\)\s+SQL="\$D\/45_dia_espana\.sql";\s+CAMBIA=si; COPIA=si/.test(FLUJO)
    && /verificar-45\)\s+SQL="\$V45";\s+CAMBIA=no/.test(FLUJO)
    && /if \[ "\$CAMBIA" = si \] && \[ "\$CONFIRMAR" != "VIGENCIA" \]; then/.test(FLUJO));
}

/* ---------------------------------------------------------------------
   5 · Aplicar la 45 (dos veces) y comprobar que solo cambia el día
   --------------------------------------------------------------------- */
const fotoAntes = await foto();
paso('la 45 se aplica', await aplicar45() === null);
const despues = await definiciones();
paso('la 45 se puede repetir y la segunda vez no cambia nada',
  await aplicar45() === null && JSON.stringify(await definiciones()) === JSON.stringify(despues));
{
  const v = await verificar();
  paso('el verificador de la 45 pasa y termina con «RWAdar 45 OK: …»',
    v.ok && v.avisos.some(a => /^RWAdar 45 OK: 4 vistas, 14 políticas y el anuncio de ofertas cuentan el día en España \(Europe\/Madrid\); hoy es \d{4}-\d{2}-\d{2}\.$/.test(a)));
}
paso('después de la 45: ninguna vista, política ni función usa current_date y todas usan Europe/Madrid',
  todas(despues).length === 19 && todas(despues).every(x => !/current_date/i.test(x.d) && /Europe\/Madrid/.test(x.d)));
{
  // Cambiando la expresión del día por CURRENT_DATE, cada definición es exactamente la de antes.
  const comoAntes = d => d.replace(/\(\(now\(\) AT TIME ZONE 'Europe\/Madrid'::text\)\)::date/g, 'CURRENT_DATE');
  paso('las vistas y las políticas son las de antes con el día cambiado y nada más',
    [...despues.vistas, ...despues.politicas].every((x, i) => comoAntes(x.d) === [...antes.vistas, ...antes.politicas][i].d && comoAntes(x.d) !== x.d));
  paso('la función instalada es, letra a letra, la de la 30',
    funcionAvisarOfertas(SQL30).includes(despues.funcion[0].d) && despues.funcion[0].d.split(HOY_ESPANA_SQL).join('current_date') === antes.funcion[0].d);
}
paso('la 45 no cambia columnas, opciones, dueño, roles, permisos ni ninguna otra vista o política',
  JSON.stringify(await foto()) === JSON.stringify(fotoAntes));
{
  const f = await foto();
  paso('las vistas siguen siendo security_invoker y anon y authenticated las siguen leyendo',
    f.vistas.filter(v => /catalogo_ofertas_publicas|revision_publicable/.test(v.vista)).every(v => /security_invoker=true/.test(v.opciones))
    && f.permisos.filter(p => p.vista !== 'rwadar_catalogo.revision_publicable').every(p => p.lee === true));
  paso('la función del anuncio sigue cerrada a anon y authenticated, security definer y con search_path vacío',
    f.ejecutar.every(e => e.puede === false) && f.funcion[0].prosecdef === true && /^\{"?search_path=(?:\\"\\")?"?\}$/.test(f.funcion[0].config));
}

/* ---------------------------------------------------------------------
   6 · Después de la 45 el día es el de España, sea cual sea la zona de la sesión
   --------------------------------------------------------------------- */
for (const zona of ['UTC', otra.z, 'Europe/Madrid', 'Pacific/Kiritimati', 'Etc/GMT+12']) {
  await db.exec(`set time zone '${zona}'`);
  await fechar(primera.revisionId, { lote: hoyBase });
  const hoy = await comoVisitante();
  // Último día válido de las cifras = hoy: se ven; = ayer: ya no (pero la ficha sigue publicada).
  await fechar(primera.revisionId, { lote: sumarDias(hoyBase, -7), oferta: sumarDias(hoyBase, -7), vigencia: 7 });
  const ultimoDia = await comoVisitante('authenticated');
  await fechar(primera.revisionId, { lote: sumarDias(hoyBase, -7), oferta: sumarDias(hoyBase, -7), vigencia: 6 });
  const vencidas = await comoVisitante();
  await fechar(primera.revisionId, { lote: sumarDias(hoyBase, 1) });
  const futuro = await comoVisitante();
  paso(`sesión en ${zona}: el lote de hoy (España) se publica con cifras; el último día válido aún las enseña; al día siguiente, no; un lote de mañana no se publica`,
    hoy.ofertas.length === 49 && hoy.conCifras > 0 && hoy.tabla === 49
    && ultimoDia.ofertas.length === 49 && ultimoDia.conCifras === hoy.conCifras
    && vencidas.ofertas.length === 49 && vencidas.conCifras === 0 && vencidas.ofertas.every(o => /pendiente/i.test(o.resumen))
    && futuro.ofertas.length === 0 && futuro.tabla === 0);
}
await db.exec("set time zone 'UTC'");

/* ---------------------------------------------------------------------
   7 · El día cambia a las 00:00 de España (vistas gemelas con el instante fijado)
   --------------------------------------------------------------------- */
// PGlite no deja fijar now(). Se copian las dos vistas V2 instaladas, tal como las devuelve la base, cambiando
// now() por un instante dado: la definición es la misma y la hora es la que se quiere probar.
const gemelas = async (instante) => {
  const def = n => despues.vistas.find(v => v.nombre === n).d;
  const fijar = d => { const partes = d.split('now()'); assert.ok(partes.length > 1, 'la vista usa now()'); return partes.join(`'${instante}'::timestamptz`); };
  await db.exec(`drop view if exists pg_temp.gemela_ofertas; drop view if exists pg_temp.gemela_revision;
    create temp view gemela_revision as ${fijar(def('rwadar_catalogo.revision_publicable_v2'))};
    create temp view gemela_ofertas as ${fijar(def('catalogo_ofertas_publicas_v2')).split('rwadar_catalogo.revision_publicable_v2').join('pg_temp.gemela_revision')}`);
  const ofertas = await filas(db, 'select rentabilidad, precio from pg_temp.gemela_ofertas');
  return { publicadas: ofertas.length, conCifras: ofertas.filter(o => o.rentabilidad !== null || o.precio !== null).length };
};
const CASOS = [
  // «Válida hasta el 10/12 incluido»: verificada el 03/12 con 7 días.
  ['invierno', { lote: '2026-12-03', oferta: '2026-12-03', vigencia: 7 }, '2026-12-10 22:59:59+00', '2026-12-10 23:00:00+00', '2026-12-10', '2026-12-11'],
  ['verano', { lote: '2026-07-03', oferta: '2026-07-03', vigencia: 7 }, '2026-07-10 21:59:59+00', '2026-07-10 22:00:00+00', '2026-07-10', '2026-07-11'],
  ['el día del cambio a verano (28→29/03, aún en invierno)', { lote: '2026-03-21', oferta: '2026-03-21', vigencia: 7 }, '2026-03-28 22:59:59+00', '2026-03-28 23:00:00+00', '2026-03-28', '2026-03-29'],
  ['el día de 23 horas (29→30/03, ya en verano)', { lote: '2026-03-22', oferta: '2026-03-22', vigencia: 7 }, '2026-03-29 21:59:59+00', '2026-03-29 22:00:00+00', '2026-03-29', '2026-03-30'],
  ['el día de 25 horas (25→26/10, ya en invierno)', { lote: '2026-10-18', oferta: '2026-10-18', vigencia: 7 }, '2026-10-25 22:59:59+00', '2026-10-25 23:00:00+00', '2026-10-25', '2026-10-26'],
];
for (const [nombre, fechas, justoAntes, justoDespues, ultimo, siguiente] of CASOS) {
  await fechar(primera.revisionId, fechas);
  const a = await gemelas(justoAntes), d = await gemelas(justoDespues);
  const [{ antes: diaAntes, despues: diaDespues }] = await filas(db, `select
    to_char((timestamptz '${justoAntes}' at time zone 'Europe/Madrid')::date, 'YYYY-MM-DD') antes,
    to_char((timestamptz '${justoDespues}' at time zone 'Europe/Madrid')::date, 'YYYY-MM-DD') despues`);
  paso(`${nombre}: a las ${justoAntes.slice(11, 19)} UTC del ${ultimo.slice(8)}/${ultimo.slice(5, 7)} aún es el ${ultimo} en España y las cifras se ven; un segundo después es el ${siguiente} y ya no`,
    diaAntes === ultimo && diaDespues === siguiente && hoyEspana(justoAntes.replace(' ', 'T').replace('+00', 'Z')) === ultimo
    && hoyEspana(justoDespues.replace(' ', 'T').replace('+00', 'Z')) === siguiente
    && a.publicadas === 49 && a.conCifras > 0 && d.publicadas === 49 && d.conCifras === 0);
}
{
  // Con la regla de antes (día UTC) las cifras del 10/12 seguían a la vista entre las 00:00 y la 01:00 de España.
  await fechar(primera.revisionId, { lote: '2026-12-03', oferta: '2026-12-03', vigencia: 7 });
  const r = await gemelas('2026-12-10 23:30:00+00');
  paso('a las 00:30 de España del 11/12 (23:30 UTC del 10/12) las cifras «válidas hasta el 10/12» ya no se ven (con el día en UTC se veían una hora más)',
    r.publicadas === 49 && r.conCifras === 0);
  // Un lote fechado el 11/12 empieza a publicarse a las 00:00 de España del 11/12, no una hora después.
  await fechar(primera.revisionId, { lote: '2026-12-11' });
  const a = await gemelas('2026-12-10 22:59:59+00'), d = await gemelas('2026-12-10 23:00:00+00');
  paso('un lote fechado el 11/12 no se publica a las 23:59:59 de España del 10/12 y sí a las 00:00:00 del 11/12',
    a.publicadas === 0 && d.publicadas === 49 && d.conCifras > 0);
  await fechar(primera.revisionId, { lote: '2026-07-11' });
  const av = await gemelas('2026-07-10 21:59:59+00'), dv = await gemelas('2026-07-10 22:00:00+00');
  paso('en verano, lo mismo a las 22:00 UTC: un lote del 11/07 se publica a las 00:00 de España', av.publicadas === 0 && dv.publicadas === 49);
}
await db.exec('drop view if exists pg_temp.gemela_ofertas; drop view if exists pg_temp.gemela_revision;');

console.log('=== 45 · EL DÍA DEL CATÁLOGO ES EL DÍA DE ESPAÑA ===');
ok.forEach(t => console.log('  OK   ', t));
fail.forEach(t => console.log('  FALLO', t));
console.log(`\n${ok.length} correctas, ${fail.length} fallidas`);
await db.close();
if (fail.length) process.exit(1);
