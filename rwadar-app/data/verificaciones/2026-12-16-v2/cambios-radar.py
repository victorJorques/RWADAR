# Entrega 2026-12-16 · el radar se comprueba entero hoy (entra Mirae Asset RWA Arena y cambia el texto de RedStone). A partir del de la 2026-12-15:
#   1. deja listas las copias de las lecturas a mano de hoy (fuentes/radar-*.txt, lecturas-radar-manual.json): EDINET (mismo PDF que el
#      15/12, byte a byte), la API pública de REGAFI y el registro abierto de plataformas de crowdfunding de la CVM (Liqi);
#   2. pone al día las comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json), contra la
#      captura de hoy, y añade la de la fuente nueva de RedStone (grupos/plataformas/redstone.json);
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano, la fuente nueva y los textos del radar que cambian, con su inglés.
#   RWADAR_CAPTURAS=<capturas de hoy> python3 rwadar-app/data/verificaciones/2026-12-16-v2/cambios-radar.py
import hashlib, io, json, os, re, shutil, subprocess, zipfile
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
BASE = os.path.join(AQUI, '..', '2026-12-15-v2')
FECHA, FES = '2026-12-16', '16/12/2026'
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
S = os.environ.get('RWADAR_SCRATCH', '/tmp/claude-0/s/244956620489/scratchpad')
CAP = json.load(open(os.environ.get('RWADAR_CAPTURAS', os.path.join(S, 'capturas-2026-12-16.json')), encoding='utf-8'))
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
for n in ('lecturas-radar-2026-12-16.json', 'lecturas-radar-curl.json', 'lecturas-radar-manual.json'):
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
    prev = json.load(open(os.path.join(BASE, 'fuentes', 'lecturas-radar-manual.json'), encoding='utf-8'))['radar-edinet-dsquare-shinsapporo-registro']
    assert sha(pdf) == prev['sha256Pdf'], 'el PDF de EDINET cambió: leerlo de nuevo'
    shutil.copy(os.path.join(BASE, prev['archivo']), ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt'))
    M['radar-edinet-dsquare-shinsapporo-registro'] = {
        'url': prev['url'], 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-edinet-dsquare-shinsapporo-registro.txt',
        'sha256': sha(ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')), 'sha256Pdf': sha(pdf),
        'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que el del 12/12, el 14/12 y el 15/12. El texto es el de la copia de esos días (sin nombres de personas), extraído de ese mismo PDF.'}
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
t = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
t2 = re.sub(r'(Comisario Sindicato de Obligacionistas)\s+D\.\s+[^\n]*?(?=\s+Dirección|\n)', r'\1 D. [nombre retirado]', t)
if t2 != t:
    open(p, 'w', encoding='utf-8').write(t2)
    for n in ('lecturas-radar-2026-12-16.json',):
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


cambia('bitfinex-securities-web', r'1\.073715 USDt 1 USDt', r'1\.07405 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,07405 USDt. El texto del radar no lleva esa cifra y no cambia.')
cambia('bitwise-pplus', r'\$42\.615M', r'\$42\.630M', 'Depósitos del día en la bóveda PPLUS: hoy 42,630 millones de dólares. Cambia la cifra del texto del radar.')
cambia('chinaamc-fondo-usd', r'Class F USD USD 15-12-2026 104\.9996', r'Class F USD USD 16-12-2026 105\.0105', 'Valor liquidativo del día: 105,0105 USD el 16/12/2026. Cambia la cifra del texto del radar.')
cambia('finma-bancos', r'15\.12\.2026 / 04:30', r'16\.12\.2026 / 04:30', 'La FINMA publica la lista cada día con su fecha: hoy, la del 16.12.2026. Cambia la fecha del PDF en el texto de AMINA Bank.')
cambia('nexbridge-emisiones', r'Último Precio \$1\.0737 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,344,597',
       r'Último Precio \$1\.0739 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,349,480', 'Cifras del día de USTBL. Cambian las del texto del radar.')
cambia('plume-vaults', r'\$277\.2M TVL', r'\$278\.1M TVL', 'Depósitos del día en sus bóvedas: 278,1 millones de dólares. Cambia la cifra del texto del radar.')
cambia('panthertrade-cumfu', r'105\.0002', r'104\.9990', 'Precio del día de CUMFU/USD: 104,9990. Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'103\.3114', r'103\.3186', 'Precio de CAMFF/HKD el 16/12: 103,3186, el de su última operación (15/12, hora de Hong Kong). Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'Trading 12/14 21:48 \(HKT\)', r'Trading 12/15 19:44 \(HKT\)', 'Fecha de la última operación de CAMFF/HKD: 15/12, hora de Hong Kong.')
cambia('hausera-web', 'Cartagena 16 PRÓXIMA OPORTUNIDAD', 'Cartagena 16 PREVENTA ABIERTA',
       'Hoy, 16/12/2026, la web de Hausera marca Cartagena 16 como «PREVENTA ABIERTA» (antes, «PRÓXIMA OPORTUNIDAD»), con inicio de preventa el 16/12/2026 y de oferta pública el 23/12/2026, como dice el texto del radar, que no cambia.', en_copia=True)
cambia('redstone-mtbill', 'No KYC is needed to sell mTBILL on Settle', 'No KYC is needed to sell Midas Tokenized assets on Settle',
       'El artículo de RedStone, puesto al día el 15/12/2026, cuenta ahora que Settle sirve también para mAPOLLO y mHYPER, además de mTBILL; sigue diciendo que Midas añadió Settle como vía de reembolso inmediato de mTBILL y que no admite a personas estadounidenses. Lo que dice el texto del radar sigue respaldado.', en_copia=True)
cambia('redstone-mtbill', 'DECEMBER 1, 2026', 'DECEMBER 15, 2026', 'Fecha del artículo puesto al día.', en_copia=True)
cambia('monetae-confianza', r'Inversiones\ El\ Cedro\$CEDRO1', r'Inversiones\ El\ Cedro\ ?\$CEDRO1',
       'El navegador pinta hoy un espacio entre el nombre de la oferta y su símbolo («Inversiones El Cedro $CEDRO1»): mismo contenido.', en_copia=True)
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

# ------------------------------------------------------------------ 3. fuentes que salen hoy (ninguna) y la fuente nueva de RedStone
RETIRADAS = {}


def retira(fid, lect, motivo):
    l = L[lect]
    assert l['url'] == URL[fid] and l['http'] in (403, 404) and l['horaUtc'].startswith(FECHA), (fid, l)
    RETIRADAS[fid] = {'motivo': motivo, 'lectura': {'http': l['http'], 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': sha(ruta(l['archivo']))}}


retira('360x-web', 'radar-360x-web',
       'La web de 360X (360x.com), leída el 15/12/2026, responde hoy 403 con el bloqueo de Cloudflare («Sorry, you have been blocked») a la captura, a Chromium sin sesión (dos veces, con un minuto de espera) y a curl; no se elude. La fuente sale del radar y el texto de 360X se queda con lo que respalda la lista de la ESMA de infraestructuras DLT autorizadas.')
RS = json.load(open(ruta('grupos/plataformas/redstone.json'), encoding='utf-8'))
NUEVAS = list(RS['fuentesNuevas'])
for n in NUEVAS:
    fid = n['fuente']['id']
    lect = [v for v in L.values() if v['url'] == n['fuente']['url'] and v.get('archivo') == n['lectura']['archivo']]
    if not lect:   # lecturas de otras áreas (ofertas)
        for q in ('lecturas-ofertas.json', 'lecturas-plataformas.json'):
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


texto('bitwise-onchain', '42,6 millones de dólares el 15/12/2026', '42,6 millones de dólares el 16/12/2026', pares=[('on 15/12/2026', 'on 16/12/2026')])
texto('chinaamc-hk', '104,9996 USD el 15/12/2026', '105,0105 USD el 16/12/2026', pares=[('104.9996 USD on 15/12/2026', '105.0105 USD on 16/12/2026')])
texto('nexbridge', 'valor liquidativo total de 32.344.597 USD y último precio de 1,0737 USD', 'valor liquidativo total de 32.349.480 USD y último precio de 1,0739 USD',
      pares=[('32,344,597', '32,349,480'), ('1.0737', '1.0739')])
texto('plume', 'Su página de bóvedas suma 277,2 millones de dólares depositados el 15/12/2026', 'Su página de bóvedas suma 278,1 millones de dólares depositados el 16/12/2026',
      pares=[('277.2 million dollars deposited on 15/12/2026', '278.1 million dollars deposited on 16/12/2026')])
texto('panthertrade', 'Su web daba el 15/12/2026 precio para CUMFU/USD (105,0002 USD) y CAMFF/HKD (103,3114 HKD, de su última operación, el 14/12)',
      'Su web daba el 16/12/2026 precio para CUMFU/USD (104,9990 USD) y CAMFF/HKD (103,3186 HKD, de su última operación, el 15/12)',
      pares=[('On 15/12/2026', 'On 16/12/2026'), ('USD 105.0002', 'USD 104.9990'), ('HKD 103.3114, from its last trade on 14/12)', 'HKD 103.3186, from its last trade on 15/12)')])
texto('amina-bank', '(PDF con fecha 15/12/2026)', '(PDF con fecha 16/12/2026)', pares=[('(PDF dated 15/12/2026)', '(PDF dated 16/12/2026)')], bloque='licenciaRegistro')
CIFRAS_DEL_DIA = sorted(CAMBIOS_P)
RETOQUES = []
POR_RETIRADAS = []
# RedStone (P02 del paquete): la prueba poscuántica con Securitize, en red de pruebas.
for slug, c in RS['plataformas'].items():
    CAMBIOS_P[slug] = c
EN.update(RS['textosEn'])
# 360X: su web no se deja leer hoy (403 de Cloudflare) y sale del radar; el texto se queda con la lista de la ESMA.
E360 = ['360x-esma']
CAMBIOS_P['360x'] = {
    'estadoOperativo': {'estado': 'no_verificable', 'detalle': 'Su web, que leímos el 15/12/2026, bloqueó una visita normal (error 403) el 16/12/2026: hoy no podemos confirmar qué mercados tiene abiertos. La lista de la ESMA de infraestructuras DLT autorizadas sigue incluyendo a 360X AG como operadora del 360X DLT MTF.', 'fuentes': E360},
    'licenciaRegistro': {'estado': 'confirmada_regulador', 'detalle': 'La lista de la ESMA de infraestructuras DLT autorizadas incluye a 360X AG como operadora del 360X DLT MTF, con permiso específico de BaFin (Alemania) desde el 29/04/2025.', 'fuentes': E360},
    'acceso': {'estado': 'no_verificable', 'detalle': 'La ESMA la registra como sistema multilateral de negociación DLT (DLT MTF). Su web, que el 15/12/2026 la dirigía solo a clientes profesionales (MiFID II), no se dejó leer el 16/12/2026. No hemos comprobado acceso para particulares ni desde España.', 'fuentes': E360},
    'alertasCriticas': [{'codigo': 'infraestructura_b2b', 'detalle': 'Es un mercado de valores tokenizados autorizado como DLT MTF, no un emisor ni un producto de inversión. Estar autorizada no dice nada del volumen que negocia ni de quién puede comprar.', 'fuentes': E360}]}
EN.update({
    CAMBIOS_P['360x']['estadoOperativo']['detalle']: 'Its website, which we read on 15/12/2026, blocked a normal visit (error 403) on 16/12/2026: today we cannot confirm which markets it has open. ESMA’s list of authorised DLT market infrastructures still includes 360X AG as operator of the 360X DLT MTF.',
    CAMBIOS_P['360x']['licenciaRegistro']['detalle']: 'ESMA’s list of authorised DLT market infrastructures includes 360X AG as operator of the 360X DLT MTF, with a specific permission from BaFin (Germany) since 29/04/2025.',
    CAMBIOS_P['360x']['acceso']['detalle']: 'ESMA lists it as a DLT multilateral trading facility (DLT MTF). Its website, which on 15/12/2026 addressed only professional clients (MiFID II), could not be read on 16/12/2026. We have not confirmed access for retail investors or from Spain.',
    CAMBIOS_P['360x']['alertasCriticas'][0]['detalle']: 'It is a market for tokenised securities authorised as a DLT MTF, not an issuer or an investment product. Being authorised says nothing about the volume it trades or about who can buy.'})
POR_RETIRADAS = ['360x']
for slug, c in CAMBIOS_P.items():
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', json.dumps(c, ensure_ascii=False), re.I), slug

# ------------------------------------------------------------------ 5. lecturas a mano
MOTIVOS = {
 'paxg-occ': 'La captura no recibió el PDF de la OCC (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
 'kucoin-anuncio-xstocks': 'La captura pinta la hora del anuncio en hora de España (01/12/2026, 04:27:00) y la comprobación guarda la de UTC (03:27:00); leída otra vez con Chromium (en UTC), dice lo mismo.',
 'colb-web': 'La portada sale hoy tapada por el aviso legal y de cookies (la captura y Chromium solo ven ese aviso); leída con Chromium y el texto completo de la página, sin aceptar nada, dice lo mismo.',
 'blocksquare-web': 'La captura se quedó con la página a medio pintar (casi sin texto); leída otra vez con Chromium, dice lo mismo.',
 'blocksquare-terms': 'La captura se quedó con la página a medio pintar (casi sin texto); leída otra vez con Chromium, dice lo mismo.',
 'shard-web': 'shard.africa redirige a shardprime.com (Shard Prime Ltd), cuya página falla al pintarse en el navegador («Something went wrong»); el HTML que sirve, leído con curl, dice lo mismo que antes.',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'plume-web': 'El pie de la página (sociedad y avisos) no sale en el texto visible; leído con Chromium y el texto completo.',
 'pdax-bonds': 'Las respuestas de las preguntas frecuentes están plegadas y el navegador pinta junto «Treasury» y «Supported»; leída con Chromium y el texto completo, dice lo mismo.',
 'hausera-web': 'La web marca hoy Cartagena 16 como «PREVENTA ABIERTA»; leída con Chromium: mismas fechas de preventa y de oferta pública que dice el texto del radar.',
 'redstone-mtbill': 'El artículo se puso al día el 15/12/2026 (Settle sirve también para mAPOLLO y mHYPER); leído con Chromium, sigue respaldando lo que dice el texto del radar.',
 'monetae-confianza': 'El navegador pinta un espacio entre el nombre de la oferta y su símbolo; leída con Chromium, mismo contenido.',
 'nbk-notas': 'El servidor del Banco Nacional de Kazajistán respondió 500 a Chromium sin interfaz; el HTML leído con curl dice lo mismo.',
 'openeden-bma-registro': 'El registro de la BMA responde 403 a Chromium sin interfaz; leído con curl (agente por defecto), solo la fila de OpenEden Digital Limited.',
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16; la extracción del texto da «no» donde el documento dice «nº».',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF. El PDF se bajó hoy con curl y es byte a byte el del 12/12, el 14/12 y el 15/12 (mismo SHA-256); la copia es el texto de ese mismo PDF, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'liqi-cvm-crowdfunding': 'La captura no abre el ZIP de datos abiertos de la CVM; se bajó hoy con curl y la copia guarda la cabecera y la fila de Liqi.',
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
    elif l.get('sha256Pdf'): metodo = 'PDF público bajado hoy con curl (agente por defecto, sin sesión), con el mismo SHA-256 que el del 12/12, el 14/12 y el 15/12; texto el que se extrajo con pdftotext de ese mismo PDF, sin nombres de personas'
    elif 'fila del registro' in l.get('nota', ''): metodo = 'HTML del registro leído con curl (agente por defecto, sin sesión; acceso/leer-curl.py del ciclo), solo la fila de OpenEden Digital Limited'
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

salida = {'fecha': FECHA, 'etiqueta': '2026-12-16',
          'nota': f'Comprobación del radar entero el {FES}, para re-fechar sus fuentes y sus plataformas al entrar Mirae Asset RWA Arena y cambiar el texto de RedStone. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
          'fuentes': {}, 'comprobacionesCambiadas': CAMBIOS_COMPROB, 'verificacionesManuales': VM, 'sustituciones': {}, 'fuentesNuevas': NUEVAS,
          'retiradas': RETIRADAS, 'plataformas': CAMBIOS_P, 'textosEn': EN, 'cifrasDelDia': CIFRAS_DEL_DIA, 'retoques': RETOQUES, 'porFuentesRetiradas': POR_RETIRADAS}
json.dump(salida, open(ruta('cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-radar.json'), 'a').write('\n')
print(f'cambios-radar.json: {len(CAMBIOS_COMPROB)} comprobaciones cambiadas, {len(VM)} lecturas a mano, {len(RETIRADAS)} fuentes que salen, '
      f'{len(NUEVAS)} fuentes nuevas, {len(CAMBIOS_P)} plataformas con texto nuevo ({", ".join(sorted(CAMBIOS_P))})')
