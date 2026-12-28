# Entrega 2026-12-28 · prepara el cambio del texto base de Stake (public.plataformas.nota):
#   1. las dos copias que respaldan el texto nuevo, recortadas a lo que se cita (sin nombres de personas), en fuentes/textos56-*.txt;
#   2. cambios-textos-publicos.json, del que sale la migración 56 (generar-56.py), y su inglés en textos-en.json.
# TOHKN no cambia: su web pide hoy un reto anti-bots y no se pudo leer.
#   python3 rwadar-app/data/verificaciones/2026-12-28-v2/cambios-56.py
import hashlib, json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../..'))
ruta = lambda *p: os.path.join(AQUI, *p)
L = {k: v for n in ('lecturas-g0.json', 'lecturas-g1.json') for k, v in json.load(open(ruta('fuentes', n), encoding='utf-8')).items()}
sha = lambda b: hashlib.sha256(b).hexdigest()
salida = {}
def recorte(nombre, origen, lineas):
    l = L[origen]; crudo = open(ruta(l['archivo']), 'rb').read(); assert sha(crudo) == l['sha256'], origen
    t = crudo.decode('utf-8').split('\n')
    texto = '\n…\n'.join('\n'.join(t[a - 1:b]) for a, b in lineas) + '\n'
    destino = f'fuentes/{nombre}.txt'; open(ruta(destino), 'w', encoding='utf-8').write(texto)
    salida[nombre] = {'url': l['url'], 'horaUtc': l['horaUtc'], 'http': l['http'], 'archivo': destino, 'sha256': sha(texto.encode()),
                      'sha256CopiaEntera': l['sha256'], 'nota': l['nota'] + '; recorte de los pasajes que se citan'}
    return texto
of = open(ruta(L['stake-oferta']['archivo']), encoding='utf-8').read().split('\n')
a = next(i for i, x in enumerate(of) if x.strip() == 'Tokenized Asset') + 1
b = next(i for i, x in enumerate(of) if x.startswith('Most Stake investors')) + 1
O = recorte('textos56-stake-oferta', 'stake-oferta', [(a, b)])
W = recorte('textos56-stake-folleto', 'stake-wp', [(99, 101), (1034, 1036), (1650, 1652), (1766, 1768), (1786, 1787)])
json.dump(salida, open(ruta('fuentes/lecturas-textos-56.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('fuentes/lecturas-textos-56.json'), 'a').write('\n')
plano = lambda s: ' '.join(s.split())
antes = next(p for p in json.load(open(ruta('lectura-publica/plataformas-v2.json'), encoding='utf-8')) if p['slug'] == 'stake')['nota']
AHORA = ('Stake RWA FZE (Dubái) ofrece tokens inmobiliarios con derechos económicos indirectos. Su primer producto identificado, US Healthcare Assets, abre suscripción según su '
         'documentación desde el 24/12/2026 y figura en el catálogo, con mínimo 500 USD. Sin salida anticipada al lanzamiento; la acuñación depende de condiciones de cierre. '
         'No consta admisión desde España.')
EN = ('Dubai-based Stake RWA FZE offers real-estate-linked tokens with indirect economic rights. Its US Healthcare Assets product has a public subscription window starting '
      'December 24, 2026, with a USD 500 minimum. No secondary market at launch; minting follows closing conditions. Access from Spain is unconfirmed.')
fo, fw = L['stake-oferta']['url'], L['stake-wp']['url']
lits = [(fw, 'The offer opens on 24 December 2026'), (fw, 'No secondary market for the Tokens is available at launch.'), (fw, 'Tokens are not minted until the conditions in Section B.7 are met'),
        (fw, 'through the Tokens, indirect economic exposure'), (fw, 'They are not offered to residents of any jurisdiction excluded'), (fo, 'now open'), (fo, 'USD 500 (AED 1,840).')]
for u, x in lits: assert plano(x) in plano(O if u == fo else W), x
f = lambda i: {'url': lits[i][0], 'literal': lits[i][1]}
json.dump({'fecha': '2026-12-28', 'cambios': [{'slug': 'stake', 'campo': 'nota', 'antes': antes, 'ahora': AHORA, 'ahoraEn': EN,
  'motivo': 'La nota decía que sus inmuebles en token figuraban como «próximamente»: desde el 24/12/2026 tiene un producto abierto, US Healthcare Assets, que ya está en el catálogo.',
  'fuente': f(0), 'fuentesAdicionales': [f(i) for i in range(1, len(lits))]}]},
  open(ruta('cambios-textos-publicos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(ruta('cambios-textos-publicos.json'), 'a').write('\n')
R = os.path.join(RAIZ, 'rwadar-editorial-source/plataformas/textos-en.json')
t = open(R, encoding='utf-8').read(); j = json.loads(t)
if AHORA not in j['textos']:
    j['textos'][AHORA] = EN
    ind = 2 if t.startswith('{\n  "') else 1
    assert json.dumps(json.loads(t), ensure_ascii=False, indent=ind) + '\n' == t, 'formato de textos-en.json'
    open(R, 'w', encoding='utf-8').write(json.dumps(j, ensure_ascii=False, indent=ind) + '\n')
print('56: 1 texto (Stake),', len(lits), 'literales en su copia')
