# Entrega 2026-12-18 · las ofertas nuevas del documento V2 del 18/12 (sección 2). No son lanzamientos del 18: son fichas de programas
# abiertos que el radar aún no tenía. Cada dato, leído hoy en su fuente (fuentes/lecturas-ofertas.json y lecturas-curl.json):
#   · FOBXX (Franklin OnChain U.S. Government Money Fund, BENJI): monetario de EE. UU. para residentes de EE. UU., desde 20 USD en
#     Stellar; el folleto dice que no se ofrece en la UE ni en el EEE.
#   · Global X HSCEI Covered Call Active ETF, clases tokenizadas M1 (HKD y USD): solo mercado primario, hoy solo a través de OSL.
# No se publica rentabilidad (el documento pide no anunciar un tipo). Los ISIN de M1 que da el documento no están en ninguna fuente leída
# hoy: no se usan. El canal tZERO de FOBXX (anunciado el 17/12 en sec.gov, 403) no se menciona.
# No entran como ofertas, porque la ficha exige un botón de contratación y el documento lo prohíbe: CSOP clase T (va en el texto de la
# nueva plataforma csop-asset-management) y los dos fondos de WisdomTree en EX.IO (EPXC y WTSIX, solo profesionales: van en el texto
# del radar de ex-io). Escribe ofertas-nuevas.json (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-18-v2/ofertas.py
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

# ---------------------------------------------------------------- FOBXX
FF, FP = 'fobxx-ficha', 'fobxx-folleto'
F_MIN = 'Minimum Initial Investment: Stellar: $20 Aptos: $100 Base: $100 Solana: $100 Polygon: $1,000 Arbitrum: $1,000 Avalanche: $20,000 Ethereum: $5,000,000'
F_US = 'The Fund and other Franklin Templeton funds are intended for sale to residents of the United States, and, with very limited exceptions, are not registered or otherwise offered for sale in other jurisdictions.'
F_UE = 'the Fund is not registered, and shares of the Fund have not been qualified for distribution, in any member country of the European Union (EU) or European Economic Area (EEA), and may not be directly or indirectly offered or distributed in any such country.'
F_CA = 'Prospective investors may be required to declare that they are not Canadian residents and are not acquiring shares on behalf of any Canadian residents.'
F_APP = 'The Fund is available to individual or institutional investors that purchase shares directly from the Fund through the App or Institutional Web Portal (as applicable).'
F_PAGO = 'Redemption proceeds will be sent by electronic funds transfer from your App account to your bank account within seven days after we receive your request in proper form.'
F_RIESGO = 'You could lose money by investing in the Fund. Although the Fund seeks to preserve the value of your investment at $1.00 per share, it cannot guarantee it will do so.'
F_FDIC = 'An investment in the Fund is not a bank account and is not insured or guaranteed by the Federal Deposit Insurance Corporation or any other government agency.'
F_GASTO = 'will not exceed 0.15% until July 31, 2028.'
dice(FF, 'Gross Expense Ratio 0.19%', 'Net Expense Ratio5 0.15%', '$1.0000 As of 12/17/2026', 'Total Net Assets As of 11/30/2026 (Updated Monthly) $1.38 billion', 'Ticker FOBXX')
dice(FP, F_MIN, F_US, F_UE, F_CA, F_APP, F_PAGO, F_RIESGO, F_FDIC, F_GASTO, 'must first download Benji by Franklin Templeton')
res_f = ('Monetario de EE. UU. de Franklin Templeton invertido en deuda pública estadounidense, efectivo y repos; cada participación es un token BENJI. '
         'Para residentes de EE. UU., desde 20 USD en Stellar. No se ofrece en la UE.')
DESC_F = ('Franklin OnChain U.S. Government Money Fund (FOBXX) es un fondo monetario estadounidense que invierte al menos el 99,5 % en valores públicos de EE. UU., efectivo y repos '
          'garantizados con ellos, y busca mantener 1 USD por participación, sin garantía. Su registro de partícipes está en varias redes (Stellar, Aptos, Base, Solana, Polygon, '
          'Arbitrum, Avalanche y Ethereum) y cada participación se representa con un token BENJI. Se contrata directamente con el fondo en la app Benji (particulares) o en su portal '
          'institucional; el mínimo inicial depende de la red: 20 USD en Stellar, 100 USD en Aptos, Base o Solana, 1.000 USD en Polygon o Arbitrum, 20.000 USD en Avalanche y 5.000.000 USD '
          'en Ethereum. Gastos del 0,19 % brutos y 0,15 % netos, con ese límite comprometido hasta el 31/07/2028. Está pensado para residentes de EE. UU.: el folleto dice que no se ofrece '
          'en ningún país de la UE ni del EEE, y excluye también Canadá. '
          'Qué se adquiere: una participación del fondo FOBXX representada por un token BENJI.')
O1 = oferta(
    'franklin-fobxx-benji-us', 'franklin-templeton', 'Franklin Templeton', 'FOBXX: el monetario tokenizado de Franklin Templeton (BENJI), en EE. UU.', 'Tesoro y fondos', 'US', 'USD',
    'principales', False, False, res_f, FF, None,
    [{'etiqueta': 'Mínimo', 'valor': '20 USD en Stellar (más en otras redes)'},
     {'etiqueta': 'Para quién', 'valor': 'Residentes de EE. UU.; no se ofrece en la UE ni en el EEE'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones de un monetario de deuda pública de EE. UU.; cada una, un token BENJI'},
     {'etiqueta': 'Gastos', 'valor': '0,19 % brutos y 0,15 % netos (límite hasta el 31/07/2028)'},
     {'etiqueta': 'Valor liquidativo', 'valor': '1,0000 USD (17/12/2026); busca mantener 1 USD, sin garantía'},
     {'etiqueta': 'Patrimonio', 'valor': '1.380 millones de USD (30/11/2026)'}],
    ['Fondo de EE. UU. que no se ofrece en la UE ni en el EEE: desde España no se puede contratar, y no tiene folleto ni KID europeos.',
     'Busca mantener 1 USD por participación, pero no lo garantiza: puedes perder dinero. No es una cuenta bancaria ni tiene la garantía de depósitos de EE. UU.',
     'El mínimo depende de la red: 20 USD en Stellar, pero hasta 5.000.000 USD en Ethereum.',
     'El dinero del reembolso llega a tu banco en un máximo de siete días desde que se acepta la orden, no al momento.'],
    [FF, FP], DESC_F,
    [{'etiqueta': 'Proveedor', 'valor': 'Franklin Templeton (Franklin Templeton Trust; gestor, Franklin Advisers)'},
     {'etiqueta': 'Fondo', 'valor': 'Franklin OnChain U.S. Government Money Fund (FOBXX), fondo monetario de EE. UU.'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Una participación del fondo FOBXX representada por un token BENJI'},
     {'etiqueta': 'Canal', 'valor': 'App Benji (particulares) o portal institucional, directamente con el fondo'},
     {'etiqueta': 'Redes', 'valor': 'Stellar, Aptos, Base, Solana, Polygon, Arbitrum, Avalanche y Ethereum'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierto a residentes de EE. UU. en la app Benji', FP, FECHA, f'Folleto: «{F_APP}»'),
     ref('Mínimo de inversión', 'Desde 20 USD en Stellar (100 USD en Aptos, Base o Solana; hasta 5.000.000 USD en Ethereum)', FP, None, f'Folleto: «{F_MIN}».'),
     ref('Acceso desde España', 'No disponible desde España: el folleto excluye la UE y el EEE', FP, None, f'Folleto: «{F_UE}»'),
     ref('Reembolso', 'Por la app o el portal; el dinero llega al banco en un máximo de siete días', FP, None, f'Folleto: «{F_PAGO}»'),
     ref('Gastos del fondo', '0,19 % brutos y 0,15 % netos', FF, '2026-11-30', f'Ficha de Franklin Templeton (a 30/11/2026): «Gross Expense Ratio 0.19%», «Net Expense Ratio 0.15%»; folleto: «{F_GASTO}»'),
     ref('Valor liquidativo', '1,0000 USD por participación', FF, '2026-12-17', 'Ficha de Franklin Templeton: «$1.0000 As of 12/17/2026».')],
    disp([], ['UE', 'EEE', 'CA'], [{'paises': ['US'], 'requisito': 'Ser residente de EE. UU. y abrir cuenta en la app Benji o en el portal institucional',
                                    'requisitoEn': 'Be a US resident and open an account in the Benji app or the institutional portal'}],
         [lit(FP, 'Franklin Templeton · folleto de FOBXX · EE. UU.', F_US), lit(FP, 'Franklin Templeton · folleto de FOBXX · UE y EEE', F_UE),
          lit(FP, 'Franklin Templeton · folleto de FOBXX · Canadá', F_CA)],
         'Pensado para residentes de EE. UU., con muy pocas excepciones que el folleto no detalla. No se ofrece en la UE ni en el EEE (tampoco en España) y excluye Canadá. El resto de países, sin confirmar.',
         'Intended for US residents, with very limited exceptions the prospectus does not detail. Not offered in the EU or EEA (nor in Spain), and Canada is excluded. Other countries, unconfirmed.'),
    {'supervisada': crit(False, 'Es un fondo registrado en EE. UU.; el folleto dice que no está registrado en ningún país de la UE ni del EEE y la CNMV no lo supervisa.', FP, 'Franklin Templeton · folleto de FOBXX'),
     'documentoEspana': crit(False, 'Solo tiene folleto estadounidense; no hay KID europeo.', FP, 'Franklin Templeton · folleto de FOBXX'),
     'minimoCorto': '20 USD (Stellar)', 'salidaCorta': 'Reembolso en la app',
     'puntos': [{'texto': 'Gastos netos del 0,15 % hasta 07/2028', 'fuente': tr(FF, 'Franklin Templeton · ficha de FOBXX')}]}, {})

# ---------------------------------------------------------------- Global X HSCEI Covered Call Active ETF · clases M1
GK, GF, GO = 'globalx-m1-kfs', 'globalx-hscei', 'globalx-m1-osl'
G_PRI = 'Tokenised class(es) of shares of the Sub-Fund (as defined below) are only offered in the primary market and there is no trading on any secondary markets.'
G_P2P = 'Tokenised Shares are currently not permitted for peer-to-peer transfer or trading on any secondary markets.'
G_MIN = 'Minimum initial investment: Class M1 (HKD) Shares: HKD5,000 Class M1 (RMB) Shares: RMB5,000 Class M1 (USD) Shares: USD5,000'
G_SUB = 'Minimum subsequent investment: Class M1 (HKD) Shares: HKD1,000 Class M1 (RMB) Shares: RMB1,000 Class M1 (USD) Shares: USD1,000'
G_DIA = 'Dealing frequency: Daily (each Business Day)'
G_GAS = 'Class M1 (HKD) Shares: estimated to be 0.75%'
G_CAP = 'Distributions may be paid out of capital or effectively out of capital'
G_OSL = 'Currently, this tokenised fund can only be purchased through OSL, a licensed virtual asset platform in Hong Kong.'
dice(GK, G_PRI, G_P2P, G_MIN, G_SUB, G_DIA, G_GAS, G_CAP, 'Manager: Mirae Asset Global Investments (Hong Kong) Limited', 'Custodian: Cititrust Limited',
     'Transfer Agent: Citicorp Financial Services Limited', 'Token Custodian: OSL Digital Securities Limited', 'selling (i.e. “writing”) call options on the Reference Index')
dice(GF, 'NAV Per Share (Unlisted Class M1 in HKD) HKD $9.26', 'NAV Per Share (Unlisted Class M1 in USD) USD $0.93', '0.75% (Unlisted Class M1)')
dice(GO, G_OSL)
dice(GK, 'an SFC-licensed virtual asset trading platform')
res_g = ('Clases tokenizadas M1, en dólares de Hong Kong y en dólares, de un ETF activo de Hong Kong que compra acciones del índice HSCEI y vende opciones de compra sobre él. '
         'Solo en el mercado primario y hoy solo a través de OSL, desde 5.000 HKD o 5.000 USD.')
DESC_G = ('Global X HSCEI Covered Call Active ETF es un ETF activo de Hong Kong, gestionado por Mirae Asset Global Investments (Hong Kong), que compra las acciones del índice Hang Seng '
          'China Enterprises (HSCEI) y vende opciones de compra sobre el índice para cobrar primas: eso limita lo que gana si el índice sube y no evita las pérdidas si baja. Sus clases M1 '
          'no cotizan: están tokenizadas, se suscriben y reembolsan cada día hábil solo en el mercado primario, a través de un distribuidor habilitado (hoy, solo OSL), y no se pueden '
          'transferir entre personas ni vender en un mercado secundario. El registro oficial de partícipes está fuera de la cadena y el pago es en efectivo. Mínimo inicial de 5.000 HKD '
          'o 5.000 USD, según la clase (1.000 en las siguientes); gastos corrientes estimados del 0,75 % al año. Reparte cada mes a discreción del gestor y puede pagar con cargo al capital. '
          'No es la clase que cotiza en la bolsa de Hong Kong (3416). '
          'Qué se adquiere: participaciones no cotizadas de clase M1 representadas mediante tokens.')
O2 = oferta(
    'global-x-hscei-covered-call-m1', 'osl', 'OSL', 'Global X HSCEI Covered Call: el ETF de Hong Kong, en clase tokenizada (OSL)', 'Acciones y capital privado', 'HK', 'HKD',
    'principales', None, False, res_g, GF, None,
    [{'etiqueta': 'Mínimo', 'valor': '5.000 HKD o 5.000 USD, según la clase (1.000 en las siguientes)'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones no cotizadas de clase M1 de un ETF de Hong Kong, representadas con tokens'},
     {'etiqueta': 'Estrategia', 'valor': 'Acciones del índice HSCEI y venta de opciones de compra sobre él'},
     {'etiqueta': 'Gastos corrientes', 'valor': '0,75 % al año (estimado)'},
     {'etiqueta': 'Valor liquidativo', 'valor': '9,26 HKD y 0,93 USD (17/12/2026)'},
     {'etiqueta': 'Dónde', 'valor': 'Solo a través de OSL, en el mercado primario'}],
    ['Fondo de Hong Kong que se vende a través de OSL: sin folleto ni KID europeos y sin supervisión de la CNMV.',
     'Vender opciones de compra limita lo que se gana si el índice sube y no evita las pérdidas si baja: puedes perder dinero.',
     'Solo se suscribe y reembolsa con el gestor, a través de un distribuidor; no se puede vender a otra persona ni en un mercado.',
     'El reparto mensual no está garantizado y puede salir del capital, lo que reduce el valor de tu inversión.'],
    [GF, GK, GO], DESC_G,
    [{'etiqueta': 'Proveedor', 'valor': 'OSL (plataforma de activos virtuales con licencia de la SFC de Hong Kong), hoy el único distribuidor'},
     {'etiqueta': 'Gestora', 'valor': 'Mirae Asset Global Investments (Hong Kong) Limited'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones no cotizadas de clase M1 representadas mediante tokens'},
     {'etiqueta': 'Custodia', 'valor': 'Cititrust (fondo); OSL Digital Securities (tokens); agente de transferencias, Citicorp Financial Services'},
     {'etiqueta': 'Clases', 'valor': 'M1 en HKD y M1 en USD (la M1 en RMB no se activa)'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Suscripción diaria en el mercado primario, a través de OSL', GO, FECHA, f'Global X: «{G_OSL}»'),
     ref('Mínimo de inversión', 'Desde 5.000 HKD (clase M1 en HKD) o 5.000 USD (clase M1 en USD); 1.000 en las siguientes', GK, '2026-08-27', f'Documento de datos de la clase tokenizada: «{G_MIN}». «{G_SUB}»'),
     ref('Acceso desde España', 'Sin confirmar desde España: solo a través de OSL, plataforma con licencia en Hong Kong', GO, None, f'Global X: «{G_OSL}»'),
     ref('Reembolso', 'Cada día hábil, solo con el gestor a través del distribuidor; sin mercado secundario', GK, '2026-08-27', f'Documento de datos: «{G_DIA}». «{G_PRI}» «{G_P2P}»'),
     ref('Gastos corrientes', '0,75 % al año (estimado)', GK, '2026-08-27', f'Documento de datos: «{G_GAS}».'),
     ref('Valor liquidativo', '9,26 HKD (clase M1 en HKD) y 0,93 USD (clase M1 en USD)', GF, '2026-12-17', 'Global X: «NAV Per Share (Unlisted Class M1 in HKD) HKD $9.26», «NAV Per Share (Unlisted Class M1 in USD) USD $0.93».')],
    disp([], [], [{'paises': ['HK'], 'requisito': 'Abrir cuenta en OSL y superar su verificación', 'requisitoEn': 'Open an OSL account and pass its verification'}],
         [lit(GO, 'Global X · primer fondo tokenizado · cómo comprarlo', G_OSL)],
         'Hoy solo se compra a través de OSL, plataforma con licencia en Hong Kong. No publica qué otros países admite: España y el resto, sin confirmar.',
         'Today it can only be bought through OSL, a licensed platform in Hong Kong. It does not publish which other countries are accepted: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Fondo de Hong Kong; su distribuidor tiene que tener licencia de la SFC de Hong Kong. No lo supervisa un supervisor de la UE ni la CNMV.', GK, 'Mirae Asset · documento de datos de la clase tokenizada M1'),
     'documentoEspana': crit(False, 'Tiene documento de datos de Hong Kong; no hay folleto ni KID europeos.', GK, 'Mirae Asset · documento de datos de la clase tokenizada M1'),
     'minimoCorto': '5.000 HKD o 5.000 USD', 'salidaCorta': 'Reembolso diario con el gestor',
     'puntos': [{'texto': 'Custodio del fondo: Cititrust', 'fuente': tr(GK, 'Mirae Asset · documento de datos de la clase tokenizada M1')}]}, {})
OFERTAS = [O1, O2]

NO_ENTRAN = {
    'csop-hkd-money-market-class-t': 'Clase T HKD tokenizada del CSOP Hong Kong Dollar Money Market ETF: el documento pide no ponerle botón de contratación (no se confirma qué distribuidor la vende hoy) y la ficha lo exige. Va en el texto de la nueva plataforma CSOP Asset Management.',
    'wisdomtree-wtpix-epxc-exio': 'WisdomTree EPXC en EX.IO: solo para profesionales de Hong Kong y sin mínimo publicado; la gestora (wisdomtreeprime.com) respondió 403. Va en el texto del radar de EX.IO.',
    'wisdomtree-wtsix-exio': 'WisdomTree WTSIX en EX.IO: lo mismo que EPXC; la gestora (wisdomtreeconnect.com) respondió 403. Va en el texto del radar de EX.IO.',
    'reental-madrid-8': 'Reental MAD-8: su web no acredita ventana de suscripción, mínimo ni unidades disponibles (documento, sección 2).',
    'liqi-creditos-empresas': 'tokens.liqi.com.br volvió a responder 403. No se elude: sigue vencida y sin cifras.',
    'mtbill': 'midas.app respondió 403. No se elude: sigue vencida y sin cifras.',
}
if __name__ == '__main__':
    comprobar_grupo(vars())
    json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'textosEnOfertas': {}, 'noEntran': NO_ENTRAN}, open(os.path.join(AQUI, 'ofertas-nuevas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    for o in OFERTAS: print(o['oferta']['slug'], 'resumen', len(o['oferta']['resumen']), 'título', len(o['oferta']['titulo']))
