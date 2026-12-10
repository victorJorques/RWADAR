# Entrega 2026-12-10 · grupo «suiza»: Boss Info y Switzerlend (portales de Aktionariat). El vigía (09:31 UTC) no ve cambios en
# ninguna de sus cifras (en Boss Info marca «cambia» la última operación solo por la forma de escribir 1.000). Releídos hoy con
# leer.mjs el portal, la página de operaciones, la de compra y las condiciones (fuentes/lecturas-releidas-suiza.json): dicen lo
# mismo que ayer. La API pública del portal (libro de órdenes, operaciones y configuración) la leyó el vigía a las 09:31 UTC
# (petición normal, HTTP 200; copias en vigia-crudo/, segunVigia); al releerla con curl a las 09:38 UTC respondió 403 («Vercel
# Security Checkpoint»): no se eludió ni se reintentó, y esas lecturas quedan apuntadas como no válidas. Precio del emisor y
# recompra desactivada, según el vigía (cadena de bloques, segunVigia).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

H = lambda fid: L[fid]['horaUtc'][11:19] + 'Z'
VIGIA = json.load(open(os.path.join(AQUI, 'vigia.json'), encoding='utf-8'))


def del_vigia(url, cuerpo=None):
    """Copia en bruto (JSON) que guardó hoy el vigía de una API pública, con HTTP 200."""
    f = next(x for x in VIGIA['fuentes'] if x['url'] == url and (cuerpo is None or x.get('cuerpo') == cuerpo))
    assert f['http'] == 200 and f['horaUtc'].startswith(FECHA), url
    return json.loads(open(os.path.join(AQUI, 'vigia-crudo', f['sha256'] + '.bin'), encoding='utf-8').read())


precio = lambda b: int(b['sharePrice']['big']) / 1e18
cifras = lambda slug: {c['campo']: c for c in VIGIA['fichas'][slug]['cifras']}

# ------------------------------------------------------------------ Boss Info (sin cambios desde ayer)
dice('boss-home', 'Last trade • 7 Dec 2026, 10:04', "Tokenized Shares 10'650'100 BOSS", 'Shareholders 154',
     '7 Dec 2026 / 10:04 Secondary Trade 7.30 ZCHF 1\'000 BOSS', 'not subject to prudential supervision')
dice('boss-trade', 'Bid/Ask 7.00 / 8.40', 'Spread 16.67%', '8.40 103 865.2', "7.00 1'000 7'000", 'Buy BOSS at 8.502 CHF')
_b = del_vigia('https://shares.bossinfo.com/api/secondarymarkets/getOrderBook')
assert [(precio(b), b['shares']) for b in _b['bids']] == [(7.0, 1000), (6.9, 1000), (6.8, 1000), (6.7, 1000), (6.6, 1000), (5.0, 5), (3.0, 10)]
assert (precio(_b['asks'][0]), _b['asks'][0]['shares']) == (8.4, 103)
assert 'Aktuell ist der Ankauf von Aktien aufgrund eines Wartungsfensters deaktiviert.' in json.dumps(
    del_vigia('https://shares.bossinfo.com/api/brokerbotsettings?ticker=BOSS'), ensure_ascii=False)
_t = del_vigia('https://shares.bossinfo.com/api/secondarymarkets/getTrades')['trades']
assert (_t[0]['whenCreated'], _t[0]['tradedShares'], _t[0]['pricePerShare']['value']) == ('2026-12-07T10:04:59Z', 1000, 73)
# Ninguna compra al emisor desde el 29/06/2026: las diez últimas operaciones de la página de hoy son entre accionistas.
assert 'Direct Investment' not in copia('boss-trade').split('All Trades')[1].split('Page 1 of')[0]
_v = cifras('boss-info')
assert _v['Precio del emisor (Brokerbot en cadena)']['hoy'] == '8,50 CHF' and _v['Recompra del emisor (Brokerbot en cadena)']['hoy'] == 'desactivada'
assert _v['Mínimo en cripto (2 acciones al precio del emisor)']['hoy'] == 'unos 17 ZCHF' and _v['Mínimo por transferencia bancaria']['hoy'] == '100 CHF'

BOSS = [
    ('Portada del portal (12:39:28Z).', f'Portada del portal ({H("boss-home")}).'),
    ('«Last trade • 7 Dec 2026, 10:04» (12:39:28Z)', f'«Last trade • 7 Dec 2026, 10:04» ({H("boss-home")})'),
    ('Libro de la página de operaciones (12:39:42Z) y de la API pública del portal',
     f'Libro de la página de operaciones ({H("boss-trade")}) y de la API pública del portal'),
    ('(API pública de operaciones, 40 últimas)', '(página de operaciones del portal: ninguna operación nueva desde la del 07/12/2026)'),
    ('precio a 09/12)', 'precio a 10/12)'),
    ('09/12/2026', FES),
    ('"fechaDato": "2026-12-09"', f'"fechaDato": "{FECHA}"'),
]

# ------------------------------------------------------------------ Switzerlend (sin cambios desde ayer)
dice('bws-lend-portal', 'Last trade • 7 Oct 2026, 13:34', "Tokenized Shares 27'277 LENDS", "Total Shares 31'066", 'Shareholders 286',
     '7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 10 LENDS', '25 Aug 2026 / 09:18 Secondary Trade 67.00 ZCHF 1 LENDS')
dice('bws-lend-trade', 'Bid/Ask 50.00 / 60.00', '60.00 5 300', '50.00 5 250', 'Buy LENDS at 68.0105 CHF',
     '7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 10 LENDS', '25 Aug 2026 / 09:18 Secondary Trade 67.00 ZCHF 1 LENDS')
dice('bws-lend-invest', 'Price per LENDS 68.01 CHF')
dice('bws-lend-investor-relations', 'weder Anlageberatung noch ein Prospekt')
_lb = del_vigia('https://shares.lend.ch/api/secondarymarkets/getOrderBook')
assert [(precio(b), b['shares']) for b in _lb['bids']] == [(50.0, 5)]
assert (precio(_lb['asks'][0]), _lb['asks'][0]['shares']) == (60.0, 5)
_v = cifras('switzerlend')
assert _v['Fondos del emisor para recomprar']['hoy'] == '0,03 ZCHF' and _v['Recompra del emisor (Brokerbot en cadena)']['hoy'] == 'desactivada'
assert _v['Precio del emisor (Brokerbot en cadena)']['hoy'] == '68,01 CHF'
# El acuerdo de los titulares del token: mismo PDF que ayer (SHA-256 del vigía de ayer y de hoy).
_pdf = 'https://storage.googleapis.com/aktionariat/public/40880/100926f2-49f5-4958-ace3-ecaabeef4526/LENDS_TOKEN_Agreement.pdf'
_ayer = next(x for x in json.load(open(os.path.join(AQUI, '..', '2026-12-09-v2', 'vigia.json'), encoding='utf-8'))['fuentes'] if x['url'] == _pdf)
assert next(x for x in VIGIA['fuentes'] if x['url'] == _pdf)['sha256'] == _ayer['sha256']

LEND = [
    ('Portada del portal (12:39:52Z).', f'Portada del portal ({H("bws-lend-portal")}).'),
    ('Lista «All Trades» de la página de operaciones (12:40:06Z) y de la portada del portal (12:39:52Z)',
     f'Lista «All Trades» de la página de operaciones ({H("bws-lend-trade")}) y de la portada del portal ({H("bws-lend-portal")})'),
    ('Lista «All Trades» de la página de operaciones (12:40:06Z): no hay', f'Lista «All Trades» de la página de operaciones ({H("bws-lend-trade")}): no hay'),
    ('leído el 09/12/2026 (12:40 UTC;', f'leído el {FES} ({H("bws-lend-trade")[:5]} UTC;'),
    ('1 acción (68,01 CHF el 09/12, precio del emisor)', '1 acción (68,01 CHF el 10/12, precio del emisor)'),
    ('1 acción (68,01 CHF a 09/12)', '1 acción (68,01 CHF a 10/12)'),
    ('09/12/2026', FES),
    ('"fechaDato": "2026-12-09"', f'"fechaDato": "{FECHA}"'),
]


def sin_ayer(r):
    queda = json.dumps({k: r[k] for k in ('oferta', 'documentacion', 'transparencia')}, ensure_ascii=False)
    assert '09/12' not in queda and '2026-12-09' not in queda and not re.search(r'12:(39|40)', queda), (r['slug'], 'queda algo de ayer')
    return r


ACTUALIZACIONES = [
    sin_ayer(actualizar('boss-info', BOSS, None, 'Releída hoy; mismas cifras que ayer: precio del emisor 8,50 CHF, venta más barata 8,40 ZCHF (103 acciones), '
                        'mejor compra 7,00 ZCHF, última operación 7,30 ZCHF (1.000 acciones, 07/12/2026) y 154 accionistas.')),
    sin_ayer(actualizar('switzerlend', LEND, None, 'Releída hoy; mismas cifras que ayer: precio del emisor 68,01 CHF, venta más barata 60,00 ZCHF (5 acciones), '
                        'mejor compra 50,00 ZCHF (5 acciones) y 286 accionistas.')),
]

if __name__ == '__main__': comprobar_grupo(globals())
