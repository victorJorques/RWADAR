# Entrega 2026-12-24 · grupo «vencen»: las cinco fichas que caducan antes del próximo ciclo (APRIME y Raíz el 26/12; OWN1 y Miller F1 el 29/12;
# HYBOND el 30/12), releídas hoy enteras con leer.mjs, leer-curl.py y el vigía. Cambian las cifras del día de APRIME y de HYBOND.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('inv-o-superstate-aprime-ficha-1211', '$110,537,862', '$10.041144', 'AS OF DEC 22, 2026')
aprime = actualizar('superstate-aprime', [
    ('110.279.016 USD (09/12/2026)', '110.537.862 USD (22/12/2026)'),
    ('110.279.016 USD de patrimonio y 10,017630 USD por participación a 09/12/2026', '110.537.862 USD de patrimonio y 10,041144 USD por participación a 22/12/2026'),
    ('datos a 09/12/2026', 'datos a 22/12/2026'),
], nota='Patrimonio y valor por participación del 22/12/2026; lo demás, igual.')

dice('inv-o-raiz-milaires-1211', 'Disponible')
raiz = actualizar('raiz-milaires-devoto', [('Estado de la oferta · 11/12/2026', f'Estado de la oferta · {FES}')],
                  nota='Sin cambios: sigue «Disponible», con las mismas condiciones.')

own1 = actualizar('ownitnow-own1', [('consultadas el 14/12/2026', f'consultadas el {FES}'), ('consulta 14/12/2026', f'consulta {FES}')],
                  nota='Sin cambios en las condiciones ni en el plazo (hasta el 02/03/2027).')
miller = actualizar('miller-f1-token', [('consulta 14/12/2026', f'consulta {FES}')], nota='Sin cambios.')

dice('openeden-hybond', 'AUM $5.02M', 'NAV $1.74', 'Avg. yield to expected maturity 8.60%', 'Last update: 24 Dec 2026 8AM UTC')
hybond = actualizar('openeden-hybond', [
    ('5,01 millones de USD (15/12/2026, 08:00 UTC)', '5,02 millones de USD (24/12/2026, 08:00 UTC)'),
    ('5,01 millones de USD de patrimonio y 1,73 USD de valor de cada HYBOND a 15/12/2026, 08:00 UTC', '5,02 millones de USD de patrimonio y 1,74 USD de valor de cada HYBOND a 24/12/2026, 08:00 UTC'),
    ('última actualización: 15/12/2026, 08:00 UTC', 'última actualización: 24/12/2026, 08:00 UTC'),
    ('El 8,01 % que destaca la web de OpenEden es la rentabilidad bruta a vencimiento esperado (YTM) de la cartera del fondo a 31/10/2026',
     'El 8,60 % que destaca la web de OpenEden el 24/12/2026 es la rentabilidad bruta a vencimiento esperado (YTM) de la cartera del fondo'),
    ('consulta 15/12/2026', f'consulta {FES}'),
], nota='Cifras del 24/12/2026: patrimonio, valor de cada HYBOND y YTM de la cartera; lo demás, igual.')

ACTUALIZACIONES = [aprime, raiz, own1, miller, hybond]
if __name__ == '__main__':
    comprobar_grupo(globals())
