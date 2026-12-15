# Ciclo 2026-12-15 · P02 del documento V3: OpenEden (ya en el radar) separa la licencia del emisor y el gestor del subyacente.
# Escribe openeden.json con lo que se añade a cambios-radar.json, en su mismo formato: los bloques del radar de OpenEden que
# cambian («plataformas»), las fuentes nuevas con su lectura de hoy y sus comprobaciones («fuentesNuevas») y el inglés de los
# textos nuevos («textosEn»). Comprueba cada literal en la copia de hoy y falla si no está.
# Lo que sigue siendo cierto se conserva: el estado operativo, el acceso (TBILL) y la alerta «solo_profesional», con sus fuentes.
#   python3 rwadar-app/data/verificaciones/2026-12-15-v2/grupos/plataformas/openeden.py
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
BASE = os.path.join(CICLO, '..', '2026-12-14.2-v2')
FECHA = '2026-12-15'
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
LECT = {}
for p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json'))):
    LECT.update(json.load(open(p, encoding='utf-8')))
radar = json.load(open(os.path.join(BASE, 'radar-canonico-26.json'), encoding='utf-8'))
antes = next(p for p in radar['plataformas'] if p['slug'] == 'openeden')
ids_radar = {f['id'] for f in radar['fuentes']}
TE = json.load(open(os.path.join(CICLO, '..', '..', '..', '..', 'rwadar-editorial-source', 'plataformas', 'textos-en.json'), encoding='utf-8'))['textos']

# ------------------------------------------------------------------ fuentes nuevas (id del radar → lectura de hoy)
NUEVAS = [
 ('openeden-bma-registro', 'bma-registro', 'regulador',
  'BMA (Bermudas) · Registro de entidades reguladas: OpenEden Digital Limited (Class F, n.º 202403468)',
  ['OpenEden Digital Limited Digital Assets Business', 'License/Registration Type: Class F', 'Registration Number: 202403468',
   'License Effective Date: 26 May 2026', 'Issuing, selling or redeeming virtual coins, tokens or any other form of digital asset']),
 ('openeden-bma-noticia', 'openeden-bma-noticia', 'empresa',
  'OpenEden · Comunicado del 15/12/2026 sobre la licencia Class F de su filial de Bermudas',
  ['Bermuda, 15 December 2026', 'In May 2026, OpenEden wholly owned Bermuda subsidiary, OpenEden Digital Limited, received a Class F Digital Asset Business License from the Bermuda Monetary Authority (BMA)']),
 ('openeden-hybond', 'hybond', 'empresa',
  'OpenEden · HYBOND (ficha, estructura y preguntas frecuentes)',
  ['HYBOND is issued by OpenEden Digital Limited, a Bermuda Class F licensed digital asset business',
   'BNY, through Insight Investment, manages the underlying fund',
   'do not represent any rights or interests in or against BNY Mellon, its affiliates or the BNY Mellon Global Short-Dated High Yield Bond Fund',
   'The digital asset is accessible to non-US non-retail investors who complete and pass the KYC and KYT checks']),
]
fuentes_nuevas, fallos = [], []
for rid, lid, tipo, titulo, literales in NUEVAS:
    l = LECT.get(lid)
    if not l or l['http'] != 200 or not l['horaUtc'].startswith(FECHA) or 'error' in l.get('nota', ''):
        fallos.append(f'{lid}: sin lectura válida de hoy'); continue
    if rid in ids_radar: fallos.append(f'{rid}: ya estaba en el radar')
    if sha(os.path.join(CICLO, l['archivo'])) != l['sha256']: fallos.append(f'{lid}: la copia no es la apuntada')
    t = plano(open(os.path.join(CICLO, l['archivo']), encoding='utf-8').read())
    pats = [re.escape(x) for x in literales]
    for pat in pats:
        if not re.search(pat, t, re.I): fallos.append(f'{lid}: la copia no dice /{pat}/')
    fuentes_nuevas.append({'plataforma': 'openeden', 'fuente': {'id': rid, 'tipo': tipo, 'titulo': titulo, 'url': l['url']},
                           'lectura': {'http': 200, 'horaUtc': l['horaUtc'], 'archivo': l['archivo'], 'sha256': l['sha256']},
                           'comprobaciones': pats})

# ------------------------------------------------------------------ bloques del radar que cambian
LIC = ('OpenEden Digital Limited (Bermudas) tiene licencia Class F del supervisor BMA, registro 202403468, efectiva desde el 26 de mayo de 2026, '
       'para emitir, vender y reembolsar tokens: así figura en el registro de la BMA, y OpenEden lo explicó en un comunicado del 15/12/2026. '
       'La licencia corresponde a esa sociedad, que emite HYBOND (Insight Investment, de BNY, solo gestiona el fondo que lo respalda): '
       'no acredita que BNY emita sus tokens o que el producto esté disponible para minoristas en España. '
       'La documentación de TBILL identifica a su emisor como fondo profesional BVI; nada de eso convierte a toda OpenEden en entidad regulada para cada servicio.')
LIC_EN = ('OpenEden Digital Limited (Bermuda) holds a BMA Class F licence, registration 202403468, effective 26 May 2026, to issue, sell and redeem tokens: '
          'that is how it appears in the BMA register, and OpenEden explained it in an announcement on 15/12/2026. '
          'The licence applies to that entity, which issues HYBOND (Insight Investment, part of BNY, only manages the fund backing it); '
          'it does not show that BNY issues its tokens or that the product is available to retail investors in Spain. '
          'The TBILL documentation identifies its issuer as a BVI professional fund; none of this makes all of OpenEden a regulated entity for every service.')
licencia = {'estado': 'confirmada_regulador', 'detalle': LIC, 'fuentes': ['openeden-bma-registro', 'openeden-bma-noticia', 'openeden-hybond', 'openeden-intro']}
assert antes['licenciaRegistro']['fuentes'] == ['openeden-intro'], 'la fuente de TBILL sigue citada'
# Solo cambia la licencia. Las alertas no se tocan: la de TBILL dice «no garantiza tu capital», y preparar-entrega.mjs rechaza esa
# palabra en un bloque que cambia; lo que el documento pide decir de BNY y de España va en el texto de la licencia.
alertas = antes['alertasCriticas']
cambio = {'licenciaRegistro': licencia}

# Lo que se conserva tiene ya su inglés publicado; lo nuevo lleva el suyo.
for a in antes['alertasCriticas']:
    if a['detalle'] not in TE: fallos.append(f"openeden.{a['codigo']}: sin inglés publicado")
publicado = json.dumps({'cambio': cambio, 'en': [LIC_EN], 'titulos': [n[3] for n in NUEVAS]}, ensure_ascii=False)
m = re.search(r'oportunidad|garantiz|invierte|invertir en|guarantee', publicado, re.I)
if m: fallos.append(f'palabra vetada «{m.group(0)}»')
# El texto pedido por el documento, con sus datos (y solo los de las copias de hoy).
for trozo in ('OpenEden Digital Limited (Bermudas) tiene licencia Class F del supervisor BMA, registro 202403468, efectiva desde el 26 de mayo de 2026',
              'La licencia corresponde a esa sociedad', 'no acredita que BNY emita sus tokens o que el producto esté disponible para minoristas en España'):
    if trozo not in LIC: fallos.append(f'falta «{trozo}»')
# Cada fuente nueva, citada; cada fuente citada, en el radar o entre las nuevas.
citadas = set(licencia['fuentes'] + sum([a['fuentes'] for a in alertas], []) + antes['estadoOperativo']['fuentes'] + antes['acceso']['fuentes'])
nuevas_ids = {n['fuente']['id'] for n in fuentes_nuevas}
if not nuevas_ids <= citadas: fallos.append(f'fuentes nuevas sin citar: {nuevas_ids - citadas}')
if not citadas <= ids_radar | nuevas_ids: fallos.append(f'fuentes citadas que no están: {citadas - ids_radar - nuevas_ids}')
# Ninguna fuente que ya estaba deja de citarse.
for f in ('openeden-web', 'openeden-intro', 'openeden-onboarding'):
    if f not in citadas: fallos.append(f'{f}: deja de citarse')
if fallos:
    raise SystemExit('\n'.join(fallos))

salida = {
 'fecha': FECHA,
 'nota': 'P02 del documento V3 del 15/12/2026: el texto del radar de OpenEden separa la licencia del emisor (OpenEden Digital Limited, BMA Class F n.º 202403468, '
         'efectiva desde el 26/05/2026) del gestor del subyacente de HYBOND (Insight Investment, de BNY). Se añade a cambios-radar.json: «plataformas.openeden», '
         '«fuentesNuevas» y «textosEn». Solo cambia la licencia; el estado operativo, el acceso (TBILL) y la alerta siguen igual. Las comprobaciones de las fuentes '
         'nuevas van también a rwadar-app/data/comprobaciones-fuentes.json, con el mismo id.',
 'notaLecturas': {'openeden-bma-registro': 'La página del registro de la BMA pesa 6,4 MB: la copia de hoy (fuentes/bma-registro.txt, leída con curl con su agente por defecto, '
                                           'sin sesión) guarda solo la fila de OpenEden Digital Limited; el SHA-256 de la página entera está en la nota de su lectura '
                                           '(fuentes/lecturas-ofertas.json, «bma-registro»).'},
 'plataformas': {'openeden': cambio},
 'fuentesNuevas': fuentes_nuevas,
 'textosEn': {LIC: LIC_EN},
}
json.dump(salida, open(os.path.join(AQUI, 'openeden.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'openeden.json'), 'a').write('\n')
print(f"openeden.json: licencia {licencia['estado']} (alertas sin cambio), {len(fuentes_nuevas)} fuentes nuevas ({', '.join(sorted(nuevas_ids))})")
