# Quita nombres de personas físicas de una copia de fuentes/ y actualiza su SHA-256 y su nota en el archivo de lecturas.
# Los espacios del nombre valen por cualquier blanco (el PDF parte los nombres en líneas).
# Uso: python3 redactar.py fuentes/lecturas-<grupo>.json <id> "Nombre 1" "Nombre 2" ...
import json, hashlib, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
lect, fid, nombres = sys.argv[1], sys.argv[2], sys.argv[3:]
L = json.load(open(lect, encoding='utf-8'))
p = os.path.join(AQUI, L[fid]['archivo'])
t = open(p, encoding='utf-8').read()
for n in nombres:
    pat = re.compile(r'\s+'.join(re.escape(x) for x in n.split()))
    assert pat.search(t), n
    t = pat.sub('[nombre retirado]', t)
open(p, 'w', encoding='utf-8').write(t)
L[fid]['sha256'] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
if 'nombres de personas retirados' not in L[fid].get('nota', ''):
    L[fid]['nota'] = L[fid].get('nota', '') + '; nombres de personas retirados'
json.dump(dict(sorted(L.items())), open(lect, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(lect, 'a').write('\n')
print(fid, L[fid]['sha256'])
