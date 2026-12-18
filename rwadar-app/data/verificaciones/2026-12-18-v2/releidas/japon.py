# Entrega 2026-12-18 · Touchstone D-Square Shin-Sapporo (documento V2 del 18/12, sección 4). Se releen hoy sus tres URL (registro
# en EDINET y su rectificación, con curl y poppler-data: fuentes/lecturas-curl.json; web de Tokai Tokyo: lecturas-fichas.json).
# Las condiciones no cambian (mínimo de 10 unidades de 100.000 JPY = 1.000.000 JPY; solicitudes hasta el 23/12/2026; el PDF tiene
# la misma huella que el 14/12). Se armoniza el acceso: la ficha ya decía «No disponible desde España» en su referencia y en su
# tabla de países, pero la tarjeta enseñaba «Sin comprobar» porque la oferta no llevaba el indicador: pasa a disponibleEs = false.
# Nomura Landport cierra hoy (18/12): no se re-fecha (vigencia_hasta lo impide) y caduca sola mañana.
#   python3 rwadar-app/data/verificaciones/2026-12-18-v2/releidas/japon.py
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from comun import FES, L, U, dice, actualizar, comprobar_grupo  # noqa: E402
PLAZO = '2026年12月14日（月）から2026年12月23日（水）'

dice('ts-folleto-c', PLAZO, '（１）申込期間', '10口以上10口単位', '100,000円', '本邦以外の地域での発行')
dice('ts-tokai', '不動産STは当社店舗にてご購入いただけます。')
ACTUALIZACIONES = [actualizar('touchstone-d-square-shin-sapporo', cambios=[
    ('Estado de la oferta · 14/12/2026', f'Estado de la oferta · {FES}'),
], campos={'disponibleEs': False}, cierre='2026-12-23',
    nota='Releída: mismas condiciones (mínimo de 1.000.000 JPY, solicitudes hasta el 23/12/2026). El acceso desde España pasa a «No disponible», '
         'como ya decían su referencia y su tabla de países.')]

T = 'touchstone-d-square-shin-sapporo'
# La misma lectura del PDF (mismo SHA-256) consta dos veces (ts-folleto-c y la del radar): la prueba apunta a la que usa la entrega.
E = 'radar-edinet-dsquare-shinsapporo-registro'
assert L[E]['sha256'] == L['ts-folleto-c']['sha256'] and L[E]['url'] == L['ts-folleto-c']['url']
CIERRES = {T: {'fecha': '2026-12-23', 'prueba': {
    'url': U[E], 'hora': L[E]['horaUtc'], 'literal': PLAZO,
    'copia': {'archivo': L[E]['archivo'], 'sha256': L[E]['sha256'], 'contiene': ['（１）申込期間'], 'sha256Lectura': L[E].get('sha256Lectura')}}}}
DESCARTES = {'nomura-landport-tokai-obu-yokohama-sugita': 'Su plazo de venta acaba hoy (18/12/2026): no se re-fecha y su ficha caduca sola mañana.'}

if __name__ == '__main__': comprobar_grupo(globals())
