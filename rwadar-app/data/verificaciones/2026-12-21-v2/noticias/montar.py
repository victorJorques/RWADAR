"""Edición del 21/12/2026 (documento V2 consolidado del 21/12, corte 18:51 CET, bloque 1): entran las seis piezas fechadas hoy por su
fuente, en «hoy» y las primeras, en el orden editorial del documento: Pegasus 4, Bitget EU, Kakao Pay, OKX, TISI–JDA y Payments NZ.
Las demás bajan a «importante» (también el desmentido de Ethena del 20/12) y salen las seis más antiguas para quedar en 24.
Cada pieza, leída hoy como visitante (fuentes/lecturas-noticias.json: URL, hora UTC, HTTP y SHA-256). Dos fuentes no se dejaron leer y no
se eluden: el registro de la FMA (403) y la sala de prensa de Kakao Pay (502). Bitget va con su propio comunicado, atribuido a Bitget, y
Kakao Pay con la agencia News1, que fecha el anuncio el 21/12. La agenda de ICE (USDC como margen, A01) no entra: RWAdar no tiene agenda.
Escribe rwadar-site/datos/noticias-v2.json y edicion.json.
  python3 rwadar-app/data/verificaciones/2026-12-21-v2/noticias/montar.py"""
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..'))
CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
d = json.load(open(RUTA, encoding='utf-8'))
assert d['actualizadoEl'] in ('2026-12-20', '2026-12-21')
HOY = '2026-12-21'

L = json.load(open(os.path.join(CICLO, 'fuentes', 'lecturas-noticias.json'), encoding='utf-8'))
def copia(k):
    l = L[k]; p = os.path.join(CICLO, l['archivo'])
    assert l['http'] == 200 and l['horaUtc'].startswith(HOY) and hashlib.sha256(open(p, 'rb').read()).hexdigest() == l['sha256'], k
    return re.sub(r'\s+', ' ', open(p, encoding='utf-8').read())
def dice(k, *xs):
    c = copia(k)
    for x in xs: assert x in c, (k, x)

dice('pegasus-blog', 'SINGAPORE, December 21, 2026', 'Jakarta-based maritime logistics company', 'targets a USD 2.5 million raise')
dice('pegasus-ficha', 'USD 2,500,000', 'Investment Period: 180 days', 'Register Your Interest', 'accredited, institutional and expert investors')
dice('bitget-blog', 'December 21, 2026', 'received its authorisation from the Austrian Financial Market Authority (FMA)', 'passporting procedure')
dice('news1-kakao', '2026.12.21', '카카오페이는 코인베이스와 원화 스테이블코인 사업을 위한 협약을 맺었다고 21일 밝혔다')
dice('okx-es', 'xSKHY/USDⓈ', 'xNVDA/USDⓈ', 'xMETA/USDⓈ', 'xDRAM/USDⓈ', 'Deposits for all assets will open at 07:00 UTC December 21, 2026',
     'Spot trading for the following pairs will open at 07:15 UTC December 22, 2026', 'do not represent ownership of the underlying company or confer shareholder rights',
     'availability may vary by region')
dice('tisi-jda', '2026年12月21日', '2027年12月の社債STの発行を目指す', 'STLINK')
dice('paymentsnz', '21 Dec 2026', 'pragmatic interim step', 'tokenised bank deposits retain the same legal, regulatory and prudential treatment as conventional deposits')

def F(k, nombre, tipo):
    return {'nombre': nombre, 'url': L[k]['url'], 'tipo': tipo}

NUEVAS = [
 {'id': 'investax-galactica-pegasus-4-financiacion-maritima-2026-12-21', 'categoria': 'producto', 'ambito': 'Mundo',
  'titulo': 'Ya no solo pisos: una naviera busca financiarse con tokens',
  'resumen': 'InvestaX anunció Pegasus 4, crédito privado de Galactica para financiar a corto plazo a una naviera de Yakarta. '
             'Su ficha fija un objetivo de 2,5 millones de dólares y un plazo de 180 días. Es solo para inversores acreditados e institucionales '
             'y la ficha pública solo permite registrar interés.',
  'porQueImporta': 'La financiación puente cubre el tiempo entre pagar un buque y recibir el préstamo bancario a largo plazo: la tokenización '
                   'sale de los inmuebles y la bolsa. El objetivo de 2,5 millones no es dinero captado.',
  'en': {'titulo': 'Not just flats: a shipping firm seeks funding with tokens',
         'resumen': 'InvestaX announced Pegasus 4, Galactica private credit providing short-term financing to a Jakarta shipping company. '
                    'The deal page gives a USD 2.5 million target and a 180-day period. It is for accredited and institutional investors only '
                    'and the public page only takes expressions of interest.',
         'porQueImporta': 'Bridge financing covers the time between paying for a vessel and securing long-term bank funding: tokenisation moves '
                          'beyond property and shares. The USD 2.5 million target is not money raised.',
         'tituloInformativo': 'InvestaX and Galactica announce Pegasus 4, a tokenised maritime financing deal in Indonesia'},
  'fuente': F('pegasus-blog', 'InvestaX: comunicado de Pegasus 4 (21/12/2026)', 'empresa'),
  'tituloInformativo': 'InvestaX y Galactica anuncian Pegasus 4, financiación marítima tokenizada en Indonesia',
  'imagen': 'credito-maritimo-puerto-indonesia'},
 {'id': 'bitget-eu-fma-mica-austria-2026-12-21', 'categoria': 'regulacion', 'ambito': 'UE',
  'titulo': 'Bitget EU logra la licencia MiCA en Austria. ¿Y en España?',
  'resumen': 'Bitget anunció el 21/12 que su filial Bitget EU GmbH ha recibido de la FMA, el supervisor austriaco, la autorización para prestar '
             'servicios de criptoactivos con MiCA. Dice que ha iniciado el trámite para operar en otros países del Espacio Económico Europeo; '
             'su nueva plataforma sigue en lista de espera.',
  'porQueImporta': 'La autorización es de una sociedad concreta: no aprueba los productos de Bitget Global, ni acciones tokenizadas ni derivados. '
                   'No está confirmado que ya preste el servicio en España.',
  'en': {'titulo': 'Bitget EU wins a MiCA licence in Austria. What about Spain?',
         'resumen': 'Bitget announced on 21/12 that its subsidiary Bitget EU GmbH has received authorisation from Austria’s FMA to provide '
                    'crypto-asset services under MiCA. It says it has started the process to operate in other European Economic Area countries; '
                    'its new platform still has a waitlist.',
         'porQueImporta': 'The authorisation covers one specific company: it does not approve Bitget Global’s products, tokenised shares or '
                          'derivatives. It is not confirmed that the service is already available in Spain.',
         'tituloInformativo': 'Bitget says Austria’s FMA has authorised Bitget EU as a crypto-asset service provider under MiCA'},
  'fuente': F('bitget-blog', 'Bitget: comunicado de Bitget EU (21/12/2026)', 'empresa'),
  'tituloInformativo': 'Bitget anuncia que la FMA austriaca ha autorizado a Bitget EU como proveedor de servicios de criptoactivos con MiCA',
  'imagen': 'viena-licencia-casp'},
 {'id': 'kakao-pay-coinbase-stablecoin-won-2026-12-21', 'categoria': 'producto', 'ambito': 'Mundo',
  'titulo': 'Kakao Pay y Coinbase exploran una stablecoin en won',
  'resumen': 'Kakao Pay anunció el 21/12 un acuerdo con Coinbase para estudiar cómo llevar una stablecoin en won surcoreano a más mercados, '
             'con la infraestructura de Coinbase. Es un acuerdo exploratorio: no hay moneda emitida, ni emisor, fecha de lanzamiento o red definitiva.',
  'porQueImporta': 'La cuestión no es solo crear el token, sino si podrá usarse en pagos internacionales y con qué reglas. '
                   '¿Para qué lo usarías antes: enviar dinero fuera o pagar a un proveedor?',
  'en': {'titulo': 'Kakao Pay and Coinbase explore a Korean won stablecoin',
         'resumen': 'Kakao Pay announced on 21/12 an agreement with Coinbase to explore ways to take a Korean won stablecoin to more markets, '
                    'using Coinbase’s infrastructure. It is exploratory: there is no live coin, issuer, launch date or production blockchain yet.',
         'porQueImporta': 'The question is not only whether the token can be issued, but whether it can be used for cross-border payments '
                          'and under what rules.',
         'tituloInformativo': 'Kakao Pay signs an agreement with Coinbase to explore a Korean won stablecoin'},
  'fuente': F('news1-kakao', 'News1 (Corea del Sur): el anuncio de Kakao Pay del 21/12/2026', 'medio'),
  'tituloInformativo': 'Kakao Pay firma un acuerdo con Coinbase para estudiar una stablecoin en won',
  'imagen': 'real-datafono-tarjeta'},
 {'id': 'okx-exchange-os-cuatro-pares-tokenizados-2026-12-21', 'categoria': 'producto', 'ambito': 'Mundo',
  'titulo': 'Nvidia y Meta, en token: OKX anuncia cuatro pares nuevos',
  'resumen': 'OKX anunció cuatro pares en Exchange OS: xSKHY, xDRAM, xNVDA y xMETA frente a USDⓈ. Abrió los depósitos el 21/12 a las 08:00 '
             'y fija el inicio de la negociación para el 22/12 a las 08:15, hora de España. Los tokens dan exposición al precio y no hacen '
             'dueño de las acciones ni dan derechos de accionista.',
  'porQueImporta': 'Que un token llegue a un mercado nuevo no cambia los derechos que compras. OKX avisa de que la disponibilidad depende '
                   'de la región: no está confirmado el acceso desde España.',
  'en': {'titulo': 'Nvidia and Meta as tokens: OKX announces four new pairs',
         'resumen': 'OKX announced four Exchange OS pairs: xSKHY, xDRAM, xNVDA and xMETA against USDⓈ. Deposits opened at 07:00 UTC on 21/12 '
                    'and spot trading is scheduled for 07:15 UTC on 22/12. The tokens give price exposure, not ownership of the shares or '
                    'shareholder rights.',
         'porQueImporta': 'A token reaching a new venue does not change the rights you buy. OKX says availability varies by region: '
                          'access from Spain is not confirmed.',
         'tituloInformativo': 'OKX schedules four Exchange OS spot pairs for 22/12'},
  'fuente': F('okx-es', 'OKX: anuncio de los pares de Exchange OS (21/12/2026)', 'empresa'),
  'tituloInformativo': 'OKX programa cuatro pares al contado en Exchange OS para el 22/12',
  'imagen': 'real-pantalla-cotizaciones-grafico'},
 {'id': 'tisi-jda-bonos-tokenizados-empresas-regionales-2026-12-21', 'categoria': 'producto', 'ambito': 'Mundo',
  'titulo': '¿Un bono tokenizado para la empresa local? Japón lo probará',
  'resumen': 'TISI y Japan Digital Asset (JDA) firmaron un acuerdo para preparar bonos corporativos tokenizados para empresas regionales '
             'de Japón. JDA diseñará la estructura con respaldo inmobiliario y TISI aportará su plataforma STLINK. Su objetivo es emitir en '
             'diciembre de 2027: hoy no hay ningún bono en venta.',
  'porQueImporta': 'El acuerdo mira a quién puede pedir financiación, no solo a cómo se registra un bono. La prueba llegará con un primer '
                   'emisor y unas condiciones publicadas.',
  'en': {'titulo': 'A tokenised bond for local firms? Japan plans to try it',
         'resumen': 'TISI and Japan Digital Asset (JDA) signed an agreement to develop tokenised corporate bonds for regional businesses in Japan. '
                    'JDA will design the real estate-backed structure and TISI will provide its STLINK platform. They aim to issue in '
                    'December 2027: no bond is on sale today.',
         'porQueImporta': 'The deal is about who gets to raise capital, not just how a bond is recorded. The test will come with a first '
                          'issuer and published terms.',
         'tituloInformativo': 'TISI and Japan Digital Asset sign deal to develop tokenised bonds for regional businesses'},
  'fuente': F('tisi-jda', 'TISI: comunicado del acuerdo con JDA (21/12/2026)', 'empresa'),
  'tituloInformativo': 'TISI y Japan Digital Asset firman un acuerdo para preparar bonos tokenizados de empresas regionales',
  'imagen': 'japon-pyme-bono-tokenizado'},
 {'id': 'payments-nz-consulta-stablecoins-depositos-2026-12-21', 'categoria': 'regulacion', 'ambito': 'Mundo',
  'titulo': 'Nueva Zelanda: ¿depósito tokenizado o stablecoin?',
  'resumen': 'Payments NZ, el organismo del sector de pagos neozelandés, apoya como paso provisional la propuesta para ciertas stablecoins '
             'en dólares neozelandeses. Y pide confirmar que un depósito bancario tokenizado conserva el trato legal, regulatorio y prudencial '
             'de un depósito normal. Es su posición, no una norma definitiva.',
  'porQueImporta': 'En la pantalla los dos parecen dinero digital, pero no son necesariamente el mismo derecho frente a la misma entidad. '
                   'Payments NZ pide que esa diferencia quede clara antes de que crezca su uso.',
  'en': {'titulo': 'New Zealand: tokenised deposit or stablecoin?',
         'resumen': 'Payments NZ, New Zealand’s payments industry body, supports the proposal for certain NZ dollar stablecoins as an interim '
                    'step. It also asks for confirmation that tokenised bank deposits keep the legal, regulatory and prudential treatment of '
                    'conventional deposits. This is its position, not a final rule.',
         'porQueImporta': 'On screen both look like digital money, but they may not be the same claim on the same institution. '
                          'Payments NZ wants that difference to be clear as their use grows.',
         'tituloInformativo': 'Payments NZ publishes its response to the consultation on New Zealand dollar stablecoins'},
  'fuente': F('paymentsnz', 'Payments NZ: respuesta a la consulta de la FMA (21/12/2026)', 'organismo'),
  'tituloInformativo': 'Payments NZ publica su respuesta a la consulta sobre stablecoins en dólares neozelandeses',
  'imagen': 'real-cajero-teclado'},
]
for n in NUEVAS:
    n.update({'fecha': HOY, 'seccion': 'hoy', 'consultadaEl': HOY})
    assert len(n['titulo']) <= 60 and len(n['en']['titulo']) <= 60, (n['id'], len(n['titulo']), len(n['en']['titulo']))
ORDEN = ['id', 'fecha', 'seccion', 'categoria', 'ambito', 'titulo', 'resumen', 'porQueImporta', 'en', 'fuente', 'consultadaEl', 'tituloInformativo', 'imagen']
NUEVAS = [{k: n[k] for k in ORDEN} for n in NUEVAS]
ids = {n['id'] for n in NUEVAS}
ns = [n for n in d['noticias'] if n['id'] not in ids]
antes = [n['id'] for n in ns if n['seccion'] == 'hoy']
for n in ns: n['seccion'] = 'importante'
ns = sorted(ns, key=lambda n: n['fecha'], reverse=True)
sale = ns[24 - len(NUEVAS):]
ns = NUEVAS + ns[:24 - len(NUEVAS)]
assert len(ns) == 24 and len({n['imagen'] for n in ns}) == 24, 'foto repetida en la edición'
d['noticias'] = ns
d['actualizadoEl'] = HOY
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
ed = {'fecha': HOY,
      'nota': 'Edición del 21/12/2026 con el documento V2 consolidado del día (corte 18:51 CET): entran las seis piezas fechadas hoy por su fuente, '
              'en «hoy» y las primeras. Salen las seis más antiguas para seguir en 24.',
      'documento': 'RWAdar_2026-12-21_V2_Investigacion_Consolidada_Claude.md, bloque 1',
      'entra': [n['id'] for n in NUEVAS], 'sale': [n['id'] for n in sale], 'bajanAImportante': antes,
      'fuera': [{'id': 'ice-usdc-margen-2026-12-21', 'motivo': 'A01: hito de vigencia, no anuncio del 21/12; el documento lo pide solo para una agenda, que RWAdar no tiene.'},
                {'id': 'hashkey-hkust-informe-2027', 'motivo': 'Informe de escenarios, no un lanzamiento: el documento lo deja fuera.'},
                {'id': 'binance-perpetuos-tradfi', 'motivo': 'Anuncio original del 18/12 y son futuros perpetuos, no RWA.'},
                {'id': 'eugene-beatoz-dcp-openassets', 'motivo': 'Fechas originales anteriores (21/09 y 15–16/12).'},
                {'id': 'otros-francia-asia-america', 'motivo': 'Carrefour, CDC/BNP, TAS/Pontes, DWS, CREAL, Datachain, CVM y DFSA: fechas anteriores o no son del 21/12.'}],
      'fuentesBloqueadas': [{'url': 'https://www.fma.gv.at/unternehmensdatenbank-suche/?bic=&category=&cname=Bitget+EU+GmbH&per_page=10&place=&submitted=1', 'http': 403,
                             'nota': 'No se elude: la noticia atribuye la autorización al comunicado de Bitget.'},
                            {'url': 'https://kakaopay.com/news/pr', 'http': 502, 'nota': 'No se elude: la noticia va con la agencia News1, que fecha el anuncio el 21/12.'}]}
json.dump(ed, open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'edicion.json'), 'a').write('\n')
print('entra:', len(NUEVAS), '· sale:', [n['id'] for n in sale], '· bajan:', antes)
