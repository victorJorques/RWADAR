# Entrega 2026-12-27 · las 13 ofertas nuevas del documento del 27/12 (sección 2) que el catálogo no tenía. Cada dato, leído hoy en su fuente:
#   · Stake (sanidad de EE. UU.), Spiko Cash & Carry en dólares y en euros, Los Senderos A y B (TOHKN), LUNKER1I y Hencorp Opportunity (Monetae);
#   · en camino, sin precio ni rentabilidad como cifra principal: el suelo de un hotel en Osaka (ALTERNA) y Virgo xPO (Kraken);
#   · reventa: cuatro casas y pisos de Lofty (releidas/lofty.py, NUEVAS).
# Escribe ofertas-nuevas.json (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-27-v2/ofertas.py
import importlib.util, json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

NO_CNMV = 'no consta autorización de un supervisor de la UE ni inscripción en la CNMV.'

# ---------------------------------------------------------------- Stake
W, SO, SV, SQ, SX = 'stake-wp', 'stake-oferta', 'stake-vara', 'stake-quien', 'stake-salida'
S_US = 'It isn’t available to US persons, meaning US citizens, green card holders and US residents.'
S_RES = 'Tokenized investments are not available to residents of countries excluded under our anti-money laundering and sanctions policies.'
S_SAL = 'there is currently no way to sell your tokens or cash them in early'
dice(SO, 'now open', 'USD 500 (AED 1,840)', S_US, 'The first payment is expected in April 2027', 'It is not a share in the fund or its buildings.')
dice(W, 'The offer opens on 24 December 2026', '28 February 2027', 'Minimum USD 2,000,000 (AED 7,360,000); maximum USD 5,000,000 (AED 18,400,000)', 'USD 100.00 (AED 368.00) per Token', 'the price of 5 Tokens',
     '7.56%', 'A one-off fee of 1.5% of the amount you invest', '0.50% a year taken from your payments', 'currently 5%', 'investing in 4 US healthcare properties', 'cannot be withdrawn to external wallets', 'You may lose all or part of the money you invest')
dice(SV, 'VL/26/11/001', 'Category 1 VA Issuance', 'Status: Active', 'Retail Investors')
dice(SQ, S_RES, 'be 18 or over')
dice(SX, S_SAL, 'Stake RWA does not buy tokens back.')
O1 = oferta(
    'stake-us-healthcare-assets-stk-gfh-hcf5', 'stake', 'Stake', 'Cuatro edificios sanitarios de EE. UU. en un token, desde 500 dólares (Stake)', 'Inmobiliario', 'US', 'USD', 'principales', None, False,
    'Una nota que te pasa lo que reparta un fondo con cuatro edificios sanitarios de EE. UU. La emite Stake en Dubái, desde 500 USD y hasta el 28/02/2027. Sin salida anticipada: el dinero volvería hacia 2030.',
    SO, None,
    [{'etiqueta': 'Mínimo', 'valor': '500 USD (5 tokens; se paga en dírhams, 1.840 AED)'},
     {'etiqueta': 'Qué compras', 'valor': 'Parte de una nota que paga lo que reparta el fondo; no los edificios'},
     {'etiqueta': 'Plazo', 'valor': 'Unos 4 años, hasta 2030 aproximadamente; puede alargarse'},
     {'etiqueta': 'Objetivo ilustrativo de reparto', 'valor': '7,56 % anual de media, no asegurado; antes de la comisión de entrada y del IVA'},
     {'etiqueta': 'Comisiones', 'valor': '1,50 % al entrar y 0,50 % al año, más IVA (5 %)'},
     {'etiqueta': 'Suscripción', 'valor': 'Del 24/12/2026 al 28/02/2027, o antes si llega a 5 millones de USD'},
     {'etiqueta': 'Emisor', 'valor': 'Stake RWA FZE, con licencia de VARA (Dubái) VL/26/11/001'}],
    ['No puedes vender ni pedir la devolución antes de tiempo: Stake no recompra los tokens y hoy no hay mercado de reventa.',
     'El 7,56 % es un ejemplo del folleto, no una promesa: el fondo puede pagar menos, tarde o nada, y puedes perder todo lo invertido.',
     'Si no se reúnen 2 millones de USD, la oferta se cancela y se devuelve el dinero según el folleto.',
     'Documentos solo en inglés, sin KID europeo; Stake no atiende a personas de EE. UU. y no publica si admite a residentes en España.'],
    [SO, W, SV, SQ, SX, 'stake-que', 'stake-costes', 'stake-terminos'],
    'Stake RWA FZE, con licencia activa de la autoridad de activos virtuales de Dubái (VARA), ofrece del 24/12/2026 al 28/02/2027 tokens de 100 USD ligados a Investment Grade Healthcare Fund V, un fondo cerrado de las Islas Caimán '
    'gestionado por GFH Partners que tiene, de forma indirecta, cuatro edificios sanitarios alquilados en EE. UU. El token da parte de una nota que guarda un fiduciario independiente, Equiom: lo que reparta el fondo, menos gastos, llega '
    'cada mes en dírhams; el primer pago se espera en abril de 2027. El folleto pone como ejemplo un 7,56 % anual de media tras la comisión anual, antes de la de entrada y del IVA, sin asegurarlo. Los tokens estarán en Solana, en monederos de Stake, '
    'y no se pueden sacar. No hay recompra ni reventa: la salida llega cuando el fondo venda, hacia 2030, o más tarde. Qué se adquiere: derechos económicos proporcionales sobre una nota ligada al fondo, no los inmuebles ni participaciones del fondo.',
    [{'etiqueta': 'Proveedor', 'valor': 'Stake'}, {'etiqueta': 'Emisor', 'valor': 'Stake RWA FZE (Dubái, licencia VARA VL/26/11/001)'},
     {'etiqueta': 'Fondo de detrás', 'valor': 'Investment Grade Healthcare Fund V (Islas Caimán), gestionado por GFH Partners'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Derechos económicos proporcionales sobre una nota ligada al fondo, no los inmuebles ni participaciones del fondo'},
     {'etiqueta': 'Fiduciario', 'valor': 'Equiom Fiduciary Services (Middle East) Limited'}, {'etiqueta': 'Red', 'valor': 'Solana (Token-2022), en monederos de Stake'},
     {'etiqueta': 'Moneda', 'valor': 'USD (se paga y se cobra en AED)'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierta hasta el 28/02/2027 o hasta reunir 5 millones de USD', SO, FECHA, 'Página de la oferta: «US Healthcare Assets now open». Folleto 1.0 del 24/12/2026, F.9: «28 February 2027 (the "Offer Closing Date")».'),
     ref('Mínimo de inversión', 'Desde 500 USD (5 tokens; 1.840 AED)', W, '2026-12-24', 'Folleto 1.0 del 24/12/2026: «USD 500 (AED 1,840) minimum, the price of 5 Tokens». Aparte, la comisión de entrada y su IVA.'),
     ref('Acceso desde España', 'Sin confirmar: excluye a personas de EE. UU. y a países de su política de sanciones, sin publicar la lista', SQ, None, f'Ayuda de Stake: «{S_RES}»'),
     ref('Salida', 'Cuando el fondo venda, hacia 2030; antes no se puede vender ni recuperar', SX, None, f'Ayuda de Stake: «{S_SAL}».'),
     ref('Comisiones', '1,50 % al entrar y 0,50 % al año, más IVA del 5 %; aparte, los gastos del fondo', W, '2026-12-24', 'Folleto: «A one-off fee of 1.5% of the amount you invest, up to about 0.05% that SRWA may keep through the fixed AED rate, and 0.50% a year taken from your payments.»'),
     ref('Licencia del emisor', 'VARA VL/26/11/001, activa', SV, '2026-11-09', 'Registro público de VARA (Dubái): emisión de activos virtuales de categoría 1 e intermediación, también a minoristas. No avala la inversión.')],
    disp([], ['US'], [], [lit(SO, 'Stake · página de la oferta', S_US), lit(SQ, 'Stake · quién puede invertir', S_RES)],
         'Mayores de 18 años con cuenta verificada y que pasen su prueba de idoneidad. Excluye a personas de EE. UU. y a los países de su política de sanciones, sin publicar la lista: España y el resto, sin confirmar.',
         'Adults with a verified account who pass its suitability check. It excludes US persons and the countries in its sanctions policy, without publishing the list: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, f'La emite una sociedad con licencia de VARA (Dubái); {NO_CNMV}', SV, 'VARA · registro de Stake RWA FZE'),
     'documentoEspana': crit(False, 'Hay folleto en inglés para Dubái; no hay KID europeo ni documento en castellano.', W, 'Stake · folleto del 24/12/2026'),
     'minimoCorto': '500 USD', 'salidaCorta': 'Hacia 2030, sin salida anticipada',
     'puntos': [{'texto': 'Emisor con licencia de VARA (Dubái)', 'fuente': tr(SV, 'VARA · registro de Stake RWA FZE')}]}, {}, cierre='2027-02-28')

# ---------------------------------------------------------------- Spiko Cash & Carry
CW, CF, CC, CP = 'cc-web', 'cc-fondo', 'cc-costes', 'cc-folleto'
C_FR = 'disponible solo para usuarios elegibles. No se comercializa fuera de Francia.'
dice(CW, C_FR, 'Suscripción inicial mínima 100.000,00 € (o equivalente en USD)', 'Liquidación, sin periodo de bloqueo T+2', 'es la única contraparte del fondo')
dice(CF, 'D+2 on business days', '11.00am Paris time')
dice(CC, '0.10% per annum', '1.00% per annum', '25% above SOFR', '25% above €STR')
dice(CP, 'that is not authorized by the French Financial Markets Authority (AMF)', 'does not take direct ownership of the assets concerned', 'Ethereum, Polygon PoS, Arbitrum One, Starknet, Base, Etherlink, Stellar and Solana')


def carry(slug, titulo, moneda, isin, simb, minimo, min_corto, suces, vl, aum, rend, indice, api, kid, datos, extra_aviso, imp_clase, resumen):
    dice(f'spiko-api-{api}-nav', '"day":"2026-12-23T00:00:00.000Z"')
    en = moneda == 'USD'
    m = 'dólares' if en else 'euros'
    return oferta(
        slug, 'spiko', 'Spiko', titulo, 'Tesoro y fondos', 'FR', moneda, 'principales', False, False, resumen, CW,
        {'mostrada': rend, 'literal': f'Rendimiento neto anualizado en {m} de los últimos 30 días que publica Spiko (valor liquidativo del 23/12/2026); consultado el {FES}. Es pasado, cambia cada día y no está asegurado.'},
        [{'etiqueta': 'Mínimo', 'valor': minimo}, {'etiqueta': 'Para quién', 'valor': 'Solo inversores profesionales o elegibles en Francia'},
         {'etiqueta': 'Reembolso', 'valor': 'En 2 días hábiles; órdenes hasta las 11:00 de París'},
         {'etiqueta': 'Comisiones', 'valor': f'0,10 % de gestión y 1,00 % de la nota de Marex al año, más el 25 % de lo que supere al {indice}'},
         {'etiqueta': 'Valor liquidativo', 'valor': vl}, {'etiqueta': 'Patrimonio de la clase', 'valor': aum},
         {'etiqueta': f'Rentabilidad publicada · 30 días · 23/12/2026 · en {moneda}', 'valor': rend}],
        ['No se vende en España: Spiko dice que solo se comercializa en Francia y a inversores elegibles.',
         'No es un monetario ni una cuenta: es una estrategia con derivados ligada a criptoactivos, y puedes perder parte o todo lo invertido.',
         'Todo pasa por una sola contraparte, Marex: si falla, el fondo puede perder.', extra_aviso],
        [CW, CF, CC, CP, kid, datos],
        f'Spiko Cash and Carry Fund es un fondo profesional especializado francés, registrado pero no autorizado por la AMF, que gestiona Twenty First Capital (sociedad autorizada). Intenta ganar la diferencia entre el precio de hoy y el de futuros de '
        f'activos como el bitcoin o el ether, mediante notas ligadas a un índice, sin comprar los criptoactivos. {imp_clase} El mínimo inicial es de {minimo.split(" (")[0]} y después desde {suces}. El reembolso tarda dos días hábiles. Cobra un 0,10 % de gestión, un 1,00 % '
        f'anual por la nota de Marex y el 25 % de lo que supere al {indice}. A 23/12/2026 la clase tenía {aum.split(" (")[0]}. Qué se adquiere: participaciones de la clase {isin} del fondo, registradas en blockchain; no criptoactivos.',
        [{'etiqueta': 'Proveedor', 'valor': 'Spiko (Spiko Finance SAS)'}, {'etiqueta': 'Fondo', 'valor': 'Spiko Cash and Carry Fund, fondo profesional especializado francés'},
         {'etiqueta': 'Gestora', 'valor': 'Twenty First Capital (AMF GP-11000029)'}, {'etiqueta': 'Qué se adquiere', 'valor': f'Participaciones de la clase {isin} del fondo, registradas en blockchain; no criptoactivos'},
         {'etiqueta': 'Identificador', 'valor': f'ISIN {isin} · {simb}'}, {'etiqueta': 'Redes', 'valor': 'Ethereum, Polygon, Arbitrum, Starknet, Base, Etherlink, Stellar y Solana'}, {'etiqueta': 'Moneda', 'valor': moneda}],
        [ref(f'Estado de la oferta · consulta {FES}', 'Spiko publica su valor liquidativo y admite suscripciones de inversores elegibles en Francia', CW, FECHA, f'Página del producto en Spiko: «{C_FR}»'),
         ref('Mínimo de inversión', f'Desde {minimo}', datos if en else CW, None, 'Página de datos de Spiko: «MINIMUM INITIAL SUBSCRIPTION 120000 USD». El folleto habla del equivalente en dólares de 100.000 €.' if en
             else 'Página del producto en Spiko: «Suscripción inicial mínima 100.000,00 € (o equivalente en USD)».'),
         ref('Acceso desde España', 'No disponible: solo se comercializa en Francia y a inversores elegibles', CW, None, f'Página del producto en Spiko: «{C_FR}»'),
         ref('Reembolso', 'En 2 días hábiles, con órdenes hasta las 11:00 de París', CF, None, 'Documentación de Spiko: «D+2 on business days», «11.00am Paris time».'),
         ref('Comisiones', f'0,10 % de gestión y 1,00 % de la nota al año; 25 % de lo que supere al {indice}; 0 % al entrar y al salir', CC, None, f'Documentación de Spiko: «Management Fee 0.10%», «Marex note cost 1.00%», «25% above {indice}».'),
         ref('Rentabilidad publicada · 30 días', rend, datos, '2026-12-23', f'Rendimiento neto anualizado de 30 días que publica Spiko con el valor liquidativo del 23/12/2026. Es pasado y no asegura el futuro.')],
        disp([], ['*'], [{'paises': ['FR'], 'requisito': 'Ser cliente profesional o inversor elegible y superar el alta de Spiko', 'requisitoEn': 'Be a professional client or an eligible investor and pass Spiko’s onboarding'}],
             [lit(CW, 'Spiko · Cash & Carry', C_FR)], 'Fondo para inversores profesionales o elegibles que solo se comercializa en Francia: desde España y el resto de países, no se puede.',
             'Fund for professional or eligible investors, marketed only in France: not available from Spain or any other country.'),
        {'supervisada': crit(False, 'La gestora está autorizada por la AMF, pero el fondo solo está registrado, no autorizado, y no se comercializa en España.', CP, 'Spiko · folleto del Cash and Carry Fund'),
         'documentoEspana': crit(False, 'Tiene folleto y KID, pero solo se comercializa en Francia.', kid, 'Spiko · documento de datos fundamentales'),
         'minimoCorto': min_corto, 'salidaCorta': 'En 2 días hábiles',
         'puntos': [{'texto': 'Riesgo 2 de 7 según Spiko', 'fuente': tr(CW, 'Spiko · Cash & Carry')}]}, {})


dice('spiko-api-SPKCC-nav', '"value":"1.033573","currency":"USD"'); dice('spiko-api-SPKCC-yield', '"monthlyYield":"0.0314"')
dice('spiko-api-eurSPKCC-nav', '"value":"1.004132","currency":"EUR"'); dice('spiko-api-eurSPKCC-yield', '"monthlyYield":"0.0146"')
dice('cc-datos-usd', '$5,795,754', '30D YIELD 3.14%', 'MINIMUM INITIAL SUBSCRIPTION 120000 USD', '2026-12-23')
dice('cc-datos-eur', '€18,816,051', '30D YIELD 1.46%', 'MINIMUM INITIAL SUBSCRIPTION 100000 EUR')
O2 = carry('spiko-cash-carry-usd', 'Spiko Cash & Carry en dólares: el fondo que aprovecha la diferencia entre hoy y el futuro', 'USD', 'FR0014010OM9', 'SPKCC', '120.000 USD (1 USD después)', '120.000 USD', '1 USD',
           '1,033573 USD (23/12/2026)', '5.795.754 USD (23/12/2026)', '3,14 %', 'SOFR', 'SPKCC', 'cc-kid-usd', 'cc-datos-usd', 'Está en dólares: si inviertes en euros, una bajada del dólar te resta.', 'Esta es la clase en dólares.',
           'Fondo francés para profesionales que busca ganar la diferencia entre el precio de hoy y el de futuros de activos digitales, sin comprarlos. Clase en dólares, desde 120.000 USD. Solo se vende en Francia.')
O3 = carry('spiko-cash-carry-eur', 'Spiko Cash & Carry en euros: la misma estrategia, con la divisa cubierta', 'EUR', 'FR0014010ON7', 'eurSPKCC', '100.000 € (1 € después)', '100.000 €', '1 €',
           '1,004132 € (23/12/2026)', '18.816.051 € (23/12/2026)', '1,46 %', '€STR', 'eurSPKCC', 'cc-kid-eur', 'cc-datos-eur', 'La cobertura reduce el riesgo del dólar, no lo elimina, y su coste baja el resultado frente a la clase en dólares.',
           'Esta es la clase en euros, que cubre el cambio con el dólar.',
           'La clase en euros del fondo francés Spiko Cash & Carry, con la divisa cubierta. Busca ganar la diferencia entre el precio de hoy y el de futuros de activos digitales, sin comprarlos. Desde 100.000 € y solo en Francia.')

# ---------------------------------------------------------------- TOHKN · Los Senderos
Z, ZD, ZT, ZC = 'seza-web', 'seza-dir', 'seza-terminos', 'seza-cert'
Z_ACC = 'La participación en esta oferta está sujeta a verificación de elegibilidad, aceptación de términos y cumplimiento regulatorio dentro de la app TOHKN.'
TT = 'tohkn-terms'
T_RES = 'MIO3 expressly reserves the right to restrict, suspend, or deny access to its services to Users located in: Countries or territories classified as high-risk or non-cooperative by the FATF.'
T_RES2 = 'Countries or territories expressly identified or designated as restricted by MIO3 based on its risk assessment.'
dice(Z, 'Monto autorizado $1,300,000 USD', 'Monto autorizado $100,000 USD', 'Orden mínima $1,000 USD', '15 dic 2026 (hasta 6 meses)', 'Variable (prioridad hasta el 8% de TIR del proyecto)',
     'Variable (solo en tramos de TIR del proyecto superiores al 8%)', 'AD-00270 (SEZAa, 30 de noviembre de 2026)', 'AD-00271 (SEZAb, 30 de noviembre de 2026)', 'venta de 111 viviendas', 'Colocación mínima conjunta $100,000 USD', Z_ACC,
     'Financiamiento del proyecto y reembolso a accionistas con fondos de la clase A', 'EAD-0058')
dice(ZD, 'De 0% hasta 8% 100% 0%', 'lock-up period de ciento ochenta (180) días', 'no podrá exceder del 31 de diciembre del año dos mil veintisiete', 'blockchain Polygon')


def senderos(slug, clase, reg, maximo, titulo, resumen, cobro, m_cobro, prioridad, adquiere, aviso1):
    return oferta(
        slug, 'tohkn', 'TOHKN', titulo, 'Inmobiliario', 'SV', 'USD', 'principales', None, False, resumen, Z, None,
        [{'etiqueta': 'Mínimo', 'valor': '1.000 USD'}, {'etiqueta': 'Qué cobras', 'valor': m_cobro}, {'etiqueta': 'Plazo', 'valor': 'Hasta 18 meses desde la primera emisión (estimado)'},
         {'etiqueta': 'Suscripción', 'valor': 'Desde el 15/12/2026, hasta 6 meses'}, {'etiqueta': 'Importe máximo', 'valor': maximo}, {'etiqueta': 'Emisor', 'valor': 'Desarrollo Urbano, S.A. de C.V. (El Salvador)'}],
        [aviso1, 'No compras una vivienda ni acciones de la promotora: si las casas se venden peor o más tarde, cobras menos o nada, y puedes perder todo lo invertido.',
         'No puedes transferir los tokens en los primeros 180 días, y después solo si TOHKN abre un mercado y aparece comprador.',
         'Oferta registrada en El Salvador, sin folleto ni KID europeos y sin supervisión de la CNMV.'],
        [Z, ZD, ZT, ZC, TT],
        f'Desarrollo Urbano, S.A. de C.V. construye 111 viviendas de una planta en Los Senderos, Zacatecoluca (El Salvador), y ofrece en TOHKN tokens de ingreso de dos clases, registrados en la autoridad salvadoreña (CNAD, {reg} la clase {clase}). {prioridad} '
        f'El dinero sale de lo que quede al vender las casas y cerrar las cuentas del proyecto, previsto para no más tarde del 31/12/2027 salvo prórroga, y se paga en USDT o USDC. Si entre las dos clases no se reúnen 100.000 USD en cuatro meses, se '
        f'devuelve el dinero. Parte de lo que recaude la clase A sirve para devolver aportaciones a los accionistas. Está en Polygon. Qué se adquiere: {adquiere}.',
        [{'etiqueta': 'Proveedor', 'valor': 'TOHKN (MIO3, S.A. de C.V., PSAD-0016)'}, {'etiqueta': 'Emisor', 'valor': 'Desarrollo Urbano, S.A. de C.V. (EAD-0058)'},
         {'etiqueta': 'Qué se adquiere', 'valor': adquiere[0].upper() + adquiere[1:]}, {'etiqueta': 'Registro', 'valor': f'CNAD {reg} (30/11/2026)'}, {'etiqueta': 'Red', 'valor': 'Polygon'}, {'etiqueta': 'Moneda', 'valor': 'USD (pagos en USDT o USDC)'}],
        [ref(f'Estado de la oferta · consulta {FES}', 'En suscripción desde el 15/12/2026, hasta 6 meses o hasta completar el importe', Z, '2026-12-15', 'Ficha de la emisión en TOHKN: «Período de suscripción 15 dic 2026 (hasta 6 meses)». No publica cuánto queda.'),
         ref('Mínimo de inversión', 'Desde 1.000 USD', Z, None, 'Ficha de la emisión en TOHKN: «Orden mínima $1,000 USD».'),
         ref('Acceso desde España', 'Sin confirmar: oferta pública en El Salvador; TOHKN no publica su lista de países restringidos', TT, None, f'Términos de TOHKN §2.3: «{T_RES2}»'),
         ref('Salida', 'Al vender las viviendas y cerrar las cuentas (hasta unos 18 meses); 180 días sin poder transferir', ZD, None, 'Documento de información relevante: cierre de cuentas no más tarde del 31/12/2027 salvo prórroga; pago en 30 días.'),
         ref('Reparto de lo que se cobre', cobro, ZD, None, 'Documento de información relevante, tabla de reparto por tramos de la rentabilidad interna del proyecto. No es un interés.')],
        disp(['SV'], [], [], [lit(Z, 'TOHKN · ficha de Los Senderos', Z_ACC), lit(TT, 'TOHKN · Términos y condiciones §2.3', T_RES), lit(TT, 'TOHKN · Términos y condiciones §2.3 (lista propia)', T_RES2)],
             'Es una oferta pública registrada en El Salvador. TOHKN no atiende a residentes de países sancionados o de alto riesgo ni de los que ella misma marque como restringidos, y no publica esa lista: el resto de países queda sin confirmar.',
             'It is a public offering registered in El Salvador. TOHKN does not serve residents of sanctioned or high-risk countries or of those it marks as restricted, and it does not publish that list: all other countries remain unconfirmed.'),
        {'supervisada': crit(False, f'Registrada en la CNAD de El Salvador; {NO_CNMV}', Z, 'TOHKN · ficha de Los Senderos'),
         'documentoEspana': crit(False, 'Hay documento en castellano para El Salvador, pero no un folleto ni un KID europeos.', ZD, 'Los Senderos · documento de información relevante'),
         'minimoCorto': '1.000 USD', 'salidaCorta': 'Al vender las viviendas', 'puntos': [{'texto': f'Registro CNAD {reg}', 'fuente': tr(Z, 'TOHKN · ficha de Los Senderos')}]}, {})


O4 = senderos('tohkn-sezaa-senderos-zacatecoluca', 'A', 'AD-00270', '1.300.000 USD', 'Los Senderos A: cobra primero de la venta de 111 viviendas en El Salvador',
              'Token ligado a la venta de 111 viviendas en Zacatecoluca (El Salvador). La clase A cobra primero, hasta que el proyecto rinda un 8 %. No es un interés fijo y puedes perderlo todo. Desde 1.000 USD, en TOHKN.',
              'Clase A: todo hasta que el proyecto rinda un 8 %; por encima, del 90 % al 70 %', 'Todo hasta que el proyecto rinda un 8 %; después, la mayor parte',
              'La clase A cobra todo lo que se reparta hasta que el proyecto alcance una rentabilidad interna del 8 % y, por encima, entre el 90 % y el 70 %.',
              'derechos a los repartos de la clase A, con prioridad en el primer tramo; no una vivienda', 'El 8 % es el tramo en el que la clase A cobra primero, no un interés: si el proyecto rinde menos, cobras menos.')
O5 = senderos('tohkn-sezab-senderos-zacatecoluca', 'B', 'AD-00271', '100.000 USD', 'Los Senderos B: solo cobras si la promoción rinde más del 8 %',
              'La clase B del proyecto de 111 viviendas de Zacatecoluca (El Salvador): solo cobra si el proyecto rinde más de un 8 %. Puede quedarse en cero. Desde 1.000 USD, en TOHKN.',
              'Clase B: nada hasta que el proyecto rinda un 8 %; por encima, del 10 % al 30 %', 'Nada hasta que el proyecto rinda un 8 %; después, del 10 % al 30 % del exceso',
              'La clase B no cobra nada hasta que el proyecto alcance una rentabilidad interna del 8 % y, por encima, se lleva entre el 10 % y el 30 %.',
              'derechos a los repartos que superen el primer tramo, de la clase B; no una vivienda', 'Es la clase que cobra la última: si el proyecto no pasa del 8 %, no recibes nada.')

# ---------------------------------------------------------------- Monetae · LUNKER1I
LU, LW = 'lunker-ficha', 'lunker-web'
L_JUR = 'La oferta no está disponible en jurisdicciones restringidas.'
L_USU = 'Los usuarios de Monetae que completen su verificación de identidad y sean autorizados para operar con estos tokens.'
dice(LU, L_JUR, L_USU, 'US$500,000 en 3 meses calendario', 'puede ser cero', 'No pagas comisión de compra ni de administración', 'cada parte paga 0.25% del valor de la operación', 'la escrituración de al menos el 60% de los apartamentos',
     'Hasta 5 años desde que se alcance la Colocación Mínima', 'En dólares de los Estados Unidos o en USDC, dentro de Monetae', 'No está disponible durante la Ventana de Colocación Mínima', 'AD-00275 ($LUNKER1I)')
dice('lunker-aviso', '22 de diciembre de 2026, a las 8:00 horas', 'EAD-0061', 'US$1,250,000.00')
dice('lunker-dir', 'blockchain Polygon', 'EAD-0061 y de la Emisión No. AD-00275')
O6 = oferta(
    'monetae-lunker1i-aria-utila', 'monetae-el-salvador', 'Monetae', 'LUNKER1I: lo que sobre al vender 38 apartamentos en Santa Tecla (El Salvador)', 'Inmobiliario', 'SV', 'USD', 'principales', None, False,
    'Token de ingresos de Aria Utila, una torre de 38 apartamentos en Santa Tecla. Cobras lo que quede después de pagar la obra y toda la deuda: puede ser cero. Desde 1.000 USD, en Monetae.',
    LU, None,
    [{'etiqueta': 'Mínimo', 'valor': '1.000 USD (1 token)'}, {'etiqueta': 'Qué cobras', 'valor': 'Lo que sobre tras la obra, los gastos y toda la deuda; puede ser cero'},
     {'etiqueta': 'Cuándo', 'valor': 'Cada trimestre, solo cuando se pague la deuda y se escriture el 60 % de los apartamentos'}, {'etiqueta': 'Plazo', 'valor': 'Hasta 5 años, ampliable si quedan pisos por vender'},
     {'etiqueta': 'Comisiones', 'valor': 'Sin comisión de compra ni de administración; 0,25 % si hay reventa'}, {'etiqueta': 'Emisor', 'valor': 'LUNKER ONE, S.A. de C.V. (EAD-0061)'}],
    ['Eres el último en cobrar: antes van la obra, los gastos, el crédito principal y el token de deuda LUNKER1D. Puedes no recibir nada y perder todo lo invertido.',
     'El terreno todavía no es del emisor: lo compra con el dinero de esta colocación.',
     'Si no se colocan 500.000 USD en 3 meses, la emisión se cancela y se devuelve el dinero.',
     'Hoy no se puede revender: depende de que el emisor abra un mercado. Emisión de El Salvador, sin folleto ni KID europeos.'],
    [LU, LW, 'monetae-confianza'],
    'LUNKER ONE, S.A. de C.V. financia con dos tokens Aria Utila, una torre de 38 apartamentos en Santa Tecla (El Salvador). LUNKER1I es el de ingresos: cede a sus titulares todas las rentas netas del proyecto, es decir, lo que se cobre por los pisos menos '
    'la obra, los gastos, los impuestos, el crédito principal y el token de deuda LUNKER1D. No tiene tipo de interés ni mínimo, y puede acabar en cero. Se coloca desde el 22/12/2026 en Monetae: 500 tokens de 1.000 USD, que deben colocarse en 3 meses; hay otros '
    '750 en reserva. Los pagos trimestrales solo empiezan cuando se haya pagado toda la deuda y se haya escriturado el 60 % de los apartamentos. Está registrado en la CNAD (AD-00275), en Polygon. Qué se adquiere: derechos económicos sobre lo que sobre del proyecto, no un apartamento ni deuda.',
    [{'etiqueta': 'Proveedor', 'valor': 'Monetae (Fintech Americas, S.A. de C.V., PSAD-0018)'}, {'etiqueta': 'Emisor', 'valor': 'LUNKER ONE, S.A. de C.V. (EAD-0061)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Derechos económicos sobre lo que sobre del proyecto, no un apartamento ni deuda'}, {'etiqueta': 'Registro', 'valor': 'CNAD AD-00275'},
     {'etiqueta': 'Red', 'valor': 'Polygon'}, {'etiqueta': 'Moneda', 'valor': 'USD o USDC'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En colocación desde el 22/12/2026; mínimo de 500.000 USD en 3 meses', LU, '2026-12-22', 'Aviso de oferta pública, enlazado en la ficha de Monetae: empieza el 22/12/2026 a las 8:00 de El Salvador (15:00 en España). No publica cuánto se ha colocado.'),
     ref('Mínimo de inversión', 'Desde 1.000 USD (1 token)', LU, None, 'Ficha de Monetae: «US$1,000, que equivale a un token».'),
     ref('Acceso desde España', 'Sin confirmar: no está en «jurisdicciones restringidas», que Monetae no enumera', LU, None, f'Ficha de Monetae: «{L_USU} {L_JUR}»'),
     ref('Salida', 'Con los repartos del proyecto (hasta 5 años, ampliables); la reventa, solo si el emisor la abre', LU, None, 'Ficha de Monetae: «Solo cuando el Emisor habilite el mercado secundario, lo cual es su facultad discrecional».'),
     ref('Comisiones', 'Ninguna de compra ni de administración; 0,25 % a cada parte en la reventa', LU, None, 'Ficha de Monetae: «No pagas comisión de compra ni de administración». Puede haberlas por depósito, retirada o cambio de moneda.')],
    disp(['SV'], [], [], [lit(LU, 'Monetae · LUNKER1', L_USU + ' ' + L_JUR)],
         'Oferta pública de El Salvador para usuarios verificados de Monetae. No está disponible en «jurisdicciones restringidas», que no enumera: España y el resto, sin confirmar.',
         'Public offering in El Salvador for verified Monetae users. Not available in “restricted jurisdictions”, which it does not list: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, f'Registrada en la CNAD de El Salvador; {NO_CNMV}', LU, 'Monetae · LUNKER1'),
     'documentoEspana': crit(False, 'Hay documento en castellano para El Salvador, pero no un folleto ni un KID europeos.', LU, 'Monetae · LUNKER1'),
     'minimoCorto': '1.000 USD', 'salidaCorta': 'Al vender los apartamentos', 'puntos': [{'texto': 'Registro CNAD AD-00275', 'fuente': tr(LU, 'Monetae · LUNKER1')}]}, {})

# ---------------------------------------------------------------- Monetae · Hencorp Opportunity
OP, OM = 'opp-ficha', 'opp-plus'
P_REG = 'La adquisición del token no confiere derechos corporativos, políticos ni administrativos sobre el Emisor, sobre el Fondo de Inversión Abierto Hencorp Opportunity ni sobre la Gestora de dicho Fondo.'
P_REN = 'El rendimiento es variable y no garantizado: depende del desempeño del Fondo, puede ser nulo o negativo'
P_RED = 'dentro de un plazo máximo de hasta seis días hábiles, ampliable hasta ocho o diez días hábiles según el porcentaje de tokens en circulación involucrado en la solicitud'
dice(OP, P_REG, P_RED, 'la Comisión por Administración vigente es del 0.50% anual', 'La comisión no podrá exceder en ningún caso el uno por ciento (1.00%) anual', 'El Precio de Suscripción será equivalente al último Valor Cuota publicado')
dice(OM, P_REN, 'AD-00071', 'Esa supervisión recae sobre el Fondo y su Gestora, no sobre el token ni sobre su emisión')
P_GEO = 'el PSAD utiliza tecnología de geofencing para impedir la participación de actores en jurisdicciones de alto riesgo'
dice('opp-dir', 'CINCO DÓLARES DE LOS ESTADOS UNIDOS DE AMÉRICA (USD $5.00)', '(USD $250,000.00)', 'EAD-0036', 'blockchain de Polygon', P_GEO)
O7 = oferta(
    'monetae-hencorp-opportunity-token', 'monetae-el-salvador', 'Monetae', 'Hencorp Opportunity: un fondo salvadoreño en token, desde 5 dólares', 'Tesoro y fondos', 'SV', 'USD', 'principales', None, False,
    'Token que sigue el valor de un fondo de inversión abierto de Hencorp, en El Salvador. Desde 5 USD, en Monetae. No es una cuenta: el rendimiento varía, puede ser cero o negativo y recuperar el dinero tarda días.',
    OM, None,
    [{'etiqueta': 'Mínimo', 'valor': '5 USD'}, {'etiqueta': 'Qué compras', 'valor': 'Derechos sobre las cuotas del fondo que tiene el emisor, no las cuotas'},
     {'etiqueta': 'Precio', 'valor': 'El último valor de la cuota del fondo; cambia'}, {'etiqueta': 'Reembolso', 'valor': 'Hasta 6 días hábiles; 8 o 10 si se pide mucho a la vez'},
     {'etiqueta': 'Comisión', 'valor': '0,50 % al año, que se cobra en tokens; como máximo, 1 %'}, {'etiqueta': 'Emisor', 'valor': 'Opportunity Token, S.A. de C.V. (EAD-0036)'}],
    ['No es una cuenta bancaria ni un depósito, aunque se anuncie dentro de «Cuenta Monetae Plus»: puedes perder dinero.',
     'Monetae anuncia un rendimiento variable sin decir de qué fechas es: por eso aquí no se publica.',
     'El regulador salvadoreño vigila el fondo y su gestora, no el token; el token no te hace partícipe del fondo.',
     'Los reembolsos se pueden suspender si el fondo los suspende. Emisión de El Salvador, sin folleto ni KID europeos.'],
    [OM, OP, 'monetae-confianza'],
    'Hencorp Opportunity Token ($OPPORTUNITY) lo emite Opportunity Token, S.A. de C.V., que compra cuotas del Fondo de Inversión Abierto Hencorp Opportunity, un fondo salvadoreño, y crea un token por cada cuota. Se compra en Monetae entre 5 y 250.000 USD, al último '
    'valor de la cuota; no tiene vencimiento ni reparte: lo que gane o pierda el fondo va en el precio. Las cuotas están pignoradas a favor de los titulares, lo que no asegura el capital. Para salir se pide el reembolso, que puede tardar hasta seis días hábiles, u ocho o diez si se '
    'piden muchos a la vez. Cobra un 0,50 % anual, con un máximo del 1 %. Está registrado en la CNAD (AD-00071), en Polygon. Qué se adquiere: derechos económicos ligados a las cuotas que tiene el emisor, no una cuenta ni participaciones del fondo.',
    [{'etiqueta': 'Proveedor', 'valor': 'Monetae (Fintech Americas, S.A. de C.V., PSAD-0018)'}, {'etiqueta': 'Emisor', 'valor': 'Opportunity Token, S.A. de C.V. (EAD-0036)'},
     {'etiqueta': 'Fondo de detrás', 'valor': 'Fondo de Inversión Abierto Hencorp Opportunity (FA-0002-2022)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Derechos económicos ligados a las cuotas que tiene el emisor, no una cuenta ni participaciones del fondo'}, {'etiqueta': 'Registro', 'valor': 'CNAD AD-00071'}, {'etiqueta': 'Red', 'valor': 'Polygon'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierta de forma continua en Monetae Plus', OM, FECHA, 'Página de Monetae Plus y condiciones de la emisión: suscripciones durante todo el plazo, sin vencimiento.'),
     ref('Mínimo de inversión', 'Desde 5 USD (máximo, 250.000 USD)', OP, None, 'Documento de información relevante 2.0, enlazado en la ficha de Monetae: «CINCO DÓLARES DE LOS ESTADOS UNIDOS DE AMÉRICA (USD $5.00)». Monetae puede poner otros límites dentro de esos.'),
     ref('Acceso desde España', 'Sin confirmar: Monetae bloquea países de alto riesgo y no publica cuáles admite', OP, None, f'Documento de información relevante 2.0, enlazado en la ficha: «{P_GEO}».'),
     ref('Reembolso', 'Hasta 6 días hábiles, o 8 o 10 si se pide mucho a la vez; se puede suspender', OP, None, f'Condiciones de la emisión: «{P_RED}».'),
     ref('Comisiones', '0,50 % al año, cobrado en tokens; máximo del 1 %', OP, None, 'Condiciones de la emisión: «la Comisión por Administración vigente es del 0.50% anual». Puede haber otras por cambio de moneda, transferencia o reventa.')],
    disp(['SV'], [], [], [lit('opp-dir', 'Hencorp Opportunity · documento de información relevante', P_GEO)],
         'Oferta pública de El Salvador para usuarios verificados de Monetae, que bloquea países de alto riesgo sin publicar la lista: España y el resto, sin confirmar.',
         'Public offering in El Salvador for verified Monetae users; it blocks high-risk countries without publishing the list: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, f'El token está registrado en la CNAD de El Salvador, que no lo avala; {NO_CNMV}', OM, 'Monetae · Cuenta Plus'),
     'documentoEspana': crit(False, 'Hay documento en castellano para El Salvador, pero no un folleto ni un KID europeos.', OP, 'Monetae · Hencorp Opportunity'),
     'minimoCorto': '5 USD', 'salidaCorta': 'Reembolso en 6 a 10 días hábiles', 'puntos': [{'texto': 'Registro CNAD AD-00071', 'fuente': tr(OM, 'Monetae · Cuenta Plus')}]}, {})

# ---------------------------------------------------------------- ALTERNA · suelo de un hotel en Osaka (en camino)
KE, KP, AW = 'kasu-edinet', 'kasu-pr', 'alterna-web'
K_NR = '18歳未満の方、日本非居住者のお客様は口座開設できません'
K_VEN = '2027年1月20日（水）から2027年1月27日（水）まで'
dice(KE, K_VEN, '199,000口', '10口以上10口単位', '【申込手数料】 該当事項はありません', '2026年12月23日')
dice(KP, '日本初となります', '10万円〜（1口10,000円、10口以上10口単位）', '最短で2027年11月1日', '2033年1月31日までです', '50口以上を保有する個人投資家')
dice(AW, K_NR)
O8 = oferta(
    'alterna-kasumigaseki-osaka-hotel-2027', 'alterna', 'ALTERNA', 'El suelo de un futuro hotel en Osaka, en token: se abre el 20 de enero en Japón', 'Inmobiliario', 'JP', 'JPY', 'en_camino', None, False,
    'ALTERNA venderá del 20 al 27/01/2027, solo a residentes en Japón, el derecho sobre un solar de Osaka donde Kasumigaseki Capital construirá un hotel. Desde 100.000 yenes. El hotel aún no existe.',
    KP, None,
    [{'etiqueta': 'Estado', 'valor': 'En camino: se podrá pedir del 20 al 27/01/2027'}, {'etiqueta': 'Mínimo', 'valor': '100.000 JPY (10 unidades de 10.000)'},
     {'etiqueta': 'Qué se compra', 'valor': 'Derecho de beneficiario sobre un fideicomiso con el suelo; no el hotel'}, {'etiqueta': 'Plazo', 'valor': 'Unos 5 años, hasta enero de 2032; ampliable a enero de 2033'},
     {'etiqueta': 'Importe previsto', 'valor': '1.990 millones de yenes (199.000 unidades)'}],
    ['Todavía no se puede contratar: las solicitudes se abren el 20/01/2027.', 'Solo pueden abrir cuenta en ALTERNA los residentes en Japón mayores de 18 años: desde España no se puede.',
     'Es suelo, no un hotel en marcha: el alquiler y la venta final dependen de que Kasumigaseki Capital cumpla. Si falla, puedes cobrar menos o perder dinero.',
     'La venta puede adelantarse a noviembre de 2027 o retrasarse hasta enero de 2033, y transmitir el derecho está restringido.'],
    [KP, KE, AW],
    'Mitsui & Co. Digital Asset Management ofrecerá en ALTERNA, del 20 al 27/01/2027, 199.000 unidades de 10.000 yenes de un fideicomiso que tendrá el derecho sobre un solar de Fukushima-ku, en Osaka, donde Kasumigaseki Capital construirá un hotel. Según su comunicado, es el '
    'primer título digital de Japón sobre suelo para un hotel. El fideicomiso cobrará el alquiler del suelo desde antes de que abra el hotel y prevé vender el derecho a la propia Kasumigaseki Capital hacia enero de 2032, con posible venta anticipada desde noviembre de 2027 o prórroga hasta enero '
    'de 2033. Los particulares piden desde 10 unidades, sin comisión de solicitud; quien tenga 50 o más cada 31 de julio recibirá vales de hotel. Se registra en Progmat. Qué se adquiere: un derecho de beneficiario tokenizado del fideicomiso, no el solar ni el hotel.',
    [{'etiqueta': 'Proveedor', 'valor': 'ALTERNA (Mitsui & Co. Digital Asset Management)'}, {'etiqueta': 'Emisor', 'valor': 'ALTERNA Trust Co., como fiduciario'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Un derecho de beneficiario tokenizado del fideicomiso, no el solar ni el hotel'}, {'etiqueta': 'Red', 'valor': 'Progmat ST'}, {'etiqueta': 'Moneda', 'valor': 'JPY'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En camino: solicitudes del 20 al 27/01/2027', KE, '2026-12-23', f'Registro oficial japonés (EDINET), documento del 23/12/2026: «{K_VEN}».'),
     ref('Mínimo de inversión', 'Desde 100.000 JPY (10 unidades)', KE, '2026-12-23', 'Registro oficial japonés (EDINET): particulares, «10口以上10口単位», a 10.000 yenes por unidad.'),
     ref('Acceso desde España', 'No disponible desde España: solo pueden abrir cuenta en ALTERNA los residentes en Japón mayores de 18 años', AW, None, f'Preguntas frecuentes de ALTERNA: «{K_NR}».'),
     ref('Salida', 'Tras vender el derecho, hacia enero de 2032; entre noviembre de 2027 y enero de 2033', KP, '2026-12-24', 'Comunicado de Mitsui & Co. Digital Asset Management del 24/12/2026, notas 5 y 6.')],
    disp([], ['*'], [{'paises': ['JP'], 'requisito': 'Residir en Japón, tener 18 años o más y abrir cuenta en ALTERNA', 'requisitoEn': 'Live in Japan, be 18 or older and open an ALTERNA account'}],
         [lit(AW, 'ALTERNA · preguntas frecuentes', K_NR), lit(KE, 'EDINET · registro de la emisión', K_VEN)],
         'Se venderá en una plataforma japonesa que solo abre cuenta a residentes en Japón mayores de 18 años: desde España y el resto de países, no se podrá.',
         'It will be sold on a Japanese platform that only opens accounts for residents of Japan aged 18 or over: it will not be available from Spain or any other country.'),
    {'supervisada': crit(False, f'La vende una entidad registrada en Japón; {NO_CNMV}', KP, 'Mitsui & Co. Digital Asset Management · comunicado'),
     'documentoEspana': crit(False, 'Documentos solo en japonés; no hay folleto ni KID europeos.', KE, 'EDINET · registro de la emisión'),
     'minimoCorto': '100.000 JPY', 'salidaCorta': 'Hacia enero de 2032', 'puntos': []}, {})

# ---------------------------------------------------------------- Kraken · Virgo xPO (en camino)
VE, VD, VP, VW = 'virgo-soporte-en', 'virgo-doc', 'virgo-payward', 'virgo-web'
V_PAI = 'They are not available in the United States, the EEA, the UK, Australia, Japan, Canada or the UAE, or in sanctioned countries.'
V_NZ = 'In New Zealand, xPOs are available to wholesale clients only.'
V_ABR = 'The offering window, when you can submit interest, is expected to open on January 4, 2027.'
V_EXC = 'They are not offered to anyone located in, resident in or organised under the laws of the United States, the European Union or European Economic Area, the United Kingdom, Canada, Australia, Japan'
V_SAL = 'Only by selling in the secondary market (PDSL exchange, if the xPO is listed, or on- chain), or after conversion on an IPO.'
dice(VE, V_PAI, V_NZ, V_ABR, 'Not yet.', 'up to a 5% spread', 'If the company fails, token holders bear the loss.')
dice(VD, V_EXC, V_SAL, 'You may lose all of the money you put into VRGOxpo.', 'VRGOxpo is not a share.', 'No right to redeem.', 'Size of Initial Mint TBA closer to sale', 'Class F')
dice(VP, 'Tokens are expected to be minted and distributed for secondary trading on January 12, 2027')
O9 = oferta(
    'kraken-virgo-vrgoxpo', 'kraken', 'Kraken (Payward Digital Solutions)', 'Virgo, la primera empresa sin bolsa que Kraken venderá en token (y no en Europa)', 'Acciones y capital privado', 'BM', 'USD', 'en_camino', None, False,
    'Kraken prevé abrir el 04/01/2027 la venta de VRGOxpo, un token de deuda ligado a acciones de Virgo, una empresa que no cotiza. No es una acción ni da voto. No se ofrece en España ni en el resto del EEE.',
    VE, None,
    [{'etiqueta': 'Estado', 'valor': 'En camino: apertura prevista el 04/01/2027'}, {'etiqueta': 'Precio y mínimo', 'valor': 'Se confirman al abrir la venta'},
     {'etiqueta': 'Qué se compra', 'valor': 'Una deuda del emisor respaldada por acciones de Virgo; no la acción'}, {'etiqueta': 'Emisor', 'valor': 'Payward Digital Solutions Ltd. (Bermudas)'},
     {'etiqueta': 'Comisión de venta', 'valor': 'Hasta un 5 %; la exacta, al abrir'}],
    ['No se ofrece en España ni en ningún país del EEE; tampoco en EE. UU., Reino Unido, Canadá, Australia, Japón ni Emiratos.',
     'Todavía no se puede contratar y Kraken no ha confirmado precio, tamaño ni mínimo en el documento de la oferta.',
     'No tienes voto, dividendos ni derecho a que te devuelvan el dinero: solo sales si encuentras comprador o si la empresa sale a bolsa o se vende.',
     'Las acciones de Virgo no tienen precio de mercado independiente. Si la empresa quiebra, puedes perderlo todo.'],
    [VE, VD, VP, VW],
    'Virgo, una empresa de tecnología financiera fundada en 2019, será la primera que use xPO, el sistema de Payward (Kraken) para vender en token la exposición a empresas que no cotizan. El token VRGOxpo es una deuda de Payward Digital Solutions, sociedad con licencia de la autoridad monetaria de '
    'Bermudas, respaldada una a una por acciones de Virgo en una cuenta separada. No da voto, dividendos ni derecho a reembolso. Kraken espera recoger peticiones desde el 04/01/2027 y repartir los tokens el 12/01/2027; el precio, el tamaño y la comisión exacta se confirmarán al abrir. No se ofrece en el EEE, '
    'Estados Unidos, Reino Unido, Canadá, Australia, Japón ni Emiratos. Qué se adquiere: un token de deuda respaldado por acciones de Virgo, no las acciones.',
    [{'etiqueta': 'Proveedor', 'valor': 'Kraken'}, {'etiqueta': 'Emisor', 'valor': 'Payward Digital Solutions Ltd. (Bermudas, clase F de la BMA)'}, {'etiqueta': 'Empresa', 'valor': 'Virgo (VirgoCX), no cotizada'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Un token de deuda respaldado por acciones de Virgo, no las acciones'}, {'etiqueta': 'Redes', 'valor': 'Solana, Ethereum, Ink y X Layer'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En camino: apertura prevista el 04/01/2027', VE, '2026-12-22', f'Ayuda de Kraken, 22/12/2026: «{V_ABR}»'),
     ref('Mínimo de inversión', 'Sin confirmar: se publicará al abrir la venta', VE, '2026-12-22', 'Ayuda de Kraken: los límites por persona «are shown on the offering page».'),
     ref('Acceso desde España', 'No disponible en España ni en el resto del EEE', VE, '2026-12-22', f'Ayuda de Kraken: «{V_PAI}»'),
     ref('Salida', 'Solo vendiéndolo a otro o si la empresa sale a bolsa o se vende; no hay reembolso', VD, '2026-12-21', f'Documento de la oferta: «{V_SAL}»')],
    disp([], ['EEE', 'US', 'GB', 'AU', 'JP', 'CA', 'AE'], [{'paises': ['NZ'], 'requisito': 'Solo clientes mayoristas', 'requisitoEn': 'Wholesale clients only'}],
         [lit(VE, 'Kraken · ayuda sobre Virgo xPO', V_PAI), lit(VE, 'Kraken · ayuda sobre Virgo xPO · Nueva Zelanda', V_NZ), lit(VD, 'Payward Digital Solutions · documento de la oferta', V_EXC)],
         'Kraken no lo ofrecerá en el EEE (tampoco en España), EE. UU., Reino Unido, Australia, Japón, Canadá, Emiratos ni países sancionados. Dice que llegará a más de 100 países, sin la lista: el resto, sin confirmar.',
         'Kraken will not offer it in the EEA (Spain included), the US, the UK, Australia, Japan, Canada, the UAE or sanctioned countries. It says it will reach over 100 countries, without listing them: the rest, unconfirmed.'),
    {'supervisada': crit(False, f'El emisor tiene licencia de la autoridad monetaria de Bermudas; {NO_CNMV}', VD, 'Payward Digital Solutions · documento de la oferta'),
     'documentoEspana': crit(False, 'El documento está en inglés y dice que no se ofrece en la UE.', VD, 'Payward Digital Solutions · documento de la oferta'),
     'minimoCorto': 'Sin confirmar', 'salidaCorta': 'Solo si encuentras comprador', 'puntos': []}, {})

# ---------------------------------------------------------------- Lofty (reventa)
_s = importlib.util.spec_from_file_location('grupo_lofty', os.path.join(AQUI, 'releidas', 'lofty.py')); _m = importlib.util.module_from_spec(_s); _s.loader.exec_module(_m)
OFERTAS = [O1, O2, O3, O4, O5, O6, O7, O8, O9, *_m.NUEVAS.values()]

NO_ENTRAN = {
    'lunker1d-aria-utila': 'LUNKER1D (deuda del mismo proyecto): su primer tramo no se abre hasta que el inmueble esté inscrito; no hay tipo ni plazo confirmados.',
    'kraken-abra-abrxxpo': 'Abra xPO: anunciada para enero de 2027, sin fecha, precio ni mínimo. Se menciona en las noticias, no como ficha.',
    'reental-madrid-8': 'Reental Madrid 8: el documento la deja sin condiciones confirmadas.',
    'exio-ustnt-y-taikang': 'USTNT (EX.IO) y Taikang (EX.IO/OSL): su web bloquea hoy por región. No se elude: sus fichas valen hasta el 31/12.',
    'liqi-mtbill-dbs-hashkey-jx': 'Sus webs respondieron 403 en las últimas lecturas y no se elude: siguen vencidas y sin cifras.',
}
if __name__ == '__main__':
    comprobar_grupo(vars())
    json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'textosEnOfertas': {}, 'noEntran': NO_ENTRAN}, open(os.path.join(AQUI, 'ofertas-nuevas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    for o in OFERTAS: print(o['oferta']['slug'], 'resumen', len(o['oferta']['resumen']), 'título', len(o['oferta']['titulo']))
