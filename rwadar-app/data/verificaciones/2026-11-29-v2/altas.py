# Entrega 2026-11-29 · altas de la investigación consolidada V4 del 29/11/2026 (con su histórico V1-V3), verificadas a mano
# ese día: 2 ofertas y 4 plataformas nuevas, cada dato con la fuente primaria leída como visitante
# (fuentes/lecturas-2026-11-29.json y sus copias, con los nombres de personas retirados).
#
# Ya estaban publicadas (no se duplican): Invesco IROXX, LynxCap, Great Hampton Street y el lingote de plata de Tokinvest,
# Securitize HINC, HSBC HKD clase SD, BlackRock HKD, Amundi STOXX Europe 600, Franklin OnChain Euro, el bono de Mitsui en
# ALTERNA, MUFG Kioicho en Daiwa y los tramos de Liqi; y las plataformas Tokinvest, Luxivana, Oaksvale, Shard, Cradle,
# Caliber, Raíz, PRYPCO Mint, Lofty, OKXICE, DigiFT, Estating y Bloktok.
#
# No entran (y por qué): Tokenkey (el registro de la CNMV no da cupón, plazo ni mínimo; la CNMV no se dejó leer hoy);
# Seven Stars, Zamanat ZM1, zEMS, Ninety One, GromaCoin y GreatX como oferta (solo profesionales, lista de espera o
# documentos tras verificar la elegibilidad: entra Scintilla como plataforma); Luxivana Bondi (el catálogo no tiene
# ficha legible); Mercado Bitcoin y sus tokens (la web devuelve 403: no se elude); Black Ant y los pilotos del sandbox de
# Ghana (sin licencia comprobable); InvestaX (sus fichas «LIVE» solo registran interés; el directorio de la MAS no se dejó
# filtrar hoy); Monetae (el registro de la CNAD no carga); Renga 4 y la cartera de 4 edificios de Mitsui en ALTERNA (cierran
# el 01/12); Kenedix FLAT Kodaira (la ficha de SBI no se comprobó); Caliber Hyatt y PURE (acreditados de EE. UU., sin
# cupo); WisdomTree, Synthesys, Schroders, JX DigiFT y JQQQ (institucionales); AndX y Nexis (en revisión en el propio
# informe); Stake: entra la plataforma (sus inmuebles tokenizados están «Coming soon»); NomaChain, Africa Property
# Company, Okava, PropertyHandle Africa, STRAN y StagTower (sin producto comprobable).
#   python3 rwadar-app/data/verificaciones/2026-11-29-v2/altas.py
import json, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA, FES = '2026-11-29', '29/11/2026'
EDITORIAL = 'Referencia editorial gratuita. El proveedor comprueba admisión, condiciones y riesgos; RWAdar no recibe dinero de inversiones.'
L = json.load(open(os.path.join(AQUI, 'fuentes/lecturas-2026-11-29.json')))
U = {k: v['url'] for k, v in L.items()}
FUERA_UE = 'No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.'

def fuente(fid, tipo, titulo):
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': U[fid], 'primaria': True, 'consultadaEl': FECHA}
def campo(estado, detalle, *fids): return {'estado': estado, 'detalle': detalle, 'fuentes': list(fids)}
def alerta(codigo, detalle, *fids): return {'codigo': codigo, 'detalle': detalle, 'fuentes': list(fids)}

# ------------------------------------------------------------------ plataformas nuevas
PLATAFORMAS = [
  {'slug': 'stake', 'nombre': 'Stake',
   'publica': {'categoria_slug': 'inmobiliario', 'region_slug': 'oriente-medio', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Solana', 'web': U['stake-tokenized'],
               'aval': 'Stake RWA FZE tiene licencia activa de VARA (Dubái), VL/26/11/001 desde el 09/11/2026, para intermediación, con permiso para atender solo a clientes con base en Emiratos.',
               'nota': 'Plataforma de inversión inmobiliaria de Dubái. Anuncia inmuebles de Dubái en tokens sobre Solana desde 2.000 AED (unos 545 USD), que en su web aún figuran como «próximamente».'},
   'fuentes': [fuente('vara-stake', 'regulador', 'VARA · Registro público · Stake RWA FZE'),
               fuente('stake-tokenized', 'empresa', 'Stake · Tokenized Properties'),
               fuente('stake-riesgos', 'empresa', 'Stake · Riesgos de los inmuebles tokenizados')],
   'comprobaciones': {'vara-stake': ['VL/26/11/001', 'Licence Issued: 2026/11/09', 'Permitted to serve UAE-based customers only', 'Status: Active'],
                      'stake-tokenized': ['Tokenized Properties', 'Coming soon', 'start from AED 2,000', 'Powered by Solana'],
                      'stake-riesgos': ['Stake RWA FZE is licensed by the Virtual Assets Regulatory Authority \\(VARA\\) to provide Broker-Dealer Services']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web anuncia inmuebles de Dubái en tokens sobre Solana desde 2.000 AED (unos 545 USD), con título digital y renta; la sección de inmuebles tokenizados aún figura como «Coming soon».', 'stake-tokenized'),
     'licenciaRegistro': campo('confirmada_regulador', 'El registro público de VARA da a Stake RWA FZE licencia activa VL/26/11/001, del 09/11/2026, para servicios de intermediación (broker-dealer).', 'vara-stake', 'stake-riesgos'),
     'acceso': campo('confirmado_condicionado', 'VARA solo le permite atender a clientes con base en Emiratos (minoristas, cualificados e institucionales) y con dinero fiduciario, aunque su web invita a comprar «wherever you are in the world».', 'vara-stake', 'stake-tokenized'),
     'alertasCriticas': [alerta('producto_y_geografia', 'Su licencia de VARA es solo para clientes con base en Emiratos, aunque su web invite a comprar desde cualquier país.', 'vara-stake', 'stake-tokenized'),
                         alerta('lanzamiento', 'Los inmuebles tokenizados aún figuran como «próximamente» en su web.', 'stake-tokenized'),
                         alerta('fuera_ue', 'Plataforma de Dubái. ' + FUERA_UE, 'vara-stake')]}},
  {'slug': 'scintilla-network', 'nombre': 'Scintilla Network',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'oriente-medio', 'actor': 'Marketplace', 'acceso': 'Acreditado', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['scintilla-web'],
               'aval': 'Scintilla Network FZE tiene licencia activa de VARA (Dubái), VL/23/07/003, para intermediación y exchange de activos virtuales, con permiso para atender a minoristas.',
               'nota': 'Distribuidor y exchange de Dubái para activos tokenizados. Reparte en Emiratos GreatX (GRTX), un token ligado a una cartera de hoteles, solo para inversores cualificados e institucionales.'},
   'fuentes': [fuente('vara-scintilla', 'regulador', 'VARA · Registro público · Scintilla Network FZE'),
               fuente('scintilla-web', 'empresa', 'Scintilla Network'),
               fuente('scintilla-greatx', 'empresa', 'Scintilla Network · GreatX')],
   'comprobaciones': {'vara-scintilla': ['VL/23/07/003', 'Broker-Dealer Services', 'Exchange Services', 'Status: Active'],
                      'scintilla-web': ['VARA-regulated entity licensed to operate broker-dealer and exchange services'],
                      'scintilla-greatx': ['Qualified & Institutional Investors', 'Scintilla is not the issuer or obligor of GRTX', 'VARA has not approved or endorsed GRTX']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web distribuye GreatX (GRTX), un token ligado a una cartera de inmuebles hoteleros con un rendimiento objetivo no garantizado, a inversores cualificados e institucionales que se registran y pasan su verificación.', 'scintilla-greatx', 'scintilla-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'El registro público de VARA da a Scintilla Network FZE licencia activa VL/23/07/003 para intermediación (broker-dealer) y exchange.', 'vara-scintilla'),
     'acceso': campo('confirmado_condicionado', 'GreatX es solo para inversores cualificados e institucionales que pasan la verificación de Scintilla; la licencia de VARA no cubre el producto ni a su emisor.', 'scintilla-greatx'),
     'alertasCriticas': [alerta('distribuidor_y_producto', 'Scintilla solo distribuye: no es el emisor de GRTX, y VARA no ha aprobado el producto ni su rentabilidad.', 'scintilla-greatx'),
                         alerta('solo_cualificados', 'GreatX solo se ofrece a inversores cualificados e institucionales.', 'scintilla-greatx'),
                         alerta('fuera_ue', 'Plataforma de Dubái. ' + FUERA_UE, 'vara-scintilla')]}},
  {'slug': '21x', 'nombre': '21X',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['21x-web'],
               'aval': '21X AG (Fráncfort) figura en el registro de la BaFin con autorización para operar un sistema DLT de negociación y liquidación desde el 16/12/2024 y para llevar registros de criptovalores.',
               'nota': 'Mercado de la UE (régimen piloto DLT) donde se negocian y liquidan en una blockchain pública valores tokenizados como acciones, bonos y fondos. Es un mercado secundario, no una emisora.'},
   'fuentes': [fuente('bafin-21x', 'regulador', 'BaFin · Base de datos de entidades · 21X AG'),
               fuente('21x-web', 'empresa', '21X'),
               fuente('21x-regulacion', 'empresa', '21X · Regulatory')],
   'comprobaciones': {'bafin-21x': ['21X AG', 'Betrieb von DLT-TSS', '16\\.12\\.2024'],
                      '21x-web': ['Licensed under the EU DLT Regime', 'Secondary markets for blockchain-based financial instruments', 'Open access for any onboarded user'],
                      '21x-regulacion': ['Following our license award in December 2024']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece negociar y liquidar en su sistema valores tokenizados (acciones, bonos y participaciones de fondos) a los participantes que se dan de alta.', '21x-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'La BaFin da a 21X AG autorización para operar un sistema DLT de negociación y liquidación (DLT TSS) desde el 16/12/2024 y para llevar registros de criptovalores desde el 03/12/2024.', 'bafin-21x', '21x-regulacion'),
     'acceso': campo('no_verificable', 'Dice que puede operar cualquier usuario dado de alta, pero no publica quién puede darse de alta ni desde qué países.', '21x-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es una infraestructura de mercado secundario: no emite ni vende ofertas propias.', '21x-web')]}},
  {'slug': 'nomura-securities', 'nombre': 'Nomura Securities',
   'publica': {'categoria_slug': 'inmobiliario', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Medio',
               'cadenas': 'ibet for Fin', 'web': U['nomura-st'],
               'aval': 'Casa de valores japonesa (Nomura Securities). En su web figura como intermediario financiero registrado en Japón (Kanto Local Finance Bureau, n.º 142); no lo hemos comprobado en el registro de la FSA.',
               'nota': 'Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens); el próximo, sobre dos naves logísticas Landport, desde 1.000.000 de yenes.'},
   'fuentes': [fuente('nomura-st', 'empresa', 'Nomura Securities · Security tokens inmobiliarios'),
               fuente('nomura-landport', 'documento', 'Nomura Securities · Nomura Realty Token Landport Tokai Obu I y Yokohama Sugita')],
   'comprobaciones': {'nomura-st': ['不動産ST', '取扱実績', '関東財務局長（金商）第142号'],
                      'nomura-landport': ['申込期間\\s*2026年12月7日', '発行価格\\s*100万円/口', '野村證券以外の口座への移管はできず']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web lista los valores inmobiliarios tokenizados que ha colocado y tiene en venta uno sobre dos naves logísticas Landport, con solicitudes del 07/12 al 18/12/2026.', 'nomura-st', 'nomura-landport'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice que Nomura Securities es intermediario financiero registrado en Japón (Kanto Local Finance Bureau, n.º 142); no lo hemos comprobado en el registro de la FSA.', 'nomura-st'),
     'acceso': campo('confirmado_condicionado', 'Se compra y se vende solo con una cuenta de Nomura Securities, todo en japonés; no dice si admite residentes fuera de Japón.', 'nomura-landport'),
     'alertasCriticas': [alerta('fuera_ue', 'Casa de valores japonesa. ' + FUERA_UE, 'nomura-st')]}},
]

# ------------------------------------------------------------------ ofertas
def aviso(t, tono='warn'): return {'texto': t, 'tono': tono, 'esAntiguedad': False, 'verificadaEl': FECHA}
def ref(etiqueta, valor, fid, fechaDato, alcance): return {'etiqueta': etiqueta, 'valor': valor, 'fechaDato': fechaDato, 'fechaConsulta': FECHA, 'fuente': U[fid], 'alcance': alcance}
def tr(fid, titulo): return {'titulo': titulo, 'url': U[fid]}
def crit(cumple, motivo, fid, titulo): return {'cumple': cumple, 'motivo': motivo, 'fuente': tr(fid, titulo), 'consultadaEl': FECHA}
def lit(fid, titulo, literal):
    assert literal in open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read(), (fid, literal)
    return {'url': U[fid], 'titulo': titulo, 'literal': literal, 'consultadaEl': FECHA}
def disp(admitidos, excluidos, con, fuentes, nota, nota_en):
    return {'admitidos': admitidos, 'excluidos': excluidos, 'conRequisitos': con, 'fuentes': fuentes, 'nota': nota, 'notaEn': nota_en, 'verificadaEl': FECHA}

TIPO_VALOR = set()
EU = set()

def oferta(slug, plataforma, nombre_plat, titulo, categoria, pais, moneda, coleccion, disponible, resumen, url_fid, rent, metricas, avisos, fuentes_fids,
           descripcion, caracteristicas, referencias, disponibilidad, transparencia, editorial):
    return {'oferta': {'slug': slug, 'tipo': 'valor' if slug in TIPO_VALOR else 'rendimiento', 'titulo': titulo, 'plataformaSlug': plataforma, 'plataformaNombre': nombre_plat,
                       'categoria': categoria, 'pais': pais, 'resumen': resumen, 'url': U[url_fid], 'cta': 'Ver fuente', 'imagenAlt': titulo,
                       'verificadaEl': FECHA, 'vigenciaDias': 7, 'permanente': False, 'disponibleEs': disponible, 'eu': pais in EU,
                       'fueraLadrillo': categoria != 'Inmobiliario', 'puntuacion': None, 'rentabilidad': rent, 'precio': None,
                       'estadoRevision': 'actual' if coleccion == 'principales' else 'no_verificable',
                       'coleccion': coleccion, 'moneda': moneda, 'patrocinada': False, 'metricas': metricas,
                       'avisos': [aviso(EDITORIAL)] + [a if isinstance(a, dict) else aviso(a) for a in avisos], 'fuentesActuales': [U[f] for f in fuentes_fids]},
            'documentacion': {'revisadaEl': FECHA, 'descripcion': descripcion, 'fuentes': list(dict.fromkeys(U[f] for f in fuentes_fids)),
                              'caracteristicas': caracteristicas, 'referencias': referencias, 'disponibilidad': disponibilidad},
            'transparencia': {'verificadaEl': FECHA, 'anadidaEl': FECHA, **transparencia},
            'editorial': editorial}

OFERTAS = [
  oferta('raiz-milaires-devoto', 'raiz', 'Raíz', 'MilAires: un piso en Villa Devoto (Buenos Aires) en tokens desde 50 dólares',
    'Inmobiliario', 'AR', 'USD', 'principales', None,
    'Tokens en Polygon de un piso de tres ambientes en Villa Devoto (Buenos Aires), de Grupo ECIPSA, con renta mensual en dólares. Desde 50 USD y como mucho el 15 % por inversor. Raíz estima un 7,8 % anual, sin garantía. No es para residentes de EE. UU. ni de Canadá.',
    'raiz-milaires', None,
    [{'etiqueta': 'Mínimo', 'valor': '50 USD'}, {'etiqueta': 'Inmueble', 'valor': 'Piso de 3 ambientes (118,68 m²) en Villa Devoto, Buenos Aires'},
     {'etiqueta': 'Promotor', 'valor': 'Grupo ECIPSA'},
     {'etiqueta': 'Retorno que estima Raíz', 'valor': '7,8 % anual, con renta mensual en USD; no garantizado'},
     {'etiqueta': 'Finalización', 'valor': 'Diciembre de 2028, según la ficha'},
     {'etiqueta': 'Salida anticipada', 'valor': 'Venta en Raíz con un 2 % de coste (se bonifica si esperas al vencimiento)'},
     {'etiqueta': 'Límite', 'valor': 'Ningún inversor puede tener más del 15 % de la propiedad'}],
    ['El 7,8 % anual es una estimación de Raíz: no está garantizado y puede no cumplirse.',
     'Raíz dice que puedes vender en su plataforma en menos de 48 horas, pero también que sus tokens no tienen mercado público ni se pueden negociar fuera: vender depende de que haya comprador en Raíz.',
     'La ficha da diciembre de 2028 como «finalización» sin explicar si es la obra o el final de la inversión.',
     'Raíz no tiene licencia de valores: los pagos los procesa un proveedor de activos virtuales registrado en la CNV argentina (no lo hemos comprobado en el registro).',
     'No es para residentes ni ciudadanos de EE. UU. o Canadá.',
     'Producto argentino. ' + FUERA_UE],
    ['raiz-milaires', 'raiz-proyectos', 'raiz-marco-legal', 'raiz-faq'],
    'Raíz (Raíz Finance, con sociedades en Argentina y Uruguay) vende en tokens sobre Polygon un piso de tres ambientes (118,68 m², dos dormitorios, dos cocheras y terraza) en un edificio de Villa Devoto (Buenos Aires) que desarrolla Grupo ECIPSA. Cada propiedad se aísla en un vehículo legal propio y Raíz canaliza hacia él el dinero de los inversores; los pagos los procesa Manteca.dev (Sixalime S.A.S.), proveedor de servicios de activos virtuales registrado en la CNV. Se invierte desde 50 USD, sin pasar del 15 % de la propiedad por inversor, con renta mensual en dólares y un retorno anual que Raíz estima en el 7,8 %, sin garantía. Salir antes cuesta un 2 % (bonificado al vencimiento); la ficha da diciembre de 2028 como finalización.',
    [{'etiqueta': 'Proveedor', 'valor': 'Raíz (Raíz Finance S.A., Argentina; Haunek S.A., Uruguay)'}, {'etiqueta': 'Emisor', 'valor': 'El vehículo legal propio del inmueble (la ficha no da su nombre)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Tokens en Polygon que representan una fracción del inmueble, a través de su vehículo legal'},
     {'etiqueta': 'Moneda', 'valor': 'USD'}],
    [ref('Mínimo de inversión', 'Desde 50 USD', 'raiz-milaires', None, 'Ficha de MilAires en Raíz (Inversión mínima USD 50).'),
     ref('Acceso desde España', 'Sin confirmar: Raíz no publica desde qué países se puede invertir', 'raiz-marco-legal', None, 'Marco legal de Raíz: una sociedad para inversores argentinos y otra en Uruguay; descargo: no a residentes de EE. UU. ni de Canadá.'),
     ref('Salida', 'Venta en la plataforma con un 2 % de coste; sin mercado público', 'raiz-faq', None, 'Preguntas frecuentes de Raíz y su descargo de responsabilidad.'),
     ref('Retorno anunciado', '7,8 % anual estimado, con renta mensual en USD; no garantizado', 'raiz-milaires', None, 'Ficha de MilAires: «7,8% retorno anual estimado».'),
     ref('Estado de la oferta · 29/11/2026', 'Disponible, abierta a nuevos inversores', 'raiz-proyectos', '2026-11-29', 'Lista de proyectos de Raíz: MilAires, en «Disponibles para invertir»; los otros tres, agotados.')],
    disp(['AR'], ['US', 'CA'], [],
         [lit('raiz-marco-legal', 'Raíz · marco legal', 'Entidad local para inversores argentinos.'),
          lit('raiz-milaires', 'Raíz · descargo de responsabilidad', 'dirige exclusivamente a ciudadanos y/o residentes no estadounidenses y no canadienses.')],
         'Raíz tiene una sociedad para inversores argentinos y no se dirige a ciudadanos ni residentes de EE. UU. o Canadá. No publica qué otros países admite: el resto, sin confirmar.',
         'Raíz has a local company for Argentine investors and does not address US or Canadian citizens or residents. It does not say which other countries it accepts: the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Raíz no tiene licencia de valores; sus pagos los procesa un proveedor de activos virtuales registrado en la CNV argentina. No está inscrita en la CNMV.', 'raiz-marco-legal', 'Raíz · marco legal'),
     'documentoEspana': crit(False, 'No hay folleto ni KID: la web remite al contrato de suscripción de cada proyecto.', 'raiz-faq', 'Raíz · preguntas frecuentes'),
     'minimoCorto': '50 USD', 'salidaCorta': 'Venta en Raíz (2 % de coste)', 'puntos': [{'texto': 'Promueve Grupo ECIPSA', 'fuente': tr('raiz-milaires', 'Raíz · MilAires')}]},
    {'escena': 'edificio', 'op': {'pisos': 6, 'mat': 'blanco', 'semilla': 1229}, 'lugar': 'Buenos Aires · Argentina', 'pasos': ['Compras tokens del piso', 'Cobras la renta cada mes', 'Vendes en Raíz o esperas'], 'concepto': 'un edificio de pisos en Buenos Aires',
     'foto': {'semilla': 1229, 'encuadre': '70% 55%', 'concepto': 'un edificio de viviendas moderno de pocas plantas entre árboles en un barrio residencial de Buenos Aires, imagen genérica; no el del proyecto', 'prompt': 'modern six-storey residential building with balconies among tall jacaranda trees on a quiet tree-lined street in a Buenos Aires neighbourhood, late afternoon light, no signs, no people'}}),

  oferta('nomura-landport-tokai-obu-yokohama-sugita', 'nomura-securities', 'Nomura Securities', 'Nomura Realty Token: dos grandes naves logísticas Landport, solicitudes del 7 al 18 de diciembre',
    'Inmobiliario', 'JP', 'JPY', 'en_camino', None,
    'Valores tokenizados sobre parte de las dos mayores naves logísticas Landport de Nomura Real Estate, en Obu (Aichi) y Yokohama. Se solicitan del 07/12 al 18/12/2026 en Nomura Securities, desde 1.000.000 de yenes, para unos 7 años.',
    'nomura-landport', None,
    [{'etiqueta': 'Solicitudes', 'valor': 'Del 07/12 al 18/12/2026; pago el 22/12 y entrega el 23/12'},
     {'etiqueta': 'Mínimo', 'valor': '1.000.000 JPY (1 unidad)'},
     {'etiqueta': 'Unidades', 'valor': '29.081 (29.081 millones de yenes en total)'},
     {'etiqueta': 'Plazo', 'valor': 'Unos 7 años (hasta 2033); puede amortizarse antes o alargarse hasta 2 años'},
     {'etiqueta': 'Reparto previsto', 'valor': '4,0 % anual antes de impuestos en los dos primeros periodos, con devolución de capital incluida; no garantizado'},
     {'etiqueta': 'Deuda', 'valor': 'LTV del 59,1 % sobre el activo total'}],
    ['Solicitudes del 07/12 al 18/12/2026: todavía no se pueden pedir.',
     'Para clientes de Nomura Securities; la información y el folleto están en japonés.',
     'El reparto previsto no está garantizado y los dos primeros incluyen devolución de capital.',
     'Solo se compra y se vende a través de Nomura, en las ventanas que fija Nomura; la amortización puede adelantarse o alargarse hasta 2 años.',
     'Producto japonés. ' + FUERA_UE],
    ['nomura-landport', 'nomura-st'],
    'Nomura Realty Token sobre una parte de Landport Tokai Obu I (Obu, Aichi; el 49 %) y Landport Yokohama Sugita (Yokohama; el 36,5 %), las dos mayores naves logísticas de la serie Landport de Nomura Real Estate; esas partes estaban tasadas en 70.700 millones de yenes el 01/10/2026. Son derechos de beneficiario de un fideicomiso (fiduciario: オルタナ信託株式会社) registrados en la red ibet for Fin y gestionados por dos gestoras del grupo Nomura. Los vende Nomura Securities: 29.081 unidades de 1.000.000 de yenes, con solicitudes del 07/12 al 18/12/2026, pago el 22/12 y entrega el 23/12. Plazo de unos 7 años, hasta 2033, con amortización anticipada o prórroga posibles; el reparto previsto de los dos primeros periodos (4,0 % anual) incluye devolución de capital. El LTV es del 59,1 %.',
    [{'etiqueta': 'Proveedor', 'valor': 'Nomura Securities (colocador)'}, {'etiqueta': 'Emisor', 'valor': 'Fideicomiso con オルタナ信託株式会社 como fiduciario y 合同会社N-exus como fideicomitente'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Derechos de beneficiario de un fideicomiso inmobiliario, en forma de security token'},
     {'etiqueta': 'Moneda', 'valor': 'JPY'}],
    [ref('Mínimo de inversión', 'Desde 1.000.000 JPY (1 unidad)', 'nomura-landport', None, 'Condiciones de la oferta en la web de Nomura (発行価格 100万円/口).'),
     ref('Acceso desde España', 'Sin confirmar: se contrata con una cuenta de Nomura Securities, en japonés', 'nomura-landport', None, 'Web del producto: compra, venta y custodia solo a través de Nomura.'),
     ref('Salida', 'Al venderse los inmuebles (unos 7 años); antes, venta solo con Nomura y en sus ventanas', 'nomura-landport', None, 'Web del producto: restricciones de transmisión y de venta anticipada o prórroga.'),
     ref('Estado de la oferta · 29/11/2026', 'Solicitudes del 07/12 al 18/12/2026', 'nomura-landport', '2026-11-29', 'Web del producto (申込期間).')],
    disp([], [], [{'paises': ['JP'], 'requisito': 'Tener cuenta en Nomura Securities', 'requisitoEn': 'Hold an account with Nomura Securities'}],
         [lit('nomura-landport', 'Nomura Securities · condiciones de la oferta', '野村證券以外の口座への移管はできず、また野村證券以外を通じた売買もできません。'),
          lit('nomura-landport', 'Nomura Securities · condiciones de la oferta', '申込期間\t2026年12月7日（月）～12月18日（金）')],
         'Oferta pública japonesa que se contrata con una cuenta de Nomura Securities, todo en japonés. No dice si admite residentes fuera de Japón: el resto, sin confirmar.',
         'Japanese public offering subscribed through a Nomura Securities account, all in Japanese. It does not say whether non-residents of Japan are accepted: the rest, unconfirmed.'),
    {'supervisada': crit(False, 'La coloca una casa de valores japonesa con folleto en Japón; no la supervisa un supervisor de la UE ni está inscrita en la CNMV.', 'nomura-landport', 'Nomura Securities · Landport'),
     'documentoEspana': crit(False, 'El folleto y la ficha están en japonés; no hay folleto ni KID europeos.', 'nomura-landport', 'Nomura Securities · Landport'),
     'minimoCorto': '1.000.000 JPY', 'salidaCorta': 'Al venderse los inmuebles', 'puntos': [{'texto': 'Naves Landport de Nomura Real Estate', 'fuente': tr('nomura-landport', 'Nomura Securities · Landport')}]},
    {'escena': 'empresa', 'op': {'forma': 'nave'}, 'lugar': 'Aichi y Yokohama · Japón', 'pasos': ['Lo pides en Nomura', 'Cobras el reparto cada semestre', 'Se venden las naves al final'], 'concepto': 'naves logísticas en Japón',
     'foto': {'semilla': 1237, 'encuadre': '70% 55%', 'concepto': 'una gran nave logística de varias plantas con rampas para camiones en un polígono de Japón, imagen genérica; no las del producto', 'prompt': 'large multi-storey modern logistics warehouse with spiral truck ramp in an industrial area in Japan, clear winter daylight, empty loading bays, no logos or signs, no people'}}),
]

if __name__ == '__main__':
    plano = lambda t: re.sub(r'\s+', ' ', t)
    fallos = []
    for p in PLATAFORMAS:
        for fid, pats in p['comprobaciones'].items():
            texto = plano(open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read())
            for pat in pats:
                if not re.search(pat, texto, re.I): fallos.append(f"{p['slug']}/{fid}: /{pat}/")
    if fallos: raise SystemExit('No aparecen en la copia de hoy:\n' + '\n'.join(fallos))
    for o in OFERTAS:
        for r in o['documentacion']['referencias']:
            assert r['fuente'] in o['documentacion']['fuentes'], (o['oferta']['slug'], r['etiqueta'])
            if r['etiqueta'] in ('Mínimo de inversión', 'Acceso desde España', 'Salida', 'Reembolso'):
                assert len(r['valor']) <= 120, (o['oferta']['slug'], r['etiqueta'], len(r['valor']))
        assert len(o['transparencia']['minimoCorto']) <= 40, o['oferta']['slug']
        assert all(len(x) <= 32 for x in o['editorial']['pasos']), (o['oferta']['slug'], [len(x) for x in o['editorial']['pasos']])
    json.dump({'fecha': FECHA, 'regiones': [], 'plataformas': PLATAFORMAS, 'ofertas': OFERTAS}, open(os.path.join(AQUI, 'altas.json'), 'w'), ensure_ascii=False, indent=1)
    print(len(PLATAFORMAS), 'plataformas ·', len(OFERTAS), 'ofertas')
