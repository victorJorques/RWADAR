# Entrega 2026-12-07 · Nomura Landport abre solicitudes hoy: pasa de «en camino» a principales.
# Tarea programada con permiso de Víctor del 02/12/2026 («haz lo que quede»). Fuente: la web de Nomura leída hoy como
# visitante (fuentes/nomura-st12.txt y nomura-sto.txt; Kioicho en daiwa-kioicho.txt).
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

# La ficha está en «販売中商品» (a la venta) con el botón de solicitud, que el 02/12 no estaba: ese día decía
# «2026年12月7日(月)からネット注文開始» (pedidos en línea desde el 07/12), y hoy esa línea ya no está.
dice('nomura-st12', '販売中商品', '野村不動産・リアルティ・トークン', 'Landport東海大府Ⅰ・横浜杉田', 'お申し込みはこちらから',
     '申込期間 2026年12月7日（月）～12月18日（金）', '申込証拠金入金期間最終日 2026年12月18日（金）',
     '払込期日 2026年12月22日（火）', '受渡期日 2026年12月23日（水）',
     '発行口数 29,081口', '発行価格 100万円/口', '総資産LTV （注2） 59.1%', '鑑定評価額の合計額 707億円',
     '第1期（2027年6月期）：4.00%', '第2期（2027年12月期）：4.00%', '運用期間 約7年（予定償還期：2033年12月期）',
     '委託者 合同会社N-exus', '受託者 オルタナ信託株式会社', '野村證券以外の口座への移管はできず、また野村證券以外を通じた売買もできません。')
assert 'ネット注文開始' not in copia('nomura-st12'), 'la web aún anuncia la apertura: no está abierta'
dice('nomura-sto', '販売中商品', '野村證券株式会社 金融商品取引業者 関東財務局長（金商）第142号')
# Kioicho (Daiwa): igual que el 03/12, solicitudes hasta el 08/12. No se retira: su ficha ya caduca sola ese día.
dice('daiwa-kioicho', '申込期間 2026年12月1日（火）から2026年12月8日（火）まで')

N = 'nomura-landport-tokai-obu-yokohama-sugita'
ACTUALIZACIONES = [
  actualizar(N, [
      ('Solicitudes del 07/12 al 18/12/2026: todavía no se pueden pedir.',
       'Solicitudes abiertas hasta el 18/12/2026; el dinero se ingresa como tarde ese día.'),
      ('Nomura Realty Token: dos grandes naves logísticas Landport, solicitudes del 7 al 18 de diciembre',
       'Nomura Realty Token: dos grandes naves logísticas Landport, solicitudes abiertas hasta el 18 de diciembre'),
      ('Se solicitan del 07/12 al 18/12/2026 en Nomura Securities', 'Se solicitan hasta el 18/12/2026 en Nomura Securities'),
      ('Del 07/12 al 18/12/2026; pago el 22/12 y entrega el 23/12', 'Abiertas del 07/12 al 18/12/2026; pago el 22/12 y entrega el 23/12'),
      ('con solicitudes del 07/12 al 18/12/2026, pago el 22/12', 'con solicitudes abiertas del 07/12 al 18/12/2026, pago el 22/12'),
      ('Estado de la oferta · 02/12/2026', 'Estado de la oferta · 07/12/2026'),
      ('"valor": "Solicitudes del 07/12 al 18/12/2026"', '"valor": "Solicitudes abiertas hasta el 18/12/2026"'),
      ('Web del producto (申込期間).', 'Web del producto: a la venta (販売中商品), con el botón de solicitud y el plazo (申込期間).'),
      ('"fechaDato": "2026-12-02"', '"fechaDato": "2026-12-07"')],
    {'coleccion': 'principales', 'estadoRevision': 'actual'},
    'Nomura ya admite solicitudes (07/12 al 18/12/2026): pasa de «en camino» a principales; vale hasta su cierre.',
    cierre='2026-12-18'),
]

DESCARTES = {
  'mufg-realty-token-kioicho': 'Daiwa sigue dando solicitudes del 01/12 al 08/12/2026 (igual que el 03/12): no se retira; '
                               'su ficha caduca sola tras el 08/12 y la retira la tarea programada del 09/12.',
}

if __name__ == '__main__': comprobar_grupo(globals())
