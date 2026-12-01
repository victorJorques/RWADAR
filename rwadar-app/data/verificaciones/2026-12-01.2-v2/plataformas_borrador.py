# Entrega 2026-12-01.2 · BORRADOR de plataformas nuevas para el radar, a partir de las pistas de la investigación de Víctor,
# cada dato leído el 01/12/2026 como visitante (sin sesión, Chromium con su agente propio) con leer.mjs y
# RWADAR_LECT=fuentes/lecturas-plataformas.json. Las copias están en fuentes/<id>.txt con su SHA-256; en las que tenían
# nombres o contactos de personas físicas se retiraron y se recalculó el SHA-256 (lo dice la `nota` de cada lectura).
#
# Uso (desde otro script):
#   import importlib.util; spec = importlib.util.spec_from_file_location('pb', '<ruta>/plataformas_borrador.py')
#   pb = importlib.util.module_from_spec(spec); spec.loader.exec_module(pb); pb.PLATAFORMAS, pb.DESCARTES, pb.U
# Comprobación rápida (regex de `comprobaciones` y fuentes citadas en el radar):
#   python3 rwadar-app/data/verificaciones/2026-12-01.2-v2/plataformas_borrador.py
import json, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA, FES = '2026-12-01', '01/12/2026'
L = json.load(open(os.path.join(AQUI, 'fuentes/lecturas-plataformas.json'), encoding='utf-8'))
U = {k: v['url'] for k, v in L.items()}
FUERA_UE = 'No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.'

def fuente(fid, tipo, titulo):
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': U[fid], 'primaria': True, 'consultadaEl': FECHA}
def campo(estado, detalle, *fids): return {'estado': estado, 'detalle': detalle, 'fuentes': list(fids)}
def alerta(codigo, detalle, *fids): return {'codigo': codigo, 'detalle': detalle, 'fuentes': list(fids)}

# ------------------------------------------------------------------ plataformas nuevas
PLATAFORMAS = [
  # 1 · España · agencia de valores y registro ERIR, sin ofertas abiertas todavía
  {'slug': 'token-city', 'nombre': 'Token City Exchange',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'espana', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Medio',
               'cadenas': 'No la publica', 'web': U['token-city-exchange'],
               'aval': 'Token City European Exchange, A.V., S.A. es agencia de valores inscrita en la CNMV con el n.º 334 desde el 06/02/2026, y la CNMV la tiene también como entidad que lleva el registro de valores tokenizados (ERIR).',
               'nota': 'Agencia de valores de Madrid para emitir, registrar, colocar y, más adelante, negociar valores tokenizados. Hoy no tiene ninguna oferta abierta: la primera que anuncia, sobre un complejo de apartamentos para mayores en La Moraleja, figura «En estudio».'},
   'fuentes': [fuente('token-city-cnmv-esi', 'regulador', 'CNMV · Empresas de servicios de inversión · Token City European Exchange, A.V., S.A.'),
               fuente('token-city-cnmv-erir', 'regulador', 'CNMV · Entidad responsable del registro de valores basados en TRD (ERIR) · Token City European Exchange'),
               fuente('token-city-exchange', 'empresa', 'Token City Exchange')],
   'comprobaciones': {'token-city-cnmv-esi': ['TOKEN CITY EUROPEAN EXCHANGE A\\.V\\., S\\.A\\.', 'Sociedades y Agencias de Valores', '334 06/02/2026', 'Fondo de Garantía de Inversiones \\(FOGAIN\\)'],
                      'token-city-cnmv-erir': ['Emisiones inscritas de TOKEN CITY EUROPEAN EXCHANGE A\\.V\\., S\\.A\\.', 'SERIES A GRUPO UAE', 'por importe de 60\\.000 euros', '06/11/2026',
                                               'no implica que la CNMV haya validado las condiciones de la emisión'],
                      'token-city-exchange': ['Agencia de Valores inscrita en el registro oficial de la CNMV \\(Nº 334\\)', 'Institucionales y minoristas', 'CANDO1', 'En estudio',
                                              'Inversión mínima 1\\.000 €', 'PRÓXIMAMENTE Mercado secundario', 'conforme a normativa MiFID']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web no tiene hoy ninguna oferta abierta: la única que anuncia, CANDO1 (un complejo de apartamentos para mayores en La Moraleja, desde 1.000 €), figura «En estudio», y el mercado secundario, «Próximamente». En la CNMV lleva el registro de una emisión: acciones de Series A Grupo UAE por 60.000 €, inscrita el 06/11/2026.', 'token-city-exchange', 'token-city-cnmv-erir'),
     'licenciaRegistro': campo('confirmada_regulador', 'La CNMV inscribe a Token City European Exchange, A.V., S.A. como agencia de valores n.º 334 desde el 06/02/2026, adherida al FOGAIN, y como entidad responsable del registro de valores tokenizados (ERIR).', 'token-city-cnmv-esi', 'token-city-cnmv-erir'),
     'acceso': campo('confirmado_condicionado', 'Dice atender a inversores institucionales y minoristas, que se registran en su web y cursan sus órdenes conforme a MiFID; hoy no hay ninguna emisión en la que invertir.', 'token-city-exchange'),
     'alertasCriticas': [alerta('lanzamiento', 'Aún no hay ofertas abiertas ni mercado secundario: la primera emisión que anuncia figura «En estudio».', 'token-city-exchange'),
                         alerta('registro_no_es_aval', 'La CNMV advierte de que inscribir una emisión en su registro no supone validar sus condiciones ni la información del emisor.', 'token-city-cnmv-erir')]}},

  # 2 · Japón · infraestructura de valores tokenizados
  {'slug': 'progmat', 'nombre': 'Progmat',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['progmat-web'],
               'aval': 'Progmat, Inc. (Tokio, fundada el 02/10/2023) da la plataforma tecnológica; su web no declara licencia financiera propia ni vende valores a particulares.',
               'nota': 'Plataforma japonesa para emitir y gestionar valores tokenizados (security tokens) y otros activos digitales. Según su web, en ella se han emitido 51 de los 106 valores tokenizados de Japón, con más de 603.800 millones de yenes en gestión.'},
   'fuentes': [fuente('progmat-web', 'empresa', 'Progmat · Plataforma de activos digitales'),
               fuente('progmat-concept', 'empresa', 'Progmat · Concept (cifras de valores tokenizados)'),
               fuente('progmat-about', 'empresa', 'Progmat · About Us')],
   'comprobaciones': {'progmat-web': ['Progmat デジタルアセットプラットフォーム', '参加企業 368', 'DCC入会申し込み'],
                      'progmat-concept': ['国内全体とProgmat上で発行したSTの件数 \\(全体\\) 106 件 \\(Progmat\\) 51 件', '\\(全体\\) 9,805 億円超 \\(Progmat\\) 6,038 億円超',
                                          '公開済/発行予定の公募案件も含む'],
                      'progmat-about': ['Company Name Progmat Inc\\.', 'Date of Establishment 2023\\.10\\.2', 'Chiyoda City, Tokyo, Japan']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web cuenta 51 de los 106 valores tokenizados emitidos en Japón (incluidos los ya anunciados) y más de 603.800 millones de yenes en gestión en su plataforma, y un consorcio del sector con 368 empresas.', 'progmat-concept', 'progmat-web'),
     'licenciaRegistro': campo('sin_registro_declarado', 'Progmat, Inc. (Tokio) se presenta como plataforma tecnológica y su web no declara licencia financiera propia.', 'progmat-about', 'progmat-web'),
     'acceso': campo('no_aplica_plataforma', 'Trabaja con empresas, que se adhieren a su consorcio con una solicitud; no ofrece inversión a particulares.', 'progmat-web'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende a particulares: es la infraestructura sobre la que otras entidades emiten valores tokenizados en Japón.', 'progmat-concept')]}},

  # 3 · Dubái (y Catar en laboratorio) · inmuebles tokenizados
  {'slug': 'tribe', 'nombre': 'Tribe',
   'publica': {'categoria_slug': 'inmobiliario', 'region_slug': 'oriente-medio', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'XRP Ledger', 'web': U['tribe-web'],
               'aval': 'Tribe Tokenisation FZE tiene licencia activa de VARA (Dubái), VL/26/06/002 desde el 22/06/2026, para intermediación, con permiso para atender a minoristas, cualificados e institucionales.',
               'nota': 'Plataforma de Dubái para invertir en fracciones tokenizadas de inmuebles de Dubái y de otros países, con renta mensual y un mercado secundario propio entre inversores. En Catar está en el laboratorio de activos digitales del QFC y solo tiene lista de espera.'},
   'fuentes': [fuente('tribe-vara', 'regulador', 'VARA · Registro público · Tribe Tokenisation FZE'),
               fuente('tribe-web', 'empresa', 'Tribe'),
               fuente('tribe-qatar', 'empresa', 'Tribe · Tribe Qatar'),
               fuente('tribe-qfc-dal', 'regulador', 'QFC · Digital Assets Lab · Participantes')],
   'comprobaciones': {'tribe-vara': ['VL/26/06/002', 'Broker-Dealer Services', 'Licence Issued: 2026/06/22', 'Permitted to serve Institutional Investors, Qualified Investors and Retail Investors', 'Status: Active'],
                      'tribe-web': ['licensed by VARA, through which investors hold tokenised real estate in Dubai, the UAE and beyond', 'List your tokens on our secondary marketplace',
                                    'A sale depends on there being a buyer', 'Net rental income is paid to your wallet every month', 'On the XRP Ledger', 'Segregated with Zand Bank', 'can be from as little as AED 2,000', 'Get Verified'],
                      'tribe-qatar': ['Join the Waitlist', 'actively working with relevant regulatory sandboxes to pilot tokenised fractional property ownership', 'First Listings Go Live'],
                      'tribe-qfc-dal': ['Tribe RWA Technologies LLC is a Qatar Financial Centre-incorporated technology company']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web vende fracciones tokenizadas de inmuebles, con renta neta mensual y reventa en su mercado secundario si hay comprador; la titularidad se anota en el XRP Ledger y el dinero de los clientes está separado en Zand Bank.', 'tribe-web'),
     'licenciaRegistro': campo('confirmada_regulador', 'El registro público de VARA da a Tribe Tokenisation FZE licencia activa VL/26/06/002, del 22/06/2026, para intermediación (broker-dealer).', 'tribe-vara', 'tribe-web'),
     'acceso': campo('confirmado_condicionado', 'VARA le permite atender a minoristas, cualificados e institucionales, que se verifican en su app; su web no dice desde qué países se admite y da un mínimo según el inmueble, desde 2.000 AED.', 'tribe-vara', 'tribe-web'),
     'alertasCriticas': [alerta('sandbox', 'En Catar aún no opera: Tribe RWA Technologies está en el laboratorio de activos digitales del QFC y su web solo ofrece lista de espera. Un laboratorio no es una licencia.', 'tribe-qatar', 'tribe-qfc-dal'),
                         alerta('fuera_ue', 'Plataforma de Dubái. ' + FUERA_UE, 'tribe-vara')]}},

  # 4 · Singapur · red de distribución de fondos tokenizados para intermediarios
  {'slug': 'synthesys', 'nombre': 'Synthesys',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['synthesys-web'],
               'aval': 'Empresa de tecnología que dice no ofrecer, vender ni distribuir valores, y no publica su razón social. Los fondos los ofrecen intermediarios con licencia propia, como Pinetree Securities en Singapur.',
               'nota': 'Red que conecta fondos tokenizados con bancos, brókeres y fintechs con una sola integración; dice tener más de 80 fondos. En noviembre sumó tres de WisdomTree, que en Singapur ofrece Pinetree Securities a ciertos clientes institucionales.'},
   'fuentes': [fuente('synthesys-web', 'empresa', 'Synthesys'),
               fuente('synthesys-wisdomtree', 'empresa', 'Synthesys · Nota sobre los fondos tokenizados de WisdomTree en Singapur (PR Newswire)')],
   'comprobaciones': {'synthesys-web': ['Financial Market Infrastructure For the Tokenized Economy', '80\\+ Tokenized Funds', 'Synthesys is a technology provider'],
                      'synthesys-wisdomtree': ['Synthesys does not offer, sell or distribute securities', 'available exclusively to regulated intermediaries',
                                               'Pinetree Securities, who will promote the WisdomTree tokenized funds to certain eligible institutional clients in Singapore',
                                               'Pinetree Securities Pte\\. Ltd\\., the holder of a Capital Markets Services License', 'Nov 17, 2026']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece a bancos, brókeres y fintechs una sola conexión para suscribir fondos tokenizados y dice tener más de 80; el 17/11/2026 anunció tres fondos de WisdomTree registrados en Singapur.', 'synthesys-web', 'synthesys-wisdomtree'),
     'licenciaRegistro': campo('no_aplica_plataforma', 'Dice ser un proveedor de tecnología que no ofrece, vende ni distribuye valores: lo hacen intermediarios con su propia licencia, como Pinetree Securities (licencia de servicios de mercados de capitales de la MAS, según la nota; no lo hemos comprobado en la MAS).', 'synthesys-wisdomtree', 'synthesys-web'),
     'acceso': campo('no_aplica_plataforma', 'Solo trabaja con intermediarios regulados y, a través de ellos, con inversores elegibles; los fondos de WisdomTree se ofrecen en Singapur a ciertos clientes institucionales.', 'synthesys-wisdomtree'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende a particulares: conecta fondos tokenizados con bancos, brókeres y otros intermediarios.', 'synthesys-wisdomtree'),
                         alerta('licencia_de_tercero', 'La licencia que cita es de Pinetree Securities, no de Synthesys, que no publica su razón social.', 'synthesys-wisdomtree')]}},

  # 5 · EE. UU./Caimán · oro tokenizado con reparto por préstamo del oro
  {'slug': 'streamex', 'nombre': 'Streamex',
   'publica': {'categoria_slug': 'materias-primas', 'region_slug': 'ee-uu', 'actor': 'Emisor', 'acceso': 'Acreditado', 'ticket': 'Alto',
               'cadenas': 'No la publica', 'web': U['streamex-gldy'],
               'aval': 'El token GLDY no está registrado como valor y se ofrece solo a inversores acreditados (exención 506(c) de la Regulación D de EE. UU.). Su emisor, Streamex, Ltd. (Islas Caimán), aún no está registrado en la CIMA.',
               'nota': 'Token de oro: cada GLDY representa una onza troy de oro y reparte en más GLDY lo que se obtenga prestando ese oro, sin garantía. Dice gestionar más de 13 millones de dólares; en EE. UU. también se puede tener en un plan de jubilación IRA con Equity Trust.'},
   'fuentes': [fuente('streamex-gldy', 'empresa', 'Streamex · GLDY'),
               fuente('streamex-web', 'documento_legal', 'Streamex · Aviso legal de GLDY (pie de la web)'),
               fuente('streamex-equitytrust', 'empresa', 'Streamex · GLDY con Equity Trust (IRA)')],
   'comprobaciones': {'streamex-gldy': ['Each GLDY represents one fine troy ounce of investment-grade bullion', 'GLDY gives accredited investors exposure', 'distributed as additional GLDY'],
                      'streamex-web': ['in reliance on Rule 506\\(c\\) of Regulation D', 'non.U\\.S\\. persons\\) will be required to satisfy accredited.investor verification',
                                       'GLDY is expected to be issued by Streamex, Ltd\\., a Cayman Islands exempt company', 'the SPV is not registered with CIMA and no approval has been granted',
                                       'will be "restricted securities"', 'any stated or displayed yield or APY is variable and not guaranteed'],
                      'streamex-equitytrust': ['Total AUM \\$13M\\+', 'Invest in GLDY with a self-directed IRA from Equity Trust', 'secondary market trading are not supported for IRA investors']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web invita a comprar GLDY, un token respaldado por oro que reparte en más GLDY lo que se obtenga prestando ese oro, y dice gestionar más de 13 millones de dólares; su aviso legal aún habla de una oferta futura. También se compra desde un plan IRA de EE. UU. con Equity Trust.', 'streamex-gldy', 'streamex-equitytrust', 'streamex-web'),
     'licenciaRegistro': campo('sin_registro_declarado', 'Su aviso legal dice que GLDY no está registrado como valor en EE. UU. ni en otro país, que se ofrecerá con la exención 506(c) solo a acreditados y que el emisor, Streamex, Ltd. (Islas Caimán), aún no está registrado en la CIMA.', 'streamex-web'),
     'acceso': campo('confirmado_condicionado', 'Solo inversores acreditados verificados, también los de fuera de EE. UU.; los tokens son valores restringidos y para revenderlos hay que cumplir una exención y estar en su lista blanca.', 'streamex-web', 'streamex-gldy'),
     'alertasCriticas': [alerta('no_minorista', 'No es para particulares: solo inversores acreditados verificados.', 'streamex-web'),
                         alerta('oro_tokenizado', 'Que esté respaldado por oro no significa que no tenga riesgo: el reparto depende de cuánto oro se preste y no está garantizado.', 'streamex-web'),
                         alerta('fuera_ue', 'Oferta privada de EE. UU. con emisor en las Islas Caimán. ' + FUERA_UE, 'streamex-web')]}},

  # 6 · EE. UU. · depositario central: servicio de tokenización
  {'slug': 'dtcc', 'nombre': 'DTCC',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
               'cadenas': 'Canton Network y una red Besu privada', 'web': U['dtcc-golive'],
               'aval': 'Depositario central de valores de EE. UU. (DTC, filial de DTCC). Según DTCC, la SEC le dio en diciembre de 2025 una carta de no acción para tokenizar valores del Russell 1000, ETF de grandes índices y deuda del Tesoro; no lo hemos comprobado en la SEC.',
               'nota': 'Servicio de tokenización del depositario central de valores de EE. UU., en marcha desde el 28/10/2026: crea versiones en token de valores que custodia DTC y las entrega en carteras digitales de sus participantes. Prevé llegar a Solana en la segunda mitad de 2027.'},
   'fuentes': [fuente('dtcc-golive', 'empresa', 'DTCC · DTCC Tokenization Service Goes Live'),
               fuente('dtcc-solana', 'empresa', 'DTCC · DTCC Tokenization Service to Connect with Solana')],
   'comprobaciones': {'dtcc-golive': ['today launched the DTCC Tokenization Service \\(DTS\\)', '20 DTC Participants \\(clients\\) have signed agreements to access DTS',
                                      'currently integrated with the Canton Network and DTCC.s private Besu network',
                                      'received a No-Action Letter from the U\\.S\\. Securities and Exchange Commission authorizing it to tokenize Russell 1000 constituents'],
                      'dtcc-solana': ['DTC-tokenized assets expected to be available on Solana in the second half of 2027', 'DTS launched on Oct\\. 28']},
   'radar': {
     'estadoOperativo': campo('observada', 'DTCC puso en marcha su servicio de tokenización el 28/10/2026, conectado a Canton Network y a su red Besu privada; 20 participantes de DTC han firmado para usarlo y prevé añadir Solana en la segunda mitad de 2027.', 'dtcc-golive', 'dtcc-solana'),
     'licenciaRegistro': campo('no_verificable', 'DTCC dice que la SEC dio a DTC en diciembre de 2025 una carta de no acción para tokenizar valores del Russell 1000, ETF de grandes índices y deuda del Tesoro de EE. UU.; no lo hemos comprobado en la SEC.', 'dtcc-golive'),
     'acceso': campo('no_aplica_plataforma', 'Solo para participantes de DTC (bancos y brókeres) que firman el acuerdo del servicio; no es para particulares.', 'dtcc-golive'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No vende a particulares: es la infraestructura de custodia y liquidación que usan bancos y brókeres de EE. UU.', 'dtcc-golive')]}},

  # 7 · Singapur · plataforma de tokenización y rendimiento para acreditados
  {'slug': 'investax', 'nombre': 'InvestaX',
   'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Acreditado', 'ticket': 'Alto',
               'cadenas': 'No la publica', 'web': U['investax-web'],
               'aval': 'Según su web, IC SG Pte. Ltd. (InvestaX) tiene licencia de servicios de mercados de capitales de la MAS (CMS100635) y es mercado reconocido en Singapur; no lo hemos comprobado en el directorio de la MAS.',
               'nota': 'Plataforma de Singapur para tokenizar activos reales y dar acceso a fondos tokenizados (monetarios, letras del Tesoro de EE. UU., bonos de alto rendimiento) a inversores acreditados, institucionales y expertos, con mercado secundario entre ellos.'},
   'fuentes': [fuente('investax-web', 'empresa', 'InvestaX')],
   'comprobaciones': {'investax-web': ['operated by IC SG Pte\\. Ltd\\.', 'Capital Markets Services license No\\. CMS100635', 'licensed by the Authority as a recognised market operator',
                                       'designed for accredited, institutional and expert investors', 'does not accept users from the United States or sanctioned countries',
                                       'Franklin Templeton.s OnChain U\\.S\\. Dollar Short-Term Money Market Fund', 'Matrixdock STBT', 'The Organized Market allows investors to purchase securities from, and sell securities to other investors']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web ofrece «vaults» de rendimiento con fondos tokenizados (el monetario OnChain de Franklin Templeton, la letra del Tesoro tokenizada de Matrixdock y un token propio ligado a un ETF de bonos de alto rendimiento) y lista sus emisiones tokenizadas, cerradas y en curso.', 'investax-web'),
     'licenciaRegistro': campo('no_verificable', 'Su web dice que IC SG Pte. Ltd. tiene la licencia CMS100635 de la MAS para negociar valores y es mercado reconocido; el directorio de la MAS no se dejó filtrar hoy, así que no lo hemos comprobado.', 'investax-web'),
     'acceso': campo('confirmado_condicionado', 'Solo inversores acreditados, institucionales y expertos que pasan su verificación (KYC); no admite usuarios de EE. UU. ni de países sancionados.', 'investax-web'),
     'alertasCriticas': [alerta('solo_profesionales', 'No es para particulares: inversores acreditados, institucionales o expertos. ' + FUERA_UE, 'investax-web')]}},

  # 8 · España · agencia de valores que lleva el registro (ERIR) de valores tokenizados de otros emisores
  {'slug': 'ursus-3-capital', 'nombre': 'URSUS-3 Capital',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'espana', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['ursus-3-capital-cnmv-erir'],
               'aval': 'URSUS-3 Capital, A.V., S.A. es agencia de valores inscrita en la CNMV con el n.º 251 desde el 29/08/2013 y figura como entidad que lleva el registro de valores tokenizados (ERIR).',
               'nota': 'Agencia de valores de Madrid que la CNMV tiene como registro oficial de valores tokenizados: anota quién es titular de las emisiones de otras sociedades, sobre todo obligaciones de sociedades inmobiliarias. Su papel es llevar el registro, no vender las emisiones.'},
   'fuentes': [fuente('ursus-3-capital-cnmv-esi', 'regulador', 'CNMV · Empresas de servicios de inversión · URSUS-3 Capital, A.V., S.A.'),
               fuente('ursus-3-capital-cnmv-erir', 'regulador', 'CNMV · Entidad responsable del registro de valores basados en TRD (ERIR) · URSUS-3 Capital')],
   'comprobaciones': {'ursus-3-capital-cnmv-esi': ['URSUS-3 CAPITAL, A\\.V\\., S\\.A\\.', 'Sociedades y Agencias de Valores', '251 29/08/2013', 'Fondo de Garantía de Inversiones \\(FOGAIN\\)'],
                      'ursus-3-capital-cnmv-erir': ['Emisiones inscritas de URSUS-3 CAPITAL, A\\.V\\., S\\.A\\.', 'Página 1 de 3', '27/11/2026 TOKENKEY PROPERTIES, S\\.A\\.',
                                                    'con ISIN ES0306102007 e importe de 2\\.500\\.000 euros', 'no implica que la CNMV haya validado las condiciones de la emisión']},
   'radar': {
     'estadoOperativo': campo('observada', 'El registro de la CNMV le atribuye, en tres páginas, emisiones tokenizadas de varias sociedades; la última, del 27/11/2026, son obligaciones de Tokenkey Properties por 2.500.000 €.', 'ursus-3-capital-cnmv-erir'),
     'licenciaRegistro': campo('confirmada_regulador', 'La CNMV inscribe a URSUS-3 Capital, A.V., S.A. como agencia de valores n.º 251 desde el 29/08/2013, adherida al FOGAIN, y como entidad responsable del registro de valores tokenizados (ERIR).', 'ursus-3-capital-cnmv-esi', 'ursus-3-capital-cnmv-erir'),
     'acceso': campo('no_aplica_plataforma', 'Lleva el registro de titulares de emisiones de otras sociedades; quien quiera invertir en una de ellas lo hace por el canal de esa emisión.', 'ursus-3-capital-cnmv-erir'),
     'alertasCriticas': [alerta('infraestructura_b2b', 'No es una plataforma de inversión: lleva el registro de titulares de valores tokenizados que emiten otras sociedades.', 'ursus-3-capital-cnmv-erir'),
                         alerta('registro_no_es_aval', 'La CNMV advierte de que inscribir una emisión en su registro no supone validar sus condiciones ni la información del emisor.', 'ursus-3-capital-cnmv-erir')]}},
]

# Dato editorial sin fuente que lo fije (para que lo decida quien monte la entrega): el «ticket» de Tribe (Medio; su web no
# muestra el mínimo), de Streamex (Alto; solo acreditados, sin mínimo publicado) y de InvestaX (Alto; ídem).
TICKET_SIN_FUENTE = ['streamex', 'investax']  # Tribe: «from as little as AED 2,000» (Bajo)

# ------------------------------------------------------------------ descartes
DESCARTES = {
  'Barzah Capital': 'Solo un anuncio: el QFC la recibe en su Digital Assets Lab (19/10/2026) para desarrollar y probar un modelo de tokenización inmobiliaria; no tiene servicio ni producto en marcha.',
  'Apex Digital (Apex Group)': 'Solo un anuncio de entrada en el Digital Assets Lab del QFC (18/11/2026) para desarrollar casos de tokenización de fondos en Catar; no nombra una sociedad concreta ni un servicio abierto.',
  'Allfunds': 'La fuente de la pista (blog de Centrifuge) devuelve 403 (bloqueo de Cloudflare) y no se elude; la página de Allfunds Blockchain da 404 y la portada de Allfunds no describe ningún servicio tokenizado comprobable.',
  'Tangem': 'Es un monedero (hardware wallet) que da acceso a los tokens de Ondo Global Markets, ya en el radar con Ondo Finance; Tangem no los emite ni gestiona y no declara entidad ni licencia propia para ese servicio.',
  'Aviva Investors': 'La nota (26/10/2026) solo dice que la clase tokenizada del fondo monetario en libras es para «inversores elegibles con cartera digital», sin decir quiénes ni el mínimo; el registro de la FCA devuelve 403 y la página de liquidez da 404. Sin fuente de acceso ni de licencia comprobable.',
  'Progmat · informe mensual de noviembre': 'No entra como fuente: el enlace abre Speaker Deck sin el texto de las diapositivas. Progmat entra con su web.',
  'Token City (web corporativa)': 'tokencity.com devuelve 502 hoy; la plataforma entra con exchange.token-city.com y los registros de la CNMV.',
  'Binance, WisdomTree, GreatX (vía GlobeNewswire)': 'Solo fuentes bloqueadas (403/challenge): no se usan.',
}

# ------------------------------------------------------------------ comprobación
def _norm(t): return re.sub(r'\s+', ' ', t).strip().lower()

def comprobar():
    fallos, salida = [], []
    for p in PLATAFORMAS:
        ids = {f['id'] for f in p['fuentes']}
        for fid, pats in p['comprobaciones'].items():
            assert fid in ids, (p['slug'], 'comprobación de una fuente no listada', fid)
            texto = _norm(open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read())
            for pat in pats:
                ok = re.search(pat.lower(), texto) is not None
                salida.append(f"{'OK ' if ok else 'FALLA'} {p['slug']:16} {fid:28} {pat}")
                if not ok: fallos.append((p['slug'], fid, pat))
        citadas = set()
        for k in ('estadoOperativo', 'licenciaRegistro', 'acceso'): citadas |= set(p['radar'][k]['fuentes'])
        for a in p['radar']['alertasCriticas']: citadas |= set(a['fuentes'])
        for fid in sorted(citadas):
            ok = fid in ids
            salida.append(f"{'OK ' if ok else 'FALLA'} {p['slug']:16} radar cita {fid} y está en fuentes")
            if not ok: fallos.append((p['slug'], 'radar', fid))
        sin_comprobar = ids - set(p['comprobaciones'])
        for fid in sorted(sin_comprobar):
            salida.append(f"FALLA {p['slug']:16} fuente {fid} sin comprobaciones"); fallos.append((p['slug'], 'sin comprobaciones', fid))
        for fid in ids:
            assert fid.startswith(p['slug'].split('-')[0]), (p['slug'], 'id sin el prefijo de la plataforma', fid)
            assert L[fid]['http'] == 200, (fid, L[fid]['http'])
    return fallos, salida

if __name__ == '__main__':
    fallos, salida = comprobar()
    print('\n'.join(salida))
    print(f"\n{len(PLATAFORMAS)} plataformas · {sum(len(v) for p in PLATAFORMAS for v in p['comprobaciones'].values())} literales · {len(fallos)} fallos")
    raise SystemExit(1 if fallos else 0)
