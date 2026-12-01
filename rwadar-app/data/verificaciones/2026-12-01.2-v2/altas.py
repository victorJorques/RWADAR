# Entrega 2026-12-01.2 · la investigación del 01/12/2026 de la dirección («Actualiza RWAdar hoy… solo quiero que añadas esto,
# pero que sigas manteniendo Hausera la primera de inicio, la primera de ofertas, la primera en plataforma y que no toques
# nada de lo que ya hemos realizado»). Sobre la 2026-12-01 (lanzamiento de Cartagena 16), que no se toca: la plataforma
# Hausera y la oferta Cartagena 16 quedan idénticas y Cartagena 16 sigue la primera del escaparate.
#
# Cada dato, comprobado hoy en su fuente primaria leída como visitante (fuentes/lecturas-2026-12-01.json y
# fuentes/lecturas-plataformas.json, con sus copias y su SHA-256). Lo que cambia:
#   · ACTUALIZACIONES: 10 ofertas publicadas releídas hoy. Cambian sus cifras MUFG Kioicho (ya admite solicitudes: pasa
#     de «en camino» a principales), Bondea VPH Riga VI (585.000 € de 750.000 €, 4 días), CONDA devolo (366.000 € de
#     500.000 €, 9 días) e Invesco IROXX (foto del 30/11). TOHKN (IBER1, MMLTI1, RNCRrev), MilAires, Nomura Landport y
#     Franklin OnChain Euro siguen igual y se re-fechan.
#   · OFERTAS: Spiko UK T-Bills (UKTBL), fondo monetario en libras que Spiko solo distribuye en Francia.
#   · PLATAFORMAS: las de plataformas_borrador.py (motivo de cada descarte en DESCARTES).
#
# No entran (y por qué) de la investigación: los bStocks de Binance (Tencent, MiniMax, Z.AI, Take-Two) y RWA Earn (la web
# de Binance no deja leer sus anuncios sin un control anti-bots: no se elude); Streamex GLDY por Equity Trust (solo
# acreditados de EE. UU.; sec.gov da 403); WisdomTree SPXUX, TECHX y WTGXX en Singapur, los fondos de Centrifuge
# (Schroders, Janus Henderson, Anemoy, NYLIM), kTW50, JX, FACTR y Fidelity por DigiFT (institucionales o acreditados);
# GreatX (cualificados; su comunicado da 403); InvestaX (Matrixdock, GetSolar, Franklin SG, XAUm: solo registran
# interés); Aviva (sin mínimo ni elegibilidad publicados); Obligate oTFY (desde 100.000 USD, profesionales); OUSG por
# HashKey (canal de profesionales de un producto ya conocido); Spiko SAFO (la clase EUR ya está publicada como Spiko
# Smart Cash Euro; las de USD, GBP y CHF son clases del mismo fondo); HSBC HKD clase SD, BlackRock HKD y Amundi STOXX
# Europe 600 (ya publicadas); Tokenkey (sale en noticias); Liqi (la web da 403 hoy: la ficha conserva su fecha del
# 26/11); los casos de vigilancia V01-V25 (cerrados, solo para adjudicatarios, pilotos o sin instrumento).
#   python3 rwadar-app/data/verificaciones/2026-12-01.2-v2/altas.py
import json, os, re, copy, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA, FES = '2026-12-01', '01/12/2026'
EDITORIAL = 'Referencia editorial gratuita. El proveedor comprueba admisión, condiciones y riesgos; RWAdar no recibe dinero de inversiones.'
FUERA_UE = 'No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.'
L = json.load(open(os.path.join(AQUI, 'fuentes/lecturas-2026-12-01.json')))
U = {k: v['url'] for k, v in L.items()}
BASE = os.path.join(AQUI, '..', '2026-12-01-v2')
ESC = json.load(open(os.path.join(BASE, 'escaparate-publicacion.json')))
DOC = json.load(open(os.path.join(BASE, 'documentacion-ofertas.json')))
TRANS = json.load(open(os.path.join(AQUI, '..', '..', '..', '..', 'rwadar-editorial-source', 'ofertas', 'transparencia.json')))
PROTEGIDAS = {'hausera-cartagena-16'}
plano = lambda t: re.sub(r'\s+', ' ', t)
copia = lambda fid: plano(open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read())

def dice(fid, *literales):
    for x in literales: assert plano(x) in copia(fid), (fid, x)

# ------------------------------------------------------------------ actualizaciones de ofertas publicadas
# Cada cambio es un reemplazo exacto (tiene que estar en el texto publicado) y cada cifra nueva se comprueba en la copia
# de hoy. Después se re-fecha la ficha entera: todas sus fuentes se leyeron hoy (lo comprueba preparar-entrega.mjs).
def redatar(x):
    if isinstance(x, dict):
        return {k: (FECHA if k in ('verificadaEl', 'fechaConsulta', 'consultadaEl', 'revisadaEl') and isinstance(v, str) else redatar(v)) for k, v in x.items()}
    if isinstance(x, list): return [redatar(v) for v in x]
    return x

def reemplazar(obj, viejo, nuevo):
    t = json.dumps(obj, ensure_ascii=False)
    if viejo.startswith('"'): v, n = viejo, nuevo  # fragmento JSON literal («"clave": "valor"»)
    else: v, n = json.dumps(viejo, ensure_ascii=False)[1:-1], json.dumps(nuevo, ensure_ascii=False)[1:-1]
    assert t.count(v) >= 1, ('no está', viejo)
    return json.loads(t.replace(v, n))

def actualizar(slug, cambios=(), campos=None, notas=''):
    o = copy.deepcopy(next(x for x in ESC['ofertas'] if x['slug'] == slug)); d = copy.deepcopy(DOC[slug])
    t = copy.deepcopy(TRANS['ofertas'][slug])
    for viejo, nuevo in cambios:
        par = reemplazar({'o': o, 'd': d}, viejo, nuevo); o, d = par['o'], par['d']
    if campos: o.update(campos)
    o, d = redatar(o), redatar(d)
    anadida = t['anadidaEl']; t = redatar(t); t['anadidaEl'] = anadida
    return {'slug': slug, 'oferta': o, 'documentacion': d, 'transparencia': t, 'nota': notas}

# Lo que dicen hoy las fuentes (comprobado en las copias).
dice('daiwa-st', '2026年12月1日～', '2026年12月8日※1', 'オンライン申込期間は、2026年12月1日6:00～2026年12月3日12:00の予定です。')
dice('bondea-riga-vi', 'Liko 4 dienos', 'Surinkta: 585 000 €', 'Tikslas: 750 000 €', '9%-10.50%', 'Obligacijos kaina 1000 EUR')
dice('bondea-projektai', 'Surinkta: 585 000 € Tikslas: 750 000 €')
dice('conda-kampagne', '9 Tage', '366.000 € investiert', 'Ziel: 500.000 €', 'DE000A5GS1B8/A5GS1B (Geldzins) DE000A5GS1A0/A5GS1A (Sachzins)',
     'die Barverzinsung beträgt 7 % p.a.')
dice('superstate-iroxx', '$10,093,016', '3,63%', '3,43%', '0.36%/0.20%', 'AS OF NOV 30, 2026')
dice('tohkn-iber1-en', 'Status Open', '7.00% for the First Tranche')
dice('tohkn-mmlti1', 'Status Open', '6.20% for the First Tranche')
dice('tohkn-rncrrev-en', 'Status Open', 'target IRR of 15%–20%')
dice('raiz-proyectos', 'Disponible MilAires')
dice('raiz-milaires', 'Disponible', '7,8%')
dice('nomura-st12', '申込期間\t2026年12月7日（月）～12月18日（金）'.replace('\t', ' '))
dice('franklin-euro', 'The new Fund will be available to retail investors in Austria, France, Germany, Luxembourg, the Netherlands, Portugal and Spain, and to institutional investors in Italy and Switzerland.')

ACTUALIZACIONES = [
  actualizar('mufg-realty-token-kioicho', [
      ('MUFG Realty Token: oficinas del Tokyo Garden Terrace Kioicho, solicitudes del 1 al 8 de diciembre',
       'MUFG Realty Token: oficinas del Tokyo Garden Terrace Kioicho, solicitudes abiertas hasta el 8 de diciembre'),
      ('Se solicitan del 01/12 al 08/12/2026 en Daiwa Securities', 'Se solicitan hasta el 08/12/2026 en Daiwa Securities (en línea, hasta el 03/12)'),
      ('Solicitudes del 01/12 al 08/12/2026; en línea, hasta el 03/12 a las 12:00 (hora de Japón).',
       'Solicitudes abiertas hasta el 08/12/2026; en línea, solo hasta el 03/12 a las 12:00 de Japón (las 4:00 en España). Daiwa decide la asignación.')],
    {'coleccion': 'principales', 'estadoRevision': 'actual'},
    'Daiwa ya admite solicitudes (01/12 al 08/12/2026): pasa de «en camino» a principales.'),
  actualizar('bondea-vph-riga-vi', [
      ('El 28/11 llevaba 415.000 € de 750.000 € y le quedaban 7 días.', 'El 01/12 llevaba 585.000 € de 750.000 € y le quedaban 4 días.'),
      ('(consultada el 28/11/2026)', '(consultada el 01/12/2026)'),
      ('415.000 € de 750.000 € (28/11/2026)', '585.000 € de 750.000 € (01/12/2026)'),
      ('Quedaban 7 días el 28/11/2026', 'Quedaban 4 días el 01/12/2026'),
      ('El 28/11/2026 llevaba 415.000 € y le quedaban 7 días.', 'El 01/12/2026 llevaba 585.000 € y le quedaban 4 días.'),
      ('Estado de la oferta · 28/11/2026', 'Estado de la oferta · 01/12/2026'),
      ('415.000 € de 750.000 €; quedaban 7 días', '585.000 € de 750.000 €; quedaban 4 días'),
      ('Ficha del proyecto (Surinkta, Tikslas, Liko 7 dienos).', 'Ficha del proyecto (Surinkta, Tikslas, Liko 4 dienos); el listado de proyectos da la misma cifra.'),
      ('"fechaDato": "2026-11-28"', '"fechaDato": "2026-12-01"')],
    None, 'Captado 585.000 € de 750.000 €; quedan 4 días (ficha y listado coinciden hoy).'),
  actualizar('conda-devolo-bono-2026', [
      ('(consultado el 27/11/2026)', '(consultado el 01/12/2026)'),
      ('el 27/11/2026 quedaban 13 días de campaña.', 'el 01/12/2026 llevaba 366.000 € de un objetivo de 500.000 € y quedaban 9 días de campaña.')],
    None, '366.000 € de 500.000 €; quedan 9 días.'),
  actualizar('superstate-invesco-iroxx', [
      ('"mostrada": "3,61 %"', '"mostrada": "3,63 %"'),
      ('Rentabilidad SEC a 7 días a 26/11/2026 (3,41 % sin la renuncia de comisiones), según Superstate (consultada el 28/11/2026).',
       'Rentabilidad SEC a 7 días a 30/11/2026 (3,43 % sin la renuncia de comisiones), según Superstate (consultada el 01/12/2026).'),
      ('10.087.998 USD (26/11/2026)', '10.093.016 USD (30/11/2026)'),
      ('Superstate da a 26/11/2026 un patrimonio de 10.087.998 USD y una rentabilidad SEC a 7 días del 3,61 % (3,41 % sin la renuncia de comisiones).',
       'Superstate da a 30/11/2026 un patrimonio de 10.093.016 USD y una rentabilidad SEC a 7 días del 3,63 % (3,43 % sin la renuncia de comisiones).'),
      ('3,61 % SEC a 7 días (3,41 % sin subvención) a 26/11/2026', '3,63 % SEC a 7 días (3,43 % sin subvención) a 30/11/2026'),
      ('Ficha de IROXX en Superstate, datos a 26/11/2026; rentabilidad pasada.', 'Ficha de IROXX en Superstate, datos a 30/11/2026; rentabilidad pasada.'),
      ('"fechaDato": "2026-11-26"', '"fechaDato": "2026-11-30"')],
    None, 'Foto del 30/11: 10.093.016 USD, 3,63 % SEC a 7 días (3,43 % sin subvención).'),
  actualizar('tohkn-iber1', [('(consultado el 27/11/2026)', '(consultado el 01/12/2026)')], None, 'Sigue «Open», 7,00 %.'),
  actualizar('tohkn-mmlti1', [('(consultado el 27/11/2026)', '(consultado el 01/12/2026)')], None, 'Sigue «Open», 6,20 %.'),
  actualizar('tohkn-rncrrev', [], None, 'Sigue «Open», TIR objetivo 15–20 % (no se muestra como rentabilidad).'),
  actualizar('raiz-milaires-devoto', [
      ('Estado de la oferta · 29/11/2026', 'Estado de la oferta · 01/12/2026'), ('"fechaDato": "2026-11-29"', '"fechaDato": "2026-12-01"')],
    None, 'Sigue disponible; los otros proyectos de Raíz, agotados (no se usan sus cifras).'),
  actualizar('nomura-landport-tokai-obu-yokohama-sugita', [
      ('Estado de la oferta · 29/11/2026', 'Estado de la oferta · 01/12/2026'), ('"fechaDato": "2026-11-29"', '"fechaDato": "2026-12-01"')],
    None, 'Sigue en camino: solicitudes del 07/12 al 18/12/2026.'),
  actualizar('franklin-onchain-euro-liquidity', [], None, 'Comunicado igual; la disponibilidad por país ya estaba (minoristas en 7 países, España incluida).'),
]
for a in ACTUALIZACIONES: assert a['slug'] not in PROTEGIDAS
# La rentabilidad de Bondea en la ficha (literal) cita la consulta de hoy; la de CONDA también.
for a in ACTUALIZACIONES:
    for f in a['documentacion']['disponibilidad']['fuentes']:
        fid = next(k for k, v in L.items() if v['url'] == f['url'])
        partes = [x for x in re.split(r' … | · ', f['literal']) if x.strip()]
        assert all(plano(x) in copia(fid) for x in partes), (a['slug'], fid, f['literal'])

# ------------------------------------------------------------------ ofertas nuevas
def aviso(t, tono='warn'): return {'texto': t, 'tono': tono, 'esAntiguedad': False, 'verificadaEl': FECHA}
def ref(etiqueta, valor, fid, fechaDato, alcance): return {'etiqueta': etiqueta, 'valor': valor, 'fechaDato': fechaDato, 'fechaConsulta': FECHA, 'fuente': U[fid], 'alcance': alcance}
def tr(fid, titulo): return {'titulo': titulo, 'url': U[fid]}
def crit(cumple, motivo, fid, titulo): return {'cumple': cumple, 'motivo': motivo, 'fuente': tr(fid, titulo), 'consultadaEl': FECHA}
def lit(fid, titulo, literal):
    assert plano(literal) in copia(fid), (fid, literal)
    return {'url': U[fid], 'titulo': titulo, 'literal': literal, 'consultadaEl': FECHA}
def disp(admitidos, excluidos, con, fuentes, nota, nota_en):
    return {'admitidos': admitidos, 'excluidos': excluidos, 'conRequisitos': con, 'fuentes': fuentes, 'nota': nota, 'notaEn': nota_en, 'verificadaEl': FECHA}

def oferta(slug, plataforma, nombre_plat, titulo, categoria, pais, moneda, coleccion, disponible, eu, resumen, url_fid, rent, metricas, avisos, fuentes_fids,
           descripcion, caracteristicas, referencias, disponibilidad, transparencia, editorial):
    return {'oferta': {'slug': slug, 'tipo': 'rendimiento', 'titulo': titulo, 'plataformaSlug': plataforma, 'plataformaNombre': nombre_plat,
                       'categoria': categoria, 'pais': pais, 'resumen': resumen, 'url': U[url_fid], 'cta': 'Ver fuente', 'imagenAlt': titulo,
                       'verificadaEl': FECHA, 'vigenciaDias': 7, 'permanente': False, 'disponibleEs': disponible, 'eu': eu,
                       'fueraLadrillo': categoria != 'Inmobiliario', 'puntuacion': None, 'rentabilidad': rent, 'precio': None,
                       'estadoRevision': 'actual' if coleccion == 'principales' else 'no_verificable',
                       'coleccion': coleccion, 'moneda': moneda, 'patrocinada': False, 'metricas': metricas,
                       'avisos': [aviso(EDITORIAL)] + [a if isinstance(a, dict) else aviso(a) for a in avisos], 'fuentesActuales': [U[f] for f in fuentes_fids]},
            'documentacion': {'revisadaEl': FECHA, 'descripcion': descripcion, 'fuentes': list(dict.fromkeys(U[f] for f in fuentes_fids)),
                              'caracteristicas': caracteristicas, 'referencias': referencias, 'disponibilidad': disponibilidad},
            'transparencia': {'verificadaEl': FECHA, 'anadidaEl': FECHA, **transparencia},
            'editorial': editorial}

from ofertas_nuevas import construir_ofertas  # noqa: E402  (Spiko UK T-Bills)
OFERTAS = construir_ofertas(globals())

# ------------------------------------------------------------------ plataformas nuevas
sys.path.insert(0, AQUI)
import plataformas_borrador as PB  # noqa: E402
PLATAFORMAS = PB.PLATAFORMAS
DESCARTES = PB.DESCARTES
LP = json.load(open(os.path.join(AQUI, 'fuentes/lecturas-plataformas.json')))

if __name__ == '__main__':
    salida = {'fecha': FECHA, 'regiones': getattr(PB, 'REGIONES', []), 'plataformas': PLATAFORMAS, 'ofertas': OFERTAS,
              'actualizaciones': ACTUALIZACIONES, 'descartesPlataformas': DESCARTES}
    json.dump(salida, open(os.path.join(AQUI, 'altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    open(os.path.join(AQUI, 'altas.json'), 'a').write('\n')
    print(f'altas.json: {len(PLATAFORMAS)} plataformas, {len(OFERTAS)} ofertas nuevas y {len(ACTUALIZACIONES)} actualizaciones')
