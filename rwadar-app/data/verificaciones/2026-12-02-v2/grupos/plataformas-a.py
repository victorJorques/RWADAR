# Entrega 2026-12-02 · grupo «plataformas-a»: altas del radar de España, UE y El Salvador (Minos Securities, 360X, Lise,
# CSD Prague, Bitfinex Securities y NexBridge) y alerta nueva de Reental por su incidente de seguridad del 18/11/2026.
# Cada dato, leído el 02/12/2026 como visitante (Chromium con su agente propio, sin sesión) con leer.mjs y
# RWADAR_LECT=fuentes/lecturas-plataformas-a.json. Copias en fuentes/<id>.txt con su SHA-256; en las que traían nombres de
# personas físicas se retiraron y se recalculó el SHA-256 (lo dice la `nota` de cada lectura).
# Comprobar:  python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/plataformas-a.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

# ------------------------------------------------------------------ cifras nuevas, comprobadas en la copia de hoy
dice('minos-cnmv-esi', 'MINOS SECURITIES, A.V.,S.A.', '333 19/12/2025', 'Fondo de Garantía de Inversiones (FOGAIN)')
dice('minos-cnmv-erir', '06/11/2026 PROSEGUR CASH, S.A.', '“1ª Emisión de Pagarés Prosegur Cash 2026” por importe de 500.000 euros')
dice('360x-esma', '360X AG 360X DLT MTF Germany Federal Financial Supervisory Authority (BaFin) 29 April 2025')
dice('lise-esma', 'LISE SA LISE DLT TSS France 13 October 2025')
dice('lise-web', 'An investment firm authorised by the French Prudential Supervision and Resolution Authority (CIB 18883)')
dice('lise-portada', '24 April 26 Lise successfully closes the world’s first tokenized IPO')
dice('csd-prague-esma', 'depozitář cenných papírů, DLT Register DLT Settlement System Czech Republic Czech National Bank 11 October 2024')
dice('csd-prague-dlt-dos-anos', '23. 11. 2026', 'Od svého spuštění 18. listopadu 2024 se rozrostla na 48 emisí cenných papírů v celkové nominální hodnotě přibližně půl miliardy korun',
     'Z celkových 48 emisí vedených v DLT evidenci tvoří pět dluhopisové emise', 'Třináct evidovaných emisí pochází ze Slovenska a patnáct emisí je denominováno v eurech',
     'dalších čtyř emisí')
dice('csd-prague-dlt-majitel', 'poplatek za ověření fyzické osoby ve výši 180 Kč')
dice('bitfinex-securities-web', '1.07246 USDt 1 USDt', '1 USD 120,000 USD')
dice('nexbridge-emisiones', 'USTBL (CNAD Registration: AD-00004)', '01/12/2026 $1.072 30,125,140 USTBL $32,301,913.97')
dice('nexbridge-faq', 'bajo el número de registro EAD-0005')
dice('reental-incidente-18-nov', 'aproximadamente 499.000 USDT', '340.083,29 USDT', '1.149 wallets de distribución interna', 'un déficit cercano a los 454.815 dólares en RNT Lend')

ACTUALIZACIONES = []
RETIRADAS = []
OFERTAS = []

# ------------------------------------------------------------------ plataformas nuevas del radar
PLATAFORMAS = [
  # 1 · España · agencia de valores y registro ERIR (pagarés de Prosegur Cash), sin ofertas abiertas en su web
  {'slug': 'minos-securities', 'nombre': 'Minos Securities',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'espana', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['minos-web'],
               'aval': 'Minos Securities, A.V., S.A. es agencia de valores inscrita en la CNMV con el n.º 333 desde el 19/12/2025, adherida al FOGAIN, y la CNMV la tiene también como entidad que lleva el registro de valores tokenizados (ERIR).',
               'nota': 'Agencia de valores de Madrid que ofrece emitir, custodiar, comercializar y registrar valores tokenizados. La CNMV le atribuye una emisión: la «1ª Emisión de Pagarés Prosegur Cash 2026», por 500.000 €, inscrita el 06/11/2026. Su web no publica ninguna oferta abierta.'},
   'fuentes': [fuente('minos-cnmv-esi', 'regulador', 'CNMV · Empresas de servicios de inversión · Minos Securities, A.V., S.A.'),
               fuente('minos-cnmv-erir', 'regulador', 'CNMV · Entidad responsable del registro de valores basados en TRD (ERIR) · Minos Securities'),
               fuente('minos-web', 'empresa', 'Minos Securities')],
   'comprobaciones': {'minos-cnmv-esi': ['MINOS SECURITIES, A\\.V\\.,S\\.A\\.', 'Sociedades y Agencias de Valores', '333 19/12/2025', 'Fondo de Garantía de Inversiones \\(FOGAIN\\)'],
                      'minos-cnmv-erir': ['Emisiones inscritas de MINOS SECURITIES, A\\.V\\.,S\\.A\\.', '06/11/2026 PROSEGUR CASH, S\\.A\\.', '1ª Emisión de Pagarés Prosegur Cash 2026',
                                          'por importe de 500\\.000 euros', 'no implica que la CNMV haya validado las condiciones de la emisión'],
                      'minos-web': ['emisión, custodia, comercialización y registro de activos financieros tokenizados \\(ERIR\\)', 'con el número 333 a Minos Securities, A\\.V\\., S\\.A\\.',
                                    'Ejecución de órdenes por cuenta de clientes', 'Colocación de instrumentos financieros sin base en un compromiso firme',
                                    'Tokenización \\(digitalización de instrumentos financieros mediante tecnología DLT\\)']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web describe sus servicios (recibir y ejecutar órdenes, colocar emisiones sin compromiso firme, custodia y tokenización) y no publica emisiones abiertas. En la CNMV lleva el registro de una emisión: pagarés de Prosegur Cash por 500.000 €, inscrita el 06/11/2026.', 'minos-web', 'minos-cnmv-erir'),
     'licenciaRegistro': campo('confirmada_regulador', 'La CNMV inscribe a Minos Securities, A.V., S.A. como agencia de valores n.º 333 desde el 19/12/2025, adherida al FOGAIN, y como entidad responsable del registro de valores tokenizados (ERIR).', 'minos-cnmv-esi', 'minos-cnmv-erir'),
     'acceso': campo('no_verificable', 'Su web no explica cómo puede invertir un particular ni publica ninguna emisión abierta; de los pagarés de Prosegur Cash que registra no hemos encontrado condiciones públicas ni a quién se venden.', 'minos-web', 'minos-cnmv-erir'),
     'alertasCriticas': [alerta('acceso_sin_publicar', 'Su web no publica emisiones abiertas ni cómo invertir: que figure en la CNMV no significa que haya algo que comprar.', 'minos-web'),
                         alerta('registro_no_es_aval', 'La CNMV advierte de que inscribir una emisión en su registro no supone validar sus condiciones ni la información del emisor.', 'minos-cnmv-erir')]}},

  # 2 · Alemania · mercado de valores tokenizados para instituciones (DLT MTF del régimen piloto)
  {'slug': '360x', 'nombre': '360X',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['360x-web'],
               'aval': '360X AG (Fráncfort) es empresa de servicios de inversión supervisada por BaFin. La ESMA la lista como operadora de un sistema multilateral de negociación con registro distribuido (DLT MTF) del régimen piloto europeo, con permiso de BaFin desde el 29/04/2025.',
               'nota': 'Mercado alemán de valores tokenizados solo para entidades financieras, abierto 24/7, con un canal bilateral, un sistema multilateral y un mercado DLT del régimen piloto europeo. Según su web, el grupo Deutsche Börse ofrece en él acciones tokenizadas del DAX 40.'},
   'fuentes': [fuente('360x-esma', 'regulador', 'ESMA · Infraestructuras de mercado DLT autorizadas (régimen piloto) · 360X AG'),
               fuente('360x-web', 'empresa', '360X')],
   'comprobaciones': {'360x-esma': ['360X AG 360X DLT MTF Germany Federal Financial Supervisory Authority \\(BaFin\\) 29 April 2025'],
                      '360x-web': ['Secure\\. Institutions only\\. Always-On', 'regulated secondary trading of tokenized securities to wholesale clients',
                                   'Regulated DLT CLOB under the EU DLT Pilot Regime', 'MIC:360D', 'We are regulated and licensed by BaFin and Bundesbank',
                                   'intended solely for professional clients \\(MiFID II\\)', 'OTC Open MTF Open DLT-MTF Open',
                                   'Deutsche Börse Group Offers 24/7 Global Trading for Tokenized DAX 40 Equities on 360X', 'its affiliated entity']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece negociación secundaria de valores tokenizados (deuda, fondos, acciones, mercados privados) a clientes mayoristas en tres mercados, bilateral, multilateral y DLT, que muestra abiertos, con liquidación en Clearstream, Canton Network o bilateral.', '360x-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'La lista de la ESMA de infraestructuras DLT autorizadas incluye a 360X AG como operadora del 360X DLT MTF, con permiso específico de BaFin (Alemania) desde el 29/04/2025. Su web dice estar regulada por BaFin y el Bundesbank.', '360x-esma', '360x-web'),
     'acceso': campo('no_aplica_plataforma', 'Solo para instituciones: su web se dirige únicamente a clientes profesionales (MiFID II) y cada entidad comprueba si puede ser miembro. No es para particulares.', '360x-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende a particulares: es un mercado de valores tokenizados para bancos, brókeres y otras entidades. Estar autorizada no dice nada del volumen que negocia.', '360x-web', '360x-esma')]}},

  # 3 · Francia · bolsa de acciones tokenizadas de pymes (DLT TSS del régimen piloto), abierta a particulares
  {'slug': 'lise', 'nombre': 'Lise',
   'publica': {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'union-europea', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'No aplica',
               'cadenas': 'Hyperledger Besu (red privada con permisos)', 'web': U['lise-portada'],
               'aval': 'Lise SA (París) es empresa de servicios de inversión autorizada por la ACPR (CIB 18883) y supervisada por la AMF. La ESMA la lista como operadora de un sistema DLT de negociación y liquidación (DLT TSS) del régimen piloto europeo, con permiso de la ACPR desde el 13/10/2025.',
               'nota': 'Bolsa francesa de acciones tokenizadas de pymes y empresas medianas: reúne en una sola plataforma la salida a bolsa, la negociación 24/7 y la liquidación en registro distribuido. Según su web, cerró su primera salida a bolsa, la de ST Group, el 24/04/2026.'},
   'fuentes': [fuente('lise-esma', 'regulador', 'ESMA · Infraestructuras de mercado DLT autorizadas (régimen piloto) · LISE SA'),
               fuente('lise-portada', 'empresa', 'Lise · Lightning Stock Exchange'),
               fuente('lise-web', 'empresa', 'Lise · Unified market infrastructure')],
   'comprobaciones': {'lise-esma': ['LISE SA LISE DLT TSS France 13 October 2025'],
                      'lise-portada': ['Become an investor\\. Open an account', 'A stock exchange authorised by the ACPR and supervised by the AMF and the Banque de France',
                                       'Lise successfully closes the world.s first tokenized IPO', 'ST GROUP become the inaugural company to list',
                                       'Investing in equities involves risk of capital loss', 'raising up to €12m'],
                      'lise-web': ['First unified market infrastructure in Europe for natively tokenised equities', 'Lise uses a Hyperledger Besu blockchain',
                                   'An investment firm authorised by the French Prudential Supervision and Resolution Authority \\(CIB 18883\\)',
                                   'distributed ledger settlement system, pursuant to Regulation \\(EU\\) 2022/858',
                                   'not intended for residents of the United States of America, Canada, Australia or Japan',
                                   'risk of total or partial loss of the capital invested and liquidity risk']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web deja abrir cuenta para invertir en salidas a bolsa de pymes francesas y negociar sus acciones tokenizadas 24/7, y dice haber cerrado el 24/04/2026 su primera salida a bolsa, la de ST Group. Las acciones se anotan en una red Hyperledger Besu privada.', 'lise-portada', 'lise-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'La lista de la ESMA de infraestructuras DLT autorizadas incluye a LISE SA como operadora del LISE DLT TSS, con permiso de la ACPR (Francia) desde el 13/10/2025. Su web dice que es empresa de servicios de inversión autorizada por la ACPR (CIB 18883) y supervisada por la AMF.', 'lise-esma', 'lise-web'),
     'acceso': campo('confirmado_condicionado', 'Su web invita a particulares a abrir una cuenta para invertir en salidas a bolsa y en su mercado secundario; no publica un mínimo, no se dirige a residentes de EE. UU., Canadá, Australia ni Japón y no dice si admite residentes en España.', 'lise-portada', 'lise-web'),
     'alertasCriticas': [alerta('riesgo_alto', 'Son acciones de pymes: se puede perder toda la inversión y, aunque el mercado abra 24/7, venderlas depende de que haya comprador.', 'lise-web'),
                         alerta('acceso_no_confirmado', 'Su web no dice si admite inversores residentes en España.', 'lise-web')]}},

  # 4 · Chequia · registro DLT del depositario central de valores (DLT SS del régimen piloto)
  {'slug': 'csd-prague', 'nombre': 'CSD Prague',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['csd-prague-web'],
               'aval': 'Centrální depozitář cenných papírů, a.s. (CSD Prague) es el depositario central de valores de Chequia. La ESMA lo lista como operador de un sistema de liquidación con registro distribuido (DLT SS) del régimen piloto europeo, con permiso del Banco Nacional Checo desde el 11/10/2024.',
               'nota': 'Registro DLT del depositario central de valores checo, en marcha desde el 18/11/2024: los emisores anotan en él sus valores y los titulares abren una cuenta para recibirlos y transferirlos. Según el depositario, el 23/11/2026 llevaba 48 emisiones por unos 500 millones de coronas; lo usan plataformas de crowdfunding y el Banco Nacional Checo lo usó para probar bonos tokenizados.'},
   'fuentes': [fuente('csd-prague-esma', 'regulador', 'ESMA · Infraestructuras de mercado DLT autorizadas (régimen piloto) · CSD Prague'),
               fuente('csd-prague-web', 'empresa', 'Centrální depozitář cenných papírů (CSD Prague)'),
               fuente('csd-prague-dlt-dos-anos', 'empresa', 'CSD Prague · Dos años del registro DLT (23/11/2026)'),
               fuente('csd-prague-dlt-majitel', 'empresa', 'CSD Prague · Cuenta de titular en el registro DLT')],
   'comprobaciones': {'csd-prague-esma': ['CSD Prague \\(Centrální', 'depozitář cenných papírů, DLT Register DLT Settlement System Czech Republic Czech National Bank 11 October 2024'],
                      'csd-prague-web': ['ZAKNIHUJTE VAŠI EMISI V DLT EVIDENCI', 'Centrální depozitář cenných papírů, a\\.s\\.'],
                      'csd-prague-dlt-dos-anos': ['23\\. 11\\. 2026', 'Od svého spuštění 18\\. listopadu 2024 se rozrostla na 48 emisí', 'přibližně půl miliardy korun',
                                                  'prvním centrálním depozitářem v Evropské unii, který získal povolení k provozování DLT vypořádacího systému',
                                                  'tvoří pět dluhopisové emise', 'Třináct evidovaných emisí pochází ze Slovenska a patnáct emisí je denominováno v eurech',
                                                  'dalších čtyř emisí', 'crowdfundingové platformy', 'otestovala vydání a vypořádání vlastních tokenizovaných dluhopisů'],
                      'csd-prague-dlt-majitel': ['Otevření majetkového účtu fyzických a právnických osob v DLT Evidenci je možné pouze elektronicky s využitím Bank iD',
                                                 'poplatek za ověření fyzické osoby ve výši 180 Kč', 'Emitent může v rámci primárního úpisu připsat na tento účet majiteli cenné papíry',
                                                 'na základě dohody s protistranou']},
   'radar': {
     'estadoOperativo': campo('observada', 'El depositario dice que su registro DLT, en marcha desde el 18/11/2024, tenía el 23/11/2026 48 emisiones (5 de bonos, 13 eslovacas y 15 en euros) por unos 500 millones de coronas de valor nominal, y que prepara otras cuatro.', 'csd-prague-dlt-dos-anos'),
     'licenciaRegistro': campo('confirmada_regulador', 'La lista de la ESMA de infraestructuras DLT autorizadas incluye a CSD Prague (Centrální depozitář cenných papírů, a.s.) como operador del «DLT Register», un sistema de liquidación DLT, con permiso del Banco Nacional Checo desde el 11/10/2024.', 'csd-prague-esma'),
     'acceso': campo('no_aplica_plataforma', 'Es un registro, no un sitio para invertir: el emisor abona los valores en la cuenta DLT del titular, que se abre en línea con la identidad bancaria checa (Bank iD) y una tasa de 180 coronas; las transferencias se pactan con la otra parte.', 'csd-prague-dlt-majitel'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende valores: lleva el registro y la liquidación de emisiones de otras sociedades; quien quiera invertir lo hace por el canal de cada emisión.', 'csd-prague-dlt-majitel', 'csd-prague-dlt-dos-anos')]}},

  # 5 · Kazajistán (AIFC) y El Salvador · mercado de valores tokenizados de Bitfinex (excluye a residentes en España)
  {'slug': 'bitfinex-securities', 'nombre': 'Bitfinex Securities',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'No la publica', 'web': U['bitfinex-securities-web'],
               'aval': 'Según su web, opera con licencia en el Centro Financiero Internacional de Astana (Kazajistán), mediante Bitfinex Securities Ltd, y en El Salvador, mediante Bitfinex Securities El Salvador S.A. de C.V.; no lo hemos comprobado en los registros de la AFSA ni de la CNAD.',
               'nota': 'Plataforma de Bitfinex (iFinex Inc.) para valores tokenizados, abierta 24/7: capta capital para emisores y negocia deuda, acciones y fondos tokenizados, como el USTBL de NexBridge. Sus condiciones excluyen a los residentes en España.'},
   'fuentes': [fuente('bitfinex-securities-web', 'empresa', 'Bitfinex Securities'),
               fuente('bitfinex-securities-about', 'empresa', 'Bitfinex Securities · Sobre nosotros'),
               fuente('bitfinex-securities-terminos-aifc', 'documento_legal', 'Bitfinex Securities · Términos de servicio (AIFC)'),
               fuente('bitfinex-securities-terminos-sv', 'documento_legal', 'Bitfinex Securities · Términos de servicio (El Salvador)')],
   'comprobaciones': {'bitfinex-securities-web': ['Con licencia en Kazajistán y El Salvador', 'USTBL provides exposure to US Dollar-denominated short-term government bonds',
                                                  'iShares \\$ Treasury Bond 0-1yr UCITS ETF', '1\\.07246 USDt 1 USDt', '1 USD 120,000 USD', 'El-Salvador Listing', 'AIFC Listing',
                                                  'no se ofrecen ni se ponen a disposición de Personas Prohibidas', 'iFinex Inc\\.'],
                      'bitfinex-securities-about': ['opera con licencias en el Centro Financiero Internacional de Astana, en Kazajstán, y en El Salvador',
                                                    'acciones y bonos tokenizados'],
                      'bitfinex-securities-terminos-aifc': ['between you and Bitfinex Securities Ltd', '“AFSA” means the Astana Financial Services Authority',
                                                            'Prohibited Person” means any U\\.S\\. Person; Canadian Person; Spanish Person', 'Spanish Person” means: a resident of Spain'],
                      'bitfinex-securities-terminos-sv': ['maintained by Bitfinex Securities El Salvador S\\.A\\. de C\\.V\\.', 'National Commission of Digital Assets',
                                                          'Prohibited Person” means any U\\.S\\. Person; Canadian Person; Spanish Person', 'Spanish Person” means: a resident of Spain']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web muestra dos captaciones en curso (USTBL, ligado a un ETF de letras del Tesoro de EE. UU., desde 1 USDt; y ALKN, participaciones de una sociedad luxemburguesa con níquel, desde 120.000 USD y solo para acreditados) y una docena de valores en negociación, admitidos en el AIFC o en El Salvador.', 'bitfinex-securities-web'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice operar con licencia en el AIFC (Kazajistán) y en El Salvador; sus condiciones nombran a Bitfinex Securities Ltd, sujeta a las normas de la AFSA, y a Bitfinex Securities El Salvador S.A. de C.V., que remite a la CNAD. No lo hemos comprobado en esos registros.', 'bitfinex-securities-about', 'bitfinex-securities-terminos-aifc', 'bitfinex-securities-terminos-sv'),
     'acceso': campo('confirmado_condicionado', 'Hay que registrarse y verificarse, y algunos valores son solo para inversores acreditados. Sus condiciones, tanto las del AIFC como las de El Salvador, excluyen como «personas prohibidas» a las de EE. UU., Canadá y España, entre otras.', 'bitfinex-securities-web', 'bitfinex-securities-terminos-aifc', 'bitfinex-securities-terminos-sv'),
     'alertasCriticas': [alerta('no_disponible_espana', 'Sus condiciones excluyen a los residentes en España: desde aquí no se puede usar.', 'bitfinex-securities-terminos-aifc', 'bitfinex-securities-terminos-sv'),
                         alerta('fuera_ue', 'Plataforma del AIFC (Kazajistán) y de El Salvador. ' + FUERA_UE, 'bitfinex-securities-about')]}},

  # 6 · El Salvador · emisor de activos digitales (USTBL)
  {'slug': 'nexbridge', 'nombre': 'NexBridge',
   'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'latinoamerica', 'actor': 'Emisor', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'Liquid Network (de Bitcoin)', 'web': U['nexbridge-emisiones'],
               'aval': 'Según su web, NexBridge Digital Financial Solutions S.A. de C.V. es emisor de activos digitales autorizado por la CNAD de El Salvador (registro EAD-0005) y su USTBL tiene el registro AD-00004; no lo hemos comprobado en la CNAD.',
               'nota': 'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token en circulación es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo; anuncia acciones e índices tokenizados como «próximamente».'},
   'fuentes': [fuente('nexbridge-emisiones', 'empresa', 'NexBridge · Emisiones'),
               fuente('nexbridge-faq', 'empresa', 'NexBridge · Preguntas frecuentes')],
   'comprobaciones': {'nexbridge-emisiones': ['USTBL \\(CNAD Registration: AD-00004\\)', '01/12/2026 \\$1\\.072 30,125,140 USTBL \\$32,301,913\\.97',
                                              'iShares 0-1yr US Treasury ETF \\(IE00BGSF1X88\\) \\+ cash for liquidity', 'Bitfinex - USTBL/USDT', 'Coinstore - USTBL/USDT', 'XT - USTBL/USDT',
                                              'NexBridge Digital Financial Solutions S\\.A\\. de C\\.V\\.', 'governed exclusively by Salvadoran law', 'Coming Soon'],
                      'nexbridge-faq': ['bajo el número de registro EAD-0005', 'USTBL: AD-00004', 'emitidos de forma nativa en la Liquid Network de Bitcoin',
                                        'principalmente inversores profesionales e institucionales', 'whitelisting de direcciones de liquidación',
                                        'Personas de EE\\. UU\\. y regiones sancionadas', 'fija precios al NAV \\(T\\+1\\)']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web publica para USTBL, con dato del 01/12/2026, 30.125.140 tokens en circulación, un valor liquidativo total de 32.301.913,97 USD y un último precio de 1,072 USD, y lo lista en Bitfinex, Coinstore y XT. Sus otros tokens figuran como «próximamente».', 'nexbridge-emisiones'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice que la CNAD de El Salvador la autoriza como emisor (registro EAD-0005) y para distribuir activos digitales, y que USTBL tiene el registro AD-00004. El registro de la CNAD no se pudo leer hoy: no lo hemos comprobado.', 'nexbridge-faq', 'nexbridge-emisiones'),
     'acceso': campo('confirmado_condicionado', 'La suscripción directa (mesa OTC, al valor liquidativo) es principalmente para inversores profesionales e institucionales, con verificación (KYC) y cartera autorizada; en los mercados donde cotiza compran usuarios de países admitidos, según las normas de cada uno. Excluye a personas de EE. UU. y de regiones sancionadas y no publica un mínimo.', 'nexbridge-faq'),
     'alertasCriticas': [alerta('no_es_letra_directa', 'USTBL no es una letra del Tesoro: es un token ligado a un ETF de letras más efectivo, emitido bajo ley salvadoreña.', 'nexbridge-emisiones'),
                         alerta('fuera_ue', 'Emisor de El Salvador. ' + FUERA_UE, 'nexbridge-emisiones')]}},
]

# ------------------------------------------------------------------ cambios en plataformas del radar
CAMBIOS_RADAR = {
  'reental': {
    'fuentesNuevas': [fuente('reental-incidente-18-nov', 'empresa', 'Reental · Informe sobre el incidente de seguridad del 18 de noviembre')],
    'comprobaciones': {'reental-incidente-18-nov': ['Informe sobre incidente de seguridad del 18 de noviembre', 'sustracción de aproximadamente 499\\.000 USDT',
                                                    'Se han recuperado el 100 % de los tokens inmobiliarios afectados',
                                                    'Se han restituido íntegramente, con recursos propios de Reental, los aproximadamente 499\\.000 USDT sustraídos',
                                                    'un déficit cercano a los 454\\.815 dólares en RNT Lend', 'Reental\\.co volvió a estar operativa',
                                                    'Hasta la fecha, no se han recuperado estos fondos', 'Actualmente la plataforma Reental\\.co se encuentra 100 % operativa']},
    'alertasNuevas': [alerta('incidente_seguridad', 'Según Reental, el 18/11/2026 sufrió un ataque informático: le sustrajeron unos 499.000 USDT de contratos de reparto de rendimientos y de cierre de un proyecto, y movieron sin permiso tokens inmobiliarios. La empresa dice haber recuperado todos esos tokens, haber repuesto los 499.000 USDT con fondos propios (las stablecoins sustraídas aún no se han recuperado), haber asumido un déficit de unos 454.815 dólares en RNT Lend y tener la plataforma operativa desde el 21/11/2026.', 'reental-incidente-18-nov')],
    'motivo': 'Pista N06: comunicado de Reental sobre su incidente de seguridad del 18/11/2026, leído hoy; se añade como alerta atribuida a la empresa, sin afirmar más de lo que dice.'},
}

# ------------------------------------------------------------------ textos en inglés (todo texto nuevo)
TEXTOS_EN = {
  # Minos Securities
  'Minos Securities, A.V., S.A. es agencia de valores inscrita en la CNMV con el n.º 333 desde el 19/12/2025, adherida al FOGAIN, y la CNMV la tiene también como entidad que lleva el registro de valores tokenizados (ERIR).':
    'Minos Securities, A.V., S.A. is a securities agency registered with the CNMV under no. 333 since 19/12/2025, a member of FOGAIN, and the CNMV also lists it as an entity that keeps the register of tokenised securities (ERIR).',
  'Agencia de valores de Madrid que ofrece emitir, custodiar, comercializar y registrar valores tokenizados. La CNMV le atribuye una emisión: la «1ª Emisión de Pagarés Prosegur Cash 2026», por 500.000 €, inscrita el 06/11/2026. Su web no publica ninguna oferta abierta.':
    'Madrid securities agency that offers to issue, hold, market and register tokenised securities. The CNMV attributes one issue to it: the «1ª Emisión de Pagarés Prosegur Cash 2026» (commercial paper), for €500,000, registered on 06/11/2026. Its website shows no open offering.',
  'Su web describe sus servicios (recibir y ejecutar órdenes, colocar emisiones sin compromiso firme, custodia y tokenización) y no publica emisiones abiertas. En la CNMV lleva el registro de una emisión: pagarés de Prosegur Cash por 500.000 €, inscrita el 06/11/2026.':
    'Its website describes its services (receiving and executing orders, placing issues without a firm commitment, custody and tokenisation) and shows no open issues. At the CNMV it keeps the register of one issue: Prosegur Cash commercial paper for €500,000, registered on 06/11/2026.',
  'La CNMV inscribe a Minos Securities, A.V., S.A. como agencia de valores n.º 333 desde el 19/12/2025, adherida al FOGAIN, y como entidad responsable del registro de valores tokenizados (ERIR).':
    'The CNMV registers Minos Securities, A.V., S.A. as securities agency no. 333 since 19/12/2025, a member of FOGAIN, and as an entity responsible for the register of tokenised securities (ERIR).',
  'Su web no explica cómo puede invertir un particular ni publica ninguna emisión abierta; de los pagarés de Prosegur Cash que registra no hemos encontrado condiciones públicas ni a quién se venden.':
    'Its website does not explain how an individual can invest and shows no open issue; for the Prosegur Cash commercial paper it registers, we found no public terms and no information on who it is sold to.',
  'Su web no publica emisiones abiertas ni cómo invertir: que figure en la CNMV no significa que haya algo que comprar.':
    'Its website shows no open issues and no way to invest: being listed by the CNMV does not mean there is anything to buy.',
  'La CNMV advierte de que inscribir una emisión en su registro no supone validar sus condiciones ni la información del emisor.':
    'The CNMV warns that registering an issue does not mean it has validated its terms or the information provided by the issuer.',
  # 360X
  '360X AG (Fráncfort) es empresa de servicios de inversión supervisada por BaFin. La ESMA la lista como operadora de un sistema multilateral de negociación con registro distribuido (DLT MTF) del régimen piloto europeo, con permiso de BaFin desde el 29/04/2025.':
    '360X AG (Frankfurt) is an investment firm supervised by BaFin. ESMA lists it as the operator of a distributed-ledger multilateral trading facility (DLT MTF) under the EU pilot regime, with a BaFin permission since 29/04/2025.',
  'Mercado alemán de valores tokenizados solo para entidades financieras, abierto 24/7, con un canal bilateral, un sistema multilateral y un mercado DLT del régimen piloto europeo. Según su web, el grupo Deutsche Börse ofrece en él acciones tokenizadas del DAX 40.':
    'German market for tokenised securities for financial institutions only, open 24/7, with a bilateral channel, a multilateral facility and a DLT market under the EU pilot regime. According to its website, Deutsche Börse Group offers tokenised DAX 40 shares on it.',
  'Su web ofrece negociación secundaria de valores tokenizados (deuda, fondos, acciones, mercados privados) a clientes mayoristas en tres mercados, bilateral, multilateral y DLT, que muestra abiertos, con liquidación en Clearstream, Canton Network o bilateral.':
    'Its website offers secondary trading of tokenised securities (debt, funds, equities, private markets) to wholesale clients on three venues, bilateral, multilateral and DLT, which it shows as open, with settlement through Clearstream, Canton Network or bilaterally.',
  'La lista de la ESMA de infraestructuras DLT autorizadas incluye a 360X AG como operadora del 360X DLT MTF, con permiso específico de BaFin (Alemania) desde el 29/04/2025. Su web dice estar regulada por BaFin y el Bundesbank.':
    'ESMA\'s list of authorised DLT market infrastructures includes 360X AG as the operator of the 360X DLT MTF, with a specific permission from BaFin (Germany) since 29/04/2025. Its website says it is regulated by BaFin and the Bundesbank.',
  'Solo para instituciones: su web se dirige únicamente a clientes profesionales (MiFID II) y cada entidad comprueba si puede ser miembro. No es para particulares.':
    'Institutions only: its website is aimed solely at professional clients (MiFID II) and each firm checks whether it can become a member. It is not for individuals.',
  'No vende a particulares: es un mercado de valores tokenizados para bancos, brókeres y otras entidades. Estar autorizada no dice nada del volumen que negocia.':
    'It does not sell to individuals: it is a market for tokenised securities for banks, brokers and other firms. Being authorised says nothing about how much it trades.',
  # Lise
  'Hyperledger Besu (red privada con permisos)': 'Hyperledger Besu (private permissioned network)',
  'Lise SA (París) es empresa de servicios de inversión autorizada por la ACPR (CIB 18883) y supervisada por la AMF. La ESMA la lista como operadora de un sistema DLT de negociación y liquidación (DLT TSS) del régimen piloto europeo, con permiso de la ACPR desde el 13/10/2025.':
    'Lise SA (Paris) is an investment firm authorised by the ACPR (CIB 18883) and supervised by the AMF. ESMA lists it as the operator of a DLT trading and settlement system (DLT TSS) under the EU pilot regime, with an ACPR permission since 13/10/2025.',
  'Bolsa francesa de acciones tokenizadas de pymes y empresas medianas: reúne en una sola plataforma la salida a bolsa, la negociación 24/7 y la liquidación en registro distribuido. Según su web, cerró su primera salida a bolsa, la de ST Group, el 24/04/2026.':
    'French stock exchange for tokenised shares of small and mid-sized companies: it brings listing, 24/7 trading and distributed-ledger settlement together on one platform. According to its website, it closed its first IPO, ST Group\'s, on 24/04/2026.',
  'Su web deja abrir cuenta para invertir en salidas a bolsa de pymes francesas y negociar sus acciones tokenizadas 24/7, y dice haber cerrado el 24/04/2026 su primera salida a bolsa, la de ST Group. Las acciones se anotan en una red Hyperledger Besu privada.':
    'Its website lets you open an account to invest in IPOs of French small companies and trade their tokenised shares 24/7, and says it closed its first IPO, ST Group\'s, on 24/04/2026. The shares are recorded on a private Hyperledger Besu network.',
  'La lista de la ESMA de infraestructuras DLT autorizadas incluye a LISE SA como operadora del LISE DLT TSS, con permiso de la ACPR (Francia) desde el 13/10/2025. Su web dice que es empresa de servicios de inversión autorizada por la ACPR (CIB 18883) y supervisada por la AMF.':
    'ESMA\'s list of authorised DLT market infrastructures includes LISE SA as the operator of the LISE DLT TSS, with a permission from the ACPR (France) since 13/10/2025. Its website says it is an investment firm authorised by the ACPR (CIB 18883) and supervised by the AMF.',
  'Su web invita a particulares a abrir una cuenta para invertir en salidas a bolsa y en su mercado secundario; no publica un mínimo, no se dirige a residentes de EE. UU., Canadá, Australia ni Japón y no dice si admite residentes en España.':
    'Its website invites individuals to open an account to invest in IPOs and on its secondary market; it publishes no minimum, is not aimed at residents of the US, Canada, Australia or Japan, and does not say whether it accepts residents of Spain.',
  'Son acciones de pymes: se puede perder toda la inversión y, aunque el mercado abra 24/7, venderlas depende de que haya comprador.':
    'These are shares in small companies: you can lose your whole investment and, although the market is open 24/7, selling them depends on there being a buyer.',
  'Su web no dice si admite inversores residentes en España.': 'Its website does not say whether it accepts investors resident in Spain.',
  # CSD Prague
  'Centrální depozitář cenných papírů, a.s. (CSD Prague) es el depositario central de valores de Chequia. La ESMA lo lista como operador de un sistema de liquidación con registro distribuido (DLT SS) del régimen piloto europeo, con permiso del Banco Nacional Checo desde el 11/10/2024.':
    'Centrální depozitář cenných papírů, a.s. (CSD Prague) is the central securities depository of Czechia. ESMA lists it as the operator of a distributed-ledger settlement system (DLT SS) under the EU pilot regime, with a Czech National Bank permission since 11/10/2024.',
  'Registro DLT del depositario central de valores checo, en marcha desde el 18/11/2024: los emisores anotan en él sus valores y los titulares abren una cuenta para recibirlos y transferirlos. Según el depositario, el 23/11/2026 llevaba 48 emisiones por unos 500 millones de coronas; lo usan plataformas de crowdfunding y el Banco Nacional Checo lo usó para probar bonos tokenizados.':
    'DLT register of the Czech central securities depository, running since 18/11/2024: issuers record their securities in it and holders open an account to receive and transfer them. According to the depository, on 23/11/2026 it held 48 issues worth about 500 million koruna; crowdfunding platforms use it and the Czech National Bank used it to test tokenised bonds.',
  'El depositario dice que su registro DLT, en marcha desde el 18/11/2024, tenía el 23/11/2026 48 emisiones (5 de bonos, 13 eslovacas y 15 en euros) por unos 500 millones de coronas de valor nominal, y que prepara otras cuatro.':
    'The depository says its DLT register, running since 18/11/2024, held 48 issues on 23/11/2026 (5 bond issues, 13 Slovak and 15 in euros) worth about 500 million koruna in nominal value, and that it is preparing four more.',
  'La lista de la ESMA de infraestructuras DLT autorizadas incluye a CSD Prague (Centrální depozitář cenných papírů, a.s.) como operador del «DLT Register», un sistema de liquidación DLT, con permiso del Banco Nacional Checo desde el 11/10/2024.':
    'ESMA\'s list of authorised DLT market infrastructures includes CSD Prague (Centrální depozitář cenných papírů, a.s.) as the operator of the «DLT Register», a DLT settlement system, with a Czech National Bank permission since 11/10/2024.',
  'Es un registro, no un sitio para invertir: el emisor abona los valores en la cuenta DLT del titular, que se abre en línea con la identidad bancaria checa (Bank iD) y una tasa de 180 coronas; las transferencias se pactan con la otra parte.':
    'It is a register, not a place to invest: the issuer credits the securities to the holder\'s DLT account, which is opened online with the Czech banking identity (Bank iD) and a 180-koruna fee; transfers are agreed with the other party.',
  'No vende valores: lleva el registro y la liquidación de emisiones de otras sociedades; quien quiera invertir lo hace por el canal de cada emisión.':
    'It does not sell securities: it keeps the register and settlement of other companies\' issues; anyone who wants to invest does so through each issue\'s own channel.',
  # Bitfinex Securities
  'Según su web, opera con licencia en el Centro Financiero Internacional de Astana (Kazajistán), mediante Bitfinex Securities Ltd, y en El Salvador, mediante Bitfinex Securities El Salvador S.A. de C.V.; no lo hemos comprobado en los registros de la AFSA ni de la CNAD.':
    'According to its website, it operates under licence in the Astana International Financial Centre (Kazakhstan), through Bitfinex Securities Ltd, and in El Salvador, through Bitfinex Securities El Salvador S.A. de C.V.; we have not checked this in the AFSA or CNAD registers.',
  'Plataforma de Bitfinex (iFinex Inc.) para valores tokenizados, abierta 24/7: capta capital para emisores y negocia deuda, acciones y fondos tokenizados, como el USTBL de NexBridge. Sus condiciones excluyen a los residentes en España.':
    'Bitfinex (iFinex Inc.) platform for tokenised securities, open 24/7: it raises capital for issuers and trades tokenised debt, shares and funds, such as NexBridge\'s USTBL. Its terms exclude residents of Spain.',
  'Su web muestra dos captaciones en curso (USTBL, ligado a un ETF de letras del Tesoro de EE. UU., desde 1 USDt; y ALKN, participaciones de una sociedad luxemburguesa con níquel, desde 120.000 USD y solo para acreditados) y una docena de valores en negociación, admitidos en el AIFC o en El Salvador.':
    'Its website shows two raises under way (USTBL, linked to a US Treasury bill ETF, from 1 USDt; and ALKN, interests in a Luxembourg partnership holding nickel, from USD 120,000 and for accredited investors only) and a dozen securities trading, admitted in the AIFC or in El Salvador.',
  'Su web dice operar con licencia en el AIFC (Kazajistán) y en El Salvador; sus condiciones nombran a Bitfinex Securities Ltd, sujeta a las normas de la AFSA, y a Bitfinex Securities El Salvador S.A. de C.V., que remite a la CNAD. No lo hemos comprobado en esos registros.':
    'Its website says it operates under licence in the AIFC (Kazakhstan) and in El Salvador; its terms name Bitfinex Securities Ltd, subject to AFSA rules, and Bitfinex Securities El Salvador S.A. de C.V., which refers to the CNAD. We have not checked this in those registers.',
  'Hay que registrarse y verificarse, y algunos valores son solo para inversores acreditados. Sus condiciones, tanto las del AIFC como las de El Salvador, excluyen como «personas prohibidas» a las de EE. UU., Canadá y España, entre otras.':
    'You must sign up and be verified, and some securities are for accredited investors only. Its terms, both the AIFC and the El Salvador ones, exclude persons from the US, Canada and Spain, among others, as «prohibited persons».',
  'Sus condiciones excluyen a los residentes en España: desde aquí no se puede usar.': 'Its terms exclude residents of Spain: it cannot be used from here.',
  'Plataforma del AIFC (Kazajistán) y de El Salvador. No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.':
    'Platform of the AIFC (Kazakhstan) and El Salvador. It has no European prospectus or KID and is not supervised by the CNMV: what it offers is governed by the law of its country.',
  # NexBridge
  'Liquid Network (de Bitcoin)': 'Liquid Network (Bitcoin)',
  'Según su web, NexBridge Digital Financial Solutions S.A. de C.V. es emisor de activos digitales autorizado por la CNAD de El Salvador (registro EAD-0005) y su USTBL tiene el registro AD-00004; no lo hemos comprobado en la CNAD.':
    'According to its website, NexBridge Digital Financial Solutions S.A. de C.V. is a digital asset issuer authorised by El Salvador\'s CNAD (registration EAD-0005) and its USTBL has registration AD-00004; we have not checked this with the CNAD.',
  'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token en circulación es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo; anuncia acciones e índices tokenizados como «próximamente».':
    'Salvadoran issuer of digital assets on Bitcoin\'s Liquid Network. Its token in circulation is USTBL, linked to a very short-term US Treasury bill ETF plus cash; it announces tokenised shares and indices as «coming soon».',
  'Su web publica para USTBL, con dato del 01/12/2026, 30.125.140 tokens en circulación, un valor liquidativo total de 32.301.913,97 USD y un último precio de 1,072 USD, y lo lista en Bitfinex, Coinstore y XT. Sus otros tokens figuran como «próximamente».':
    'Its website shows for USTBL, as of 01/12/2026, 30,125,140 tokens in circulation, a total net asset value of USD 32,301,913.97 and a last price of USD 1.072, and lists it on Bitfinex, Coinstore and XT. Its other tokens are shown as «coming soon».',
  'Su web dice que la CNAD de El Salvador la autoriza como emisor (registro EAD-0005) y para distribuir activos digitales, y que USTBL tiene el registro AD-00004. El registro de la CNAD no se pudo leer hoy: no lo hemos comprobado.':
    'Its website says El Salvador\'s CNAD authorises it as an issuer (registration EAD-0005) and to distribute digital assets, and that USTBL has registration AD-00004. The CNAD register could not be read today: we have not checked this.',
  'La suscripción directa (mesa OTC, al valor liquidativo) es principalmente para inversores profesionales e institucionales, con verificación (KYC) y cartera autorizada; en los mercados donde cotiza compran usuarios de países admitidos, según las normas de cada uno. Excluye a personas de EE. UU. y de regiones sancionadas y no publica un mínimo.':
    'Direct subscription (OTC desk, at net asset value) is mainly for professional and institutional investors, with identity checks (KYC) and an approved wallet; on the exchanges where it trades, users from eligible countries buy under each venue\'s rules. It excludes US persons and sanctioned regions and publishes no minimum.',
  'USTBL no es una letra del Tesoro: es un token ligado a un ETF de letras más efectivo, emitido bajo ley salvadoreña.':
    'USTBL is not a Treasury bill: it is a token linked to a Treasury bill ETF plus cash, issued under Salvadoran law.',
  'Emisor de El Salvador. No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.':
    'Issuer from El Salvador. It has no European prospectus or KID and is not supervised by the CNMV: what it offers is governed by the law of its country.',
  # Reental (alerta nueva)
  'Según Reental, el 18/11/2026 sufrió un ataque informático: le sustrajeron unos 499.000 USDT de contratos de reparto de rendimientos y de cierre de un proyecto, y movieron sin permiso tokens inmobiliarios. La empresa dice haber recuperado todos esos tokens, haber repuesto los 499.000 USDT con fondos propios (las stablecoins sustraídas aún no se han recuperado), haber asumido un déficit de unos 454.815 dólares en RNT Lend y tener la plataforma operativa desde el 21/11/2026.':
    'According to Reental, on 18/11/2026 it suffered a cyberattack: about 499,000 USDT were taken from contracts used to distribute returns and to wind up a project, and real estate tokens were moved without authorisation. The company says it has recovered all those tokens, replaced the 499,000 USDT with its own funds (the stolen stablecoins have not yet been recovered), absorbed a shortfall of about USD 454,815 in RNT Lend, and had the platform running again since 21/11/2026.',
}

# ------------------------------------------------------------------ lo que no entra
DESCARTES = {
  'P12 Sygnum (y su canal de FILQ)': 'www.sygnum.com/filq devuelve hoy 403 con la verificación de seguridad de Cloudflare: no se elude. Sin su web leída hoy no entra en el radar.',
  'O40 FILQ (Fidelity International, vía Sygnum)': 'Fondo para clientes elegibles e inversores cualificados (pista O40); además su página en sygnum.com da 403 (Cloudflare) hoy. Solo para cualificados: no entra.',
  'O41 SWEEP (State Street Galaxy Onchain Liquidity Sweep Fund)': 'Fondo privado solo para «Qualified Purchasers», con mínimo de 1 M USD para personas (pista O41): solo para inversores cualificados, no entra. No se leyó hoy.',
  'O42 NexBridge USTBL': 'La página de emisiones y las preguntas frecuentes de NexBridge (https://pre.nexbridge.io/en/issuances, https://pre.nexbridge.io/es/faq), leídas hoy, no publican un mínimo y dicen que la suscripción directa (mesa OTC) es «principalmente» para profesionales e institucionales. Bitfinex Securities sí da «1 USDt» de mínimo, pero sus condiciones excluyen a los residentes en España («Spanish Person»). No entra como oferta.',
  'O44 Pagarés Prosegur Cash 2026 (ERIR de Minos Securities)': 'La CNMV (https://www.cnmv.es/portal/consultas/esi/erir_esi?nif=A23875529) solo da el nombre de la emisión, 500.000 € y la inscripción del 06/11/2026; ni la web de Minos ni ninguna fuente leída hoy publica vencimiento, cupón, a quién se vende o cómo se compra. Se recoge en la ficha de Minos Securities.',
  'P40 Euroclear France (D-FMI+)': 'La ESMA la lista (permiso de la AMF del 26/11/2026) y la AMF publicó el 27/11/2026 la decisión sobre D-FMI+, pero euroclear.com devuelve hoy 403 («Euroclear.com is currently unavailable») y no se elude: sin su web que describa el servicio, no entra.',
  'P42 21X, Axiology, Securitize Europe, Seturion y Bit2Me STX': 'Ya están en el radar; la lista de la ESMA leída hoy (esma-dlt-autorizadas) confirma sus permisos, pero actualizarlas no es parte de este encargo.',
  'Registros de la CNAD (El Salvador)': 'https://cnad.gob.sv/public-registry/digital-assets-service-provider/ y https://cnad.gob.sv/issuers/ devuelven 404 hoy: las licencias de Bitfinex Securities El Salvador y NexBridge quedan como «no lo hemos comprobado».',
  'Registro público de la AFSA (AIFC)': 'La lista de instituciones de mercado autorizadas (https://publicreg.myafsa.com/authorised_mi/) se leyó hoy y no incluye a Bitfinex Securities Ltd; su buscador por nombre exige un formulario con token, así que la licencia del AIFC queda como «no lo hemos comprobado».',
}

if __name__ == '__main__': comprobar_grupo(globals())
