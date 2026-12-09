# Entrega 2026-12-09 · grupo «suiza»: Boss Info y Switzerlend (portales de Aktionariat). El vigía (12:32 UTC) ve en Boss Info
# una operación nueva entre accionistas (1.000 acciones a 7,30 ZCHF el 07/12/2026) y en Switzerlend una venta más barata nueva
# (5 acciones a 60,00 ZCHF). Confirmado hoy: API pública releída con curl (fuentes/lecturas-curl.json; el libro, igual que el del
# vigía salvo la hora de actualización) y el portal, la página de operaciones, la de compra y las condiciones con leer.mjs
# (fuentes/lecturas-releidas.json). Precio del emisor y recompra desactivada, según el vigía (cadena de bloques, segunVigia).
# Aktionariat (DAKS) NO se re-fecha hoy: el vigía no ve cambio en sus cifras, pero su portal enseña hoy «Last trade • 6 Dec
# 2026, 16:01», una operación que la ficha no recoge (dice que la última venta fue la del 21/11/2026); se queda como estaba
# (vale hasta el 16/12/2026) y se relee a mano en el próximo ciclo.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

H = lambda fid: L[fid]['horaUtc'][11:19] + 'Z'

# ------------------------------------------------------------------ Boss Info
dice('boss-home', 'Last trade • 7 Dec 2026, 10:04', "Tokenized Shares 10'650'100 BOSS", 'Shareholders 154',
     '7 Dec 2026 / 10:04 Secondary Trade 7.30 ZCHF 1\'000 BOSS', 'not subject to prudential supervision')
dice('boss-trade', 'Bid/Ask 7.00 / 8.40', 'Spread 16.67%', '8.40 103 865.2', "7.00 1'000 7'000", 'Buy BOSS at 8.502 CHF')
dice('boss-api-orderbook', '"shares":103')
dice('boss-api-settings', 'Aktuell ist der Ankauf von Aktien aufgrund eines Wartungsfensters deaktiviert.')
dice('boss-api-trades-40', '"whenCreated":"2026-12-07T10:04:59Z","tradedShares":1000,"pricePerShare":{"decimals":1,"value":73')
# La última compra al emisor (PRIMARY) sigue siendo la del 29/06/2026: ninguna posterior en las 40 últimas operaciones.
_t = json.loads(open(os.path.join(AQUI, L['boss-api-trades-40']['archivo']), encoding='utf-8').read())['trades']
assert [x['whenCreated'][:10] for x in _t if x['marketType'] == 'PRIMARY'][0] == '2026-06-29'
assert all(x['whenCreated'][:10] < '2026-06-30' for x in _t if x['marketType'] == 'PRIMARY')
_bids = json.loads(open(os.path.join(AQUI, L['boss-api-orderbook']['archivo']), encoding='utf-8').read())['bids']
assert [(int(b['sharePrice']['big']) / 1e18, b['shares']) for b in _bids] == [(7.0, 1000), (6.9, 1000), (6.8, 1000), (6.7, 1000), (6.6, 1000), (5.0, 5), (3.0, 10)]

BOSS = [
    ('la última operación fue entre accionistas, 1 acción a 8,40 ZCHF el 05/11/2026',
     'la última operación fue entre accionistas, 1.000 acciones a 7,30 ZCHF el 07/12/2026'),
    ('(venta más barata 8,40 ZCHF el 27/11/2026)', '(venta más barata 8,40 ZCHF el 09/12/2026)'),
    ('Número de accionistas publicado · 26/11/2026', 'Número de accionistas publicado · 09/12/2026'),
    ('"valor": "155"', '"valor": "154"'),
    ('Acciones tokenizadas · 26/11/2026', 'Acciones tokenizadas · 09/12/2026'),
    ('"fechaDato": "2026-11-26"', '"fechaDato": "2026-12-09"'),
    ('Portada del portal (17:44:54Z).', f'Portada del portal ({H("boss-home")}).'),
    ('consulta 27/11/2026', 'consulta 09/12/2026'),
    ('Comprobado de nuevo en la fuente el 27/11/2026', 'Comprobado de nuevo en la fuente el 09/12/2026'),
    ('Redacción en castellano del dato comprobado en la fuente el 27/11/2026', 'Redacción en castellano del dato comprobado en la fuente el 09/12/2026'),
    ('(unos 17 ZCHF, precio a 27/11)', '(unos 17 ZCHF, precio a 09/12)'),
    ('"fechaDato": "2026-11-27"', '"fechaDato": "2026-12-09"'),
    ('Salida · 26/11/2026', 'Salida · 09/12/2026'),
    ('Bid/Ask 7.30 / 8.40 · Spread 13.10%', 'Bid/Ask 7.00 / 8.40 · Spread 16.67%'),
    ('Libro de la página de operaciones (17:45:08Z): compra 1.000 acciones a 7,30 (más 5 a 5,00 y 10 a 3,00); venta 103 a 8,40. '
     'Solo ZCHF con monedero propio. Al vender se paga un 1,9 % (pestaña «Sell», 17:47:12Z).',
     f'Libro de la página de operaciones ({H("boss-trade")}) y de la API pública del portal: compra 1.000 acciones a 7,00 (y otras '
     '1.000 a cada precio de 6,90, 6,80, 6,70 y 6,60, más 5 a 5,00 y 10 a 3,00); venta 103 a 8,40. Solo ZCHF con monedero propio. '
     'La comisión del 1,9 % al vender se vio en la pestaña «Sell» el 26/11/2026.'),
    ('Última operación · 26/11/2026', 'Última operación · 09/12/2026'),
    ('"valor": "8,40 ZCHF (1 acción, 05/11/2026)"', '"valor": "7,30 ZCHF (1.000 acciones, 07/12/2026)"'),
    ('"fechaDato": "2026-11-05"', '"fechaDato": "2026-12-07"'),
    ('Portada del portal: «Last trade • 5 Nov 2026, 13:35» (17:44:54Z); historial completo igual que el 13/11. La anterior era del 28/09/2026 (474 acciones a 6,70 ZCHF).',
     f'Portada del portal: «Last trade • 7 Dec 2026, 10:04» ({H("boss-home")}), operación entre accionistas. La anterior era del 05/11/2026 '
     '(1 acción a 8,40 ZCHF). La última compra al emisor sigue siendo la del 29/06/2026 (API pública de operaciones, 40 últimas).'),
]

# ------------------------------------------------------------------ Switzerlend
dice('bws-lend-portal', 'Last trade • 7 Oct 2026, 13:34', "Tokenized Shares 27'277 LENDS", "Total Shares 31'066", 'Shareholders 286',
     '7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 10 LENDS', '25 Aug 2026 / 09:18 Secondary Trade 67.00 ZCHF 1 LENDS')
dice('bws-lend-trade', 'Bid/Ask 50.00 / 60.00', '60.00 5 300', '50.00 5 250', 'Buy LENDS at 68.0105 CHF',
     '7 Oct 2026 / 13:34 Direct Investment 68.01 ZCHF 10 LENDS', '25 Aug 2026 / 09:18 Secondary Trade 67.00 ZCHF 1 LENDS')
dice('bws-lend-invest', 'Price per LENDS 68.01 CHF')
dice('bws-lend-investor-relations', 'weder Anlageberatung noch ein Prospekt')
_lb = json.loads(open(os.path.join(AQUI, L['lend-api-orderbook']['archivo']), encoding='utf-8').read())
assert [(int(b['sharePrice']['big']) / 1e18, b['shares']) for b in _lb['bids']] == [(50.0, 5)]
assert (int(_lb['asks'][0]['sharePrice']['big']) / 1e18, _lb['asks'][0]['shares']) == (60.0, 5)
# Recompra desactivada y fondos del emisor (0,03 ZCHF): según el vigía, en cadena (bloque 26592647), sin cambios.
_v = {c['campo']: c for c in json.load(open(os.path.join(AQUI, 'vigia.json'), encoding='utf-8'))['fichas']['switzerlend']['cifras']}
assert _v['Fondos del emisor para recomprar']['hoy'] == '0,03 ZCHF' and _v['Recompra del emisor (Brokerbot en cadena)']['hoy'] == 'desactivada'

LEND = [
    ('el 27/11/2026 la recompra seguía desactivada y casi sin fondos (0,03 ZCHF)', 'el 09/12/2026 la recompra seguía desactivada y casi sin fondos (0,03 ZCHF)'),
    ('(venta más barata 66,99 ZCHF el 02/12/2026)', '(venta más barata 60,00 ZCHF el 09/12/2026)'),
    ('Portada del portal (09:59:43Z).', f'Portada del portal ({H("bws-lend-portal")}).'),
    ('Lista «All Trades» de la página de operaciones (09:59:57Z) y de la portada del portal (09:59:43Z)',
     f'Lista «All Trades» de la página de operaciones ({H("bws-lend-trade")}) y de la portada del portal ({H("bws-lend-portal")})'),
    ('Lista «All Trades» de la página de operaciones (09:59:57Z): no hay', f'Lista «All Trades» de la página de operaciones ({H("bws-lend-trade")}): no hay'),
    ('"valor": "Sin órdenes de compra entre accionistas; la venta más barata pide 66,99 ZCHF"',
     '"valor": "Mejor compra entre accionistas 50,00 ZCHF (5 acciones); la venta más barata pide 60,00 ZCHF (5 acciones)"'),
    ('Libro entre accionistas de la página de operaciones leído el 02/12/2026 (09:59 UTC; «Bid/Ask - / 66.99»): ninguna orden de compra; la orden de venta más barata, 77 acciones a 66,99 ZCHF. Cambia a diario.',
     f'Libro entre accionistas de la página de operaciones leído el 09/12/2026 ({H("bws-lend-trade")[:5]} UTC; «Bid/Ask 50.00 / 60.00»): una orden de compra, 5 acciones a 50,00 ZCHF; la orden de venta más barata, 5 acciones a 60,00 ZCHF. Cambia a diario.'),
    ('1 acción (68,01 CHF el 02/12, precio del emisor)', '1 acción (68,01 CHF el 09/12, precio del emisor)'),
    ('1 acción (68,01 CHF a 02/12)', '1 acción (68,01 CHF a 09/12)'),
    ('02/12/2026', '09/12/2026'),
    ('"fechaDato": "2026-12-02"', '"fechaDato": "2026-12-09"'),
]

ACTUALIZACIONES = [
    actualizar('boss-info', BOSS, None, 'Última operación 8,40 ZCHF (1 acción, 05/11/2026) → 7,30 ZCHF (1.000 acciones, 07/12/2026); '
               'mejor compra entre accionistas 7,30 → 7,00 ZCHF; accionistas 155 → 154. Precio del emisor (8,50 CHF) y venta más barata (8,40 ZCHF), igual.'),
    actualizar('switzerlend', LEND, None, 'Venta más barata entre accionistas 66,99 → 60,00 ZCHF (5 acciones); aparece una orden de compra (5 acciones a 50,00 ZCHF). '
               'Precio del emisor (68,01 CHF), accionistas (286) y última operación, igual.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
