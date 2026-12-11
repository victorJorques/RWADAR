# Entrega 2026-12-11 · apunta como lecturas de hoy las del vigía (vigia.json, petición normal con el agente por defecto de
# Node): URL, método, hora UTC, HTTP y SHA-256, con su copia en bruto en vigia-crudo/ (fuera de Git). Marcadas segunVigia.
#   python3 rwadar-app/data/verificaciones/2026-12-11-v2/lecturas-vigia.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
V = json.load(open(os.path.join(AQUI, 'vigia.json'), encoding='utf-8'))
L, n = {}, {}
for f in V['fuentes']:
    host = re.sub(r'[^a-z0-9]+', '-', re.sub(r'^https?://([^/]+).*$', r'\1', f['url']).lower()).strip('-')
    n[host] = n.get(host, 0) + 1
    archivo = f"vigia-crudo/{f['sha256']}.bin"
    assert hashlib.sha256(open(os.path.join(AQUI, archivo), 'rb').read()).hexdigest() == f['sha256'], f['url']
    L[f'vigia-{host}-{n[host]}'] = {'url': f['url'], 'metodo': f['metodo'], **({'cuerpo': f['cuerpo']} if f.get('cuerpo') else {}),
                                    'horaUtc': f['horaUtc'], 'http': f['http'], 'archivo': archivo, 'sha256': f['sha256'], 'segunVigia': True,
                                    'nota': 'lectura del vigía (petición normal, agente por defecto de Node); copia en vigia-crudo/, fuera de Git'}
json.dump(L, open(os.path.join(AQUI, 'fuentes', 'lecturas-vigia.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'fuentes', 'lecturas-vigia.json'), 'a').write('\n')
print(len(L), 'lecturas del vigía')
