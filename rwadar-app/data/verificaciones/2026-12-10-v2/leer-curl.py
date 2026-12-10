# Entrega 2026-12-10 (a partir del leer-curl.py de la 2026-12-09.3) · lectura como visitante con curl (su agente por defecto,
# sin sesión; la única cabecera añadida es el tipo de contenido de un cuerpo JSON) de una fuente que Chromium no lee bien: una
# API pública o un PDF que se descarga. Guarda la copia en fuentes/<id>.txt y apunta URL, método, hora UTC, HTTP y SHA-256.
#   python3 leer-curl.py [--texto] [--sin-layout] fuentes/lecturas-<grupo>.json id=URL [id=POST:<cuerpo JSON>:URL ...]
# Un PDF se pasa a texto con pdftotext (-layout, o sin él con --sin-layout) y se apunta además el SHA-256 del PDF.
import hashlib, html, json, os, re, subprocess, sys, tempfile, datetime
AQUI = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
solo_texto, sin_layout = '--texto' in args, '--sin-layout' in args
args = [a for a in args if a not in ('--texto', '--sin-layout')]
lect = os.path.join(AQUI, args[0]) if not os.path.isabs(args[0]) else args[0]
L = json.load(open(lect, encoding='utf-8')) if os.path.exists(lect) else {}
for par in args[1:]:
    fid, url = par.split('=', 1)
    cuerpo = None
    if url.startswith('POST:'):
        cuerpo, url = url[5:].split(':https://', 1)
        url = 'https://' + url
    tmp = tempfile.NamedTemporaryFile(delete=False).name
    orden = ['curl', '-sS', '-L', '--max-time', '90', '-o', tmp, '-w', '%{http_code} %{content_type}']
    if cuerpo is not None:
        orden += ['-X', 'POST', '-H', 'Content-Type: application/json', '--data', cuerpo]
    r = subprocess.run(orden + [url], capture_output=True, text=True)
    hora = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    http, _, tipo = r.stdout.partition(' ')
    datos = open(tmp, 'rb').read()
    extra = {}
    if datos[:4] == b'%PDF':
        texto = subprocess.run(['pdftotext'] + ([] if sin_layout else ['-layout']) + [tmp, '-'], capture_output=True, text=True).stdout
        nota = 'PDF público leído con curl (agente por defecto, sin sesión); texto con pdftotext' + (' sin -layout' if sin_layout else '')
        extra['sha256Pdf'] = hashlib.sha256(datos).hexdigest()
    else:
        texto = datos.decode('utf-8', 'replace')
        nota = 'API pública leída con curl (agente por defecto, sin sesión)'
        if solo_texto:
            texto = re.sub(r'(?is)<(script|style|noscript|template)\b.*?</\1>', ' ', texto)
            texto = re.sub(r'(?s)<!--.*?-->', ' ', texto)
            texto = html.unescape(re.sub(r'(?s)<[^>]+>', ' ', texto))
            texto = re.sub(r'\s+', ' ', texto).strip() + '\n'
            nota = 'HTML público leído con curl (agente por defecto, sin sesión); la copia es su texto, sin etiquetas, guiones ni estilos'
    os.unlink(tmp)
    archivo = f'fuentes/{fid}.txt'
    open(os.path.join(AQUI, archivo), 'w', encoding='utf-8').write(texto)
    sha = hashlib.sha256(open(os.path.join(AQUI, archivo), 'rb').read()).hexdigest()
    L[fid] = {'url': url, 'metodo': 'POST' if cuerpo is not None else 'GET', **({'cuerpo': cuerpo} if cuerpo is not None else {}),
              'horaUtc': hora, 'http': int(http or 0), 'archivo': archivo, 'sha256': sha, **extra, 'nota': nota}
    print(http, len(texto), fid, url)
json.dump(L, open(lect, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(lect, 'a').write('\n')
