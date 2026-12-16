# Ciclo 2026-12-16 · quita de las copias de las fuentes que van a Git los nombres de personas (como recortar-copias.py de la
# 2026-12-15) y deja de la lista de la SFC (198 páginas) solo la cabecera y las entradas de Mirae Asset Securities (HK) Limited.
# Recalcula el SHA-256 de cada copia recortada en su fichero de lecturas y conserva el de la lectura (sha256Lectura). Repetible.
#   python3 rwadar-app/data/verificaciones/2026-12-16-v2/recortar-copias.py
import glob, hashlib, json, os, re
CICLO = os.path.dirname(os.path.abspath(__file__))
M = '[nombre recortado]'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
NOMBRES = ['Denis Khoronenko', 'Tony Ashraf', 'Ajay Bhatia', 'Carlos Domingo', 'Alan Konevsky', 'Matt Stafford', 'Julie Ros',
           'Vanessa Lau', 'Howard Lee', 'Yuki Yaguchi', 'Christine Moy']
tocadas = set()
for p in glob.glob(os.path.join(CICLO, 'fuentes', '*.txt')):
    t0 = t = open(p, encoding='utf-8').read()
    for n in NOMBRES:
        t = t.replace(n, M)
    if os.path.basename(p) == 'mirae-sfc.txt' and 'Recorte de RWAdar' not in t:
        bloques = re.split(r'\n(?=CE Name: )', t)
        quedan = [b.strip() for b in bloques[1:] if b.startswith('CE Name: Mirae Asset Securities (HK) Limited')]
        assert len(quedan) == 2, len(quedan)
        quedan = [re.split(r'\n\s*Page \d+ of \d+', b)[0].strip() for b in quedan]
        t = ('Recorte de RWAdar: cabecera y entradas de Mirae Asset Securities (HK) Limited de la lista de la SFC (198 páginas); '
             'el SHA-256 del texto entero está en sha256Lectura.\n\n' + bloques[0].split('\n\n')[0].strip() + '\n\n' + '\n\n'.join(quedan) + '\n')
    if t != t0:
        open(p, 'w', encoding='utf-8').write(t)
        tocadas.add('fuentes/' + os.path.basename(p))
for lf in glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json')) + glob.glob(os.path.join(CICLO, 'noticias', 'lecturas*.json')):
    L = json.load(open(lf, encoding='utf-8'))
    for v in L.values():
        a = v.get('archivo')
        if a and os.path.exists(os.path.join(CICLO, a)) and v.get('http') == 200 and sha(os.path.join(CICLO, a)) != v['sha256']:
            v.setdefault('sha256Lectura', v['sha256']); v['sha256'] = sha(os.path.join(CICLO, a))
    json.dump(L, open(lf, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(lf, 'a').write('\n')
print('copias recortadas:', ', '.join(sorted(tocadas)) or 'ninguna (ya estaban)')
