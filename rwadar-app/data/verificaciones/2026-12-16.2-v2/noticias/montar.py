# Edición del 16/12/2026 por la tarde: las cuatro noticias fechadas hoy por su fuente, arriba del todo en «hoy»; las seis de la mañana
# siguen en «hoy» y salen las cuatro más antiguas (14/12) para no pasar de 24. Cada noticia remite a sus lecturas de hoy.
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/noticias/montar.py
import glob, json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.normpath(os.path.join(AQUI, '../../../../..'))
F = '2026-12-16'
ADGM = 'https://www.adgm.com/financial-services-regulatory-authority/listing-authority/approved-prospectuses/'


def n(id, categoria, es, en, fuente, imagen):
    (t, r, p, ti), (te, re_, pe, tie) = es, en
    return {'id': id, 'fecha': F, 'seccion': 'hoy', 'categoria': categoria, 'ambito': 'Mundo', 'titulo': t, 'resumen': r, 'porQueImporta': p,
            'en': {'titulo': te, 'resumen': re_, 'porQueImporta': pe, 'tituloInformativo': tie}, 'fuente': fuente, 'consultadaEl': F, 'tituloInformativo': ti, 'imagen': imagen}


NUEVAS = [
 (n('binance-bstocks-byd-gigadevice-pop-mart', 'producto',
   ('BYD y Pop Mart ya tienen token en Binance: no son acciones',
    'Desde el 16/12 a las 05:00 UTC se negocian en Binance certificados ligados a BYD, GigaDevice y Pop Mart, contra USDT. Los emite BTech Holdings Limited, no esas empresas. El registro de ADGM, el centro financiero de Abu Dabi, fecha sus tres folletos el 15/12.',
    'Quien compra tiene un certificado de BTech sobre la acción, no la acción: no es accionista directo de BYD ni de las otras dos. Son folletos de Abu Dabi; no hemos podido confirmar que se pueda comprar desde España.',
    'Binance empieza a negociar el 16/12 los certificados BYDB, GIGADEVB y POPMARTB de BTech Holdings, con folletos fechados el 15/12 en ADGM'),
   ('BYD and Pop Mart now have tokens on Binance: not shares',
    'Certificates linked to BYD, GigaDevice and Pop Mart have traded on Binance against USDT since 05:00 UTC on 16/12. They are issued by BTech Holdings Limited, not by those companies. The register of ADGM, Abu Dhabi’s financial centre, dates their three prospectuses 15/12.',
    'Buyers hold a BTech certificate over the share, not the share itself: they are not direct shareholders of BYD or the other two. These are Abu Dhabi prospectuses; we could not confirm access from Spain.',
    'Binance starts trading BTech Holdings’ BYDB, GIGADEVB and POPMARTB certificates on 16/12, with prospectuses dated 15/12 at ADGM'),
   {'nombre': 'ADGM, registro de folletos (15/12/2026), y datos de mercado de Binance (16/12/2026)', 'url': ADGM, 'tipo': 'regulador'}, 'hong-kong-centro-financiero-manana'),
  ['bstocks-adgm', 'binance-bydb-estado', 'binance-bydb-primera-vela', 'binance-gigadevb-primera-vela', 'binance-popmartb-primera-vela']),
 (n('coinbase-certificados-acciones-folletos-adgm', 'regulacion',
   ('Coinbase registra en Abu Dabi otros 10 tokens de acciones',
    'El registro de ADGM, el centro financiero de Abu Dabi, fecha el 16/12 al menos 10 folletos de Coinbase Onchain SPV para certificados sobre acciones como Fortinet, Docusign, Dexcom o Medline. A las 17:08 el registro sumaba 532 folletos de ese emisor.',
    'Un folleto registrado no es una salida a la venta: el registro no dice cuándo se negocian ni en qué países. Son certificados de una sociedad de Coinbase sobre acciones, no las acciones, y desde España no consta acceso.',
    'ADGM registra el 16/12 al menos 10 folletos de certificados sobre acciones de Coinbase Onchain SPV Ltd'),
   ('Coinbase registers 10 more share tokens in Abu Dhabi',
    'The register of ADGM, Abu Dhabi’s financial centre, dates to 16/12 at least 10 prospectuses from Coinbase Onchain SPV for certificates over shares such as Fortinet, Docusign, Dexcom and Medline. At 17:08 Spanish time the register listed 532 prospectuses from that issuer.',
    'A registered prospectus is not a launch: the register does not say when or in which countries they will trade. They are certificates from a Coinbase company over shares, not the shares, and no access from Spain is stated.',
    'ADGM registers on 16/12 at least 10 prospectuses for certificates over shares issued by Coinbase Onchain SPV Ltd'),
   {'nombre': 'ADGM, registro de folletos aprobados (16/12/2026)', 'url': ADGM, 'tipo': 'regulador'}, 'golfo-torres-anochecer'),
  ['adgm-coinbase', 'adgm-folletos']),
 (n('okx-siete-unified-tokenized-stocks-calendario', 'producto',
   ('Kuaishou y Meituan en token: OKX ya les pone fecha',
    'OKX publicó el 16/12 el calendario de siete tokens ligados a acciones. El 17/12 empiezan a negociarse xKUAISHOU, xBILI y xCRML; el 18/12, xMEITUAN, xDIS, xDJT y xILMN. El 16/12 solo se abrían los depósitos. Se apoyan en xStocks, de Payward.',
    'Siguen el precio de la acción, pero OKX avisa de que no dan la propiedad de la empresa ni derecho a voto. No se ofrecen a personas de EE. UU. y la disponibilidad depende del país: España no consta.',
    'OKX anuncia el 16/12 la negociación de siete Unified Tokenized Stocks para el 17 y el 18/12'),
   ('Kuaishou and Meituan tokens: OKX sets the dates',
    'On 16/12 OKX published the calendar for seven tokens linked to shares. xKUAISHOU, xBILI and xCRML start trading on 17/12; xMEITUAN, xDIS, xDJT and xILMN on 18/12. Only deposits were due to open on 16/12. They are powered by Payward’s xStocks.',
    'They track the share price, but OKX warns they give no ownership of the company and no voting rights. They are not offered to US persons and availability depends on the country: Spain is not stated.',
    'OKX announces on 16/12 the trading of seven Unified Tokenized Stocks for 17 and 18/12'),
   {'nombre': 'OKX, aviso del 16/12/2026', 'url': 'https://www.okx.com/en-us/help/okx-to-list-unified-tokenized-stocks-xkuaishou-xbili-and-more-for-spot-trading', 'tipo': 'empresa'}, 'sala-mercados-dia'),
  ['okx-siete']),
 (n('triple-a-anuncia-licencia-vara-dubai', 'regulacion',
   ('Pagos con stablecoins: Triple-A ya tiene licencia en Dubái',
    'Triple-A, proveedor de pagos con stablecoins, anunció el 16/12 que su filial de Dubái tiene licencia de VARA para intermediar con activos virtuales. El registro oficial la muestra activa y fechada el 9/12, así que lo de hoy es el anuncio, no el permiso.',
    'Permite, por ejemplo, cambiar activos virtuales por moneda local a clientes admitidos desde Dubái. No es una licencia para emitir stablecoins ni un producto de inversión nuevo.',
    'Triple-A anuncia el 16/12 la licencia de intermediación de VARA para Triple-A Technologies FZCO, fechada el 9/12'),
   ('Stablecoin payments: Triple-A is now licensed in Dubai',
    'Stablecoin payments provider Triple-A announced on 16/12 that its Dubai subsidiary holds a VARA licence for virtual asset broker-dealer services. The official register shows it as active and dated 9/12, so today’s news is the announcement, not the permit.',
    'It allows, for example, converting virtual assets into local currency for eligible clients from Dubai. It is not a licence to issue stablecoins or a new investment product.',
    'Triple-A announces on 16/12 the VARA broker-dealer licence of Triple-A Technologies FZCO, dated 9/12'),
   {'nombre': 'Triple-A, comunicado del 16/12/2026', 'url': 'https://www.triple-a.io/newsroom/triple-a-receives-full-vara-licence-for-broker-dealer-services-in-dubai', 'tipo': 'empresa'}, 'dubai-oficinas-dia'),
  ['triplea-nota', 'triplea-vara']),
]
L = {}
for p in sorted(glob.glob(os.path.join(AQUI, '..', 'fuentes', 'lecturas-*.json'))):
    L.update(json.load(open(p, encoding='utf-8')))
P = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
d = json.load(open(P, encoding='utf-8'))
ids = [x[0]['id'] for x in NUEVAS]
resto = [x for x in d['noticias'] if x['id'] not in ids]
SALEN = ['usdgo-wtgxx-wisdomtree-liquidez', 'cvm-brasil-amplia-plazo-tokenizacion-2027', 'circle-licencia-brasil-sao-paulo', 'jcb-pagos-stablecoins-matsuya-ginza']
resto = [x for x in resto if x['id'] not in SALEN]
nuevo = {**d, 'actualizadoEl': F, 'noticias': [x[0] for x in NUEVAS] + resto}
assert len(nuevo['noticias']) == 24
for _, ls in NUEVAS:
    for k in ls: assert L[k]['http'] == 200 and L[k]['horaUtc'].startswith(F), k
def guarda(p, v): open(p, 'w', encoding='utf-8', newline='\n').write(json.dumps(v, ensure_ascii=False, indent=1) + '\n')
guarda(P, nuevo)
guarda(os.path.join(AQUI, 'nuevas.json'), [x[0] for x in NUEVAS])
guarda(os.path.join(AQUI, 'edicion.json'), {
    'fecha': F, 'nota': 'Segunda edición del 16/12/2026 (paquete V4 y barrido de la tarde): 24 noticias; 4 nuevas, todas fechadas hoy por su fuente, las primeras.',
    'fuera': [
        {'id': 'N01 · margen', 'motivo': 'La admisión de los tres certificados como garantía de margen no se publica: los avisos de Binance pidieron CAPTCHA; no se elude.'},
        {'id': 'N04 · Mirae', 'motivo': 'Ya publicada esta mañana.'},
        {'id': 'Fed', 'motivo': 'El discurso del 16/12 trata de economía y política monetaria, no de tokenización (federalreserve.gov, leído a las 16:08 UTC).'},
        {'id': 'ESMA y CNMV', 'motivo': 'Lo fechado el 16/12 no es del sector (acuerdo con IFSCA, DORA, supervisión por riesgo y advertencias de entidades).'}],
    'salen': SALEN,
    'entran': [{'id': x['id'], 'imagen': x['imagen'], 'fuente': x['fuente']['url'], 'lecturas': [{'clave': k, **{c: L[k][c] for c in ('url', 'horaUtc', 'http', 'sha256')}} for k in ls]} for x, ls in NUEVAS]})
