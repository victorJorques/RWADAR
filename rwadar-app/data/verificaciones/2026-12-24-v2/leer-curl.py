# Entrega 2026-12-19 · lector con curl (copia del de la 2026-12-16.2; su agente por defecto, sin cabeceras añadidas, sin sesión), para las fuentes que el
# Chromium de leer.mjs no puede abrir (403 o 500 al navegador sin interfaz) y que sí responden a una petición normal. Es la
# otra vía que admite la skill («o con curl y su agente por defecto»); no elude ningún bloqueo: si curl recibe 403, un reto
# anti-bots o un 404, la lectura se apunta como no válida y no se cita.
# Guarda el texto visible del HTML (sin scripts ni estilos) en fuentes/<id>.txt y apunta URL, hora UTC, HTTP y SHA-256 en
# el JSON de lecturas, con el mismo formato que leer.mjs.
#   python3 leer-curl.py fuentes/lecturas-X.json id=URL [id=URL ...] [--fila=id:texto]
# --fila=id:texto guarda solo la fila de tabla (<tr>) que contiene «texto» (registros de cientos de páginas, como el de la
# BMA): la nota apunta el tamaño y el SHA-256 de la página entera.
import hashlib, html, json, os, re, subprocess, sys, tempfile, datetime
AQUI = os.path.dirname(os.path.abspath(__file__))
lect = os.path.join(AQUI, sys.argv[1])
pares = [a.split('=', 1) for a in sys.argv[2:] if not a.startswith('--')]
filas = dict(a[7:].split(':', 1) for a in sys.argv[2:] if a.startswith('--fila='))
L = json.load(open(lect, encoding='utf-8')) if os.path.exists(lect) else {}


def texto(h):
    h = re.sub(r'(?is)<(script|style|noscript|svg|template)\b.*?</\1>', ' ', h)
    h = re.sub(r'(?i)<br\s*/?>|</(p|div|li|tr|h[1-6]|td|th|section|article|header|footer)>', '\n', h)
    h = html.unescape(re.sub(r'<[^>]+>', ' ', h))
    lineas = [re.sub(r'[ \t ]+', ' ', x).strip() for x in h.split('\n')]
    return '\n'.join(x for x in lineas if x) + '\n'


for fid, url in pares:
    hora = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    r = subprocess.run(['curl', '-sL', '--max-time', '90', '-w', '\n%{http_code}', url], capture_output=True)
    cuerpo, _, cod = r.stdout.rpartition(b'\n')
    http = int(cod or 0)
    es_pdf = cuerpo.startswith(b'%PDF')
    if es_pdf:  # descarga directa en PDF: su texto, con pdftotext
        with tempfile.TemporaryDirectory() as d:
            open(os.path.join(d, 'x.pdf'), 'wb').write(cuerpo)
            h = subprocess.run(['pdftotext', '-layout', '-enc', 'UTF-8', os.path.join(d, 'x.pdf'), '-'], capture_output=True, check=True).stdout.decode('utf-8')
        nota = 'PDF público, texto con pdftotext; curl (agente por defecto), sin sesión'
    else:
        h = cuerpo.decode('utf-8', 'replace')
        nota = 'texto visible del HTML con curl (agente por defecto), sin sesión'
    if fid in filas:
        i = h.find(filas[fid])
        assert i >= 0, f'{fid}: «{filas[fid]}» no está en la página'
        a, b = h.rfind('<tr', 0, i), h.find('</tr>', i)
        nota += (f'; solo la fila del registro que contiene «{filas[fid]}» (página entera: {len(cuerpo)} bytes, '
                 f'SHA-256 {hashlib.sha256(cuerpo).hexdigest()})')
        h = h[a:b + 5]
    if re.search(r'_Incapsula_Resource|cf_chl_opt|challenge-platform', h):
        http, nota = 403, 'reto anti-bots: no se elude; lectura no válida'
    t = h if es_pdf else texto(h)
    arch = f'fuentes/{fid}.txt'
    open(os.path.join(AQUI, arch), 'w', encoding='utf-8').write(t)
    sha = hashlib.sha256(open(os.path.join(AQUI, arch), 'rb').read()).hexdigest()
    L[fid] = {'url': url, 'horaUtc': hora, 'http': http, 'archivo': arch, 'sha256': sha, 'nota': nota}
    print(http, len(t), fid, url)
json.dump(dict(sorted(L.items())), open(lect, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(lect, 'a').write('\n')
