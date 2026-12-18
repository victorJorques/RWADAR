# Entrega 2026-12-18 (copia de la 2026-12-17) · convierte la investigación V2 del 18/12/2026 en lo que lee altas.py:
#   · grupos/plataformas/propuestas.json (propuestas.py): 6 plataformas nuevas con sus fuentes, comprobaciones e inglés (renga y CREAL
#     comparten el registro de la FSA, que declara nomura-securities en cambios-radar.json);
#   · ofertas-nuevas.json (ofertas.py): FOBXX y Global X M1, y lo que no entra, con su motivo;
#   · las fichas que se releen van en releidas/*.py; los textos de KuCoin, Kraken, EX.IO y Nomura, en cambios-radar.json.
# Las lecturas de hoy ya están en fuentes/lecturas-*.json (leer.mjs, leer-buscador.mjs y leer-curl.py).
#   python3 grupos/plataformas/propuestas.py && python3 cambios-radar.py && python3 ofertas.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-18'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
ENTRAN = ['tradable', 'csop-asset-management', 'renga-digital-securities', 'creal-securities', 'injective', 'societe-generale-forge']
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

# ---------------------------------------------------------------- la oferta nueva (ofertas.py)
ON = lee('ofertas-nuevas.json')
assert ON['fecha'] == FECHA
OFERTAS = ON['ofertas']
assert [x['oferta']['slug'] for x in OFERTAS] == ['franklin-fobxx-benji-us', 'global-x-hscei-covered-call-m1']
# Lo que no entra va con una clave que no es el slug de una ficha publicada: no es una retirada.
assert set(ON.get('noEntran', {})) & {'liqi-creditos-empresas', 'mtbill'} == {'liqi-creditos-empresas', 'mtbill'}   # siguen publicadas, sin cifras: no se retiran

VIG = [
 {'entidad': 'tZERO (distribución de FOBXX)', 'motivo': 'El comunicado del 17/12/2026 está en sec.gov, que respondió 403. No se elude: el texto del radar de tZERO no cambia hasta leerlo.'},
 {'entidad': 'VALTS (Victory Park Capital y Tradable)', 'motivo': 'Fondo privado para compradores cualificados de EE. UU., sin página pública de contratación ni mínimo para el público: entra Tradable como plataforma, no la oferta.'},
 {'entidad': 'WisdomTree (wisdomtreeprime.com y wisdomtreeconnect.com)', 'motivo': 'Las dos webs de la gestora respondieron 403: EPXC y WTSIX se citan solo con lo que enseña EX.IO, en su texto del radar.'},
 {'entidad': 'KuCoin EU Exchange GmbH (FMA de Austria)', 'motivo': 'fma.gv.at respondió 403: la separación de entidades se apoya en el Reglamento de la UE (EUR-Lex) y en el comunicado de KuCoin.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': PLATAFORMAS, 'retiradas': [], 'cierres': {},
          'cambiosRadar': {}, 'descartes': ON.get('noEntran', {}), 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': ON.get('textosEnOfertas', {}),
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(textos_en)} textos con inglés; {len(ON.get("noEntran", {}))} cosas del documento que no entran')
