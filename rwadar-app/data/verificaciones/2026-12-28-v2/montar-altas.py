# Entrega 2026-12-28 · convierte el documento maestro del 28/12/2026 en lo que lee altas.py:
#   · ofertas-nuevas.json (ofertas.py): 6 ofertas nuevas y lo que no entra, con su motivo;
#   · hoy no sale ninguna oferta;
#   · hoy no entra ninguna plataforma y el radar no cambia (cambios-radar.json, vacío): entrega documental.
#   · las fichas que se releen van en releidas/*.py.
#   python3 ofertas.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-28'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))

# ---------------------------------------------------------------- lecturas de hoy (todas las de fuentes/)
LECT = {}
for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    for k, v in json.load(open(p, encoding='utf-8')).items():
        assert k not in LECT or LECT[k]['url'] == v['url'], f'{k}: id repetido con otra URL'
        LECT[k] = v
TODAS = [l for l in LECT.values() if l.get('archivo') and l['http'] == 200 and str(l['horaUtc']).startswith(FECHA)
         and not re.search(r'\.(pdf|bin)$', l['archivo'])]



CR = lee('cambios-radar.json')
assert CR['fecha'] == FECHA and not CR['plataformas'] and not CR['fuentesNuevas'], 'hoy el radar no cambia'

# ---------------------------------------------------------------- ofertas nuevas (ofertas.py)
ON = lee('ofertas-nuevas.json')
assert ON['fecha'] == FECHA
OFERTAS = ON['ofertas']
assert [x['oferta']['slug'] for x in OFERTAS] == [
    'securitize-arkvx', 'securitize-arca-rcoin', 'securitize-stocks-cet',
    'lofty-88-madison-ave-albany', 'lofty-110-gardengate-dr-harvest', 'lofty-723-12th-st-moline']
RETIRADAS = []
NO_ENTRAN = ON['noEntran']

VIG = [
 {'entidad': 'DBS, HashKey JX y Liqi', 'motivo': 'Sus webs no se dejan leer hoy. No se elude: las fichas siguen vencidas, sin cifras y con un título neutro.'},
 {'entidad': 'EX.IO y OSL (USTNT y Taikang)', 'motivo': 'EX.IO corta por región parte de sus páginas. Las dos fichas valen hasta el 31/12/2026 y hay que releerlas ese día.'},
 {'entidad': 'TOHKN y Zerocap', 'motivo': 'tohkn.com pide un reto anti-bots y zerocap.com responde 403: el radar no se puede comprobar entero y no cambia.'},
 {'entidad': 'Reity', 'motivo': 'Seguimiento interno: el documento no pide publicarla todavía.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': [], 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': NO_ENTRAN, 'textosEn': {}, 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, 0 plataformas, {len(RETIRADAS)} retiradas; {len(NO_ENTRAN)} cosas del documento que no entran')
