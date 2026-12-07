# Entrega 2026-12-07.2 · Bondea, Laisvės 59 (tramo II): ya está en financiación. La ficha pública (EN y LT), leída hoy como
# visitante, dice «Finansuojamas 25 days left», «Raised: 9 000 €», «Goal: 1 580 000 €» (el 06/12 decía «Will be announced soon»
# y 0 €). Pasa de «en camino» a principales, vigente 15 días (su cierre, en 25 días, cae después). Acceso desde España: sigue sin
# confirmar (la FAQ admite residentes de Lituania y de otros países, sin lista).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('bondea-l59', 'Finansuojamas 25 days left', 'Laisvės 59 bonds (2nd tranche)', 'Time left before the end of distribution',
     'Annual profitability 8.50%-10%', 'Bond duration 23 months', 'Interest paid frequency Yearly', 'Loan to value (LTV) 70%',
     'Raised: 9 000 € Goal: 1 580 000 €', 'Bond price 500 EUR', 'Annual interest rate 8.50%')
assert 'Will be announced soon' not in copia('bondea-l59'), 'la ficha aún dice que se anunciará'
dice('bondea-l59-lt', 'Finansuojamas Liko 25 dienos', '9 000 €')
dice('bondea-duk-completo', 'Investuoti ir registruotis gali ne jaunesni nei 18 metų asmenys – tiek Lietuvos, tiek užsienio valstybių gyventojai.',
     'Axiology DLT“ – Lietuvos banko licencijuota finansų maklerio įmonė.')

T_ANTES = 'Laisvės 59 en Vilna: segundo tramo de bonos en Bondea, anunciado y todavía sin abrir'
T_AHORA = 'Laisvės 59 en Vilna: segundo tramo de bonos en Bondea, ya en financiación'
ACTUALIZACIONES = [
  actualizar('bondea-laisves-59-tramo-ii', [
      (T_ANTES, T_AHORA),
      ('Bondea, plataforma lituana de financiación participativa, anuncia como próximo el segundo tramo de bonos del proyecto Laisvės 59, en Vilna:',
       'Bondea, plataforma lituana de financiación participativa, tiene en financiación el segundo tramo de bonos del proyecto Laisvės 59, en Vilna:'),
      ('El 06/12 no había abierto ni captado nada.', 'El 07/12 llevaba 9.000 € captados y le quedaban 25 días.'),
      ('Anunciado como próximo; 0 € captados de 1.580.000 € (06/12/2026)', 'En financiación: 9.000 € captados de 1.580.000 €; quedan 25 días (07/12/2026)'),
      ('Todavía no se puede suscribir: Bondea lo anuncia como próximo y no hemos comprobado la fecha de apertura.',
       'Bondea lo tiene en financiación (quedan 25 días el 07/12/2026); se suscribe con una cuenta de Bondea y no hemos comprobado si admite residentes en España.'),
      ('anuncia como próximo («Will be announced soon») el segundo tramo', 'tiene en financiación («Finansuojamas») el segundo tramo'),
      ('El 06/12/2026 no había captado nada y la información completa pedía cuenta.',
       'El 07/12/2026 llevaba 9.000 € captados y le quedaban 25 días de colocación; la información completa pide cuenta.'),
      ('Estado de la oferta · 06/12/2026', 'Estado de la oferta · 07/12/2026'),
      ('Anunciada como próxima; 0 € de 1.580.000 €', 'En financiación; 9.000 € de 1.580.000 €; quedan 25 días'),
      ('Ficha del proyecto (Will be announced soon; Raised: 0 €; Goal: 1 580 000 €).', 'Ficha del proyecto (Finansuojamas 25 days left; Raised: 9 000 €; Goal: 1 580 000 €).'),
      ('"fechaDato": "2026-12-06"', '"fechaDato": "2026-12-07"'),
      ('https://bondea.lt/lt/duk', 'https://bondea.lt/lt/duk'),
    ], {'coleccion': 'principales', 'estadoRevision': 'actual'},
    'Bondea abre el tramo II de Laisvės 59 (en financiación, 9.000 € de 1.580.000 €, quedan 25 días): pasa de «en camino» a principales.'),
]

if __name__ == '__main__': comprobar_grupo(globals())
