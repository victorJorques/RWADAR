# Entrega 2026-12-19 · las dos fichas que vencían hoy (comprobadas el 04/12/2026, 15 días): FINEXITY bono 2026/2030 serie B y Groma Real
# Estate Trust. Norma: antes de que venzan, se releen. Releídas hoy como visitante (fuentes/lecturas-vencen.json): ninguna cifra cambia y
# se re-fechan 15 días. La oferta pública de FINEXITY sigue abierta hasta el 05.11.2027 según su hoja de términos.
#   python3 rwadar-app/data/verificaciones/2026-12-19-v2/releidas/vencen.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('fx-ts', 'Public offer in Germany only, 06.11.2026 to 05.11.2027', 'DE000A5GS8B3', '6M Euribor + 600 bp · min. 7.00% p.a.', 'Up to €4.5', 'currently not profitable')
dice('fx-bib', 'DE000A5GS8B3', 'Risikoklasse 6', '1,25 % p.a. Bestandsprovision')
dice('fx-ir', 'Xetra: FXT')
dice('groma-reit', 'CURRENT TRANSACTION PRICE AS OF Q3 2026 $1.07', '1.0625¢ per share, or a 3.97% annualized rate',
     'The official record of shares is held by Colonial Stock Transfer.')
dice('groma-invest', 'Estimated Total Net Asset Value $94,613,063', 'Buildings 160', 'Residential Units 725', 'Occupancy Rate1 97%')

ACTUALIZACIONES = [
    actualizar('finexity-bono-2026-2030-serie-b', [('(consultada el 04/12/2026)', f'(consultada el {FES})')], None,
               'Releída hoy (vencía hoy): hoja de términos, documento de datos fundamentales (KID) y web de inversores dicen lo mismo; se re-fecha.'),
    actualizar('groma-real-estate-trust', [('(consultado el 04/12/2026)', f'(consultado el {FES})')], None,
               'Releída hoy (vencía hoy): precio 1,07 USD, reparto del 3T (3,97 % anualizado) y cifras de la cartera, iguales; se re-fecha.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
