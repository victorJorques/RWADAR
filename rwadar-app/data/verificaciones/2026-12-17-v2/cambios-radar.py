# Entrega 2026-12-17 · el radar se comprueba entero hoy (entran 3 plataformas y cambian los textos de Hausera, Norvault y Polymesh).
# A partir del de la 2026-12-16:
#   1. deja listas las copias de las lecturas a mano de hoy (EDINET, la API pública de REGAFI y el registro de la CVM);
#   2. pone al día las comprobaciones de las fuentes cuya cifra o texto del día cambió (rwadar-app/data/comprobaciones-fuentes.json),
#      contra la captura de hoy;
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano y los textos del radar que cambian, con su inglés.
#   RWADAR_CAPTURAS=<capturas de hoy> python3 rwadar-app/data/verificaciones/2026-12-17-v2/cambios-radar.py
import hashlib, io, json, os, re, shutil, subprocess, zipfile
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
BASE = os.path.join(AQUI, '..', '2026-12-16.3-v2')
BASE_M = os.path.join(AQUI, '..', '2026-12-16-v2')   # la última con lecturas a mano
FECHA, FES = '2026-12-17', '17/12/2026'
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
S = os.environ.get('RWADAR_SCRATCH', '/tmp/claude-0/s/540539434800/scratchpad')
CAP = json.load(open(os.environ.get('RWADAR_CAPTURAS', os.path.join(S, 'capturas-2026-12-17.json')), encoding='utf-8'))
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
for n in ('lecturas-radar-2026-12-17.json', 'lecturas-radar-curl.json', 'lecturas-radar-manual.json'):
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
    shutil.copy(os.path.join(BASE_M, prev['archivo']), ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt'))
    M['radar-edinet-dsquare-shinsapporo-registro'] = {
        'url': prev['url'], 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-edinet-dsquare-shinsapporo-registro.txt',
        'sha256': sha(ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')), 'sha256Pdf': sha(pdf),
        'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que el del 12/12, el 14/12, el 15/12 y el 16/12. El texto es el de la copia de esos días (sin nombres de personas), extraído de ese mismo PDF.'}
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
    for n in ('lecturas-radar-2026-12-17.json',):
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


cambia('bitfinex-securities-web', r'1\.07405 USDt 1 USDt', r'1\.07687 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,07687 USDt. El texto del radar no lleva esa cifra y no cambia.')
cambia('bitwise-pplus', r'\$42\.630M', r'\$42\.733M', 'Depósitos del día en la bóveda PPLUS: hoy 42,733 millones de dólares. Cambia la cifra del texto del radar.')
cambia('chinaamc-fondo-usd', r'Class F USD USD 16-12-2026 105\.0105', r'Class F USD USD 17-12-2026 105\.0216', 'Valor liquidativo del día: 105,0216 USD el 17/12/2026. Cambia la cifra del texto del radar.')
cambia('finma-bancos', r'16\.12\.2026 / 04:30', r'17\.12\.2026 / 04:30', 'La FINMA publica la lista cada día con su fecha: hoy, la del 17.12.2026. Cambia la fecha del PDF en el texto de AMINA Bank.')
cambia('nexbridge-emisiones', r'Último Precio \$1\.0739 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,349,480',
       r'Último Precio \$1\.0744 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,359,624', 'Cifras del día de USTBL. Cambian las del texto del radar.')
cambia('plume-vaults', r'\$278\.1M TVL', r'\$279\.4M TVL', 'Depósitos del día en sus bóvedas: 279,4 millones de dólares. Cambia la cifra del texto del radar.')
cambia('panthertrade-cumfu', r'104\.9990', r'105\.0111', 'Precio del día de CUMFU/USD: 105,0111. Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'103\.3186', r'103\.3254', 'Precio de CAMFF/HKD el 17/12: 103,3254, el de su última operación (16/12, hora de Hong Kong). Cambia la cifra del texto del radar.')
cambia('panthertrade-camff', r'Trading 12/15 19:44 \(HKT\)', r'Trading 12/16 21:46 \(HKT\)', 'Fecha de la última operación de CAMFF/HKD: 16/12, hora de Hong Kong.')
cambia('openeden-bma-noticia', r'In\ May\ 2026,\ OpenEden\ wholly\ owned\ Bermuda\ subsidiary,\ OpenEden\ Digital\ Limited,\ received\ a\ Class\ F\ Digital\ Asset\ Business\ License\ from\ the\ Bermuda\ Monetary\ Authority\ \(BMA\)',
       r'In\ May\ 2026,\ OpenEden.s\ wholly\ owned\ Bermuda\ subsidiary,\ OpenEden\ Digital\ Limited,\ received\ a\ Class\ F\ Digital\ Asset\ Business\ License\ from\ the\ Bermuda\ Monetary\ Authority\ \(BMA\)',
       'El comunicado escribe hoy «OpenEden’s wholly owned» (antes, «OpenEden wholly owned»): mismo hecho, la licencia de clase F de la BMA en mayo de 2026. El texto del radar no cambia.')
cambia('polymesh-confidencial', 'those roles require a claim configured by governance', 'On Mainnet, those roles require a claim from a trusted claim issuer',
       'La guía de Polymesh dice hoy que, en la red principal, esos papeles exigen una acreditación de un emisor de acreditaciones de confianza (antes: una acreditación que fija la gobernanza, cerrada hasta que la fijara). Cambia el texto del radar.')
cambia('polymesh-confidencial', 'closed until governance sets the requirements', 'On Testnet, the roles are open', 'Ya no dice que siga cerrado: en la red de pruebas los papeles están abiertos a todos.')
cambia('norvault-ampliacion', None, r'Scheduled Initial Closing / Issue Date 17 Dec 2026', 'El comunicado programa el cierre inicial y la emisión para el 17/12/2026; el texto del radar lo dice así.')
cambia('norvault-ampliacion', None, r'Dates may be extended or amended', 'Y avisa de que las fechas pueden alargarse o cambiar.')
cambia('hausera-oportunidades', 'Cartagena 16', 'FINANCIADA', 'El texto de Hausera ya no nombra Cartagena 16 (retirada del catálogo el 17/12/2026): se comprueba que su web enseña los proyectos ya financiados,')
cambia('hausera-oportunidades', r'Importe a financiar: 7\.924\.000€', 'Importe a financiar', 'el importe a financiar de cada uno')
cambia('hausera-oportunidades', 'Inicio de preventa: 16/12/2026', 'Inicio de oferta pública', 'y su fecha de oferta pública.')
cambia('hausera-web', 'Cartagena 16 PREVENTA ABIERTA', 'Oportunidades', 'El texto de Hausera ya no nombra Cartagena 16: se comprueba que la portada lleva a sus oportunidades,')
cambia('hausera-web', 'Preventa: 16/12/2026', 'Importe a financiar', 'con el importe a financiar')
cambia('hausera-web', 'Inicio de oferta pública: 23/12/2026', 'Inicio de oferta pública', 'y la fecha de oferta pública de cada proyecto.')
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

# ------------------------------------------------------------------ 3. hoy no sale ninguna fuente ni entra ninguna en plataformas que ya estaban
RETIRADAS, NUEVAS = {}, []
json.loads(texto_cf)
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


texto('bitwise-onchain', '42,6 millones de dólares el 16/12/2026', '42,7 millones de dólares el 17/12/2026', pares=[('42.6 million dollars on 16/12/2026', '42.7 million dollars on 17/12/2026')])
texto('chinaamc-hk', '105,0105 USD el 16/12/2026', '105,0216 USD el 17/12/2026', pares=[('105.0105 USD on 16/12/2026', '105.0216 USD on 17/12/2026')])
texto('nexbridge', 'valor liquidativo total de 32.349.480 USD y último precio de 1,0739 USD', 'valor liquidativo total de 32.359.624 USD y último precio de 1,0744 USD',
      pares=[('32,349,480', '32,359,624'), ('1.0739', '1.0744')])
texto('plume', 'Su página de bóvedas suma 278,1 millones de dólares depositados el 16/12/2026', 'Su página de bóvedas suma 279,4 millones de dólares depositados el 17/12/2026',
      pares=[('278.1 million dollars deposited on 16/12/2026', '279.4 million dollars deposited on 17/12/2026')])
texto('panthertrade', 'Su web daba el 16/12/2026 precio para CUMFU/USD (104,9990 USD) y CAMFF/HKD (103,3186 HKD, de su última operación, el 15/12)',
      'Su web daba el 17/12/2026 precio para CUMFU/USD (105,0111 USD) y CAMFF/HKD (103,3254 HKD, de su última operación, el 16/12)',
      pares=[('On 16/12/2026', 'On 17/12/2026'), ('USD 104.9990', 'USD 105.0111'), ('HKD 103.3186, from its last trade on 15/12)', 'HKD 103.3254, from its last trade on 16/12)')])
texto('amina-bank', '(PDF con fecha 16/12/2026)', '(PDF con fecha 17/12/2026)', pares=[('(PDF dated 16/12/2026)', '(PDF dated 17/12/2026)')], bloque='licenciaRegistro')
CIFRAS_DEL_DIA = sorted(CAMBIOS_P)
RETOQUES, POR_RETIRADAS = [], []
# Textos que cambian hoy por lo que dicen sus fuentes (o por orden de la dirección, en Hausera), con su inglés.
texto('norvault', 'compromisos de más de 2 millones de euros y emisión prevista el 17/12/2026.',
      'compromisos de más de 2 millones de euros, y cierre y emisión programados para el 17/12/2026, fechas que pueden cambiar; no hemos visto que se haya confirmado.',
      pares=[('commitments of more than 2 million euros and issuance planned for 17/12/2026.', 'commitments of more than 2 million euros, and closing and issuance scheduled for 17/12/2026, dates that may change; we have not seen it confirmed.')])
texto('polymesh', 'exige una acreditación que fija la gobernanza, y sigue cerrado hasta que la fije.', 'exige una acreditación de un emisor de acreditaciones de confianza; en la red de pruebas está abierto a todos.',
      pares=[('requires a claim set by governance, and remains closed until governance sets it.', 'requires a claim from a trusted claim issuer; on the testnet it is open to everyone.')])
alerta('polymesh', 'lanzamiento', 'En la red principal, crear activos confidenciales y actuar de auditor o mediador exige una acreditación de un emisor de confianza: no está abierto a cualquiera.',
       'On the mainnet, creating confidential assets and acting as auditor or mediator requires a claim from a trusted issuer: it is not open to anyone.')
# Hausera: Cartagena 16 salió del catálogo el 17/12/2026 (orden de la dirección); su texto deja de nombrarla como su próximo proyecto.
texto('hausera', 'Su web publica sus operaciones inmobiliarias; la próxima, Cartagena 16, con preventa el 16/12/2026 y oferta pública el 23/12/2026.',
      'Su web publica sus proyectos inmobiliarios, con el importe a financiar y la fecha de oferta pública de cada uno, y los que ya ha financiado.',
      en='Its website lists its real estate projects, with the amount to be raised and the public offering date of each, and those it has already funded.')
texto('hausera', 'Se invierte en hausera.io con la sociedad de cada proyecto. En Cartagena 16, la sociedad emisora', 'La inversión se hace en hausera.io con la sociedad de cada proyecto. Según el documento de emisión de su proyecto en preventa, la sociedad emisora', bloque='acceso',
      pares=[('In Cartagena 16, the issuer', 'According to the issue document of its project in presale, the issuer')])
for slug, c in CAMBIOS_P.items():
    textos = ' '.join([v['detalle'] for k, v in c.items() if k != 'alertasCriticas'] + [x['detalle'] for x in c.get('alertasCriticas', [])])   # solo lo que se lee (no los nombres de las fuentes)
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', textos, re.I), slug

# ------------------------------------------------------------------ 5. lecturas a mano
MOTIVOS = {
 'paxg-occ': 'La captura no recibió el PDF de la OCC (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
 'nexbridge-rid-da': 'La captura no recibió el PDF del documento de Nexbridge (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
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
 'nbk-notas': 'El servidor del Banco Nacional de Kazajistán respondió 500 a Chromium sin interfaz; el HTML leído con curl dice lo mismo.',
 'openeden-bma-registro': 'El registro de la BMA responde 403 a Chromium sin interfaz; leído con curl (agente por defecto), solo la fila de OpenEden Digital Limited.',
 'hausera-c16-emision': 'Mismo documento de emisión; la extracción del texto da «no» donde el documento dice «nº».',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF. El PDF se bajó hoy con curl y es byte a byte el del 12/12, el 14/12, el 15/12 y el 16/12 (mismo SHA-256); la copia es el texto de ese mismo PDF, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'liqi-cvm-crowdfunding': 'La captura no abre el ZIP de datos abiertos de la CVM; se bajó hoy con curl y la copia guarda la cabecera y la fila de Liqi.',
 'adgm-btech': 'El registro de folletos de ADGM enseña los diez más nuevos (hoy, los de Coinbase Onchain SPV del 17/12); leído con Chromium usando el buscador de la propia página por emisor («BTech Holdings Limited»), sin sesión: sigue recogiendo sus folletos de certificados sobre acciones.',
 'ex-io-tkusd': 'La captura recibió una página de acceso restringido por la ubicación; leída otra vez con Chromium minutos después, la ficha se mostró entera como a cualquier visitante y dice lo mismo.',
 'ex-io-grbenji': 'La captura recibió una página de acceso restringido por la ubicación; leída otra vez con Chromium minutos después, la ficha se mostró entera como a cualquier visitante y dice lo mismo.',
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
    elif l.get('sha256Pdf'): metodo = 'PDF público bajado hoy con curl (agente por defecto, sin sesión), con el mismo SHA-256 que el del 12/12, el 14/12, el 15/12 y el 16/12; texto el que se extrajo con pdftotext de ese mismo PDF, sin nombres de personas'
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

salida = {'fecha': FECHA, 'etiqueta': '2026-12-17',
          'nota': f'Comprobación del radar entero el {FES}, para re-fechar sus fuentes y sus plataformas al entrar CCB Asia · Ensemble TX, Wavist y Binaryx y cambiar los textos de Hausera, Norvault y Polymesh. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
          'fuentes': {}, 'comprobacionesCambiadas': CAMBIOS_COMPROB, 'verificacionesManuales': VM, 'sustituciones': {}, 'fuentesNuevas': NUEVAS,
          'retiradas': RETIRADAS, 'plataformas': CAMBIOS_P, 'textosEn': EN, 'cifrasDelDia': CIFRAS_DEL_DIA, 'retoques': RETOQUES, 'porFuentesRetiradas': POR_RETIRADAS}
json.dump(salida, open(ruta('cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-radar.json'), 'a').write('\n')
print(f'cambios-radar.json: {len(CAMBIOS_COMPROB)} comprobaciones cambiadas, {len(VM)} lecturas a mano, {len(RETIRADAS)} fuentes que salen, '
      f'{len(NUEVAS)} fuentes nuevas, {len(CAMBIOS_P)} plataformas con texto nuevo ({", ".join(sorted(CAMBIOS_P))})')
