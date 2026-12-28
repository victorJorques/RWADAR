# Entrega 2026-12-28 · Aktionariat (DAKS) y Stake US Healthcare, releídas hoy.
#   · Aktionariat: la página de compra directa dice hoy que al emisor no le quedan acciones por vender, y en el libro no hay ninguna orden de compra.
#   · Stake: la oferta sigue abierta; se añade cuándo se crean los tokens y la ampliación de su licencia (22/12/2026).
#   python3 rwadar-app/data/verificaciones/2026-12-28-v2/releidas/aktionariat.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

AYER = '27/12/2026'


def refs(a, cambios):
    for etq, c in cambios.items():
        xs = [x for x in a['documentacion']['referencias'] if x['etiqueta'].startswith(etq)]
        assert len(xs) == 1, (a['slug'], etq)
        xs[0].update(c)
    return a


# ---------------------------------------------------------------- Aktionariat
L_NO = 'The brokerbot does not have any shares left to sell.'
dice('akt-invest3', L_NO)
dice('akt-invest2', L_NO)
dice('akt-trade', 'Bid/Ask - / 6.20', '6.20 423', '24h Vol CHF 500.25', '27 Dec 2026 / 14:41 Direct Investment 7.25 ZCHF 69 DAKS 500.25 ZCHF', '26 Dec 2026 / 23:09 Secondary Trade 1.59 ZCHF 2 DAKS 3.17 ZCHF', 'Buy DAKS at 7.25 CHF')
dice('akt-vender', 'Bid/Ask - / 6.20', 'Fee (1.9%)')
dice('akt-home', "Tokenized Shares 800'000 DAKS", "Total Shares 1'800'000")
ACC = re.search(r"Shareholders ([\d']+)", copia('akt-home')).group(1)
dice('akt-api', '"min":500', '"onlyBuySide":true', 'the sell-side of the Brokerbot will remain disabled')
dice('finma-busca', '0 result(s) found')
o = next(x for x in ESC['ofertas'] if x['slug'] == 'aktionariat')
v1 = next(a['texto'] for a in o['avisos'] if a['texto'].startswith('Entre accionistas el precio se ha hundido'))
v2 = next(a['texto'] for a in o['avisos'] if a['texto'].startswith('Al vender a otro accionista'))
t = json.dumps([o, DOC['aktionariat'], TRANS['ofertas']['aktionariat']], ensure_ascii=False)
AGOTADO = f'El {FES} su página de compra dice que al emisor no le quedan acciones por vender.'
akt = actualizar('aktionariat', [
    (v1, f'Entre accionistas el precio se ha hundido frente al del emisor (7,25 CHF): la última venta, el 26/12/2026, fue de 2 acciones a 1,59 ZCHF. El {FES} no había nadie comprando y la venta más barata pedía 6,20 ZCHF: si necesitas vender, puede que no encuentres comprador.'),
    (v2, f'Si vendes a otro accionista pagas una comisión del 1,9 %; al comprar, la página enseña un 0 % ({FES}).'),
    ('empresa suiza de software para tokenizar acciones, vendidas directamente por el emisor a precio fijo. La recompra por el emisor está cerrada: para vender hay que encontrar comprador entre accionistas.',
     f'empresa suiza de software para tokenizar acciones. {AGOTADO} Tampoco recompra: para comprar o vender hay que encontrar a otro accionista.'),
    ('"valor": "7,25 CHF por acción (fijo)"', '"valor": "7,25 CHF por acción (fijo); hoy, sin acciones por vender"'),
] + [(f'{p}{AYER}', f'{p}{FES}') for p in ('Precio del emisor · ', 'no figura en el registro de autorizados de FINMA (', 'Portada del portal, ', 'Número de accionistas publicado · ', 'Acciones tokenizadas · ', '0 resultados el ',
     'Última compra al emisor · ', 'Última operación entre accionistas · ', 'Libro entre accionistas · ', 'consulta ', 'Comprobado de nuevo en la fuente el ') if f'{p}{AYER}' in t],
    nota='La compra directa al emisor dice hoy que no le quedan acciones; en el libro no hay compradores y la venta más barata está a 6,20 ZCHF; comisión de venta del 1,9 % confirmada.')
akt['oferta']['avisos'].insert(1, aviso(f'{AGOTADO} Su página de operaciones todavía anuncia la compra directa a 7,25 CHF: compruébalo allí antes de enviar dinero.'))
refs(akt, {
    'Número de accionistas publicado': {'valor': ACC.replace("'", '.'), 'fechaDato': FECHA},
    'Acciones tokenizadas': {'fechaDato': FECHA},
    'Última compra al emisor': {'valor': '7,25 ZCHF (69 acciones, 27/12/2026)', 'fechaDato': '2026-12-27', 'alcance': 'Lista «All Trades» de la página de operaciones: «Direct Investment» de 69 acciones por 500,25 ZCHF a las 14:41.'},
    'Última operación entre accionistas': {'alcance': 'Lista «All Trades» del portal, a las 23:09: 2 acciones por 3,17 ZCHF en total. El mismo día hubo otras a 5,01, 5,00, 4,50 y 2,00 ZCHF. No es el precio del emisor (7,25 CHF).'},
    'Libro entre accionistas': {'valor': 'Sin órdenes de compra; mejor venta, 6,20 ZCHF (423 acciones)', 'fechaDato': FECHA, 'alcance': 'Libro de órdenes de la página de operaciones: «Bid/Ask - / 6.20». Los 500,25 CHF negociados en 24 horas son una compra al emisor, no entre accionistas. Se liquida en ZCHF con monedero propio; las órdenes pueden retirarse.'},
    'Comisiones': {'valor': 'Al comprar, 0 %; al vender, 1,9 %', 'fechaDato': FECHA, 'alcance': 'Resumen de la orden en la página de operaciones: «Fee (0%)» al comprar y «Fee (1.9%)» al vender.'}})
akt['documentacion']['referencias'].insert(0, ref(f'Compra al emisor · consulta {FES}', 'Hoy no le quedan acciones por vender', 'akt-invest3', FECHA, f'Página de compra directa: «{L_NO}». No dice si habrá más.'))
queda = [m for m in re.findall(r'[^"]*27/12/2026[^"]*', json.dumps([akt['oferta'], akt['documentacion'], akt['transparencia']], ensure_ascii=False))]
assert all('69 acciones' in q for q in queda), queda

# ---------------------------------------------------------------- Stake US Healthcare
dice('stake-oferta', 'now open', 'It isn’t available to US persons, meaning US citizens, green card holders and US residents.')
dice('stake-wp', '28 February 2027', 'On 22 December 2026, VARA authorised SRWA to carry out Category 1 VA Issuance', 'Fund V will hold the money uninvested until the Tokens are minted', 'which is expected in March 2027')
dice('stake-vara', 'Status: Active', 'Category 1 VA Issuance', 'Restricted to the issuance of Asset-Referenced Virtual Assets (ARVAs) backed by real estate assets.')
dice('stake-salida', 'there is currently no way to sell your tokens or cash them in early')
dice('stake-wp', 'A one-off fee of 1.5% of the amount you invest', '0.50% a year taken from your payments')
S = 'stake-us-healthcare-assets-stk-gfh-hcf5'
stk = actualizar(S, [
    (f'consulta {AYER}', f'consulta {FES}'),
    ('lo que reparta el fondo, menos gastos, llega cada mes en dírhams; el primer pago se espera en abril de 2027.',
     'lo que reparta el fondo, menos gastos, llega cada mes en dírhams. Los tokens todavía no existen: se crean cuando cierre la oferta, según el folleto en marzo de 2027, y hasta entonces el dinero no se invierte; el primer pago se espera en abril de 2027.')],
    nota='Sigue abierta. Se añade que los tokens se crean tras el cierre (marzo de 2027, según el folleto) y que VARA amplió su licencia el 22/12/2026.', cierre='2027-02-28')
stk['oferta']['avisos'].insert(3, aviso('Los tokens aún no se han creado: el folleto lo prevé para marzo de 2027, y hasta entonces tu dinero espera sin invertirse.'))
refs(stk, {'Licencia del emisor': {'alcance': 'Registro público de VARA (Dubái): licencia del 09/11/2026 para intermediar y emitir tokens respaldados por inmuebles, también a minoristas; el folleto dice que VARA autorizó la emisión el 22/12/2026. No avala la inversión.'}})
ACTUALIZACIONES = [akt, stk]

if __name__ == '__main__': comprobar_grupo(globals())
