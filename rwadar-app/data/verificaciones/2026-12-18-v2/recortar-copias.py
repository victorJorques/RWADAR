# Ciclo 2026-12-18 · quita de las copias de las fuentes los nombres de personas y sus correos y teléfonos (contactos de prensa y
# declaraciones) y, del registro de la FSA (más de 1 MB), deja el principio y los pasajes que se citan (la prueba de la 53 lo lee). Recalcula el SHA-256 de cada copia recortada en su fichero de lecturas y conserva el de la lectura (sha256Lectura).
# Repetible. Las copias no van a Git (.gitignore); montar-altas.py comprueba que no queden correos con nombre.
#   python3 rwadar-app/data/verificaciones/2026-12-18-v2/recortar-copias.py
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
NOMBRES = ['Candice Sun', 'Shirley Sun', 'Jennifer Li', 'Dominique Kuhne', 'Amandine Grison', 'Jean-Marc Stenger', 'Denelle Dixon', 'Kinan Hayani',
           'Alex Cordover', 'Ding Chen', 'Kevin Cui', '横田 大造', 'Arjun Sethi', 'Amelia Daly', 'Lauren Post']
# Copias muy largas: el principio y una ventana alrededor de cada pasaje citado (espacios normalizados).
RECORTE = {'fuentes/fsa-registro-c.txt': ['関東財務局長(金商)第142号 平成19年9月30日 野村證券株式会社 6010001074037',
                                          '関東財務局長(金商)第3471号 令和7年5月29日 デジタル証券株式会社',
                                          '関東財務局長(金商)第31号 平成19年9月30日 臼木証券株式会社']}
VENTANA = 300


def recortar(t, citados):
    t = re.sub(r'\s+', ' ', t)
    if len(t) < 100000:
        return t
    tramos = [(0, 700)]
    for x in citados:
        i = t.find(x)
        assert i >= 0, x
        tramos.append((max(0, i - VENTANA), i + len(x) + VENTANA))
    tramos.sort()
    out, fin = [], -1
    for a, b in tramos:
        if a > fin and out:
            out.append(' […] ')
        out.append(t[max(a, fin):b] if b > fin else '')
        fin = max(fin, b)
    return ''.join(out) + ' […]'
CORREOS = ['Candice.Sun@janushenderson.com', 'Dominique.helene.kuhne@hsbc.com.hk', 'amandine.grison@socgen.com']
TELEFONOS = [r'\+852 3406 56\d\d', r'\+852 6376 3081', r'\+33 1 41 45 92 40']
n = 0
for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    lect, cambia = json.load(open(p, encoding='utf-8')), False
    for k, v in lect.items():
        a = os.path.join(AQUI, v.get('archivo') or '')
        if not a.endswith('.txt') or not os.path.exists(a):
            continue
        t0 = open(a, encoding='utf-8').read()
        t = t0
        for c in CORREOS:
            t = t.replace(c, '[correo recortado]')
        for x in NOMBRES:
            t = t.replace(x, '[nombre recortado]')
        for x in TELEFONOS:
            t = re.sub(x, '[teléfono recortado]', t)
        if v['archivo'] in RECORTE:
            t = recortar(t, RECORTE[v['archivo']])
        if t != t0:
            open(a, 'w', encoding='utf-8').write(t)
        if sha(a) != v['sha256']:
            v.setdefault('sha256Lectura', v['sha256'])
            v['sha256'] = sha(a)
            cambia, n = True, n + 1
    if cambia:
        open(p, 'w', encoding='utf-8').write(json.dumps(lect, ensure_ascii=False, indent=1) + '\n')
print(f'{n} copias recortadas')
