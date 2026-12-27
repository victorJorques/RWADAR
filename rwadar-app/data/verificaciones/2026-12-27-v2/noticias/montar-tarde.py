"""Barrido de la tarde del 27/12/2026: tres piezas fechadas hoy por su fuente, las primeras de «hoy». Salen las tres más antiguas de «importante».
Lee cada fuente como visitante (curl, sin tocar el agente), guarda solo el texto que respalda la pieza (sin nombres; las copias no van a Git) y monta la edición.
La de Nvidia se contrasta además con las velas diarias públicas de Kraken, su fuente de origen.
  python3 rwadar-app/data/verificaciones/2026-12-27-v2/noticias/montar-tarde.py"""
import datetime, hashlib, html, json, os, re, subprocess
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.dirname(AQUI); RAIZ = os.path.abspath(os.path.join(CICLO, '../../../..')); HOY = '2026-12-27'
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json'); L = {}
def baja(url):
    r = subprocess.run(['curl', '-sL', '-m', '30', '-w', '\n%{http_code}', url], capture_output=True, text=True, check=True).stdout
    t, c = r.rsplit('\n', 1); assert c == '200', (url, c); return t
def lee(k, url, *xs, nota):
    t = baja(url)
    if not url.startswith('https://api.'):
        assert re.search(r'"datePublished"\s*:\s*"2026-12-27', t), k
        t = re.sub(r'(?s)<(script|style)[^>]*>.*?</\1>', ' ', t)
        ps = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', p))).strip() for p in re.findall(r'(?s)<(?:p|h1|h2)[^>]*>(.*?)</(?:p|h1|h2)>', t)]
        t = '\n'.join(p for p in ps if any(x in p for x in xs)) + '\n'
    for x in xs: assert x in t, (k, x)
    a = f'fuentes/{k}.txt'; b = t.encode(); open(os.path.join(CICLO, a), 'wb').write(b)
    L[k] = {'url': url, 'horaUtc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'http': 200, 'archivo': a, 'sha256': hashlib.sha256(b).hexdigest(), 'nota': nota}
    return t
P = 'párrafos que respaldan la pieza; publicada el 27/12/2026'
lee('nt-oro', 'https://www.tokenpost.com/news/investing/82686', 'all 702 five-minute intervals', '9.2 units', '5.72 units', 'does not establish that the gap widened', 'represents an ounce of gold', nota=P)
lee('nt-usar', 'https://www.tokenpost.com/news/investing/82648', 'traded on-chain at $6.43', 'regular-market price of $6.10', '31,421 wallets', nota=P)
lee('nt-nvda', 'https://cointelegraph.jp/markets/nvidia-amd-micron-chip-stock-token-volume-december-2026', '約1590万ドル', '73.0％', '8.0％下落', '10.7％上昇', '議決権はない', nota=P)
tot = {}; cam = {}
for p in ('NVDAx', 'AMDx', 'MUx', 'INTCx', 'TSMx'):
    j = json.loads(lee(f'nt-kraken-{p.lower()}', f'https://api.kraken.com/0/public/OHLC?pair={p}USD&interval=1440&asset_class=tokenized_asset', nota='velas diarias públicas de Kraken'))
    v = {datetime.datetime.fromtimestamp(x[0], datetime.timezone.utc).strftime('%Y-%m-%d'): x for x in next(x for k, x in j['result'].items() if k != 'last')}
    dic = [x for f, x in v.items() if '2026-12-01' <= f <= '2026-12-25']; assert len(dic) == 25
    tot[p] = sum(float(x[5]) * float(x[6]) for x in dic); cam[p] = round(100 * (float(v['2026-12-25'][4]) / float(v['2026-11-30'][4]) - 1), 1)
assert round(tot['NVDAx'] / 1e6, 1) == 15.9 and round(100 * tot['NVDAx'] / sum(tot.values())) == 73, tot
assert cam['NVDAx'] == -8.0 == min(cam.values()) and cam['AMDx'] == 10.7 == max(cam.values()), cam
def N(k, id, cat, foto, fuente, es, en):
    c = ('titulo', 'tituloInformativo', 'resumen', 'porQueImporta')
    return {'id': id, 'fecha': HOY, 'seccion': 'hoy', 'categoria': cat, 'ambito': 'Mundo', **dict(zip(c, es)), 'en': dict(zip(c, en)),
            'fuente': {'nombre': fuente, 'url': L[k]['url'], 'tipo': 'medio'}, 'consultadaEl': HOY, 'imagen': foto}
NUEVAS = [
 N('nt-oro', 'oro-token-xaut-paxg-navidad-2026-12-27', 'mercado', 'real-lingotes-oro-400oz', 'TokenPost, 27/12/2026',
   ('Dos tokens, la misma onza de oro y dos precios en Navidad', 'Tether Gold cerró por encima de PAX Gold en todos los tramos medidos en Binance del 24 al 26 de diciembre',
    'Tether Gold y PAX Gold representan lo mismo: una onza de oro. Del 24 al 26/12, en Binance, el primero cerró más caro en los 702 tramos de cinco minutos en que se movieron los dos. La diferencia típica fue de 9,20 por onza; una semana antes, de 5,72.',
    'El mismo oro puede costar distinto según quién emite el token y dónde se compra. La fuente avisa: la muestra no prueba que la Navidad fuera la causa.'),
   ('Two tokens, one ounce of gold, two prices at Christmas', 'Tether Gold closed above PAX Gold in every interval measured on Binance from 24 to 26 December',
    'Tether Gold and PAX Gold stand for the same thing: one ounce of gold. From 24 to 26/12 on Binance, the first closed higher in all 702 five-minute intervals in which both traded. The typical gap was 9.20 per ounce; a week earlier it was 5.72.',
    'The same gold can cost a different amount depending on who issues the token and where you buy it. The source warns that the sample does not prove Christmas was the cause.')),
 N('nt-nvda', 'kraken-xstocks-chips-nvidia-amd-diciembre-2026-12-27', 'mercado', 'real-pantalla-cotizaciones-grafico', 'Cointelegraph (Japón), 27/12/2026',
   ('Nvidia en token: la más negociada y la que más cayó', 'El token de Nvidia concentra el 73 % de lo negociado en Kraken entre cinco fabricantes de chips',
    'En Kraken, el token de Nvidia movió unos 15,9 millones de dólares del 1 al 25/12: el 73 % de lo negociado entre cinco fabricantes de chips. También fue el que más bajó, un 8 %. El de AMD, segundo en volumen, subió un 10,7 %. Lo hemos contrastado con los datos de Kraken.',
    'Que un token se negocie mucho no significa que vaya bien. Y ojo a la letra pequeña: estos tokens no dan derecho a voto como accionista.'),
   ('Nvidia as a token: the most traded and the biggest faller', 'Nvidia’s token takes 73% of trading on Kraken among five chipmakers',
    'On Kraken, the Nvidia token traded about 15.9 million dollars from 1 to 25/12: 73% of trading across five chipmakers. It was also the biggest faller, down 8%. AMD’s, second by volume, rose 10.7%. We checked this against Kraken’s own data.',
    'Heavy trading does not mean a token is doing well. And mind the small print: these tokens carry no shareholder voting rights.')),
 N('nt-usar', 'robinhood-chain-usar-prima-domingo-2026-12-27', 'riesgo', 'real-bolsa-nueva-york-fachada', 'TokenPost, 27/12/2026',
   ('Domingo, Bolsa cerrada: el token vale más que la acción', 'El token de USA Rare Earth cotiza en la red de Robinhood por encima del último precio de su acción',
    'Con Wall Street cerrado, el token de USA Rare Earth se movía este domingo a 6,43 dólares en la red de Robinhood. La acción vale 6,10 en su mercado. El de Coinbase, en cambio, iba un 1,7 % por debajo. Lo tenían 31.421 carteras.',
    'Un token de acciones se mueve también en fin de semana, cuando no hay Bolsa que marque el precio. Puedes pagar de más, o vender por menos, sin darte cuenta.'),
   ('Sunday, market closed: the token costs more than the share', 'USA Rare Earth’s token trades on Robinhood’s network above the last price of its share',
    'With Wall Street closed, USA Rare Earth’s token was trading at 6.43 dollars on Robinhood’s network this Sunday. The share is worth 6.10 on its own market. Coinbase’s token, by contrast, was 1.7% below. It was held by 31,421 wallets.',
    'A stock token also moves at weekends, when no stock exchange is setting the price. You can overpay, or sell for less, without noticing.')),
]
MAL = [(x['id'], c, len(y[c])) for x in NUEVAS for y in (x, x['en']) for c, m in (('titulo', 60), ('resumen', 320), ('porQueImporta', 240)) if len(y[c]) > m]
assert not MAL, MAL
SALEN = ['cnmv-circular-3-2026-infraestructuras-dlt', 'brasil-5614-activos-tokenizados-2026-12-20', 'econ-parlamento-europeo-umbral-dlt-300000-millones']
d = json.load(open(RUTA, encoding='utf-8')); assert d['actualizadoEl'] == HOY
ids = {n['id'] for n in NUEVAS}; d['noticias'] = NUEVAS + [n for n in d['noticias'] if n['id'] not in ids and n['id'] not in SALEN]
assert len(d['noticias']) == 24 and len({n['imagen'] for n in d['noticias']}) == 24
def guarda(p, x): open(p, 'w', encoding='utf-8').write(json.dumps(x, ensure_ascii=False, indent=1) + '\n')
guarda(RUTA, d); guarda(os.path.join(CICLO, 'fuentes', 'lecturas-noticias-tarde.json'), L)
guarda(os.path.join(AQUI, 'edicion-tarde.json'), {'fecha': HOY, 'nota': 'Barrido de la tarde: 57 fuentes, tres piezas fechadas hoy.', 'entra': [n['id'] for n in NUEVAS], 'sale': SALEN,
  'fuera': [{'tema': 'OCC y el colchón de 12 meses de las monedas estables', 'motivo': 'un medio la trae hoy, pero el boletín de la OCC es del 22/12/2026'},
            {'tema': 'Citadel contra el fin de la regla 611', 'motivo': 'The Defiant responde 403; no se elude'}, {'tema': 'JPYSC en Ethereum', 'motivo': 'ya publicada esta mañana con el comunicado de SBI'}]})
print('entran', len(NUEVAS), '· total', len(d['noticias']))
