# Entrega 2026-12-01.4 · el catálogo vale al menos 15 días (orden de Víctor del 01/12/2026: «extiéndelo mínimo 15 días,
# no al día 3… Necesitamos 15 días por lo menos»), con la migración 41 aplicada (vigencias de 1 a 21 días).
# Solo cambian las vigencias, ningún dato ni texto: la revisión vale 20 días (hasta el 21/12) y cada oferta, desde su
# propia fecha de comprobación, hasta el 16/12/2026 como mínimo (15 días desde hoy): 15 + los días que lleva comprobada.
# Cada tarjeta sigue enseñando la fecha real en que se comprobó.
#   python3 rwadar-app/data/verificaciones/2026-12-01.4-v2/altas.py
import json, os, datetime
AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, '..', '2026-12-01.3-v2')
FECHA = '2026-12-01'
HASTA = datetime.date(2026, 12, 16)
VIGENCIA_REVISION = 20
ESC = json.load(open(os.path.join(BASE, 'escaparate-publicacion.json')))
DOC = json.load(open(os.path.join(BASE, 'documentacion-ofertas.json')))
TRANS = json.load(open(os.path.join(AQUI, '..', '..', '..', '..', 'rwadar-editorial-source', 'ofertas', 'transparencia.json')))
act = []
for o in ESC['ofertas']:
    v = (HASTA - datetime.date.fromisoformat(o['verificadaEl'])).days
    assert 15 <= v <= VIGENCIA_REVISION, (o['slug'], v)
    n = dict(o); n['vigenciaDias'] = v
    act.append({'slug': o['slug'], 'oferta': n, 'documentacion': DOC[o['slug']], 'transparencia': TRANS['ofertas'][o['slug']],
                'nota': f"Vigencia {o['vigenciaDias']} → {v} días (comprobada el {o['verificadaEl']}; vale hasta el 16/12/2026)."})
salida = {'fecha': FECHA, 'vigenciaRevision': VIGENCIA_REVISION, 'hasta': HASTA.isoformat(), 'regiones': [], 'plataformas': [], 'ofertas': [], 'actualizaciones': act}
open(os.path.join(AQUI, 'altas.json'), 'w', encoding='utf-8').write(json.dumps(salida, ensure_ascii=False, indent=2) + '\n')
print('altas.json:', len(act), 'ofertas con su vigencia nueva;', sorted({a['oferta']['vigenciaDias'] for a in act}))
