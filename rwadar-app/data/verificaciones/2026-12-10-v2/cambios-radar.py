# Entrega 2026-12-10 · el radar se comprueba entero hoy (entran cuatro plataformas). Este guion, a partir del de la
# 2026-12-09.3:
#   1. deja listas las copias de las lecturas a mano de hoy (fuentes/radar-*.txt, lecturas-radar-2026-12-10.json): quita los
#      nombres de personas como en la copia de ayer, deja el folleto de NexBridge en los pasajes que se citan y pone el texto
#      del registro de EDINET (mismo PDF que ayer, byte a byte);
#   2. pone al día las comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json);
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano, las dos fichas de la BaFin que pasan a respaldar la
#      licencia de Cashlink y de Tangany (fuentes nuevas) y los textos del radar que cambian, con su inglés.
#   python3 rwadar-app/data/verificaciones/2026-12-10-v2/cambios-radar.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
AYER = os.path.join(AQUI, '..', '2026-12-09.3-v2')
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
RUTA_L = os.path.join(AQUI, 'fuentes', 'lecturas-radar-2026-12-10.json')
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

# Folleto de NexBridge (RID de la serie DA): la captura automática no recibió el PDF; se bajó con curl. La copia se queda con
# los pasajes que se citan (el documento entero son 360.000 caracteres); la huella del texto entero y la del PDF, apuntadas.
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
        f'cita, con 500 caracteres antes y después. SHA-256 del texto entero (pdftotext): {L[lid]["sha256"]}; del PDF: '
        f'{L[lid]["sha256Pdf"]}]\n' + cuerpo + '\n')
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
    for vj in (os.path.join(AQUI, 'vigia.json'), os.path.join(AQUI, '..', '2026-12-09-v2', 'vigia.json')):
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
    assert l['http'] == 200 and l['horaUtc'].startswith('2026-12-10') and sha(ruta(l['archivo'])) == l['sha256'], lid
json.dump(dict(sorted(L.items())), open(RUTA_L, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA_L, 'a').write('\n')

# ---------------------------------------------------------------- 2 · cifras del día
# (id, patrón de antes, patrón de hoy, motivo)
CIFRAS = [
 ('bitfinex-securities-web', r'1\.073256 USDt 1 USDt', r'1\.073421 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,073421 USDt. El texto del radar no lleva esa cifra y no cambia.'),
 ('bitwise-pplus', r'\$36\.964M', r'\$41\.921M', 'Depósitos del día de la bóveda: hoy 41,921 millones de dólares (redondeado, 41,9). El texto del radar se actualiza con esa cifra.'),
 ('chinaamc-fondo-usd', r'Class F USD USD 09-12-2026 104\.9342', r'Class F USD USD 10-12-2026 104\.9450', 'Valor liquidativo del día de la clase F en dólares: hoy 104,9450 USD (10/12/2026). El texto del radar se actualiza con esa cifra.'),
 ('nexbridge-emisiones', r'Último Precio \$1\.0733 Oferta Circulante 30,125,140 Valor Neto del Activo \$32,325,599', r'Último Precio \$1\.0736 Oferta Circulante 30,125,140 Valor Neto del Activo \$32,330,512', 'Cifras del día de USTBL: hoy último precio de 1,0736 USD y valor neto del activo de 32.330.512 USD (misma oferta circulante). El texto del radar se actualiza con esas cifras.'),
 ('panthertrade-cumfu', r'104\.9331', r'104\.9348', 'Precio del día: hoy 104,9348 USD (10/12, 08:10 HKT). El texto del radar se actualiza con esa cifra.'),
 ('panthertrade-camff', r'103\.2765', r'103\.2778', 'Precio del día: hoy 103,2778 HKD (09/12, 17:01 HKT, el último que da la web). El texto del radar se actualiza con esa cifra.'),
 ('plume-vaults', r'\$268\.3M TVL', r'\$270\.2M TVL', 'Total depositado del día: hoy 270,2 millones de dólares en 14 bóvedas. El texto del radar se actualiza con esa cifra.'),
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
# Las fuentes nuevas de plataformas que ya estaban (las dos fichas de la BaFin): una línea por fuente, al final.
NUEVAS = [
 {'slug': 'cashlink', 'lectura': 'bafin-cashlink',
  'fuente': {'id': 'bafin-cashlink', 'tipo': 'regulador', 'titulo': 'BaFin · Base de datos de empresas · CASHLINK Technologies GmbH',
             'url': 'https://portal.mvp.bafin.de/database/InstInfo/institutDetails.do?cmd=loadInstitutAction&institutId=160302'},
  'comprobaciones': ['CASHLINK Technologies GmbH', 'Bafin-ID: 10160302', r'Kryptowertpapierregisterführung \(§ 1 Abs\. 1a Satz 2 Nr\. 8 KWG\) 26\.06\.2024',
                     r'qualifiziertes Kryptoverwahrgeschäft \(§ 1 Abs\. 1a Satz 2 Nr\. 6 KWG\) 30\.12\.2024']},
 {'slug': 'tangany', 'lectura': 'bafin-tangany',
  'fuente': {'id': 'bafin-tangany', 'tipo': 'regulador', 'titulo': 'BaFin · Base de datos de empresas · Tangany GmbH',
             'url': 'https://portal.mvp.bafin.de/database/InstInfo/institutDetails.do?cmd=loadInstitutAction&institutId=157349'},
  'comprobaciones': ['Tangany GmbH', 'Bafin-ID: 50085612', r'qualifiziertes Kryptoverwahrgeschäft \(§ 1 Abs\. 1a Satz 2 Nr\. 6 KWG\) 30\.12\.2024',
                     r'Verwahrung und Verwaltung von Kryptowerten für Kunden \(Art\. 59 Abs\. 1a i\.V\.m\. Art\. 3 Abs\. 1 Nr\. 16 a MiCA-R\) 08\.08\.2025',
                     r'Erbringung von Transferdienstleistungen für Kryptowerte für Kunden \(Art\. 59 Abs\. 1a i\.V\.m\. Art\. 3 Abs\. 1 Nr\. 16 j MiCA-R\) 08\.08\.2025']},
]
LP = {x['id']: x for x in json.load(open(os.path.join(AQUI, 'grupos', 'plataformas', 'fuentes', 'lecturas-plataformas.json'), encoding='utf-8'))['lecturas']}
fuentes_nuevas, lineas = [], []
for n in NUEVAS:
    l = LP[n['lectura']]
    archivo = 'grupos/plataformas/' + l['archivo']
    assert l['url'] == n['fuente']['url'] and l['http'] == 200 and sha(ruta(archivo)) == l['sha256'], n['lectura']
    copia = plano(open(ruta(archivo), encoding='utf-8').read())
    for pat in n['comprobaciones']:
        assert re.search(pat, copia, re.I), (n['lectura'], pat)
    fid = n['fuente']['id']
    if fid in C: assert C[fid] == n['comprobaciones'], fid
    else:
        lineas.append(f'    {json.dumps(fid, ensure_ascii=False)}: {json.dumps(n["comprobaciones"], ensure_ascii=False)}')
        C[fid] = n['comprobaciones']
    fuentes_nuevas.append({'plataforma': n['slug'], 'fuente': n['fuente'], 'comprobaciones': n['comprobaciones'],
                           'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': archivo, 'sha256': l['sha256']}})
if lineas:
    fin = texto_cf.rstrip().rfind('\n  }')
    texto_cf = texto_cf[:fin].rstrip() + ',\n' + ',\n'.join(lineas) + texto_cf[fin:]
assert json.loads(texto_cf)['fuentes'] == C
open(CF, 'w', encoding='utf-8').write(texto_cf)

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
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16 (la copia de hoy, sin nombres de personas, dice lo mismo que la del 09/12); la extracción del texto da «no Registro 251» en lugar de «nº Registro 251» (el símbolo º sale como «o»). Solo lectura: la ficha de Cartagena 16 y la de Hausera no se tocan.',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF (faltan los datos de idioma de poppler). El PDF se bajó hoy con curl y es byte a byte el de ayer (mismo SHA-256); la copia es el texto extraído de ese mismo PDF el 09/12, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'shard-web': 'La captura se quedó con la página a medio pintar; el servidor sí envía la página entera, y se lee su HTML con curl, sin sesión.',
 'nexbridge-rid-da': 'La captura automática no recibió el PDF (la respuesta no era un PDF); bajado otra vez con curl, sin sesión, el PDF se lee entero. La copia guarda los pasajes citados.',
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
    elif 'PDF' in nota: metodo = 'PDF público bajado con curl (agente por defecto, sin sesión) y pasado a texto con pdftotext'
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
     ('37,0 millones de dólares el 09/12/2026', '41,9 millones de dólares el 10/12/2026', '37.0 million dollars on 09/12/2026', '41.9 million dollars on 10/12/2026')])},
 'chinaamc-hk': {'estadoOperativo': cambia('chinaamc-hk', 'estadoOperativo', [
     ('104,9342 USD el 09/12/2026', '104,9450 USD el 10/12/2026', 'USD 104.9342 on 09/12/2026', 'USD 104.9450 on 10/12/2026')])},
 'nexbridge': {'estadoOperativo': cambia('nexbridge', 'estadoOperativo', [
     ('valor liquidativo total de 32.325.599 USD y último precio de 1,0733 USD', 'valor liquidativo total de 32.330.512 USD y último precio de 1,0736 USD',
      'a total net asset value of USD 32,325,599 and a last price of USD 1.0733', 'a total net asset value of USD 32,330,512 and a last price of USD 1.0736')])},
 'panthertrade': {'estadoOperativo': cambia('panthertrade', 'estadoOperativo', [
     ('Su web daba el 09/12/2026 precio para CUMFU/USD (104,9331 USD) y CAMFF/HKD (103,2765 HKD)', 'Su web daba el 10/12/2026 precio para CUMFU/USD (104,9348 USD) y CAMFF/HKD (103,2778 HKD)',
      'On 09/12/2026 its website showed prices for CUMFU/USD (USD 104.9331) and CAMFF/HKD (HKD 103.2765)', 'On 10/12/2026 its website showed prices for CUMFU/USD (USD 104.9348) and CAMFF/HKD (HKD 103.2778)')])},
 'plume': {'estadoOperativo': cambia('plume', 'estadoOperativo', [
     ('268,3 millones de dólares depositados el 09/12/2026', '270,2 millones de dólares depositados el 10/12/2026',
      '268.3 million dollars deposited on 09/12/2026', '270.2 million dollars deposited on 10/12/2026')])},
}
# Cashlink y Tangany: su licencia se comprobó hoy en la base de datos de la BaFin (datos al 09/12/2026). El bloque de
# licencia pasa de «no verificable» a «confirmada por el regulador», con la ficha de la BaFin como fuente nueva.
for slug, imprint in (('cashlink', 'cashlink-imprint'), ('tangany', 'tangany-imprint')):
    assert plat[slug]['licenciaRegistro']['estado'] == 'no_verificable' and imprint in plat[slug]['licenciaRegistro']['fuentes']
P['cashlink'] = {'licenciaRegistro': {'estado': 'confirmada_regulador',
    'detalle': 'La base de datos de la BaFin inscribe a CASHLINK Technologies GmbH (BaFin-ID 10160302) como entidad de servicios financieros con permiso para llevar un registro de criptovalores (desde el 26/06/2024) y para la custodia cualificada de criptoactivos (desde el 30/12/2024). Datos de la BaFin al 09/12/2026.',
    'fuentes': ['bafin-cashlink', 'cashlink-imprint']}}
textos_en[P['cashlink']['licenciaRegistro']['detalle']] = 'BaFin’s database lists CASHLINK Technologies GmbH (BaFin-ID 10160302) as a financial services institution with permission to keep a crypto securities register (since 26/06/2024) and for qualified crypto custody (since 30/12/2024). BaFin data as of 09/12/2026.'
P['tangany'] = {'licenciaRegistro': {'estado': 'confirmada_regulador',
    'detalle': 'La base de datos de la BaFin inscribe a Tangany GmbH (BaFin-ID 50085612) como entidad de servicios financieros con permiso para la custodia cualificada de criptoactivos (desde el 30/12/2024) y, desde el 08/08/2025, para custodiar y transferir criptoactivos de clientes bajo el reglamento MiCA. Datos de la BaFin al 09/12/2026.',
    'fuentes': ['bafin-tangany', 'tangany-imprint']}}
textos_en[P['tangany']['licenciaRegistro']['detalle']] = 'BaFin’s database lists Tangany GmbH (BaFin-ID 50085612) as a financial services institution with permission for qualified crypto custody (since 30/12/2024) and, since 08/08/2025, to hold and transfer clients’ crypto-assets under the MiCA regulation. BaFin data as of 09/12/2026.'
for n in NUEVAS:
    copia = plano(open(ruta('grupos/plataformas/' + LP[n['lectura']]['archivo']), encoding='utf-8').read())
    assert 'Stand der Daten: 09.12.2026' in copia, n['lectura']

salida = {
 'fecha': '2026-12-10', 'etiqueta': '2026-12-10',
 'nota': 'Comprobación del radar entero el 10/12/2026, para re-fechar sus fuentes y sus plataformas al entrar GORO, GOIDR, BOOSTRY y KAIO con fuentes de hoy. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
 'fuentes': {}, 'comprobacionesCambiadas': cambiadas, 'verificacionesManuales': manuales,
 'sustituciones': {}, 'fuentesNuevas': fuentes_nuevas, 'retiradas': {}, 'plataformas': P, 'textosEn': textos_en,
}
json.dump(salida, open(os.path.join(AQUI, 'cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-radar.json'), 'a').write('\n')
print(len(cambiadas), 'comprobaciones cambiadas;', len(manuales), 'lecturas a mano;', len(fuentes_nuevas), 'fuentes nuevas;', len(P), 'plataformas')
for slug, c in P.items():
    for k, v in c.items(): print(' ', slug, '·', k, '·', v['detalle'][:150])
