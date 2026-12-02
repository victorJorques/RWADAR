# =====================================================================
# RWAdar · funciones comunes de los scripts del servidor propio
# ---------------------------------------------------------------------
# No se ejecuta solo: lo cargan instalar.sh, mudanza.sh, copia.sh,
# estado.sh y correo.sh con «source». Guía: docs/GUIA-SERVIDOR-PROPIO.md
#
# Dónde vive cada cosa en el servidor:
#   /opt/rwadar/repo       copia del repositorio (de aquí salen los scripts)
#   /opt/rwadar/supabase   Supabase autoalojado (docker compose) y su .env
#   /opt/rwadar/copias     copias de cada noche, cifradas (se guardan 14)
#   /opt/rwadar/mudanza    la copia que se trae de la nube el día de la mudanza
#
# Nada de aquí imprime contraseñas, claves ni filas de la base.
# =====================================================================

RWADAR_DIR="${RWADAR_DIR:-/opt/rwadar}"
SB="$RWADAR_DIR/supabase"
COPIAS="$RWADAR_DIR/copias"
MUDANZA="$RWADAR_DIR/mudanza"
CLAVE_COPIAS="$RWADAR_DIR/clave-copias"
# Cómo estaban los trabajos programados de la NUBE antes de pausarlos por
# primera vez. Vive fuera de la carpeta de la mudanza para que repetir
# «copiar» no lo pise: sin él, un segundo intento los daría todos por
# apagados y no se encendería ninguno (revisión del 02/12/2026).
CRON_NUBE="$RWADAR_DIR/cron-nube-original.csv"
POR_ENCENDER="$RWADAR_DIR/trabajos-por-encender.txt"
CONTENEDOR_BD="${RWADAR_CONTENEDOR_BD:-supabase-db}"
# Versión de Supabase autoalojado probada con RWAdar (ensayo del 02/12/2026).
VERSION_SUPABASE="self-hosted/v0.8.6"
# Esquemas de RWAdar: public y todos los que empiezan por rwadar_ (catálogo,
# avisos, cartera…). Las cuentas (auth) van aparte: sus datos y los
# disparadores de RWAdar que cuelgan de ellas.
ESQUEMAS_SQL="nspname = 'public' or nspname like 'rwadar\_%'"
# Tablas de Auth que se mudan. Las sesiones no: cada persona vuelve a
# entrar una vez con su misma contraseña.
TABLAS_AUTH="auth.users auth.identities auth.mfa_factors"

fallo() { printf '\n✘ ERROR: %s\n' "$*" >&2; exit 1; }
paso()  { printf '\n── %s ──\n' "$*"; }
bien()  { printf '  ✔ %s\n' "$*"; }
aviso() { printf '  ! %s\n' "$*"; }
# Si algo falla sin un mensaje previsto, que se diga dónde (con set -e, el
# script terminaría en silencio). Lo activan los scripts que usan set -e.
avisar_si_falla() {
  set -E
  trap 'printf "\n✘ ERROR: ha fallado la línea %s de %s. Copia la pantalla y pásasela a Claude.\n" "$LINENO" "${0##*/}" >&2' ERR
}

soy_root() { [ "$(id -u)" = 0 ] || fallo "hay que ejecutarlo como root (en Hetzner ya entras como root)."; }

# Lee una variable del .env de Supabase (sin comillas alrededor).
leer_env() {
  grep -m1 "^$1=" "$SB/.env" 2>/dev/null | cut -d= -f2- | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

# Cambia (o añade) una variable del .env sin tocar las demás.
poner_env() {
  local k="$1" v="$2" tmp
  tmp="$(mktemp "$SB/.env.XXXXXX")"
  if grep -q "^$k=" "$SB/.env"; then
    K="$k" V="$v" awk 'BEGIN { k = ENVIRON["K"]; v = ENVIRON["V"] }
      index($0, k "=") == 1 { print k "=" v; next } { print }' "$SB/.env" > "$tmp"
  else
    cat "$SB/.env" > "$tmp"; printf '%s=%s\n' "$k" "$v" >> "$tmp"
  fi
  cat "$tmp" > "$SB/.env"; rm -f "$tmp"
}

compose() { (cd "$SB" && docker compose "$@"); }

# psql dentro del contenedor de la base, como superusuario de Supabase.
bd() { docker exec -i "$CONTENEDOR_BD" psql -X -q -v ON_ERROR_STOP=1 -U supabase_admin -d postgres "$@"; }
bd_valor() { bd -A -t -c "$1" < /dev/null; }

# Espera a que la base y las cuentas (Auth) estén listas. Auth crea sus
# tablas al arrancar: si se carga la mudanza antes, falla (lo vimos en el
# ensayo del 02/12/2026). La clave secreta va por la entrada estándar de
# curl, no en la línea de órdenes (no sale en «ps»).
esperar_servidor() {
  local i
  for i in $(seq 1 90); do
    if bd_valor "select to_regclass('auth.identities') is not null" 2>/dev/null | grep -q t \
       && curl -fsS -o /dev/null "http://127.0.0.1:8000/auth/v1/health" -H "apikey: $(leer_env SUPABASE_PUBLISHABLE_KEY)" 2>/dev/null \
       && printf 'apikey: %s\n' "$(leer_env SUPABASE_SECRET_KEY)" | curl -fsS -o /dev/null -H @- "http://127.0.0.1:8000/rest/v1/" 2>/dev/null; then
      return 0
    fi
    sleep 4
  done
  return 1
}

# ---------------------------------------------------------------------
# ORIGEN de una copia: «local» (la base de este servidor) o la dirección
# postgresql://… de la base de Supabase en la nube, SIN contraseña: la
# contraseña va aparte, en PGPASSWORD (mudanza.sh la separa). Los programas
# de Postgres 17 son los del contenedor de la base. La dirección entra por
# la entrada estándar y la contraseña por el entorno («-e PGPASSWORD» sin
# valor): ninguna de las dos sale en «ps» ni en el historial.
# ---------------------------------------------------------------------
en_origen() {
  local prog="$1"; shift
  if [ "${ORIGEN_URL:-local}" = local ]; then
    docker exec -i "$CONTENEDOR_BD" "$prog" -U supabase_admin -d postgres "$@" < /dev/null
  else
    printf '%s\n' "$ORIGEN_URL" | docker exec -i -e PGPASSWORD "$CONTENEDOR_BD" sh -c \
      'IFS= read -r U; p="$1"; shift; exec "$p" "$U" "$@" < /dev/null' sh "$prog" "$@"
  fi
}
origen_valor() { en_origen psql -X -q -A -t -v ON_ERROR_STOP=1 -c "$1"; }

# Cuenta las filas de cada tabla DENTRO de un .dump (sin enseñar ninguna):
# imprime «esquema.tabla<TAB>filas».
contar_en_dump() {
  local dump="$1" nombre
  nombre="rwadar-cuenta-$$-$(basename "$dump")"
  docker cp "$dump" "$CONTENEDOR_BD:/tmp/$nombre" >/dev/null
  docker exec "$CONTENEDOR_BD" sh -c "pg_restore --data-only -f - /tmp/$nombre; rm -f /tmp/$nombre" \
    | awk '/^COPY / { t = $2; dentro = 1; n = 0; next }
           dentro && /^\\\.$/ { print t "\t" n; dentro = 0; next }
           dentro { n++ }'
}

# Avisos que están saliendo AHORA (pedidos a Expo, al navegador o al correo
# y sin respuesta todavía). Las respuestas de pg_net no viajan: si se copian
# a medias, el servidor los volvería a mandar (revisión del 02/12/2026).
avisos_en_vuelo() {
  local sql="0" t estados
  for t in pushes:"'enviando','consultando'" envios_web:"'enviando'" correos:"'enviando'"; do
    estados="${t#*:}"; t="${t%%:*}"
    [ "$(origen_valor "select to_regclass('rwadar_novedades.$t') is not null")" = t ] || continue
    sql="$sql + (select count(*) from rwadar_novedades.$t where estado in ($estados))"
  done
  origen_valor "select $sql"
}

# Nombres de los trabajos que estaban ENCENDIDOS en una lista cron.csv.
encendidos_en() {
  [ -s "$1" ] || return 0
  docker cp "$1" "$CONTENEDOR_BD:/tmp/rwadar-cron-$$.csv" >/dev/null
  bd -A -t <<SQL
create temporary table _c (jobname text, schedule text, command text, active boolean);
\\copy _c from '/tmp/rwadar-cron-$$.csv' with (format csv)
select jobname from _c where active order by 1;
SQL
  docker exec "$CONTENEDOR_BD" rm -f "/tmp/rwadar-cron-$$.csv"
}

# El destino (ESTE servidor) puede recibir el paquete: listo, vacío, con un
# Auth igual o más nuevo y con las extensiones disponibles.
comprobar_destino() {
  local dir="$1" faltan ext esq
  esperar_servidor || fallo "el servidor no está listo (base, Auth o API). Mira: bash $RWADAR_DIR/repo/rwadar-servidor/estado.sh"
  [ "$(bd_valor "select to_regclass('public.plataformas') is null")" = t ] \
    || fallo "la base de este servidor ya tiene RWAdar dentro. Solo se carga en una instalación vacía (guía, paso 7.3: empezar-de-cero.sh)."
  [ "$(bd_valor 'select count(*) from auth.users')" = 0 ] || fallo "la base de este servidor ya tiene cuentas (guía, paso 7.3: empezar-de-cero.sh)."
  faltan="$(bd_valor "select table_name || chr(9) || column_name from information_schema.columns
                       where table_schema = 'auth' and table_name in ('users','identities','mfa_factors') order by 1" \
            | sort | comm -23 <(sort "$dir/columnas-auth.tsv") -)"
  [ -z "$faltan" ] || fallo "el Auth de este servidor es más antiguo que el de origen (le faltan columnas: $(echo "$faltan" | tr '\t\n' '. ')). Hay que actualizar Supabase en el servidor antes: avisa a Claude."
  while IFS=$'\t' read -r ext esq; do
    [[ "$ext" =~ ^[a-z0-9_-]+$ && "$esq" =~ ^[a-z0-9_]+$ ]] || fallo "nombre de extensión raro en el origen: $ext"
    [ "$(bd_valor "select count(*) from pg_available_extensions where name = '$ext'")" = 1 ] \
      || fallo "este servidor no tiene la extensión $ext que usa el origen: avisa a Claude."
  done < "$dir/extensiones.tsv"
  bien "Este servidor está listo, vacío y es compatible (Auth y extensiones)."
}

# ---------------------------------------------------------------------
# sacar_paquete CARPETA — saca del ORIGEN todo lo que hace falta para
# montar RWAdar en otro Supabase:
#   datos.dump          esquemas public y rwadar_* enteros (con sus permisos)
#   cuentas.dump        solo los datos de auth.users, auth.identities y mfa
#   disparadores-auth.sql  los disparadores de RWAdar sobre las cuentas
#   cron.csv            los trabajos programados (pg_cron)
#   vault.csv           los secretos de Vault (EXPO_ACCESS_TOKEN, VAPID…)
#   extensiones.tsv, columnas-auth.tsv, recuentos.tsv, info.txt
# Con PAUSAR_ORIGEN=si (la noche del cambio) pausa los trabajos del origen,
# pero solo DESPUÉS de comprobar todo lo que podría hacer fallar la copia.
# Con COMPROBAR_DESTINO=si comprueba también este servidor antes de pausar.
# ---------------------------------------------------------------------
sacar_paquete() {
  local dir="$1" esquemas args=() e t n i
  mkdir -p "$dir"; chmod 700 "$dir"

  paso "1/3 · Comprobaciones (todavía no se ha tocado nada)"
  esquemas="$(origen_valor "select string_agg(nspname, ' ' order by nspname) from pg_namespace where $ESQUEMAS_SQL")" \
    || fallo "no he podido conectar con la base de origen. Revisa la dirección (Session pooler) y la contraseña."
  [ -n "$esquemas" ] || fallo "la base de origen no tiene los esquemas de RWAdar."
  bien "Conectado. Esquemas de RWAdar: $esquemas"

  # La cartera lleva FORCE ROW LEVEL SECURITY: solo se copia entera si el
  # usuario se la puede saltar (superusuario o BYPASSRLS).
  n="$(origen_valor "select count(*) from pg_class c join pg_namespace s on s.oid = c.relnamespace
                      where c.relforcerowsecurity and ($ESQUEMAS_SQL)")"
  if [ "$n" != 0 ]; then
    [ "$(origen_valor "select rolsuper or rolbypassrls from pg_roles where rolname = current_user")" = t ] \
      || fallo "el usuario de la base de origen no puede leer la cartera entera (row-level security). No se ha pausado ni copiado nada: avisa a Claude."
  fi
  origen_valor "select count(*) from vault.decrypted_secrets" > /dev/null \
    || fallo "el usuario de la base de origen no puede leer los secretos de Vault. No se ha pausado ni copiado nada: avisa a Claude."

  # Extensiones (pg_cron, pg_net, pgcrypto…) y disparadores de RWAdar sobre
  # las cuentas: no viajan con los esquemas, se apuntan aparte.
  origen_valor "select e.extname || chr(9) || n.nspname from pg_extension e join pg_namespace n on n.oid = e.extnamespace order by 1" \
    > "$dir/extensiones.tsv" || fallo "no he podido leer las extensiones."
  origen_valor "select table_name || chr(9) || column_name from information_schema.columns
                 where table_schema = 'auth' and table_name in ('users','identities','mfa_factors') order by 1" \
    > "$dir/columnas-auth.tsv" || fallo "no he podido leer las columnas de auth."
  origen_valor "set search_path = ''; select pg_get_triggerdef(t.oid) || ';'
                  from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace cn on cn.oid = c.relnamespace
                  join pg_proc p on p.oid = t.tgfoid join pg_namespace fn on fn.oid = p.pronamespace
                 where cn.nspname = 'auth' and not t.tgisinternal and (fn.nspname = 'public' or fn.nspname like 'rwadar\_%')
                 order by 1" > "$dir/disparadores-auth.sql" || fallo "no he podido leer los disparadores de las cuentas."
  bien "Extensiones: $(cut -f1 "$dir/extensiones.tsv" | paste -sd ' ' -). Disparadores de las cuentas: $(grep -c . "$dir/disparadores-auth.sql" || true)."
  [ "${COMPROBAR_DESTINO:-}" = si ] && comprobar_destino "$dir"

  # Los trabajos programados (y si estaban encendidos), ANTES de pausar.
  if [ "$(origen_valor "select to_regclass('cron.job') is not null")" = t ]; then
    en_origen psql -X -q -v ON_ERROR_STOP=1 -c "\\copy (select jobname, schedule, command, active from cron.job order by jobname) to stdout with (format csv)" \
      > "$dir/cron.csv" || fallo "no he podido leer los trabajos programados (pg_cron)."
    bien "Trabajos programados: $(origen_valor "select count(*) || ' (' || count(*) filter (where active) || ' encendidos)' from cron.job")."
  else
    : > "$dir/cron.csv"
    bien "Sin trabajos programados (pg_cron no está activado)."
  fi

  if [ "${PAUSAR_ORIGEN:-}" = si ]; then
    paso "2/3 · Pausando los trabajos programados de la nube"
    # Si una mudanza anterior ya los pausó, su estado original está guardado:
    # no se pisa (si no, se darían todos por apagados).
    if [ -s "$CRON_NUBE" ]; then
      aviso "Ya había un intento anterior: conservo cómo estaban los trabajos antes de aquel."
    else
      cp "$dir/cron.csv" "$CRON_NUBE"; chmod 600 "$CRON_NUBE"
    fi
    n="$(avisos_en_vuelo)" || fallo "no he podido mirar si hay avisos saliendo."
    [ "$n" = 0 ] || fallo "hay $n avisos saliendo ahora mismo. No se ha pausado nada: espera 10 minutos y vuelve a lanzar mudanza.sh."
    origen_valor "select count(cron.alter_job(jobid, active := false)) from cron.job where active" > /dev/null \
      || fallo "no he podido pausar los trabajos programados de la nube. No se ha copiado nada."
    # Que termine lo que estuviera corriendo en ese momento (como mucho 5 min).
    for i in $(seq 1 60); do
      n="$(origen_valor "select count(*) from cron.job_run_details where status in ('starting', 'running') and start_time > now() - interval '30 minutes'")"
      [ "$n" = 0 ] && break
      sleep 5
    done
    n="$(avisos_en_vuelo)"
    if [ "$n" != 0 ]; then
      while read -r t; do
        [[ "$t" =~ ^[A-Za-z0-9_.-]+$ ]] && origen_valor "select count(cron.alter_job(jobid, active := true)) from cron.job where jobname = '$t'" > /dev/null
      done < <(encendidos_en "$CRON_NUBE")
      fallo "justo salía una tanda de avisos ($n). He vuelto a encender la nube: espera 10 minutos y vuelve a lanzar mudanza.sh."
    fi
    bien "Trabajos programados de la nube EN PAUSA y sin avisos a medias (se reanudan con: bash mudanza.sh reanudar-nube)."
  fi

  paso "3/3 · Copiando"
  for e in $esquemas; do args+=(--schema="$e"); done
  en_origen pg_dump --format=custom --compress=9 --no-owner "${args[@]}" > "$dir/datos.dump" \
    || fallo "pg_dump no ha podido copiar los datos (si la nube está en pausa: bash mudanza.sh reanudar-nube) y avisa a Claude."
  bien "Datos de RWAdar copiados ($(du -h "$dir/datos.dump" | cut -f1))."

  args=()
  for t in $TABLAS_AUTH; do args+=(--table="$t"); done
  en_origen pg_dump --format=custom --compress=9 --no-owner --data-only "${args[@]}" > "$dir/cuentas.dump" \
    || fallo "no he podido copiar las cuentas (auth)."
  bien "Cuentas copiadas (con sus contraseñas cifradas: nadie tendrá que cambiarla)."

  ( umask 077
    en_origen psql -X -q -v ON_ERROR_STOP=1 -c "\\copy (select name, coalesce(description, ''), decrypted_secret from vault.decrypted_secrets where name is not null order by name) to stdout with (format csv)" \
      > "$dir/vault.csv" ) || fallo "no he podido leer los secretos de Vault."
  bien "Secretos de Vault: $(wc -l < "$dir/vault.csv") (no se enseñan)."

  { contar_en_dump "$dir/datos.dump"; contar_en_dump "$dir/cuentas.dump"; } > "$dir/recuentos.tsv"
  {
    echo "Copia de RWAdar · $(date -u '+%Y-%m-%d %H:%M') UTC"
    echo "Origen: $([ "${ORIGEN_URL:-local}" = local ] && echo 'este servidor' || echo 'Supabase en la nube')"
    echo "Postgres de origen: $(origen_valor 'show server_version')"
    echo "Esquemas: $esquemas"
    echo "Tablas: $(wc -l < "$dir/recuentos.tsv")"
    echo "Cuentas (auth.users): $(awk -F'\t' '$1 == "auth.users" { print $2 }' "$dir/recuentos.tsv")"
  } > "$dir/info.txt"
  bien "Recuentos guardados: $(wc -l < "$dir/recuentos.tsv") tablas."
}

# ---------------------------------------------------------------------
# meter_paquete CARPETA — carga un paquete en la base de ESTE servidor,
# que tiene que estar recién instalada (sin RWAdar dentro).
# ---------------------------------------------------------------------
meter_paquete() {
  local dir="$1" tmp="/tmp/rwadar-carga-$$" t n ahora mal=0 ext esq
  for t in datos.dump cuentas.dump disparadores-auth.sql cron.csv vault.csv recuentos.tsv columnas-auth.tsv extensiones.tsv; do
    [ -f "$dir/$t" ] || fallo "al paquete $dir le falta $t."
  done

  paso "Comprobaciones antes de cargar"
  comprobar_destino "$dir"

  docker exec "$CONTENEDOR_BD" sh -c "rm -rf $tmp && mkdir -m 700 $tmp"
  for t in datos.dump cuentas.dump disparadores-auth.sql cron.csv vault.csv; do docker cp "$dir/$t" "$CONTENEDOR_BD:$tmp/$t" >/dev/null; done
  # Pase lo que pase (también si algo falla), se borra lo copiado dentro del
  # contenedor (lleva los secretos de Vault) y, si se descifró una copia de
  # cada noche, también esa carpeta (LIMPIAR_TMP, la pone mudanza.sh).
  trap "docker exec '$CONTENEDOR_BD' rm -rf '$tmp' >/dev/null 2>&1 || true; [ -z \"\${LIMPIAR_TMP:-}\" ] || rm -rf \"\$LIMPIAR_TMP\"" EXIT

  paso "Cargando (esto tarda poco: la base de RWAdar ocupa unos 100 MB)"
  # 0) Las extensiones que había en origen (pg_cron, pg_net…), en su sitio.
  while IFS=$'\t' read -r ext esq; do
    if [ "$(bd_valor "select count(*) from pg_extension where extname = '$ext'")" = 0 ]; then
      [ "$esq" = pg_catalog ] || bd -c "create schema if not exists \"$esq\"" < /dev/null > /dev/null
      bd -c "create extension if not exists \"$ext\" with schema \"$esq\"" < /dev/null > /dev/null \
        || fallo "no se ha podido crear la extensión $ext."
    fi
  done < "$dir/extensiones.tsv"
  bien "Extensiones listas: $(bd_valor "select string_agg(extname, ' ' order by extname) from pg_extension")."
  # El esquema public ya existe en cualquier Supabase: se salta su «CREATE
  # SCHEMA» (y su comentario); todo lo demás se carga tal cual.
  docker exec "$CONTENEDOR_BD" sh -c "pg_restore -l $tmp/datos.dump | sed -E 's/^([0-9]+; [0-9]+ [0-9]+ (SCHEMA - public|COMMENT - SCHEMA public) .*)$/;\\1/' > $tmp/lista" \
    || fallo "no se ha podido leer el índice de la copia."
  # 1) Tablas, vistas y funciones, con dueño «postgres» como en la nube.
  docker exec "$CONTENEDOR_BD" pg_restore -U supabase_admin -d postgres --role=postgres --no-owner \
    -L "$tmp/lista" --section=pre-data --exit-on-error "$tmp/datos.dump" || fallo "no se ha podido crear la estructura (pre-data)."
  bien "Estructura creada (esquemas, tablas, vistas y funciones)."
  # 2) Datos con los disparadores apagados (replica): así cargar los
  #    anuncios o las cuentas no vuelve a mandar avisos ni a crear perfiles.
  docker exec -e PGOPTIONS='-c session_replication_role=replica' "$CONTENEDOR_BD" \
    pg_restore -U supabase_admin -d postgres --data-only --exit-on-error "$tmp/cuentas.dump" \
    || fallo "no se han podido cargar las cuentas."
  bien "Cuentas cargadas."
  docker exec -e PGOPTIONS='-c session_replication_role=replica' "$CONTENEDOR_BD" \
    pg_restore -U supabase_admin -d postgres -L "$tmp/lista" --section=data --exit-on-error "$tmp/datos.dump" \
    || fallo "no se han podido cargar los datos."
  bien "Datos cargados."
  # 3) Índices, claves, disparadores, políticas de seguridad (RLS) y permisos.
  #    Como superusuario: la copia trae también los permisos por defecto de
  #    los roles internos de Supabase, que «postgres» no puede tocar. Nada de
  #    esto tiene dueño propio: las tablas siguen siendo de «postgres».
  docker exec "$CONTENEDOR_BD" pg_restore -U supabase_admin -d postgres --no-owner \
    -L "$tmp/lista" --section=post-data --exit-on-error "$tmp/datos.dump" || fallo "no se han podido crear índices, políticas y permisos (post-data)."
  bien "Índices, políticas de seguridad y permisos creados."
  # 4) Los disparadores de RWAdar sobre las cuentas (alta → perfil,
  #    confirmación → avisos, borrado → marca de borrado). Sin ellos, un alta
  #    nueva se quedaría sin perfil (revisión del 02/12/2026).
  bd -f "$tmp/disparadores-auth.sql" < /dev/null > /dev/null || fallo "no se han podido crear los disparadores de las cuentas."
  n="$(bd_valor "select count(*) from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace s on s.oid = c.relnamespace
                  join pg_proc p on p.oid = t.tgfoid join pg_namespace fn on fn.oid = p.pronamespace
                 where s.nspname = 'auth' and not t.tgisinternal and (fn.nspname = 'public' or fn.nspname like 'rwadar\_%')")"
  [ "$n" = "$(grep -c . "$dir/disparadores-auth.sql" || true)" ] || fallo "faltan disparadores de las cuentas ($n de $(grep -c . "$dir/disparadores-auth.sql"))."
  bien "Disparadores de las cuentas: $n."

  # 5) Trabajos programados (si el origen tenía) y secretos de Vault.
  : > "$POR_ENCENDER"
  if [ -s "$dir/cron.csv" ]; then
  bd > /dev/null <<SQL || fallo "no se han podido poner los trabajos programados."
create temporary table _cron (jobname text, schedule text, command text, active boolean);
\\copy _cron from '$tmp/cron.csv' with (format csv)
grant select on _cron to postgres;
-- Como en la nube: los trabajos son de «postgres», no del superusuario.
set role postgres;
select cron.unschedule(jobname) from cron.job where jobname in (select jobname from _cron);
select cron.schedule(jobname, schedule, command) from _cron;
-- Todos EN PAUSA hasta que la web y la app apunten aquí (mudanza.sh activar).
select cron.alter_job(j.jobid, active := false) from cron.job j join _cron c using (jobname);
reset role;
\\copy (select jobname from _cron where active order by 1) to '$tmp/por-encender.txt'
SQL
  # Qué encender después: lo que estaba encendido en la nube ANTES de la
  # primera pausa (si la hubo) y lo que venía encendido en el paquete.
  { docker exec "$CONTENEDOR_BD" cat "$tmp/por-encender.txt"; encendidos_en "$CRON_NUBE"; } | sort -u > "$POR_ENCENDER"
  fi
  bd > /dev/null <<SQL || fallo "no se han podido poner los secretos de Vault."
create temporary table _vault (name text, description text, secret text);
\\copy _vault from '$tmp/vault.csv' with (format csv)
select vault.create_secret(secret, name, nullif(description, '')) from _vault
 where name not in (select name from vault.secrets where name is not null);
select pg_notify('pgrst', 'reload schema');
SQL
  n=0; [ -s "$dir/cron.csv" ] && n="$(bd_valor 'select count(*) from cron.job')"
  bien "Trabajos programados: $n, EN PAUSA hasta «mudanza.sh activar» ($(grep -c . "$POR_ENCENDER" || true) se encenderán); secretos de Vault: $(bd_valor 'select count(*) from vault.secrets')."

  paso "Comparando tabla por tabla (filas en la copia → filas en este servidor)"
  while IFS=$'\t' read -r t n; do
    ahora="$(bd_valor "select count(*) from $t")"
    if [ "$ahora" = "$n" ]; then :; else mal=$((mal + 1)); aviso "$t: $n en la copia, $ahora aquí"; fi
  done < "$dir/recuentos.tsv"
  [ "$mal" = 0 ] || fallo "$mal tablas no coinciden. No cambies nada fuera (web, app): avisa a Claude."
  bien "Las $(wc -l < "$dir/recuentos.tsv") tablas coinciden. Cuentas: $(bd_valor 'select count(*) from auth.users')."

  # Si quedó algo que todavía apunta a la base de la nube, que se vea.
  n="$(bd_valor "select count(*) from pg_proc p join pg_namespace s on s.oid = p.pronamespace
                  where ($ESQUEMAS_SQL) and p.prosrc ilike '%supabase.co%'")"
  if [ -s "$dir/cron.csv" ]; then n=$((n + $(bd_valor "select count(*) from cron.job where command ilike '%supabase.co%'"))); fi
  [ "$n" = 0 ] || aviso "hay $n funciones o trabajos que mencionan supabase.co: díselo a Claude."
}
