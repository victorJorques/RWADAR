# Entrega 2026-12-19 (copia de la 2026-12-18) · convierte el documento verificado del 19/12/2026 en lo que lee altas.py:
#   · grupos/plataformas/propuestas.json (propuestas.py): TAS Digital Settlement Hub, con sus fuentes, comprobaciones e inglés;
#   · la retirada de Nomura Landport (O01): su plazo de solicitudes terminó el 18/12/2026; no entra ninguna oferta nueva;
#   · las fichas que se releen van en releidas/*.py (las seis de Spiko); los textos de 1exchange y Nomura Securities, en cambios-radar.json.
# Las lecturas de hoy ya están en fuentes/lecturas-*.json (leer.mjs, leer-curl.py y leer-pdf-texto.py).
#   python3 grupos/plataformas/propuestas.py && python3 cambios-radar.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-19'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
ENTRAN = ['tas-digital-settlement-hub']
assert [a['slug'] for a in PROP['altas']] == ENTRAN, [a['slug'] for a in PROP['altas']]
ALTAS = PROP['altas']

# ---------------------------------------------------------------- lecturas de hoy (todas las de fuentes/)
LECT = {}
for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    for k, v in json.load(open(p, encoding='utf-8')).items():
        assert k not in LECT or LECT[k]['url'] == v['url'], f'{k}: id repetido con otra URL'
        LECT[k] = v
TODAS = [l for l in LECT.values() if l.get('archivo') and l['http'] == 200 and str(l['horaUtc']).startswith(FECHA)
         and not re.search(r'\.(pdf|bin)$', l['archivo'])]


def copia_de(url):
    return ' '.join(plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read()) for l in TODAS if l['url'] == url)


# ---------------------------------------------------------------- plataformas nuevas
PLATAFORMAS, textos_en, vistas = [], {}, set()
for a in ALTAS:
    p = {'slug': a['slug'], 'nombre': a['nombre'], 'publica': dict(a['publica']), 'fuentes': [], 'fuentesCompartidas': list(a.get('fuentesCompartidas', [])),
         'comprobaciones': {}, 'radar': a['radar']}
    for f in a['fuentes']:
        assert f['id'] not in vistas, f['id']   # hoy ninguna fuente vale para dos altas
        vistas.add(f['id'])
        l = LECT.get(f['id'])
        assert l and l['url'] == f['url'] and l['http'] == 200 and l['horaUtc'].startswith(FECHA), f"{f['id']}: sin lectura válida de hoy"
        assert sha(os.path.join(AQUI, l['archivo'])) == l['sha256'], f"{f['id']}: la copia no es la apuntada"
        locales = {m.split('@')[0].lower() for m in re.findall(r'[\w.+-]+@[\w-]+\.\w+', open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read())}
        assert locales <= {'info', 'hello', 'media', 'compliance', 'contact', 'contacto', 'privacy', 'support', 'soporte', 'legal', 'press', 'sales',
                           'team', 'dpo', 'office', 'investors', 'hi', 'help', 'kase', 'info.kase', 'pr', 'press-office', 'presse', 'cs', 'bonds',
                           'dpo-pdax', 'rdb', 'ir', 'secretariat', 'privacidad', 'cumplimiento', 'atencion', 'servicio', 'oficialdecumplimiento',
                           'treasury', 'btr', 'cmo',
                           # buzones de instituciones, no de personas (BSP, Banco Nacional de Kazajistán, CNAD, SSF, Monetae)
                           'consumeraffairs', 'hq', 'anticorruption', 'atencionalusuario', 'cnadinfo', 'ssfatencionalusuario', 'spdecontactosoporte',
                           # buzones de Mirae Asset (atención al cliente, prensa y general)
                           'communications', 'general',
                           # buzones de atención, reclamaciones y prensa de OSL, OKX, Triple-A, Tokinvest y Binance
                           'complaints',
                           # buzones de prensa de Tradable (agencia) y de CSOP, no de personas
                           'tradable', 'market.intelligence'}, f"{f['id']}: correo con nombre {locales}"
        p['fuentes'].append(f)
        p['comprobaciones'][f['id']] = list(a['comprobaciones'][f['id']])
    textos_en[a['publica']['aval']] = a['avalEn']
    textos_en[a['publica']['nota']] = a['notaEn']
    textos_en.update(a['textosEn'])
    PLATAFORMAS.append(p)
for p in PLATAFORMAS:
    citadas = set(sum([p['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in p['radar']['alertasCriticas']], []))
    declaradas = {f['id'] for f in p['fuentes']} | set(p['fuentesCompartidas'])
    assert citadas == declaradas, (p['slug'], citadas ^ declaradas)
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

# El inglés de los textos del radar que cambian en plataformas que ya estaban (cambios-radar.json).
CR = lee('cambios-radar.json')
textos_en.update(CR.get('textosEn', {}))

# ---------------------------------------------------------------- ofertas: ninguna nueva; sale Nomura Landport (O01)
OFERTAS = []
LN = LECT['nomura-sto']
assert LN['http'] == 200 and LN['horaUtc'].startswith(FECHA) and sha(os.path.join(AQUI, LN['archivo'])) == LN['sha256']
for x in ('販売中商品', '取扱実績'):
    assert x in copia_de(LN['url']), x
for k in ('nomura-st12', 'nomura-st12-folleto'):   # la ficha del colocador y su folleto, 404 hoy (no prueba por sí solo el cierre)
    assert LECT[k]['http'] == 404 and LECT[k]['horaUtc'].startswith(FECHA), k
RETIRADAS = [{'slug': 'nomura-landport-tokai-obu-yokohama-sugita', 'url': LN['url'], 'literales': ['販売中商品', '取扱実績'],
              'lectura': {'http': 200, 'horaUtc': LN['horaUtc'], 'archivo': LN['archivo'], 'sha256': LN['sha256']},
              'motivo': 'Su plazo de solicitudes en Japón terminó el 18/12/2026 (ventana del 07/12 al 18/12 del folleto y de la página del colocador, '
                        'comprobada el 18/12); la ficha caducaba ese día y no se re-fecha. Hoy el directorio de Nomura (leído con HTTP 200) ya no enlaza '
                        'la emisión, y su página y su folleto responden 404: eso no prueba por sí solo ni que se agotara ni una retirada regulatoria. '
                        'No se dice que se haya agotado; el pago (22/12) y la entrega (23/12) previstos no son prórroga.'}]
NO_ENTRAN = {
    'reental-madrid-8': 'Reental MAD-8: su catálogo no acredita ventana pública ni mínimo (documento, sección 2); no se confunde con Madrid 7.',
    'binaryx-la-casa-espanola-4': 'Binaryx: la cifra pública es recaudación mostrada, no mínimo, garantía, derecho verificado ni disponibilidad para España.',
    'binaryx-roots-4': 'Binaryx ROOTS 4: lo mismo; su FAQ genérica no son sus términos.',
    'onex-lgelas-lgmmas-umint': '1exchange: los mínimos que muestra su canal no son órdenes con tamaño y vigencia verificables ni prueba de oferta abierta.',
    'lofty-2208-murray-222-57th': 'Lofty: siguen en revisión; precios de referencia, no órdenes; el pliego del DFI de Washington no es una sanción firme.',
    'hausera-cartagena-16': 'Retirada por decisión editorial desde el 17/12; no vuelve sin orden de la dirección.',
    'spiko-letras-del-tesoro-euro': 'EUTBL no se toca: Spiko fecha su último VL el 20/12, después del corte, sin fila del 18.',
    'liqi-creditos-empresas': 'tokens.liqi.com.br respondió 403 al documento. No se elude: sigue vencida y sin cifras.',
    'mtbill': 'midas.app respondió 403 al documento. No se elude: sigue vencida y sin cifras.',
}

VIG = [
 {'entidad': 'Bitget (BTGT MENA FZE, VARA)', 'motivo': 'Licencia de VARA activa desde el 16/12 pero la entidad dice que aún no opera: no hay canal RWA de Dubái que dar de alta.'},
 {'entidad': 'OKX Europe (Unified Tokenized Stocks)', 'motivo': 'Producto de exposición sin voto, distinto de OKXICE (EE. UU.): no cambia la ficha de OKXICE.'},
 {'entidad': 'CNMV y FCA', 'motivo': 'Respondieron 403 en lectura directa al documento; no se elude.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': PLATAFORMAS, 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': NO_ENTRAN, 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(RETIRADAS)} retirada, {len(textos_en)} textos con inglés; {len(NO_ENTRAN)} cosas del documento que no entran')
