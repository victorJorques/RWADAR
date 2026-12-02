#!/usr/bin/env bash
# =====================================================================
# RWAdar · instala nuestro servidor propio en un Ubuntu 24.04 recién creado
# ---------------------------------------------------------------------
# Deja funcionando, en este servidor, el mismo tipo de base de datos que
# RWAdar usa hoy en la nube (Supabase), pero nuestro: Postgres 17, cuentas
# (Auth), la API de datos y HTTPS automático para api.rwadar.app.
# Todavía SIN datos: los datos se traen después con mudanza.sh.
#
# Uso (en el servidor, como root; guía: docs/GUIA-SERVIDOR-PROPIO.md):
#
#   bash /opt/rwadar/repo/rwadar-servidor/instalar.sh api.rwadar.app tu@correo
#
#   - api.rwadar.app: el nombre que ya apunta a la IP de este servidor.
#   - tu@correo: a donde Let's Encrypt avisa si el certificado da problemas.
#
# Se puede volver a ejecutar: no cambia las claves ya generadas ni borra
# nada. Tarda unos 10 minutos (casi todo, descargar).
#
# Ensayo (sin tocar el sistema, para probarlo en otra máquina):
#   RWADAR_ENSAYO=1 RWADAR_DIR=/carpeta bash instalar.sh localhost correo@ejemplo.com
# =====================================================================
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
avisar_si_falla

DOMINIO="${1:-}"
CORREO="${2:-}"
ENSAYO="${RWADAR_ENSAYO:-}"
WEB="${RWADAR_WEB:-https://rwadar.pages.dev}"

[[ "$DOMINIO" =~ ^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$ ]] || fallo "uso: bash instalar.sh api.rwadar.app tu@correo"
[[ "$CORREO" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$ ]] || fallo "falta tu correo (segundo dato), para los avisos del certificado HTTPS."
soy_root

paso "1/7 · Comprobando el servidor"
if [ -z "$ENSAYO" ]; then
  . /etc/os-release
  [ "${ID:-}" = ubuntu ] && [ "${VERSION_ID:-}" = 24.04 ] || fallo "este instalador es para Ubuntu 24.04 (este es ${PRETTY_NAME:-desconocido}). Al crear el servidor en Hetzner elige «Ubuntu 24.04»."
fi
MEM_MB=$(awk '/MemTotal/ { print int($2 / 1024) }' /proc/meminfo)
[ "$MEM_MB" -ge 3500 ] || fallo "el servidor tiene ${MEM_MB} MB de memoria; hacen falta 4 GB o más (en Hetzner, CPX22, CX33 o mayor)."
mkdir -p "$RWADAR_DIR"
LIBRE_GB=$(df -BG --output=avail "$RWADAR_DIR" | tail -1 | tr -dc 0-9)
[ "$LIBRE_GB" -ge 25 ] || fallo "solo quedan ${LIBRE_GB} GB de disco; hacen falta 25 GB libres."
bien "Memoria ${MEM_MB} MB y ${LIBRE_GB} GB libres."

if [ -z "$ENSAYO" ]; then
  paso "2/7 · Actualizando el sistema y cerrando puertas (cortafuegos)"
  # Sin preguntas: ni la pantalla de «qué servicios reiniciar» (needrestart).
  export DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a
  # Un servidor recién creado termina de prepararse solo (cloud-init) y
  # actualiza paquetes en los primeros minutos: se espera a que acabe.
  command -v cloud-init >/dev/null && cloud-init status --wait >/dev/null 2>&1 || true
  APT=(apt-get -o DPkg::Lock::Timeout=600)
  "${APT[@]}" update -qq
  "${APT[@]}" -y -qq -o Dpkg::Options::=--force-confold upgrade
  "${APT[@]}" install -y -qq ca-certificates curl git gnupg openssl jq ufw fail2ban unattended-upgrades
  # Parches de seguridad automáticos cada día.
  printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades
  timedatectl set-timezone Europe/Madrid || true
  # Memoria de reserva (2 GB) por si un día va justo.
  if ! swapon --show | grep -q .; then
    fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
    grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  fi
  # Solo entran SSH (para administrar) y la web segura (80 y 443).
  ufw default deny incoming >/dev/null
  ufw default allow outgoing >/dev/null
  ufw allow OpenSSH >/dev/null
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
  ufw allow 443/udp >/dev/null
  ufw --force enable >/dev/null
  systemctl enable --now fail2ban >/dev/null 2>&1 || true
  bien "Sistema al día, parches automáticos y cortafuegos (22, 80, 443)."
  sleep 3
  if fail2ban-client status sshd >/dev/null 2>&1; then
    bien "Bloqueo de quien prueba contraseñas por SSH (fail2ban) en marcha."
  else
    aviso "fail2ban NO está protegiendo SSH (mira: journalctl -u fail2ban -n 30). Sigue, pero pásaselo a Claude."
  fi

  paso "3/7 · Instalando Docker"
  # Registros de los contenedores con tope (3 de 10 MB cada uno): llevan IPs
  # y correos y, sin tope, acabarían llenando el disco.
  mkdir -p /etc/docker
  if [ ! -f /etc/docker/daemon.json ]; then
    printf '{ "log-driver": "local", "log-opts": { "max-size": "10m", "max-file": "3" } }\n' > /etc/docker/daemon.json
    if command -v docker >/dev/null; then systemctl restart docker; fi
  fi
  if ! command -v docker >/dev/null || ! docker compose version >/dev/null 2>&1; then
    install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor --yes -o /etc/apt/keyrings/docker.gpg
    chmod a+r /etc/apt/keyrings/docker.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
      > /etc/apt/sources.list.d/docker.list
    "${APT[@]}" update -qq
    "${APT[@]}" install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    systemctl enable --now docker
  fi
  bien "$(docker --version)."
else
  paso "2-3/7 · Ensayo: no se toca el sistema"
  command -v docker >/dev/null || fallo "en el ensayo hace falta Docker ya instalado."
fi

paso "4/7 · Descargando Supabase ($VERSION_SUPABASE)"
if [ ! -f "$SB/docker-compose.yml" ]; then
  FUENTE="$(mktemp -d)"
  # Con permisos normales (umask 022): los contenedores leen estos archivos
  # con su propio usuario. Si salen cerrados (solo root), la base no arranca
  # (lo vimos en el ensayo del 02/12/2026). Solo el .env queda cerrado.
  (
    umask 022
    git clone --quiet --filter=blob:none --no-checkout --depth=1 --branch "$VERSION_SUPABASE" \
      https://github.com/supabase/supabase "$FUENTE/supabase"
    cd "$FUENTE/supabase" && git sparse-checkout init --cone && git sparse-checkout set docker && git checkout --quiet
    mkdir -p "$SB"
    cp -a "$FUENTE/supabase/docker/." "$SB/"
  )
  rm -rf "$FUENTE"
  # Para que el update.sh oficial sepa de qué versión partimos.
  printf '# Supabase self-hosted version stamp. Managed by setup.sh / update.sh.\nref=%s\n' "$VERSION_SUPABASE" > "$SB/.supabase-version"
  bien "Supabase $VERSION_SUPABASE en $SB."
else
  bien "Ya estaba en $SB (no se vuelve a descargar)."
fi

paso "5/7 · Configurando RWAdar y generando claves nuevas"
[ -f "$SB/.env" ] || cp "$SB/.env.example" "$SB/.env"
chmod 600 "$SB/.env"
mkdir -p "$SB/rwadar"
cp "$AQUI/claves.mjs" "$AQUI/Caddyfile" "$AQUI/docker-compose.rwadar.yml" "$SB/rwadar/"
rm -rf "$SB/rwadar/plantillas-auth"
cp -r "$AQUI/../rwadar-app/plantillas-auth" "$SB/rwadar/plantillas-auth"
chmod -R a+rX "$SB/rwadar"
docker run --rm -v "$SB:/w" -w /w node:22-alpine node rwadar/claves.mjs .env
poner_env COMPOSE_FILE "docker-compose.yml:docker-compose.caddy.yml:rwadar/docker-compose.rwadar.yml"
poner_env SUPABASE_PUBLIC_URL "https://$DOMINIO"
poner_env API_EXTERNAL_URL "https://$DOMINIO/auth/v1"
poner_env PROXY_DOMAIN "$DOMINIO"
poner_env CERTBOT_EMAIL "$CORREO"
# Adónde llevan los enlaces de los correos de confirmación y recuperación.
poner_env SITE_URL "$WEB"
poner_env ADDITIONAL_REDIRECT_URLS "$WEB/,https://revision.rwadar.pages.dev/"
poner_env STUDIO_DEFAULT_ORGANIZATION "RWAdar"
poner_env STUDIO_DEFAULT_PROJECT "RWAdar"
# Cuentas como hoy: alta con correo y contraseña, confirmación obligatoria,
# sin teléfono ni anónimos.
poner_env DISABLE_SIGNUP false
poner_env ENABLE_EMAIL_SIGNUP true
poner_env ENABLE_EMAIL_AUTOCONFIRM false
poner_env ENABLE_ANONYMOUS_USERS false
poner_env ENABLE_PHONE_SIGNUP false
poner_env ENABLE_PHONE_AUTOCONFIRM false
poner_env JWT_EXPIRY 3600
poner_env PGRST_DB_SCHEMAS "public,graphql_public"
bien "Configuración de RWAdar puesta. El correo de las cuentas se pone con correo.sh el día de la mudanza."

paso "6/7 · Arrancando (la primera vez descarga ~3 GB)"
compose pull --quiet
compose up -d
esperar_servidor || fallo "el servidor no ha arrancado bien en 6 minutos. Mira qué falla con: bash $AQUI/estado.sh"
bien "Base de datos, cuentas (Auth) y API funcionando."

paso "7/7 · Copias de cada noche y llavero"
mkdir -p "$COPIAS"; chmod 700 "$COPIAS"
[ -s "$CLAVE_COPIAS" ] || { openssl rand -base64 33 > "$CLAVE_COPIAS"; chmod 600 "$CLAVE_COPIAS"; }
if [ -z "$ENSAYO" ]; then
  cat > /etc/systemd/system/rwadar-copia.service <<EOF
[Unit]
Description=RWAdar · copia cifrada de la base
After=docker.service
[Service]
Type=oneshot
ExecStart=/bin/bash $AQUI/copia.sh
EOF
  cat > /etc/systemd/system/rwadar-copia.timer <<'EOF'
[Unit]
Description=RWAdar · copia cifrada de la base, cada noche
[Timer]
OnCalendar=*-*-* 03:30:00
RandomizedDelaySec=15m
Persistent=true
[Install]
WantedBy=timers.target
EOF
  systemctl daemon-reload
  systemctl enable --now rwadar-copia.timer >/dev/null
  bien "Copia cifrada cada noche a las 03:30 (hora de España), se guardan 14."
fi
{
  echo "RWAdar · llavero del servidor propio ($(date '+%d/%m/%Y'))"
  echo "Guárdalo en tu gestor de contraseñas y BORRA este archivo después (rm $RWADAR_DIR/CLAVES-NO-COMPARTIR.txt)."
  echo "No lo pegues en chats, correos ni en GitHub, salvo donde la guía lo diga."
  echo
  echo "Panel de Supabase (Studio, solo por el túnel SSH de la guía)"
  echo "  usuario:     $(leer_env DASHBOARD_USERNAME)"
  echo "  contraseña:  $(leer_env DASHBOARD_PASSWORD)"
  echo "Contraseña de la base (usuario postgres):  $(leer_env POSTGRES_PASSWORD)"
  echo "Clave secreta de la API (sb_secret_…):     $(leer_env SUPABASE_SECRET_KEY)"
  echo "Contraseña de las copias de cada noche:     $(cat "$CLAVE_COPIAS")"
  echo
  echo "Pública (no es secreta: va en la web y en la app)"
  echo "  dirección:  https://$DOMINIO"
  echo "  clave:      $(leer_env SUPABASE_PUBLISHABLE_KEY)"
} > "$RWADAR_DIR/CLAVES-NO-COMPARTIR.txt"
chmod 600 "$RWADAR_DIR/CLAVES-NO-COMPARTIR.txt"
bien "Llavero escrito en $RWADAR_DIR/CLAVES-NO-COMPARTIR.txt (solo lo puede leer root)."

printf '\n✔ LISTO. Nuestro servidor funciona en https://%s (todavía sin datos).\n' "$DOMINIO"
printf '  Siguiente paso de la guía: guardar el llavero (cat %s) y comprobar con estado.sh.\n' "$RWADAR_DIR/CLAVES-NO-COMPARTIR.txt"
