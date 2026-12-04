# Entrega 2026-12-04 · grupo «plataformas»: altas y cambios del radar de la investigación del 04/12/2026 (P01–P46).
# Cada dato, leído el 04/12/2026 como visitante (Chromium con su agente propio, sin sesión) con leer.mjs
# (fuentes/lecturas-plataformas.json); copias en fuentes/<id>.txt con su SHA-256.
# Altas: RedSwan, BNY (fondo monetario en cadena BCLXX), CMU OmniClear (CMU DAP, HKMA), Zamanat, NUVA, Komainu, CACEIS,
# Tangany y Cashlink. Cambios: InvestaX (licencia comprobada hoy en el directorio de la MAS) y Lofty (cargos del regulador
# de valores de Washington, 13/11/2026).
#   python3 rwadar-app/data/verificaciones/2026-12-04-v2/grupos/plataformas.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('finra-redswan', 'REDSWAN MARKETS, LLC', 'CRD#: 322259/SEC#: 8-71020', 'Brokerage Firm Regulated by FINRA', 'Approved 04/15/2024')
dice('redswan-web', 'Securities are offered through RedSwan Markets, LLC, (“RedSwan Markets”) a registered broker-dealer and member FINRA/SIPC',
     'Information is intended for accredited investors only')
dice('dreyfus-bclxx', 'BNY Dreyfus On-Chain Liquidity Fund', 'MIN INVESTMENT $3,000', 'CLASS STATUS Open',
     'The fund is designed for purchase by stablecoin issuers and institutional investors.', 'The fund does not invest in stablecoins.')
dice('hkma-cmudap', 'announced today (25 November) the official launch of CMU Digital Asset Platform (CMU DAP)',
     'Developed and operated by CMU OmniClear Limited (CMU OmniClear) on behalf of the HKMA')
dice('zamanat-fondo', 'DFSA-regulated closed-ended fund registered as an Exempt Fund', 'ZM1 Investment Tokens', 'Professional Clients')
dice('nuva-web', 'Anyone with a compatible wallet holding stablecoins can access NUVA vaults, subject to AML screening and geo-blocks.',
     'Figures are illustrative and may vary with market conditions. Outcomes are not guaranteed.')
dice('animoca-nuva', 'NUVA, the Animoca Brands-backed vault marketplace')
dice('komainu-about', 'Komainu receives Virtual Asset Service Provider [VASP] licence from Virtual Asset Regulatory Authority in Dubai',
     'Komainu receives Regulatory Approval from the Jersey Financial Services Commission')
dice('aviva-digital', 'supported by Komainu, a regulated institutional digital asset custodian')
dice('caceis-quienes', 'CACEIS is the asset servicing banking group of Crédit Agricole')
dice('amundi-tokenizacion', 'Developed in collaboration with CACEIS, the solution leverages CACEIS’s technology and infrastructure for the tokenisation of fund units')  # respaldo de la nota (la fuente ya es de Amundi en el radar)
dice('tangany-web', 'Tangany is regulated as a financial service provider and holds the Crypto Custody license', 'BaFin License: 50085612')
dice('cashlink-imprint', 'BaFin-Lizenz: 10160302', 'zur Führung eines Kryptowertpapierregisters nach § 16 des Gesetzes über elektronische Wertpapiere (eWpG)')
dice('mas-icsg', 'IC SG PTE. LTD.', 'Capital Markets Services Licensee', 'Recognised Market Operator')
dice('lofty-dfi', 'Lofty AI, Inc. – Statement of Charges – S-22-3480-26-SC01', 'On November 13, 2026',
     'offered and sold $1,200,000 of unregistered membership interests in real estate limited liability companies to at least 7 Washington investors through at least 1,900 transactions',
     'The Respondent has a right to request a hearing on the Statement of Charges.')

ACTUALIZACIONES = []
RETIRADAS = []
OFERTAS = []

PLATAFORMAS = [
  # 1 · EE. UU. · mercado de inmuebles comerciales tokenizados para inversores acreditados
  {'slug': 'redswan', 'nombre': 'RedSwan',
   'publica': {'categoria_slug': 'inmobiliario', 'region_slug': 'ee-uu', 'actor': 'Marketplace', 'acceso': 'Acreditado', 'ticket': 'Alto',
               'cadenas': 'Hedera y Stellar (según sus anuncios)', 'web': U['redswan-web'],
               'aval': 'Sus valores los ofrece RedSwan Markets, LLC (Houston), sociedad de valores que figura en FINRA (CRD 322259), con registro aprobado el 15/04/2024.',
               'nota': 'Mercado estadounidense de inmuebles comerciales (hoteles, naves logísticas, residencial) en participaciones digitales. Su web dice que la información es solo para inversores acreditados; cada inmueble tiene sus propias condiciones y los rendimientos objetivo los calcula el promotor.'},
   'fuentes': [fuente('redswan-web', 'empresa', 'RedSwan · Portada y avisos legales'),
               fuente('finra-redswan', 'regulador', 'FINRA BrokerCheck · RedSwan Markets, LLC (CRD 322259)')],
   'comprobaciones': {'redswan-web': ['Securities are offered through RedSwan Markets, LLC', 'registered broker-dealer and member FINRA/SIPC',
                                      'Information is intended for accredited investors only'],
                      'finra-redswan': ['REDSWAN MARKETS, LLC', 'CRD#: 322259/SEC#: 8-71020', 'Brokerage Firm Regulated by FINRA']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web enseña inmuebles comerciales de EE. UU. y Costa Rica (hoteles, naves logísticas) para inversores acreditados, cada uno con sus condiciones.', 'redswan-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'BrokerCheck de FINRA: RedSwan Markets, LLC, CRD 322259 y SEC 8-71020, sociedad de valores regulada por FINRA, aprobada el 15/04/2024.', 'finra-redswan', 'redswan-web'),
     'acceso': campo('confirmado_condicionado', 'Solo inversores acreditados de EE. UU., según su web; no publica si admite a residentes de otros países.', 'redswan-web'),
     'alertasCriticas': [alerta('solo_cualificados', 'Solo para inversores acreditados. Sus rendimientos son objetivos del promotor, pueden cambiar y no están garantizados.', 'redswan-web'),
                         alerta('fuera_ue', 'No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de EE. UU.', 'redswan-web')]}},

  # 2 · EE. UU. · fondo monetario con registro de participaciones en cadena
  {'slug': 'bny-dreyfus', 'nombre': 'BNY Dreyfus (BCLXX)',
   'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'ee-uu', 'actor': 'Emisor', 'acceso': 'Institucional', 'ticket': 'Medio',
               'cadenas': 'No la publica en su ficha', 'web': U['dreyfus-bclxx'],
               'aval': 'Ficha oficial del fondo en la web de Dreyfus: BNY Dreyfus On-Chain Liquidity Fund (BCLXX), gestionado por BNY Mellon Investment Adviser, con Dreyfus como subasesor.',
               'nota': 'Fondo monetario estadounidense que invierte en letras del Tesoro de EE. UU., repos sobre ellas y efectivo, y registra sus participaciones en cadena. Pensado para emisores de stablecoins e inversores institucionales; mínimo de 3.000 USD, según su ficha. No invierte en stablecoins.'},
   'fuentes': [fuente('dreyfus-bclxx', 'producto', 'Dreyfus · BNY Dreyfus On-Chain Liquidity Fund (BCLXX)')],
   'comprobaciones': {'dreyfus-bclxx': ['BNY Dreyfus On-Chain Liquidity Fund', 'BCLXX', 'designed for purchase by stablecoin issuers and institutional investors',
                                        'The fund does not invest in stablecoins']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su ficha da el fondo abierto («Class status: Open»), con 25 millones de USD a 03/12/2026 y fecha de inicio el 03/08/2026.', 'dreyfus-bclxx'),
     'licenciaRegistro': campo('confirmada_documento_producto', 'Fondo monetario estadounidense con folleto propio; su ficha nombra como gestor a BNY Mellon Investment Adviser, Inc. y como subasesor a Dreyfus (Mellon Investments Corporation). No hemos comprobado su registro en la SEC, que no se deja leer.', 'dreyfus-bclxx'),
     'acceso': campo('confirmado_condicionado', 'Pensado para emisores de stablecoins e inversores institucionales; mínimo de 3.000 USD. Es un fondo de EE. UU.: su ficha no dice que se venda fuera.', 'dreyfus-bclxx'),
     'alertasCriticas': [alerta('solo_institucional', 'Está pensado para emisores de stablecoins e instituciones, no para particulares.', 'dreyfus-bclxx'),
                         alerta('fuera_ue', 'Fondo estadounidense sin folleto ni KID europeos; la CNMV no lo supervisa.', 'dreyfus-bclxx')]}},

  # 3 · Hong Kong · plataforma de liquidación de deuda en cadena de la Autoridad Monetaria
  {'slug': 'cmu-omniclear', 'nombre': 'CMU OmniClear (CMU DAP)',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'Red propia (DLT)', 'web': U['hkma-cmudap'],
               'aval': 'La Autoridad Monetaria de Hong Kong (HKMA) anunció el 25/11/2026 el lanzamiento oficial de CMU DAP, que desarrolla y opera CMU OmniClear en su nombre.',
               'nota': 'Plataforma del depositario central de bonos de Hong Kong (CMU) para emitir, liquidar y pagar cupones de deuda digital y tokenizar bonos tradicionales, con entrega contra pago en cadena y liquidación en varias monedas. Es infraestructura para bancos y miembros del CMU, no un producto para particulares.'},
   'fuentes': [fuente('hkma-cmudap', 'regulador', 'HKMA · Lanzamiento de CMU Digital Asset Platform (25/11/2026)'),
               fuente('cmuomniclear-web', 'empresa', 'CMU OmniClear · Portada')],
   'comprobaciones': {'hkma-cmudap': ['official launch of CMU Digital Asset Platform', 'Developed and operated by CMU OmniClear Limited', 'tokenisation of traditional debt securities'],
                      'cmuomniclear-web': ['CMU Digital Asset Platform', 'tokenisation of traditional debt securities']},
   'radar': {
     'estadoOperativo': campo('observada', 'La HKMA dio por lanzada oficialmente la plataforma el 25/11/2026; la web de CMU OmniClear la presenta como solución para todo el ciclo de la deuda digital.', 'hkma-cmudap', 'cmuomniclear-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'Comunicado de la propia HKMA: CMU DAP es una plataforma del Central Moneymarkets Unit, desarrollada y operada por CMU OmniClear Limited en nombre de la HKMA.', 'hkma-cmudap'),
     'acceso': campo('no_aplica_plataforma', 'Infraestructura de mercado para los miembros del CMU (bancos e instituciones financieras); no abre cuentas a particulares.', 'hkma-cmudap', 'cmuomniclear-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es infraestructura de liquidación para instituciones: no vende bonos ni tokens a particulares.', 'hkma-cmudap')]}},

  # 4 · Emiratos (DIFC) · fondo de crédito privado a pymes del Golfo emitido como token
  {'slug': 'zamanat', 'nombre': 'Zamanat',
   'publica': {'categoria_slug': 'credito-privado', 'region_slug': 'oriente-medio', 'actor': 'Emisor', 'acceso': 'Institucional', 'ticket': 'Alto',
               'cadenas': 'ZIGChain', 'web': U['zamanat-fondo'],
               'aval': 'Zamanat promueve Zamanat Fund CEIC Limited, fondo cerrado del DIFC que dice estar regulado por la DFSA como fondo exento de crédito; lo gestiona Truleum Venture Partners y lo administra Apex Group.',
               'nota': 'Fondo de crédito privado a pymes del Golfo con un objetivo de hasta 100 millones de USD, anunciado el 10/09/2026, cuyas participaciones se emiten como tokens ZM1 en ZIGChain. Solo para clientes profesionales según la DFSA.'},
   'fuentes': [fuente('zamanat-fondo', 'empresa', 'Zamanat · Lanzamiento de Zamanat Fund CEIC (10/09/2026)')],
   'comprobaciones': {'zamanat-fondo': ['Zamanat Fund CEIC Limited', 'DFSA-regulated closed-ended fund registered as an Exempt Fund', 'ZM1 Investment Tokens', 'Professional Client']},
   'radar': {
     'estadoOperativo': campo('observada', 'Anunció el 10/09/2026 el fondo Zamanat Fund CEIC, con un objetivo de hasta 100 millones de USD; no publica cuánto ha captado.', 'zamanat-fondo'),
     'licenciaRegistro': campo('no_verificable', 'Dice que el fondo está regulado por la DFSA (Dubái) como fondo exento de crédito y que lo gestiona Truleum Venture Partners; el registro público de la DFSA no se deja leer, así que no lo hemos comprobado.', 'zamanat-fondo'),
     'acceso': campo('confirmado_condicionado', 'Solo inversores que cumplen los criterios de cliente profesional de la DFSA, junto a inversores institucionales.', 'zamanat-fondo'),
     'alertasCriticas': [alerta('solo_profesionales', 'Solo para clientes profesionales: no es para particulares.', 'zamanat-fondo'),
                         alerta('riesgo_alto', 'Es crédito a pymes: si las empresas no pagan, se pierde dinero. Que las participaciones sean tokens no las hace más fáciles de vender.', 'zamanat-fondo')]}},

  # 5 · Global · bóvedas en cadena con préstamos inmobiliarios de Figure y otros activos reales
  {'slug': 'nuva', 'nombre': 'NUVA',
   'publica': {'categoria_slug': 'credito-privado', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Ethereum y Provenance', 'web': U['nuva-web'],
               'aval': 'Mercado de bóvedas en cadena creado por Animoca Brands y Nuva Labs; el 09/10/2026 Animoca y Franklin Templeton anunciaron que llevarán sus activos tokenizados a NUVA.',
               'nota': 'Se depositan stablecoins en bóvedas que invierten en activos reales, sobre todo préstamos sobre viviendas de EE. UU. originados por Figure. Cualquiera con un monedero puede entrar, salvo los países bloqueados y tras un control de blanqueo; las cifras de rendimiento son estimadas y no están garantizadas.'},
   'fuentes': [fuente('nuva-web', 'empresa', 'NUVA · Portada'),
               fuente('animoca-nuva', 'empresa', 'Animoca Brands · Colaboración con Franklin Templeton para NUVA (09/10/2026)')],
   'comprobaciones': {'nuva-web': ['can access NUVA vaults, subject to AML screening and geo-blocks', 'Outcomes are not guaranteed', 'originated by Figure'],
                      'animoca-nuva': ['NUVA, the Animoca Brands-backed vault marketplace', 'Franklin Templeton']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web tiene bóvedas abiertas (HOME, nvPRIME y nvYLDS) respaldadas por préstamos sobre viviendas de EE. UU. de Figure y por YLDS; una de Franklin Templeton figura como «próximamente».', 'nuva-web'),
     'licenciaRegistro': campo('sin_registro_declarado', 'Su web no dice que NUVA tenga licencia financiera; habla de la selección de emisores y de controles de blanqueo.', 'nuva-web'),
     'acceso': campo('confirmado_condicionado', 'Abierta a cualquiera con un monedero y stablecoins, salvo los territorios bloqueados por sanciones y tras un control de blanqueo en cada depósito.', 'nuva-web'),
     'alertasCriticas': [alerta('sin_licencia_declarada', 'No declara licencia financiera ni folleto: si algo falla, no hay supervisor que proteja al inversor.', 'nuva-web'),
                         alerta('riesgo_alto', 'Bóvedas de crédito con contratos inteligentes: hay riesgo de impago de los préstamos y riesgo técnico. Las cifras de rendimiento son ilustrativas y no están garantizadas.', 'nuva-web')]}},

  # 6 · Jersey, Dubái y Reino Unido · custodio institucional de activos digitales
  {'slug': 'komainu', 'nombre': 'Komainu',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['komainu-web'],
               'aval': 'Custodio institucional fundado en 2018 por Nomura, CoinShares y Ledger. Dice tener licencias de Jersey (JFSC, 2019) y de Dubái (VARA, 2023) y registro en la FCA británica.',
               'nota': 'Guarda activos digitales y tokenizados para instituciones y les da acceso a negociación, préstamo y garantías sin sacarlos de la custodia. Custodia, por ejemplo, las clases tokenizadas de los fondos monetarios de Aviva Investors en XRP Ledger.'},
   'fuentes': [fuente('komainu-web', 'empresa', 'Komainu · Portada'),
               fuente('komainu-about', 'empresa', 'Komainu · Quiénes somos'),
               fuente('aviva-digital', 'empresa', 'Aviva Investors · Clase tokenizada del Sterling Liquidity Fund (26/10/2026)')],
   'comprobaciones': {'komainu-web': ['The regulated bridge for tokenized finance'],
                      'komainu-about': ['Virtual Asset Service Provider \\[VASP\\] licence from Virtual Asset Regulatory Authority in Dubai',
                                        'Regulatory Approval from the Jersey Financial Services Commission', 'Founded as a Joint Venture by Nomura, CoinShares and Ledger'],
                      'aviva-digital': ['supported by Komainu, a regulated institutional digital asset custodian', 'tokenised share class']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece custodia, garantías y acceso a mercados tokenizados para instituciones; Aviva Investors la cita el 26/10/2026 como custodio de su clase tokenizada.', 'komainu-web', 'aviva-digital'),
     'licenciaRegistro': campo('no_verificable', 'Dice tener aprobación de la JFSC de Jersey (2019), licencia de proveedor de activos virtuales de la VARA de Dubái (2023) y registro en la FCA británica y en el OAM italiano; no lo hemos comprobado en esos registros.', 'komainu-about'),
     'acceso': campo('no_aplica_plataforma', 'Trabaja para inversores institucionales y emisores; no abre cuentas a particulares.', 'komainu-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es un custodio para instituciones: no vende productos a particulares.', 'komainu-web')]}},

  # 7 · Francia y Europa · banco depositario del grupo Crédit Agricole, agente de tokenización de fondos
  {'slug': 'caceis', 'nombre': 'CACEIS',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['caceis-quienes'],
               'aval': 'Grupo bancario de servicios de valores (custodia y administración de fondos) de Crédit Agricole, según su web.',
               'nota': 'Custodia y administra fondos para gestoras e instituciones en 17 países. Para las operaciones en cadena anuncia EURXT, una stablecoin en euros conforme a MiCA para sus clientes; es también el socio de tokenización de la clase en Ethereum del fondo índice europeo de Amundi (ya en el radar).'},
   'fuentes': [fuente('caceis-quienes', 'empresa', 'CACEIS · Quiénes somos'),
               fuente('caceis-web', 'empresa', 'CACEIS · Portada (EURXT)')],
   'comprobaciones': {'caceis-quienes': ['CACEIS is the asset servicing banking group of Crédit Agricole'],
                      'caceis-web': ['EURXT is a MiCA compliant stablecoin for CACEIS clients']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web la presenta como grupo bancario de servicios de valores en 17 países y anuncia EURXT, una stablecoin en euros para liquidar operaciones en cadena de sus clientes.', 'caceis-quienes', 'caceis-web'),
     'licenciaRegistro': campo('no_verificable', 'Se presenta como grupo bancario de Crédit Agricole; no hemos comprobado hoy la autorización de cada entidad en el registro de su supervisor.', 'caceis-quienes'),
     'acceso': campo('no_aplica_plataforma', 'Trabaja para gestoras de fondos e inversores institucionales; el particular llega, si acaso, a través de un fondo.', 'caceis-quienes'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es infraestructura para gestoras e instituciones: no vende tokens a particulares.', 'caceis-quienes')]}},

  # 8 · Alemania · custodio de criptoactivos y valores tokenizados con licencia de la BaFin
  {'slug': 'tangany', 'nombre': 'Tangany',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'Varias', 'web': U['tangany-web'],
               'aval': 'Tangany GmbH (Múnich) dice tener la licencia de custodia de criptoactivos de la BaFin (n.º 50085612).',
               'nota': 'Custodia en marca blanca, por API, para bancos, brókeres y gestoras: criptoactivos y también valores tokenizados. Es, por ejemplo, el custodio de la serie B del bono de FINEXITY, según el emisor.'},
   'fuentes': [fuente('tangany-web', 'empresa', 'Tangany · Portada'),
               fuente('tangany-imprint', 'empresa', 'Tangany · Aviso legal')],
   'comprobaciones': {'tangany-web': ['holds the Crypto Custody license', 'Support for tokenized assets'],
                      'tangany-imprint': ['Tangany GmbH', 'BaFin License: 50085612']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece custodia por API para instituciones, brókeres y gestoras, con soporte para valores tokenizados.', 'tangany-web'),
     'licenciaRegistro': campo('no_verificable', 'Dice estar regulada como proveedor de servicios financieros con licencia de custodia de criptoactivos de la BaFin (n.º 50085612); no lo hemos comprobado en la base de datos de la BaFin.', 'tangany-web', 'tangany-imprint'),
     'acceso': campo('no_aplica_plataforma', 'Trabaja para empresas que dan el servicio a sus clientes; el particular llega a través de su banco o bróker.', 'tangany-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es un custodio para empresas: no vende productos de inversión.', 'tangany-web')]}},

  # 9 · Alemania · registro de valores electrónicos (eWpG) con licencia de la BaFin
  {'slug': 'cashlink', 'nombre': 'Cashlink',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'Varias', 'web': U['cashlink-web'],
               'aval': 'Cashlink Technologies GmbH (Fráncfort) dice tener permiso de la BaFin (n.º 10160302) para llevar un registro de criptovalores según la ley alemana de valores electrónicos (eWpG) y para custodiar criptoactivos.',
               'nota': 'Lleva el registro oficial de valores emitidos como tokens en Alemania (bonos, fondos y productos estructurados) para emisores y bancos depositarios. Es, por ejemplo, el registro de la serie B del bono de FINEXITY, según el emisor.'},
   'fuentes': [fuente('cashlink-web', 'empresa', 'Cashlink · Portada'),
               fuente('cashlink-imprint', 'empresa', 'Cashlink · Aviso legal')],
   'comprobaciones': {'cashlink-web': ['token-basierter Wertpapiere'],
                      'cashlink-imprint': ['BaFin-Lizenz: 10160302', 'Kryptowertpapierregisters']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece a emisores y bancos depositarios la emisión de valores en forma de token con su registro.', 'cashlink-web'),
     'licenciaRegistro': campo('no_verificable', 'Su aviso legal dice que tiene permiso de la BaFin (n.º 10160302) para llevar un registro de criptovalores (eWpG) y custodiar criptoactivos; no lo hemos comprobado en la base de datos de la BaFin.', 'cashlink-imprint'),
     'acceso': campo('no_aplica_plataforma', 'Trabaja para emisores y bancos; no vende valores a particulares.', 'cashlink-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es el registro de los valores, no quien los vende: la oferta y sus riesgos son de cada emisor.', 'cashlink-web')]}},
]

CAMBIOS_RADAR = {
  'investax': {
    'fuentesNuevas': [fuente('mas-icsg', 'regulador', 'MAS · Directorio de entidades financieras · IC SG Pte. Ltd.')],
    'comprobaciones': {'mas-icsg': ['IC SG PTE\\. LTD\\.', 'Capital Markets Services Licensee', 'Recognised Market Operator']},
    'campos': {'licenciaRegistro': campo('confirmada_regulador', 'Directorio de la MAS: IC SG Pte. Ltd. es titular de una licencia de servicios de mercados de capitales (negociación de valores y fondos) y operador de mercado reconocido. La licencia es de la entidad, no un aval de cada producto.', 'mas-icsg', 'investax-web')},
    'motivo': 'Pista P01: la licencia que antes decía tener (no se pudo comprobar el 01/12) consta hoy en el directorio público de la MAS.'},
  'lofty': {
    'fuentesNuevas': [fuente('lofty-dfi', 'regulador', 'DFI de Washington · Lofty AI, Inc. · Pliego de cargos S-22-3480-26-SC01 (13/11/2026)')],
    'comprobaciones': {'lofty-dfi': ['Lofty AI, Inc\\. . Statement of Charges . S-22-3480-26-SC01', 'unregistered membership interests in real estate limited liability companies',
                                     'right to request a hearing on the Statement of Charges']},
    'alertasNuevas': [alerta('procedimiento_regulador', 'El 13/11/2026 el regulador de valores del estado de Washington (DFI) presentó un pliego de cargos contra Lofty AI, Inc.: le acusa de vender desde 2021, sin registrar, participaciones de sociedades inmobiliarias por 1,2 millones de USD a al menos 7 inversores de Washington, y de hacerlo sin estar registrada como intermediaria. Pide cese y multa. Es una acusación, no una resolución firme: Lofty puede pedir una vista.', 'lofty-dfi')],
    'motivo': 'Pistas O31, P21 y N12: expediente oficial del DFI, leído hoy; se añade como alerta, sin afirmar condena ni cierre.'},
}

DESCARTES = {
  'GetSolar (P02, O09)': 'No entra como plataforma: es el originador de un préstamo que se ofrece en InvestaX (ya en el radar), con registro de interés y sin mínimo ni fecha de apertura comprobados.',
  'AndX (P03, O13–O20)': 'Vigilancia: su web (leída hoy) ofrece el «24% Preferred» de Manila One con «Get Token Access» y casi todo lo demás «In the Pipeline»; no publica entidad, licencia ni documentos.',
  'Shard, Zanda, Africoin, ValueFraction, VTrust, DAMREV, Cradle, UNUM, Oaksvale, AfriVest, LiquidHectare (P05–P15)': 'Prospección: Shard, Cradle y Oaksvale ya están en el radar; el resto, sin licencia ni oferta comprobadas.',
  'Finloop (P17)': 'Su web pide aceptar un aviso antes de enseñar nada (fuentes/finloop-news.txt): no se acepta nada en nombre del visitante.',
  'Stobox (P41), TokenBank, tokenisation.org.uk, Castle Labs, Suit Up, Wall Street Journey, RWA Signal, BrickTable, The Token Times, Chronicle, RWA.xyz (P23–P28, P42–P46)': 'Fuentes de datos o de prospección, no plataformas; Stobox se deja para otro ciclo (su terminal no publica licencia).',
  'Licuido (P39)': 'Su web se carga sin texto legible hoy (225 caracteres).',
  'Aviva Investors, Amundi, Franklin, DigiFT, Bit2Me STX, Obligate, Caliber, Groma, FINEXITY, 1exchange (P16, P18–P20, P29, P32–P33, P36, P38)': 'Ya están en el radar o se citan en altas de hoy (Komainu, CACEIS, Tangany, Cashlink).',
  'RealT (P22, O32)': 'Ya figura entre las descartadas del radar; las pistas son de prensa local, sin resolución oficial nueva.',
  'TradeFlow (P34)': 'Gestor de un programa de notas en Obligate (ya en el radar); su emisión inaugural está completada.',
}

# ------------------------------------------------------------------ textos en inglés (todo texto nuevo)
TEXTOS_EN = {}
EN = {
  'redswan': [
    'Its securities are offered by RedSwan Markets, LLC (Houston), a broker-dealer listed by FINRA (CRD 322259), with its registration approved on 15/04/2024.',
    'US marketplace for commercial real estate (hotels, logistics warehouses, residential) in digital units. Its website says the information is for accredited investors only; each property has its own terms and target returns are calculated by the sponsor.',
    'Its website shows commercial properties in the US and Costa Rica (hotels, logistics warehouses) for accredited investors, each with its own terms.',
    'FINRA BrokerCheck: RedSwan Markets, LLC, CRD 322259 and SEC 8-71020, a broker-dealer regulated by FINRA, approved on 15/04/2024.',
    'Accredited US investors only, according to its website; it does not say whether it accepts residents of other countries.',
    'Accredited investors only. Its returns are sponsor targets, may change and are not guaranteed.',
    'It has no European prospectus or KID and the CNMV does not supervise it: what it offers is governed by US law.'],
  'bny-dreyfus': [
    'Official fund page on the Dreyfus website: BNY Dreyfus On-Chain Liquidity Fund (BCLXX), managed by BNY Mellon Investment Adviser, with Dreyfus as sub-adviser.',
    'US money market fund that invests in US Treasury bills, repos backed by them and cash, and records its shares on-chain. Designed for stablecoin issuers and institutional investors; minimum of 3,000 USD, according to its page. It does not invest in stablecoins.',
    'Its page shows the fund as open («Class status: Open»), with 25 million USD as of 03/12/2026 and an inception date of 03/08/2026.',
    'US money market fund with its own prospectus; its page names BNY Mellon Investment Adviser, Inc. as manager and Dreyfus (Mellon Investments Corporation) as sub-adviser. We have not checked its SEC registration, which cannot be read.',
    'Designed for stablecoin issuers and institutional investors; minimum of 3,000 USD. It is a US fund: its page does not say it is sold elsewhere.',
    'It is designed for stablecoin issuers and institutions, not for individuals.',
    'US fund with no European prospectus or KID; the CNMV does not supervise it.'],
  'cmu-omniclear': [
    'The Hong Kong Monetary Authority (HKMA) announced on 25/11/2026 the official launch of CMU DAP, developed and operated on its behalf by CMU OmniClear.',
    'Platform of Hong Kong\'s central bond depository (CMU) to issue, settle and pay coupons on digital debt and to tokenise traditional bonds, with on-chain delivery versus payment and multi-currency settlement. It is infrastructure for banks and CMU members, not a product for individuals.',
    'The HKMA announced the official launch of the platform on 25/11/2026; the CMU OmniClear website presents it as a solution for the whole life cycle of digital debt.',
    'Press release from the HKMA itself: CMU DAP is a platform of the Central Moneymarkets Unit, developed and operated by CMU OmniClear Limited on behalf of the HKMA.',
    'Market infrastructure for CMU members (banks and financial institutions); it does not open accounts for individuals.',
    'It is settlement infrastructure for institutions: it does not sell bonds or tokens to individuals.'],
  'zamanat': [
    'Zamanat sponsors Zamanat Fund CEIC Limited, a closed-ended DIFC fund that says it is regulated by the DFSA as an exempt credit fund; it is managed by Truleum Venture Partners and administered by Apex Group.',
    'Private credit fund for Gulf SMEs with a target of up to 100 million USD, announced on 10/09/2026, whose interests are issued as ZM1 tokens on ZIGChain. For DFSA professional clients only.',
    'It announced the Zamanat Fund CEIC on 10/09/2026, with a target of up to 100 million USD; it does not publish how much it has raised.',
    'It says the fund is regulated by the DFSA (Dubai) as an exempt credit fund and managed by Truleum Venture Partners; the DFSA public register cannot be read, so we have not checked it.',
    'Only investors who meet the DFSA professional client criteria, alongside institutional investors.',
    'Professional clients only: it is not for individuals.',
    'It is lending to SMEs: if the companies do not pay, money is lost. Interests being tokens does not make them easier to sell.'],
  'nuva': [
    'On-chain vault marketplace created by Animoca Brands and Nuva Labs; on 09/10/2026 Animoca and Franklin Templeton announced they will bring Franklin\'s tokenised assets to NUVA.',
    'Stablecoins are deposited into vaults that invest in real assets, mainly loans on US homes originated by Figure. Anyone with a wallet can join, except in blocked countries and after an anti-money-laundering check; yield figures are estimates and are not guaranteed.',
    'Its website has open vaults (HOME, nvPRIME and nvYLDS) backed by Figure\'s loans on US homes and by YLDS; one from Franklin Templeton is listed as «coming soon».',
    'Its website does not say NUVA holds a financial licence; it talks about issuer screening and anti-money-laundering checks.',
    'Open to anyone with a wallet and stablecoins, except territories blocked by sanctions and after an anti-money-laundering check on every deposit.',
    'It declares no financial licence or prospectus: if something goes wrong, there is no supervisor to protect the investor.',
    'Credit vaults run by smart contracts: there is default risk on the loans and technical risk. Yield figures are illustrative and not guaranteed.'],
  'komainu': [
    'Institutional custodian founded in 2018 by Nomura, CoinShares and Ledger. It says it holds licences from Jersey (JFSC, 2019) and Dubai (VARA, 2023) and a registration with the UK FCA.',
    'It holds digital and tokenised assets for institutions and gives them access to trading, lending and collateral without taking them out of custody. It holds, for example, the tokenised classes of Aviva Investors\' money market funds on the XRP Ledger.',
    'Its website offers custody, collateral and access to tokenised markets for institutions; Aviva Investors named it on 26/10/2026 as the custodian of its tokenised class.',
    'It says it has approval from Jersey\'s JFSC (2019), a virtual asset service provider licence from Dubai\'s VARA (2023) and registrations with the UK FCA and Italy\'s OAM; we have not checked them in those registers.',
    'It works for institutional investors and issuers; it does not open accounts for individuals.',
    'It is a custodian for institutions: it does not sell products to individuals.'],
  'caceis': [
    'Crédit Agricole\'s securities services banking group (custody and fund administration), according to its website.',
    'It holds and administers funds for asset managers and institutions in 17 countries. For on-chain transactions it announces EURXT, a MiCA-compliant euro stablecoin for its clients; it is also the tokenisation partner of the Ethereum class of Amundi\'s European index fund (already on the radar).',
    'Its website presents it as a securities services banking group in 17 countries and announces EURXT, a euro stablecoin to settle its clients\' on-chain transactions.',
    'It presents itself as a Crédit Agricole banking group; we have not checked today each entity\'s authorisation in its supervisor\'s register.',
    'It works for fund managers and institutional investors; an individual reaches it, if at all, through a fund.',
    'It is infrastructure for asset managers and institutions: it does not sell tokens to individuals.'],
  'tangany': [
    'Tangany GmbH (Munich) says it holds the BaFin crypto custody licence (no. 50085612).',
    'White-label custody through an API for banks, brokers and asset managers: crypto-assets and also tokenised securities. It is, for example, the custodian of FINEXITY\'s series B bond, according to the issuer.',
    'Its website offers API custody for institutions, brokers and asset managers, with support for tokenised securities.',
    'It says it is regulated as a financial services provider with a BaFin crypto custody licence (no. 50085612); we have not checked it in the BaFin database.',
    'It works for companies that provide the service to their clients; an individual reaches it through their bank or broker.',
    'It is a custodian for companies: it does not sell investment products.'],
  'cashlink': [
    'Cashlink Technologies GmbH (Frankfurt) says it has BaFin permission (no. 10160302) to keep a crypto securities register under the German electronic securities act (eWpG) and to hold crypto-assets.',
    'It keeps the official register of securities issued as tokens in Germany (bonds, funds and structured products) for issuers and custodian banks. It is, for example, the register of FINEXITY\'s series B bond, according to the issuer.',
    'Its website offers issuers and custodian banks the issuance of securities in token form with its register.',
    'Its legal notice says it has BaFin permission (no. 10160302) to keep a crypto securities register (eWpG) and hold crypto-assets; we have not checked it in the BaFin database.',
    'It works for issuers and banks; it does not sell securities to individuals.',
    'It is the register of the securities, not the seller: the offer and its risks belong to each issuer.'],
}
for _p in PLATAFORMAS:
    _r, _pub = _p['radar'], _p['publica']
    _es = [_pub['aval'], _pub['nota'], _r['estadoOperativo']['detalle'], _r['licenciaRegistro']['detalle'], _r['acceso']['detalle']] + [a['detalle'] for a in _r['alertasCriticas']]
    assert len(_es) == len(EN[_p['slug']]), _p['slug']
    TEXTOS_EN.update(zip(_es, EN[_p['slug']]))
TEXTOS_EN[CAMBIOS_RADAR['investax']['campos']['licenciaRegistro']['detalle']] = (
    'MAS directory: IC SG Pte. Ltd. holds a capital markets services licence (dealing in securities and funds) and is a recognised market operator. '
    'The licence belongs to the entity and does not endorse each product.')
TEXTOS_EN[CAMBIOS_RADAR['lofty']['alertasNuevas'][0]['detalle']] = (
    'On 13/11/2026 the Washington State securities regulator (DFI) filed a statement of charges against Lofty AI, Inc.: it alleges that since 2021 it sold '
    'unregistered membership interests in real estate companies worth 1.2 million USD to at least 7 Washington investors, without being registered as a '
    'broker-dealer or salesperson. It seeks a cease and desist order and fines. It is an allegation, not a final ruling: Lofty can request a hearing.')

if __name__ == '__main__': comprobar_grupo(globals())
