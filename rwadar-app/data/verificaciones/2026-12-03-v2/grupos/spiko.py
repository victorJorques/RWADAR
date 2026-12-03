# Entrega 2026-12-03 · grupo «spiko»: relectura de las 4 fichas publicadas de Spiko (EUTBL, USTBL, Smart Cash Euro, UKTBL)
# con el valor liquidativo del 02/12/2026. Lecturas de hoy en fuentes/lecturas-spiko.json (leer.mjs, mismas direcciones que
# el 02/12; el folleto de la AMF con RWADAR_PDF=1 y los KID «-texto» sin -layout). mTBILL no se relee: midas.app da 403.
#   python3 rwadar-app/data/verificaciones/2026-12-03-v2/grupos/spiko.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

# ------------------------------------------------------------------ cifras de hoy, en su fuente primaria
dice('spiko-api-eutbl-nav', '"day":"2026-12-02T00:00:00.000Z"', '"value":"1.064197","currency":"EUR"')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0243"')
dice('spiko-eutbl-data', 'ISIN FR001400ODL1', '30D YIELD 2.43% Annualised', 'LATEST NAV 1.0642 2026-12-02')
dice('amf-geco-eutbl', 'OPC : SPIKO EU T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs', 'N° Agrément/Visa : SCV20240014')
dice('spiko-eutbl-kid-es', 'Fecha de la última revisión del documento de datos fundamentales: 01/09/2026', 'Depositario: CACEIS Bank',
     'son centralizadas por Spiko Finance a más tardar a las 11:30 (hora de París)', 'Hemos clasificado este Producto en el indicador de riesgo 1 sobre 7',
     'El capital no está garantizado')
dice('spiko-eutbl-kid-es-texto', '0,25 % del valor de su inversión al año. Este porcentaje se basa en los costes reales del último año.')
dice('spiko-api-ustbl-nav', '"day":"2026-12-02T00:00:00.000Z"', '"value":"1.104912","currency":"USD"')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0378"', '"updatedAt":"2026-12-02T17:01:56.574Z"')
dice('spiko-ustbl-data', 'ISIN FR001400ODM9', '30D YIELD 3.78% Annualised', 'LATEST NAV 1.1049 2026-12-02', 'MINIMUM INITIAL SUBSCRIPTION 1 USD')
dice('amf-geco-ustbl', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('spiko-ustbl-kid-es', 'Atención al riesgo de cambio', 'Depositario: CACEIS Bank', 'Hemos clasificado este Producto en el indicador de riesgo 1 sobre 7')
dice('spiko-api-safo-nav', '"day":"2026-12-02T00:00:00.000Z"', '"value":"1.018667","currency":"EUR"')
dice('spiko-api-safo-yield', '"dailyYield":"0.0284"', '"monthlyYield":"0.0284"')
dice('spiko-safo-data', 'ISIN FR0014015LD3', '30D YIELD 2.84% Annualised', 'LATEST NAV 1.0187 2026-12-02', 'MINIMUM INITIAL SUBSCRIPTION 1 EUR')
dice('spiko-euro-web', 'Tipo neto de comisiones abonado diariamente por la contraparte bancaria (BNP Paribas)')
dice('spiko-particulares-web-completo', 'No hay importe máximo de retirada.')
dice('amf-geco-safo-c124199', 'OPC : SPIKO AMUNDI OVERNIGHT SWAP FUND', 'N° Agrément/Visa : SCV20260075', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('spiko-uktbl-data-hoy', 'ISIN FR0014012MN7', '£9,505,623', '30D YIELD 3.60% Annualised', 'LATEST NAV 1.0379 2026-12-02')
dice('spiko-api-uktbl-nav', '"day":"2026-12-02T00:00:00.000Z"', '"value":"1.037873","currency":"GBP"')
dice('spiko-api-uktbl-yield', '"monthlyYield":"0.036"')
dice('spiko-fund-availability', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌', '🇫🇷 France ✅ ✅ ✅ ✅')
dice('spiko-onboarding-restrictions', 'North America: United States')
dice('cnmv-spiko-sicav-2380', 'SPIKO SICAV', '2380 30/01/2026 SICAV FRANCIA', 'IIC Comunitaria')

# Fechas de consulta de hoy (02/12 → 03/12), solo donde el texto dice «consulta…», «consultado…» o «Comprobado de nuevo…».
CONSULTA = [('consulta 02/12/2026', 'consulta 03/12/2026'), ('Comprobado de nuevo en la fuente el 02/12/2026', 'Comprobado de nuevo en la fuente el 03/12/2026')]

ACTUALIZACIONES = [
    actualizar('spiko-letras-del-tesoro-euro', CONSULTA + [
        ('Rentabilidad publicada · 31 días · 01/12/2026', 'Rentabilidad publicada · 31 días · 02/12/2026'),
        ('con el valor liquidativo del 01/12/2026 (1,06413 €); consultado el 02/12/2026.', 'con el valor liquidativo del 02/12/2026 (1,064197 €); consultado el 03/12/2026.'),
        ('con el valor liquidativo del 01/12/2026 (1,06413 €), consultado el 02/12/2026.', 'con el valor liquidativo del 02/12/2026 (1,064197 €), consultado el 03/12/2026.'),
        ('"fechaDato": "2026-12-02"', '"fechaDato": "2026-12-03"'),
        ('"fechaDato": "2026-12-01"', '"fechaDato": "2026-12-02"'),
        ('GECO 02/12/2026: vivo, todo tipo de suscriptores. El último valor liquidativo, del 01/12/2026 (1,06413 €), es el que publica Spiko en su API.',
         'GECO 03/12/2026: vivo, todo tipo de suscriptores. Spiko publica en su API el valor liquidativo del 02/12/2026 (1,064197 €).'),
        ('Comisión de gestión · 02/12/2026', 'Comisión de gestión · 03/12/2026'),
        ('Visto en la fuente oficial el 02/12/2026.', 'Visto en la fuente oficial el 03/12/2026.'),
        ('Observación en la fuente pública del proveedor el 02/12/2026.', 'Observación en la fuente pública del proveedor el 03/12/2026.'),
    ], None, 'Rentabilidad a 31 días sin cambios (2,43 %), con el valor liquidativo del 01/12 (1,06413 €) → 02/12/2026 (1,064197 €), API pública de Spiko.'),
    actualizar('spiko-letras-del-tesoro-dolar', CONSULTA + [
        ('3,81 %', '3,78 %'),
        ('Rentabilidad publicada · 31 días · 01/12/2026 · en USD', 'Rentabilidad publicada · 31 días · 02/12/2026 · en USD'),
        ('publicado por Spiko el 01/12/2026 (VL del 01/12/2026); consultado el 02/12/2026.', 'publicado por Spiko el 02/12/2026 (VL del 02/12/2026); consultado el 03/12/2026.'),
        ('(valor liquidativo del 01/12/2026, 1,10482 $, consultado el 02/12/2026)', '(valor liquidativo del 02/12/2026, 1,104912 $, consultado el 03/12/2026)'),
        ('"fechaDato": "2026-12-02"', '"fechaDato": "2026-12-03"'),
        ('"fechaDato": "2026-12-01"', '"fechaDato": "2026-12-02"'),
        ('GECO 02/12/2026: vivo, todo tipo de suscriptores. El último valor liquidativo, del 01/12/2026 (1,10482 $), es el que publica Spiko en su API.',
         'GECO 03/12/2026: vivo, todo tipo de suscriptores. Spiko publica en su API el valor liquidativo del 02/12/2026 (1,104912 $).'),
        ('Registro de la CNMV de vehículos de inversión extranjeros, consultado el 02/12/2026', 'Registro de la CNMV de vehículos de inversión extranjeros, consultado el 03/12/2026'),
    ], None, 'Rentabilidad a 31 días en USD 3,81 % → 3,78 % y valor liquidativo del 01/12 (1,10482 $) → 02/12/2026 (1,104912 $), API pública de Spiko.'),
    actualizar('spiko-letras-del-tesoro-libra', [
        ('3,58 %', '3,60 %'),
        ('con el valor liquidativo del 01/12/2026 (1,0378 £); consultado el 02/12/2026.', 'con el valor liquidativo del 02/12/2026 (1,0379 £); consultado el 03/12/2026.'),
        ('(valor liquidativo del 01/12/2026: 1,0378 £)', '(valor liquidativo del 02/12/2026: 1,0379 £)'),
        ('"fechaDato": "2026-12-01"', '"fechaDato": "2026-12-02"'),
        ('9.333.404 GBP (01/12/2026)', '9.505.623 GBP (02/12/2026)'),
    ], None, 'Rentabilidad a 30 días 3,58 % → 3,60 %, valor liquidativo del 01/12 (1,0378 £) → 02/12/2026 (1,0379 £) y patrimonio '
             '9.333.404 → 9.505.623 GBP (data.spiko.io/uktbl y API pública de Spiko). Sigue solo en Francia según la tabla de países.'),
]

RETIRADAS = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {
    'spiko-smart-cash-euro': 'No se re-fecha: su ficha cita la página de servicios de Spiko Finance en la CNMV (vista=17), que hoy responde 400 con Chromium y 302 con curl. '
                             'Su tipo no cambia (2,84 %, API de Spiko, VL del 02/12/2026 1,018667 €); conserva su comprobación del 02/12/2026 (vale hasta el 16/12).',
}

if __name__ == '__main__': comprobar_grupo(globals())
