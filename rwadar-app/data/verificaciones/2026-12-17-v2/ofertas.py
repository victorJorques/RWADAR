# Entrega 2026-12-17 · las ofertas nuevas del documento V2 del 17/12 (sección 2). No son lanzamientos del 17: son fichas de programas
# abiertos que el radar aún no tenía. Cada dato, leído hoy en su fuente (fuentes/lecturas-ofertas.json y lecturas-curl.json):
#   · TOHKN US Public Markets (El Salvador): tokens de ingresos ligados a acciones y ETF de EE. UU., desde 10 USD por orden.
#   · STAC (Securitize, Islas Vírgenes Británicas): fondo tokenizado de tramos AAA de CLO, desde 100.000 USD, solo acreditados.
#   · HLSCOPE (Securitize, Delaware): vehículo de acceso al crédito privado sénior de Hamilton Lane, desde 10.000 USD, solo QP.
# No se publica ninguna rentabilidad: las de STAC (30 días, a 11/12) y HLSCOPE (1 año) son históricas y el documento pide no darlas
# como actuales. Tampoco las comisiones de STAC ni la suma de gastos de HLSCOPE (bases y fechas distintas).
# Binaryx (La Casa Española Villa 4 y ROOTS Villa 4) no entra como oferta: no hay fuente pública del mínimo efectivo ni de la salida,
# que toda ficha necesita; entra solo la plataforma. Escribe ofertas-nuevas.json (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-17-v2/ofertas.py
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

# ---------------------------------------------------------------- TOHKN US Public Markets
TF, TE, TT, TX = 'tohkn-us-ficha', 'tohkn-emisiones', 'tohkn-us-terminos', 'tohkn-us-transparencia'
T_NOUS = 'El programa TOHKN US Public Markets ofrece a los inversores no estadounidenses que cumplen los requisitos exposición económica a acciones y fondos cotizados en bolsa estadounidenses'
T_APP = 'La inversión está disponible exclusivamente a través de la app de TOHKN.'
T_MIN = 'El monto mínimo aplicable a cada orden de compra o venta de Tokens de Ingreso será de DIEZ DÓLARES DE LOS ESTADOS UNIDOS DE AMÉRICA (US$10.00).'
T_DER = 'los Tokens de Ingreso no confieren derechos reales, de propiedad, copropiedad, participación societaria, voto, administración, control ni titularidad directa o indirecta sobre los Activos de Referencia'
T_REC = 'ni el Emisor ni el PSAD asumen obligación alguna de recompra, estabilización de precio, provisión de liquidez o mantenimiento de un mercado secundario activo'
T_SEC = 'Los Tokens de Ingreso podrán ser negociados en mercado secundario a través de la plataforma digital de MIO3'
T_POL = 'se emite en la red blockchain Polygon y está respaldado 1:1 por su Activo de Referencia'
dice(TF, 'Estado Abierta', 'Monto máximo autorizado Hasta US$100,000,000', 'Emisor MIO3 Markets 1, S.A.S. de C.V.', 'PSAD MIO3, S.A. de C.V.', 'Jurisdicción El Salvador',
     'se liquidan operativamente mediante USDT o USDC', T_NOUS, T_APP)
dice(TE, 'TOHKN US Public Markets Open', 'Digital Asset Service Provider authorized in the Republic of El Salvador (PSAD-0016)')
dice(TT, 'Fecha de Entrada en Vigor 9 de julio de 2026', T_MIN, T_DER, T_REC, T_SEC, 'régimen de recurso limitado')
dice(TX, T_POL, 'Última actualización 17 dic 2026')
res_t = ('Tokens de ingresos de un programa registrado en El Salvador que siguen el precio de acciones y ETF de EE. UU., respaldados 1:1 por esos valores en custodia. '
         'Desde 10 USD por orden, solo en la app de TOHKN y para inversores no estadounidenses. No compras la acción: no hay propiedad ni voto.')
DESC_T = ('TOHKN US Public Markets es un programa de emisión de activos digitales de El Salvador: MIO3 Markets 1 emite tokens de ingresos, cada uno ligado a una acción, ETF o fracción '
          'de EE. UU. que un corredor regulado en EE. UU. guarda en custodia, y MIO3 (PSAD-0016) los vende en la app de TOHKN a inversores no estadounidenses que cumplan los requisitos. '
          'Cada orden de compra o venta es de 10 USD como mínimo; se paga en dólares, liquidados en USDT o USDC, y los tokens están en Polygon. El programa puede llegar hasta 100 millones de USD: '
          'es el máximo autorizado, no lo captado. Términos en vigor desde el 09/07/2026. '
          'Qué se adquiere: derechos económicos contractuales de recurso limitado sobre la acción o el ETF de referencia (sus dividendos y lo que se obtenga al venderlo), sin propiedad, voto ni derechos directos sobre él.')
O1 = oferta(
    'tohkn-us-public-markets', 'tohkn', 'TOHKN', 'TOHKN US Public Markets: tokens ligados a acciones y ETF de EE. UU.', 'Acciones y capital privado', 'SV', 'USD',
    'principales', None, False, res_t, TF, None,
    [{'etiqueta': 'Mínimo', 'valor': '10 USD por orden de compra o venta'},
     {'etiqueta': 'Emisor', 'valor': 'MIO3 Markets 1, S.A.S. de C.V. (El Salvador); vende MIO3, S.A. de C.V. (PSAD-0016)'},
     {'etiqueta': 'Qué compras', 'valor': 'Token de ingresos ligado a una acción o ETF de EE. UU., respaldado 1:1; sin propiedad ni voto'},
     {'etiqueta': 'Pago', 'valor': 'En dólares, liquidados en USDT o USDC'},
     {'etiqueta': 'Red', 'valor': 'Polygon'},
     {'etiqueta': 'Importe', 'valor': 'Hasta 100.000.000 USD autorizados para el programa (no es lo captado)'}],
    ['Programa registrado en El Salvador, no en la UE: sin folleto ni KID europeos y sin supervisión de la CNMV.',
     'No compras la acción: es un derecho económico contractual de recurso limitado, sin propiedad ni voto. Dependes del emisor y de su custodia.',
     'Solo para inversores no estadounidenses que cumplan los requisitos, y solo desde la app de TOHKN; no publica qué otros países admite.',
     'Pagas y cobras en USDT o USDC (stablecoins en dólares): hay riesgo de cambio y riesgo de la stablecoin.',
     'El emisor no se obliga a recomprar ni a dar liquidez; el mercado secundario solo existe si MIO3 lo habilita.'],
    [TF, TE, TT, TX], DESC_T,
    [{'etiqueta': 'Proveedor', 'valor': 'TOHKN (MIO3, S.A. de C.V., PSAD-0016, El Salvador)'},
     {'etiqueta': 'Emisor', 'valor': 'MIO3 Markets 1, S.A.S. de C.V.'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Derechos económicos de recurso limitado sobre una acción o ETF de EE. UU.; no la acción'},
     {'etiqueta': 'Custodia', 'valor': 'Corredor de bolsa registrado en EE. UU.'},
     {'etiqueta': 'Términos', 'valor': 'En vigor desde el 09/07/2026'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierta', TF, FECHA, 'Ficha del programa en TOHKN: «Estado Abierta»; el listado de emisiones también la da como «Open».'),
     ref('Mínimo de inversión', 'Desde 10 USD por orden de compra o venta', TT, None, f'Términos del programa: «{T_MIN}»'),
     ref('Acceso desde España', 'No disponible en EE. UU.; desde España, sin confirmar', TF, None, f'Ficha del programa: «{T_NOUS}». «{T_APP}»'),
     ref('Salida', 'Órdenes de venta desde 10 USD; sin obligación de recompra ni liquidez asegurada', TT, None, f'Términos del programa: «{T_REC}». «{T_SEC}», cuando esa función esté disponible.'),
     ref('Respaldo y red', '1:1 por la acción o el ETF de referencia; tokens en Polygon', TX, FECHA, f'Página de transparencia de TOHKN: «{T_POL}».')],
    disp([], ['US'], [], [lit(TF, 'TOHKN · US Public Markets', T_NOUS), lit(TF, 'TOHKN · US Public Markets · app', T_APP)],
         'TOHKN lo ofrece a inversores no estadounidenses que cumplan los requisitos, solo desde su app. No publica qué países admite: España y el resto, sin confirmar.',
         'TOHKN offers it to eligible non-US investors, only through its app. It does not publish which countries are accepted: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'La vende MIO3 (TOHKN), autorizada en El Salvador (PSAD-0016, CNAD), no por un supervisor de la UE ni inscrita en la CNMV.', TE, 'TOHKN · Emisiones de activos digitales (MIO3, PSAD-0016, CNAD)'),
     'documentoEspana': crit(False, 'La documentación del programa es salvadoreña (DIR y términos); no hay folleto ni KID europeos.', TT, 'TOHKN US Public Markets · términos del programa'),
     'minimoCorto': '10 USD por orden', 'salidaCorta': 'Orden de venta en la app',
     'puntos': [{'texto': 'Respaldo 1:1 publicado a diario', 'fuente': tr(TX, 'TOHKN · transparencia de US Public Markets')}]}, {})

# ---------------------------------------------------------------- STAC
SF, IJ = 'stac-ficha', 'injective-3fondos'
S_MIN, S_DOM, S_RED = 'Minimum Investment $100,000', 'Domicile: BVI', 'Redemptions Frequency: Daily'
S_T2 = 'It is expected that CLO liquidations will generally be facilitated on a T+2 or T+3 timing, however, there can be no guarantee of such timing.'
S_POOL = 'On-demand redemptions via a liquidity pool are available at GP discretion.'
S_BNY = 'BNY serves as custodian for the underlying assets, while BNY Investments serves as subadvisor'
S_AI = 'It is available to eligible accredited investors, subject to the fund’s offering terms and jurisdictional restrictions.'
S_AAA = 'The AAA designation applies to the underlying CLO investments and does not eliminate investment risk.'
S_SM = 'Securities are offered through Securitize Markets, LLC, (“Securitize Markets”) a registered broker-dealer and member FINRA/SIPC.'
dice(SF, S_MIN, S_DOM, S_RED, S_T2, S_POOL, S_SM, 'Currency: USDC, USD', 'STAC Now Available on Solana')
dice(IJ, S_BNY, S_AI, S_AAA, 'December 16, 2026')
res_s = ('Fondo tokenizado de las Islas Vírgenes Británicas cuya cartera son tramos de CLO en dólares con calificación AAA; BNY custodia los activos y BNY Investments es subasesor. '
         'Desde 100.000 USD, solo para inversores acreditados, en Securitize.')
DESC_S = ('Securitize Tokenized AAA CLO Fund (STAC) tiene una cartera diversificada de CLO en dólares (bonos respaldados por préstamos a empresas), centrada en los tramos con calificación AAA. '
          'BNY custodia los activos y BNY Investments es subasesor. Lo coloca Securitize Markets, intermediario registrado en EE. UU., a inversores acreditados, desde 100.000 USD, en USD o USDC. '
          'Admite reembolsos cada día, pero si hay que vender CLO para pagarlos Securitize calcula dos o tres días, sin garantía; el reembolso inmediato por su fondo de liquidez es a discreción del gestor. '
          'Está en Solana y, desde el 16/12/2026, en Injective. La calificación AAA es de los CLO, no del fondo: no elimina el riesgo. '
          'Qué se adquiere: participaciones tokenizadas de un fondo de crédito estructurado.')
O2 = oferta(
    'securitize-stac', 'securitize', 'Securitize', 'STAC: fondo tokenizado de CLO con calificación AAA, con BNY (Securitize)', 'Crédito privado', 'VG', 'USD',
    'principales', False, False, res_s, SF, None,
    [{'etiqueta': 'Mínimo', 'valor': '100.000 USD'},
     {'etiqueta': 'Para quién', 'valor': 'Solo inversores acreditados (categoría de la ley de EE. UU.)'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones de un fondo de CLO en dólares con calificación AAA'},
     {'etiqueta': 'Custodia y subasesor', 'valor': 'BNY custodia; BNY Investments es subasesor'},
     {'etiqueta': 'Reembolso', 'valor': 'Diario; si hay que vender CLO, unos 2 o 3 días, sin garantía'},
     {'etiqueta': 'Moneda', 'valor': 'USD o USDC'}],
    ['Fondo de las Islas Vírgenes Británicas que coloca Securitize Markets (EE. UU.): sin folleto ni KID europeos y sin supervisión de la CNMV.',
     'Solo para inversores acreditados que superen el alta de Securitize: no es para particulares.',
     'La calificación AAA es de los CLO en los que invierte, no del fondo: puedes perder dinero.',
     'El reembolso es diario, pero vender los CLO puede tardar más de lo previsto, y el reembolso inmediato por su fondo de liquidez depende del gestor.'],
    [SF, IJ], DESC_S,
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (intermediario registrado en EE. UU., FINRA/SIPC)'},
     {'etiqueta': 'Fondo', 'valor': 'Securitize Tokenized AAA CLO Fund (STAC), domiciliado en las Islas Vírgenes Británicas'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones tokenizadas de un fondo de CLO con calificación AAA'},
     {'etiqueta': 'Custodia', 'valor': 'BNY (custodio de los activos); BNY Investments, subasesor'},
     {'etiqueta': 'Redes', 'valor': 'Solana e Injective (anunciada el 16/12/2026), entre las que cita Securitize'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En el mercado primario de Securitize', SF, FECHA, f'Ficha de contratación de Securitize: «{S_MIN}», «{S_RED}».'),
     ref('Mínimo de inversión', 'Desde 100.000 USD', SF, None, f'Ficha de Securitize: «{S_MIN}».'),
     ref('Acceso desde España', 'No disponible para particulares: solo inversores acreditados', IJ, None, f'Blog de Injective (16/12/2026): «{S_AI}»'),
     ref('Reembolso', 'Diario; si hay que vender CLO, unos 2 o 3 días, sin garantía', SF, None, f'Ficha de Securitize: «{S_T2}» «{S_POOL}»'),
     ref('Calificación AAA', 'Es de los CLO, no del fondo', IJ, None, f'Blog de Injective: «{S_AAA}»')],
    disp([], [], [], [lit(IJ, 'Injective · Securitize lleva STAC a Injective', S_AI), lit(SF, 'Securitize · ficha de STAC · aviso', S_SM)],
         'Lo coloca Securitize Markets (EE. UU.) solo a inversores acreditados, con las restricciones de cada país. No publica qué países admite: España y el resto, sin confirmar.',
         'Placed by Securitize Markets (US) with accredited investors only, subject to each country’s restrictions. It does not publish which countries are accepted: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Lo coloca Securitize Markets desde EE. UU. (FINRA y SEC); no consta autorización de un supervisor de la UE ni inscripción en la CNMV para este fondo.', SF, 'Securitize · STAC'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos publicados para este fondo.', SF, 'Securitize · STAC'),
     'minimoCorto': '100.000 USD', 'salidaCorta': 'Reembolso diario',
     'puntos': [{'texto': 'BNY custodia los activos', 'fuente': tr(IJ, 'Injective · Securitize lleva HINC, STAC y HLSCOPE a Injective')}]}, {})

# ---------------------------------------------------------------- HLSCOPE
HF = 'scope-ficha'
H_MIN, H_QP, H_DOM = 'Minimum Investment $10,000', 'Investor Type: Qualified Purchaser', 'Domicile: Delaware'
H_MES = 'Monthly redemptions are available during a monthly notice period with the fund. Full redemptions are not guaranteed'
H_POOL = 'Instant redemptions via a liquidity pool are available at GP discretion.'
H_ETH = 'Only available on the Ethereum blockchain.'
H_MAS = 'Represents the underlying Hamilton Lane Senior Credit Opportunities Fund S.A. SICAV RAIF'
H_QPI = 'Hamilton Lane’s tokenized feeder fund is available to eligible qualified purchasers, subject to its offering requirements and applicable restrictions.'
H_SM = 'Securities are offered through Securitize Markets, LLC (“Securitize Markets”), a registered broker-dealer and member of FINRA/SIPC.'
dice(HF, H_MIN, H_QP, H_DOM, H_MES, H_POOL, H_ETH, H_MAS, H_SM, 'Currency: USDC and USD', 'senior secured loans made to top-tier borrowers in North America and Europe')
dice(IJ, H_QPI, 'through a tokenized feeder structure managed by Securitize')
res_h = ('Vehículo de Securitize en Delaware que compra participaciones del fondo de crédito privado sénior de Hamilton Lane: préstamos garantizados a empresas de Norteamérica y Europa. '
         'Desde 10.000 USD, solo para compradores cualificados, con reembolso mensual que no está asegurado.')
DESC_H = ('Hamilton Lane SCOPE Securitize Tokenized Feeder (HLSCOPE) es un vehículo de acceso, domiciliado en Delaware y gestionado por Securitize, que compra participaciones del Hamilton Lane Senior Credit Opportunities Fund '
          '(SICAV RAIF de Luxemburgo): préstamos sénior garantizados a empresas de Norteamérica y Europa. Lo coloca Securitize Markets, intermediario registrado en EE. UU., solo a compradores '
          'cualificados («qualified purchasers»), desde 10.000 USD, en USD o USDC. Se puede pedir el reembolso cada mes, con preaviso, pero el reembolso íntegro no está asegurado; el reembolso '
          'inmediato por su fondo de liquidez es a discreción del gestor y solo en Ethereum. El 16/12/2026 se anunció también en Injective. '
          'Qué se adquiere: participaciones tokenizadas del vehículo intermediario, no los préstamos ni participaciones directas en el fondo principal.')
O3 = oferta(
    'securitize-hlscope', 'securitize', 'Securitize', 'HLSCOPE: crédito privado sénior de Hamilton Lane, tokenizado (Securitize)', 'Crédito privado', 'US', 'USD',
    'principales', False, False, res_h, HF, None,
    [{'etiqueta': 'Mínimo', 'valor': '10.000 USD'},
     {'etiqueta': 'Para quién', 'valor': 'Solo compradores cualificados (categoría de la ley de EE. UU.)'},
     {'etiqueta': 'Qué compras', 'valor': 'Participaciones de un vehículo de Delaware que compra participaciones del fondo de Hamilton Lane'},
     {'etiqueta': 'Fondo principal', 'valor': 'Hamilton Lane Senior Credit Opportunities Fund (SICAV RAIF, Luxemburgo)'},
     {'etiqueta': 'Reembolso', 'valor': 'Mensual, con preaviso; el íntegro no está asegurado'},
     {'etiqueta': 'Moneda', 'valor': 'USD o USDC'}],
    ['Vehículo de Delaware que coloca Securitize Markets (EE. UU.): sin folleto ni KID europeos y sin supervisión de la CNMV.',
     'Solo para compradores cualificados que superen el alta de Securitize: no es para particulares.',
     'Es crédito privado: los préstamos no cotizan y puedes perder dinero si las empresas no pagan.',
     'Reembolso mensual sin garantía de cobrarlo entero; el reembolso inmediato por su fondo de liquidez depende del gestor y solo existe en Ethereum.'],
    [HF, IJ], DESC_H,
    [{'etiqueta': 'Proveedor', 'valor': 'Securitize Markets, LLC (intermediario registrado en EE. UU., FINRA/SIPC)'},
     {'etiqueta': 'Vehículo', 'valor': 'Hamilton Lane SCOPE Securitize Tokenized Feeder, domiciliado en Delaware'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Participaciones tokenizadas del vehículo, no los préstamos ni el fondo principal'},
     {'etiqueta': 'Fondo principal', 'valor': 'Hamilton Lane Senior Credit Opportunities Fund S.A. SICAV RAIF'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'En el mercado primario de Securitize', HF, FECHA, f'Ficha de contratación de Securitize: «{H_MIN}», «{H_QP}».'),
     ref('Mínimo de inversión', 'Desde 10.000 USD', HF, None, f'Ficha de Securitize: «{H_MIN}».'),
     ref('Acceso desde España', 'No disponible para particulares: solo compradores cualificados', HF, None, f'Ficha de Securitize: «{H_QP}». Blog de Injective (16/12/2026): «{H_QPI}»'),
     ref('Reembolso', 'Mensual, con preaviso; el íntegro no está asegurado', HF, None, f'Ficha de Securitize: «{H_MES}». «{H_POOL}» «{H_ETH}»')],
    disp([], [], [], [lit(HF, 'Securitize · ficha de HLSCOPE', H_QP), lit(IJ, 'Injective · Securitize lleva HLSCOPE a Injective', H_QPI)],
         'Lo coloca Securitize Markets (EE. UU.) solo a compradores cualificados, con las restricciones de cada país. No publica qué países admite: España y el resto, sin confirmar.',
         'Placed by Securitize Markets (US) with qualified purchasers only, subject to each country’s restrictions. It does not publish which countries are accepted: Spain and the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Lo coloca Securitize Markets desde EE. UU. (FINRA y SEC); no consta autorización de un supervisor de la UE ni inscripción en la CNMV para este vehículo.', HF, 'Securitize · HLSCOPE'),
     'documentoEspana': crit(False, 'No hay folleto ni KID europeos publicados para este vehículo.', HF, 'Securitize · HLSCOPE'),
     'minimoCorto': '10.000 USD', 'salidaCorta': 'Reembolso mensual',
     'puntos': [{'texto': 'Gestora conocida: Hamilton Lane', 'fuente': tr(HF, 'Securitize · ficha de HLSCOPE')}]}, {})
OFERTAS = [O1, O2, O3]

NO_ENTRAN = {
    'binaryx-la-casa-espanola-villa-4': 'Su ficha en Binaryx enseña la captación de la obra, pero ninguna fuente pública da el mínimo efectivo (la guía habla de un saldo de 500 USDT y otro precio por fracción) ni la salida: sin esas dos, la ficha no se puede montar. Entra Binaryx como plataforma.',
    'binaryx-roots-villa-4': 'Lo mismo que La Casa Española Villa 4: sin mínimo efectivo ni salida en fuente pública. Entra Binaryx como plataforma.',
    'liqi-creditos-empresas': 'tokens.liqi.com.br volvió a responder 403 el 17/12/2026. No se elude: la ficha venció el 16/12 y sigue sin cifras.',
    'mtbill': 'midas.app y docs.midas.app respondieron 403 el 17/12/2026. No se elude: la ficha venció el 16/12 y sigue sin cifras.',
    'coinbase-tokenized-stocks': 'coinbase.com/tokenize y el blog de Coinbase respondieron 403 el 17/12/2026: la plataforma no entra sin leer su fuente. Los diez folletos del 17/12 en ADGM van como noticia.',
}
if __name__ == '__main__':
    comprobar_grupo(vars())
    json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'textosEnOfertas': {}, 'noEntran': NO_ENTRAN}, open(os.path.join(AQUI, 'ofertas-nuevas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    for o in OFERTAS: print(o['oferta']['slug'], 'resumen', len(o['oferta']['resumen']), 'título', len(o['oferta']['titulo']))
