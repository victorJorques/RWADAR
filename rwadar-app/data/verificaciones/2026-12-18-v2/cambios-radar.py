# Entrega 2026-12-18 · el radar se comprueba entero hoy (entran 6 plataformas y cambian los textos de KuCoin, Kraken, EX.IO, Nomura
# Securities y AVENKIRA, además de las cifras del día). A partir del de la 2026-12-17:
#   1. deja listas las copias de las lecturas a mano de hoy (EDINET, la API pública de REGAFI y el registro de la CVM);
#   2. pone al día las comprobaciones de las fuentes cuya cifra o texto del día cambió (rwadar-app/data/comprobaciones-fuentes.json),
#      contra la captura de hoy, y añade las de las fuentes nuevas de plataformas que ya estaban;
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano, fuentes nuevas y los textos del radar que cambian, con su inglés.
#   RWADAR_CAPTURAS=<capturas de hoy> python3 rwadar-app/data/verificaciones/2026-12-18-v2/cambios-radar.py
import hashlib, io, json, os, re, shutil, subprocess, zipfile
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
BASE = os.path.join(AQUI, '..', '2026-12-17-v2')
BASE_M = os.path.join(AQUI, '..', '2026-12-17-v2')   # la última con lecturas a mano
FECHA, FES = '2026-12-18', '18/12/2026'
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
S = os.environ.get('RWADAR_SCRATCH', '/tmp/claude-0/s/112019906623/scratchpad')
CAP = json.load(open(os.environ.get('RWADAR_CAPTURAS', os.path.join(S, 'capturas-2026-12-18.json')), encoding='utf-8'))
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
for n in ('lecturas-radar-2026-12-18.json', 'lecturas-radar-curl.json', 'lecturas-radar-buscador.json', 'lecturas-radar-manual.json'):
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
    # La copia en texto de días anteriores no va a Git: el texto es el que pdftotext (con poppler-data) sacó hoy de ese mismo PDF (fuentes/ts-folleto-c.txt).
    shutil.copy(ruta('fuentes/ts-folleto-c.txt'), ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt'))
    M['radar-edinet-dsquare-shinsapporo-registro'] = {
        'url': prev['url'], 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-edinet-dsquare-shinsapporo-registro.txt',
        'sha256': sha(ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')), 'sha256Pdf': sha(pdf),
        'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que el del 12/12 y los días siguientes. El texto se extrajo hoy de ese mismo PDF con pdftotext (fuentes/ts-folleto-c.txt).'}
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
    for n in ('lecturas-radar-2026-12-18.json',):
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


cambia('bitfinex-securities-web', r'1\.07687 USDt 1 USDt', r'1\.077205 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,077205 USDt. El texto del radar no lleva esa cifra y no cambia.')
cambia('bitwise-pplus', r'\$42\.733M', r'\$43\.147M', 'Depósitos del día en la bóveda PPLUS: hoy 43,147 millones de dólares. Cambia la cifra del texto del radar.')
cambia('chinaamc-fondo-usd', r'Class F USD USD 17-12-2026 105\.0216', r'Class F USD USD 18-12-2026 105\.0313', 'Valor liquidativo del día: 105,0313 USD el 18/12/2026. Cambia la cifra del texto del radar.')
cambia('finma-bancos', r'17\.12\.2026 / 04:30', r'18\.12\.2026 / 04:30', 'La FINMA publica la lista cada día con su fecha: hoy, la del 18.12.2026. Cambia la fecha del PDF en el texto de AMINA Bank.')
cambia('nexbridge-emisiones', r'Último Precio \$1\.0744 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,359,624',
       r'Último Precio \$1\.0744 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,364,541', 'Valor liquidativo total del día de USTBL: 32.364.541 USD. Cambia la cifra del texto del radar.')
cambia('plume-vaults', r'\$279\.4M TVL', r'\$280\.6M TVL', 'Depósitos del día en sus bóvedas: 280,6 millones de dólares. Cambia la cifra del texto del radar.')
cambia('panthertrade-cumfu', r'105\.0111', r'105\.0000', 'Precio del día de CUMFU/USD: 105,0000. Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'103\.3254', r'103\.3327', 'Precio de CAMFF/HKD el 18/12: 103,3327, el de su última operación (17/12, hora de Hong Kong). Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'Trading 12/16 21:46 \(HKT\)', r'Trading 12/17 21:05 \(HKT\)', 'Fecha de la última operación de CAMFF/HKD: 17/12, hora de Hong Kong.')
cambia('tendencia-avenkira', 'se asigna como saldo virtual para avanzar hacia la adquisición de tokens RGC o RPC', 'se asigna como saldo virtual para avanzar hacia la adquisición de tokens RGC',
       'La web dice hoy que el saldo virtual sirve para avanzar hacia la adquisición de tokens RGC (ya no nombra tokens RPC). Cambian los textos del radar.')
cambia('tendencia-avenkira', None, 'Saldo destinado a la adquisición de tokens RGC', 'Y que el saldo de regalo se destina a la adquisición de tokens RGC.')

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

# ------------------------------------------------------------------ 3. fuentes nuevas de plataformas que ya estaban (hoy no sale ninguna)
# Cada una, leída hoy con el lector estándar o con curl (fuentes/lecturas-*.json del ciclo), con sus comprobaciones literales.
LC = {}
for p in sorted(__import__('glob').glob(ruta('fuentes/lecturas-*.json'))):
    for k, v in json.load(open(p, encoding='utf-8')).items():
        LC[k] = v
esc = lambda s: re.escape(plano(s))
NUEVAS_DEF = [
 ('kucoin', 'kucoin-respuesta', {'id': 'kucoin-ue-prohibicion', 'tipo': 'empresa', 'titulo': 'KuCoin · Declaración sobre la prohibición de transacciones de la UE (17/12/2026)'},
  ['El paquete incluye una prohibición de transacciones con KuCoin Global (Peken Global Limited).', 'La medida no es una congelación de activos.',
   'La ley de la UE prohíbe las transacciones con KuCoin Global, incluidos depósitos y retiros.',
   'Otros operadores bajo la marca KuCoin, incluyendo pero no limitado a KuCoin EU Exchange GmbH (Austria), son entidades leg']),
 ('kraken', 'kraken-xpo-payward', {'id': 'kraken-xpo', 'tipo': 'empresa', 'titulo': 'Payward · Lanza xPO, ventas de acciones de empresas privadas en cadena (17/12/2026)'},
  ['Payward Launches xPO, Bringing Private Company Capital Raising and Trading Onchain', 'The first three offerings are expected to launch in January 2027']),
 ('kraken', 'kraken-oir-eu', {'id': 'kraken-oir-europa', 'tipo': 'empresa', 'titulo': 'Kraken · Opt-In Rewards con monedas estables, en Europa (17/12/2026)'},
  ['Opt-In Rewards is now live in Europe', 'Live from December 16 for eligible clients in Europe', 'Now USDC, USDG and EURC are in.']),
 ('kraken', 'kraken-oir-soporte', {'id': 'kraken-oir-condiciones', 'tipo': 'documento_legal', 'titulo': 'Kraken · Visión general de Opt-In Rewards (soporte)'},
  ['EL PROGRAMA OPT-IN REWARDS NO ES UN PROGRAMA DE DEPÓSITO NI BANCARIO.', 'NINGUNA ENTIDAD DE KRAKEN ES UN BANCO U OTRA INSTITUCIÓN DE DEPÓSITO.']),
 ('ex-io', 'exio-epxc', {'id': 'ex-io-epxc', 'tipo': 'empresa', 'titulo': 'EX.IO · EPXC, WisdomTree Equity Premium Income Digital Fund'},
  ['EPXC WisdomTree Equity Premium Income Digital Fund PI Only', 'selling cash-secured put options on the SPDR S&P 500 ETF Trust (SPY)']),
 ('ex-io', 'exio-wtsix', {'id': 'ex-io-wtsix', 'tipo': 'empresa', 'titulo': 'EX.IO · WTSIX, WisdomTree Short-Duration Income Digital Fund'},
  ['WTSIX WisdomTree Short-Duration Income Digital Fund PI Only', 'It is an actively managed, 100% fixed income fund-of-funds that invests in a diversified portfolio of WisdomTree bond ETFs']),
 ('nomura-securities', 'fsa-registro-c', {'id': 'fsa-registro-intermediarios', 'tipo': 'regulador', 'titulo': 'FSA de Japón · Registro de intermediarios financieros (corte del 31/10/2026)'},
  ['関東財務局長(金商)第142号', '野村證券株式会社 6010001074037', '関東財務局長(金商)第3471号 令和7年5月29日 デジタル証券株式会社']),
]
RETIRADAS, NUEVAS, lineas = {}, [], []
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


texto('bitwise-onchain', '42,7 millones de dólares el 17/12/2026', '43,1 millones de dólares el 18/12/2026', pares=[('42.7 million dollars on 17/12/2026', '43.1 million dollars on 18/12/2026')])
texto('chinaamc-hk', '105,0216 USD el 17/12/2026', '105,0313 USD el 18/12/2026', pares=[('105.0216 USD on 17/12/2026', '105.0313 USD on 18/12/2026')])
texto('nexbridge', 'valor liquidativo total de 32.359.624 USD', 'valor liquidativo total de 32.364.541 USD', pares=[('32,359,624', '32,364,541')])
texto('plume', 'Su página de bóvedas suma 279,4 millones de dólares depositados el 17/12/2026', 'Su página de bóvedas suma 280,6 millones de dólares depositados el 18/12/2026',
      pares=[('279.4 million dollars deposited on 17/12/2026', '280.6 million dollars deposited on 18/12/2026')])
texto('panthertrade', 'Su web daba el 17/12/2026 precio para CUMFU/USD (105,0111 USD) y CAMFF/HKD (103,3254 HKD, de su última operación, el 16/12)',
      'Su web daba el 18/12/2026 precio para CUMFU/USD (105,0000 USD) y CAMFF/HKD (103,3327 HKD, de su última operación, el 17/12)',
      pares=[('On 17/12/2026', 'On 18/12/2026'), ('USD 105.0111', 'USD 105.0000'), ('HKD 103.3254, from its last trade on 16/12)', 'HKD 103.3327, from its last trade on 17/12)')])
texto('amina-bank', '(PDF con fecha 17/12/2026)', '(PDF con fecha 18/12/2026)', pares=[('(PDF dated 17/12/2026)', '(PDF dated 18/12/2026)')], bloque='licenciaRegistro')
CIFRAS_DEL_DIA = sorted(CAMBIOS_P)
RETOQUES, POR_RETIRADAS = [], []

# AVENKIRA: su web ya solo habla de tokens RGC (el saldo virtual es para adquirirlos); los textos dejan de nombrar tokens RPC.
texto('avenkira', 'De los tokens RGC y RPC solo enseña el anuncio', 'Del token RGC solo enseña el anuncio', pares=[('For the RGC and RPC tokens it only shows the announcement', 'For the RGC token it only shows the announcement')])
texto('avenkira', 'quién puede adquirir los tokens RGC y RPC', 'quién puede adquirir los tokens RGC', bloque='acceso', pares=[('who can acquire the RGC and RPC tokens', 'who can acquire the RGC tokens')])
alerta('avenkira', 'acceso_sin_publicar', 'El saldo virtual no es dinero: su web dice que no se canjea por efectivo y que se destina a adquirir tokens RGC, con las condiciones del programa.',
       'The virtual balance is not money: its website says it cannot be exchanged for cash and is meant for acquiring RGC tokens, under the programme’s conditions.')

# KuCoin (documento V2 del 18/12, P04): KuCoin Global es Peken Global Limited, a la que la UE prohíbe transacciones desde el 18/12/2026; KuCoin EU
# Exchange GmbH (Austria) es otra sociedad. La FMA de Austria y el Consejo respondieron 403: se cita la declaración de KuCoin.
texto('kucoin', 'Su web europea, KuCoin EU, se dice alineada con MiCA sin dar sociedad ni número de licencia; no lo hemos comprobado en un registro.',
      'KuCoin Global es Peken Global Limited. Según KuCoin, KuCoin EU Exchange GmbH (Austria) es otra sociedad, no incluida en las sanciones de la UE; su web europea no da sociedad ni número de licencia y no lo hemos comprobado en el registro de Austria.',
      en='Its terms of use present it as an information intermediary platform and do not say which company provides the service or under which licence. KuCoin Global is Peken Global Limited. According to KuCoin, KuCoin EU Exchange GmbH (Austria) is a separate company, not covered by the EU sanctions; its European website names no company or licence number and we have not checked it in the Austrian register.',
      bloque='licenciaRegistro')
CAMBIOS_P['kucoin']['licenciaRegistro']['fuentes'] = ['kucoin-condiciones', 'kucoin-eu-web', 'kucoin-ue-prohibicion']
bloque('kucoin', 'acceso', 'no_verificable',
       'Desde el 18/12/2026 la UE prohíbe las transacciones con KuCoin Global (Peken Global Limited), también depósitos y retiradas: desde España no se puede usar. Fuera de la UE, sus condiciones excluyen, entre otros, EE. UU., Singapur, China continental y Hong Kong.',
       'Since 18/12/2026 the EU prohibits transactions with KuCoin Global (Peken Global Limited), including deposits and withdrawals: it cannot be used from Spain. Outside the EU, its terms exclude, among others, the US, Singapore, mainland China and Hong Kong.',
       ['kucoin-ue-prohibicion', 'kucoin-condiciones', 'kucoin-anuncio-xstocks'])
texto('kucoin', 'en manos de un custodio regulado.', 'en manos de un custodio regulado. Esos xStocks son del mercado de KuCoin Global.',
      pares=[('held with a regulated custodian.', 'held with a regulated custodian. Those xStocks are on the KuCoin Global market.')])
alertas('kucoin', [(a['codigo'], a['detalle'], None, a['fuentes']) for a in plat['kucoin']['alertasCriticas']] + [
    ('procedimiento_regulador', 'Sanción de la UE: desde el 18/12/2026 está prohibido operar con KuCoin Global desde la UE. KuCoin dice que no es una congelación de activos y que lo recurrirá.',
     'EU sanction: since 18/12/2026 dealing with KuCoin Global from the EU is prohibited. KuCoin says it is not an asset freeze and that it will appeal.', ['kucoin-ue-prohibicion'])])

# Kraken (P02 y P10): xPO de Payward y las recompensas sobre monedas estables en Europa, sin alta de oferta.
texto('kraken', 'solo para clientes de fuera del EEE, el Reino Unido, Suiza, EE. UU., Canadá y Australia.',
      'solo para clientes de fuera del EEE, el Reino Unido, Suiza, EE. UU., Canadá y Australia. El 17/12/2026 su matriz, Payward, anunció xPO, tokens ligados a acciones de empresas privadas, con las tres primeras ventas previstas para enero de 2027; y desde el 16/12 ofrece en Europa recompensas sobre saldos de USDG, USDC y EURC.',
      pares=[('only for clients outside the EEA, the United Kingdom, Switzerland, the US, Canada and Australia.',
              'only for clients outside the EEA, the United Kingdom, Switzerland, the US, Canada and Australia. On 17/12/2026 its parent, Payward, announced xPO, tokens linked to shares in private companies, with the first three sales planned for January 2027; and since 16/12 it offers rewards in Europe on USDG, USDC and EURC balances.')])
CAMBIOS_P['kraken']['estadoOperativo']['fuentes'] = plat['kraken']['estadoOperativo']['fuentes'] + ['kraken-xpo', 'kraken-oir-europa']
alertas('kraken', [(a['codigo'], a['detalle'], None, a['fuentes']) for a in plat['kraken']['alertasCriticas']] + [
    ('recompensa_no_deposito', 'Las recompensas sobre monedas estables no son un depósito: Kraken dice que su programa no es bancario ni está cubierto por un fondo de garantía, y a plazo fijo el saldo queda inmovilizado.',
     'Rewards on stablecoins are not a deposit: Kraken says its programme is not a banking programme and is not covered by any guarantee scheme, and on a fixed term the balance is locked.', ['kraken-oir-condiciones', 'kraken-oir-europa']),
    ('lanzamiento', 'xPO aún no ha empezado: las primeras ventas están previstas para enero de 2027 y sus condiciones y países no están publicados.',
     'xPO has not started yet: the first sales are planned for January 2027 and their terms and countries are not published.', ['kraken-xpo'])])

# EX.IO: los dos fondos digitales de WisdomTree, solo para profesionales (O04/O05 del documento, sin ficha de oferta).
texto('ex-io', 'grBENJI es solo para inversores profesionales.', 'grBENJI y los fondos digitales de WisdomTree EPXC (opciones de venta sobre el ETF SPY) y WTSIX (renta fija a corto plazo) son solo para inversores profesionales.',
      bloque='acceso', pares=[('grBENJI is for professional investors only.', 'grBENJI and the WisdomTree digital funds EPXC (put options on the SPY ETF) and WTSIX (short-duration fixed income) are for professional investors only.')])
CAMBIOS_P['ex-io']['acceso']['fuentes'] = plat['ex-io']['acceso']['fuentes'] + ['ex-io-epxc', 'ex-io-wtsix']

# Nomura Securities: su registro, comprobado hoy en la lista de la FSA.
bloque('nomura-securities', 'licenciaRegistro', 'confirmada_regulador',
       'El registro de intermediarios de la FSA (corte del 31/10/2026) da a Nomura Securities (野村證券株式会社, n.º de sociedad 6010001074037) con el n.º 142 de la Oficina de Kanto, el que declara su web. Es el registro de la entidad, no un permiso para vender en España.',
       'The FSA register of financial instruments business operators (as of 31/10/2026) lists Nomura Securities (corporate number 6010001074037) under Kanto number 142, the one its website declares. It is the firm’s registration, not a permit to sell in Spain.',
       ['nomura-st', 'fsa-registro-intermediarios'])
for slug, c in CAMBIOS_P.items():
    textos = ' '.join([v['detalle'] for k, v in c.items() if k != 'alertasCriticas'] + [x['detalle'] for x in c.get('alertasCriticas', [])])   # solo lo que se lee (no los nombres de las fuentes)
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', textos, re.I), slug

# ------------------------------------------------------------------ 5. lecturas a mano
MOTIVOS = {
 'paxg-occ': 'La captura no recibió el PDF de la OCC (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
 'kucoin-anuncio-xstocks': 'La captura pinta la hora del anuncio en hora de España (01/12/2026, 04:27:00) y la comprobación guarda la de UTC (03:27:00); leída otra vez con Chromium (en UTC), dice lo mismo.',
 'colb-web': 'La portada sale hoy tapada por el aviso legal y de cookies (la captura y Chromium solo ven ese aviso); leída con Chromium y el texto completo de la página, sin aceptar nada, dice lo mismo.',
 'shard-web': 'shard.africa redirige a shardprime.com (Shard Prime Ltd), cuya página falla al pintarse en el navegador («Something went wrong»); el HTML que sirve, leído con curl, dice lo mismo que antes.',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'plume-web': 'El pie de la página (sociedad y avisos) no sale en el texto visible; leído con Chromium y el texto completo.',
 'pdax-bonds': 'Las respuestas de las preguntas frecuentes están plegadas y el navegador pinta junto «Treasury» y «Supported»; leída con Chromium y el texto completo, dice lo mismo.',
 'nbk-notas': 'El servidor del Banco Nacional de Kazajistán respondió 500 a Chromium sin interfaz; el HTML leído con curl dice lo mismo.',
 'openeden-bma-registro': 'El registro de la BMA responde 403 a Chromium sin interfaz; leído con curl (agente por defecto), solo la fila de OpenEden Digital Limited.',
 'hausera-c16-emision': 'Mismo documento de emisión; la extracción del texto da «no» donde el documento dice «nº».',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF. El PDF se bajó hoy con curl y es byte a byte el del 12/12 y de los días siguientes (mismo SHA-256); la copia es el texto de ese mismo PDF, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'bx-spot': 'La captura recibió la página del mercado secundario sin pintar (403 caracteres); leída otra vez con Chromium, dice lo mismo.',
 'liqi-cvm-crowdfunding': 'La captura no abre el ZIP de datos abiertos de la CVM; se bajó hoy con curl y la copia guarda la cabecera y la fila de Liqi.',
 'adgm-btech': 'El registro de folletos de ADGM enseña los diez más nuevos (hoy, los de Coinbase Onchain SPV del 17/12); leído con Chromium usando el buscador de la propia página por emisor («BTech Holdings Limited»), sin sesión: sigue recogiendo sus folletos de certificados sobre acciones.',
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

salida = {'fecha': FECHA, 'etiqueta': '2026-12-18',
          'nota': f'Comprobación del radar entero el {FES}, para re-fechar sus fuentes y sus plataformas al entrar Tradable, CSOP Asset Management, renga, CREAL Securities, Injective y Societe Generale-FORGE y cambiar los textos de KuCoin, Kraken, EX.IO, Nomura Securities y AVENKIRA. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
          'fuentes': {}, 'comprobacionesCambiadas': CAMBIOS_COMPROB, 'verificacionesManuales': VM, 'sustituciones': {}, 'fuentesNuevas': NUEVAS,
          'retiradas': RETIRADAS, 'plataformas': CAMBIOS_P, 'textosEn': EN, 'cifrasDelDia': CIFRAS_DEL_DIA, 'retoques': RETOQUES, 'porFuentesRetiradas': POR_RETIRADAS}
json.dump(salida, open(ruta('cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-radar.json'), 'a').write('\n')
print(f'cambios-radar.json: {len(CAMBIOS_COMPROB)} comprobaciones cambiadas, {len(VM)} lecturas a mano, {len(RETIRADAS)} fuentes que salen, '
      f'{len(NUEVAS)} fuentes nuevas, {len(CAMBIOS_P)} plataformas con texto nuevo ({", ".join(sorted(CAMBIOS_P))})')
