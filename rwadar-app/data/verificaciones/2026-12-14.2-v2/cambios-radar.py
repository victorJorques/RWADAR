# Entrega 2026-12-14.2 · el radar se comprueba entero hoy (entran 18 plataformas nuevas). A partir del de la 2026-12-12:
#   1. deja listas las copias de las lecturas a mano de hoy (fuentes/radar-*.txt, lecturas-radar-2026-12-14.json): el texto
#      del PDF de la FINMA de hoy, el de EDINET (mismo PDF que el 12/12, byte a byte) y la API pública de REGAFI;
#   2. pone al día las comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json);
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano y los textos del radar que cambian, con su inglés.
#   python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/cambios-radar.py
import hashlib, json, os, re, shutil, subprocess
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
BASE = os.path.join(AQUI, '..', '2026-12-14-v2')
ANTES = os.path.join(AQUI, '..', '2026-12-12-v2')
FECHA, FES = '2026-12-14', '14/12/2026'
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
RUTA_L = os.path.join(AQUI, 'fuentes', 'lecturas-radar-2026-12-14.json')
L = json.load(open(RUTA_L, encoding='utf-8'))
radar = json.load(open(os.path.join(BASE, 'radar-canonico-26.json'), encoding='utf-8'))
plat = {p['slug']: p for p in radar['plataformas']}
texto_cf = open(CF, encoding='utf-8').read()
C = json.loads(texto_cf)['fuentes']
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)
ruta = lambda a: os.path.join(AQUI, a)
hora = lambda: subprocess.run(['date', '-u', '+%Y-%m-%dT%H:%M:%SZ'], capture_output=True, text=True).stdout.strip()

# ------------------------------------------------------------------ 1. copias que no salen del lector estándar
S = os.environ.get('RWADAR_SCRATCH', '/tmp/claude-0/s/831099345607/scratchpad')
if 'radar-finma-bancos' not in L or not L['radar-finma-bancos'].get('pdf'):
    # FINMA: el PDF de hoy, bajado con curl (agente por defecto) y pasado a texto con pdftotext.
    pdf = os.path.join(S, 'finma.pdf')
    h = hora()
    assert subprocess.run(['curl', '-s', '-o', pdf, '-w', '%{http_code}', 'https://www.finma.ch/en/~/media/finma/dokumente/bewilligungstraeger/pdf/beh.pdf'], capture_output=True, text=True).stdout == '200'
    subprocess.run(['pdftotext', '-layout', pdf, ruta('fuentes/radar-finma-bancos.txt')], check=True)
    L['radar-finma-bancos'] = {'url': 'https://www.finma.ch/en/~/media/finma/dokumente/bewilligungstraeger/pdf/beh.pdf', 'horaUtc': h, 'http': 200,
                               'archivo': 'fuentes/radar-finma-bancos.txt', 'sha256': sha(ruta('fuentes/radar-finma-bancos.txt')), 'sha256Pdf': sha(pdf), 'pdf': True,
                               'nota': 'PDF público bajado con curl (agente por defecto, sin sesión) y pasado a texto con pdftotext -layout'}
if not L.get('radar-edinet-dsquare-shinsapporo-registro', {}).get('sha256Pdf'):
    pdf = os.path.join(S, 'edinet.pdf')
    h = hora()
    assert subprocess.run(['curl', '-s', '-o', pdf, '-w', '%{http_code}', 'https://disclosure2dl.edinet-fsa.go.jp/searchdocument/pdf/S100ZIWF.pdf'], capture_output=True, text=True).stdout == '200'
    prev = json.load(open(os.path.join(ANTES, 'fuentes', 'lecturas-radar-2026-12-12.json'), encoding='utf-8'))['radar-edinet-dsquare-shinsapporo-registro']
    assert sha(pdf) == prev['sha256Pdf'], 'el PDF de EDINET cambió: leerlo de nuevo'
    shutil.copy(os.path.join(ANTES, prev['archivo']), ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt'))
    L['radar-edinet-dsquare-shinsapporo-registro'] = {
        'url': prev['url'], 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-edinet-dsquare-shinsapporo-registro.txt',
        'sha256': sha(ruta('fuentes/radar-edinet-dsquare-shinsapporo-registro.txt')), 'sha256Pdf': sha(pdf),
        'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que el del 12/12. El texto es el de la copia del 12/12 (sin nombres de personas), extraído de ese mismo PDF.'}
if not L.get('radar-spiko-regafi-pasaporte-es', {}).get('api'):
    u = 'https://www.regafi.fr/api/explore/v2.1/catalog/datasets/prd-banque-passeports-sortants/records?where=id_referentiel%3D751211%20and%20pays%3D%22ESPAGNE%22'
    h = hora()
    r = subprocess.run(['curl', '-s', '-w', '\n%{http_code}', u], capture_output=True, text=True).stdout
    cuerpo, codigo = r.rsplit('\n', 1)
    assert codigo == '200'
    open(ruta('fuentes/radar-spiko-regafi-pasaporte-es.txt'), 'w', encoding='utf-8').write(cuerpo)
    L['radar-spiko-regafi-pasaporte-es'] = {'url': u, 'horaUtc': h, 'http': 200, 'archivo': 'fuentes/radar-spiko-regafi-pasaporte-es.txt',
                                            'sha256': sha(ruta('fuentes/radar-spiko-regafi-pasaporte-es.txt')), 'api': True,
                                            'nota': 'API pública de pasaportes salientes de REGAFI, leída con curl (agente por defecto, sin sesión)'}
# Mesh: su servidor no responde hoy (el proxy de salida no llega a conectar: connect_unreachable). Si se pudo leer más tarde,
# entra como las demás; si no, la comprobación del radar lo dice y no se monta.
# Copia del documento de Cartagena 16: el nombre del comisario fuera de Git, como el 12/12.
p = ruta('fuentes/radar-hausera-c16-emision.txt')
t = open(p, encoding='utf-8').read()
t2 = re.sub(r'(Comisario Sindicato de Obligacionistas)\s+D\.\s+[^\n]*?(?=\s+Dirección|\n)', r'\1 D. [nombre retirado]', t)
if t2 != t:
    open(p, 'w', encoding='utf-8').write(t2)
for k, v in L.items():
    if v.get('archivo') and os.path.exists(ruta(v['archivo'])):
        nuevo = sha(ruta(v['archivo']))
        if nuevo != v['sha256']:
            v.setdefault('sha256Lectura', v['sha256']); v['sha256'] = nuevo
json.dump(L, open(RUTA_L, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(RUTA_L, 'a').write('\n')


def copia(fid):
    return plano(open(ruta(L['radar-' + fid]['archivo']), encoding='utf-8').read())


# ------------------------------------------------------------------ 2. comprobaciones con la cifra del día
CAMBIOS_COMPROB = []


def cambia(fid, viejo, nuevo, motivo):
    antes = list(C[fid])
    if nuevo in antes and viejo not in antes:   # ya aplicado en una pasada anterior: se reconstruye el cambio
        i = antes.index(nuevo); antes[i] = viejo
    i = antes.index(viejo)
    ahora = antes[:i] + [nuevo] + antes[i + 1:]
    assert re.search(nuevo, copia(fid), re.I), f'{fid}: la copia de hoy no dice /{nuevo}/'
    C[fid] = ahora
    CAMBIOS_COMPROB.append({'id': fid, 'motivo': motivo, 'antes': antes, 'ahora': ahora})


cambia('bitfinex-securities-web', r'1\.073919 USDt 1 USDt', r'1\.073899 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,073899 USDt. El texto del radar no lleva esa cifra y no cambia.')
cambia('bitwise-pplus', r'\$42\.223M', r'\$42\.533M', 'Depósitos del día en la bóveda PPLUS: hoy 42,533 millones de dólares. Cambia la cifra del texto del radar.')
cambia('chinaamc-fondo-usd', r'Class F USD USD 11-12-2026 104\.9560', r'Class F USD USD 14-12-2026 104\.9887', 'Valor liquidativo del día: 104,9887 USD el 14/12/2026. Cambia la cifra del texto del radar.')
cambia('finma-bancos', r'12\.12\.2026 / 04:30', r'14\.12\.2026 / 15:07', 'La FINMA publica la lista cada día con su fecha: hoy, la del 14.12.2026.')
cambia('nexbridge-emisiones', r'Último Precio \$1\.0737 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,345,568',
       r'Último Precio \$1\.0735 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,339,699', 'Cifras del día de USTBL. Cambian las del texto del radar.')
cambia('reality-web', r'3,338 Tokenized Assets', r'3,339 Tokenized Assets', 'Contador del día de activos tokenizados: 3.339. Cambia la cifra del texto del radar.')
cambia('tendencia-avenkira', 'Descubre tu próxima vivienda en Arbo, Pontevedra', 'Arbo · Pontevedra',
       'La página cambió de redacción: ya no lleva el titular «Descubre tu próxima vivienda en Arbo, Pontevedra», pero sigue enseñando las viviendas de Arbo (Pontevedra). El texto del radar no cambia.')
# Edición mínima del fichero, sin reformatearlo: solo se cambia cada patrón por el de hoy.
for c in CAMBIOS_COMPROB:
    for a, n in zip(c['antes'], c['ahora']):
        if a != n:
            ja, jn = json.dumps(a, ensure_ascii=False), json.dumps(n, ensure_ascii=False)
            if texto_cf.count(ja) == 0 and texto_cf.count(jn) == 1: continue
            assert texto_cf.count(ja) == 1, c['id']
            texto_cf = texto_cf.replace(ja, jn)
open(CF, 'w', encoding='utf-8').write(texto_cf)

# ------------------------------------------------------------------ 3. textos del radar que cambian (cifras del día)
CAMBIOS_P, EN = {}, {}


def texto(slug, viejo, nuevo, en):
    b = plat[slug]['estadoOperativo']
    assert viejo in b['detalle'], slug
    nb = dict(b, detalle=b['detalle'].replace(viejo, nuevo))
    CAMBIOS_P[slug] = {'estadoOperativo': nb}
    EN[nb['detalle']] = en


texto('bitwise-onchain', '42,2 millones de dólares el 12/12/2026', '42,5 millones de dólares el 14/12/2026',
      'The PPLUS vault accepts USDC deposits on Ethereum and Sui: 42.5 million dollars on 14/12/2026, with a capacity of about 100 million; launched on 22/09/2026.')
texto('chinaamc-hk', '104,9560 USD el 11/12/2026', '104,9887 USD el 14/12/2026',
      'Its website publishes the daily net asset value of the tokenised class of its US dollar money market fund (104.9887 USD on 14/12/2026), its distributors in Hong Kong and its portfolio, mostly time deposits and short-term debt.')
texto('nexbridge', 'valor liquidativo total de 32.345.568 USD y último precio de 1,0737 USD', 'valor liquidativo total de 32.339.699 USD y último precio de 1,0735 USD',
      None)
texto('reality', 'Su web cuenta 3.338 activos tokenizados', 'Su web cuenta 3.339 activos tokenizados', None)
# El inglés de NexBridge y Reality, a partir del que ya está publicado (mismo texto con la cifra de hoy).
TE = json.load(open(os.path.join(APP, '..', 'rwadar-editorial-source', 'plataformas', 'textos-en.json'), encoding='utf-8'))['textos']
for slug, (v, n) in {'nexbridge': (('32,345,568', '32,339,699'), ('1.0737', '1.0735')), 'reality': (('3,338', '3,339'), None)}.items():
    viejo_es = plat[slug]['estadoOperativo']['detalle']
    en = TE.get(viejo_es)
    assert en, f'{slug}: sin inglés publicado'
    for par in (v, n):
        if par:
            assert par[0] in en, (slug, par[0], en)
            en = en.replace(*par)
    EN[CAMBIOS_P[slug]['estadoOperativo']['detalle']] = en
for slug, c in CAMBIOS_P.items():
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', c['estadoOperativo']['detalle'], re.I)
    for fid in c['estadoOperativo']['fuentes']:
        pass

# ------------------------------------------------------------------ 4. lecturas a mano
MOTIVOS = {
 'paxg-occ': 'La captura no recibió el PDF de la OCC (la respuesta no era un PDF); leído con el lector estándar, el PDF se lee entero.',
 'kucoin-anuncio-xstocks': 'La captura da la hora del anuncio en otro huso horario; leída otra vez con Chromium (hora de España).',
 'luxivana-premium': 'La captura se quedó con la página a medio pintar; leída otra vez con Chromium, dice lo mismo.',
 'shard-web': 'La captura siguió una redirección a medio pintar; leída otra vez con Chromium, la página entera dice lo mismo.',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'plume-web': 'El pie de la página (sociedad y avisos) no sale en el texto visible; leído con Chromium y el texto completo.',
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16; la extracción del texto da «no» donde el documento dice «nº».',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF. El PDF se bajó hoy con curl y es byte a byte el del 12/12 (mismo SHA-256); la copia es el texto de ese mismo PDF, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'finma-bancos': 'La FINMA publica la lista cada día con su fecha; leído hoy el PDF del 14.12.2026.',
 'bitfinex-securities-web': 'Cifra del día: la captura y la lectura posterior pueden dar valores distintos (cambian a lo largo del día); vale la lectura con Chromium, contrastada con la comprobación de hoy.',
 'bitwise-pplus': 'Cifra del día: vale la lectura con Chromium, contrastada con la comprobación de hoy.',
 'chinaamc-fondo-usd': 'Cifra del día: vale la lectura con Chromium, contrastada con la comprobación de hoy.',
 'nexbridge-emisiones': 'Cifra del día: vale la lectura con Chromium, contrastada con la comprobación de hoy.',
 'reality-web': 'Cifra del día: vale la lectura con Chromium, contrastada con la comprobación de hoy.',
 'tendencia-avenkira': 'La página cambió de redacción; leída hoy con Chromium y contrastada con la comprobación de hoy.',
 'mesh-sobre': 'El servidor de Mesh no respondía a la captura; leída más tarde con Chromium.',
 'mesh-bcfs': 'El servidor de Mesh no respondía a la captura; leída más tarde con Chromium.',
}
VM = {}
for fid, motivo in MOTIVOS.items():
    l = L.get('radar-' + fid)
    if not l or l.get('http') != 200 or not l.get('archivo'):
        print(f'  · {fid}: sin lectura válida hoy'); continue
    t = copia(fid)
    lits = []
    for pat in C[fid]:
        m = re.search(pat, t, re.I)
        if m: lits.append(m.group(0))
    if 'regafi' in fid: metodo = 'API pública de REGAFI (prd-banque-passeports-sortants), leída con curl (agente por defecto)'
    elif l.get('sha256Pdf'): metodo = 'PDF público bajado con curl (agente por defecto, sin sesión) y pasado a texto con pdftotext'
    else: metodo = 'Página leída con Chromium (lector estándar acceso/leer.mjs, sin sesión)'
    e = {'motivo': motivo, 'metodo': metodo + f'; copia en {l["archivo"]} (SHA-256 {l["sha256"]})', 'url': l['url'],
         'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}, 'literales': lits}
    if fid == 'hausera-c16-emision':
        e['literales'] = ['Entidad Responsable Inscripción y Registro (ERIR) Ursus-3 Capital AV, S.A (no Registro 251)']
        e['sinPatrones'] = 'El patrón «Ursus-3 Capital AV, S\\.A \\(nº Registro 251\\)» no casa solo porque el visor extrae «nº» como «no»; el literal de la copia es «Ursus-3 Capital AV, S.A (no Registro 251)».'
    VM[fid] = e

salida = {'fecha': FECHA, 'etiqueta': '2026-12-14.2',
          'nota': f'Comprobación del radar entero el {FES}, para re-fechar sus fuentes y sus plataformas al entrar plataformas nuevas con fuentes de hoy. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
          'fuentes': {}, 'comprobacionesCambiadas': CAMBIOS_COMPROB, 'verificacionesManuales': VM, 'sustituciones': {}, 'fuentesNuevas': [], 'retiradas': {},
          'plataformas': CAMBIOS_P, 'textosEn': EN}
json.dump(salida, open(ruta('cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-radar.json'), 'a').write('\n')
print(f'cambios-radar.json: {len(CAMBIOS_COMPROB)} comprobaciones con la cifra de hoy, {len(VM)} lecturas a mano, {len(CAMBIOS_P)} textos del radar que cambian')
