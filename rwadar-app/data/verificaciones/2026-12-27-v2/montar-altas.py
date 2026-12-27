# Entrega 2026-12-27 · convierte el documento del 27/12/2026 en lo que lee altas.py:
#   · ofertas-nuevas.json (ofertas.py): 13 ofertas nuevas y lo que no entra, con su motivo;
#   · la retirada: MMLTI1 (MultiMoney, en TOHKN), cuya página dice hoy «Placement status Closed»;
#   · hoy no entra ninguna plataforma y el radar no cambia (cambios-radar.json, vacío): entrega documental.
#   · las fichas que se releen van en releidas/*.py.
#   python3 ofertas.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-27'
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

# ---------------------------------------------------------------- ofertas nuevas (ofertas.py) y retirada
ON = lee('ofertas-nuevas.json')
assert ON['fecha'] == FECHA
OFERTAS = ON['ofertas']
assert [x['oferta']['slug'] for x in OFERTAS] == [
    'stake-us-healthcare-assets-stk-gfh-hcf5', 'spiko-cash-carry-usd', 'spiko-cash-carry-eur', 'tohkn-sezaa-senderos-zacatecoluca', 'tohkn-sezab-senderos-zacatecoluca',
    'monetae-lunker1i-aria-utila', 'monetae-hencorp-opportunity-token'] + [
    'alterna-kasumigaseki-osaka-hotel-2027', 'kraken-virgo-vrgoxpo',
    'lofty-tepuy-juan-dolio-102b', 'lofty-84-madison-ave-albany', 'lofty-724-3rd-ave-watervliet', 'lofty-323-e-9th-st-davenport']
LM = next(l for l in LECT.values() if l['url'] == 'https://www.tohkn.com/en/issuances/mmlti1' and l['http'] == 200)
prueba = lambda l: {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}
RETIRADAS = [
    {'slug': 'tohkn-mmlti1', 'url': LM['url'], 'literales': ['Placement status Closed'], 'lectura': prueba(LM),
     'motivo': 'La página de la emisión en TOHKN dice hoy «Placement status Closed»: la colocación está cerrada y ya no se puede entrar.'},
]
NO_ENTRAN = ON['noEntran']

VIG = [
 {'entidad': 'EX.IO y OSL (USTNT y Taikang)', 'motivo': 'EX.IO bloquea hoy por región sus páginas. No se elude: las dos fichas valen hasta el 31/12/2026.'},
 {'entidad': 'AMF (Francia)', 'motivo': 'Su base GECO sigue en mantenimiento hasta el 28/12/2026: lo que solo decía GECO se queda con la fecha en que se comprobó.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': [], 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': NO_ENTRAN, 'textosEn': {}, 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, 0 plataformas, {len(RETIRADAS)} retiradas; {len(NO_ENTRAN)} cosas del documento que no entran')
