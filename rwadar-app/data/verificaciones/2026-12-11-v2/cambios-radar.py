# Entrega 2026-12-11 · el radar se comprueba entero hoy. Este guion, a partir del de la 2026-12-10:
#   1. deja listas las copias de las lecturas a mano de hoy (fuentes/radar-*.txt, lecturas-radar-2026-12-11.json): quita los
#      nombres de personas como en la copia de ayer, deja el folleto de NexBridge en los pasajes que se citan y pone el texto
#      del registro de EDINET (mismo PDF que ayer, byte a byte);
#   2. pone al día las comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json);
#   3. escribe cambios-radar.json: cifras del día, lecturas a mano y los textos del radar que cambian, con su inglés;
#   4. lo que trae la investigación del día para plataformas que ya estaban (grupos/plataformas/propuestas.json, «cambiosRadar»):
#      Bit2Me STX pasa a «confirmada por el regulador» (CNMV y lista DLT de la ESMA, fuentes nuevas) y Securitize amplía el
#      detalle de su licencia con la filial española (misma lista de la ESMA);
#   5. dos páginas que hoy ya no dicen lo que respaldaban: Reality (su portada ya no nombra a la sociedad emisora ni su
#      licencia) y Zamanat (retiró de su web el anuncio de su fondo: la fuente sale y entran su portada y sus preguntas
#      frecuentes de hoy). Sus textos del radar se reescriben con lo que sí se lee hoy.
#   python3 rwadar-app/data/verificaciones/2026-12-11-v2/cambios-radar.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
AYER = os.path.join(AQUI, '..', '2026-12-10-v2')
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
RUTA_L = os.path.join(AQUI, 'fuentes', 'lecturas-radar-2026-12-11.json')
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
    for vj in (os.path.join(AQUI, 'vigia.json'), os.path.join(AQUI, '..', '2026-12-10-v2', 'vigia.json')):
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
    assert l['http'] == 200 and l['horaUtc'].startswith('2026-12-11') and sha(ruta(l['archivo'])) == l['sha256'], lid
json.dump(dict(sorted(L.items())), open(RUTA_L, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA_L, 'a').write('\n')

# ---------------------------------------------------------------- 2 · cifras del día
# (id, patrón de antes, patrón de hoy, motivo)
CIFRAS = [
 ('bitfinex-securities-web', r'1\.073421 USDt 1 USDt', r'1\.073756 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,073756 USDt. El texto del radar no lleva esa cifra y no cambia.'),
 ('bitwise-pplus', r'\$41\.921M', r'\$42\.657M', 'Depósitos del día de la bóveda: hoy 42,657 millones de dólares (redondeado, 42,7). El texto del radar se actualiza con esa cifra.'),
 ('chinaamc-fondo-usd', r'Class F USD USD 10-12-2026 104\.9450', r'Class F USD USD 11-12-2026 104\.9560', 'Valor liquidativo del día de la clase F en dólares: hoy 104,9560 USD (11/12/2026). El texto del radar se actualiza con esa cifra.'),
 ('nexbridge-emisiones', r'Último Precio \$1\.0736 Oferta Circulante 30,125,140 Valor Neto del Activo \$32,330,512', r'Último Precio \$1\.0737 Oferta Circulante 30,125,142 Valor Neto del Activo \$32,340,609', 'Cifras del día de USTBL: hoy último precio de 1,0737 USD, 30.125.142 en circulación (dos más que ayer) y valor neto del activo de 32.340.609 USD. El texto del radar se actualiza con esas cifras.'),
 ('panthertrade-cumfu', r'104\.9348', r'104\.9444', 'Precio del día: hoy 104,9444 USD (10/12, 18:18 HKT, el último que da la web). El texto del radar se actualiza con esa cifra.'),
 ('panthertrade-camff', r'103\.2778', r'103\.2846', 'Precio del día: hoy 103,2846 HKD (11/12, 07:41 HKT). El texto del radar se actualiza con esa cifra.'),
 ('plume-vaults', r'\$270\.2M TVL', r'\$274M TVL', 'Total depositado del día: hoy 274 millones de dólares (la web lo da sin decimales) en 14 bóvedas. El texto del radar se actualiza con esa cifra.'),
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
# Reality: su portada ya no nombra a la sociedad emisora ni su licencia (cuatro lecturas de hoy, entre las 09:0x y las 09:24
# UTC, y el HTML que sirve a curl): salen esas dos comprobaciones; las demás siguen casando.
REALITY_FUERA = [r'BG El Salvador, S\.A\. de C\.V\.', r'Article 19 of El Salvador.s Digital Asset Issuance Law as a Category I']
viejo = C['reality-web']
if all(x in viejo for x in REALITY_FUERA):
    nuevo = [x for x in viejo if x not in REALITY_FUERA]
    linea_v = '    "reality-web": ' + json.dumps(viejo, ensure_ascii=False)
    assert linea_v in texto_cf
    texto_cf = texto_cf.replace(linea_v, '    "reality-web": ' + json.dumps(nuevo, ensure_ascii=False))
    C['reality-web'] = nuevo
else:
    assert not any(x in viejo for x in REALITY_FUERA)
    nuevo = viejo
    pos = 4   # iban la quinta y la sexta
    viejo = nuevo[:pos] + REALITY_FUERA + nuevo[pos:]
assert len(nuevo) == 7 and len(viejo) == 9
copia_reality = plano(open(ruta('fuentes/radar-reality-web.txt'), encoding='utf-8').read())
assert 'Salvador' not in copia_reality and all(re.search(x, copia_reality, re.I) for x in nuevo)
cambiadas.append({'id': 'reality-web', 'motivo': 'La portada de Reality ya no nombra el 11/12/2026 a la sociedad emisora (BG El Salvador, S.A. de C.V.) ni su licencia del artículo 19 de la ley salvadoreña: salen esas dos comprobaciones y el texto del radar deja de darlo como algo que dice su web hoy.', 'antes': viejo, 'ahora': nuevo})

# Fuentes nuevas de plataformas que ya estaban.
#   · Bit2Me STX y Securitize: las trae la investigación del día (grupos/plataformas/propuestas.json, «cambiosRadar»). La
#     lista de la ESMA vale para las dos: se declara una vez (con Bit2Me STX) y junta las comprobaciones de ambas.
#   · Zamanat: su portada y sus preguntas frecuentes de hoy, en lugar del anuncio retirado.
PROP = json.load(open(os.path.join(AQUI, 'grupos', 'plataformas', 'propuestas.json'), encoding='utf-8'))
assert PROP['fecha'] == '2026-12-11'
CRP = {c['slug']: c for c in PROP['cambiosRadar']}
assert sorted(CRP) == ['bit2me-stx', 'securitize'] and all(c['campo'] == 'licenciaRegistro' for c in CRP.values())
LP = json.load(open(os.path.join(AQUI, 'grupos', 'plataformas', 'fuentes', 'lecturas-2026-12-11.json'), encoding='utf-8'))
LN = json.load(open(os.path.join(AQUI, 'fuentes', 'lecturas-radar-nuevas.json'), encoding='utf-8'))
NUEVAS = []
for slug in ('bit2me-stx', 'securitize'):
    c = CRP[slug]
    for f in c['fuentesNuevas']:
        ya = next((n for n in NUEVAS if n['fuente']['id'] == f['id']), None)
        if ya:
            assert {k: f[k] for k in ('id', 'tipo', 'titulo', 'url')} == ya['fuente'], f['id']
            ya['comprobaciones'] += [x for x in c['comprobaciones'][f['id']] if x not in ya['comprobaciones']]
            ya['tambien'] = slug
            continue
        assert f['primaria'] is True and f['consultadaEl'] == '2026-12-11'
        l = LP[f['id']]
        NUEVAS.append({'slug': slug, 'fuente': {k: f[k] for k in ('id', 'tipo', 'titulo', 'url')}, 'comprobaciones': list(c['comprobaciones'][f['id']]),
                       'l': l, 'archivo': 'grupos/plataformas/' + l['archivo']})
ZAMANAT_NUEVAS = [
 ({'id': 'zamanat-web', 'tipo': 'empresa', 'titulo': 'Zamanat · Portada (qué hace y para quién)', 'url': 'https://www.zamanathq.com/'},
  ['single accountable partner for Shariah-aligned tokenized investment products',
   'coordinating sourcing, regulation, technology, and distribution',
   'Built for operators, asset owners, and ecosystem partners',
   'regulatory pathway across DIFC, ADGM, and other jurisdictions',
   'This website does not constitute an offer to sell or solicitation to buy securities']),
 ({'id': 'zamanat-preguntas', 'tipo': 'empresa', 'titulo': 'Zamanat · Preguntas frecuentes', 'url': 'https://www.zamanathq.com/faq'},
  ['Zamanat is the Shariah-aligned orchestrator for tokenized investment products',
   'How is Zamanat different from a tokenization platform',
   'This website does not constitute an offer to sell or solicitation to buy securities']),
]
for f, comp in ZAMANAT_NUEVAS:
    l = LN[f['id']]
    NUEVAS.append({'slug': 'zamanat', 'fuente': f, 'comprobaciones': comp, 'l': l, 'archivo': l['archivo']})
fuentes_nuevas, lineas = [], []
for n in NUEVAS:
    l, archivo = n['l'], n['archivo']
    assert l['url'] == n['fuente']['url'] and l['http'] == 200 and l['horaUtc'].startswith('2026-12-11') and sha(ruta(archivo)) == l['sha256'], n['fuente']['id']
    copia = plano(open(ruta(archivo), encoding='utf-8').read())
    for pat in n['comprobaciones']:
        assert re.search(pat, copia, re.I), (n['fuente']['id'], pat)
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
# Zamanat: el anuncio de su fondo ya no está en su web (404 a la captura y a Chromium; no figura en su lista de noticias ni
# en su mapa del sitio). La fuente sale del radar; su línea de comprobaciones se conserva, como en las retiradas anteriores.
LNV = json.load(open(os.path.join(AQUI, 'fuentes', 'lecturas-radar-no-validas.json'), encoding='utf-8'))
z404 = LNV['radar-zamanat-fondo-404']
assert z404['http'] == 404 and z404['horaUtc'].startswith('2026-12-11')
RETIRADAS = {'zamanat-fondo': {'motivo': 'El anuncio del fondo Zamanat Fund CEIC (https://www.zamanathq.com/zamanat-news/zamanat-fund-launch), leído el 04/12/2026 y comprobado hasta el 10/12/2026, responde hoy 404 («Page Not Found») a la captura y a Chromium sin sesión, y ya no figura en la lista de noticias de Zamanat ni en su mapa del sitio; ninguna página de su web nombra hoy el fondo. No hay nada que eludir: la empresa lo retiró. La fuente sale del radar y los textos de Zamanat pasan a apoyarse en su portada y en sus preguntas frecuentes de hoy.',
                                'lectura': {'http': 404, 'horaUtc': z404['horaUtc'], 'archivo': z404['archivo'], 'sha256': z404['sha256']}}}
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
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16 (la copia de hoy, sin nombres de personas, dice lo mismo que la del 10/12); la extracción del texto da «no Registro 251» en lugar de «nº Registro 251» (el símbolo º sale como «o»). Solo lectura: la ficha de Cartagena 16 y la de Hausera no se tocan.',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrae el texto japonés del PDF (faltan los datos de idioma de poppler). El PDF se bajó hoy con curl y es byte a byte el de ayer (mismo SHA-256); la copia es el texto extraído de ese mismo PDF el 09/12, sin nombres de personas.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'shard-web': 'La captura se quedó con la página a medio pintar; el servidor sí envía la página entera, y se lee su HTML con curl, sin sesión.',
 'mesh-sobre': 'La captura y dos lecturas (09:19 y 09:23 UTC) recibieron un error 502 del servidor de Mesh; entre medias, a las 09:22 UTC, la página respondió 200 y se leyó con Chromium (misma página, byte a byte, que el 08/12).',
 'goidr-preguntas': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'reality-web': 'La portada ya no nombra a la sociedad emisora ni su licencia (esas dos comprobaciones salen hoy) y el contador de activos tokenizados a veces no carga («--»); vale la lectura con Chromium de las 09:21 UTC, que sí lo trae.',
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
     ('41,9 millones de dólares el 10/12/2026', '42,7 millones de dólares el 11/12/2026', '41.9 million dollars on 10/12/2026', '42.7 million dollars on 11/12/2026')])},
 'chinaamc-hk': {'estadoOperativo': cambia('chinaamc-hk', 'estadoOperativo', [
     ('104,9450 USD el 10/12/2026', '104,9560 USD el 11/12/2026', 'USD 104.9450 on 10/12/2026', 'USD 104.9560 on 11/12/2026')])},
 'nexbridge': {'estadoOperativo': cambia('nexbridge', 'estadoOperativo', [
     ('30.125.140 en circulación, valor liquidativo total de 32.330.512 USD y último precio de 1,0736 USD', '30.125.142 en circulación, valor liquidativo total de 32.340.609 USD y último precio de 1,0737 USD',
      '30,125,140 in circulation, a total net asset value of USD 32,330,512 and a last price of USD 1.0736', '30,125,142 in circulation, a total net asset value of USD 32,340,609 and a last price of USD 1.0737')])},
 'panthertrade': {'estadoOperativo': cambia('panthertrade', 'estadoOperativo', [
     ('Su web daba el 10/12/2026 precio para CUMFU/USD (104,9348 USD) y CAMFF/HKD (103,2778 HKD)', 'Su web daba el 11/12/2026 precio para CUMFU/USD (104,9444 USD) y CAMFF/HKD (103,2846 HKD)',
      'On 10/12/2026 its website showed prices for CUMFU/USD (USD 104.9348) and CAMFF/HKD (HKD 103.2778)', 'On 11/12/2026 its website showed prices for CUMFU/USD (USD 104.9444) and CAMFF/HKD (HKD 103.2846)')])},
 'plume': {'estadoOperativo': cambia('plume', 'estadoOperativo', [
     ('270,2 millones de dólares depositados el 10/12/2026', '274 millones de dólares depositados el 11/12/2026',
      '270.2 million dollars deposited on 10/12/2026', '274 million dollars deposited on 11/12/2026')])},
}

# ---------------------------------------------------------------- 5 · lo que trae la investigación del día (cambiosRadar)
# Bit2Me STX: la CNMV la inscribe como agencia de valores n.º 343 y la lista de la ESMA le da el permiso DLT: «no verificable»
# → «confirmada por el regulador». Securitize: mismo estado, con la filial española en el detalle. Tal como los propone el
# investigador (decisión de la coordinación del 11/12/2026); la alerta «lanzamiento» de Bit2Me STX sigue igual.
for slug in ('bit2me-stx', 'securitize'):
    c = CRP[slug]
    assert plat[slug]['licenciaRegistro']['estado'] == c['antes']['estado'] and plat[slug]['licenciaRegistro']['detalle'] == c['antes']['detalle'], slug
    P[slug] = {'licenciaRegistro': {'estado': c['ahora']['estado'], 'detalle': c['ahora']['detalle'], 'fuentes': list(c['ahora']['fuentes'])}}
    assert list(c['textosEn']) == [c['ahora']['detalle']]
    textos_en.update(c['textosEn'])
assert P['bit2me-stx']['licenciaRegistro']['estado'] == 'confirmada_regulador' and plat['bit2me-stx']['licenciaRegistro']['estado'] == 'no_verificable'
assert P['securitize']['licenciaRegistro']['fuentes'] == ['securitize-finra', 'esma-dlt-autorizadas']
assert any(a['codigo'] == 'lanzamiento' for a in plat['bit2me-stx']['alertasCriticas'])

# ---------------------------------------------------------------- 6 · Reality y Zamanat: lo que hoy ya no dice su web
# Reality: el bloque de licencia y la alerta «fuera_ue» decían «su web dice que BG El Salvador… emite los rTokens» y «Emisor
# de El Salvador». Hoy la portada no lo dice: se cuenta como lo que decía hasta ayer (la comprobación del 10/12 lo encontró).
r = plat['reality']
assert r['licenciaRegistro']['estado'] == 'no_verificable' and r['licenciaRegistro']['detalle'].startswith('Su web dice que BG El Salvador, S.A. de C.V. emite los rTokens')
assert [a['codigo'] for a in r['alertasCriticas']] == ['no_son_acciones', 'fuera_ue'] and r['alertasCriticas'][1]['detalle'].startswith('Emisor de El Salvador.')
R_LIC = 'Su web se presenta como plataforma regulada de emisión, pero el 11/12/2026 ya no nombra a la sociedad emisora ni su licencia. Hasta el 10/12/2026 decía que los rTokens los emite BG El Salvador, S.A. de C.V., con licencia de categoría I del artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; no lo hemos comprobado en el registro del supervisor.'
R_UE = 'Hasta el 10/12/2026 su web daba como emisor a una sociedad de El Salvador; el 11/12/2026 ya no nombra a ninguna. No tiene folleto ni KID europeos y la CNMV no la supervisa.'
P['reality'] = {'licenciaRegistro': {'estado': 'no_verificable', 'detalle': R_LIC, 'fuentes': ['reality-web']},
                'alertasCriticas': [json.loads(json.dumps(r['alertasCriticas'][0])), {'codigo': 'fuera_ue', 'detalle': R_UE, 'fuentes': ['reality-web']}]}
textos_en[R_LIC] = 'Its website presents itself as a regulated issuance platform, but on 11/12/2026 it no longer names the issuing company or its licence. Until 10/12/2026 it said that rTokens are issued by BG El Salvador, S.A. de C.V., with a Category I licence under Article 19 of El Salvador’s Digital Asset Issuance Law; we have not checked it in the supervisor’s register.'
textos_en[R_UE] = 'Until 10/12/2026 its website named a company in El Salvador as the issuer; on 11/12/2026 it no longer names any. It has no European prospectus or KID and the CNMV does not supervise it.'
assert 'regulated RWA issuance platform' in C['reality-web']
# Zamanat: la ficha entera se apoyaba en el anuncio de su fondo, que ya no está en su web. Se cuenta lo que su web dice hoy
# (portada y preguntas frecuentes) y que el anuncio se retiró.
z = plat['zamanat']
assert all(z[b]['fuentes'] == ['zamanat-fondo'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')) and all(a['fuentes'] == ['zamanat-fondo'] for a in z['alertasCriticas'])
Z_OP = 'Su web la presenta hoy como la firma que coordina, para gestores de fondos y dueños de activos, la estructuración, la regulación, la tecnología y la distribución de productos de inversión tokenizados conformes a la sharía. El anuncio del fondo Zamanat Fund CEIC, que leímos el 04/12/2026, ya no estaba en su web el 11/12/2026.'
Z_LIC = 'Su web no declara ninguna licencia propia: dice que ayuda a sus clientes a elegir la vía regulatoria (DIFC, ADGM u otras jurisdicciones). El anuncio retirado decía que su fondo estaba regulado por la DFSA (Dubái); no llegamos a comprobarlo en el registro.'
Z_ACC = 'Se dirige a gestores de fondos, dueños de activos y socios, no a particulares; su web avisa de que no es una oferta de venta de valores.'
Z_B2B = 'Estructura y coordina productos para otros; no es quien los vende: la oferta y sus riesgos son de cada emisor.'
P['zamanat'] = {'estadoOperativo': {'estado': 'observada', 'detalle': Z_OP, 'fuentes': ['zamanat-web', 'zamanat-preguntas']},
                'licenciaRegistro': {'estado': 'sin_registro_declarado', 'detalle': Z_LIC, 'fuentes': ['zamanat-web']},
                'acceso': {'estado': 'no_aplica_plataforma', 'detalle': Z_ACC, 'fuentes': ['zamanat-web']},
                'alertasCriticas': [{'codigo': 'infraestructura_b2b', 'detalle': Z_B2B, 'fuentes': ['zamanat-web', 'zamanat-preguntas']}]}
textos_en[Z_OP] = 'Its website now presents it as the firm that coordinates, for fund managers and asset owners, the structuring, regulation, technology and distribution of Shariah-aligned tokenised investment products. The announcement of the Zamanat Fund CEIC fund, which we read on 04/12/2026, was no longer on its website on 11/12/2026.'
textos_en[Z_LIC] = 'Its website does not declare any licence of its own: it says it helps its clients choose the regulatory pathway (DIFC, ADGM or other jurisdictions). The withdrawn announcement said its fund was regulated by the DFSA (Dubai); we never got to check it in the register.'
textos_en[Z_ACC] = 'It addresses fund managers, asset owners and partners, not retail investors; its website warns that it is not an offer to sell securities.'
textos_en[Z_B2B] = 'It structures and coordinates products for others; it is not the one selling them: the offer and its risks belong to each issuer.'
for slug, c in P.items():
    for k, v in c.items():
        for x in (v if isinstance(v, list) else [v]):
            assert x['detalle'] in textos_en or x['detalle'] in EN, (slug, k)
            assert all(f in C for f in x['fuentes']), (slug, k)

salida = {
 'fecha': '2026-12-11', 'etiqueta': '2026-12-11',
 'nota': 'Comprobación del radar entero el 11/12/2026, para re-fechar sus fuentes y sus plataformas al entrar plataformas nuevas con fuentes de hoy. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
 'fuentes': {}, 'comprobacionesCambiadas': cambiadas, 'verificacionesManuales': manuales,
 'sustituciones': {}, 'fuentesNuevas': fuentes_nuevas, 'retiradas': RETIRADAS, 'plataformas': P, 'textosEn': textos_en,
}
json.dump(salida, open(os.path.join(AQUI, 'cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-radar.json'), 'a').write('\n')
print(len(cambiadas), 'comprobaciones cambiadas;', len(manuales), 'lecturas a mano;', len(fuentes_nuevas), 'fuentes nuevas;', len(P), 'plataformas')
for slug, c in P.items():
    for k, v in c.items():
        for x in (v if isinstance(v, list) else [v]): print(' ', slug, '·', k, '·', x['detalle'][:150])
