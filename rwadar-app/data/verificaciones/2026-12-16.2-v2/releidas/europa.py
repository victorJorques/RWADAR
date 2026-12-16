# Entrega 2026-12-16.2 · Prosegur, Robinhood, Kraken y Aktionariat (paquete V4, sección 2), cada dato leído hoy en su fuente:
#   · Prosegur: servicio en España y extensión anunciada al resto de la UE y al Reino Unido. Además, su contrato cambió el
#     01/11/2026: la referencia del precio ya no es LBMA, sino EURXAU Gold Price (mismos +4 % y −6 %).
#   · Robinhood: retirada al banco retenida hasta el siguiente día hábil tras la venta. lb.lt responde 403 (no se elude): la
#     supervisión del Banco de Lituania se cita de los documentos de Robinhood y del registro de la CNMV.
#   · Kraken: los dividendos se reinvierten en tokens. cysec.gov.cy da error 500 y mfsa.mt 403: el folleto se lee en la web de su
#     emisor (assets.backed.fi) y la licencia, en el documento de riesgos del vendedor.
#   · Aktionariat: última operación del 06/12 a 6,20; libro y precio del emisor a 16/12.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/releidas/europa.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import FECHA, FES, U, dice, actualizar, comprobar_grupo, ref, aviso, lit  # noqa: E402

ACTUALIZACIONES, DESCARTES = [], {}


def sumar_fuentes(a, *fids):
    for f in fids:
        for lista in (a['documentacion']['fuentes'], a['oferta']['fuentesActuales']):
            if U[f] not in lista:
                lista.append(U[f])


def referencia(a, inicio):
    return next(x for x in a['documentacion']['referencias'] if x['etiqueta'].startswith(inicio))


# ---------------------------------------------------------------- Prosegur Digital Gold
dice('prosegur-condiciones', 'Actualizado el 01/11/2026', '4% por encima del precio EURXAU Gold Price del día', 'Precio EURXAU Gold Price diario + 4%',
     'Precio EURXAU Gold Price diario - 6%', 'en un plazo de 1 a 7 días hábiles aproximadamente', 'es susceptible de ser cambiado',
     'PROSEGUR CRYPTO NO GARANTIZA NI RENTABILIDAD NI UN VALOR FIJO DE LOS TOKENS DE ORO')
dice('prosegur-crypto', 'Empieza hoy mismo', '1 gramo', 'estrictos estándares regulatorios', 'Menos de 24 horas')
P_LIT = 'Prosegur Digital Gold llega oficialmente al resto de los 26 países de la Unión Europea y al Reino Unido'
dice('prosegur-nota', P_LIT, 'Madrid, 27 de abril de 2026')
a = actualizar('prosegur-digital-gold', cambios=[
    ('08/07/2026', '01/11/2026'), ('2026-07-08', '2026-11-01'), ('consulta 27/11/2026', f'consulta {FES}'), ('el 27/11/2026', f'el {FES}'),
    ('LBMA +4 % / LBMA −6 %', 'Precio de referencia del oro +4 % / −6 %'),
    ('unos 10 puntos sobre el precio LBMA;', 'unos 10 puntos sobre el precio de referencia del oro;'),
    ('(compras a LBMA +4 %, vendes a LBMA −6 %)', '(compras al precio de referencia +4 % y vendes a ese precio −6 %)'),
    ('Compra: LBMA +4%; venta: LBMA −6%', 'Compra: EURXAU Gold Price +4 %; venta: EURXAU Gold Price −6 %'),
    ('Compra de tokens ... Precio LBMA diario + 4% · Venta de tokens ... Precio LBMA diario - 6%',
     'Compra de tokens ... Precio EURXAU Gold Price diario + 4% · Venta de tokens ... Precio EURXAU Gold Price diario - 6%'),
    ('Cuadro «susceptible de cambio».', 'El cuadro puede cambiar, avisando antes al cliente.'),
    ('10 puntos porcentuales sobre LBMA, frente a «márgenes mínimos» de la web.', '10 puntos porcentuales sobre el precio de referencia del oro.'),
    ('Estado de la oferta · consulta 26/11/2026', f'Estado de la oferta · consulta {FES}'),
    ('Precio de compra 107,88 € · Emitida · Comprar (app); «Empieza hoy mismo» (web)', 'En venta: «Empieza hoy mismo» en la web del producto'),
    ('"fechaDato": "2026-11-26"', f'"fechaDato": "{FECHA}"'),
    ('Venta activa observada en la app y en la web el 26/11/2026; sin alta ni compra por nuestra parte.', f'Venta activa observada en la web el {FES}; sin alta ni compra por nuestra parte.'),
    ('Localizador: página comercial Digital Gold y app.', 'Localizador: página comercial Digital Gold.'),
    ('El contrato lo rige la ley española y Prosegur Crypto está autorizada en España; dice que puede venderlo «en cualquier jurisdicción donde esté facultada», pero no publica en qué países lo está. Solo España queda confirmada.',
     'El operador ofrece el servicio en España y anunció el 27/04/2026 su extensión al resto de la UE y al Reino Unido. La admisión está sujeta al alta y a las condiciones del operador.'),
    ('The contract is governed by Spanish law and Prosegur Crypto is authorised in Spain; it says it may sell «in any jurisdiction where it is authorised» but does not publish which countries those are. Only Spain is confirmed.',
     'Prosegur offers the service in Spain and announced on 27 April 2026 its expansion to the rest of the EU and the UK. Account approval remains subject to the operator’s terms.'),
], nota='Servicio en España y extensión anunciada al resto de la UE y al Reino Unido, sujeta al alta. El contrato del 01/11/2026 cambia la referencia del precio: EURXAU Gold Price en lugar de LBMA.')
assert 'LBMA' not in str(a['oferta']) + str(a['documentacion']) + str(a['transparencia'])
D = a['documentacion']['disponibilidad']
D['conRequisitos'] = [{'paises': ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'GB'],
                       'requisito': 'Superar el alta y aceptar las condiciones de Prosegur Crypto', 'requisitoEn': 'Pass Prosegur Crypto’s onboarding and accept its terms'}]
D['fuentes'].append(lit('prosegur-nota', 'Prosegur Cash · Prosegur Crypto extiende al resto de la UE y al Reino Unido su plataforma de oro (27/04/2026)', P_LIT))
a['documentacion']['referencias'].append(ref('Países · anuncio del 27/04/2026', 'España y, según lo anunciado, el resto de la UE y el Reino Unido', 'prosegur-nota', '2026-04-27',
                                             f'Comunicado de Prosegur: «{P_LIT}». Cada alta depende de las condiciones del operador.'))
sumar_fuentes(a, 'prosegur-nota')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- Robinhood · Classic Stock Tokens
R_FX = 'A 0.1% foreign exchange (FX) fee on each order applies when converting euros to US dollars for a buy order and when converting US dollars back to euros after a sell order.'
R_T1 = 'Aunque puedes operar con los fondos al instante, no podrás retirar el dinero en EUR a tu cuenta bancaria hasta el siguiente día hábil después de que se liquide la venta.'
dice('robin-en', R_FX, '2,000+ Classic Stock Tokens', 'Start with as little as €1')
dice('robin-venta', R_T1, 'Los fondos están disponibles para operar inmediatamente.')
dice('robin-kid', 'We have classified this Product as 7 out of 7', 'The Bank of Lithuania', 'Robinhood Europe may suspend the closing of positions in the Product', 'Date of Document Production: 1 July 2026')
dice('robin-tarifas', 'authorized and regulated by the Bank of Lithuania')
a = actualizar('robinhood-classic-stock-tokens', cambios=[
    ('consulta 27/11/2026', f'consulta {FES}'), ('el 27/11/2026', f'el {FES}'),
    ('Vendes a Robinhood en la app, 24/5; puede suspender el cierre',
     'Vendes a Robinhood en la app, 24/5; el dinero sirve al momento para otra compra, pero al banco no sale hasta el siguiente día hábil tras liquidarse la venta'),
    ('Robinhood Europe applies a 0.10% currency conversion fee for each transaction ... Robinhood Europe does not apply any other fees related to the trading of Classic Stock Tokens.', R_FX),
    ('"fechaDato": "2026-09-01"', '"fechaDato": null'),
    ('KID en inglés: entrada 0,10 %, salida 0,10 %, costes corrientes 0,00 %; el KID en español pone 0,00 % de entrada (errata). Posibles diferenciales en horario ampliado. Localizador: Fee Schedule, apartado Robinhood Classic Stock Tokens.',
     'KID en inglés: entrada 0,10 %, salida 0,10 %, costes corrientes 0,00 %; el KID en español pone 0,00 % de entrada (errata). Localizador: página Invest, pregunta sobre el coste.'),
    ('; el cierre puede suspenderse', '. El saldo se puede reutilizar al momento; la retirada al banco queda retenida hasta el siguiente día hábil tras liquidarse la venta. El cierre puede suspenderse'),
], nota='Tras vender, el saldo se reutiliza al momento, pero la retirada al banco espera al siguiente día hábil tras la liquidación. El registro del Banco de Lituania respondió 403: se quita de las fuentes.')
referencia(a, 'Comisiones')['fuente'] = U['robin-en']
LB = 'https://www.lb.lt/en/sfi-financial-market-participants/robinhood-europe-uab'
a['documentacion']['fuentes'] = [x for x in a['documentacion']['fuentes'] if x != LB]
a['oferta']['fuentesActuales'] = [x for x in a['oferta']['fuentesActuales'] if x != LB]
a['oferta']['avisos'].append(aviso('Al vender, la retirada al banco queda retenida hasta el siguiente día hábil tras liquidarse la venta; ese plazo dice cuándo se libera el saldo, no cuándo llega a tu cuenta.'))
a['documentacion']['referencias'].append(ref('Retirada del dinero tras vender', 'Retenida hasta el siguiente día hábil después de liquidarse la venta', 'robin-venta', None, f'Ayuda de Robinhood en español: «{R_T1}»'))
sumar_fuentes(a, 'robin-venta')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- Kraken · xStocks
K_DIV = 'Los dividendos se reinvierten automáticamente en más del activo subyacente'
dice('kr-faq-c', K_DIV, 'which is 30% for US-listed and regional-listed xStocks')
dice('kraken-xstocks', 'tu balance de estos tokens aumentará para reflejar un dividendo real', 'El emisor de xStocks no está afiliado al Grupo Kraken.')
dice('kraken-riesgo', 'is authorised and regulated by the Cyprus Securities and Exchange Commission with licence number 342/17')
dice('kr-folleto', 'The Issuer is currently not profitable and depends on capital and financing from its Parent')
dice('kr-supl2', 'history of operating losses', 'Term Loan Guaranty')
dice('kr-legal-emisor', 'Approved in Liechtenstein by FMA as of May 8, 2026', 'Base Prospectus First Supplement (2026/07/27)', 'Base Prospectus Second Supplement (2026/09/29)')
dice('kr-cnmv-pas', '11/05/2026 BACKED ASSETS (JE) LIMITED LIECHTENSTEIN')
dice('kr-tarifas-c', 'Kraken cobra una comisión de trading del 1% en las operaciones instantáneas', 'Las operaciones instantáneas pequeñas tienen una comisión de hasta 2 $')
M = 'https://www.mfsa.mt/wp-content/uploads/2026/'
K_AV = 'Los dividendos no se cobran: se suman al saldo, netos de una retención del 30 %.'
K_SPP = ('The Products will be offered in Liechtenstein and Switzerland (only to Swiss Professional Investors). The right to offer in other jurisdictions is explicitly reserved.')
K_SPP2 = 'The Products will be offered in Liechtenstein and Switzerland · (only to Swiss Professional Investors). The right to offer in other jurisdictions is explicitly reserved'
dice('kr-sixpdf', *K_SPP2.split(' · '))
a = actualizar('kraken-xstocks', cambios=[
    (M + '05/Backed-Assets-JE-Limited-Base-Prospectus-Document-dated-08-May-2026.pdf', U['kr-folleto']),
    (M + '10/Backed-Assets-JE-Limited-Second-Supplement-Document-dated-29-September-2026.pdf', U['kr-supl2']),
    ('https://www.cysec.gov.cy/en-GB/entities/investment-firms/cypriot/45914/', U['kraken-riesgo']),
    ('el 27/11/2026', f'el {FES}'),
    ('Registro de la CySEC consultado el 26/11/2026.', f'Documento de riesgos de Kraken UE, que da su número de licencia, consultado el {FES}. La web de la CySEC daba error ese día.'),
    ('o hasta 2 USD en compras pequeñas según la versión inglesa de la tabla', 'o hasta 2 USD en compras pequeñas'),
    ('La versión inglesa añade que las compras instantáneas pequeñas pagan hasta 2 USD en lugar del 1 %; la española no lo dice.',
     'Las compras instantáneas pequeñas pagan hasta 2 USD en lugar del 1 %.'),
    (K_AV, 'Cuando la empresa reparte dividendos, Kraken indica que se reinvierten en tokens, netos de una retención del 30 %: no se pagan en efectivo ni dan derecho a voto.'),
    ('No se cobran: se suman al saldo, netos de una retención del 30 %', 'Se reinvierten en tokens, netos de una retención del 30 %; no se pagan en efectivo'),
    ('con suplementos de agosto y septiembre de 2026', 'con suplementos del 27/07 y del 29/09/2026'),
    ('Folleto base (p. 30: el emisor no es rentable) y segundo suplemento (29/09/2026, pp. 4 y 6: pérdidas, dependencia del grupo y aval).',
     'Folleto base (el emisor no es rentable) y segundo suplemento (29/09/2026: pérdidas, dependencia del grupo y aval), publicados en la web de documentos del emisor.'),
    (K_SPP, K_SPP2),
], nota='Aclarado que los dividendos del subyacente se reinvierten en tokens y no se pagan en efectivo. Folleto y suplemento, leídos en la web del emisor; la licencia, en el documento de riesgos del vendedor.')
for lista in ('fuentes',):
    a['documentacion'][lista] = list(dict.fromkeys(a['documentacion'][lista] + [U['kr-legal-emisor']]))
a['oferta']['fuentesActuales'] = list(dict.fromkeys(a['oferta']['fuentesActuales'] + [U['kr-legal-emisor']]))
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- Aktionariat
dice('akt-home', '6 Dec 2026 / 17:01 Secondary Trade 6.20 ZCHF 2 DAKS', 'Current Price CHF 6.2', "Tokenized Shares 800'000 DAKS", "Total Shares 1'800'000", 'Shareholders 368')
dice('akt-trade', 'Bid/Ask 5.01 / 6.20', '24h Vol CHF 0', 'Buy DAKS at 7.25 CHF', '5.01 5 25.05 5.00 38 190 4.50 10 45 2.00 5 10 1.00 20 20',
     '31 Oct 2026 / 12:56 Direct Investment 7.25 ZCHF 1 DAKS', 'Fee (0%)')
dice('akt-vender', 'Fee (1.9%)')
dice('finma-aktionariat', '0 result(s) found')
a = actualizar('aktionariat', cambios=[
    ('consulta 27/11/2026', f'consulta {FES}'), ('consulta 26/11/2026', f'consulta {FES}'), ('la fuente el 27/11/2026', f'la fuente el {FES}'),
    ('Precio del emisor · 26/11/2026', f'Precio del emisor · {FES}'),
    ('no figura en el registro de autorizados de FINMA (26/11/2026)', f'no figura en el registro de autorizados de FINMA ({FES})'),
    ('Lista de advertencias FINMA y CNMV sin coincidencias. Registro de autorizados de FINMA: 0 resultados el 27/11/2026.', f'Registro de autorizados de FINMA: 0 resultados el {FES}.'),
    ('el 27/11/2026 la venta más barata era de 6,20 ZCHF; la última venta, del 21/11/2026, fue de 62 acciones a 5,00 ZCHF.',
     f'la última operación, del 06/12/2026, fue de 2 acciones a 6,20 CHF. El {FES} el libro tenía compra a 5,01 y venta a 6,20 ZCHF, sin operaciones en 24 horas: no son precios a los que tengas asegurado vender.'),
    ('Número de accionistas publicado · 26/11/2026', f'Número de accionistas publicado · {FES}'),
    ('Acciones tokenizadas · 26/11/2026', f'Acciones tokenizadas · {FES}'),
    ('Portada del portal (17:44:33Z).', f'Portada del portal, {FES}.'),
    ('Última compra al emisor · 26/11/2026', f'Última compra al emisor · {FES}'),
    ('Lista «All Trades» de la página de operaciones (17:44:47Z) y historial completo del portal (17:43:01Z). Desde entonces nadie ha comprado al emisor.',
     'Lista «All Trades» de la página de operaciones. Desde entonces nadie ha comprado al emisor.'),
    ('Última operación entre accionistas · 27/11/2026', f'Última operación entre accionistas · {FES}'),
    ('5,00 ZCHF (62 acciones, 21/11/2026)', '6,20 ZCHF (2 acciones, 06/12/2026)'),
    ('Ese día, entre las 08:01 y las 08:02 UTC, se vendieron 10 acciones a 6,10, 5 a 6,00 y 62 a 5,00 ZCHF (comprobado también en la cadena de bloques). No es el precio del emisor (7,25 CHF).',
     'Lista «All Trades» del portal. Antes, el 30/11/2026, 11 acciones a 6,20 ZCHF. No es el precio del emisor (7,25 CHF).'),
    ('Libro entre accionistas · 26/11/2026', f'Libro entre accionistas · {FES}'),
    ('"fechaDato": "2026-11-26"', f'"fechaDato": "{FECHA}"'), ('"fechaDato": "2026-11-21"', '"fechaDato": "2026-12-06"'),
    ('Libro de órdenes de la página de operaciones (17:44:47Z): Bid/Ask 5.01 / 6.20.', 'Libro de órdenes de la página de operaciones: Bid/Ask 5.01 / 6.20 y 0 CHF negociados en 24 horas.'),
    ('«Fee (1.9%)» al vender y «Fee (0%)» al comprar (17:47:03Z y 17:44:47Z); configuración pública del mercado (comisión del vendedor 0,0190) y, en cadena, 190 puntos básicos.',
     '«Fee (1.9%)» al vender y «Fee (0%)» al comprar.'),
], nota='Última operación entre accionistas: 06/12/2026 a 6,20 CHF. Emisor a 7,25 CHF; libro 5,01 / 6,20 ZCHF y 0 CHF negociados en 24 horas.')
# El «último cruce» del 22/09 que enseñaba la portada ya no está: lo sustituye la última operación fechada por el portal.
a['documentacion']['referencias'] = [r for r in a['documentacion']['referencias'] if r['etiqueta'] != 'Último cruce publicado']
assert '22/09' not in str(a) and '78 acciones' in referencia(a, 'Libro entre')['valor']
ACTUALIZACIONES.append(a)

if __name__ == '__main__':
    comprobar_grupo(vars())
