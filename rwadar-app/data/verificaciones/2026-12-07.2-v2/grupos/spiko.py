# Entrega 2026-12-07.2 · Spiko US T-Bills (USTBL): rentabilidad a 31 días en USD 3,78 % → 3,74 % y valor liquidativo del
# 07/12/2026 (1,105567 $), API pública de Spiko leída hoy. data.spiko.io/ustbl aún enseña el VL del 04/12 (3,78 %): manda la API,
# que es la que se actualizó hoy (updatedAt 14:51 UTC). Todas las fuentes de la ficha, releídas hoy (fuentes/lecturas-spiko.json).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('spiko-api-ustbl-nav', '"day":"2026-12-07T00:00:00.000Z"', '"value":"1.105567","currency":"USD"')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0374"', '"updatedAt":"2026-12-07T14:51:00.403Z"')
dice('spiko-ustbl-data', 'ISIN FR001400ODM9', 'Spiko US T-Bills Money Market Fund')
dice('amf-geco-ustbl', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('cnmv-spiko-sicav', 'SPIKO SICAV', '2380', 'IIC Comunitaria')
dice('cnmv-spiko-finance-clp', 'SPIKO FINANCE SASU')
dice('spiko-ustbl-kid-es', 'Fecha de la última revisión del documento de datos fundamentales: 01/09/2026', 'Depositario: CACEIS Bank',
     'Hemos clasificado este Producto en el indicador de riesgo 1 sobre 7', 'El capital no está garantizado', '0,25 % del valor de su inversión al año')
dice('spiko-fund-availability', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌')
dice('spiko-onboarding-restrictions', 'North America: United States')

CONSULTA = [('consulta 03/12/2026', 'consulta 07/12/2026'), ('Comprobado de nuevo en la fuente el 03/12/2026', 'Comprobado de nuevo en la fuente el 07/12/2026')]

ACTUALIZACIONES = [
    actualizar('spiko-letras-del-tesoro-dolar', CONSULTA + [
        ('3,78 %', '3,74 %'),
        ('Rentabilidad publicada · 31 días · 02/12/2026 · en USD', 'Rentabilidad publicada · 31 días · 07/12/2026 · en USD'),
        ('publicado por Spiko el 02/12/2026 (VL del 02/12/2026); consultado el 03/12/2026.', 'publicado por Spiko el 07/12/2026 (VL del 07/12/2026); consultado el 07/12/2026.'),
        ('(valor liquidativo del 02/12/2026, 1,104912 $, consultado el 03/12/2026)', '(valor liquidativo del 07/12/2026, 1,105567 $, consultado el 07/12/2026)'),
        ('"fechaDato": "2026-12-03"', '"fechaDato": "2026-12-07"'),
        ('"fechaDato": "2026-12-02"', '"fechaDato": "2026-12-07"'),
        ('GECO 03/12/2026: vivo, todo tipo de suscriptores. Spiko publica en su API el valor liquidativo del 02/12/2026 (1,104912 $).',
         'GECO 07/12/2026: vivo, todo tipo de suscriptores. Spiko publica en su API el valor liquidativo del 07/12/2026 (1,105567 $).'),
        ('Registro de la CNMV de vehículos de inversión extranjeros, consultado el 03/12/2026', 'Registro de la CNMV de vehículos de inversión extranjeros, consultado el 07/12/2026'),
    ], None, 'Rentabilidad a 31 días en USD 3,78 % → 3,74 % y valor liquidativo del 02/12 (1,104912 $) → 07/12/2026 (1,105567 $), API pública de Spiko.'),
]
DESCARTES = {
    'spiko-letras-del-tesoro-euro y spiko-smart-cash-euro': 'El vigía solo ve un valor liquidativo nuevo (misma rentabilidad): conservan su comprobación (valen hasta el 18/12 y el 17/12).',
}

if __name__ == '__main__': comprobar_grupo(globals())
