# Entrega 2026-12-14 · Touchstone D-Square Shin Sapporo: hoy empieza su plazo de solicitud (14/12–23/12/2026): pasa de
# «en camino» a principales y vale hasta su cierre, el 23/12. Tarea programada con permiso de Víctor del 02/12/2026 («haz lo
# que quede»). Fuentes leídas hoy como visitante (fuentes/lecturas-2026-12-14.json):
#   · el registro oficial en EDINET (S100ZIWF) y su rectificación (S100ZK5Y): iguales línea a línea a las del 02/12 (salvo los
#     nombres de personas, recortados en las dos), con el plazo 2026年12月14日（月）から2026年12月23日（水）;
#   · la web de Tokai Tokyo Securities: no lista ofertas sueltas (su tabla es «2026年10月1日現在» y dice que el inmobiliario
#     tokenizado se compra en sus oficinas), así que no confirma ni desmiente el plazo;
#   · la web de la gestora (Touchstone Capital Management): su última noticia de la oferta es la del 20/11 (previsiones de
#     resultados y repartos); no anuncia ninguna cancelación.
#   La búsqueda de documentos de EDINET responde 403 a esta máquina (no se elude), así que no se puede listar si hay una
#   rectificación posterior; la ficha lo dice. Por eso los textos dicen «según su registro oficial».
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

PLAZO = '2026年12月14日（月）から2026年12月23日（水）'
dice('touchstone-edinet', '有価証券届出書', 'タッチストーン・デジタル証券', '（１）申込期間', PLAZO, '払込期日', '2026年12月24日（木）',
     '10口以上10口単位', '（４）本邦以外の地域での発行 該当事項はありません。', '本募集が中止される可能性')
dice('touchstone-rect', '有価証券届出書の訂正届出書', '2026年11月26日')
dice('touchstone-sto', '2026年10月1日現在', '不動産STは当社店舗にてご購入いただけます。')
assert 'タッチストーン' not in copia('touchstone-sto') and 'さっぽろ' not in copia('touchstone-sto'), 'la web de Tokai Tokyo ya la lista: revisar los textos'
dice('touchstone-cm', '2026年11月20日', 'タッチストーン・デジタル証券Ｄ-スクエア新さっぽろ（デジタル名義書換方式）', '業績予想ならびに分配金予想')
assert not re.search('中止|延期|取りやめ|取止め', copia('touchstone-cm')), 'la gestora anuncia algo sobre la oferta: revisar'

T = 'touchstone-d-square-shin-sapporo'
ACTUALIZACIONES = [
  actualizar(T, [
      ('Touchstone D-Square Shin Sapporo: clínicas, tiendas y oficinas en Sapporo, solicitudes del 14 al 23 de diciembre',
       'Touchstone D-Square Shin Sapporo: clínicas, tiendas y oficinas en Sapporo, solicitudes hasta el 23 de diciembre'),
      ('Se solicitan del 14/12 al 23/12/2026 en Tokai Tokyo Securities y Juroku TT Securities',
       'Según su registro oficial, se solicitan hasta el 23/12/2026 en Tokai Tokyo Securities y Juroku TT Securities'),
      ('"valor": "Del 14/12 al 23/12/2026; pago el 24/12 y anotación el 25/12"',
       '"valor": "Del 14/12 al 23/12/2026, según su registro oficial; pago el 24/12 y anotación el 25/12"'),
      ('Solicitudes del 14/12 al 23/12/2026: todavía no se pueden pedir.',
       'Según su registro oficial, las solicitudes van del 14/12 al 23/12/2026. La web de Tokai Tokyo no la anuncia: se pide en sus oficinas.'),
      ('Estado de la oferta · 02/12/2026', 'Estado de la oferta · 14/12/2026'),
      ('"valor": "Solicitudes del 14/12 al 23/12/2026"', '"valor": "En plazo de solicitud hasta el 23/12/2026, según su registro oficial"'),
      ('Registro oficial en EDINET (申込期間).',
       'Registro oficial en EDINET (申込期間), igual que el 02/12; la web de la gestora no anuncia ninguna cancelación.')],
    {'coleccion': 'principales', 'estadoRevision': 'actual'},
    'Hoy empieza el plazo de solicitud de su registro oficial (14/12 al 23/12/2026): pasa de «en camino» a principales; vale '
    'hasta su cierre.',
    cierre='2026-12-23'),
]

CIERRES = {T: {'fecha': '2026-12-23', 'prueba': {
    'url': U['touchstone-edinet'], 'hora': L['touchstone-edinet']['horaUtc'], 'literal': PLAZO,
    'copia': {'archivo': L['touchstone-edinet']['archivo'], 'sha256': L['touchstone-edinet']['sha256'], 'contiene': ['（１）申込期間'],
              'sha256Lectura': L['touchstone-edinet'].get('sha256Lectura')}}}}

DESCARTES = {
  'nomura-landport-tokai-obu-yokohama-sugita': 'Sigue a la venta (販売中商品) con el plazo 07/12–18/12/2026 (web leída hoy): no se toca; '
                                               'su ficha ya vale hasta el 18/12.',
  'conda-devolo-bono-2026': 'Ya salió del catálogo en la entrega 2026-12-09.3 (cerró hacia el 10/12): nada que hacer.',
}

if __name__ == '__main__': comprobar_grupo(globals())
