#!/usr/bin/env bash
# =====================================================================
# RWAdar · ¿cómo está nuestro servidor? (solo mira, no cambia nada)
# ---------------------------------------------------------------------
#   bash /opt/rwadar/repo/rwadar-servidor/estado.sh
#
# Dice en llano: piezas en marcha, si la API responde por dentro y por
# internet (HTTPS), cuántas plataformas y ofertas ve un visitante, disco,
# memoria, la última copia y si hay parches pendientes. Nunca enseña claves.
# =====================================================================
set -uo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=comun.sh
. "$AQUI/comun.sh"
soy_root
[ -f "$SB/.env" ] || fallo "el servidor no está instalado (falta $SB/.env)."
PUB="$(leer_env SUPABASE_PUBLISHABLE_KEY)"
DOMINIO="$(leer_env PROXY_DOMAIN)"
mal=0
ok()  { printf '  ✔ %s\n' "$*"; }
ko()  { printf '  ✘ %s\n' "$*"; mal=$((mal + 1)); }

paso "Piezas del servidor"
for s in db auth rest api-gw caddy studio meta; do
  estado="$(compose ps --format '{{.Service}} {{.State}} {{.Health}}' 2>/dev/null | awk -v s="$s" '$1 == s { print $2, $3 }')"
  case "$estado" in
    "running healthy"|"running ") ok "$s: en marcha" ;;
    "") ko "$s: no está arrancado" ;;
    *) ko "$s: $estado" ;;
  esac
done

paso "API"
cuenta() { curl -fsS -o /dev/null -D - "$1/rest/v1/$2?select=*" -H "apikey: $PUB" -H 'Prefer: count=exact' -H 'Range: 0-0' 2>/dev/null \
  | tr -d '\r' | awk -F/ 'tolower($0) ~ /^content-range/ { print $2 }'; }
curl -fsS -o /dev/null "http://127.0.0.1:8000/auth/v1/health" -H "apikey: $PUB" && ok "Cuentas (Auth) responden por dentro" || ko "Cuentas (Auth) no responden por dentro"
p="$(cuenta http://127.0.0.1:8000 catalogo_plataformas_publicas_v2)"; o="$(cuenta http://127.0.0.1:8000 catalogo_ofertas_publicas_v2)"
if [ -n "$p" ]; then ok "Un visitante ve $p plataformas y $o ofertas"; else aviso "Todavía no hay catálogo (normal antes de la mudanza)"; fi
if [ -n "$DOMINIO" ] && [ "$DOMINIO" != localhost ]; then
  if curl -fsS -o /dev/null "https://$DOMINIO/auth/v1/health" -H "apikey: $PUB"; then
    ok "https://$DOMINIO responde por internet con HTTPS"
    fin="$(echo | openssl s_client -connect "$DOMINIO:443" -servername "$DOMINIO" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)"
    [ -z "$fin" ] || ok "Certificado HTTPS válido hasta: $fin (Caddy lo renueva solo)"
  else
    ko "https://$DOMINIO no responde por internet (¿el nombre apunta a esta IP? ¿puertos 80/443 abiertos en Hetzner?)"
  fi
fi

paso "Máquina"
disco="$(df -h --output=avail,pcent "$RWADAR_DIR" | tail -1 | awk '{ print $1 " libres (" $2 " usado)" }')"
uso="$(df --output=pcent "$RWADAR_DIR" | tail -1 | tr -dc 0-9)"
[ "$uso" -lt 85 ] && ok "Disco: $disco" || ko "Disco casi lleno: $disco"
ok "Memoria: $(free -h | awk '/^Mem/ { print $7 " disponibles de " $2 }')"
ultima="$(ls -1t "$COPIAS"/rwadar-*.tar.gpg 2>/dev/null | head -1)"
if [ -n "$ultima" ]; then
  horas=$(( ($(date +%s) - $(stat -c %Y "$ultima")) / 3600 ))
  [ "$horas" -le 30 ] && ok "Última copia: $(basename "$ultima") (hace $horas h)" || ko "La última copia es de hace $horas h"
else
  aviso "Aún no hay copias (la primera sale esta noche, o lanza copia.sh)"
fi
if command -v apt-get >/dev/null; then
  pend="$(apt-get -s upgrade 2>/dev/null | grep -c '^Inst' || true)"
  [ "$pend" -eq 0 ] && ok "Sistema al día" || aviso "$pend actualizaciones pendientes (se instalan solas por la noche)"
  [ -f /var/run/reboot-required ] && aviso "El sistema pide reiniciar: «reboot» cuando no moleste (tarda 1 minuto)"
fi

echo
if [ "$mal" = 0 ]; then echo "✔ TODO BIEN"; else echo "✘ $mal cosas a revisar: copia esta pantalla y pásasela a Claude"; exit 1; fi
