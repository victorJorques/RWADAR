# Ciclo 2026-12-18 · plataformas nuevas del documento V2 del 18/12 (sección 3): Tradable, CSOP Asset Management, renga (Digital
# Securities), CREAL Securities, Injective y Societe Generale-FORGE (propuestas.json, lo lee montar-altas.py). Cada patrón de
# comprobación es un literal de la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-*.json).
# El registro de la FSA (fsa-registro-intermediarios, copia fsa-registro-c) lo declara como fuente nueva nomura-securities (cambios-radar.py); renga lo comparte.
# No entra VALTS como oferta (documento, sección 2): Tradable entra como plataforma.
#   python3 rwadar-app/data/verificaciones/2026-12-18-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-18'
L = {}
for p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json'))):
    L.update(json.load(open(p, encoding='utf-8')))
plano = lambda s: re.sub(r'[\s\u00a0\u202f]+', ' ', s)
copia = lambda fid: plano(open(os.path.join(CICLO, L[fid]['archivo']), encoding='utf-8').read())


def pats(fid, *lits):
    t = copia(fid)
    for x in lits:
        assert plano(x) in t, (fid, x)
    return [re.escape(plano(x)) for x in lits]


def fuente(fid, tipo, titulo, fid_radar=None):
    l = L[fid]; assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
    return {'id': fid_radar or fid, 'tipo': tipo, 'titulo': titulo, 'url': l['url'], 'primaria': True, 'consultadaEl': FECHA}


B = lambda estado, detalle, fuentes: {'estado': estado, 'detalle': detalle, 'fuentes': fuentes}
A = lambda codigo, detalle, fuentes: {'codigo': codigo, 'detalle': detalle, 'fuentes': fuentes}


def alta(slug, nombre, publica, aval_en, nota_en, fuentes, comprobaciones, eo, lr, ac, al, compartidas=()):
    """Cada texto del radar llega como (bloque, inglés). `compartidas`: fuentes que ya declara otra plataforma hoy."""
    en = {x['detalle']: e for x, e in [eo, lr, ac, *al]}
    return {'slug': slug, 'nombre': nombre, 'publica': publica, 'avalEn': aval_en, 'notaEn': nota_en, 'fuentes': fuentes, 'comprobaciones': comprobaciones,
            'fuentesCompartidas': list(compartidas),
            'radar': {'estadoOperativo': eo[0], 'licenciaRegistro': lr[0], 'acceso': ac[0], 'alertasCriticas': [x for x, _ in al]}, 'textosEn': en}




# ------------------------------------------------------------------ Tradable (EE. UU.)
TW, TV, TS = 'tradable-web', 'tradable-vpc', 'tradable-stellar'
T_PART = 'VPC has partnered with Tradable Corp (“Tradable”), a private asset marketplace and tokenization platform, to tokenize VALTS.'
T_STL = 'The Fund will initially be available on the Stellar blockchain network.'
T_QP = 'VALTS will be available to qualified purchasers in the United States, subject to onboarding, KYC/AML checks, jurisdictional eligibility and applicable securities-law requirements.'
T_COMP = 'Programmatic compliance AML/KYC, accreditation requirements, and transfer restrictions and control who is able to invest in the asset and receive distributions'
T_1B = 'today announced an integration with the Stellar network to tokenize up to $1 billion of private credit assets onchain.'
TRADABLE = alta(
    'tradable', 'Tradable',
    {'categoria_slug': 'credito-privado', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'Alto',
     'cadenas': 'Stellar', 'web': L[TW]['url'],
     'aval': 'Tradable Corp (EE. UU.) se presenta como mercado y plataforma de tokenización de activos privados. En las páginas leídas no cita licencia ni registro.',
     'nota': 'Mercado de crédito privado para gestoras e inversores institucionales: tokeniza fondos y préstamos y controla quién puede invertir y cobrar. Tokenizó VALTS, el fondo de crédito de Victory Park Capital en Stellar, que es para compradores cualificados de EE. UU. Desde España, sin confirmar.'},
    'Tradable Corp (US) presents itself as a private asset marketplace and tokenization platform. The pages we read cite no licence or registration.',
    'A private credit marketplace for asset managers and institutional investors: it tokenizes funds and loans and controls who can invest and receive distributions. It tokenized VALTS, Victory Park Capital’s credit fund on Stellar, which is for qualified purchasers in the US. From Spain, unconfirmed.',
    [fuente(TW, 'empresa', 'Tradable · Liquidez para el crédito privado'),
     fuente(TV, 'empresa', 'Victory Park Capital · VPC y Tradable lanzan VALTS (15/10/2026)'),
     fuente(TS, 'empresa', 'Stellar · Tradable llevará hasta 1.000 millones de USD de crédito privado a Stellar (15/07/2026)')],
    {TW: pats(TW, T_COMP), TV: pats(TV, T_PART, T_STL, T_QP), TS: pats(TS, T_1B)},
    (B('observada', 'Victory Park Capital lanzó con Tradable VALTS, un fondo de acceso a su crédito respaldado por activos, tokenizado en Stellar (15/10/2026). Tradable anunció en julio que llevará a Stellar hasta 1.000 millones de USD en crédito privado.', [TV, TS]),
     'Victory Park Capital launched VALTS with Tradable, a feeder into its asset-backed credit, tokenized on Stellar (15/10/2026). In July Tradable announced it will bring up to USD 1 billion of private credit to Stellar.'),
    (B('sin_registro_declarado', 'En las páginas leídas Tradable no cita licencia ni registro; dice que aplica por programa los controles de identidad, de acreditación y de transferencia que fija cada operación.', [TW]),
     'On the pages we read Tradable cites no licence or registration; it says it applies, by programme, the identity, accreditation and transfer controls set for each deal.'),
    (B('no_verificable', 'Es para gestoras e inversores institucionales; VALTS, por ejemplo, solo para compradores cualificados de EE. UU. No consta que se pueda desde España.', [TV, TW]),
     'It is for asset managers and institutional investors; VALTS, for example, only for qualified purchasers in the US. There is no evidence that it can be used from Spain.'),
    [(A('solo_institucional', 'No es para particulares: cada operación limita quién puede invertir (acreditación y verificación).', [TW]),
      'It is not for retail investors: each deal limits who can invest (accreditation and verification).'),
     (A('fuera_ue', 'Empresa de EE. UU. y productos de EE. UU.: sin folleto ni KID europeos y sin supervisión de la CNMV.', [TV]),
      'A US company with US products: no European prospectus or KID and no CNMV supervision.')])

# ------------------------------------------------------------------ CSOP Asset Management (Hong Kong)
CH, CA, CP, CO = 'csop-hkex', 'csop-aviso', 'csop-prospecto-c', 'csop-osl'
C_T = 'the Manager will launch a new class of units of the Sub-Fund, namely Class T HKD Units for CSOP Hong Kong Dollar Money Market ETF (“Class T HKD Unit”)'
C_TA = 'Tokenisation Agent¤ The Hongkong and Shanghai Banking Corporation Limited'
C_ED = '“Eligible Distributors” means any SFC-licensed virtual asset trading platform or any distributor licensed by the SFC to carry on Type 1 regulated activity (dealing in securities) appointed to distribute tokenised Unlisted Class of Units'
C_OSL = 'For a period of six months, CSOP will collaborate with OSL’s SFC-licensed virtual asset trading platform (VATP) on an exclusive basis'
CSOP = alta(
    'csop-asset-management', 'CSOP Asset Management',
    {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'asia-pacifico', 'actor': 'Emisor', 'acceso': 'Institucional', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[CO]['url'],
     'aval': 'Gestora de Hong Kong. Su monetario en dólares de Hong Kong (CSOP Hong Kong Dollar Money Market ETF) está autorizado por la SFC desde el 29/06/2018, según el repositorio de fondos de HKEX.',
     'nota': 'Gestora de fondos de Hong Kong que lanzó en junio de 2026 una clase tokenizada no cotizada (clase T en HKD) de su monetario en dólares de Hong Kong, con HSBC como agente de tokenización. Solo se distribuye por distribuidores habilitados por la SFC; OSL tuvo seis meses de exclusiva. No confundir con la clase que cotiza en bolsa (3053). Desde España, sin confirmar.'},
    'Hong Kong asset manager. Its Hong Kong dollar money market fund (CSOP Hong Kong Dollar Money Market ETF) has been authorised by the SFC since 29/06/2018, according to the HKEX fund repository.',
    'Hong Kong fund manager that launched in June 2026 an unlisted tokenised class (Class T HKD) of its Hong Kong dollar money market fund, with HSBC as tokenisation agent. It is distributed only through distributors licensed by the SFC; OSL had six months of exclusivity. Not to be confused with the exchange-listed class (3053). From Spain, unconfirmed.',
    [fuente(CH, 'regulador', 'HKEX · Repositorio de fondos: CSOP Hong Kong Dollar Money Market ETF'),
     fuente(CA, 'documento_producto', 'HKEX · Aviso de CSOP: nueva clase tokenizada T HKD (29/05/2026)'),
     fuente(CP, 'folleto_regulatorio', 'HKEX · Folleto de CSOP ETF Series (06/11/2026)'),
     fuente(CO, 'empresa', 'OSL · CSOP lanza su clase tokenizada con HSBC y firma con OSL (03/06/2026)')],
    {CH: pats(CH, 'SFC authorisation date 29 Jun 2018', 'Stock code 03053, 83053'), CA: pats(CA, C_T), CP: pats(CP, C_TA, C_ED), CO: pats(CO, C_OSL)},
    (B('observada', 'CSOP lanzó la clase T HKD, tokenizada y no cotizada, de su CSOP Hong Kong Dollar Money Market ETF el 03/06/2026, con HSBC como agente de tokenización; el folleto de noviembre la mantiene.', [CA, CP, CO]),
     'CSOP launched the unlisted tokenised Class T HKD of its CSOP Hong Kong Dollar Money Market ETF on 03/06/2026, with HSBC as tokenisation agent; the November prospectus keeps it.'),
    (B('confirmada_documento_producto', 'El repositorio de fondos de HKEX da la autorización del fondo por la SFC el 29/06/2018. Es la autorización del fondo, no un aval de cada canal.', [CH]),
     'The HKEX fund repository gives the fund’s SFC authorisation on 29/06/2018. It is the fund’s authorisation, not an endorsement of each channel.'),
    (B('no_verificable', 'La clase tokenizada solo se distribuye por plataformas o intermediarios con licencia de la SFC; OSL tuvo seis meses de exclusiva desde junio y no consta qué distribuidor la ofrece hoy. No consta acceso desde España.', [CP, CO]),
     'The tokenised class is only distributed through SFC-licensed platforms or intermediaries; OSL had six months of exclusivity from June and it is not known which distributor offers it today. There is no evidence of access from Spain.'),
    [(A('distribuidor_y_producto', 'CSOP es la gestora, no un mercado ni un custodio: se contrata, si acaso, con un distribuidor habilitado.', [CP]),
      'CSOP is the manager, not a marketplace or a custodian: it is bought, if at all, through an eligible distributor.'),
     (A('fuera_ue', 'Fondo de Hong Kong: sin folleto ni KID europeos y sin supervisión de la CNMV.', [CH]),
      'A Hong Kong fund: no European prospectus or KID and no CNMV supervision.')])

# ------------------------------------------------------------------ renga · Digital Securities (Japón)
RW, RR, RP, FSA = 'renga-web', 'renga-requisitos', 'renga-prtimes', 'fsa-registro-intermediarios'   # su copia es fsa-registro-c
R_REG = '金融商品取引業：関東財務局長（金商）第3471号'
R_REQ = '満18歳以上かつ満80歳未満 日本国籍 外国に年6ヶ月以上居住していない'
R_F4 = '募集総額12.95億円の資金調達を完了し、2026年12月17日から運用開始いたしました。'
RENGA = alta(
    'renga-digital-securities', 'renga (Digital Securities)',
    {'categoria_slug': 'inmobiliario', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[RW]['url'],
     'aval': 'La opera Digital Securities Co., Ltd. (デジタル証券株式会社), inscrita en el registro de intermediarios de la FSA de Japón con el número 3471 de la Oficina de Kanto.',
     'nota': 'Plataforma japonesa que distribuye fondos inmobiliarios como valores digitales. Su cuarto fondo (dos edificios de alquiler en Tokio) captó 1.295 millones de JPY y empezó a funcionar el 17/12/2026: no está abierto. La cuenta exige nacionalidad japonesa y no vivir fuera de Japón seis meses o más al año.'},
    'It is operated by Digital Securities Co., Ltd., listed in the Japanese FSA register of financial instruments business operators under Kanto number 3471.',
    'Japanese platform that distributes real estate funds as digital securities. Its fourth fund (two rental buildings in Tokyo) raised JPY 1.295 billion and started operating on 17/12/2026: it is not open. An account requires Japanese nationality and not living outside Japan six months or more a year.',
    [fuente(RW, 'empresa', 'renga · Web de Digital Securities (aviso legal con su registro)'),
     fuente(RR, 'empresa', 'renga · Preguntas: quién puede abrir cuenta'),
     fuente(RP, 'empresa', 'PR TIMES · Digital Securities: el fondo renga n.º 4 empieza a funcionar (17/12/2026)')],
    {RW: pats(RW, R_REG, 'デジタル証券株式会社'), RR: pats(RR, R_REQ), RP: pats(RP, R_F4)},
    (B('observada', 'Su cuarto fondo, sobre dos edificios de alquiler en Ryogoku y Magome (Tokio), cerró la captación de 1.295 millones de JPY y empezó a funcionar el 17/12/2026.', [RP]),
     'Its fourth fund, on two rental buildings in Ryogoku and Magome (Tokyo), completed its JPY 1.295 billion raise and started operating on 17/12/2026.'),
    (B('confirmada_regulador', 'El registro de intermediarios de la FSA (corte del 31/10/2026) da a デジタル証券株式会社 con el número 3471 de la Oficina de Kanto, el mismo que declara su web.', [FSA, RW]),
     'The FSA register of financial instruments business operators (as of 31/10/2026) lists Digital Securities Co., Ltd. under Kanto number 3471, the same its website declares.'),
    (B('confirmado_condicionado', 'Para abrir cuenta como particular hay que tener entre 18 y 79 años, nacionalidad japonesa y no vivir fuera de Japón seis meses o más al año, entre otros requisitos. Desde España, no.', [RR]),
     'To open a personal account you must be between 18 and 79, hold Japanese nationality and not live outside Japan six months or more a year, among other requirements. Not from Spain.'),
    [(A('solo_algunos_paises', 'Solo para personas con nacionalidad japonesa que vivan en Japón y empresas con sede en Japón.', [RR]),
      'Only for Japanese nationals living in Japan and companies based in Japan.'),
     (A('fuera_ue', 'Plataforma japonesa: sin folleto ni KID europeos y sin supervisión de la CNMV.', [RW]),
      'A Japanese platform: no European prospectus or KID and no CNMV supervision.')],
    compartidas=[FSA])

# ------------------------------------------------------------------ CREAL Securities (Japón)
KW, KP, KF = 'creal-web', 'creal-prtimes', 'creal-fondos'
K_REG = '商号：クリアル証券株式会社 金融商品取引業者 登録番号：関東財務局長（金商）第31号'
K_ENE = '初号ファンド公開予定時期は2027年1月を予定しております。'
K_ABRE = 'のウェブサイトを12月14日に公開し、口座開設を受付開始したことをお知らせいたします。'
CREAL = alta(
    'creal-securities', 'CREAL Securities',
    {'categoria_slug': 'inmobiliario', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[KW]['url'],
     'aval': 'CREAL Securities Inc. (クリアル証券株式会社), del grupo CREAL, declara el registro n.º 31 de la Oficina de Kanto. En la lista de la FSA del 31/10/2026 ese número figura a nombre de otra sociedad (臼木証券株式会社): no hemos comprobado que sea la misma con otro nombre.',
     'nota': 'Intermediario japonés del grupo CREAL para valores inmobiliarios digitales. Abrió su web y el alta de cuentas el 14/12/2026; el primer fondo está previsto para enero de 2027 y aún no hay ninguno abierto. Desde España, sin confirmar.'},
    'CREAL Securities Inc., part of the CREAL group, declares Kanto registration number 31. In the FSA list of 31/10/2026 that number appears under another company name (Usuki Securities): we have not checked that it is the same company renamed.',
    'Japanese CREAL group intermediary for digital real estate securities. It opened its website and account applications on 14/12/2026; the first fund is planned for January 2027 and none is open yet. From Spain, unconfirmed.',
    [fuente(KW, 'empresa', 'CREAL Securities · Web (aviso legal con su registro)'),
     fuente(KP, 'empresa', 'PR TIMES · CREAL Securities abre su web el 14/12/2026'),
     fuente(KF, 'empresa', 'CREAL Securities · Lista de fondos')],
    {KW: pats(KW, K_REG), KP: pats(KP, K_ENE, K_ABRE, 'クリアルの完全子会社となり'), KF: pats(KF, '募集前/募集中のファンド Coming Soon', '過去の募集実績はありません')},
    (B('observada', 'Abrió su web y el alta de cuentas el 14/12/2026. Su lista de fondos está vacía («Coming Soon») y el primero está previsto para enero de 2027.', [KP, KF]),
     'It opened its website and account applications on 14/12/2026. Its fund list is empty («Coming Soon») and the first fund is planned for January 2027.'),
    (B('no_verificable', 'Su web declara el registro n.º 31 de la Oficina de Kanto. En la lista de la FSA del 31/10/2026 ese número es de 臼木証券株式会社; CREAL Securities dice que entró en el grupo CREAL en enero de 2025. No hemos comprobado que sean la misma sociedad.', [KW, FSA, KP]),
     'Its website declares Kanto registration number 31. In the FSA list of 31/10/2026 that number belongs to Usuki Securities; CREAL Securities says it joined the CREAL group in January 2025. We have not checked that they are the same company.'),
    (B('no_verificable', 'No publica en las páginas leídas quién puede abrir cuenta ni desde qué países. No consta acceso desde España.', [KW]),
     'The pages we read do not publish who can open an account or from which countries. There is no evidence of access from Spain.'),
    [(A('lanzamiento', 'Recién abierta: todavía no tiene ningún fondo publicado.', [KF]),
      'Just opened: it has not published any fund yet.'),
     (A('fuera_ue', 'Intermediario japonés: sin folleto ni KID europeos y sin supervisión de la CNMV.', [KW]),
      'A Japanese intermediary: no European prospectus or KID and no CNMV supervision.')],
    compartidas=[FSA])
assert '関東財務局長(金商)第31号 平成19年9月30日 臼木証券株式会社' in copia('fsa-registro-c')

# ------------------------------------------------------------------ Injective (red e interfaz Injective One)
IO, IB = 'injective-one', 'injective-blog'
I_LANZA = 'Today, we are launching Injective One, a new home for onchain finance that integrates seamless onboarding, real-time rewards, and portfolio management across RWAs and crypto into a single intuitive app.'
I_SEC = 'Securitize Brings HINC, STAC and HLSCOPE to Injective'
INJECTIVE = alta(
    'injective', 'Injective',
    {'categoria_slug': 'infraestructura', 'region_slug': 'global', 'actor': 'Infraestructura', 'acceso': 'Minorista', 'ticket': 'No aplica',
     'cadenas': 'Injective', 'web': L[IO]['url'],
     'aval': 'Es una red de cadena de bloques, no una entidad financiera: en las páginas leídas no cita licencia. Cada producto que se emite en ella responde a su propio emisor.',
     'nota': 'Red de cadena de bloques para aplicaciones financieras que aloja instrumentos tokenizados. Securitize llevó a ella tres fondos (STAC, HINC y HLSCOPE) el 16/12/2026, y el 17/12 abrió Injective One, una aplicación para gestionar en un sitio cripto y activos tokenizados. Usarla no es suscribir esos fondos, que siguen con sus requisitos.'},
    'It is a blockchain network, not a financial institution: the pages we read cite no licence. Each product issued on it is the responsibility of its own issuer.',
    'Blockchain network for financial applications that hosts tokenised instruments. Securitize brought three funds to it (STAC, HINC and HLSCOPE) on 16/12/2026, and on 17/12 it opened Injective One, an app to manage crypto and tokenised assets in one place. Using it is not subscribing to those funds, which keep their own requirements.',
    [fuente(IO, 'empresa', 'Injective One · Aplicación'),
     fuente(IB, 'empresa', 'Injective · Presentamos Injective One (17/12/2026)')],
    {IO: pats(IO, 'The New Home of Onchain Finance'), IB: pats(IB, I_LANZA, I_SEC, 'December 17, 2026')},
    (B('observada', 'El 17/12/2026 abrió Injective One, una aplicación para comprar, guardar y mover cripto y activos tokenizados en su red; el 16/12 Securitize anunció tres fondos en Injective.', [IB, IO]),
     'On 17/12/2026 it opened Injective One, an app to buy, hold and move crypto and tokenised assets on its network; on 16/12 Securitize announced three funds on Injective.'),
    (B('no_aplica_plataforma', 'Es una red, no un intermediario: no cita licencia. La supervisión es la de cada emisor y cada distribuidor.', [IB]),
     'It is a network, not an intermediary: it cites no licence. Supervision is that of each issuer and distributor.'),
    (B('no_verificable', 'La aplicación está abierta en la web, pero no publica qué países admite ni qué productos tokenizados puede tener cada usuario. Desde España, sin confirmar.', [IO]),
     'The app is open on the web, but it does not publish which countries are accepted or which tokenised products each user can hold. From Spain, unconfirmed.'),
    [(A('protocolo_no_emisor', 'Que un fondo esté en Injective no lo hace accesible: STAC, HINC y HLSCOPE siguen siendo solo para inversores acreditados o cualificados.', [IB]),
      'A fund being on Injective does not make it accessible: STAC, HINC and HLSCOPE remain only for accredited or qualified investors.'),
     (A('riesgo_alto', 'Mezcla cripto y activos tokenizados en una misma aplicación: las recompensas en cripto no son rentabilidad de un producto regulado.', [IB]),
      'It mixes crypto and tokenised assets in one app: crypto rewards are not a return on a regulated product.')])

# ------------------------------------------------------------------ Societe Generale-FORGE (Francia)
ST, SE, SA = 'sgf-tesoreria', 'sgf-ejecucion', 'sgf-amf'
S_TES = 'Societe Generale has integrated EUR CoinVertible as a settlement rail for intra-Group cash flows into its treasury operations.'
S_EJE = 'This new offering enables institutional and professional clients to buy, sell and exchange crypto-assets within a stringent regulatory framework, in compliance with the MiCA Regulation.'
S_AMF = 'CASP Licensed MICA Licensing number A2025-007 / N2025-003'
SGF = alta(
    'societe-generale-forge', 'Societe Generale-FORGE',
    {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Emisor', 'acceso': 'Institucional', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': 'https://www.sgforge.com/',
     'aval': 'Filial de Société Générale autorizada en Francia como proveedor de servicios de criptoactivos bajo MiCA (AMF y ACPR, n.º A2025-007 / N2025-003): custodia, transferencia y, desde el 24/02/2026, ejecución de órdenes.',
     'nota': 'Filial de activos digitales de Société Générale, emisora de las stablecoins EUR CoinVertible y USD CoinVertible. El grupo usa EUR CoinVertible desde el 16/12/2026 para mover dinero entre sus filiales, y el 10/12 abrió un servicio de compraventa de criptoactivos solo para profesionales e instituciones. No es una plataforma para particulares.'},
    'Société Générale subsidiary authorised in France as a crypto-asset service provider under MiCA (AMF and ACPR, no. A2025-007 / N2025-003): custody, transfer and, since 24/02/2026, order execution.',
    'Société Générale’s digital asset subsidiary, issuer of the EUR CoinVertible and USD CoinVertible stablecoins. Since 16/12/2026 the group uses EUR CoinVertible to move cash between its entities, and on 10/12 it opened a crypto-asset trading service for professional and institutional clients only. It is not a retail platform.',
    [fuente(ST, 'empresa', 'SG-FORGE · Société Générale integra EUR CoinVertible en su tesorería (16/12/2026)'),
     fuente(SE, 'empresa', 'SG-FORGE · Servicio de ejecución de criptoactivos (10/12/2026)'),
     fuente(SA, 'regulador', 'AMF · Lista blanca de proveedores de criptoactivos: Société Générale - Forge')],
    {ST: pats(ST, S_TES, 'Paris, 16 December 2026'), SE: pats(SE, S_EJE, 'Paris, 10 December 2026'), SA: pats(SA, S_AMF, 'Licensing country France')},
    (B('observada', 'Société Générale usa EUR CoinVertible desde el 16/12/2026 para liquidar movimientos de dinero entre sus filiales, y SG-FORGE abrió el 10/12 su servicio de compraventa de criptoactivos para clientes profesionales e institucionales.', [ST, SE]),
     'Société Générale has used EUR CoinVertible since 16/12/2026 to settle cash movements between its entities, and SG-FORGE opened on 10/12 its crypto-asset trading service for professional and institutional clients.'),
    (B('confirmada_regulador', 'La AMF la da como proveedor de servicios de criptoactivos con licencia MiCA en Francia (A2025-007 / N2025-003): custodia, transferencia y ejecución de órdenes.', [SA]),
     'The AMF lists it as a crypto-asset service provider licensed under MiCA in France (A2025-007 / N2025-003): custody, transfer and order execution.'),
    (B('confirmado_condicionado', 'Su servicio de ejecución es para clientes profesionales e institucionales; el uso de EUR CoinVertible en la tesorería es interno del grupo. No es para particulares.', [SE, ST]),
     'Its execution service is for professional and institutional clients; the use of EUR CoinVertible in treasury is internal to the group. It is not for retail investors.'),
    [(A('solo_profesionales', 'Sus servicios son para profesionales e instituciones, no para particulares.', [SE]),
      'Its services are for professionals and institutions, not for retail investors.'),
     (A('infraestructura_b2b', 'La tesorería con EUR CoinVertible es para mover dinero dentro del grupo: no es un producto de inversión.', [ST]),
      'Treasury with EUR CoinVertible is for moving cash within the group: it is not an investment product.')])

ALTAS = [TRADABLE, CSOP, RENGA, CREAL, INJECTIVE, SGF]
json.dump({'fecha': FECHA, 'altas': ALTAS}, open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for a in ALTAS:
    for k in ('aval', 'nota'):
        print(a['slug'], k, len(a['publica'][k]))
print(f'propuestas.json: {len(ALTAS)} altas')
