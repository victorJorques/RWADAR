# Entrega 2026-12-12 · convierte lo que dejó la investigación de plataformas del día (grupos/plataformas/propuestas.py →
# propuestas.json, a partir del documento del 12/12/2026) en lo que lee altas.py:
#   · altas-revisadas.json: 12 plataformas nuevas (Landtoken, R3AL Business, AndX, LiquidManzana, Toqen Kâpital, AVENKIRA,
#     Bosko, BlockInvest, FCX, Zerocap, Nexfolio y SBI Digital Markets) con sus fuentes, comprobaciones y textos en inglés; la
#     retirada de NORVAULT Bacon Series 001 (cerró el 11/12/2026); las candidatas que no entran, con su motivo;
#   · fuentes/lecturas-altas.json: las lecturas de hoy de esas fuentes en el formato de esta carpeta (id, URL, hora UTC, HTTP,
#     copia y SHA-256). Solo entran con copia las que van a Git; de las demás queda el registro sin copia;
#   · cambios-textos-publicos.json: los textos base (public.plataformas) de AMINA, Finstreet y Libeara que cambian (migración 50).
# Las copias que cita la entrega van sin nombres de personas (recortar-copias.py).
#   python3 rwadar-app/data/verificaciones/2026-12-12-v2/montar-altas.py
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-12'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
ENTRAN = ['landtoken', 'r3al-business', 'andx', 'liquidmanzana', 'toqen-kapital', 'avenkira', 'bosko', 'blockinvest', 'fcx', 'zerocap',
          'nexfolio', 'sbi-digital-markets']
assert [a['slug'] for a in PROP['altas']] == ENTRAN
ALTAS = PROP['altas']

# ---------------------------------------------------------------- lecturas de la investigación de plataformas
LP = lee('grupos', 'plataformas', 'fuentes', 'lecturas-2026-12-12.json')
CITADAS_P = [f['id'] for a in ALTAS for f in a['fuentes']]
assert len(set(CITADAS_P)) == len(CITADAS_P) == 19
# Dos lecturas de registros que respaldan textos base de plataformas que ya estaban (migración 50): también van a Git.
CITADAS_TEXTOS = ['adgm-finstreet-global-markets', 'mas-libeara']
lecturas = {}
for fid, l in LP.items():
    citada = fid in CITADAS_P or fid in CITADAS_TEXTOS
    e = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': None, 'sha256': l['sha256'],
         'nota': l['nota'] + ('' if citada else '; copia fuera de Git (no se cita en esta entrega o la lectura no valió)'), 'grupo': 'plataformas'}
    if citada:
        assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
        e['archivo'] = 'grupos/plataformas/' + l['archivo']
        assert sha(os.path.join(AQUI, e['archivo'])) == l['sha256'], f'plataformas/{fid}: la copia no es la apuntada'
        locales = {m.split('@')[0].lower() for m in re.findall(r'[\w.+-]+@[\w-]+\.\w+', open(os.path.join(AQUI, e['archivo']), encoding='utf-8').read())}
        locales = {x for x in locales if not x.endswith('emailcontact')}   # el registro de ADGM pega «Email» y «contact@» sin espacio
        assert locales <= {'info', 'hello', 'media', 'compliance', 'comercio', 'media.relations', 'contact', 'rgpd', 'privacy', 'support', 'soporte', 'legal', 'press', 'sales', 'team', 'dpo'}, f'{fid}: correo con nombre {locales}'
    lecturas['inv-p-' + fid] = e
json.dump(dict(sorted(lecturas.items())), open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'a').write('\n')

TODAS = []
for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    for l in json.load(open(p, encoding='utf-8')).values():
        if l.get('archivo') and l['http'] == 200 and str(l['horaUtc']).startswith(FECHA) and not re.search(r'\.(pdf|bin)$', l['archivo']):
            TODAS.append(l)


def copia_de(url):
    return ' '.join(plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read()) for l in TODAS if l['url'] == url)


# ---------------------------------------------------------------- plataformas nuevas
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
for p in PLATAFORMAS:
    citadas = set(sum([p['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in p['radar']['alertasCriticas']], []))
    assert citadas == {f['id'] for f in p['fuentes']}, (p['slug'], citadas ^ {f['id'] for f in p['fuentes']})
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
    sin_patrones = json.dumps({k: v for k, v in p.items() if k != 'comprobaciones'}, ensure_ascii=False)
    assert not re.search(r'oportunidad|garantiz|invierte|invertir en', sin_patrones, re.I), p['slug']
    # La única licencia «confirmada por el regulador» de hoy se apoya en una fuente del regulador leída hoy.
    if p['radar']['licenciaRegistro']['estado'] == 'confirmada_regulador':
        assert p['slug'] == 'sbi-digital-markets' and p['radar']['licenciaRegistro']['fuentes'] == ['mas-sbi-digital-markets']

# ---------------------------------------------------------------- textos base de plataformas que ya estaban (migración 50)
PUB = {p['slug']: p for p in lee('lectura-publica', 'plataformas-v2.json')}
LRAD = lee('fuentes', 'lecturas-radar-2026-12-12.json')
def fuente_p(fid, literal):
    l = LP[fid]
    return {'id': fid, 'url': l['url'], 'literal': literal, 'horaUtc': l['horaUtc']}
CAMBIOS_TEXTOS = [
 {'slug': 'amina-bank', 'campo': 'nota', 'antes': PUB['amina-bank']['nota'],
  'ahora': 'Banco suizo especializado en criptoactivos. El 10/12/2026 anunció que sus clientes elegibles pueden acceder desde el propio banco a fondos monetarios tokenizados de grandes gestoras de activos, y usarlos como garantía para pedir prestado al banco. Dice que irá añadiendo otros valores tokenizados.',
  'ahoraEn': 'Swiss bank specialising in crypto-assets. On 10/12/2026 it announced that its eligible clients can access, from the bank itself, tokenised money market funds from leading asset managers, and use them as collateral to borrow from the bank. It says it will keep adding other tokenised securities.',
  'fuente': {'id': 'amina-fondos-monetarios', 'url': LRAD['radar-amina-fondos-monetarios']['url'],
             'literal': 'Eligible clients will be able to access tokenised money market funds (MMFs) from leading asset managers through AMINA’s platform.',
             'horaUtc': LRAD['radar-amina-fondos-monetarios']['horaUtc']},
  'motivo': 'AMINA cambió su comunicado del 10/12: el 11/12 nombraba a cuatro gestoras y el 12/12 ya no nombra a ninguna («from leading asset managers»). La nota deja de nombrarlas.'},
 {'slug': 'finstreet', 'campo': 'aval', 'antes': PUB['finstreet']['aval'],
  'ahora': 'El registro público de la FSRA (ADGM, Abu Dabi) inscribe a Finstreet Capital Limited con permiso activo n.º 220148, desde el 04/09/2024, para asesorar, intermediar en operaciones, organizar la custodia de acciones, operar una plataforma de financiación privada y gestionar un fondo, y a Finstreet Global Markets Limited con permiso activo n.º 240055, desde el 19/07/2024, para operar un sistema multilateral de negociación (MTF). El grupo dice tener tres sociedades reguladas por la FSRA; hemos comprobado esas dos.',
  'ahoraEn': 'The FSRA public register (ADGM, Abu Dhabi) lists Finstreet Capital Limited with active permission no. 220148, since 04/09/2024, to advise, arrange deals, arrange custody of shares, operate a private financing platform and manage a fund, and Finstreet Global Markets Limited with active permission no. 240055, since 19/07/2024, to operate a multilateral trading facility (MTF). The group says it has three FSRA-regulated companies; we have checked those two.',
  'fuente': fuente_p('adgm-finstreet-global-markets', 'Operating a Multilateral Trading Facility'),
  'fuentesAdicionales': [fuente_p('adgm-finstreet-global-markets', 'FSP Number240055FSP Date19 July 2024'), fuente_p('adgm-finstreet-global-markets', 'StatusActive')],
  'motivo': 'Documento de la dirección del 12/12/2026 (P01): leído hoy en el registro de la FSRA el permiso de Finstreet Global Markets Limited para operar un MTF.'},
 {'slug': 'libeara', 'campo': 'aval', 'antes': PUB['libeara']['aval'],
  'ahora': 'Plataforma de tokenización de Singapur nacida en SC Ventures, la incubadora de Standard Chartered. El directorio de la MAS da a LIBEARA (SINGAPORE) PTE. LTD. como titular de una licencia de servicios de mercados de capitales para negociar valores y participaciones de fondos (consultado el 12/12/2026). Da la tecnología; la gestión y el cumplimiento de cada fondo son de su gestora.',
  'ahoraEn': 'Singapore tokenisation platform born in SC Ventures, Standard Chartered\'s incubator. The MAS directory lists LIBEARA (SINGAPORE) PTE. LTD. as the holder of a capital markets services licence for dealing in securities and collective investment schemes (checked on 12/12/2026). It provides the technology; the management and compliance of each fund are the responsibility of its manager.',
  'fuente': fuente_p('mas-libeara', 'Capital Markets Services Licensee'),
  'fuentesAdicionales': [fuente_p('mas-libeara', 'LIBEARA (SINGAPORE) PTE. LTD.'), fuente_p('mas-libeara', 'Dealing In Capital Markets Products Securities Collective Investment Schemes')],
  'motivo': 'Documento de la dirección del 12/12/2026 (P02): leída hoy la ficha de Libeara en el directorio de entidades financieras de la MAS.'},
]
for c in CAMBIOS_TEXTOS:
    assert c['antes'] != c['ahora'] and not re.search(r'oportunidad|garantiz|invierte|invertir en|rentabilidad', c['ahora'], re.I)
    textos_en[c['ahora']] = c['ahoraEn']
json.dump({'fecha': FECHA, 'cambios': CAMBIOS_TEXTOS}, open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'a').write('\n')

# El inglés de los textos del radar que cambian en plataformas que ya estaban (cambios-radar.py).
CR = lee('cambios-radar.json')
textos_en.update(CR.get('textosEn', {}))

# ---------------------------------------------------------------- retirada: NORVAULT Bacon Series 001 (cerró el 11/12/2026)
LR = lee('fuentes', 'lecturas-retirada.json')['norvault-ritzau-prorroga']
assert LR['http'] == 200 and LR['horaUtc'].startswith(FECHA)
RETIRADAS = [{'slug': 'norvault-bacon-series-001', 'url': LR['url'],
              'literales': ['NORVAULT AG extends the Bacon Series 001 offer to 11 December 2026',
                            'has been extended, with the book now closing on Friday 11 December 2026'],
              'lectura': {'http': 200, 'horaUtc': LR['horaUtc'], 'archivo': LR['archivo'], 'sha256': LR['sha256']},
              'motivo': 'El emisor fijó el cierre del libro de solicitudes el viernes 11/12/2026 (comunicado del 20/11/2026, releído hoy). El plazo ya pasó: '
                        'la ficha valía hasta ese día incluido y se retira el 12/12/2026.'}]

# ---------------------------------------------------------------- lo del documento que no entra como plataforma (para el informe)
VIG = [
 {'entidad': 'DAMREV', 'motivo': 'Su web (damrev.com) responde con un control de seguridad («No se pudo verificar tu navegador», punto de control de Vercel) a la lectura normal del 12/12/2026. No se elude: queda fuera hasta que se pueda leer.'},
 {'entidad': 'Euronext Digital Register', 'motivo': 'La fuente del documento (cdp.it) pide un CAPTCHA y no encontramos hoy una página propia de Euronext o Borsa Italiana que lo describa (dos direcciones probadas, 404). Se cuenta dentro de la ficha de BlockInvest y de la noticia del bono de CDP; no entra como plataforma aparte.'},
]
DESCARTES = {'damrev': VIG[0]['motivo'], 'euronext-digital-register': VIG[1]['motivo']}
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': [], 'plataformas': PLATAFORMAS, 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': DESCARTES, 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: 0 ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), 1 retirada, '
      f'{len(textos_en)} textos con inglés; {len(lecturas)} lecturas de plataformas ({sum(1 for l in lecturas.values() if l["archivo"])} con copia en Git)')
