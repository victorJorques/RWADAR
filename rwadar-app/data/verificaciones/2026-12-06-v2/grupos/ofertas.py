# Entrega 2026-12-06 · grupo «ofertas»: lo del tercer barrido internacional del 06/12/2026 (B3-O31 a B3-O44).
# Alta «en camino»: Laisvės 59, tramo II (Bondea, Lituania), anunciada como próxima y sin abrir. Lo demás no entra como
# ficha (DESCARTES). Cada dato, leído hoy como visitante (fuentes/lecturas-ofertas.json).
#   python3 rwadar-app/data/verificaciones/2026-12-06-v2/grupos/ofertas.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

FICHA, DUK = 'bondea-laisves-ii', 'bondea-duk'
dice(FICHA, 'Will be announced soon', 'Laisvės 59 bonds (2nd tranche)', 'Laisvės pr. 59, Vilnius, Lietuva', 'Login to see full information',
     'Annual profitability 8.50%-10% Bond duration 23 months Interest paid frequency Yearly Loan to value (LTV) 70% Investment risks B (low) Raised: 0 € Goal: 1 580 000 €',
     'Bond price 500 EUR', 'Annual interest rate 8.50%',
     'Laisvės 59 bonds (1st tranche)', 'Raised: 656 000 € Goal: 656 000 € Project info Funded',
     'Crowdfunding is not covered by the Deposit and Investor Liability Insurance Act in EU countries.')
dice(DUK, 'Investuoti ir registruotis gali ne jaunesni nei 18 metų asmenys – tiek Lietuvos, tiek užsienio valstybių gyventojai.',
     'Lietuvos banko licencijuota ir prižiūrima sutelktinio finansavimo platforma',
     'Jei esate užsienio rezidentas, nuo palūkanų 15 % GPM išskaičiuojame mes, tačiau pajamas reikia deklaruoti savo šalyje.',
     'Minimali investavimo suma „Bondea“ platformoje yra 500 arba 1000 EUR, priklausomai nuo konkretaus projekto.',
     'vertybinių popierių sąskaitoje, todėl net jei platformos operatorius nustotų veikti')
# Lo que no entra como ficha, leído hoy.
dice('bondea-bukciai-iv', 'Funding has been raised')
dice('bitfinex-capital', 'CAPITAL RAISE', 'ALKN', '120000 USD')
dice('lena-terminos', 'Token')
dice('luxivana-premium', '25 Hardy Street, North Bondi (Fund 1)', 'Wholesale', 'Available allocation $1,510,000',
     '*Forecasts are illustrative only and not guarantees of future performance.')

T_FICHA, T_DUK = 'Bondea · ficha del proyecto Laisvės 59 (tramo II)', 'Bondea · preguntas frecuentes'
ACTUALIZACIONES = []
RETIRADAS = []
OFERTAS = [
  oferta('bondea-laisves-59-tramo-ii', 'bondea', 'Bondea',
    'Laisvės 59 en Vilna: segundo tramo de bonos en Bondea, anunciado y todavía sin abrir',
    'Inmobiliario', 'LT', 'EUR', 'en_camino', None, True,
    'Bondea, plataforma lituana de financiación participativa, anuncia como próximo el segundo tramo de bonos del proyecto Laisvės 59, en Vilna: quiere captar 1.580.000 € con bonos de 500 €, a 23 meses y con un interés anunciado del 8,5 % anual que se paga una vez al año. El 06/12 no había abierto ni captado nada.',
    FICHA, None,
    [{'etiqueta': 'Estado', 'valor': 'Anunciado como próximo; 0 € captados de 1.580.000 € (06/12/2026)'},
     {'etiqueta': 'Mínimo', 'valor': '500 € (un bono)'},
     {'etiqueta': 'Interés anunciado', 'valor': '8,5 % anual, pagado una vez al año (horquilla anunciada del 8,5 % al 10 %)'},
     {'etiqueta': 'Plazo', 'valor': '23 meses'},
     {'etiqueta': 'Préstamo sobre garantía', 'valor': 'LTV del 70 %'},
     {'etiqueta': 'Riesgo según Bondea', 'valor': 'B («bajo»), calificación de la propia plataforma'},
     {'etiqueta': 'Registro', 'valor': 'Los bonos de Bondea se anotan en una cuenta de valores de Axiology DLT'}],
    ['Todavía no se puede suscribir: Bondea lo anuncia como próximo y no hemos comprobado la fecha de apertura.',
     'Es financiación participativa a un promotor: si el proyecto no va bien, puedes perder lo invertido.',
     'La información completa del proyecto y sus documentos solo se ven con una cuenta de Bondea: no hemos leído el documento de este tramo.',
     'La ficha anuncia hasta un 10 % que no se explica sin entrar en la cuenta; el interés anual que enseña es el 8,5 %.',
     'La calificación de riesgo «B (bajo)» es de la propia Bondea, no de una agencia independiente.',
     'A los no residentes en Lituania, Bondea les retiene un 15 % de impuesto lituano sobre los intereses.',
     'La financiación participativa no está cubierta por los fondos de garantía de depósitos ni de inversores.'],
    [FICHA, DUK],
    'Bondea, plataforma lituana de financiación participativa, anuncia como próximo («Will be announced soon») el segundo tramo de bonos del proyecto Laisvės 59, en Laisvės pr. 59 (Vilna, Lituania). Según su ficha pública, quiere captar 1.580.000 € con bonos de 500 € cada uno, a 23 meses, con un interés anual del 8,5 % que se paga una vez al año (la ficha anuncia una horquilla del 8,5 % al 10 %), un LTV del 70 % y una calificación de riesgo propia de «B (bajo)». El 06/12/2026 no había captado nada y la información completa pedía cuenta. El primer tramo del mismo proyecto captó 656.000 € y figura como financiado. Según Bondea, los bonos que se compran en su plataforma se anotan en una cuenta de valores de Axiology DLT, sociedad de valores lituana.',
    [{'etiqueta': 'Proveedor', 'valor': 'Bondea (plataforma de financiación participativa de Lituania)'},
     {'etiqueta': 'Emisor', 'valor': 'La sociedad del proyecto (la ficha pública no da su nombre)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Bonos (obligaciones) del proyecto; no la propiedad del inmueble'},
     {'etiqueta': 'Moneda', 'valor': 'EUR'}],
    [ref('Mínimo de inversión', 'Desde 500 € (un bono)', FICHA, None, 'Ficha del proyecto en Bondea (Bond price: 500 EUR).'),
     ref('Acceso desde España', 'Sin confirmar: admite residentes de Lituania y de otros países, sin lista', DUK, None, 'Preguntas frecuentes de Bondea: quién puede invertir.'),
     ref('Salida', 'Al vencimiento (23 meses); la ficha no menciona venta antes', FICHA, None, 'Ficha del proyecto (Bond duration: 23 months).'),
     ref('Interés anunciado', '8,5 % anual, una vez al año (horquilla anunciada del 8,5 % al 10 %)', FICHA, None,
         'Ficha del proyecto (Annual interest rate 8.50%; Annual profitability 8.50%-10%; Interest paid frequency: Yearly).'),
     ref('Estado de la oferta · 06/12/2026', 'Anunciada como próxima; 0 € de 1.580.000 €', FICHA, '2026-12-06',
         'Ficha del proyecto (Will be announced soon; Raised: 0 €; Goal: 1 580 000 €).'),
     ref('Registro en DLT', 'Según Bondea, sus bonos se anotan en una cuenta de valores de Axiology DLT; no hemos visto el registro de este tramo', DUK, None,
         'Preguntas frecuentes de Bondea.')],
    disp(['LT'], [], [], [lit(DUK, T_DUK, 'Investuoti ir registruotis gali ne jaunesni nei 18 metų asmenys – tiek Lietuvos, tiek užsienio valstybių gyventojai.')],
         'Bondea admite a residentes de Lituania y de otros países, mayores de 18 años y con la identidad verificada, pero no publica qué países: fuera de Lituania, sin confirmar.',
         'Bondea accepts residents of Lithuania and other countries, aged 18+ with verified identity, but does not say which countries: outside Lithuania, unconfirmed.'),
    {'supervisada': crit(False, 'Bondea dice tener licencia de financiación participativa del Banco de Lituania; no lo hemos comprobado en su registro, y no está inscrita en la CNMV.', DUK, T_DUK),
     'documentoEspana': crit(False, 'No hay documento en castellano a la vista: la ficha está en inglés y lituano, y la información completa pide cuenta.', FICHA, T_FICHA),
     'minimoCorto': '500 €', 'salidaCorta': 'Al vencimiento (23 meses)', 'puntos': []},
    {'escena': 'edificio', 'op': {'pisos': 5, 'mat': 'arena', 'semilla': 1206}, 'lugar': 'Vilna · Lituania',
     'pasos': ['Suscribes el bono cuando abra', 'Interés una vez al año', 'Recuperas el nominal al final'], 'concepto': 'un conjunto de edificios nuevos en Vilna',
     'foto': {'modelo': 'realvisxl', 'semilla': 1206, 'encuadre': '70% 55%',
              'concepto': 'unos bloques nuevos de ladrillo de pocas plantas junto a una avenida de una ciudad báltica, imagen genérica; no el proyecto real',
              'prompt': 'new development of five-storey brick and pale pink blocks beside a wide tree-lined avenue in a Baltic city residential district, older panel housing blocks behind, autumn trees, clear daylight, no signs, no logos, no people'}}),
]
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {
    'B3-O32 a B3-O36 · NexBridge (USTBL, svMSTR, svTSLA, svNSDQ, USYLD)': 'Sin ficha de oferta: son emisiones públicas de El Salvador y, fuera de allí, el emisor solo '
        'atiende peticiones que parten del inversor. Entran como lectura descriptiva en la ficha de NexBridge en el radar (grupo «plataformas»). '
        'svNVDA, svSPY y USGRW siguen como «próximamente» en su web.',
    'B3-O37 · ALKN (Bitfinex Securities)': 'Pendiente, sin ficha: el portal lo enseña en «Capital raise» desde 120.000 USD y solo para acreditados; no hemos '
        'comprobado que el tramo siga abierto y Bitfinex Securities excluye a los residentes en España. Ya consta en la ficha de la plataforma en el radar.',
    'B3-O38 · Lena Buró (Rosario, Argentina)': 'Pendiente, sin ficha ni plataforma: su web no da un precio utilizable y sus términos definen el token como '
        'prueba de un contrato, sin derechos reales por sí mismo. Falta confirmar inventario, precio, contrato y quién puede contratar.',
    'B3-O39 · North Bondi Fund 1 (Luxivana)': 'Pendiente, sin ficha: la web de Luxivana enseña el vehículo para inversores mayoristas con un rendimiento '
        'previsto «solo ilustrativo»; no hemos comprobado suscripción, documentos ni permiso. Se anota en la ficha de Luxivana en el radar.',
    'B3-O40 a B3-O42 · Bondea (NordSpace Chorzów III, VPH Riga VI, Bukčiai IV)': 'Cerradas (captación completa): no se publican. VPH Riga VI ya se retiró el 02/12.',
    'B3-O43 · Tewox (LT0000138281)': 'No entra: oferta de bonos convencional (Nasdaq CSD, suscripción del 1 al 15/12), sin tecnología de registro '
        'distribuido comprobada en su anuncio (fuentes/nasdaq-tewox.txt).',
    'B3-O44 · bStocks de Tencent, MiniMax y Z.AI (ADGM)': 'No son lanzamientos nuevos: amplía la evidencia de la nota de Binance ya publicada. Sin ficha.',
    'spiko (4 fichas)': 'No se re-fechan hoy: el vigía solo ve el valor liquidativo del último día hábil (04/12) y la rentabilidad a 30 días de EUTBL '
        '(2,43 % → 2,42 %). Conservan su comprobación del 03/12 (vale hasta el 18/12); se releen en el próximo ciclo.',
    'mtbill': 'No se re-fecha: midas.app sigue bloqueando a cualquier visitante automático. Vale hasta el 16/12.',
    'liqi-creditos-empresas': 'No se re-fecha: tokens.liqi.com.br sigue con la verificación de Cloudflare. Vale hasta el 16/12.',
}

if __name__ == '__main__':
    comprobar_grupo(globals())
