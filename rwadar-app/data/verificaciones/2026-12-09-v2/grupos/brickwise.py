# Entrega 2026-12-09 · grupo «brickwise»: las once fichas de reventa de Brickwise se releen hoy enteras. El libro de órdenes, en la
# API pública v1 y v2 releída con curl (fuentes/lecturas-curl.json, copia byte a byte igual a la del vigía de las 12:32 UTC); el
# mercado de la app sin sesión, la página de cada emisión, ayuda, aviso legal y CNMV, con leer.mjs (fuentes/lecturas-releidas.json);
# los PDF (costes, emisión, desistimiento), con la lectura y el SHA-256 del vigía (segunVigia, fuentes/lecturas-vigia.json). Las
# cifras se rehacen con el mismo cálculo que el vigía (copiado de la entrega 2026-12-08). Cambian: Plüddemanngasse, Stallhofstraße,
# Schwarzer Weg, Hinterstoder, Pottendorfer (fecha de la mejor compra) y Cohotel (en venta); las otras cinco, sin cambio de cifras
# (se re-fechan).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

import json, re

V1, V2, APP = 'bw-api-v1', 'bw-api-v2', 'bw-marketplace'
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
    'vivienda-pluddemanngasse-101-graz': ('AT0000A2RAH5', '08/12/2026', {
        'venta': '80,00 € por participación (2 a ese precio, orden del 28/09/2026)',
        'menor': '1 participación a 99,00 € (100,49 € con el 1,5 %)',
        'enVenta': '333',
        'compra': '20,00 € (1 participación, orden del 23/04/2026)',
    }),
    'vivienda-sonnleithnergasse-2-viena': ('AT0000A2T4D7', '08/12/2026', {
        'venta': '75,00 € por participación (11 a ese precio, orden del 28/04/2026)',
        'menor': '1 participación a 88,00 € (89,32 € con el 1,5 %)',
        'enVenta': '100',
        'compra': '65,00 € (2 participaciones en 2 órdenes; la más antigua del 16/10/2026)',
    }),
    'local-de-estanco-klagenfurt': ('AT0000A2U5V3', '06/12/2026', {
        'venta': '95,00 € por participación (16 a ese precio, en 3 órdenes de 5, 10, 1)',
        'menor': '1 participación a 95,00 € (96,43 € con el 1,5 %)',
        'enVenta': '299',
        'compra': '15,00 € (1 participación, orden del 21/09/2026)',
    }),
    'vivienda-stallhofstra-e-28-gratwein': ('AT0000A2WCD0', '07/12/2026', {
        'venta': '69,00 € por participación (10 a ese precio, orden del 08/12/2026)',
        'menor': '1 participación a 69,90 € (70,95 € con el 1,5 %)',
        'enVenta': '321',
        'compra': '30,00 € (1 participación, orden del 01/07/2026)',
    }),
    'vivienda-schwarzer-weg-18-graz': ('AT0000A2WCE8', '04/12/2026', {
        'venta': '71,90 € por participación (1 a ese precio, orden del 18/09/2026)',
        'menor': '1 participación a 71,90 € (72,98 € con el 1,5 %)',
        'enVenta': '287',
        'compra': '62,00 € (1 participación, orden del 17/11/2026)',
    }),
    'drautalresidenz-paternion': ('AT0000A2YPQ0', '08/12/2026', {
        'venta': '70,00 € por participación (1 a ese precio, orden del 17/11/2026)',
        'menor': '1 participación a 70,00 € (71,05 € con el 1,5 %)',
        'enVenta': '147',
        'compra': '60,00 € (1 participación, orden del 27/11/2026)',
    }),
    'randhartingergasse-9-viena': ('AT0000A2ZT84', '04/12/2026', {
        'venta': '78,00 € por participación (20 a ese precio, orden del 29/06/2026)',
        'menor': '1 participación a 90,00 € (91,35 € con el 1,5 %)',
        'enVenta': '187',
        'compra': '65,00 € (1 participación, orden del 02/12/2026)',
    }),
    'apartamento-vacacional-hinterstoder-50': ('AT0000A31KP7', '08/12/2026', {
        'venta': '75,00 € por participación (25 a ese precio, en 2 órdenes de 10, 15)',
        'menor': '1 participación a 82,00 € (83,23 € con el 1,5 %)',
        'enVenta': '347',
        'compra': '25,00 € (1 participación, orden del 30/11/2026)',
    }),
    'vivienda-pottendorfer-stra-e-62-wr-neustadt': ('AT0000A324B4', '06/12/2026', {
        'venta': '82,00 € por participación (1 a ese precio, orden del 01/12/2026)',
        'menor': '1 participación a 82,00 € (83,23 € con el 1,5 %)',
        'enVenta': '96',
        'compra': '65,00 € (1 participación, orden del 07/12/2026)',
    }),
    'fotovoltaica-greenpoint': ('AT0000A38J32', '08/12/2026', {
        'venta': '102,00 € por participación (6 a ese precio, en 2 órdenes de 5, 1)',
        'menor': '1 participación a 102,00 € (103,53 € con el 1,5 %)',
        'enVenta': '345',
        'compra': '29,00 € (1 participación, orden del 10/08/2024)',
    }),
    'fotovoltaica-cohotel': ('AT0000A38J40', '08/12/2026', {
        'venta': '110,00 € por participación (35 a ese precio, en 2 órdenes de 31, 4)',
        'menor': '1 participación a 120,00 € (121,80 € con el 1,5 %)',
        'enVenta': '60',
        'compra': '3,00 € (1 participación, orden del 23/11/2024)',
    }),
}

dice('cnmv-brickwise', 'EFFECTA GmbH', '5003 11/11/2020')
dice('bw-land', 'Jede Person mit einem Wohnsitz in einem der EWR-Mitgliedstaaten kann einen Account eröffnen.')
dice('bw-steuer', 'Steuernummer in Österreich')
dice('bw-imprint', 'vertraglich gebundener Vermittler')


ETQ = {'venta': 'Venta más barata · ', 'menor': 'Orden de venta de menor importe · ', 'enVenta': 'Participaciones en venta · ', 'compra': 'Mejor oferta de compra · '}


def refechar_brickwise(slug):
    isin, ant, esperado = HOY[slug]
    hoy = libro(isin)
    d = DOC[slug]
    assert d['revisadaEl'] == f'{ant[6:]}-{ant[3:5]}-{ant[:2]}', (slug, d['revisadaEl'])
    pub = {k: next(r['valor'] for r in d['referencias'] if r['etiqueta'].startswith(e)) for k, e in ETQ.items()}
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
    minimo_pub = re.search(r'Desde ([\d.,]+) € la participación en reventa', texto).group(1)
    minimo_hoy = precio.replace(',00', '')
    if minimo_pub != minimo_hoy:
        cambios.append((f'Desde {minimo_pub} € la participación', f'Desde {minimo_hoy} € la participación'))
        notas.insert(0, f'mínimo de la tarjeta: {minimo_pub} € → {minimo_hoy} €')
    m = re.search(r'a ese precio había (\d+) participaci(?:ón|ones) a la venta', texto)
    if m and int(m.group(1)) != hoy['aPrecio']:
        n = hoy['aPrecio']
        cambios.append((m.group(0), f"a ese precio había {n} {'participación' if n == 1 else 'participaciones'} a la venta"))
    corta = ant[:5]
    leido = re.search(r'leído el %s \(\d\d:\d\d UTC\)' % re.escape(ant), texto).group(0)
    frases = [
        (' · consulta ' + ant, ' · consulta ' + FES),
        (' · ' + ant, ' · ' + FES),
        ('proveedor comprobado el ' + ant, 'proveedor comprobado el ' + FES),
        ('Visto en la fuente oficial el ' + ant, 'Visto en la fuente oficial el ' + FES),
        ('Comprobado de nuevo en la fuente el ' + ant, 'Comprobado de nuevo en la fuente el ' + FES),
        ('dato comprobado en la fuente el ' + ant, 'dato comprobado en la fuente el ' + FES),
        ('» consultada el ' + ant, '» consultada el ' + FES),
        ('código público de la app, consultados el ' + ant, 'código público de la app, consultados el ' + FES),
        (f'en reventa ({corta})', f'en reventa ({FES[:5]})'),
        (f'la participación ({corta})', f'la participación ({FES[:5]})'),
        ('mercado de reventa en la app (' + ant + ')', f'mercado de reventa en la app ({FES})'),
        (leido, f'leído el {FES} ({HORA(V1)} UTC)'),
    ]
    cambios += [(a, b) for a, b in frases if a in texto]
    nota = 'Releída hoy; ' + ('; '.join(notas) if notas else 'mismas cifras que la ficha publicada (libro de órdenes de la API pública, igual que el del vigía)')
    r = actualizar(slug, cambios, None, nota)
    queda = json.dumps({k: r[k] for k in ('oferta', 'documentacion', 'transparencia')}, ensure_ascii=False)
    assert ant not in queda and f'({corta})' not in queda, (slug, 'queda una fecha antigua', [queda[m.start() - 80:m.end() + 20] for m in re.finditer(re.escape(ant), queda)][:3])
    return r



ACTUALIZACIONES = [refechar_brickwise(s) for s in HOY]
if __name__ == '__main__':
    comprobar_grupo(globals())
