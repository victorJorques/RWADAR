# Entrega 2026-12-27 · las fichas que vencen entre el 31/12 y el 04/01 y que hoy se dejan leer enteras, y las que pide el documento del 27/12
# (Aktionariat, IROXX, Mitsui). MMLTI1 no está aquí: su página dice hoy «Placement status Closed» y se retira (montar-altas.py).
# No se re-fechan USTNT (EX.IO) ni Taikang (EX.IO y OSL): EX.IO bloquea hoy por región y no se elude; valen hasta el 31/12.
#   python3 rwadar-app/data/verificaciones/2026-12-27-v2/releidas/vencen.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

pub = lambda s: next(o for o in ESC['ofertas'] if o['slug'] == s)


def consulta(slug):
    """Los textos que dicen cuándo se consultó la fuente (no las fechas del dato) pasan a hoy."""
    v = pub(slug)['verificadaEl']
    f = f'{v[8:]}/{v[5:7]}/{v[:4]}'
    t = json.dumps([pub(slug), DOC[slug], TRANS['ofertas'][slug]], ensure_ascii=False)
    pares = [(p.format(f), p.format(FES)) for p in ('consulta {}', 'de nuevo en la fuente el {}', 'consultada el {}', 'consultado el {}', 'consultadas el {}',
                                                    'observada en la web el {}')]
    pares += [(f'"fechaDato": "{v}"', f'"fechaDato": "{FECHA}"')]
    return [(a, b) for a, b in pares if a in t]


def r(slug, cambios=(), nota='Releída hoy: sin cambios.', **kw):
    return actualizar(slug, list(cambios) + [c for c in consulta(slug)], nota=nota, **kw)


def con_refs(a, cambios):
    """Cambia referencias por etiqueta: {etiqueta (principio): {campo: valor}}."""
    for etq, c in cambios.items():
        xs = [x for x in a['documentacion']['referencias'] if x['etiqueta'].startswith(etq)]
        assert len(xs) == 1, (a['slug'], etq, len(xs))
        xs[0].update(c)
    return a


ACTUALIZACIONES = [r(s) for s in (
    'blackrock-hkd-digital-liquidity', 'franklin-onchain-euro-liquidity', 'hashkey-grbenji', 'hsbc-hkd-money-fund-class-sd', 'hwk-1365-zukunftsanleihe',
    'prosegur-digital-gold', 'robinhood-classic-stock-tokens', 'schindlersx-silverbits-slvr', 'securitize-hinc', 'finexity-bono-2026-2030-serie-b',
    'groma-real-estate-trust', *[s for s in ESC_SLUGS if s.startswith('tokinvest')])]
u_hwk = 'https://www.hwk1365.de/anleihe/'
for x in ('Bis zu EUR 1.365.000', 'EUR 1.000, kein Agio', '8,0 % p. a., fest', '01.11.2026 bis 31.10.2031, keine ordentliche Kündigung', '100 % am Laufzeitende'):
    assert x in copia_url(u_hwk), x

# ---------------------------------------------------------------- cifras del día
c = copia_url('https://www.franklintempleton.com/investments/options/money-market-funds/products/29386/SINGLCLASS/franklin-on-chain-u-s-government-money-fund')
assert '$1.0000 As of 12/24/2026' in c and 'Net Expense Ratio5 0.15%' in c and 'As of 11/30/2026 (Updated Monthly) $1.38 billion' in c
ACTUALIZACIONES.append(r('franklin-fobxx-benji-us', [('1,0000 USD (18/12/2026)', '1,0000 USD (24/12/2026)'), ('$1.0000 As of 12/18/2026', '$1.0000 As of 12/24/2026'),
                                                    ('"fechaDato": "2026-12-18"', '"fechaDato": "2026-12-24"')], 'Valor liquidativo del 24/12/2026 (1,0000 USD); lo demás, igual.'))
c = copia_url('https://www.globalxetfs.com.hk/funds/hscei-covered-call-etf/')
assert '(Unlisted Class M1 in HKD) HKD $9.45' in c and '(Unlisted Class M1 in USD) USD $0.95' in c and 'As of 23 Dec 2026' in c
ACTUALIZACIONES.append(r('global-x-hscei-covered-call-m1', [('9,26 HKD y 0,93 USD (17/12/2026)', '9,45 HKD y 0,95 USD (23/12/2026)'),
    ('9,26 HKD (clase M1 en HKD) y 0,93 USD (clase M1 en USD)', '9,45 HKD (clase M1 en HKD) y 0,95 USD (clase M1 en USD)'), ('HKD $9.26', 'HKD $9.45'), ('USD $0.93', 'USD $0.95'),
    ('"fechaDato": "2026-12-17"', '"fechaDato": "2026-12-23"')], 'Valor liquidativo 9,26 → 9,45 HKD y 0,93 → 0,95 USD (23/12/2026).'))
c = copia_url('https://superstate.com/assets/iroxx')
assert all(x in c for x in ('$2,151,231', '7-DAY SEC YIELD 3,99%', '7-DAY UNSUBSIDIZED YIELD 3,79%', '0.36%/0.20% AS OF DEC 23, 2026', 'Minimum investment $1,000,000', 'Same-day, 5pm ET'))
ACTUALIZACIONES.append(r('superstate-invesco-iroxx', [('4.884.430 USD', '2.151.231 USD'), ('3,87 %', '3,99 %'), ('3,67 %', '3,79 %'), ('15/12/2026', '23/12/2026'),
    ('"fechaDato": "2026-12-15"', '"fechaDato": "2026-12-23"')], 'Datos del 23/12/2026: patrimonio 4.884.430 → 2.151.231 USD; rentabilidad SEC a 7 días 3,87 % → 3,99 % (3,79 % sin subvención).'))

# ---------------------------------------------------------------- Mitsui (en camino)
MC = 'https://alterna-z.com/news/campaign-d9m61f28l0ho9ibt4ae0'
assert '発行総額：5,000,000,000円（500,000口）程度を想定' in copia_url(MC) and '年1.80〜2.40%（税引前・仮条件）' in copia_url(MC) and '仮申込受付中' in copia_url('https://alterna-z.com/')
ACTUALIZACIONES.append(r('alterna-bono-digital-mitsui', [('Unos 2.000 millones de yenes', 'Unos 5.000 millones de yenes'), ('unos 2.000 millones de yenes', 'unos 5.000 millones de yenes'),
    ('Estado de la oferta · 16/12/2026', f'Estado de la oferta · {FES}')], 'Importe previsto 2.000 → 5.000 millones de yenes; sigue la pre-solicitud hasta el 05/01/2027 a las 15:00 de Japón.', cierre='2027-01-05'))

# ---------------------------------------------------------------- Aktionariat
AT = 'akt-trade'
dice(AT, "24h Vol CHF 79'953.72", 'Bid/Ask 0.10 / 6.20', "0.10 2'605 260.5", '26 Dec 2026 / 23:09 Secondary Trade 1.59 ZCHF 2 DAKS 3.17 ZCHF', '26 Dec 2026 / 07:44 Direct Investment 7.25 ZCHF 97 DAKS 703.25 ZCHF',
     'Buy DAKS at 7.25 CHF', 'Fee (0%): 0.00 ZCHF')
dice('akt-home', 'Shareholders 368', "Tokenized Shares 800'000 DAKS", "Total Shares 1'800'000", 'Last trade • 26 Dec 2026, 23:09')
dice('akt-api', '"bankTransferLimit":{"enabled":true,"min":500}', '"onlyBuySide":true', 'the sell-side of the Brokerbot will remain disabled')
o = pub('aktionariat')
v1 = next(a['texto'] for a in o['avisos'] if a['texto'].startswith('Entre accionistas se vende por debajo'))
akt = r('aktionariat', [
    (v1, 'Entre accionistas el precio se ha hundido frente al del emisor (7,25 CHF): el 26/12/2026 hubo ventas a 5,01, a 2,00 y, la última, de 2 acciones a 1,59 ZCHF. El 27/12/2026 la mejor compra era de 0,10 '
         'y la mejor venta de 6,20 ZCHF: si necesitas vender, puede que nadie te pague ni de lejos lo que pagaste.'),
    ('Si vendes a otro accionista pagas una comisión del 1,9 %.', 'Al vender a otro accionista, el 16/12/2026 la página cobraba un 1,9 %; el 27/12/2026 enseña un 0 % al comprar y no hemos podido confirmar el de venta.'),
    ('Precio del emisor · 16/12/2026', f'Precio del emisor · {FES}'), ('no figura en el registro de autorizados de FINMA (16/12/2026)', f'no figura en el registro de autorizados de FINMA ({FES})'),
    ('Portada del portal, 16/12/2026.', f'Portada del portal, {FES}.'), ('Número de accionistas publicado · 16/12/2026', f'Número de accionistas publicado · {FES}'),
    ('Acciones tokenizadas · 16/12/2026', f'Acciones tokenizadas · {FES}'), ('0 resultados el 16/12/2026', f'0 resultados el {FES}'),
    ('Última compra al emisor · 16/12/2026', f'Última compra al emisor · {FES}'), ('Última operación entre accionistas · 16/12/2026', f'Última operación entre accionistas · {FES}'),
    ('Libro entre accionistas · 16/12/2026', f'Libro entre accionistas · {FES}'),
], 'Mercado entre accionistas del 26/12 y del 27/12/2026: última operación 6,20 → 1,59 ZCHF (2 acciones), mejor compra 5,01 → 0,10 ZCHF, 79.953,72 CHF en 24 horas y compras nuevas al emisor a 7,25.')
con_refs(akt, {
    'Última compra al emisor': {'valor': '7,25 ZCHF (varias de 97 acciones, 26/12/2026)', 'fechaDato': '2026-12-26', 'alcance': 'Lista «All Trades» de la página de operaciones: cuatro filas «Direct Investment» de 97 acciones cada una a las 07:44.'},
    'Última operación entre accionistas': {'valor': '1,59 ZCHF (2 acciones, 26/12/2026)', 'fechaDato': '2026-12-26', 'alcance': 'Lista «All Trades» del portal, a las 23:09. El mismo día hubo otras a 5,01, 5,00, 4,50 y 2,00 ZCHF. No es el precio del emisor (7,25 CHF).'},
    'Libro entre accionistas': {'valor': 'Mejor compra 0,10 ZCHF (2.605 acciones) y mejor venta 6,20 ZCHF (423 acciones)', 'alcance': 'Libro de órdenes de la página de operaciones: Bid/Ask 0.10 / 6.20 y 79.953,72 CHF negociados en 24 horas, compras al emisor incluidas o no (la página no lo dice). Se liquida en ZCHF con monedero propio; las órdenes pueden retirarse.'},
    'Comisiones': {'valor': 'Al comprar, 0 %; al vender, sin confirmar hoy (1,9 % el 16/12/2026)', 'alcance': 'Resumen de la orden en la página de operaciones: «Fee (0%)» al comprar. El 16/12/2026 mostraba «Fee (1.9%)» al vender.'}})
ACTUALIZACIONES.append(akt)

# ---------------------------------------------------------------- TOHKN (web nueva)
TT = 'https://www.tohkn.com/en/legal/terms-and-conditions'
L_RES = 'MIO3 expressly reserves the right to restrict, suspend, or deny access to its services to Users located in: Countries or territories classified as high-risk or non-cooperative by the FATF.'
L_RES2 = 'Countries or territories expressly identified or designated as restricted by MIO3 based on its risk assessment.'
assert L_RES in copia_url(TT) and L_RES2 in copia_url(TT)
NOTA_SV = 'Es una oferta pública registrada en El Salvador. TOHKN no atiende a residentes de países sancionados o de alto riesgo ni de los que ella misma marque como restringidos, y no publica esa lista: el resto de países queda sin confirmar.'
NOTA_SV_EN = 'It is a public offering registered in El Salvador. TOHKN does not serve residents of sanctioned or high-risk countries or of those it marks as restricted, and it does not publish that list: all other countries remain unconfirmed.'


def dispo_sv(ficha, literal):
    return disp(['SV'], [], [], [{'url': ficha, 'titulo': 'TOHKN · ficha de la emisión', 'literal': literal, 'consultadaEl': FECHA},
                                 {'url': TT, 'titulo': 'TOHKN · Términos y condiciones §2.3', 'literal': L_RES, 'consultadaEl': FECHA},
                                 {'url': TT, 'titulo': 'TOHKN · Términos y condiciones §2.3 (lista propia)', 'literal': L_RES2, 'consultadaEl': FECHA}], NOTA_SV, NOTA_SV_EN)


dice('tohkn-iber1', 'Up to $2,000,000 USD', 'Minimum order $100 USD', 'Minimum placement $200,000 USD', 'Jul 27, 2026 (up to 6 months)', '24 months (from first token issuance)', '7.00% fixed annual interest',
     'Monthly interest in arrears (principal at maturity)', 'Holder option after 6 months (3 months’ notice)', 'Authorized amount $4,000,000 USD', 'USDT or USDC (USDT for early redemption)', 'Senior unsecured debt token')
IB = 'https://www.tohkn.com/en/issuances/iber1'
iber = r('tohkn-iber1', [
    ('Al vencimiento (24 meses); antes, solo si TOHKN abre un mercado secundario', 'Al vencimiento (24 meses) o antes, pasados 6 meses y avisando con 3'),
    ('Solo se puede vender antes del vencimiento si TOHKN habilita un secundario; la liquidez no está asegurada.', 'Para recuperar el dinero antes de los 24 meses hay que esperar 6 y avisar con 3 de antelación, y depende de que Iberplastic pueda pagar.'),
    ('24 meses (primer tramo); capital al vencimiento', '24 meses (primer tramo); se puede pedir la devolución a partir del sexto, avisando con 3 meses'),
    ('Ficha de IBER1: la liquidez no está garantizada.', 'Ficha de IBER1: «Holder option after 6 months (3 months’ notice)», en USDT.'),
    ('devuelve el capital a los 24 meses', 'devuelve el capital a los 24 meses, o antes si lo pides pasados 6 meses y avisas con 3'),
    ('"salidaCorta": "Al vencimiento (24 meses)"', '"salidaCorta": "A los 24 meses, o tras 6 con preaviso"')],
    'La ficha nueva de TOHKN dice que el inversor puede pedir la devolución anticipada pasados 6 meses, con 3 de preaviso; lo demás, igual.',
    doc_campos={'disponibilidad': dispo_sv(IB, 'AD-00253')}, cierre='2027-01-27')
ACTUALIZACIONES.append(iber)
dice('tohkn-rncrrev', 'Up to $7,000,000 USD', 'Minimum order $100 USD', 'Public sale Mar 19, 2026 – Apr 30, 2027', 'Up to 29 months from issuance (extendable)', '15%–20% projected investor IRR', 'Renacer Condominio, Soyapango',
     'Pro rata net sales proceeds at accounting closeout')
RN = 'https://www.tohkn.com/en/issuances/rncrrev'
ACTUALIZACIONES.append(r('tohkn-rncrrev', [
    ('29 meses, sujeto a que se termine el proyecto', 'Hasta 29 meses, ampliables, si se termina el proyecto'),
    ('en un plazo estimado de 29 meses, sujeto a que el proyecto se termine', 'en un plazo de hasta 29 meses, ampliables, sujeto a que el proyecto se termine'),
    ('Cuando se vendan las viviendas (unos 29 meses, sin fecha cierta)', 'Cuando se vendan las viviendas y se cierren las cuentas (hasta 29 meses, ampliables)'),
    ('Ficha de RNCRrev: plazo estimado y sujeto a terminar el proyecto.', 'Ficha de RNCRrev: «Up to 29 months from issuance (extendable)». La venta pública va del 19/03/2026 al 30/04/2027.')],
    'La ficha nueva de TOHKN dice que el plazo de hasta 29 meses se puede ampliar y que la venta pública acaba el 30/04/2027; lo demás, igual.',
    doc_campos={'disponibilidad': dispo_sv(RN, 'AD-00039')}))
dice('tohkn-us-ficha', 'Orden mínima $10 USD', 'Desde el 10 de julio de 2026 (continua, bajo demanda)', 'Hasta $100,000,000 USD', 'USDT o USDC (denominación en USD)', 'Personas no estadounidenses elegibles (sujetas a las restricciones de jurisdicción del DIR)',
     'Token de ingreso (recurso limitado a la emisión correspondiente)', 'dentro de la aplicación móvil de TOHKN')
dice('tohkn-us-transparencia', 'Tokens en circulación y respaldo de activos', 'Compara los tokens en circulación con los valores que un corredor de bolsa regulado en Estados Unidos mantiene en custodia.', '498 activos', 'Publicado el 27 dic 2026', '77.503311641 77.503311641')
dice('tohkn-us-terminos', 'infraestructura blockchain Polygon')
UF, UT = U['tohkn-us-ficha'], U['tohkn-us-terminos']
L_EL = 'Personas no estadounidenses elegibles (sujetas a las restricciones de jurisdicción del DIR)'
L_AP = 'está sujeta a verificación de elegibilidad, aceptación de términos y cumplimiento regulatorio dentro de la aplicación móvil de TOHKN'
us = r('tohkn-us-public-markets', [], 'La ficha nueva de TOHKN la da por continua y bajo demanda; 498 valores con tantos tokens como títulos en custodia. Lo demás, igual.')
us['documentacion']['disponibilidad']['fuentes'] = [lit('tohkn-us-ficha', 'TOHKN · US Public Markets', L_EL), lit('tohkn-us-ficha', 'TOHKN · US Public Markets · app', L_AP)]
con_refs(us, {'Estado de la oferta': {'alcance': 'Ficha del programa en TOHKN: «Desde el 10 de julio de 2026 (continua, bajo demanda)».'},
              'Acceso desde España': {'alcance': f'Ficha del programa: «{L_EL}». La participación «{L_AP}».'},
              'Respaldo y red': {'alcance': 'Página de transparencia de TOHKN del 27/12/2026: 498 valores, con los tokens en circulación y los títulos en custodia de cada uno. La red Polygon consta en los términos del programa.'}})
ACTUALIZACIONES.append(us)

# ---------------------------------------------------------------- Securitize (web nueva)
S1, S2 = 'https://securitize.io/primary-market/Securitize-BNY-CLO-Fund', 'https://securitize.io/primary-market/hl-scope'
assert all(x in copia_url(S1) for x in ('Minimum Investment $100,000', 'Expense Ratio: 0.40%', 'Hold Period: 1 Day', 'Daily ⁴ Liquidity Pool: On-Demand', 'Eligible Investors Accredited Investors', 'BNY Mellon', 'AUM $322.33M', 'Ethereum Solana'))
stac = r('securitize-stac', [
    ('Diario; si hay que vender CLO, unos 2 o 3 días, sin garantía', 'Diario, tras un día de permanencia'),
    ('El reembolso es diario, pero vender los CLO puede tardar más de lo previsto, y el reembolso inmediato por su fondo de liquidez depende del gestor.',
     'El reembolso es diario según Securitize, pero si muchos salen a la vez y hay que vender CLO puede tardar más.'),
    ('Admite reembolsos cada día, pero si hay que vender CLO para pagarlos Securitize calcula dos o tres días, sin garantía; el reembolso inmediato por su fondo de liquidez es a discreción del gestor. Está en Solana y, desde el 16/12/2026, en Injective.',
     'Admite reembolsos cada día, tras uno de permanencia, y tiene un fondo de liquidez para reembolsos bajo demanda. Cobra un 0,40 % anual. Está en Ethereum y Solana y, desde el 16/12/2026, en Injective.')],
    'Ficha nueva de Securitize: 322,33 millones de USD, gastos del 0,40 %, reembolso diario tras un día de permanencia, en Ethereum y Solana; mínimo y público, iguales.')
con_refs(stac, {'Estado de la oferta': {'alcance': 'Ficha de contratación de Securitize: «Minimum Investment $100,000», «Redemptions Frequency: Daily».'},
                'Reembolso': {'valor': 'Diario, tras un día de permanencia', 'alcance': 'Ficha de Securitize: «Redemptions Frequency: Daily», «Liquidity Pool: On-Demand», «Hold Period: 1 Day».'}})
stac['documentacion']['referencias'].append({'etiqueta': 'Patrimonio', 'valor': '322,33 millones de USD', 'fechaDato': None, 'fechaConsulta': FECHA, 'fuente': S1, 'alcance': f'Ficha de Securitize, leída el {FES}: «AUM $322.33M».'})
for f in stac['documentacion']['disponibilidad']['fuentes']:
    if f['url'] == S1: f['literal'] = 'Securities are offered through Securitize Markets, LLC, a broker-dealer registered with the Securities and Exchange Commission'
ACTUALIZACIONES.append(stac)
assert all(x in copia_url(S2) for x in ('Minimum Investment $10,000', 'Expense Ratio: 2.00%', 'Underlying Fund Expenses: 2.51%', 'Eligible Investors Qualified Purchasers', 'AUM $3.71M', '01/29/2027',
           'Utilizes a liquidity pool of up to 5% of the total AUM of the fund to process redemptions by atomically swapping HLSCOPE with RLUSD on the Ethereum blockchain', 'Ethereum Tron Plume Polygon Optimism'))
hl = r('securitize-hlscope', [
    ('Reembolso mensual sin garantía de cobrarlo entero; el reembolso inmediato por su fondo de liquidez depende del gestor y solo existe en Ethereum.',
     'El reembolso normal es mensual y con preaviso; el inmediato sale de un fondo de liquidez de hasta el 5 % del patrimonio, solo en Ethereum y en RLUSD, y se puede agotar.'),
    ('Mensual, con preaviso; el íntegro no está asegurado', 'Mensual, con preaviso; próxima fecha tope, 29/01/2027'),
    ('Se puede pedir el reembolso cada mes, con preaviso, pero el reembolso íntegro no está asegurado; el reembolso inmediato por su fondo de liquidez es a discreción del gestor y solo en Ethereum.',
     'Se puede pedir el reembolso cada mes, con preaviso; el inmediato sale de un fondo de liquidez de hasta el 5 % del patrimonio, solo en Ethereum y en RLUSD. Cobra un 2,00 % anual, además del 2,51 % de gastos del fondo de Hamilton Lane.')],
    'Ficha nueva de Securitize: 3,71 millones de USD, gastos del 2,00 % más el 2,51 % del fondo principal, próximo reembolso mensual con fecha tope del 29/01/2027; mínimo y público, iguales.')
con_refs(hl, {'Estado de la oferta': {'alcance': 'Ficha de contratación de Securitize: «Minimum Investment $10,000», «Eligible Investors Qualified Purchasers».'},
              'Acceso desde España': {'alcance': 'Ficha de Securitize: «Eligible Investors Qualified Purchasers». Blog de Injective (16/12/2026): «Hamilton Lane’s tokenized feeder fund is available to eligible qualified purchasers, subject to its offering requirements and applicable restrictions.»'},
              'Reembolso': {'alcance': 'Ficha de Securitize: «The fund opens a monthly redemption window», «Repurchase Request Deadline … 01/29/2027», «Utilizes a liquidity pool of up to 5% of the total AUM of the fund».'}})
hl['documentacion']['referencias'].append({'etiqueta': 'Gastos', 'valor': '2,00 % al año, más el 2,51 % del fondo de Hamilton Lane', 'fechaDato': None, 'fechaConsulta': FECHA, 'fuente': S2, 'alcance': 'Ficha de Securitize: «Expense Ratio: 2.00%», «Underlying Fund Expenses: 2.51%».'})
for f in hl['documentacion']['disponibilidad']['fuentes']:
    if f['url'] == S2: f['literal'] = 'Eligible Investors Qualified Purchasers'
ACTUALIZACIONES.append(hl)

# ---------------------------------------------------------------- Kraken xStocks
dice('kr-fee-html', 'Kraken charges a 1% trading fee on instant and recurring trades', 'Small instant trades carry a fee of up to $2 instead of the 1% fee')
dice('kr-faq-html', 'Last updated: November 11, 2026', 'which is 30% for US-listed and regional-listed xStocks')
ACTUALIZACIONES.append(r('kraken-xstocks', [('consultado el 16/12/2026. La web de la CySEC daba error ese día.', f'consultado el {FES}.')] if 'consultado el 16/12/2026. La web de la CySEC daba error ese día.' in json.dumps(DOC['kraken-xstocks'], ensure_ascii=False) else [],
                         'Releída hoy: mínimo, comisión, dividendos y países, iguales.'))

# ---------------------------------------------------------------- BUIDL: Securitize ya solo enseña los detalles a inversores admitidos
B = 'https://securitize.io/blackrock/buidl'
L_B = 'The fund details are available to eligible investors'
assert L_B in copia_url(B) and 'Target NAV¹ $1.00' in copia_url(B)
bu = actualizar('securitize-buidl', [], nota='Securitize ya solo enseña los detalles a inversores admitidos: lo que hoy no se ve queda con la fecha en que se leyó (16/12/2026).')
bu['documentacion']['disponibilidad']['fuentes'][0]['literal'] = L_B
bu['documentacion']['disponibilidad']['nota'] = 'Securitize solo enseña los detalles del fondo a los inversores que admite; no publica desde qué países se puede invertir ni el mínimo.'
bu['documentacion']['disponibilidad']['notaEn'] = 'Securitize only shows the fund details to investors it admits; it does not publish from which countries you can invest or the minimum.'
for x in bu['documentacion']['referencias']:
    if 'consulta 16/12/2026' in x['etiqueta']: x['fechaConsulta'] = '2026-12-16'
con_refs(bu, {'Acceso desde España': {'alcance': f'Página de BUIDL el {FES}: «{L_B}». No dice desde qué países se puede invertir.'},
              'Valor objetivo': {'etiqueta': f'Valor objetivo · consulta {FES}', 'valor': 'Target NAV $1.00', 'fechaConsulta': FECHA, 'alcance': 'Página de BUIDL en Securitize. Es un objetivo, no una garantía.'}})
bu['oferta']['avisos'].insert(1, aviso('Desde diciembre de 2026 Securitize solo enseña los detalles del fondo a los inversores que admite. Lo que esta ficha cuenta de la cartera, los dividendos y los riesgos es lo que leímos el 16/12/2026.'))
ACTUALIZACIONES.append(bu)

_l = next(l for l in L.values() if l['url'] == MC and ok_hoy(l) and not l['archivo'].endswith(('.bin', '.pdf')))
CIERRES = {'alterna-bono-digital-mitsui': {'fecha': '2027-01-05', 'prueba': {'url': MC, 'literal': '仮申込期間：2026年11月20日（金）07:00 〜2027年1月5日（火）15:00',
           'copia': {'archivo': _l['archivo'], 'sha256': _l['sha256'], 'contiene': ['発行総額：5,000,000,000円']}}}}

if __name__ == '__main__': comprobar_grupo(globals())
