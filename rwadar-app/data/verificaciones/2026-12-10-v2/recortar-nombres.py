# Entrega 2026-12-10 · quita los nombres de personas físicas de las copias de grupos/plataformas/fuentes/ que cita la
# entrega (portavoces de comunicados, administradores de un aviso legal, el directivo de la ficha de la MAS y testimonios) y
# deja las dos notas de la OJK en el apartado del sandbox, que es lo único que se cita. Apunta en
# grupos/plataformas/fuentes/lecturas-plataformas.json el SHA-256 de la copia recortada («sha256») y conserva el de la
# lectura completa («sha256Lectura»). Las demás copias de esa carpeta (candidatas en vigilancia) no van a Git: las deja fuera
# el .gitignore del ciclo, y su SHA-256 queda en ese mismo JSON. Se puede repetir: sin argumentos, solo comprueba (huellas
# y marcas) y recorta las dos notas de la OJK si aún están enteras.
#   python3 rwadar-app/data/verificaciones/2026-12-10-v2/recortar-nombres.py [<id> "Nombre" …]
import hashlib, json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
G = os.path.join(AQUI, 'grupos', 'plataformas')
RUTA = os.path.join(G, 'fuentes', 'lecturas-plataformas.json')
J = json.load(open(RUTA, encoding='utf-8'))
L = {x['id']: x for x in J['lecturas']}
MARCA = '[nombre recortado]'
# id → cuántas marcas «[nombre recortado]» lleva la copia. Los nombres no se guardan en ningún sitio: para recortar otra copia,
# python3 recortar-nombres.py <id> "Nombre 1" "Nombre 2" … (los espacios valen por cualquier blanco).
MARCAS = {
    'mas-conduit': 1, 'cashlink-aviso-legal': 3, 'tangany-aviso-legal': 3, 'bayernlb-bono-digital': 1, 'dwpbank-bono-tokenizado': 6, 'kaio-acuerdo-adi': 2, 'boostry-web': 2, 'blocktogo-id': 3,
}
NOMBRES = {sys.argv[1]: sys.argv[2:]} if len(sys.argv) > 2 else {}
# id → (primera línea del apartado, primera línea de lo que sigue): la copia se queda con el título y ese apartado.
EXTRACTOS = {
    'ojk-ptijk-2026': ('Pelaksanaan regulatory sandbox:', 'Perizinan penyelenggara ITSK:'),
    'ojk-rdkb-marzo-2026': ('Pelaksanaan regulatory sandbox:', 'Perizinan penyelenggara ITSK:'),
}


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


cambios = 0
for fid in list(dict.fromkeys(list(NOMBRES) + list(MARCAS) + list(EXTRACTOS))):
    l = L[fid]
    p = os.path.join(G, l['archivo'])
    t = open(p, encoding='utf-8').read()
    nuevo = t
    if fid in EXTRACTOS and not t.startswith('[Extracto'):
        ini, fin = EXTRACTOS[fid]
        lineas = t.split('\n')
        a = next(i for i, x in enumerate(lineas) if x.strip() == ini)
        b = next(i for i in range(a + 1, len(lineas)) if lineas[i].strip().startswith(fin))
        titulo = next(x.strip() for x in lineas if re.match(r'^\s*(Siaran Pers|SP \d+)', x))
        nuevo = (f'[Extracto: título y apartado «{ini}» de la nota de la OJK; el resto de la página no se cita y lleva nombres de '
                 f'personas. SHA-256 de la lectura completa: {l["sha256"]}]\n{titulo}\n\n' + '\n'.join(lineas[a:b]).rstrip() + '\n')
    for n in NOMBRES.get(fid, []):
        pat = re.compile(r'\s+'.join(re.escape(x) for x in n.split()))
        assert pat.search(nuevo), f'{fid}: ese nombre no está en la copia'
        nuevo = pat.sub(MARCA, nuevo)
    if nuevo != t:
        assert sha(p) == l['sha256'], f'{fid}: la copia no es la lectura apuntada'
        open(p, 'w', encoding='utf-8').write(nuevo)
    if sha(p) != l['sha256']:
        # La copia ya está recortada y el JSON aún lleva la huella de la lectura completa.
        assert MARCA in nuevo or nuevo.startswith('[Extracto'), fid
        l.setdefault('sha256Lectura', l['sha256'])
        l['sha256'] = sha(p)
        l['bytes'] = os.path.getsize(p)
        if 'recortad' not in l['nota']:
            l['nota'] += ('; copia recortada al apartado del sandbox (sin nombres de personas)' if fid in EXTRACTOS
                          else '; nombres de personas recortados')
        cambios += 1
    assert sha(p) == l['sha256'], fid
    if fid in MARCAS:
        assert open(p, encoding='utf-8').read().count(MARCA) == MARCAS[fid], f'{fid}: marcas de nombre recortado'
if cambios:
    json.dump(J, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(RUTA, 'a').write('\n')
print(f'{cambios} copias recortadas; {len(MARCAS) + len(EXTRACTOS)} comprobadas')
