#!/usr/bin/env bash
# =====================================================================
# RWAdar · deja la base de NUESTRO servidor vacía, como recién instalada
# ---------------------------------------------------------------------
# Para repetir una mudanza que salió mal. Borra SOLO la base de este
# servidor (no la de la nube ni las copias de /opt/rwadar/copias) y
# conserva las mismas claves. Pide escribir BORRAR.
#
#   bash /opt/rwadar/repo/rwadar-servidor/empezar-de-cero.sh
#
# ¡Nunca después del cambio! Cuando la web y la app ya usan este servidor,
# aquí están los datos buenos: antes, copia.sh.
# =====================================================================
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
avisar_si_falla
soy_root
[ -f "$SB/.env" ] || fallo "el servidor no está instalado."
n="$(bd_valor 'select count(*) from auth.users' 2>/dev/null || echo '?')"
printf '\n  La base de este servidor tiene %s cuentas. Se va a BORRAR entera.\n' "$n"
printf '  Escribe BORRAR y pulsa Intro (cualquier otra cosa cancela): '
IFS= read -r ok; [ "$ok" = BORRAR ] || fallo "cancelado: no se ha borrado nada."
paso "Borrando la base y arrancando una vacía"
compose down >/dev/null || fallo "no he podido parar el servidor: no se ha borrado nada. Avisa a Claude."
rm -rf "$SB/volumes/db/data" "$POR_ENCENDER"
# La copia del ensayo o del intento anterior lleva datos de las personas:
# fuera. (Se conserva cron-nube-original.csv: hace falta para reanudar la nube.)
if [ -d "$MUDANZA" ]; then find "$MUDANZA" -type f -exec shred -u {} + 2>/dev/null; rm -rf "$MUDANZA"; fi
compose up -d >/dev/null || fallo "la base se ha borrado pero el servidor no arranca: mira bash $AQUI/estado.sh y avisa a Claude."
esperar_servidor || fallo "no ha vuelto a arrancar. Mira: bash $AQUI/estado.sh"
bien "Base vacía y servidor en marcha, con las mismas claves. Ya puedes repetir la mudanza."
