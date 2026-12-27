# Entrega 2026-12-17 · copia en texto corrido (pdftotext sin -layout) de un PDF público, leído con curl (agente por defecto, sin
# sesión), para buscar citas que el texto a dos columnas parte. Apunta URL, hora UTC, HTTP y SHA-256 del PDF en el JSON de lecturas.
#   python3 leer-pdf-texto.py fuentes/lecturas-X.json id=URL [id=URL ...]
import datetime, hashlib, json, os, subprocess, sys, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__))
lect = os.path.join(AQUI, sys.argv[1])
L = json.load(open(lect, encoding='utf-8')) if os.path.exists(lect) else {}
for fid, url in (a.split('=', 1) for a in sys.argv[2:]):
    hora = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    with tempfile.TemporaryDirectory() as d:
        pdf = os.path.join(d, 'x.pdf')
        cod = subprocess.run(['curl', '-sL', '--max-time', '90', '-o', pdf, '-w', '%{http_code}', url], capture_output=True, text=True).stdout
        datos = open(pdf, 'rb').read()
        assert datos.startswith(b'%PDF'), (fid, 'no es un PDF')
        txt = subprocess.run(['pdftotext', '-enc', 'UTF-8', pdf, '-'], capture_output=True, check=True).stdout.decode('utf-8')
    open(os.path.join(AQUI, 'fuentes', fid + '.txt'), 'w', encoding='utf-8').write(txt)
    L[fid] = {'url': url, 'metodo': 'GET', 'horaUtc': hora, 'http': int(cod), 'archivo': f'fuentes/{fid}.txt',
              'sha256': hashlib.sha256(open(os.path.join(AQUI, 'fuentes', fid + '.txt'), 'rb').read()).hexdigest(), 'sha256Pdf': hashlib.sha256(datos).hexdigest(), 'nota': 'PDF público, texto corrido con pdftotext; curl (agente por defecto), sin sesión'}
    print(cod, len(txt), fid, url)
json.dump(L, open(lect, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
