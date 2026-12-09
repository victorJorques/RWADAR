# Entrega 2026-12-09 · grupo «spiko»: EUTBL, USTBL y Smart Cash Euro (eurSAFO). El vigía (12:32 UTC) ve el valor liquidativo
# del 08/12/2026 en las tres y nuevas rentabilidades a 31 días en EUTBL (2,43 → 2,42 %) y USTBL (3,74 → 3,71 %); Smart Cash Euro
# sigue en 2,84 %. Confirmado hoy en la fuente primaria: API pública de Spiko releída con curl (fuentes/lecturas-curl.json, mismas
# copias byte a byte que el vigía salvo la hora de actualización del rendimiento de eurSAFO) y data.spiko.io con leer.mjs
# (fuentes/lecturas-releidas.json). Se releen además todas las demás URL de las tres fichas (KID, folleto, condiciones, GECO,
# CNMV, tablas de países) y se re-fechan al 09/12/2026.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('spiko-api-eutbl-nav', '"day":"2026-12-08T00:00:00.000Z"', '"value":"1.064621","currency":"EUR"')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0242"', '"updatedAt":"2026-12-08T')
dice('spiko-data-eutbl', 'ISIN FR001400ODL1', '30D YIELD 2.42% Annualised', 'LATEST NAV 1.0646 2026-12-08')
dice('spiko-api-ustbl-nav', '"day":"2026-12-08T00:00:00.000Z"', '"value":"1.105649","currency":"USD"')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0371"', '"updatedAt":"2026-12-08T')
dice('spiko-data-ustbl', '30D YIELD 3.71% Annualised', 'LATEST NAV 1.1056 2026-12-08')
dice('spiko-api-safo-nav', '"day":"2026-12-08T00:00:00.000Z"', '"value":"1.019136","currency":"EUR"')
dice('spiko-api-safo-yield', '"dailyYield":"0.0284"', '"monthlyYield":"0.0284"')
dice('spiko-data-safo', '30D YIELD 2.84% Annualised', 'LATEST NAV 1.0191 2026-12-08')
dice('amf-geco-eutbl', 'OPC : SPIKO EU T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('amf-geco-ustbl', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('amf-geco-safo', 'OPC : SPIKO AMUNDI OVERNIGHT SWAP FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('spiko-fund-availability', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌', '🇧🇬 Bulgaria ✅ ✅ ✅ ❌')
dice('spiko-onboarding-restrictions-completo', 'Europe:\nBelarus, Monaco, Russia, Ukraine')
dice('cnmv-spiko-sicav', 'SPIKO SICAV', '2380', 'IIC Comunitaria')
dice('cnmv-spiko-finance-clp', 'SPIKO FINANCE SASU')

# Fechas que NO son de consulta ni del valor liquidativo y no se tocan.
FIJAS = ['excluía hasta el 07/12/2026', 'until 07/12/2026']


def refechar_spiko(slug, valores, nota):
    """08/12 (consulta) → 09/12; 07/12 (valor liquidativo y publicación del rendimiento) → 08/12; y las cifras de `valores`."""
    o = next(x for x in ESC['ofertas'] if x['slug'] == slug)
    t = json.dumps({'o': o, 'd': DOC[slug], 't': TRANS['ofertas'][slug]}, ensure_ascii=False)
    cambios = []
    for x in ('08/12/2026', '"2026-12-08"'):
        if x in t:
            cambios.append((x, x.replace('08', '09', 1) if x.startswith('08') else '"2026-12-09"'))
    r = actualizar(slug, cambios, None, nota)
    t2 = json.dumps({k: r[k] for k in ('oferta', 'documentacion', 'transparencia')}, ensure_ascii=False)
    for i, f in enumerate(FIJAS):
        t2 = t2.replace(f, f'@@FIJA{i}@@')
    t2 = t2.replace('07/12/2026', '08/12/2026').replace('"2026-12-07"', '"2026-12-08"')
    for viejo, nuevo in valores:
        assert viejo in t2, (slug, viejo)
        t2 = t2.replace(viejo, nuevo)
    for i, f in enumerate(FIJAS):
        t2 = t2.replace(f'@@FIJA{i}@@', f)
    assert '07/12/2026' not in t2.replace('excluía hasta el 07/12/2026', '').replace('until 07/12/2026', ''), slug
    r.update(json.loads(t2))
    return r


ACTUALIZACIONES = [
    refechar_spiko('spiko-letras-del-tesoro-euro', [('1,064555', '1,064621'), ('"mostrada": "2,43 %"', '"mostrada": "2,42 %"')],
                   'Rentabilidad a 31 días 2,43 % → 2,42 %, con el valor liquidativo del 07/12 (1,064555 €) → 08/12/2026 (1,064621 €), API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-dolar', [('1,105567', '1,105649'), ('"mostrada": "3,74 %"', '"mostrada": "3,71 %"')],
                   'Rentabilidad a 31 días en dólares 3,74 % → 3,71 %, con el valor liquidativo del 07/12 (1,105567 $) → 08/12/2026 (1,105649 $), API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-euro', [],
                   'Rendimiento neto sin cambios (2,84 %), con el valor liquidativo del 07/12 → 08/12/2026 (1,019136 €), API pública de Spiko.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
