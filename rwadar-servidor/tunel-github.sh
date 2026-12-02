#!/usr/bin/env bash
# =====================================================================
# RWAdar · llave para que los flujos de GitHub lleguen a NUESTRA base
# ---------------------------------------------------------------------
# Los flujos de GitHub (copia de cada noche, «Aplicar catálogo», «Avisar
# novedad», vigilante…) hablan con la base. La base de este servidor no está
# abierta a internet: se llega por un TÚNEL SSH cifrado. Este script crea un
# usuario «tunel-github» que solo puede abrir ese túnel hasta la base
# (127.0.0.1:5433) y nada más: ni terminal, ni órdenes, ni otros puertos.
#
#   bash /opt/rwadar/repo/rwadar-servidor/tunel-github.sh
#
# Enseña UNA vez lo que hay que guardar en GitHub (Settings › Secrets and
# variables › Actions): la llave del túnel, la huella del servidor y la
# dirección nueva de la base. Si se vuelve a lanzar, crea una llave nueva y
# la anterior deja de valer (así se cambia si alguna vez se filtra).
# Guía: docs/GUIA-SERVIDOR-PROPIO.md, paso 7.5.
# =====================================================================
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
avisar_si_falla
soy_root
[ -f "$SB/.env" ] || fallo "el servidor no está instalado (falta $SB/.env)."
command -v ssh-keygen >/dev/null || fallo "falta ssh-keygen (paquete openssh-client)."
USUARIO=tunel-github
PUERTO_BD=5433
DOMINIO="$(leer_env PROXY_DOMAIN)"
[ -n "$DOMINIO" ] || fallo "no sé el nombre del servidor (PROXY_DOMAIN en el .env)."
TMP="$(mktemp -d)"
trap 'find "$TMP" -type f -exec shred -u {} + 2>/dev/null; rm -rf "$TMP"' EXIT

paso "Comprobaciones"
grep -q '"127.0.0.1:5433:5432"' "$SB/rwadar/docker-compose.rwadar.yml" \
  || fallo "la base no está publicada en 127.0.0.1:5433: vuelve a lanzar instalar.sh (actualizado) y repite."
timeout 5 bash -c "exec 3<>/dev/tcp/127.0.0.1/$PUERTO_BD" 2>/dev/null \
  || fallo "la base no responde en 127.0.0.1:$PUERTO_BD. Lanza: cd $SB && docker compose up -d   y repite."
if command -v sshd >/dev/null; then
  sshd -T 2>/dev/null | grep -qi '^allowtcpforwarding no' && fallo "SSH tiene apagados los túneles (AllowTcpForwarding no): avisa a Claude."
fi
bien "La base escucha solo dentro del servidor, en 127.0.0.1:$PUERTO_BD."

paso "Usuario del túnel"
if ! id "$USUARIO" >/dev/null 2>&1; then
  useradd --system --create-home --shell /usr/sbin/nologin "$USUARIO"
fi
passwd -l "$USUARIO" >/dev/null 2>&1 || true
CASA="$(getent passwd "$USUARIO" | cut -d: -f6)"
ssh-keygen -q -t ed25519 -N '' -C "github-actions-rwadar-$(date +%Y%m%d)" -f "$TMP/llave"
install -d -m 700 -o "$USUARIO" -g "$USUARIO" "$CASA/.ssh"
# restrict: sin terminal, sin agente, sin X11, sin otros reenvíos; solo el
# túnel a la base. command: aunque pidan una orden, no se ejecuta nada.
printf 'restrict,port-forwarding,permitopen="127.0.0.1:%s",command="/usr/sbin/nologin" %s\n' \
  "$PUERTO_BD" "$(cat "$TMP/llave.pub")" > "$CASA/.ssh/authorized_keys"
chown "$USUARIO:$USUARIO" "$CASA/.ssh/authorized_keys"; chmod 600 "$CASA/.ssh/authorized_keys"
bien "Usuario $USUARIO: sin contraseña, sin terminal, solo el túnel a la base (llave nueva)."

paso "Prueba del túnel desde este mismo servidor"
if command -v ssh >/dev/null && [ -z "${RWADAR_TUNEL_SIN_PRUEBA:-}" ]; then
  # La huella se toma del propio servidor (no se pregunta por la red).
  P="${RWADAR_SSH_PUERTO:-22}"
  if [ "$P" = 22 ]; then H=127.0.0.1; else H="[127.0.0.1]:$P"; fi
  printf '%s %s\n' "$H" "$(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)" > "$TMP/conocidos"
  SSH=(ssh -i "$TMP/llave" -o IdentitiesOnly=yes -o BatchMode=yes -o UserKnownHostsFile="$TMP/conocidos" -o StrictHostKeyChecking=yes -p "$P")
  if "${SSH[@]}" "$USUARIO@127.0.0.1" 'echo dentro' 2>/dev/null | grep -q dentro; then
    fallo "el usuario del túnel puede ejecutar órdenes: no debería. No guardes nada en GitHub y avisa a Claude."
  fi
  "${SSH[@]}" -f -N -o ExitOnForwardFailure=yes -L 127.0.0.1:15433:127.0.0.1:$PUERTO_BD "$USUARIO@127.0.0.1" \
    || fallo "no se ha podido abrir el túnel. Avisa a Claude."
  if timeout 5 bash -c 'exec 3<>/dev/tcp/127.0.0.1/15433' 2>/dev/null; then
    bien "Túnel probado: se llega a la base, y el usuario no puede ejecutar órdenes."
  else
    fallo "el túnel se abre pero no llega a la base. Avisa a Claude."
  fi
  pkill -f "15433:127.0.0.1:$PUERTO_BD" 2>/dev/null || true
fi

CLAVE_BD="$(leer_env POSTGRES_PASSWORD)"
CLAVE_URL="$(printf '%s' "$CLAVE_BD" | od -An -tx1 -v | tr -d ' \n' | sed 's/../%&/g')"
HUELLA="$DOMINIO $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)"
cat <<EOF

────────────────────────────────────────────────────────────────────
Guarda estos TRES secretos en GitHub: repositorio RWADAR › Settings ›
Secrets and variables › Actions. Para cada uno: «New repository secret»
(o, si ya existe, su lápiz › «Update»), el NOMBRE exacto y el VALOR.
No los pegues en ningún chat. Esta pantalla no se vuelve a ver: si te
equivocas, lanza otra vez este script (hace una llave nueva).
────────────────────────────────────────────────────────────────────

1) Nombre:  SERVIDOR_SSH_CLAVE
   Valor (desde «-----BEGIN» hasta «KEY-----», ambas incluidas):

$(cat "$TMP/llave")

2) Nombre:  SERVIDOR_SSH_HOSTKEY
   Valor (una sola línea):

$HUELLA

3) Nombre:  SUPABASE_DB_URL   (ya existe: «Update»; la de la nube deja de valer)
   Valor (una sola línea; «sslmode=disable» porque el cifrado lo pone el
   túnel SSH: la base solo escucha dentro del servidor):

postgresql://postgres:$CLAVE_URL@127.0.0.1:$PUERTO_BD/postgres?sslmode=disable

────────────────────────────────────────────────────────────────────
Hecho esto, dile a Claude «túnel guardado»: lanzará la copia de GitHub
para comprobar que llega. Para salir de esta pantalla: clear
────────────────────────────────────────────────────────────────────
EOF
