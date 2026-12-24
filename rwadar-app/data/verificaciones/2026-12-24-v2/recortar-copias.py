# Ciclo 2026-12-24 · quita de las copias de las fuentes los nombres de personas y sus correos y teléfonos (contactos de prensa y
# declaraciones, y el consejero delegado y el teléfono del directorio de la MAS). Recalcula el SHA-256 de cada copia recortada en su fichero de
# lecturas y conserva el de la lectura (sha256Lectura).
# Repetible. Las copias no van a Git (.gitignore), salvo las dos de la MAS y 1exchange que lee probar-textos-radar-54.mjs.
#   python3 rwadar-app/data/verificaciones/2026-12-19-v2/recortar-copias.py
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
NOMBRES = []   # hoy se recorta por posición (PATRONES), sin escribir nombres aquí
# Directorio de la MAS: la línea que sigue a «Chief Executive Officer» es el nombre de la persona. Las notas de prensa de TAS y de CDP
# (que no van a Git) se recortaron en su primera pasada.
PATRONES = [(r'(Chief Executive Officer\n)[^\n\[]+', r'\1[nombre recortado]')]
# Copias muy largas: el principio y una ventana alrededor de cada pasaje citado (espacios normalizados).
RECORTE = {}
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
CORREOS = []
TELEFONOS = [r'\+65 ?\d{8}']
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
        for x, y in PATRONES:
            t = re.sub(x, y, t)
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
