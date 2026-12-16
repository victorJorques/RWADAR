# Ciclo 2026-12-16.2 · plataformas del paquete V4 (sección 2): altas de Binance Exchange / bStocks, DCP / DCJPY y OpenAssets
# (propuestas.json, lo lee montar-altas.py) y textos de EX.IO y OSL (exio-osl.json, lo lee cambios-radar.py). Cada patrón de
# comprobación es un literal de la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-*.json).
# La página «learn/bstocks» de Binance redirige a la portada y sus avisos piden CAPTCHA: no se citan ni se eluden.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-16'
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


def alta(slug, nombre, publica, aval_en, nota_en, fuentes, comprobaciones, eo, lr, ac, al):
    """Cada texto del radar llega como (bloque, inglés)."""
    en = {x['detalle']: e for x, e in [eo, lr, ac, *al]}
    return {'slug': slug, 'nombre': nombre, 'publica': publica, 'avalEn': aval_en, 'notaEn': nota_en, 'fuentes': fuentes, 'comprobaciones': comprobaciones,
            'radar': {'estadoOperativo': eo[0], 'licenciaRegistro': lr[0], 'acceso': ac[0], 'alertasCriticas': [x for x, _ in al]}, 'textosEn': en}


# ------------------------------------------------------------------ Binance Exchange · bStocks (ADGM, Abu Dabi)
D, R, P = 'bstocks-docs', 'adgm-btech', 'binance-bydb-estado'
BINANCE = alta(
    'binance-exchange-bstocks', 'Binance Exchange · bStocks',
    {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'oriente-medio', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[D]['url'],
     'aval': 'El mercado es de Nest Exchange Limited, reconocida por la FSRA de ADGM (Abu Dabi); los certificados los emite otra sociedad, BTech Holdings Limited, con folletos en el registro de ADGM.',
     'nota': 'Mercado de Binance en Abu Dabi donde se compran y venden certificados tokenizados sobre acciones y fondos cotizados (bStocks). Son certificados de BTech Holdings, no las acciones. Sin confirmar desde España.'},
    'The market is run by Nest Exchange Limited, recognised by ADGM’s FSRA (Abu Dhabi); the certificates are issued by a different company, BTech Holdings Limited, with prospectuses in the ADGM register.',
    'Binance’s Abu Dhabi venue for buying and selling tokenised certificates on shares and exchange-traded funds (bStocks). They are BTech Holdings certificates, not the shares themselves. Access from Spain is unconfirmed.',
    [fuente(D, 'documento_legal', 'Binance · Folletos de los bStocks y entidades de Binance en ADGM'),
     fuente(R, 'regulador', 'ADGM (Abu Dabi) · Registro de folletos aprobados: BTech Holdings Limited'),
     fuente(P, 'empresa', 'Binance · Datos públicos de mercado: par BYDB/USDT')],
    {D: pats(D, 'Approved Prospectuses for bStocks Digital Securities. Source: ADGM',
             'Nest Exchange Limited is recognised as a Recognised Investment Exchange (Derivatives), with a stipulation to Operate a Multilateral Trading Facility',
             'Nest Clearing and Custody Limited is recognised as a Recognised Clearing House'),
     R: pats(R, 'BTech Holdings Limited', 'Certificates over Shares'),
     P: pats(P, '"symbol":"BYDBUSDT","status":"TRADING"')},
    (B('observada', 'Binance publica la lista de folletos de sus bStocks y sus datos públicos de mercado dan pares en negociación, como BYDB/USDT el 16/12/2026. Es compraventa entre usuarios, no una suscripción ni una ronda de captación.', [D, P]),
     'Binance publishes the list of prospectuses for its bStocks and its public market data shows pairs trading, such as BYDB/USDT on 16/12/2026. It is trading between users, not a subscription or a funding round.'),
    (B('confirmada_regulador', 'El registro de ADGM recoge los folletos de BTech Holdings Limited como «certificados sobre acciones». Según Binance, Nest Exchange Limited es mercado de inversión reconocido por la FSRA de ADGM, con permiso para operar un sistema multilateral de negociación. Que haya folleto no avala el producto.', [R, D]),
     'The ADGM register lists BTech Holdings Limited’s prospectuses as “certificates over shares”. According to Binance, Nest Exchange Limited is a Recognised Investment Exchange under ADGM’s FSRA, permitted to operate a multilateral trading facility. Having a prospectus is not an endorsement of the product.'),
    (B('no_verificable', 'Binance no publica en esas páginas desde qué países se pueden comprar los bStocks: no consta que se pueda desde España.', [D]),
     'On those pages Binance does not publish from which countries bStocks can be bought: there is no evidence that they can be bought from Spain.'),
    [(A('fuera_ue', 'Los folletos son de ADGM (Abu Dabi), no de la UE: no consta folleto ni KID europeos y la CNMV no supervisa estos certificados.', [R]),
      'The prospectuses are from ADGM (Abu Dhabi), not the EU: no European prospectus or KID is on record and the CNMV does not supervise these certificates.'),
     (A('no_son_acciones', 'El bStock es un certificado de BTech Holdings Limited sobre una acción, no la acción: no te convierte en accionista y dependes también de ese emisor.', [R]),
      'A bStock is a BTech Holdings Limited certificate over a share, not the share itself: it does not make you a shareholder and you also depend on that issuer.')])

# ------------------------------------------------------------------ DCP · DCJPY (Japón)
W, N = 'dcjpy-web', 'dcjpy-nota'
DCP = alta(
    'dcp-dcjpy', 'DCP · DCJPY',
    {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[W]['url'],
     'aval': 'DCP Co., Ltd., de Tokio, dice estar inscrita como agente de pagos electrónicos en la oficina financiera de Kanto (n.º 150); su mayor accionista es IIJ. No lo hemos comprobado en el registro.',
     'nota': 'Infraestructura japonesa de depósitos bancarios tokenizados: DCP lleva la plataforma y cada banco participante emite sus depósitos DCJPY. No es un banco emisor, ni una moneda estable, ni un mercado para particulares.'},
    'DCP Co., Ltd., based in Tokyo, says it is registered as an electronic payment agent with the Kanto Local Finance Bureau (No. 150); its largest shareholder is IIJ. We have not checked this in the register.',
    'Japanese infrastructure for bank-issued tokenised deposits: DCP operates the platform and each member bank issues its own DCJPY deposits. It is not an issuing bank, a stablecoin or a market for retail investors.',
    [fuente(W, 'empresa', 'DCP · web de la plataforma de depósitos tokenizados'),
     fuente(N, 'empresa', 'DCP · Acuerdo con OpenAssets para usar DCJPY fuera de Japón (16/12/2026)')],
    {W: pats(W, 'DCP A Tokenized Deposit Platform'),
     N: pats(N, 'DCJPY lets Japanese banks issue deposits as tokens that companies can use for payments and settlement, with each token remaining a deposit at the issuing bank.',
             'DCP is backed by more than 40 shareholders from Japan\'s financial and corporate sectors, led by Internet Initiative Japan Inc. (IIJ) as its largest shareholder.',
             'with a target commercial release in 2027', 'DCP is also registered as an electronic payment agent with the Kanto Local Finance Bureau (No. 150).')},
    (B('observada', 'DCP opera la plataforma en la que bancos japoneses emiten depósitos como tokens (DCJPY) que las empresas usan para pagar y liquidar. El uso fuera de Japón con OpenAssets es un proyecto: apuntan a tenerlo a la venta en 2027.', [W, N]),
     'DCP operates the platform on which Japanese banks issue deposits as tokens (DCJPY) that companies use for payments and settlement. Use outside Japan with OpenAssets is a project: they target a commercial release in 2027.'),
    (B('no_verificable', 'DCP dice estar inscrita como agente de pagos electrónicos en la oficina financiera de Kanto, con el n.º 150. No lo hemos comprobado en el registro japonés.', [N]),
     'DCP says it is registered as an electronic payment agent with the Kanto Local Finance Bureau, No. 150. We have not checked this in the Japanese register.'),
    (B('no_verificable', 'Es un servicio para bancos y empresas de Japón. No consta alta para particulares ni acceso desde España.', [N]),
     'It is a service for banks and companies in Japan. There is no evidence of retail sign-up or access from Spain.'),
    [(A('infraestructura_b2b', 'Es infraestructura para bancos y empresas, no un producto de inversión. Cada DCJPY es un depósito en el banco que lo emite: el riesgo es el de ese banco.', [N]),
      'It is infrastructure for banks and companies, not an investment product. Each DCJPY is a deposit at the bank that issues it: the risk is that bank’s.')])

# ------------------------------------------------------------------ OpenAssets (EE. UU.)
S, T = 'openassets-aws', 'openassets-partior'
OPEN = alta(
    'openassets', 'OpenAssets',
    {'categoria_slug': 'infraestructura', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
     'cadenas': 'Más de una decena, según su web', 'web': 'https://www.openassets.to/',
     'aval': 'Dice tener la certificación de seguridad ISO/IEC 27001:2022 y un examen SOC 2 Tipo 2. Son controles de seguridad del software, no una autorización financiera.',
     'nota': 'Software para que bancos, gestoras y mercados emitan y gestionen activos tokenizados en su propia nube. Se contrata con oferta privada en AWS Marketplace. No es una plataforma para invertir.'},
    'It says it holds ISO/IEC 27001:2022 security certification and a SOC 2 Type 2 examination. These are software security controls, not a financial authorisation.',
    'Software for banks, asset managers and exchanges to issue and manage tokenised assets in their own cloud. It is contracted through a private offer on AWS Marketplace. It is not a platform for investing.',
    [fuente(S, 'empresa', 'OpenAssets · Su software de tokenización, en AWS Marketplace (15/09/2026)'),
     fuente(T, 'empresa', 'OpenAssets y Partior · Prueba de entrega contra pago con depósitos tokenizados (30/07/2026)')],
    {S: pats(S, '15 Sep 2026', 'its tokenization infrastructure is now available in AWS Marketplace', 'The private offer listing allows banks, asset managers, exchanges, and large institutions to apply',
             'across more than a dozen blockchains', 'OpenAssets holds ISO/IEC 27001:2022 certification and has completed a SOC 2 Type 2 examination'),
     T: pats(T, '30 Jul 2026', 'the successful completion of their joint proof of concept (POC) demonstrating atomic delivery-versus-payment (DvP) between digital assets, regulated stablecoins, and commercial tokenized deposits')},
    (B('observada', 'Su software de emisión y gestión de activos tokenizados se contrata desde el 15/09/2026 con oferta privada en AWS Marketplace. Con Partior completó en julio una prueba de entrega contra pago: es una prueba de concepto, no un servicio de liquidación abierto.', [S, T]),
     'Its software for issuing and managing tokenised assets has been available since 15/09/2026 through a private offer on AWS Marketplace. In July it completed a delivery-versus-payment test with Partior: a proof of concept, not an open settlement service.'),
    (B('no_verificable', 'Es un proveedor de software. Las páginas leídas no dan ninguna licencia financiera; la autorización depende de cada institución que lo use.', [S]),
     'It is a software provider. The pages we read give no financial licence; authorisation depends on each institution that uses it.'),
    (B('no_verificable', 'Solo para instituciones (bancos, gestoras, mercados y grandes empresas), que piden una versión a medida. No hay alta para particulares.', [S]),
     'Institutions only (banks, asset managers, exchanges and large firms), which apply for a customised version. There is no retail sign-up.'),
    [(A('infraestructura_b2b', 'Es software para instituciones, no un emisor ni una oferta de inversión: en OpenAssets no se compra ningún activo.', [S]),
      'It is software for institutions, not an issuer or an investment offer: no asset is bought on OpenAssets.')])

ALTAS = [BINANCE, DCP, OPEN]
json.dump({'fecha': FECHA, 'altas': ALTAS, 'cambiosTextos': [], 'vigilancia': [], 'noProcede': [], 'sinCambio': []},
          open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)

# ------------------------------------------------------------------ EX.IO y OSL: textos que se completan
BASE = json.load(open(os.path.join(CICLO, '..', '2026-12-16-v2', 'radar-canonico-26.json'), encoding='utf-8'))
TE = json.load(open(os.path.join(CICLO, '..', '..', '..', '..', 'rwadar-editorial-source', 'plataformas', 'textos-en.json'), encoding='utf-8'))['textos']
plat = {p['slug']: p for p in BASE['plataformas']}


def ampliar(slug, bloque, anade, anade_en, fuentes):
    b = plat[slug][bloque]
    nb = dict(b, detalle=b['detalle'] + ' ' + anade, fuentes=b['fuentes'] + fuentes)
    EN[nb['detalle']] = TE[b['detalle']] + ' ' + anade_en
    return nb


EN = {}
X = plat['ex-io']['acceso']
EXIO = {
    'estadoOperativo': ampliar('ex-io', 'estadoOperativo',
        'Desde el 28/09/2026 los inversores admitidos pueden comprar y vender TBILL, el fondo de letras del Tesoro de EE. UU. de OpenEden, en el par TBILL/USD; va aparte de la suscripción y el reembolso a valor liquidativo, que siguen abiertos. No es USTNT, y nadie asegura que haya comprador. También lista TKUSD (Taikang) y grBENJI (Franklin Templeton).',
        'Since 28/09/2026 eligible investors can buy and sell TBILL, OpenEden’s US Treasury bill fund, on the TBILL/USD pair; this is separate from subscriptions and redemptions at net asset value, which remain open. It is not USTNT, and nobody guarantees there will be a buyer. It also lists TKUSD (Taikang) and grBENJI (Franklin Templeton).',
        ['ex-io-openeden-tbill', 'ex-io-tkusd', 'ex-io-grbenji']),
    'acceso': {'estado': X['estado'], 'detalle': 'Cada ficha dice para quién es: TKUSD admite a particulares en Hong Kong por distribuidores autorizados; grBENJI es solo para inversores profesionales. No publica qué países admite: no consta que se pueda desde España.',
               'fuentes': ['ex-io-tkusd', 'ex-io-grbenji']}}
EN[EXIO['acceso']['detalle']] = 'Each product page says who it is for: TKUSD accepts retail investors in Hong Kong through licensed distributors; grBENJI is for professional investors only. It does not publish which countries it accepts: there is no evidence that it can be used from Spain.'
OSL = {'estadoOperativo': ampliar('osl', 'estadoOperativo',
        'El 02/11/2026 anunció el reembolso en el mismo día, solo para productos designados (como la clase tokenizada de USDGO Plus) y para inversores profesionales admitidos: no vale para todo su catálogo ni consta para el fondo de Taikang.',
        'On 02/11/2026 it announced same-day redemption, only for designated products (such as the tokenised class of USDGO Plus) and for eligible professional investors: it does not cover its full catalogue and is not on record for the Taikang fund.',
        ['osl-reembolso-inmediato'])}


def nueva(plataforma, fid, fid_radar, titulo, *lits):
    l = L[fid]
    f = fuente(fid, 'empresa', titulo, fid_radar); del f['primaria'], f['consultadaEl']
    return {'plataforma': plataforma, 'fuente': f, 'lectura': {k: l[k] for k in ('http', 'horaUtc', 'archivo', 'sha256')}, 'comprobaciones': pats(fid, *lits)}


NUEVAS = [
    nueva('ex-io', 'openeden-exio', 'ex-io-openeden-tbill', 'OpenEden · Su fondo TBILL, en el libro de órdenes de EX.IO (28/09/2026)',
          'SEPTEMBER 28, 2026', 'Eligible investors can now trade $TBILL on EX.IO’s orderbook through the TBILL/USD pair.',
          'remains available for subscriptions and redemptions at the fund’s net asset value (NAV), subject to its minimum investment and settlement terms'),
    nueva('ex-io', 'exio-tkusd', 'ex-io-tkusd', 'EX.IO · Taikang Kaitai US Dollar Money Market Fund, clase T (TKUSD)',
          'Retail investors are eligible to invest in Class T-USD tokenised Units, but only through SFC-licensed Eligible Distributors appointed by the Manager.'),
    nueva('ex-io', 'exio-grbenji', 'ex-io-grbenji', 'EX.IO · Franklin OnChain U.S. Government Liquidity Fund (grBENJI)',
          'grBENJI Franklin OnChain U.S. Government Liquidity Fund - AB (Ddis) USD PI Only'),
    nueva('osl', 'osl-inmediato', 'osl-reembolso-inmediato', 'OSL · «Instant Redemption» para productos tokenizados (02/11/2026)',
          'Nov 2, 2026', 'Eligible professional investors redeeming designated products can now complete the redemption and receive their principal on the same day',
          'includes the tokenized class of the USDGO Plus fund and several other USD investment products')]
json.dump({'fecha': FECHA, 'nota': 'Paquete V4 del 16/12/2026: EX.IO añade el libro TBILL/USD de OpenEden y sus canales TKUSD y grBENJI; OSL, el reembolso en el día, solo para productos designados y profesionales.',
           'plataformas': {'ex-io': EXIO, 'osl': OSL}, 'fuentesNuevas': NUEVAS, 'textosEn': EN},
          open(os.path.join(AQUI, 'exio-osl.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for a in ALTAS:
    for k in ('aval', 'nota'):
        print(a['slug'], k, len(a['publica'][k]))
print(f'propuestas.json: {len(ALTAS)} altas; exio-osl.json: 2 plataformas y {len(NUEVAS)} fuentes nuevas')
