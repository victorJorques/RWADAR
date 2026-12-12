# Entrega 2026-12-12 · grupo «spiko»: las siete fichas de Spiko (Letras del Tesoro euro, dólar y libra; Smart Cash euro, dólar,
# libra y franco suizo). El vigía (12:33 UTC) ve valor liquidativo nuevo en las siete y rentabilidades nuevas a 30/31 días en
# EUTBL (2,39 → 2,45 %), USTBL (3,76 → 3,84 %) y UKTBL (3,66 → 3,67 %); Smart Cash sigue en 2,84 % (euro), 4,37 % (dólar),
# 4,44 % (libra) y 0,24 % (franco suizo). Confirmado hoy en la fuente primaria: la API pública de Spiko releída con curl
# (fuentes/lecturas-curl.json) y data.spiko.io con leer.mjs (fuentes/lecturas-releidas-spiko*.json). El valor liquidativo es
# el del 11/12/2026 en seis; el de EUTBL lo fecha Spiko el 13/12/2026 (publicado el 11/12: incluye el fin de semana) y así se
# dice. Se releen además todas las demás URL de las siete fichas (KID, folleto, carta de la AMF, GECO, CNMV, tablas de países,
# web) y se re-fechan al 12/12/2026.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

VL = '11/12/2026'  # día del último valor liquidativo publicado (EUTBL: 13/12/2026, ver abajo)
VLISO = '2026-12-11'
for cls, nav, mon, dia in (('eutbl', '1.06499', 'EUR', '2026-12-13'), ('ustbl', '1.106028', 'USD', '2026-12-11'), ('uktbl', '1.038864', 'GBP', '2026-12-11'),
                           ('safo', '1.019526', 'EUR', '2026-12-11'), ('SAFO', '1.031528', 'USD', '2026-12-11'), ('gbpSAFO', '1.03152', 'GBP', '2026-12-11'),
                           ('chfSAFO', '1.000515', 'CHF', '2026-12-11')):
    dice(f'spiko-api-{cls}-nav', f'"day":"{dia}T00:00:00.000Z"', f'"value":"{nav}","currency":"{mon}"', '"updatedAt":"2026-12-11T')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0245"', '"updatedAt":"2026-12-11T')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0384"', '"updatedAt":"2026-12-11T')
dice('spiko-api-uktbl-yield', '"monthlyYield":"0.0367"', '"updatedAt":"2026-12-11T')
dice('spiko-api-safo-yield', '"dailyYield":"0.0284"', '"monthlyYield":"0.0284"')
dice('spiko-api-SAFO-yield', '"dailyYield":"0.0437"', '"monthlyYield":"0.0437"')
dice('spiko-api-gbpSAFO-yield', '"dailyYield":"0.0444"', '"monthlyYield":"0.0444"')
dice('spiko-api-chfSAFO-yield', '"dailyYield":"0.0024"', '"monthlyYield":"0.0024"')
dice('spiko-data-eutbl', 'ISIN FR001400ODL1', '30D YIELD 2.45% Annualised', 'LATEST NAV 1.0650 2026-12-13')
dice('spiko-data-ustbl', 'ISIN FR001400ODM9', '30D YIELD 3.84% Annualised', 'LATEST NAV 1.1060 2026-12-11')
dice('spiko-data-uktbl', 'ISIN FR0014012MN7', '30D YIELD 3.67% Annualised', 'LATEST NAV 1.0389 2026-12-11', 'AUM £9.34M £9,337,578')
dice('spiko-data-safo', 'ISIN FR0014015LD3', '30D YIELD 2.84% Annualised', 'LATEST NAV 1.0195 2026-12-11')
dice('spiko-data-safo-usd', 'ISIN FR0014015LE1', '30D YIELD 4.37% Annualised', 'LATEST NAV 1.0315 2026-12-11')
dice('spiko-data-safo-gbp', 'ISIN FR0014015LF8', '30D YIELD 4.44% Annualised', 'LATEST NAV 1.0315 2026-12-11')
dice('spiko-data-safo-chf', 'ISIN FR0014015LG6', '30D YIELD 0.24% Annualised', 'LATEST NAV 1.0005 2026-12-11')
dice('amf-geco-eutbl', 'OPC : SPIKO EU T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('amf-geco-ustbl', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('amf-geco-safo', 'OPC : SPIKO AMUNDI OVERNIGHT SWAP FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('spiko-fund-availability', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌', '🇧🇬 Bulgaria ✅ ✅ ✅ ❌', '🇫🇷 France ✅ ✅ ✅ ✅',
     '🇬🇧 United Kingdom ✅ ❌ ❌ ❌')
dice('spiko-fund-availability-barra', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌',
     'The Smart Cash column covers all four share classes: Spiko Euro, Spiko Dollar, Spiko Pound and Spiko Franc')
dice('spiko-onboarding-restrictions-completo', 'Europe:\nBelarus, Monaco, Russia, Ukraine')
dice('cnmv-spiko-sicav', 'SPIKO SICAV', '2380', 'IIC Comunitaria')
dice('cnmv-spiko-finance-clp', 'SPIKO FINANCE SASU')
# UKTBL: KID en español del 01/09/2026 (mismo PDF que lee el vigía desde el 02/12, SHA-256 4252bef2…) y página de los monetarios.
dice('spiko-kid-uktbl-texto', 'FR0014012MN7', '11:30 (hora de París)', 'indicador de riesgo 1 sobre 7', '0,25 % del valor de su inversión al año',
     'umbral del 10 % del patrimonio neto', '01/09/2026')
dice('spiko-docs-mmfs', 'UKTBL', 'FR0014012MN7', 'Sterling Overnight Index Average (SONIA)')
# La búsqueda por ISIN en la web de la CNMV sigue sin dar resultado (error 400), como dicen las tres fichas nuevas de Smart Cash.
for _k in ('usd', 'gbp', 'chf'):
    assert L[f'cnmv-busqueda-isin-{_k}']['http'] == 400 and L[f'cnmv-busqueda-isin-{_k}']['horaUtc'].startswith(FECHA)

RENT = re.compile(r'^(?:Rentabilidad publicada|Rendimiento neto publicado)\b')
# Fechas que NO son de consulta ni del valor liquidativo y no se tocan.
FIJAS = ['excluía hasta el 07/12/2026', 'until 07/12/2026']


def refechar_spiko(slug, consulta, vl, rent, valores, nota, VL=VL, VLISO=VLISO):
    """`consulta` (fecha de la consulta publicada) → hoy; `vl` (día del valor liquidativo publicado) → 10/12/2026; `rent`
    (antes, hoy): rentabilidad mostrada, que es también la de su métrica y la de su referencia (aserción de la 2026-12-09.2);
    y las cifras de `valores`. La fecha de alta de la ficha (anadidaEl) no cambia."""
    iso = lambda f: f'"{f[6:]}-{f[3:5]}-{f[:2]}"'
    o = next(x for x in ESC['ofertas'] if x['slug'] == slug)
    assert o['verificadaEl'] == iso(consulta)[1:-1], (slug, o['verificadaEl'])
    anadida = TRANS['ofertas'][slug]['anadidaEl']
    t = json.dumps({'oferta': o, 'documentacion': DOC[slug], 'transparencia': TRANS['ofertas'][slug]}, ensure_ascii=False)
    for i, f in enumerate(FIJAS):
        t = t.replace(f, f'@@FIJA{i}@@')
    assert consulta in t and vl in t, slug
    t = t.replace(consulta, '@@HOY@@').replace(iso(consulta), '"@@HOYISO@@"').replace(vl, '@@VL@@').replace(iso(vl), '"@@VLISO@@"')
    t = t.replace('@@HOY@@', FES).replace('@@HOYISO@@', FECHA).replace('@@VL@@', VL).replace('@@VLISO@@', VLISO)
    for viejo, nuevo in valores:
        assert viejo in t, (slug, viejo)
        t = t.replace(viejo, nuevo)
    for i, f in enumerate(FIJAS):
        t = t.replace(f'@@FIJA{i}@@', f)
    x = json.loads(t)
    x['transparencia']['anadidaEl'] = anadida
    o2, d2 = x['oferta'], x['documentacion']
    antes, hoy = rent
    assert o2['rentabilidad']['mostrada'] == antes, (slug, o2['rentabilidad']['mostrada'])
    o2['rentabilidad']['mostrada'] = hoy
    refs = [r for r in d2['referencias'] if RENT.match(r['etiqueta'])]
    assert len(refs) == 1 and refs[0]['fechaDato'] == VLISO, (slug, refs)
    for m in [m for m in o2['metricas'] if RENT.match(m['etiqueta'])] + refs:
        assert m['valor'] == antes, (slug, m)
        m['valor'] = hoy
    o2, d2, t2 = redatar(o2), redatar(d2), redatar(x['transparencia'])
    # Spiko fecha el valor liquidativo de EUTBL el 13/12 (incluye el fin de semana), un día después de la consulta. El contrato
    # del catálogo no admite un dato fechado después de su consulta: el dato se apunta el día en que se leyó (12/12) y el texto
    # sigue diciendo que Spiko lo fecha el 13/12.
    if VLISO > FECHA:
        for r in d2['referencias']:
            if r.get('fechaDato') == VLISO: r['fechaDato'] = FECHA
    t2['anadidaEl'] = anadida
    o2['vigenciaDias'] = vigencia_hasta()
    queda = json.dumps({'o': o2, 'd': d2, 't': {k: v for k, v in t2.items() if k != 'anadidaEl'}}, ensure_ascii=False)
    for f in FIJAS:
        queda = queda.replace(f, '')
    for vieja in {consulta, vl, iso(consulta), iso(vl)} - {VL, f'"{VLISO}"'}:
        assert vieja not in queda, (slug, 'queda una fecha antigua', vieja)
    if antes != hoy:
        assert antes not in queda, (slug, 'queda la rentabilidad anterior', antes)
    return {'slug': slug, 'oferta': o2, 'documentacion': d2, 'transparencia': t2, 'nota': nota}


ACTUALIZACIONES = [
    refechar_spiko('spiko-smart-cash-dolar', '11/12/2026', '10/12/2026', ('4,37 %', '4,37 %'), [('1,031163 $', '1,031528 $'), ('Spiko Pound and Spiko Swiss Franc', 'Spiko Pound and Spiko Franc')],
                   'Tipo neto sin cambios (4,37 %), con el valor liquidativo del 10/12 (1,031163 $) → 11/12/2026 (1,031528 $), API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-libra', '11/12/2026', '10/12/2026', ('4,44 %', '4,44 %'), [('1,031151 £', '1,03152 £'), ('Spiko Pound and Spiko Swiss Franc', 'Spiko Pound and Spiko Franc')],
                   'Tipo neto sin cambios (4,44 %), con el valor liquidativo del 10/12 (1,031151 £) → 11/12/2026 (1,03152 £), API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-franco-suizo', '11/12/2026', '10/12/2026', ('0,24 %', '0,24 %'), [('1,000496 CHF', '1,000515 CHF'), ('Spiko Pound and Spiko Swiss Franc', 'Spiko Pound and Spiko Franc'), ('también Spiko Swiss Franc', 'también Spiko Franc')],
                   'Tipo neto sin cambios (0,24 %), con el valor liquidativo del 10/12 (1,000496 CHF) → 11/12/2026 (1,000515 CHF), API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-libra', '11/12/2026', '10/12/2026', ('3,66 %', '3,67 %'),
                   [('1,0387 £', '1,0389 £'), ('9.515.404 GBP', '9.337.578 GBP')],
                   'Rentabilidad a 30 días en libras 3,66 % → 3,67 %, con el valor liquidativo del 10/12 (1,0387 £) → 11/12/2026 (1,0389 £); '
                   'patrimonio 9.515.404 → 9.337.578 GBP. Página de datos de Spiko (data.spiko.io/uktbl) y API pública.'),
    refechar_spiko('spiko-letras-del-tesoro-euro', '11/12/2026', '10/12/2026', ('2,39 %', '2,45 %'), [('1,064762', '1,06499')],
                   'Rentabilidad a 31 días 2,39 % → 2,45 %, con el valor liquidativo del 10/12 (1,064762 €) → el que Spiko fecha el 13/12/2026 '
                   '(1,06499 €, publicado el 11/12: incluye el fin de semana), API pública de Spiko.', VL='13/12/2026', VLISO='2026-12-13'),
    refechar_spiko('spiko-letras-del-tesoro-dolar', '11/12/2026', '10/12/2026', ('3,76 %', '3,84 %'), [('1,105904', '1,106028')],
                   'Rentabilidad a 31 días en dólares 3,76 % → 3,84 %, con el valor liquidativo del 10/12 (1,105904 $) → 11/12/2026 (1,106028 $), API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-euro', '11/12/2026', '10/12/2026', ('2,84 %', '2,84 %'), [],
                   'Rendimiento neto sin cambios (2,84 %), con el valor liquidativo del 10/12 → 11/12/2026 (1,019526 €), API pública de Spiko.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
