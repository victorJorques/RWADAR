# Entrega 2026-12-16.2 · fichas que caducaban el 16 o el 17/12 y se han releído enteras hoy (todas sus URL, con HTTP 200):
#   · Invesco IROXX: cifras a 14/12/2026 (patrimonio y rentabilidad SEC a 7 días); lo demás, igual.
#   · Amundi, HSBC (clase SD), HWK 1365, Franklin en euros y las tres de TOHKN: los mismos hechos; solo se re-fechan.
# NO se releen y caducan como estaba previsto: liqi-creditos-empresas (tokens.liqi.com.br, 403) y mtbill (midas.app, 403).
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/releidas/vigentes.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import FES, dice, actualizar, comprobar_grupo  # noqa: E402

ACTUALIZACIONES, DESCARTES = [], {}

# ---------------------------------------------------------------- IROXX
dice('iroxx', '$4,883,907', 'AS OF DEC 14, 2026', '0.36%/0.20%', '3,83%', '3,63%', '$1,000,000', 'Same-day, 5pm ET', 'through at least Dec. 31, 2027', 'The Bank of New York')
ACTUALIZACIONES.append(actualizar('superstate-invesco-iroxx', cambios=[
    ('"mostrada": "3,63 %"', '"mostrada": "3,83 %"'),
    ('a 30/11/2026 (3,43 % sin la renuncia de comisiones), según Superstate (consultada el 02/12/2026)', f'a 14/12/2026 (3,63 % sin la renuncia de comisiones), según Superstate (consultada el {FES})'),
    ('10.093.016 USD (30/11/2026)', '4.883.907 USD (14/12/2026)'),
    ('Superstate da a 30/11/2026 un patrimonio de 10.093.016 USD y una rentabilidad SEC a 7 días del 3,63 % (3,43 % sin la renuncia de comisiones).',
     'Superstate da a 14/12/2026 un patrimonio de 4.883.907 USD y una rentabilidad SEC a 7 días del 3,83 % (3,63 % sin la renuncia de comisiones).'),
    ('3,63 % SEC a 7 días (3,43 % sin subvención) a 30/11/2026', '3,83 % SEC a 7 días (3,63 % sin subvención) a 14/12/2026'),
    ('datos a 30/11/2026; rentabilidad pasada', 'datos a 14/12/2026; rentabilidad pasada'),
    ('"fechaDato": "2026-11-30"', '"fechaDato": "2026-12-14"'),
], nota='Cifras a 14/12/2026: patrimonio de 4.883.907 USD (antes 10.093.016) y 3,83 % SEC a 7 días. Condiciones, sin cambios.'))

# ---------------------------------------------------------------- Amundi · HSBC · HWK 1365 · Franklin en euros
ACTUALIZACIONES.append(actualizar('amundi-core-stoxx-europe-600-tokenizada',
                                  nota='Releída: Amundi sigue sin publicar quién puede comprar la clase tokenizada, el mínimo ni el reembolso.'))
H1 = 'use RCHKD to access a new tokenised unit class (Class SD)'
H2 = 'of the HSBC Global Money Funds – Hong Kong Dollar (the Fund)'
dice('hsbc-anuncio', H1, H2)
ACTUALIZACIONES.append(actualizar('hsbc-hkd-money-fund-class-sd', cambios=[
    ('use RCHKD to access a new tokenised unit class (Class SD) of the HSBC Global Money Funds – Hong Kong Dollar (the Fund).', f'{H1} … {H2}'),
], nota='Releída: desde 100 HKD en HSBC RedCoin, solo para clientes elegibles de HSBC en Hong Kong.'))
ACTUALIZACIONES.append(actualizar('hwk-1365-zukunftsanleihe', cambios=[('consultada el 27/11/2026', f'consultada el {FES}')],
                                  nota='Releída: 8,00 % fijo, oferta hasta el 30/04/2027 como mucho. El emisor no publica cuánto lleva captado ni si admite España.'))
ACTUALIZACIONES.append(actualizar('franklin-onchain-euro-liquidity', nota='Releída: sigue siendo un anuncio, sin canal de contratación publicado para particulares.'))

# ---------------------------------------------------------------- TOHKN (la página de países restringidos sigue dando 404 hoy)
for s, que in (('tohkn-iber1', '7,00 % fijo del primer tramo'), ('tohkn-mmlti1', '6,20 % fijo del primer tramo'), ('tohkn-rncrrev', 'ingresos por la venta de las viviendas, TIR solo como objetivo')):
    ACTUALIZACIONES.append(actualizar(s, cambios=[('02/12/2026', FES)],
                                      nota=f'Releída: {que}. La lista de países restringidos de TOHKN sigue sin existir (404).'))

if __name__ == '__main__':
    comprobar_grupo(vars())
