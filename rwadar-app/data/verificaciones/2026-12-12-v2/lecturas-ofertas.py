# Entrega 2026-12-11 · apunta en el formato de esta carpeta las lecturas de hoy del investigador de ofertas
# (grupos/ofertas/fuentes/lecturas-ofertas.json → fuentes/lecturas-inv-ofertas.json, con el prefijo «inv-o-») y deja sin nombres
# de personas la copia propia del comunicado de APRIME (mismas dos líneas que en la copia recortada de ayer, que sirve de
# molde: el nombre no se guarda en ningún guion).
#   python3 rwadar-app/data/verificaciones/2026-12-11-v2/lecturas-ofertas.py
import hashlib, json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
LO = json.load(open(os.path.join(AQUI, 'grupos', 'ofertas', 'fuentes', 'lecturas-ofertas.json'), encoding='utf-8'))
L = {}
for fid, l in LO.items():
    archivo = 'grupos/ofertas/' + l['archivo']
    assert sha(os.path.join(AQUI, archivo)) == l['sha256'], f'{fid}: la copia no es la apuntada'
    e = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': archivo, 'sha256': l['sha256'], 'nota': l['nota'], 'grupo': 'ofertas'}
    for k in ('sha256Lectura', 'sha256Pdf', 'metodo'):
        if l.get(k): e[k] = l[k]
    L['inv-o-' + fid] = e
json.dump(dict(sorted(L.items())), open(os.path.join(AQUI, 'fuentes', 'lecturas-inv-ofertas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'fuentes', 'lecturas-inv-ofertas.json'), 'a').write('\n')
print(len(L), 'lecturas del investigador de ofertas;', sum(1 for v in L.values() if v['http'] != 200), 'no válidas')

# Comunicado de APRIME (lectura propia de hoy): fuera los nombres de personas.
RUTA = os.path.join(AQUI, 'fuentes', 'lecturas-releidas-aprime.json')
R = json.load(open(RUTA, encoding='utf-8'))
MARCA = '[nombre recortado]'
l = R['superstate-comunicado-aprime']
p = os.path.join(AQUI, l['archivo'])
hoy = open(p, encoding='utf-8').read().split('\n')
moldes = [x for x in open(os.path.join(AQUI, '..', '2026-12-10-v2', 'grupos', 'ofertas', 'fuentes', 'superstate-aprime-nota.txt'), encoding='utf-8').read().split('\n') if MARCA in x]
assert moldes
for m in moldes:
    if m in hoy: continue
    antes, despues = m.split(MARCA)[0], m.split(MARCA)[-1]
    cand = [i for i, x in enumerate(hoy) if x.startswith(antes) and x.endswith(despues) and len(x) > len(antes) + len(despues)]
    assert len(cand) == 1, (antes[:40], len(cand))
    hoy[cand[0]] = m
open(p, 'w', encoding='utf-8').write('\n'.join(hoy))
assert sum(x.count(MARCA) for x in hoy) == sum(x.count(MARCA) for x in moldes)
nuevo = sha(p)
if nuevo != l['sha256']:
    l['sha256Lectura'], l['sha256'] = l['sha256'], nuevo
    l['nota'] += '; nombres de personas recortados'
json.dump(R, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA, 'a').write('\n')
