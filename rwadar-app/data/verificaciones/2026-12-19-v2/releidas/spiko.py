# Entrega 2026-12-19 · las seis fichas de Spiko que pide el documento verificado del 19/12 (O02–O07): Smart Cash dólar, euro,
# libra y franco suizo, y Letras del Tesoro dólar y libra, con el valor liquidativo del 18/12/2026. Confirmado hoy en la fuente
# primaria: la página de datos de Spiko (data.spiko.io, leer.mjs: fuentes/lecturas-releidas.json) y su API pública (curl:
# fuentes/lecturas-curl.json):
#   · Smart Cash dólar: 4,65 % (sin cambios), VL 1,032043 → 1,032447 $.
#   · Smart Cash euro: 2,84 % (sin cambios), VL del 18/12 (1,020087 €; la ficha no lo enseña).
#   · Smart Cash libra: 4,44 % (sin cambios), VL 1,03152 → 1,032383 £.
#   · Smart Cash franco suizo: 0,24 % (sin cambios), VL 1,000515 → 1,000576 CHF.
#   · Letras del Tesoro dólar (USTBL): 3,91 % (sin cambios), VL 1,106717 → 1,10682 $.
#   · Letras del Tesoro libra (UKTBL): 3,67 % → 4,04 % a 30 días (el 12,28 % «1D» no es ese dato), VL 1,0389 → 1,0398 £,
#     patrimonio 9.337.578 → 9.164.205 GBP.
# EUTBL no se toca: Spiko fecha su último VL el 20/12, después del corte, sin fila del 18 (documento, excepción EUTBL).
# Se releen además todas las demás URL de las seis fichas (KID, folleto, carta de la AMF, GECO, CNMV, tablas de países, web) y se
# re-fechan al 19/12/2026.
#   python3 rwadar-app/data/verificaciones/2026-12-19-v2/releidas/spiko.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

VL = '18/12/2026'
VLISO = '2026-12-18'
for cls, nav, mon, upd in (('SAFO', '1.032447', 'USD', '2026-12-18T20:24'), ('eurSAFO', '1.020087', 'EUR', '2026-12-18T20:24'), ('gbpSAFO', '1.032383', 'GBP', '2026-12-18T20:24'),
                           ('chfSAFO', '1.000576', 'CHF', '2026-12-18T20:24'), ('ustbl', '1.10682', 'USD', '2026-12-18T18:06'), ('uktbl', '1.039841', 'GBP', '2026-12-18T18:06')):
    dice(f'spiko-api-{cls}-nav', f'"day":"{VLISO}T00:00:00.000Z"', f'"value":"{nav}","currency":"{mon}"', f'"updatedAt":"{upd}')
for cls, y in (('SAFO', '0.0465'), ('eurSAFO', '0.0284'), ('gbpSAFO', '0.0444'), ('chfSAFO', '0.0024'), ('ustbl', '0.0391'), ('uktbl', '0.0404')):
    dice(f'spiko-api-{cls}-yield', f'"monthlyYield":"{y}"')
dice('spiko-api-uktbl-yield', '"dailyYield":"0.1228"', '"updatedAt":"2026-12-18T18:06')
dice('spiko-data-safo-usd', 'ISIN FR0014015LE1', '30D YIELD\n4.65%\nAnnualised', 'LATEST NAV\n1.0324\n2026-12-18')
dice('spiko-data-safo-eur', 'ISIN FR0014015LD3', '30D YIELD\n2.84%\nAnnualised', 'LATEST NAV\n1.0201\n2026-12-18')
dice('spiko-data-safo-gbp', 'ISIN FR0014015LF8', '30D YIELD\n4.44%\nAnnualised', 'LATEST NAV\n1.0324\n2026-12-18')
dice('spiko-data-safo-chf', 'ISIN FR0014015LG6', '30D YIELD\n0.24%\nAnnualised', 'LATEST NAV\n1.0006\n2026-12-18')
dice('spiko-data-ustbl', 'ISIN FR001400ODM9', '30D YIELD\n3.91%\nAnnualised', 'LATEST NAV\n1.1068\n2026-12-18')
dice('spiko-data-uktbl', 'ISIN FR0014012MN7', '30D YIELD\n4.04%\nAnnualised', '1D YIELD\n12.28%\nAnnualised', 'LATEST NAV\n1.0398\n2026-12-18', '£9,164,205')
# EUTBL: Spiko fecha su último VL el 20/12 (después del corte): no se toca.
dice('spiko-data-eutbl', 'LATEST NAV\n1.0655\n2026-12-20')
dice('r18', 'OPC : SPIKO AMUNDI OVERNIGHT SWAP FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('r19', 'OPC : SPIKO US T-BILLS MONEY MARKET FUND', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('r12', 'Last updated: November 26, 2026.', '🇪🇸 Spain ✅ ✅ ✅ ❌')
dice('r14', 'Belarus, Monaco, Russia, Ukraine')
dice('r29', 'SPIKO SICAV', '2380')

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
    refechar_spiko('spiko-smart-cash-dolar', '18/12/2026', '17/12/2026', ('4,65 %', '4,65 %'), [('1,032043 $', '1,032447 $')],
        'Rendimiento anualizado a 30 días sin cambios (4,65 %), con el valor liquidativo del 17/12 (1,032043 $) → 18/12/2026 (1,032447 $). '
        'Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-euro', '12/12/2026', '11/12/2026', ('2,84 %', '2,84 %'), [],
        'Rendimiento neto sin cambios (2,84 %), con el valor liquidativo del 11/12 → 18/12/2026 (1,020087 €, que la ficha no enseña). '
        'Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-libra', '12/12/2026', '11/12/2026', ('4,44 %', '4,44 %'), [('1,03152 £', '1,032383 £')],
        'Rendimiento neto sin cambios (4,44 %), con el valor liquidativo del 11/12 (1,03152 £) → 18/12/2026 (1,032383 £). Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-smart-cash-franco-suizo', '12/12/2026', '11/12/2026', ('0,24 %', '0,24 %'), [('1,000515 CHF', '1,000576 CHF')],
        'Rendimiento neto sin cambios (0,24 %), con el valor liquidativo del 11/12 (1,000515 CHF) → 18/12/2026 (1,000576 CHF). Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-dolar', '18/12/2026', '17/12/2026', ('3,91 %', '3,91 %'), [('1,106717 $', '1,10682 $')],
        'Rentabilidad a 30 días en dólares sin cambios (3,91 %), con el valor liquidativo del 17/12 (1,106717 $) → 18/12/2026 (1,10682 $). '
        'Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-libra', '12/12/2026', '11/12/2026', ('3,67 %', '4,04 %'), [('1,0389 £', '1,0398 £'), ('9.337.578 GBP', '9.164.205 GBP')],
        'Rentabilidad a 30 días en libras 3,67 % → 4,04 %, con el valor liquidativo del 11/12 (1,0389 £) → 18/12/2026 (1,0398 £); '
        'patrimonio 9.337.578 → 9.164.205 GBP. Página de datos de Spiko (data.spiko.io/uktbl) y API pública.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
