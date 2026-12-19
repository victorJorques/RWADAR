"""Edición del 19/12/2026 (documento verificado del 19/12, bloque «Noticias del 19»): al corte (07:46 CET) no hay ninguna publicación RWA
fechada el 19/12 en una fuente original. No se inventa ninguna ni se mueven noticias del 18 a «hoy»: las tres que estaban en «hoy» (BoJ, KuCoin
y OKX, que entraron el 18/12) bajan a «importante», como pide la norma («las de otros días bajan a importante»), y la edición queda con las mismas
24 noticias, sin «hoy», hasta el barrido de la tarde. Escribe rwadar-site/datos/noticias-v2.json y edicion.json.
  python3 rwadar-app/data/verificaciones/2026-12-19-v2/noticias/montar.py"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..'))
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
d = json.load(open(RUTA, encoding='utf-8'))
assert d['actualizadoEl'] in ('2026-12-18', '2026-12-19')
antes = [n['id'] for n in d['noticias'] if n['seccion'] == 'hoy']
for n in d['noticias']:
    n['seccion'] = 'importante'
d['noticias'] = sorted(d['noticias'], key=lambda n: n['fecha'], reverse=True)
assert len(d['noticias']) == 24
d['actualizadoEl'] = '2026-12-19'
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
ed = {'fecha': '2026-12-19',
      'nota': 'Edición del 19/12/2026 con el documento verificado del día: al corte (07:46 CET) no consta ninguna noticia RWA fechada el 19/12 en una fuente original, '
              'así que no entra ninguna y no se re-fecha ninguna del 18. Las que entraron el 18/12 en «hoy» bajan a «importante»; la edición sigue con 24.',
      'documento': 'RWAdar_2026-12-19_Investigacion_Verificada_Claude.md, bloques 1 y 5',
      'bajanAImportante': antes,
      'fuera': [{'id': 'equiniti-sec-18-12', 'motivo': 'Carta del personal de la SEC fechada el 18/12: el documento la da como contexto y pide no re-fecharla.'},
                {'id': 'edx-sofi-18-12', 'motivo': 'Comunicado del 18/12: contexto, no noticia del 19.'},
                {'id': 'cdp-tas-18-12', 'motivo': 'Relato del 18/12 sobre operaciones del 9–10/12: evidencia del alta de TAS en el radar, no noticia nueva.'},
                {'id': 'ubs-reservas', 'motivo': 'Los titulares del 19 remiten a documentación de EDGAR del 14/12.'},
                {'id': 'agenda-canton-taipei-okx', 'motivo': 'Agenda sin confirmación operativa o con fechas anteriores.'},
                {'id': 'dws-hashport-datachain', 'motivo': 'Del 18/12 y ya entregadas aparte: el documento no las cuenta como noticias del 19.'}]}
json.dump(ed, open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'edicion.json'), 'a').write('\n')
print('bajan a importante:', antes, '· primeras:', [n['titulo'] for n in d['noticias'][:3]])
