# Entrega 2026-12-12 · quita de las copias de las fuentes que van a Git los nombres de personas (y los correos con nombre de
# pila). No guarda ningún nombre: recorta por posición o por lo que va antes y después. Recalcula el SHA-256 de la copia y
# conserva el de la lectura (sha256Lectura). Repetible.
#   python3 rwadar-app/data/verificaciones/2026-12-12-v2/recortar-copias.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
M = '[nombre recortado]'
REGLAS = {
 'toqen-web': [(r'(?m)^.+( EAFN · n\.º 21 CNMV)$', M + r'\1')],
 'bosko-token': [(r'\b(?!info@)[\w.+-]+@bosko\.es', M + '@bosko.es')],
 'bosko-web': [(r'\b(?!info@)[\w.+-]+@bosko\.es', M + '@bosko.es'), (r'fundada por [^,\n]+,', 'fundada por ' + M + ',')],
 'blockinvest-web': [(r'(?m)^.+( – CEO)$', M + r'\1')],
 'blockinvest-cdp-bono-verde': [(r'” said [^,\n]+, Co-founder and CEO of BlockInvest', '” said ' + M + ', Co-founder and CEO of BlockInvest')],
 'mas-libeara': [(r'(?m)^.*ALIAS NAME:.*$', M)],
 'r3al-business-web': [(r'(?m)^(?!\[nombre recortado\]$).+\n(Chief \w+ Officer)$', M + r'\n\1')],
 'sbi-digital-markets-web': [(r'(?m)^(SBI Holdings\n\n)(?!\[nombre recortado\]$).+\n.+$', r'\1' + M)],
}
ruta_l = os.path.join(AQUI, 'grupos', 'plataformas', 'fuentes', 'lecturas-2026-12-12.json')
L = json.load(open(ruta_l, encoding='utf-8'))
for fid, reglas in REGLAS.items():
    p = os.path.join(AQUI, 'grupos', 'plataformas', L[fid]['archivo'])
    t = open(p, encoding='utf-8').read()
    for pat, por in reglas:
        t2 = re.sub(pat, por, t)
        assert t2 != t or M in t, (fid, pat)
        t = t2
    open(p, 'w', encoding='utf-8').write(t)
    nuevo = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    if nuevo != L[fid]['sha256']:
        L[fid].setdefault('sha256Lectura', L[fid]['sha256'])
        L[fid]['sha256'] = nuevo
        if 'nombres de personas retirados' not in L[fid]['nota']:
            L[fid]['nota'] += '; nombres de personas retirados'
    print(fid, t.count(M))
json.dump(L, open(ruta_l, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(ruta_l, 'a').write('\n')

# Copias propias de fuentes/: el testimonio de la web de Spiko para particulares (la línea anterior a la del cargo) y el
# correo con nombre de pila del comunicado de NORVAULT. Mismo criterio: por posición, sin guardar ningún nombre.
def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def apunta(registro, fid, p):
    ruta = os.path.join(AQUI, registro)
    J = json.load(open(ruta, encoding='utf-8'))
    l = J[fid]
    if sha(p) != l['sha256']:
        l.setdefault('sha256Lectura', l['sha256'])
        l['sha256'] = sha(p)
        if 'recortad' not in l['nota']:
            l['nota'] += '; copia con el nombre de una persona recortado (la huella de la lectura completa está en sha256Lectura)'
        open(ruta, 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, indent=1) + '\n')
    assert M in open(p, encoding='utf-8').read()
    print(fid, 'recortada', l['sha256'][:12])


p = os.path.join(AQUI, 'fuentes', 'spiko-web-particulares.txt')
lineas = open(p, encoding='utf-8').read().split('\n')
donde = [i for i, x in enumerate(lineas) if x.strip().startswith('Cofundador y Managing Partner')]
assert len(donde) == 1 and donde[0] > 0
if lineas[donde[0] - 1].strip() != M:
    assert 0 < len(lineas[donde[0] - 1].split()) <= 5
    lineas[donde[0] - 1] = M
    open(p, 'w', encoding='utf-8').write('\n'.join(lineas))
apunta('fuentes/lecturas-releidas-spikob.json', 'spiko-web-particulares', p)

p = os.path.join(AQUI, 'fuentes', 'norvault-ritzau-prorroga.txt')
t = open(p, encoding='utf-8').read()
t2 = re.sub(r'\b(?!contact@)[\w.+-]+@cantra\.io', M + '@cantra.io', t)
assert t2 != t or M in t
open(p, 'w', encoding='utf-8').write(t2)
apunta('fuentes/lecturas-retirada.json', 'norvault-ritzau-prorroga', p)
