"""Barrido de la tarde del 28/12/2026: dos piezas leídas hoy, con su fuente oficial o de origen. Salen las dos más antiguas de «importante».
Las copias de las fuentes (../fuentes/nt-*.txt) no van a Git: aquí se comprueba la frase exacta que respalda cada dato.
  python3 rwadar-app/data/verificaciones/2026-12-28-v2/noticias/montar-tarde.py"""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..')); HOY = '2026-12-28'
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
def consta(k, *xs):
    t = ' '.join(open(os.path.join(AQUI, '..', 'fuentes', f'nt-{k}.txt'), encoding='utf-8').read().split())
    for x in xs: assert x in t, (k, x)
consta('vietnam-dbnd', '28/12/2026 15:50', '01/GP-BTC ngày 24/12/2026', '05/2025/NQ-CP', 'Ngày chính thức cung cấp dịch vụ và danh mục tài sản mã hóa đưa vào giao dịch sẽ được SCEX công bố riêng', '10.000 tỷ đồng', 'tài sản thực (RWA)')
consta('hmrc-75230', '24 December 2026', 'there is no 0.5% SDRT charge', 'the fund manager (the fund operator) is not notified, and the register is not updated', 'applies to both native and replication tokens in the same way as it does for non-tokenised funds')
consta('hmrc-75120', 'does not, by itself, change the direct tax treatment')
def N(id, fecha, cat, foto, fuente, es, en):
    c = ('titulo', 'tituloInformativo', 'resumen', 'porQueImporta')
    return {'id': id, 'fecha': fecha, 'seccion': 'hoy', 'categoria': cat, 'ambito': 'Mundo', **dict(zip(c, es)), 'en': dict(zip(c, en)), 'fuente': fuente, 'consultadaEl': HOY, 'imagen': foto}
NUEVAS = [
 N('vietnam-scex-primera-licencia-mercado-cripto-2026-12-28', HOY, 'regulacion', 'hanoi-avenida-arboles-dia',
   {'nombre': 'Đại biểu Nhân dân (Vietnam), 28/12/2026', 'url': 'https://daibieunhandan.vn/scex-san-giao-dich-tai-san-ma-hoa-hop-phap-dau-tien-chinh-thuc-duoc-cap-phep-tai-viet-nam-10449469.html', 'tipo': 'medio'},
   ('Vietnam da su primera licencia cripto. Y aún no abre', 'SCEX recibe la licencia número 1 para llevar un mercado de criptoactivos en Vietnam',
    'La empresa SCEX tiene desde el 24/12 la primera licencia de Vietnam para llevar un mercado de criptoactivos, según ha publicado hoy un diario de su Asamblea Nacional. Declara un capital de 10 billones de dongs. Falta saber cuándo abre y qué venderá. A los extranjeros quiere ofrecerles activos reales en token.',
    'Tener licencia no es estar abierto: sin fecha ni lista de activos, no hay nada que contratar. La licencia es de Vietnam y no vale en España.'),
   ('Vietnam grants its first crypto licence. It is not open yet', 'SCEX receives licence number 1 to run a crypto-asset market in Vietnam',
    'SCEX has held Vietnam’s first licence to run a crypto-asset market since 24/12, a newspaper of its National Assembly reported today. It states capital of 10 trillion dong. When it opens and what it will sell are still unknown. For foreigners, it wants to offer tokenised real-world assets.',
    'A licence does not mean it is open: with no date and no list of assets, there is nothing to sign up for. The licence is Vietnamese and is not valid in Spain.')),
 N('reino-unido-hmrc-fondos-token-impuesto-transmision-2026-12-24', '2026-12-24', 'regulacion', 'real-westminster-puente-lambeth',
   {'nombre': 'HMRC (Reino Unido): manual, 24/12/2026', 'url': 'https://www.gov.uk/hmrc-internal-manuals/cryptoassets-manual/crypto75230', 'tipo': 'regulador'},
   ('¿Paga más impuestos un fondo por ir en token? Londres: no', 'Hacienda británica aplica a los fondos en token las mismas reglas que a los demás fondos',
    'La Hacienda británica dice en su manual que llevar un fondo a token no cambia, por sí solo, sus impuestos. Al vender participaciones no se paga la tasa del 0,5 % si se avisa al gestor y el registro oficial del fondo cambia de nombre. Si no se actualiza, puede haber que pagarla, igual que en un fondo normal.',
    'Lo que cuenta es el registro oficial del fondo, no que el token cambie de monedero. Es la norma británica: en España se aplican otras.'),
   ('Does a fund pay more tax as a token? London says no', 'The UK tax authority applies the same rules to tokenised funds as to other funds',
    'The UK tax authority says in its manual that putting a fund into a token does not, by itself, change its tax. Selling units carries no 0.5% charge if the manager is told and the fund’s official register is updated. If it is not updated, the charge can apply, just as in an ordinary fund.',
    'What counts is the fund’s official register, not the token moving between wallets. This is the UK rule: Spain has its own.')),
]
MAL = [(x['id'], c, len(y[c])) for x in NUEVAS for y in (x, x['en']) for c, m in (('titulo', 60), ('resumen', 320), ('porQueImporta', 240)) if len(y[c]) > m]
assert not MAL, MAL
SALEN = ['tesoro-genius-act-regimen-estatal-transicion-2026-12-23', 'sbi-jpysc-ethereum-circulacion-2026-12-25']
d = json.load(open(RUTA, encoding='utf-8')); assert d['actualizadoEl'] == HOY
ids = {n['id'] for n in NUEVAS}; resto = [n for n in d['noticias'] if n['id'] not in ids and n['id'] not in SALEN]
k = sum(n['seccion'] == 'hoy' for n in resto)  # dentro de «hoy», por fecha de la fuente: la del 24/12, la última
d['noticias'] = resto[:1] + NUEVAS[:1] + resto[1:k] + NUEVAS[1:] + resto[k:]
assert len(d['noticias']) == 24 and len({n['imagen'] for n in d['noticias']}) == 24
def guarda(p, x): open(p, 'w', encoding='utf-8').write(json.dumps(x, ensure_ascii=False, indent=1) + '\n')
guarda(RUTA, d)
guarda(os.path.join(AQUI, 'edicion-tarde.json'), {'fecha': HOY, 'nota': 'Barrido de la tarde: siete fuentes oficiales y cuatro medios.', 'entra': [n['id'] for n in NUEVAS], 'sale': SALEN,
  'fuera': [{'tema': 'Multas a quien opere sin licencia en Vietnam', 'motivo': 'solo lo cuenta un medio; no lo hemos leído en la norma'}, {'tema': 'Mt. Gox mueve bitcoins, Strategy, GOPAX', 'motivo': 'no son de tokenización de activos'}, {'tema': 'Cripto y cuántica en Corea; Nomura', 'motivo': 'ya publicadas esta mañana'}]})
print('entran', len(NUEVAS), '· total', len(d['noticias']))
