# Entrega 2026-12-10 · fase 2: convierte lo que dejaron los investigadores del día (grupos/ofertas/ y grupos/plataformas/),
# con las decisiones de la coordinación, en lo que lee altas.py:
#   · altas-revisadas.json: 1 oferta nueva (Superstate APRIME) y 4 plataformas nuevas (GORO, GOIDR, BOOSTRY y KAIO), con sus
#     fuentes, comprobaciones, textos en inglés y descartes (candidatas que no entran, con su motivo);
#   · fuentes/lecturas-altas.json: las lecturas de hoy de los investigadores en el formato de esta carpeta (id, URL, hora
#     UTC, HTTP, copia y SHA-256). Solo entran con copia las que van a Git; de las demás queda el registro sin copia.
# Antes: python3 recortar-nombres.py (las copias que cita la entrega no llevan nombres de personas).
#   python3 rwadar-app/data/verificaciones/2026-12-10-v2/montar-altas.py
import copy, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-10'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

# ---------------------------------------------------------------- lecturas de los investigadores
LO = lee('grupos', 'ofertas', 'fuentes', 'lecturas-ofertas.json')
LP = {x['id']: x for x in lee('grupos', 'plataformas', 'fuentes', 'lecturas-plataformas.json')['lecturas']}
# Las copias de plataformas que cita la entrega (van a Git, sin nombres de personas). Las demás son de candidatas en
# vigilancia: se quedan en disco (.gitignore del ciclo) y aquí solo se apunta su lectura, sin copia.
CITADAS_P = ['goro-web', 'goro-mercado', 'goro-nosotros', 'ojk-ptijk-2026', 'ojk-rdkb-marzo-2026',
             'goidr-preguntas', 'goidr-sobre', 'goidr-cambio-nombre', 'blocktogo-id',
             'boostry-web', 'ibet-for-fin', 'ibet-web',
             'kaio-web', 'kaio-acuerdo-adi', 'mas-conduit',
             'bafin-cashlink', 'bafin-tangany', 'cashlink-aviso-legal', 'tangany-aviso-legal',
             'bayernlb-bono-digital', 'dwpbank-bono-tokenizado']
lecturas = {}
for fid, l in LO.items():
    e = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': None, 'sha256': l['sha256'], 'nota': l['nota'], 'grupo': 'ofertas'}
    if l.get('archivo') and l['http'] == 200:
        e['archivo'] = 'grupos/ofertas/' + l['archivo']
        assert sha(os.path.join(AQUI, e['archivo'])) == l['sha256'], f'ofertas/{fid}: la copia no es la apuntada'
    for k in ('sha256Lectura', 'sha256Pdf'):
        if l.get(k): e[k] = l[k]
    lecturas['inv-o-' + fid] = e
for fid, l in LP.items():
    citada = fid in CITADAS_P
    e = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': None, 'sha256': l['sha256'],
         'nota': l['nota'] + ('' if citada else '; copia fuera de Git (candidata en vigilancia o lectura no válida)'), 'grupo': 'plataformas'}
    if citada:
        assert l['http'] == 200, fid
        e['archivo'] = 'grupos/plataformas/' + l['archivo']
        assert sha(os.path.join(AQUI, e['archivo'])) == l['sha256'], f'plataformas/{fid}: la copia no es la apuntada'
    if l.get('sha256Lectura'): e['sha256Lectura'] = l['sha256Lectura']
    lecturas['inv-p-' + fid] = e
json.dump(dict(sorted(lecturas.items())), open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'fuentes', 'lecturas-altas.json'), 'a').write('\n')


def copia_de(url):
    return ' '.join(plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read())
                    for l in lecturas.values() if l['url'] == url and l['archivo'] and l['http'] == 200)


# ---------------------------------------------------------------- oferta nueva: Superstate APRIME
SRC = lee('grupos', 'ofertas', 'alta-superstate-aprime.json')
assert SRC['fecha'] == FECHA and SRC['plataformaExistenteEnRadar'] == 'superstate'
alta = copy.deepcopy(SRC['alta'])
o, d = alta['oferta'], alta['documentacion']
# Decisiones de la coordinación (10/12/2026):
#   · España, solo con el requisito de «qualified purchaser» → disponibleEs null (como Hausera);
#   · sin rentabilidad: Superstate aún no publica la de 30 días, y el objetivo hipotético «SOFR + 2,50» de la hoja del fondo no
#     se publica como dato (se quita de las referencias);
#   · colección «principales»; categoría «Crédito privado» (ya existe en el catálogo).
assert o['disponibleEs'] is None and o['rentabilidad'] is None and o['precio'] is None
assert o['coleccion'] == 'principales' and o['categoria'] == 'Crédito privado' and o['plataformaSlug'] == 'superstate'
antes = len(d['referencias'])
d['referencias'] = [r for r in d['referencias'] if r['etiqueta'] != 'Objetivo de la gestora']
assert len(d['referencias']) == antes - 1
assert not re.search(r'SOFR|2,50', json.dumps(alta, ensure_ascii=False)), 'queda el objetivo hipotético en algún texto'
# La tarjeta: que se vea que es solo para «qualified purchasers» y el mínimo de 100.000 USD.
assert o['metricas'][0] == {'etiqueta': 'Mínimo', 'valor': '100.000 USD en la primera inversión (Superstate puede dispensarlo)'}
assert 'qualified purchasers' in o['metricas'][1]['valor'] and 'qualified purchasers' in o['avisos'][1]['texto'] and 'qualified purchasers' in o['resumen']
assert alta['transparencia']['minimoCorto'] == '100.000 USD'
# transparencia.mjs no admite textos cortos de más de 40 caracteres (lo cazó la simulación de «después de aplicar»).
P0 = 'Valor diario y cartera publicados en la ficha'
assert [p['texto'] for p in alta['transparencia']['puntos']] == [P0]
alta['transparencia']['puntos'][0]['texto'] = 'Valor diario y cartera, en su ficha'
for t in [alta['transparencia']['minimoCorto'], alta['transparencia']['salidaCorta']] + [p['texto'] for p in alta['transparencia']['puntos']]:
    assert len(t) <= 40, t
for k in ('supervisada', 'documentoEspana'): assert len(alta['transparencia'][k]['motivo']) <= 300, k
# El tercer paso de la ilustración: el aviso de la tarjeta dice que el reembolso diario no es seguro, así que el paso no
# lo da por hecho (igual que en las fichas de Spiko).
assert alta['editorial']['pasos'][2] == 'Reembolsas en un día hábil'
alta['editorial']['pasos'][2] = 'Pides el reembolso'
# … y cada paso cabe en 32 caracteres (rwadar-ofertas-editoriales.js): «El fondo compra deuda estructurada» tenía 34.
assert alta['editorial']['pasos'][1] == 'El fondo compra deuda estructurada'
alta['editorial']['pasos'][1] = 'Compra deuda estructurada'
assert all(len(x) <= 32 for x in alta['editorial']['pasos'])
# La compuerta del catálogo no deja pasar «invierte en» ni «garantizado» (aunque aquí describían, no invitaban): se
# redactan de otro modo, sin cambiar lo que dicen.
T0 = 'APRIME: el fondo tokenizado de Superstate que invierte en deuda estructurada de Apollo, solo para grandes patrimonios'
T1 = 'APRIME: el fondo tokenizado de Superstate con deuda estructurada de Apollo, solo para grandes patrimonios'
assert o['titulo'] == T0 and o['imagenAlt'] == T0
o['titulo'] = o['imagenAlt'] = T1
A0 = 'El reembolso diario no está garantizado: casi todo está en notas'
assert o['avisos'][2]['texto'].startswith(A0)
o['avisos'][2]['texto'] = o['avisos'][2]['texto'].replace(A0, 'El reembolso diario no es seguro: casi todo está en notas')
assert not re.search(r'oportunidad|garantiz|invierte en|invertir en', json.dumps(alta, ensure_ascii=False), re.I)
OFERTAS = [alta]
TEXTOS_EN_OFERTA = SRC['textosEn']

# ---------------------------------------------------------------- plataformas nuevas
PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
PLATAFORMAS, textos_en, vistas = [], {}, set()
for a in PROP['altas']:
    p = {'slug': a['slug'], 'nombre': a['nombre'], 'publica': dict(a['publica']), 'fuentes': [], 'fuentesCompartidas': [],
         'comprobaciones': {}, 'radar': a['radar']}
    for f in a['fuentes']:
        # Una fuente que ya declara otra plataforma nueva (las dos notas de la OJK valen para GORO y para GOIDR) se declara
        # una sola vez; sus comprobaciones se juntan.
        if f['id'] in vistas:
            p['fuentesCompartidas'].append(f['id'])
            dueno = next(x for x in PLATAFORMAS if f['id'] in x['comprobaciones'])
            assert next(y for y in dueno['fuentes'] if y['id'] == f['id']) == f, f['id']
            for pat in a['comprobaciones'][f['id']]:
                if pat not in dueno['comprobaciones'][f['id']]: dueno['comprobaciones'][f['id']].append(pat)
        else:
            vistas.add(f['id'])
            p['fuentes'].append(f)
            p['comprobaciones'][f['id']] = list(a['comprobaciones'][f['id']])
    textos_en[a['publica']['aval']] = a['avalEn']
    textos_en[a['publica']['nota']] = a['notaEn']
    textos_en.update(a['textosEn'])
    PLATAFORMAS.append(p)
# KAIO: solo inversores acreditados o institucionales. «Bajo» daría a entender una entrada al alcance de cualquiera; las
# plataformas equivalentes del radar (DigiFT, InvestaX, ADDX: mercados solo para acreditados) llevan «Alto».
kaio = next(p for p in PLATAFORMAS if p['slug'] == 'kaio')
assert kaio['publica']['acceso'] == 'Acreditado' and kaio['publica']['ticket'] == 'Bajo'
kaio['publica']['ticket'] = 'Alto'
# … y la licencia: la que confirma la MAS es la de Conduit Asset Management, el gestor que la web de KAIO dice que lleva
# los fondos, no una de KAIO (su aval lo dice: «no hemos visto una licencia propia de KAIO»). «confirmada_regulador» daría
# a entender en la tarjeta que KAIO tiene licencia confirmada. Las plataformas del radar con la alerta
# «licencia_de_tercero» (Luxivana, OzTokenize, TangibleX, winvesta) van como «no_verificable»: KAIO, igual. El detalle no
# cambia: sigue diciendo qué inscribe la MAS y de quién es la licencia, y conserva la fuente del directorio.
lic = kaio['radar']['licenciaRegistro']
assert lic['estado'] == 'confirmada_regulador' and 'La licencia es del gestor, no de KAIO' in lic['detalle']
assert any(a['codigo'] == 'licencia_de_tercero' for a in kaio['radar']['alertasCriticas'])
lic['estado'] = 'no_verificable'
# GORO y GOIDR: un sandbox superado no es una licencia.
for s in ('goro', 'goidr'):
    p = next(x for x in PLATAFORMAS if x['slug'] == s)
    assert p['radar']['licenciaRegistro']['estado'] == 'no_verificable' and p['radar']['alertasCriticas'][0]['codigo'] == 'sandbox'
# GOIDR: el anuncio del cambio de nombre (GIDR → GOIDR) venía declarado como fuente sin cita. Respalda que el producto que
# nombra la OJK (GIDR) es el GOIDR de hoy: se cita en el bloque de licencia y registro, que es donde se dice.
goidr = next(p for p in PLATAFORMAS if p['slug'] == 'goidr')
assert 'goidr-cambio-nombre' not in json.dumps(goidr['radar']) and 'GIDR' in goidr['radar']['licenciaRegistro']['detalle']
goidr['radar'] = copy.deepcopy(goidr['radar'])
goidr['radar']['licenciaRegistro']['fuentes'].append('goidr-cambio-nombre')
# BOOSTRY: la página de la plataforma ibet venía declarada sin cita. Dice que la red del consorcio es para valores emitidos
# con blockchain: se cita en la alerta que explica que es la tecnología y la red, no quien vende.
boostry = next(p for p in PLATAFORMAS if p['slug'] == 'boostry')
assert 'ibet-web' not in json.dumps(boostry['radar']) and boostry['radar']['alertasCriticas'][0]['codigo'] == 'infraestructura_b2b'
boostry['radar'] = copy.deepcopy(boostry['radar'])
boostry['radar']['alertasCriticas'][0]['fuentes'].append('ibet-web')
for p in PLATAFORMAS:
    citadas = set(sum([p['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in p['radar']['alertasCriticas']], []))
    assert citadas == {f['id'] for f in p['fuentes']} | set(p['fuentesCompartidas']), (p['slug'], citadas)
# Cada comprobación, en la copia de hoy de su fuente.
for p in PLATAFORMAS:
    for f in p['fuentes']:
        t = copia_de(f['url'])
        assert t, f"{f['id']}: sin copia de hoy"
        for pat in p['comprobaciones'][f['id']]:
            assert re.search(pat, t, re.I), f"{f['id']}: la copia de hoy no dice /{pat}/"
    for bloque in ('estadoOperativo', 'licenciaRegistro', 'acceso'):
        assert p['radar'][bloque]['detalle'] in textos_en, f"{p['slug']}: {bloque} sin inglés"
    for al in p['radar']['alertasCriticas']:
        assert al['detalle'] in textos_en, f"{p['slug']}: alerta {al['codigo']} sin inglés"

# ---------------------------------------------------------------- textos públicos (aval y nota) de plataformas que ya estaban
# No van en el lote: son columnas de public.plataformas y cambian con «Textos del radar (base)» (migración 48). Aquí solo se
# comprueba cada cita en su copia de hoy y se guarda su inglés.
CAMBIOS_TEXTOS = []
ALIAS = {'superstate-aprime': 'https://superstate.com/newsroom/superstate-launches-the-first-fund-dedicated-to-apollo-multi-asset-prime-securities'}
for c in PROP['cambiosTextos']:
    for f in [c['fuente']] + c.get('fuentesAdicionales', []):
        t = copia_de(f['url'])
        assert t and plano(f['literal']) in t, f"{c['slug']}.{c['campo']}: «{f['literal'][:50]}» no está en la copia de hoy ({f['url']})"
    textos_en[c['ahora']] = c['ahoraEn']
    CAMBIOS_TEXTOS.append(c)
assert [(c['slug'], c['campo']) for c in CAMBIOS_TEXTOS] == [('cashlink', 'aval'), ('cashlink', 'nota'), ('tangany', 'aval'), ('superstate', 'nota')]
json.dump({'fecha': FECHA, 'cambios': CAMBIOS_TEXTOS}, open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'a').write('\n')

# El inglés de los textos del radar que cambian en plataformas que ya estaban (cambios-radar.py).
CR = lee('cambios-radar.json')
textos_en.update(CR.get('textosEn', {}))

# ---------------------------------------------------------------- candidatas que no entran (para el contraste y el informe)
EXP = lee('grupos', 'ofertas', 'expedientes.json')
DESCARTES = {
    'lena-buro': 'Vigilancia. No identifica a la sociedad que vende, no enseña precio ni unidades a la venta sin cuenta, el mínimo no cuadra entre páginas (500, 400, 372 y 357 USD), una ficha dice «renta garantizada» y sus condiciones lo niegan, y hoy no hay reventa. Sin fuente de supervisor (la CNV de Argentina no se pudo consultar).',
    'pruv-seis-fondos': 'Vigilancia. Pruv no publica desde qué países se puede invertir; sus condiciones la reservan a inversores acreditados, institucionales o expertos según la OJK; las condiciones de cada producto solo se ven con cuenta, y dos de los seis fondos están llenos o casi.',
    'goro-oferta': 'No entra como oferta: todo lo que enseña su mercado sin cuenta figura como agotado. GORO entra como plataforma del radar.',
    'kenedix-flat-kodaira': 'No está en el catálogo y cerraba el 09/12/2026: nada que hacer.',
    'mufg-tokyo-garden-terrace-kioicho': 'No está en el catálogo (retirada el 08/12/2026) y ya está emitida: nada que hacer.',
}

salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': PLATAFORMAS, 'retiradas': [], 'cierres': {},
          'cambiosRadar': {}, 'descartes': DESCARTES, 'textosEn': dict(sorted(textos_en.items())),
          'textosEnOfertas': {'superstate-aprime': TEXTOS_EN_OFERTA},
          'vigilanciaPlataformas': [{'entidad': v['entidad'], 'motivo': v['motivo']} for v in PROP['vigilancia']],
          'noProcedePlataformas': [{'entidad': v['entidad'], 'motivo': v['motivo']} for v in PROP['noProcede']],
          'sinCambioPlataformas': [{'slug': v['slug'], 'motivo': v['motivo']} for v in PROP['sinCambio']]}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} oferta, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(textos_en)} textos con inglés, {len(CAMBIOS_TEXTOS)} textos públicos para la migración 48; {len(lecturas)} lecturas de los investigadores '
      f'({sum(1 for l in lecturas.values() if l["archivo"])} con copia en Git)')
