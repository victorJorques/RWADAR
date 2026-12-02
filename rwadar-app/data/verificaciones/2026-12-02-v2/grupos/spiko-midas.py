# Entrega 2026-12-02 · grupo «spiko-midas»: relectura de las 4 fichas publicadas de Spiko (EUTBL, USTBL, Smart Cash Euro,
# UKTBL) y de mTBILL (Midas). Lecturas de hoy en fuentes/lecturas-spiko-midas.json (leer.mjs; el PDF de la AMF sin «.pdf»
# en la dirección, los KID en orden de lectura y el oráculo de mTBILL por RPC público, con la misma petición de Chromium
# sin sesión: ver la «nota» de cada lectura).
#   python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/spiko-midas.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

# ------------------------------------------------------------------ cifras de hoy, en su fuente primaria
# Spiko EU T-Bills (EUTBL): VL del 01/12/2026 y rendimiento a 31 días (monthlyYield) de la API pública de Spiko.
dice('spiko-api-eutbl-nav', '"day":"2026-12-01T00:00:00.000Z"', '"value":"1.06413","currency":"EUR"')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0243"')
dice('spiko-eutbl-data', 'ISIN FR001400ODL1', '30D YIELD 2.43% Annualised', 'LATEST NAV 1.0641 2026-12-01', 'MANAGEMENT FEES 0.25%',
     'MINIMUM INITIAL SUBSCRIPTION 1 EUR')
dice('spiko-eutbl-web', 'Rentabilidades netas anualizadas (después de comisiones) de los últimos 31 días')
dice('amf-geco-eutbl', 'OPC : SPIKO EU T-BILLS MONEY MARKET FUND', 'Dernière valeur liquidative connue au 01/12/2026 : 1.06413 €', 'Statut : Vivant',
     'Type de souscripteurs : Tous souscripteurs', 'N° Agrément/Visa : SCV20240014')
dice('spiko-eutbl-kid-es', 'Fecha de la última revisión del documento de datos fundamentales: 01/09/2026', 'Depositario: CACEIS Bank',
     'los activos del Producto conservados por el depositario no se verán afectados',
     'son centralizadas por Spiko Finance a más tardar a las 11:30 (hora de París)', 'Hemos clasificado este Producto en el indicador de riesgo 1 sobre 7',
     'El capital no está garantizado')
dice('spiko-eutbl-kid-es-texto', 'Gastos de gestión y otros gastos administrativos u operativos',
     '0,25 % del valor de su inversión al año. Este porcentaje se basa en los costes reales del último año.',
     'El Producto no se comercializa entre inversores estadounidenses que entren en la definición de « U.S. Persons», tal y como se resume en el folleto del Producto.')
# Spiko US T-Bills (USTBL).
dice('spiko-api-ustbl-nav', '"day":"2026-12-01T00:00:00.000Z"', '"value":"1.10482","currency":"USD"')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0381"', '"updatedAt":"2026-12-01T17:34:40.243Z"')
dice('spiko-ustbl-data', 'ISIN FR001400ODM9', '30D YIELD 3.81% Annualised', 'LATEST NAV 1.1048 2026-12-01', 'MINIMUM INITIAL SUBSCRIPTION 1 USD')
dice('amf-geco-ustbl', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('spiko-ustbl-kid-es', 'Fecha de la última revisión del documento de datos fundamentales: 01/09/2026', 'Atención al riesgo de cambio',
     'la ganancia final dependerá del tipo de cambio entre ambas monedas. Este riesgo no se tiene en cuenta en el indicador anterior.',
     'Depositario: CACEIS Bank', 'Hemos clasificado este Producto en el indicador de riesgo 1 sobre 7')
dice('spiko-ustbl-kid-es-texto', '0,25 % del valor de su inversión al año',
     'El Producto no se comercializa entre inversores estadounidenses que entran en la definición de « U.S. Persons», tal y como se resume en el folleto del Producto.')
# Spiko Euro (Smart Cash, eurSAFO): VL del 01/12/2026; el tipo publicado sigue en 2,84 %.
dice('spiko-api-safo-nav', '"day":"2026-12-01T00:00:00.000Z"', '"value":"1.018589","currency":"EUR"')
dice('spiko-api-safo-yield', '"dailyYield":"0.0284"', '"monthlyYield":"0.0284"')
dice('spiko-safo-data', 'ISIN FR0014015LD3', '30D YIELD 2.84% Annualised', 'LATEST NAV 1.0186 2026-12-01', 'MINIMUM INITIAL SUBSCRIPTION 1 EUR')
dice('spiko-euro-web', 'Tipo neto de comisiones abonado diariamente por la contraparte bancaria (BNP Paribas)')
dice('spiko-euro-web-completo', 'Sociedad gestoraAmundi Asset Management', 'Amundi, el mayor gestor de activos de Europa, actúa como gestor delegado de Spiko Euro.')
dice('spiko-particulares-web-completo', 'No hay importe máximo de retirada.',
     'si las pides antes de las 15:00 (CET), el dinero llega a tu cuenta corriente el siguiente día hábil (D+1)')
# La ficha del fondo vuelve a estar en GECO (no lo estaba del 20/11 al 26/11/2026).
dice('amf-geco-safo-c124199', 'OPC : SPIKO AMUNDI OVERNIGHT SWAP FUND', 'N° Agrément/Visa : SCV20260075', "Date d'autorisation : 17/02/2026",
     'Statut : Vivant', 'Code ISIN part principale : FR0014015LD3', 'Type de souscripteurs : Tous souscripteurs',
     'Dernière valeur liquidative connue au 01/12/2026 : 1.01859 €')
dice('spiko-safo-kid-es', 'No existe rentabilidad mínima garantizada. Podría perder la totalidad o parte de su inversión',
     'Hemos clasificado este Producto en el indicador de riesgo 1 de 7', '9 980 EUR', '9 990 EUR', '10 100 EUR',
     'Este documento se ha publicado el 1 de septiembre de 2026.')
dice('amf-geco-folleto-sicav-438274', 'Compartiment SPIKO AMUNDI OVERNIGHT SWAP FUND', 'Action EUR EUR 1 EUR 1 EUR Tous souscripteurs',
     'Centralisation avant 15h00 (heure de Paris)', 'seuil de 25 % de l’actif net', 'ne pourra excéder 0,50% de la valeur liquidative',
     'Frais de fonctionnement et autres services 0,10 % TTC maximum')
dice('spiko-safo-letter', 'SCV20260075', 'SPIKO AMUNDI OVERNIGHT SWAP FUND')
# Spiko UK T-Bills (UKTBL): el vigía no la cubre; leída hoy en data.spiko.io y en la API.
dice('spiko-uktbl-data-hoy', 'ISIN FR0014012MN7', '£9,333,404', '30D YIELD 3.58% Annualised', 'LATEST NAV 1.0378 2026-12-01')
dice('spiko-api-uktbl-nav', '"day":"2026-12-01T00:00:00.000Z"', '"value":"1.037757","currency":"GBP"')
dice('spiko-api-uktbl-yield', '"monthlyYield":"0.0358"')
dice('spiko-uktbl-kid-es-hoy', 'ACTION GBP ISIN: FR0014012MN7', 'Hemos clasiﬁcado este Producto en el indicador de riesgo 1 sobre 7', 'Depositario: CACEIS Bank',
     '0,25 % del valor de su inversión al año', 'Fecha de la úlFma revisión del documento de datos fundamentales: 01/09/2026',
     'umbral del 10 % del patrimonio')
dice('spiko-mmfs-docs', 'Spiko UK T-Bills Money Market Fund', 'Invests exclusively in UK Treasury Bills with maturities under 6 months', '11.30am Paris time')
# Comunes de Spiko.
dice('spiko-prospectus-sicav', 'FR0014012MN7 1 GBP GBP 1 GBP 1 GBP 1 GBP All investors', 'FR001400ODL1', 'FR001400ODM9')
dice('spiko-fund-availability', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌', '🇫🇷 France ✅ ✅ ✅ ✅', '🇬🇧 United Kingdom ✅ ❌ ❌ ❌',
     'we do not currently onboard clients from Bulgaria, for AML reasons')
dice('spiko-onboarding-restrictions', 'North America: United States', 'Europe: Belarus, Bulgaria, Monaco, Russia, Ukraine')
dice('spiko-deposits-withdrawals', 'Instant transfers are supported for amounts up to €500,000 per day')
dice('spiko-terms-of-use', 'Customer: a Customer may be a natural person with full legal capacity', '(i) a consumer')
dice('cnmv-spiko-sicav-2380', 'SPIKO SICAV', '2380 30/01/2026 SICAV FRANCIA', 'IIC Comunitaria')
dice('cnmv-spiko-sicav-2380-comercializadoras', 'ALDANA CAPITAL, SOCIEDAD ANONIMA AGENCIA DE VALORES')
dice('cnmv-spiko-finance-5325', 'SPIKO FINANCE SASU', '5325 14/01/2026')
dice('cnmv-spiko-finance-5325-servicios', 'Recepción y transmisión de órdenes de clientes en relación con uno o más instrumentos financieros')
# mTBILL: el oráculo del emisor (mTBILL/USD, 8 decimales) confirma las cifras del vigía, pero la ficha no se re-fecha (DESCARTES).
dice('midas-oraculo-mtbill-rpc', '"id":"r482","result":"0x00000000000000000000000000000000000000000000000000000000000001e2',
     '"id":"r503","result":"0x00000000000000000000000000000000000000000000000000000000000001f7')

GECO_SAFO = 'https://geco.amf-france.org/produit-d-epargne/c124199'
_safo_o = next(x for x in ESC['ofertas'] if x['slug'] == 'spiko-smart-cash-euro')

ACTUALIZACIONES = [
    actualizar('spiko-letras-del-tesoro-euro', [
        ('2,44 %', '2,43 %'),
        ('Rentabilidad publicada · 31 días · 26/11/2026', 'Rentabilidad publicada · 31 días · 01/12/2026'),
        ('que publica Spiko con el valor liquidativo del 26/11/2026 (1,063785 €); consultado el 27/11/2026.',
         'que publica Spiko con el valor liquidativo del 01/12/2026 (1,06413 €); consultado el 02/12/2026.'),
        ('que publica Spiko con el valor liquidativo del 26/11/2026 (1,063785 €), consultado el 27/11/2026.',
         'que publica Spiko con el valor liquidativo del 01/12/2026 (1,06413 €), consultado el 02/12/2026.'),
        ('"fechaDato": "2026-11-26"', '"fechaDato": "2026-12-01"'),
        ('GECO 27/11/2026: vivo, todo tipo de suscriptores. El último valor liquidativo, del 26/11/2026 (1,063785 €)',
         'GECO 02/12/2026: vivo, todo tipo de suscriptores. El último valor liquidativo, del 01/12/2026 (1,06413 €)'),
        ('"fechaDato": "2026-11-27"', '"fechaDato": "2026-12-02"'),
        ('consulta 27/11/2026', 'consulta 02/12/2026'),
        ('Comisión de gestión · 27/11/2026', 'Comisión de gestión · 02/12/2026'),
        ('Visto en la fuente oficial el 27/11/2026.', 'Visto en la fuente oficial el 02/12/2026.'),
        ('Observación en la fuente pública del proveedor el 30/09/2026.', 'Observación en la fuente pública del proveedor el 02/12/2026.'),
        ('Comprobado de nuevo en la fuente el 27/11/2026.', 'Comprobado de nuevo en la fuente el 02/12/2026.'),
        ('"fechaDato": "2026-11-13"', '"fechaDato": "2026-11-26"'),
        ('« U.S. Persons », tal y como se resume en el folleto del Producto.', '« U.S. Persons», tal y como se resume en el folleto del Producto.'),
    ], None, 'Rentabilidad a 31 días 2,44 % → 2,43 % y valor liquidativo del 26/11 (1,063785 €) → 01/12/2026 (1,06413 €), API pública de Spiko '
             'y GECO; tabla de países de Spiko actualizada el 26/11/2026 (fecha del dato 13/11 → 26/11); cita del KID sobre «U.S. Persons» '
             'ajustada a la letra del documento.'),
    actualizar('spiko-letras-del-tesoro-dolar', [
        ('3,90 %', '3,81 %'),
        ('Rentabilidad publicada · 31 días · 25/11/2026 · en USD', 'Rentabilidad publicada · 31 días · 01/12/2026 · en USD'),
        ('publicado por Spiko el 25/11/2026 (VL del 25/11/2026); consultado el 27/11/2026.',
         'publicado por Spiko el 01/12/2026 (VL del 01/12/2026); consultado el 02/12/2026.'),
        ('(valor liquidativo del 25/11/2026, 1,10413 $, consultado el 27/11/2026)', '(valor liquidativo del 01/12/2026, 1,10482 $, consultado el 02/12/2026)'),
        ('"fechaDato": "2026-11-25"', '"fechaDato": "2026-12-01"'),
        ('GECO 27/11/2026: vivo, todo tipo de suscriptores. El último valor liquidativo, del 25/11/2026 (1,10413 $)',
         'GECO 02/12/2026: vivo, todo tipo de suscriptores. El último valor liquidativo, del 01/12/2026 (1,10482 $)'),
        ('"fechaDato": "2026-11-27"', '"fechaDato": "2026-12-02"'),
        ('consulta 27/11/2026', 'consulta 02/12/2026'),
        ('Registro de la CNMV de vehículos de inversión extranjeros, consultado el 27/11/2026',
         'Registro de la CNMV de vehículos de inversión extranjeros, consultado el 02/12/2026'),
        ('Comprobado de nuevo en la fuente el 27/11/2026.', 'Comprobado de nuevo en la fuente el 02/12/2026.'),
        ('"fechaDato": "2026-11-13"', '"fechaDato": "2026-11-26"'),
        ('estadounidenses que entren en la definición de « U.S. Persons », tal y como',
         'estadounidenses que entran en la definición de « U.S. Persons», tal y como'),
    ], None, 'Rentabilidad a 31 días en USD 3,90 % → 3,81 % y valor liquidativo del 25/11 (1,10413 $) → 01/12/2026 (1,10482 $), API pública de '
             'Spiko; tabla de países del 26/11/2026; cita del KID sobre «U.S. Persons» ajustada a la letra («que entran»).'),
    actualizar('spiko-smart-cash-euro', [
        ('con el valor liquidativo del 26/11/2026 (consultado el 27/11/2026)', 'con el valor liquidativo del 01/12/2026 (consultado el 02/12/2026)'),
        ('Rentabilidad publicada · neta y variable · 26/11/2026', 'Rentabilidad publicada · neta y variable · 01/12/2026'),
        ('"fechaDato": "2026-11-26"', '"fechaDato": "2026-12-01"'),
        ('Comprobado de nuevo en la fuente el 27/11/2026.', 'Comprobado de nuevo en la fuente el 02/12/2026.'),
        ('Tabla de disponibilidad de Spiko (13/11/2026)', 'Tabla de disponibilidad de Spiko (26/11/2026)'),
        ('"fechaDato": "2026-11-13"', '"fechaDato": "2026-11-26"'),
        ('Registro de la CNMV consultado el 27/11/2026', 'Registro de la CNMV consultado el 02/12/2026'),
        # Hechos que cambiaron en las fuentes de hoy (no solo cifras):
        # 1) La ficha del fondo vuelve a estar en la base pública de la AMF (GECO c124199): viva, autorizada el 17/02/2026.
        ('desde el 20/11/2026 el fondo no aparece en la base pública de la AMF (GECO)',
         'vuelve a figurar en la base pública de la AMF (GECO), que no lo mostraba del 20/11 al 26/11/2026'),
        ('Desde el 20/11/2026 la ficha del fondo no aparece en la base pública de la AMF (GECO); el 26/11/2026 seguía sin aparecer.',
         'Del 20/11 al 26/11/2026 la ficha del fondo no aparecía en la base pública de la AMF (GECO); el 02/12/2026 vuelve a estar: viva, '
         'autorizada el 17/02/2026 y para todo tipo de suscriptores.'),
        ('la AMF ya no muestra la ficha del fondo: ningún registro público', 'la ficha de la AMF no dice en qué países se vende: ningún registro público'),
        # 2) La web en español de Spiko Euro ya no dice «Interés a tipo fijo» ni «Garantizado por contrapartes».
        ('No es una cuenta ni un depósito. La web de Spiko dice «Interés a tipo fijo» y «Garantizado por contrapartes», pero el KID dice',
         'No es una cuenta ni un depósito. El KID dice'),
        ('La web dice «Interés a tipo fijo», «Garantizado por contrapartes» y «rendimiento diario garantizado»; el KID dice',
         'La web dice «Tipo neto de comisiones abonado diariamente por la contraparte bancaria (BNP Paribas)»; el KID dice'),
        ('Web en español de Spiko Euro consultada el 27/11/2026 y KID del 01/09/2026.',
         'Web en español de Spiko Euro consultada el 02/12/2026 (ya no dice «Interés a tipo fijo» ni «Garantizado por contrapartes», '
         'que decía el 27/11/2026) y KID del 01/09/2026.'),
        # 3) La página para particulares ya no dice «No existen límites de retirada», sino «No hay importe máximo de retirada».
        ('«No existen límites de retirada»', '«No hay importe máximo de retirada»'),
    ], {'fuentesActuales': _safo_o['fuentesActuales'] + [GECO_SAFO]},
       'Tipo publicado sin cambios (2,84 %), con el valor liquidativo del 26/11 → 01/12/2026 (1,018589 €, API de Spiko). Tres hechos cambian '
       'hoy: el fondo vuelve a estar en GECO (viva, autorizada el 17/02/2026, todo tipo de suscriptores; se añade su ficha como fuente); la '
       'web de Spiko Euro ya no dice «Interés a tipo fijo» ni «Garantizado por contrapartes»; la página para particulares dice «No hay '
       'importe máximo de retirada» en lugar de «No existen límites de retirada». Tabla de países del 26/11/2026.',
       doc_campos={'fuentes': DOC['spiko-smart-cash-euro']['fuentes'] + [GECO_SAFO]}),
    actualizar('spiko-letras-del-tesoro-libra', [
        ('3,59 %', '3,58 %'),
        ('con el valor liquidativo del 30/11/2026 (1,0377 £); consultado el 01/12/2026.', 'con el valor liquidativo del 01/12/2026 (1,0378 £); consultado el 02/12/2026.'),
        ('(valor liquidativo del 30/11/2026: 1,0377 £)', '(valor liquidativo del 01/12/2026: 1,0378 £)'),
        ('"fechaDato": "2026-11-30"', '"fechaDato": "2026-12-01"'),
        ('9.474.788 GBP (30/11/2026)', '9.333.404 GBP (01/12/2026)'),
    ], None, 'Rentabilidad a 30 días 3,59 % → 3,58 %, valor liquidativo del 30/11 (1,0377 £) → 01/12/2026 (1,0378 £) y patrimonio '
             '9.474.788 → 9.333.404 GBP (data.spiko.io/uktbl y API pública de Spiko). Sigue solo en Francia según la tabla de países.'),
]

RETIRADAS = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}

DESCARTES = {
    'mtbill': 'No se re-fecha: https://midas.app/mtbill y https://docs.midas.app/resources/legal-product-documentation/mtbill devuelven 403 con la '
              'verificación de seguridad de Cloudflare (10:07 y 10:13 UTC); no se elude. El oráculo mTBILL/USD (0x0563…2E5b, eth_call por '
              'ethereum-rpc.publicnode.com, 10:08 UTC) confirma lo del vigía: ronda 503 del 01/12/2026 17:55:11 UTC, 1,08010294 USD (1,0801); '
              'rondas 482 (27/10/2026 13:14:35 UTC, 1,07626311) → 503: 3,70 % anual en 35,19 días, mismo método que el 3,42 % publicado. Las demás '
              'URL de la ficha (Condiciones Finales, KID, llms-full.txt, BaFin, ESMA) dieron 200.',
}

if __name__ == '__main__': comprobar_grupo(globals())
