# Entrega 2026-12-16.2 · segundo cambio del radar en el mismo día. Las 360 fuentes del radar publicado (2026-12-16) se leyeron ESTA
# MAÑANA, una a una, en la entrega de hoy (../2026-12-16-v2/radar-contraste-2026-12-16.json y radar-contraste-altas-2026-12-16.json):
# esas lecturas son de hoy y valen; no se vuelven a pedir 360 páginas el mismo día. Este guion:
#   1. reúne esos dos contrastes, sin tocarlos, en radar-contraste-2026-12-16.json y les suma las 4 fuentes nuevas de EX.IO y OSL;
#   2. añade las comprobaciones de las fuentes nuevas a rwadar-app/data/comprobaciones-fuentes.json (sin reformatearlo);
#   3. escribe cambios-radar.json: las fuentes nuevas y los textos que cambian, con su inglés.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/cambios-radar.py   (después de grupos/plataformas/propuestas.py)
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
MAN = os.path.join(AQUI, '..', '2026-12-16-v2')
CF = os.path.normpath(os.path.join(AQUI, '..', '..', 'comprobaciones-fuentes.json'))
FECHA = '2026-12-16'
lee = lambda *p: json.load(open(os.path.join(*p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s\u00a0\u202f]+', ' ', s)


def guarda(nombre, v):
    with open(os.path.join(AQUI, nombre), 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(v, ensure_ascii=False, indent=1) + '\n')


radar = lee(MAN, 'radar-canonico-26.json')
man, alt = lee(MAN, f'radar-contraste-{FECHA}.json'), lee(MAN, f'radar-contraste-altas-{FECHA}.json')
assert man['fecha'] == alt['fecha'] == FECHA
PROP, EO = lee(AQUI, 'grupos', 'plataformas', 'propuestas.json'), lee(AQUI, 'grupos', 'plataformas', 'exio-osl.json')
NUEVAS = EO['fuentesNuevas']

# ------------------------------------------------------------------ 1. contraste: el de esta mañana más las fuentes nuevas
porId = {c['id']: c for c in man['contraste']}
for c in alt['contraste']:   # las tres fuentes de Mirae, con el mismo formato que las demás
    porId[c['id']] = {'id': c['id'], 'url': c['url'], 'estado': 200, 'metodo': 'navegador (copia de hoy)', 'capturadoEl': c['horaUtc'], 'literales': c['comprobaciones'], 'faltan': [], 'ok': c['ok']}
contraste = [porId[f['id']] for f in radar['fuentes']]
assert len(contraste) == 360 and all(c['ok'] is True and str(c['capturadoEl']).startswith(FECHA) for c in contraste)
for n in NUEVAS:
    f, l = n['fuente'], n['lectura']
    p = os.path.join(AQUI, l['archivo'])
    assert l['http'] == 200 and l['horaUtc'].startswith(FECHA) and sha(p) == l['sha256'], f['id']
    t = plano(open(p, encoding='utf-8').read())
    lits = [re.search(x, t, re.I) for x in n['comprobaciones']]
    assert all(lits), f['id']
    contraste.append({'id': f['id'], 'url': f['url'], 'estado': 200, 'metodo': 'navegador (copia de hoy)', 'capturadoEl': l['horaUtc'], 'literales': [m.group(0) for m in lits], 'faltan': [], 'ok': True})
guarda(f'radar-contraste-{FECHA}.json', {
    'fecha': FECHA, 'nota': 'Reúne el contraste de esta mañana (entrega 2026-12-16: las 360 fuentes del radar publicado) y las 4 fuentes nuevas de EX.IO y OSL, leídas esta tarde.',
    'reutiliza': {n: sha(os.path.join(MAN, n)) for n in (f'radar-contraste-{FECHA}.json', f'radar-contraste-altas-{FECHA}.json')},
    'fuentes': len(contraste), 'correctas': len(contraste), 'bloqueos': [], 'contraste': contraste})

# ------------------------------------------------------------------ 2. comprobaciones-fuentes.json
texto = open(CF, encoding='utf-8').read()
actual = json.loads(texto)['fuentes']
nuevas = {n['fuente']['id']: n['comprobaciones'] for n in NUEVAS}
for a in PROP['altas']:
    nuevas.update(a['comprobaciones'])
ids = {f['id'] for f in radar['fuentes']}
assert len(nuevas) == 4 + sum(len(a['fuentes']) for a in PROP['altas']) and not set(nuevas) & ids
lineas = []
for k, v in nuevas.items():
    if k in actual:   # ya añadida en una pasada anterior
        assert actual[k] == v, f'{k}: ya existe con otras comprobaciones'
        continue
    lineas.append(f'    {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}')
if lineas:
    fin = texto.rstrip().rfind('\n  }')
    texto = texto[:fin].rstrip() + ',\n' + ',\n'.join(lineas) + texto[fin:]
    json.loads(texto)
    open(CF, 'w', encoding='utf-8', newline='\n').write(texto)

# ------------------------------------------------------------------ 3. cambios-radar.json
assert not re.search(r'oportunidad|garantiz|invierte|invertir en', json.dumps(EO['plataformas'], ensure_ascii=False), re.I)
guarda('cambios-radar.json', {
    'fecha': FECHA, 'etiqueta': '2026-12-16.2', 'nota': EO['nota'], 'fuentes': {}, 'comprobacionesCambiadas': [], 'verificacionesManuales': {}, 'sustituciones': {},
    'fuentesNuevas': NUEVAS, 'retiradas': {}, 'plataformas': EO['plataformas'], 'textosEn': EO['textosEn'], 'cifrasDelDia': [], 'retoques': [], 'porFuentesRetiradas': []})
print(f'cambios-radar.json: {len(NUEVAS)} fuentes nuevas, {len(EO["plataformas"])} plataformas con texto nuevo; {len(lineas)} comprobaciones añadidas; contraste de {len(contraste)} fuentes')
