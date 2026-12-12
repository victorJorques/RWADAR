# Entrega 2026-12-12.2 · deja sin nombres de personas las copias de las fuentes que van a Git (regla del proyecto) y quita las
# líneas que son solo direcciones de contrato (el escáner de secretos las confunde con claves). Apunta el SHA-256 nuevo en
# fuentes/lecturas-ofertas.json y conserva el de la lectura original (sha256Lectura). Se puede repetir.
#   python3 rwadar-app/data/verificaciones/2026-12-12.2-v2/recortar-copias.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
RUTA = os.path.join(AQUI, 'fuentes', 'lecturas-ofertas.json')
L = json.load(open(RUTA, encoding='utf-8'))
M = '[nombre recortado]'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
DIRECCION = re.compile(r'^(?:0x[0-9a-fA-F]{40}|[A-Z0-9]+:G[A-Z0-9]{55}|[1-9A-HJ-NP-Za-km-z]{32,44})$')
n = 0
for fid, l in L.items():
    p = os.path.join(AQUI, l['archivo'])
    t = open(p, encoding='utf-8').read()
    o = t
    if re.match(r'lofty-\d', fid):
        t = re.sub(r'(?m)^Property managed by .*$', 'Property managed by ' + M, t)
        a, b = t.find('\nProperty Management\n'), t.find('\nDue Diligence Documents\n')
        if a >= 0 and b > a and '[datos del gestor recortados]' not in t:
            t = t[:a] + '\nProperty Management\n\n[datos del gestor recortados]\n' + t[b:]
        if fid == 'lofty-4506-s-fallwood-ct':
            for x in re.findall(r'Lease-back to co-owner ([A-Z][a-z]+ [A-Z][a-z]+), who lives in the property as his primary residence with ([A-Z][a-z]+ [A-Z][a-z]+)', t):
                nombres = set(x) | {x[0].split()[0]}
                for nombre in sorted(nombres, key=len, reverse=True):
                    t = re.sub(r'\b' + re.escape(nombre) + r'\b', M, t)
    if fid == 'lofty-4506-s-fallwood-ct':
        # Datos personales del ocupante (familia, solvencia, antecedentes): fuera de la copia.
        t = re.sub(r'as his primary residence with .{0,200}?background check\.', 'as his primary residence. [datos personales recortados]', t, flags=re.S)
    if fid == 'lofty-como-funciona':
        t = re.sub(r'(?m)^[^\n·]{3,40} · (Trustpilot|Google)$', M + r' · \1', t)
    if fid == 'libeara-factr':
        t = re.sub(r'said [A-Z][^,”"]{2,40}, ', 'said ' + M + ', ', t)
    if fid == 'etherfuse-legal':
        t = re.sub(r'executed before [^,]+, Public Notary', 'executed before ' + M + ', Public Notary', t)
        t = re.sub(r'(?m)^[A-Z][a-z]+ [A-Z][a-z]+ [A-Z][a-z]+ \(CEO and sole director', M + ' (CEO and sole director', t)
    if fid.startswith('etherfuse-'):
        t = '\n'.join(x for x in t.split('\n') if not DIRECCION.match(x.strip()))
    if t != o:
        open(p, 'w', encoding='utf-8').write(t)
        l.setdefault('sha256Lectura', l['sha256'])
        l['sha256'] = sha(p)
        if 'recortad' not in l['nota']:
            l['nota'] += '; copia sin nombres de personas ni direcciones de contrato (recortar-copias.py)'
        n += 1
    assert sha(p) == l['sha256'], fid
json.dump(L, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA, 'a').write('\n')
print(n, 'copias recortadas de', len(L))
