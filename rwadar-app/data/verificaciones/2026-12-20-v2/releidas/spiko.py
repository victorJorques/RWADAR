# Entrega 2026-12-20 · Spiko Letras del Tesoro Euro (EUTBL), que pide el documento V2 del 20/12 (O02): valor liquidativo
# exacto 1,065473 € por participación con fecha de valor 20/12/2026 (Spiko lo cargó el 18/12 a las 18:06 UTC y lo fecha el 20),
# y rentabilidad histórica anualizada a 30 días del 2,44 % al 2,46 % según Spiko Data (data.spiko.io/eutbl y su API pública).
# La web comercial sigue enseñando 2,44 % como «rentabilidad neta actual»: el 2,46 % se presenta como la métrica de 30 días de
# Spiko Data, no como esa. Las otras seis clases siguen con el VL del 18/12 (el vigía no ve cambios): no se tocan hoy.
# Se releen además todas las demás URL de la ficha (KID, folleto, condiciones, GECO, CNMV, tablas de países, web) y se re-fecha.
#   python3 rwadar-app/data/verificaciones/2026-12-20-v2/releidas/spiko.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

VL = '20/12/2026'
VLISO = '2026-12-20'
dice('spiko-api-eutbl-nav', '"day":"2026-12-20T00:00:00.000Z"', '"value":"1.065473","currency":"EUR"', '"updatedAt":"2026-12-18T18:06')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0246"', '"updatedAt":"2026-12-18T18:06')
dice('spiko-api-clases', '"isin":"FR001400ODL1"', '"currency":"EUR"')
dice('spiko-data-eutbl', 'ISIN FR001400ODL1', '30D YIELD\n2.46%\nAnnualised', 'LATEST NAV\n1.0655\n2026-12-20')
dice('r20', 'Statut : Vivant', 'Type de souscripteurs : Tous souscripteurs')
dice('r12', '🇪🇸 Spain ✅ ✅ ✅ ❌')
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
    refechar_spiko('spiko-letras-del-tesoro-euro', '18/12/2026', '17/12/2026', ('2,44 %', '2,46 %'),
        [('1,065253 €', '1,065473 €'),
         ('Rendimiento neto anualizado de los últimos 30 días que publica Spiko', 'Rentabilidad histórica anualizada de los últimos 30 días que publica Spiko Data'),
         ('Rendimiento neto anualizado de 30 días que publica Spiko', 'Rentabilidad histórica anualizada a 30 días que publica Spiko Data'),
         ('(1,065473 €); consultado el 20/12/2026. Variable y no garantizado.', '(1,065473 €); consultada el 20/12/2026. Variable y no garantizada.'),
         ('(1,065473 €), consultado el 20/12/2026. Variable y no garantizado.', '(1,065473 €), consultada el 20/12/2026. Variable y no garantizada.')],
        'Rentabilidad histórica anualizada a 30 días según Spiko Data 2,44 % → 2,46 %, con el valor liquidativo del 17/12 (1,065253 €) → '
        '20/12/2026 (1,065473 €, fecha de valor que da Spiko). Página de datos y API pública de Spiko; la web comercial sigue en 2,44 % como '
        '«rentabilidad neta actual», otra métrica.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
