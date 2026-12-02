#!/usr/bin/env bash
# =====================================================================
# RWAdar · mudanza de la base: de Supabase en la nube a nuestro servidor
# ---------------------------------------------------------------------
# Trae TODO lo de RWAdar (catálogo, cuentas con sus contraseñas, cartera,
# avisos, medición, trabajos programados, disparadores de las cuentas y
# secretos de Vault) directamente de la nube a este servidor. Los datos no
# pasan por GitHub ni por ningún ordenador: van de Supabase (UE) a este
# servidor (UE).
#
# Uso (en el servidor, como root; guía: docs/GUIA-SERVIDOR-PROPIO.md):
#
#   bash mudanza.sh            LA NOCHE DEL CAMBIO: comprueba, pausa los
#                              trabajos programados de la nube, copia y carga
#   bash mudanza.sh activar    enciende aquí los trabajos programados, cuando
#                              la web y la app ya apuntan a este servidor
#   bash mudanza.sh pausar     apaga aquí los trabajos programados
#   bash mudanza.sh reanudar-nube   pausa los de aquí y vuelve a encender los
#                              de la nube (vuelta atrás)
#   bash mudanza.sh copiar     ENSAYO (paso 6 bis): copia sin pausar nada
#   bash mudanza.sh cargar     carga en este servidor la copia sacada
#   bash mudanza.sh cargar --copia /opt/rwadar/copias/rwadar-AAAAMMDD-HHMM.tar.gpg
#                              recupera una copia de cada noche
#
# Pide la dirección de la base de la nube (Supabase › Connect › Session
# pooler, con la contraseña puesta). Al escribirla no se ve: es a propósito.
# De la nube solo LEE, salvo pausar (y reanudar) sus trabajos programados.
# =====================================================================
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
avisar_si_falla
soy_root

ORDEN="${1:-todo}"
COPIA=""
[ "${2:-}" = "--copia" ] && COPIA="${3:-}"

# Pide la dirección y separa la contraseña: la dirección va sin ella
# (ORIGEN_URL) y la contraseña, descodificada, en PGPASSWORD. Así ninguna de
# las dos aparece en la línea de órdenes de ningún programa.
pedir_url() {
  local url esquema usuario clave resto
  if [ "${RWADAR_ORIGEN:-}" = local ]; then
    ORIGEN_URL=local   # solo para ensayos: copia de la base de este mismo servidor
    export ORIGEN_URL
    return
  fi
  printf '  Pega la dirección de la base (Session pooler) y pulsa Intro.\n  No se verá nada al pegarla: es normal.\n  > '
  IFS= read -rs url; echo
  case "$url" in *'[YOUR-PASSWORD]'*) fallo "en la dirección sigue poniendo [YOUR-PASSWORD]: cámbialo por la contraseña de la base." ;; esac
  [[ "$url" =~ ^(postgres(ql)?://)([^:@/]+):([^@]+)@(.+)$ ]] \
    || fallo "eso no parece la dirección de la base: tiene que ser postgresql://usuario:contraseña@servidor:puerto/postgres"
  esquema="${BASH_REMATCH[1]}"; usuario="${BASH_REMATCH[3]}"; clave="${BASH_REMATCH[4]}"; resto="${BASH_REMATCH[5]}"
  printf -v PGPASSWORD '%b' "${clave//%/\\x}"
  ORIGEN_URL="${esquema}${usuario}@${resto}"
  case "$ORIGEN_URL" in *sslmode=*) ;; *\?*) ORIGEN_URL="$ORIGEN_URL&sslmode=require" ;; *) ORIGEN_URL="$ORIGEN_URL?sslmode=require" ;; esac
  export ORIGEN_URL PGPASSWORD
}

copiar() {
  paso "Copia de Supabase en la nube"
  [ -n "${ORIGEN_URL:-}" ] || pedir_url
  rm -rf "$MUDANZA"
  sacar_paquete "$MUDANZA"
  bien "Copia guardada en $MUDANZA (solo la puede leer root)."
}

cargar() {
  local dir="$MUDANZA"
  if [ -n "$COPIA" ]; then
    [ -f "$COPIA" ] || fallo "no existe la copia $COPIA (las que hay: ls -lt $COPIAS)"
    [ -s "$CLAVE_COPIAS" ] || fallo "falta la contraseña de las copias en $CLAVE_COPIAS (está en tu gestor de contraseñas: guárdala ahí con «nano $CLAVE_COPIAS»)."
    LIMPIAR_TMP="$(mktemp -d)"; export LIMPIAR_TMP; dir="$LIMPIAR_TMP/paquete"
    gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$CLAVE_COPIAS" --decrypt "$COPIA" \
      | tar -xz -C "$LIMPIAR_TMP" || fallo "no se ha podido descifrar la copia (¿contraseña distinta?)."
    bien "Copia $(basename "$COPIA") descifrada."
  fi
  [ -d "$dir" ] || fallo "no hay copia que cargar: primero «bash mudanza.sh copiar»."
  meter_paquete "$dir"
  # Los secretos de Vault ya están dentro de la base: fuera de ella, no.
  shred -u "$dir/vault.csv" 2>/dev/null || rm -f "$dir/vault.csv"
  printf '\n✔ MUDANZA CARGADA. Comprueba con: bash %s/estado.sh\n' "$AQUI"
  printf '  Los trabajos programados de aquí siguen EN PAUSA hasta «bash %s/mudanza.sh activar».\n' "$AQUI"
}

trabajos_aqui() {  # trabajos_aqui true|false NOMBRE…
  local estado="$1" n; shift
  for n in "$@"; do
    [[ "$n" =~ ^[A-Za-z0-9_.-]+$ ]] || continue
    bd -c "set role postgres; select cron.alter_job(jobid, active := $estado) from cron.job where jobname = '$n'" < /dev/null > /dev/null \
      || fallo "no he podido cambiar el trabajo $n."
  done
}

activar() {
  local nombres
  [ -f "$POR_ENCENDER" ] || fallo "no hay lista de trabajos por encender ($POR_ENCENDER): ¿se cargó la mudanza? Avisa a Claude."
  [ -s "$POR_ENCENDER" ] || aviso "La lista de trabajos por encender está vacía: si esperabas avisos y mercado en directo, para y avisa a Claude."
  paso "Encendiendo los trabajos programados en ESTE servidor"
  mapfile -t nombres < "$POR_ENCENDER"
  trabajos_aqui true "${nombres[@]}"
  bien "Encendidos: $(bd_valor "select coalesce(string_agg(jobname, ', ' order by jobname), 'ninguno') from cron.job where active")."
  # La mudanza ya está hecha: fuera la copia con datos de las personas
  # (correos, contraseñas cifradas, carteras) y la lista de la nube.
  if [ -d "$MUDANZA" ]; then
    find "$MUDANZA" -type f -exec shred -u {} + 2>/dev/null || rm -rf "$MUDANZA"
    rm -rf "$MUDANZA"
    bien "Borrada la copia de la mudanza (ya no hace falta; las copias de cada noche siguen en $COPIAS)."
  fi
  rm -f "$CRON_NUBE"
}

pausar() {
  paso "Apagando los trabajos programados en ESTE servidor"
  [ "$(bd_valor "select to_regclass('cron.job') is not null")" = t ] || { bien "Este servidor no tiene trabajos programados."; return 0; }
  bd -c "set role postgres; select cron.alter_job(jobid, active := false) from cron.job where active" < /dev/null > /dev/null \
    || fallo "no he podido apagar los trabajos de este servidor."
  bien "Trabajos de este servidor EN PAUSA (para que no avisen dos veces)."
}

reanudar_nube() {
  local nombres n
  [ -s "$CRON_NUBE" ] || fallo "no sé cómo estaban los trabajos de la nube (falta $CRON_NUBE): no se llegó a pausar nada, no hay que reanudar."
  # Primero, que este servidor no siga avisando a la vez que la nube.
  if [ "$(bd_valor "select to_regclass('cron.job') is not null")" = t ]; then pausar; fi
  paso "Volviendo a encender los trabajos programados de la NUBE"
  pedir_url
  mapfile -t nombres < <(encendidos_en "$CRON_NUBE")
  for n in "${nombres[@]}"; do
    [[ "$n" =~ ^[A-Za-z0-9_.-]+$ ]] || continue
    origen_valor "select count(cron.alter_job(jobid, active := true)) from cron.job where jobname = '$n'" > /dev/null \
      || fallo "no he podido encender $n en la nube."
  done
  bien "Encendidos en la nube: $(origen_valor "select coalesce(string_agg(jobname, ', ' order by jobname), 'ninguno') from cron.job where active")."
  rm -f "$CRON_NUBE"
}

case "$ORDEN" in
  todo)
    printf '\n  Primero se comprueba todo sin tocar nada. Después se PAUSAN los avisos y\n'
    printf '  el mercado en directo de la nube mientras se copia.\n'
    printf '  Escribe PARAR y pulsa Intro para seguir (cualquier otra cosa cancela): '
    IFS= read -r ok; [ "$ok" = PARAR ] || fallo "cancelado: no se ha tocado nada."
    PAUSAR_ORIGEN=si COMPROBAR_DESTINO=si; export PAUSAR_ORIGEN COMPROBAR_DESTINO
    copiar; cargar
    printf '  Sigue la guía: 7.4 (Claude cambia la web y la app), 7.5 (llave de GitHub) y 7.6: bash %s/mudanza.sh activar\n' "$AQUI" ;;
  copiar) copiar ;;
  cargar) cargar ;;
  activar) activar ;;
  pausar) pausar ;;
  reanudar-nube) reanudar_nube ;;
  *) fallo "uso: bash mudanza.sh [copiar|cargar|activar|pausar|reanudar-nube] [--copia ARCHIVO]" ;;
esac
