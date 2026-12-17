# Entrega 2026-12-17 · las otras tres fichas que pide el documento V2 del 17/12 (sección 4), cada dato leído hoy en su fuente:
#   · Invesco IROXX: patrimonio 4.883.907 → 4.884.430 USD y rentabilidad SEC a 7 días 3,83 % → 3,87 % (3,67 % sin la renuncia de
#     comisiones), las dos a 15/12/2026. La integración DeFi sigue «Coming soon»: no se dice nada de ella.
#   · HINC: Securitize Capital es el asesor y Neuberger Berman el subasesor (antes, «gestionado por Neuberger Berman»). Aviso:
#     Securitize lo llevó a Injective el 16/12/2026, sin cambiar requisitos ni mínimo. Sigue sin fijarse hora límite (14:00 y 14:30).
#   · Kraken xStocks: desde el 16/12/2026 también más de 280 empresas de Reino Unido, la UE y Hong Kong, que se negocian en el
#     horario de su bolsa (no 24/5). El mínimo de 1 € y la venta en España salen de la página europea, que solo enseña las de EE. UU.:
#     no se trasladan a las nuevas.
#   python3 rwadar-app/data/verificaciones/2026-12-17-v2/releidas/otras.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import FES, FECHA, U, dice, actualizar, comprobar_grupo, aviso, ref  # noqa: E402

ACTUALIZACIONES, DESCARTES = [], {}


def sumar_fuentes(a, *fids):
    for f in fids:
        for lista in (a['documentacion']['fuentes'], a['oferta']['fuentesActuales']):
            if U[f] not in lista:
                lista.append(U[f])


# ---------------------------------------------------------------- IROXX
dice('superstate-iroxx', '$4,884,430', 'AS OF DEC 15, 2026', '0.36%/0.20%', '3.87%', '3.67%', '$1,000,000', 'Same-day, 5pm ET',
     'through at least Dec. 31, 2027', 'The Bank of New York', 'Coming soon')
ACTUALIZACIONES.append(actualizar('superstate-invesco-iroxx', cambios=[
    ('"mostrada": "3,83 %"', '"mostrada": "3,87 %"'),
    ('a 14/12/2026 (3,63 % sin la renuncia de comisiones), según Superstate (consultada el 16/12/2026)',
     f'a 15/12/2026 (3,67 % sin la renuncia de comisiones), según Superstate (consultada el {FES})'),
    ('4.883.907 USD (14/12/2026)', '4.884.430 USD (15/12/2026)'),
    ('Superstate da a 14/12/2026 un patrimonio de 4.883.907 USD y una rentabilidad SEC a 7 días del 3,83 % (3,63 % sin la renuncia de comisiones).',
     'Superstate da a 15/12/2026 un patrimonio de 4.884.430 USD y una rentabilidad SEC a 7 días del 3,87 % (3,67 % sin la renuncia de comisiones).'),
    ('3,83 % SEC a 7 días (3,63 % sin subvención) a 14/12/2026', '3,87 % SEC a 7 días (3,67 % sin subvención) a 15/12/2026'),
    ('datos a 14/12/2026; rentabilidad pasada', 'datos a 15/12/2026; rentabilidad pasada'),
    ('"fechaDato": "2026-12-14"', '"fechaDato": "2026-12-15"'),
], nota='Cifras a 15/12/2026: patrimonio de 4.884.430 USD (antes 4.883.907) y 3,87 % SEC a 7 días (3,67 % sin la renuncia). Condiciones, sin cambios.'))

# ---------------------------------------------------------------- HINC
dice('securitize-hinc', "Neuberger Berman Investment Advisers LLC, the Fund's Subadvisor", '2:00pm', '2:30pm')
INJ = 'Securitize Capital serves as investment adviser, with other Securitize affiliates supporting distribution, tokenization and administration'
dice('injective-3fondos', INJ, 'Neuberger Securitize High Income Tokenized Fund (HINC)')
a = actualizar('securitize-hinc', cambios=[
    ('gestionado por Neuberger Berman y distribuido por Securitize.', 'con Securitize Capital como asesor y Neuberger Berman como subasesor, que elige las inversiones.'),
    ('Neuberger Berman (subgestora: elige las inversiones)', 'Securitize Capital (asesor) y Neuberger Berman (subasesor: elige las inversiones)'),
    ('Neuberger Berman es la subgestora y elige las inversiones; Securitize lo distribuye.',
     'Securitize Capital es el asesor y Neuberger Berman, el subasesor, elige las inversiones; Securitize lo distribuye.'),
], nota='Corrige los papeles: Securitize Capital es el asesor y Neuberger Berman el subasesor. Aviso de su llegada a Injective (16/12/2026).')
a['oferta']['avisos'].append(aviso('Securitize anunció el 16/12/2026 que este fondo también está en la red Injective. No cambian los requisitos '
                                   '(inversores acreditados y compradores cualificados) ni el mínimo de 100.000 USD; el pago en T+1 sigue siendo un objetivo.'))
a['documentacion']['referencias'].append(ref('Asesor y red · anuncio del 16/12/2026', 'Securitize Capital, asesor; también en Injective', 'injective-3fondos', '2026-12-16',
                                             f'Blog de Injective consultado el {FES}: «{INJ}».'))
sumar_fuentes(a, 'injective-3fondos')
ACTUALIZACIONES.append(a)

# ---------------------------------------------------------------- Kraken xStocks
K1 = 'More than 200 UK and EU-listed companies and more than 80 Hong Kong-listed companies are now available as xStocks in the Kraken app.'
K2 = 'Each new xStock is available to trade during its home market’s trading hours.'
dice('kraken-blog-eu-uk-hk', 'December 16, 2026', K1, K2, 'Rolls-Royce (RR.GBx)', 'LVMH (MC.FRx)', 'Airbus (AIR.FRx)', 'Tencent (TCENTx)')
dice('kraken-eu-xstocks', 'Opera 24/5', 'Puedes comenzar con tan solo 1 EUR', 'acceder a los principales ETF y acciones de EE.UU.')
TIT = 'xStocks: certificados tokenizados que siguen el precio de acciones de EE. UU.'
a = actualizar('kraken-xstocks', cambios=[
    (TIT, 'xStocks: certificados tokenizados que siguen el precio de acciones de EE. UU., Europa y Hong Kong'),
    ('que siguen el precio de más de 1.000 acciones y ETF de EE. UU. No son las acciones',
     'que siguen el precio de más de 1.000 acciones y ETF de EE. UU. y, desde el 16/12/2026, de más de 280 empresas de Reino Unido, '
     'la UE y Hong Kong, como Rolls-Royce, LVMH, Airbus o Tencent. No son las acciones'),
    ('que sigue el precio de una acción o ETF de EE. UU.; no la acción', 'que sigue el precio de una acción o ETF de EE. UU., Europa o Hong Kong; no la acción'),
    ('Venta a Kraken en USD (24/5) o retirada a wallet', 'Venta a Kraken (24/5 las de EE. UU.) o retirada a wallet'),
    ('Vendes a Kraken en USD, con diferencial, 24/5, o retiras',
     'Vendes a Kraken, con diferencial (24/5 las de EE. UU.; las de Europa y Hong Kong, en el horario de su bolsa), o retiras'),
    ('Venta a Kraken, 24/5', 'Venta a Kraken (24/5 en EE. UU.)'),
    ('Comprobado de nuevo en la fuente el 16/12/2026', f'Comprobado de nuevo en la fuente el {FES}'),
    ('actualizadas el 11/11/2026 y consultadas el 16/12/2026', f'actualizadas el 11/11/2026 y consultadas el {FES}'),
    ('Registro de la CNMV consultado el 16/12/2026', f'Registro de la CNMV consultado el {FES}'),
    ('Tabla de comisiones de Kraken consultada el 16/12/2026', f'Tabla de comisiones de Kraken consultada el {FES}'),
], nota='Amplía el alcance: desde el 16/12/2026, también más de 280 empresas de Reino Unido, la UE y Hong Kong, en el horario de su bolsa. '
        'El mínimo de 1 € y la venta en España siguen siendo los de la página europea, que solo enseña las de EE. UU.')
a['oferta']['avisos'].append(aviso('Las empresas de Reino Unido, la UE y Hong Kong que Kraken añadió el 16/12/2026 se negocian solo en el horario de su bolsa, '
                                   'no 24/5. El mínimo de 1 € y la venta en España de esta ficha salen de la página europea de xStocks, que solo enseña '
                                   'acciones de EE. UU.: no están confirmados para las nuevas.'))
a['documentacion']['referencias'].append(ref('Mercados nuevos · anuncio del 16/12/2026', 'Más de 200 de Reino Unido y la UE y más de 80 de Hong Kong',
                                             'kraken-blog-eu-uk-hk', '2026-12-16', f'Blog de Kraken consultado el {FES}: «{K1}» «{K2}»'))
sumar_fuentes(a, 'kraken-blog-eu-uk-hk')
ACTUALIZACIONES.append(a)

if __name__ == '__main__': comprobar_grupo(globals())
