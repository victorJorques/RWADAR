# Entrega 2026-12-06 · grupo «plataformas»: alta y cambios del radar del tercer barrido del 06/12/2026.
# Cada dato, leído el 06/12/2026 como visitante (Chromium con su agente propio o curl, sin sesión): fuentes/lecturas-*.json,
# copias en fuentes/<id>.txt con su SHA-256.
# Alta: OZTokenize (Australia, mayorista). Cambios: NexBridge (cinco tokens activos y qué derecho dan los de la serie nueva),
# Luxivana (primer proyecto para mayoristas) y Axiology (colocación a profesionales y consorcio para Appia).
#   python3 rwadar-app/data/verificaciones/2026-12-06-v2/grupos/plataformas.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('oztokenize-web', 'OZTokenize Pty Ltd is authorised representative 001321301 of Capital Matters RE Services Limited, holder of AFSL 563036.',
     'For eligible wholesale clients. Subject to verification and offer terms.', 'A Nortech Labs company.',
     'Identity verification and wholesale eligibility are reviewed separately before an investor can participate in an offering.',
     'Investment opportunity For eligible wholesale investors', 'Register your interest')
dice('nexbridge-issuances', 'svMSTR MicroStrategy Incorporated ACTIVO', 'svTSLA Tesla, Inc. ACTIVO', 'svNSDQ Invesco QQQ Trust ACTIVO', 'USYLD U.S. Yield Token',
     'Último Precio $1.0727 Oferta Circulante 30,125,140 Valor Neto del Activo $32,316,029', 'NexPlace · USTBL/USDT', 'svNVDA NVIDIA', 'svSPY SPDR S&P 500 ETF Trust',
     'USGRW BlackRock Managed Index Portfolios — Growth')
dice('nexbridge-rid-da', 'authorized by the National Commission for Digital Assets (CNAD) under registration number EAD-0005',
     'the Tokens are issued as digital assets and do not constitute exchange- traded funds (ETFs), shares or units in any investment fund',
     'the Tokens constitute unsecured contractual obligations of the Issuer and do not confer on Token Holders any proprietary right in rem, security interest or beneficial ownership over the Portfolio Assets',
     'Such voting rights are not transferred to Token Holders and remain exclusively under the control of the Issuer.',
     'The minimum transaction amount for Subscriptions and Redemptions is set to USD 5,000.00, unless otherwise specified in Appendix I.',
     'in response to unsolicited requests from potential investors (reverse solicitation)',
     'Through DASPs that hold a valid license or registration in their home jurisdiction')
dice('luxivana-premium', 'AUSTRALIAN REGULATED · WHOLESALE INVESTOR ACCESS', '25 Hardy Street, North Bondi (Fund 1)', 'Min investment $25,000',
     'Available allocation $1,510,000', 'Place Order', '*Forecasts are illustrative only and not guarantees of future performance.',
     'Luxivana tokens represent a beneficial interest in an unregistered managed investment scheme. You do not hold a direct interest in any underlying asset.',
     'Wholesale investors generally receive fewer statutory disclosure protections', 'Preliminary guide only. Final verification is required before investing.',
     'CAR #1321612 of Trend Investor Services Proprietary Limited TA Trend Capital Group ACN 061 768 670 | AFSL #255475')
dice('axiology-appia', 'Axiology is forming one for the tokenised securities design stream and invites partners to join.',
     'On 20 November 2026 the Eurosystem invited market participants to join Appia', 'first experimentation round closes on 11 December 2026',
     'by 20 December 2026', 'they sell tokenised money market fund units to a bank')
dice('axiology-orchestrate', 'Orchestrate Funds will act as a tied agent of Axiology',
     'launch services to place investment funds and other corporate bonds with professional investors')
dice('axiology-web', 'supervised by the Bank of Lithuania')

ACTUALIZACIONES = []
RETIRADAS = []
OFERTAS = []

PLATAFORMAS = [
  # Australia · plataforma de tokenización para mayoristas (B2B)
  {'slug': 'oztokenize', 'nombre': 'OZTokenize',
   'publica': {'categoria_slug': 'infraestructura', 'region_slug': 'asia-pacifico', 'actor': 'Infraestructura', 'acceso': 'Acreditado', 'ticket': 'No aplica',
               'cadenas': 'No la publica', 'web': U['oztokenize-web'],
               'aval': 'OZTokenize Pty Ltd dice en su web ser representante autorizada (n.º 001321301) de Capital Matters RE Services Limited, titular de una licencia australiana de servicios financieros (AFSL 563036). No lo hemos comprobado en el registro de ASIC.',
               'nota': 'Plataforma australiana, de Nortech Labs, para tokenizar activos reales, dar de alta a los inversores y administrar la inversión. Solo para clientes mayoristas, tras verificar su identidad y esa condición; su web no publica las condiciones de ninguna oferta.'},
   'fuentes': [fuente('oztokenize-web', 'empresa', 'OZTokenize · Australian asset tokenisation')],
   'comprobaciones': {'oztokenize-web': ['authorised representative 001321301 of Capital Matters RE Services Limited, holder of AFSL 563036', 'For eligible wholesale clients',
                                         'Identity verification and wholesale eligibility are reviewed separately', 'A Nortech Labs company', 'Register your interest']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web presenta la plataforma (documentos de la inversión, alta de inversores y administración), invita a registrar interés y anuncia una inversión para mayoristas, sin publicar sus condiciones.', 'oztokenize-web'),
     'licenciaRegistro': campo('no_verificable', 'Dice ser representante autorizada n.º 001321301 de Capital Matters RE Services Limited (AFSL 563036); no lo hemos comprobado en el registro de ASIC.', 'oztokenize-web'),
     'acceso': campo('confirmado_condicionado', 'Solo clientes mayoristas admitidos, con verificación de la identidad y de esa condición antes de participar; no dice si admite a residentes de fuera de Australia.', 'oztokenize-web'),
     'alertasCriticas': [alerta('no_minorista', 'No es para el pequeño inversor: solo admite clientes mayoristas según la ley australiana.', 'oztokenize-web'),
                         alerta('licencia_de_tercero', 'La licencia es de otra empresa (Capital Matters RE Services Limited); OZTokenize actúa como su representante.', 'oztokenize-web'),
                         alerta('fuera_ue', 'Plataforma de Australia. No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.', 'oztokenize-web')]}},
]

CAMBIOS_RADAR = {
  'nexbridge': {
    'fuentesNuevas': [fuente('nexbridge-rid-da', 'empresa', 'NexBridge · Documento de información (RID) de la serie de acciones, índices y carteras')],
    'comprobaciones': {'nexbridge-rid-da': ['registration number EAD-0005', 'svMSTR \\(MicroStrategy Incorporated\\)',
                                            'do not constitute exchange- ?traded funds \\(ETFs\\), shares or units in any investment fund',
                                            'unsecured contractual obligations of the Issuer', 'voting rights are not transferred to Token Holders',
                                            'minimum transaction amount for Subscriptions and Redemptions is set to USD 5,000\\.00', 'reverse solicitation']},
    'campos': {
      'estadoOperativo': campo('observada', 'Su web da hoy cinco tokens como activos: USTBL (30.125.140 en circulación, valor liquidativo total de 32.316.029 USD y último precio de 1,0727 USD; en NexPlace, Bitfinex, Coinstore y XT) y, de su serie nueva, svMSTR, svTSLA, svNSDQ y USYLD, ligados a MicroStrategy, Tesla, el fondo Invesco QQQ y un fondo de renta de JPMorgan. Los demás (svNVDA, svSPY, USGRW y otros) figuran como «próximamente».', 'nexbridge-emisiones'),
      'acceso': campo('confirmado_condicionado', 'La suscripción directa (mesa OTC, al valor liquidativo) es principalmente para inversores profesionales e institucionales, con verificación (KYC) y cartera autorizada; en la serie de acciones, índices y carteras, cada suscripción o reembolso es de 5.000 USD como mínimo. Fuera de El Salvador solo se venden a través de proveedores con licencia en su país o a petición del propio inversor. Excluye a personas de EE. UU. y de regiones sancionadas.', 'nexbridge-faq', 'nexbridge-rid-da')},
    'alertasNuevas': [alerta('no_son_acciones', 'Sus tokens de acciones, índices y carteras (svMSTR, svTSLA, svNSDQ, USYLD) no son acciones ni participaciones de un fondo: según su documento de información son una deuda sin garantía del emisor, sin propiedad sobre los activos que la respaldan y sin derecho de voto.', 'nexbridge-rid-da')],
    'motivo': 'Barrido B3-O32–O36: la web actual del emisor (sv.nexbridge.finance) da cinco tokens como activos. Se describe en el radar, por familia, sin crear fichas de oferta: no son aperturas del 06/12 ni tienen acceso comprobado desde España.'},
  'luxivana': {
    'fuentesNuevas': [fuente('luxivana-premium', 'empresa', 'Luxivana · Acceso mayorista (25 Hardy Street, North Bondi, Fund 1)')],
    'comprobaciones': {'luxivana-premium': ['WHOLESALE INVESTOR ACCESS', '25 Hardy Street, North Bondi \\(Fund 1\\)', 'Min investment \\$25,000',
                                            'Forecasts are illustrative only and not guarantees of future performance',
                                            'Luxivana tokens represent a beneficial interest in an unregistered managed investment scheme',
                                            'Wholesale investors generally receive fewer statutory disclosure protections', 'CAR #1321612', 'AFSL #255475']},
    'campos': {
      'estadoOperativo': campo('observada', 'Su página para mayoristas enseña un primer proyecto, 25 Hardy Street, en North Bondi (Sídney), «Fund 1», con un mínimo de 25.000 dólares, una asignación disponible de 1.510.000 dólares y un botón para cursar la orden. Sus previsiones son ilustrativas; no hemos comprobado sus documentos ni que la suscripción esté abierta.', 'luxivana-premium', 'luxivana-web'),
      'acceso': campo('confirmado_condicionado', 'Solo inversores mayoristas según la ley australiana, tras un cuestionario y una verificación final; no publica si admite a residentes de fuera de Australia.', 'luxivana-premium')},
    'alertasNuevas': [alerta('no_minorista', 'Solo para inversores mayoristas, que según su propia web reciben menos protección legal. Sus tokens son una participación en un fondo no registrado, no la propiedad directa del inmueble.', 'luxivana-premium')],
    'motivo': 'Barrido B3-O39: se actualiza la ficha que ya existía con lo que hoy enseña su página para mayoristas; North Bondi no entra como oferta (pendiente de documentos).'},
  'axiology': {
    'fuentesNuevas': [fuente('axiology-orchestrate', 'empresa', 'Axiology · Acuerdo con Orchestrate Funds para colocar fondos y bonos entre profesionales (14/10/2026)'),
                      fuente('axiology-appia', 'empresa', 'Axiology · Convocatoria de un consorcio para Appia, del Eurosistema (06/12/2026)')],
    'comprobaciones': {'axiology-orchestrate': ['Orchestrate Funds will act as a tied agent of Axiology', 'place investment funds and other corporate bonds with professional investors'],
                       'axiology-appia': ['Axiology is forming one for the tokenised securities design stream', 'On 20 November 2026 the Eurosystem invited market participants',
                                          'first experimentation round closes on 11 December 2026', 'by 20 December 2026']},
    'campos': {
      'estadoOperativo': campo('observada', 'Su web ofrece a empresas emitir bonos tokenizados, llevar un registro digital de acciones y acceder a fondos monetarios, y dice haber registrado acciones por 400 millones de euros. Desde octubre coloca fondos y bonos entre inversores profesionales con Orchestrate Funds como agente vinculado, y el 06/12/2026 llamó a formar un consorcio para las pruebas de Appia, del Eurosistema.', 'axiology-web', 'axiology-orchestrate', 'axiology-appia')},
    'motivo': 'Barrido (plataformas y noticias): canal de colocación a profesionales anunciado en octubre y convocatoria de consorcio para Appia; no es una selección oficial ni un producto.'},
}

DESCARTES = {
  'Nexfolio, Homeshare': 'Vigilancia: prelanzamiento con acceso anticipado; la página de la FMA de Nueva Zelanda sobre Homeshare responde 403 hoy (no se elude).',
  'Barzah Capital, Apex Digital 3.0, Commercial Bank (Catar)': 'No entran: son pruebas del laboratorio de activos digitales del QFC, no plataformas abiertas al público.',
  'ETTIOS': 'Excluida, como pide el barrido (circular del supervisor).',
  'Wenia (Bancolombia), Hashgreed (Nigeria)': 'Vigilancia: sin oferta de activos reales tokenizados comprobada hoy en su web.',
  'Myriad Capital, Orchestrate Funds': 'No son fichas aparte: canales de Axiology (ya en el radar). La integración de Myriad figura como próxima, con datos de ejemplo.',
  'Banco Coinag': 'Su web responde 403 hoy (no se elude).',
  'Musicow, Kasa': 'Sus páginas no se dejaron leer hoy (0 caracteres y error de conexión).',
  'Lena Buró': 'Pendiente: su web enseña el proyecto, pero falta el precio y el contrato de la unidad concreta.',
  'Shard': 'Ya está en el radar; hoy su web anuncia una beta privada y su texto se ajusta en cambios-radar.json. Su texto base (aval y nota) nombra todavía a Shard Developers Ltd, de Abuja: cambiarlo necesita orden de la dirección.',
  'NexBridge, Luxivana (texto base)': 'Su nota pública dice todavía que las acciones de NexBridge están «próximamente» y Luxivana figura como «Minorista»: los textos base no se cambian en un ciclo; se avisa a la dirección.',
}

# ------------------------------------------------------------------ textos en inglés (todo texto nuevo)
TEXTOS_EN = {}
EN = {
  'oztokenize': [
    'OZTokenize Pty Ltd says on its website that it is an authorised representative (no. 001321301) of Capital Matters RE Services Limited, holder of an Australian financial services licence (AFSL 563036). We have not checked it in the ASIC register.',
    'Australian platform, part of Nortech Labs, for tokenising real assets, onboarding investors and administering the investment. For wholesale clients only, after verifying their identity and that status; its website does not publish the terms of any offer.',
    'Its website presents the platform (investment documents, investor onboarding and administration), invites visitors to register their interest and announces an investment for wholesale investors, without publishing its terms.',
    'It says it is authorised representative no. 001321301 of Capital Matters RE Services Limited (AFSL 563036); we have not checked it in the ASIC register.',
    'Eligible wholesale clients only, with identity and wholesale status verified before taking part; it does not say whether it accepts residents outside Australia.',
    'It is not for small investors: it only accepts wholesale clients under Australian law.',
    'The licence belongs to another company (Capital Matters RE Services Limited); OZTokenize acts as its representative.',
    'Australian platform. It has no European prospectus or KID and the CNMV does not supervise it: what it offers is governed by the law of its country.'],
}
for _p in PLATAFORMAS:
    _r, _pub = _p['radar'], _p['publica']
    _es = [_pub['aval'], _pub['nota'], _r['estadoOperativo']['detalle'], _r['licenciaRegistro']['detalle'], _r['acceso']['detalle']] + [a['detalle'] for a in _r['alertasCriticas']]
    assert len(_es) == len(EN[_p['slug']]), _p['slug']
    TEXTOS_EN.update(zip(_es, EN[_p['slug']]))
_c = CAMBIOS_RADAR
TEXTOS_EN[_c['nexbridge']['campos']['estadoOperativo']['detalle']] = (
    'Its website shows five tokens as live today: USTBL (30,125,140 in circulation, a total net asset value of USD 32,316,029 and a last price of USD 1.0727; on NexPlace, '
    'Bitfinex, Coinstore and XT) and, from its new series, svMSTR, svTSLA, svNSDQ and USYLD, linked to MicroStrategy, Tesla, the Invesco QQQ fund and a JPMorgan income fund. '
    'The rest (svNVDA, svSPY, USGRW and others) are shown as «coming soon».')
TEXTOS_EN[_c['nexbridge']['campos']['acceso']['detalle']] = (
    'Direct subscription (OTC desk, at net asset value) is mainly for professional and institutional investors, with verification (KYC) and a whitelisted wallet; in the '
    'equity, index and portfolio series, each subscription or redemption is for at least USD 5,000. Outside El Salvador they are sold only through providers licensed in '
    'their own country or at the investor\'s own request. It excludes US persons and sanctioned regions.')
TEXTOS_EN[_c['nexbridge']['alertasNuevas'][0]['detalle']] = (
    'Its equity, index and portfolio tokens (svMSTR, svTSLA, svNSDQ, USYLD) are not shares or fund units: according to its information document they are an unsecured debt of '
    'the issuer, with no ownership of the assets backing them and no voting rights.')
TEXTOS_EN[_c['luxivana']['campos']['estadoOperativo']['detalle']] = (
    'Its page for wholesale investors shows a first project, 25 Hardy Street, in North Bondi (Sydney), «Fund 1», with a minimum of 25,000 dollars, an available allocation of '
    '1,510,000 dollars and a button to place an order. Its forecasts are illustrative; we have not checked its documents or that subscription is open.')
TEXTOS_EN[_c['luxivana']['campos']['acceso']['detalle']] = (
    'Wholesale investors under Australian law only, after a questionnaire and a final verification; it does not say whether it accepts residents outside Australia.')
TEXTOS_EN[_c['luxivana']['alertasNuevas'][0]['detalle']] = (
    'For wholesale investors only, who according to its own website receive less legal protection. Its tokens are an interest in an unregistered fund, not direct ownership of the property.')
TEXTOS_EN[_c['axiology']['campos']['estadoOperativo']['detalle']] = (
    'Its website offers companies the issuance of tokenised bonds, a digital share register and access to money market funds, and says it has registered shares worth 400 '
    'million euros. Since October it places funds and bonds with professional investors with Orchestrate Funds as its tied agent, and on 06/12/2026 it called for a consortium '
    'for the Eurosystem\'s Appia trials.')

if __name__ == '__main__': comprobar_grupo(globals())
