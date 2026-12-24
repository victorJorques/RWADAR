# Entrega 2026-12-24 · plataformas nuevas: las tres preparadas el 20/12 (Stobox RWA Terminal, Fairmint y Robotics Capital Markets; esperaban a
# que DTCC se dejara leer para poder re-fechar el radar entero) y cuatro del documento del 24/12 que el radar no tenía: Onyze (España), Dinari
# (EE. UU.), Kinexys Digital Assets de J.P. Morgan (EE. UU.) y Clearpool (crédito en cadena). Ninguna lleva invitación a invertir. Cada patrón de
# comprobación es un literal de la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-*.json).
#   python3 rwadar-app/data/verificaciones/2026-12-24-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-24'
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

# ------------------------------------------------------------------ Onyze (España)
OW, OL, ON = 'onyze-web', 'onyze-legal', 'onyze-noticia'
ONYZE = alta(
    'onyze', 'Onyze',
    {'categoria_slug': 'infraestructura', 'region_slug': 'espana', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
     'cadenas': 'No la publica', 'web': L[OW]['url'],
     'aval': 'Onyze Digital Assets S.L. dice en su web que la regulan la ley andorrana de activos digitales y el régimen español de registro de valores (ERIR). El 15/12/2026 anunció la autorización MiCA de la CNMV, pero, según ella misma, no puede prestar esos servicios hasta completar su inscripción.',
     'nota': 'Tecnología española de custodia de activos digitales para bancos, gestoras y fintech: guarda las claves y da soporte a emisiones de valores tokenizados. Según su web, custodia más de 650 millones de euros y ha participado en más de 25 emisiones. No vende inversiones a particulares.'},
    'Onyze Digital Assets S.L. says on its website that it is regulated under Andorra’s digital assets law and Spain’s securities registration regime (ERIR). On 15/12/2026 it announced a MiCA authorisation from the CNMV but, by its own account, it cannot provide those services until its registration is completed.',
    'Spanish custody technology for digital assets, aimed at banks, asset managers and fintechs: it holds the keys and supports issues of tokenised securities. According to its website, it has over EUR 650 million in custody and has taken part in more than 25 issues. It sells no investments to individuals.',
    [fuente(OW, 'empresa', 'Onyze · web'),
     fuente(OL, 'empresa', 'Onyze · información legal'),
     fuente(ON, 'prensa', 'BitDiario · Onyze anuncia la autorización MiCA de la CNMV (17/12/2026)')],
    {OW: pats(OW, '+650M€ AuC', '+25 tokenized issues', 'We are regulated by the Llei de Actius Digitals and ERIR, among other regulations.'),
     OL: pats(OL, 'Onyze Digital Assets S.L.'),
     ON: pats(ON, 'la empresa podrá empezar a prestar los servicios autorizados cuando se completen los trámites societarios y administrativos pendientes y las formalidades de inscripción')},
    (B('observada', 'Su web presenta custodia propia de claves, gestión de wallets y soporte a emisiones tokenizadas para bancos, gestoras y fintech; dice sumar más de 650 millones de euros en custodia y más de 25 emisiones. Son cifras de la empresa.', [OW]),
     'Its website offers in-house key custody, wallet management and support for tokenised issues for banks, asset managers and fintechs; it claims over EUR 650 million in custody and more than 25 issues. These are the company’s own figures.'),
    (B('no_verificable', 'Onyze anunció el 15/12/2026 la autorización MiCA de la CNMV para custodia, ejecución, recepción y transmisión de órdenes y transferencias. Según su propio texto, falta completar la inscripción: hasta verla en el registro no la damos por operativa.', [ON, OW]),
     'On 15/12/2026 Onyze announced a MiCA authorisation from the CNMV for custody, execution, reception and transmission of orders, and transfers. By its own account the registration is still to be completed: until we see it in the register we do not treat it as operational.'),
    (B('no_aplica_plataforma', 'Es un servicio para entidades financieras y empresas: no hay alta para que un particular invierta desde esta ficha.', [OW, OL]),
     'It is a service for financial institutions and companies: there is no sign-up for individuals to invest from this listing.'),
    [(A('autorizacion_en_tramite', 'La autorización MiCA está anunciada por la empresa y pendiente de inscripción: no la trates todavía como un proveedor operativo.', [ON]),
      'The MiCA authorisation has been announced by the company and is pending registration: do not treat it as an operational provider yet.'),
     (A('infraestructura_b2b', 'Es tecnología para bancos, gestoras y empresas, no una plataforma para invertir: RWAdar no recoge aquí ninguna oferta.', [OW]),
      'It is technology for banks, asset managers and companies, not an investment platform: RWAdar lists no offer here.')])

# ------------------------------------------------------------------ Dinari (EE. UU.)
DW, DD, DR = 'dinari-web', 'dinari-docs', 'dinari-restricciones'
DINARI = alta(
    'dinari', 'Dinari',
    {'categoria_slug': 'acciones-y-capital-privado', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Empresas', 'ticket': 'No aplica',
     'cadenas': 'Varias', 'web': L[DW]['url'],
     'aval': 'Dinari, Inc. (EE. UU.) dice que compra las acciones y las guarda en una cuenta de valores, y que el cumplimiento se aplica en cada token. En las páginas leídas hoy no cita un número de licencia, y no lo hemos comprobado en un registro oficial.',
     'nota': 'Acciones y ETF de EE. UU. tokenizados (dShares), con más de 700 valores según su web. Vende la tecnología a otras plataformas, que son las que atienden al cliente final. Dice estar en 92 jurisdicciones, pero no publica la lista en su web: España, sin confirmar.'},
    'Dinari, Inc. (US) says it buys the shares and holds them in a brokerage account, and that compliance is enforced in each token. In the pages read today it cites no licence number, and we have not checked it in an official register.',
    'Tokenised US shares and ETFs (dShares), with over 700 securities according to its website. It sells the technology to other platforms, which serve the end customer. It says it is available in 92 jurisdictions but does not publish the list on its website: Spain, unconfirmed.',
    [fuente(DW, 'empresa', 'Dinari · web'),
     fuente(DD, 'documento_tecnico', 'Dinari · documentación para integradores'),
     fuente(DR, 'documento_legal', 'Dinari · países y sectores no admitidos')],
    {DW: pats(DW, 'dShares are available in 92 jurisdictions including the U.S.', 'Dinari acquires the underlying securities in a custodial brokerage account', 'Dividends are paid in USD+ stablecoin on the issuer’s schedule.'),
     DD: pats(DD, 'Dinari is infrastructure for tokenized real-world assets.', 'blockchain tokens backed 1:1 by real securities, mostly U.S. equities'),
     DR: pats(DR, 'Unsupported Countries', 'Croatia', 'Slovenia', 'Canada')},
    (B('observada', 'Su web y su documentación describen un servicio en marcha: tokens respaldados uno a uno por acciones y ETF, que se crean o se queman cuando la operación se liquida en una cuenta de valores real. Los dividendos se pagan en su moneda estable USD+.', [DW, DD]),
     'Its website and documentation describe a live service: tokens backed one to one by shares and ETFs, minted or burned once the trade settles in a real brokerage account. Dividends are paid in its USD+ stablecoin.'),
    (B('no_verificable', 'Dinari habla de cumplimiento y de una cuenta de valores custodiada, pero las páginas leídas hoy no dan un número de licencia ni el nombre de la entidad regulada que ejecuta las órdenes.', [DW, DD]),
     'Dinari refers to compliance and a custodial brokerage account, but the pages read today give no licence number or name of the regulated entity that executes the orders.'),
    (B('no_verificable', 'Dice operar en 92 jurisdicciones a través de socios. Su documentación excluye Canadá y, entre otros, a Croacia y Eslovenia, que son de la UE. España no aparece ni admitida ni excluida: sin confirmar.', [DW, DR]),
     'It says it operates in 92 jurisdictions through partners. Its documentation excludes Canada and, among others, Croatia and Slovenia, which are in the EU. Spain is listed neither as accepted nor as excluded: unconfirmed.'),
    [(A('proveedor_no_emisor', 'Dinari trabaja con otras plataformas: las condiciones, el mínimo y el país admitido los fija la que te atienda.', [DW, DD]),
      'Dinari works with other platforms: the terms, minimum and accepted countries are set by the one that serves you.'),
     (A('acceso_no_confirmado', 'Que diga 92 jurisdicciones no confirma que esté disponible en España: no hemos visto la lista.', [DW]),
      'Saying 92 jurisdictions does not confirm it is available in Spain: we have not seen the list.')])

# ------------------------------------------------------------------ Kinexys Digital Assets (J.P. Morgan)
KD, KW = 'kinexys-da', 'kinexys-web'
KINEXYS = alta(
    'kinexys-digital-assets', 'Kinexys Digital Assets (J.P. Morgan)',
    {'categoria_slug': 'infraestructura', 'region_slug': 'ee-uu', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
     'cadenas': 'Red propia y cadenas públicas', 'web': L[KD]['url'],
     'aval': 'Es la plataforma de cadena de bloques del banco estadounidense J.P. Morgan. Que el banco esté supervisado no avala los activos que otras entidades emitan con esta tecnología: cada fondo o bono tiene su emisor y su documentación.',
     'nota': 'Plataforma de J.P. Morgan para que bancos, gestoras e infraestructuras de mercado creen, muevan y liquiden activos tokenizados. Dice haber dado soporte a la emisión de fondos monetarios tokenizados en una cadena pública. No está abierta a particulares.'},
    'This is the blockchain platform of the US bank J.P. Morgan. The bank being supervised does not endorse the assets that other entities issue with this technology: each fund or bond has its own issuer and documentation.',
    'J.P. Morgan’s platform for banks, asset managers and market infrastructures to create, move and settle tokenised assets. It says it has supported the issuance of tokenised money market funds on a public blockchain. It is not open to individuals.',
    [fuente(KD, 'empresa', 'J.P. Morgan · Kinexys Digital Assets'),
     fuente(KW, 'empresa', 'J.P. Morgan · Kinexys')],
    {KD: pats(KD, 'Kinexys Digital Assets has supported the issuance of tokenized assets, such as money market funds, to allow for on-chain subscriptions, redemptions and transfers on public blockchain.'),
     KW: pats(KW, 'MOVE, PROGRAM & SETTLE MONEY')},
    (B('observada', 'J.P. Morgan ofrece Kinexys Digital Assets como plataforma de tokenización para varios tipos de activo y cuenta que ha dado soporte a fondos monetarios tokenizados con suscripciones, reembolsos y traspasos en una cadena pública.', [KD, KW]),
     'J.P. Morgan offers Kinexys Digital Assets as a multi-asset tokenisation platform and says it has supported tokenised money market funds with subscriptions, redemptions and transfers on a public blockchain.'),
    (B('no_aplica_plataforma', 'La presta un banco, J.P. Morgan. Las páginas leídas no detallan una licencia propia de la plataforma: la autorización que importa es la de cada emisor y la de cada producto.', [KD, KW]),
     'It is provided by a bank, J.P. Morgan. The pages read give no separate licence for the platform: the authorisation that matters is that of each issuer and product.'),
    (B('no_aplica_plataforma', 'Es para bancos, entidades financieras, empresas web3 e infraestructuras de mercado, que contactan con el banco. No hay alta ni mínimo para particulares, tampoco desde España.', [KD]),
     'It is for banks, financial institutions, web3 companies and market infrastructures, which contact the bank. There is no sign-up or minimum for individuals, in Spain or elsewhere.'),
    [(A('infraestructura_b2b', 'Es infraestructura para instituciones, no una plataforma para invertir: RWAdar no recoge aquí ninguna oferta.', [KD]),
      'It is infrastructure for institutions, not an investment platform: RWAdar lists no offer here.'),
     (A('registro_no_es_aval', 'Que la tecnología sea de un gran banco no asegura el capital ni la calidad de los activos que otros emitan con ella.', [KD, KW]),
      'The technology coming from a large bank does not guarantee the capital or quality of the assets others issue with it.')])

# ------------------------------------------------------------------ Clearpool
CW, CD, CP = 'clearpool-web', 'clearpool-docs', 'clearpool-paises'
CLEARPOOL = alta(
    'clearpool', 'Clearpool',
    {'categoria_slug': 'credito-privado', 'region_slug': 'global', 'actor': 'Marketplace', 'acceso': 'Institucional', 'ticket': 'No aplica',
     'cadenas': 'Ethereum, Optimism, Base, Arbitrum, Mantle, Plume', 'web': L[CW]['url'],
     'aval': 'En las páginas leídas hoy no declara ninguna licencia financiera ni supervisor. Cita a Hex Trust como socio de custodia, y su propia web aclara que la información no es una oferta en ningún país.',
     'nota': 'Mercado de crédito en cadena: empresas de trading, fintech y pagos piden prestado y otros aportan el dinero en bóvedas. Su web da 965 millones de dólares prestados desde 2021 y 30 millones depositados ahora. Tiene token propio (CLEAR), que RWAdar no trata como oferta.'},
    'In the pages read today it declares no financial licence or supervisor. It names Hex Trust as its custody partner, and its own website notes that the information is not an offer in any country.',
    'Onchain credit market: trading, fintech and payments firms borrow while others supply the money through vaults. Its website reports USD 965 million lent since 2021 and USD 30 million deposited now. It has its own token (CLEAR), which RWAdar does not treat as an offer.',
    [fuente(CW, 'empresa', 'Clearpool · web'),
     fuente(CD, 'documento_tecnico', 'Clearpool · documentación'),
     fuente(CP, 'documento_legal', 'Clearpool · países restringidos')],
    {CW: pats(CW, '$965M', 'TOTAL LOANS ORIGINATED', '$30M', 'does not constitute an offer to buy or sell'),
     CD: pats(CD, 'Credit vaults: the core marketplace, lending to vetted institutions such as trading firms, fintechs and payments companies', 'In strategic partnership with Hex Trust'),
     CP: pats(CP, 'Nationals and residents of the following countries are restricted from using the Clearpool app:')},
    (B('observada', 'Su web muestra 965 millones de dólares prestados en total, 30 millones depositados y 10 millones en intereses pagados. Prepara su llegada al XRP Ledger, que todavía no está abierta. Son cifras de la plataforma.', [CW, CD]),
     'Its website shows USD 965 million lent in total, USD 30 million deposited and USD 10 million in interest paid. It is preparing its arrival on the XRP Ledger, which is not open yet. These are the platform’s own figures.'),
    (B('sin_registro_declarado', 'Ni la web ni la documentación leídas hoy citan una licencia financiera propia. La custodia con licencia que menciona es la de su socio, Hex Trust.', [CW, CD]),
     'Neither the website nor the documentation read today cites a financial licence of its own. The licensed custody it mentions is that of its partner, Hex Trust.'),
    (B('no_verificable', 'Publica una lista de países restringidos en la que no figura España, pero no estar excluido no significa que esté admitida: sin confirmar. Algunas vías exigen verificar la identidad y ser una contraparte regulada.', [CP, CD]),
     'It publishes a list of restricted countries that does not include Spain, but not being excluded does not mean it is accepted: unconfirmed. Some routes require identity checks and being a regulated counterparty.'),
    [(A('riesgo_alto', 'Es crédito a empresas sin una garantía pública: si un prestatario no paga, quien aportó el dinero puede perderlo.', [CD]),
      'It is lending to companies with no public guarantee: if a borrower does not repay, those who supplied the money can lose it.'),
     (A('sin_licencia_declarada', 'No hemos visto una licencia financiera propia en sus páginas: comprueba quién responde antes de aportar dinero.', [CW, CD]),
      'We have not seen a financial licence of its own on its pages: check who is accountable before committing money.')])

ALTAS = [STOBOX, FAIRMINT, RCM, ONYZE, DINARI, KINEXYS, CLEARPOOL]
json.dump({'fecha': FECHA, 'altas': ALTAS}, open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for a in ALTAS:
    for k in ('aval', 'nota'):
        print(a['slug'], k, len(a['publica'][k]))
print(f'propuestas.json: {len(ALTAS)} altas')
