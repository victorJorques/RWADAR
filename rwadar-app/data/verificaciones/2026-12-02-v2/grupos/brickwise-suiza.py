# Ciclo del catálogo del 02/12/2026 · grupo «brickwise-suiza».
#
# Relectura hoy, como visitante, de las 11 ofertas de reventa de Brickwise y de Switzerlend (Aktionariat · LENDS).
# Todas sus URL (páginas, API pública de Brickwise, PDF de las emisiones, condiciones del portal suizo, CNMV) se leyeron
# hoy con leer.mjs (fuentes/lecturas-brickwise-suiza.json). Además, para confirmar lo que dicen los avisos: la API pública
# de cada emisión de Brickwise (bwrealestate.app.brickwise.at/api/v1/asset/<ISIN>), el código público de la app de
# Brickwise (ventana del número fiscal) y los ajustes públicos del portal de LEND (comisión del vendedor y límites).
#
# Cambian (confirmado hoy en la API pública de Brickwise, 10:00 UTC, y en la página de operaciones de LEND, 09:59 UTC):
#   · switzerlend: venta más barata entre accionistas 67,00 → 66,99 ZCHF (77 acciones); sigue sin órdenes de compra.
#   · local-de-estanco-klagenfurt: mejor compra 15 € (21/09) → 88 € (orden del 29/11); orden de menor importe
#     95,00 € → 99,10 € (100,59 € con el 1,5 %); en venta 299 → 298; venta más barata 95 € con 15 (2 órdenes de 5 y 10).
#   · apartamento-vacacional-hinterstoder-50: mejor compra 75 € (24/11) → 25 € (orden del 30/11).
#   · vivienda-pottendorfer-stra-e-62-wr-neustadt: mínimo 81 € → 82 € (1 participación, orden del 01/12).
# Las otras 8 de Brickwise siguen igual (cada cifra comprobada hoy) y se re-fechan.
# Correcciones al releer: Hinterstoder cita «Punkt 11» y su contrato dice «Ziffer 11»; en Hinterstoder y Randhartingergasse
# la API de la emisión ya no trae el campo landRegisterMortgageStatusText («Grundbücherlich besicherter Genussschein»):
# se quita esa frase (no se puede confirmar hoy).
# No se re-fechan hoy aktionariat ni boss-info (ver DESCARTES).
#   python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/brickwise-suiza.py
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


# Lo que dice hoy el libro (valores esperados escritos a mano y recalculados de la copia de hoy).
HOY = {
    'local-de-estanco-klagenfurt': ('AT0000A2U5V3', {
        'venta': '95,00 € por participación (15 a ese precio, en 2 órdenes de 5, 10)',
        'menor': '1 participación a 99,10 € (100,59 € con el 1,5 %)',
        'enVenta': '298',
        'compra': '88,00 € (1 participación, orden del 29/11/2026)'}),
    'apartamento-vacacional-hinterstoder-50': ('AT0000A31KP7', {
        'venta': '77,00 € por participación (5 a ese precio, orden del 03/10/2026)',
        'menor': '1 participación a 82,00 € (83,23 € con el 1,5 %)',
        'enVenta': '247',
        'compra': '25,00 € (1 participación, orden del 30/11/2026)'}),
    'vivienda-pottendorfer-stra-e-62-wr-neustadt': ('AT0000A324B4', {
        'venta': '82,00 € por participación (1 a ese precio, orden del 01/12/2026)',
        'menor': '1 participación a 82,00 € (83,23 € con el 1,5 %)',
        'enVenta': '96',
        'compra': '64,00 € (1 participación, orden del 17/11/2026)'}),
    # Sin cambios hoy (cada cifra igual a la publicada):
    'vivienda-pluddemanngasse-101-graz': ('AT0000A2RAH5', None),
    'vivienda-sonnleithnergasse-2-viena': ('AT0000A2T4D7', None),
    'vivienda-stallhofstra-e-28-gratwein': ('AT0000A2WCD0', None),
    'vivienda-schwarzer-weg-18-graz': ('AT0000A2WCE8', None),
    'drautalresidenz-paternion': ('AT0000A2YPQ0', None),
    'randhartingergasse-9-viena': ('AT0000A2ZT84', None),
    'fotovoltaica-greenpoint': ('AT0000A38J32', None),
    'fotovoltaica-cohotel': ('AT0000A38J40', None),
}

# Las órdenes que mueven las cifras nuevas, una a una en la copia de hoy de la API v1.
orden('AT0000A2U5V3', '217680a8', 5, 95, 'sell', '2026-03-21')
orden('AT0000A2U5V3', '10bb40c6', 10, 95, 'sell', '2026-03-30')
orden('AT0000A2U5V3', 'f94bd720', 1, 99.1, 'sell', '2026-08-18')
orden('AT0000A2U5V3', '5ce50018', 1, 88, 'buy', '2026-11-29')
orden('AT0000A31KP7', '31c1e38a', 1, 25, 'buy', '2026-11-30')
orden('AT0000A324B4', '5f3d2cf0', 1, 82, 'sell', '2026-12-01')
dice(V2, '"availableBricksSecondary":298,"lowestOfferPrice":95', '"availableBricksSecondary":96,"lowestOfferPrice":82')
dice('bws-brickwise-ficha-at0000a2u5v3', 'Trafik, Kohldorfer Straße 102, Klagenfurt', 'Preis pro Anteil € 95,00', 'Verfügbare Anteile 298')
# La ficha web estática de Pottendorfer (www.brickwise.at/assets/at0000a324b4) aún enseña «Preis pro Anteil € 81,00»; la app
# (mercado sin sesión) y la API enseñan 82 €: vale lo de la app, que es la fuente del mínimo de la tarjeta.
dice('bws-brickwise-ficha-at0000a324b4', 'Preis pro Anteil € 81,00', 'Verfügbare Anteile 96')

# Documentos y páginas comunes de Brickwise, releídos hoy.
dice('bws-cnmv-effecta-agentes', 'EFFECTA GmbH', '5003 11/11/2020', 'Agentes No se han encontrado datos disponibles')
dice('bws-brickwise-faq-cuenta-eee', 'Jede Person mit einem Wohnsitz in einem der EWR-Mitgliedstaaten kann einen Account eröffnen.')
dice('bws-brickwise-faq-impuestos', 'können dies durch vorherige Bekanntgabe einer Steuernummer in Österreich tun',
     'In diesem Fall entstehen für die Beantragung der Steuernummer keine Kosten für die Investor:innen.',
     'Immobilienertragsteuer (ImmoESt)', 'mit einem “KESt” Tag gekennzeichnet')
dice('bws-brickwise-app-codigo', 'Bei diesem Produkt wird eine österreichische Steuernummer benötigt',
     'Investitionen in Produkte, deren Einkünfte der Kapitalertragssteuer (KESt/KapEst) unterliegen, sind hingegen jederzeit möglich.')
dice('bws-brickwise-imprint', 'Die Brickwise Investment GmbH ist vertraglich gebundener Vermittler im Sinne von § 3 (2) WpIG und wird')
dice('bws-brickwise-kosteninformationen', 'Vermittlungsgebühr2 1,50%', 'jedem/jeder Investor:in, die an einer Transaktion',
     'beteiligt ist (Käufer:in und Verkäufer:in), in')  # PDF a dos columnas: la frase citada sale partida en la copia
dice('bws-brickwise-ruecktritt-at0000a2u5v3', 'Stand: 10.07.2026', '2. Kein Rücktrittsrecht am Zweitmarkt')
dice('bws-brickwise-ruecktritt-at0000a31kp7', 'Stand: 10.07.2026', '2. Kein Rücktrittsrecht am Zweitmarkt')
dice('bws-brickwise-ruecktritt-at0000a324b4', 'Stand: 10.07.2026', '2. Kein Rücktrittsrecht am Zweitmarkt')
dice('bws-brickwise-pdf-8a16682d', 'Ordentliche Kündigung: Nein (siehe zu den Ausnahmen Ziffer 11)', 'Stand: 25.10.2022')
dice('bws-brickwise-pdf-03bdd125', 'Die Verwaltung und Über- tragung der Token erfolgt ausschließlich eigenverantwortlich durch den Anleger.')
dice('bws-brickwise-pdf-f6c7c7ff', 'Beendigungszeitpunkt: 31.12.2038 (15 Jahre) ("endfällig")')
dice('bws-brickwise-pdf-da8e1df3', 'Beendigungszeitpunkt: 31.12.2038 (15 Jahre) ("endfällig")')
# Lo que los avisos atribuyen a la API de cada emisión.
dice('bws-brickwise-api-asset-at0000a2u5v3', '"landRegisterMortgageStatusText":"Grundbücherlich besicherter Genussschein"')
dice('bws-brickwise-api-asset-at0000a324b4', '"landRegisterMortgageStatusText":"Grundbücherliche Besicherung noch ausstehend."', 'Das Mietverhältnis endet am 30.11.2025.')
dice('bws-brickwise-api-asset-at0000a2rah5', '"landRegisterMortgageStatusText":"Grundbücherlich besicherter Genussschein"', 'Es endet somit am 31.07.2024')
dice('bws-brickwise-api-asset-at0000a2t4d7', '"contractEndDate":"2026-11-29T17:00:00.000Z"', 'Der aktuelle Mietvertrag wurde zum 30. September 2023 gekündigt.', 'Derzeit wird ein Nachmieter')
dice('bws-brickwise-api-asset-at0000a2wcd0', '"contractEndDate":"2022-02-01T23:00:00.000Z"', 'Das Mietverhältnis endet am 31.03.2027.')
dice('bws-brickwise-api-asset-at0000a2wce8', 'Das Mietverhältnis endet am 30.08.2023.')
dice('bws-brickwise-api-asset-at0000a2ypq0', '"landRegisterMortgageStatusText":"Grundbücherlich besicherter Genussschein"')
dice('bws-brickwise-api-asset-at0000a2zt84', 'endet am 28.02.2026. Es wird ein Nachmieter gesucht.', '"issuingSharePrice":{"$numberDecimal":"100.24"}')
dice(V2, '"issuingSharePrice":100.24')
dice('bws-brickwise-api-asset-at0000a38j32', '"maturityDate":"2038-12-30T23:00:00.000Z"', '"terminationRight":"issuer"')
dice('bws-brickwise-api-asset-at0000a38j40', '"maturityDate":"2038-12-30T23:00:00.000Z"', '"terminationRight":"issuer"')
for fid in ('bws-brickwise-api-asset-at0000a31kp7', 'bws-brickwise-api-asset-at0000a2zt84'):
    assert 'landRegisterMortgageStatusText' not in copia(fid), fid  # por eso se quita esa frase de su ficha

# Frases de fecha de consulta que pasan a hoy (todas sus fuentes se leyeron hoy).
FRASES_BW = [
    (' · consulta 27/11/2026', ' · consulta ' + FES),
    (' · 27/11/2026', ' · ' + FES),
    ('proveedor comprobado el 27/11/2026', 'proveedor comprobado el ' + FES),
    ('Visto en la fuente oficial el 27/11/2026', 'Visto en la fuente oficial el ' + FES),
    ('Comprobado de nuevo en la fuente el 27/11/2026', 'Comprobado de nuevo en la fuente el ' + FES),
    ('dato comprobado en la fuente el 27/11/2026', 'dato comprobado en la fuente el ' + FES),
    ('» consultada el 27/11/2026', '» consultada el ' + FES),
    ('código público de la app, consultados el 27/11/2026', 'código público de la app, consultados el ' + FES),
    ('leído el 27/11/2026 (10:19 UTC)', f'leído el {FES} ({HORA(V1)} UTC)'),
    ('en reventa (27/11)', 'en reventa (02/12)'),
    ('la participación (26/11)', 'la participación (02/12)'),
    ('mercado de reventa en la app (26/11/2026)', f'mercado de reventa en la app ({FES})'),
    ('"fechaDato": "2026-11-27"', f'"fechaDato": "{FECHA}"'),
]
EXTRA = {
    'apartamento-vacacional-hinterstoder-50': [
        ('Ordentliche Kündigung: Nein (siehe zu den Ausnahmen Punkt 11)', 'Ordentliche Kündigung: Nein (siehe zu den Ausnahmen Ziffer 11)'),
        ('El landRegisterMortgageStatusText de la API dice «Grundbücherlich besicherter Genussschein».',
         'La API de la emisión no indica hoy si la garantía hipotecaria está inscrita.')],
    'randhartingergasse-9-viena': [
        ('El landRegisterMortgageStatusText de la API dice «Grundbücherlich besicherter Genussschein».',
         'La API de la emisión no indica hoy si la garantía hipotecaria está inscrita.')],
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
    if slug in EXTRA:
        nota += ' Corrección: ' + ('«Punkt 11» → «Ziffer 11» (cita del contrato) y ' if 'hinterstoder' in slug else '') + \
                'se quita lo que la API de la emisión ya no dice sobre la garantía hipotecaria.'
    return actualizar(slug, cambios, None, nota)


# ------------------------------------------------------------------ Switzerlend (Aktionariat · LENDS)
dice('bws-lend-trade', 'CHF 68.0105', 'Bid/Ask - / 66.99', '67.00 15 1\'005', '66.99 77 5\'158.23',
     '7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 10 LENDS 680.05 ZCHF 7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 1 LENDS 68.01 ZCHF',
     '25 Aug 2026 / 09:18 Secondary Trade 67.00 ZCHF 1 LENDS 67 ZCHF')
dice('bws-lend-portal', 'Shareholders 286', 'Total Shares 31\'066', 'Tokenized Shares 27\'277 LENDS', 'Current Price CHF 68.01',
     'Last trade • 7 Oct 2026, 13:34')
dice('bws-lend-portal-sin-barra', 'Shareholders 286', 'Tokenized Shares 27\'277 LENDS')
dice('bws-lend-invest', 'Price per LENDS 68.01 CHF')
dice('bws-lend-brokerbot', '"bankTransferLimit":{"enabled":true,"min":0}', '"cryptoPaymentsLimit":{"enabled":true,"min":0}')
dice('bws-lend-mercado-ajustes', '"buyerFeeRate":0,"sellerFeeRate":0.0190')
dice('bws-lend-terms', 'Version 1.0 • October 30, 2026', 'For purposes of accounting, the fees are deemed to be paid by the seller.')
dice('bws-lend-token-agreement', 'All Share Tokens are issued as preferred C1 shares with a nominal value of CHF 1.00 and which have the Liquidation Preferences',
     'equal to CHF 53.72 (rounded)')
dice('bws-lend-investor-relations', 'weder Anlageberatung noch ein Prospekt', 'zugelassene Finanzintermediärin (SRO Polyreg)',
     'Du kannst an den Brokerbot zurückverkaufen, sofern dieser über genügend Liquidität verfügt')
H_PORTAL, H_TRADE = L['bws-lend-portal']['horaUtc'][11:19] + 'Z', L['bws-lend-trade']['horaUtc'][11:19] + 'Z'

SWITZERLEND = actualizar('switzerlend', [
    ('venta más barata 67,00 ZCHF el 27/11/2026', f'venta más barata 66,99 ZCHF el {FES}'),
    ('Número de accionistas publicado · 26/11/2026', f'Número de accionistas publicado · {FES}'),
    ('Acciones tokenizadas · 26/11/2026', f'Acciones tokenizadas · {FES}'),
    ('Portada del portal (17:45:15Z).', f'Portada del portal ({H_PORTAL}).'),
    ('Qué se adquiere · consulta 27/11/2026', f'Qué se adquiere · consulta {FES}'),
    ('(mismo SHA-256 el 27/11/2026)', f'(mismo SHA-256 del PDF el {FES}, según el vigía)'),
    ('1 acción (68,01 CHF el 27/11, precio del emisor)', '1 acción (68,01 CHF el 02/12, precio del emisor)'),
    ('dato comprobado en la fuente el 27/11/2026', f'dato comprobado en la fuente el {FES}'),
    ('Comprobado de nuevo en la fuente el 27/11/2026', f'Comprobado de nuevo en la fuente el {FES}'),
    ('Última compra al emisor · 26/11/2026', f'Última compra al emisor · {FES}'),
    ('Lista «All Trades» de la página de operaciones (17:45:29Z) e historial completo del portal (17:43:05Z, igual que el 13/11).',
     f'Lista «All Trades» de la página de operaciones ({H_TRADE}) y de la portada del portal ({H_PORTAL}): desde entonces nadie ha comprado al emisor.'),
    ('Última operación entre accionistas · 26/11/2026', f'Última operación entre accionistas · {FES}'),
    ('Lista «All Trades» de la página de operaciones (17:45:29Z). En 12 meses solo hubo 2 operaciones entre accionistas, de 1 acción cada una.',
     f'Lista «All Trades» de la página de operaciones ({H_TRADE}): no hay ninguna operación entre accionistas posterior. '
     'En los 12 meses hasta el 26/11/2026 solo hubo 2, de 1 acción cada una.'),
    ('"etiqueta": "Salida · 26/11/2026"', f'"etiqueta": "Salida · {FES}"'),
    ('Sin órdenes de compra entre accionistas; la venta más barata pide 67,00 ZCHF', 'Sin órdenes de compra entre accionistas; la venta más barata pide 66,99 ZCHF'),
    ('Libro entre accionistas del portal leído el 26/11/2026 (18:17 UTC, datos que usa el portal): ninguna orden de compra; la orden de venta más barata, 15 acciones a 67,00 ZCHF. Cambia a diario.',
     f'Libro entre accionistas de la página de operaciones leído el {FES} ({HORA("bws-lend-trade")} UTC; «Bid/Ask - / 66.99»): ninguna orden de compra; '
     'la orden de venta más barata, 77 acciones a 66,99 ZCHF. Cambia a diario.'),
    ('"fechaDato": "2026-11-26"', f'"fechaDato": "{FECHA}"'),
    ('"fechaDato": "2026-11-27"', f'"fechaDato": "{FECHA}"'),
    ('1 acción (68,01 CHF a 26/11)', '1 acción (68,01 CHF a 02/12)'),
    # Mismo contenido, con la forma que entiende la ficha («Disponible…»): §9.1 de las condiciones, leído hoy.
    ('"valor": "Sí para comprar al emisor, según las condiciones del portal: admite Suiza y EEE, con tope total de 100.000 € en el EEE"',
     '"valor": "Disponible para comprar al emisor, según las condiciones del portal: admite Suiza y EEE, con tope total de 100.000 € en el EEE"'),
], None, 'Releída hoy; venta más barata entre accionistas: 67,00 → 66,99 ZCHF (77 acciones); sin órdenes de compra; '
         'precio del emisor 68,01 CHF, 286 accionistas y 27.277 LENDS tokenizados, igual que antes; «Acceso desde España»: «Sí…» → «Disponible…» (mismo contenido).')

ACTUALIZACIONES = [refechar_brickwise(s) for s in HOY] + [SWITZERLEND]
RETIRADAS = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {
    'aktionariat': 'No se re-fecha hoy (era opcional): re-fecharla haría pasar por consultada hoy la búsqueda «Aktionariat» en el registro de '
                   'FINMA (transparencia), que como visitante no se puede repetir (finma.ch/en/finma-public/authorised-institutions-individuals-and-products/ '
                   'solo da la portada). Conserva su fecha del 27/11 (vigente). Ojo, visto hoy en shares.aktionariat.com/trade y en la portada: hubo una '
                   'venta entre accionistas el 30/11/2026 (11 DAKS a 6,20 ZCHF), así que su aviso «la última venta, del 21/11/2026, fue de 62 acciones a '
                   '5,00 ZCHF» y el «Último cruce publicado 6,25 CHF (22/09/2026)» ya no son lo último; el libro sigue 5,01 / 6,20 y 368 accionistas.',
    'boss-info': 'No se re-fecha hoy (era opcional, sin tiempo para releer a mano sus observaciones con hora del 26/11). Conserva su fecha del 27/11 '
                 '(vigente). Visto hoy en shares.bossinfo.com/trade: la venta más barata sigue en 8,40 ZCHF pero ahora con 1.103 acciones (antes 103); '
                 'compra 1.000 a 7,30; última operación la del 05/11/2026; precio del emisor 8,502 CHF.',
    'switzerlend · aviso de la recompra': 'Se deja con su fecha («el 27/11/2026 la recompra seguía desactivada y casi sin fondos (0,03 ZCHF)»): '
                 'el estado de la recompra está en cadena (settings() del Brokerbot) y hoy no se pudo leer con leer.mjs (el RPC pide POST); '
                 'el vigía de esta mañana dice que sigue igual.',
    'switzerlend · FINMA (26/11/2026)': 'La métrica «no figura en el registro de autorizados de FINMA (26/11/2026)» conserva su fecha: la búsqueda '
                 'no se puede repetir hoy como visitante.',
}

if __name__ == '__main__':
    comprobar_grupo(globals())
