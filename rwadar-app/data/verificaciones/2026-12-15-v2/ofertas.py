# Entrega 2026-12-15 · las ofertas del documento V3 del 15/12/2026 (sección 1), en el formato de la 2026-12-14.2:
#   O01 · alta de HYBOND (openeden-hybond): token de OpenEden Digital Limited (Bermudas) respaldado por participaciones de un
#         fondo de bonos corporativos de alto rendimiento a corto plazo que gestiona Insight Investment (BNY). Plataforma ya en el radar: openeden.
#   O02 · corrección de Liqi (liqi-creditos-empresas): NO entra. tokens.liqi.com.br y www.liqi.com.br dan hoy el reto
#         anti-bots de Cloudflare (403), también su sitemap.xml; no se elude y no hay otra fuente pública que dé la lista de
#         tramos en captación de hoy. Va a noEntran con su motivo.
# Cada dato sale de la copia de hoy de su fuente (fuentes/lecturas-ofertas.json: URL, hora UTC, HTTP y SHA-256) y cada cita
# literal se comprueba aquí contra esa copia. No toca altas-revisadas.json (lo monta la coordinación): escribe
# ofertas-nuevas.json = {"fecha", "ofertas", "noEntran", "textosEnOfertas": {slug: {español: inglés}}} (por slug, como la 2026-12-10).
#   python3 rwadar-app/data/verificaciones/2026-12-15-v2/ofertas.py
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, U, L, ESC, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo, vigencia_hasta  # noqa: E402

OFERTAS = []

# ====================================================================== HYBOND (OpenEden Digital Limited, Bermudas)
H, B, N = 'hybond', 'bma-registro', 'openeden-bma-noticia'
H_FONDO = ('Each HYBOND token is fully backed by shares of the BNY Mellon Global Short-Dated High Yield Bond Fund, USD X (Acc.) '
           '(ISIN IE00BD5CVM01), managed by Insight Investment')
H_SUBY = 'Underlying assetsBNY Mellon Global Short-Dated High Yield Bond Fund, USD X (Acc.) (ISIN IE00BD5CVM01)'
H_GLOBAL = 'A portfolio of global corporate bonds spanning diverse sectors'
H_GESTOR = 'Insight Investment, a subsidiary of BNY'
H_EMISOR = ('HYBOND is issued by OpenEden Digital Limited, a Bermuda Class F licensed digital asset business. '
            'BNY, through Insight Investment, manages the underlying fund.')
H_SINDER = ('HYBOND tokens are independently issued digital assets of the Company, do not represent any rights or interests in or '
            'against BNY Mellon, its affiliates or the BNY Mellon Global Short-Dated High Yield Bond Fund.')
H_BNYNO = 'BNY Mellon and its affiliates make no representations or warranties and accept no liability in connection with HYBOND tokens'
H_QUIEN = 'The digital asset is accessible to non-US non-retail investors who complete and pass the KYC and KYT checks.'
H_ELEG = 'Non-US accredited investors'
H_SUSC = ('Whitelisted investors deposit USDC into the HYBOND vault and receive HYBOND at the prevailing exchange rate. '
          'Subscriptions settle in T+2 Irish and US business days.')
H_REEMB = ('To redeem, investors burn HYBOND for USDC. Redemption requests join a first-in, first-out queue and settle in T+4 '
           'Irish and US business days.')
H_MIN = 'First deposit minimum: $10,000; subsequent deposits: $1,000.'
H_MINTABLA = 'Min. purchase-'
H_MINR = 'Minimum redemption: 100 HYBOND.'
H_TOPE = 'Redemptions are capped at 10% of HYBOND NAV per valuation day.'
H_REDES = 'Supported networksEthereum, BNB Chain'
H_MARCO = 'Class F license, Bermuda Digital Asset Business Act (DABA)'
H_INICIO = 'InceptionApril 2026'
H_ESTR = 'Bankruptcy-remote segregated account company'
H_COMIS = '0bps for subscription and redemption'
H_TRANSP, H_AUM, H_NAV = 'Last update: 15 Dec 2026 8AM UTC', 'AUM$5.01M', 'NAV$1.73'
H_YTM = 'Gross Portfolio Yield-to-Expected Maturity as at 31 October 2026'
H_KIID = 'KIIDFund key investor information'
H_GEO = ('OpenEden implements geo-blocking/fencing measures to restrict access to the Website from persons residing in certain '
         'jurisdictions (the "Restricted Jurisdictions").')
H_LIC = 'OpenEden Digital Limited is licensed to conduct digital asset business by the Bermuda Monetary Authority.'
B_TIPO, B_NUM, B_FECHA = 'License/Registration Type: Class F', 'Registration Number: 202403468', 'License Effective Date: 26 May 2026'
B_ACT = '(a) Issuing, selling or redeeming virtual coins, tokens or any other form of digital asset'
N_MAYO = ('In May 2026, OpenEden wholly owned Bermuda subsidiary, OpenEden Digital Limited, received a Class F Digital Asset '
          'Business License from the Bermuda Monetary Authority (BMA) under the Digital Asset Business Act 2018 (DABA).')
dice(H, '8.01%', H_FONDO, H_SUBY, H_GLOBAL, H_GESTOR, H_EMISOR, H_SINDER, H_BNYNO, H_QUIEN, H_ELEG, H_SUSC, H_REEMB, H_MIN, H_MINTABLA,
     H_MINR, H_TOPE, H_REDES, H_MARCO, H_INICIO, H_ESTR, H_COMIS, H_TRANSP, H_AUM, H_NAV, H_YTM, H_KIID, H_GEO, H_LIC)
dice(B, 'OpenEden Digital Limited', B_TIPO, B_NUM, B_FECHA, B_ACT)
dice(N, N_MAYO)  # la nota de OpenEden del 15/12 confirma que la licencia es de mayo (el 15/12 es la fecha de la nota)

TIT = 'HYBOND: token de OpenEden respaldado por un fondo de bonos corporativos de alto rendimiento a corto plazo, solo para no minoristas'
res = ('HYBOND es un token de OpenEden respaldado por participaciones de un fondo de bonos corporativos de alto rendimiento a corto '
       'plazo que gestiona Insight Investment (BNY). Solo para inversores no minoristas de fuera de EE. UU.; el primer depósito '
       'es de 10.000 USD en USDC. No te da un derecho directo frente a BNY ni frente al fondo, y para salir hay que pedir el '
       'reembolso, con plazos y límites.')
QUE = ('un token (HYBOND) emitido por OpenEden Digital Limited y respaldado por participaciones del fondo; '
       'no da derechos frente a BNY ni frente al fondo.')
desc = ('HYBOND es un token que emite OpenEden Digital Limited, sociedad de Bermudas con licencia Class F de la Autoridad Monetaria '
        'de Bermudas (BMA, registro 202403468, en vigor desde el 26/05/2026). Cada token está respaldado por participaciones del '
        'BNY Mellon Global Short-Dated High Yield Bond Fund, clase USD X (Acc.), un fondo de bonos corporativos de alto rendimiento '
        'a corto plazo de todo el mundo que gestiona Insight Investment, filial de BNY. El ISIN IE00BD5CVM01 es de ese fondo, no '
        'del token. Funciona desde abril de 2026, en Ethereum y BNB Chain. Se suscribe depositando USDC: el primer depósito '
        'mínimo es de 10.000 USD y los siguientes, de 1.000 USD; la suscripción se liquida en T+2 y el reembolso en T+4, en días '
        'hábiles de Irlanda y EE. UU. El reembolso mínimo es de 100 HYBOND, va por orden de llegada y tiene un tope del 10 % del '
        'valor total de HYBOND por día de valoración. Solo pueden entrar inversores no minoristas de fuera de EE. UU. que superen sus '
        'comprobaciones (KYC y KYT). OpenEden no cobra por suscribir ni por reembolsar; los gastos del propio fondo no figuran '
        'en la ficha de HYBOND de OpenEden. Qué se adquiere: ' + QUE)
OFERTAS.append(oferta(
    'openeden-hybond', 'openeden', 'OpenEden', TIT, 'Crédito privado', 'BM', 'USD',
    'principales', False, False, res, H, None,
    [{'etiqueta': 'Mínimo', 'valor': '10.000 USD en USDC el primer depósito; 1.000 USD los siguientes'},
     {'etiqueta': 'Quién puede invertir', 'valor': 'Solo inversores no minoristas de fuera de EE. UU. que superen las comprobaciones de OpenEden (KYC y KYT)'},
     {'etiqueta': 'Emisor', 'valor': 'OpenEden Digital Limited (Bermudas), con licencia Class F de la BMA'},
     {'etiqueta': 'Fondo', 'valor': 'BNY Mellon Global Short-Dated High Yield Bond Fund, USD X (Acc.), ISIN IE00BD5CVM01; lo gestiona Insight Investment'},
     {'etiqueta': 'Suscripción y reembolso', 'valor': 'Suscripción en T+2 y reembolso en T+4 (días hábiles de Irlanda y EE. UU.); reembolso mínimo de 100 HYBOND y tope del 10 % del valor total de HYBOND por día de valoración'},
     {'etiqueta': 'Redes', 'valor': 'Ethereum y BNB Chain'},
     {'etiqueta': 'Patrimonio', 'valor': '5,01 millones de USD (15/12/2026, 08:00 UTC)'}],
    ['Solo para inversores no minoristas de fuera de EE. UU. que superen las comprobaciones de OpenEden, y desde 10.000 USD: no es para el pequeño inversor.',
     'El token lo emite OpenEden Digital Limited, no BNY: no te da ningún derecho frente a BNY ni frente al fondo, y BNY no responde de él.',
     'Son bonos corporativos de alto rendimiento: más riesgo de impago que la deuda pública. Puedes perder dinero y no hay garantía.',
     'Para salir hay que pedir el reembolso: se paga en T+4 días hábiles, por orden de llegada, desde 100 HYBOND y con un tope del 10 % del valor total de HYBOND por día de valoración, así que puede tardar más.',
     'El 8,01 % que destaca la web de OpenEden es la rentabilidad bruta a vencimiento esperado (YTM) de la cartera del fondo a 31/10/2026: no es un interés del token ni lo que vas a cobrar.',
     'Se deposita y se cobra en USDC: riesgo de cambio frente al euro y riesgo de la stablecoin; el token añade riesgos de contrato, de wallet y de red en Ethereum o BNB Chain.',
     'El token no tiene folleto ni KID europeos (el KID que enlaza OpenEden es del fondo) y la CNMV no lo supervisa: su marco es la ley de activos digitales de Bermudas.'],
    [H, B],
    desc,
    [{'etiqueta': 'Proveedor', 'valor': 'OpenEden'},
     {'etiqueta': 'Emisor', 'valor': 'OpenEden Digital Limited (Bermudas): licencia Class F de la BMA, registro 202403468'},
     {'etiqueta': 'Gestora del fondo', 'valor': 'Insight Investment, filial de BNY'},
     {'etiqueta': 'Qué se adquiere', 'valor': QUE[0].upper() + QUE[1:]},
     {'etiqueta': 'Moneda', 'valor': 'USD (se deposita y se reembolsa en USDC)'},
     {'etiqueta': 'Identificador', 'valor': 'HYBOND (el ISIN IE00BD5CVM01 es del fondo, no del token)'}],
    [ref(f'Emisor y licencia · consulta {FES}', 'OpenEden Digital Limited (Bermudas): licencia Class F de la BMA, registro 202403468, en vigor desde el 26/05/2026', B, '2026-05-26',
         'Registro de entidades de la BMA: «Class F», «202403468», con fecha de efecto el 26 de mayo de 2026, para emitir, vender y reembolsar tokens. La licencia es de esa sociedad; no hace a BNY emisor del token.'),
     ref(f'Fondo y gestora · consulta {FES}', 'BNY Mellon Global Short-Dated High Yield Bond Fund, USD X (Acc.), ISIN IE00BD5CVM01; gestiona Insight Investment', H, None,
         f'Ficha de HYBOND: «{H_FONDO}». El ISIN es del fondo, no del token.'),
     ref(f'Quién responde · consulta {FES}', 'OpenEden Digital Limited; ni BNY ni el fondo', H, None,
         f'Ficha de HYBOND: «{H_EMISOR}» Y en sus avisos legales: los tokens «do not represent any rights or interests in or against BNY Mellon, its affiliates or the BNY Mellon Global Short-Dated High Yield Bond Fund».'),
     ref(f'Suscripción · consulta {FES}', 'Depositando USDC; se liquida en T+2 (días hábiles de Irlanda y EE. UU.)', H, None, f'Preguntas de la ficha de HYBOND: «{H_SUSC}»'),
     ref('Mínimo de inversión', 'Desde 10.000 USD en USDC el primer depósito; 1.000 USD los siguientes', H, None,
         f'Preguntas de la ficha de HYBOND: «{H_MIN}» La tabla principal de la ficha muestra un guion en el mínimo de compra.'),
     ref('Acceso desde España', 'No disponible para particulares: solo inversores no minoristas de fuera de EE. UU.; España sin confirmar', H, None,
         f'Ficha de HYBOND: «{H_QUIEN}» OpenEden bloquea además países que no enumera; no publica la lista de países admitidos.'),
     ref('Reembolso', 'En T+4 días hábiles de Irlanda y EE. UU., por orden de llegada, desde 100 HYBOND y con un tope del 10 % del valor total de HYBOND por día de valoración: no es una salida inmediata', H, None,
         f'Preguntas de la ficha de HYBOND: «{H_REEMB}» «{H_MINR}» «{H_TOPE}»'),
     ref('Patrimonio y valor', '5,01 millones de USD de patrimonio y 1,73 USD de valor de cada HYBOND a 15/12/2026, 08:00 UTC', H, '2026-12-15',
         'Apartado de transparencia de la ficha de HYBOND (última actualización: 15/12/2026, 08:00 UTC). Es un dato de transparencia, no un precio al que se compre o se venda.')],
    disp([], ['US'], [], [lit(H, 'OpenEden · ficha de HYBOND · quién puede invertir', H_QUIEN),
                          lit(H, 'OpenEden · ficha de HYBOND · avisos legales', H_GEO)],
         'OpenEden solo admite en HYBOND a inversores no minoristas de fuera de EE. UU. que superen sus comprobaciones (KYC y KYT), y bloquea además países que no enumera. No publica la lista de países admitidos: España y el resto, sin confirmar, y en ningún caso para particulares.',
         'OpenEden only admits non-US, non-retail investors who pass its KYC and KYT checks to HYBOND, and it also blocks jurisdictions it does not list. It does not publish the countries it accepts: Spain and the rest are unconfirmed, and it is never open to retail investors.'),
    {'supervisada': crit(False, 'El emisor tiene licencia Class F de la Autoridad Monetaria de Bermudas (BMA); no lo supervisa un supervisor de la UE ni está inscrito en la CNMV.', B, 'BMA · registro de entidades · OpenEden Digital Limited'),
     'documentoEspana': crit(False, 'El KID que enlaza OpenEden es del fondo, no del token; no hay folleto ni KID europeos del token.', H, 'OpenEden · ficha de HYBOND'),
     'minimoCorto': '10.000 USD', 'salidaCorta': 'Reembolso en T+4, con tope diario',
     'puntos': [{'texto': 'Licencia Class F de la BMA', 'fuente': tr(B, 'BMA · registro de entidades')},
                {'texto': 'Valor y patrimonio, en su ficha', 'fuente': tr(H, 'OpenEden · ficha de HYBOND · transparencia')}]}, {}))

# ====================================================================== inglés de las frases nuevas (británico, para rwadar-fichas-en.json)
o0 = OFERTAS[0]
EN = {
 TIT: 'HYBOND: OpenEden token backed by a short-dated high-yield corporate bond fund, for non-retail investors only',
 res: ('HYBOND is an OpenEden token backed by shares in a short-dated high-yield corporate bond fund managed by Insight Investment (BNY). '
       'It is restricted to non-US, non-retail investors; the initial deposit is USD 10,000 in USDC. It grants no direct claim against BNY '
       'or the fund, and exiting requires a redemption request, subject to settlement times and limits.'),
 desc: ('HYBOND is a token issued by OpenEden Digital Limited, a Bermuda company holding a Class F licence from the Bermuda Monetary Authority '
        '(BMA, registration 202403468, effective 26/05/2026). Each token is backed by shares in the BNY Mellon Global Short-Dated High Yield '
        'Bond Fund, USD X (Acc.) class, a global short-dated high-yield corporate bond fund managed by Insight Investment, a BNY subsidiary. '
        'ISIN IE00BD5CVM01 belongs to that fund, not to the token. It has operated since April 2026, on Ethereum and BNB Chain. You subscribe '
        'by depositing USDC: the minimum initial deposit is USD 10,000 and subsequent ones USD 1,000; subscriptions settle in T+2 and '
        'redemptions in T+4, in Irish and US business days. The minimum redemption is 100 HYBOND, requests are handled first in, first out, '
        'and redemptions are capped at 10% of HYBOND\'s total NAV per valuation day. Only non-US, non-retail investors who pass its checks (KYC and '
        'KYT) can invest. OpenEden charges nothing to subscribe or redeem; the fund\'s own costs are not shown on OpenEden\'s HYBOND page. What you acquire: '
        'a token (HYBOND) issued by OpenEden Digital Limited and backed by shares in the fund; it grants no rights against BNY or the fund.'),
}
EN.update(dict(zip([m['valor'] for m in o0['oferta']['metricas']], [
 'USD 10,000 in USDC for the initial deposit; USD 1,000 for subsequent ones',
 'Only non-US, non-retail investors who pass OpenEden\'s checks (KYC and KYT)',
 'OpenEden Digital Limited (Bermuda), holding a BMA Class F licence',
 'BNY Mellon Global Short-Dated High Yield Bond Fund, USD X (Acc.), ISIN IE00BD5CVM01; managed by Insight Investment',
 'Subscriptions in T+2 and redemptions in T+4 (Irish and US business days); minimum redemption of 100 HYBOND and a cap of 10% of HYBOND\'s total NAV per valuation day',
 'Ethereum and BNB Chain',
 'USD 5.01 million (15/12/2026, 08:00 UTC)'])))
EN.update(dict(zip([a['texto'] for a in o0['oferta']['avisos'][1:]], [
 'Only for non-US, non-retail investors who pass OpenEden\'s checks, from USD 10,000: not for small investors.',
 'The token is issued by OpenEden Digital Limited, not BNY: it gives you no rights against BNY or the fund, and BNY accepts no liability for it.',
 'These are high-yield corporate bonds: a higher default risk than government debt. You can lose money and nothing is guaranteed.',
 'To exit you must request a redemption: it is paid in T+4 business days, first in, first out, from 100 HYBOND and with a cap of 10% of HYBOND\'s total NAV per valuation day, so it may take longer.',
 'The 8.01% highlighted on the OpenEden website is the fund portfolio\'s gross yield to expected maturity as at 31/10/2026: it is not interest on the token or what you will receive.',
 'You deposit and are paid in USDC: currency risk against the euro and stablecoin risk; the token adds contract, wallet and network risks on Ethereum or BNB Chain.',
 'The token has no European prospectus or KID (the KID OpenEden links to is the fund\'s) and the CNMV does not supervise it: it falls under Bermuda\'s digital asset law.'])))
EN.update(dict(zip([c['valor'] for c in o0['documentacion']['caracteristicas']], [
 'OpenEden', 'OpenEden Digital Limited (Bermuda): BMA Class F licence, registration 202403468', 'Insight Investment, a BNY subsidiary',
 'A token (HYBOND) issued by OpenEden Digital Limited and backed by shares in the fund; it grants no rights against BNY or the fund.',
 'USD (deposited and redeemed in USDC)', 'HYBOND (ISIN IE00BD5CVM01 belongs to the fund, not the token)'])))
EN.update(dict(zip(sum([[r['etiqueta'], r['valor'], r['alcance']] for r in o0['documentacion']['referencias']], []), [
 'Issuer and licence · checked 15/12/2026', 'OpenEden Digital Limited (Bermuda): BMA Class F licence, registration 202403468, effective 26/05/2026',
 'BMA register of regulated entities: «Class F», «202403468», effective 26 May 2026, to issue, sell and redeem tokens. The licence belongs to that company; it does not make BNY the token issuer.',
 'Fund and manager · checked 15/12/2026', 'BNY Mellon Global Short-Dated High Yield Bond Fund, USD X (Acc.), ISIN IE00BD5CVM01; managed by Insight Investment',
 f'HYBOND page: «{H_FONDO}». The ISIN belongs to the fund, not the token.',
 'Who is liable · checked 15/12/2026', 'OpenEden Digital Limited; neither BNY nor the fund',
 f'HYBOND page: «{H_EMISOR}» And in its legal notices: the tokens «do not represent any rights or interests in or against BNY Mellon, its affiliates or the BNY Mellon Global Short-Dated High Yield Bond Fund».',
 'Subscription · checked 15/12/2026', 'By depositing USDC; settles in T+2 (Irish and US business days)', f'HYBOND page FAQ: «{H_SUSC}»',
 'Minimum investment', 'From USD 10,000 in USDC for the initial deposit; USD 1,000 for subsequent ones',
 f'HYBOND page FAQ: «{H_MIN}» The main table on the page shows a dash for the minimum purchase.',
 'Access from Spain', 'Not available to retail investors: non-US, non-retail investors only; Spain unconfirmed',
 f'HYBOND page: «{H_QUIEN}» OpenEden also blocks jurisdictions it does not list; it does not publish the countries it accepts.',
 'Redemption', 'In T+4 Irish and US business days, first in, first out, from 100 HYBOND and with a cap of 10% of HYBOND\'s total NAV per valuation day: not an immediate exit',
 f'HYBOND page FAQ: «{H_REEMB}» «{H_MINR}» «{H_TOPE}»',
 'Assets and value', 'USD 5.01 million in assets and USD 1.73 per HYBOND as at 15/12/2026, 08:00 UTC',
 'Transparency section of the HYBOND page (last update: 15/12/2026, 08:00 UTC). It is a transparency figure, not a price at which you can buy or sell.'])))
t0 = o0['transparencia']
EN.update({t0['supervisada']['motivo']: 'The issuer holds a Class F licence from the Bermuda Monetary Authority (BMA); it is not supervised by an EU supervisor or registered with the CNMV.',
           t0['documentoEspana']['motivo']: 'The KID that OpenEden links to belongs to the fund, not the token; there is no European prospectus or KID for the token.',
           t0['minimoCorto']: 'USD 10,000', t0['salidaCorta']: 'Redemption in T+4, with a daily cap',
           'Licencia Class F de la BMA': 'BMA Class F licence', 'Valor y patrimonio, en su ficha': 'Value and assets, on its page',
           # títulos de las fuentes que se ven en la ficha (como «Securitize · ficha de HINC · aviso»)
           'OpenEden · ficha de HYBOND': 'OpenEden · HYBOND page',
           'OpenEden · ficha de HYBOND · quién puede invertir': 'OpenEden · HYBOND page · who can invest',
           'OpenEden · ficha de HYBOND · avisos legales': 'OpenEden · HYBOND page · legal notices',
           'OpenEden · ficha de HYBOND · transparencia': 'OpenEden · HYBOND page · transparency',
           'BMA · registro de entidades': 'BMA · register of regulated entities',
           'BMA · registro de entidades · OpenEden Digital Limited': 'BMA · register of regulated entities · OpenEden Digital Limited',
           # etiquetas de métricas y características que no están en el diccionario de la web ni en rwadar-fichas-en.json
           'Quién puede invertir': 'Who can invest', 'Fondo': 'Fund', 'Suscripción y reembolso': 'Subscription and redemption',
           'Redes': 'Networks', 'Gestora del fondo': 'Fund manager', 'Moneda': 'Currency', 'Identificador': 'Identifier',
           o0['documentacion']['disponibilidad']['nota']: o0['documentacion']['disponibilidad']['notaEn'],
           'Compartir por WhatsApp: ' + TIT: 'Share on WhatsApp: ' + 'HYBOND: OpenEden token backed by a short-dated high-yield corporate bond fund, for non-retail investors only',
           'Compartir por correo: ' + TIT: 'Share by email: ' + 'HYBOND: OpenEden token backed by a short-dated high-yield corporate bond fund, for non-retail investors only'})

# ====================================================================== comprobación y salida (las aserciones de la 2026-12-14.2 y las del documento)
for x in OFERTAS:
    t = json.dumps(x, ensure_ascii=False)
    m = re.search(r'oportunidad|garantiz|invierte en|invertir en', t, re.I)
    assert not m, (x['oferta']['slug'], m and m.group(0))
    for p in x['transparencia']['puntos']:
        assert len(p['texto']) <= 40, p['texto']
        assert not re.search(r'%|rentab|garantiz|benefici|gananci|recomend|mejor', p['texto'], re.I), p['texto']
    for k in ('minimoCorto', 'salidaCorta'):
        assert len(x['transparencia'][k]) <= 40 and not re.search(r'%|rentab|garantiz|benefici|gananci|recomend|mejor', x['transparencia'][k], re.I), x['transparencia'][k]
    assert len(x['oferta']['resumen']) <= 420, (x['oferta']['slug'], len(x['oferta']['resumen']))
    assert x['documentacion']['descripcion'].split('Qué se adquiere: ')[-1] and 'Qué se adquiere: ' in x['documentacion']['descripcion']
    assert x['oferta']['disponibleEs'] is not True and x['oferta']['rentabilidad'] is None
    assert x['oferta']['vigenciaDias'] == vigencia_hasta(None) == 15
    assert not re.search(r'inmediat', x['transparencia']['salidaCorta'], re.I)
    assert not re.search(r'por token', ' '.join(m['valor'] for m in x['oferta']['metricas'] if m['etiqueta'] == 'Mínimo'))
# La cifra de YTM de la cartera (8,01) y el «apy» del JSON interno de la página (5,5263) no son del token: el 8,01 solo puede salir
# en el aviso que lo explica, y el 5,5263 en ningún sitio.
_x = OFERTAS[0]
_sin_cifras = json.dumps([_x['oferta'][k] for k in ('titulo', 'resumen', 'imagenAlt', 'metricas', 'rentabilidad', 'precio')]
                         + [a for a in _x['oferta']['avisos'] if not a['texto'].startswith('El 8,01 % que destaca')]
                         + [_x['documentacion'][k] for k in ('descripcion', 'caracteristicas', 'referencias')] + [_x['transparencia']],
                         ensure_ascii=False)
assert not re.search(r'8,01|8\.01|5,5263|5\.5263', _sin_cifras), re.search(r'8,01|8\.01|5,5263|5\.5263', _sin_cifras).group(0)
assert not re.search(r'5,5263|5\.5263', json.dumps(OFERTAS, ensure_ascii=False) + json.dumps(EN, ensure_ascii=False))
assert sum('8,01' in json.dumps(a, ensure_ascii=False) for a in _x['oferta']['avisos']) == 1
assert sum(bool(re.search(r'8[.,]01', v)) for v in EN.values()) == 1  # en el inglés, solo el aviso del YTM
assert 'openeden-hybond' not in [o['slug'] for o in ESC['ofertas']]
faltan_en = [s for s in [o0['oferta']['titulo'], o0['oferta']['resumen'], o0['documentacion']['descripcion']] if s not in EN]
assert not faltan_en, faltan_en
comprobar_grupo({'OFERTAS': OFERTAS})

LIQI = next(o for o in ESC['ofertas'] if o['slug'] == 'liqi-creditos-empresas')
NO_ENTRAN = {  # la clave no es el slug publicado: la ficha de Liqi sigue viva hasta el 16/12, no se descarta ni se retira
 'liqi': (
     'O02 · Liqi (corrección a seis tramos en captación): no entra hoy. tokens.liqi.com.br/tokens, www.liqi.com.br/tokens, '
     'www.liqi.com.br y tokens.liqi.com.br/sitemap.xml respondieron hoy (de 14:46 a 14:56 UTC) con el reto anti-bots de Cloudflare '
     '(403): no se elude. No hemos encontrado otra fuente pública admitida que dé la lista de tramos en captación de hoy, así que los seis tramos, el 20,98 % y el 19,33 % del documento no se pueden comprobar en una copia de hoy. '
     f'La ficha publicada (verificada el {LIQI["verificadaEl"][8:10]}/{LIQI["verificadaEl"][5:7]}, {LIQI["vigenciaDias"]} días) '
     'sigue con las siete emisiones del 26/11 y vale hasta el 16/12/2026 incluido: el 17/12 la base la retira sola si no se '
     'relee. Si Víctor la quiere fuera antes, es una retirada con su orden.'),
}
assert LIQI['verificadaEl'] == '2026-11-26' and LIQI['vigenciaDias'] == 20

RUTA = os.path.join(AQUI, 'ofertas-nuevas.json')
json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'noEntran': NO_ENTRAN, 'textosEnOfertas': {'openeden-hybond': dict(sorted(EN.items()))}},
          open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA, 'a').write('\n')
print(f'ofertas-nuevas.json: {len(OFERTAS)} oferta nueva ({", ".join(o["oferta"]["slug"] for o in OFERTAS)}), '
      f'{len(NO_ENTRAN)} que no entra, {len(EN)} frases en inglés')
