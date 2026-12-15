# Ciclo 2026-12-15 · propuestas de plataformas (documento V3 del 15/12/2026, sección 2), escritas por la sesión sin agentes
# redactores. Cada dato sale de la copia de hoy de su fuente (../../fuentes/*.txt, con su lectura en ../../fuentes/lecturas-*.json);
# este guion comprueba cada literal en su copia y escribe propuestas.json con el formato del 14/12 (lo lee montar-altas.py).
# Las 4 altas están en propuestas_p1.py. La corrección de OpenEden (P02, plataforma que ya estaba) la escribe openeden.py.
#   python3 rwadar-app/data/verificaciones/2026-12-15-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-15'
LECT = {}
for _p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json'))):
    for _k, _v in json.load(open(_p, encoding='utf-8')).items():
        assert _k not in LECT or LECT[_k]['url'] == _v['url'], f'{_k}: id repetido con otra URL'
        LECT[_k] = _v
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)


def F(fid, tipo, titulo, url, *patrones):
    """Una fuente con sus comprobaciones (literales de la copia de hoy, escapados; sin distinguir mayúsculas)."""
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': url, 'patrones': [re.escape(p) for p in patrones]}


def B(estado, detalle, detalle_en, *fuentes):
    return {'estado': estado, 'detalle': detalle, 'en': detalle_en, 'fuentes': list(fuentes)}


def A(codigo, detalle, detalle_en, *fuentes):
    return {'codigo': codigo, 'detalle': detalle, 'en': detalle_en, 'fuentes': list(fuentes)}


ALTAS = []
ESTADOS = {'estadoOperativo': {'observada', 'no_verificable'},
           'licenciaRegistro': {'confirmada_regulador', 'confirmada_documento_producto', 'no_aplica_plataforma', 'no_verificable', 'sin_registro_declarado'},
           'acceso': {'confirmado_condicionado', 'no_aplica_plataforma', 'no_verificable'}}
PUBLICA = {'categoria_slug': {'inmobiliario', 'credito-privado', 'tesoro-y-fondos', 'acciones-y-capital-privado', 'materias-primas', 'infraestructura'},
           'region_slug': {'africa', 'asia-pacifico', 'ee-uu', 'espana', 'global', 'latinoamerica', 'liechtenstein', 'oriente-medio', 'reino-unido', 'suiza', 'union-europea'},
           'actor': {'Marketplace', 'Emisor', 'Infraestructura'},
           'acceso': {'Minorista', 'Acreditado', 'Institucional', 'Empresas'},
           'ticket': {'Bajo', 'Medio', 'Alto', 'No aplica'}}


def P(slug, nombre, cat, reg, actor, acceso, ticket, cadenas, web, aval, aval_en, nota, nota_en, fuentes, operativo, licencia, acc, alertas):
    en = {}
    radar = {}
    for clave, b in (('estadoOperativo', operativo), ('licenciaRegistro', licencia), ('acceso', acc)):
        assert b['estado'] in ESTADOS[clave], (slug, clave, b['estado'])
        radar[clave] = {'estado': b['estado'], 'detalle': b['detalle'], 'fuentes': b['fuentes']}
        en[b['detalle']] = b['en']
    radar['alertasCriticas'] = []
    for a in alertas:
        radar['alertasCriticas'].append({'codigo': a['codigo'], 'detalle': a['detalle'], 'fuentes': a['fuentes']})
        en[a['detalle']] = a['en']
    publica = {'categoria_slug': cat, 'region_slug': reg, 'actor': actor, 'acceso': acceso, 'ticket': ticket, 'cadenas': cadenas,
               'web': web, 'aval': aval, 'nota': nota}
    for k, validos in PUBLICA.items():
        assert publica[k] in validos, (slug, k, publica[k])
    ALTAS.append({
        'slug': slug, 'nombre': nombre,
        'publica': publica,
        'avalEn': aval_en, 'notaEn': nota_en,
        'fuentes': [{'id': f['id'], 'tipo': f['tipo'], 'titulo': f['titulo'], 'url': f['url'], 'primaria': True, 'consultadaEl': FECHA} for f in fuentes],
        'comprobaciones': {f['id']: f['patrones'] for f in fuentes},
        'radar': radar, 'textosEn': en})


for parte in ('p1', 'p2', 'p3', 'p4'):
    ruta = os.path.join(AQUI, f'propuestas_{parte}.py')
    if os.path.exists(ruta):
        exec(compile(open(ruta, encoding='utf-8').read(), ruta, 'exec'))

# ------------------------------------------------------------------ comprobación de cada literal en su copia de hoy
fallos = []
assert [a['slug'] for a in ALTAS] == ['euroclear-france-pythagore', 'pdax-bonds', 'kase-digital-financial-assets', 'monetae-el-salvador']
for a in ALTAS:
    usadas = set(sum([a['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in a['radar']['alertasCriticas']], []))
    ids = {f['id'] for f in a['fuentes']}
    if usadas != ids: fallos.append(f"{a['slug']}: fuentes citadas y declaradas no coinciden: {sorted(usadas ^ ids)}")
    for f in a['fuentes']:
        l = LECT.get(f['id'])
        if not l or l['http'] != 200 or not l['horaUtc'].startswith(FECHA) or l['url'] != f['url'] or 'error' in l.get('nota', ''):
            fallos.append(f"{f['id']}: sin lectura válida de hoy"); continue
        t = plano(open(os.path.join(CICLO, l['archivo']), encoding='utf-8').read())
        if not a['comprobaciones'][f['id']]: fallos.append(f"{f['id']}: sin comprobaciones")
        for pat in a['comprobaciones'][f['id']]:
            if not re.search(pat, t, re.I): fallos.append(f"{f['id']}: la copia no dice /{pat}/")
    # Lo que se publica (ficha, radar y su inglés), sin las palabras vetadas.
    publicado = json.dumps({k: a[k] for k in ('nombre', 'publica', 'avalEn', 'notaEn', 'fuentes', 'radar', 'textosEn')}, ensure_ascii=False)
    m = re.search(r'oportunidad|garantiz|invierte|invertir en|guarantee', publicado, re.I)
    if m: fallos.append(f"{a['slug']}: palabra vetada «{m.group(0)}»")
    for k in ('aval', 'nota'):
        if len(a['publica'][k]) > 420: fallos.append(f"{a['slug']}.{k}: {len(a['publica'][k])} caracteres")
    for k in ('avalEn', 'notaEn'):
        if len(a[k]) > 460: fallos.append(f"{a['slug']}.{k}: {len(a[k])} caracteres")
    for bloque in ('estadoOperativo', 'licenciaRegistro', 'acceso'):
        if not 24 <= len(a['radar'][bloque]['detalle']) <= 3000: fallos.append(f"{a['slug']}.{bloque}: longitud")
    # Una licencia «confirmada por el regulador» se apoya en una fuente del regulador leída hoy.
    lic = a['radar']['licenciaRegistro']
    if lic['estado'] == 'confirmada_regulador' and not any(f['tipo'] == 'regulador' and f['id'] in lic['fuentes'] for f in a['fuentes']):
        fallos.append(f"{a['slug']}: confirmada_regulador sin fuente del regulador")

# ------------------------------------------------------------------ lo que el documento pide no decir (sección 2)
por = {a['slug']: json.dumps({k: a[k] for k in ('publica', 'avalEn', 'notaEn', 'radar', 'textosEn')}, ensure_ascii=False) for a in ALTAS}
# Pythagore: sin ISIN, tipo ni mínimo; los ~300.000 M€ son el mercado NEU CP entero; ninguna emisión dada por liquidada.
if re.search(r'ISIN|%|m[ií]nimo|minimum', por['euroclear-france-pythagore'], re.I): fallos.append('pythagore: ISIN, tipo o mínimo')
if 'todo el mercado NEU CP' not in por['euroclear-france-pythagore'] or 'whole NEU CP market' not in por['euroclear-france-pythagore']:
    fallos.append('pythagore: falta aclarar que los 300.000 millones son el mercado entero')
if re.search(r'\bya (se )?(han )?liquidad|se liquidaron|already settled|have settled', por['euroclear-france-pythagore'], re.I): fallos.append('pythagore: emisión dada por liquidada')
# PDAX: el registro de la SEC filipina no se pudo leer; no se da por comprobado ni se cita.
if 'sec-ph-eramp' in por['pdax-bonds'] or ALTAS[1]['radar']['licenciaRegistro']['estado'] == 'confirmada_regulador': fallos.append('pdax: registro de la SEC no leído')
if 'tesoro-ph-rdb3-cierre' in por['pdax-bonds'] or '24/11' in por['pdax-bonds']: fallos.append('pdax: el PDF del cierre de RDB 3 no se pudo leer')
# KASE: el bono soberano de 2027 no está emitido; ninguna suscripción abierta.
if '2027' in por['kase-digital-financial-assets']: fallos.append('kase: bono de 2027')
# Monetae: WHALE no da la propiedad del inmueble ni voto; el PDF de la CNAD no se pudo leer.
if 'no la propiedad de los inmuebles ni voto' not in por['monetae-el-salvador'] or 'cnad-psad-0018' in por['monetae-el-salvador']: fallos.append('monetae: WHALE o CNAD')
if fallos:
    raise SystemExit('\n'.join(fallos))
OTROS = {}
ruta = os.path.join(AQUI, 'propuestas_otros.py')
if os.path.exists(ruta):
    exec(compile(open(ruta, encoding='utf-8').read(), ruta, 'exec'))
salida = {'fecha': FECHA, 'altas': ALTAS, 'cambiosTextos': OTROS.get('cambiosTextos', []), 'vigilancia': OTROS.get('vigilancia', []),
          'noProcede': OTROS.get('noProcede', []), 'sinCambio': OTROS.get('sinCambio', [])}
json.dump(salida, open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'propuestas.json'), 'a').write('\n')
print(f"propuestas.json: {len(ALTAS)} altas ({sum(len(a['fuentes']) for a in ALTAS)} fuentes): " + ', '.join(a['slug'] for a in ALTAS))
