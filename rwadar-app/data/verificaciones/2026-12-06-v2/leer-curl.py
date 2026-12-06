# Lectura como visitante con curl (su agente por defecto, sin sesión ni cabeceras añadidas) de una fuente que Chromium no
# deja leer bien (PDF que se descargan, API públicas). Guarda el texto en fuentes/<id>.txt y apunta URL, hora UTC, HTTP y
# SHA-256 en el archivo de lecturas. Un PDF se pasa a texto con pdftotext.
#   python3 leer-curl.py fuentes/lecturas-<grupo>.json id=URL [id=URL ...]
import hashlib, json, os, subprocess, sys, tempfile, datetime
AQUI = os.path.dirname(os.path.abspath(__file__))
lect = os.path.join(AQUI, sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1]
L = json.load(open(lect, encoding='utf-8')) if os.path.exists(lect) else {}
for par in sys.argv[2:]:
    fid, url = par.split('=', 1)
    tmp = tempfile.NamedTemporaryFile(delete=False).name
    r = subprocess.run(['curl', '-sS', '-L', '--max-time', '90', '-o', tmp, '-w', '%{http_code} %{content_type}', url], capture_output=True, text=True)
    http, _, tipo = r.stdout.partition(' ')
    datos = open(tmp, 'rb').read()
    if datos[:4] == b'%PDF':
        texto = subprocess.run(['pdftotext', '-layout', tmp, '-'], capture_output=True, text=True).stdout
        nota = 'PDF público leído con curl (agente por defecto, sin sesión), texto con pdftotext'
    else:
        texto = datos.decode('utf-8', 'replace')
        nota = 'respuesta pública leída con curl (agente por defecto, sin sesión)'
    os.unlink(tmp)
    archivo = f'fuentes/{fid}.txt'
    open(os.path.join(AQUI, archivo), 'w', encoding='utf-8').write(texto)
    sha = hashlib.sha256(open(os.path.join(AQUI, archivo), 'rb').read()).hexdigest()
    L[fid] = {'url': url, 'horaUtc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
              'http': int(http or 0), 'archivo': archivo, 'sha256': sha, 'nota': nota}
    print(http, len(texto), fid, url)
json.dump(dict(sorted(L.items())), open(lect, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(lect, 'a').write('\n')
