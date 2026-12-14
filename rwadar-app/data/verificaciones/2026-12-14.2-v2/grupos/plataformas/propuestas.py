# Ciclo 2026-12-14 · propuestas de plataformas (documento V8 del 14/12/2026), escritas por la sesión sin
# agentes (orden de Víctor del 11/12). Cada dato sale de la copia de hoy de su fuente (fuentes/*.txt, lecturas-2026-12-12.json);
# este guion comprueba cada literal en su copia y escribe propuestas.json con el formato del 11/12 (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/grupos/plataformas/propuestas.py
import json, os, re, importlib.util
AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA = '2026-12-14'
LECT = json.load(open(os.path.join(AQUI, 'fuentes', f'lecturas-{FECHA}.json'), encoding='utf-8'))
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)


def F(fid, tipo, titulo, url, *patrones):
    """Una fuente con sus comprobaciones (expresiones regulares, sin distinguir mayúsculas) sobre la copia de hoy."""
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': url, 'patrones': [re.escape(p) for p in patrones]}


def B(estado, detalle, detalle_en, *fuentes):
    return {'estado': estado, 'detalle': detalle, 'en': detalle_en, 'fuentes': list(fuentes)}


def A(codigo, detalle, detalle_en, *fuentes):
    return {'codigo': codigo, 'detalle': detalle, 'en': detalle_en, 'fuentes': list(fuentes)}


ALTAS = []


def P(slug, nombre, cat, reg, actor, acceso, ticket, cadenas, web, aval, aval_en, nota, nota_en, fuentes, operativo, licencia, acc, alertas):
    en = {}
    radar = {}
    for clave, b in (('estadoOperativo', operativo), ('licenciaRegistro', licencia), ('acceso', acc)):
        radar[clave] = {'estado': b['estado'], 'detalle': b['detalle'], 'fuentes': b['fuentes']}
        en[b['detalle']] = b['en']
    radar['alertasCriticas'] = []
    for a in alertas:
        radar['alertasCriticas'].append({'codigo': a['codigo'], 'detalle': a['detalle'], 'fuentes': a['fuentes']})
        en[a['detalle']] = a['en']
    ALTAS.append({
        'slug': slug, 'nombre': nombre,
        'publica': {'categoria_slug': cat, 'region_slug': reg, 'actor': actor, 'acceso': acceso, 'ticket': ticket, 'cadenas': cadenas,
                    'web': web, 'aval': aval, 'nota': nota},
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
for a in ALTAS:
    usadas = set(sum([a['radar'][b]['fuentes'] for b in ('estadoOperativo', 'licenciaRegistro', 'acceso')], []) + sum([x['fuentes'] for x in a['radar']['alertasCriticas']], []))
    ids = {f['id'] for f in a['fuentes']}
    if usadas != ids: fallos.append(f"{a['slug']}: fuentes citadas y declaradas no coinciden: {sorted(usadas ^ ids)}")
    for f in a['fuentes']:
        l = LECT.get(f['id'])
        if not l or l['http'] != 200 or not l['horaUtc'].startswith(FECHA) or l['url'] != f['url']:
            fallos.append(f"{f['id']}: sin lectura válida de hoy"); continue
        t = plano(open(os.path.join(AQUI, l['archivo']), encoding='utf-8').read())
        for pat in a['comprobaciones'][f['id']]:
            if not re.search(pat, t, re.I): fallos.append(f"{f['id']}: la copia no dice /{pat}/")
    texto = json.dumps(a, ensure_ascii=False)
    m = re.search(r'oportunidad|garantiz|invierte|invertir en', json.dumps({k: a[k] for k in ('publica', 'radar')}, ensure_ascii=False), re.I)
    if m: fallos.append(f"{a['slug']}: palabra vetada «{m.group(0)}»")
    for k in ('aval', 'nota'):
        if len(a['publica'][k]) > 420: fallos.append(f"{a['slug']}.{k}: {len(a['publica'][k])} caracteres")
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
