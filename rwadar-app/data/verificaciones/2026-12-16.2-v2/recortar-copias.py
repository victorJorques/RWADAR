# Ciclo 2026-12-16.2 · deja listas para Git las copias de las fuentes:
#   1. quita los nombres de personas y sus correos (como recortar-copias.py de la 2026-12-16);
#   2. de los documentos muy largos (folletos, condiciones, tablas y registros) deja el principio y los pasajes que se citan.
# Recalcula el SHA-256 de cada copia recortada en su fichero de lecturas y conserva el de la lectura (sha256Lectura). Repetible.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/recortar-copias.py
import contextlib, glob, hashlib, importlib.util, io, json, os, re, sys
CICLO = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, CICLO)
import comun  # noqa: E402
M = '[nombre recortado]'
# Parecen claves para el escáner de secretos y no lo son (una dirección pública de contrato y dos nombres de variable).
FALSAS_CLAVES = [(r'("tokenRegistrationAddress":)"0x[0-9a-fA-F]{40}"', r'\1"[recortado]"'), (r'(const KEY_(?:LAST|TIME) = )"psgOro\w+"', r'\1"[recortado]"')]
LARGO = 100000   # caracteres: por encima, solo los pasajes citados
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
NOMBRES = ['Tyler Gile', 'Giang Bui', 'Nelson M. Vargas R.', 'Luzius Meisser', 'Murat Ögat', 'John Heath', 'Peter Kadish', 'Darien Poh', 'Matthew Harrison',
           'Sandy Kaul', 'Saira Khan', 'Shelly Durrant', 'Roman Zitzelsberger', 'Heiko Hesemann', 'Peteris Kadiss', 'Dora Vrkić Orišković', 'Scott Theil',
           'Matt Blom', 'José Antonio Lasanta', 'Johann Kerbrat', 'Haiyang Ru', 'Terence Pu', 'Jasmine Hung', 'Winnie Ng', 'Lindsay Anne Bracegirdle',
           'Gabor Gurbacs', 'Yoshio Hirako', 'Surendra Kalidindi', 'Humphrey Valenbreder', 'Chen Wu', 'Jeremy Ng', 'Eric Barbier', 'Meng Zhao']
CORREOS = ['saira.khan@franklintempleton.co.uk', 'shelly.durrant@franklintempleton.co.uk', 'chris@craftandcapital.com', 'pr.communications@partior.com']


# ---------------------------------------------------------------- los literales que cita la entrega, por copia
CITADOS = {}
_dice = comun.dice


def dice(fid, *literales):
    CITADOS.setdefault(comun.L[fid]['archivo'], set()).update(literales)
    return _dice(fid, *literales)


comun.dice = dice
MOD = {}
with contextlib.redirect_stdout(io.StringIO()):
    for p in sorted(glob.glob(os.path.join(CICLO, 'releidas', '*.py'))) + [os.path.join(CICLO, 'ofertas.py')]:
        spec = importlib.util.spec_from_file_location('m_' + os.path.basename(p)[:-3], p)
        MOD[p] = importlib.util.module_from_spec(spec); spec.loader.exec_module(MOD[p])
for m in MOD.values():
    for x in getattr(m, 'ACTUALIZACIONES', []) + getattr(m, 'OFERTAS', []):
        for f in x['documentacion']['disponibilidad']['fuentes']:
            for k in comun.POR_URL.get(f['url'], []):
                CITADOS.setdefault(comun.L[k]['archivo'], set()).update(y for y in re.split(r' … | · ', f['literal']) if y.strip())
if os.path.exists(os.path.join(CICLO, 'literales-extra.json')):
    for a, v in json.load(open(os.path.join(CICLO, 'literales-extra.json'), encoding='utf-8')).items():
        CITADOS.setdefault(a, set()).update(v)


def recorte(archivo, t):
    tramos = [(0, 700)]
    for x in CITADOS.get(archivo, ()):
        pat = r'\s+'.join(re.escape(w) for w in comun.plano(x).split())
        m = re.search(pat, t)
        if m:
            tramos.append((max(0, m.start() - 500), min(len(t), m.end() + 500)))
    tramos.sort(); juntos = [list(tramos[0])]
    for a, b in tramos[1:]:
        if a <= juntos[-1][1]: juntos[-1][1] = max(b, juntos[-1][1])
        else: juntos.append([a, b])
    return ('Recorte de RWAdar: principio del documento y pasajes que se citan; el SHA-256 del texto entero está en sha256Lectura.\n\n'
            + '\n\n[…]\n\n'.join(t[a:b].strip() for a, b in juntos) + '\n')


tocadas = []
for p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', '*.txt'))):
    t0 = t = open(p, encoding='utf-8').read()
    for c in CORREOS:
        t = t.replace(c, '[correo recortado]')
    for n in NOMBRES:
        t = re.sub(r'\s+'.join(re.escape(w) for w in n.split()), M, t)
    for patron, cambio in FALSAS_CLAVES:
        t = re.sub(patron, cambio, t)
    if len(t) > LARGO and not t.startswith('Recorte de RWAdar'):
        t = recorte('fuentes/' + os.path.basename(p), t)
    if t != t0:
        open(p, 'w', encoding='utf-8', newline='\n').write(t)
        tocadas.append(os.path.basename(p))
for lf in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json')) + glob.glob(os.path.join(CICLO, 'noticias', 'lecturas*.json'))):
    L = json.load(open(lf, encoding='utf-8'))
    for v in L.values():
        a = v.get('archivo')
        if a and os.path.exists(os.path.join(CICLO, a)) and sha(os.path.join(CICLO, a)) != v['sha256']:
            v.setdefault('sha256Lectura', v['sha256']); v['sha256'] = sha(os.path.join(CICLO, a))
    open(lf, 'w', encoding='utf-8', newline='\n').write(json.dumps(L, ensure_ascii=False, indent=1) + '\n')
print('copias recortadas:', ', '.join(tocadas) or 'ninguna (ya estaban)')
