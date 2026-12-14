# Entrega 2026-12-14 · deja sin nombres de personas las copias del registro de EDINET que van a Git (regla del proyecto). El
# texto de hoy es el mismo que el leído el 02/12 salvo los nombres (que la copia del 02/12 ya llevaba recortados): cada línea
# que difiere se sustituye por la del 02/12, y solo si allí pone «[nombre retirado]». Apunta el SHA-256 nuevo en
# fuentes/lecturas-2026-12-14.json y conserva el de la lectura original (sha256Lectura). Se puede repetir.
#   python3 rwadar-app/data/verificaciones/2026-12-14-v2/recortar-copias.py
import hashlib, json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
RUTA = os.path.join(AQUI, 'fuentes', 'lecturas-2026-12-14.json')
L = json.load(open(RUTA, encoding='utf-8'))
M = '[nombre retirado]'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
PARES = {'touchstone-edinet': '2026-12-02-v2/fuentes/edinet-dsquare-shinsapporo-registro.txt',
         'touchstone-rect': '2026-12-02-v2/fuentes/edinet-dsquare-shinsapporo-rectificacion.txt'}
n = 0
for fid, guia in PARES.items():
    l = L[fid]
    p = os.path.join(AQUI, l['archivo'])
    hoy = open(p, encoding='utf-8').read().split('\n')
    antes = open(os.path.join(AQUI, '..', guia), encoding='utf-8').read().split('\n')
    assert len(hoy) == len(antes), (fid, len(hoy), len(antes))
    nuevo = []
    for a, b in zip(hoy, antes):
        if a != b:
            assert M in b, (fid, a, b)  # solo cambian los nombres
            a = b
        nuevo.append(a)
    t = '\n'.join(nuevo)
    if t != '\n'.join(hoy):
        open(p, 'w', encoding='utf-8').write(t)
        l.setdefault('sha256Lectura', l['sha256'])
        l['sha256'] = sha(p)
        if 'recortad' not in l['nota']:
            l['nota'] += '; copia sin nombres de personas (recortar-copias.py): por lo demás, igual línea a línea a la del 02/12'
        n += 1
    assert sha(p) == l['sha256'], fid
    assert open(p, encoding='utf-8').read() == open(os.path.join(AQUI, '..', guia), encoding='utf-8').read(), f'{fid}: no es igual a la del 02/12'
json.dump(L, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA, 'a').write('\n')
print(n, 'copias recortadas; las dos, iguales a las del 02/12')
