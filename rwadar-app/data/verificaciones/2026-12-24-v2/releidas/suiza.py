# Entrega 2026-12-24 · grupo «suiza»: Boss Info y Switzerlend (portales de Aktionariat; vencían el 26/12). Releídos hoy con leer.mjs el portal,
# la página de operaciones, la de compra, las condiciones y la página de inversores (fuentes/lecturas-releidas-suiza.json); el libro, las
# operaciones y la configuración, en la API pública que leyó el vigía (vigia.json, HTTP 200). Cambian el libro y las últimas operaciones de los dos.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

H = lambda fid: L[fid]['horaUtc'][11:19] + 'Z'
VIGIA = json.load(open(os.path.join(AQUI, 'vigia.json'), encoding='utf-8'))


def del_vigia(url):
    f = next(x for x in VIGIA['fuentes'] if x['url'] == url)
    assert f['http'] == 200 and f['horaUtc'].startswith(FECHA), url
    return json.loads(open(os.path.join(AQUI, 'vigia-crudo', f['sha256'] + '.bin'), encoding='utf-8').read())


precio = lambda b: int(b['sharePrice']['big']) / 1e18
cifras = lambda slug: {c['campo']: c for c in VIGIA['fichas'][slug]['cifras']}

# ------------------------------------------------------------------ Boss Info
dice('boss-shares', 'Last trade • 14 Dec 2026, 08:53', "Tokenized Shares 10'650'100 BOSS", 'Shareholders 152', 'not subject to prudential supervision')
dice('boss-trade', 'Bid/Ask 6.70 / 8.29', 'Spread 19.18%', '8.29 104 862.16', '6.70 14 93.8', "6.60 1'000 6'600", 'Buy BOSS at 8.502 CHF',
     "14 Dec 2026 / 08:53 Secondary Trade 6.70 ZCHF 986 BOSS", "7 Dec 2026 / 10:04 Secondary Trade 7.30 ZCHF 1'000 BOSS")
_b = del_vigia('https://shares.bossinfo.com/api/secondarymarkets/getOrderBook')
assert [(precio(b), b['shares']) for b in _b['bids']] == [(6.7, 14), (6.6, 1000), (5.0, 5), (3.0, 10)]
assert [(precio(a), a['shares']) for a in _b['asks'][:2]] == [(8.29, 104), (8.3, 86)]
assert 'Aktuell ist der Ankauf von Aktien aufgrund eines Wartungsfensters deaktiviert.' in json.dumps(
    del_vigia('https://shares.bossinfo.com/api/brokerbotsettings?ticker=BOSS'), ensure_ascii=False)
_t = del_vigia('https://shares.bossinfo.com/api/secondarymarkets/getTrades')['trades']
assert (_t[0]['whenCreated'][:10], _t[0]['tradedShares'], _t[0]['pricePerShare']['value']) == ('2026-12-14', 986, 67)
assert 'Direct Investment' not in copia('boss-trade').split('All Trades')[1].split('Page 1 of')[0]   # nadie compra al emisor desde el 29/06
_v = cifras('boss-info')
assert _v['Precio del emisor (Brokerbot en cadena)']['hoy'] == '8,50 CHF' and _v['Recompra del emisor (Brokerbot en cadena)']['hoy'] == 'desactivada'
assert _v['Mínimo en cripto (2 acciones al precio del emisor)']['hoy'] == 'unos 17 ZCHF' and _v['Mínimo por transferencia bancaria']['hoy'] == '100 CHF'

BOSS = [
    ('la última operación fue entre accionistas, 1.000 acciones a 7,30 ZCHF el 07/12/2026.', 'la última operación fue entre accionistas, 986 acciones a 6,70 ZCHF el 14/12/2026.'),
    ('venta más barata 8,40 ZCHF el 11/12/2026', 'venta más barata 8,29 ZCHF el 24/12/2026'),
    ('Portada del portal (09:09:36Z).', f'Portada del portal ({H("boss-shares")}).'),
    ('Bid/Ask 7.00 / 8.40 · Spread 16.67%', 'Bid/Ask 6.70 / 8.29 · Spread 19.18%'),
    ('Libro de la página de operaciones (09:09:55Z) y de la API pública del portal: compra 1.000 acciones a 7,00 (y otras 1.000 a cada precio de 6,90, 6,80, 6,70 y 6,60, más 5 a 5,00 y 10 a 3,00); venta 103 a 8,40.',
     f'Libro de la página de operaciones ({H("boss-trade")}) y de la API pública del portal: compra 14 acciones a 6,70 (y otras 1.000 a 6,60, más 5 a 5,00 y 10 a 3,00); venta 104 a 8,29 y 86 a 8,30.'),
    ('7,30 ZCHF (1.000 acciones, 07/12/2026)', '6,70 ZCHF (986 acciones, 14/12/2026)'),
    ('"fechaDato": "2026-12-07"', '"fechaDato": "2026-12-14"'),
    ('Portada del portal: «Last trade • 7 Dec 2026, 10:04» (09:09:36Z), operación entre accionistas. La anterior era del 05/11/2026 (1 acción a 8,40 ZCHF). La última compra al emisor sigue siendo la del 29/06/2026 (página de operaciones del portal: ninguna operación nueva desde la del 07/12/2026).',
     f'Portada del portal: «Last trade • 14 Dec 2026, 08:53» ({H("boss-shares")}), operación entre accionistas. Entre el 13 y el 14/12/2026 hubo cuatro, a la baja: de 7,00 a 6,70 ZCHF. La última compra al emisor sigue siendo la del 29/06/2026 (página de operaciones del portal: todas las posteriores son entre accionistas).'),
    ('"valor": "154"', '"valor": "152"'),
    ('precio a 11/12)', 'precio a 24/12)'),
    ('11/12/2026', FES),
    ('"fechaDato": "2026-12-11"', f'"fechaDato": "{FECHA}"'),
]

# ------------------------------------------------------------------ Switzerlend
dice('bws-lend-portal', 'Last trade • 21 Dec 2026, 02:50', "Tokenized Shares 27'277 LENDS", "Total Shares 31'066", 'Shareholders 286',
     '21 Dec 2026 / 02:50 Secondary Trade 50.00 ZCHF 4 LENDS', '20 Dec 2026 / 19:53 Secondary Trade 50.00 ZCHF 1 LENDS')
dice('bws-lend-trade', 'Bid/Ask - / 60.00', '60.00 10 600', 'Buy LENDS at 68.0105 CHF', '21 Dec 2026 / 02:50 Secondary Trade 50.00 ZCHF 4 LENDS',
     '7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 10 LENDS', '25 Aug 2026 / 09:18 Secondary Trade 67.00 ZCHF 1 LENDS')
dice('bws-lend-invest', 'Price per LENDS 68.01 CHF')
dice('bws-lend-investor-relations', 'weder Anlageberatung noch ein Prospekt')
_lb = del_vigia('https://shares.lend.ch/api/secondarymarkets/getOrderBook')
assert not _lb['bids'] and (precio(_lb['asks'][0]), _lb['asks'][0]['shares']) == (60.0, 10)
_v = cifras('switzerlend')
assert _v['Fondos del emisor para recomprar']['hoy'] == '0,03 ZCHF' and _v['Recompra del emisor (Brokerbot en cadena)']['hoy'] == 'desactivada'
assert _v['Precio del emisor (Brokerbot en cadena)']['hoy'] == '68,01 CHF'
_pdf = 'https://storage.googleapis.com/aktionariat/public/40880/100926f2-49f5-4958-ace3-ecaabeef4526/LENDS_TOKEN_Agreement.pdf'
_antes = next(x for x in json.load(open(os.path.join(AQUI, '..', '2026-12-11-v2', 'vigia.json'), encoding='utf-8'))['fuentes'] if x['url'] == _pdf)
assert next(x for x in VIGIA['fuentes'] if x['url'] == _pdf)['sha256'] == _antes['sha256']   # mismo acuerdo que el 11/12

LEND = [
    ('Portada del portal (09:10:55Z).', f'Portada del portal ({H("bws-lend-portal")}).'),
    ('Lista «All Trades» de la página de operaciones (09:11:09Z) y de la portada del portal (09:10:55Z)',
     f'Lista «All Trades» de la página de operaciones ({H("bws-lend-trade")}) y de la portada del portal ({H("bws-lend-portal")})'),
    ('67,00 ZCHF (1 acción, 25/08/2026)', '50,00 ZCHF (4 acciones, 21/12/2026)'),
    ('"fechaDato": "2026-08-25"', '"fechaDato": "2026-12-21"'),
    ('Lista «All Trades» de la página de operaciones (09:11:09Z): no hay ninguna operación entre accionistas posterior. En los 12 meses hasta el 26/11/2026 solo hubo 2, de 1 acción cada una.',
     f'Lista «All Trades» de la página de operaciones ({H("bws-lend-trade")}): la anterior fue el 20/12/2026 (1 acción a 50,00 ZCHF). En los 12 meses hasta el 26/11/2026 solo hubo 2, de 1 acción cada una.'),
    ('Mejor compra entre accionistas 50,00 ZCHF (5 acciones); la venta más barata pide 60,00 ZCHF (5 acciones)',
     'Hoy no hay ninguna oferta de compra entre accionistas; la venta más barata pide 60,00 ZCHF (10 acciones)'),
    ('leído el 11/12/2026 (09:11 UTC; «Bid/Ask 50.00 / 60.00»): una orden de compra, 5 acciones a 50,00 ZCHF; la orden de venta más barata, 5 acciones a 60,00 ZCHF.',
     f'leído el {FES} ({H("bws-lend-trade")[:5]} UTC; «Bid/Ask - / 60.00»): ninguna orden de compra; la venta más barata, 10 acciones a 60,00 ZCHF.'),
    ('con muy poca demanda.', 'con muy poca demanda: hoy no hay ninguna oferta de compra.'),
    ('1 acción (68,01 CHF el 11/12, precio del emisor)', '1 acción (68,01 CHF el 24/12, precio del emisor)'),
    ('1 acción (68,01 CHF a 11/12)', '1 acción (68,01 CHF a 24/12)'),
    ('11/12/2026', FES),
    ('"fechaDato": "2026-12-11"', f'"fechaDato": "{FECHA}"'),
]


def sin_antes(r):
    queda = json.dumps({k: r[k] for k in ('oferta', 'documentacion', 'transparencia')}, ensure_ascii=False)
    assert '11/12' not in queda and '2026-12-11' not in queda and not re.search(r'09:(09:36|09:55|10:55|11:09)Z|\(09:11 UTC', queda), (r['slug'], 'queda algo del 11/12')
    return r


ACTUALIZACIONES = [
    sin_antes(actualizar('boss-info', BOSS, None, 'Releída hoy: última operación 7,30 → 6,70 ZCHF (986 acciones, 14/12/2026); venta más barata 8,40 → 8,29 ZCHF (104 acciones); '
                         'mejor compra 7,00 → 6,70 ZCHF (14 acciones). Precio del emisor, 8,50 CHF, igual.')),
    sin_antes(actualizar('switzerlend', LEND, None, 'Releída hoy: dos operaciones entre accionistas a 50,00 ZCHF (20 y 21/12/2026) y ninguna oferta de compra en el libro (el 11/12 había una, '
                         '5 acciones a 50,00). Venta más barata 60,00 ZCHF (10 acciones) y precio del emisor 68,01 CHF, igual.')),
]

if __name__ == '__main__': comprobar_grupo(globals())
