#!/usr/bin/env bash
# Junta las cifras de RWAdar para la pestaña «RWAdar» de Ollivander. Solo lee.
# Uso: bash rwadar-panel/ollivander/actualizar.sh <carpeta-de-trabajo-vacía>
# Deja <carpeta>/panel.json; Claude lo guarda en Ollivander con db_write (documento rwadar/panel).
set -euo pipefail
D="${1:?carpeta de trabajo}"; AQUI="$(cd "$(dirname "$0")" && pwd)"; RAIZ="$(cd "$AQUI/../.." && pwd)"
mkdir -p "$D"; cp "$AQUI/pendientes.json" "$AQUI/gestion.json" "$D/"
for f in rwadar.csv datos/noticias-v2.json api/avisos/recientes api/tokenizacion; do curl -sS -m 30 -o "$D/$(basename "$f")" "https://rwadar.app/$f"; done
# El catálogo público, como lo lee sincronizar.js (misma dirección y misma clave pública).
BASE="$(node -e "const s=require('fs').readFileSync('$RAIZ/rwadar-app/sincronizar.js','utf8');console.log(s.match(/URL_BASE = '([^']+)'/)[1])")"
CLAVE="$(node -e "const s=require('fs').readFileSync('$RAIZ/rwadar-app/sincronizar.js','utf8');console.log(s.match(/CLAVE = '([^']+)'/)[1])")"
for v in catalogo_ofertas_publicas_v2 catalogo_plataformas_publicas_v2; do curl -sS -m 30 -H "apikey: $CLAVE" -o "$D/$v.json" "$BASE/$v?select=*"; done
# Cuentas y descargas: el último informe «Números de RWAdar» (incidencia #93). Antes conviene lanzar ese flujo.
gh api "repos/victorJorques/RWADAR/issues/93/comments?per_page=100" --jq '.[-1] | {at: .created_at, body: .body}' > "$D/numeros-crudo.json"
node -e "
const c=JSON.parse(require('fs').readFileSync('$D/numeros-crudo.json','utf8')), n=t=>{const m=c.body.match(new RegExp('\\\\| '+t+' \\\\| (\\\\d+) \\\\|'));return m?Number(m[1]):null}, apk=c.body.match(/todas las versiones: \\*\\*(\\d+)\\*\\*/);
const v7=c.body.match(/\\| Últimos 7 días \\| (\\d+) \\| (\\d+) \\|/), v30=c.body.match(/\\| Últimos 30 días \\| (\\d+) \\| (\\d+) \\|/), pa=c.body.match(/Países con más visitas \\(30 días\\): (.+)\\./);
const visitas=v7?{at:c.at.slice(0,10),d7:Number(v7[1]),paginas7:Number(v7[2]),d30:v30?Number(v30[1]):null,paises:pa?pa[1].split(', ').map(x=>{const m=x.match(/^(.+) \\((\\d+)\\)$/);return m?{n:m[1],v:Number(m[2])}:null}).filter(Boolean):[]}:null;
require('fs').writeFileSync('$D/numeros.json',JSON.stringify({visitas,cuentas:{at:c.at,total:n('Cuentas creadas en total'),confirmadas:n('Con el correo confirmado'),nuevas7:n('Nuevas en los últimos 7 días'),nuevas30:n('Nuevas en los últimos 30 días'),entraron7:n('Entraron con su cuenta en los últimos 7 días'),entraron30:n('Entraron con su cuenta en los últimos 30 días'),avisosCorreo:n('Han pedido los avisos por correo')},app:{at:c.at,apk:apk?Number(apk[1]):null}}));"
node "$AQUI/tablero.mjs" "$D" | tail -1
