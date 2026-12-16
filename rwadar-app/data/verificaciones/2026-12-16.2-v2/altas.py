# Entrega 2026-12-16.2 · une en altas.json (lo lee preparar-entrega.mjs):
#   · releidas/*.py: las fichas publicadas que se releen hoy (ACTUALIZACIONES) y lo que no se toca (DESCARTES), cada dato
#     comprobado hoy en su fuente con comun.py;
#   · altas-revisadas.json (opcional; lo deja la coordinación cuando acaba la investigación del día y su revisión): ofertas y
#     plataformas nuevas, retiradas, cierres, cambios de textos del radar de plataformas que ya estaban y descartes, con el
#     formato de la 2026-12-11 ({ofertas:[{oferta,documentacion,transparencia,editorial}], plataformas:[{slug,nombre,publica,
#     radar,fuentes,comprobaciones}], retiradas:[{slug,url,literales,lectura,motivo}], cierres:{slug:{fecha,prueba}},
#     descartes:{}, textosEn:{}, regiones:[]}). Si no existe, la entrega es documental.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/altas.py
import glob, importlib.util, json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import comun  # noqa: E402

GRUPOS = {}
for p in sorted(glob.glob(os.path.join(AQUI, 'releidas', '*.py'))):
    n = os.path.basename(p)[:-3]
    if n.startswith('_'):
        continue
    spec = importlib.util.spec_from_file_location(f'releidas_{n}', p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    GRUPOS[n] = m

ACT, DES, CIERRES_R, ESTADO = [], {}, {}, None
for n, m in GRUPOS.items():
    ACT += getattr(m, 'ACTUALIZACIONES', [])
    CIERRES_R.update(getattr(m, 'CIERRES', {}))
    ESTADO = getattr(m, 'ESTADO_PROTEGIDA', None) or ESTADO   # Cartagena 16: solo su aviso de estado
    for k, v in getattr(m, 'DESCARTES', {}).items():
        DES[k] = v
    assert not any(hasattr(m, k) for k in ('OFERTAS', 'RETIRADAS', 'PLATAFORMAS', 'CAMBIOS_RADAR')), f'{n}: las altas van en altas-revisadas.json'

REV = {}
ruta_rev = os.path.join(AQUI, 'altas-revisadas.json')
if os.path.exists(ruta_rev):
    REV = json.load(open(ruta_rev, encoding='utf-8'))
    assert REV.get('fecha') == comun.FECHA, 'altas-revisadas.json no es de hoy'
OFE, PLA, RET = REV.get('ofertas', []), REV.get('plataformas', []), REV.get('retiradas', [])
ACT += REV.get('actualizaciones', [])
CIERRES, CR, TEN = {**REV.get('cierres', {}), **CIERRES_R}, REV.get('cambiosRadar', {}), REV.get('textosEn', {})
DES.update(REV.get('descartes', {}))
COMP = {}
for p in PLA:
    COMP.update(p['comprobaciones'])


def unicos(xs, que):
    dup = {x for x in xs if xs.count(x) > 1}
    assert not dup, f'{que} repetidas: {dup}'


unicos([a['slug'] for a in ACT], 'actualizaciones')
unicos([x['oferta']['slug'] for x in OFE], 'ofertas nuevas')
unicos([r['slug'] for r in RET], 'retiradas')
unicos([p['slug'] for p in PLA], 'plataformas nuevas')
unicos([f['id'] for p in PLA for f in p['fuentes']], 'fuentes nuevas')
assert not ({a['slug'] for a in ACT} & {r['slug'] for r in RET}), 'una oferta releída y retirada a la vez'
assert all(s not in comun.PROTEGIDAS for s in [a['slug'] for a in ACT] + [r['slug'] for r in RET] + [x['oferta']['slug'] for x in OFE])
assert ESTADO and ESTADO['slug'] in comun.PROTEGIDAS and set(ESTADO) == {'slug', 'campo', 'antes', 'ahora', 'fuente', 'nota'}
assert comun.PROTEGIDA_P not in CR and all(p['slug'] != comun.PROTEGIDA_P for p in PLA)
# Comprobación de cada grupo de releídas con las lecturas de todos.
for n, m in GRUPOS.items():
    print(f'--- {n}')
    try:
        comun.comprobar_grupo(vars(m))
    except SystemExit as e:
        raise SystemExit(f'el grupo {n} no pasa sus comprobaciones') from e

salida = {'fecha': comun.FECHA, 'regiones': REV.get('regiones', []), 'plataformas': PLA, 'ofertas': OFE, 'actualizaciones': ACT,
          'retiradas': RET, 'cambiosRadar': CR, 'cierres': CIERRES, 'descartes': DES, 'grupos': sorted(GRUPOS),
          'altasRevisadas': bool(REV), 'estadoProtegida': ESTADO}
json.dump(salida, open(os.path.join(AQUI, 'altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
open(os.path.join(AQUI, 'altas.json'), 'a').write('\n')
json.dump(COMP, open(os.path.join(AQUI, 'comprobaciones-nuevas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(TEN, open(os.path.join(AQUI, 'textos-en-nuevos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'altas.json: {len(PLA)} plataformas, {len(OFE)} ofertas nuevas, {len(ACT)} releídas, {len(RET)} retiradas, '
      f'{len(CR)} cambios del radar; {len(DES)} descartes; grupos: {", ".join(sorted(GRUPOS))}')
