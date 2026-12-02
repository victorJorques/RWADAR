# Ciclo del catálogo del 02/12/2026 · grupo «plataformas-b»: altas del radar (Kraken, KuCoin, ChinaAMC (Hong Kong),
# PantherTrade, Polymesh y Reality) y el cambio de acceso de PRYPCO Mint (Emirates ID). Cada dato, leído hoy como
# visitante con leer.mjs y RWADAR_LECT=fuentes/lecturas-plataformas-b.json (copias en fuentes/<id>.txt con su SHA-256;
# en las que tenían nombres de personas físicas se retiraron y se recalculó el SHA-256, lo dice su `nota`).
# No entran (motivo en DESCARTES): MetaWealth, Fidelity International y las clases tokenizadas de ChinaAMC como ofertas.
#   python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/plataformas-b.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *  # noqa: F401,F403

# ------------------------------------------------------------------ lo que dicen hoy las fuentes
dice('kraken-eu-xstocks', 'Puedes comenzar con tan solo 1 EUR', 'Acciones tokenizadas. Opera 24/5.', 'Payward Europe Digital Solutions (CY) Limited',
     'con el número de licencia 342/17', 'Los xStocks son emitidos por Backed Assets (JE) Limited (una sociedad limitada privada de Jersey)',
     'Aunque los xStocks no otorgan titularidad', 'Los xStocks no están disponibles en EE. UU. ni para las personas de dicho país')
dice('kraken-cnmv-libre-prestacion', 'PAYWARD EUROPE DIGITAL SOLUTIONS (CY) LIMITED', 'Empresas de Servicios de Inversión del Espacio Económico Europeo en Libre Prestación',
     '4474\t05/01/2018'.replace('\t', ' '), 'CHIPRE')
dice('kraken-xstocks-canje', 'November 30, 2026', 'runs from November 30, 2026 to May 30, 2027',
     'offered to eligible Kraken customers via Payward Digital Solutions Ltd. (“PDSL”), a company licensed to conduct digital asset business by the Bermuda Monetary Authority',
     'In the European Union / European Economic Area, xStocks are offered to eligible customers via Payward Europe Digital Solutions (CY) Ltd.',
     'The bonus is not interest or yield and is not guaranteed.')
dice('kraken-canje-condiciones', 'a Bermuda company licensed to conduct digital asset business by the Bermuda Monetary Authority, company number 202403268',
     'Residents of the United States, the United Kingdom, the European Economic Area, Switzerland, Canada and Australia are not eligible.',
     'It is not interest or a return on any deposit or investment.')
dice('kucoin-anuncio-xstocks', '01/12/2026, 03:27:00', 'Alphabet xStock (GOOGLX), SP500 xStock (SPYX), Nasdaq xStock (QQQX), SanDisk xStock (SNDKX) y Micron Technology xStock (MUX)',
     'Red admitida: SOL-SPL', 'Pares de trading: GOOGLX/USDT, SPYX/USDT, QQQX/USDT, SNDKX/USDT y MUX/USDT',
     'Cada token xStock está completamente respaldado 1:1 por el activo subyacente correspondiente mantenido con un custodio regulado.',
     'los servicios solo están disponibles para usuarios en jurisdicciones elegibles', 'Los tokens recién listados pueden experimentar una volatilidad significativa en los precios')
dice('kucoin-condiciones', 'KuCoin (www.kucoin.com) is an information intermediary service Platform',
     'the United States (including its territories such as Puerto Rico, Guam, the Northern Mariana Islands, American Samoa, etc), Singapore, the mainland of China and Hong Kong, Malaysia',
     'France, Netherlands')
dice('kucoin-eu-web', 'As a MiCAR-aligned institution', 'Copyright © 2026 KuCoin.eu.')
dice('chinaamc-fondo-usd', 'China Asset Management (Hong Kong) Limited (“ChinaAMC HK”) is a regulated institution in Hong Kong by the Securities and Futures Commission',
     'Funds information is intended to be made available only to residents in Hong Kong that are not U.S. Persons.',
     'ChinaAMC USD Digital Money Market Fund (Tokenized Class (Primary and Secondary))', 'ISIN Code HK0001153532', 'Minimum Subscription (for primary dealing only) Nil',
     'PantherTrade (operated by Panthertrade (Hong Kong) Limited)', 'Class F USD USD 02-12-2026 104.8578',
     'Futu Securities International (HK) Ltd', 'OSL Digital Securities Limited', 'BOCI Securities Limited', 'Commencement of Dealing 26 Oct 2026',
     'price divergence from Net Asset Value', 'risk of limited liquidity outside normal trading hours', 'Term Deposit')
dice('chinaamc-sfc-26pr174', 'SFC approves first-ever secondary trading of tokenised public funds', '26 Oct 2026',
     'Secondary trading of two existing SFC-authorised tokenised money market funds, available around-the-clock, began today',
     'ChinaAMC HKD Digital Money Market Fund and ChinaAMC USD Digital Money Market Fund.')
dice('chinaamc-web', '24/7 Secondary Trading of Public Digital Funds', 'Digital Asset & Tokenised Funds')
dice('panthertrade-sfc-registro', 'Panthertrade (Hong Kong) Limited', '(BUY578)', 'Operating a Virtual Asset Trading Platform*', '27 Jan 2025',
     'Dealing in Securities', 'Providing Automated Trading Services')
dice('panthertrade-web', 'SFC-Licensed Platform (CE No.: BUY578)', 'wholly established by Futu Holdings Limited (Nasdaq: FUTU)',
     'Institutional Clients — Asset managers, funds, family offices, financial institutions, and qualified high net worth individuals',
     'PantherTrade and ChinaAMC (HK) Launched the World’s First 24/7 Secondary Trading of Tokenized Public Funds')
dice('panthertrade-cumfu', 'CUMFUUSD ChinaAMC USD Digital Money Market Fund Tokenized Class', '104.8354', 'Trading 12/02 07:03 (HKT)',
     'Ethereum (permissioned tokenized shares)', 'One token (or fraction) represents one share (or fraction). Official ownership is the off-chain register.',
     '© 2026 Panthertrade (Hong Kong) Limited')
dice('panthertrade-camff', 'CAMFFHKD ChinaAMC HKD Digital Money Market Fund Tokenized Class', '103.2000', 'Trading 12/02 01:25 (HKT)')
dice('polymesh-confidencial', 'Confidential Assets is live on Testnet and Mainnet, using the DART v1.0.1 protocol.',
     'On Mainnet, those roles require a claim configured by governance, and they are closed until governance sets the requirements.',
     'Auditors: Hidden, passive compliance entities designated by asset issuers')
dice('polymesh-nota-polymath', 'Dec 01, 2026', 'its wholly owned subsidiary, Polymath Research Inc. ("Polymath"), has launched Confidential Assets on Polymesh blockchain Mainnet',
     'keeping the sender, receiver, asset, and amount of each transfer private', 'Confidential Assets is available on Polymesh Mainnet as of today, December 1st, 2026.',
     'Polymath is a technology provider. Polymath is not a broker-dealer, funding portal, trading platform, or otherwise engaged in the business of trading in securities',
     'Polymath is a Canadian technology company')
dice('reality-web', 'Reality is a regulated RWA issuance platform bringing tokenized stocks to exchanges, wallets and financial platforms worldwide.',
     '$3.92B Trading Volume', '3,338 Tokenized Assets', 'Article · Nov 30, 2026 Reality Overtakes Robinhood, Becoming a Top-5 Tokenization Issuer with $200M in AUM',
     'rTokens are issued by Reality (BG El Salvador, S.A. de C.V.), licensed under Article 19 of El Salvador\'s Digital Asset Issuance Law as a Category I Financial Services Provider.',
     'do not constitute legal ownership of the underlying shares or confer shareholder voting rights',
     'Reality services and rTokens are available only to eligible users in supported jurisdictions, subject to geographic restrictions, KYC/AML review, sanctions screening',
     'rTokens are not offered to U.S. persons except where permitted by applicable law.', 'Arbitrum is the leading Ethereum Layer 2', 'Morph is a consumer and payments Ethereum Layer 2',
     'Users can trade rTokens and provide liquidity across Ethereum and major Layer 2 networks.')
# PRYPCO Mint: la ayuda que ya está en el radar (fuente «prypco-mint», la misma URL), releída hoy, y su ayuda del mercado.
dice('prypco-mint-como-invertir-hoy', 'Important: PRYPCO Mint is currently available to Emirates ID holders only.',
     'including a valid Emirates ID and a proof of address', 'The minimum investment amount across all properties is AED 1,000.')
dice('prypco-mint-mercado', 'The Marketplace is available only through the PRYPCO Mint app', 'You must be registered on the Dubai REST app to buy or sell tokens.',
     'Tokens from newly funded properties are subject to a 3-month lock-in period before they can be listed for sale.',
     'Listings depend on market demand — availability of tokens for purchase may vary.')

ACTUALIZACIONES = []
RETIRADAS = []
OFERTAS = []

# ------------------------------------------------------------------ plataformas nuevas
PLATAFORMAS = [
  # 1 · Kraken: distribuye xStocks (la oferta publicada «kraken-xstocks» ya usa plataformaSlug «kraken»)
  {'slug': 'kraken', 'nombre': 'Kraken',
   'publica': {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'No la publica', 'web': U['kraken-eu-xstocks'],
               'aval': 'En la UE vende con Payward Europe Digital Solutions (CY) Limited, empresa de inversión de Chipre (licencia 342/17 de la CySEC, según su web) inscrita en la CNMV para operar en España sin sucursal (n.º 4474, desde el 05/01/2018). Fuera de la UE usa otra sociedad, de Bermudas.',
               'nota': 'Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción.'},
   'fuentes': [fuente('kraken-cnmv-libre-prestacion', 'regulador', 'CNMV · ESI del EEE en libre prestación · Payward Europe Digital Solutions (CY) Limited'),
               fuente('kraken-eu-xstocks', 'empresa', 'Kraken UE · xStocks'),
               fuente('kraken-xstocks-canje', 'empresa', 'xStocks · Exchange your bStocks for xStocks (30/11/2026)'),
               fuente('kraken-canje-condiciones', 'documento_legal', 'Kraken · bStocks-to-xStocks Exchange Offer · condiciones oficiales')],
   'comprobaciones': {'kraken-cnmv-libre-prestacion': ['PAYWARD EUROPE DIGITAL SOLUTIONS \\(CY\\) LIMITED', 'Espacio Econ.mico Europeo en Libre Prestaci.n', '4474 05/01/2018'],
                      'kraken-eu-xstocks': ['Puedes comenzar con tan solo 1 EUR', 'Opera 24/5', 'n.mero de licencia 342/17', 'emitidos por Backed Assets \\(JE\\) Limited',
                                            'no otorgan titularidad', 'no est.n disponibles en EE\\. UU\\.'],
                      'kraken-xstocks-canje': ['runs from November 30, 2026 to May 30, 2027', 'licensed to conduct digital asset business by the Bermuda Monetary Authority',
                                               'xStocks are offered to eligible customers via Payward Europe Digital Solutions \\(CY\\) Ltd', 'The bonus is not interest or yield'],
                      'kraken-canje-condiciones': ['company number 202403268', 'the European Economic Area, Switzerland, Canada and Australia are not eligible',
                                                   'It is not interest or a return on any deposit or investment']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web de la UE vende xStocks desde 1 €, con negociación 24 horas de lunes a viernes. El 30/11/2026 abrió, hasta el 30/05/2027, un canje de bStocks por xStocks con un incentivo mensual pagado en xStocks, solo para clientes de fuera del EEE, el Reino Unido, Suiza, EE. UU., Canadá y Australia.',
                              'kraken-eu-xstocks', 'kraken-xstocks-canje', 'kraken-canje-condiciones'),
     'licenciaRegistro': campo('confirmada_regulador', 'La CNMV inscribe a Payward Europe Digital Solutions (CY) Limited como empresa de servicios de inversión del EEE en libre prestación, n.º 4474 desde el 05/01/2018; su web da la licencia 342/17 de la CySEC (el registro de la CySEC no respondió hoy). La sociedad de Bermudas, Payward Digital Solutions Ltd., dice tener licencia de la Autoridad Monetaria de Bermudas; no lo hemos comprobado.',
                               'kraken-cnmv-libre-prestacion', 'kraken-eu-xstocks', 'kraken-canje-condiciones'),
     'acceso': campo('confirmado_condicionado', 'En la UE, como cliente de su sociedad de Chipre, desde 1 €; los xStocks no se venden en EE. UU. ni a personas de EE. UU. El canje de bStocks y su incentivo no están abiertos a residentes del EEE (España incluida).',
                     'kraken-eu-xstocks', 'kraken-canje-condiciones'),
     'alertasCriticas': [alerta('grupo_multi_entidad', 'Kraken vende con sociedades distintas según dónde vivas (Chipre en la UE, Bermudas fuera de ella), con licencias y condiciones distintas.', 'kraken-xstocks-canje', 'kraken-eu-xstocks'),
                         alerta('no_son_acciones', 'Los xStocks no dan la titularidad de la acción: son certificados que emite Backed Assets (JE) Limited, una sociedad de Jersey.', 'kraken-eu-xstocks'),
                         alerta('promocion_no_es_rendimiento', 'El incentivo del canje de bStocks es una promoción: no es interés ni rendimiento y no está asegurado.', 'kraken-xstocks-canje', 'kraken-canje-condiciones')]}},

  # 2 · KuCoin: lista cinco xStocks desde el 01/12/2026 (distribuidor, no emisor)
  {'slug': 'kucoin', 'nombre': 'KuCoin',
   'publica': {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Solana (los xStocks que lista)', 'web': U['kucoin-anuncio-xstocks'],
               'aval': 'Sus condiciones de uso no dicen qué sociedad presta el servicio ni con qué licencia. Para Europa tiene KuCoin EU, que se presenta «alineada con MiCA» sin dar sociedad ni número de licencia; no lo hemos comprobado en un registro.',
               'nota': 'Plataforma de criptoactivos que el 01/12/2026 abrió la negociación de cinco xStocks (Alphabet, S&P 500, Nasdaq, SanDisk y Micron) frente a USDT. No los emite: lista tokens que siguen el precio de esas acciones y ETF y que, según el anuncio, están respaldados 1:1 por el activo en un custodio regulado.'},
   'fuentes': [fuente('kucoin-anuncio-xstocks', 'empresa', 'KuCoin · KuCoin Spot listará acciones tokenizadas: GOOGLX, SPYX, QQQX, SNDKX y MUX (01/12/2026)'),
               fuente('kucoin-condiciones', 'documento_legal', 'KuCoin · Terms of Use'),
               fuente('kucoin-eu-web', 'empresa', 'KuCoin EU')],
   'comprobaciones': {'kucoin-anuncio-xstocks': ['01/12/2026, 03:27:00', 'GOOGLX/USDT, SPYX/USDT, QQQX/USDT, SNDKX/USDT y MUX/USDT', 'Red admitida: SOL-SPL',
                                                 'respaldado 1:1 por el activo subyacente', 'solo est.n disponibles para usuarios en jurisdicciones elegibles',
                                                 'volatilidad significativa en los precios'],
                      'kucoin-condiciones': ['information intermediary service Platform', 'Singapore, the mainland of China and Hong Kong', 'France, Netherlands'],
                      'kucoin-eu-web': ['MiCAR-aligned institution', 'KuCoin\\.eu']},
   'radar': {
     'estadoOperativo': campo('observada', 'Anunció el 01/12/2026 que abría ese día en su mercado al contado GOOGLX, SPYX, QQQX, SNDKX y MUX frente a USDT, con depósitos por la red de Solana; según el anuncio, cada xStock está respaldado 1:1 por la acción o el ETF, en manos de un custodio regulado.',
                              'kucoin-anuncio-xstocks'),
     'licenciaRegistro': campo('sin_registro_declarado', 'Sus condiciones de uso la presentan como una plataforma de intermediación de información y no dicen qué sociedad presta el servicio ni con qué licencia. Su web europea, KuCoin EU, se dice alineada con MiCA sin dar sociedad ni número de licencia; no lo hemos comprobado en un registro.',
                               'kucoin-condiciones', 'kucoin-eu-web'),
     'acceso': campo('no_verificable', 'El anuncio dice que el servicio solo está disponible para usuarios de jurisdicciones elegibles, sin listarlas. Sus condiciones excluyen, entre otros, EE. UU., Singapur, China continental y Hong Kong, Francia y Países Bajos; no dicen si los xStocks se pueden comprar desde España.',
                     'kucoin-anuncio-xstocks', 'kucoin-condiciones'),
     'alertasCriticas': [alerta('sin_licencia_declarada', 'No dice qué sociedad presta el servicio ni con qué licencia.', 'kucoin-condiciones'),
                         alerta('distribuidor_y_producto', 'KuCoin solo lista los xStocks para negociarlos: no los emite. Su anuncio advierte de que los tokens recién listados pueden tener mucha volatilidad.', 'kucoin-anuncio-xstocks')]}},

  # 3 · Hong Kong · gestora de fondos monetarios con clase tokenizada (USD y HKD)
  {'slug': 'chinaamc-hk', 'nombre': 'ChinaAMC (Hong Kong)',
   'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'asia-pacifico', 'actor': 'Emisor', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'No la publica', 'web': U['chinaamc-web'],
               'aval': 'China Asset Management (Hong Kong) Limited se presenta como entidad regulada por la SFC de Hong Kong. La SFC confirma que sus fondos monetarios digitales en dólares y en dólares de Hong Kong son fondos tokenizados autorizados por ella; la licencia de la gestora no la hemos comprobado en el registro.',
               'nota': 'Gestora de Hong Kong con fondos monetarios que tienen clases tokenizadas. Desde el 26/10/2026, con permiso de la SFC, esas participaciones se negocian también las 24 horas en PantherTrade, una plataforma con licencia en Hong Kong. Su información de fondos es solo para residentes de Hong Kong.'},
   'fuentes': [fuente('chinaamc-sfc-26pr174', 'regulador', 'SFC · SFC approves first-ever secondary trading of tokenised public funds (26/10/2026)'),
               fuente('chinaamc-fondo-usd', 'empresa', 'ChinaAMC (HK) · ChinaAMC USD Digital Money Market Fund (Tokenized Class (Primary and Secondary))'),
               fuente('chinaamc-web', 'empresa', 'ChinaAMC (Hong Kong)')],
   'comprobaciones': {'chinaamc-sfc-26pr174': ['SFC approves first-ever secondary trading of tokenised public funds', 'two existing SFC-authorised tokenised money market funds',
                                               'ChinaAMC HKD Digital Money Market Fund and ChinaAMC USD Digital Money Market Fund', '26 Oct 2026'],
                      'chinaamc-fondo-usd': ['is a regulated institution in Hong Kong by the Securities and Futures Commission',
                                             'only to residents in Hong Kong that are not U\\.S\\. Persons', 'HK0001153532', 'Minimum Subscription \\(for primary dealing only\\) Nil',
                                             'Class F USD USD 02-12-2026 104\\.8578', 'Futu Securities International \\(HK\\) Ltd', 'Commencement of Dealing 26 Oct 2026',
                                             'price divergence from Net Asset Value', 'limited liquidity outside normal trading hours'],
                      'chinaamc-web': ['24/7 Secondary Trading of Public Digital Funds', 'Digital Asset & Tokenised Funds']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web publica el valor liquidativo diario de la clase tokenizada del fondo monetario en dólares (104,8578 USD el 02/12/2026), sus distribuidores en Hong Kong y su cartera, sobre todo depósitos a plazo y deuda a corto plazo.',
                              'chinaamc-fondo-usd', 'chinaamc-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'La SFC anunció el 26/10/2026 que aprobaba la negociación secundaria de dos fondos monetarios tokenizados autorizados por ella: los ChinaAMC HKD y USD Digital Money Market Fund. La gestora dice estar regulada por la SFC; su licencia no la hemos comprobado en el registro público.',
                               'chinaamc-sfc-26pr174', 'chinaamc-fondo-usd'),
     'acceso': campo('confirmado_condicionado', 'Su información de fondos es solo para residentes de Hong Kong que no sean personas de EE. UU. Se suscribe por distribuidores de Hong Kong (Futu, OSL Digital Securities, BOCI y otros), sin mínimo, o se compra en PantherTrade a precio de mercado.',
                     'chinaamc-fondo-usd'),
     'alertasCriticas': [alerta('solo_algunos_paises', 'Su información de fondos va dirigida solo a residentes de Hong Kong: no está pensada para inversores de España.', 'chinaamc-fondo-usd'),
                         alerta('liquidez', 'En la negociación de 24 horas el precio puede apartarse del valor liquidativo, y fuera del horario normal puede haber poca liquidez.', 'chinaamc-fondo-usd'),
                         alerta('fuera_ue', 'Fondos de Hong Kong. ' + FUERA_UE, 'chinaamc-fondo-usd')]}},

  # 4 · Hong Kong · plataforma con licencia de la SFC donde se negocian las clases tokenizadas de ChinaAMC
  {'slug': 'panthertrade', 'nombre': 'PantherTrade',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'Ethereum (con permisos)', 'web': U['panthertrade-web'],
               'aval': 'El registro público de la SFC de Hong Kong da a Panthertrade (Hong Kong) Limited (BUY578) licencia desde el 27/01/2025 para operar una plataforma de negociación de activos virtuales, negociar valores y prestar servicios de negociación automatizada. Es del grupo Futu.',
               'nota': 'Plataforma de Hong Kong para negociar activos virtuales, del grupo Futu. Es el canal de negociación de 24 horas de las clases tokenizadas de los fondos monetarios de ChinaAMC en dólares (CUMFU/USD) y en dólares de Hong Kong (CAMFF/HKD).'},
   'fuentes': [fuente('panthertrade-sfc-registro', 'regulador', 'SFC · Public Register · Panthertrade (Hong Kong) Limited (BUY578)'),
               fuente('panthertrade-web', 'empresa', 'PantherTrade'),
               fuente('panthertrade-cumfu', 'empresa', 'PantherTrade · CUMFU/USD · ChinaAMC USD Digital Money Market Fund Tokenized Class'),
               fuente('panthertrade-camff', 'empresa', 'PantherTrade · CAMFF/HKD · ChinaAMC HKD Digital Money Market Fund Tokenized Class')],
   'comprobaciones': {'panthertrade-sfc-registro': ['Panthertrade \\(Hong Kong\\) Limited', 'BUY578', 'Operating a Virtual Asset Trading Platform', '27 Jan 2025',
                                                    'Providing Automated Trading Services'],
                      'panthertrade-web': ['SFC-Licensed Platform \\(CE No\\.: BUY578\\)', 'wholly established by Futu Holdings Limited',
                                           'qualified high net worth individuals', '24/7 Secondary Trading of Tokenized Public Funds'],
                      'panthertrade-cumfu': ['CUMFUUSD ChinaAMC USD Digital Money Market Fund Tokenized Class', '104\\.8354', 'Ethereum \\(permissioned tokenized shares\\)',
                                             'Official ownership is the off-chain register'],
                      'panthertrade-camff': ['CAMFFHKD ChinaAMC HKD Digital Money Market Fund Tokenized Class', '103\\.2000', 'Official ownership is the off-chain register']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web daba el 02/12/2026 precio para CUMFU/USD (104,8354 USD) y CAMFF/HKD (103,2000 HKD). Cada token es una participación del fondo, y la titularidad oficial es el registro de partícipes, fuera de la cadena.',
                              'panthertrade-cumfu', 'panthertrade-camff'),
     'licenciaRegistro': campo('confirmada_regulador', 'El registro público de la SFC da a Panthertrade (Hong Kong) Limited (BUY578), desde el 27/01/2025, licencia para operar una plataforma de negociación de activos virtuales, negociar valores y prestar servicios de negociación automatizada.',
                               'panthertrade-sfc-registro', 'panthertrade-web'),
     'acceso': campo('confirmado_condicionado', 'Dice que sus clientes son institucionales (gestoras, fondos, family offices, entidades financieras y particulares de alto patrimonio cualificados) y empresas.',
                     'panthertrade-web'),
     'alertasCriticas': [alerta('no_minorista', 'No está pensada para el pequeño inversor: atiende a institucionales, particulares de alto patrimonio cualificados y empresas.', 'panthertrade-web'),
                         alerta('fuera_ue', 'Plataforma de Hong Kong. ' + FUERA_UE, 'panthertrade-sfc-registro')]}},

  # 5 · Infraestructura · cadena para valores regulados, con activos confidenciales desde el 01/12/2026
  {'slug': 'polymesh', 'nombre': 'Polymesh (Polymath)',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'Polymesh', 'web': U['polymesh-confidencial'],
               'aval': 'Polymath Research Inc., filial de TruGolf Holdings (Nasdaq: TRUG), dice ser un proveedor de tecnología: no es bróker, portal de financiación ni plataforma de negociación de valores, y no declara licencia financiera.',
               'nota': 'Cadena de bloques pública pensada para valores regulados (Polymesh) y plataforma de Polymath para emitirlos y gestionarlos. El 01/12/2026 activó en su red principal los «activos confidenciales», que ocultan quién transfiere, qué y cuánto, y dejan ver los datos a auditores que nombra el emisor.'},
   'fuentes': [fuente('polymesh-confidencial', 'documento_tecnico', 'Polymesh · Developer Portal · Confidential Assets'),
               fuente('polymesh-nota-polymath', 'empresa', 'Polymath · Polymath Launches Confidential Assets (PR Newswire, 01/12/2026)')],
   'comprobaciones': {'polymesh-confidencial': ['Confidential Assets is live on Testnet and Mainnet', 'those roles require a claim configured by governance',
                                                'closed until governance sets the requirements', 'designated by asset issuers'],
                      'polymesh-nota-polymath': ['Polymath Research Inc\\.', 'launched Confidential Assets on Polymesh blockchain Mainnet',
                                                 'available on Polymesh Mainnet as of today, December 1st, 2026', 'Polymath is a technology provider',
                                                 'not a broker-dealer, funding portal, trading platform']},
   'radar': {
     'estadoOperativo': campo('observada', 'Los activos confidenciales funcionan en la red de pruebas y en la principal desde el 01/12/2026; en la principal, crear esos activos y actuar de auditor o mediador exige una acreditación que fija la gobernanza, y sigue cerrado hasta que la fije.',
                              'polymesh-confidencial', 'polymesh-nota-polymath'),
     'licenciaRegistro': campo('no_aplica_plataforma', 'Polymath dice ser un proveedor de tecnología y no un bróker, un portal de financiación ni una plataforma de negociación de valores.', 'polymesh-nota-polymath'),
     'acceso': campo('no_aplica_plataforma', 'Es para emisores e instituciones, que emiten y liquidan activos en la red; no vende inversiones a particulares.', 'polymesh-nota-polymath', 'polymesh-confidencial'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende a particulares: es la red y la tecnología sobre las que otras entidades emiten y liquidan activos tokenizados.', 'polymesh-nota-polymath'),
                         alerta('lanzamiento', 'En la red principal, crear activos confidenciales y actuar de auditor o mediador sigue cerrado hasta que la gobernanza fije los requisitos.', 'polymesh-confidencial')]}},

  # 6 · El Salvador · emisor de acciones y ETF tokenizados (rTokens) que distribuyen exchanges y monederos
  {'slug': 'reality', 'nombre': 'Reality',
   'publica': {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'latinoamerica', 'actor': 'Emisor', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Arbitrum y Morph', 'web': U['reality-web'],
               'aval': 'Los rTokens los emite BG El Salvador, S.A. de C.V., que dice tener licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; no lo hemos comprobado en el registro.',
               'nota': 'Emisor de acciones y ETF tokenizados (rTokens) que se negocian en exchanges y monederos como Bitget y Bitget Wallet. Dice tener 3.338 activos tokenizados y superar los 200 millones de dólares en gestión; cada rToken está respaldado 1:1 por la acción, pero no da su propiedad ni voto.'},
   'fuentes': [fuente('reality-web', 'empresa', 'Reality · Bringing Global Stocks Onchain')],
   'comprobaciones': {'reality-web': ['regulated RWA issuance platform', '\\$3\\.92B Trading Volume', '3,338 Tokenized Assets', 'Top-5 Tokenization Issuer with \\$200M in AUM',
                                      'BG El Salvador, S\\.A\\. de C\\.V\\.', 'Article 19 of El Salvador.s Digital Asset Issuance Law as a Category I',
                                      'do not constitute legal ownership of the underlying shares or confer shareholder voting rights',
                                      'available only to eligible users in supported jurisdictions', 'not offered to U\\.S\\. persons except where permitted']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web cuenta 3.338 activos tokenizados y 3.920 millones de dólares negociados, y el 30/11/2026 publicó que supera los 200 millones de dólares en gestión. Los rTokens se negocian en Bitget, Bitget Wallet, Uniswap y 1inch.', 'reality-web'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice que BG El Salvador, S.A. de C.V. emite los rTokens con licencia de categoría I del artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; no lo hemos comprobado en el registro del supervisor.', 'reality-web'),
     'acceso': campo('confirmado_condicionado', 'Solo para usuarios elegibles de los países admitidos, tras verificar su identidad y pasar controles de sanciones; no se ofrece a personas de EE. UU. salvo donde la ley lo permita. No publica la lista de países.', 'reality-web'),
     'alertasCriticas': [alerta('no_son_acciones', 'Un rToken sigue el precio de la acción, pero no da su propiedad legal ni derecho de voto.', 'reality-web'),
                         alerta('fuera_ue', 'Emisor de El Salvador. ' + FUERA_UE, 'reality-web')]}},
]

# «ticket» sin cifra en la fuente (lo decide quien monte la entrega): KuCoin y Reality (Bajo, por ser exchanges y monederos para
# particulares; no publican mínimo). Kraken: «Puedes comenzar con tan solo 1 EUR» (Bajo); ChinaAMC: mínimo «Nil» (Bajo).
TICKET_SIN_FUENTE = ['kucoin', 'reality']

# ------------------------------------------------------------------ cambio del radar: PRYPCO Mint (O75)
CAMBIOS_RADAR = {
  'prypco-mint': {
    'fuentesNuevas': [fuente('prypco-mint-mercado', 'empresa', 'PRYPCO Mint · Is the marketplace always available?')],
    'comprobaciones': {'prypco-mint-mercado': ['available only through the PRYPCO Mint app', 'registered on the Dubai REST app to buy or sell tokens',
                                               'subject to a 3-month lock-in period']},
    'alertasNuevas': [alerta('solo_algunos_paises', 'Solo para titulares de Emirates ID, el documento de identidad de los Emiratos Árabes Unidos: sin él no se puede invertir.', 'prypco-mint'),
                      alerta('liquidez', 'La reventa solo se hace en su app, si hay compradores, y los tokens de un inmueble recién financiado no se pueden vender durante 3 meses. Para comprar o vender hay que estar registrado en la app Dubai REST.', 'prypco-mint-mercado')],
    'campos': {'acceso': campo('confirmado_condicionado', 'Solo para titulares de Emirates ID: hay que verificar la cuenta con el Emirates ID y un justificante de domicilio antes de invertir. El mínimo es de 1.000 AED en todas las propiedades.', 'prypco-mint')},
    'motivo': 'Su ayuda oficial (la misma página que ya cita el radar, releída hoy como «prypco-mint-como-invertir-hoy») dice que PRYPCO Mint solo está disponible para titulares de Emirates ID; el acceso publicado no lo decía.'},
}

# ------------------------------------------------------------------ textos en inglés
TEXTOS_EN = {
  # Kraken
  PLATAFORMAS[0]['publica']['aval']: 'In the EU it sells through Payward Europe Digital Solutions (CY) Limited, a Cypriot investment firm (CySEC licence 342/17, according to its website) registered with the CNMV to operate in Spain without a branch (no. 4474, since 05/01/2018). Outside the EU it uses another company, based in Bermuda.',
  PLATAFORMAS[0]['publica']['nota']: 'Crypto-asset platform that sells xStocks: tokenised certificates that track the price of US shares and ETFs, issued by Backed Assets (JE) Limited, of Jersey. In the EU they can be bought from €1 and trade 24 hours a day, Monday to Friday; they do not give ownership of the share.',
  PLATAFORMAS[0]['radar']['estadoOperativo']['detalle']: 'Its EU website sells xStocks from €1, trading 24 hours a day, Monday to Friday. On 30/11/2026 it opened, until 30/05/2027, an exchange of bStocks for xStocks with a monthly incentive paid in xStocks, only for clients outside the EEA, the United Kingdom, Switzerland, the US, Canada and Australia.',
  PLATAFORMAS[0]['radar']['licenciaRegistro']['detalle']: 'The CNMV lists Payward Europe Digital Solutions (CY) Limited as an EEA investment firm operating under the freedom to provide services, no. 4474 since 05/01/2018; its website gives CySEC licence 342/17 (the CySEC register did not respond today). The Bermuda company, Payward Digital Solutions Ltd., says it is licensed by the Bermuda Monetary Authority; we have not checked this.',
  PLATAFORMAS[0]['radar']['acceso']['detalle']: 'In the EU, as a client of its Cypriot company, from €1; xStocks are not sold in the US or to US persons. The bStocks exchange and its incentive are not open to EEA residents (Spain included).',
  PLATAFORMAS[0]['radar']['alertasCriticas'][0]['detalle']: 'Kraken sells through different companies depending on where you live (Cyprus in the EU, Bermuda outside it), with different licences and conditions.',
  PLATAFORMAS[0]['radar']['alertasCriticas'][1]['detalle']: 'xStocks do not give ownership of the share: they are certificates issued by Backed Assets (JE) Limited, a Jersey company.',
  PLATAFORMAS[0]['radar']['alertasCriticas'][2]['detalle']: 'The incentive for exchanging bStocks is a promotion: it is not interest or a return, and it is not assured.',
  # KuCoin
  PLATAFORMAS[1]['publica']['aval']: 'Its terms of use do not say which company provides the service or under which licence. For Europe it has KuCoin EU, which describes itself as "MiCA-aligned" without naming a company or licence number; we have not checked this in a register.',
  PLATAFORMAS[1]['publica']['nota']: 'Crypto-asset platform that on 01/12/2026 opened trading in five xStocks (Alphabet, S&P 500, Nasdaq, SanDisk and Micron) against USDT. It does not issue them: it lists tokens that track the price of those shares and ETFs and that, according to the announcement, are backed 1:1 by the asset held with a regulated custodian.',
  PLATAFORMAS[1]['radar']['estadoOperativo']['detalle']: 'It announced on 01/12/2026 that it was opening GOOGLX, SPYX, QQQX, SNDKX and MUX against USDT on its spot market that day, with deposits over the Solana network; according to the announcement, each xStock is backed 1:1 by the share or ETF, held with a regulated custodian.',
  PLATAFORMAS[1]['radar']['licenciaRegistro']['detalle']: 'Its terms of use present it as an information intermediary platform and do not say which company provides the service or under which licence. Its European website, KuCoin EU, says it is MiCA-aligned without naming a company or licence number; we have not checked this in a register.',
  PLATAFORMAS[1]['radar']['acceso']['detalle']: 'The announcement says the service is only available to users in eligible jurisdictions, without listing them. Its terms exclude, among others, the US, Singapore, mainland China and Hong Kong, France and the Netherlands; they do not say whether xStocks can be bought from Spain.',
  PLATAFORMAS[1]['radar']['alertasCriticas'][0]['detalle']: 'It does not say which company provides the service or under which licence.',
  PLATAFORMAS[1]['radar']['alertasCriticas'][1]['detalle']: 'KuCoin only lists xStocks for trading: it does not issue them. Its announcement warns that newly listed tokens can be very volatile.',
  # ChinaAMC (Hong Kong)
  PLATAFORMAS[2]['publica']['aval']: 'China Asset Management (Hong Kong) Limited describes itself as an institution regulated by the Hong Kong SFC. The SFC confirms that its US dollar and Hong Kong dollar digital money market funds are tokenised funds it has authorised; we have not checked the manager\'s licence in the register.',
  PLATAFORMAS[2]['publica']['nota']: 'Hong Kong asset manager with money market funds that have tokenised share classes. Since 26/10/2026, with SFC approval, those shares can also be traded 24 hours a day on PantherTrade, a licensed Hong Kong platform. Its fund information is for Hong Kong residents only.',
  PLATAFORMAS[2]['radar']['estadoOperativo']['detalle']: 'Its website publishes the daily net asset value of the tokenised class of the US dollar money market fund (USD 104.8578 on 02/12/2026), its distributors in Hong Kong and its portfolio, mostly term deposits and short-term debt.',
  PLATAFORMAS[2]['radar']['licenciaRegistro']['detalle']: 'On 26/10/2026 the SFC announced that it had approved secondary trading of two tokenised money market funds it has authorised: the ChinaAMC HKD and USD Digital Money Market Funds. The manager says it is regulated by the SFC; we have not checked its licence in the public register.',
  PLATAFORMAS[2]['radar']['acceso']['detalle']: 'Its fund information is only for Hong Kong residents who are not US persons. Shares are subscribed through Hong Kong distributors (Futu, OSL Digital Securities, BOCI and others), with no minimum, or bought on PantherTrade at market price.',
  PLATAFORMAS[2]['radar']['alertasCriticas'][0]['detalle']: 'Its fund information is aimed only at Hong Kong residents: it is not intended for investors in Spain.',
  PLATAFORMAS[2]['radar']['alertasCriticas'][1]['detalle']: 'In 24-hour trading the price can move away from the net asset value, and outside normal hours liquidity may be thin.',
  PLATAFORMAS[2]['radar']['alertasCriticas'][2]['detalle']: 'Hong Kong funds. It has no European prospectus or KID and is not supervised by the CNMV: what it offers is governed by the law of its country.',
  # PantherTrade
  PLATAFORMAS[3]['publica']['aval']: 'The Hong Kong SFC public register licenses Panthertrade (Hong Kong) Limited (BUY578) since 27/01/2025 to operate a virtual asset trading platform, deal in securities and provide automated trading services. It belongs to the Futu group.',
  PLATAFORMAS[3]['publica']['nota']: 'Hong Kong platform for trading virtual assets, part of the Futu group. It is the 24-hour trading venue for the tokenised classes of ChinaAMC\'s US dollar (CUMFU/USD) and Hong Kong dollar (CAMFF/HKD) money market funds.',
  PLATAFORMAS[3]['radar']['estadoOperativo']['detalle']: 'On 02/12/2026 its website showed prices for CUMFU/USD (USD 104.8354) and CAMFF/HKD (HKD 103.2000). Each token is a share in the fund, and official ownership is the off-chain register of shareholders.',
  PLATAFORMAS[3]['radar']['licenciaRegistro']['detalle']: 'The SFC public register licenses Panthertrade (Hong Kong) Limited (BUY578), since 27/01/2025, to operate a virtual asset trading platform, deal in securities and provide automated trading services.',
  PLATAFORMAS[3]['radar']['acceso']['detalle']: 'It says its clients are institutions (asset managers, funds, family offices, financial institutions and qualified high-net-worth individuals) and companies.',
  PLATAFORMAS[3]['radar']['alertasCriticas'][0]['detalle']: 'It is not aimed at small investors: it serves institutions, qualified high-net-worth individuals and companies.',
  PLATAFORMAS[3]['radar']['alertasCriticas'][1]['detalle']: 'Hong Kong platform. It has no European prospectus or KID and is not supervised by the CNMV: what it offers is governed by the law of its country.',
  # Polymesh
  PLATAFORMAS[4]['publica']['aval']: 'Polymath Research Inc., a subsidiary of TruGolf Holdings (Nasdaq: TRUG), says it is a technology provider: it is not a broker, funding portal or securities trading platform, and it does not declare a financial licence.',
  PLATAFORMAS[4]['publica']['nota']: 'Public blockchain designed for regulated securities (Polymesh) and Polymath\'s platform to issue and manage them. On 01/12/2026 it switched on "confidential assets" on its mainnet, which hide who transfers what and how much, while letting auditors appointed by the issuer see the data.',
  PLATAFORMAS[4]['radar']['estadoOperativo']['detalle']: 'Confidential assets have been running on the testnet and the mainnet since 01/12/2026; on the mainnet, creating these assets and acting as auditor or mediator requires a claim set by governance, and remains closed until governance sets it.',
  PLATAFORMAS[4]['radar']['licenciaRegistro']['detalle']: 'Polymath says it is a technology provider and not a broker-dealer, funding portal or securities trading platform.',
  PLATAFORMAS[4]['radar']['acceso']['detalle']: 'It is for issuers and institutions, which issue and settle assets on the network; it does not sell investments to individuals.',
  PLATAFORMAS[4]['radar']['alertasCriticas'][0]['detalle']: 'It does not sell to individuals: it is the network and technology on which other entities issue and settle tokenised assets.',
  PLATAFORMAS[4]['radar']['alertasCriticas'][1]['detalle']: 'On the mainnet, creating confidential assets and acting as auditor or mediator remains closed until governance sets the requirements.',
  # Reality
  PLATAFORMAS[5]['publica']['aval']: 'rTokens are issued by BG El Salvador, S.A. de C.V., which says it holds a Category I financial services provider licence under Article 19 of El Salvador\'s Digital Asset Issuance Law; we have not checked this in the register.',
  PLATAFORMAS[5]['publica']['nota']: 'Issuer of tokenised shares and ETFs (rTokens) traded on exchanges and wallets such as Bitget and Bitget Wallet. It says it has 3,338 tokenised assets and more than 200 million dollars under management; each rToken is backed 1:1 by the share, but does not give ownership or voting rights.',
  PLATAFORMAS[5]['radar']['estadoOperativo']['detalle']: 'Its website counts 3,338 tokenised assets and 3.92 billion dollars traded, and on 30/11/2026 it published that it has passed 200 million dollars under management. rTokens trade on Bitget, Bitget Wallet, Uniswap and 1inch.',
  PLATAFORMAS[5]['radar']['licenciaRegistro']['detalle']: 'Its website says that BG El Salvador, S.A. de C.V. issues rTokens under a Category I licence under Article 19 of El Salvador\'s Digital Asset Issuance Law; we have not checked this in the supervisor\'s register.',
  PLATAFORMAS[5]['radar']['acceso']['detalle']: 'Only for eligible users in supported countries, after identity verification and sanctions checks; not offered to US persons except where the law allows. It does not publish the list of countries.',
  PLATAFORMAS[5]['radar']['alertasCriticas'][0]['detalle']: 'An rToken tracks the share price, but does not give legal ownership or voting rights.',
  PLATAFORMAS[5]['radar']['alertasCriticas'][1]['detalle']: 'Issuer based in El Salvador. It has no European prospectus or KID and is not supervised by the CNMV: what it offers is governed by the law of its country.',
  # PRYPCO Mint
  CAMBIOS_RADAR['prypco-mint']['alertasNuevas'][0]['detalle']: 'Only for Emirates ID holders, the identity document of the United Arab Emirates: without it you cannot invest.',
  CAMBIOS_RADAR['prypco-mint']['alertasNuevas'][1]['detalle']: 'Resale only happens in its app, if there are buyers, and tokens from a newly funded property cannot be sold for 3 months. To buy or sell you must be registered in the Dubai REST app.',
  CAMBIOS_RADAR['prypco-mint']['campos']['acceso']['detalle']: 'Only for Emirates ID holders: you must verify your account with your Emirates ID and a proof of address before investing. The minimum is AED 1,000 for all properties.',
}

# ------------------------------------------------------------------ descartes
DESCARTES = {
  'MetaWealth (P08)': 'Su web (https://metawealth.co/) dice hoy «For professional investors only» y ofrece bonos de una titulizadora luxemburguesa admitidos en un SMN; ni la web ni la ficha del BESS 3 (https://bess3.metawealth.co/assets/docs/BESS3-Factsheet-EN.pdf, ISIN «TBD») hablan de tokens, y /about-us da 404. No es para particulares ni hay tokenización comprobable.',
  'Fidelity International (P13)': 'Su web (https://www.fidelityinternational.com/) y el folleto del fondo dan 403 hoy, y la nota de Sygnum también (no se elude). Solo se leyó el caso de Moody\'s, que describe el USD Digital Liquidity Fund SP como fondo para participantes institucionales: sin fuente propia legible ni acceso minorista.',
  'ChinaAMC USD y HKD en PantherTrade como ofertas (O04–O05)': 'No entran: la información de los fondos es solo para residentes de Hong Kong que no sean personas de EE. UU. (https://www.chinaamc.com.hk/detail?fundId=FUSDDMMF…) y PantherTrade dice atender a institucionales, particulares de alto patrimonio cualificados y empresas (https://www.panthertrade.com/en); no hay forma pública de comprarlas desde España ni sin cuenta en un intermediario de Hong Kong. ChinaAMC y PantherTrade entran en el radar.',
  'Polymesh · web principal': 'https://polymesh.network/ da 403 hoy (no se elude); Polymesh entra con su documentación para desarrolladores y la nota de Polymath en PR Newswire.',
  'Reality · nota de GlobeNewswire (N02)': 'Da 403 hoy (no se elude); la cifra de 200 millones de dólares se toma del titular que Reality publica en su propia web (https://realityfinance.xyz/).',
  'Kraken · registro de la CySEC y de la BMA': 'https://www.cysec.gov.cy/en-GB/entities/investment-firms/cypriot/45914/ devuelve 500 hoy (dos intentos); la sociedad de Chipre se comprueba en el registro de la CNMV (n.º 4474). La licencia de Bermudas (BMA) no se ha comprobado.',
  'KuCoin · registro de la FMA austriaca': 'https://www.fma.gv.at/en/search-company-database/?cname=KuCoin da 403 hoy; la licencia de KuCoin EU no se ha podido comprobar y se dice así.',
}

if __name__ == '__main__': comprobar_grupo(globals())
