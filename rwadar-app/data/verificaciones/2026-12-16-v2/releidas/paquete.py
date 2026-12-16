# Entrega 2026-12-16 · fichas publicadas que cambian con el paquete verificado del 16/12/2026 (sección 2), cada dato comprobado
# hoy en su fuente (fuentes/lecturas-ofertas.json):
#   · securitize-buidl: ADI Foundation anunció que BUIDL se ha desplegado también en ADI Chain (comunicado del 10/12/2026,
#     reproducido por Zawya; la copia de Nasdaq que citaba el paquete respondió 502). Elegibilidad y cifras, sin cambios.
#   · alterna-bono-digital-mitsui: el cupo por orden de llegada se llenó el 20/11; la pre-solicitud para el sorteo sigue hasta el
#     05/01/2027 a las 15:00 (Japón) y quien obtenga asignación puede completar la compra hasta el 08/01 a las 08:59. Sigue
#     «en camino» (no se muestra como compra abierta).
# Liqi (liqi-creditos-empresas) NO se relee: tokens.liqi.com.br vuelve a pedir la verificación anti-bots de Cloudflare (403); no se
# elude y la ficha caduca hoy, como estaba previsto.
#   python3 rwadar-app/data/verificaciones/2026-12-16-v2/releidas/paquete.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import U, dice, actualizar, comprobar_grupo  # noqa: E402

ACTUALIZACIONES, DESCARTES = [], {}

# ---------------------------------------------------------------- BUIDL en ADI Chain
B, Z = 'buidl', 'adi-buidl-zawya'
dice(B, 'Seeks a stable $1 NAV with consistent value and strong liquidity.', 'core investments of overnight repo and 3-month Treasuries',
     'BUIDL adheres to high KYC/AML standards and only permits token transfers to whitelisted investors.',
     'Aptos, Arbitrum, Avalanche, Ethereum, Optimism, and Polygon',
     'You could lose money by investing in the Fund. Although the Fund seeks to preserve the value of your investment at $1.00 per share, it cannot guarantee it will do so.',
     'Securities are offered through Securitize Markets, LLC (“Securitize Markets”), a registered broker-dealer and member of FINRA/SIPC.')
Z_LIT = ("ADI Foundation announced that BlackRock’s USD Institutional Digital Liquidity Fund (BUIDL) tokenized by Securitize (NYSE: SECZ), "
         "launched today on ADI Chain")
dice(Z, Z_LIT, 'Published 10 December 2026', 'ADI Chain already provides settlement infrastructure for DDSC, the UAE dirham-backed stablecoin.')
a = actualizar('securitize-buidl', cambios=[
    ('consulta 12/12/2026', 'consulta 16/12/2026'),
    ('Aptos, Arbitrum, Avalanche, Ethereum, Optimism y Polygon, entre otras',
     'Aptos, Arbitrum, Avalanche, Ethereum, Optimism y Polygon, entre otras; ADI Foundation anunció el 10/12/2026 que también está en ADI Chain'),
    ('y reparte dividendos cada día en forma de tokens. Solo pueden tenerlo los inversores que Securitize admite en su lista; no es para particulares. Qué se adquiere:',
     'y reparte dividendos cada día en forma de tokens. Solo pueden tenerlo los inversores que Securitize admite en su lista; no es para particulares. '
     'ADI Foundation anunció el 10/12/2026 que BUIDL se ha desplegado también en ADI Chain, su red de Abu Dabi: cambia una red más en la que está el '
     'mismo fondo, no quién puede invertir. Qué se adquiere:'),
], nota='ADI Foundation anunció el 10/12/2026 que BUIDL se ha desplegado también en ADI Chain (comunicado reproducido por Zawya). Elegibilidad y cifras, sin cambios.')
a['documentacion']['fuentes'].append(U[Z])
a['documentacion']['referencias'].insert(5, {
    'etiqueta': 'Red ADI Chain · anuncio del 10/12/2026', 'valor': Z_LIT + '.', 'fechaDato': '2026-12-10', 'fechaConsulta': '2026-12-16', 'fuente': U[Z],
    'alcance': 'Comunicado de ADI Foundation reproducido por Zawya (publicado el 10/12/2026). Es el mismo fondo en una red más: no cambia quién puede invertir ni anuncia una nueva suscripción.'})
a['oferta']['fuentesActuales'].append(U[Z])
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- ALTERNA / Mitsui: cupo por orden de llegada lleno; sorteo
C, W, F = 'alterna-campana', 'alterna-web', 'alterna-faq'
dice(C, '仮申込期間：2026年11月20日（金）07:00 〜2027年1月5日（火）15:00', '投資金額/申込単位：10万円～（10万円単位）', '譲渡制限付',
     '利率：年1.80〜2.40%（税引前・仮条件）', '格付：AA（R&I）', 'ブロックチェーン基盤：ibet for Fin', '発行総額：2,000,000,000円（200,000口）程度を想定')
dice(W, '18歳未満の方、日本非居住者のお客様は口座開設できません')
F_LLENO = '仮申込開始日の11月20日7時台には既に先着枠が埋まってしまいました'
F_PLAZOS = '仮申込とご入金の期限をともに2027年1月5日15:00としています。当選結果は同日中に発表し、その後、1月8日08:59まで購入申込を受け付ける予定です。'
F_TIPO = '条件決定日（2027年1月5日）'
dice(F, F_LLENO, F_PLAZOS, F_TIPO)
U_F = U[F]
a = actualizar('alterna-bono-digital-mitsui', cambios=[
    ('Está en pre-solicitud en ALTERNA hasta el 05/01/2027, desde 100.000 yenes y solo para residentes en Japón; el tipo se fija ese día.',
     'El cupo por orden de llegada se llenó el 20/11; la pre-solicitud para el sorteo sigue en ALTERNA hasta el 05/01/2027, desde 100.000 yenes y solo para residentes en Japón; el tipo se fija ese día.'),
    ('Pre-solicitud abierta hasta el 05/01/2027 a las 15:00 de Japón (7:00 en España)',
     'Cupo por orden de llegada lleno desde el 20/11; pre-solicitud para el sorteo hasta el 05/01/2027 a las 15:00 de Japón (7:00 en España)'),
    ('Es una pre-solicitud: el tipo y la calificación se confirman el 05/01/2027; después ALTERNA anuncia a quién le corresponde comprar, que lo confirma hasta el 08/01/2027.',
     'Es una pre-solicitud y no asegura poder comprar: el cupo por orden de llegada se llenó el 20/11 y el resto se asigna por sorteo. El tipo se fija el 05/01/2027; solo quien obtenga asignación puede completar la compra, hasta el 08/01/2027 a las 08:59 de Japón.'),
    ('La pre-solicitud está abierta del 20/11/2026 al 05/01/2027 (15:00, hora de Japón), desde 100.000 yenes y en múltiplos de 100.000; después ALTERNA anuncia a quién le corresponde comprar, que lo confirma hasta el 08/01/2027.',
     'La pre-solicitud está abierta del 20/11/2026 al 05/01/2027 (15:00, hora de Japón), desde 100.000 yenes y en múltiplos de 100.000. Según ALTERNA, el cupo por orden de llegada se llenó el mismo 20/11; el resto se asigna por sorteo, que se anuncia el 05/01/2027, y solo quien obtenga asignación puede completar la solicitud definitiva hasta el 08/01/2027 a las 08:59 (hora de Japón).'),
    ('"etiqueta": "Estado de la oferta · 02/12/2026", "valor": "Pre-solicitud abierta hasta el 05/01/2027 (15:00, hora de Japón)", "fechaDato": "2026-12-02"',
     '"etiqueta": "Estado de la oferta · 16/12/2026", "valor": "Cupo por orden de llegada lleno desde el 20/11/2026; pre-solicitud para el sorteo hasta el 05/01/2027 (15:00, hora de Japón)", "fechaDato": "2026-12-16"'),
], nota='Preguntas frecuentes de ALTERNA: el cupo por orden de llegada se llenó el 20/11; sorteo con pre-solicitud hasta el 05/01/2027 a las 15:00 (Japón) y compra de quien obtenga asignación hasta el 08/01 a las 08:59. Sigue «en camino».')
ref = next(r for r in a['documentacion']['referencias'] if r['etiqueta'].startswith('Estado de la oferta'))
ref['fuente'] = U_F
ref['alcance'] = 'Preguntas frecuentes del seminario de ALTERNA sobre el bono: «' + F_LLENO + '» y «' + F_PLAZOS + '».'
a['documentacion']['fuentes'].append(U_F)
a['oferta']['fuentesActuales'].append(U_F)
assert a['oferta']['coleccion'] == 'en_camino'
ACTUALIZACIONES.append(a)

if __name__ == '__main__':
    comprobar_grupo(vars())
