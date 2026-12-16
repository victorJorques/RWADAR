# Entrega 2026-12-16.2 · Cartagena 16 (hausera-cartagena-16): SOLO el aviso de estado, como pide el paquete V4. La web de Hausera
# marca hoy la preventa como abierta y la ficha decía «todavía no se puede invertir». Nada más cambia: ni la fecha, ni la vigencia
# (caduca hoy), ni la posición, los enlaces, la campaña o el resto de textos. preparar-entrega.mjs lo comprueba letra a letra.
# La ficha no se relee entera (sus PDF no se han vuelto a abrir hoy): por eso no va en ACTUALIZACIONES ni se re-fecha.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import ESC, dice  # noqa: E402

dice('hausera-op', 'PREVENTA ABIERTA')
SLUG = 'hausera-cartagena-16'
ANTES = 'Preventa el 16/12/2026: todavía no se puede invertir.'
AHORA = 'Hausera muestra la preventa abierta. Consulta en Hausera las condiciones y la disponibilidad. Oferta pública prevista para el 23/12/2026.'
_o = next(o for o in ESC['ofertas'] if o['slug'] == SLUG)
assert [i for i, a in enumerate(_o['avisos']) if a['texto'] == ANTES] == [1] and str(_o).count(ANTES) == 1
ESTADO_PROTEGIDA = {'slug': SLUG, 'campo': 'avisos[1].texto', 'antes': ANTES, 'ahora': AHORA, 'fuente': 'https://hausera.io/oportunidades/',
                    'nota': 'Solo el aviso de estado: la web de Hausera marca la preventa como abierta el 16/12/2026.'}
