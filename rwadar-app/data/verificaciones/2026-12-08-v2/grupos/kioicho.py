# Entrega 2026-12-08 · grupo «kioicho»: MUFG Realty Token Kioicho (Tokyo Garden Terrace Kioicho, Daiwa Securities). Su ficha
# valía hasta hoy, 08/12/2026, último día de solicitudes (la vía en línea cerró el 03/12); la emisión es el 09/12. Regla del
# 02/12/2026: «si cierra hoy o ya cerró, no se re-fecha: se retira». Lecturas de hoy (fuentes/lecturas-kioicho.json):
# - la ficha de Daiwa (…/info/mufg_kioicho/) responde hoy 404 («お探しのページは見つかりませんでした»): no vale como prueba
#   (no es HTTP 200), pero confirma que Daiwa ya no la presenta;
# - el listado de Daiwa de valores tokenizados (200) ya no la incluye;
# - el registro de japan-st.jp (200) da la emisión el 09/12/2026 («発行前（2026-12-09 発行予定）»).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

assert L['daiwa-kioicho']['http'] == 404
assert 'お探しのページは見つかりませんでした' in copia('daiwa-kioicho')
assert not re.search('紀尾井|kioicho|MUFG', copia('daiwa-st'), re.I), 'el listado de Daiwa aún la menciona'
dice('japanst-kioicho', '発行前（2026-12-09 発行予定）', '発行日 2026-12-09')

RETIRADAS = [
    {'slug': 'mufg-realty-token-kioicho', 'url': U['japanst-kioicho'],
     'literales': ['発行前（2026-12-09 発行予定）', '発行日 2026-12-09'],
     'motivo': 'Solicitudes cerradas: el plazo terminaba hoy, 08/12/2026 (en línea, el 03/12), y la emisión es el 09/12/2026 según el '
               'registro de japan-st.jp; la ficha de Daiwa responde hoy 404 y su listado de valores tokenizados ya no la incluye. '
               'Sale del escaparate; queda en las revisiones anteriores.'},
]
ACTUALIZACIONES = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {}

if __name__ == '__main__': comprobar_grupo(globals())
