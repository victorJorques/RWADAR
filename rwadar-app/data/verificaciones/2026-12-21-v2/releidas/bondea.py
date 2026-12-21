# Entrega 2026-12-21 · Bondea Laisvės 59, tramo II (documento V2 del 21/12, O01): sigue en financiación («Finansuojamas») con
# 799.000 € de 1.580.000 € (50,57 %) y el contador de Bondea en 11 días. Leído hoy como visitante en la ficha en inglés, la ficha en
# lituano y el listado de proyectos (fuentes/lecturas-releidas.json); el resto (bono de 500 €, 23 meses, 8,50 % anual, LTV 70 %,
# riesgo B) sigue igual. No se escribe una fecha de cierre en el texto: el contador se da como lectura fechada. La ficha vale como
# mucho lo que marca ese contador (11 días, hasta el 01/01/2027, la misma fecha que ayer: regla del 02/12/2026, «que cada oferta
# caduque cuando ponga su web»).
#   python3 rwadar-app/data/verificaciones/2026-12-21-v2/releidas/bondea.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

S = 'bondea-laisves-59-tramo-ii'
dice('bondea-l59-en', 'Finansuojamas 11 days left', 'Laisvės 59 bonds (2nd tranche)', 'Raised:\n799 000 €\nGoal:\n1 580 000 €',
     'Bond price\n\n500 EUR', 'Bond duration\n23 months', 'Annual interest rate \n\n8.50%', 'Interest paid frequency\nYearly', 'Loan to value (LTV)\n70%')
dice('bondea-l59-lt', 'Finansuojamas Liko 11 dienų', 'Surinkta:\n799 000 €\nTikslas:\n1 580 000 €')
dice('bondea-lista', 'Laisvės 59 obligacijos (II etapas)')
assert round(799000 / 1580000 * 100, 2) == 50.57

CIERRES = {S: {'fecha': '2027-01-01', 'prueba': {
    'url': U['bondea-l59-en'], 'hora': L['bondea-l59-en']['horaUtc'], 'literal': 'Finansuojamas 11 days left',
    'copia': {'archivo': L['bondea-l59-en']['archivo'], 'sha256': L['bondea-l59-en']['sha256'], 'contiene': ['Time left before the end of distribution']}}}}

ACTUALIZACIONES = [
    actualizar(S, [
        ('El 20/12 llevaba 797.500 € captados (el 50,47 % del objetivo) y su contador marcaba 12 días.',
         'El 21/12 llevaba 799.000 € captados (el 50,57 % del objetivo) y su contador marcaba 11 días.'),
        ('En financiación: 797.500 € captados de 1.580.000 € (50,47 %); el contador marcaba 12 días (20/12/2026)',
         'En financiación: 799.000 € captados de 1.580.000 € (50,57 %); el contador marcaba 11 días (21/12/2026)'),
        ('Bondea lo tiene en financiación (su contador marcaba 12 días el 20/12/2026);',
         'Bondea lo tiene en financiación (su contador marcaba 11 días el 21/12/2026);'),
        ('El 20/12/2026 llevaba 797.500 € captados (el 50,47 % del objetivo) y su contador marcaba 12 días de colocación;',
         'El 21/12/2026 llevaba 799.000 € captados (el 50,57 % del objetivo) y su contador marcaba 11 días de colocación;'),
        ('Estado de la oferta · 20/12/2026', 'Estado de la oferta · 21/12/2026'),
        ('En financiación; 797.500 € de 1.580.000 € (50,47 %); quedan 12 días', 'En financiación; 799.000 € de 1.580.000 € (50,57 %); quedan 11 días'),
        ('"fechaDato": "2026-12-20"', '"fechaDato": "2026-12-21"'),
        ('Ficha del proyecto (Finansuojamas 12 days left; Raised: 797 500 €; Goal: 1 580 000 €).',
         'Ficha del proyecto (Finansuojamas 11 days left; Raised: 799 000 €; Goal: 1 580 000 €).'),
    ], None,
    'En financiación: 797.500 € → 799.000 € captados de 1.580.000 € (50,57 %); contador de 12 → 11 días. Ficha en inglés, en lituano y '
    'listado de Bondea, leídos hoy; bono de 500 €, 23 meses y 8,50 % anual, iguales. Vale hasta lo que marca el contador (01/01/2027).',
    cierre='2027-01-01'),
]

if __name__ == '__main__': comprobar_grupo(globals())
