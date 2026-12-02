#!/usr/bin/env bash
# =====================================================================
# RWAdar · pone el correo de las cuentas (confirmación y recuperación)
# ---------------------------------------------------------------------
# Pregunta los datos del SMTP (los mismos que hoy tiene Supabase en
# Authentication › Emails › SMTP Settings, o los de Lettermint cuando esté
# aprobado), los guarda en el .env del servidor y reinicia solo Auth.
#
#   bash /opt/rwadar/repo/rwadar-servidor/correo.sh
#
# La contraseña no se ve al escribirla ni se imprime nunca.
# =====================================================================
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
avisar_si_falla
soy_root
[ -f "$SB/.env" ] || fallo "el servidor no está instalado (falta $SB/.env)."

preguntar() { local v; printf '  %s [%s]: ' "$1" "$2" > /dev/tty; IFS= read -r v < /dev/tty; printf '%s' "${v:-$2}"; }
paso "Correo de las cuentas"
HOST="$(preguntar 'Servidor SMTP (Host)' "$(leer_env SMTP_HOST)")"
PUERTO="$(preguntar 'Puerto (Port; en este servidor, 587)' '587')"
USUARIO="$(preguntar 'Usuario (Username)' "$(leer_env SMTP_USER)")"
printf '  Contraseña (no se verá al escribirla): ' > /dev/tty; IFS= read -rs CLAVE < /dev/tty; echo > /dev/tty
REMITE="$(preguntar 'Correo remitente (Sender email)' "$(leer_env SMTP_ADMIN_EMAIL)")"
NOMBRE="$(preguntar 'Nombre del remitente (Sender name)' 'RWAdar')"
[[ "$PUERTO" =~ ^[0-9]+$ ]] || fallo "el puerto tiene que ser un número: 587."
case "$PUERTO" in 25|465) fallo "Hetzner bloquea la salida por los puertos 25 y 465: escribe 587 (Gmail y Lettermint lo admiten)." ;; esac
[[ "$HOST" =~ ^[A-Za-z0-9.-]+$ ]] || fallo "ese servidor SMTP no parece válido: $HOST"
[ -n "$CLAVE" ] || fallo "falta la contraseña."
[[ "$CLAVE" != *"'"* ]] || fallo "la contraseña no puede llevar comillas simples (')."
timeout 8 bash -c "exec 3<>/dev/tcp/$HOST/$PUERTO" 2>/dev/null \
  || fallo "este servidor no llega a $HOST por el puerto $PUERTO. Revisa el nombre y el puerto (587)."
bien "El servidor llega a $HOST:$PUERTO."
poner_env SMTP_HOST "$HOST"
poner_env SMTP_PORT "$PUERTO"
poner_env SMTP_USER "$USUARIO"
# Entre comillas simples: así Docker no toma un «$» de la contraseña por
# una variable (con él, el correo dejaría de salir sin avisar).
poner_env SMTP_PASS "'$CLAVE'"
poner_env SMTP_ADMIN_EMAIL "$REMITE"
poner_env SMTP_SENDER_NAME "$NOMBRE"
compose up -d --force-recreate auth >/dev/null || fallo "Auth no arranca con el correo nuevo: mira bash $AQUI/estado.sh y avisa a Claude."
esperar_servidor || fallo "Auth no ha vuelto a arrancar. Mira: bash $AQUI/estado.sh"
bien "Correo puesto y Auth reiniciado. Pruébalo pidiendo «He olvidado mi contraseña» con tu propia cuenta (guía, paso 7.7)."
