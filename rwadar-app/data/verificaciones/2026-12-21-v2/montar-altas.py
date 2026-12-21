# Entrega 2026-12-21 (copia de la 2026-12-20) · convierte el documento V2 del 21/12/2026 en lo que lee altas.py:
#   · grupos/plataformas/propuestas.json (propuestas.py): Stobox RWA Terminal, Fairmint y Robotics Capital Markets, con sus fuentes,
#     comprobaciones e inglés; ninguna oferta nueva ni retirada;
#   · las fichas que se releen van en releidas/*.py (hoy solo Bondea).
# Las lecturas de hoy ya están en fuentes/lecturas-*.json (leer.mjs, leer-curl.py y leer-pdf-texto.py).
#   python3 grupos/plataformas/propuestas.py && python3 cambios-radar.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-21'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == '2026-12-20'  # las 3 altas preparadas el 20/12 siguen esperando a DTCC
# Plan B del 20/12, igual el 21/12 (DTCC sigue con 429): DTCC no se deja leer (control anti-bots de Vercel) y el radar no se puede re-fechar entero; las 3 altas
# (propuestas.json) entran en la entrega siguiente.
ENTRAN = []
assert [a['slug'] for a in PROP['altas']] == ['stobox-rwa-terminal', 'fairmint', 'rcm-protocol-xmaquina'], [a['slug'] for a in PROP['altas']]
ALTAS = [a for a in PROP['altas'] if a['slug'] in ENTRAN]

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

# ---------------------------------------------------------------- ofertas: ninguna nueva ni retirada
OFERTAS, RETIRADAS = [], []
NO_ENTRAN = {
    'reental-madrid-8': 'Reental Madrid 8: su ficha corporativa (16/12) da el importe del proyecto (1.263.200 €), no un mínimo personal, y ni su página de proyectos ni su dapp acreditan una orden con mínimo, ventana o cupo.',
    'rcm-series-01-1x': 'RCM Series 01 (robótica): el aviso del programa acredita la estructura de notas, no una suscripción ejecutable; la apertura del 21/12 sale de una copia de un anuncio social que no se dejó leer. Entra RCM solo como plataforma informativa.',
    'franklin-fobxx-tzero': 'El anuncio de tZERO (17/12) es un canal futuro del mismo fondo: se añade como nota fechada en la ficha de FOBXX, no como oferta nueva.',
    'hausera-cartagena-16': 'Retirada por decisión editorial desde el 17/12; no vuelve sin orden de la dirección. Hausera sigue destacada hasta el 23/12.',
    'spiko-otras-seis-clases': 'Smart Cash EUR, USD, GBP y CHF, USTBL y UKTBL siguen con el VL del 18/12 (el vigía no ve cambios): no se tocan hoy.',
    'binaryx-la-casa-espanola-4-roots-4': 'Binaryx: las cifras públicas son recaudación mostrada, no mínimo ejecutable, derechos ni alta desde España.',
    'lofty-2208-murray-222-57th': 'Lofty: siguen sin una orden ejecutable desde la consulta pública; el pliego del DFI de Washington no es una resolución firme.',
    'thkn1': 'TOHKN THKN1: cerrada en origen; no se da de alta.',
    'liqi-creditos-empresas': 'tokens.liqi.com.br respondió 403 al documento. No se elude: sigue vencida y sin cifras.',
    'mtbill': 'midas.app respondió 403 al documento. No se elude: sigue vencida y sin cifras.',
}

VIG = [
 {'entidad': 'Bitget (BTGT MENA FZE, VARA)', 'motivo': 'Licencia de VARA reconocida, pero la última comunicación del operador no confirma que opere ni catálogo RWA local.'},
 {'entidad': 'OKX Europe', 'motivo': 'Producto distinto de OKXICE (EE. UU.): no se extrapola entidad ni disponibilidad española.'},
 {'entidad': 'Estar (Brasil)', 'motivo': 'Relanzamiento sin autorización ni mercado funcional acreditados en diciembre.'},
 {'entidad': 'Fairmint en EDGAR (SEC)', 'motivo': 'EDGAR respondió 403 a una lectura normal (la SEC exige declarar el agente): no se elude; el registro se da como declarado por Fairmint.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': PLATAFORMAS, 'retiradas': RETIRADAS, 'cierres': {},
          'cambiosRadar': {}, 'descartes': NO_ENTRAN, 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': {},
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(RETIRADAS)} retirada, {len(textos_en)} textos con inglés; {len(NO_ENTRAN)} cosas del documento que no entran')
