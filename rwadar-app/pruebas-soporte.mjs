import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';

export const MIGRACIONES = [
  '01_schema.sql',
  '02_seed.sql',
  '03_app.sql',
  '04_rls.sql',
  '06_archax_republic.sql',
  '07_cuentas.sql',
  '08_perfil.sql',
  '09_opiniones.sql',
  '10_moderacion.sql',
  '11_fuga_cola.sql',
  '12_borrado_moderador.sql',
  '14_seguridad_integral.sql',
  '15_acl_funciones.sql',
  '17_avisos_push.sql',
  '18_emisiones.sql',
  '19_emisiones_estados.sql',
  '20_emisiones_realidad.sql',
  '21_emisiones_continuas.sql',
  '22_cierre_regresiones.sql',
];

// PGlite es Postgres real en WebAssembly, pero no incluye las extensiones
// de infraestructura de Supabase. Estas firmas reproducen su contrato lo
// justo para ejecutar (no saltar) el SQL de la migración 13. No envían red.
const preparaSupabase = async (db) => {
  await db.exec(`
    create schema auth;
    create table auth.users (
      id uuid primary key default gen_random_uuid(),
      email text unique,
      email_confirmed_at timestamptz default now(),
      raw_user_meta_data jsonb not null default '{}'::jsonb
    );
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create table _sesion(uid uuid);
    create function auth.uid() returns uuid
      language sql stable security definer
      as $$ select uid from _sesion limit 1 $$;

    create schema vault;
    create table vault.decrypted_secrets(name text primary key, decrypted_secret text);

    create schema net;
    create table net.http_request_queue(
      id bigint generated always as identity primary key,
      url text, headers jsonb, body jsonb, params jsonb,
      timeout_milliseconds integer
    );
    grant all on table net.http_request_queue to public;
    create view net._peticiones as
      select id,url,headers,body,params,timeout_milliseconds
        from net.http_request_queue;
    create table net._http_response(
      id bigint primary key, status_code integer, content text, error_msg text
    );
    create function net.http_post(
      url text,
      body jsonb default '{}'::jsonb,
      params jsonb default '{}'::jsonb,
      headers jsonb default '{"Content-Type":"application/json"}'::jsonb,
      timeout_milliseconds integer default 1000
    )
      returns bigint language sql as $$
        insert into net.http_request_queue(url, headers, body, params, timeout_milliseconds)
        values (url, headers, body, params, timeout_milliseconds) returning id
      $$;

    create schema cron;
    create table cron.job(
      jobid bigint generated always as identity primary key,
      jobname text unique, schedule text, command text,
      active boolean not null default true
    );
    create function cron.unschedule(p_jobname text) returns boolean
      language sql as $$ delete from cron.job where jobname = p_jobname returning true $$;
    create function cron.schedule(p_jobname text, p_schedule text, p_command text)
      returns bigint language sql as $$
        insert into cron.job(jobname, schedule, command)
        values (p_jobname, p_schedule, p_command) returning jobid
      $$;
  `);
};

const sqlMigracion = (nombre) => {
  let sql = fs.readFileSync(path.join('db', nombre), 'utf8');
  if (['13_envio_avisos.sql', '16_reparacion.sql', '17_avisos_push.sql'].includes(nombre)) {
    // Las extensiones se sustituyen únicamente en el Postgres embebido;
    // el resto del fichero 13 se ejecuta literalmente y en producción no
    // se altera nada.
    sql = sql.replace(/^create extension if not exists (?:pg_net|pg_cron);\s*$/gmi, '');
  }
  return sql;
};

export const leerMigracion = sqlMigracion;

/* Cuántas plataformas y fuentes trae db/02_seed.sql, que es el volcado de producción
   (volcar-seed.js). Las pruebas comparan con esto en vez de fijar 26 y 4: cuando un
   descarte cambia el radar (ARTEX, 04/11/2026), la cuenta sigue al catálogo. */
export const cuentaSeed = (seed = fs.readFileSync(path.join('db', '02_seed.sql'), 'utf8')) => {
  const estado = e => (seed.match(new RegExp(`^insert into plataformas \\([^)]*\\) values \\('[a-z0-9-]+','(?:[^']|'')*','${e}'`, 'gm')) || []).length;
  return { enRadar: estado('en_radar'), descartadas: estado('descartada'),
    fuentes: (seed.match(/^insert into fuentes /gm) || []).length };
};

export const baseConMigraciones = async (migraciones = MIGRACIONES) => {
  const db = await new PGlite();
  // «Hoy» es el día de España (Europe/Madrid) en la base (migración 45), la
  // web y la app. Las pruebas fechan sus lotes con current_date: con la
  // sesión en la zona de España, current_date es ese mismo día a cualquier
  // hora, también en las suites que prueban migraciones anteriores a la 45
  // (hasta el 08/12/2026 la sesión iba en UTC, como los lectores de entonces).
  // Que la 45 no depende de la zona de la sesión (la de Supabase es UTC) lo
  // comprueba probar-dia-espana.mjs.
  await db.exec("set time zone 'Europe/Madrid'");
  await preparaSupabase(db);
  for (const nombre of migraciones) {
    await db.exec(sqlMigracion(nombre));
  }
  return db;
};

export const baseCompleta = async () => baseConMigraciones();

/* La migración 45 (el día del catálogo es el día de España) tal cual, sobre una
   base que ya tiene el catálogo V1 y V2. La 45 exige la función del anuncio de
   ofertas de la 30; en una base de pruebas que solo tiene el catálogo se
   instala antes esa función sola (el cuerpo de la 30, sin su disparador ni
   sus tablas: no hace nada), para aplicar la 45 entera y sin tocarla. */
export const HOY_ESPANA_SQL = "(now() at time zone 'Europe/Madrid')::date";
export const funcionAvisarOfertas = (sql30 = fs.readFileSync(path.join('db', '30_avisos_registrados.sql'), 'utf8')) => {
  const m = /^create or replace function rwadar_novedades\.avisar_ofertas_nuevas\(\)\n[\s\S]*?^\$funcion\$;$/m.exec(sql30);
  if (!m) throw new Error('no encuentro avisar_ofertas_nuevas en la 30');
  return m[0];
};
export const aplicarDiaEspana = async (db) => {
  const [{ hay }] = (await db.query("select to_regprocedure('rwadar_novedades.avisar_ofertas_nuevas()') is not null as hay")).rows;
  if (!hay) await db.exec('create schema if not exists rwadar_novedades;\n' + funcionAvisarOfertas());
  await db.exec(fs.readFileSync(path.join('db', '45_dia_espana.sql'), 'utf8'));
};

/* Para las pruebas que importan lotes del catálogo de antes del 04/11/2026 (llevan a ARTEX
   en el radar): la misma instalación, pero con la copia fija de 02_seed.sql de entonces
   (db/pruebas/02_seed_radar_26.sql). Las demás pruebas usan el 02_seed.sql vigente. */
export const SEED_RADAR_26 = 'pruebas/02_seed_radar_26.sql';
export const baseCatalogoHistorico = async () =>
  baseConMigraciones(MIGRACIONES.map((m) => (m === '02_seed.sql' ? SEED_RADAR_26 : m)));

export const reaplicaSeguridad = async (db) => {
  await db.exec(sqlMigracion('14_seguridad_integral.sql'));
};

export const filas = async (db, sql, params = []) => (await db.query(sql, params)).rows;

export const sesion = async (db, uid = null, rol = null) => {
  await db.exec('reset role');
  await db.exec('delete from _sesion');
  if (uid) await db.query('insert into _sesion(uid) values ($1)', [uid]);
  if (rol) await db.exec(`set role ${rol}`);
};

export const alta = async (db, email, metadata = {}) => {
  const [usuario] = await filas(
    db,
    'insert into auth.users(email, raw_user_meta_data) values ($1, $2) returning id, email',
    [email, JSON.stringify(metadata)],
  );
  return usuario;
};

export const informe = (titulo, ok, fail) => {
  console.log(`=== ${titulo} ===`);
  ok.forEach((t) => console.log('  OK   ', t));
  fail.forEach((t) => console.log('  FALLO', t));
  console.log(`\n${ok.length} correctas, ${fail.length} fallidas`);
  if (fail.length) process.exitCode = 1;
};
