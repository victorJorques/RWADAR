# Entrega 2026-12-16.2 · BlackRock HKD, Taikang, USTNT, grBENJI, SilverBits y HINC (paquete V4, sección 2), cada dato leído hoy:
#   · BlackRock: mínimos de las clases tokenizadas (datos clave y folleto de BlackRock Hong Kong), sin mercado secundario.
#   · Taikang: la política admite depósitos e instrumentos monetarios; segundo canal del mismo fondo en EX.IO (TKUSD).
#   · USTNT: las dos series con su enlace y el plazo de reembolso, contado desde que el custodio cobra la venta.
#   · grBENJI: segundo canal, EX.IO (solo profesionales). La nota de HashKey da 404 en su web: se cita la copia de PR Newswire.
#     Su centro de ayuda sigue respondiendo 403 (comprobación anti-bots): no se elude y mínimo y reembolso siguen «sin leer».
#   · SilverBits: fuera el precio del 28/11. · HINC: qué excluye de EE. UU. y T+1 como objetivo (dos horas límite distintas).
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/releidas/asia.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import FECHA, FES, U, dice, actualizar, comprobar_grupo, ref, aviso, lit  # noqa: E402

ACTUALIZACIONES, DESCARTES = [], {}


def sumar_fuentes(a, *fids):
    for f in fids:
        for lista in (a['documentacion']['fuentes'], a['oferta']['fuentesActuales']):
            if U[f] not in lista:
                lista.append(U[f])


def referencia(a, inicio):
    return next(x for x in a['documentacion']['referencias'] if x['etiqueta'].startswith(inicio))


# ---------------------------------------------------------------- BlackRock HKD Digital Liquidity Fund
dice('bhkd-kfs', 'Minimum initial subscription and Class D OnChain (Distributing) HKD10 Minimum holding: Class D OnChain (Accumulating) HKD10',
     'Minimum subsequent subscription Class D OnChain (Distributing) HKD1 and Minimum redemption: Class D OnChain (Accumulating) HKD1',
     'Distributing Classes of Units of the Fund seek to maintain a constant net asset value per Unit of HKD10.00.',
     'The NAV per Unit of Accumulating Class(es) of Units will fluctuate.',
     'There is no peer-to-peer transfer or trading on any secondary markets for the tokenized Units.')
B_MIN = 'Retail investors may only subscribe for, or redeem, tokenized Units in the form of Tokens via an Eligible Distributor.'
dice('bhkd-kfs', B_MIN)
# Tabla «Investment minima» del folleto, en el orden de sus nueve clases: la segunda fila es la I OnChain (Distributing).
dice('bhkd-folleto', 'The following investment minima apply to the Sub-Fund', 'HKD10,000,000 HKD100,000 HKD10 HKD1', 'Class I OnChain')
a = actualizar('blackrock-hkd-digital-liquidity', cambios=[
    ('Tiene participaciones tokenizadas y convencionales, y admite',
     'Sus clases tokenizadas para particulares (D OnChain) empiezan en 10 HKD, solo a través de distribuidores autorizados en Hong Kong. Admite'),
    ('Fondo monetario de valor liquidativo constante (CNAV), según la SFC', 'Fondo monetario CNAV, según la SFC: las clases de reparto buscan mantener 10 HKD por participación; la de acumulación fluctúa'),
    ('BlackRock no publica en su web el mínimo ni qué distribuidores lo venden: compruébalo antes.',
     'BlackRock no dice en su web qué distribuidores venden las clases tokenizadas: compruébalo antes.'),
    ('Es un fondo monetario de valor constante (CNAV). Ofrece participaciones tokenizadas, registradas en blockchain, y convencionales, por canales tradicionales y digitales.',
     'Es un fondo monetario de valor constante (CNAV): las clases de reparto buscan mantener 10 HKD por participación, sin asegurarlo, y el valor de la de acumulación sube y baja. '
     'Ofrece participaciones tokenizadas, registradas en blockchain, y convencionales. En las dos clases D OnChain se entra y se mantiene desde 10 HKD, y se añade o se retira desde 1 HKD; '
     'la clase I OnChain, para inversores institucionales, pide 10.000.000 HKD de entrada. Los particulares solo pueden comprar y devolver tokens a través de un distribuidor autorizado, y no hay mercado secundario ni traspasos entre usuarios.'),
    ('Sin mínimo publicado en la web de BlackRock', 'Desde 10 HKD en las clases tokenizadas D OnChain; después, desde 1 HKD'),
    ('Por el distribuidor; BlackRock no publica plazos en esta página', 'Desde 1 HKD, a través del distribuidor autorizado; sin mercado secundario'),
    ('"minimoCorto": "Sin mínimo publicado"', '"minimoCorto": "10 HKD"'),
], nota='Mínimos leídos en los documentos oficiales: 10 HKD en las clases D OnChain (1 HKD después) y 10.000.000 HKD en la I OnChain, institucional. Sin mercado secundario.')
a['oferta']['metricas'].insert(0, {'etiqueta': 'Mínimo', 'valor': '10 HKD en las clases D OnChain; 10.000.000 HKD en la I OnChain (institucionales)'})
a['oferta']['avisos'].append(aviso('No hay mercado secundario ni traspasos entre usuarios: las participaciones tokenizadas solo se compran y se devuelven a través de un distribuidor autorizado.'))
r = referencia(a, 'Mínimo de inversión')
r['fuente'], r['alcance'] = U['bhkd-kfs'], 'Datos clave del fondo, clases tokenizadas (BlackRock Hong Kong): 10 HKD para entrar y mantener; 1 HKD para añadir o retirar.'
r = referencia(a, 'Reembolso')
r['fuente'], r['alcance'] = U['bhkd-kfs'], 'Datos clave del fondo, clases tokenizadas: «There is no peer-to-peer transfer or trading on any secondary markets for the tokenized Units.»'
a['documentacion']['referencias'].append(ref('Mínimo de la clase I OnChain', '10.000.000 HKD para entrar; 100.000 HKD en aportaciones posteriores', 'bhkd-folleto', None,
                                             'Folleto del fondo, tabla «Investment minima»: clase I OnChain (Distributing), para inversores institucionales.'))
a['documentacion']['disponibilidad']['fuentes'].append(lit('bhkd-kfs', 'BlackRock Hong Kong · Datos clave del fondo, clases tokenizadas', B_MIN))
sumar_fuentes(a, 'bhkd-kfs', 'bhkd-folleto')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- Taikang Kaitai (OSL y EX.IO)
T_POL = 'The fund invests primarily (not less than 70% of its Net Asset Value) in USD-denominated short-term deposits and high-quality money market instruments'
T_RET = 'Retail investors are eligible to invest in Class T-USD tokenised Units, but only through SFC-licensed Eligible Distributors appointed by the Manager.'
dice('exio-tkusd', T_POL, T_RET, 'HK0001202206 (Class T-USD)', 'Minimum Initial Subscription USD 1', 'Minimum Redemption USD 1', 'Dealing Deadline is 11:00 a.m. (Hong Kong time)',
     'normally within 10 Business Days after the relevant Dealing Day; in practice, redemption proceeds are paid on the same Dealing Day', 'OTC Trading No')
dice('osl-tk-faq', 'primarily invests in short-term deposits and high-quality money market instruments')
dice('osl-tk-bits', 'as low as $1 USD and no subscription or redemption fees')
MIX = 'sobre todo en depósitos a corto plazo e instrumentos monetarios de calidad en dólares'
a = actualizar('osl-taikang-kaitai-usd-mmf', cambios=[
    ('Público; según OSL, autorizado por la SFC; invierte solo en depósitos bancarios',
     'Público; según OSL, autorizado por la SFC; al menos el 70 %, en depósitos a corto plazo e instrumentos monetarios de calidad en dólares'),
    ('invierte solo en depósitos bancarios. Sus participaciones tokenizadas se listan', f'invierte {MIX} (al menos el 70 % entre los dos). Sus participaciones tokenizadas se listan'),
    ('invierte solo en depósitos bancarios', f'invierte {MIX}'),
    ('El rendimiento se acumula cada día en el precio.', 'El rendimiento se acumula cada día en el precio. El mismo fondo tiene otro canal en Hong Kong: EX.IO ofrece la clase tokenizada T-USD (TKUSD, ISIN HK0001202206) '
     'a particulares y profesionales desde 1 USD, con órdenes hasta las 11:00 de Hong Kong en días hábiles. EX.IO dice que el reembolso se paga normalmente en un plazo de hasta 10 días hábiles y que en la práctica suele ser el mismo día: no está asegurado.'),
    ('a través de la app de OSL tras un test de riesgo. OSL no publica qué otros países admite: el resto, sin confirmar.',
     'a través de la app de OSL tras un test de riesgo, y en EX.IO por distribuidores autorizados en Hong Kong. No publican qué otros países admiten: el resto, sin confirmar.'),
    ('through the OSL app after a risk assessment. OSL does not publish which other countries it accepts: the rest, unconfirmed.',
     'through the OSL app after a risk assessment, and on EX.IO through distributors licensed in Hong Kong. They do not publish which other countries they accept: the rest, unconfirmed.'),
], nota='La política del fondo admite depósitos a corto plazo e instrumentos monetarios de calidad. Segundo canal del mismo fondo: EX.IO (TKUSD, clase T-USD), desde 1 USD.')
assert 'solo en depósitos' not in str(a)
a['oferta']['metricas'].append({'etiqueta': 'Otro canal', 'valor': 'EX.IO (TKUSD, clase T-USD, ISIN HK0001202206), desde 1 USD; órdenes hasta las 11:00 de Hong Kong'})
a['oferta']['avisos'].append(aviso('En EX.IO el reembolso se paga normalmente en un plazo de hasta 10 días hábiles; dice que suele ser el mismo día, pero no está asegurado. No hay mercado secundario.'))
a['documentacion']['referencias'] += [
    ref('Canal EX.IO · TKUSD', 'Clase T-USD (HK0001202206), desde 1 USD; también para particulares', 'exio-tkusd', None, f'Ficha de TKUSD en EX.IO: «{T_RET}»'),
    ref('En qué invierte', 'Al menos el 70 % en depósitos a corto plazo e instrumentos monetarios de calidad en dólares', 'exio-tkusd', None, f'Ficha de TKUSD en EX.IO: «{T_POL}». No dice cómo está repartido hoy.'),
]
a['documentacion']['disponibilidad']['fuentes'].append(lit('exio-tkusd', 'EX.IO · Taikang Kaitai US Dollar Money Market Fund, clase T (TKUSD)', T_RET))
sumar_fuentes(a, 'exio-tkusd')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- USTNT (EX.IO), dos series
dice('exio-ustnt-anuncio', 'Redemption depends on sale of the attributable underlying securities and actual receipt of proceeds by the custodian; payment is expected within three business days following such settlement and receipt',
     'Minimum Subscription: USD 1,000', '14:30 HKT cut-off')
dice('exio-a56', 'US912810UU06 (coupon 5%, maturity 2056-05-15)')
dice('exio-b44', 'US912810RE01 (coupon 3.625%, maturity 2044-02-15)')
a = actualizar('exio-ustnt-bonos-tesoro-eeuu', cambios=[
    ('"valor": "US912810UU06 (5 %, vence el 15/05/2056) y US912810RE01 (3,625 %, vence el 15/02/2044)"',
     '"valor": "Serie A56: US912810UU06 (5 %, vence el 15/05/2056). Serie B44: US912810RE01 (3,625 %, vence el 15/02/2044)"'),
    ('y el reembolso depende de vender los bonos: puede retrasarse o rechazarse según las condiciones.',
     'y el reembolso depende de vender los bonos: se paga unos 3 días hábiles después de que el custodio cobre esa venta, no desde que lo pides, y puede retrasarse o rechazarse según las condiciones.'),
    ('Tras vender los bonos; pago unos 3 días hábiles después, salvo retrasos previstos', 'Unos 3 días hábiles después de que el custodio cobre la venta de los bonos; puede retrasarse'),
], nota='Las dos series, con su enlace (USTNT-A56 y USTNT-B44). El plazo de unos 3 días hábiles cuenta desde que el custodio cobra la venta de los bonos.')
a['documentacion']['referencias'] += [
    ref('Serie USTNT-A56', 'US912810UU06 · cupón del bono 5 % · vence el 15/05/2056', 'exio-a56', None, 'Ficha de la serie en EX.IO. El cupón es el del bono de debajo, no lo que cobra el inversor.'),
    ref('Serie USTNT-B44', 'US912810RE01 · cupón del bono 3,625 % · vence el 15/02/2044', 'exio-b44', None, 'Ficha de la serie en EX.IO. El cupón es el del bono de debajo, no lo que cobra el inversor.'),
]
sumar_fuentes(a, 'exio-a56', 'exio-b44')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- grBENJI (HashKey y EX.IO)
G_PI = 'grBENJI Franklin OnChain U.S. Government Liquidity Fund - AB (Ddis) USD PI Only'
dice('exio-grbenji', G_PI, 'EX.IO does not offer custodian services on this token.', 'Log in to subscribe')
dice('grbenji-prn', 'This product is available to professional investors only and is not available for offering to the public in Hong Kong.', 'August 24, 2026',
     'HashKey Exchange does not offer services to users in Mainland China, the United States, or certain other jurisdictions.')
SOPORTE = (' La ficha del centro de ayuda de HashKey (https://support.hashkey.com/hc/en-gb/articles/61275900958105-HashKey-Earn-Channel-Lists-Franklin-OnChain-U-S-Government-Liquidity-Fund-grBENJI)'
           ' respondió con la verificación de Cloudflare («Verificación de seguridad en curso», HTTP 403) el 09/12/2026; no se eludió.')
a = actualizar('hashkey-grbenji', cambios=[
    ('https://group.hashkey.com/en/hashkey-exchange-and-franklin-templeton-to-bring-onchain-u-s-government-liquidity-fund-to-asia/', U['grbenji-prn']),
    (SOPORTE, f' La ficha de su centro de ayuda volvió a pedir una comprobación anti-bots (HTTP 403) el {FES}; no se eludió.'),
    ('09/12/2026', FES),
    ('«available to professional investors only»', '«This product is available to professional investors only»'),
    ('Es un fondo distinto del Franklin OnChain Euro Liquidity Fund (en euros) ya publicado en RWAdar.',
     'EX.IO, otra plataforma de Hong Kong, también lo lista, en su clase AB (Ddis) USD: solo para inversores profesionales y con la sesión iniciada para suscribir; no publica mínimo ni comisiones y dice que no custodia este token. Es un fondo distinto del Franklin OnChain Euro Liquidity Fund (en euros) ya publicado en RWAdar.'),
], nota='Segundo canal del mismo fondo: EX.IO lista la clase AB (Ddis) USD, solo para profesionales y sin mínimo público. La nota de HashKey ya no está en su web (404): se cita la copia de PR Newswire.')
for c in ('fuentes',):
    a['documentacion'][c] = list(dict.fromkeys(a['documentacion'][c]))
a['oferta']['fuentesActuales'] = list(dict.fromkeys(a['oferta']['fuentesActuales']))
a['oferta']['metricas'].append({'etiqueta': 'Otro canal', 'valor': 'EX.IO (Hong Kong), clase AB (Ddis) USD; solo profesionales, sin mínimo público'})
a['documentacion']['referencias'].append(ref('Canal EX.IO · grBENJI', 'Clase AB (Ddis) USD, solo inversores profesionales; hay que iniciar sesión para suscribir', 'exio-grbenji', None,
                                             'Ficha de grBENJI en EX.IO: «EX.IO does not offer custodian services on this token.» Mínimo, comisiones y acceso desde España, sin confirmar.'))
sumar_fuentes(a, 'exio-grbenji')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- SilverBits
dice('silverbits', 'Start from 1 SLVR', '24/7 Trade any day, at any time', 'Physical redemption is fulfilled in South Africa.')
a = actualizar('schindlersx-silverbits-slvr', cambios=[
    ('Se compra desde 1 token en SchindlersX (unos 1.021 rand, 58,84 USD, el 28/11) y', 'Se compra desde 1 token en SchindlersX y'),
    ('1 token (1 onza de plata): 1.021,36 ZAR, 58,84 USD (28/11/2026)', '1 token SLVR (1 onza de plata)'),
    ('Se compra desde 1 token (1.021,36 rand o 58,84 USD el 28/11/2026)', 'Se compra desde 1 token; el precio cambia con la plata y se ve en SchindlersX'),
    ('Desde 1 token (1 onza de plata): 1.021,36 ZAR (28/11)', 'Desde 1 token SLVR (1 onza de plata); el precio cambia con la plata'),
    ('"fechaDato": "2026-11-28"', '"fechaDato": null'),
    ('(Price per token; Start from 1 SLVR)', '(«Start from 1 SLVR»)'),
], nota='Fuera el precio del 28/11: el mínimo es 1 token SLVR y el precio, que cambia con la plata, se mira en el emisor.')
assert '1.021' not in str(a) and '58,84' not in str(a)
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- HINC
H_US = 'Not available to US individuals, trusts, and estates at this time.'
dice('hinc-web-15', H_US, 'Investor Qualification: AI and QP', '2:30pm ET Cut-Off', '2:00 p.m. ET Cut-Off', 'actual settlement may occur on a T+2, T+3, or longer basis',
     "Neuberger Berman Investment Advisers LLC, the Fund's Subadvisor", 'Weighted Avg Gross Yield 7.62%', 'without the use of leverage')
a = actualizar('securitize-hinc', cambios=[
    ('"valor": "Neuberger Berman"', '"valor": "Neuberger Berman (subgestora: elige las inversiones)"'),
    ('(QP); no particulares de EE. UU.', '(QP); por ahora no admite a particulares, fideicomisos ni herencias de EE. UU.'),
    ('Peticiones diarias (corte 14:00 ET); pago objetivo T+1, sin garantía', 'Peticiones cada día hábil; el pago en T+1 es un objetivo y puede tardar T+2, T+3 o más'),
    ('Gestiona Neuberger Berman; Securitize lo distribuye.', 'Neuberger Berman es la subgestora y elige las inversiones; Securitize lo distribuye.'),
    ('y no para particulares de EE. UU.', 'y, por ahora, no admite a particulares, fideicomisos ni herencias de EE. UU.'),
    ('Solo inversores acreditados y compradores cualificados (AI y QP) de EE. UU.', 'Solo inversores acreditados y compradores cualificados (AI y QP); por ahora, ni particulares, ni fideicomisos, ni herencias de EE. UU.'),
    ('US accredited investors and qualified purchasers (AI and QP) only', 'Accredited investors and qualified purchasers (AI and QP) only; no US individuals, trusts or estates at this time'),
], nota='La página excluye por ahora a particulares, fideicomisos y herencias de EE. UU.; T+1 es un objetivo y la misma página da dos horas límite distintas.')
referencia(a, 'Reembolso')['alcance'] = 'Ficha de HINC en Securitize: «actual settlement may occur on a T+2, T+3, or longer basis». Da dos horas límite distintas (14:00 y 14:30 de Nueva York), por eso aquí no se fija ninguna.'
a['documentacion']['disponibilidad']['fuentes'].append(lit('hinc-web-15', 'Securitize · HINC', H_US))
ACTUALIZACIONES.append(a)

if __name__ == '__main__':
    comprobar_grupo(vars())
