# Ciclo 2026-12-20 · plataformas nuevas del documento V2 del 20/12 (P01–P03): Stobox RWA Terminal (infraestructura para emisores, EE. UU.),
# Fairmint (agente de transferencias para emisores, EE. UU.) y Robotics Capital Markets (notas para profesionales; propuestas.json, lo lee
# montar-altas.py). Ninguna es oferta ni lleva invitación a invertir. Cada patrón de comprobación es un literal de
# la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-*.json). Fecha de alta editorial 20/12/2026: no es fecha de lanzamiento.
#   python3 rwadar-app/data/verificaciones/2026-12-20-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-20'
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




# ------------------------------------------------------------------ Stobox RWA Terminal (EE. UU.)
ST, S5, SA, SP, SB, SF = 'stobox-terminal', 'stobox-5010', 'stobox-abierto', 'stobox-precios', 'stobox-about', 'stobox-faq'
STOBOX = alta(
    'stobox-rwa-terminal', 'Stobox RWA Terminal',
    {'categoria_slug': 'infraestructura', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
     'cadenas': 'Base (módulo de emisión)', 'web': L[ST]['url'],
     'aval': 'Stobox Technologies Inc. (Wyoming, EE. UU.) se presenta como proveedor tecnológico no custodio: dice que no es bróker, asesor de inversión ni custodio y que la actividad regulada pasa por entidades con licencia. No hemos visto una licencia financiera propia.',
     'nota': 'Infraestructura para empresas que preparan una tokenización: organiza proyectos y documentación en una sala de datos, y su módulo Compass emite activos en Base. Abrió el 11/11/2026; el alta es gratis y la sala de datos cuesta 145 USD al mes por organización. No da acceso a ninguna inversión.'},
    'Stobox Technologies Inc. (Wyoming, US) describes itself as a non-custodial technology provider: it says it is not a broker-dealer, investment adviser or custodian and that regulated activity runs through licensed firms. We have not seen a financial licence of its own.',
    'Infrastructure for companies preparing a tokenisation: it organises projects and documents in a data room, and its Compass module issues assets on Base. It opened on 11/11/2026; registration is free and the data room costs USD 145 a month per organisation. It gives no access to any investment.',
    [fuente(ST, 'empresa', 'Stobox · RWA Terminal'),
     fuente(S5, 'empresa', 'Stobox · RWA Terminal 5.0.10: novedades desde el lanzamiento (15/11/2026)'),
     fuente(SA, 'empresa', 'Stobox · Stobox RWA Terminal is open (12/11/2026)'),
     fuente(SP, 'empresa', 'Stobox · Precios'),
     fuente(SB, 'empresa', 'Stobox · Quiénes somos'),
     fuente(SF, 'empresa', 'Stobox · Preguntas frecuentes')],
    {ST: pats(ST, 'The data room opens with the Terminal subscription, $145 per organization per month.'),
     S5: pats(S5, 'Stobox RWA Terminal opened at app.stobox.io on 11 November 2026.'),
     SA: pats(SA, 'Compass issues tokens today.', 'holding STBU by itself gives you nothing, no income and no status.'),
     SP: pats(SP, '$145', 'per organization, a month'),
     SB: pats(SB, 'Stobox Technologies Inc., incorporated in Wyoming, United States.', 'Not a broker-dealer, investment adviser, custodian or law firm. Regulated activity runs through licensed firms.'),
     SF: pats(SF, 'Stobox is a non-custodial technology provider.', 'Issuance runs primarily on Base, an Ethereum Layer-2')},
    (B('observada', 'Stobox cuenta que su RWA Terminal abrió el 11/11/2026 en app.stobox.io y ya va por la versión 5.0.10: organización, proyectos, sala de datos y el módulo Compass, que emite tokens sobre todo en Base. El alta es gratis; la sala de datos cuesta 145 USD al mes por organización.', [ST, S5, SA, SP, SF]),
     'Stobox says its RWA Terminal opened on 11/11/2026 at app.stobox.io and is now at version 5.0.10: organisation, projects, data room and the Compass module, which issues tokens mainly on Base. Registration is free; the data room costs USD 145 a month per organisation.'),
    (B('sin_registro_declarado', 'Stobox Technologies Inc. (Wyoming, EE. UU.) dice que no es bróker, asesor de inversión ni custodio, y que la actividad regulada la hacen entidades con licencia. En las páginas leídas no cita una licencia financiera propia.', [SB, SF]),
     'Stobox Technologies Inc. (Wyoming, US) says it is not a broker-dealer, investment adviser or custodian, and that regulated activity is done by licensed firms. In the pages we read it cites no financial licence of its own.'),
    (B('no_aplica_plataforma', 'Es un servicio para empresas que quieren tokenizar un activo: no ofrece una inversión ni una forma de comprar activos desde esta ficha. El acceso desde España para invertir no está confirmado.', [ST, SP]),
     'It is a service for companies that want to tokenise an asset: it offers no investment and no way to buy assets from this listing. Access from Spain to invest is not confirmed.'),
    [(A('infraestructura_b2b', 'Es software para emisores (proyectos, sala de datos y emisión), no una plataforma para invertir: RWAdar no recoge aquí ninguna oferta.', [ST, SA]),
      'It is software for issuers (projects, data room and issuance), not an investment platform: RWAdar lists no offer here.'),
     (A('sin_licencia_declarada', 'Stobox se presenta como proveedor tecnológico no custodio y dice no ser bróker ni asesor: no hemos verificado ninguna licencia financiera propia.', [SB, SF]),
      'Stobox describes itself as a non-custodial technology provider and says it is not a broker-dealer or adviser: we have not verified any financial licence of its own.'),
     (A('token_propio', 'Stobox usa su propio token, STBU, para pagar servicios; según Stobox, tenerlo no da ingresos ni derechos. RWAdar no lo trata como oferta.', [SA]),
      'Stobox uses its own token, STBU, to pay for services; according to Stobox, holding it gives no income or rights. RWAdar does not treat it as an offer.')])

# ------------------------------------------------------------------ Fairmint (EE. UU.)
FW = 'fairmint-web'
FAIRMINT = alta(
    'fairmint', 'Fairmint',
    {'categoria_slug': 'infraestructura', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
     'cadenas': 'Varias (según el proyecto)', 'web': L[FW]['url'],
     'aval': 'Fairmint se presenta como agente de transferencias registrado en la SEC desde 2023. El registro de EDGAR no se dejó leer hoy (respondió 403), así que no lo hemos comprobado. La propia Fairmint aclara que ese registro no es un respaldo de la SEC.',
     'nota': 'Infraestructura para emisores de EE. UU.: lleva en cadena el registro de accionistas de una empresa y administra sus transferencias, con el formato abierto Open Cap Table. No es una oferta ni una plataforma para invertir.'},
    'Fairmint describes itself as a transfer agent registered with the SEC since 2023. The EDGAR record could not be read today (it returned 403), so we have not checked it. Fairmint itself notes that registration is not an SEC endorsement.',
    'Infrastructure for US issuers: it keeps a company’s shareholder register onchain and administers its transfers, using the open Open Cap Table format. It is not an offering or an investment platform.',
    [fuente(FW, 'empresa', 'Fairmint · web')],
    {FW: pats(FW, 'Fairmint is an SEC-registered transfer agent operating that record onchain.', '* Registration as a transfer agent is not an endorsement of Fairmint by the Commission.', 'Registered to the SEC since\n2023')},
    (B('observada', 'Fairmint cuenta en su web que lleva en cadena el registro oficial de accionistas de empresas emisoras, con el formato abierto Open Cap Table, como base para emitir, transmitir y financiar acciones.', [FW]),
     'Fairmint says on its website that it keeps issuers’ official shareholder register onchain, using the open Open Cap Table format, as the basis for issuing, transferring and financing shares.'),
    (B('no_verificable', 'Fairmint dice ser agente de transferencias registrado en la SEC desde 2023. El registro público de la SEC (EDGAR) respondió 403 a una lectura normal hoy: no lo hemos comprobado. Ese registro no la convierte en bolsa, bróker ni custodio.', [FW]),
     'Fairmint says it has been an SEC-registered transfer agent since 2023. The SEC’s public register (EDGAR) returned 403 to a normal request today: we have not checked it. That registration does not make it an exchange, broker or custodian.'),
    (B('no_aplica_plataforma', 'Es un servicio para empresas que llevan su registro de accionistas: no vende acciones ni abre una vía de inversión. El acceso desde España para invertir no está confirmado.', [FW]),
     'It is a service for companies that keep their shareholder register: it sells no shares and opens no route to invest. Access from Spain to invest is not confirmed.'),
    [(A('infraestructura_b2b', 'Es infraestructura para emisores (registro de accionistas y transferencias), no una plataforma para invertir: RWAdar no recoge aquí ninguna oferta.', [FW]),
      'It is infrastructure for issuers (shareholder register and transfers), not an investment platform: RWAdar lists no offer here.'),
     (A('registro_no_es_aval', 'La propia Fairmint aclara que su registro como agente de transferencias no es un respaldo de la SEC ni un aval de ninguna emisión.', [FW]),
      'Fairmint itself notes that its transfer agent registration is not an SEC endorsement, nor a backing of any issuance.')])

# ------------------------------------------------------------------ Robotics Capital Markets (RCM, XMAQUINA)
RP, RT, RR, RA = 'rcm-portal', 'rcm-terminos', 'rcm-restricciones', 'rcm-aviso'
R_EMISOR = 'The Notes, represented by RCM Note Tokens, are issued solely by Humanoid Holdings Ltd. XMAQUINA Foundation does not assume any of the issuer’s obligations.'
R_LIC = 'The issuer is not licensed, registered or supervised as an investment business, collective investment scheme, deposit-taker or virtual-asset service provider in the British Virgin Islands or in any other jurisdiction.'
R_PRO = 'Primary issuance is available only to eligible investors outside Restricted Jurisdictions as specified in the Offering Documentation, who are professional client, qualified investor, institutional investor, accredited or professional investor'
R_REEMB = 'Holders of RCM Note Tokens do not have an ordinary redemption right or a right to require redemption, repurchase or cash settlement at their discretion.'
R_ACC = 'Notes are not shares in any referenced Portfolio Company and do not provide ownership or shareholder rights in that company.'
R_EEUU = 'The offering materials are unavailable to U.S. persons and to anyone resident or located in the United States.'
RCM = alta(
    'rcm-protocol-xmaquina', 'Robotics Capital Markets (RCM)',
    {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'global', 'actor': 'Emisor', 'acceso': 'Acreditado', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[RP]['url'],
     'aval': 'El emisor de las notas es Humanoid Holdings Ltd.; XMAQUINA Foundation no es emisor ni garante. Según su propio aviso, el emisor no tiene licencia ni supervisión en las Islas Vírgenes Británicas ni en otro país, y su documentación no la ha aprobado ningún supervisor.',
     'nota': 'Portal de notas tokenizadas para profesionales elegibles con exposición económica a empresas de robótica de su cartera. Las notas son deuda subordinada y sin garantía del emisor, no acciones, sin reembolso ordinario ni mercado secundario asegurado. No está abierto a EE. UU.; desde España, sin confirmar.'},
    'The notes are issued by Humanoid Holdings Ltd.; XMAQUINA Foundation is neither issuer nor guarantor. According to its own disclaimer, the issuer is not licensed or supervised in the British Virgin Islands or elsewhere, and no supervisor has approved its documentation.',
    'Tokenised-note portal for eligible professional investors seeking economic exposure to robotics companies in its portfolio. The notes are subordinated, unsecured debt of the issuer, not shares, with no ordinary redemption right or guaranteed secondary market. Not open to the US; from Spain, unconfirmed.',
    [fuente(RP, 'empresa', 'Robotics Capital Markets · portal del programa de notas'),
     fuente(RT, 'empresa', 'Robotics Capital Markets · términos de uso'),
     fuente(RR, 'empresa', 'Robotics Capital Markets · jurisdicciones restringidas'),
     fuente(RA, 'empresa', 'Robotics Capital Markets · aviso sobre los RCM Note Tokens')],
    {RP: pats(RP, 'Robotics Capital Markets', R_ACC),
     RT: pats(RT, 'Humanoid Holdings Ltd.'),
     RR: pats(RR, R_EEUU),
     RA: pats(RA, R_EMISOR, R_LIC, R_PRO, R_REEMB)},
    (B('observada', 'El portal de Robotics Capital Markets publica un programa de notas tokenizadas (RCM Note Tokens) ligadas a posiciones en empresas de su cartera, solo para profesionales elegibles. No hemos visto una serie abierta con plazo, mínimo y cupo confirmados.', [RP, RA]),
     'The Robotics Capital Markets portal publishes a programme of tokenised notes (RCM Note Tokens) linked to positions in portfolio companies, for eligible professionals only. We have not seen an open series with confirmed dates, minimum and allocation.'),
    (B('sin_registro_declarado', 'El emisor, Humanoid Holdings Ltd., dice que no tiene licencia, registro ni supervisión como negocio de inversión, fondo, depositario o proveedor de activos virtuales, ni en las Islas Vírgenes Británicas ni en otro país. XMAQUINA Foundation no es emisor ni garante.', [RA, RT]),
     'The issuer, Humanoid Holdings Ltd., says it is not licensed, registered or supervised as an investment business, fund, deposit-taker or virtual asset provider, in the British Virgin Islands or anywhere else. XMAQUINA Foundation is neither issuer nor guarantor.'),
    (B('confirmado_condicionado', 'Solo para inversores profesionales, cualificados, institucionales o acreditados fuera de las jurisdicciones restringidas; no para EE. UU. Que EE. UU. esté excluido no significa que España esté admitida: sin confirmar.', [RA, RR]),
     'Only for professional, qualified, institutional or accredited investors outside restricted jurisdictions; not for the US. The US exclusion does not mean Spain is admitted: unconfirmed.'),
    [(A('solo_profesionales', 'La emisión es solo para profesionales elegibles fuera de las jurisdicciones restringidas: no es para particulares.', [RA]),
      'Issuance is only for eligible professionals outside restricted jurisdictions: it is not for retail investors.'),
     (A('sin_licencia_declarada', 'El emisor declara que no tiene licencia ni supervisión en ningún país y que ningún supervisor ha aprobado la documentación.', [RA]),
      'The issuer states that it is not licensed or supervised anywhere and that no supervisor has approved the documentation.'),
     (A('no_son_acciones', 'Las notas no son acciones de las empresas de robótica: no dan propiedad, voto ni dividendos, y no tienen reembolso ordinario ni mercado secundario asegurado.', [RP, RA]),
      'The notes are not shares in the robotics companies: they give no ownership, vote or dividends, and have no ordinary redemption or guaranteed secondary market.')])

ALTAS = [STOBOX, FAIRMINT, RCM]
json.dump({'fecha': FECHA, 'altas': ALTAS}, open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for a in ALTAS:
    for k in ('aval', 'nota'):
        print(a['slug'], k, len(a['publica'][k]))
print(f'propuestas.json: {len(ALTAS)} altas')
