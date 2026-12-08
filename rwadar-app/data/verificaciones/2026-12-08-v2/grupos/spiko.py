# Entrega 2026-12-08 · grupo «spiko»: EUTBL (Letras del Tesoro Euro) y eurSAFO (Smart Cash Euro). El vigía ve un valor
# liquidativo nuevo (07/12/2026) con la misma rentabilidad (2,43 % y 2,84 %). Se releen hoy todas las URL de las dos fichas
# (API pública de Spiko, data.spiko.io, KID, folleto, condiciones, GECO de la AMF y CNMV) con leer.mjs
# (fuentes/lecturas-spiko.json) y se re-fechan con el VL del 07/12.
# Cambio de hoy en la fuente: Spiko ya no excluye a Bulgaria. Ayer (07/12, 15:17 UTC) su tabla de países decía «The funds are
# registered for distribution in Bulgaria, but we do not currently onboard clients from Bulgaria, for AML reasons» y su lista de
# restricciones ponía «Europe: Belarus, Bulgaria, Monaco, Russia, Ukraine»; hoy la frase ya no está y la lista dice
# «Belarus, Monaco, Russia, Ukraine». Bulgaria pasa de excluida a admitida en las tres fichas que se venden en el EEE (EUTBL,
# USTBL, Smart Cash Euro); por eso se relee también USTBL (mismas cifras que ayer: 3,74 %, VL del 07/12).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('spiko-api-eutbl-nav', '"day":"2026-12-07T00:00:00.000Z"', '"value":"1.064555","currency":"EUR"')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0243"')
dice('spiko-data-eutbl', 'ISIN FR001400ODL1', '30D YIELD 2.43% Annualised', 'LATEST NAV 1.0646 2026-12-07')
dice('amf-geco-eutbl', 'OPC : SPIKO EU T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs', 'N° Agrément/Visa : SCV20240014')
dice('spiko-kid-eutbl', 'Depositario: CACEIS Bank', 'Hemos clasificado este Producto en el indicador de riesgo 1 sobre 7', 'El capital no está garantizado')
dice('spiko-api-safo-nav', '"day":"2026-12-07T00:00:00.000Z"', '"value":"1.019058","currency":"EUR"')
dice('spiko-api-safo-yield', '"dailyYield":"0.0284"', '"monthlyYield":"0.0284"')
dice('spiko-data-safo', 'ISIN FR0014015LD3', '30D YIELD 2.84% Annualised', 'LATEST NAV 1.0191 2026-12-07')
dice('spiko-web-euro', 'Tipo neto de comisiones abonado diariamente por la contraparte bancaria (BNP Paribas)')
dice('amf-geco-safo', 'OPC : SPIKO AMUNDI OVERNIGHT SWAP FUND', 'N° Agrément/Visa : SCV20260075', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('amf-cert-safo', 'Compartiment SPIKO AMUNDI OVERNIGHT SWAP FUND')
dice('spiko-fund-availability', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌')
dice('spiko-onboarding-restrictions', 'North America: United States')
dice('cnmv-spiko-sicav', 'SPIKO SICAV', '2380', 'IIC Comunitaria')
dice('cnmv-spiko-finance-clp', 'SPIKO FINANCE SASU')
dice('spiko-api-ustbl-nav', '"day":"2026-12-07T00:00:00.000Z"', '"value":"1.105567","currency":"USD"')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0374"')
dice('amf-geco-ustbl', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('spiko-onboarding-restrictions-completo', 'Europe:\nBelarus, Monaco, Russia, Ukraine')
dice('spiko-fund-availability', '🇧🇬 Bulgaria\t✅\t✅\t✅\t❌')
assert 'Bulgaria' not in copia('spiko-onboarding-restrictions-completo') and 'onboard clients from Bulgaria' not in copia('spiko-fund-availability-completo')
dice('cnmv-spiko-clp-v17', 'SPIKO FINANCE SASU', 'Servicios y actividades de inversión')

BG_VIEJO = 'The funds are registered for distribution in Bulgaria, but we do not currently onboard clients from Bulgaria, for AML reasons.'
RESTR_VIEJA = 'For regulatory reasons, we can onboard clients from all countries except the following ones: … North America: United States … Europe: Belarus, Bulgaria, Monaco, Russia, Ukraine'
RESTR_NUEVA = 'For regulatory reasons, we can onboard clients from all countries except the following ones: … North America: United States … Europe: Belarus, Monaco, Russia, Ukraine'


def sin_bulgaria(a):
    """Bulgaria, de excluida a admitida (la tabla la marca y ya no está entre las restricciones)."""
    d = a['documentacion']['disponibilidad']
    assert 'BG' in d['excluidos'] and 'BG' not in d['admitidos']
    d['excluidos'] = [x for x in d['excluidos'] if x != 'BG']
    d['admitidos'] = ['AT', 'BG'] + [x for x in d['admitidos'] if x != 'AT']
    n = len(d['fuentes'])
    d['fuentes'] = [f for f in d['fuentes'] if f['literal'] != BG_VIEJO]
    assert len(d['fuentes']) == n - 1
    r = [f for f in d['fuentes'] if f['literal'] == RESTR_VIEJA]
    assert len(r) == 1
    r[0]['literal'] = RESTR_NUEVA
    for k, viejo, nuevo in (('nota', 'en los 28 países del Espacio Económico Europeo de la tabla', 'en los 29 países del Espacio Económico Europeo de la tabla'),
                            ('nota', 'Bulgaria está registrada pero Spiko no admite clientes de allí, no se vende', 'Bulgaria, que Spiko excluía hasta el 07/12/2026, ya se admite; no se vende'),
                            ('notaEn', 'in the 28 EEA countries listed', 'in the 29 EEA countries listed'),
                            ('notaEn', 'Bulgaria is registered but Spiko does not onboard clients from there, it is not sold', 'Bulgaria, excluded by Spiko until 07/12/2026, is now accepted; it is not sold')):
        assert viejo in d[k], (a['slug'], k, viejo)
        d[k] = d[k].replace(viejo, nuevo)
    return a


ACTUALIZACIONES = [
    actualizar('spiko-letras-del-tesoro-euro', [
        ('consulta 03/12/2026', 'consulta 08/12/2026'),
        ('Comprobado de nuevo en la fuente el 03/12/2026', 'Comprobado de nuevo en la fuente el 08/12/2026'),
        ('Rentabilidad publicada · 31 días · 02/12/2026', 'Rentabilidad publicada · 31 días · 07/12/2026'),
        ('con el valor liquidativo del 02/12/2026 (1,064197 €); consultado el 03/12/2026.', 'con el valor liquidativo del 07/12/2026 (1,064555 €); consultado el 08/12/2026.'),
        ('con el valor liquidativo del 02/12/2026 (1,064197 €), consultado el 03/12/2026.', 'con el valor liquidativo del 07/12/2026 (1,064555 €), consultado el 08/12/2026.'),
        ('"fechaDato": "2026-12-03"', '"fechaDato": "2026-12-08"'),
        ('"fechaDato": "2026-12-02"', '"fechaDato": "2026-12-07"'),
        ('GECO 03/12/2026: vivo, todo tipo de suscriptores. Spiko publica en su API el valor liquidativo del 02/12/2026 (1,064197 €).',
         'GECO 08/12/2026: vivo, todo tipo de suscriptores. Spiko publica en su API el valor liquidativo del 07/12/2026 (1,064555 €).'),
        ('Comisión de gestión · 03/12/2026', 'Comisión de gestión · 08/12/2026'),
        ('Visto en la fuente oficial el 03/12/2026.', 'Visto en la fuente oficial el 08/12/2026.'),
        ('Observación en la fuente pública del proveedor el 03/12/2026.', 'Observación en la fuente pública del proveedor el 08/12/2026.'),
    ], None, 'Rentabilidad a 31 días sin cambios (2,43 %), con el valor liquidativo del 02/12 (1,064197 €) → 07/12/2026 (1,064555 €), API pública de Spiko.'),
    actualizar('spiko-smart-cash-euro', [
        ('con el valor liquidativo del 01/12/2026 (consultado el 02/12/2026)', 'con el valor liquidativo del 07/12/2026 (consultado el 08/12/2026)'),
        ('Rentabilidad publicada · neta y variable · 01/12/2026', 'Rentabilidad publicada · neta y variable · 07/12/2026'),
        ('Comprobado de nuevo en la fuente el 02/12/2026', 'Comprobado de nuevo en la fuente el 08/12/2026'),
        ('Registro de la CNMV consultado el 02/12/2026', 'Registro de la CNMV consultado el 08/12/2026'),
        ('Web en español de Spiko Euro consultada el 02/12/2026', 'Web en español de Spiko Euro consultada el 08/12/2026'),
        ('"fechaDato": "2026-12-01"', '"fechaDato": "2026-12-07"'),
    ], None, 'Rendimiento neto sin cambios (2,84 %), con el valor liquidativo del 01/12 → 07/12/2026 (1,019058 €), API pública de Spiko.'),
    actualizar('spiko-letras-del-tesoro-dolar', [
        ('publicado por Spiko el 07/12/2026 (VL del 07/12/2026); consultado el 07/12/2026.', 'publicado por Spiko el 07/12/2026 (VL del 07/12/2026); consultado el 08/12/2026.'),
        ('consulta 07/12/2026', 'consulta 08/12/2026'),
        ('GECO 07/12/2026: vivo', 'GECO 08/12/2026: vivo'),
        ('vehículos de inversión extranjeros, consultado el 07/12/2026', 'vehículos de inversión extranjeros, consultado el 08/12/2026'),
        ('(valor liquidativo del 07/12/2026, 1,105567 $, consultado el 07/12/2026)', '(valor liquidativo del 07/12/2026, 1,105567 $, consultado el 08/12/2026)'),
        ('Comprobado de nuevo en la fuente el 07/12/2026', 'Comprobado de nuevo en la fuente el 08/12/2026'),
    ], None, 'Mismas cifras que el 07/12 (3,74 %, VL del 07/12/2026); se relee por el cambio de Bulgaria.'),
]
ACTUALIZACIONES = [sin_bulgaria(a) for a in ACTUALIZACIONES]
DESCARTES = {
    'spiko-letras-del-tesoro-libra': 'Solo se vende en Francia (la tabla no la marca en Bulgaria): el cambio de Bulgaria no la afecta; vale hasta el 17/12 y conserva su comprobación.',
}

if __name__ == '__main__': comprobar_grupo(globals())
