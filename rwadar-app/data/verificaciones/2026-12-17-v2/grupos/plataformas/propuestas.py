# Ciclo 2026-12-17 · plataformas nuevas del documento V2 del 17/12 (sección 3): China Construction Bank (Asia) y su plataforma de
# depósitos tokenizados en EnsembleTX, WAVIST y Binaryx (propuestas.json, lo lee montar-altas.py). Cada patrón de comprobación es
# un literal de la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-*.json).
# Coinbase Tokenized Stocks no entra: coinbase.com respondió 403 el 17/12/2026 y no se elude.
#   python3 rwadar-app/data/verificaciones/2026-12-17-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-17'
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



# ------------------------------------------------------------------ CCB (Asia) · EnsembleTX (Hong Kong)
N, H, R = 'ccb-nota', 'hkma-ensembletx', 'hkma-registro-ccb'
C_LANZA = 'China Construction Bank (Asia) (“CCB (Asia)”) announces the successful launch of its new tokenized deposit platform.'
C_7X24 = 'By accessing the 7×24 Central Bank Digital Currency (CBDC) platform, CCB (Asia) achieves automated clearing and reconciliation for cross-bank tokenized deposit transactions'
H_247 = 'has entered a new chapter to support the interbank settlement of tokenised deposit transactions in tokenised Central Bank Money (CeBM) on a 24/7 basis'
H_REAL = 'enabling real-value transactions involving tokenised deposits and digital assets under a controlled pilot environment'
CCB = alta(
    'ccb-asia-ensemble-tx', 'China Construction Bank (Asia) · depósitos tokenizados',
    {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[N]['url'],
     'aval': 'China Construction Bank (Asia) Corporation Limited figura como banco con licencia en el registro de la HKMA (Hong Kong). Es la filial de Hong Kong, no el banco matriz de China continental.',
     'nota': 'Plataforma de depósitos bancarios tokenizados de CCB (Asia) para la tesorería de empresas de Hong Kong, conectada desde el 02/11/2026 a la compensación entre bancos 24/7 de EnsembleTX, el piloto de la HKMA. No es una plataforma de inversión ni está abierta a particulares.'},
    'China Construction Bank (Asia) Corporation Limited is listed as a licensed bank in the HKMA register (Hong Kong). It is the Hong Kong subsidiary, not the parent bank in mainland China.',
    'CCB (Asia)’s tokenised bank deposit platform for corporate treasury in Hong Kong, connected since 02/11/2026 to 24/7 interbank settlement in EnsembleTX, the HKMA’s pilot. It is not an investment platform and is not open to retail investors.',
    [fuente(N, 'empresa', 'CCB (Asia) · Nota de prensa: plataforma de depósitos tokenizados y EnsembleTX (02/11/2026)'),
     fuente(H, 'regulador', 'HKMA · EnsembleTX pasa a la liquidación 24/7 en dinero de banco central tokenizado (02/11/2026)'),
     fuente(R, 'regulador', 'HKMA · Registro de entidades autorizadas: China Construction Bank (Asia) Corporation Limited')],
    {N: pats(N, C_LANZA, C_7X24), H: pats(H, H_247, H_REAL, 'China Construction Bank (Asia) Corporation Limited'),
     R: pats(R, 'CHINA CONSTRUCTION BANK (ASIA) CORPORATION LIMITED', 'Status Licensed Bank')},
    (B('observada', 'CCB (Asia) anunció el 02/11/2026 su plataforma de depósitos tokenizados y su entrada en EnsembleTX, el piloto de la HKMA que liquida entre bancos 24/7 en dinero de banco central tokenizado. La HKMA la cita entre los bancos participantes y habla de operaciones con valor real en un piloto controlado.', [N, H]),
     'CCB (Asia) announced on 02/11/2026 its tokenised deposit platform and its entry into EnsembleTX, the HKMA pilot that settles between banks 24/7 in tokenised central bank money. The HKMA lists it among the participating banks and describes real-value transactions in a controlled pilot.'),
    (B('confirmada_regulador', 'El registro de la HKMA da a China Construction Bank (Asia) Corporation Limited como banco con licencia en Hong Kong. Que sea banco no avala cada producto.', [R]),
     'The HKMA register lists China Construction Bank (Asia) Corporation Limited as a licensed bank in Hong Kong. Being a bank does not endorse each product.'),
    (B('no_verificable', 'Es un servicio para la tesorería de empresas de Hong Kong. No consta alta para particulares ni acceso desde España.', [N]),
     'It is a service for corporate treasury in Hong Kong. There is no evidence of retail sign-up or access from Spain.'),
    [(A('infraestructura_b2b', 'Es infraestructura bancaria para empresas, no un producto de inversión: cada depósito tokenizado es un depósito en CCB (Asia).', [N]),
      'It is banking infrastructure for companies, not an investment product: each tokenised deposit is a deposit at CCB (Asia).'),
     (A('fuera_ue', 'Banco de Hong Kong supervisado por la HKMA, no por un supervisor de la UE ni por la CNMV.', [R]),
      'A Hong Kong bank supervised by the HKMA, not by an EU supervisor or the CNMV.')])

# ------------------------------------------------------------------ WAVIST (Corea del Sur)
W, X, S = 'wavist-recap', 'wavist-cierre', 'soneium-kpop'
W_OP = 'WAVIST, operated by Pledge Inc., a DayOneDream company, is the platform through which DayOneDream brings its K-pop IP onchain.'
X_CIERRE = 'On November 17, the first K-pop IP Bond went live on Soneium. Three days later, it was closed: fully subscribed, funded, and issued onchain.'
X_REGS = 'Deals on this site are not registered under the U.S. Securities Act of 1933 and are offered only outside the United States under Regulation S.'
X_KR = 'Residents of Korea may not subscribe to deals on this site.'
X_NOBRK = 'WAVIST does not sell or broker securities; offerings are made only by the issuer through its own offering documents.'
X_RIESGO = 'RWA investments carry the risk of loss of principal.'
WAVIST = alta(
    'wavist', 'WAVIST',
    {'categoria_slug': 'credito-privado', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'No aplica',
     'cadenas': 'Soneium', 'web': 'https://wavist.io/',
     'aval': 'La opera Pledge Inc., del grupo DayOneDream (Corea del Sur). En las páginas leídas no cita licencia: dice que no vende ni intermedia valores y que cada emisor ofrece con sus propios documentos.',
     'nota': 'Plataforma coreana que convierte en productos tokenizados ingresos de la música K-pop, como los de conciertos. Estructuró el primer bono de K-pop en Soneium, colocado entero en noviembre en tres días. No consta ahora una oferta abierta. Fuera de EE. UU. y de Corea; desde España, sin confirmar.'},
    'It is operated by Pledge Inc., part of the DayOneDream group (South Korea). The pages we read cite no licence: it says it does not sell or broker securities and each issuer offers through its own documents.',
    'Korean platform that turns K-pop music revenues, such as concert income, into tokenised products. It structured the first K-pop bond on Soneium, fully placed in November in three days. No offer is currently confirmed as open. Outside the US and Korea; from Spain, unconfirmed.',
    [fuente(W, 'empresa', 'WAVIST · Resumen del estreno de Soneium: quién opera WAVIST (02/11/2026)'),
     fuente(X, 'empresa', 'WAVIST · El primer bono de K-pop en Soneium, colocado en 3 días (25/11/2026)'),
     fuente(S, 'empresa', 'Soneium · DayOneDream y WAVIST llevan la propiedad intelectual del K-pop a la cadena')],
    {W: pats(W, W_OP), X: pats(X, X_CIERRE, X_REGS, X_KR, X_NOBRK, X_RIESGO), S: pats(S, 'DayOneDream’s K-pop IP tokenization platform')},
    (B('observada', 'El primer bono de K-pop en Soneium, estructurado por WAVIST, abrió el 17/11/2026 y a los tres días se colocó entero. Es una emisión ya hecha: no consta ahora ninguna oferta abierta.', [X, S]),
     'The first K-pop bond on Soneium, structured by WAVIST, opened on 17/11/2026 and was fully placed three days later. It is a completed issuance: no offer is currently confirmed as open.'),
    (B('sin_registro_declarado', 'La opera Pledge Inc., del grupo DayOneDream. En las páginas leídas WAVIST no cita licencia ni registro: dice que no vende ni intermedia valores y que cada emisor ofrece con sus propios documentos.', [X, W]),
     'It is operated by Pledge Inc., part of the DayOneDream group. On the pages we read WAVIST cites no licence or registration: it says it does not sell or broker securities and each issuer offers through its own documents.'),
    (B('no_verificable', 'Sus ofertas se hacen solo fuera de EE. UU. (Regulación S) y no admiten a residentes en Corea; quién puede invertir se decide en la verificación. No consta que se pueda desde España.', [X]),
     'Its deals are offered only outside the US (Regulation S) and Korean residents may not subscribe; eligibility is decided at verification. There is no evidence that it can be used from Spain.'),
    [(A('fuera_ue', 'Ofertas fuera de EE. UU. bajo la Regulación S: no consta folleto ni KID europeos y la CNMV no las supervisa.', [X]),
      'Deals offered outside the US under Regulation S: no European prospectus or KID is on record and the CNMV does not supervise them.'),
     (A('riesgo_alto', 'El producto depende de los ingresos de artistas y conciertos de K-pop; la propia web avisa de que puedes perder el capital.', [X]),
      'The product depends on revenues from K-pop artists and concerts; the website itself warns that you can lose your capital.')])

# ------------------------------------------------------------------ Binaryx (inmobiliario, varios países)
O, A_, M, T, G = 'bx-obra', 'bx-alquiler', 'bx-spot', 'bx-terminos', 'bx-riesgos-md'
T_WY = 'is registered and operates under the laws of the United States, Wyoming.'
T_LLC = 'Company legal name: Binaryx Protocol DAO LLC'
G_R1, G_R2 = 'The developer may delay or cancel construction.', 'Market factors may reduce the value of the property.'
BINARYX = alta(
    'binaryx', 'Binaryx',
    {'categoria_slug': 'inmobiliario', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Bajo',
     'cadenas': 'No la publica', 'web': 'https://binaryx.com/',
     'aval': 'Sus condiciones identifican a Binaryx Protocol DAO LLC, sociedad de Wyoming (EE. UU.). No citan una licencia financiera ni un supervisor.',
     'nota': 'Catálogo de participaciones inmobiliarias digitales que separa la financiación de obra (sobre todo villas en Bali), los inmuebles en alquiler y un mercado secundario. Las fichas de obra no tienen la misma salida que las de alquiler. Desde España, sin confirmar.'},
    'Its terms identify Binaryx Protocol DAO LLC, a Wyoming (US) company. They cite no financial licence or supervisor.',
    'A catalogue of digital real estate fractions that separates construction funding (mostly villas in Bali), rental properties and a secondary market. Construction positions do not have the same exit as rental ones. From Spain, unconfirmed.',
    [fuente(O, 'empresa', 'Binaryx · Financiación de obra'), fuente(A_, 'empresa', 'Binaryx · Inmuebles en alquiler'),
     fuente(M, 'empresa', 'Binaryx · Mercado secundario'), fuente(T, 'documento_legal', 'Binaryx · Condiciones de servicio'),
     fuente(G, 'empresa', 'Binaryx · Guía: riesgos de las fichas de obra')],
    {O: pats(O, 'Construction Properties', 'Indonesia, Bingin, Uluwatu La Casa Española villa 4 Funds collected: 41.74%'),
     A_: pats(A_, 'Rental Properties'), M: pats(M, 'Markets Buy and sell shares of real-estate properties.'),
     T: pats(T, T_WY, T_LLC), G: pats(G, G_R1, G_R2)},
    (B('observada', 'Su web enseña proyectos en financiación de obra (como La Casa Española villa 4, en Uluwatu, al 41,74 % el 17/12/2026), inmuebles en alquiler y un mercado secundario para comprar y vender participaciones.', [O, A_, M]),
     'Its website shows projects in construction funding (such as La Casa Española villa 4, in Uluwatu, at 41.74% on 17/12/2026), rental properties and a secondary market to buy and sell fractions.'),
    (B('sin_registro_declarado', 'Sus condiciones identifican a Binaryx Protocol DAO LLC, de Wyoming (EE. UU.), y no citan licencia financiera ni supervisor.', [T]),
     'Its terms identify Binaryx Protocol DAO LLC, of Wyoming (US), and cite no financial licence or supervisor.'),
    (B('no_verificable', 'Sus condiciones excluyen territorios restringidos y sancionados, pero no publican qué países admite. No consta que se pueda desde España.', [T]),
     'Its terms exclude restricted and sanctioned territories, but do not publish which countries are accepted. There is no evidence that it can be used from Spain.'),
    [(A('fuera_ue', 'Sociedad de EE. UU. con inmuebles fuera de la UE: no consta folleto ni KID europeos y la CNMV no la supervisa.', [T]),
      'A US company with properties outside the EU: no European prospectus or KID is on record and the CNMV does not supervise it.'),
     (A('riesgo_alto', 'En las fichas de obra, la propia guía avisa de que el promotor puede retrasar o cancelar la obra y de que el mercado puede bajar el valor del inmueble.', [G]),
      'For construction listings, its own guide warns that the developer may delay or cancel construction and that the market may reduce the property’s value.'),
     (A('liquidez', 'Hay mercado secundario, pero vender depende de que haya comprador: no está asegurado.', [M]),
      'There is a secondary market, but selling depends on finding a buyer: it is not guaranteed.')])

ALTAS = [CCB, WAVIST, BINARYX]
json.dump({'fecha': FECHA, 'altas': ALTAS}, open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for a in ALTAS:
    for k in ('aval', 'nota'):
        print(a['slug'], k, len(a['publica'][k]))
print(f'propuestas.json: {len(ALTAS)} altas')
