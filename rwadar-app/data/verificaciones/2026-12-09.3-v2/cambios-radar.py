# Entrega 2026-12-09.3 · escribe cambios-radar.json (lecturas a mano de hoy y cifras del día) y pone al día las
# comprobaciones de las fuentes cuya cifra del día cambió (rwadar-app/data/comprobaciones-fuentes.json).
#   python3 rwadar-app/data/verificaciones/2026-12-09.3-v2/cambios-radar.py
import json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.normpath(os.path.join(AQUI, '../../..'))
CF = os.path.join(APP, 'data', 'comprobaciones-fuentes.json')
L = json.load(open(os.path.join(AQUI, 'fuentes', 'lecturas-radar-2026-12-09.json'), encoding='utf-8'))
radar = json.load(open(os.path.join(AQUI, '..', '2026-12-09.2-v2', 'radar-canonico-26.json'), encoding='utf-8'))
plat = {p['slug']: p for p in radar['plataformas']}
texto_cf = open(CF, encoding='utf-8').read()
C = json.loads(texto_cf)['fuentes']

# Cifras del día: (id, patrón de antes, patrón de hoy, motivo)
CIFRAS = [
 ('bitfinex-securities-web', r'1\.073267 USDt 1 USDt', r'1\.073256 USDt 1 USDt', 'Precio del día de USTBL: hoy 1,073256 USDt. El texto del radar no lleva esa cifra y no cambia.'),
 ('bitwise-pplus', r'\$36\.974M', r'\$36\.964M', 'Depósitos del día de la bóveda: hoy 36,964 millones de dólares (redondeado, 37,0). El texto del radar cambia solo la fecha.'),
 ('chinaamc-fondo-usd', r'Class F USD USD 08-12-2026 104\.9232', r'Class F USD USD 09-12-2026 104\.9342', 'Valor liquidativo del día de la clase F en dólares: hoy 104,9342 USD (09/12/2026). El texto del radar se actualiza con esa cifra.'),
 ('nexbridge-emisiones', r'Último Precio \$1\.0731 Oferta Circulante 30,125,140 Valor Neto del Activo \$32,320,689', r'Último Precio \$1\.0733 Oferta Circulante 30,125,140 Valor Neto del Activo \$32,325,599', 'Cifras del día de USTBL: hoy último precio de 1,0733 USD y valor neto del activo de 32.325.599 USD (misma oferta circulante). El texto del radar se actualiza con esas cifras.'),
 ('panthertrade-cumfu', r'104\.9222', r'104\.9331', 'Precio del día: hoy 104,9331 USD (09/12, 04:54 HKT). El texto del radar se actualiza con esa cifra.'),
 ('panthertrade-camff', r'103\.2589', r'103\.2765', 'Precio del día: hoy 103,2765 HKD (09/12, 06:24 HKT). El texto del radar se actualiza con esa cifra.'),
 ('plume-vaults', r'\$267\.9M TVL', r'\$268\.3M TVL', 'Total depositado del día: hoy 268,3 millones de dólares en 14 bóvedas. El texto del radar se actualiza con esa cifra.'),
 ('stake-tokenized', r'start from AED 2,000', r'start from \$500', 'La web da hoy el mínimo en dólares: «start from $500» (antes «start from AED 2,000», unos 545 USD). El texto del radar se actualiza con esa cifra.'),
]
cambiadas = []
for fid, antes, ahora, motivo in CIFRAS:
    viejo = C[fid]
    assert antes in viejo, (fid, antes)
    nuevo = [ahora if p == antes else p for p in viejo]
    linea_v = f'    "{fid}": ' + json.dumps(viejo, ensure_ascii=False)
    linea_n = f'    "{fid}": ' + json.dumps(nuevo, ensure_ascii=False)
    if linea_v in texto_cf:
        texto_cf = texto_cf.replace(linea_v, linea_n)
    else:
        assert linea_n in texto_cf, fid
    C[fid] = nuevo
    cambiadas.append({'id': fid, 'motivo': motivo, 'antes': viejo, 'ahora': nuevo})
open(CF, 'w', encoding='utf-8').write(texto_cf)
assert json.loads(texto_cf)['fuentes'] == C

CIFRA_DIA = 'Cifra del día: la captura y la lectura posterior pueden dar valores distintos (cambian a lo largo del día); vale la lectura con Chromium, contrastada con las comprobaciones de hoy.'
MOTIVOS = {
 'panthertrade-cumfu': CIFRA_DIA, 'panthertrade-camff': CIFRA_DIA, 'bitfinex-securities-web': CIFRA_DIA, 'plume-vaults': CIFRA_DIA,
 'bitwise-pplus': CIFRA_DIA, 'chinaamc-fondo-usd': CIFRA_DIA, 'nexbridge-emisiones': CIFRA_DIA,
 'stake-tokenized': 'La web da hoy el mínimo en dólares en lugar de dírhams; leída otra vez con Chromium y contrastada con las comprobaciones de hoy.',
 'tribe-web': 'La respuesta del mínimo está plegada; leída con Chromium y el texto completo.',
 'bondea-duk': 'Las respuestas de las preguntas frecuentes están plegadas; leídas con Chromium y el texto completo.',
 'colb-web': 'La captura se quedó con el aviso de cookies; leída otra vez con Chromium y el texto completo (el pie legal va en los datos de la página).',
 'kucoin-anuncio-xstocks': 'La captura da la hora del anuncio en otro huso horario; leída otra vez con Chromium (hora de España).',
 'mesh-sobre': 'La captura y la primera lectura recibieron un error 502 del servidor de Mesh; minutos después la página respondió 200 y se leyó con Chromium.',
 'token-city-cnmv-erir': 'La captura devolvió la ficha de la CNMV con los acentos como entidades HTML; leída otra vez con Chromium.',
 'hausera-c16-emision': 'Mismo documento de emisión de Cartagena 16 (la copia de hoy, sin nombres de personas, es línea a línea la del 08/12 salvo el pie de página del visor); la extracción del texto da «no Registro 251» en lugar de «nº Registro 251» (el símbolo º sale como «o»). Dice lo mismo. Solo lectura: la ficha de Cartagena 16 y Hausera no se tocan.',
 'edinet-dsquare-shinsapporo-registro': 'La captura no extrajo el texto japonés del PDF (faltaban los datos de idioma de poppler); descargado con Chromium y extraído con pdftotext con poppler-data. La copia, sin nombres de personas, es idéntica a la del 08/12 (mismo SHA-256).',
 'paxg-occ': 'La captura automática recibió una redirección a la portada de la OCC en lugar del PDF; descargado otra vez con Chromium (petición directa, sin sesión), el PDF se lee entero.',
 'spiko-regafi-pasaporte-es': 'La página de REGAFI pinta sus datos con JavaScript; se lee la API pública de pasaportes salientes del mismo registro.',
 'shard-web': 'La captura se quedó con la página a medio pintar; el servidor sí envía la página entera, y se lee su HTML con curl, sin sesión.',
 'token-city-exchange': None,
}
SIN_PATRONES = {'hausera-c16-emision': 'El patrón «Ursus-3 Capital AV, S\\.A \\(nº Registro 251\\)» no casa solo porque el visor extrae «nº» como «no»; el literal de la copia es «Ursus-3 Capital AV, S.A (no Registro 251)».'}
EXTRA = {'hausera-c16-emision': ['no es considerado un folleto informativo', 'Entidad Responsable Inscripción y Registro (ERIR) Ursus-3 Capital AV, S.A (no Registro 251']}
plano = lambda s: re.sub(r'[\s ]+', ' ', s)
manuales = {}
for fid, motivo in MOTIVOS.items():
    l = L.get('radar-' + fid)
    if not l or l['http'] != 200 or motivo is None:
        continue
    copia = plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read())
    literales = []
    for p in C[fid]:
        m = re.search(p, copia, re.I)
        if m: literales.append(m.group(0))
        else: assert fid in SIN_PATRONES, (fid, p)
    literales += EXTRA.get(fid, [])
    via = 'curl' in l['nota']
    metodo = (('API pública de REGAFI (prd-banque-passeports-sortants), leída con curl (agente por defecto)' if 'regafi' in fid else
               'HTML público leído con curl (agente por defecto, sin sesión); la copia es su texto, sin etiquetas') if via else
              ('PDF descargado con Chromium (lector estándar acceso/leer.mjs, petición directa, sin sesión)' if 'PDF' in l['nota'] else
               'Página leída con Chromium (lector estándar acceso/leer.mjs, sin sesión)'))
    if 'nombres de personas retirados' in l['nota']: metodo += '; nombres de personas retirados'
    metodo += f"; copia en {l['archivo']} (SHA-256 {l['sha256']}, {l['horaUtc']})"
    e = {'motivo': motivo, 'metodo': metodo, 'url': l['url'],
         'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}, 'literales': literales}
    if fid in SIN_PATRONES: e['sinPatrones'] = SIN_PATRONES[fid]
    manuales[fid] = e

def cambia(slug, campo, antes, ahora):
    d = json.loads(json.dumps(plat[slug][campo]))
    assert antes in d['detalle'], (slug, antes)
    d['detalle'] = d['detalle'].replace(antes, ahora)
    return d
P = {
 'bitwise-onchain': {'estadoOperativo': cambia('bitwise-onchain', 'estadoOperativo', '37,0 millones de dólares el 08/12/2026', '37,0 millones de dólares el 09/12/2026')},
 'chinaamc-hk': {'estadoOperativo': cambia('chinaamc-hk', 'estadoOperativo', '104,9232 USD el 08/12/2026', '104,9342 USD el 09/12/2026')},
 'nexbridge': {'estadoOperativo': cambia('nexbridge', 'estadoOperativo', 'valor liquidativo total de 32.320.689 USD y último precio de 1,0731 USD', 'valor liquidativo total de 32.325.599 USD y último precio de 1,0733 USD')},
 'panthertrade': {'estadoOperativo': cambia('panthertrade', 'estadoOperativo', 'Su web daba el 08/12/2026 precio para CUMFU/USD (104,9222 USD) y CAMFF/HKD (103,2589 HKD)', 'Su web daba el 09/12/2026 precio para CUMFU/USD (104,9331 USD) y CAMFF/HKD (103,2765 HKD)')},
 'plume': {'estadoOperativo': cambia('plume', 'estadoOperativo', '267,9 millones de dólares depositados el 08/12/2026', '268,3 millones de dólares depositados el 09/12/2026')},
 'stake': {'estadoOperativo': cambia('stake', 'estadoOperativo', 'desde 2.000 AED (unos 545 USD)', 'desde 500 USD')},
}
# Token City: su web de mercado (exchange.token-city.com) respondió hoy 403 «Intento de acceso no autorizado» a la captura,
# a Chromium (14:25, 14:27, 14:30, 14:31 y 14:36 UTC) y a curl; no se elude. Se retira esa fuente y Token City queda solo con
# lo que dice hoy la CNMV (sus dos registros, leídos hoy).
tc = plat['token-city']
assert tc['alertasCriticas'][0]['codigo'] == 'lanzamiento' and tc['alertasCriticas'][0]['fuentes'] == ['token-city-exchange']
P['token-city'] = {
 'estadoOperativo': {'estado': 'observada', 'detalle': 'En la CNMV lleva el registro de una emisión: acciones de Series A Grupo UAE por 60.000 €, inscrita el 06/11/2026. Su web de mercado no se dejó leer el 09/12/2026 (respondió «acceso denegado» a una visita normal), así que hoy no podemos decir si anuncia alguna oferta.', 'fuentes': ['token-city-cnmv-erir']},
 'acceso': {'estado': 'no_verificable', 'detalle': 'La CNMV la inscribe como agencia de valores (n.º 334), pero su web, donde se registran los inversores, no se dejó leer el 09/12/2026: hoy no podemos confirmar a quién admite ni si hay alguna emisión en la que invertir.', 'fuentes': ['token-city-cnmv-esi']},
 'alertasCriticas': [a for a in tc['alertasCriticas'] if a['codigo'] != 'lanzamiento'],
}
RETIRADAS = {'token-city-exchange': 'Su web de mercado respondió el 09/12/2026 con un 403 («Intento de acceso no autorizado») a la captura, a Chromium sin sesión (cinco intentos entre las 14:25 y las 14:36 UTC) y a curl; no se elude. Lo que solo respaldaba esa página (ninguna oferta abierta, CANDO1 «En estudio», inversores admitidos) deja de afirmarse: Token City queda con lo que dice hoy la CNMV.'}
salida = {
 'fecha': '2026-12-09', 'etiqueta': '2026-12-09.3',
 'nota': 'Comprobación del radar entero el 09/12/2026, para re-fechar sus fuentes y sus plataformas al entrar DBS y NORVAULT con fuentes de hoy. Lo que la captura no pudo confirmar se leyó a mano ese día, como aquí se apunta (copia en fuentes/, hora UTC y SHA-256).',
 'fuentes': {}, 'comprobacionesCambiadas': cambiadas, 'verificacionesManuales': manuales,
 'sustituciones': {}, 'fuentesNuevas': [], 'retiradas': RETIRADAS, 'plataformas': P,
}
json.dump(salida, open(os.path.join(AQUI, 'cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-radar.json'), 'a').write('\n')
print(len(cambiadas), 'comprobaciones cambiadas;', len(manuales), 'lecturas a mano;', len(P), 'plataformas')
for slug, c in P.items(): print(' ', slug, '·', c['estadoOperativo']['detalle'][:140])
