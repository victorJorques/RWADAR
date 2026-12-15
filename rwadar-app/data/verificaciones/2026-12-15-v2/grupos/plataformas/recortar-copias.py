# Ciclo 2026-12-15 · quita de las copias de las fuentes de plataformas que van a Git los nombres de personas, como el
# recortar-copias.py de la 2026-12-14.2. No guarda ningún nombre: recorta lo que va justo antes de un cargo. Recalcula el
# SHA-256 de cada copia recortada en su fichero de lecturas y conserva el de la lectura (sha256Lectura). Repetible.
# Después hay que volver a ejecutar openeden.py (openeden.json apunta el SHA-256 de openeden-bma-noticia).
#   python3 rwadar-app/data/verificaciones/2026-12-15-v2/grupos/plataformas/recortar-copias.py
import hashlib, json, os, re
CICLO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
M = '[nombre recortado]'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
REGLAS = {
 'fuentes/bdf-pythagore-en.txt': [(r'(?m)^[^,\n:]+(, Head of Product Strategy & Innovation :)', M + r'\1'),
                                  (r'(?m)^[^,\n:]+(, Director General Financial Stability and Operations, Banque de France :)', M + r'\1')],
 'fuentes/bdf-pythagore-fr.txt': [(r'(?m)^[^,\n:]+(, responsable Stratégie produits & Innovation :)', M + r'\1'),
                                  (r'(?m)^[^,\n:]+(, directeur général de la stabilité financière et des opérations, Banque de France :)', M + r'\1')],
 'fuentes/openeden-bma-noticia.txt': [(r'said [^,\n]+, Founder and CEO of OpenEden', 'said ' + M + ', Founder and CEO of OpenEden')],
}
LECTURAS = {'fuentes/bdf-pythagore-en.txt': 'fuentes/lecturas-plataformas.json', 'fuentes/bdf-pythagore-fr.txt': 'fuentes/lecturas-plataformas.json',
            'fuentes/openeden-bma-noticia.txt': 'fuentes/lecturas-ofertas.json'}
for rel, reglas in REGLAS.items():
    p = os.path.join(CICLO, rel)
    t0 = t = open(p, encoding='utf-8').read()
    for pat, por in reglas:
        t, n = re.subn(pat, por, t)
        assert n or M in t0, f'{rel}: la regla /{pat}/ no encontró nada'
    if t != t0:
        open(p, 'w', encoding='utf-8').write(t)
# Solo se toca la entrada de cada copia recortada en su fichero de lecturas (el resto es de otras áreas).
for lf in sorted(set(LECTURAS.values())):
    rl = os.path.join(CICLO, lf)
    L = json.load(open(rl, encoding='utf-8'))
    for v in L.values():
        if v.get('archivo') in REGLAS and sha(os.path.join(CICLO, v['archivo'])) != v['sha256']:
            v.setdefault('sha256Lectura', v['sha256']); v['sha256'] = sha(os.path.join(CICLO, v['archivo']))
    json.dump(L, open(rl, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(rl, 'a').write('\n')
print('copias recortadas: ' + ', '.join(sorted(REGLAS)))
