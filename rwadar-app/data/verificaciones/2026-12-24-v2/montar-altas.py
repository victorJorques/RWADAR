# Entrega 2026-12-24 · convierte el documento del 24/12/2026 en lo que lee altas.py:
#   · grupos/plataformas/propuestas.json (propuestas.py): 7 plataformas nuevas (las 3 que esperaban desde el 20/12 a que DTCC se dejara
#     leer, y Onyze, Dinari, Kinexys Digital Assets y Clearpool), con sus fuentes, comprobaciones e inglés;
#   · ofertas-nuevas.json (ofertas.py): VAULT, VBILL, ACRED y Ondo Stocks, y lo que no entra, con su motivo;
#   · las retiradas: Touchstone D-Square (su plazo de solicitudes terminó el 23/12) y Bondea Laisvės 59 tramo II (reunió todo su importe);
#   · las fichas que se releen van en releidas/*.py; los textos del radar que cambian, en cambios-radar.json.
#   python3 grupos/plataformas/propuestas.py && python3 cambios-radar.py && python3 ofertas.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-24'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
ENTRAN = ['stobox-rwa-terminal', 'fairmint', 'rcm-protocol-xmaquina', 'onyze', 'dinari', 'kinexys-digital-assets', 'clearpool']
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

# ---------------------------------------------------------------- ofertas nuevas (ofertas.py) y retiradas
ON = lee('ofertas-nuevas.json')
assert ON['fecha'] == FECHA
OFERTAS = ON['ofertas']
assert [x['oferta']['slug'] for x in OFERTAS] == ['vaneck-vault-vltxx', 'securitize-vbill', 'securitize-acred', 'ondo-stocks']
LT, LB = LECT['radar-edinet-dsquare-shinsapporo-registro'], LECT['ret-bondea-laisves59']
prueba = lambda l: {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']}
RETIRADAS = [
    {'slug': 'touchstone-d-square-shin-sapporo', 'url': LT['url'], 'literales': ['2026年12月14日（月）から2026年12月23日（水）'], 'lectura': prueba(LT),
     'motivo': 'Su plazo de solicitudes terminó el 23/12/2026, según el registro oficial (EDINET), leído hoy: la ficha valía hasta ese día y no se re-fecha. No se dice que se haya agotado.'},
    {'slug': 'bondea-laisves-59-tramo-ii', 'url': LB['url'], 'literales': ['Funding has been raised', 'Raised: 1 580 000 € Goal: 1 580 000 €'], 'lectura': prueba(LB),
     'motivo': 'El segundo tramo de Laisvės 59 reunió todo su importe (1.580.000 € de 1.580.000 €) y su página dice «Funding has been raised»: ya no se puede entrar.'},
]
NO_ENTRAN = ON['noEntran']

VIG = [
 {'entidad': 'Bitget (BTGT MENA FZE, VARA)', 'motivo': 'Licencia de VARA reconocida, pero la última comunicación del operador no confirma que opere ni catálogo RWA local.'},
 {'entidad': 'DBS (oro físico tokenizado) y HashKey (JX/SBI)', 'motivo': 'Sus webs respondieron 403 el 24/12/2026. No se elude: sus fichas valen hasta hoy y no se pueden re-fechar.'},
 {'entidad': 'AMF (Francia)', 'motivo': 'Su web está cerrada por mantenimiento hasta el 28/12/2026: las dos fichas que citaba el radar (Spiko y SG-FORGE) se sustituyen por el certificado de la AMF y el registro de la ESMA.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': PLATAFORMAS, 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': NO_ENTRAN, 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(RETIRADAS)} retiradas, {len(textos_en)} textos con inglés; {len(NO_ENTRAN)} cosas del documento que no entran')
