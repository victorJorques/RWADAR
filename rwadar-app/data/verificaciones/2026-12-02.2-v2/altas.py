# Entrega 2026-12-02.2 · cada oferta caduca, como tarde, el día que su web da como cierre (orden de Víctor del 02/12/2026:
# «que cada oferta caduque cuando ponga su web»). Sobre la 2026-12-02 publicada (a30763b2). Solo cambia la vigencia de las
# ofertas cuya web publica un cierre antes de que acabe su vigencia de 15 días; ningún dato, texto ni fecha de
# comprobación cambia. Las pruebas son las copias de hoy de la entrega 2026-12-02 (fuentes/, con su hora y su SHA-256).
#   python3 rwadar-app/data/verificaciones/2026-12-02.2-v2/altas.py
import json, os, re, datetime, hashlib
AQUI = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(AQUI, '..', '2026-12-02-v2')
FECHA = '2026-12-02'
ESC = json.load(open(os.path.join(BASE, 'escaparate-publicacion.json'), encoding='utf-8'))
L = {}
for n in ('lecturas-informe.json', 'lecturas-japon.json'):
    L.update(json.load(open(os.path.join(BASE, 'fuentes', n), encoding='utf-8')))
plano = lambda t: re.sub(r'\s+', ' ', t)

def cierre(slug, fecha, fid, literal, nota):
    l = L[fid]
    p = os.path.join(BASE, l['archivo'])
    assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
    assert hashlib.sha256(open(p, 'rb').read()).hexdigest() == l['sha256'], f'{fid}: copia con otro SHA-256'
    assert plano(literal) in plano(open(p, encoding='utf-8').read()), (fid, literal)
    o = next(x for x in ESC['ofertas'] if x['slug'] == slug)
    dias = (datetime.date.fromisoformat(fecha) - datetime.date.fromisoformat(o['verificadaEl'])).days
    assert 1 <= dias < o['vigenciaDias'], (slug, dias, o['vigenciaDias'])
    return {'slug': slug, 'cierre': fecha, 'vigenciaAntes': o['vigenciaDias'], 'vigenciaDias': dias, 'verificadaEl': o['verificadaEl'],
            'prueba': {'url': l['url'], 'horaUtc': l['horaUtc'], 'copia': f"2026-12-02-v2/{l['archivo']}", 'sha256': l['sha256'], 'literal': literal},
            'nota': nota}

CIERRES = [
    cierre('mufg-realty-token-kioicho', '2026-12-08', 'daiwa-st-kioicho', '申込期間 2026年12月1日（火）から2026年12月8日（火）まで',
           'Daiwa admite solicitudes hasta el 08/12/2026: la ficha vale hasta ese día.'),
    cierre('conda-devolo-bono-2026', '2026-12-10', 'conda-campana-devolo', '8 Tage',
           'La campaña de CONDA daba «8 Tage» (quedan 8 días) el 02/12/2026 a las 09:59 UTC: cierra el 10/12; la ficha vale hasta ese día.'),
]
salida = {'fecha': FECHA, 'cierres': CIERRES}
open(os.path.join(AQUI, 'altas.json'), 'w', encoding='utf-8').write(json.dumps(salida, ensure_ascii=False, indent=2) + '\n')
print('altas.json:', [(c['slug'], c['vigenciaAntes'], '→', c['vigenciaDias'], c['cierre']) for c in CIERRES])
