# Entrega 2026-12-20 · Franklin FOBXX (Benji, EE. UU.), documento V2 del 20/12 (O03): se añade a la ficha, como contexto de canal,
# que tZERO anunció el 17/12/2026 que distribuirá el mismo fondo en EE. UU. (comunicado de tZERO, leído hoy). No acredita que hoy se
# pueda comprar por tZERO ni sus condiciones: no cambian el canal activo (app Benji y portal institucional), el mínimo, los países ni
# las restricciones, y no hay aviso de apertura. Releídos además la ficha de Franklin Templeton (valor liquidativo 1,0000 USD a
# 18/12/2026) y el folleto.
#   python3 rwadar-app/data/verificaciones/2026-12-20-v2/releidas/fobxx.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

S = 'franklin-fobxx-benji-us'
dice('fobxx-ficha', '$1.0000\nAs of 12/18/2026', 'Gross Expense Ratio\n0.19%', 'Net Expense Ratio5\n0.15%', 'As of 11/30/2026 (Updated Monthly)\n$1.38 billion')
dice('fobxx-folleto', 'Stellar: $20', 'not registered, and shares of the Fund have not been qualified for distribution')
dice('tzero-benji', 'December 17, 2026',
     'in partnership with Franklin Templeton, a global investment manager and leader in digital asset innovation, will distribute the Franklin OnChain U.S. Government Money Fund (FOBXX)',
     'Under the agreement, tZERO will become the first third-party U.S. distributor of $FOBXX')
TZ = 'El 17/12/2026 tZERO anunció que distribuirá FOBXX en EE. UU. Es el mismo fondo; no se ha confirmado que ese canal esté operativo ni cuáles serían sus condiciones.'

a = actualizar(S, [
    ('Estado de la oferta · consulta 18/12/2026', 'Estado de la oferta · consulta 20/12/2026'),
    ('"fechaDato": "2026-12-18"', '"fechaDato": "2026-12-20"'),
    ('1,0000 USD (17/12/2026)', '1,0000 USD (18/12/2026)'),
    ('"fechaDato": "2026-12-17"', '"fechaDato": "2026-12-18"'),
    ('«$1.0000 As of 12/17/2026»', '«$1.0000 As of 12/18/2026»'),
    ('Qué se adquiere: una participación del fondo FOBXX representada por un token BENJI.',
     TZ + ' Qué se adquiere: una participación del fondo FOBXX representada por un token BENJI.'),
], None, 'Valor liquidativo 1,0000 USD del 17/12 → 18/12/2026; se añade el anuncio de tZERO del 17/12 como canal futuro, sin confirmar '
         'que opere. Ficha de Franklin Templeton, folleto y comunicado de tZERO, leídos hoy.')
a['documentacion']['fuentes'].append(U['tzero-benji'])
a['documentacion']['referencias'].append({
    'etiqueta': 'Canal anunciado · tZERO', 'valor': 'tZERO anunció que distribuirá FOBXX en EE. UU.; sin confirmar que ya opere ni con qué condiciones',
    'fechaDato': '2026-12-17', 'fechaConsulta': FECHA, 'fuente': U['tzero-benji'],
    'alcance': 'Comunicado de tZERO del 17/12/2026: «Under the agreement, tZERO will become the first third-party U.S. distributor of $FOBXX». '
               'Es el mismo fondo; no acredita una compra por tZERO hoy, ni su mínimo ni a quién llega.'})
ACTUALIZACIONES = [a]

if __name__ == '__main__': comprobar_grupo(globals())
