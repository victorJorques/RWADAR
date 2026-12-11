# Entrega 2026-12-11 · fase 2: convierte lo que dejó el investigador de plataformas (grupos/plataformas/), con las decisiones
# de la coordinación del 11/12/2026, en lo que lee altas.py:
#   · altas-revisadas.json: 5 plataformas nuevas (AMINA Bank, Allfunds Blockchain, Finstreet, Justoken y Oceanpoint) con sus
#     fuentes, comprobaciones y textos en inglés; ninguna oferta nueva; candidatas que no entran, con su motivo (RealUnit se
#     queda en vigilancia por decisión de la coordinación);
#   · fuentes/lecturas-altas.json: las lecturas de hoy del investigador en el formato de esta carpeta (id, URL, hora UTC, HTTP,
#     copia y SHA-256). Solo entran con copia las que van a Git; de las demás queda el registro sin copia;
#   · cambios-textos-publicos.json: los textos base (public.plataformas) de plataformas que ya estaban y que cambian con la
#     migración 49 («Textos del radar (base)»): los tres de la investigación (Bit2Me STX, Securitize y Figure) y los que
#     obliga a cambiar el radar de hoy (Reality: su web ya no nombra al emisor; Zamanat: retiró el anuncio de su fondo).
# Las lecturas del investigador de ofertas las pasa lecturas-ofertas.py (fuentes/lecturas-inv-ofertas.json). Las copias que
# cita la entrega ya vienen sin nombres de personas (el investigador los retiró y recalculó el SHA-256).
#   python3 rwadar-app/data/verificaciones/2026-12-11-v2/montar-altas.py
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-11'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
# Decisión de la coordinación (11/12/2026): entran cinco; RealUnit se queda en vigilancia.
ENTRAN = ['amina-bank', 'allfunds-blockchain', 'finstreet', 'justoken', 'oceanpoint']
assert [a['slug'] for a in PROP['altas']] == ENTRAN + ['realunit']
ALTAS = [a for a in PROP['altas'] if a['slug'] in ENTRAN]
# Corrección de la revisión única (11/12, apta): el registro de la FSRA dice «Arranging Custody — Shares», que es organizar la
# custodia, no gestionarla. Se cambia en el aval y en el detalle de la licencia de Finstreet; el inglés ya decía «arranging
# custody of shares» y no cambia.
MAL, BIEN = 'gestionar la custodia de acciones', 'organizar la custodia de acciones'
for i, a in enumerate(ALTAS):
    if a['slug'] == 'finstreet':
        t = json.dumps(a, ensure_ascii=False)
        assert t.count(MAL) == 3 and t.count('custody of shares') == 2, (t.count(MAL), t.count('custody of shares'))
        ALTAS[i] = json.loads(t.replace(MAL, BIEN))
assert MAL not in json.dumps(ALTAS, ensure_ascii=False)

# ---------------------------------------------------------------- lecturas del investigador de plataformas
LP = lee('grupos', 'plataformas', 'fuentes', 'lecturas-2026-12-11.json')
# Las copias que cita la entrega (van a Git): las fuentes de las cinco altas, las dos fuentes nuevas de Bit2Me STX y
# Securitize y el comunicado de Figure (literales de la migración 49). Las demás son de candidatas en vigilancia o lecturas
# que no valieron (403, 502): se quedan en disco (.gitignore del ciclo) y aquí solo se apunta su lectura, sin copia.
CITADAS_P = [f['id'] for a in ALTAS for f in a['fuentes']] + ['cnmv-bit2me-stx', 'esma-dlt-autorizadas', 'figure-bonos-aaa']
assert len(set(CITADAS_P)) == len(CITADAS_P) == 17
lecturas = {}
for fid, l in LP.items():
    citada = fid in CITADAS_P
    e = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': None, 'sha256': l['sha256'],
         'nota': l['nota'] + ('' if citada else '; copia fuera de Git (candidata en vigilancia o lectura no válida)'), 'grupo': 'plataformas'}
    if citada:
        assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
        e['archivo'] = 'grupos/plataformas/' + l['archivo']
        assert sha(os.path.join(AQUI, e['archivo'])) == l['sha256'], f'plataformas/{fid}: la copia no es la apuntada'
    lecturas['inv-p-' + fid] = e
json.dump(dict(sorted(lecturas.items())), open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'a').write('\n')

# Todas las lecturas de hoy con copia (las de arriba y las de fuentes/lecturas-*.json).
TODAS = []
for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    for l in json.load(open(p, encoding='utf-8')).values():
        if l.get('archivo') and l['http'] == 200 and str(l['horaUtc']).startswith(FECHA) and not re.search(r'\.(pdf|bin)$', l['archivo']):
            TODAS.append(l)


def copia_de(url):
    return ' '.join(plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read()) for l in TODAS if l['url'] == url)


# ---------------------------------------------------------------- plataformas nuevas (tal como las propone el investigador)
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
# Finstreet va con «confirmada por el regulador» como propone el investigador (decisión de la coordinación): el permiso es de
# una sociedad del propio grupo (Finstreet Capital Limited, FSP 220148) y lo dicen el aval y la alerta «grupo_multi_entidad».
fin = next(p for p in PLATAFORMAS if p['slug'] == 'finstreet')
assert fin['radar']['licenciaRegistro']['estado'] == 'confirmada_regulador' and 'adgm-finstreet' in fin['radar']['licenciaRegistro']['fuentes']
assert any(a['codigo'] == 'grupo_multi_entidad' for a in fin['radar']['alertasCriticas']) and 'Finstreet Capital Limited' in fin['publica']['aval']
for p in PLATAFORMAS:
    citadas = set(sum([p['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in p['radar']['alertasCriticas']], []))
    assert citadas == {f['id'] for f in p['fuentes']}, (p['slug'], citadas ^ {f['id'] for f in p['fuentes']})
    # Cada comprobación, en la copia de hoy de su fuente.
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
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', json.dumps(p, ensure_ascii=False), re.I), p['slug']

# ---------------------------------------------------------------- textos públicos (aval, nota, web) de plataformas que ya estaban
# No van en el lote: son columnas de public.plataformas y cambian con «Textos del radar (base)» (migración 49). Aquí se
# comprueba cada cita en su copia de hoy y se guarda su inglés.
PUB = {p['slug']: p for p in lee('lectura-publica', 'plataformas-v2.json')}
CAMBIOS_TEXTOS = []
for c in PROP['cambiosTextos']:
    CAMBIOS_TEXTOS.append(c)
assert [(c['slug'], c['campo']) for c in CAMBIOS_TEXTOS] == [('bit2me-stx', 'aval'), ('securitize', 'aval'), ('figure', 'nota')]
# Los que obliga a cambiar el radar de hoy (no venían en las propuestas; ver cambios-radar.py, apartado 6):
U_REALITY = 'https://realityfinance.xyz/'
U_ZWEB, U_ZFAQ = 'https://www.zamanathq.com/', 'https://www.zamanathq.com/faq'
H = {l['url']: l['horaUtc'] for l in TODAS}
lit = lambda fid, url, literal: {'id': fid, 'url': url, 'literal': literal, 'horaUtc': H[url]}
Z_MOTIVO = ('Zamanat retiró de su web el anuncio de su fondo Zamanat Fund CEIC: la página respondió 404 el 11/12/2026 a la captura y a Chromium, y el fondo ya '
            'no figura en su lista de noticias ni en su mapa del sitio. El texto publicado describía ese fondo. Se cuenta lo que su web dice hoy (portada y '
            'preguntas frecuentes) y que el anuncio ya no está.')
CAMBIOS_TEXTOS += [
 {'slug': 'reality', 'campo': 'aval',
  'antes': 'Los rTokens los emite BG El Salvador, S.A. de C.V., que dice tener licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; no lo hemos comprobado en el registro.',
  'ahora': 'Hasta el 10/12/2026 su web decía que los rTokens los emite BG El Salvador, S.A. de C.V., con licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; el 11/12/2026 ya no lo dice. No lo hemos comprobado en el registro.',
  'ahoraEn': 'Until 10/12/2026 its website said that rTokens are issued by BG El Salvador, S.A. de C.V., with a Category I financial services provider licence under Article 19 of El Salvador’s Digital Asset Issuance Law; on 11/12/2026 it no longer says so. We have not checked it in the register.',
  'fuente': lit('reality-web', U_REALITY, 'Reality is a regulated RWA issuance platform bringing tokenized stocks to exchanges, wallets and financial platforms worldwide.'),
  'fuentesAdicionales': [lit('reality-web', U_REALITY, 'rTokens are tokenized representations of public equities offered by Reality')],
  'motivo': 'La portada de Reality ya no nombra el 11/12/2026 a la sociedad emisora ni su licencia (cuatro lecturas de hoy y el HTML que sirve a curl); la comprobación del 10/12/2026 sí encontró la frase. El texto publicado lo daba como algo que la empresa dice hoy: pasa a contarse como lo que decía hasta ayer. Va con el cambio de su bloque de licencia y de su alerta en el lote (cambios-radar.json).'},
 {'slug': 'zamanat', 'campo': 'web',
  'antes': 'https://www.zamanathq.com/zamanat-news/zamanat-fund-launch', 'ahora': U_ZWEB, 'ahoraEn': None,
  'fuente': lit('zamanat-web', U_ZWEB, 'Building the Global Market for Digital Shariah Assets'),
  'motivo': 'La página del anuncio del fondo responde 404 desde el 11/12/2026: el enlace de la ficha pasa a la portada de Zamanat.'},
 {'slug': 'zamanat', 'campo': 'aval',
  'antes': 'Zamanat promueve Zamanat Fund CEIC Limited, fondo cerrado del DIFC que dice estar regulado por la DFSA como fondo exento de crédito; lo gestiona Truleum Venture Partners y lo administra Apex Group.',
  'ahora': 'Su web no declara ninguna licencia propia. El anuncio de su fondo Zamanat Fund CEIC, que decía estar regulado por la DFSA (Dubái), ya no estaba en su web el 11/12/2026; no llegamos a comprobarlo en el registro.',
  'ahoraEn': 'Its website does not declare any licence of its own. The announcement of its Zamanat Fund CEIC fund, which said it was regulated by the DFSA (Dubai), was no longer on its website on 11/12/2026; we never got to check it in the register.',
  'fuente': lit('zamanat-web', U_ZWEB, 'Define your product, structure, and regulatory pathway across DIFC, ADGM, and other jurisdictions'),
  'motivo': Z_MOTIVO},
 {'slug': 'zamanat', 'campo': 'nota',
  'antes': 'Fondo de crédito privado a pymes del Golfo con un objetivo de hasta 100 millones de USD, anunciado el 10/09/2026, cuyas participaciones se emiten como tokens ZM1 en ZIGChain. Solo para clientes profesionales según la DFSA.',
  'ahora': 'Firma que coordina, para gestores de fondos y dueños de activos, la estructuración, la regulación, la tecnología y la distribución de productos de inversión tokenizados conformes a la sharía. No vende a particulares. El fondo de crédito a pymes que anunció el 10/09/2026 ya no figura en su web.',
  'ahoraEn': 'A firm that coordinates, for fund managers and asset owners, the structuring, regulation, technology and distribution of Shariah-aligned tokenised investment products. It does not sell to retail investors. The SME credit fund it announced on 10/09/2026 no longer appears on its website.',
  'fuente': lit('zamanat-web', U_ZWEB, 'Zamanat is the single accountable partner for Shariah-aligned tokenized investment products, coordinating sourcing, regulation, technology, and distribution into one accountable workflow.'),
  'fuentesAdicionales': [lit('zamanat-web', U_ZWEB, 'Built for operators, asset owners, and ecosystem partners'),
                         lit('zamanat-web', U_ZWEB, 'This website does not constitute an offer to sell or solicitation to buy securities'),
                         lit('zamanat-preguntas', U_ZFAQ, 'Zamanat is the Shariah-aligned orchestrator for tokenized investment products.')],
  'motivo': Z_MOTIVO},
]
for c in CAMBIOS_TEXTOS:
    assert PUB[c['slug']][c['campo']] == c['antes'], f"{c['slug']}.{c['campo']}: lo publicado hoy no es el «antes»"
    assert c['ahora'] != c['antes']
    for f in [c['fuente']] + c.get('fuentesAdicionales', []):
        t = copia_de(f['url'])
        assert t and plano(f['literal']) in t, f"{c['slug']}.{c['campo']}: «{f['literal'][:50]}» no está en la copia de hoy ({f['url']})"
    if c['campo'] != 'web':
        textos_en[c['ahora']] = c['ahoraEn']
        assert not re.search(r'oportunidad|garantiz|invierte|invertir en', c['ahora'], re.I), c['slug']
assert 'Salvador' not in copia_de(U_REALITY) and not re.search(r'CEIC|ZM1 |DFSA-regulated', copia_de(U_ZWEB) + copia_de(U_ZFAQ))
json.dump({'fecha': FECHA, 'cambios': CAMBIOS_TEXTOS}, open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'a').write('\n')

# El inglés de los textos del radar que cambian en plataformas que ya estaban (cambios-radar.py).
CR = lee('cambios-radar.json')
textos_en.update(CR.get('textosEn', {}))

# ---------------------------------------------------------------- candidatas que no entran (para el contraste y el informe)
VIG = [{'entidad': v['entidad'], 'motivo': v['motivo']} for v in PROP['vigilancia']]
VIG.insert(0, {'entidad': 'RealUnit', 'motivo': 'Decisión de la coordinación del 11/12/2026: el investigador la proponía como alta, pero el tamaño de entrada «Bajo» era una suposición sin fuente y no se comprobó su cotización en BX Swiss. Se queda en vigilancia; sus tres copias de hoy quedan en disco, fuera de Git.'})
DESCARTES = {
    'realunit': 'Vigilancia (decisión de la coordinación): tamaño de entrada sin fuente y cotización en BX Swiss sin comprobar.',
    '3era-limited': 'Vigilancia. El registro de la FSRA sí la inscribe, pero su web dio 403 dos veces; no se elude.',
    'mercado-bitcoin': 'Vigilancia. 403 de Cloudflare en su página de oferta pública; no se elude.',
}
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': [], 'plataformas': PLATAFORMAS, 'retiradas': [], 'cierres': {},
          'cambiosRadar': {}, 'descartes': DESCARTES, 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG,
          'noProcedePlataformas': [{'entidad': v['entidad'], 'motivo': v['motivo']} for v in PROP['noProcede']],
          'sinCambioPlataformas': [{'slug': v['slug'], 'motivo': v['motivo']} for v in PROP['sinCambio']]}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: 0 ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(textos_en)} textos con inglés, {len(CAMBIOS_TEXTOS)} textos públicos para la migración 49; {len(lecturas)} lecturas del investigador '
      f'({sum(1 for l in lecturas.values() if l["archivo"])} con copia en Git)')
