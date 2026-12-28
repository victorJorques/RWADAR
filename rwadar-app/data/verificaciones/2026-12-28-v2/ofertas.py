# Entrega 2026-12-28 · las 6 ofertas nuevas del documento del 28/12 que el catálogo no tenía. Cada dato, leído hoy en su fuente:
#   · Securitize: el fondo de empresas privadas de ARK (ARKVX), el de deuda pública de Arca (ArCoin) y sus acciones de EE. UU. en token;
#   · reventa: tres casas de Lofty (releidas/lofty.py, NUEVAS).
# Los folletos de la SEC responden hoy 403 y no se elude: lo que solo dicen ellos no se publica.
# Escribe ofertas-nuevas.json (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-28-v2/ofertas.py
import importlib.util, json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, copia, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

NO_CNMV = 'no consta autorización de un supervisor de la UE ni inscripción en la CNMV.'

# ---------------------------------------------------------------- ARKVX
A, AH = 'arkvx', 'arkvx-html'
A_US = 'The token is currently offered to US retail investors only.'
A_NO = 'ARKVX is not currently available to investors outside of the US, but availability in other markets may come later.'
A_REC = 'Up to 5% of outstanding shares, repurchased at NAV every quarter. Requests may be prorated.'
dice(AH, A_US, A_NO, A_REC, 'Invest from $500', '3.49% Total annual fund expenses', 'A 2% transaction fee applies when you invest.', 'Registered closed-end interval fund', 'holds in custody at BNY Mellon',
     'Your token is an entitlement to that underlying position', 'Open trading on public marketplaces isn’t available at launch.', 'SpaceX 13.8%', '77% In private companies', 'Private allocation 62%')
O1 = oferta(
    'securitize-arkvx', 'securitize', 'Securitize', 'SpaceX, OpenAI y más en un token desde 500 dólares: el fondo ARK Venture (solo EE. UU.)', 'Acciones y capital privado', 'US', 'USD', 'principales', False, False,
    'Un token que representa participaciones del fondo ARK Venture, con participaciones en empresas como SpaceX, OpenAI o Anthropic. Desde 500 USD, solo para particulares de EE. UU.: hoy no se puede comprar desde España.',
    A, None,
    [{'etiqueta': 'Mínimo', 'valor': '500 USD, en USDC'}, {'etiqueta': 'Para quién', 'valor': 'Solo particulares de EE. UU.'},
     {'etiqueta': 'Qué compras', 'valor': 'Un derecho sobre participaciones del fondo; no acciones de SpaceX ni de OpenAI'},
     {'etiqueta': 'Costes', 'valor': '2 % al entrar y 3,49 % al año dentro del fondo'},
     {'etiqueta': 'Salida', 'valor': 'Recompra trimestral de hasta el 5 % del fondo; puede repartirse a prorrata'},
     {'etiqueta': 'Red', 'valor': 'Ethereum, en tu propio monedero aprobado'}],
    ['No se puede comprar desde España: Securitize solo lo ofrece a particulares de EE. UU.',
     'No puedes salir cuando quieras: el fondo recompra cada trimestre como mucho un 5 % de sus participaciones y, si piden más, solo te devuelven una parte. Al lanzarse, el token no cotiza en ningún mercado público.',
     'Buena parte son empresas que no cotizan: su valor es una estimación y puedes perder dinero.',
     'Es caro: un 2 % al entrar, que se resta antes de darte los tokens, y un 3,49 % al año dentro del fondo.',
     'Sin folleto ni KID europeos y sin supervisión de la CNMV.'],
    [A, 'finra-crs'],
    'ARK Venture Fund (ARKVX) es un fondo cerrado registrado en EE. UU. que gestiona ARK Investment Management y con empresas privadas y cotizadas ligadas a la innovación. A 30/06/2026 sus mayores posiciones eran SpaceX (13,8 %), OpenAI (6,3 %) y Anthropic (4,6 %). '
    'Securitize lo ofrece en token en Ethereum desde 500 USD, pagando en USDC: compra las participaciones de la clase D, las guarda en BNY Mellon y emite un token por cada una. Cobra un 2 % al entrar y el fondo un 3,49 % al año. Cada trimestre el fondo recompra hasta un 5 % de sus participaciones; '
    'si se pide más, se reparte a prorrata. El token solo se mueve entre monederos aprobados. Qué se adquiere: un derecho sobre participaciones del fondo guardadas en custodia, no acciones de las empresas que el fondo tiene en cartera.',
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (intermediario registrado en EE. UU., FINRA/SIPC)'}, {'etiqueta': 'Fondo', 'valor': 'ARK Venture Fund, clase D (fondo cerrado con recompras periódicas, registrado en EE. UU.)'},
     {'etiqueta': 'Gestora', 'valor': 'ARK Investment Management LLC'}, {'etiqueta': 'Qué se adquiere', 'valor': 'Un derecho sobre participaciones del fondo guardadas en custodia, no acciones de las empresas que el fondo tiene en cartera'},
     {'etiqueta': 'Custodia', 'valor': 'BNY Mellon guarda las participaciones'}, {'etiqueta': 'Red', 'valor': 'Ethereum'}, {'etiqueta': 'Moneda', 'valor': 'USD (se paga en USDC)'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierta a particulares de EE. UU.', A, FECHA, 'Ficha de Securitize: botón «Buy ARKVX».'),
     ref('Mínimo de inversión', 'Desde 500 USD', A, None, 'Ficha de Securitize: «Invest from $500».'),
     ref('Acceso desde España', 'No disponible: solo se ofrece a particulares de EE. UU.', A, None, f'Preguntas de la ficha: «{A_US}» «{A_NO}»'),
     ref('Salida', 'Recompra trimestral de hasta el 5 % del fondo, quizá solo en parte', A, None, f'Ficha de Securitize: «{A_REC}»'),
     ref('Costes', '2 % al entrar y 3,49 % al año', A, None, 'Ficha de Securitize: «Transaction fee 2%», «3.49% Total annual fund expenses».')],
    disp([], ['*'], [{'paises': ['US'], 'requisito': 'Ser particular en EE. UU., verificar la identidad y tener un monedero aprobado', 'requisitoEn': 'Be a US retail investor, verify your identity and hold an approved wallet'}],
         [lit(AH, 'Securitize · ficha de ARKVX', A_US), lit(AH, 'Securitize · ficha de ARKVX · fuera de EE. UU.', A_NO)],
         'Solo para particulares de EE. UU. Securitize dice que podría llegar a otros países más adelante, sin fecha: hoy no está disponible en España.',
         'US retail investors only. Securitize says it may reach other countries later, with no date: today it is not available in Spain.'),
    {'supervisada': crit(False, f'Fondo registrado en EE. UU. que coloca un intermediario de EE. UU.; {NO_CNMV}', A, 'Securitize · ficha de ARKVX'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos: se ofrece solo en EE. UU.', A, 'Securitize · ficha de ARKVX'),
     'minimoCorto': '500 USD', 'salidaCorta': 'Recompra trimestral limitada',
     'puntos': [{'texto': 'Gestora conocida: ARK Invest', 'fuente': tr(A, 'Securitize · ficha de ARKVX')}, {'texto': 'BNY Mellon guarda las participaciones', 'fuente': tr(A, 'Securitize · ficha de ARKVX')}]}, {})

# ---------------------------------------------------------------- Arca · ArCoin
C, CH = 'arca', 'arca-html'
C_GAS = 'The Fund’s Annual Operating Expense Ratio, as reflected in the current prospectus is 114.11%, however the Adviser has agreed to an expense cap of 0.75% through an expense limitation agreement through April 30, 2024.'
C_REP = 'they do not generally redeem their shares at the option of the shareholder (other than pursuant to the Repurchase Offer Policy)'
C_MED = 'Securities are offered through Securitize Markets, LLC, a broker-dealer registered with the Securities and Exchange Commission'
dice(CH, C_GAS, C_REP, C_MED, 'The Fund is a closed-end fund', 'is the first registered fund to offer digital securities', 'does it guarantee that it will pay any distributions in any particular period')
dice(C, 'Minimum Investment $1K', 'Management Fee: 0.05%', 'Blockchain Admin Fee: 0.20%', 'Dividends: Quarterly ¹ Frequency: Monthly', 'Eligible Investors Retail Investor', 'Distributor & Custodian UMB Bank', 'Available Blockchains Ethereum',
     'consisting primarily of U.S. Government bills and notes', 'Arca Capital Management, LLC')
O2 = oferta(
    'securitize-arca-rcoin', 'securitize', 'Securitize', 'ArCoin: el fondo de deuda pública de EE. UU. que fue el primero en token, desde 1.000 dólares', 'Tesoro y fondos', 'US', 'USD', 'principales', None, False,
    'Participaciones en token de un fondo de Arca que compra sobre todo deuda del Tesoro de EE. UU. Desde 1.000 USD en Securitize. Se sale con recompras mensuales limitadas, y la página arrastra datos de gastos de 2024.',
    C, None,
    [{'etiqueta': 'Mínimo', 'valor': '1.000 USD'}, {'etiqueta': 'Para quién', 'valor': 'También particulares; no dice de qué países'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones del fondo en token (ArCoin); no las letras del Tesoro'},
     {'etiqueta': 'Comisiones', 'valor': '0,05 % de gestión y 0,20 % por la parte blockchain; hay más gastos'},
     {'etiqueta': 'Reparto', 'valor': 'Cada trimestre, si lo hay'}, {'etiqueta': 'Salida', 'valor': 'Recompras mensuales del propio fondo'}],
    ['Los gastos no están claros: la página habla de un 114,11 % al año limitado al 0,75 % hasta el 30/04/2024, una fecha ya pasada. Pide el folleto vigente antes de decidir.',
     'No se vende cuando quieras: es un fondo cerrado que recompra participaciones en las fechas que fija; no hay mercado abierto.',
     'No es un depósito ni una stablecoin: el valor puede bajar y puedes perder dinero.',
     'Está en dólares y es un fondo de EE. UU.: sin folleto ni KID europeos y sin supervisión de la CNMV. No consta que se admita a residentes en España.'],
    [C, 'finra-crs'],
    'Arca U.S. Treasury Fund es un fondo cerrado registrado en EE. UU. que invierte sobre todo en letras y notas del Tesoro. Sus participaciones, llamadas ArCoin, se emiten en Ethereum; según Securitize, fue el primer fondo registrado que lo hizo. Lo gestiona Arca Capital Management y UMB Bank es el custodio. '
    'Securitize Markets lo ofrece desde 1.000 USD, también a particulares, con un 0,05 % de gestión y un 0,20 % por la administración en blockchain. El fondo tiene más gastos: su página cita un 114,11 % anual, limitado al 0,75 % por un acuerdo que, según ese texto, acababa el 30/04/2024. '
    'Hoy no hemos podido abrir el folleto vigente en la SEC para ver el límite actual. Reparte cada trimestre, si hay qué repartir, y se sale con las recompras del fondo. Qué se adquiere: participaciones digitales del fondo, no los títulos del Tesoro.',
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (intermediario registrado en EE. UU., FINRA/SIPC)'}, {'etiqueta': 'Fondo', 'valor': 'Arca U.S. Treasury Fund (fondo cerrado con recompras periódicas, registrado en EE. UU.)'},
     {'etiqueta': 'Gestora', 'valor': 'Arca Capital Management, LLC'}, {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones digitales del fondo, no los títulos del Tesoro'},
     {'etiqueta': 'Custodia', 'valor': 'UMB Bank'}, {'etiqueta': 'Red', 'valor': 'Ethereum'}, {'etiqueta': 'Moneda', 'valor': 'USD'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En el catálogo de fondos de Securitize', C, FECHA, 'Ficha de Securitize: «Subscription Frequency: Instant», «Create Account».'),
     ref('Mínimo de inversión', 'Desde 1.000 USD', C, None, 'Ficha de Securitize: «Minimum Investment $1K».'),
     ref('Acceso desde España', 'Sin confirmar: admite a particulares, pero no publica de qué países', C, None, 'Ficha de Securitize: «Eligible Investors Retail Investor».'),
     ref('Salida', 'Recompras mensuales del fondo; no hay venta libre', C, None, f'Ficha de Securitize: «Frequency: Monthly». Nota sobre este tipo de fondos: «{C_REP}».'),
     ref('Gastos que cita la página', '114,11 % al año, limitado al 0,75 % hasta el 30/04/2024', C, '2024-04-30', f'Letra pequeña de la ficha: «{C_GAS}» Es un texto antiguo; no hemos podido leer el límite vigente.')],
    disp([], [], [], [lit(CH, 'Securitize · ficha de ArCoin', C_MED), lit(C, 'Securitize · ficha de ArCoin · quién', 'Eligible Investors Retail Investor')],
         'Admite a particulares que pasen el alta de Securitize, pero no publica en qué países: España y el resto, sin confirmar.',
         'It accepts retail investors who pass Securitize’s onboarding, but does not publish in which countries: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, f'Fondo registrado en EE. UU.; {NO_CNMV}', C, 'Securitize · ficha de ArCoin'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos publicados para este fondo.', C, 'Securitize · ficha de ArCoin'),
     'minimoCorto': '1.000 USD', 'salidaCorta': 'Recompras mensuales del fondo',
     'puntos': [{'texto': 'Invierte en deuda del Tesoro de EE. UU.', 'fuente': tr(C, 'Securitize · ficha de ArCoin')}]}, {})

# ---------------------------------------------------------------- Securitize Stocks
K, KH, KT, KC, KM = 'stocks', 'stocks-html', 'stocks-tarifas', 'stocks-condiciones', 'stocks-mercado'
K_PAI = 'Securitize Stocks are available in the U.S., the EU and other eligible markets.'
K_JUR = 'CETs may not be available in all jurisdictions or to all Users.'
K_DER = 'you’re buying a security entitlement to a company share, rather than the share itself'
K_HOR = 'Trading is available from 9:00 PM ET on Sunday until 5:30 PM ET on Friday.'
K_2 = 'A commission of 2% applies to each CET purchase transaction'
K_UE = 'In the European Union, securities are offered through Securitize Europe Brokerage and Markets, S.V., S.A., a Spanish investment firm supervised by the Comisión Nacional del Mercado de Valores.'
dice(KH, K_PAI, K_DER, K_HOR, 'Each trade has a 0.10% platform fee, paid in USDC.', 'You can also buy fractional shares', 'The shares backing your tokens are never lent out', 'Dividends are paid to your wallet in USDC',
     'holders are not registered shareholders of the underlying issuer unless they convert', 'It pauses every weekday from 5:30 PM to 9:00 PM ET', 'You don’t need to be an accredited investor')
dice(KT, 'CET & ET Commission 0.1%', 'CET Transfer Out $30', 'USDC/USD 0.1%', K_UE)
dice(KC, K_JUR, K_2)
N_CET = len(re.findall(r'\b[A-Z.]+ CET\b', copia(KM)))
assert N_CET == 50, N_CET
O3 = oferta(
    'securitize-stocks-cet', 'securitize', 'Securitize', 'Acciones de Apple, Nvidia o Amazon en tu monedero: así son las de Securitize', 'Acciones y capital privado', 'US', 'USD', 'principales', None, True,
    'Tokens que dan derecho a acciones reales de unas 50 empresas de EE. UU., guardadas una a una. Se compran por fracciones con USDC en Solana. Securitize dice que están disponibles en la UE, sin nombrar España.',
    K, None,
    [{'etiqueta': 'Mínimo', 'valor': 'No lo publica; se pueden comprar fracciones'},
     {'etiqueta': 'Qué compras', 'valor': 'Un derecho sobre una acción guardada para ti; no la acción a tu nombre'},
     {'etiqueta': 'Cuántas hay', 'valor': f'50 empresas en su mercado el {FES}'},
     {'etiqueta': 'Comisión', 'valor': '0,10 % por operación según su web; sus condiciones citan otra'},
     {'etiqueta': 'Horario', 'valor': 'De domingo a viernes con pausas; no abre las 24 horas'},
     {'etiqueta': 'Dividendos y voto', 'valor': 'Sí, según Securitize; los dividendos llegan en USDC'}],
    ['Mira la comisión antes de confirmar: su web y sus tarifas dicen un 0,10 % por operación, pero sus condiciones hablan de un 2 % en cada compra.',
     'No figuras como accionista de la empresa: tienes un derecho sobre una acción que guarda Securitize, salvo que pidas convertirla. Sacarla a otro bróker cuesta 30 USD.',
     'Las acciones bajan y suben: puedes perder dinero. Además, pagas y cobras en USDC, una moneda digital que no es un depósito.',
     'Fuera del horario de la bolsa de EE. UU. puede haber peores precios, y la negociación se para en festivos o si se suspende la acción.',
     'Securitize dice que está disponible en la UE, pero no nombra España ni publica la lista de países: compruébalo al darte de alta.'],
    [K, KT, KC, KM, 'finra-crs'],
    'Securitize Stocks son tokens en Solana ligados a acciones de empresas de EE. UU. como Apple, Nvidia o Microsoft. Por cada token, Securitize dice que compra una acción real y la guarda en una cuenta separada, sin prestarla. Se pagan con USDC desde un monedero propio aprobado y se pueden comprar fracciones, sin ser inversor acreditado. '
    f'El {FES} su mercado enseñaba 50 empresas. La web y las tarifas marcan una comisión del 0,10 % por operación; las condiciones legales citan un 2 % por compra. Se opera de la noche del domingo a la tarde del viernes, hora de Nueva York, con pausas diarias. En la Unión Europea el servicio lo presta Securitize Europe Brokerage and Markets, '
    'sociedad de valores española supervisada por la CNMV; eso no es un aval de cada token. Qué se adquiere: un derecho sobre una acción que Securitize guarda por ti, no la acción a tu nombre.',
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (EE. UU.); en la UE, Securitize Europe Brokerage and Markets, S.V., S.A.'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Un derecho sobre una acción que Securitize guarda por ti, no la acción a tu nombre'},
     {'etiqueta': 'Ejemplos', 'valor': 'Apple, Amazon, Alphabet, Nvidia, Microsoft o Coinbase'}, {'etiqueta': 'Red', 'valor': 'Solana'}, {'etiqueta': 'Moneda', 'valor': 'USD (se paga y se cobra en USDC)'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Mercado abierto con 50 empresas', KM, FECHA, 'Mercado de Securitize: 50 tokens de acciones de tipo CET en la lista, además del suyo propio (SECZ), que funciona de otra manera.'),
     ref('Mínimo de inversión', 'No publicado; se pueden comprar fracciones', K, None, 'Preguntas de Securitize: «You can also buy fractional shares».'),
     ref('Acceso desde España', 'Sin confirmar: dice que está disponible en la UE, sin nombrar España', K, None, f'Preguntas de Securitize: «{K_PAI}» Condiciones: «{K_JUR}»'),
     ref('Salida', 'Vendiéndola cuando el mercado está abierto; se cobra en USDC', K, None, f'Preguntas de Securitize: «You can sell whenever trading is open.» «{K_HOR}»'),
     ref('Comisiones', '0,10 % por operación en la web y en las tarifas; 2 % por compra en las condiciones', KT, None, f'Tarifas de 2026: «CET & ET Commission 0.1%», «CET Transfer Out $30», «USDC/USD 0.1%». Condiciones de Securitize: «{K_2}».'),
     ref('Quién lo ofrece en la UE', 'Securitize Europe Brokerage and Markets, S.V., S.A., supervisada por la CNMV', KT, None, f'Aviso legal de Securitize: «{K_UE}»')],
    disp([], [], [{'paises': ['US'], 'requisito': 'Verificar la identidad y tener un monedero de Solana aprobado', 'requisitoEn': 'Verify your identity and hold an approved Solana wallet'}],
         [lit(KH, 'Securitize Stocks · preguntas frecuentes', K_PAI), lit(KC, 'Securitize · condiciones', K_JUR)],
         'Securitize dice que está disponible en EE. UU., la Unión Europea y otros países admitidos, sin dar la lista. España no aparece nombrada: queda sin confirmar.',
         'Securitize says it is available in the US, the European Union and other eligible countries, without giving the list. Spain is not named: unconfirmed.'),
    {'supervisada': crit(False, 'En la UE la ofrece una sociedad de valores que Securitize declara supervisada por la CNMV; no consta que ningún supervisor haya aprobado estos tokens.', KT, 'Securitize · tarifas y aviso legal'),
     'documentoEspana': crit(False, 'No hemos encontrado un KID ni un documento en castellano para estos tokens.', K, 'Securitize Stocks · página del producto'),
     'minimoCorto': 'Sin publicar; admite fracciones', 'salidaCorta': 'Venta en horario de mercado',
     'puntos': [{'texto': 'Una acción real guardada por cada token', 'fuente': tr(K, 'Securitize Stocks · página del producto')}]}, {})

# ---------------------------------------------------------------- Lofty (reventa)
_s = importlib.util.spec_from_file_location('grupo_lofty', os.path.join(AQUI, 'releidas', 'lofty.py')); _m = importlib.util.module_from_spec(_s); _s.loader.exec_module(_m)
OFERTAS = [O1, O2, O3, *_m.NUEVAS.values()]

NO_ENTRAN = {
    'reity-chile': 'Reity (Chile): inscripción en la CMF en trámite, sin titularidad tokenizada probada ni países admitidos. Queda en seguimiento interno, como pide el documento.',
    'stokr-nueve-emisiones': 'STOKR marca nueve emisiones como activas, pero no dice que se puedan suscribir hoy ni que se admita a residentes en España.',
    'spiko-cinco-clases': 'Las cinco clases más de Spiko de su API y de la AMF no tienen canal comercial abierto comprobado.',
    'el-salvador-pmp-aldt-ebonvd': 'PMP, ALDT002 y EBONVD 14/15 (El Salvador): sin cupo ni mínimo de hoy comprobados.',
    'lofty-dallas-huntington-peoria': 'Tres inmuebles más de Lofty: votos de recompra o de venta y un contrato vencido, sin condiciones vigentes comprobadas.',
    'iquo-fwin-trade-xyz': 'IQUO no acredita tokenización; el plazo de FWIN acabó hoy; Trade.xyz son derivados, no activos respaldados.',
    'liqi-mtbill-dbs-hashkey-jx': 'Sus webs responden 403 y no se elude: siguen vencidas y sin cifras.',
}
if __name__ == '__main__':
    comprobar_grupo(vars())
    json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'textosEnOfertas': {}, 'noEntran': NO_ENTRAN}, open(os.path.join(AQUI, 'ofertas-nuevas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    for o in OFERTAS: print(o['oferta']['slug'], 'resumen', len(o['oferta']['resumen']), 'título', len(o['oferta']['titulo']))
