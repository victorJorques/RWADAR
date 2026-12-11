# Entrega 2026-12-11 · quita de las copias propias de fuentes/ el nombre de una persona física que la página pone encima
# de su cargo (el testimonio de la web de Spiko para particulares). No guarda ningún nombre: recorta por posición (la línea
# anterior a la del cargo). Apunta en el registro de lecturas el SHA-256 de la copia recortada («sha256») y conserva el de
# la lectura completa («sha256Lectura»). Se puede repetir: si la copia ya está recortada, solo comprueba.
#   python3 rwadar-app/data/verificaciones/2026-12-11-v2/recortar-copias.py
import hashlib, json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = '[nombre recortado]'
# (registro de lecturas, id de la lectura, comienzo de la línea del cargo)
COPIAS = [('fuentes/lecturas-releidas-spikob.json', 'spiko-web-particulares', 'Cofundador y Managing Partner')]


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


for registro, fid, cargo in COPIAS:
    ruta = os.path.join(AQUI, registro)
    J = json.load(open(ruta, encoding='utf-8'))
    l = J[fid]
    p = os.path.join(AQUI, l['archivo'])
    lineas = open(p, encoding='utf-8').read().split('\n')
    donde = [i for i, x in enumerate(lineas) if x.strip().startswith(cargo)]
    assert len(donde) == 1 and donde[0] > 0, f'{fid}: no encuentro la línea del cargo una sola vez'
    i = donde[0] - 1
    if lineas[i].strip() != MARCA:
        assert sha(p) == l['sha256'], f'{fid}: la copia no es la lectura apuntada'
        assert lineas[i].strip() and len(lineas[i].split()) <= 5, f'{fid}: la línea anterior al cargo no parece un nombre'
        lineas[i] = MARCA
        open(p, 'w', encoding='utf-8').write('\n'.join(lineas))
    if sha(p) != l['sha256']:
        l.setdefault('sha256Lectura', l['sha256'])
        l['sha256'] = sha(p)
        if 'recortad' not in l['nota']:
            l['nota'] += '; copia con el nombre de una persona recortado (la huella de la lectura completa está en sha256Lectura)'
        open(ruta, 'w', encoding='utf-8').write(json.dumps(J, ensure_ascii=False, indent=1) + '\n')
    assert sha(p) == l['sha256'] and MARCA in open(p, encoding='utf-8').read()
    print(f'{fid}: copia recortada, sha256 {l["sha256"][:12]}… (lectura completa {l["sha256Lectura"][:12]}…)')
