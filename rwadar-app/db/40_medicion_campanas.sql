-- =====================================================================
-- RWAdar 40 · medición de campañas (recuentos agregados, sin datos personales)
-- ---------------------------------------------------------------------
-- Encargo de la dirección (27/11/2026): poder medir, de verdad, cómo funciona
-- una oferta presentada con una empresa (piloto A/B en la web y la app) y
-- cuánta gente pasa a la web de la empresa. Plan y lanzamiento:
-- docs/tareas/MEDICION-CAMPANAS-2026-11-27.md.
-- Copia idéntica: supabase/migrations/20261127120000_medicion_campanas.sql.
--
-- Aplicarla es tocar Supabase en línea: solo con orden expresa de Víctor y con
-- copia antes. Nunca con `supabase db push`.
--
-- NACE APAGADA (rwadar_medicion.ajustes.activa = false) y sin campañas. La
-- enciende 40_medicion_campanas_activar.sql; la apaga
-- 40_medicion_campanas_apagar.sql. Cada campaña se da de alta aparte (ver
-- 40_medicion_campanas_campana_ejemplo.sql) y nace también apagada.
--
-- Qué se guarda: SOLO sumas por día. Una fila es «día, campaña, variante,
-- acción, detalle → n». Ni IP, ni navegador, ni identificador, ni hora exacta,
-- ni cookies: no se puede saber quién hizo qué ni seguir a nadie. Las
-- variantes (web-a, web-b, app-a, app-b…) son la versión de la página que se
-- enseñó, sorteada en cada visita sin guardar nada en el dispositivo.
--
--   1 · rwadar_medicion.ajustes: el interruptor general y el cupo diario por
--       campaña (por encima, no se cuenta: frena a quien quiera inflar cifras).
--   2 · rwadar_medicion.campanas: cada campaña, sus variantes y sus fechas.
--   3 · rwadar_medicion.recuentos: las sumas. RLS y ningún permiso para los
--       clientes.
--   4 · public.medir_campana(): la única forma de escribir (anon y
--       authenticated; la llama el servidor de la web con la clave
--       publicable). Es la barrera de verdad: lista cerrada de acciones y de
--       detalles, variantes de la campaña, fechas, interruptor y cupo. Nunca
--       da error por una entrada mala: contesta false.
--   5 · public.medicion_campana() y public.campanas_medidas(): lectura solo
--       para administradores (public.es_admin(), migraciones 10 y 14).
--   6 · rwadar_medicion.limpiar(): borra las sumas de hace más de 24 meses.
--       Se llama a mano (o desde el flujo de limpieza, si se añade después).
-- =====================================================================

create schema if not exists rwadar_medicion;
revoke all on schema rwadar_medicion from public;
revoke all on schema rwadar_medicion from anon, authenticated;

-- 1 · Interruptor y cupo -------------------------------------------------
create table if not exists rwadar_medicion.ajustes (
  id boolean primary key default true check (id),
  activa boolean not null default false,
  cupo_diario integer not null default 500000 check (cupo_diario between 1 and 10000000),
  cambiada timestamptz not null default now()
);
insert into rwadar_medicion.ajustes (id) values (true) on conflict (id) do nothing;

-- 2 · Campañas -----------------------------------------------------------
create table if not exists rwadar_medicion.campanas (
  campana text primary key check (campana ~ '^[a-z0-9][a-z0-9-]{2,40}$'),
  variantes text[] not null default '{web-a,web-b,app-a,app-b}'
    check (cardinality(variantes) between 1 and 12
           and array_to_string(variantes, ',') ~ '^(web|app)-[a-z](,(web|app)-[a-z])*$'),
  activa boolean not null default false,
  desde date,
  hasta date,
  creada timestamptz not null default now(),
  check (desde is null or hasta is null or desde <= hasta)
);

-- 3 · Recuentos ----------------------------------------------------------
create table if not exists rwadar_medicion.recuentos (
  dia date not null,
  campana text not null references rwadar_medicion.campanas(campana) on delete cascade,
  variante text not null check (variante ~ '^(web|app)-[a-z]$'),
  accion text not null check (accion ~ '^[a-z_]{3,20}$'),
  detalle text not null default '' check (detalle ~ '^[a-z0-9-]{0,24}$'),
  n bigint not null default 0 check (n >= 0),
  primary key (dia, campana, variante, accion, detalle)
);

alter table rwadar_medicion.ajustes enable row level security;
alter table rwadar_medicion.campanas enable row level security;
alter table rwadar_medicion.recuentos enable row level security;
revoke all on all tables in schema rwadar_medicion from public, anon, authenticated;

-- El día cuenta en hora de España. Aparte, para que las pruebas lo muevan.
create or replace function rwadar_medicion.hoy() returns date
language sql stable security definer set search_path = '' as $f$
  select (now() at time zone 'Europe/Madrid')::date
$f$;
revoke all on function rwadar_medicion.hoy() from public, anon, authenticated;

-- La lista cerrada: qué acciones existen y qué detalle admite cada una.
create or replace function rwadar_medicion.detalle_valido(p_accion text, p_detalle text) returns boolean
language sql immutable security definer set search_path = '' as $f$
  select case
    when p_accion is null or p_detalle is null then false
    when p_accion in ('tarjeta_vista', 'tarjeta_abierta') then p_detalle = ''
    -- La visita a la página guarda cómo se llegó: desde el catálogo, con un
    -- enlace directo (sin página de origen), desde un buscador, desde redes
    -- sociales, desde otra web o desde la app. Nunca la dirección de origen.
    when p_accion = 'ficha_vista' then p_detalle in ('', 'catalogo', 'directo', 'buscador', 'redes', 'otra-web', 'app')
    when p_accion = 'lectura' then p_detalle in ('25', '50', '75', '100')
    when p_accion = 'tiempo' then p_detalle in ('15', '30', '60', '120')
    when p_accion = 'planta' then p_detalle ~ '^[a-z0-9]{1,3}$'
    when p_accion in ('documento', 'simulador', 'foto', 'guardar', 'clic_salida') then p_detalle ~ '^[a-z0-9-]{1,24}$'
    else false
  end
$f$;
revoke all on function rwadar_medicion.detalle_valido(text, text) from public, anon, authenticated;

-- 4 · La única escritura -------------------------------------------------
create or replace function public.medir_campana(p_campana text, p_variante text, p_accion text, p_detalle text default '')
returns boolean
language plpgsql security definer set search_path = '' as $f$
declare
  v_hoy date := rwadar_medicion.hoy();
  v_detalle text := coalesce(p_detalle, '');
  v_cupo integer;
  v_c rwadar_medicion.campanas;
  v_total bigint;
begin
  if p_campana is null or p_variante is null or p_accion is null then return false; end if;
  if length(p_campana) > 41 or length(p_variante) > 5 or length(p_accion) > 20 or length(v_detalle) > 24 then return false; end if;
  select cupo_diario into v_cupo from rwadar_medicion.ajustes where id and activa;
  if v_cupo is null then return false; end if;
  select * into v_c from rwadar_medicion.campanas where campana = p_campana and activa;
  if not found then return false; end if;
  if (v_c.desde is not null and v_hoy < v_c.desde) or (v_c.hasta is not null and v_hoy > v_c.hasta) then return false; end if;
  if not (p_variante = any (v_c.variantes)) then return false; end if;
  if not rwadar_medicion.detalle_valido(p_accion, v_detalle) then return false; end if;
  select coalesce(sum(n), 0) into v_total from rwadar_medicion.recuentos where dia = v_hoy and campana = p_campana;
  if v_total >= v_cupo then return false; end if;
  insert into rwadar_medicion.recuentos as r (dia, campana, variante, accion, detalle, n)
  values (v_hoy, p_campana, p_variante, p_accion, v_detalle, 1)
  on conflict (dia, campana, variante, accion, detalle) do update set n = r.n + 1;
  return true;
end
$f$;
revoke all on function public.medir_campana(text, text, text, text) from public;
grant execute on function public.medir_campana(text, text, text, text) to anon, authenticated;

-- 5 · Lectura, solo administradores --------------------------------------
create or replace function public.medicion_campana(p_campana text)
returns table (dia date, variante text, accion text, detalle text, n bigint)
language plpgsql stable security definer set search_path = '' as $f$
begin
  if not coalesce(public.es_admin(), false) then
    raise exception 'solo_administradores' using errcode = '42501';
  end if;
  return query
    select r.dia, r.variante, r.accion, r.detalle, r.n
    from rwadar_medicion.recuentos r
    where r.campana = p_campana
    order by r.dia, r.variante, r.accion, r.detalle;
end
$f$;
revoke all on function public.medicion_campana(text) from public, anon;
grant execute on function public.medicion_campana(text) to authenticated;

create or replace function public.campanas_medidas()
returns table (campana text, activa boolean, desde date, hasta date)
language plpgsql stable security definer set search_path = '' as $f$
begin
  if not coalesce(public.es_admin(), false) then
    raise exception 'solo_administradores' using errcode = '42501';
  end if;
  return query select c.campana, c.activa, c.desde, c.hasta from rwadar_medicion.campanas c order by c.creada desc;
end
$f$;
revoke all on function public.campanas_medidas() from public, anon;
grant execute on function public.campanas_medidas() to authenticated;

-- 6 · Conservación: 24 meses ---------------------------------------------
create or replace function rwadar_medicion.limpiar() returns bigint
language plpgsql security definer set search_path = '' as $f$
declare v_borradas bigint;
begin
  delete from rwadar_medicion.recuentos where dia < rwadar_medicion.hoy() - interval '24 months';
  get diagnostics v_borradas = row_count;
  return v_borradas;
end
$f$;
revoke all on function rwadar_medicion.limpiar() from public, anon, authenticated;
