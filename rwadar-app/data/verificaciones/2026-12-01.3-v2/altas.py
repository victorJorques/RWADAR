# Entrega 2026-12-01.3 · corrección de un texto de la 2026-12-01.2 (revisión única, 01/12/2026): en Spiko Letras del
# Tesoro Libra (UKTBL), la referencia «Acceso desde España» decía «No: la tabla de países…», que la ficha (web y app) no
# reconoce como negativa y enseñaba «Sin comprobar si se puede contratar desde España». Pasa a «No disponible desde España:
# Spiko solo distribuye este fondo en Francia», lo que dice la tabla de países de Spiko leída hoy (2026-12-01.2-v2/fuentes/
# spiko-availability.txt). Nada más cambia: ni plataformas ni otras ofertas; Cartagena 16 y Hausera, idénticas.
#   python3 rwadar-app/data/verificaciones/2026-12-01.3-v2/altas.py
import json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, '..', '2026-12-01.2-v2')
FECHA = '2026-12-01'
ESC = json.load(open(os.path.join(BASE, 'escaparate-publicacion.json')))
DOC = json.load(open(os.path.join(BASE, 'documentacion-ofertas.json')))
TRANS = json.load(open(os.path.join(AQUI, '..', '..', '..', '..', 'rwadar-editorial-source', 'ofertas', 'transparencia.json')))
copia = re.sub(r'\s+', ' ', open(os.path.join(BASE, 'fuentes', 'spiko-availability.txt'), encoding='utf-8').read())
assert '🇫🇷 France ✅ ✅ ✅ ✅' in copia and '🇪🇸 Spain ✅ ✅ ✅ ❌' in copia
S = 'spiko-letras-del-tesoro-libra'
o = next(x for x in ESC['ofertas'] if x['slug'] == S); d = json.loads(json.dumps(DOC[S]))
r = next(x for x in d['referencias'] if x['etiqueta'] == 'Acceso desde España')
assert r['valor'] == 'No: la tabla de países de Spiko no marca España para este fondo'
r['valor'] = 'No disponible desde España: Spiko solo distribuye este fondo en Francia'
salida = {'fecha': FECHA, 'regiones': [], 'plataformas': [], 'ofertas': [],
          'actualizaciones': [{'slug': S, 'oferta': o, 'documentacion': d, 'transparencia': TRANS['ofertas'][S],
                               'nota': 'Acceso desde España: «No disponible desde España: Spiko solo distribuye este fondo en Francia».'}]}
open(os.path.join(AQUI, 'altas.json'), 'w', encoding='utf-8').write(json.dumps(salida, ensure_ascii=False, indent=2) + '\n')
print('altas.json: 1 corrección')
