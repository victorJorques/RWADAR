# Entrega 2026-12-12 · el radar se comprueba entero hoy (entran 12 plataformas nuevas). Este guion, a partir del de la 2026-12-11:
#   1. deja listas las copias de las lecturas a mano de hoy (fuentes/radar-*.txt, lecturas-radar-2026-12-12.json): quita los
#      nombres de personas como en la copia de ayer, deja el folleto de NexBridge en los pasajes que se citan y pone el texto
#      del registro de EDINET (mismo PDF que ayer, byte a byte);
#   2. pone al día las comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json);
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano y los textos del radar que cambian, con su inglés.
# Hoy no hay fuentes nuevas ni retiradas en plataformas que ya estaban.
#   python3 rwadar-app/data/verificaciones/2026-12-12-v2/cambios-radar.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
AYER = os.path.join(AQUI, '..', '2026-12-11-v2')
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
RUTA_L = os.path.join(AQUI, 'fuentes', 'lecturas-radar-2026-12-12.json')
L = json.load(open(RUTA_L, encoding='utf-8'))
radar = json.load(open(os.path.join(AYER, 'radar-canonico-26.json'), encoding='utf-8'))
plat = {p['slug']: p for p in radar['plataformas']}
texto_cf = open(CF, encoding='utf-8').read()
C = json.loads(texto_cf)['fuentes']
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)
ruta = lambda a: os.path.join(AQUI, a)


def anota(lid, extra_nota=None, **mas):
    l = L[lid]
    nuevo = sha(ruta(l['archivo']))
    if nuevo != l['sha256']:
        l.setdefault('sha256Lectura', l['sha256'])
        l['sha256'] = nuevo
    if extra_nota and extra_nota not in l['nota']:
        l['nota'] += '; ' + extra_nota
    l.update(mas)


# ---------------------------------------------------------------- 1 · copias
# Nombres de personas: fuera, en las mismas líneas que en la copia de ayer (el nombre no se guarda en ningún guion: cada
# línea de ayer con la marca vale de molde, con lo que va antes y después de la marca).
MARCA = '[nombre retirado]'
for fid in ('hausera-c16-emision', 'kucoin-anuncio-xstocks'):
    lid = 'radar-' + fid
    p = ruta(L[lid]['archivo'])
    hoy = open(p, encoding='utf-8').read().split('\n')
    moldes = [x for x in open(os.path.join(AYER, 'fuentes', f'radar-{fid}.txt'), encoding='utf-8').read().split('\n') if MARCA in x]
    assert moldes, fid
    for m in moldes:
        antes, despues = m.split(MARCA)
        if m in hoy:
            continue
        cand = [i for i, x in enumerate(hoy) if x.startswith(antes) and x.endswith(despues) and len(x) > len(antes) + len(despues)]
        assert len(cand) == 1, (fid, antes[:40], len(cand))
        hoy[cand[0]] = m
    open(p, 'w', encoding='utf-8').write('\n'.join(hoy))
    assert open(p, encoding='utf-8').read().count(MARCA) == len(moldes), fid
    anota(lid, 'nombres de personas retirados')

# Reality: su portada cita por su nombre a una directiva de otra empresa. La línea del nombre (la anterior a su cargo) se
# sustituye por la marca; el nombre no se guarda en ningún guion.
lid = 'radar-reality-web'
p = ruta(L[lid]['archivo'])
hoy = open(p, encoding='utf-8').read().split('\n')
cargos = [i for i, x in enumerate(hoy) if x.strip() == 'Bitget CEO']
assert len(cargos) == 1, cargos
if hoy[cargos[0] - 1] != MARCA:
    assert 0 < len(hoy[cargos[0] - 1].split()) <= 4
    hoy[cargos[0] - 1] = MARCA
    open(p, 'w', encoding='utf-8').write('\n'.join(hoy))
assert open(p, encoding='utf-8').read().count(MARCA) == 1
anota(lid, 'nombres de personas retirados')

# Folleto de NexBridge (RID de la serie DA): curl recibió hoy un 403 («Vercel Security Checkpoint», apuntado en
# lecturas-radar-403.json; no se eludió); el lector estándar (acceso/leer.mjs, Chromium sin sesión) sí recibió el PDF. La copia
# se queda con los pasajes que se citan (el documento entero son 360.000 caracteres); la huella del texto entero, apuntada.
lid = 'radar-nexbridge-rid-da'
p = ruta(L[lid]['archivo'])
t = open(p, encoding='utf-8').read()
if not t.startswith('[Extracto'):
    entero = plano(t)
    trozos = []
    for pat in C['nexbridge-rid-da']:
        m = re.search(pat, entero, re.I)
        assert m, pat
        trozos.append((max(0, m.start() - 500), min(len(entero), m.end() + 500)))
    trozos.sort()
    unidos = [list(trozos[0])]
    for a, b in trozos[1:]:
        if a <= unidos[-1][1]: unidos[-1][1] = max(unidos[-1][1], b)
        else: unidos.append([a, b])
    cuerpo = '\n[…]\n'.join(entero[a:b] for a, b in unidos)
    open(p, 'w', encoding='utf-8').write(
        f'[Extracto del documento «Relevant Information Document» de NexBridge (serie DA): los pasajes que respaldan lo que se '
        f'cita, con 500 caracteres antes y después. SHA-256 del texto entero (pdftotext -layout): {L[lid]["sha256"]}]\n' + cuerpo + '\n')
    anota(lid, 'la copia es un extracto con los pasajes citados')
assert not re.search(r'\b(?:Mr|Mrs|Ms|Dr)\.? [A-Z]', open(p, encoding='utf-8').read()), 'el extracto de NexBridge no lleva nombres'

# Registro de EDINET (Touchstone, D-Square Shin-Sapporo): el PDF de hoy es byte a byte el de ayer (mismo SHA-256, el que
# también apuntó el vigía ayer y hoy). Aquí pdftotext no tiene los datos de japonés, así que la copia de hoy es el texto que se
# extrajo ayer de ese mismo PDF, ya sin nombres de personas.
PDF_EDINET = '8a30f701c088297cf12526500e2e6b6ebea539ebafbc9d70a9ba8578e85b219d'
lid = 'radar-edinet-dsquare-shinsapporo-registro'
if lid not in L:
    bajada = L.pop('radar-edinet-pdf')
    assert bajada['http'] == 200 and bajada['sha256Pdf'] == PDF_EDINET, 'el PDF de EDINET ya no es el de ayer: hay que leerlo de nuevo'
    for vj in (os.path.join(AQUI, 'vigia.json'), os.path.join(AQUI, '..', '2026-12-11-v2', 'vigia.json')):
        assert PDF_EDINET in open(vj, encoding='utf-8').read(), f'{vj}: el vigía no apuntó ese PDF'
    ayer = open(os.path.join(AYER, 'fuentes', lid + '.txt'), 'rb').read()
    assert hashlib.sha256(ayer).hexdigest() == 'f1b54d6db9314e6cc41e8c4b0178cc05dedc0787b4140cb42f75bb7625c21902'
    open(ruta(f'fuentes/{lid}.txt'), 'wb').write(ayer)
    if os.path.exists(ruta(bajada['archivo'])): os.remove(ruta(bajada['archivo']))
    L[lid] = {'url': bajada['url'], 'metodo': 'GET', 'horaUtc': bajada['horaUtc'], 'http': 200, 'archivo': f'fuentes/{lid}.txt',
              'sha256': hashlib.sha256(ayer).hexdigest(), 'sha256Pdf': PDF_EDINET,
              'nota': 'PDF público bajado hoy con curl (agente por defecto, sin sesión): su SHA-256 es el mismo que ayer y que el que '
                      'apuntó el vigía ayer y hoy. El texto es el extraído de ese mismo PDF el 09/12 con pdftotext y los datos de '
                      'japonés de poppler (hoy no están en esta máquina); nombres de personas retirados'}
for lid, l in L.items():
    assert l['http'] == 200 and l['horaUtc'].startswith('2026-12-12') and sha(ruta(l['archivo'])) == l['sha256'], lid
json.dump(dict(sorted(L.items())), open(RUTA_L, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA_L, 'a').write('\n')

# ---------------------------------------------------------------- 2 · cifras del día
# (id, patrón de antes, patrón de hoy, motivo)
CIFRAS = [
 ('bitfinex-securities-web', r'1\.073756 USDt 1 USDt', r'1\.073919 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,073919 USDt. El texto del radar no lleva esa cifra y no cambia.'),
 ('bitwise-pplus', r'\$42\.657M', r'\$42\.223M', 'Depósitos del día de la bóveda: hoy 42,223 millones de dólares (redondeado, 42,2). El texto del radar se actualiza con esa cifra.'),
 ('nexbridge-emisiones', r'Último Precio \$1\.0737 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,340,609', r'Último Precio \$1\.0737 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,345,568', 'Cifras del día de USTBL: hoy valor liquidativo total de 32.345.568 USD (mismo precio, 1,0737 USD, y mismas 30.125.142 en circulación). El texto del radar se actualiza con esa cifra.'),
 ('panthertrade-cumfu', r'104\.9444', r'104\.9566', 'Precio del día: hoy 104,9566 USD (12/12, 10:12 HKT). El texto del radar se actualiza con esa cifra.'),
 ('panthertrade-camff', r'103\.2846', r'103\.2923', 'Precio del día: hoy 103,2923 HKD (12/12, 11:58 HKT). El texto del radar se actualiza con esa cifra.'),
 ('plume-vaults', r'\$274M TVL', r'\$276\.6M TVL', 'Total depositado del día: hoy 276,6 millones de dólares en 14 bóvedas. El texto del radar se actualiza con esa cifra.'),
 ('finma-bancos', r'11\.12\.2026 / 04:30', r'12\.12\.2026 / 04:30', 'La FINMA publica la lista cada día: el PDF de hoy lleva fecha 12.12.2026 y sigue incluyendo a AMINA Bank AG, de Zug, como banco. El texto del radar se actualiza con la fecha.'),
 ('amina-fondos-monetarios', r'tokenised money market funds \(MMFs\) from leading global asset managers through AMINA.s platform, including BlackRock, Franklin Templeton, UBS, and Wisdom Tree', r'tokenised money market funds \(MMFs\) from leading asset managers through AMINA.s platform', 'AMINA ha cambiado su comunicado del 10/12: hoy ya no nombra a las gestoras (antes citaba cuatro) y dice «from leading asset managers». El texto del radar deja de nombrarlas.'),
 ('maple-web', r'non-US', r'Maple products and services may not be available in all jurisdictions', 'La portada de Maple ya no dice «non-US»: hoy avisa de que sus productos y servicios pueden no estar disponibles en todas las jurisdicciones. El texto del radar que se apoya en esta fuente (que la web sigue ofreciendo sus productos) no cambia.'),
 ('tzero-company', r'tZERO Securities, LLC', r'operator of the tZERO ATS', 'La página de la empresa ya no nombra a tZERO Securities, LLC: hoy presenta a tZERO Digital Asset Securities, LLC como su broker-dealer y operadora del ATS. El informe de FINRA (tzero-finra) sigue nombrando a tZERO Securities, LLC. El texto del radar se ajusta a las dos lecturas.'),
]
cambiadas = []
for fid, antes, ahora, motivo in CIFRAS:
    viejo = C[fid]
    if ahora in viejo and antes not in viejo:   # ya aplicado en una pasada anterior
        nuevo = viejo
        viejo = [antes if p == ahora else p for p in nuevo]
    else:
        assert antes in viejo, (fid, antes)
        nuevo = [ahora if p == antes else p for p in viejo]
        linea_v = f'    "{fid}": ' + json.dumps(viejo, ensure_ascii=False)
        linea_n = f'    "{fid}": ' + json.dumps(nuevo, ensure_ascii=False)
        assert linea_v in texto_cf, fid
        texto_cf = texto_cf.replace(linea_v, linea_n)
        C[fid] = nuevo
    cambiadas.append({'id': fid, 'motivo': motivo, 'antes': viejo, 'ahora': nuevo})
# Hoy no hay fuentes nuevas ni retiradas en plataformas que ya estaban.
fuentes_nuevas, RETIRADAS = [], {}
assert json.loads(texto_cf)['fuentes'] == C
open(CF, 'w', encoding='utf-8').write(texto_cf)

# Tres páginas que cambiaron de redacción y nombran a personas (cargos, citas): la copia que va a Git es un extracto con
# los pasajes que se citan, 200 caracteres antes y después; la huella del texto entero queda apuntada (sha256Lectura).
EXTRACTOS = {'amina-fondos-monetarios': ['Eligible clients will be able to access tokenised money market funds'],
             'maple-web': [], 'tzero-company': ['broker-dealer registered with the SEC and a member of FINRA and SIPC']}
for fid, extra in EXTRACTOS.items():
    lid = 'radar-' + fid
    p = ruta(L[lid]['archivo'])
    t = open(p, encoding='utf-8').read()
    if not t.startswith('[Extracto'):
        entero = plano(t)
        trozos = []
        for pat in C[fid] + [re.escape(x) for x in extra]:
            m = re.search(pat, entero, re.I)
            assert m, (fid, pat)
            trozos.append((max(0, m.start() - 200), min(len(entero), m.end() + 200)))
        trozos.sort()
        unidos = [list(trozos[0])]
        for a, b in trozos[1:]:
            if a <= unidos[-1][1]: unidos[-1][1] = max(unidos[-1][1], b)
            else: unidos.append([a, b])
        open(p, 'w', encoding='utf-8').write(
            f'[Extracto de {L[lid]["url"]}: los pasajes que respaldan lo que se cita, con 200 caracteres antes y después. '
            f'SHA-256 del texto entero leído: {L[lid]["sha256"]}]\n' + '\n[…]\n'.join(entero[a:b] for a, b in unidos) + '\n')
        anota(lid, 'la copia es un extracto con los pasajes citados')
json.dump(dict(sorted(L.items())), open(RUTA_L, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA_L, 'a').write('\n')

# ---------------------------------------------------------------- 3 · lecturas a mano
CIFRA_DIA = 'Cifra del día: la captura y la lectura posterior pueden dar valores distintos (cambian a lo largo del día); vale la lectura con Chromium, contrastada con las comprobaciones de hoy.'
MOTIVOS = {
 'panthertrade-cumfu': CIFRA_DIA, 'panthertrade-camff': CIFRA_DIA, 'bitfinex-securities-web': CIFRA_DIA, 'plume-vaults': CIFRA_DIA,
 'bitwise-pplus': CIFRA_DIA, 'chinaamc-fondo-usd': CIFRA_DIA, 'nexbridge-emisiones': CIFRA_DIA,
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'colb-web': 'La captura se quedó con el aviso de cookies; leída otra vez con Chromium y el texto completo (el pie legal va en los datos de la página).',
 'kucoin-anuncio-xstocks': 'La captura da la hora del anuncio en otro huso horario; leída otra vez con Chromium (hora de España).',
 'token-city-cnmv-esi': 'La captura devolvió la ficha de la CNMV con los acentos como entidades HTML; leída otra vez con Chromium.',
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16 (la copia de hoy, sin nombres de personas, dice lo mismo que la del 10/12); la extracción del texto da «no Registro 251» en lugar de «nº Registro 251» (el símbolo º sale como «o»). Solo lectura: la ficha de Cartagena 16 y la de Hausera no se tocan.',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF (faltan los datos de idioma de poppler). El PDF se bajó hoy con curl y es byte a byte el de ayer (mismo SHA-256); la copia es el texto extraído de ese mismo PDF el 09/12, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'shard-web': 'La captura se quedó con la página a medio pintar; el servidor sí envía la página entera, y se lee su HTML con curl, sin sesión.',
 'mesh-sobre': 'El servidor de Mesh responde a ratos con un error 502 a la captura; leída con Chromium (lector estándar), que hoy recibió la página (200).',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'reality-web': 'El contador de activos tokenizados de la portada a veces no carga («--») en la captura; vale la lectura con Chromium. La copia va sin el nombre de una directiva de otra empresa.',
 'token-city-cnmv-erir': 'La captura devolvió la página de la CNMV sin el listado de emisiones; leída otra vez con Chromium, dice lo mismo que ayer.',
 'finma-bancos': 'La FINMA publica la lista cada día con su fecha; la captura se hizo con la comprobación de ayer. Leído hoy el PDF del 12.12.2026.',
 'amina-fondos-monetarios': 'El comunicado cambió de redacción (ya no nombra a las gestoras); leído hoy con Chromium y contrastado con la comprobación de hoy.',
 'maple-web': 'La portada cambió de redacción (ya no dice «non-US»); leída hoy con Chromium y contrastada con la comprobación de hoy.',
 'tzero-company': 'La página de la empresa cambió de redacción (ya no nombra a tZERO Securities, LLC); leída hoy con Chromium y contrastada con la comprobación de hoy.',
 'nexbridge-rid-da': 'La captura automática no recibió el PDF (la respuesta no era un PDF) y curl recibió un 403; leído con el lector estándar (Chromium, sin sesión), el PDF se lee entero. La copia guarda los pasajes citados.',
}
SIN_PATRONES = {'hausera-c16-emision': 'El patrón «Ursus-3 Capital AV, S\\.A \\(nº Registro 251\\)» no casa solo porque el visor extrae «nº» como «no»; el literal de la copia es «Ursus-3 Capital AV, S.A (no Registro 251)».'}
EXTRA = {'hausera-c16-emision': ['no es considerado un folleto informativo', 'Entidad Responsable Inscripción y Registro (ERIR) Ursus-3 Capital AV, S.A (no Registro 251']}
manuales = {}
for fid, motivo in MOTIVOS.items():
    l = L['radar-' + fid]
    copia = plano(open(ruta(l['archivo']), encoding='utf-8').read())
    literales = []
    for pat in C[fid]:
        m = re.search(pat, copia, re.I)
        if m: literales.append(m.group(0))
        else: assert fid in SIN_PATRONES, (fid, pat)
    literales += EXTRA.get(fid, [])
    nota = l['nota']
    if 'regafi' in fid: metodo = 'API pública de REGAFI (prd-banque-passeports-sortants), leída con curl (agente por defecto)'
    elif 'PDF' in nota and 'curl' in nota: metodo = 'PDF público bajado con curl (agente por defecto, sin sesión) y pasado a texto con pdftotext'
    elif 'PDF' in nota: metodo = 'PDF público leído con el lector estándar (acceso/leer.mjs: Chromium, sin sesión) y pasado a texto con pdftotext'
    elif 'curl' in nota: metodo = 'HTML público leído con curl (agente por defecto, sin sesión); la copia es su texto, sin etiquetas'
    else: metodo = 'Página leída con Chromium (lector estándar acceso/leer.mjs, sin sesión)'
    if 'nombres de personas retirados' in nota: metodo += '; nombres de personas retirados'
    if 'extracto' in nota: metodo += '; la copia es un extracto con los pasajes citados'
    metodo += f"; copia en {l['archivo']} (SHA-256 {l['sha256']}, {l['horaUtc']})"
    e = {'motivo': motivo, 'metodo': metodo, 'url': l['url'],
         'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}, 'literales': literales}
    if fid in SIN_PATRONES: e['sinPatrones'] = SIN_PATRONES[fid]
    manuales[fid] = e
assert set(L) == {'radar-' + f for f in MOTIVOS}, set(L) ^ {'radar-' + f for f in MOTIVOS}

# ---------------------------------------------------------------- 4 · textos del radar que cambian (con su inglés)
EN = json.load(open(os.path.join(APP, '..', 'rwadar-editorial-source', 'plataformas', 'textos-en.json'), encoding='utf-8'))['textos']
textos_en = {}


def cambia(slug, campo, pares):
    """pares: [(antes, ahora, antes en inglés, ahora en inglés)]: la misma sustitución en el texto y en su inglés publicado."""
    d = json.loads(json.dumps(plat[slug][campo]))
    es0 = d['detalle']
    en = EN[es0]
    for antes, ahora, antes_en, ahora_en in pares:
        assert antes in d['detalle'] and antes_en in en, (slug, antes)
        d['detalle'] = d['detalle'].replace(antes, ahora)
        en = en.replace(antes_en, ahora_en)
    textos_en[d['detalle']] = en
    return d


plume_hoy, plume_ayer = (open(p, encoding='utf-8').read().count('Vault APY') for p in
                         (ruta('fuentes/radar-plume-vaults.txt'), os.path.join(AYER, 'fuentes', 'radar-plume-vaults.txt')))
assert plume_hoy == plume_ayer, f'Plume: ya no son las mismas bóvedas ({plume_ayer} → {plume_hoy})'
P = {
 'bitwise-onchain': {'estadoOperativo': cambia('bitwise-onchain', 'estadoOperativo', [
     ('42,7 millones de dólares el 11/12/2026', '42,2 millones de dólares el 12/12/2026', '42.7 million dollars on 11/12/2026', '42.2 million dollars on 12/12/2026')])},
 'nexbridge': {'estadoOperativo': cambia('nexbridge', 'estadoOperativo', [
     ('valor liquidativo total de 32.340.609 USD', 'valor liquidativo total de 32.345.568 USD',
      'a total net asset value of USD 32,340,609', 'a total net asset value of USD 32,345,568')])},
 'panthertrade': {'estadoOperativo': cambia('panthertrade', 'estadoOperativo', [
     ('Su web daba el 11/12/2026 precio para CUMFU/USD (104,9444 USD) y CAMFF/HKD (103,2846 HKD)', 'Su web daba el 12/12/2026 precio para CUMFU/USD (104,9566 USD) y CAMFF/HKD (103,2923 HKD)',
      'On 11/12/2026 its website showed prices for CUMFU/USD (USD 104.9444) and CAMFF/HKD (HKD 103.2846)', 'On 12/12/2026 its website showed prices for CUMFU/USD (USD 104.9566) and CAMFF/HKD (HKD 103.2923)')])},
 'plume': {'estadoOperativo': cambia('plume', 'estadoOperativo', [
     ('274 millones de dólares depositados el 11/12/2026', '276,6 millones de dólares depositados el 12/12/2026',
      '274 million dollars deposited on 11/12/2026', '276.6 million dollars deposited on 12/12/2026')])},
 'amina-bank': {
   'estadoOperativo': cambia('amina-bank', 'estadoOperativo', [
     ('fondos monetarios tokenizados de BlackRock, Franklin Templeton, UBS y WisdomTree;', 'fondos monetarios tokenizados de grandes gestoras de activos (el comunicado, leído el 12/12/2026, no las nombra);',
      'tokenised money market funds from BlackRock, Franklin Templeton, UBS and WisdomTree;', 'tokenised money market funds from leading asset managers (the press release, read on 12/12/2026, does not name them);')]),
   'licenciaRegistro': cambia('amina-bank', 'licenciaRegistro', [
     ('(PDF con fecha 11/12/2026)', '(PDF con fecha 12/12/2026)', '(PDF dated 11/12/2026)', '(PDF dated 12/12/2026)')])},
 'tzero': {'licenciaRegistro': cambia('tzero', 'licenciaRegistro', [
     ('figura en FINRA como broker-dealer y opera ATS; otras funciones', 'figura en FINRA como broker-dealer con actividad de sistemas alternativos de negociación (ATS); la web de tZERO presenta hoy a tZERO Digital Asset Securities, LLC como su broker-dealer y operadora del ATS. Otras funciones',
      'is listed by FINRA as a broker-dealer and operates an ATS; other functions', 'is listed by FINRA as a broker-dealer whose business includes operating alternative trading systems (ATS); tZERO’s website now presents tZERO Digital Asset Securities, LLC as its broker-dealer and the operator of the ATS. Other functions')])},
}
for slug, c in P.items():
    for k, v in c.items():
        for x in (v if isinstance(v, list) else [v]):
            assert x['detalle'] in textos_en or x['detalle'] in EN, (slug, k)
            assert all(f in C for f in x['fuentes']), (slug, k)

salida = {
 'fecha': '2026-12-12', 'etiqueta': '2026-12-12',
 'nota': 'Comprobación del radar entero el 12/12/2026, para re-fechar sus fuentes y sus plataformas al entrar plataformas nuevas con fuentes de hoy. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
 'fuentes': {}, 'comprobacionesCambiadas': cambiadas, 'verificacionesManuales': manuales,
 'sustituciones': {}, 'fuentesNuevas': fuentes_nuevas, 'retiradas': RETIRADAS, 'plataformas': P, 'textosEn': textos_en,
}
json.dump(salida, open(os.path.join(AQUI, 'cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-radar.json'), 'a').write('\n')
print(len(cambiadas), 'comprobaciones cambiadas;', len(manuales), 'lecturas a mano;', len(fuentes_nuevas), 'fuentes nuevas;', len(P), 'plataformas')
for slug, c in P.items():
    for k, v in c.items():
        for x in (v if isinstance(v, list) else [v]): print(' ', slug, '·', k, '·', x['detalle'][:150])
