# Entrega 2026-12-14.2 · convierte lo que dejó la investigación de plataformas del día (grupos/plataformas/propuestas.py →
# propuestas.json, a partir del documento V8 del 14/12/2026) en lo que lee altas.py:
#   · altas-revisadas.json: 17 plataformas nuevas con sus fuentes, comprobaciones y textos en inglés, y lo del documento que no
#     entra como plataforma, con su motivo (las ofertas las añade después ofertas.py);
#   · fuentes/lecturas-altas.json: las lecturas de hoy de esas fuentes en el formato de esta carpeta (id, URL, hora UTC, HTTP,
#     copia y SHA-256).
# Las copias que cita la entrega van sin nombres de personas (recortar-copias.py).
#   python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/montar-altas.py
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-14'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
ENTRAN = ['landhive', 'nexis', 'sinq', 'tytl', 'clear-street', 'assetra', 'broadridge', 'settlemint', 'pala', 'bluprynt', 'ownitnow', 'piece',
          'kryptofanten', 'elviria', 'espetopia', 'realtyx', 'miller-forst-land']
assert [a['slug'] for a in PROP['altas']] == ENTRAN
ALTAS = PROP['altas']

# ---------------------------------------------------------------- lecturas de la investigación de plataformas
LP = lee('grupos', 'plataformas', 'fuentes', 'lecturas-2026-12-14.json')
CITADAS_P = [f['id'] for a in ALTAS for f in a['fuentes']]
assert len(set(CITADAS_P)) == len(CITADAS_P) == 22
# Dos lecturas de registros que respaldan textos base de plataformas que ya estaban (migración 50): también van a Git.
CITADAS_TEXTOS = []
lecturas = {}
for fid, l in LP.items():
    citada = fid in CITADAS_P or fid in CITADAS_TEXTOS
    e = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': None, 'sha256': l['sha256'],
         'nota': l['nota'] + ('' if citada else '; copia fuera de Git (no se cita en esta entrega o la lectura no valió)'), 'grupo': 'plataformas'}
    if citada:
        assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
        e['archivo'] = 'grupos/plataformas/' + l['archivo']
        assert sha(os.path.join(AQUI, e['archivo'])) == l['sha256'], f'plataformas/{fid}: la copia no es la apuntada'
        locales = {m.split('@')[0].lower() for m in re.findall(r'[\w.+-]+@[\w-]+\.\w+', open(os.path.join(AQUI, e['archivo']), encoding='utf-8').read())}
        locales = {x for x in locales if not x.endswith('emailcontact')}   # el registro de ADGM pega «Email» y «contact@» sin espacio
        assert locales <= {'info', 'hello', 'media', 'compliance', 'comercio', 'media.relations', 'contact', 'rgpd', 'privacy', 'support', 'soporte', 'legal', 'press', 'sales', 'team', 'dpo', 'office', 'investors', 'hi', 'miller', 'kyc'}, f'{fid}: correo con nombre {locales}'
    lecturas['inv-p-' + fid] = e
json.dump(dict(sorted(lecturas.items())), open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'a').write('\n')

TODAS = []
for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    for l in json.load(open(p, encoding='utf-8')).values():
        if l.get('archivo') and l['http'] == 200 and str(l['horaUtc']).startswith(FECHA) and not re.search(r'\.(pdf|bin)$', l['archivo']):
            TODAS.append(l)


def copia_de(url):
    return ' '.join(plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read()) for l in TODAS if l['url'] == url)


# ---------------------------------------------------------------- plataformas nuevas
PLATAFORMAS, textos_en, vistas = [], {}, set()
for a in ALTAS:
    p = {'slug': a['slug'], 'nombre': a['nombre'], 'publica': dict(a['publica']), 'fuentes': [], 'fuentesCompartidas': [],
         'comprobaciones': {}, 'radar': a['radar']}
    for f in a['fuentes']:
        assert f['id'] not in vistas, f['id']   # hoy ninguna fuente vale para dos altas
        vistas.add(f['id'])
        p['fuentes'].append(f)
        p['comprobaciones'][f['id']] = list(a['comprobaciones'][f['id']])
    textos_en[a['publica']['aval']] = a['avalEn']
    textos_en[a['publica']['nota']] = a['notaEn']
    textos_en.update(a['textosEn'])
    PLATAFORMAS.append(p)
for p in PLATAFORMAS:
    citadas = set(sum([p['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in p['radar']['alertasCriticas']], []))
    assert citadas == {f['id'] for f in p['fuentes']}, (p['slug'], citadas ^ {f['id'] for f in p['fuentes']})
    for f in p['fuentes']:
        assert f['primaria'] is True and f['consultadaEl'] == FECHA, f['id']
        t = copia_de(f['url'])
        assert t, f"{f['id']}: sin copia de hoy"
        for pat in p['comprobaciones'][f['id']]:
            assert re.search(pat, t, re.I), f"{f['id']}: la copia de hoy no dice /{pat}/"
    for bloque in ('estadoOperativo', 'licenciaRegistro', 'acceso'):
        assert p['radar'][bloque]['detalle'] in textos_en, f"{p['slug']}: {bloque} sin inglés"
    for al in p['radar']['alertasCriticas']:
        assert al['detalle'] in textos_en, f"{p['slug']}: alerta {al['codigo']} sin inglés"
    sin_patrones = json.dumps({k: v for k, v in p.items() if k != 'comprobaciones'}, ensure_ascii=False)
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', sin_patrones, re.I), p['slug']
    # La única licencia «confirmada por el regulador» de hoy se apoya en una fuente del regulador leída hoy.
    assert p['radar']['licenciaRegistro']['estado'] != 'confirmada_regulador', p['slug']

# El inglés de los textos del radar que cambian en plataformas que ya estaban (cambios-radar.py).
CR = lee('cambios-radar.json')
textos_en.update(CR.get('textosEn', {}))

RETIRADAS = []

# ---------------------------------------------------------------- lo del documento que no entra como plataforma (para el informe)
VIG = [
 {'entidad': 'Mercado Bitcoin', 'motivo': 'Su página de ofertas (mercadobitcoin.com.br/oferta-publica) respondió 403 a la lectura normal del 14/12/2026. No se elude: ni la plataforma ni sus ofertas entran hasta que se pueda leer.'},
 {'entidad': 'Latitude (Nasdaq)', 'motivo': 'El comunicado de Nasdaq respondió 502 dos veces el 14/12/2026; sin fuente leída hoy, no entra.'},
 {'entidad': 'Tydro', 'motivo': 'Préstamos en cripto (DeFi): no es un activo real y RWAdar no tiene categoría de infraestructura DeFi. El propio documento lo condiciona a esa categoría.'},
 {'entidad': 'Domoblock', 'motivo': 'Ya está descartada en RWAdar (20/11/2026) y sus páginas, leídas el 14/12/2026, no hablan de token ni de cadena de bloques; su web dice que no ofrece productos supervisados por la CNMV. Sigue descartada, con su DOMO-LOR-1.'},
 {'entidad': 'SurancePlus', 'motivo': 'El comunicado (GlobeNewswire) respondió 403 y surance.io es otro producto (seguros cibernéticos): no se puede comprobar hoy.'},
 {'entidad': 'RWA Technology (Blocksquare)', 'motivo': 'Solo aparece en la lista de socios de Blocksquare; sin web propia leída hoy, queda dentro de la ficha de Blocksquare.'},
]
DESCARTES = {}
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': [], 'plataformas': PLATAFORMAS, 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': DESCARTES, 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: 0 ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), 0 retiradas, '
      f'{len(textos_en)} textos con inglés; {len(lecturas)} lecturas de plataformas ({sum(1 for l in lecturas.values() if l["archivo"])} con copia en Git)')
