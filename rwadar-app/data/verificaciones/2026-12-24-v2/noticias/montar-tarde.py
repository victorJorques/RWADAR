"""Tarde del 24/12/2026: dos noticias que su fuente fecha hoy. Van las primeras de «hoy»; salen dos del 21/12 (Nueva Zelanda y
Kakao Pay) para no pasar de 24. Lecturas de hoy en fuentes/lecturas-noticias.json; las copias no van a Git.
  python3 rwadar-app/data/verificaciones/2026-12-24-v2/noticias/montar-tarde.py"""
import json, os, re, hashlib
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..')); CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json'); RL = os.path.join(CICLO, 'fuentes', 'lecturas-noticias.json')
d = json.load(open(RUTA, encoding='utf-8')); L = json.load(open(RL, encoding='utf-8')); HOY = '2026-12-24'
def dice(k, *xs):
    l = L[k]; p = os.path.join(CICLO, l['archivo'])
    if not os.path.exists(p): return
    assert l['http'] == 200 and hashlib.sha256(open(p, 'rb').read()).hexdigest() == l['sha256'], k
    c = re.sub(r'\s+', ' ', open(p, encoding='utf-8').read())
    for x in xs: assert x in c, (k, x)
dice('nt-corea', '기사입력 : 2026년12월24일', '업무협약(MOU)을 체결한다고 24일 밝혔다', '교차판매를 추진한다', '별도의 서면 합의를 통해 구체화할 예정')
dice('nt-dsquare', '2026年12月24日 15時30分', '募集・発行が完了しました', '31,010口 / 2,976,960,000円', '約５年（原則）', '取り扱いの申請を予定')
def n(id, cat, imagen, url, fuente, tipo, es, en):
    c = ('titulo', 'tituloInformativo', 'resumen', 'porQueImporta')
    return {'id': id, 'fecha': HOY, 'seccion': 'hoy', 'categoria': cat, 'ambito': 'Mundo', **dict(zip(c, es)), 'en': dict(zip(c, en)),
            'fuente': {'nombre': fuente, 'url': url, 'tipo': tipo}, 'consultadaEl': HOY, 'imagen': imagen}
NUEVAS = [
 n('corea-cuatro-casas-valores-token-2026-12-24', 'mercado', 'seul-oficinas-dia', L['nt-corea']['url'], 'Newspim (Corea del Sur), 24/12/2026', 'medio',
   ('Cuatro casas de bolsa coreanas se unen para vender tokens', 'KB, Hanwha, Samsung y Eugene firman un acuerdo sobre valores tokenizados',
    'KB, Hanwha, Samsung y Eugene, cuatro casas de valores de Corea del Sur, anunciaron el 24/12 un acuerdo: compartir su red blockchain, buscar y emitir juntas valores en token y que cada una pueda ofrecer los de las otras. También mirarán cómo conectarse con mercados de fuera.',
    'Si sale adelante, un valor en token de una casa llegaría a los clientes de las otras tres. Es un acuerdo de colaboración: el reparto de tareas aún se tiene que firmar y no hay productos ni fechas.'),
   ('Four Korean brokers team up to sell tokenised assets', 'KB, Hanwha, Samsung and Eugene sign an agreement on tokenised securities',
    'KB, Hanwha, Samsung and Eugene, four South Korean securities firms, announced an agreement on 24/12: share their blockchain network, find and issue tokenised securities together, and let each one offer the others’ products. They will also look at links with markets abroad.',
    'If it goes ahead, one firm’s tokenised security would reach the clients of the other three. It is a cooperation agreement: who does what still has to be signed, and there are no products or dates.')),
 n('touchstone-d-square-sapporo-emision-completada-2026-12-24', 'producto', 'tokio-banco-central-piedra', L['nt-dsquare']['url'], 'Touchstone Capital Management: comunicado del 24/12/2026', 'empresa',
   ('Un edificio médico de Sapporo ya está repartido en tokens', 'Touchstone completa la emisión de D-Square Shin Sapporo por 2.977 millones de yenes',
    'Touchstone ha completado la oferta de D-Square Shin Sapporo, un edificio de consultas y oficinas: 31.010 participaciones en token por 2.977 millones de yenes. El plazo previsto es de unos 5 años. Estaba en el radar de RWAdar y salió el 24/12, al cerrarse.',
    'La venta terminó: ya no se puede suscribir. Ahora piden que se negocie en START, un mercado japonés de estos valores; si no lo admiten, salir antes de tiempo será más difícil.'),
   ('A Sapporo medical building is now split into tokens', 'Touchstone completes the D-Square Shin Sapporo issue for 2.977 billion yen',
    'Touchstone has completed the offering of D-Square Shin Sapporo, a building with clinics and offices: 31,010 tokenised units for 2.977 billion yen. The planned term is about 5 years. It was on RWAdar’s radar and came off on 24/12 when it closed.',
    'The sale is over: you can no longer subscribe. They now plan to apply for trading on START, a Japanese market for these securities; if it is not admitted, leaving early will be harder.')),
]
for x in NUEVAS:
    for y in (x, x['en']): assert len(y['titulo']) <= 60 and len(y['resumen']) <= 320 and len(y['porQueImporta']) <= 240, (y['titulo'], len(y['titulo']), len(y['resumen']), len(y['porQueImporta']))
ids = {x['id'] for x in NUEVAS}
resto = [x for x in d['noticias'] if x['id'] not in ids]
sale = [x for x in resto if x['fuente']['nombre'].startswith(('Payments NZ', 'News1'))] if len(resto) > 22 else []
ns = NUEVAS + [x for x in resto if x not in sale]
assert len(ns) == 24 and len({x['imagen'] for x in ns}) == 24
d['noticias'] = ns; d['actualizadoEl'] = HOY
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
if sale:
    json.dump({'fecha': HOY, 'nota': 'Barrido de la tarde: noticias fechadas hoy por su fuente.', 'entra': [x['id'] for x in NUEVAS], 'sale': [x['id'] for x in sale],
      'fuera': [{'id': 'alpha-modus-cyclex', 'motivo': 'GlobeNewswire y la SEC responden 403; además, un documento de la SEC citado por el buscador habla de un comunicado anterior, del 07/12.'},
                {'id': 'binance-kgi', 'motivo': 'Su fuente la fecha el 23/12.'}, {'id': 'tesoro-genius-act', 'motivo': 'Es del 23/12.'}]},
      open(os.path.join(AQUI, 'edicion-tarde.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('entran', len(NUEVAS), '· salen', [x['titulo'] for x in sale])
