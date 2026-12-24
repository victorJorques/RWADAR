# Entrega 2026-12-24 · las ofertas nuevas del documento del 24/12 (secciones 2 y 3) que el catálogo no tenía. Cada dato, leído hoy en su fuente
# (fuentes/lecturas-ofertas.json):
#   · VAULT / VLTXX (VanEck, en Superstate): monetario de EE. UU. registrado, lanzado el 22/12/2026, desde 1.000 USD.
#   · VBILL (VanEck Treasury Fund, en Securitize): letras del Tesoro de EE. UU., solo compradores cualificados, desde 100.000 USD.
#   · ACRED (Apollo Diversified Credit, en Securitize): crédito, solo acreditados, desde 50.000 USD, reembolso trimestral.
#   · Ondo Stocks (Ondo Global Markets): acciones y ETF de EE. UU. en token; en el EEE, solo profesionales o cualificados según su documentación.
# No se publica rentabilidad (el documento pide no anunciar tipos ni proyecciones). El mínimo de 1 USD de Ondo que da el documento no se pudo
# leer en su fuente (la página de inversión responde «Access Restricted» por región; no se elude): queda sin confirmar.
# Escribe ofertas-nuevas.json (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-24-v2/ofertas.py
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

# ---------------------------------------------------------------- VAULT / VLTXX
VS, VN, VV = 'vault-superstate', 'vault-nota', 'vault-vaneck'
V_MIN = 'The Fund is available with a $1,000 minimum'
V_ACC = 'Investors can access VAULT today directly through Superstate’s platform.'
V_REG = 'The Fund is a government money market fund registered under the Investment Company Act of 1940.'
V_RIE = 'You could lose money by investing in the Fund, which seeks but cannot guarantee a stable $1.00 share price.'
V_ELE = 'Investors in supported jurisdictions'
V_STA = "Because the Fund's Shares are expected to be held mainly by one or more stablecoin issuers as reserve assets, sudden or unexpected purchases or redemptions by those issuers may subject the Fund to elevated risks."
V_CAR = 'Shares may be held and transferred, including peer-to-peer, only in blockchain wallets that have been verified and approved by the digital transfer agent.'
V_GAS = 'Shareholders pay blockchain transaction (gas) fees for transactions they initiate'
V_LIQ = 'Subscriptions and redemptions are facilitated through USD or USDC, with liquidity each business day'
dice(VS, '$10,002,168', 'AS OF DEC 23, 2026', V_ELE, '$1,000', 'Same-day, 4pm ET cutoff', 'State Street Bank and Trust Company', 'Superstate Services LLC', '0.20%', V_STA, V_CAR, V_GAS, V_LIQ,
     'Ethereum', 'A Share recorded in tokenized form is the Share itself')
dice(VN, V_MIN, V_ACC, V_REG, V_RIE, 'December 22, 2026')
dice(VV, 'Just Launched: VanEck Automated U.S. Government Liquidity Trust (VLTXX)')
O1 = oferta(
    'vaneck-vault-vltxx', 'superstate', 'Superstate', 'VAULT: el monetario tokenizado de VanEck, desde 1.000 dólares', 'Tesoro y fondos', 'US', 'USD',
    'principales', None, False,
    'Fondo monetario de EE. UU. de VanEck, lanzado el 22/12/2026: tiene efectivo, deuda pública estadounidense a corto plazo y repos. Cada token VAULT es una participación. Desde 1.000 USD, en Superstate.',
    VS, None,
    [{'etiqueta': 'Mínimo', 'valor': '1.000 USD'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones de un monetario de EE. UU.; cada una, un token VAULT'},
     {'etiqueta': 'Para quién', 'valor': 'Inversores de los países que admite Superstate; no publica la lista en la ficha'},
     {'etiqueta': 'Suscripción y reembolso', 'valor': 'El mismo día, hasta las 16:00 (hora de Nueva York), en USD o USDC'},
     {'etiqueta': 'Gastos', 'valor': '0,20 % al año'},
     {'etiqueta': 'Patrimonio', 'valor': '10.002.168 USD (23/12/2026)'}],
    ['Fondo de EE. UU. sin folleto ni KID europeos y sin supervisión de la CNMV; el acceso desde España está sin confirmar.',
     'Busca mantener 1 USD por participación, pero no lo garantiza: puedes perder dinero. No es una cuenta bancaria ni un depósito.',
     'Acaba de empezar y espera tener como partícipes sobre todo a emisores de monedas estables: si varios reembolsan a la vez, el fondo puede sufrir.',
     'El token solo se puede guardar y traspasar entre wallets aprobadas; las comisiones de red de tus operaciones las pagas tú.'],
    [VS, VN, VV],
    'VanEck Automated U.S. Government Liquidity Trust (VLTXX) es un fondo monetario de EE. UU., registrado con la ley de 1940, que VanEck lanzó el 22/12/2026 con Superstate. Tiene efectivo, deuda '
    'pública estadounidense a corto plazo y repos garantizados con ella, y busca mantener 1 USD por participación, sin garantía. Las participaciones se pueden anotar en Ethereum: cada token VAULT es una '
    'participación, no un producto aparte. Se suscribe y reembolsa en USD o USDC cada día hábil, hasta las 16:00 de Nueva York, desde 1.000 USD, a través de Superstate, que admite inversores de los países '
    'que tiene habilitados. La comisión única es del 0,20 % anual y el custodio es State Street. A 23/12/2026 tenía 10.002.168 USD. Qué se adquiere: una participación del fondo VLTXX representada por un token VAULT.',
    [{'etiqueta': 'Proveedor', 'valor': 'Superstate (agente de transferencias del registro en cadena: Superstate Services LLC)'},
     {'etiqueta': 'Fondo', 'valor': 'VanEck Automated U.S. Government Liquidity Trust (VLTXX), monetario de EE. UU.'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Una participación del fondo VLTXX representada por un token VAULT'},
     {'etiqueta': 'Gestora', 'valor': 'Van Eck Associates Corporation'},
     {'etiqueta': 'Custodia', 'valor': 'State Street Bank and Trust Company'},
     {'etiqueta': 'Red', 'valor': 'Ethereum, o anotación tradicional'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierto en Superstate desde el 22/12/2026', VN, '2026-12-22', f'Comunicado de VanEck: «{V_ACC}»'),
     ref('Mínimo de inversión', 'Desde 1.000 USD', VN, '2026-12-22', f'Comunicado de VanEck: «{V_MIN}».'),
     ref('Acceso desde España', 'Sin confirmar: solo inversores de los países que admite Superstate, sin lista en la ficha', VS, None, f'Ficha de VAULT en Superstate: «{V_ELE}».'),
     ref('Reembolso', 'El mismo día hábil, hasta las 16:00 de Nueva York, en USD o USDC', VS, None, f'Ficha de VAULT: «Same-day, 4pm ET cutoff». «{V_LIQ}»'),
     ref('Gastos del fondo', '0,20 % al año', VS, '2026-12-23', 'Ficha de VAULT: «TOTAL EXPENSE RATIO 0.20%», a 23/12/2026.'),
     ref('Patrimonio', '10.002.168 USD', VS, '2026-12-23', 'Ficha de VAULT: «ASSETS UNDER MANAGEMENT $10,002,168», a 23/12/2026.')],
    disp([], [], [], [lit(VS, 'Superstate · ficha de VAULT', V_ELE)],
         'Superstate solo lo abre a inversores de los países que admite, pero la ficha no publica la lista: España y el resto, sin confirmar.',
         'Superstate only opens it to investors in the jurisdictions it supports, but the page does not list them: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Fondo registrado en EE. UU. y supervisado por la SEC, no por un supervisor de la UE; no consta en la CNMV.', VN, 'VanEck · lanzamiento de VLTXX'),
     'documentoEspana': crit(False, 'Tiene folleto en inglés para EE. UU.; no hay KID europeo.', VS, 'Superstate · ficha de VAULT'),
     'minimoCorto': '1.000 USD', 'salidaCorta': 'Reembolso el mismo día',
     'puntos': [{'texto': 'Custodio: State Street', 'fuente': tr(VS, 'Superstate · ficha de VAULT')}]}, {})

# ---------------------------------------------------------------- VBILL
B = 'vbill-securitize'
dice(B, '$59.52M', 'Qualified Purchasers', '$100K', '$1M', 'VanEck Absolute Return Advisers Corporation', 'Securitize Fund Services, LLC', 'PricewaterhouseCoopers', 'BVI',
     'This Fund seeks to offer a stable value of $1 per token and pays daily accrued dividends directly to investors’ wallets as new tokens each day.',
     'The Fund primarily invests its total assets in cash, U.S. Treasury bills, and repurchase agreements', 'Hold Period:', '3 days', '2:00pm ET', 'Subscriptions available through USDC, and redemptions available through USDC and RLUSD.')
B_ELE = 'Eligible Investors Qualified Purchasers'
O2 = oferta(
    'securitize-vbill', 'securitize', 'Securitize', 'VBILL: letras del Tesoro de EE. UU. de VanEck, tokenizadas (Securitize)', 'Tesoro y fondos', 'US', 'USD',
    'principales', False, False,
    'Fondo de VanEck domiciliado en las Islas Vírgenes Británicas que compra letras del Tesoro de EE. UU., efectivo y repos. Solo para compradores cualificados, desde 100.000 USD (1.000.000 USD en Ethereum).',
    B, None,
    [{'etiqueta': 'Mínimo', 'valor': '100.000 USD en Avalanche, BNB Chain o Solana; 1.000.000 USD en Ethereum'},
     {'etiqueta': 'Para quién', 'valor': 'Solo compradores cualificados (categoría de la ley de EE. UU.)'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones tokenizadas del VanEck Treasury Fund'},
     {'etiqueta': 'Reembolso', 'valor': 'Inmediato según Securitize, tras 3 días de permanencia'},
     {'etiqueta': 'Gastos', 'valor': '0,20 % al año'},
     {'etiqueta': 'Patrimonio', 'valor': '59,52 millones de USD (leído el 24/12/2026)'}],
    ['Fondo de las Islas Vírgenes Británicas que coloca Securitize: sin folleto ni KID europeos y sin supervisión de la CNMV.',
     'Solo para compradores cualificados que superen el alta de Securitize: no es para particulares.',
     'Busca un valor estable de 1 USD por token, pero no lo garantiza: puedes perder dinero. No es un depósito.',
     'El reembolso inmediato tiene horario y condiciones, y hay que mantener la inversión al menos 3 días.'],
    [B],
    'VanEck Treasury Fund (VBILL) es un fondo domiciliado en las Islas Vírgenes Británicas que gestiona VanEck Absolute Return Advisers y que coloca Securitize Markets. Invierte sobre todo en efectivo, letras '
    'del Tesoro de EE. UU. y repos, busca un valor estable de 1 USD por token y reparte cada día en forma de nuevos tokens, sin garantía. Está en Avalanche, BNB Chain, Ethereum y Solana: el mínimo es de '
    '100.000 USD, salvo en Ethereum, donde es de 1.000.000 USD. Solo admite compradores cualificados («qualified purchasers»). Comisión única del 0,20 % anual; se suscribe con USDC y se reembolsa en USDC o RLUSD. '
    'Qué se adquiere: participaciones tokenizadas del VanEck Treasury Fund, no las letras directamente.',
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (intermediario registrado en EE. UU., FINRA/SIPC)'},
     {'etiqueta': 'Fondo', 'valor': 'VanEck Treasury Fund, domiciliado en las Islas Vírgenes Británicas'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones tokenizadas del fondo, no las letras directamente'},
     {'etiqueta': 'Gestora', 'valor': 'VanEck Absolute Return Advisers Corporation'},
     {'etiqueta': 'Auditor', 'valor': 'PricewaterhouseCoopers'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En el mercado primario de Securitize', B, FECHA, 'Ficha de Securitize: «Subscription Frequency: Instant», «Create Account».'),
     ref('Mínimo de inversión', 'Desde 100.000 USD (1.000.000 USD en Ethereum)', B, None, 'Ficha de Securitize, «Available share classes»: Avalanche, BNB Chain y Solana, $100K; Ethereum, $1M.'),
     ref('Acceso desde España', 'No disponible para particulares: solo compradores cualificados', B, None, f'Ficha de Securitize: «{B_ELE}».'),
     ref('Reembolso', 'Inmediato según Securitize, hasta las 14:00 de Nueva York y tras 3 días de permanencia', B, None, 'Ficha de Securitize: «Liquidity Frequency: Instant», «Deadline: 2:00pm ET», «Hold Period: 3 days».'),
     ref('Gastos del fondo', '0,20 % al año', B, None, 'Ficha de Securitize: «Total Unitary Fee: 0.2%».')],
    disp([], [], [], [lit(B, 'Securitize · ficha de VBILL', B_ELE)],
         'Lo coloca Securitize Markets solo a compradores cualificados. No publica qué países admite: España y el resto, sin confirmar.',
         'Placed by Securitize Markets with qualified purchasers only. It does not publish which countries are accepted: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Fondo de las Islas Vírgenes Británicas que coloca Securitize Markets desde EE. UU.; no consta autorización de un supervisor de la UE ni inscripción en la CNMV.', B, 'Securitize · ficha de VBILL'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos publicados para este fondo.', B, 'Securitize · ficha de VBILL'),
     'minimoCorto': '100.000 USD', 'salidaCorta': 'Reembolso inmediato tras 3 días',
     'puntos': [{'texto': 'Gestora conocida: VanEck', 'fuente': tr(B, 'Securitize · ficha de VBILL')}]}, {})

# ---------------------------------------------------------------- ACRED
A = 'acred-securitize'
A_ELE = 'Eligible Investors Accredited Investors'
A_REC = "The Fund provides periodic liquidity to shareholders by offering to repurchase no less than five percent of the underlying fund's outstanding shares on a quarterly basis"
dice(A, '$76.69M', '$50,000', '0.72%', '0.50%', '3.34%', 'Quarterly', '01/29/2027', A_ELE, A_REC, 'Securitize Capital LLC', 'This Fund invests in the Apollo Diversified Credit Fund', 'USDC, USDG')
O3 = oferta(
    'securitize-acred', 'securitize', 'Securitize', 'ACRED: crédito diversificado de Apollo, tokenizado (Securitize)', 'Crédito privado', 'US', 'USD',
    'principales', False, False,
    'Vehículo de Securitize que compra participaciones del Apollo Diversified Credit Fund: préstamos y otra deuda de empresas. Solo para inversores acreditados, desde 50.000 USD y con recompras limitadas cada trimestre.',
    A, None,
    [{'etiqueta': 'Mínimo', 'valor': '50.000 USD'},
     {'etiqueta': 'Para quién', 'valor': 'Solo inversores acreditados (categoría de la ley de EE. UU.)'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones de un vehículo que tiene el fondo de Apollo'},
     {'etiqueta': 'Reembolso', 'valor': 'Trimestral y limitado; próxima fecha tope, 29/01/2027'},
     {'etiqueta': 'Gastos', 'valor': '0,72 % del vehículo, 0,50 % de retención fiscal y 3,34 % del fondo de Apollo'},
     {'etiqueta': 'Patrimonio', 'valor': '76,69 millones de USD (leído el 24/12/2026)'}],
    ['Vehículo que coloca Securitize Markets (EE. UU.): sin folleto ni KID europeos y sin supervisión de la CNMV.',
     'Solo para inversores acreditados que superen el alta de Securitize: no es para particulares.',
     'Es crédito a empresas: puedes perder dinero si no pagan.',
     'No puedes salir cuando quieras: la recompra es trimestral y puede quedarse corta si muchos la piden a la vez.',
     'Pagas gastos en dos niveles, los del vehículo y los del fondo de Apollo.'],
    [A],
    'Securitize Tokenized Apollo Diversified Credit Fund (ACRED) es un vehículo que asesora Securitize Capital y que compra participaciones del Apollo Diversified Credit Fund, un fondo de crédito a empresas. Lo coloca '
    'Securitize Markets, intermediario registrado en EE. UU., solo a inversores acreditados, desde 50.000 USD y con USDC o USDG. La ficha vigente habla de recompras trimestrales de al menos el 5 % de las '
    'participaciones del fondo principal, aunque en su lanzamiento se presentó con salida diaria: manda la ficha. La próxima fecha tope para pedirla es el 29/01/2027. Está en siete redes. '
    'Qué se adquiere: participaciones tokenizadas del vehículo intermediario, no los préstamos ni participaciones directas en el fondo de Apollo.',
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (intermediario registrado en EE. UU., FINRA/SIPC)'},
     {'etiqueta': 'Vehículo', 'valor': 'Securitize Tokenized Apollo Diversified Credit Fund, asesorado por Securitize Capital LLC'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones tokenizadas del vehículo, no los préstamos ni el fondo de Apollo'},
     {'etiqueta': 'Fondo principal', 'valor': 'Apollo Diversified Credit Fund'},
     {'etiqueta': 'Redes', 'valor': 'Aptos, Avalanche, Ethereum, Ink, Polygon, Sei y Solana'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En el mercado primario de Securitize', A, FECHA, 'Ficha de Securitize: «Subscription Frequency: Instant», «Create Account».'),
     ref('Mínimo de inversión', 'Desde 50.000 USD', A, None, 'Ficha de Securitize: «Minimum Investment $50,000».'),
     ref('Acceso desde España', 'No disponible para particulares: solo inversores acreditados', A, None, f'Ficha de Securitize: «{A_ELE}».'),
     ref('Reembolso', 'Recompra trimestral y limitada; próxima fecha tope, 29/01/2027', A, None, f'Ficha de Securitize: «{A_REC}». «Repurchase Request Deadline … 01/29/2027».'),
     ref('Gastos', '0,72 % del vehículo, 0,50 % de retención fiscal y 3,34 % del fondo de Apollo', A, None, 'Ficha de Securitize: «Expense Ratio: 0.72%», «Withholding Tax Impact: 0.50%», «Underlying Fund Expenses: 3.34%».')],
    disp([], [], [], [lit(A, 'Securitize · ficha de ACRED', A_ELE)],
         'Lo coloca Securitize Markets (EE. UU.) solo a inversores acreditados. No publica qué países admite: España y el resto, sin confirmar.',
         'Placed by Securitize Markets (US) with accredited investors only. It does not publish which countries are accepted: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Lo coloca Securitize Markets desde EE. UU.; no consta autorización de un supervisor de la UE ni inscripción en la CNMV para este vehículo.', A, 'Securitize · ficha de ACRED'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos publicados para este vehículo.', A, 'Securitize · ficha de ACRED'),
     'minimoCorto': '50.000 USD', 'salidaCorta': 'Recompra trimestral limitada',
     'puntos': [{'texto': 'Gestora conocida: Apollo', 'fuente': tr(A, 'Securitize · ficha de ACRED')}]}, {})

# ---------------------------------------------------------------- Ondo Stocks
OE, OC, OR, OW = 'ondo-elegibilidad', 'ondo-costes', 'ondo-resumen', 'ondo-web'
S_EEE = 'Any Member State of the European Economic Area ”Professional Client” under MiFID II, Annex II, Section I; or “Qualified Investor” under article 2(1)(e) of Prospectus Regulation (EU) 2017/1129'
S_US = 'United States, or any of its states, possessions, territories or federal districts*'
S_PRO = 'are prohibited from subscribing for, acquiring or redeeming Ondo Stocks'
S_NO = 'Ondo Stocks are not themselves stocks, ETFs, or ADRs, and do not provide holders with rights to hold or receive the underlying assets.'
S_WEB = 'making many Ondo Stocks available to both professional and retail investors, though certain Ondo Stocks are only available to professional investors.'
S_FEE = 'There is no fee to mint and a 0.05% (5bps) fee for each redemption.'
S_FRA = 'Fractional tokens are supported. A full token is not required to invest.'
S_EMI = 'Ondo tokenized stocks are offered by Ondo Global Markets (BVI) Limited (the “Issuer”).'
S_INS = 'Minting and burning are instant.'
dice(OE, S_EEE, S_US, S_PRO, 'Canada', 'Venezuela', 'Russia', 'Belarus', 'Cuba')
dice(OC, S_FEE, 'For dividends from US-based companies, this rate is 30% in accordance with US tax regulations.')
dice(OR, S_NO, S_FRA, S_EMI, S_INS, 'There are currently 450+ assets available', 'They are currently available on Ethereum, BSC, and Solana')
dice(OW, S_WEB)
O4 = oferta(
    'ondo-stocks', 'ondo-finance', 'Ondo Finance', 'Ondo Stocks: más de 450 acciones y ETF de EE. UU. en token, para profesionales', 'Acciones y capital privado', 'US', 'USD',
    'principales', False, False,
    'Tokens que siguen el precio de más de 450 acciones y ETF de EE. UU., emitidos por una sociedad de las Islas Vírgenes Británicas. No son las acciones. En España y el resto del EEE, su documentación solo admite a profesionales o cualificados.',
    OW, None,
    [{'etiqueta': 'Mínimo', 'valor': 'Sin confirmar; admite fracciones de token'},
     {'etiqueta': 'Para quién', 'valor': 'En el EEE, clientes profesionales o inversores cualificados'},
     {'etiqueta': 'Qué compras', 'valor': 'Un token que sigue el precio de la acción o del ETF; no la acción'},
     {'etiqueta': 'Comisión', 'valor': 'Sin comisión al emitir y 0,05 % al reembolsar, más la diferencia de precio y la red'},
     {'etiqueta': 'Dividendos', 'valor': 'Se reinvierten, tras una retención del 30 % en las empresas de EE. UU.'},
     {'etiqueta': 'Redes', 'valor': 'Ethereum, BSC y Solana'}],
    ['Los tokens no son acciones: no dan propiedad, voto ni derecho a recibir la acción. Dependes también del emisor.',
     'Ondo se contradice sobre los particulares del EEE: su documentación exige ser profesional o cualificado, y su web dice que desde su folleto del 11/11/2026 muchos tokens también valen para minoristas. Mientras no lo aclare, seguimos la documentación.',
     'El folleto lo aprobó la FMA de Liechtenstein; esa aprobación no avala el producto y la CNMV no lo supervisa.',
     'Puedes perder dinero si baja la acción, si falla el emisor o si hay pausas en la negociación.'],
    [OW, OE, OC, OR],
    'Ondo Stocks es el catálogo de acciones y ETF de EE. UU. en token de Ondo Global Markets (BVI) Limited, sociedad de las Islas Vírgenes Británicas: más de 450 valores en Ethereum, BSC y Solana. Cada token sigue '
    'el resultado económico de su acción, con los dividendos reinvertidos tras impuestos, pero no es la acción ni da derecho a recibirla. No hay comisión al emitir y es del 0,05 % al reembolsar; además, Ondo se queda '
    'la diferencia entre su precio y el de mercado, y la red la pagas tú. Prohíbe el acceso, entre otros, a EE. UU., Canadá, Venezuela y Rusia. En el EEE su documentación exige ser cliente profesional o inversor '
    'cualificado, aunque su web dice que muchos tokens ya valen para minoristas desde el folleto del 11/11/2026. Qué se adquiere: un token que sigue el precio de una acción o de un ETF, no la acción.',
    [{'etiqueta': 'Proveedor', 'valor': 'Ondo Finance (servicio de tokenización)'},
     {'etiqueta': 'Emisor', 'valor': 'Ondo Global Markets (BVI) Limited, Islas Vírgenes Británicas'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Un token que sigue el precio de una acción o de un ETF, no la acción'},
     {'etiqueta': 'Folleto', 'valor': 'Folleto de base de 11/11/2026 aprobado por la FMA de Liechtenstein, según Ondo'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En marcha: más de 450 valores', OR, FECHA, 'Documentación de Ondo: «There are currently 450+ assets available».'),
     ref('Mínimo de inversión', 'Sin confirmar: la página de inversión no se abre en todos los países', OR, None, f'Documentación de Ondo: «{S_FRA}» El importe mínimo no consta en las páginas leídas.'),
     ref('Acceso desde España', 'No disponible para particulares según su documentación: solo profesionales o cualificados', OE, None, f'Documentación de Ondo: «{S_EEE}». Su web dice otra cosa: «{S_WEB}»'),
     ref('Reembolso', 'Con el emisor, al momento, para quien haya completado su alta; hay pausas de mercado', OR, None, f'Documentación de Ondo: «{S_INS}»'),
     ref('Comisiones', 'Sin comisión al emitir; 0,05 % al reembolsar, más la diferencia de precio y la red', OC, None, f'Documentación de Ondo: «{S_FEE}»')],
    disp([], ['US', 'CA', 'VE', 'RU', 'BY', 'CU', 'AF', 'KP', 'IR', 'LY', 'MM', 'SO', 'SS', 'SD', 'SY'],
         [{'paises': ['EEE'], 'requisito': 'Ser cliente profesional (MiFID II) o inversor cualificado y superar el alta del emisor',
           'requisitoEn': 'Be a professional client (MiFID II) or a qualified investor and pass the issuer’s onboarding'}],
         [lit(OE, 'Ondo · documentación de acceso · EEE', S_EEE), lit(OE, 'Ondo · documentación de acceso · EE. UU.', S_US), lit(OE, 'Ondo · documentación de acceso · países prohibidos', S_PRO)],
         'Según la documentación de Ondo, en el EEE (también en España) solo entran clientes profesionales o inversores cualificados; su web dice que muchos tokens ya valen para minoristas, sin detallar países. No se ofrece en EE. UU., Canadá ni otros países que cita. El resto, sin confirmar.',
         'According to Ondo’s documentation, in the EEA (Spain included) only professional clients or qualified investors are admitted; its website says many tokens are now open to retail, without naming countries. Not offered in the US, Canada or other countries it lists. The rest, unconfirmed.'),
    {'supervisada': crit(False, 'El emisor es una sociedad de las Islas Vírgenes Británicas. La FMA de Liechtenstein aprobó su folleto, pero no supervisa el producto, y no consta en la CNMV.', OW, 'Ondo · web de Ondo Stocks'),
     'documentoEspana': crit(False, 'Ondo dice que hay folleto de base y un KID por token; no hemos visto uno en castellano.', OW, 'Ondo · web de Ondo Stocks'),
     'minimoCorto': 'Sin confirmar', 'salidaCorta': 'Reembolso con el emisor',
     'puntos': [{'texto': 'Más de 450 acciones y ETF', 'fuente': tr(OR, 'Ondo · documentación de Ondo Stocks')}]}, {})
OFERTAS = [O1, O2, O3, O4]

NO_ENTRAN = {
    'landhive-madrid': 'LANDHIVE Madrid (Puerta del Ángel): suscrita del 20/10 al 12/11/2026, cerrada. No es una oferta y no se publica su proyección.',
    'schroders-em-centrifuge': 'Schroders EM (vehículo de Centrifuge): solo profesionales fuera de EE. UU. y sin una ficha propia de contratación leída.',
    'coinbase-tokens-acciones': 'Tokens de acciones de Coinbase: el documento deja sin confirmar países y coste.',
    'paxg-xaut': 'PAXG y XAUT: el documento deja el acceso sin confirmar en los seis países; PAX Gold ya está en el radar como plataforma.',
    'buidl-ustb-usyc-jltxx-sweep-wtgxx': 'Fondos solo para elegibles con mínimos sin confirmar: el documento pide no publicarlos. BUIDL ya tiene ficha.',
    'psfp-urbanitae-wecity-civislend-crowpire': 'Financiación participativa regulada que no está tokenizada: no va en el catálogo; se explica aparte en la web.',
    'liqi-creditos-empresas': 'Sigue vencida y sin cifras: su web respondió 403 en las últimas lecturas y no se elude.',
    'mtbill': 'midas.app respondió 403 en las últimas lecturas. No se elude: sigue vencida y sin cifras.',
}
if __name__ == '__main__':
    comprobar_grupo(vars())
    json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'textosEnOfertas': {}, 'noEntran': NO_ENTRAN}, open(os.path.join(AQUI, 'ofertas-nuevas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    for o in OFERTAS: print(o['oferta']['slug'], 'resumen', len(o['oferta']['resumen']), 'título', len(o['oferta']['titulo']))
