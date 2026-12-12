# Entrega 2026-12-12.3 · las 19 ofertas del documento del 12/12/2026 que faltaban en el catálogo: 12 participaciones en reventa
# en el mercado de Lofty, los 5 «Stablebonds» de Etherfuse, FACTR (FundBridge y Libeara, anunciado) y BUIDL (BlackRock, en
# Securitize). Cada dato sale de la copia de hoy de su fuente (fuentes/lecturas-ofertas.json: URL, hora UTC, HTTP y SHA-256) y
# cada cita literal se comprueba aquí contra esa copia: si la fuente no lo dice, el guion para.
# Escribe altas-revisadas.json (lo lee altas.py). DGLD no entra: su emisor (Gold Token SA) no está en el radar.
#   python3 rwadar-app/data/verificaciones/2026-12-12.3-v2/ofertas.py
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, U, L, FUERA_UE, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

HORA = lambda fid: L[fid]['horaUtc'][11:16] + ' UTC'


def usd(s):
    """'$1,188,886.5' → '1.188.886,50 USD'; '$465,150' → '465.150 USD'."""
    s = s.replace('$', '')
    ent, _, dec = s.partition('.')
    ent = ent.replace(',', '.')
    return f'{ent},{dec.ljust(2, "0")} USD' if dec else f'{ent} USD'


def pct(s):
    return s.replace('%', '').replace('.', ',') + ' %'


# ====================================================================== Lofty: 12 participaciones en reventa
COMO, TERMS, DFI = 'lofty-como-funciona', 'lofty-terms', 'lofty-dfi'
L_LLC = 'Each property on Lofty is held in its own LLC. When you buy shares, you become a fractional member of that LLC'
L_QUIEN = 'Anyone, both US and international investors, except residents of sanctioned countries. You must be 18 or older and complete identity verification.'
L_COMIS = 'A 2.5% fee on share purchases and a 3% fee on share sales.'
L_SALIDA = 'There is no minimum holding period. List your shares on the 24/7 exchange at any time, at any price you choose. No redemption windows'
L_FISCAL = 'Non-US investors: withholding taxes apply on gains and rent withdrawals.'
L_TOPE = 'no investor can own more than 15% of a single property’s shares'
L_SEC = 'We are not registered with the U.S. Securities and Exchange Commission as a national securities exchange or in any other capacity.'
L_JUR = 'One or more of our Products may not be available or appropriate for use in your jurisdiction.'
L_BROKER = 'This site is operated by Lofty AI, Inc., which is not a registered broker-dealer or investment advisor.'
L_USDL = 'Lofty Marketplace trades are completed using USD Lofty (USDL cryptocurrency) and smart contracts on the Algorand blockchain.'
L_USDL2 = 'USDL and USDC may fluctuate in value.'
L_DFI = 'On November 13, 2026, the Washington State Department of Financial Institutions Division of Securities entered a Statement of Charges (S-22-3480-26-SC01) against Lofty AI, Inc..'
L_DFI2 = 'The Respondent has a right to request a hearing on the Statement of Charges.'
dice(COMO, L_LLC, L_QUIEN, L_COMIS, L_SALIDA, L_FISCAL, L_TOPE)
dice(TERMS, L_SEC, L_JUR)
dice(DFI, L_DFI, L_DFI2, 'unregistered membership interests in real estate limited liability companies')

A_VACACIONAL = 'Es un alquiler vacacional: lo que ingresa depende de las reservas y cambia con la temporada.'
A_CERO = f'El {FES} la ficha mostraba un 0 % de rendimiento por alquiler: en ese momento no estaba repartiendo renta.'


def a_deuda(d, tpv):
    return f'El inmueble tiene una deuda de {usd(d)} sobre un valor total declarado de {usd(tpv)}: si los ingresos no cubren la deuda, los socios son los últimos en cobrar.'


LOFTY = [
 dict(fid='lofty-0-e-45th-st', titulo='Terreno comercial 0 E 45th St · Jacksonville', lugar='Jacksonville (Florida)', tipo='Terreno comercial sin edificar',
      precio='51.25', inv='38', tpv='$128,900', deuda=None, avg='7%', cur='7%',
      que='una parcela comercial sin edificar de 31.451 pies cuadrados (unos 0,72 acres)',
      lits=['vacant commercial parcel located at 0 E 45th Street in Jacksonville, Florida 32208', 'currently unimproved, with no buildings or structures located on the site'],
      avisos=['Es un terreno sin edificar. La ficha lo etiqueta como «Cash Flowing» y muestra un 7 %, pero no hemos leído de dónde sale ese ingreso: no hay edificio que alquilar.']),
 dict(fid='lofty-217-w-stone-st', titulo='Tríplex 217 W Stone St · Gibsonburg', lugar='Gibsonburg (Ohio)', tipo='Casa con tres viviendas en alquiler',
      precio='61.50', inv='50', tpv='$117,450', deuda=None, avg='1.61%', cur='1.61%',
      que='una casa con tres viviendas en alquiler', coda='; según la ficha, no tiene hipoteca.',
      lits=['Free-and-clear triplex in Gibsonburg, Ohio with three units', 'Unit 1 is leased at $600/month through 09/30/2025'],
      avisos=['La descripción de la ficha da alquileres con fechas ya pasadas (un contrato hasta el 30/09/2025): no hemos comprobado cuánto se cobra hoy.']),
 dict(fid='lofty-4506-s-fallwood-ct', titulo='Vivienda 4506 S Fallwood Ct · Columbia', lugar='Columbia (Misuri)', tipo='Vivienda unifamiliar alquilada a su anterior propietario',
      precio='44.90', inv='229', tpv='$465,150', deuda='$275,350', avg='14.27%', cur='14.27%',
      que='una vivienda unifamiliar de 5 dormitorios', coda='; su anterior propietario, ahora copropietario, sigue viviendo en ella de alquiler.',
      lits=['who lives in the property as his primary residence', 'pays investors a 15% rental yield in year 1, 12.5% in year 2, 10% in year 3, and 7.5% each year from year 4 through year 10',
            'option to buy back the shares by March 7, 2035 at 2% appreciation per year, or earlier at $60 per share'],
      avisos=['El alquiler lo paga el anterior propietario, que vive en la casa: todo depende de que él siga pagando. Según la ficha, lo que paga baja con los años: del 15 % el primer año al 7,5 % del cuarto al décimo.',
              'El vendedor puede recomprar las participaciones hasta el 07/03/2035 (con una revalorización del 2 % al año) o antes a 60 USD por participación: lo que puedes ganar con el precio tiene un tope.']),
 dict(fid='lofty-1190-ridgetop-ave', titulo='Dúplex 1190 Ridgetop Ave · Las Cruces', lugar='Las Cruces (Nuevo México)', tipo='Casa con dos viviendas en alquiler',
      precio='41.97', inv='199', tpv='$295,200', deuda='$160,600', avg='1.38%', cur='1.38%',
      que='una casa reformada con dos viviendas en alquiler (la principal y una casita aparte)',
      lits=['Renovated duplex at 1190 Ridgetop Avenue configured as a 5-bedroom, 3-bath property with a main home and a separate casita'],
      avisos=[]),
 dict(fid='lofty-2208-murray-ave', titulo='Casa vacacional 2208 Murray Ave · Atlantic City', lugar='Atlantic City (Nueva Jersey)', tipo='Casa de alquiler vacacional',
      precio='17.83', inv='220', tpv='$627,000', deuda='$296,050', avg='0%', cur='0%',
      que='una casa de 5 dormitorios para alquiler vacacional', coda='; según la ficha, tiene licencia de alquiler de corta estancia.',
      lits=['Vacation rental in Atlantic City with a short-term rental license and established seasonal demand, peaking in summer and slowing from October to April'],
      avisos=[A_VACACIONAL]),
 dict(fid='lofty-86-madison-ave', titulo='Dúplex vacacional 86 Madison Ave · Albany', lugar='Albany (Nueva York)', tipo='Casa de dos plantas para alquiler vacacional',
      precio='13.83', inv='77', tpv='$371,050', deuda='$153,138.15', avg='0%', cur='0%',
      que='una casa de dos plantas para alquiler vacacional', donde='en un barrio histórico del centro de Albany (Nueva York)',
      lits=['Duplex vacation rental in downtown Albany located in the historic Pastures neighborhood',
            'Revenue was $7,516.41 and operating expenses were -$8,474.37, resulting in NOI of -$957.96.'],
      avisos=[A_VACACIONAL, 'La última actualización que publica la ficha (julio de 2026) da un resultado negativo: ese mes gastó más de lo que ingresó.']),
 dict(fid='lofty-1048-hilton-rd', titulo='Terreno 1048 Hilton Rd · Cinnaminson', lugar='Cinnaminson (Nueva Jersey)', tipo='Terreno junto al agua, sin edificar',
      precio='55.35', inv='86', tpv='$259,800', deuda=None, avg='6.48%', cur='6.48%',
      que='una parcela de 1,2 acres junto al agua', coda='; según la ficha, no tiene deuda.',
      lits=['1.2-acre waterfront parcel in Burlington County, New Jersey, owned free-and-clear with no debt', 'The owner plans to sell the land in 3–5 years, with a governance vote at that time to determine disposition.',
            '1048 Hilton LLC will pay a 7% rental yield and cover 100% of maintenance costs and property taxes'],
      avisos=['Es un terreno: no hay inquilinos. Según la ficha, la renta la paga la sociedad vendedora, que prevé vender el terreno en 3–5 años con una votación de los socios.']),
 dict(fid='lofty-6601-e-hearn-rd', titulo='Casa vacacional 6601 E Hearn Rd · Scottsdale', lugar='Scottsdale (Arizona)', tipo='Casa de alquiler vacacional con piscina',
      precio='39.51', inv='429', tpv='$2,367,550', deuda='$1,177,050', avg='8.84%', cur='8.84%',
      que='una casa de 5 dormitorios con piscina e instalaciones deportivas, para alquiler vacacional',
      lits=['Guest-favorite short-term rental with four years of operating history in Scottsdale', 'featuring 5 bedrooms, 4 bathrooms'],
      avisos=[A_VACACIONAL]),
 dict(fid='lofty-1317-south-solano-dr', titulo='Edificio mixto 1317 South Solano Dr · Las Cruces', lugar='Las Cruces (Nuevo México)', tipo='Edificio con 7 viviendas y 1 local',
      precio='20.80', inv='294', tpv='$761,450', deuda='$494,900', avg='0%', cur='0%',
      que='un edificio reformado con 7 viviendas y 1 local comercial',
      lits=['8-unit mixed-use property in Las Cruces consisting of 7 residential units and 1 retail unit'],
      avisos=[]),
 dict(fid='lofty-29172-oakwood-st', titulo='Vivienda 29172 Oakwood St · Inkster', lugar='Inkster (Míchigan)', tipo='Vivienda unifamiliar en alquiler',
      precio='27.39', inv='181', tpv='$129,422.93', deuda=None, avg='0%', cur='0%',
      que='una vivienda unifamiliar de 3 dormitorios', donde='en Inkster (Míchigan), en el área de Detroit',
      lits=['Single-family home located in Inkster, Michigan in the Detroit area', 'occupied on a 1-year lease renewal from 06/10/2025 to 06/09/2026 at $1,155 per month'],
      avisos=['La ficha describe un contrato de alquiler que acababa el 09/06/2026; no hemos comprobado si hoy está alquilada.']),
 dict(fid='lofty-9-country-club-ln-n', titulo='Casa vacacional 9 Country Club Ln N · Briarcliff Manor', lugar='Briarcliff Manor (Nueva York)', tipo='Casa de alquiler vacacional',
      precio='16.40', inv='290', tpv='$1,963,650', deuda='$1,188,886.5', avg='0%', cur='0%',
      que='una casa de 4 dormitorios con vistas al río Hudson, para alquiler de corta y media estancia',
      lits=['Hudson River-view retreat in Briarcliff Manor, just 25 miles from Midtown Manhattan, offering a premium short- and medium-term rental experience'],
      avisos=[A_VACACIONAL]),
 dict(fid='lofty-222-57th-st', titulo='Casa vacacional 222 57th St · Pittsburgh', lugar='Pittsburgh (Pensilvania)', tipo='Casa de alquiler vacacional',
      precio='49.61', inv='141', tpv='$432,650', deuda='$269,950', avg='9.43%', cur='9.43%',
      que='una casa reformada de 3 dormitorios para alquiler vacacional',
      lits=['Guest-favorite vacation rental in Pittsburgh, featuring a newly renovated 3-bedroom layout'],
      avisos=[A_VACACIONAL]),
]

DISPO_LOFTY = disp([], [], [{'paises': ['*'], 'requisito': 'Ser mayor de edad y pasar la verificación de identidad de Lofty; no admite residentes de países sancionados',
                              'requisitoEn': 'Be of legal age and pass Lofty’s identity verification; residents of sanctioned countries are not accepted'}],
                   [lit(COMO, 'Lofty · Cómo funciona (quién puede invertir)', L_QUIEN), lit(TERMS, 'Lofty · Términos de uso', L_JUR)],
                   'Lofty dice que admite inversores de Estados Unidos y de otros países, salvo los residentes en países sancionados, si son mayores de edad y pasan su verificación de identidad. Sus términos avisan de que sus productos pueden no estar disponibles en tu país. Ningún registro español lo respalda.',
                   'Lofty says it accepts investors from the United States and from other countries, except residents of sanctioned countries, if they are of legal age and pass its identity verification. Its terms warn that its products may not be available in your country. No Spanish register backs this.')

OFERTAS = []
for x in LOFTY:
    f = x['fid']
    pes = x['precio'].replace('.', ',')
    dice(f, f"${x['precio']} /share {x['inv']}", f"Total Property Value {x['tpv']}", f"Debt {x['deuda'] or 'None'}",
         f"Avg Rental Yield {x['avg']} Current Rental Yield {x['cur']}", L_BROKER, L_USDL, L_USDL2, *x['lits'])
    cero = x['cur'] == '0%'
    avisos = [f'El precio es el que marcaba el mercado entre inversores de Lofty el {FES} y cambia: compruébalo antes de operar. No hemos leído el libro de órdenes ni sabemos si hay compradores.']
    if cero:
        avisos.append(A_CERO)
    avisos += x['avisos']
    if x['deuda']:
        avisos.append(a_deuda(x['deuda'], x['tpv']))
    avisos += [
        'Lofty dice en su web que no es un bróker ni un asesor registrado. El 13/11/2026 el regulador de valores del estado de Washington presentó cargos contra ella por vender participaciones sin registrar; es una acusación, no una resolución firme.',
        'Se opera con USDL, una moneda digital de Lofty en la red Algorand; Lofty avisa de que USDL y USDC pueden cambiar de valor. Cobra un 2,5 % al comprar y un 3 % al vender.',
        'Inviertes en un solo inmueble de otro país y en dólares: si no se alquila, pierde valor o baja el dólar, puedes perder parte o todo. Lofty avisa de retenciones fiscales en EE. UU. para los inversores de fuera.',
        'Sociedad de EE. UU. sin registrar. ' + FUERA_UE]
    donde = x.get('donde') or f"en {x['lugar']}"
    resumen = (f"Participaciones de la sociedad (LLC) dueña de {x['que']} {donde}, EE. UU.{x.get('coda', '')} Se compran y se venden entre inversores en el mercado de Lofty; "
               f"el {FES} la ficha marcaba {pes} USD por participación.")
    metricas = [{'etiqueta': 'Precio en el mercado de Lofty', 'valor': f'{pes} USD por participación ({FES})'},
                {'etiqueta': 'Tipo de inmueble', 'valor': x['tipo']},
                {'etiqueta': 'Valor total declarado', 'valor': usd(x['tpv'])},
                {'etiqueta': 'Deuda del inmueble', 'valor': usd(x['deuda']) if x['deuda'] else 'Ninguna, según la ficha'},
                {'etiqueta': 'Comisiones de Lofty', 'valor': '2,5 % al comprar y 3 % al vender'},
                {'etiqueta': 'Salida', 'valor': 'Sin reembolso; solo venta a otro inversor en el mercado de Lofty'},
                {'etiqueta': 'Moneda', 'valor': 'USD (se opera con USDL, en la red Algorand)'}]
    que_adq = 'Participaciones de la sociedad (LLC) dueña del inmueble: tu parte de la renta, voto en las decisiones importantes y la posibilidad de venderlas en el mercado de Lofty.'
    descripcion = resumen + ' Según Lofty, cada inmueble lo pone a la venta un tercero, que conserva al menos el 10 %, y ningún inversor puede tener más del 15 % de un inmueble.' + ' Qué se adquiere: ' + que_adq
    dice(COMO, 'sellers must keep at least 10% of the property’s equity', 'Varies by property, often around $50', 'Includes a 2.5% fee paid to market makers for instant execution', 'votes on key property decisions')
    caracteristicas = [{'etiqueta': 'Proveedor', 'valor': 'Lofty (Lofty AI, Inc.)'},
                       {'etiqueta': 'Entidad que comercializa', 'valor': 'Lofty AI, Inc. lleva la web y el mercado; dice que no es un bróker ni un asesor registrado. Los inmuebles los ponen a la venta terceros.'},
                       {'etiqueta': 'Emisor', 'valor': 'Una sociedad (LLC) de EE. UU. propia de este inmueble'},
                       {'etiqueta': 'Qué se adquiere', 'valor': que_adq},
                       {'etiqueta': 'Moneda', 'valor': 'USD (USDL en la red Algorand)'},
                       {'etiqueta': 'Identificador', 'valor': x['titulo'].split(' · ')[0].split(' ', 1)[1] if not x['titulo'].startswith(('Terreno comercial', 'Edificio mixto', 'Casa vacacional', 'Dúplex vacacional')) else re.sub(r'^(Terreno comercial|Edificio mixto|Casa vacacional|Dúplex vacacional) ', '', x['titulo'].split(' · ')[0])}]
    rend = (f"Avg Rental Yield {x['avg']} … Current Rental Yield {x['cur']}")
    referencias = [
        ref(f'Precio · {FES}', f"${x['precio']} /share", f, FECHA, f'Ficha del inmueble en Lofty ({HORA(f)}). Es el precio del mercado entre inversores y cambia.'),
        ref(f'Inversores · {FES}', x['inv'], f, FECHA, f'Número que muestra la ficha junto al precio ({HORA(f)}).'),
        ref(f'Valor total y deuda · consulta {FES}', f"Total Property Value {x['tpv']} … Debt {x['deuda'] or 'None'}", f, None, 'Bloque «Offering Details» de la ficha. Cifras declaradas por el vendedor; no las hemos contrastado con un registro.'),
        ref(f'Rendimiento por alquiler que muestra Lofty · {FES}', rend, f, FECHA, 'Indicadores de la ficha individual («Avg Rental Yield» y «Current Rental Yield»). Son datos observados ese día, no una previsión ni una promesa.'),
        ref(f'Qué se adquiere · consulta {FES}', L_LLC, COMO, None, 'Página «How it works» de Lofty.'),
        ref(f'Comisiones · consulta {FES}', L_COMIS, COMO, None, 'Página «How it works» de Lofty. Las órdenes a mercado llevan además un 2,5 % para quien da la contrapartida, según la misma página.'),
        ref(f'Supervisión · consulta {FES}', L_BROKER, f, None, 'Aviso legal al pie de la ficha. Sus términos añaden que no está registrada ante la SEC.'),
        ref(f'Procedimiento del regulador · consulta {FES}', L_DFI, DFI, '2026-11-13', 'Regulador de valores del estado de Washington (DFI). Es un pliego de cargos: Lofty puede pedir una vista. No es una resolución firme.'),
        ref('Mínimo de inversión', f'Desde {pes} USD la participación en reventa ({FES[:5]})', f, FECHA, f'Redacción en castellano del precio leído en la ficha el {FES}. Lofty dice que el precio de una participación cambia de un inmueble a otro y suele rondar los 50 USD o menos; lo fija el mercado.'),
        ref('Acceso desde España', 'Sin confirmar: Lofty dice que admite inversores de fuera de EE. UU. tras verificar su identidad; ningún registro español lo respalda', COMO, None,
            f'Lofty, «How it works»: «{L_QUIEN}». Sus términos avisan de que sus productos pueden no estar disponibles en cada país. No hemos comprobado el alta desde España.'),
        ref('Salida', 'Sin reembolso: vendes a otros inversores en el mercado de Lofty si hay comprador (3 % de comisión)', COMO, None,
            f'Lofty, «How it works»: «{L_SALIDA}». No hemos leído el libro de órdenes de este inmueble.'),
    ]
    transparencia = {
        'supervisada': crit(False, 'Lofty dice en su web que no es un bróker ni un asesor registrado; no tiene licencia de un supervisor del EEE ni está registrada en la CNMV.', f, 'Lofty · aviso legal de la ficha («not a registered broker-dealer or investment advisor»)'),
        'documentoEspana': crit(False, 'No hay folleto ni KID: son participaciones de una sociedad de EE. UU. que se compran en el mercado de Lofty.', COMO, 'Lofty · Cómo funciona (participaciones de una LLC, sin folleto ni KID)'),
        'minimoCorto': f'Desde {pes} USD la participación ({FES[:5]})', 'salidaCorta': 'Reventa en Lofty, si hay comprador',
        'puntos': [{'texto': 'Reventa entre inversores en Lofty', 'fuente': tr(f, 'Fuente de la ficha · Lofty')}]}
    OFERTAS.append(oferta(f, 'lofty', 'Lofty', x['titulo'], 'Inmobiliario', 'US', 'USD', 'secundario', None, False, resumen, f, None, metricas, avisos,
                          [f, COMO, TERMS, DFI], descripcion, caracteristicas, referencias, DISPO_LOFTY, transparencia, {}))

# ====================================================================== Etherfuse: 5 Stablebonds
SB, LEG, CUS = 'etherfuse-stablebonds', 'etherfuse-legal', 'etherfuse-custodia'
E_TOKEN = 'Cada token representa una participación económica proporcional cuyo valor se basa en el valor neto de los activos (NAV) del fondo subyacente de deuda soberana bajo custodia regulada.'
E_REEMB = 'Los Stablebonds pueden redimirse por fiat a NAV cualquier día hábil. Sin bloqueos, sin restricciones.'
E_PROY = 'Las proyecciones son estimaciones basadas en las tasas APY actuales y no consideran capitalización compuesta ni fluctuaciones cambiarias.'
E_PAISES = 'Etherfuse services are not available to individuals in the following countries:'
E_CNBV = 'On April 16, 2024, the CNBV issued the Resolution P090/2024'
E_EMISOR = 'Etherfuse Mx, S.A. de C.V. ("Etherfuse Mx" or "Etherfuse®"), as part of the same business group of Etherfuse Liquid, by reverse solicitation'
E_SUIZA = 'Stablebonds are registered as ledger-based securities under Article 973d of the Swiss Code of Obligations'
E_NOAUT = 'does not require authorization, registration or concession by the Mexican financial regulator'
E_USDC = 'upon payment made by the customer through USDC'
E_ANCLA = 'no están anclados a una unidad de moneda fiat'
dice(SB, E_TOKEN, E_REEMB, E_PROY, E_ANCLA, 'Stellar Solana Monad Base Polygon Avalanche')
dice(LEG, E_PAISES, E_CNBV, E_EMISOR, E_SUIZA, E_NOAUT, E_USDC,
     'Afghanistan; Belarus; Central African Republic; Congo, Democratic Republic of the; Cuba; Guinea-Bissau; Haiti; Iran; Iraq; Korea, Democratic People\'s Republic of; Lebanon; Libya; Mali; Myanmar; Nicaragua; Russian Federation; Somalia; South Sudan; Sudan; Syrian Arab Republic; United States; Venezuela; Yemen')
dice(CUS, 'An independent third party conducts regular attestation reports')
dice(LEG, 'by reverse solicitation -that is, by means of a private and direct invitation-', 'Identity verification will not complete for residents of these countries.')
EXCLUIDOS = ['AF', 'BY', 'CF', 'CD', 'CU', 'GW', 'HT', 'IR', 'IQ', 'KP', 'LB', 'LY', 'ML', 'MM', 'NI', 'RU', 'SO', 'SS', 'SD', 'SY', 'US', 'VE', 'YE']
DISPO_ETH = disp([], EXCLUIDOS, [],
                 [lit(LEG, 'Etherfuse · Preguntas legales (países restringidos)', E_PAISES)],
                 'Etherfuse publica una lista de 23 países a cuyos residentes no atiende, entre ellos Estados Unidos. España y los demás no aparecen excluidos, pero eso no confirma que puedas contratar: Etherfuse verifica tu identidad antes de darte de alta y no hemos comprobado ese paso.',
                 'Etherfuse publishes a list of 23 countries whose residents it does not serve, including the United States. Spain and the rest are not excluded, but that does not confirm you can sign up: Etherfuse verifies your identity before opening an account and we have not checked that step.')
ETH = [
 dict(t='cetes', nombre='CETES', titulo='CETES de Etherfuse: deuda de México a corto plazo en un token', moneda='MXN', que='deuda a corto plazo del Gobierno de México (CETES)',
      apy='5.34%', precio='1,196473 MXN', circ='79.465.425 MXN', atest='82.960.132 MXN', cob='104%', rating='BBB-',
      custodia='BBVA México, Casa de Bolsa BASE y Actinver, según la ficha', lcus=['Banco Bilbao Vizcaya Argentaria, S.A.', 'Casa de Bolsa BASE', 'Grupo Financiero Actinver, S.A. de C.V.'],
      divisa='pesos mexicanos', extra=[]),
 dict(t='tesouro', nombre='TESOURO', titulo='TESOURO de Etherfuse: deuda pública de Brasil en un token', moneda='BRL', que='deuda pública de Brasil',
      apy='11.86%', precio='1,290929 BRL', circ='2.691.304 BRL', atest='2.710.161 BRL', cob='101%', rating='BB',
      custodia='B3 (la bolsa de Brasil), según la ficha', lcus=['B3 SA Brasil Bolsa Balcao'],
      divisa='reales brasileños', extra=['La ficha da a esta deuda una calificación BB, por debajo del grado de inversión: el porcentaje alto va con más riesgo de impago y de moneda.']),
 dict(t='eurob', nombre='EUROB', titulo='EUROB de Etherfuse: deuda pública europea en un token', moneda='EUR', que='deuda pública de países de la Unión Europea',
      apy='2.16%', precio='1,034592 €', circ='505 €', atest='7752 €', cob='>125%', rating='AAA',
      custodia='Un fondo de Spiko (custodio: CACEIS), según la ficha', lcus=['RESERVAS EN CUSTODIA DE Spiko', 'CACEIS'],
      divisa=None, extra=['Es muy pequeño: según su informe del 25/11/2026 solo había 505 € en circulación.']),
 dict(t='gilts', nombre='GILTS', titulo='GILTS de Etherfuse: deuda del Reino Unido en un token', moneda='GBP', que='deuda pública del Reino Unido (gilts)',
      apy='3.72%', precio='1,07736 GBP', circ='52.996 GBP', atest='92.274 GBP', cob='>125%', rating='AA-',
      custodia='Archax, según la ficha', lcus=['RESERVAS EN CUSTODIA DE Archax'],
      divisa='libras esterlinas', extra=[]),
 dict(t='ustry', nombre='USTRY', titulo='USTRY de Etherfuse: deuda del Tesoro de EE. UU. en un token', moneda='USD', que='deuda del Tesoro de Estados Unidos',
      apy='3.47%', precio='1,083362 US$', circ='12.456.724 US$', atest='12.481.298 US$', cob='100%', rating='AA+',
      custodia='Un fondo de Spiko (custodios: CACEIS y BNY Mellon) y Surus Trust Company, según la ficha', lcus=['RESERVAS EN CUSTODIA DE Spiko', 'CACEIS and BNY Mellon', 'Surus Trust Company, LLC'],
      divisa='dólares', extra=[]),
]
for x in ETH:
    f = 'etherfuse-' + x['t']
    l_res = f"EN CIRCULACIÓN {x['circ']} ATESTIGUADO {x['atest']} COBERTURA {x['cob']} Reportado el 25 de noviembre de 2026"
    dice(f, f"APY ACTUAL {x['apy']}", x['precio'], l_res, 'Algunas regiones y países no están disponibles. Consulta los países restringidos.',
         f"Calificación crediticia {x['rating']}", f"Compra {x['nombre']} en la app", *x['lcus'])
    apy = pct(x['apy'])
    avisos = [
        'No compras los bonos: el token te da un derecho económico sobre un fondo de deuda que Etherfuse compra y guarda a través de terceros. Dependes de que Etherfuse y esos custodios cumplan.',
        'Lo vende Etherfuse Mx, S.A. de C.V., una sociedad mexicana. Según su web, el supervisor mexicano (CNBV) resolvió el 16/04/2024 que los tokens de una sociedad de su grupo no necesitan autorización ni registro: no es un fondo supervisado, y dice que lo ofrece solo por invitación privada y directa.',
        f'El {apy} es el APY que mostraba la ficha el {FES}: cambia y no es una promesa. Etherfuse avisa de que sus proyecciones no cuentan con las variaciones de la divisa.']
    if x['divisa']:
        avisos.append(f"El token sigue a una deuda en {x['divisa']} y se paga con USDC: si esa moneda o el dólar bajan frente al euro, puedes perder aunque la deuda pague.")
    else:
        avisos.append('La deuda es en euros, pero se compra con USDC (dólares digitales): al entrar y al salir hay un cambio de moneda.')
    avisos += x['extra']
    avisos += ['Etherfuse no atiende a residentes de 23 países, entre ellos Estados Unidos. España no está en esa lista, pero no hemos comprobado el alta ni si hay un mínimo.',
               'Sociedad mexicana sin licencia financiera. ' + FUERA_UE]
    resumen = (f"Token de Etherfuse que sigue a {x['que']}. Cada token es una parte del valor de un fondo de esa deuda que Etherfuse guarda con terceros; "
               f"según Etherfuse, se puede reembolsar a su valor cualquier día hábil. El {FES} la ficha mostraba un APY del {apy}, que cambia.")
    metricas = [{'etiqueta': 'Mínimo', 'valor': 'No publicado en la ficha'},
                {'etiqueta': 'APY que muestra Etherfuse', 'valor': f'{apy} el {FES}; cambia y no es una promesa'},
                {'etiqueta': 'Precio del token', 'valor': f"{x['precio']} ({FES})"},
                {'etiqueta': 'Reservas', 'valor': f"Cobertura del {x['cob'].replace('%', ' %').replace('>', 'más del ')} según el informe del 25/11/2026"},
                {'etiqueta': 'Dónde están las reservas', 'valor': x['custodia']},
                {'etiqueta': 'Reembolso', 'valor': 'A su valor cualquier día hábil, según Etherfuse'},
                {'etiqueta': 'Calificación de la deuda', 'valor': f"{x['rating']}, según la ficha"},
                {'etiqueta': 'Redes', 'valor': 'Stellar, Solana, Monad, Base, Polygon y Avalanche'}]
    que_adq = 'Un token («Stablebond») que representa una participación económica proporcional en un fondo de deuda pública bajo custodia de terceros; no es la titularidad directa de los bonos. Etherfuse lo inscribe como valor registrado en un libro distribuido según el derecho suizo.'
    descripcion = resumen + ' Se compra en la aplicación de Etherfuse pagando con USDC.' + ' Qué se adquiere: ' + que_adq
    caracteristicas = [{'etiqueta': 'Proveedor', 'valor': 'Etherfuse'},
                       {'etiqueta': 'Entidad que comercializa', 'valor': 'Etherfuse Mx, S.A. de C.V. (México), por invitación privada y directa según su web'},
                       {'etiqueta': 'Emisor', 'valor': 'Etherfuse Mx, S.A. de C.V.'},
                       {'etiqueta': 'Qué se adquiere', 'valor': que_adq},
                       {'etiqueta': 'Moneda', 'valor': f"{x['moneda']} (se compra con USDC)"},
                       {'etiqueta': 'Identificador', 'valor': x['nombre']}]
    referencias = [
        ref(f'APY que muestra la ficha · {FES}', f"APY ACTUAL {x['apy']}", f, FECHA, f'Ficha del producto en Etherfuse ({HORA(f)}). Dato observado ese día; cambia.'),
        ref(f'Precio del token · {FES}', x['precio'], f, FECHA, f'Ficha del producto en Etherfuse ({HORA(f)}).'),
        ref('Reservas · informe del 25/11/2026', l_res, f, '2026-11-25', 'Bloque «Reservas» de la ficha, con el informe de un tercero. No hemos leído el PDF del informe.'),
        ref(f'Qué se adquiere · consulta {FES}', E_TOKEN, SB, None, 'Página «Stablebonds» de Etherfuse.'),
        ref(f'Emisor y supervisión · consulta {FES}', E_EMISOR, LEG, None, 'Preguntas legales de Etherfuse. La misma página cita la resolución P090/2024 de la CNBV (16/04/2024), según la cual los tokens de Etherfuse Liquid no necesitan autorización, registro ni concesión.'),
        ref(f'Forma jurídica del token · consulta {FES}', E_SUIZA, LEG, None, 'Preguntas legales de Etherfuse. El derecho suizo rige el token; la deuda que lo respalda, el de su país.'),
        ref('Mínimo de inversión', 'No publicado: la ficha de Etherfuse no da un mínimo', f, None, 'La ficha del producto y la página «Stablebonds» no dan un importe mínimo.'),
        ref('Acceso desde España', 'Sin confirmar: España no está entre los 23 países que Etherfuse excluye; alta sin comprobar', LEG, None,
            f'Preguntas legales de Etherfuse: «{E_PAISES}» y la lista, que incluye Estados Unidos. Que un país no esté excluido no confirma que se pueda contratar.'),
        ref('Reembolso', 'A su valor cualquier día hábil, según Etherfuse; plazos y costes sin comprobar', SB, None, f'Página «Stablebonds»: «{E_REEMB}».'),
    ]
    transparencia = {
        'supervisada': crit(False, 'Etherfuse Mx es una sociedad mexicana sin licencia financiera; no la supervisa un regulador del EEE ni está registrada en la CNMV.', LEG, 'Etherfuse · Preguntas legales (situación regulatoria)'),
        'documentoEspana': crit(False, 'No hay folleto ni KID europeos.', f, f"Etherfuse · ficha de {x['nombre']} (sin folleto ni KID)"),
        'minimoCorto': 'Sin mínimo publicado', 'salidaCorta': 'Reembolso en día hábil, según Etherfuse',
        'puntos': [{'texto': 'Informe de reservas del 25/11/2026', 'fuente': tr(f, 'Fuente de la ficha · Etherfuse')}]}
    OFERTAS.append(oferta(f, 'etherfuse', 'Etherfuse', x['titulo'], 'Tesoro y fondos', 'MX', x['moneda'], 'principales', None, False, resumen, f, None, metricas, avisos,
                          [f, SB, LEG, CUS], descripcion, caracteristicas, referencias, DISPO_ETH, transparencia, {}))

# ====================================================================== FACTR (anunciado; en camino)
FA = 'libeara-factr'
F_ANUNCIO = 'have announced the launch of the Delta Strategic Premia Yield On-Chain Fund (“FACTR”), a new tokenised fund targeting accredited and institutional investors'
F_ESTR = 'The strategy aims to achieve a total return in excess of the ICE BofA US 3-Month Treasury Bill Index over an investment horizon of 3 to 5 years with a target volatility of 10%'
F_BNY = 'BNY, its affiliates, strategies and investment products are not the issuer, distributor or placement agent of FACTR'
F_INDEP = 'FACTR is issued and managed independently by FundBridge Capital.'
F_PAPEL = 'Libeara provides the tokenisation infrastructure to FACTR, while FundBridge Capital serves as the fund manager.'
dice(FA, F_ANUNCIO, F_ESTR, F_BNY, F_INDEP, F_PAPEL, 'FundBridge Capital, a Singapore-licensed fund management company')
res = ('Fondo tokenizado anunciado por la gestora de Singapur FundBridge Capital con la tecnología de Libeara: pone el dinero en una estrategia sistemática de varios factores de BNY Investments. '
       'Solo para inversores acreditados e institucionales. El comunicado anuncia el lanzamiento; no hemos comprobado que ya se pueda suscribir.')
OFERTAS.append(oferta(
    FA, 'libeara', 'Libeara', 'FACTR: el fondo tokenizado de FundBridge y Libeara sobre una estrategia de BNY Investments, solo para acreditados', 'Tesoro y fondos', 'SG', 'USD',
    'en_camino', None, False, res, FA, None,
    [{'etiqueta': 'Mínimo', 'valor': 'No publicado en el comunicado'},
     {'etiqueta': 'Quién puede invertir', 'valor': 'Solo inversores acreditados e institucionales'},
     {'etiqueta': 'Gestora', 'valor': 'FundBridge Capital (Singapur); Libeara pone la tecnología'},
     {'etiqueta': 'Estrategia', 'valor': 'Dynamic Factor Premia V10, de BNY Investments, con una volatilidad objetivo del 10 %'},
     {'etiqueta': 'Estado', 'valor': f'Anunciado; suscripción sin comprobar ({FES})'}],
    ['No es para particulares: el comunicado lo dirige solo a inversores acreditados e institucionales.',
     'El comunicado anuncia el lanzamiento, pero no da fecha, mínimo, comisiones ni cómo se suscribe o se reembolsa: no hemos comprobado que esté abierto.',
     'BNY no emite, distribuye ni respalda el fondo: quien invierte lo hace en FACTR, que gestiona FundBridge Capital, y no tiene derechos frente a BNY ni sobre sus estrategias.',
     'La estrategia busca superar a las letras del Tesoro de EE. UU. a 3 meses en un plazo de 3 a 5 años, con una volatilidad objetivo del 10 %: su valor sube y baja, y puedes perder dinero.',
     'Fondo de Singapur. ' + FUERA_UE],
    [FA],
    res + ' Qué se adquiere: Participaciones tokenizadas del Delta Strategic Premia Yield On-Chain Fund («FACTR»), que gestiona FundBridge Capital; no dan ningún derecho frente a BNY ni sobre sus estrategias.',
    [{'etiqueta': 'Proveedor', 'valor': 'Libeara (tecnología de tokenización)'},
     {'etiqueta': 'Entidad que comercializa', 'valor': 'FundBridge Capital, gestora con licencia en Singapur según el comunicado'},
     {'etiqueta': 'Emisor', 'valor': 'Delta Strategic Premia Yield On-Chain Fund («FACTR»)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones tokenizadas del Delta Strategic Premia Yield On-Chain Fund («FACTR»), que gestiona FundBridge Capital; no dan ningún derecho frente a BNY ni sobre sus estrategias.'},
     {'etiqueta': 'Moneda', 'valor': 'Sin publicar en el comunicado (su referencia son las letras del Tesoro de EE. UU.)'},
     {'etiqueta': 'Identificador', 'valor': 'FACTR'}],
    [ref(f'Anuncio · consulta {FES}', F_ANUNCIO, FA, None, 'Comunicado de FundBridge Capital y Libeara en la web de Libeara; la página no lleva fecha visible.'),
     ref(f'Estrategia · consulta {FES}', F_ESTR, FA, None, 'Mismo comunicado. Es un objetivo, no un resultado.'),
     ref(f'Papel de BNY · consulta {FES}', F_BNY, FA, None, 'Nota final del comunicado.'),
     ref('Mínimo de inversión', 'No publicado en el comunicado', FA, None, 'El comunicado no da un importe mínimo.'),
     ref('Acceso desde España', 'No disponible para particulares: solo inversores acreditados e institucionales; países sin publicar', FA, None,
         f'Comunicado: «{F_ANUNCIO}». No dice desde qué países se puede invertir.'),
     ref('Reembolso', 'Sin leer: el comunicado no da plazos ni condiciones de reembolso', FA, None, 'El comunicado solo dice que la tokenización agiliza la liquidación de suscripciones y reembolsos.')],
    disp([], [], [], [lit(FA, 'Libeara · comunicado de FACTR', 'a new tokenised fund targeting accredited and institutional investors')],
         'El comunicado solo dice que el fondo se dirige a inversores acreditados e institucionales; no dice desde qué países se puede invertir.',
         'The press release only says the fund targets accredited and institutional investors; it does not say from which countries you can invest.'),
    {'supervisada': crit(False, 'El comunicado presenta a FundBridge Capital como gestora con licencia en Singapur; no la supervisa un regulador del EEE ni está registrada en la CNMV.', FA, 'Libeara · comunicado de FACTR'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos; el fondo se dirige a inversores acreditados e institucionales.', FA, 'Libeara · comunicado de FACTR'),
     'minimoCorto': 'Sin publicar', 'salidaCorta': 'Sin publicar', 'puntos': []}, {}))
dice(FA, 'streamlines the settlement of subscriptions and redemptions', 'diversified, systematic multi-factor strategy')

# ====================================================================== BUIDL (BlackRock, en Securitize)
BU = 'securitize-buidl'
B_NAV = 'Seeks a stable $1 NAV with consistent value and strong liquidity.'
B_KYC = 'BUIDL adheres to high KYC/AML standards and only permits token transfers to whitelisted investors.'
B_ACT = 'core investments of overnight repo and 3-month Treasuries'
B_DIV = 'Leverage daily dividend payouts on your BUIDL balance, with distributions minted directly to your wallet daily.'
B_RED = 'including Aptos, Arbitrum, Avalanche, Ethereum, Optimism, and Polygon'
B_RIESGO = 'You could lose money by investing in the Fund. Although the Fund seeks to preserve the value of your investment at $1.00 per share, it cannot guarantee it will do so.'
B_INV = 'The term “Investors,” as used on this website, generally refers to accredited investors where applicable.'
B_SM = 'Securities are offered through Securitize Markets, LLC (“Securitize Markets”), a registered broker-dealer and member of FINRA/SIPC.'
B_FDIC = 'An investment in the Fund is not insured or guaranteed by the Federal Deposit Insurance Corporation or any other government agency.'
dice(BU, 'BlackRock USD Institutional Digital Liquidity Fund', B_NAV, B_KYC, B_ACT, B_DIV, B_RED, B_RIESGO, B_INV, B_SM, B_FDIC, 'Managed by the world\'s largest asset manager, BlackRock.')
res = ('Fondo institucional de liquidez en dólares de BlackRock, tokenizado por Securitize. Busca mantener cada participación en 1 USD con repos a un día y letras del Tesoro de EE. UU. a 3 meses, '
       'y reparte dividendos cada día en forma de tokens. Solo pueden tenerlo los inversores que Securitize admite en su lista; no es para particulares.')
OFERTAS.append(oferta(
    BU, 'securitize', 'Securitize', 'BUIDL: el fondo de liquidez en dólares de BlackRock tokenizado por Securitize, para institucionales', 'Tesoro y fondos', 'US', 'USD',
    'principales', None, False, res, BU, None,
    [{'etiqueta': 'Mínimo', 'valor': 'No publicado en la página'},
     {'etiqueta': 'Quién puede invertir', 'valor': 'Solo inversores que Securitize admite en su lista; fondo institucional'},
     {'etiqueta': 'Gestora', 'valor': 'BlackRock'},
     {'etiqueta': 'En qué invierte', 'valor': 'Repos a un día y letras del Tesoro de EE. UU. a 3 meses'},
     {'etiqueta': 'Dividendos', 'valor': 'Cada día, en tokens que llegan a tu cartera'},
     {'etiqueta': 'Redes', 'valor': 'Aptos, Arbitrum, Avalanche, Ethereum, Optimism y Polygon, entre otras'}],
    ['No es para particulares: es un fondo institucional y el token solo se puede enviar a carteras de inversores que Securitize ha admitido. La página no publica el mínimo ni los países.',
     'Busca mantener cada participación en 1 USD, pero la propia página avisa de que no puede asegurarlo y de que puedes perder dinero; no lo cubre ningún seguro de depósitos.',
     'Está en dólares: si el dólar baja frente al euro, pierdes valor aunque el fondo cumpla.',
     'El token añade riesgos de contrato, de cartera y de red a los del fondo.',
     'Fondo para inversores institucionales fuera de la UE. ' + FUERA_UE],
    [BU],
    res + ' Qué se adquiere: Participaciones del BlackRock USD Institutional Digital Liquidity Fund en forma de token (BUIDL), que solo se pueden transferir entre carteras admitidas por Securitize.',
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize'},
     {'etiqueta': 'Entidad que comercializa', 'valor': 'Securitize Markets, LLC, bróker registrado en EE. UU. y miembro de FINRA y SIPC, según su web'},
     {'etiqueta': 'Emisor', 'valor': 'BlackRock USD Institutional Digital Liquidity Fund (gestora: BlackRock)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones del BlackRock USD Institutional Digital Liquidity Fund en forma de token (BUIDL), que solo se pueden transferir entre carteras admitidas por Securitize.'},
     {'etiqueta': 'Moneda', 'valor': 'USD'},
     {'etiqueta': 'Identificador', 'valor': 'BUIDL'}],
    [ref(f'Valor objetivo · consulta {FES}', B_NAV, BU, None, 'Página de BUIDL en Securitize. Es un objetivo; la misma página avisa de que no puede asegurarlo.'),
     ref(f'En qué invierte · consulta {FES}', B_ACT, BU, None, 'Página de BUIDL en Securitize.'),
     ref(f'Dividendos · consulta {FES}', B_DIV, BU, None, 'Página de BUIDL en Securitize.'),
     ref(f'Quién puede tenerlo · consulta {FES}', B_KYC, BU, None, 'Página de BUIDL en Securitize.'),
     ref(f'Riesgos · consulta {FES}', B_RIESGO, BU, None, 'Nota al pie de la página de BUIDL.'),
     ref(f'Entidad que comercializa · consulta {FES}', B_SM, BU, None, 'Aviso legal al pie de la página.'),
     ref('Mínimo de inversión', 'No publicado en la página de Securitize', BU, None, 'La página de BUIDL no da un importe mínimo.'),
     ref('Acceso desde España', 'Sin confirmar: fondo institucional; solo inversores que Securitize admite en su lista, sin países publicados', BU, None,
         f'Página de BUIDL: «{B_KYC}». El aviso legal añade: «{B_INV}». No dice desde qué países se puede invertir.'),
     ref('Reembolso', 'Sin leer: la página no da plazos ni condiciones de reembolso', BU, None, 'La página de BUIDL habla de liquidez, pero no publica cómo ni cuándo se reembolsa.')],
    disp([], [], [], [lit(BU, 'Securitize · BUIDL', B_KYC)],
         'La página solo dice que el token se puede enviar a inversores que Securitize ha admitido en su lista; no publica desde qué países se puede invertir ni el mínimo.',
         'The page only says the token can be sent to investors Securitize has whitelisted; it does not publish from which countries you can invest or the minimum.'),
    {'supervisada': crit(False, 'Lo ofrece Securitize Markets, LLC, bróker registrado en EE. UU.; para este fondo no consta una entidad supervisada en el EEE ni registro en la CNMV.', BU, 'Securitize · BUIDL (aviso legal)'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos; es un fondo para inversores institucionales.', BU, 'Securitize · BUIDL'),
     'minimoCorto': 'Sin mínimo publicado', 'salidaCorta': 'Sin publicar',
     'puntos': [{'texto': 'Gestiona BlackRock', 'fuente': tr(BU, 'Fuente de la ficha · Securitize')}]}, {}))

# ====================================================================== comprobación y salida
for x in OFERTAS:
    t = json.dumps(x, ensure_ascii=False)
    assert not re.search(r'oportunidad|garantiz|invierte en|invertir en', t, re.I), (x['oferta']['slug'], re.search(r'oportunidad|garantiz|invierte en|invertir en', t, re.I).group(0))
    for p in x['transparencia']['puntos']:
        assert len(p['texto']) <= 40, p['texto']
    assert len(x['oferta']['resumen']) <= 420, (x['oferta']['slug'], len(x['oferta']['resumen']))
comprobar_grupo({'OFERTAS': OFERTAS})
# Tercera entrega del día: las 19 ya están publicadas (2026-12-12.2). Hoy solo se corrigen sus textos: cada descripción acaba
# en «Qué se adquiere: <característica>» (para que la web y la app lo saquen una vez, en su fila) y seis resúmenes de Lofty
# que se leían mal («… sin hipoteca según la ficha en Gibsonburg»). Ni cifras, ni avisos, ni fuentes cambian.
for x in OFERTAS:
    d = x['documentacion']
    q = next(c['valor'] for c in d['caracteristicas'] if c['etiqueta'] == 'Qué se adquiere')
    assert d['descripcion'].endswith('Qué se adquiere: ' + q), x['oferta']['slug']
    assert d['descripcion'].count('Qué se adquiere:') == 1
ACTUALIZACIONES = [{'slug': x['oferta']['slug'], 'oferta': x['oferta'], 'documentacion': x['documentacion'], 'transparencia': x['transparencia'],
                    'nota': 'Corrección de textos del 12/12/2026: la descripción acaba en «Qué se adquiere» y se ordena la frase del resumen; los datos no cambian.'}
                   for x in OFERTAS]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': [], 'actualizaciones': ACTUALIZACIONES, 'plataformas': [], 'retiradas': [], 'cierres': {}, 'cambiosRadar': {},
          'descartes': {}, 'textosEn': {}, 'textosEnOfertas': {}}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(ACTUALIZACIONES)} fichas publicadas con el texto corregido')
