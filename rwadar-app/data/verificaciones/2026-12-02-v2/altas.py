# Entrega 2026-12-02 · une lo de cada grupo (grupos/*.py: ofertas releídas, altas, retiradas, plataformas nuevas y cambios
# del radar, cada dato comprobado hoy en su fuente con comun.py) en altas.json, que lee preparar-entrega.mjs.
# Escribe también comprobaciones-nuevas.json (las de las fuentes nuevas del radar, para comprobaciones-fuentes.json) y
# textos-en-nuevos.json (el inglés de los textos nuevos del radar, para textos-en.json).
#   python3 rwadar-app/data/verificaciones/2026-12-02-v2/altas.py
import glob, importlib.util, json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import comun  # noqa: E402

GRUPOS = {}
for p in sorted(glob.glob(os.path.join(AQUI, 'grupos', '*.py'))):
    n = os.path.basename(p)[:-3]
    if n.startswith('_'):
        continue
    spec = importlib.util.spec_from_file_location(f'grupo_{n}', p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    GRUPOS[n] = m

ACT, OFE, RET, PLA, CR, DES, TEN, COMP = [], [], [], [], {}, {}, {}, {}
for n, m in GRUPOS.items():
    ACT += getattr(m, 'ACTUALIZACIONES', [])
    OFE += getattr(m, 'OFERTAS', [])
    RET += getattr(m, 'RETIRADAS', [])
    for p in getattr(m, 'PLATAFORMAS', []):
        PLA.append(p)
        COMP.update(p['comprobaciones'])
    for s, c in getattr(m, 'CAMBIOS_RADAR', {}).items():
        assert s not in CR, f'{s}: dos grupos cambian la misma plataforma'
        CR[s] = c
        COMP.update(c.get('comprobaciones', {}))
    for k, v in getattr(m, 'DESCARTES', {}).items():
        DES[f'{n}: {k}'] = v
    TEN.update(getattr(m, 'TEXTOS_EN', {}))

def unicos(xs, clave, que):
    vistos = [clave(x) for x in xs]
    dup = {x for x in vistos if vistos.count(x) > 1}
    assert not dup, f'{que} repetidas: {dup}'

unicos(ACT, lambda a: a['slug'], 'actualizaciones')
unicos(OFE, lambda x: x['oferta']['slug'], 'ofertas nuevas')
unicos(RET, lambda r: r['slug'], 'retiradas')
unicos(PLA, lambda p: p['slug'], 'plataformas nuevas')
ids = [f['id'] for p in PLA for f in p['fuentes']] + [f['id'] for c in CR.values() for f in c.get('fuentesNuevas', [])]
unicos(ids, lambda i: i, 'fuentes nuevas')
assert not ({a['slug'] for a in ACT} & {r['slug'] for r in RET}), 'una oferta releída y retirada a la vez'
assert all(a['slug'] not in comun.PROTEGIDAS for a in ACT + RET)
assert comun.PROTEGIDA_P not in CR and all(p['slug'] != comun.PROTEGIDA_P for p in PLA)
# Comprobación de cada grupo con las lecturas de todos.
for n, m in GRUPOS.items():
    print(f'--- {n}')
    try:
        comun.comprobar_grupo(vars(m))
    except SystemExit as e:
        raise SystemExit(f'el grupo {n} no pasa sus comprobaciones') from e

REGIONES_NUEVAS = []
salida = {'fecha': comun.FECHA, 'regiones': REGIONES_NUEVAS, 'plataformas': PLA, 'ofertas': OFE, 'actualizaciones': ACT,
          'retiradas': RET, 'cambiosRadar': CR, 'descartes': DES, 'grupos': sorted(GRUPOS)}
json.dump(salida, open(os.path.join(AQUI, 'altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
open(os.path.join(AQUI, 'altas.json'), 'a').write('\n')
json.dump(COMP, open(os.path.join(AQUI, 'comprobaciones-nuevas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(TEN, open(os.path.join(AQUI, 'textos-en-nuevos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'altas.json: {len(PLA)} plataformas, {len(OFE)} ofertas nuevas, {len(ACT)} releídas, {len(RET)} retiradas, '
      f'{len(CR)} cambios del radar; {len(DES)} descartes; grupos: {", ".join(sorted(GRUPOS))}')
