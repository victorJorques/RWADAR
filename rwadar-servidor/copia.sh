#!/usr/bin/env bash
# =====================================================================
# RWAdar · copia cifrada de la base de nuestro servidor
# ---------------------------------------------------------------------
# La lanza el reloj del servidor cada noche (rwadar-copia.timer, 03:30) y
# se puede lanzar a mano antes de cualquier cambio:
#
#   bash /opt/rwadar/repo/rwadar-servidor/copia.sh
#
# Saca lo mismo que la mudanza (datos de RWAdar enteros, cartera incluida,
# cuentas, trabajos programados y secretos de Vault), lo cifra con la
# contraseña de /opt/rwadar/clave-copias (AES-256) y guarda las 14 últimas
# en /opt/rwadar/copias. Comprueba que la copia se descifra antes de darla
# por buena. Se recupera con: bash mudanza.sh cargar --copia ARCHIVO
#
# Ojo: estas copias viven en el mismo servidor. Si se pierde el servidor,
# lo que salva es la copia de seguridad de Hetzner (guía, paso 2) y la de
# GitHub de cada noche (guía, paso 8).
# =====================================================================
set -euo pipefail
umask 077
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
avisar_si_falla
soy_root
[ -s "$CLAVE_COPIAS" ] || fallo "falta la contraseña de las copias ($CLAVE_COPIAS)."
GUARDAR="${RWADAR_COPIAS_GUARDAR:-14}"

FECHA="$(date '+%Y%m%d-%H%M')"
TRABAJO="$(mktemp -d)"
trap 'rm -rf "$TRABAJO"' EXIT
mkdir -p "$COPIAS"; chmod 700 "$COPIAS"

paso "Copia de RWAdar · $FECHA"
ORIGEN_URL=local sacar_paquete "$TRABAJO/paquete"
SALIDA="$COPIAS/rwadar-$FECHA.tar.gpg"
tar -C "$TRABAJO" -cz paquete \
  | gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-file "$CLAVE_COPIAS" \
        --symmetric --cipher-algo AES256 --s2k-digest-algo SHA512 --s2k-count 65011712 --output "$SALIDA"
# Se comprueba descifrándola entera (sin «grep -q» en la tubería: cortaría
# la lectura y daría por mala una copia buena).
if ! gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$CLAVE_COPIAS" --decrypt "$SALIDA" \
     | tar -tz > "$TRABAJO/indice.txt" || ! grep -qx 'paquete/datos.dump' "$TRABAJO/indice.txt"; then
  rm -f "$SALIDA"
  fallo "la copia recién hecha no se descifra bien: se ha borrado para no confundirla con una buena."
fi
bien "Guardada y comprobada: $SALIDA ($(du -h "$SALIDA" | cut -f1))."

# Solo las $GUARDAR más recientes.
ls -1t "$COPIAS"/rwadar-*.tar.gpg 2>/dev/null | tail -n +"$((GUARDAR + 1))" | while read -r vieja; do
  rm -f "$vieja"; bien "Borrada la antigua $(basename "$vieja")."
done
bien "Copias guardadas: $(ls -1 "$COPIAS"/rwadar-*.tar.gpg | wc -l)."
