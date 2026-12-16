# Entrega 2026-12-16.2 · tres fichas de Tokinvest corregidas (paquete V4, sección 2), cada dato leído hoy en su fuente:
#   · LynxCap: cupón del 10 % y vencimiento 15/05/2030 (condiciones definitivas y portal); 10.200 € con la comisión del 2 %;
#     apertura en revisión, porque la portada del portal y la ficha del producto no dicen lo mismo.
#   · Great Hampton Street Works: 102.000 AED con la comisión; el mercado secundario todavía no está disponible.
#   · Lingote de plata: la prima del 15 % y la comisión de entrada del 2 % son cosas distintas.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/releidas/tokinvest.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import FECHA, U, dice, actualizar, comprobar_grupo, ref, aviso  # noqa: E402

ACTUALIZACIONES, DESCARTES = [], {}


def sumar(a, fids, refs=(), avisos=()):
    for f in fids:
        a['documentacion']['fuentes'].append(U[f])
        a['oferta']['fuentesActuales'].append(U[f])
    a['documentacion']['referencias'] += list(refs)
    a['oferta']['avisos'] += [aviso(x) for x in avisos]
    ACTUALIZACIONES.append(a)


# ---------------------------------------------------------------- LynxCap
dice('tk-lynxcap', '10,200 EUR', '10,000 tokens at 1 EUR + 2% fees', 'Secondary market coming soon', 'Fixed 10% interest per year, paid every quarter',
     'maturity on 15 May 2030', 'Dates: 15 May 2028 & 15 May 2029', 'The issuer can only honour your put request if it has sufficient assets available at that time.')
dice('tk-portal', 'High Yield EUR Bond tokens available soon')
dice('lynxcap-terminos', 'Ten-point-zero percent (10.0%) per annum payable quarterly', 'Maturity Date: 15 May 2030')
dice('tk-lynxcap-caso', 'EUR 10,000 or USD equivalent', 'eligible investors in the UAE', 'The token is now live on our platform.')
a = actualizar('tokinvest-lynxcap-bono', cambios=[
    ('Cupón fijo cada trimestre, a 4 años con salidas anticipadas en 2028 y 2029. Desde 10.000 €, solo para inversores elegibles de Emiratos, en Tokinvest.',
     'Cupón fijo del 10 % anual, pagado cada trimestre, con vencimiento el 15/05/2030. Desde 10.000 € (10.200 € con la comisión del 2 %), solo para inversores elegibles de Emiratos. Apertura en revisión: las páginas de Tokinvest no coinciden.'),
    ('10.000 EUR o su equivalente en USD', '10.000 EUR (10.200 EUR con la comisión del 2 %)'),
    ('4 años; salidas anticipadas en 2028 y 2029', 'Hasta el 15/05/2030; devolución anticipada posible en 2028 y 2029'),
    ('Fijo, cada trimestre (la ficha no publica el tipo)', '10 % fijo anual, pagado cada trimestre'),
    ('La ficha no publica el tipo de interés: pídelo antes de invertir.',
     'Apertura en revisión: la ficha del producto tiene el botón de invertir, pero la portada de Tokinvest dice que estos bonos estarán disponibles pronto. Confírmalo con Tokinvest.'),
    ('Paga un cupón fijo cada trimestre, dura cuatro años y tiene salidas anticipadas en 2028 y 2029. Desde 10.000 €; los tokens los custodia Hex Trust MENA. El token está en Tokinvest desde julio de 2026 y abierto a inversores elegibles.',
     'Según las condiciones definitivas, paga un cupón fijo del 10 % anual cada trimestre y vence el 15/05/2030. El emisor puede devolver el dinero antes desde el 15/05/2028, y el inversor puede pedirlo el 15/05/2028 y el 15/05/2029, si el emisor tiene dinero suficiente. Desde 10.000 €, que son 10.200 € con la comisión del 2 % de Tokinvest; los tokens los custodia Hex Trust MENA. La apertura está en revisión: el 16/12/2026 la ficha del producto permite invertir, pero la portada de Tokinvest anuncia estos bonos como disponibles pronto.'),
    ('Desde 10.000 € o su equivalente en USD', 'Desde 10.000 € (10.200 € con la comisión del 2 %)'),
    ('Al vencimiento (4 años) o en las salidas anticipadas de 2028 y 2029',
     'Al vencimiento (15/05/2030); antes, devolución anticipada posible en 2028 y 2029. Mercado secundario anunciado, todavía sin abrir'),
    ('Estado de la oferta · 28/11/2026', 'Estado de la oferta · 16/12/2026'),
    ('En Tokinvest desde julio de 2026 y abierta a inversores elegibles', 'Apertura en revisión: las páginas de Tokinvest no coinciden'),
    ('"fechaDato": "2026-11-28"', f'"fechaDato": "{FECHA}"'),
    ('Al vencimiento (4 años)', 'Al vencimiento (2030)'),
], nota='Cupón contractual del 10 % fijo anual, vencimiento 15/05/2030 y 10.200 € con la comisión del 2 %. Apertura del canal en revisión por páginas contradictorias de Tokinvest.')
r = next(x for x in a['documentacion']['referencias'] if x['etiqueta'].startswith('Estado de la oferta'))
r['fuente'] = U['tk-portal']
r['alcance'] = 'Portada de Tokinvest: «High Yield EUR Bond tokens available soon»; la ficha del producto, en cambio, muestra el botón «Invest».'
sumar(a, ('tk-lynxcap', 'tk-portal', 'lynxcap-terminos'), refs=[
    ref('Cupón y vencimiento', '10 % fijo anual, cada trimestre; vence el 15/05/2030', 'lynxcap-terminos', None,
        'Condiciones definitivas de la serie para minoristas, puntos 9, 10 y 16: «Ten-point-zero percent (10.0%) per annum payable quarterly».'),
    ref('Comisión de entrada', '2 %: 10.200 € por 10.000 tokens de 1 €', 'tk-lynxcap', None, 'Ficha del bono en el portal de Tokinvest: «10,000 tokens at 1 EUR + 2% fees».'),
], avisos=['La devolución anticipada que pide el inversor solo se paga si el emisor tiene dinero suficiente; si no, propone otro importe y otro plazo.',
           'Mercado secundario anunciado, todavía no disponible según el portal.'])

# ---------------------------------------------------------------- Great Hampton Street Works
dice('tk-great', '102,000 AED', '1,000 tokens at 100 AED + 2% fees', 'Secondary market coming soon', '20% taken')
dice('tk-great-caso', '£6.84m target, £5.2m minimum, all-or-nothing; owner retains 20%', 'AED 100,000 (1,000 tokens)', 'The offer is now open.')
a = actualizar('tokinvest-great-hampton-street', cambios=[
    ('Desde 100.000 AED; captación', 'Desde 100.000 AED (102.000 AED con la comisión del 2 %); captación'),
    ('100.000 AED (1.000 tokens)', '100.000 AED (1.000 tokens); 102.000 AED con la comisión del 2 %'),
    ('No hay reembolso: hasta la venta solo puedes vender a otros inversores en Tokinvest, si hay comprador.',
     'No hay reembolso antes de la venta del edificio. Mercado secundario anunciado, todavía no disponible según el portal.'),
    ('en tokens desde 100.000 AED: capta', 'en tokens desde 100.000 AED, que son 102.000 AED con la comisión del 2 %: capta'),
    ('Venta del edificio a los 10 años; antes, venta a otros inversores en Tokinvest',
     'Venta del edificio a los 10 años. Mercado secundario anunciado, todavía no disponible según el portal'),
], nota='102.000 AED con la comisión del 2 %; el mercado secundario está anunciado, pero el portal dice que aún no está disponible.')
sumar(a, ('tk-great',), refs=[
    ref('Comisión de entrada', '2 %: 102.000 AED por 1.000 tokens de 100 AED', 'tk-great', None, 'Ficha del edificio en el portal de Tokinvest: «1,000 tokens at 100 AED + 2% fees».'),
], avisos=['El 20 % que el portal muestra como tomado es la parte que se queda el dueño del edificio, no ventas a otros inversores.'])

# ---------------------------------------------------------------- Lingote de plata
dice('tk-plata', '1,000 tokens at 9.97 AED + 2% fees', 'Secondary market coming soon', 'when secondary market is live, liquidity not guaranteed')
dice('tk-plata-caso', 'plus a 15% premium for the bar as a one-of-one piece', '1,000 tokens (1kg); the AED cost moves with the silver price', 'There is no yield and no redemption before then.')
a = actualizar('tokinvest-lingote-plata-record', cambios=[
    ('el precio sigue a la plata con una prima del 15 %. A los 10 años', 'el precio sigue a la plata con una prima del 15 % y, aparte, hay un 2 % de comisión de entrada. A los 10 años'),
    ('más una prima del 15 %, en AED', 'más una prima del 15 %, en AED; aparte, un 2 % de comisión de entrada'),
    ('Pagas un 15 % más que el valor de la plata por ser una pieza única; al final',
     'Pagas un 15 % más que el valor de la plata por ser una pieza única y, aparte, un 2 % de comisión de entrada; al final'),
    ('El precio de emisión sigue a la plata más una prima del 15 %.',
     'El precio de emisión sigue a la plata más una prima del 15 %; la comisión de entrada de Tokinvest, del 2 %, va aparte.'),
    ('mercado entre inversores (aún sin abrir)', 'mercado entre inversores, anunciado y aún sin abrir; no se recoge la plata'),
], nota='La prima del 15 % del lingote y la comisión de entrada del 2 % van por separado; mercado secundario sin abrir.')
sumar(a, ('tk-plata',), refs=[
    ref('Comisión de entrada', '2 %, aparte de la prima del 15 %', 'tk-plata', None,
        'Ficha del lingote en el portal de Tokinvest: «+ 2% fees». El importe en AED cambia con la plata; por eso no se fija aquí.'),
])

if __name__ == '__main__':
    comprobar_grupo(vars())
