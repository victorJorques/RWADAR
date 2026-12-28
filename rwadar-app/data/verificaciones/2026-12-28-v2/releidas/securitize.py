# Entrega 2026-12-28 · los seis fondos de Securitize ya publicados: enlace directo nuevo (los viejos redirigen) y condiciones releídas hoy en su página
# (texto visible y, para la letra pequeña plegada, el HTML). El patrimonio no se pone al día: las páginas lo fechan en noviembre.
#   python3 rwadar-app/data/verificaciones/2026-12-28-v2/releidas/securitize.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

F = 'https://securitize.io/funds/'
URLS = {'securitize-acred': ('https://securitize.io/primary-market/apollo-diversified-credit-securitize-fund', F + 'apollo-diversified-credit'),
        'securitize-buidl': ('https://securitize.io/blackrock/buidl', F + 'blackrock-buidl'),
        'securitize-hinc': ('https://securitize.io/hinc', F + 'hinc'),
        'securitize-hlscope': ('https://securitize.io/primary-market/hl-scope', F + 'hamilton-lane-scope'),
        'securitize-stac': ('https://securitize.io/primary-market/Securitize-BNY-CLO-Fund', F + 'bny-clo-fund'),
        'securitize-vbill': ('https://securitize.io/primary-market/vaneck-vbill', F + 'vaneck-vbill')}
for v, n in URLS.values():
    assert leida_hoy(n), n


def rel(slug, cambios=(), nota='', refs=None):
    v = next(o for o in ESC['ofertas'] if o['slug'] == slug)['verificadaEl']
    f = f'{v[8:]}/{v[5:7]}/{v[:4]}'
    t = json.dumps([next(o for o in ESC['ofertas'] if o['slug'] == slug), DOC[slug], TRANS['ofertas'][slug]], ensure_ascii=False)
    pares = [URLS[slug]] + [(a, b) for a, b in ((f'consulta {f}', f'consulta {FES}'), (f'Página de BUIDL el {f}', f'Página de BUIDL el {FES}'), (f'Blog de Injective consultado el {f}', f'Blog de Injective consultado el {FES}')) if a in t]
    a = actualizar(slug, list(cambios) + pares, nota='Enlace directo nuevo de Securitize; ' + nota)
    for x in a['documentacion']['referencias']:
        if x['etiqueta'].startswith('Estado de la oferta'): x['fechaDato'] = FECHA
    for etq, c in (refs or {}).items():
        xs = [x for x in a['documentacion']['referencias'] if x['etiqueta'].startswith(etq)]
        assert len(xs) == 1, (slug, etq)
        xs[0].update(c)
    return a


# Citas de las referencias que hoy siguen en la página, comprobadas una a una.
dice('acred', 'Minimum Investment $50,000', 'Expense Ratio: 0.72%', 'Withholding Tax Impact: 0.50%', 'Underlying Fund Expenses: 3.34%', '01/29/2027', 'Aptos Avalanche Ethereum Ink Polygon Sei Solana')
dice('buidl', 'The fund details are available to eligible investors', 'Target NAV¹ $1.00')
dice('hinc', 'Minimum Investment $100,000', 'Management Fee: 0.50%', 'Total Expense Ratio: 0.60%', 'Investor Qualification: AI and QP')
dice('hinc-html', 'Not available to US individuals, trusts, and estates at this time.', 'T+2, T+3, or longer basis')
dice('hlscope', 'Minimum Investment $10,000', 'Expense Ratio: 2.00%', 'Underlying Fund Expenses: 2.51%', '01/29/2027')
dice('hlscope-html', 'Redemptions via a liquidity pool are available at GP discretion and may be disabled for any or no reason.')
dice('stac', 'Minimum Investment $100,000', 'Expense Ratio: 0.40%', 'Hold Period: 1 Day', 'AUM $322.33M')
dice('stac-html', 'It is expected that CLO liquidations will generally be facilitated on a T+2 or T+3 timing, however, there can be no guarantee of such timing.', 'Data as of 11/30/26')
dice('vbill', 'Total Unitary Fee: 0.2%', 'Avalanche $100K MIN. INVESTMENT', 'Ethereum $1M MIN. INVESTMENT', 'Solana $100K MIN. INVESTMENT', 'BNB Chain $100K MIN. INVESTMENT')
dice('vbill-html', 'Tokens cannot be transferred or redeemed until 72 hours after issuance.', 'Liquidity via a smart contract swap is potentially available through 3rd party providers. Redemptions directly through the fund are available on a daily basis.')

ACTUALIZACIONES = [rel('securitize-acred', nota='mínimo, gastos y recompra trimestral, iguales.')]

bu = rel('securitize-buidl', nota='sigue enseñando los detalles solo a inversores admitidos; lo leído el 16/12/2026 conserva esa fecha.')
for x in bu['documentacion']['referencias']:
    if 'consulta 16/12/2026' in x['etiqueta']: x['fechaConsulta'] = '2026-12-16'
ACTUALIZACIONES.append(bu)
ACTUALIZACIONES.append(rel('securitize-hinc', nota='mínimo, comisiones y público, iguales.'))
ACTUALIZACIONES.append(rel('securitize-hlscope', [
    ('solo en Ethereum y en RLUSD, y se puede agotar.', 'solo en Ethereum y en RLUSD, y el gestor puede cerrarlo sin dar motivos.')],
    'el reembolso inmediato lo puede cerrar el gestor cuando quiera; lo demás, igual.'))
ACTUALIZACIONES.append(rel('securitize-stac', [
    ('El reembolso es diario según Securitize, pero si muchos salen a la vez y hay que vender CLO puede tardar más.',
     'Se puede pedir el reembolso cada día, pero vender los CLO suele tardar dos o tres días y Securitize no asegura ese plazo; el reembolso inmediato depende del gestor.'),
    ('Admite reembolsos cada día, tras uno de permanencia, y tiene un fondo de liquidez para reembolsos bajo demanda.',
     'Se puede pedir el reembolso cada día; vender los CLO suele llevar dos o tres días, sin asegurarlo, y el reembolso inmediato por su fondo de liquidez depende del gestor. Los tokens se pueden enviar a otros inversores admitidos un día después de recibirlos, que no es lo mismo que cobrar.'),
    ('"valor": "Diario, tras un día de permanencia"', '"valor": "Se pide cada día; cobrar suele tardar dos o tres días, sin asegurarlo"')],
    'vender los CLO suele tardar dos o tres días y no está asegurado; lo demás, igual.',
    {'Patrimonio': {'fechaDato': '2026-11-30', 'alcance': 'Ficha de Securitize: «AUM $322.33M», con datos del 30/11/2026 según su nota.'},
     'Reembolso': {'alcance': 'Ficha de Securitize: «Redemptions Frequency: Daily», «Liquidity Pool: On-Demand». Nota: «It is expected that CLO liquidations will generally be facilitated on a T+2 or T+3 timing, however, there can be no guarantee of such timing.»'}}))
ACTUALIZACIONES.append(rel('securitize-vbill', [
    ('Inmediato según Securitize, hasta las 14:00 de Nueva York y tras 3 días de permanencia', 'Cada día, tras 3 días de permanencia; el inmediato depende de terceros'),
    ('Inmediato según Securitize, tras 3 días de permanencia', 'Cada día, tras 3 días de permanencia; el inmediato depende de terceros'),
    ('"salidaCorta": "Reembolso inmediato tras 3 días"', '"salidaCorta": "Reembolso diario tras 3 días"')],
    'mínimos por red y gasto, iguales; el reembolso con el fondo es diario y el inmediato pasa por terceros.',
    {'Reembolso': {'alcance': 'Ficha de Securitize: «Redemptions directly through the fund are available on a daily basis», «Tokens cannot be transferred or redeemed until 72 hours after issuance.», «Deadline: 2:00pm ET».'}}))

if __name__ == '__main__': comprobar_grupo(globals())
