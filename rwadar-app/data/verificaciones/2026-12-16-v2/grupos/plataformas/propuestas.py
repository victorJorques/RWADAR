# Ciclo 2026-12-16 · P01 (alta de Mirae Asset RWA Arena) y P02 (RedStone) del paquete verificado del 16/12/2026, en el formato
# de la 2026-12-15: escribe propuestas.json (lo lee montar-altas.py) y redstone.json (lo lee cambios-radar.py). Cada patrón de
# comprobación es un literal de la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-plataformas.json).
#   python3 rwadar-app/data/verificaciones/2026-12-16-v2/grupos/plataformas/propuestas.py
import json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-16'
L = json.load(open(os.path.join(CICLO, 'fuentes', 'lecturas-plataformas.json'), encoding='utf-8'))
plano = lambda s: re.sub(r'[\s  ]+', ' ', s)
copia = lambda fid: plano(open(os.path.join(CICLO, L[fid]['archivo']), encoding='utf-8').read())


def pats(fid, *lits):
    t = copia(fid)
    for x in lits:
        assert plano(x) in t, (fid, x)
    return [re.escape(plano(x)) for x in lits]


def fuente(fid, tipo, titulo):
    l = L[fid]; assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': l['url'], 'primaria': True, 'consultadaEl': FECHA}


B = lambda estado, detalle, fuentes: {'estado': estado, 'detalle': detalle, 'fuentes': fuentes}
# ------------------------------------------------------------------ P01 · Mirae Asset RWA Arena (Hong Kong)
EO = B('observada', 'Mirae Asset Securities (HK) anunció el 16/12/2026 RWA Arena, un espacio dentro de su app de bolsa MAPS en el que los clientes que reúnan los requisitos pueden ver productos tokenizados seleccionados y pedir su suscripción o reembolso desde su cuenta. No publica fuera de la app qué productos hay: no hemos visto ninguno abierto.', ['mirae-prn'])
LR = B('confirmada_regulador', 'La SFC de Hong Kong recoge a Mirae Asset Securities (HK) Limited como sociedad con licencia (CE BJB333) en sus cambios de condiciones de abril de 2026, cuando le permitió ofrecer activos virtuales a sus clientes de valores. Su web dice tener licencia para las actividades de los tipos 1, 2, 4, 6 y 9. La licencia es del bróker, no un aval de cada producto tokenizado.', ['mirae-sfc', 'mirae-maps'])
AC = B('no_verificable', 'Los productos son solo para clientes que reúnan los requisitos y pasen la prueba de idoneidad, y algunos solo para inversores profesionales. Su web se dirige a residentes en Hong Kong y excluye a residentes de China continental y a personas estadounidenses: no consta que se pueda desde España.', ['mirae-prn', 'mirae-maps'])
AL = [{'codigo': 'fuera_ue', 'detalle': 'Bróker de Hong Kong: sus productos no tienen folleto ni KID europeos y la CNMV no lo supervisa; lo que ofrece se rige por la ley de su país.', 'fuentes': ['mirae-maps']},
      {'codigo': 'acceso_sin_publicar', 'detalle': 'RWA Arena no publica fuera de la app su lista de productos ni sus mínimos: RWAdar no ha comprobado ningún producto concreto ni que tenga cupo.', 'fuentes': ['mirae-prn']}]
EN = {
 EO['detalle']: 'Mirae Asset Securities (HK) announced RWA Arena on 16/12/2026, a section of its MAPS brokerage app where eligible clients can view selected tokenised products and submit subscription or redemption requests from their account. It does not publish outside the app which products are available: we have not seen any open product.',
 LR['detalle']: 'The Hong Kong SFC lists Mirae Asset Securities (HK) Limited as a licensed corporation (CE BJB333) in its licence condition changes for April 2026, when it allowed it to offer virtual assets to its securities clients. Its website says it is licensed for Type 1, 2, 4, 6 and 9 regulated activities. The licence belongs to the broker and is not an endorsement of each tokenised product.',
 AC['detalle']: 'The products are only for clients who meet the requirements and pass the suitability check, and some are for professional investors only. Its website is aimed at Hong Kong residents and excludes residents of mainland China and US persons: there is no evidence that it can be used from Spain.',
 AL[0]['detalle']: 'Hong Kong broker: its products have no European prospectus or KID and the CNMV does not supervise it; what it offers is governed by the law of its own country.',
 AL[1]['detalle']: 'RWA Arena does not publish its product list or minimums outside the app: RWAdar has not checked any specific product or whether it has capacity.',
}
AVAL = 'Mirae Asset Securities (HK) Limited, filial en Hong Kong de Mirae Asset Securities (Corea del Sur), figura con licencia de la SFC de Hong Kong (CE BJB333).'
NOTA = ('Bróker de Hong Kong que el 16/12/2026 añadió RWA Arena a su app MAPS para distribuir fondos y notas tokenizados seleccionados a clientes '
        'que reúnan los requisitos, junto a acciones y activos virtuales. RWAdar no ha visto la lista de productos ni sus mínimos.')
ALTA = {
 'slug': 'mirae-asset-hk-rwa-arena', 'nombre': 'Mirae Asset RWA Arena',
 'publica': {'categoria_slug': 'tesoro-y-fondos', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'No aplica',
             'cadenas': 'No la publica', 'web': 'https://maps.miraeasset.hk/en/index.html', 'aval': AVAL, 'nota': NOTA},
 'avalEn': 'Mirae Asset Securities (HK) Limited, the Hong Kong subsidiary of Mirae Asset Securities (South Korea), is licensed by the Hong Kong SFC (CE BJB333).',
 'notaEn': ('A Hong Kong broker that on 16/12/2026 added RWA Arena to its MAPS app to distribute selected tokenised funds and notes to eligible clients, '
            'alongside shares and virtual assets. RWAdar has not seen the product list or its minimums.'),
 'fuentes': [fuente('mirae-prn', 'empresa', 'Mirae Asset Securities (HK) · Lanzamiento de RWA Arena en MAPS (comunicado en PR Newswire, 16/12/2026)'),
             fuente('mirae-maps', 'empresa', 'MAPS (Mirae Asset Securities (HK)) · web de la app, licencias y avisos'),
             fuente('mirae-sfc', 'regulador', 'SFC (Hong Kong) · Cambios de condiciones de licencia de abril de 2026: Mirae Asset Securities (HK) Limited, CE BJB333')],
 'comprobaciones': {
  'mirae-prn': pats('mirae-prn', 'Mirae Asset Securities (HK) Launches RWA Arena in its MAPS app', 'HONG KONG, Dec. 16, 2026 /PRNewswire/',
                    'Eligible clients can access selected tokenised investment products through their existing MAPS accounts',
                    'eligible investors can browse available tokenised offerings, review product information and submit subscription or redemption requests directly through their brokerage accounts',
                    'Mirae Asset Securities (HK) Limited (SFC CE No.: BJB333)',
                    'Products available on RWA Arena are offered only to eligible clients and are subject to suitability requirements. Certain products are available to Professional Investors only.'),
  'mirae-maps': pats('mirae-maps', 'MAPS (Mirae Asset Portfolio Service) is a financial investment and trading platform provided by Mirae Asset Securities (HK) Limited',
                     'Mirae Asset Securities (HK) Limited is licensed by the Securities and Futures Commission of Hong Kong (CE No. BJB333) to carry on Type 1 (dealing in securities), Type 2 (dealing in futures contracts), Type 4 (advising on securities), Type 6 (advising on corporate finance) and Type 9 (asset management) regulated activities.',
                     'This website is intended for residents of Hong Kong only.',
                     'the products and services described are not directed at, and not available to, residents of Mainland China, U.S. persons'),
  'mirae-sfc': pats('mirae-sfc', 'CONDITION VARIATIONS OF LICENSED PERSONS / REGISTERED INSTITUTIONS', 'DURING 04/2026', 'CE Name: Mirae Asset Securities (HK) Limited CE No.: BJB333 Licence Type: Licensed Corporation',
                    'shall only provide such services to persons which are, and remain at all times, its clients in respect of its business in Type 1 regulated activity (dealing in securities)'),
 },
 'radar': {'estadoOperativo': EO, 'licenciaRegistro': LR, 'acceso': AC, 'alertasCriticas': AL},
 'textosEn': EN,
}
json.dump({'fecha': FECHA, 'altas': [ALTA], 'cambiosTextos': [], 'vigilancia': [], 'noProcede': [], 'sinCambio': []},
          open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'propuestas.json'), 'a').write('\n')

# ------------------------------------------------------------------ P02 · RedStone: prueba poscuántica en red de pruebas
RAIZ = os.path.normpath(os.path.join(CICLO, '..', '..', '..', '..'))
R = json.load(open(os.path.join(CICLO, '..', '2026-12-15-v2', 'radar-canonico-26.json'), encoding='utf-8'))
rs = next(p for p in R['plataformas'] if p['slug'] == 'redstone')
TE = json.load(open(os.path.join(RAIZ, 'rwadar-editorial-source', 'plataformas', 'textos-en.json'), encoding='utf-8'))['textos']
eo = rs['estadoOperativo']
ANADE = (' El 15/12/2026, RedStone y Securitize probaron datos de valor liquidativo firmados con criptografía poscuántica en una red de pruebas de '
         'Ethereum: no es un despliegue en la red principal ni protege por sí solo todos los componentes de esos fondos.')
ANADE_EN = (' On 15/12/2026, RedStone and Securitize tested post-quantum-signed NAV feeds on an Ethereum testnet: this is not yet a mainnet '
            'deployment and does not on its own protect every component of those funds.')
nuevo = dict(eo, detalle=eo['detalle'] + ANADE, fuentes=eo['fuentes'] + ['redstone-poscuantico'])
l = L['redstone-pq']
RS = {'fecha': FECHA,
      'nota': 'P02 del paquete del 16/12/2026: el estado operativo de RedStone añade la prueba poscuántica con Securitize en una red de pruebas de Ethereum (fuente nueva redstone-poscuantico). Imagen y slug, sin cambios.',
      'plataformas': {'redstone': {'estadoOperativo': nuevo}},
      'fuentesNuevas': [{'plataforma': 'redstone',
                         'fuente': {'id': 'redstone-poscuantico', 'tipo': 'empresa', 'titulo': 'RedStone · Datos de valor liquidativo con firma poscuántica para los fondos de Securitize (15/12/2026)', 'url': l['url']},
                         'lectura': {k: l[k] for k in ('http', 'horaUtc', 'archivo', 'sha256')},
                         'comprobaciones': pats('redstone-pq', 'Securitize Tokenized Funds Get Post-Quantum NAV Feeds From RedStone', 'DECEMBER 15, 2026',
                                                'They are live on the Ethereum testnet, with a roadmap for mainnet launch.',
                                                'The feeds run on the Ethereum Sepolia testnet and are verified onchain, with a mainnet launch planned once Ethereum adds native ML-DSA verification.',
                                                'while Ethereum transactions and the fund tokens themselves still rely on classical cryptography')}],
      'textosEn': {nuevo['detalle']: TE[eo['detalle']] + ANADE_EN}}
json.dump(RS, open(os.path.join(AQUI, 'redstone.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'redstone.json'), 'a').write('\n')
print('propuestas.json: 1 alta (mirae-asset-hk-rwa-arena); redstone.json: texto y 1 fuente nueva')
