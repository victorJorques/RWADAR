# Entrega 2026-12-03 · grupo «plataformas»: altas del radar de la investigación del 03/12/2026 (Alpaca, Sharegain, STOKR,
# Plume, Bitwise Onchain, RedStone, Brickken, HokenFi y TokenOne). Cada dato, leído el 03/12/2026 como visitante (Chromium
# con su agente propio, sin sesión) con leer.mjs (fuentes/lecturas-plataformas*.json). Copias en fuentes/<id>.txt con su
# SHA-256; en las que traían nombres de personas físicas se retiraron y se recalculó el SHA-256 (lo dice su `nota`).
#   python3 rwadar-app/data/verificaciones/2026-12-03-v2/grupos/plataformas.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('alpaca-blog-finra', 'FINRA has approved Alpaca Clearing’s continuing membership application (CMA)', 'As of November 2026, ITN has crossed $10 billion')
dice('finra-alpaca', 'ALPACA SECURITIES LLC', 'CRD#: 288202/SEC#: 8-69928')
dice('finra-sharegain', 'SHAREGAIN SECURITIES INC.', 'CRD#: 318555/SEC#: 8-70867')
dice('da-sharegain', 'Sharegain is now live on Canton')
dice('stokr-licencias', 'registered with the Luxembourg trade and companies register (Registre de commerce et des sociétés, Luxembourg) under number B226662')
dice('bitwise-pplus', 'Deposits (USDC)', '$36.407M', 'This vault is not available to U.S. persons.', 'Up to 5x.')
dice('plume-vaults', '$262M TVL', 'Binance Wallet', '4 vaults')
dice('redstone-mtbill', 'Midas has added RedStone Settle as an instant redemption option for mTBILL')
dice('hokenfi-web', 'Integración con la ERIR Ursus-3 Capital.')
dice('tokenone-web', 'Ofertas distribuídas pela TokenOne Ltda, plataforma autorizada pela CVM (Ato nº 24.785/2026)')

ACTUALIZACIONES = []
RETIRADAS = []
OFERTAS = []

PLATAFORMAS = [
  # 1 · EE. UU. · bróker de compensación y custodia por API que respalda la mayoría de las acciones tokenizadas
  {'slug': 'alpaca', 'nombre': 'Alpaca',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['alpaca-blog-finra'],
               'aval': 'Alpaca Securities LLC («Alpaca Clearing», Nueva York) es una sociedad de valores registrada en la SEC desde el 26/03/2018 y miembro de FINRA (CRD 288202). El 02/12/2026 anunció que FINRA le permite custodiar y compensar valores en forma de token.',
               'nota': 'Bróker estadounidense que da por API la custodia, la compensación y la liquidación de acciones a otras empresas. Dice custodiar las acciones que respaldan más del 90 % de las acciones tokenizadas (de emisores como Ondo, xStocks o Binance) y que su red de conversión superó los 10.000 millones de dólares de emisiones y reembolsos en noviembre de 2026.'},
   'fuentes': [fuente('alpaca-blog-finra', 'empresa', 'Alpaca · FINRA aprueba la custodia y compensación de valores digitales (02/12/2026)'),
               fuente('alpaca-disclosures', 'empresa', 'Alpaca · Avisos legales y acuerdos'),
               fuente('finra-alpaca', 'regulador', 'FINRA BrokerCheck · Alpaca Securities LLC (CRD 288202)')],
   'comprobaciones': {'alpaca-blog-finra': ['FINRA has approved Alpaca Clearing.s continuing membership application', 'backing more than 90% of tokenized stocks',
                                            'ITN has crossed \\$10 billion in cumulative minting and redemption volume', 'Additional geographic restrictions may apply for tokenization services'],
                      'alpaca-disclosures': ['Securities brokerage services are provided by Alpaca Securities LLC \\(dba .Alpaca Clearing.\\), member FINRA/SIPC'],
                      'finra-alpaca': ['ALPACA SECURITIES LLC', 'CRD#: 288202/SEC#: 8-69928', 'Brokerage Firm Regulated by FINRA', 'Approved', '03/26/2018']},
   'radar': {
     'estadoOperativo': campo('observada', 'Anuncia el 02/12/2026 que FINRA aprobó su solicitud para custodiar, compensar y negociar valores en forma de token, y que ya custodia las acciones que respaldan más del 90 % de las acciones tokenizadas.', 'alpaca-blog-finra'),
     'licenciaRegistro': campo('confirmada_regulador', 'BrokerCheck de FINRA: Alpaca Securities LLC, CRD 288202 y SEC 8-69928, sociedad de valores regulada por FINRA, con registro en la SEC aprobado el 26/03/2018.', 'finra-alpaca', 'alpaca-disclosures'),
     'acceso': campo('no_aplica_plataforma', 'Trabaja sobre todo para otras empresas (más de 300 brókeres, según dice); las acciones tokenizadas llegarán a sus clientes a través de ellos y según las normas de cada país.', 'alpaca-blog-finra'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es infraestructura para brókeres y emisores: el anuncio de FINRA no es un producto nuevo para particulares ni dice cuándo ni dónde estará.', 'alpaca-blog-finra'),
                         alerta('solo_algunos_paises', 'Avisa de que los servicios de tokenización pueden tener restricciones geográficas según la regulación de cada país.', 'alpaca-blog-finra')]}},

  # 2 · Reino Unido y EE. UU. · préstamo de valores para brókeres y bancos, ya en Canton
  {'slug': 'sharegain', 'nombre': 'Sharegain',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'Canton Network', 'web': U['sharegain-web'],
               'aval': 'Sharegain Ltd (Londres) dice estar autorizada por la FCA británica (n.º 730395); su filial Sharegain Securities Inc. figura en FINRA como sociedad de valores (CRD 318555), con registro en la SEC aprobado el 14/02/2023.',
               'nota': 'Da a brókeres, bancos y gestores un servicio llave en mano de préstamo de valores para los clientes de esas entidades. El 02/12/2026 anunció con Digital Asset que lo lleva a los valores tokenizados y que ya opera en Canton Network. Su web es solo para instituciones e intermediarios.'},
   'fuentes': [fuente('sharegain-web', 'empresa', 'Sharegain · Préstamo de valores como servicio'),
               fuente('da-sharegain', 'empresa', 'Digital Asset · Sharegain y Digital Asset, préstamo de valores tokenizados (02/12/2026)'),
               fuente('finra-sharegain', 'regulador', 'FINRA BrokerCheck · Sharegain Securities Inc. (CRD 318555)')],
   'comprobaciones': {'sharegain-web': ['Securities Lending as a Service', 'authorized and regulated by the Financial Conduct Authority \\(no\\. 730395\\)',
                                        'intended exclusively for institutional investors and financial intermediaries'],
                      'da-sharegain': ['Sharegain and Digital Asset partner to advance securities lending in tokenized markets', 'Sharegain is now live on Canton',
                                       'brokers, banks and wealth platforms'],
                      'finra-sharegain': ['SHAREGAIN SECURITIES INC\\.', 'CRD#: 318555/SEC#: 8-70867', 'Brokerage Firm Regulated by FINRA', '02/14/2023']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece programas de préstamo de valores a gestoras, asesores, brókeres en línea y bancos privados; el 02/12/2026 anunció con Digital Asset que ya opera en Canton para llevarlos a los valores tokenizados.', 'sharegain-web', 'da-sharegain'),
     'licenciaRegistro': campo('confirmada_regulador', 'BrokerCheck de FINRA: Sharegain Securities Inc., CRD 318555 y SEC 8-70867, regulada por FINRA, con registro en la SEC aprobado el 14/02/2023. Su web dice además que Sharegain Ltd está autorizada por la FCA (n.º 730395); eso no lo hemos visto en el registro de la FCA, que no se pudo leer.', 'finra-sharegain', 'sharegain-web'),
     'acceso': campo('no_aplica_plataforma', 'Solo para instituciones: su web se dirige exclusivamente a inversores institucionales e intermediarios financieros; un particular solo llegaría a través de su bróker o banco.', 'sharegain-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende a particulares. Prestar tus valores, a través de tu bróker, tiene riesgos propios (contraparte y garantías).', 'sharegain-web', 'da-sharegain')]}},

  # 3 · Luxemburgo · plataforma de valores digitales en Liquid (notas de minería, acciones y fondos) para inversores cualificados
  {'slug': 'stokr', 'nombre': 'STOKR',
   'publica': {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'union-europea', 'actor': 'Marketplace', 'acceso': 'Acreditado', 'ticket': 'No aplica',
               'cadenas': 'Liquid Network', 'web': U['stokr-web'],
               'aval': 'STOKR S.A. (Luxemburgo, registro mercantil B226662) dice estar autorizada como proveedor de servicios de criptoactivos (CASP) y entidad de pago, registrada en la CSSF. Avisa de que no emite, ofrece ni coloca instrumentos financieros: los ofrecen emisores terceros.',
               'nota': 'Muestra valores digitales de emisores terceros en la red Liquid de Bitcoin: notas ligadas a minería de bitcoin, notas ligadas a acciones cotizadas (como Metaplanet) y fondos. Dice haber tokenizado 2.100 millones de dólares y pagado 321 millones desde 2018. Solo para inversores cualificados.'},
   'fuentes': [fuente('stokr-web', 'empresa', 'STOKR'),
               fuente('stokr-featured', 'empresa', 'STOKR · Valores digitales'),
               fuente('stokr-licencias', 'empresa', 'STOKR · Comunicados y aviso legal')],
   'comprobaciones': {'stokr-web': ['STOKR SECURES CASP & PI LICENSES IN LUXEMBOURG', 'Issued on Bitcoin.s Liquid Network', '\\$2\\.1BN', '\\$321M'],
                      'stokr-featured': ['Available to qualified investors', 'ACTIVE ISSUANCES\\s*9', 'The offerings listed are those of independent third-party issuers',
                                         'you may lose all of the capital you invest and the instruments may be illiquid', 'METAPLANET NOTE', 'PKH MINING NOTE 2'],
                      'stokr-licencias': ['under number B226662', 'authorised as a crypto asset service provider \\(CASP\\) and as a payment institution \\(PI\\) and registered with the CSSF',
                                          'does not issue, offer, place, market or promote financial instruments']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su catálogo dice tener 9 emisiones activas (notas estructuradas, notas ligadas a acciones y fondos), como la nota de minería PKH Mining Note 2 o la ligada a Metaplanet.', 'stokr-featured'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice que STOKR S.A. está autorizada como CASP y entidad de pago y registrada en la CSSF de Luxemburgo; no lo hemos comprobado en el registro de la CSSF. Avisa de que no coloca instrumentos financieros y de que los emisores pueden no estar regulados.', 'stokr-licencias', 'stokr-web'),
     'acceso': campo('confirmado_condicionado', 'Su catálogo dice que los valores están disponibles para inversores cualificados; cada emisión tiene sus propios documentos y condiciones.', 'stokr-featured'),
     'alertasCriticas': [alerta('no_minorista', 'Solo para inversores cualificados: no es para el ahorrador corriente.', 'stokr-featured'),
                         alerta('riesgo_alto', 'STOKR avisa de que son inversiones de alto riesgo: se puede perder todo y los valores pueden no tener liquidez. Las notas de minería dependen del precio de bitcoin.', 'stokr-featured')]}},

  # 4 · Islas Caimán · red y bóvedas de activos reales en cadena (crédito, letras, CLO), también en Binance Wallet
  {'slug': 'plume', 'nombre': 'Plume',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Infraestructura', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Plume, Ethereum, Solana y otras', 'web': U['plume-web'],
               'aval': 'Plume Foundation SEZC (Islas Caimán) firma la web; la desarrolla Kimber Labs. Sus bóvedas avisan de que sus criptoactivos no están registrados en la SEC y no se venden en EE. UU. ni a personas estadounidenses.',
               'nota': 'Red de cadena de bloques y bóvedas que dan a quien deposita monedas estables exposición a activos reales: crédito privado, letras del Tesoro de EE. UU., CLO o reaseguro. El 03/12/2026 sus bóvedas sumaban 262 millones de dólares; desde el 30/11 una (BlackOpal) se ofrece también en la sección RWA Earn de Binance Wallet y otra llegará después.'},
   'fuentes': [fuente('plume-web', 'empresa', 'Plume'),
               fuente('plume-vaults', 'empresa', 'Plume · Bóvedas'),
               fuente('plume-binance', 'empresa', 'Plume · Bóvedas en Binance Wallet (30/11/2026)')],
   'comprobaciones': {'plume-web': ['Open finance for institutional assets', 'Plume Foundation SEZC', 'Kimber Labs, the development company behind Plume'],
                      'plume-vaults': ['They are not offered nor sold in the U\\.S\\., to U\\.S\\. persons', '\\$262M TVL', 'BlackOpal LiquidStone II', 'At capacity', 'Binance Wallet'],
                      'plume-binance': ['The BlackOpal Vault \\(nOPAL\\) is available from launch, with FalconX Credit \\(nFXCF\\) to follow', 'Binance Wallet users can now subscribe to Plume.s BlackOpal, and FalconX Credit vaults directly in the new RWA Earn hub',
                                        'vault receipt tokens \\(nOPAL, nFXCF\\) held directly in users. non-custodial wallets']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su página de bóvedas muestra 14, con 262 millones de dólares depositados el 03/12/2026 (la mayor, BlackOpal LiquidStone II, de cobros con tarjeta en Brasil; una marcada como llena). Desde el 30/11 BlackOpal se ofrece también en Binance Wallet y FalconX Credit llegará después.', 'plume-vaults', 'plume-binance'),
     'licenciaRegistro': campo('sin_registro_declarado', 'Su web la firma Plume Foundation SEZC (Islas Caimán) y no dice que tenga una licencia financiera; avisa de que sus criptoactivos no están registrados en la SEC.', 'plume-web', 'plume-vaults'),
     'acceso': campo('confirmado_condicionado', 'Se deposita con una cartera digital propia y monedas estables; no se vende en EE. UU. ni a personas estadounidenses ni en otros países restringidos que la web enumera aparte. No hemos comprobado si España está en esa lista.', 'plume-vaults'),
     'alertasCriticas': [alerta('riesgo_alto', 'Son bóvedas en cadena con riesgos de crédito, de liquidez y de los contratos inteligentes; la rentabilidad que anuncian es variable y la opción de apalancarse («Loop») multiplica las pérdidas.', 'plume-vaults'),
                         alerta('fuera_ue', 'Entidad de las Islas Caimán: sin folleto europeo ni supervisión de la CNMV.', 'plume-web')]}},

  # 5 · EE. UU. / Panamá · bóveda PPLUS de crédito apalancado en activos reales, diseñada por Bitwise y operada por Ember
  {'slug': 'bitwise-onchain', 'nombre': 'Bitwise Onchain Solutions',
   'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Ethereum, Sui', 'web': U['bitwise-pplus'],
               'aval': 'La bóveda PPLUS la opera Ember Protocol Inc., sociedad de Panamá, y Bitwise diseña la estrategia; la página no menciona ninguna licencia financiera de la bóveda. No está disponible para personas estadounidenses.',
               'nota': 'Página de bóvedas en cadena de Bitwise. Su bóveda PPLUS invierte en activos reales tokenizados (Huma PST, sUSDai, Hastra PRIME) con apalancamiento de hasta 5 veces; el 03/12/2026 tenía 36,4 millones de USDC. Se retira en 4 a 7 días y cobra el 15 % del rendimiento y el 0,10 % al retirar.'},
   'fuentes': [fuente('bitwise-pplus', 'empresa', 'Bitwise Onchain Solutions · Bóveda PPLUS')],
   'comprobaciones': {'bitwise-pplus': ['Bitwise Premium', 'Hastra PRIME, Huma PST, and sUSDai', 'September 22, 2026', '~\\$100M', 'This vault is not available to U\\.S\\. persons', 'operated by Ember Protocol Inc\\., a company incorporated in Panama',
                                        'Up to 5x', 'T\\+4 up to 25% of the vault, T\\+7 above 25%', '15%, no hurdle', '0\\.10%', '\\$36\\.407M',
                                        'risk of partial or total loss of deposited assets']},
   'radar': {
     'estadoOperativo': campo('observada', 'La bóveda PPLUS admite depósitos en USDC en Ethereum y Sui: 36,4 millones de dólares el 03/12/2026, con una capacidad de unos 100 millones; lanzada el 22/09/2026.', 'bitwise-pplus'),
     'licenciaRegistro': campo('sin_registro_declarado', 'La página dice que la bóveda la opera Ember Protocol Inc., sociedad de Panamá, con la estrategia de Bitwise, y no menciona ninguna licencia ni supervisor de la bóveda.', 'bitwise-pplus'),
     'acceso': campo('confirmado_condicionado', 'Con cartera digital propia y USDC, solo para quien no sea persona estadounidense; la página no publica una lista de otros países excluidos.', 'bitwise-pplus'),
     'alertasCriticas': [alerta('riesgo_alto', 'Estrategia de crédito apalancada (hasta 5 veces): la propia página avisa del riesgo de perder parte o todo lo depositado. El 10 % es un objetivo variable, no garantizado.', 'bitwise-pplus'),
                         alerta('liquidez', 'Las retiradas tardan 4 días (7 si superan el 25 % de la bóveda) y se pagan al valor de ese día.', 'bitwise-pplus')]}},

  # 6 · Proveedor de oráculos y de salida inmediata para activos tokenizados (Settle, ya en mTBILL)
  {'slug': 'redstone', 'nombre': 'RedStone',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'Más de 110 redes', 'web': U['redstone-web'],
               'aval': 'Su web dice tener la certificación ISO/IEC 27001:2022; no menciona ninguna licencia financiera. Es infraestructura de datos y liquidación para emisores y aplicaciones, no un emisor de activos.',
               'nota': 'Da precios en cadena (oráculos) y, con Settle, una salida inmediata para tokens de activos reales. Desde el 01/12/2026 quien tenga mTBILL de Midas puede venderlo en una sola transacción en Ethereum con Settle, sin KYC pero no si es persona estadounidense.'},
   'fuentes': [fuente('redstone-web', 'empresa', 'RedStone'),
               fuente('redstone-mtbill', 'empresa', 'RedStone · Settle para el reembolso inmediato de mTBILL de Midas')],
   'comprobaciones': {'redstone-web': ['RedStone powers 24/7 oracle data, risk intelligence, and instant liquidity for tokenized real-world assets', 'ISO/IEC 27001:2022', '1,300\\+', '110\\+ networks'],
                      'redstone-mtbill': ['Midas has added RedStone Settle as an instant redemption option for mTBILL', 'No KYC is needed to sell mTBILL on Settle',
                                          'Settle is not available to US persons', 'DECEMBER 1, 2026', 'single onchain transaction']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web dice dar datos en cadena para más de 1.300 activos en más de 110 redes; Midas añadió su servicio Settle como vía de reembolso inmediato de mTBILL.', 'redstone-web', 'redstone-mtbill'),
     'licenciaRegistro': campo('no_aplica_plataforma', 'Es un proveedor de tecnología (oráculos y liquidez) para emisores y aplicaciones; su web no dice tener licencia financiera.', 'redstone-web'),
     'acceso': campo('no_aplica_plataforma', 'No vende activos: lo usan los emisores y aplicaciones. Settle, en mTBILL, no admite a personas estadounidenses.', 'redstone-mtbill'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No es un emisor ni un producto de inversión. La salida inmediata de Settle depende de un fondo de liquidez aparte: no es una garantía de reembolso ilimitado.', 'redstone-mtbill')]}},

  # 7 · España · infraestructura de tokenización para emisores (Barcelona)
  {'slug': 'brickken', 'nombre': 'Brickken',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'espana', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['brickken-web'],
               'aval': 'Brickken Solutions S.L. firma la web. Ofrece software de tokenización para emisores y no dice tener licencia financiera propia; menciona el banco de pruebas europeo de blockchain (EU Blockchain Sandbox).',
               'nota': 'Empresa española que vende a emisores la tecnología para tokenizar y gestionar activos (acciones, fondos, bonos, inmuebles) con KYC/KYB integrado. Dice tener más de 150 clientes y más de 660 millones de dólares tokenizados, y publica una lista de tokenizaciones en marcha de sus clientes.'},
   'fuentes': [fuente('brickken-web', 'empresa', 'Brickken'),
               fuente('brickken-live', 'empresa', 'Brickken · Tokenizaciones en marcha')],
   'comprobaciones': {'brickken-web': ['The Institutional Tokenization Infrastructure for Digital Assets', '\\+150', '\\+\\$660M', 'BRICKKEN Solutions S\\.L\\.', 'EU Blockchain Sandbox'],
                      'brickken-live': ['Brickken']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece emisión, portal de inversores y gestión de activos tokenizados para empresas, y dice tener más de 150 clientes y más de 660 millones de dólares tokenizados.', 'brickken-web'),
     'licenciaRegistro': campo('no_aplica_plataforma', 'Brickken Solutions S.L. es proveedor de tecnología para emisores; su web no dice tener licencia financiera propia.', 'brickken-web'),
     'acceso': campo('no_aplica_plataforma', 'Vende a empresas emisoras; cada emisión de sus clientes tiene sus propias condiciones, que Brickken no garantiza.', 'brickken-web', 'brickken-live'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es tecnología para emisores: que un proyecto aparezca en su lista no significa que esté abierto ni que lo haya revisado un supervisor.', 'brickken-live')]}},

  # 8 · España · software para emitir valores tokenizados con una ERIR (Ursus-3 Capital)
  {'slug': 'hokenfi', 'nombre': 'HokenFi',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'espana', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'Ethereum, Polygon', 'web': U['hokenfi-web'],
               'aval': 'HokenFi es un software de Unknown Gravity. Dice que no presta servicios de inversión, no coloca inversores ni custodia fondos y que no es CASP, ESI, ERIR ni plataforma de financiación participativa: las funciones reguladas las hacen entidades autorizadas.',
               'nota': 'Software español para que una sociedad emita acciones, bonos o pagarés tokenizados con una ERIR (está integrado con Ursus-3 Capital), con verificación de inversores, firma y pago en una sola cuenta. Publica la cuenta de emisiones tokenizadas inscritas en la CNMV: 26 por unos 94 millones de euros desde febrero de 2025.'},
   'fuentes': [fuente('hokenfi-web', 'empresa', 'HokenFi')],
   'comprobaciones': {'hokenfi-web': ['Instrumentos financieros, ahora tokenizados', 'Integración con la ERIR Ursus-3 Capital', 'Ethereum y Polygon',
                                      'HokenFi es un software de Unknown Gravity', 'no es CASP, ESI, EAF, ERIR, entidad de crédito ni plataforma de financiación participativa',
                                      'por unos 94 M€', '26 emisiones']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece a empresas emitir acciones, deuda, convertibles o préstamos participativos tokenizados, integrado con la ERIR Ursus-3 Capital, en Ethereum y Polygon.', 'hokenfi-web'),
     'licenciaRegistro': campo('no_aplica_plataforma', 'Dice ser solo software (de Unknown Gravity) y no una entidad regulada: las funciones reguladas las ejercen la ERIR y, cuando la ley lo exige, una ESI.', 'hokenfi-web'),
     'acceso': campo('no_aplica_plataforma', 'Es para empresas que quieren financiarse; no busca ni coloca inversores.', 'hokenfi-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'Es software para emisores, no un sitio donde invertir: no tiene ofertas abiertas.', 'hokenfi-web')]}},

  # 9 · Brasil · debentures tokenizadas respaldadas por cobros de empresas (TIDC)
  {'slug': 'tokenone', 'nombre': 'TokenOne',
   'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'latinoamerica', 'actor': 'Marketplace', 'acceso': 'Acreditado', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['tokenone-web'],
               'aval': 'Su web dice que TokenOne Ltda distribuye las ofertas como plataforma autorizada por la CVM (acto n.º 24.785/2026) y que las debentures las emite TokenOne Securitizadora S.A.; no lo hemos comprobado en el registro de la CVM.',
               'nota': 'Plataforma brasileña de debentures tokenizadas respaldadas por facturas y duplicatas de empresas, con la cartera y los documentos visibles antes de invertir; se paga por Pix. Dice haber tokenizado más de 75 millones de reales para 56 inversores cualificados, fondos y family offices. Cada oferta fija quién puede invertir y el mínimo; no tiene la garantía del FGC.'},
   'fuentes': [fuente('tokenone-web', 'empresa', 'TokenOne')],
   'comprobaciones': {'tokenone-web': ['Ofertas distribuídas pela TokenOne Ltda, plataforma autorizada pela CVM \\(Ato nº 24\\.785/2026\\)',
                                       'Debêntures emitidas pela TokenOne Securitizadora S\\.A\\.', 'não conta com a garantia do FGC', 'R\\$ 75 mi\\+', 'investidores qualificados',
                                       'Cada oferta define quem pode investir, o valor mínimo e os riscos']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web invita a invertir en debentures respaldadas por cobros de empresas brasileñas y dice haber tokenizado más de 75 millones de reales; no muestra ofertas abiertas sin cuenta.', 'tokenone-web'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice que TokenOne Ltda es plataforma autorizada por la CVM (acto n.º 24.785/2026); no lo hemos comprobado en el registro de la CVM.', 'tokenone-web'),
     'acceso': campo('no_verificable', 'Cada oferta define quién puede invertir y el mínimo; la web está en portugués, en reales y con pago por Pix, y no dice si admite residentes fuera de Brasil.', 'tokenone-web'),
     'alertasCriticas': [alerta('riesgo_alto', 'Son créditos a empresas: se puede perder lo invertido y no hay garantía del FGC brasileño.', 'tokenone-web'),
                         alerta('fuera_ue', 'Producto brasileño en reales, sin folleto europeo ni supervisión de la CNMV.', 'tokenone-web')]}},
]

TEXTOS_EN = {}

# Inglés de los textos nuevos, en el orden: aval, nota, estado operativo, licencia o registro, acceso y alertas.
EN = {
  'alpaca': [
    'Alpaca Securities LLC («Alpaca Clearing», New York) is a broker-dealer registered with the SEC since 26/03/2018 and a FINRA member (CRD 288202). On 02/12/2026 it announced that FINRA allows it to hold and clear securities in token form.',
    'US broker that provides other companies, through an API, with custody, clearing and settlement of shares. It says it holds the shares backing more than 90% of tokenised stocks (from issuers such as Ondo, xStocks or Binance) and that its conversion network passed 10 billion dollars of issuance and redemptions in November 2026.',
    'It announced on 02/12/2026 that FINRA approved its application to hold, clear and trade securities in token form, and that it already holds the shares backing more than 90% of tokenised stocks.',
    'FINRA BrokerCheck: Alpaca Securities LLC, CRD 288202 and SEC 8-69928, a broker-dealer regulated by FINRA, with its SEC registration approved on 26/03/2018.',
    'It works mainly for other companies (more than 300 brokers, it says); tokenised stocks will reach their clients through them and under each country\'s rules.',
    'It is infrastructure for brokers and issuers: the FINRA announcement is not a new product for individuals and does not say when or where it will be available.',
    'It warns that tokenisation services may have geographic restrictions depending on each country\'s regulation.'],
  'sharegain': [
    'Sharegain Ltd (London) says it is authorised by the UK FCA (no. 730395); its subsidiary Sharegain Securities Inc. is listed by FINRA as a broker-dealer (CRD 318555), with its SEC registration approved on 14/02/2023.',
    'It gives brokers, banks and wealth managers a turnkey securities lending service for those firms\' clients. On 02/12/2026 it announced with Digital Asset that it is bringing it to tokenised securities and is already live on the Canton Network. Its website is only for institutions and intermediaries.',
    'Its website offers securities lending programmes to asset managers, advisers, online brokers and private banks; on 02/12/2026 it announced with Digital Asset that it is already live on Canton to bring them to tokenised securities.',
    'FINRA BrokerCheck: Sharegain Securities Inc., CRD 318555 and SEC 8-70867, regulated by FINRA, with its SEC registration approved on 14/02/2023. Its website also says Sharegain Ltd is authorised by the FCA (no. 730395); we have not seen that in the FCA register, which could not be read.',
    'Institutions only: its website is aimed exclusively at institutional investors and financial intermediaries; an individual could only reach it through their broker or bank.',
    'It does not sell to individuals. Lending your securities, through your broker, has its own risks (counterparty and collateral).'],
  'stokr': [
    'STOKR S.A. (Luxembourg, trade register B226662) says it is authorised as a crypto-asset service provider (CASP) and payment institution, registered with the CSSF. It warns that it does not issue, offer or place financial instruments: third-party issuers offer them.',
    'It lists digital securities from third-party issuers on Bitcoin\'s Liquid network: notes linked to bitcoin mining, notes linked to listed shares (such as Metaplanet) and funds. It says it has tokenised 2.1 billion dollars and paid out 321 million since 2018. Qualified investors only.',
    'Its catalogue says it has 9 active issues (structured notes, share-linked notes and funds), such as the PKH Mining Note 2 mining note or the one linked to Metaplanet.',
    'Its website says STOKR S.A. is authorised as a CASP and payment institution and registered with Luxembourg\'s CSSF; we have not checked it in the CSSF register. It warns that it does not place financial instruments and that issuers may not be regulated.',
    'Its catalogue says the securities are available to qualified investors; each issue has its own documents and terms.',
    'Qualified investors only: it is not for ordinary savers.',
    'STOKR warns that these are high-risk investments: you can lose everything and the securities may be illiquid. Mining notes depend on the price of bitcoin.'],
  'plume': [
    'Plume Foundation SEZC (Cayman Islands) signs the website; it is developed by Kimber Labs. Its vaults warn that their crypto-assets are not registered with the SEC and are not sold in the US or to US persons.',
    'Blockchain network and vaults that give stablecoin depositors exposure to real-world assets: private credit, US Treasury bills, CLOs or reinsurance. On 03/12/2026 its vaults held 262 million dollars; since 30/11 one (BlackOpal) is also offered in the RWA Earn section of Binance Wallet, with another to follow.',
    'Its vaults page shows 14, with 262 million dollars deposited on 03/12/2026 (the largest, BlackOpal LiquidStone II, of card receivables in Brazil; one marked as full). Since 30/11 BlackOpal is also offered in Binance Wallet, with FalconX Credit to follow.',
    'Its website is signed by Plume Foundation SEZC (Cayman Islands) and does not say it holds a financial licence; it warns that its crypto-assets are not registered with the SEC.',
    'You deposit with your own digital wallet and stablecoins; it is not sold in the US, to US persons or in other restricted countries the website lists separately. We have not checked whether Spain is on that list.',
    'These are on-chain vaults with credit, liquidity and smart contract risks; the yield they advertise is variable and the leverage option («Loop») multiplies losses.',
    'Cayman Islands entity: no European prospectus and no CNMV supervision.'],
  'bitwise-onchain': [
    'The PPLUS vault is operated by Ember Protocol Inc., a Panamanian company, and Bitwise designs the strategy; the page mentions no financial licence for the vault. It is not available to US persons.',
    'Bitwise\'s on-chain vaults page. Its PPLUS vault invests in tokenised real-world assets (Huma PST, sUSDai, Hastra PRIME) with up to 5x leverage; on 03/12/2026 it held 36.4 million USDC. Withdrawals take 4 to 7 days and it charges 15% of the yield and 0.10% on withdrawal.',
    'The PPLUS vault accepts USDC deposits on Ethereum and Sui: 36.4 million dollars on 03/12/2026, with a capacity of about 100 million; launched on 22/09/2026.',
    'The page says the vault is operated by Ember Protocol Inc., a Panamanian company, with Bitwise\'s strategy, and mentions no licence or supervisor for the vault.',
    'With your own digital wallet and USDC, only for non-US persons; the page publishes no list of other excluded countries.',
    'Leveraged credit strategy (up to 5x): the page itself warns of the risk of losing part or all of the deposit. The 10% is a variable target, not guaranteed.',
    'Withdrawals take 4 days (7 if they exceed 25% of the vault) and are paid at that day\'s value.'],
  'redstone': [
    'Its website says it holds ISO/IEC 27001:2022 certification; it mentions no financial licence. It is data and settlement infrastructure for issuers and applications, not an asset issuer.',
    'It provides on-chain prices (oracles) and, with Settle, an instant exit for real-world asset tokens. Since 01/12/2026 holders of Midas\'s mTBILL can sell it in a single transaction on Ethereum with Settle, without KYC but not if they are US persons.',
    'Its website says it provides on-chain data for more than 1,300 assets on more than 110 networks; Midas added its Settle service as an instant redemption route for mTBILL.',
    'It is a technology provider (oracles and liquidity) for issuers and applications; its website does not say it holds a financial licence.',
    'It does not sell assets: issuers and applications use it. Settle, for mTBILL, does not accept US persons.',
    'It is not an issuer or an investment product. Settle\'s instant exit depends on a separate liquidity pool: it is not a guarantee of unlimited redemption.'],
  'brickken': [
    'Brickken Solutions S.L. signs the website. It offers tokenisation software for issuers and does not say it holds its own financial licence; it mentions the European blockchain sandbox (EU Blockchain Sandbox).',
    'Spanish company that sells issuers the technology to tokenise and manage assets (shares, funds, bonds, real estate) with built-in KYC/KYB. It says it has more than 150 clients and more than 660 million dollars tokenised, and publishes a list of its clients\' live tokenisations.',
    'Its website offers issuance, an investor portal and tokenised asset management for companies, and says it has more than 150 clients and more than 660 million dollars tokenised.',
    'Brickken Solutions S.L. is a technology provider for issuers; its website does not say it holds its own financial licence.',
    'It sells to issuing companies; each of its clients\' issues has its own terms, which Brickken does not guarantee.',
    'It is technology for issuers: a project appearing on its list does not mean it is open or that a supervisor has reviewed it.'],
  'hokenfi': [
    'HokenFi is software from Unknown Gravity. It says it does not provide investment services, does not place investors or hold funds, and is not a CASP, investment firm, ERIR or crowdfunding platform: regulated functions are carried out by authorised entities.',
    'Spanish software for a company to issue tokenised shares, bonds or commercial paper with an ERIR (it is integrated with Ursus-3 Capital), with investor verification, signing and payment in a single account. It publishes the count of tokenised issues registered with the CNMV: 26 for about 94 million euros since February 2025.',
    'Its website offers companies to issue tokenised shares, debt, convertibles or participating loans, integrated with the ERIR Ursus-3 Capital, on Ethereum and Polygon.',
    'It says it is only software (from Unknown Gravity) and not a regulated entity: regulated functions are carried out by the ERIR and, where the law requires it, an investment firm.',
    'It is for companies that want to raise funds; it does not seek or place investors.',
    'It is software for issuers, not a place to invest: it has no open offers.'],
  'tokenone': [
    'Its website says TokenOne Ltda distributes the offers as a platform authorised by the CVM (act no. 24.785/2026) and that the debentures are issued by TokenOne Securitizadora S.A.; we have not checked it in the CVM register.',
    'Brazilian platform for tokenised debentures backed by companies\' invoices and trade bills, with the portfolio and documents visible before investing; payment is by Pix. It says it has tokenised more than 75 million reais for 56 qualified investors, funds and family offices. Each offer sets who can invest and the minimum; it is not covered by the FGC guarantee.',
    'Its website invites you to invest in debentures backed by Brazilian companies\' receivables and says it has tokenised more than 75 million reais; it shows no open offers without an account.',
    'Its website says TokenOne Ltda is a platform authorised by the CVM (act no. 24.785/2026); we have not checked it in the CVM register.',
    'Each offer defines who can invest and the minimum; the website is in Portuguese, in reais and with Pix payment, and does not say whether it accepts residents outside Brazil.',
    'These are loans to companies: you can lose what you invest and there is no Brazilian FGC guarantee.',
    'Brazilian product in reais, with no European prospectus and no CNMV supervision.'],
}
for _p in PLATAFORMAS:
    _r, _pub = _p['radar'], _p['publica']
    _es = [_pub['aval'], _pub['nota'], _r['estadoOperativo']['detalle'], _r['licenciaRegistro']['detalle'], _r['acceso']['detalle']] + [a['detalle'] for a in _r['alertasCriticas']]
    assert len(_es) == len(EN[_p['slug']]), _p['slug']
    TEXTOS_EN.update(zip(_es, EN[_p['slug']]))
CAMBIOS_RADAR = {}
DESCARTES = {
    'uphold-dlt-finance': 'Sin alta: la compra de DLT Finance solo consta en prensa; la web de DLT Finance leída hoy no la menciona.',
    'credix': 'Sin alta: su web describe hoy crédito comercial B2B en Brasil (FIDC), sin activos tokenizados para inversores.',
    'gbx, tytl, sinq, black-ant, kabal, bosko, tendencia-total, mercado-bitcoin, binance, hkex, nri': 'Vigilancia: acceso institucional, acreditado o sin oferta abierta comprobada, web que bloquea, o ya cubiertos como noticia.',
}

if __name__ == '__main__': comprobar_grupo(globals())
