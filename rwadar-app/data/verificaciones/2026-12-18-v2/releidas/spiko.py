# Entrega 2026-12-18 · las tres fichas de Spiko que pide el documento V2 del 18/12 (sección 4): Spiko Dollar (Smart Cash),
# Letras del Tesoro euro (EUTBL) y Letras del Tesoro dólar (USTBL). Confirmado hoy en la fuente primaria: la página de datos de
# Spiko (data.spiko.io, leer.mjs: fuentes/lecturas-releidas.json) y su API pública (curl: fuentes/lecturas-curl.json), con el valor
# liquidativo del 17/12/2026 en las tres:
#   · Spiko Dollar: 4,65 % (sin cambios), VL 1,031914 → 1,032043 $.
#   · EUTBL: 2,46 % → 2,44 %, VL 1,065204 → 1,065253 €.
#   · USTBL: 3,88 % → 3,91 %, VL 1,106587 → 1,106717 $.
# Se releen además todas las demás URL de las tres fichas (KID, folleto, carta de la AMF, GECO, CNMV, tablas de países, web) y se
# re-fechan al 18/12/2026.
#   python3 rwadar-app/data/verificaciones/2026-12-18-v2/releidas/spiko.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

VL = '17/12/2026'
VLISO = '2026-12-17'
for cls, nav, mon in (('eutbl', '1.065253', 'EUR'), ('ustbl', '1.106717', 'USD'), ('SAFO', '1.032043', 'USD')):
    dice(f'spiko-api-{cls}-nav', f'"day":"{VLISO}T00:00:00.000Z"', f'"value":"{nav}","currency":"{mon}"')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0244"', '"updatedAt":"2026-12-17T')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0391"', '"updatedAt":"2026-12-17T')
dice('spiko-api-SAFO-yield', '"dailyYield":"0.0465"', '"monthlyYield":"0.0465"')
dice('spiko-eutbl', 'ISIN FR001400ODL1', '30D YIELD\n2.44%\nAnnualised', 'LATEST NAV\n1.0653\n2026-12-17')
dice('spiko-ustbl', 'ISIN FR001400ODM9', '30D YIELD\n3.91%\nAnnualised', 'LATEST NAV\n1.1067\n2026-12-17')
dice('spiko-safo-usd', 'ISIN FR0014015LE1', '30D YIELD\n4.65%\nAnnualised', 'LATEST NAV\n1.0320\n2026-12-17', 'Capitalized SOFR + 0.25%')

RENT = re.compile(r'^(?:Rentabilidad publicada|Rendimiento neto publicado)\b')
# Fechas que NO son de consulta ni del valor liquidativo y no se tocan.
FIJAS = ['excluía hasta el 07/12/2026', 'until 07/12/2026']


def refechar_spiko(slug, consulta, vl, rent, valores, nota, VL=VL, VLISO=VLISO):
    """`consulta` (fecha de la consulta publicada) → hoy; `vl` (día del valor liquidativo publicado) → 16/12/2026; `rent`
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
    assert len(refs) == 1 and refs[0]['fechaDato'] in (VLISO, FECHA), (slug, refs)
    refs[0]['fechaDato'] = VLISO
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
    refechar_spiko('spiko-smart-cash-dolar', '17/12/2026', '16/12/2026', ('4,65 %', '4,65 %'), [('1,031914 $', '1,032043 $')],
        'Rendimiento anualizado a 30 días sin cambios (4,65 %), con el valor liquidativo del 16/12 (1,031914 $) → 17/12/2026 (1,032043 $). '
        'Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-euro', '17/12/2026', '16/12/2026', ('2,46 %', '2,44 %'), [('1,065204 €', '1,065253 €')],
        'Rentabilidad a 30 días 2,46 % → 2,44 %, con el valor liquidativo del 16/12 (1,065204 €) → 17/12/2026 (1,065253 €). '
        'Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-dolar', '17/12/2026', '16/12/2026', ('3,88 %', '3,91 %'), [('1,106587 $', '1,106717 $')],
        'Rentabilidad a 30 días en dólares 3,88 % → 3,91 %, con el valor liquidativo del 16/12 (1,106587 $) → 17/12/2026 (1,106717 $). '
        'Página de datos y API pública de Spiko.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
