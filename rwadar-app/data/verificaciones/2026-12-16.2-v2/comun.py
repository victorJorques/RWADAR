# Entrega 2026-12-16.2 · ayudantes comunes (los de la 2026-12-16). Los importa cada releidas/<grupo>.py (un módulo por grupo de
# fichas publicadas que se releen hoy) y altas.py.
# Base: la entrega publicada 2026-12-16 (revisión c521da8e). Hausera (plataforma) no se toca; de Cartagena 16 (oferta) cambia
# solo el texto de estado que ordenó la dirección (releidas/hausera_estado.py), comprobado letra a letra en preparar-entrega.mjs.
#
# Lecturas: cada grupo lee sus fuentes como visitante con
#   RWADAR_CARPETA=rwadar-app/data/verificaciones/2026-12-16.2-v2 RWADAR_LECT=rwadar-app/data/verificaciones/2026-12-16.2-v2/fuentes/lecturas-<grupo>.json \
#     node .claude/skills/investigacion-catalogo/acceso/leer.mjs <id>=<URL> [...]
# (Chromium con su agente propio, sin sesión; nunca un agente falso). Las copias quedan en fuentes/<id>.txt con su
# SHA-256. Este módulo une todos los fuentes/lecturas-*.json.
#
# Comprobar un grupo:  python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/releidas/<grupo>.py
import json, os, re, copy, glob, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..', '..'))
FECHA, FES = '2026-12-16', '16/12/2026'
VIGENCIA = 15  # cada oferta comprobada hoy vale 15 días (regla del 01/12/2026)
BASE = os.path.join(AQUI, '..', '2026-12-16-v2')
ESC = json.load(open(os.path.join(BASE, 'escaparate-publicacion.json'), encoding='utf-8'))
DOC = json.load(open(os.path.join(BASE, 'documentacion-ofertas.json'), encoding='utf-8'))
RADAR = json.load(open(os.path.join(BASE, 'radar-canonico-26.json'), encoding='utf-8'))
TRANS = json.load(open(os.path.join(RAIZ, 'rwadar-editorial-source', 'ofertas', 'transparencia.json'), encoding='utf-8'))
EDITORIAL = 'Referencia editorial gratuita. El proveedor comprueba admisión, condiciones y riesgos; RWAdar no recibe dinero de inversiones.'
FUERA_UE = 'No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.'
PROTEGIDAS = {'hausera-cartagena-16'}
PROTEGIDA_P = 'hausera'
ESC_SLUGS = [o['slug'] for o in ESC['ofertas']]
RADAR_SLUGS = {p['slug'] for p in RADAR['plataformas']}


def cargar_lecturas():
    L = {}
    for p in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
        for k, v in json.load(open(p, encoding='utf-8')).items():
            if k in L and L[k]['url'] != v['url']:
                raise SystemExit(f'id de lectura repetido con otra URL: {k} ({os.path.basename(p)})')
            v = dict(v, _archivoLecturas=os.path.basename(p))
            L[k] = v
    return L


L = cargar_lecturas()
U = {k: v['url'] for k, v in L.items()}
ok_hoy = lambda v: str(v.get('horaUtc', '')).startswith(FECHA) and v.get('http') == 200
POR_URL = {}
for k, v in L.items():
    if ok_hoy(v):
        POR_URL.setdefault(v['url'], []).append(k)
plano = lambda t: re.sub(r'\s+', ' ', t)


def copia(fid):
    return plano(open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read())


def dice(fid, *literales):
    """Comprueba que la copia de hoy de `fid` contiene cada literal (espacios normalizados)."""
    assert fid in L, f'{fid}: sin lectura'
    assert ok_hoy(L[fid]), f'{fid}: la lectura no es de hoy con HTTP 200'
    for x in literales:
        assert plano(x) in copia(fid), (fid, x)


def leida_hoy(url):
    return url in POR_URL


def copia_url(url):
    # Las copias del vigía en bruto (vigia-crudo/*.bin: PDF y respuestas de la cadena) prueban la lectura y su SHA-256, no
    # sirven para buscar literales: para eso, la copia en texto de leer.mjs.
    return ' '.join(copia(k) for k in POR_URL.get(url, []) if not L[k]['archivo'].endswith('.bin'))


# ------------------------------------------------------------------ vigencia (cada oferta caduca, como tarde, el día que su web da como cierre)
def vigencia_hasta(cierre=None):
    """Vigencia de una ficha comprobada hoy: 15 días o, si su web da un cierre antes (orden de la dirección, 02/12/2026: «que cada oferta
    caduque cuando ponga su web»), hasta ese día incluido. Si cierra hoy o ya cerró, no se re-fecha: se retira."""
    if not cierre:
        return VIGENCIA
    import datetime
    dias = (datetime.date.fromisoformat(cierre) - datetime.date.fromisoformat(FECHA)).days
    assert dias >= 1, f'cierre {cierre}: la oferta cierra hoy o ya cerró: va a RETIRADAS'
    return min(VIGENCIA, dias)


# ------------------------------------------------------------------ ofertas publicadas que se releen hoy
def redatar(x):
    if isinstance(x, dict):
        return {k: (FECHA if k in ('verificadaEl', 'fechaConsulta', 'consultadaEl', 'revisadaEl') and isinstance(v, str) else redatar(v)) for k, v in x.items()}
    if isinstance(x, list):
        return [redatar(v) for v in x]
    return x


def reemplazar(obj, viejo, nuevo):
    t = json.dumps(obj, ensure_ascii=False)
    if viejo.startswith('"'):
        v, n = viejo, nuevo  # fragmento JSON literal («"clave": "valor"»)
    else:
        v, n = json.dumps(viejo, ensure_ascii=False)[1:-1], json.dumps(nuevo, ensure_ascii=False)[1:-1]
    assert t.count(v) >= 1, ('no está en lo publicado', viejo)
    return json.loads(t.replace(v, n))


def actualizar(slug, cambios=(), campos=None, nota='', doc_campos=None, trans_campos=None, cierre=None):
    """Oferta publicada releída hoy: aplica los reemplazos exactos de `cambios` ([(viejo, nuevo), …], sobre oferta y
    documentación a la vez), los `campos` de la oferta, y re-fecha la ficha entera (verificadaEl, fechaConsulta,
    consultadaEl, revisadaEl) con vigencia de 15 días. Exige que TODAS las URL de la ficha se hayan leído hoy."""
    assert slug not in PROTEGIDAS, f'{slug}: protegida, no se toca'
    o = copy.deepcopy(next(x for x in ESC['ofertas'] if x['slug'] == slug))
    d = copy.deepcopy(DOC[slug])
    t = copy.deepcopy(TRANS['ofertas'][slug])
    for viejo, nuevo in cambios:
        par = reemplazar({'o': o, 'd': d, 't': t}, viejo, nuevo)
        o, d, t = par['o'], par['d'], par['t']
    if campos:
        o.update(campos)
    if doc_campos:
        d.update(doc_campos)
    if trans_campos:
        t.update(trans_campos)
    o, d = redatar(o), redatar(d)
    o['vigenciaDias'] = vigencia_hasta(cierre)
    anadida = t['anadidaEl']
    t = redatar(t)
    t['anadidaEl'] = anadida
    return {'slug': slug, 'oferta': o, 'documentacion': d, 'transparencia': t, 'nota': nota}


# ------------------------------------------------------------------ ofertas nuevas (mismos ayudantes que la 2026-12-01.2)
def aviso(t, tono='warn'):
    return {'texto': t, 'tono': tono, 'esAntiguedad': False, 'verificadaEl': FECHA}


def ref(etiqueta, valor, fid, fechaDato, alcance):
    return {'etiqueta': etiqueta, 'valor': valor, 'fechaDato': fechaDato, 'fechaConsulta': FECHA, 'fuente': U[fid], 'alcance': alcance}


def tr(fid, titulo):
    return {'titulo': titulo, 'url': U[fid]}


def crit(cumple, motivo, fid, titulo):
    return {'cumple': cumple, 'motivo': motivo, 'fuente': tr(fid, titulo), 'consultadaEl': FECHA}


def lit(fid, titulo, literal):
    assert plano(literal) in copia(fid), (fid, literal)
    return {'url': U[fid], 'titulo': titulo, 'literal': literal, 'consultadaEl': FECHA}


def disp(admitidos, excluidos, con, fuentes, nota, nota_en):
    return {'admitidos': admitidos, 'excluidos': excluidos, 'conRequisitos': con, 'fuentes': fuentes, 'nota': nota, 'notaEn': nota_en, 'verificadaEl': FECHA}


def oferta(slug, plataforma, nombre_plat, titulo, categoria, pais, moneda, coleccion, disponible, eu, resumen, url_fid, rent, metricas, avisos, fuentes_fids,
           descripcion, caracteristicas, referencias, disponibilidad, transparencia, editorial, cierre=None):
    return {'oferta': {'slug': slug, 'tipo': 'rendimiento', 'titulo': titulo, 'plataformaSlug': plataforma, 'plataformaNombre': nombre_plat,
                       'categoria': categoria, 'pais': pais, 'resumen': resumen, 'url': U[url_fid], 'cta': 'Ver fuente', 'imagenAlt': titulo,
                       'verificadaEl': FECHA, 'vigenciaDias': vigencia_hasta(cierre), 'permanente': False, 'disponibleEs': disponible, 'eu': eu,
                       'fueraLadrillo': categoria != 'Inmobiliario', 'puntuacion': None, 'rentabilidad': rent, 'precio': None,
                       'estadoRevision': 'actual' if coleccion == 'principales' else 'no_verificable',
                       'coleccion': coleccion, 'moneda': moneda, 'patrocinada': False, 'metricas': metricas,
                       'avisos': [aviso(EDITORIAL)] + [a if isinstance(a, dict) else aviso(a) for a in avisos], 'fuentesActuales': [U[f] for f in fuentes_fids]},
            'documentacion': {'revisadaEl': FECHA, 'descripcion': descripcion, 'fuentes': list(dict.fromkeys(U[f] for f in fuentes_fids)),
                              'caracteristicas': caracteristicas, 'referencias': referencias, 'disponibilidad': disponibilidad},
            'transparencia': {'verificadaEl': FECHA, 'anadidaEl': FECHA, **transparencia},
            'editorial': editorial}


# ------------------------------------------------------------------ plataformas nuevas del radar (formato de la 2026-12-01.2)
def fuente(fid, tipo, titulo):
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': U[fid], 'primaria': True, 'consultadaEl': FECHA}


def campo(estado, detalle, *fids):
    return {'estado': estado, 'detalle': detalle, 'fuentes': list(fids)}


def alerta(codigo, detalle, *fids):
    return {'codigo': codigo, 'detalle': detalle, 'fuentes': list(fids)}


# ------------------------------------------------------------------ comprobaciones
FECHA_TXT = re.compile(r'\b(\d{2})/(\d{2})/(2026)\b')
CANONICA = re.compile(r'^(?:M[ií]nimo de inversi[oó]n|Acceso desde Espa[ñn]a|Salida|Reembolso)')


def errores_disponibilidad(dispo):
    js = ("const {erroresDisponibilidad}=require(process.argv[1]);"
          "let s='';process.stdin.on('data',c=>s+=c).on('end',()=>console.log(JSON.stringify(erroresDisponibilidad(JSON.parse(s)))))")
    r = subprocess.run(['node', '-e', js, os.path.join(RAIZ, 'rwadar-movil', 'lib', 'disponibilidad-pais.js')],
                       input=json.dumps(dispo, ensure_ascii=False), capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def _urls(obj):
    return set(re.findall(r'https?://[^"\s]+', json.dumps(obj, ensure_ascii=False)))


def _revisar_registro(slug, o, d, t, errores, avisos_rev, nueva=False):
    for u in sorted(_urls({'o': o, 'd': d, 't': t})):
        if not leida_hoy(u):
            errores.append(f'{slug}: {u} no se leyó hoy con HTTP 200')
    e = errores_disponibilidad(d.get('disponibilidad'))
    if e:
        errores.append(f'{slug}: disponibilidad no válida: {e}')
    for f in (d.get('disponibilidad') or {}).get('fuentes', []):
        partes = [x for x in re.split(r' … | · ', f['literal']) if x.strip()]
        # Una parte entre paréntesis es una nota de RWAdar sobre la cita, no texto de la fuente (regla de la 2026-12-09.3).
        if not all(plano(x) in copia_url(f['url']) or re.match(r'^\(.*\)$', x.strip()) for x in partes):
            errores.append(f'{slug}: la cita de disponibilidad no está en la copia de hoy: {f["literal"][:90]}')
        if f.get('consultadaEl') != FECHA:
            errores.append(f'{slug}: fuente de disponibilidad sin fecha de hoy')
    if '%' in (t.get('salidaCorta') or ''):
        errores.append(f'{slug}: «%» en salidaCorta (la transparencia no lo admite)')
    for r in d.get('referencias', []):
        if re.match(r'^Acceso desde Espa', r['etiqueta']) and not re.match(r'^(No disponible|Disponible)', r['valor']):
            avisos_rev.append(f'{slug}: «Acceso desde España» = «{r["valor"][:60]}…»: la ficha solo entiende valores que empiezan por «No disponible…» o «Disponible…»')
    if nueva:
        etq = [r['etiqueta'] for r in d['referencias'] if CANONICA.match(r['etiqueta'])]
        for pref, nombre in (('M', 'mínimo'), ('A', 'acceso')):
            if sum(1 for e_ in etq if e_.startswith(pref)) != 1:
                errores.append(f'{slug}: falta (o sobra) la referencia de {nombre}')
        if sum(1 for e_ in etq if re.match('^(Salida|Reembolso)', e_)) != 1:
            errores.append(f'{slug}: falta (o sobra) la referencia de salida o reembolso')
        if o['coleccion'] != 'principales' and o['rentabilidad'] is not None:
            errores.append(f'{slug}: «en camino» o reventa sin rentabilidad')
        if o['avisos'][0]['texto'] != EDITORIAL:
            errores.append(f'{slug}: el primer aviso tiene que ser el editorial común')
        if o['plataformaSlug'] not in RADAR_SLUGS:
            avisos_rev.append(f'{slug}: su plataforma «{o["plataformaSlug"]}» no está en el radar publicado (tiene que entrar hoy como plataforma nueva)')
    # Fechas escritas en texto que no son la de hoy: que las mire una persona (pueden ser fechas del dato, que sí valen).
    txt = json.dumps({'o': o, 'd': d}, ensure_ascii=False)
    viejas = sorted({m.group(0) for m in FECHA_TXT.finditer(txt) if m.group(0) != FES})
    if viejas and not nueva:
        avisos_rev.append(f'{slug}: fechas en texto distintas de hoy (revisa que sean fechas del dato y no de la consulta): {", ".join(viejas)}')


def comprobar_grupo(g):
    errores, avisos_rev = [], []
    for a in g.get('ACTUALIZACIONES', []):
        if a['slug'] in PROTEGIDAS:
            errores.append(f'{a["slug"]}: protegida')
        _revisar_registro(a['slug'], a['oferta'], a['documentacion'], a['transparencia'], errores, avisos_rev)
    for x in g.get('OFERTAS', []):
        o = x['oferta']
        if o['slug'] in ESC_SLUGS:
            errores.append(f'{o["slug"]}: ya está publicada (es una actualización, no un alta)')
        _revisar_registro(o['slug'], o, x['documentacion'], x['transparencia'], errores, avisos_rev, nueva=True)
    for r in g.get('RETIRADAS', []):
        if r['slug'] not in ESC_SLUGS or r['slug'] in PROTEGIDAS:
            errores.append(f'{r["slug"]}: retirada de una oferta que no está publicada o protegida')
        if not leida_hoy(r['url']):
            errores.append(f'{r["slug"]}: la prueba de la retirada ({r["url"]}) no se leyó hoy')
        for lit_ in r.get('literales', []):
            if plano(lit_) not in copia_url(r['url']):
                errores.append(f'{r["slug"]}: «{lit_}» no está en la copia de la prueba')
    for p in g.get('PLATAFORMAS', []):
        if p['slug'] in RADAR_SLUGS:
            errores.append(f'{p["slug"]}: ya está en el radar')
        ids = {f['id'] for f in p['fuentes']}
        for f in p['fuentes']:
            if not leida_hoy(f['url']):
                errores.append(f'{p["slug"]}: {f["url"]} no se leyó hoy')
            if any(f['url'] == x['url'] or f['id'] == x['id'] for x in RADAR['fuentes']):
                errores.append(f'{p["slug"]}: la fuente {f["id"]} ya está en el radar')
            pats = p['comprobaciones'].get(f['id'])
            if not pats:
                errores.append(f'{p["slug"]}: {f["id"]} sin comprobaciones')
            for pat in pats or []:
                if not re.search(pat, copia_url(f['url']), re.I):
                    errores.append(f'{p["slug"]}: la copia de {f["id"]} no dice /{pat}/')
        rd = p['radar']
        usadas = set(sum([rd[c]['fuentes'] for c in ('estadoOperativo', 'licenciaRegistro', 'acceso')], [])) | {i for a in rd['alertasCriticas'] for i in a['fuentes']}
        if not usadas <= ids:
            errores.append(f'{p["slug"]}: cita fuentes sin declarar {sorted(usadas - ids)}')
        for c in ('estadoOperativo', 'licenciaRegistro', 'acceso'):
            if len(rd[c]['detalle']) < 24:
                errores.append(f'{p["slug"]}: {c} demasiado corto')
        if not rd['alertasCriticas']:
            errores.append(f'{p["slug"]}: hace falta al menos una alerta')
        if len(p['publica'].get('aval') or '') > 500 or len(p['publica'].get('nota') or '') > 700:
            avisos_rev.append(f'{p["slug"]}: aval o nota muy largos')
    for slug, cambio in g.get('CAMBIOS_RADAR', {}).items():
        if slug == PROTEGIDA_P:
            errores.append('hausera: protegida')
        if slug not in RADAR_SLUGS:
            errores.append(f'{slug}: cambio de radar de una plataforma que no está')
        for f in cambio.get('fuentesNuevas', []):
            if not leida_hoy(f['url']):
                errores.append(f'{slug}: {f["url"]} no se leyó hoy')
            if any(f['url'] == x['url'] or f['id'] == x['id'] for x in RADAR['fuentes']):
                errores.append(f'{slug}: la fuente {f["id"]} ya está en el radar')
            pats = cambio.get('comprobaciones', {}).get(f['id'])
            if not pats:
                errores.append(f'{slug}: {f["id"]} sin comprobaciones')
            for pat in pats or []:
                if not re.search(pat, copia_url(f['url']), re.I):
                    errores.append(f'{slug}: la copia de {f["id"]} no dice /{pat}/')
        ids_ok = {f['id'] for f in cambio.get('fuentesNuevas', [])} | {f['id'] for f in RADAR['fuentes']}
        citadas = {i for a in cambio.get('alertasNuevas', []) for i in a['fuentes']} | {i for c in cambio.get('campos', {}).values() for i in c['fuentes']}
        if not citadas <= ids_ok:
            errores.append(f'{slug}: cita fuentes sin declarar {sorted(citadas - ids_ok)}')
    for k, v in L.items():
        if not ok_hoy(v):
            avisos_rev.append(f'lectura {k} ({v["url"]}): HTTP {v.get("http")} · {v.get("nota", "")[:80]} (no vale como prueba)')
    for a in avisos_rev:
        print('AVISO ', a)
    for e in errores:
        print('ERROR ', e)
    n = {k: len(g.get(k, [])) for k in ('ACTUALIZACIONES', 'OFERTAS', 'RETIRADAS', 'PLATAFORMAS', 'CAMBIOS_RADAR')}
    print(('FALLA' if errores else 'OK'), json.dumps(n))
    if errores:
        sys.exit(1)
