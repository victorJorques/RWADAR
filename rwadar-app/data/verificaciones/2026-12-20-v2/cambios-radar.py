# Entrega 2026-12-20 · el radar se comprueba entero hoy (entran Stobox RWA Terminal, Fairmint y Robotics Capital Markets; no sale
# ninguna fuente y no cambia ningún texto salvo las cifras del día). A partir del de la 2026-12-19:
#   1. deja listas las copias de las lecturas a mano de hoy (EDINET, la API pública de REGAFI y el registro de la CVM);
#   2. pone al día las comprobaciones de las fuentes cuya cifra o texto del día cambió (rwadar-app/data/comprobaciones-fuentes.json),
#      contra la captura de hoy;
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano y los textos del radar que cambian, con su inglés.
#   RWADAR_CAPTURAS=<capturas de hoy> python3 rwadar-app/data/verificaciones/2026-12-20-v2/cambios-radar.py
import hashlib, io, json, os, re, shutil, subprocess, zipfile
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
BASE = os.path.join(AQUI, '..', '2026-12-19-v2')
BASE_M = os.path.join(AQUI, '..', '2026-12-19-v2')   # la última con lecturas a mano
FECHA, FES = '2026-12-20', '20/12/2026'
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
S = os.environ.get('RWADAR_SCRATCH', '/tmp/claude-0/s/536653338769/scratchpad')
CAP = json.load(open(os.environ.get('RWADAR_CAPTURAS', os.path.join(S, 'capturas-2026-12-20.json')), encoding='utf-8'))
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
for n in ('lecturas-radar-2026-12-20.json', 'lecturas-radar-curl.json', 'lecturas-radar-buscador.json', 'lecturas-radar-manual.json'):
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
    prev = json.load(open(os.path.join(BASE_M, 'fuentes', 'lecturas-radar-manual.json'), encoding='utf-8'))['radar-edinet-dsquare-shinsapporo-registro']
    assert sha(pdf) == prev['sha256Pdf'], 'el PDF de EDINET cambió: leerlo de nuevo'
    # La copia en texto de días anteriores no va a Git: el texto se extrae hoy de ese mismo PDF con pdftotext -layout (con poppler-data).
    subprocess.run(['pdftotext', '-layout', pdf, ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')], check=True, capture_output=True)
    M['radar-edinet-dsquare-shinsapporo-registro'] = {
        'url': prev['url'], 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-edinet-dsquare-shinsapporo-registro.txt',
        'sha256': sha(ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')), 'sha256Pdf': sha(pdf),
        'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que el del 12/12 y los días siguientes. El texto se extrajo hoy de ese mismo PDF con pdftotext -layout.'}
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
# Copia del documento de Cartagena 16: el nombre del comisario fuera de Git, como el 12/12, el 14/12 y el 16/12. También el de la persona que firma como asesor (EAFN).
p = ruta('fuentes/radar-hausera-c16-emision.txt')
t = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
t2 = re.sub(r'(Comisario Sindicato de Obligacionistas)\s+D\.\s+[^\n]*?(?=\s+Dirección|\n)', r'\1 D. [nombre retirado]', t)
t2 = t2.replace('José María Manzanares EAFN', '[nombre retirado] EAFN')
if t2 != t:
    open(p, 'w', encoding='utf-8').write(t2)
    for n in ('lecturas-radar-2026-12-20.json',):
        q = ruta('fuentes/' + n); J = json.load(open(q, encoding='utf-8'))
        J['radar-hausera-c16-emision'].setdefault('sha256Lectura', J['radar-hausera-c16-emision']['sha256'])
        J['radar-hausera-c16-emision']['sha256'] = sha(p)
        json.dump(J, open(q, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(q, 'a').write('\n')
        L['radar-hausera-c16-emision'] = J['radar-hausera-c16-emision']
json.dump(M, open(RUTA_M, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(RUTA_M, 'a').write('\n')
L.update(M)


def copia(fid):
    return plano(open(ruta((L.get('radar-' + fid) or L[fid])['archivo']), encoding='utf-8').read())


def captura(fid):
    r = CAP.get(URL[fid]) or CAP.get(URL[fid].rstrip('/')) or CAP.get(URL[fid] + '/')
    return plano(f"{r.get('titulo') or ''} {r.get('texto') or ''}")


# ------------------------------------------------------------------ 2. comprobaciones con la cifra del día (contra la captura de hoy)
CAMBIOS_COMPROB = []


def cambia(fid, viejo, nuevo, motivo, en_copia=False):
    antes = list(C[fid])
    if viejo is None:   # se añade un patrón
        ahora = antes + [nuevo] if nuevo not in antes else antes
        if nuevo in antes: antes = [x for x in antes if x != nuevo]
    else:
        if nuevo in antes and viejo not in antes:   # ya aplicado en una pasada anterior
            i = antes.index(nuevo); antes[i] = viejo
        i = antes.index(viejo)
        ahora = antes[:i] + [nuevo] + antes[i + 1:]
    assert re.search(nuevo, copia(fid) if en_copia else captura(fid), re.I), f'{fid}: la {"copia" if en_copia else "captura"} de hoy no dice /{nuevo}/'
    C[fid] = ahora
    prev = [c for c in CAMBIOS_COMPROB if c['id'] == fid]
    if prev:   # segundo cambio de la misma fuente: una sola entrada, con el «antes» de la base
        c = prev[0]
        if viejo is None: c['antes'] = [x for x in c['antes'] if x != nuevo]
        c['ahora'] = ahora; c['motivo'] += ' ' + motivo
        return
    CAMBIOS_COMPROB.append({'id': fid, 'motivo': motivo, 'antes': antes, 'ahora': ahora})


cambia('bitfinex-securities-web', r'1\.077165 USDt 1 USDt', r'1\.077155 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,077155 USDt. El texto del radar no lleva esa cifra y no cambia.')
cambia('bitwise-pplus', r'\$43\.154M', r'\$43\.265M', 'Depósitos del día en la bóveda PPLUS: hoy 43,265 millones de dólares. Cambia la cifra del texto del radar.')
cambia('finma-bancos', r'19\.12\.2026 / 04:30', r'20\.12\.2026 / 04:30', 'La FINMA publica la lista cada día con su fecha: hoy, la del 20.12.2026. Cambia la fecha del PDF en el texto de AMINA Bank.')
cambia('nexbridge-emisiones', r'Último Precio \$1\.0744 Oferta Circulante 30,516,585 Valor Neto del Activo \$32,789,138',
       r'Último Precio \$1\.0744 Oferta Circulante 30,516,585 Valor Neto del Activo \$32,788,794', 'Valor liquidativo total de USTBL hoy: 32.788.794 USD (mismo precio y misma circulación). Cambia la cifra del texto del radar.')
cambia('panthertrade-cumfu', r'105\.0319', r'105\.0000', 'Precio del día de CUMFU/USD: 105,0000. Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'Trading 12/19 01:33 \(HKT\)', r'Trading 12/19 23:36 \(HKT\)', 'Hora de la última operación de CAMFF/HKD: 19/12, 23:36 de Hong Kong; el precio (103,3398) no cambia.')
cambia('plume-vaults', r'\$280\.6M TVL', r'\$285\.2M TVL', 'Depósitos del día en sus bóvedas: 285,2 millones de dólares. Cambia la cifra del texto del radar.')

# Edición mínima del fichero, sin reformatearlo: solo se cambia cada patrón por el de hoy (o se añade al final de su lista).
for c in CAMBIOS_COMPROB:
    ja, jn = json.dumps(c['antes'], ensure_ascii=False), json.dumps(c['ahora'], ensure_ascii=False)
    clave = json.dumps(c['id'])
    linea = f'    {clave}: {ja}'
    if texto_cf.count(f'    {clave}: {jn}') == 1: continue
    if texto_cf.count(linea) == 1:
        texto_cf = texto_cf.replace(linea, f'    {clave}: {jn}')
        continue
    for a, n in zip(c['antes'], c['ahora']):
        if a != n:
            sa, sn = json.dumps(a, ensure_ascii=False), json.dumps(n, ensure_ascii=False)
            assert texto_cf.count(sa) == 1, c['id']
            texto_cf = texto_cf.replace(sa, sn)

# ------------------------------------------------------------------ 3. hoy no sale ni entra ninguna fuente de plataformas que ya estaban
LC = {}
for p in sorted(__import__('glob').glob(ruta('fuentes/lecturas-*.json'))):
    for k, v in json.load(open(p, encoding='utf-8')).items():
        LC[k] = v
esc = lambda s: re.escape(plano(s))
RETIRADAS = {}
NUEVAS_DEF = []
NUEVAS, lineas = [], []
for slug, lid, f, lits in NUEVAS_DEF:
    l = LC[lid]
    assert l['http'] == 200 and l['horaUtc'].startswith(FECHA) and sha(ruta(l['archivo'])) == l['sha256'], lid
    t = plano(open(ruta(l['archivo']), encoding='utf-8').read())
    pats = [esc(x) for x in lits]
    for pat in pats:
        assert re.search(pat, t, re.I), (lid, pat)
    f = dict(f, url=l['url'])
    if f['id'] in C: assert C[f['id']] == pats, f['id']
    else:
        lineas.append(f'    {json.dumps(f["id"], ensure_ascii=False)}: {json.dumps(pats, ensure_ascii=False)}')
        C[f['id']] = pats
    NUEVAS.append({'plataforma': slug, 'fuente': f, 'comprobaciones': pats,
                   'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}})
if lineas:
    fin = texto_cf.rstrip().rfind('\n  }')
    texto_cf = texto_cf[:fin].rstrip() + ',\n' + ',\n'.join(lineas) + texto_cf[fin:]
assert json.loads(texto_cf)['fuentes'] == C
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




def pone_bloque(slug, bloque, nb, en):
    CAMBIOS_P.setdefault(slug, {})[bloque] = nb
    EN[nb['detalle']] = en


def alerta(slug, codigo, nuevo, en):
    al = [dict(a) for a in (CAMBIOS_P.get(slug, {}).get('alertasCriticas') or plat[slug]['alertasCriticas'])]
    a = [x for x in al if x['codigo'] == codigo]; assert len(a) == 1, (slug, codigo)
    a[0]['detalle'] = nuevo
    CAMBIOS_P.setdefault(slug, {})['alertasCriticas'] = al
    EN[nuevo] = en




def bloque(slug, nombre, estado, detalle, en, fuentes):
    nb = {'estado': estado, 'detalle': detalle, 'fuentes': fuentes}
    CAMBIOS_P.setdefault(slug, {})[nombre] = nb
    EN[detalle] = en


def alertas(slug, lista):
    CAMBIOS_P.setdefault(slug, {})['alertasCriticas'] = [{'codigo': c, 'detalle': d, 'fuentes': f} for c, d, _, f in lista]
    for _, d, e, _ in lista:
        EN[d] = TE.get(d) or e


texto('bitwise-onchain', '43,2 millones de dólares el 19/12/2026', '43,3 millones de dólares el 20/12/2026', pares=[('43.2 million dollars on 19/12/2026', '43.3 million dollars on 20/12/2026')])
texto('nexbridge', 'valor liquidativo total de 32.789.138 USD', 'valor liquidativo total de 32.788.794 USD', pares=[('32,789,138', '32,788,794')])
texto('panthertrade', 'Su web daba el 19/12/2026 precio para CUMFU/USD (105,0319 USD)', 'Su web daba el 20/12/2026 precio para CUMFU/USD (105,0000 USD)',
      pares=[('On 19/12/2026', 'On 20/12/2026'), ('USD 105.0319', 'USD 105.0000')])
texto('plume', 'Su página de bóvedas suma 280,6 millones de dólares depositados el 18/12/2026', 'Su página de bóvedas suma 285,2 millones de dólares depositados el 20/12/2026',
      pares=[('280.6 million dollars deposited on 18/12/2026', '285.2 million dollars deposited on 20/12/2026')])
texto('amina-bank', '(PDF con fecha 19/12/2026)', '(PDF con fecha 20/12/2026)', pares=[('(PDF dated 19/12/2026)', '(PDF dated 20/12/2026)')], bloque='licenciaRegistro')
CIFRAS_DEL_DIA = sorted(CAMBIOS_P)
RETOQUES = []

POR_RETIRADAS = []
for slug, c in CAMBIOS_P.items():
    textos = ' '.join([v['detalle'] for k, v in c.items() if k != 'alertasCriticas'] + [x['detalle'] for x in c.get('alertasCriticas', [])])
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', textos, re.I), slug

# ------------------------------------------------------------------ 5. lecturas a mano
MOTIVOS = {
 'kucoin-anuncio-xstocks': 'La captura pinta la hora del anuncio en hora de España (01/12/2026, 04:27:00) y la comprobación guarda la de UTC (03:27:00); leída otra vez con Chromium y el texto completo, dice lo mismo.',
 'colb-web': 'La portada sale tapada por el aviso legal y de cookies y la captura no la lee; leída con Chromium y el texto completo de la página, sin aceptar nada, dice lo mismo.',
 'shard-web': 'shard.africa redirige a shardprime.com (Shard Prime Ltd), cuya página falla al pintarse en el navegador; el HTML que sirve, leído con curl, dice lo mismo que antes.',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'plume-web': 'El pie de la página (sociedad y avisos) no sale en el texto visible; leído con Chromium y el texto completo.',
 'pdax-bonds': 'Las respuestas de las preguntas frecuentes están plegadas y el navegador pinta junto «Treasury» y «Supported»; leída con Chromium y el texto completo, dice lo mismo.',
 'nbk-notas': 'La captura no recibe la página del Banco Nacional de Kazajistán; el HTML leído con curl dice lo mismo.',
 'openeden-bma-registro': 'El registro de la BMA no se deja leer por Chromium sin interfaz; leído con curl (agente por defecto), solo la fila de OpenEden Digital Limited.',
 'hausera-c16-emision': 'Mismo documento de emisión; la extracción del texto da «no» donde el documento dice «nº».',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF. El PDF se bajó hoy con curl y es byte a byte el del 12/12 y de los días siguientes (mismo SHA-256); la copia es el texto de ese mismo PDF, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'bx-spot': 'La captura recibió la página del mercado secundario sin pintar; leída otra vez con Chromium, dice lo mismo.',
 'liqi-cvm-crowdfunding': 'La captura no abre el ZIP de datos abiertos de la CVM; se bajó hoy con curl y la copia guarda la cabecera y la fila de Liqi.',
 'adgm-btech': 'El registro de folletos de ADGM enseña los diez más nuevos; leído con Chromium usando el buscador de la propia página por emisor («BTech Holdings Limited»), sin sesión: sigue recogiendo sus folletos de certificados sobre acciones.',
 'fsa-registro-intermediarios': 'La captura no extrae entero el texto japonés del registro de la FSA (un PDF de más de 1 MB); bajado hoy con curl y pasado a texto con pdftotext, trae las tres filas citadas.',
 'blocksquare-web': 'La captura recibió la portada sin pintar; leída otra vez con Chromium, sin sesión, dice lo mismo.',
 'blocksquare-terms': 'Misma página que blocksquare-web (la portada de blocksquare.io); la captura la recibió sin pintar y, leída otra vez con Chromium, dice lo mismo.',
 'token-city-cnmv-erir': 'La captura recibe el texto de la CNMV con las tildes en entidades HTML («emisi&oacute;n»); leída con Chromium, dice lo mismo.',
 'ex-io-tkusd': 'A la captura EX.IO le respondió con su aviso de acceso restringido por país (Estados Unidos). Una visita normal con Chromium, sin sesión ni VPN, recibió la página del producto, que dice lo mismo.',
 'ex-io-grbenji': 'A la captura EX.IO le respondió con su aviso de acceso restringido por país (Estados Unidos). Una visita normal con Chromium, sin sesión ni VPN, recibió la página del producto, que dice lo mismo.',
 'ex-io-epxc': 'A la captura y a una primera visita EX.IO les respondió con su aviso de acceso restringido por país (Estados Unidos). Otra visita normal con Chromium, un minuto después, sin sesión ni VPN, recibió la página del producto, que dice lo mismo.',
 'ownitnow-terms': 'A la captura su web le sirvió la versión en inglés de las condiciones; leída con Chromium, sin sesión, sirve la versión en alemán, que dice lo mismo que antes.',
 'cdp-bono-digital': 'A la captura y al navegador sin interfaz la web de CDP les respondió con su control anti-bots (no se elude); el HTML de la nota, leído con curl (agente por defecto, sin sesión), dice lo mismo.',
 'paxg-occ': 'La captura no recibió el PDF de la OCC (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
 'ex-io-wtsix': 'A la captura y a dos visitas EX.IO les respondió con su aviso de acceso restringido por país (Estados Unidos). Otra visita normal con Chromium, un minuto después, sin sesión ni VPN, recibió la página del producto, que dice lo mismo.',
}
VM = {}
for fid, motivo in MOTIVOS.items():
    l = L.get('radar-' + fid) or L.get(fid)
    assert l and l.get('http') == 200 and l.get('archivo') and l['horaUtc'].startswith(FECHA), f'{fid}: sin lectura válida hoy'
    assert sha(ruta(l['archivo'])) == l['sha256'], fid
    t = copia(fid)
    lits = []
    for pat in C[fid]:
        m = re.search(pat, t, re.I)
        if m: lits.append(m.group(0))
    if l.get('sha256Zip'): metodo = 'ZIP de datos abiertos de la CVM bajado con curl (agente por defecto, sin sesión); la copia es la cabecera y la fila de Liqi, sin el correo ni el teléfono de contacto'
    elif 'regafi' in fid: metodo = 'API pública de REGAFI (prd-banque-passeports-sortants), leída con curl (agente por defecto)'
    elif l.get('sha256Pdf'): metodo = 'PDF público bajado hoy con curl (agente por defecto, sin sesión), con el mismo SHA-256 que el del 12/12 y los días siguientes; texto extraído hoy con pdftotext de ese mismo PDF'
    elif 'fila del registro' in l.get('nota', ''): metodo = 'HTML del registro leído con curl (agente por defecto, sin sesión; acceso/leer-curl.py del ciclo), solo la fila de OpenEden Digital Limited'
    elif 'curl' in l.get('nota', ''): metodo = 'HTML de la página leído con curl (agente por defecto, sin sesión; acceso/leer-curl.py del ciclo)'
    elif fid == 'adgm-btech': metodo = 'Registro de folletos de ADGM leído con Chromium (leer-buscador.mjs del ciclo, sin sesión), filtrado por emisor con el buscador de la página'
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

salida = {'fecha': FECHA, 'etiqueta': '2026-12-20',
          'nota': f'Comprobación del radar entero el {FES}, para re-fechar sus fuentes y sus plataformas al entrar Stobox RWA Terminal, Fairmint y Robotics Capital Markets. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
          'fuentes': {}, 'comprobacionesCambiadas': CAMBIOS_COMPROB, 'verificacionesManuales': VM, 'sustituciones': {}, 'fuentesNuevas': NUEVAS,
          'retiradas': RETIRADAS, 'plataformas': CAMBIOS_P, 'textosEn': EN, 'cifrasDelDia': CIFRAS_DEL_DIA, 'retoques': RETOQUES, 'porFuentesRetiradas': POR_RETIRADAS}
json.dump(salida, open(ruta('cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-radar.json'), 'a').write('\n')
print(f'cambios-radar.json: {len(CAMBIOS_COMPROB)} comprobaciones cambiadas, {len(VM)} lecturas a mano, {len(RETIRADAS)} fuentes que salen, '
      f'{len(NUEVAS)} fuentes nuevas, {len(CAMBIOS_P)} plataformas con texto nuevo ({", ".join(sorted(CAMBIOS_P))})')
