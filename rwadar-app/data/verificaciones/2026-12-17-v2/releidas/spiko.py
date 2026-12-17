# Entrega 2026-12-17 · las tres fichas de Spiko que pide el documento V2 del 17/12 (sección 4): Spiko Dollar (Smart Cash),
# Letras del Tesoro euro (EUTBL) y Letras del Tesoro dólar (USTBL). Confirmado hoy en la fuente primaria: la página de datos de
# Spiko (data.spiko.io, leer.mjs: fuentes/lecturas-fichas.json) y su API pública (curl: fuentes/lecturas-curl.json), con el valor
# liquidativo del 16/12/2026 en las tres:
#   · Spiko Dollar: 4,37 % → 4,65 % (30D YIELD; en la API, diario, semanal y mensual 0,0465). El texto deja de presentarlo como
#     «el tipo que paga cada día el banco»: es la cifra anualizada a 30 días que muestra Spiko.
#   · EUTBL: 2,45 % → 2,46 %; USTBL: 3,84 % → 3,88 %. «31 días» pasa a «30 días», como dice hoy la fuente («30D YIELD»).
# Se releen además todas las demás URL de las tres fichas (KID, folleto, carta de la AMF, GECO, CNMV, tablas de países, web) y se
# re-fechan al 17/12/2026. Las otras cuatro fichas de Spiko no cambian hoy.
#   python3 rwadar-app/data/verificaciones/2026-12-17-v2/releidas/spiko.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

VL = '16/12/2026'
VLISO = '2026-12-16'
for cls, nav, mon in (('eutbl', '1.065204', 'EUR'), ('ustbl', '1.106587', 'USD'), ('SAFO', '1.031914', 'USD')):
    dice(f'spiko-api-{cls}-nav', f'"day":"{VLISO}T00:00:00.000Z"', f'"value":"{nav}","currency":"{mon}"')
dice('spiko-api-eutbl-yield', '"monthlyYield":"0.0246"', '"updatedAt":"2026-12-16T')
dice('spiko-api-ustbl-yield', '"monthlyYield":"0.0388"', '"updatedAt":"2026-12-16T')
dice('spiko-api-SAFO-yield', '"dailyYield":"0.0465"', '"monthlyYield":"0.0465"')
dice('spiko-eutbl', 'ISIN FR001400ODL1', '30D YIELD\n2.46%\nAnnualised', 'LATEST NAV\n1.0652\n2026-12-16')
dice('spiko-ustbl', 'ISIN FR001400ODM9', '30D YIELD\n3.88%\nAnnualised', 'LATEST NAV\n1.1066\n2026-12-16')
dice('spiko-safo-usd', 'ISIN FR0014015LE1', '30D YIELD\n4.65%\nAnnualised', 'LATEST NAV\n1.0319\n2026-12-16', 'Capitalized SOFR + 0.25%')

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
    refs[0]['fechaDato'] = VLISO  # EUTBL: el 12/12 se apuntó el día de la consulta (su VL era del 13/12); hoy el VL (16/12) es anterior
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


DIARIO = '; la web lo presenta como el tipo que paga cada día el banco con el que el fondo tiene el swap.'
ACTUALIZACIONES = [
    refechar_spiko('spiko-smart-cash-dolar', '12/12/2026', '11/12/2026', ('4,37 %', '4,65 %'), [
        ('1,031528 $', '1,031914 $'), (DIARIO, '; es la cifra anualizada a 30 días que muestra su página de datos.'),
        ('Tipo que publica Spiko, ya descontadas sus comisiones,', 'Rendimiento anualizado a 30 días que publica Spiko, ya descontadas sus comisiones,'),
        ('Tipo neto de comisiones que publica Spiko', 'Rendimiento anualizado a 30 días, neto de comisiones, que publica Spiko'),
        ('Rentabilidad publicada · neta y variable · ', 'Rentabilidad publicada · 30 días · neta y variable · ')],
        'Rendimiento anualizado a 30 días 4,37 % → 4,65 %, con el valor liquidativo del 11/12 (1,031528 $) → 16/12/2026 (1,031914 $); '
        'deja de describirse como el tipo diario que paga el banco del swap. Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-euro', '12/12/2026', '13/12/2026', ('2,45 %', '2,46 %'), [('1,06499 €', '1,065204 €'), ('31 días', '30 días')],
        'Rentabilidad a 30 días 2,45 % → 2,46 % (Spiko la da a 30 días: «31 días» pasa a «30 días»), con el valor liquidativo del 13/12 (1,06499 €) '
        '→ 16/12/2026 (1,065204 €). Página de datos y API pública de Spiko.'),
    refechar_spiko('spiko-letras-del-tesoro-dolar', '12/12/2026', '11/12/2026', ('3,84 %', '3,88 %'), [('1,106028 $', '1,106587 $'), ('31 días', '30 días')],
        'Rentabilidad a 30 días en dólares 3,84 % → 3,88 % («31 días» pasa a «30 días»), con el valor liquidativo del 11/12 (1,106028 $) '
        '→ 16/12/2026 (1,106587 $). Página de datos y API pública de Spiko.'),
]
for a in ACTUALIZACIONES:
    s = json.dumps({k: v for k, v in a.items() if k != 'nota'}, ensure_ascii=False)
    assert 'paga cada día el banco' not in s and '31 días' not in s, a['slug']

if __name__ == '__main__': comprobar_grupo(globals())
