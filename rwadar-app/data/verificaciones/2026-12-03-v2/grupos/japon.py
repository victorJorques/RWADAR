# Entrega 2026-12-03 · grupo «japon»: MUFG Realty Token Kioicho (Daiwa). La solicitud en línea cerró el 03/12/2026 a las
# 12:00 de Japón; el periodo de solicitud sigue hasta el 08/12 por otros canales de Daiwa. Lectura de hoy en
# fuentes/lecturas-ofertas.json. Nomura Landport y Touchstone Sapporo se leyeron y no cambian (siguen «en camino»).
#   python3 rwadar-app/data/verificaciones/2026-12-03-v2/grupos/japon.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('daiwa-kioicho', '申込期間 2026年12月1日（火）から2026年12月8日（火）まで', 'オンライン申込期間は、2026年12月1日6:00～2026年12月3日12:00です。',
     '払込期日 2026年12月9日（水）', '申込単位 1口以上1口単位')
dice('nomura-st12', '2026年12月7日')

ACTUALIZACIONES = [
    actualizar('mufg-realty-token-kioicho', [
        ('Se solicitan hasta el 08/12/2026 en Daiwa Securities (en línea, hasta el 03/12)',
         'Se solicitan hasta el 08/12/2026 en Daiwa Securities (la vía en línea cerró el 03/12)'),
        ('Solicitudes abiertas hasta el 08/12/2026; en línea, solo hasta el 03/12 a las 12:00 de Japón (las 4:00 en España). Daiwa decide la asignación.',
         'La solicitud en línea cerró el 03/12 a las 12:00 de Japón (las 4:00 en España); hasta el 08/12/2026 solo por otros canales de Daiwa. Daiwa decide la asignación.'),
    ], None, 'La solicitud en línea cerró el 03/12/2026 a las 12:00 de Japón (web de Daiwa); el periodo de solicitud sigue hasta el 08/12.',
       cierre='2026-12-08'),
]
RETIRADAS = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {
    'nomura-landport-tokai-obu-yokohama-sugita': 'Sin cambios: la web de Nomura sigue anunciando las solicitudes desde el 07/12/2026; conserva su ficha del 02/12 (pasa a principales el 07/12, tarea programada).',
    'touchstone-d-square-shin-sapporo': 'Sin cambios: conserva su ficha del 02/12 (EDINET); solicitudes del 14 al 23/12.',
}

if __name__ == '__main__': comprobar_grupo(globals())
