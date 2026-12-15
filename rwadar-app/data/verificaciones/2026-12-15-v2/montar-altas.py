# Entrega 2026-12-15 · convierte lo que dejó la investigación del día (documento V3 del 15/12/2026) en lo que lee altas.py:
#   · grupos/plataformas/propuestas.json (propuestas.py): 4 plataformas nuevas con sus fuentes, comprobaciones y textos en inglés;
#   · ofertas-nuevas.json (ofertas.py): la oferta nueva (HYBOND de OpenEden) y lo del documento que no entra, con su motivo;
#   · grupos/plataformas/openeden.json: el inglés del texto del radar de OpenEden que cambia (el cambio va en cambios-radar.json).
# Las lecturas de hoy ya están en fuentes/lecturas-*.json (leer.mjs y leer-curl.py: id, URL, hora UTC, HTTP, copia y SHA-256).
#   python3 ofertas.py && python3 montar-altas.py && python3 altas.py   (en esta carpeta)
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-15'
lee = lambda *p: json.load(open(os.path.join(AQUI, *p), encoding='utf-8'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)

PROP = lee('grupos', 'plataformas', 'propuestas.json')
assert PROP['fecha'] == FECHA
ENTRAN = ['euroclear-france-pythagore', 'pdax-bonds', 'kase-digital-financial-assets', 'monetae-el-salvador']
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
    p = {'slug': a['slug'], 'nombre': a['nombre'], 'publica': dict(a['publica']), 'fuentes': [], 'fuentesCompartidas': [],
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
                           'consumeraffairs', 'hq', 'anticorruption', 'atencionalusuario', 'cnadinfo', 'ssfatencionalusuario', 'spdecontactosoporte'}, f"{f['id']}: correo con nombre {locales}"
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

# El inglés de los textos del radar que cambian en plataformas que ya estaban (cambios-radar.json).
CR = lee('cambios-radar.json')
textos_en.update(CR.get('textosEn', {}))

# ---------------------------------------------------------------- la oferta nueva (ofertas.py)
ON = lee('ofertas-nuevas.json')
assert ON['fecha'] == FECHA
OFERTAS = ON['ofertas']
assert [x['oferta']['slug'] for x in OFERTAS] == ['openeden-hybond'], [x['oferta']['slug'] for x in OFERTAS]
# El inglés de la oferta nueva, por slug como en la 2026-12-10 ({slug: {español: inglés}}): es lo que se usa en el paso 6.7
# (rwadar-fichas-en.js --faltan) para las frases de HYBOND, sin volver a traducirlas a mano.
assert set(ON.get('textosEnOfertas', {})) == {'openeden-hybond'}, list(ON.get('textosEnOfertas', {}))
# Lo que no entra va con una clave que no es el slug de una ficha publicada: no es una retirada.
assert not set(ON.get('noEntran', {})) & {'liqi-creditos-empresas'}, list(ON.get('noEntran', {}))

VIG = [
 {'entidad': 'Euroclear (página de servicios a emisores)', 'motivo': 'Respondió 403 el 15/12/2026 al navegador y a curl. No se elude: Pythagore se apoya en el comunicado conjunto de la Banque de France, leído ese día.'},
 {'entidad': 'Registro eRAMP de la SEC filipina', 'motivo': 'Respondió 403 el 15/12/2026. No se elude: la ficha de PDAX Bonds no afirma nada que solo diga ese registro.'},
 {'entidad': 'Tesoro filipino, PDF del cierre de RDB 3', 'motivo': 'Pidió una verificación anti-bots (Incapsula) el 15/12/2026. No se elude.'},
 {'entidad': 'CNAD, aviso de oferta pública de PDP1 (PDF)', 'motivo': 'El 15/12/2026 la CNAD respondió con una verificación anti-bots (CAPTCHA de SiteGround, HTTP 202) en lugar del PDF. No se elude ni se cita: el número PSAD-0018 sale del centro de confianza de Monetae, leído ese día.'},
]
salida = {'fecha': FECHA, 'regiones': [], 'ofertas': OFERTAS, 'plataformas': PLATAFORMAS, 'retiradas': [], 'cierres': {},
          'cambiosRadar': {}, 'descartes': ON.get('noEntran', {}), 'textosEn': dict(sorted(textos_en.items())), 'textosEnOfertas': ON.get('textosEnOfertas', {}),
          'vigilanciaPlataformas': VIG, 'noProcedePlataformas': [], 'sinCambioPlataformas': []}
json.dump(salida, open(os.path.join(AQUI, 'altas-revisadas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'altas-revisadas.json'), 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas, {len(PLATAFORMAS)} plataformas ({sum(len(p["fuentes"]) for p in PLATAFORMAS)} fuentes nuevas), '
      f'{len(textos_en)} textos con inglés; {len(ON.get("noEntran", {}))} cosas del documento que no entran')
