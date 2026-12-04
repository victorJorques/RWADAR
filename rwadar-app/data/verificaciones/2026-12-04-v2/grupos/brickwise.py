# Ciclo del catálogo del 04/12/2026 · grupo «brickwise».
#
# El vigía de hoy ve moverse el libro de órdenes de tres emisiones de reventa de Brickwise. Se releen hoy, como visitante,
# todas sus URL (API pública v1 y v2, mercado de la app sin sesión, PDF de las emisiones, ayuda, aviso legal y CNMV) con
# leer.mjs (fuentes/lecturas-brickwise.json) y se rehacen sus cifras con el mismo cálculo que el vigía:
#   · vivienda-pottendorfer-stra-e-62-wr-neustadt: mínimo de la tarjeta 82 € → 73 € (1 participación, orden del 04/12).
#   · randhartingergasse-9-viena: orden de menor importe 85 € → 90 €; en venta 188 → 187; mejor compra, orden del 02/12.
#   · vivienda-schwarzer-weg-18-graz: en venta 298 → 288.
# Las otras emisiones de Brickwise y las suizas conservan su comprobación del 02/12 (vale hasta el 17/12).
#   python3 rwadar-app/data/verificaciones/2026-12-04-v2/grupos/brickwise.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

import json, re

V1, V2, APP = 'bws-brickwise-api-v1-assets', 'bws-brickwise-api-v2-assets', 'bws-brickwise-app-marketplace'
HORA = lambda fid: L[fid]['horaUtc'][11:16]
crudo = lambda fid: open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read()


# ------------------------------------------------------------------ libro de órdenes de Brickwise (API pública v1 y v2)
def es(x):
    return f'{x:,.2f}'.replace(',', 'X').replace('.', ',').replace('X', '.')


def fe(iso):
    return f'{iso[8:10]}/{iso[5:7]}/{iso[0:4]}'


def con15(x):
    from decimal import Decimal, ROUND_HALF_UP
    return float((Decimal(str(x)) * Decimal('1.015')).quantize(Decimal('0.01'), ROUND_HALF_UP))


def libro(isin):
    """Libro de la emisión en la copia de hoy de la API v1 (mismo cálculo que el vigía) y participaciones en venta (v2)."""
    a1 = next(a for a in json.loads(crudo(V1)) if any(o.get('assetId') == isin for o in a.get('offers') or []))
    a2 = next(a for a in json.loads(crudo(V2)) if a.get('ISIN') == isin)
    ab = [o for o in a1['offers'] if o['status'] == 'open' and o['assetId'] == isin]
    ventas, compras = [o for o in ab if o['type'] == 'sell'], [o for o in ab if o['type'] == 'buy']
    mn = min(o['price'] for o in ventas)
    ap = sorted([o for o in ventas if o['price'] == mn], key=lambda o: o['createdAt'])
    venta = f"{es(mn)} € por participación ({sum(o['amount'] for o in ap)} a ese precio, " + (
        f"orden del {fe(ap[0]['createdAt'])})" if len(ap) == 1 else f"en {len(ap)} órdenes de {', '.join(str(o['amount']) for o in ap)})")
    m = sorted(ventas, key=lambda o: (o['amount'] * o['price'], o['price'], o['createdAt']))[0]
    menor = f"{m['amount']} {'participación' if m['amount'] == 1 else 'participaciones'} a {es(m['price'])} € ({es(con15(m['amount'] * m['price']))} € con el 1,5 %)"
    mx = max(o['price'] for o in compras)
    cp = sorted([o for o in compras if o['price'] == mx], key=lambda o: o['createdAt'])
    n = sum(o['amount'] for o in cp)
    compra = (f"{es(mx)} € ({n} {'participación' if n == 1 else 'participaciones'}, orden del {fe(cp[0]['createdAt'])})" if len(cp) == 1
              else f"{es(mx)} € ({n} participaciones en {len(cp)} órdenes; la más antigua del {fe(cp[0]['createdAt'])})")
    assert sum(o['amount'] for o in ventas) == a2['availableBricksSecondary'], (isin, 'v1 y v2 no cuadran')
    return {'minimo': mn, 'aPrecio': sum(o['amount'] for o in ap), 'venta': venta, 'menor': menor,
            'enVenta': str(a2['availableBricksSecondary']), 'compra': compra, 'titulo': a2['title']}


def orden(isin, oid, cantidad, precio, tipo, fecha):
    """Una orden abierta concreta, en la copia de hoy de la API v1 (las carteras de particulares están retiradas)."""
    pat = (r'"offerId":"%s","assetId":"%s","tokenId":"[^"]+","status":"open","amount":%s,"price":%s,"type":"%s"[^{}]*?"createdAt":"%s'
           % (oid, isin, cantidad, precio, tipo, fecha))
    assert re.search(pat, copia(V1)), ('orden no encontrada hoy', isin, oid)


def tablon(titulo, precio):
    """El mercado de la app (sin sesión) enseña hoy «Preis pro Anteil ab € …» para la emisión."""
    assert re.search(re.escape(titulo) + r'.{0,220}?Preis pro Anteil ab € ' + re.escape(precio), copia(APP)), (titulo, precio)



HOY = {
    'vivienda-pottendorfer-stra-e-62-wr-neustadt': ('AT0000A324B4', {
        'venta': '73,00 € por participación (1 a ese precio, orden del 04/12/2026)',
        'menor': '1 participación a 73,00 € (74,10 € con el 1,5 %)',
        'enVenta': '97',
        'compra': '19,00 € (3 participaciones, orden del 06/11/2025)'}),
    'randhartingergasse-9-viena': ('AT0000A2ZT84', {
        'venta': '78,00 € por participación (20 a ese precio, orden del 29/06/2026)',
        'menor': '1 participación a 90,00 € (91,35 € con el 1,5 %)',
        'enVenta': '187',
        'compra': '65,00 € (1 participación, orden del 02/12/2026)'}),
    'vivienda-schwarzer-weg-18-graz': ('AT0000A2WCE8', {
        'venta': '71,00 € por participación (1 a ese precio, orden del 21/11/2026)',
        'menor': '1 participación a 71,00 € (72,07 € con el 1,5 %)',
        'enVenta': '288',
        'compra': '62,00 € (1 participación, orden del 17/11/2026)'}),
}

dice(V2, '"availableBricksSecondary":97,"lowestOfferPrice":73')
dice('bws-cnmv-effecta-agentes', 'EFFECTA GmbH', '5003 11/11/2020')
dice('bws-brickwise-faq-cuenta-eee', 'Jede Person mit einem Wohnsitz in einem der EWR-Mitgliedstaaten kann einen Account eröffnen.')
dice('bws-brickwise-faq-impuestos', 'können dies durch vorherige Bekanntgabe einer Steuernummer in Österreich tun', 'Immobilienertragsteuer (ImmoESt)')
dice('bws-brickwise-app-codigo', 'Bei diesem Produkt wird eine österreichische Steuernummer benötigt')
dice('bws-brickwise-imprint', 'Die Brickwise Investment GmbH ist vertraglich gebundener Vermittler im Sinne von § 3 (2) WpIG und wird')
dice('bws-brickwise-kosteninformationen', 'Vermittlungsgebühr2 1,50%')
for _i in ('at0000a324b4', 'at0000a2zt84', 'at0000a2wce8'):
    dice('bws-brickwise-ruecktritt-' + _i, '2. Kein Rücktrittsrecht am Zweitmarkt')
dice('bws-brickwise-pdf-03bdd125', 'Die Verwaltung und Über- tragung der Token erfolgt ausschließlich eigenverantwortlich durch den Anleger.')
dice('bws-brickwise-api-asset-at0000a324b4', '"landRegisterMortgageStatusText":"Grundbücherliche Besicherung noch ausstehend."', 'Das Mietverhältnis endet am 30.11.2025.')
dice('bws-brickwise-api-asset-at0000a2zt84', 'endet am 28.02.2026. Es wird ein Nachmieter gesucht.', '"issuingSharePrice":{"$numberDecimal":"100.24"}')
dice('bws-brickwise-api-asset-at0000a2wce8', 'Das Mietverhältnis endet am 30.08.2023.')
assert 'landRegisterMortgageStatusText' not in copia('bws-brickwise-api-asset-at0000a2zt84')

ANT = '02/12/2026'
FRASES_BW = [
    (' · consulta ' + ANT, ' · consulta ' + FES),
    (' · ' + ANT, ' · ' + FES),
    ('proveedor comprobado el ' + ANT, 'proveedor comprobado el ' + FES),
    ('Visto en la fuente oficial el ' + ANT, 'Visto en la fuente oficial el ' + FES),
    ('Comprobado de nuevo en la fuente el ' + ANT, 'Comprobado de nuevo en la fuente el ' + FES),
    ('dato comprobado en la fuente el ' + ANT, 'dato comprobado en la fuente el ' + FES),
    ('» consultada el ' + ANT, '» consultada el ' + FES),
    ('código público de la app, consultados el ' + ANT, 'código público de la app, consultados el ' + FES),
    ('en reventa (02/12)', 'en reventa (04/12)'),
    ('la participación (02/12)', 'la participación (04/12)'),
    ('mercado de reventa en la app (' + ANT + ')', f'mercado de reventa en la app ({FES})'),
    ('"fechaDato": "2026-12-02"', f'"fechaDato": "{FECHA}"'),
    ('leído el 02/12/2026 (10:00 UTC)', f'leído el {FES} ({HORA(V1)} UTC)'),
]
EXTRA = {
    'randhartingergasse-9-viena': [('Una sola participación cuesta desde 85 € (86,28 € con el 1,5 %).',
                                    'Una sola participación cuesta desde 90 € (91,35 € con el 1,5 %).')],
}
ETQ = {'venta': 'Venta más barata · ', 'menor': 'Orden de venta de menor importe · ', 'enVenta': 'Participaciones en venta · ', 'compra': 'Mejor oferta de compra · '}


def refechar_brickwise(slug):
    isin, esperado = HOY[slug]
    hoy = libro(isin)
    d = DOC[slug]
    pub = {k: next(r['valor'] for r in d['referencias'] if r['etiqueta'].startswith(e)) for k, e in ETQ.items()}
    esperado = esperado or pub  # sin cambios: lo de hoy tiene que ser lo publicado
    for k in ETQ:
        assert hoy[k] == esperado[k], (slug, k, hoy[k], esperado[k])
    precio = es(hoy['minimo'])
    tablon(hoy['titulo'], precio)
    texto = json.dumps({'o': next(x for x in ESC['ofertas'] if x['slug'] == slug), 'd': d, 't': TRANS['ofertas'][slug]}, ensure_ascii=False)
    cambios, notas = [], []
    for k in ETQ:
        if pub[k] != hoy[k]:
            cambios.append((f'"valor": "{pub[k]}"', f'"valor": "{hoy[k]}"'))
            notas.append(f'{ETQ[k][:-3].lower()}: {pub[k]} → {hoy[k]}')
    minimo_pub = re.search(r'Desde ([\d.]+) € la participación en reventa', texto).group(1)
    minimo_hoy = precio.replace(',00', '')
    if minimo_pub != minimo_hoy:
        cambios.append((f'Desde {minimo_pub} € la participación', f'Desde {minimo_hoy} € la participación'))
        notas.insert(0, f'mínimo de la tarjeta: {minimo_pub} € → {minimo_hoy} €')
    m = re.search(r'a ese precio había (\d+) participaci(?:ón|ones) a la venta', texto)
    if m and int(m.group(1)) != hoy['aPrecio']:
        n = hoy['aPrecio']
        cambios.append((m.group(0), f"a ese precio había {n} {'participación' if n == 1 else 'participaciones'} a la venta"))
    cambios += [(a, b) for a, b in FRASES_BW if a in texto] + EXTRA.get(slug, [])
    nota = ('Releída hoy; ' + '; '.join(notas)) if notas else 'Releída hoy: libro de órdenes, documentos y ayuda de Brickwise sin cambios; se re-fecha.'
    return actualizar(slug, cambios, None, nota)



ACTUALIZACIONES = [refechar_brickwise(s) for s in HOY]
RETIRADAS = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {
    'brickwise (las otras 8) y suizas': 'El vigía no ve cambios en sus cifras (solo documentos sin huella publicada con la que comparar): '
        'conservan su comprobación del 02/12/2026 (vale hasta el 17/12).',
}

if __name__ == '__main__':
    comprobar_grupo(globals())
