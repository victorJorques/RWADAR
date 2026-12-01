/* =====================================================================
   RWAdar · prueba de las migraciones 40 (medición de campañas) y 42 (lo compartido)
   Postgres real en WebAssembly (PGlite): no hay red ni Supabase.
   Uso: node probar-medicion-campanas.mjs
   ===================================================================== */
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.dirname(fileURLToPath(import.meta.url));
const leer = (r) => fs.readFileSync(path.join(raiz, r), 'utf8');
let ok = 0, mal = 0;
const prueba = (nombre, cond) => { if (cond) { ok++; } else { mal++; console.error('✗ ' + nombre); } };

const db = new PGlite();
// Lo mínimo de Supabase: roles y un es_admin() que la prueba controla.
await db.exec(`
  create role anon; create role authenticated; create role service_role bypassrls;
  -- Privilegios por defecto hostiles mientras se aplica (como en la 33 y la 35).
  alter default privileges grant execute on functions to anon, authenticated;
  alter default privileges grant all on tables to anon, authenticated;
  alter default privileges grant all on schemas to anon, authenticated;
  create table public._admin(es boolean not null);
  insert into public._admin values (false);
  grant select on public._admin to anon, authenticated;
  create function public.es_admin() returns boolean language sql stable security definer set search_path = '' as $$ select es from public._admin $$;
  revoke all on function public.es_admin() from public, anon;
  grant execute on function public.es_admin() to authenticated;
`);
await db.exec(leer('db/40_medicion_campanas.sql'));
// Reaplicarla no rompe nada (create or replace / if not exists).
await db.exec(leer('db/40_medicion_campanas.sql'));
const idem = leer('db/40_medicion_campanas.sql') === leer('supabase/migrations/20261127120000_medicion_campanas.sql');
prueba('la copia de supabase/migrations es idéntica', idem);

let aviso = '';
db.onNotice = undefined;
try { await db.exec(leer('db/40_medicion_campanas_verificar.sql')); prueba('verificador sobre la base recién aplicada', true); }
catch (e) { prueba('verificador: ' + e.message, false); }

// 42: lo compartido. Dos veces (idempotente), su copia en supabase/migrations y su verificador.
await db.exec(leer('db/42_medicion_compartir.sql'));
await db.exec(leer('db/42_medicion_compartir.sql'));
prueba('42: la copia de supabase/migrations es idéntica', leer('db/42_medicion_compartir.sql') === leer('supabase/migrations/20261201200000_medicion_compartir.sql'));
try { await db.exec(leer('db/42_medicion_compartir_verificar.sql')); prueba('42: verificador', true); }
catch (e) { prueba('42: verificador: ' + e.message, false); }
try { await db.exec(leer('db/40_medicion_campanas_verificar.sql')); prueba('42: el verificador de la 40 sigue pasando', true); }
catch (e) { prueba('42: verificador de la 40: ' + e.message, false); }

// Reloj de prueba: el día lo fija la prueba.
await db.exec(`create table public._dia(d date not null); insert into public._dia values (date '2026-12-20');
  create or replace function rwadar_medicion.hoy() returns date language sql stable security definer set search_path = '' as $$ select d from public._dia $$;
  revoke all on function rwadar_medicion.hoy() from public, anon, authenticated;`);

const como = async (rol, sql, params = []) => {
  await db.exec(`set role ${rol}`);
  try { return await db.query(sql, params); } finally { await db.exec('reset role'); }
};
const medir = async (c, v, a, d = '') => (await como('anon', 'select public.medir_campana($1,$2,$3,$4) as r', [c, v, a, d])).rows[0].r;
const total = async () => Number((await db.query('select coalesce(sum(n),0) as t from rwadar_medicion.recuentos')).rows[0].t);

// Apagada por defecto.
await db.exec(`insert into rwadar_medicion.campanas (campana, activa, desde, hasta) values ('campana-prueba', true, date '2026-12-16', date '2026-12-31')`);
prueba('apagada: no cuenta', (await medir('campana-prueba', 'web-a', 'tarjeta_vista')) === false && (await total()) === 0);

await db.exec(leer('db/40_medicion_campanas_activar.sql'));
prueba('encendida: cuenta una vista', (await medir('campana-prueba', 'web-a', 'tarjeta_vista')) === true);
await medir('campana-prueba', 'web-a', 'tarjeta_vista');
const fila = (await db.query(`select n from rwadar_medicion.recuentos where variante='web-a' and accion='tarjeta_vista'`)).rows[0];
prueba('suma en la misma fila (n = 2)', fila && Number(fila.n) === 2);

const validos = [
  ['web-b', 'tarjeta_abierta', ''], ['app-a', 'ficha_vista', ''], ['web-a', 'ficha_vista', 'directo'], ['web-b', 'ficha_vista', 'catalogo'], ['app-b', 'ficha_vista', 'app'], ['app-b', 'lectura', '75'], ['web-a', 'tiempo', '60'],
  ['web-b', 'simulador', 'favorable'], ['web-b', 'planta', 'pb'], ['app-a', 'foto', 'salon'], ['web-a', 'documento', 'emision'],
  ['web-a', 'guardar', 'si'], ['web-b', 'clic_salida', 'barra'],
  // 42
  ['web-a', 'compartir', 'whatsapp'], ['web-a', 'compartir', 'correo'], ['app-a', 'compartir', 'enlace'], ['web-a', 'compartir', 'otro'],
  ['web-a', 'ficha_vista', 'compartido-whatsapp'], ['web-a', 'ficha_vista', 'compartido-correo'], ['web-a', 'ficha_vista', 'compartido-enlace'],
  ['web-a', 'ficha_vista', 'compartido-otro'],
];
for (const [v, a, d] of validos) prueba(`válido ${v} ${a} ${d}`, (await medir('campana-prueba', v, a, d)) === true);

const antes = await total();
const malos = [
  ['otra-campana', 'web-a', 'tarjeta_vista', ''], ['campana-prueba', 'web-z', 'tarjeta_vista', ''], ['campana-prueba', 'tv-a', 'tarjeta_vista', ''],
  ['campana-prueba', 'web-a', 'compra', ''], ['campana-prueba', 'web-a', 'tarjeta_vista', 'x'], ['campana-prueba', 'web-a', 'ficha_vista', 'instagram-com'], ['campana-prueba', 'web-a', 'lectura', '80'],
  ['campana-prueba', 'web-a', 'tiempo', '5'], ['campana-prueba', 'web-a', 'documento', ''], ['campana-prueba', 'web-a', 'documento', 'Emisión'],
  ['campana-prueba', 'web-a', 'planta', 'abcd'], ['campana-prueba', 'web-a', 'clic_salida', 'a'.repeat(25)],
  // 42: la lista sigue cerrada.
  ['campana-prueba', 'web-a', 'compartir', ''], ['campana-prueba', 'web-a', 'compartir', 'telegram'], ['campana-prueba', 'web-a', 'compartir', 'WhatsApp'],
  ['campana-prueba', 'web-a', 'ficha_vista', 'compartido-telegram'], ['campana-prueba', 'web-a', 'ficha_vista', 'compartido'],
  [null, 'web-a', 'tarjeta_vista', ''], ['campana-prueba', null, 'tarjeta_vista', ''], ['campana-prueba', 'web-a', null, ''],
  ["campana-prueba'; drop table x; --", 'web-a', 'tarjeta_vista', ''],
];
for (const m of malos) prueba(`rechaza ${JSON.stringify(m)}`, (await medir(...m)) === false);
prueba('los rechazos no escriben nada', (await total()) === antes);

// Variante que la campaña no tiene.
await db.exec(`update rwadar_medicion.campanas set variantes = '{web-a,web-b}' where campana = 'campana-prueba'`);
prueba('variante fuera de la campaña', (await medir('campana-prueba', 'app-a', 'tarjeta_vista')) === false);
await db.exec(`update rwadar_medicion.campanas set variantes = '{web-a,web-b,app-a,app-b}' where campana = 'campana-prueba'`);

// Fechas.
await db.exec(`update public._dia set d = date '2026-12-15'`);
prueba('antes de «desde» no cuenta', (await medir('campana-prueba', 'web-a', 'tarjeta_vista')) === false);
await db.exec(`update public._dia set d = date '2027-01-01'`);
prueba('después de «hasta» no cuenta', (await medir('campana-prueba', 'web-a', 'tarjeta_vista')) === false);
await db.exec(`update public._dia set d = date '2026-12-21'`);

// Cupo diario por campaña.
await db.exec(`update rwadar_medicion.ajustes set cupo_diario = 3`);
const r = [];
for (let i = 0; i < 5; i++) r.push(await medir('campana-prueba', 'web-a', 'tarjeta_vista'));
prueba('cupo diario: cuenta 3 y para', JSON.stringify(r) === JSON.stringify([true, true, true, false, false]));
await db.exec(`update rwadar_medicion.ajustes set cupo_diario = 500000`);

// Campaña apagada.
await db.exec(`update rwadar_medicion.campanas set activa = false`);
prueba('campaña apagada no cuenta', (await medir('campana-prueba', 'web-a', 'tarjeta_vista')) === false);
await db.exec(`update rwadar_medicion.campanas set activa = true`);

// Nadie lee las tablas directamente.
for (const rol of ['anon', 'authenticated']) {
  let leyo = true;
  try { await como(rol, 'select * from rwadar_medicion.recuentos'); } catch { leyo = false; }
  prueba(`${rol} no lee las tablas`, !leyo);
  let escribio = true;
  try { await como(rol, `insert into rwadar_medicion.recuentos values (current_date,'campana-prueba','web-a','tarjeta_vista','',999)`); } catch { escribio = false; }
  prueba(`${rol} no escribe en las tablas`, !escribio);
}

// Lectura de administradores.
let neg = '';
try { await como('authenticated', `select * from public.medicion_campana('campana-prueba')`); } catch (e) { neg = e.code || e.message; }
prueba('no administrador: 42501', neg === '42501');
let anonLee = true;
try { await como('anon', `select * from public.medicion_campana('campana-prueba')`); } catch { anonLee = false; }
prueba('anon no puede leer', !anonLee);
await db.exec(`update public._admin set es = true`);
const filas = (await como('authenticated', `select * from public.medicion_campana('campana-prueba')`)).rows;
prueba('administrador lee las sumas', filas.length > 5 && filas.every(f => 'dia' in f && 'n' in f));
const lista = (await como('authenticated', `select * from public.campanas_medidas()`)).rows;
prueba('administrador ve las campañas', lista.length === 1 && lista[0].campana === 'campana-prueba');

// Apagar lo para todo.
await db.exec(leer('db/40_medicion_campanas_apagar.sql'));
prueba('apagada otra vez: no cuenta', (await medir('campana-prueba', 'web-b', 'tarjeta_vista')) === false);

// Limpieza a 24 meses.
await db.exec(`insert into rwadar_medicion.recuentos values (date '2024-01-01','campana-prueba','web-a','tarjeta_vista','',7)`);
const borradas = Number((await db.query('select rwadar_medicion.limpiar() as b')).rows[0].b);
prueba('limpiar borra lo de hace más de 24 meses', borradas === 1);

// El verificador sigue pasando al final.
try { await db.exec(leer('db/40_medicion_campanas_verificar.sql')); prueba('verificador al final', true); }
catch (e) { prueba('verificador al final: ' + e.message, false); }

console.log(`RWAdar 40 y 42 · medición de campañas: ${ok} pruebas bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
