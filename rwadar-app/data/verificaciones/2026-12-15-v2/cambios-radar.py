# Entrega 2026-12-15 · el radar se comprueba entero hoy (entran 4 plataformas y cambia el texto de OpenEden). A partir del de la 2026-12-14.2:
#   1. deja listas las copias de las lecturas a mano de hoy (fuentes/radar-*.txt, lecturas-radar-manual.json): EDINET (mismo PDF que el
#      14/12, byte a byte), la API pública de REGAFI y el registro abierto de plataformas de crowdfunding de la CVM (Liqi);
#   2. pone al día las comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json), contra la
#      captura de hoy, y añade las de las fuentes nuevas (OpenEden y la CVM para Liqi) y la fila de HashKey en la lista de la SFC;
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano, fuentes que salen porque hoy no se dejan leer (DBS, HashKey, Liqi),
#      fuentes nuevas y los textos del radar que cambian, con su inglés.
#   RWADAR_CAPTURAS=<capturas de hoy> python3 rwadar-app/data/verificaciones/2026-12-15-v2/cambios-radar.py
import hashlib, io, json, os, re, shutil, subprocess, zipfile
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
BASE = os.path.join(AQUI, '..', '2026-12-14.2-v2')
FECHA, FES = '2026-12-15', '15/12/2026'
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
S = os.environ.get('RWADAR_SCRATCH', '/tmp/claude-0/s/142405598044/scratchpad')
CAP = json.load(open(os.environ.get('RWADAR_CAPTURAS', os.path.join(S, 'capturas-2026-12-15.json')), encoding='utf-8'))
radar = json.load(open(os.path.join(BASE, 'radar-canonico-26.json'), encoding='utf-8'))
plat = {p['slug']: p for p in radar['plataformas']}
URL = {f['id']: f['url'] for f in radar['fuentes']}
texto_cf = open(CF, encoding='utf-8').read()
C = json.loads(texto_cf)['fuentes']
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)
ruta = lambda a: os.path.join(AQUI, a)
hora = lambda: subprocess.run(['date', '-u', '+%Y-%m-%dT%H:%M:%SZ'], capture_output=True, text=True).stdout.strip()

# Lecturas de hoy: Chromium (leer.mjs), curl (leer-curl.py) y las de este guion.
RUTA_M = ruta('fuentes/lecturas-radar-manual.json')
M = json.load(open(RUTA_M, encoding='utf-8')) if os.path.exists(RUTA_M) else {}
L = {}
for n in ('lecturas-radar-2026-12-15.json', 'lecturas-radar-curl.json', 'lecturas-radar-manual.json'):
    p = ruta('fuentes/' + n)
    if os.path.exists(p):
        for k, v in json.load(open(p, encoding='utf-8')).items():
            assert k not in L or L[k]['url'] == v['url'], k
            L[k] = v
L.update(M)

# ------------------------------------------------------------------ 1. copias que no salen del lector estándar
if 'radar-edinet-dsquare-shinsapporo-registro' not in M:
    pdf = os.path.join(S, 'edinet.pdf')
    h = hora()
    assert subprocess.run(['curl', '-s', '-o', pdf, '-w', '%{http_code}', 'https://disclosure2dl.edinet-fsa.go.jp/searchdocument/pdf/S100ZIWF.pdf'], capture_output=True, text=True).stdout == '200'
    prev = json.load(open(os.path.join(BASE, 'fuentes', 'lecturas-radar-2026-12-14.json'), encoding='utf-8'))['radar-edinet-dsquare-shinsapporo-registro']
    assert sha(pdf) == prev['sha256Pdf'], 'el PDF de EDINET cambió: leerlo de nuevo'
    shutil.copy(os.path.join(BASE, prev['archivo']), ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt'))
    M['radar-edinet-dsquare-shinsapporo-registro'] = {
        'url': prev['url'], 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-edinet-dsquare-shinsapporo-registro.txt',
        'sha256': sha(ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')), 'sha256Pdf': sha(pdf),
        'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que el del 12/12 y el 14/12. El texto es el de la copia de esos días (sin nombres de personas), extraído de ese mismo PDF.'}
if 'radar-spiko-regafi-pasaporte-es' not in M:
    u = 'https://www.regafi.fr/api/explore/v2.1/catalog/datasets/prd-banque-passeports-sortants/records?where=id_referentiel%3D751211%20and%20pays%3D%22ESPAGNE%22'
    h = hora()
    r = subprocess.run(['curl', '-s', '-w', '\n%{http_code}', u], capture_output=True, text=True).stdout
    cuerpo, codigo = r.rsplit('\n', 1)
    assert codigo == '200'
    open(ruta('fuentes/radar-spiko-regafi-pasaporte-es.txt'), 'w', encoding='utf-8').write(cuerpo)
    M['radar-spiko-regafi-pasaporte-es'] = {'url': u, 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-spiko-regafi-pasaporte-es.txt',
                                            'sha256': sha(ruta('fuentes/radar-spiko-regafi-pasaporte-es.txt')), 'api': True,
                                            'nota': 'API pública de pasaportes salientes de REGAFI, leída con curl (agente por defecto, sin sesión)'}
U_CVM = 'https://dados.cvm.gov.br/dados/CROWDFUNDING/CAD/DADOS/cad_crowdfunding.zip'
if 'liqi-cvm-crowdfunding' not in M:
    # Registro abierto de la CVM (plataformas electrónicas de inversión participativa). La copia guarda la cabecera y la fila de Liqi
    # sin el correo ni el teléfono de contacto (llevan el nombre de una persona); el SHA-256 del ZIP entero queda en la lectura.
    z = os.path.join(S, 'cad_crowdfunding.zip')
    h = hora()
    assert subprocess.run(['curl', '-s', '-o', z, '-w', '%{http_code}', U_CVM], capture_output=True, text=True).stdout == '200'
    csv = zipfile.ZipFile(z).read('cad_crowdfunding.csv').decode('latin-1').splitlines()
    cab = csv[0].split(';')
    fila = [l.split(';') for l in csv[1:] if 'LIQI' in l.upper()]
    assert len(fila) == 1, fila
    quedan = ['CNPJ', 'DENOM_SOCIAL', 'DENOM_COMERC', 'DT_REG', 'SIT', 'DT_INI_SIT', 'MUN', 'UF']
    idx = [cab.index(c) for c in quedan]
    copia = ('CVM · Dados abertos · Plataformas de Crowdfunding: Informação Cadastral (cad_crowdfunding.csv, dentro de '
             'cad_crowdfunding.zip). Cabecera y fila de Liqi, solo con estas columnas (sin el correo ni el teléfono de contacto):\n'
             + ';'.join(quedan) + '\n' + ';'.join(fila[0][i] for i in idx) + '\n')
    open(ruta('fuentes/liqi-cvm-crowdfunding.txt'), 'w', encoding='utf-8').write(copia)
    M['liqi-cvm-crowdfunding'] = {'url': U_CVM, 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/liqi-cvm-crowdfunding.txt',
                                  'sha256': sha(ruta('fuentes/liqi-cvm-crowdfunding.txt')), 'sha256Zip': sha(z),
                                  'nota': 'Datos abiertos de la CVM bajados con curl (agente por defecto, sin sesión); la copia guarda la cabecera y la fila de Liqi sin el correo ni el teléfono'}
# Copia del documento de Cartagena 16: el nombre del comisario fuera de Git, como el 12/12 y el 14/12.
p = ruta('fuentes/radar-hausera-c16-emision.txt')
t = open(p, encoding='utf-8').read()
t2 = re.sub(r'(Comisario Sindicato de Obligacionistas)\s+D\.\s+[^\n]*?(?=\s+Dirección|\n)', r'\1 D. [nombre retirado]', t)
if t2 != t:
    open(p, 'w', encoding='utf-8').write(t2)
    for n in ('lecturas-radar-2026-12-15.json',):
        q = ruta('fuentes/' + n); J = json.load(open(q, encoding='utf-8'))
        J['radar-hausera-c16-emision'].setdefault('sha256Lectura', J['radar-hausera-c16-emision']['sha256'])
        J['radar-hausera-c16-emision']['sha256'] = sha(p)
        json.dump(J, open(q, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(q, 'a').write('\n')
        L['radar-hausera-c16-emision'] = J['radar-hausera-c16-emision']
json.dump(M, open(RUTA_M, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(RUTA_M, 'a').write('\n')
L.update(M)


def copia(fid):
    return plano(open(ruta(L['radar-' + fid]['archivo']), encoding='utf-8').read())


def captura(fid):
    r = CAP.get(URL[fid]) or CAP.get(URL[fid].rstrip('/')) or CAP.get(URL[fid] + '/')
    return plano(f"{r.get('titulo') or ''} {r.get('texto') or ''}")


# ------------------------------------------------------------------ 2. comprobaciones con la cifra del día (contra la captura de hoy)
CAMBIOS_COMPROB = []


def cambia(fid, viejo, nuevo, motivo):
    antes = list(C[fid])
    if viejo is None:   # se añade un patrón
        ahora = antes + [nuevo] if nuevo not in antes else antes
        if nuevo in antes: antes = [x for x in antes if x != nuevo]
    else:
        if nuevo in antes and viejo not in antes:   # ya aplicado en una pasada anterior
            i = antes.index(nuevo); antes[i] = viejo
        i = antes.index(viejo)
        ahora = antes[:i] + [nuevo] + antes[i + 1:]
    assert re.search(nuevo, captura(fid), re.I), f'{fid}: la captura de hoy no dice /{nuevo}/'
    C[fid] = ahora
    prev = [c for c in CAMBIOS_COMPROB if c['id'] == fid]
    if prev:   # segundo cambio de la misma fuente: una sola entrada, con el «antes» de la base
        c = prev[0]
        if viejo is None: c['antes'] = [x for x in c['antes'] if x != nuevo]
        c['ahora'] = ahora; c['motivo'] += ' ' + motivo
        return
    CAMBIOS_COMPROB.append({'id': fid, 'motivo': motivo, 'antes': antes, 'ahora': ahora})


cambia('bitfinex-securities-web', r'1\.073899 USDt 1 USDt', r'1\.073715 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,073715 USDt. El texto del radar no lleva esa cifra y no cambia.')
cambia('bitwise-pplus', r'\$42\.533M', r'\$42\.615M', 'Depósitos del día en la bóveda PPLUS: hoy 42,615 millones de dólares. Cambia la cifra del texto del radar.')
cambia('chinaamc-fondo-usd', r'Class F USD USD 14-12-2026 104\.9887', r'Class F USD USD 15-12-2026 104\.9996', 'Valor liquidativo del día: 104,9996 USD el 15/12/2026. Cambia la cifra del texto del radar.')
cambia('finma-bancos', r'14\.12\.2026 / 15:07', r'15\.12\.2026 / 04:30', 'La FINMA publica la lista cada día con su fecha: hoy, la del 15.12.2026.')
cambia('nexbridge-emisiones', r'Último Precio \$1\.0735 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,339,699',
       r'Último Precio \$1\.0737 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,344,597', 'Cifras del día de USTBL. Cambian las del texto del radar.')
cambia('reality-web', r'3,339 Tokenized Assets', r'3,344 Tokenized Assets', 'Contador del día de activos tokenizados: 3.344. Cambia la cifra del texto del radar.')
cambia('plume-vaults', r'\$276\.6M TVL', r'\$277\.2M TVL', 'Depósitos del día en sus bóvedas: 277,2 millones de dólares. Cambia la cifra del texto del radar.')
cambia('panthertrade-cumfu', r'104\.9566', r'105\.0002', 'Precio del día de CUMFU/USD: 105,0002. Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'103\.2923', r'103\.3114', 'Precio de CAMFF/HKD el 15/12: 103,3114, el de su última operación. Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', None, r'Trading 12/14 21:48 \(HKT\)', 'Fecha de la última operación de CAMFF/HKD (14/12, hora de Hong Kong): el texto del radar la dice.')
cambia('sfc-vatp-licenciadas', None, r'BPL992 Hash Blockchain Limited Hash Blockchain Limited HashKey Exchange 09/11/2022',
       'La dirección de la nota de HashKey del hToken responde 404: el texto de HashKey RWA pasa a apoyarse en esta lista de la SFC, que da licencia a HashKey Exchange (Hash Blockchain Limited, BPL992).')
# Edición mínima del fichero, sin reformatearlo: solo se cambia cada patrón por el de hoy (o se añade al final de su lista).
for c in CAMBIOS_COMPROB:
    ja, jn = json.dumps(c['antes'], ensure_ascii=False), json.dumps(c['ahora'], ensure_ascii=False)
    clave = json.dumps(c['id'])
    linea = f'    {clave}: {ja}'
    if texto_cf.count(f'    {clave}: {jn}') == 1: continue
    if texto_cf.count(linea) == 1:
        texto_cf = texto_cf.replace(linea, f'    {clave}: {jn}')
        continue
    if c['id'] == 'panthertrade-camff':   # ya con el precio de hoy y sin la fecha de la última operación (pasada anterior)
        medio = f'    {clave}: ' + json.dumps([x for x in c['ahora'] if 'Trading' not in x], ensure_ascii=False)
        if texto_cf.count(medio + ',\n') == 1:
            texto_cf = texto_cf.replace(medio + ',\n', f'    {clave}: {jn},\n')
            continue
    for a, n in zip(c['antes'], c['ahora']):
        if a != n:
            sa, sn = json.dumps(a, ensure_ascii=False), json.dumps(n, ensure_ascii=False)
            assert texto_cf.count(sa) == 1, c['id']
            texto_cf = texto_cf.replace(sa, sn)

# ------------------------------------------------------------------ 3. fuentes que salen hoy y fuentes nuevas
RETIRADAS = {}


def retira(fid, lect, motivo):
    l = L[lect]
    assert l['url'] == URL[fid] and l['http'] in (403, 404) and l['horaUtc'].startswith(FECHA), (fid, l)
    RETIRADAS[fid] = {'motivo': motivo, 'lectura': {'http': l['http'], 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': sha(ruta(l['archivo']))}}


retira('dbs-pgt-nota', 'radar-dbs-pgt-nota',
       'La nota de prensa del Physical Gold Token (dbs.com), leída el 14/12/2026, responde hoy 403 con el bloqueo de Cloudflare («Sorry, you have been blocked») a la captura (14:54 UTC) y a curl (15:06 UTC, copia en fuentes/); no se elude. La fuente sale del radar y lo que respaldaba de DBS deja de afirmarse: queda con lo que dice hoy el directorio de la MAS.')
retira('dbs-pgt-producto', 'radar-dbs-pgt-producto',
       'La página del Physical Gold Token (dbs.com.sg), leída el 14/12/2026, responde hoy 403 con el bloqueo de Cloudflare («Sorry, you have been blocked») a la captura (14:54 UTC) y a curl (15:06 UTC, copia en fuentes/); no se elude. La fuente sale del radar y lo que respaldaba deja de afirmarse.')
retira('dbs-pgt-condiciones', 'radar-dbs-pgt-condiciones',
       'Las condiciones del Physical Gold Token (PDF en dbs.com.sg), leídas el 14/12/2026, no se dejan leer hoy: la captura no recibió el PDF y Chromium sin sesión recibió 403 (15:04 y 15:11 UTC); no se elude. La fuente sale del radar y lo que respaldaba (margen de compra y venta, custodia) deja de afirmarse.')
retira('hashkey-htoken', 'radar-hashkey-htoken',
       'La nota de HashKey sobre su primer hToken (26/10/2026), leída el 14/12/2026, responde hoy 404 («página no encontrada») a la captura y a Chromium sin sesión (15:02 UTC). Con curl, group.hashkey.com y www.hashkey.com responden con un bloqueo de Cloudflare (403), que no se elude; con Chromium, group.hashkey.com sirve sus páginas, pero la de la nota da 404. La fuente sale del radar y el texto de HashKey RWA pasa a apoyarse en la lista de plataformas con licencia de la SFC.')
retira('liqi-web', 'radar-liqi-web',
       'La web de Liqi (liqi.com.br), leída el 14/12/2026, responde hoy con la verificación anti-bots de Cloudflare («Just a moment…», 403) a la captura, a Chromium sin sesión (15:02 UTC) y a curl (15:06 UTC), igual que tokens.liqi.com.br; no se elude. La fuente sale del radar y el texto de Liqi pasa a apoyarse en el registro abierto de plataformas de crowdfunding de la CVM.')

N_LIQI = ['54\\.414\\.102/0001-82', 'LIQI SECURITIZADORA S\\.A\\.;LIQI SECURITIZADORA S\\.A;2024-07-30;Em Funcionamento Normal;2024-07-30']
OE = json.load(open(ruta('grupos/plataformas/openeden.json'), encoding='utf-8'))
NUEVAS = list(OE['fuentesNuevas']) + [{
    'plataforma': 'liqi',
    'fuente': {'id': 'liqi-cvm-crowdfunding', 'tipo': 'regulador',
               'titulo': 'CVM (Brasil) · Datos abiertos · Plataformas de Crowdfunding: Informação Cadastral (ZIP con el CSV): Liqi Securitizadora S.A.',
               'url': U_CVM},
    'lectura': {k: L['liqi-cvm-crowdfunding'][k] for k in ('http', 'horaUtc', 'archivo', 'sha256')},
    'comprobaciones': N_LIQI}]
for n in NUEVAS:
    fid = n['fuente']['id']
    lect = [v for v in L.values() if v['url'] == n['fuente']['url'] and v.get('archivo') == n['lectura']['archivo']]
    if not lect:   # lecturas de otras áreas (ofertas)
        for q in ('lecturas-ofertas.json',):
            lect += [v for v in json.load(open(ruta('fuentes/' + q), encoding='utf-8')).values() if v['url'] == n['fuente']['url'] and v.get('archivo') == n['lectura']['archivo']]
    assert lect and lect[0]['sha256'] == n['lectura']['sha256'] == sha(ruta(n['lectura']['archivo'])), fid
    t = plano(open(ruta(n['lectura']['archivo']), encoding='utf-8').read())
    for pat in n['comprobaciones']:
        assert re.search(pat, t, re.I), (fid, pat)
    C[fid] = n['comprobaciones']
    linea = f'    {json.dumps(fid)}: {json.dumps(n["comprobaciones"], ensure_ascii=False)}'
    if linea not in texto_cf:
        assert f'    {json.dumps(fid)}:' not in texto_cf, fid
        # Se añade detrás de la última fuente de su plataforma (o al final de la lista).
        ant = [l for l in texto_cf.split('\n') if re.match(r'    "(%s)[-"]' % re.escape(n['plataforma'].split('-')[0]), l)]
        tras = ant[-1] if ant else None
        assert tras and texto_cf.count(tras + '\n') == 1, fid
        texto_cf = texto_cf.replace(tras + '\n', tras + '\n' + linea + ',\n')
json.loads(texto_cf)
assert json.loads(texto_cf)['fuentes'] == {**json.loads(texto_cf)['fuentes'], **{k: C[k] for k in C}}
open(CF, 'w', encoding='utf-8').write(texto_cf)

# ------------------------------------------------------------------ 4. textos del radar que cambian
CAMBIOS_P, EN = {}, {}
TE = json.load(open(os.path.join(APP, '..', 'rwadar-editorial-source', 'plataformas', 'textos-en.json'), encoding='utf-8'))['textos']


def texto(slug, viejo, nuevo, en=None, pares=(), bloque='estadoOperativo'):
    b = plat[slug][bloque]
    assert viejo in b['detalle'], slug
    nb = dict(b, detalle=b['detalle'].replace(viejo, nuevo))
    CAMBIOS_P.setdefault(slug, {})[bloque] = nb
    if en is None:   # el inglés publicado, con la cifra de hoy
        en = TE.get(b['detalle']); assert en, f'{slug}: sin inglés publicado'
        for a, n in pares:
            assert a in en, (slug, a, en); en = en.replace(a, n)
    EN[nb['detalle']] = en


texto('bitwise-onchain', '42,5 millones de dólares el 14/12/2026', '42,6 millones de dólares el 15/12/2026',
      'The PPLUS vault accepts USDC deposits on Ethereum and Sui: 42.6 million dollars on 15/12/2026, with a capacity of about 100 million; launched on 22/09/2026.')
texto('chinaamc-hk', '104,9887 USD el 14/12/2026', '104,9996 USD el 15/12/2026',
      'Its website publishes the daily net asset value of the tokenised class of its US dollar money market fund (104.9996 USD on 15/12/2026), its distributors in Hong Kong and its portfolio, mostly time deposits and short-term debt.')
texto('nexbridge', 'valor liquidativo total de 32.339.699 USD y último precio de 1,0735 USD', 'valor liquidativo total de 32.344.597 USD y último precio de 1,0737 USD',
      pares=[('32,339,699', '32,344,597'), ('1.0735', '1.0737')])
texto('reality', 'Su web cuenta 3.339 activos tokenizados', 'Su web cuenta 3.344 activos tokenizados', pares=[('3,339', '3,344')])
texto('plume', 'Su página de bóvedas muestra 14, con 276,6 millones de dólares depositados el 12/12/2026 (la mayor,',
      'Su página de bóvedas suma 277,2 millones de dólares depositados el 15/12/2026 (la bóveda mayor,',
      pares=[('Its vaults page shows 14, with 276.6 million dollars deposited on 12/12/2026 (the largest,', 'Its vaults page shows 277.2 million dollars deposited on 15/12/2026 (the largest vault,')])
texto('panthertrade', 'Su web daba el 12/12/2026 precio para CUMFU/USD (104,9566 USD) y CAMFF/HKD (103,2923 HKD)',
      'Su web daba el 15/12/2026 precio para CUMFU/USD (105,0002 USD) y CAMFF/HKD (103,3114 HKD, de su última operación, el 14/12)',
      pares=[('On 12/12/2026', 'On 15/12/2026'), ('USD 104.9566', 'USD 105.0002'), ('HKD 103.2923)', 'HKD 103.3114, from its last trade on 14/12)')])
CIFRAS_DEL_DIA = sorted(CAMBIOS_P)
# Retoques de la revisión del 15/12: la fecha del PDF de la FINMA (la comprobación ya es la del 15/12) y el error de la web de Shard
# en el navegador (lectura a mano con curl).
texto('amina-bank', '(PDF con fecha 12/12/2026)', '(PDF con fecha 15/12/2026)', pares=[('(PDF dated 12/12/2026)', '(PDF dated 15/12/2026)')], bloque='licenciaRegistro')
texto('shard', 'su avance de financiación.', 'su avance de financiación. El 15/12/2026 su web, que ahora lleva a shardprime.com, daba un error al cargarse en el navegador; lo anterior es lo que dice la página que sirve.',
      pares=[('and funding progress.', 'and funding progress. On 15/12/2026 its website, which now redirects to shardprime.com, showed an error when loading in the browser; the above is what the page it serves says.')])
RETOQUES = sorted(set(CAMBIOS_P) - set(CIFRAS_DEL_DIA))
assert RETOQUES == ['amina-bank', 'shard'], RETOQUES

# Plataformas cuyas fuentes salen hoy: el texto dice solo lo que respaldan las que quedan.
B = lambda estado, detalle, fuentes: {'estado': estado, 'detalle': detalle, 'fuentes': fuentes}
NUEVO = {
 'dbs': {
  'estadoOperativo': (B('no_verificable', 'Las páginas de su Physical Gold Token (tokens de oro para sus clientes de Singapur, presentados el 08/12/2026), que leímos el 14/12/2026, bloquearon una visita normal (error 403) el 15/12/2026: hoy no podemos confirmar sus condiciones. El banco sigue inscrito en el directorio de la MAS.', ['dbs-mas']),
                      'The pages for its Physical Gold Token (gold tokens for its customers in Singapore, launched on 08/12/2026), which we read on 14/12/2026, blocked an ordinary visit (error 403) on 15/12/2026: today we cannot confirm its terms. The bank is still listed in the MAS directory.'),
  'acceso': (B('no_verificable', 'Lo que leímos el 14/12/2026 lo limitaba a clientes de DBS en Singapur, pero sus condiciones no se dejaron leer el 15/12/2026: hoy no podemos confirmar quién puede comprarlo. DBS Bank Ltd. es un banco de Singapur inscrito en la MAS.', ['dbs-mas']),
             'What we read on 14/12/2026 limited it to DBS customers in Singapore, but its terms could not be read on 15/12/2026: today we cannot confirm who can buy it. DBS Bank Ltd. is a Singapore bank listed with the MAS.'),
  'alertasCriticas': [a for a in plat['dbs']['alertasCriticas'] if a['codigo'] == 'fuera_ue'],
 },
 'hashkey-rwa': {
  'estadoOperativo': (B('no_verificable', 'La nota en la que HashKey anunció el 26/10/2026 su primer producto tokenizado «hToken», que se suscribía en USDT en HashKey Exchange y que leímos el 14/12/2026, respondió «página no encontrada» el 15/12/2026: hoy no podemos confirmar el producto. HashKey Exchange sigue en la lista de plataformas con licencia de la SFC de Hong Kong.', ['sfc-vatp-licenciadas']),
                      'The announcement in which HashKey launched its first tokenised product «hToken» on 26/10/2026, subscribed in USDT on HashKey Exchange, which we read on 14/12/2026, returned «page not found» on 15/12/2026: today we cannot confirm the product. HashKey Exchange is still on the Hong Kong SFC list of licensed platforms.'),
  'licenciaRegistro': (B('no_verificable', 'La SFC de Hong Kong da licencia de plataforma de activos virtuales a Hash Blockchain Limited (HashKey Exchange, BPL992) desde el 09/11/2022. No hemos comprobado ningún registro propio de HashKey RWA, que emite los hToken.', ['sfc-vatp-licenciadas']),
                       'The Hong Kong SFC has licensed Hash Blockchain Limited (HashKey Exchange, BPL992) as a virtual asset trading platform since 09/11/2022. We have not checked any registration of HashKey RWA itself, which issues the hTokens.'),
  'acceso': (B('no_verificable', 'Lo que leímos el 14/12/2026 lo reservaba a inversores profesionales, pero la dirección de la nota respondió «página no encontrada» el 15/12/2026: hoy no podemos confirmar a quién se dirige. HashKey Exchange, donde se suscribía, tiene licencia de la SFC de Hong Kong.', ['sfc-vatp-licenciadas']),
             'What we read on 14/12/2026 reserved it for professional investors, but the announcement’s address returned «page not found» on 15/12/2026: today we cannot confirm who it is for. HashKey Exchange, where it was subscribed, is licensed by the Hong Kong SFC.'),
  'alertasCriticas': [({'codigo': 'fuera_ue', 'detalle': 'Grupo de Hong Kong: sus productos no tienen folleto ni KID europeos y la CNMV no los supervisa; lo que ofrece se rige por la ley de su país.', 'fuentes': ['sfc-vatp-licenciadas']},
                       'Hong Kong group: its products have no European prospectus or KID and the CNMV does not supervise them; what it offers is governed by the law of its own country.')],
 },
 'liqi': {
  'estadoOperativo': (B('no_verificable', 'La CVM inscribe a Liqi Securitizadora S.A. como plataforma de crowdfunding de inversión, en funcionamiento normal. Su web (liqi.com.br), que leímos el 14/12/2026, y su lista de ofertas (tokens.liqi.com.br), que no se deja leer desde el 02/12/2026, pidieron una verificación anti-bots a una visita normal el 15/12/2026: hoy no podemos decir qué ofrece.', ['liqi-cvm-crowdfunding']),
                      'The CVM lists Liqi Securitizadora S.A. as an investment crowdfunding platform, operating normally. Its website (liqi.com.br), which we read on 14/12/2026, and its list of offers (tokens.liqi.com.br), which has not been readable since 02/12/2026, asked for an anti-bot check on an ordinary visit on 15/12/2026: today we cannot say what it offers.'),
  'licenciaRegistro': (B('confirmada_regulador', 'El registro abierto de la CVM (Brasil) inscribe a Liqi Securitizadora S.A. como plataforma electrónica de inversión participativa (crowdfunding) desde el 30/07/2024, en funcionamiento normal. El registro es de la plataforma, no un aval de cada emisión.', ['liqi-cvm-crowdfunding']),
                       "The CVM (Brazil) open register lists Liqi Securitizadora S.A. as an electronic investment crowdfunding platform since 30/07/2024, operating normally. The registration is the platform's, not an endorsement of each issue."),
  'acceso': (B('no_verificable', 'Es una plataforma brasileña inscrita en la CVM; su web, en portugués y en reales, no se dejó leer el 15/12/2026, así que no sabemos si admite inversores que no residan en Brasil.', ['liqi-cvm-crowdfunding']),
             'It is a Brazilian platform registered with the CVM; its website, in Portuguese and in reais, could not be read on 15/12/2026, so we do not know whether it accepts investors who are not resident in Brazil.'),
  'alertasCriticas': [({'codigo': 'fuera_ue', 'detalle': 'Plataforma brasileña: sus emisiones, en reales, no tienen folleto ni KID europeos y la CNMV no las supervisa.', 'fuentes': ['liqi-cvm-crowdfunding']},
                       'Brazilian platform: its issues, in reais, have no European prospectus or KID and the CNMV does not supervise them.')],
 },
}
POR_RETIRADAS = sorted(NUEVO)
for slug, bloques in NUEVO.items():
    c = {}
    for k, v in bloques.items():
        if k == 'alertasCriticas':
            lista = []
            for a in v:
                if isinstance(a, tuple):
                    a, en = a; EN[a['detalle']] = en
                lista.append(a)
            c[k] = lista
        else:
            b, en = v; c[k] = b; EN[b['detalle']] = en
    CAMBIOS_P[slug] = c
# OpenEden (P02 del documento): la licencia de su emisor de Bermudas.
for slug, c in OE['plataformas'].items():
    CAMBIOS_P[slug] = c
EN.update(OE['textosEn'])
for slug, c in CAMBIOS_P.items():
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', json.dumps(c, ensure_ascii=False), re.I), slug
    citadas = {f for k, b in c.items() for f in (b['fuentes'] if isinstance(b, dict) else [x for a in b for x in a['fuentes']])}
    assert not citadas & set(RETIRADAS), (slug, citadas & set(RETIRADAS))
# Nadie más cita las fuentes que salen.
for p in radar['plataformas']:
    if p['slug'] in CAMBIOS_P: continue
    assert not set(RETIRADAS) & set(re.findall(r'"([a-z0-9-]+)"', json.dumps(p))), p['slug']

# ------------------------------------------------------------------ 5. lecturas a mano
MOTIVOS = {
 'paxg-occ': 'La captura no recibió el PDF de la OCC (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
 'kucoin-anuncio-xstocks': 'La captura pinta la hora del anuncio en hora de España (01/12/2026, 04:27:00) y la comprobación guarda la de UTC (03:27:00); leída otra vez con Chromium (en UTC), dice lo mismo.',
 'luxivana-premium': 'La página cambia la tarjeta del proyecto destacado: la captura sacó la de Fund 7 (19-23 Rosalind Street, Cammeray, «coming soon»); leída otra vez con Chromium, sale la de Fund 1 con los mismos datos que el texto.',
 'colb-web': 'La captura se quedó con la página a medio pintar (casi sin texto); leída otra vez con Chromium, dice lo mismo.',
 'realtyx-web': 'La captura se quedó con la página a medio pintar (casi sin texto); leída otra vez con Chromium, dice lo mismo.',
 'shard-web': 'shard.africa redirige ahora a shardprime.com (Shard Prime Ltd), cuya página falla al pintarse en el navegador («Something went wrong»); el HTML que sirve, leído con curl, dice lo mismo que antes.',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'plume-web': 'El pie de la página (sociedad y avisos) no sale en el texto visible; leído con Chromium y el texto completo.',
 'minos-cnmv-esi': 'La captura no recogió el bloque del fondo de garantía de la ficha de la CNMV; leída otra vez con Chromium y el texto completo.',
 'ownitnow-terms': 'Las condiciones están plegadas; leídas con Chromium y el texto completo.',
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16; la extracción del texto da «no» donde el documento dice «nº».',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF. El PDF se bajó hoy con curl y es byte a byte el del 12/12 y el 14/12 (mismo SHA-256); la copia es el texto de ese mismo PDF, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
}
VM = {}
for fid, motivo in MOTIVOS.items():
    l = L.get('radar-' + fid)
    assert l and l.get('http') == 200 and l.get('archivo') and l['horaUtc'].startswith(FECHA), f'{fid}: sin lectura válida hoy'
    assert sha(ruta(l['archivo'])) == l['sha256'], fid
    t = copia(fid)
    lits = []
    for pat in C[fid]:
        m = re.search(pat, t, re.I)
        if m: lits.append(m.group(0))
    if 'regafi' in fid: metodo = 'API pública de REGAFI (prd-banque-passeports-sortants), leída con curl (agente por defecto)'
    elif l.get('sha256Pdf'): metodo = 'PDF público bajado hoy con curl (agente por defecto, sin sesión), con el mismo SHA-256 que el del 12/12 y el 14/12; texto el que se extrajo con pdftotext de ese mismo PDF, sin nombres de personas'
    elif 'curl' in l.get('nota', ''): metodo = 'HTML de la página leído con curl (agente por defecto, sin sesión; acceso/leer-curl.py del ciclo)'
    elif 'pdftotext' in l.get('nota', ''): metodo = 'PDF público leído con el lector estándar (acceso/leer.mjs) y pasado a texto con pdftotext'
    else: metodo = 'Página leída con Chromium (lector estándar acceso/leer.mjs, sin sesión)'
    e = {'motivo': motivo, 'metodo': metodo + f'; copia en {l["archivo"]} (SHA-256 {l["sha256"]})', 'url': l['url'],
         'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}, 'literales': lits}
    if fid == 'hausera-c16-emision':
        m = re.search(r'Entidad Responsable Inscripción y Registro \(ERIR\) Ursus-3 Capital AV, S\.A \(no Registro 251\)', t)
        assert m, 'hausera: la copia no lleva el literal'
        e['literales'] = [m.group(0)] + [x for x in lits]
        e['sinPatrones'] = 'El patrón «Ursus-3 Capital AV, S\\.A \\(nº Registro 251\\)» no casa solo porque el visor extrae «nº» como «no»; el literal de la copia es «Ursus-3 Capital AV, S.A (no Registro 251)».'
    else:
        falta = [p for p in C[fid] if not re.search(p, t, re.I)]
        assert not falta, (fid, falta)
    VM[fid] = e

salida = {'fecha': FECHA, 'etiqueta': '2026-12-15',
          'nota': f'Comprobación del radar entero el {FES}, para re-fechar sus fuentes y sus plataformas al entrar 4 plataformas nuevas y cambiar el texto de OpenEden. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256). Cinco fuentes no se dejaron leer (403 o 404) y salen del radar: los textos de DBS, HashKey RWA y Liqi dicen solo lo que respaldan las que quedan, y Liqi pasa a apoyarse en el registro de la CVM.',
          'fuentes': {}, 'comprobacionesCambiadas': CAMBIOS_COMPROB, 'verificacionesManuales': VM, 'sustituciones': {}, 'fuentesNuevas': NUEVAS,
          'retiradas': RETIRADAS, 'plataformas': CAMBIOS_P, 'textosEn': EN, 'cifrasDelDia': CIFRAS_DEL_DIA, 'retoques': RETOQUES, 'porFuentesRetiradas': POR_RETIRADAS}
json.dump(salida, open(ruta('cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-radar.json'), 'a').write('\n')
print(f'cambios-radar.json: {len(CAMBIOS_COMPROB)} comprobaciones cambiadas, {len(VM)} lecturas a mano, {len(RETIRADAS)} fuentes que salen, '
      f'{len(NUEVAS)} fuentes nuevas, {len(CAMBIOS_P)} plataformas con texto nuevo ({", ".join(sorted(CAMBIOS_P))})')
