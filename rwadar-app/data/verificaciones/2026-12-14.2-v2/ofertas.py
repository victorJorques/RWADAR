# Entrega 2026-12-14.2 · las ofertas del documento V8 del 14/12/2026 que entran hoy en el catálogo, en el formato de la
# 2026-12-12.2: OWN1 (bono en token de OWNITNOW, Viena) y Miller F1 (bono forestal en token de Miller Forst & Land), las dos
# de plataformas que entran hoy en el radar (montar-altas.py). Cada dato sale de la copia de hoy de su fuente
# (fuentes/lecturas-ofertas.json: URL, hora UTC, HTTP y SHA-256) y cada cita literal se comprueba aquí contra esa copia.
# Añade las ofertas a altas-revisadas.json (lo escribe antes montar-altas.py) y apunta lo que no entra, con su motivo.
#   python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/montar-altas.py && python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/ofertas.py
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, U, L, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

OFERTAS = []

# ====================================================================== OWN1 (4TF ownitnow GmbH, Viena)
OW, OT = 'own1-web', 'own1-terms'
O_BONO = 'OWN1 Token (ISIN AT0000A3P9B3) – qualified subordinated tokenized bond of 4TF ownitnow GmbH.'
O_RED = 'The OWN1 Tokens are issued and transferred on the Avalanche blockchain.'
O_PLAZO = 'The term of the bonds is ten years (15 March 2026 to 15 March 2036).'
O_INT = 'They bear a fixed interest rate of 4.00 % p.'
O_SEM = 'interest is paid semi-annually (record dates 30 June and 31 December)'
O_PERIODO = 'The offer period runs from 15 March 2026 to 2 March 2027.'
O_PAISES = 'The offering is made publicly in Austria and – after notification – in Germany.'
O_MIN = 'EUR 1,000; no maximum subscription applies'
O_RANGO = 'claims under the bonds rank junior to all other creditors'
O_US = 'They may not – subject to certain exemptions – be offered, sold, gifted, inherited or delivered in the United States or to or for the account of U.S. persons'
O_FMA = 'capital market prospectus approved by the FMA'
O_NOAPR = 'The approval of the prospectus does not constitute a product approval.'
O_RENTA = 'Receive a fixed interest rate of 4% p.a., paid out from the ongoing rental income of the properties.'
O_REG = 'first-rank land register security is entered in favour of the investors and administered by a trustee.'
O_FID = 'trust account until the respective property is free of encumbrances.'
dice(OT, O_BONO, O_RED, O_PLAZO, O_INT, O_SEM, O_PERIODO, O_PAISES, O_MIN, O_RANGO, O_US)
dice(OW, O_FMA, O_NOAPR, O_RENTA, O_REG, O_FID)
res = ('Bono subordinado en token (ISIN AT0000A3P9B3) de 4TF ownitnow GmbH, de Viena: 4 % fijo anual, pagado cada seis meses con las rentas de sus inmuebles, '
       'y devolución el 15/03/2036. Desde 1.000 €. Se ofrece al público en Austria con un folleto aprobado por la FMA; el plazo de suscripción acaba el 02/03/2027.')
OFERTAS.append(oferta(
    'ownitnow-own1', 'ownitnow', 'OWNITNOW', 'OWN1: bono en token al 4 % fijo pagado con alquileres de inmuebles en Austria, desde 1.000 €', 'Inmobiliario', 'AT', 'EUR',
    'principales', None, True, res, OW,
    {'mostrada': '4,00 %', 'literal': f'Interés fijo anual, pagado cada seis meses, según las condiciones de OWNITNOW (consultadas el {FES}). Es deuda subordinada: si el emisor no puede pagar, cobras después de todos los demás acreedores y puedes perder lo invertido.'},
    [{'etiqueta': 'Mínimo', 'valor': '1.000 EUR (un token); sin máximo'},
     {'etiqueta': 'Emisor', 'valor': '4TF ownitnow GmbH (Viena, Austria)'},
     {'etiqueta': 'ISIN', 'valor': 'AT0000A3P9B3 (token en Avalanche)'},
     {'etiqueta': 'Plazo', 'valor': '15/03/2026 a 15/03/2036'},
     {'etiqueta': 'Intereses', 'valor': '4 % fijo anual, cada seis meses (30/06 y 31/12)'},
     {'etiqueta': 'Suscripción', 'valor': 'Abierta hasta el 02/03/2027'},
     {'etiqueta': 'Rango', 'valor': 'Subordinado: cobra después de todos los demás acreedores'}],
    ['Es deuda subordinada: si el emisor tiene problemas, se suspenden los intereses y la devolución y cobran antes todos los demás acreedores.',
     'La FMA aprobó el folleto, no el producto: la propia web lo recuerda.',
     'El interés sale de los alquileres de sus inmuebles: si bajan o se vacían, el pago corre riesgo.',
     'La oferta pública es en Austria y, tras notificarlo, en Alemania; no dice si admite inversores de España.',
     'No se ofrece en EE. UU. ni a personas de EE. UU.',
     'El token se guarda en tu propia cartera de Avalanche: si pierdes el acceso, te costará ejercer tus derechos.'],
    [OW, OT],
    res + ' Qué se adquiere: un bono subordinado del emisor representado por un token (OWN1) en Avalanche; no da la propiedad de los inmuebles.',
    [{'etiqueta': 'Proveedor', 'valor': 'OWNITNOW (emisión directa)'},
     {'etiqueta': 'Emisor', 'valor': '4TF ownitnow GmbH, Viena (FN 646111p)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Un bono subordinado del emisor representado por un token (OWN1) en Avalanche; no da la propiedad de los inmuebles.'},
     {'etiqueta': 'Moneda', 'valor': 'EUR'},
     {'etiqueta': 'Identificador', 'valor': 'ISIN AT0000A3P9B3'}],
    [ref(f'Rentabilidad publicada · consulta {FES}', '4,00 % fijo anual', OT, None, f'Condiciones del OWN1: «{O_INT}…», con pago semestral. La web añade que se paga con las rentas de los inmuebles.'),
     ref(f'Plazo · consulta {FES}', '15/03/2026 a 15/03/2036', OT, None, f'Condiciones del OWN1: «{O_PLAZO}»'),
     ref(f'Plazo de suscripción · consulta {FES}', 'Del 15/03/2026 al 02/03/2027', OT, None, f'Condiciones del OWN1: «{O_PERIODO}»'),
     ref(f'Rango · consulta {FES}', 'Subordinado', OT, None, f'Condiciones del OWN1: «{O_RANGO}».'),
     ref(f'Folleto · consulta {FES}', 'Aprobado por la FMA austriaca; no es una aprobación del producto', OW, None, f'Web de OWNITNOW: «{O_NOAPR}»'),
     ref('Mínimo de inversión', 'Desde 1.000 € (un token), sin máximo', OT, None, f'Condiciones del OWN1: «{O_MIN}».'),
     ref('Acceso desde España', 'Sin confirmar: oferta pública en Austria y, tras notificarlo, en Alemania', OT, None, f'Condiciones del OWN1: «{O_PAISES}» No dice si admite España.'),
     ref('Salida', 'Al vencimiento (15/03/2036); la web dice que el token se puede negociar en plataformas con licencia, sin nombrar ninguna', OW, None,
         'La web de OWNITNOW habla de negociar los tokens en plataformas y bolsas con licencia, pero no dice cuáles; no hemos visto dónde se negocia hoy.')],
    disp(['AT'], [], [], [lit(OT, 'OWNITNOW · condiciones del OWN1', O_PAISES), lit(OT, 'OWNITNOW · condiciones del OWN1 · EE. UU.', O_US)],
         'Oferta pública en Austria con folleto aprobado por la FMA; en Alemania, solo tras notificarlo. No se ofrece en EE. UU. No dice si admite inversores de España ni del resto de la UE: sin confirmar.',
         'Public offer in Austria with a prospectus approved by the FMA; in Germany, only after notification. Not offered in the US. It does not say whether investors from Spain or the rest of the EU are accepted: unconfirmed.'),
    {'supervisada': crit(False, 'La emite directamente una empresa inmobiliaria, no una entidad financiera; la FMA aprobó el folleto, no el producto.', OW, 'OWNITNOW · aviso legal'),
     'documentoEspana': crit(False, 'Hay folleto de crecimiento de la UE aprobado en Austria; no consta que se haya notificado a España ni KID en castellano.', OT, 'OWNITNOW · condiciones del OWN1'),
     'minimoCorto': '1.000 €', 'salidaCorta': 'Al vencimiento (2036)',
     'puntos': [{'texto': 'Folleto aprobado por la FMA', 'fuente': tr(OW, 'OWNITNOW · aviso legal')}]}, {},
    cierre='2027-03-02'))

# ====================================================================== Miller F1 (Miller Forst- und Land GmbH)
MP, MW = 'miller-proyecto', 'miller-web'
M_TIPO = 'Produktart: Wertpapier sui generis (Security Token) in Form unverbriefter tokenbasierter Schuldverschreibung'
M_ZINS = 'Zinssatz: variabel (gewinnabhängig)'
M_ZZ = 'Zinszahlung: jährlich'
M_LZ = 'Laufzeit: bis 31.12.2036 (ca. 10 Jahre)'
M_VOL = 'Emissionsvolumen: 2.000.000 €'
M_MIN = 'Mindestinvestment: 500 € = 5 Miller F1 Token'
M_PROG = 'Ø jährliche variable Verzinsung in Höhe von ca. 9 % p.a.'
M_WARN = 'Der Erwerb dieses Wertpapiers ist mit erheblichen Risiken verbunden und kann zum vollständigen Verlust des eingesetzten Vermögens führen.'
M_NOGAR = 'Der in Aussicht gestellte Ertrag ist nicht gewährleistet und kann auch niedriger ausfallen.'
M_SICH = 'Keine Besicherung und keine Einlagensicherung'
M_RANG = 'Qualifizierter Rangrücktritt mit vorinsolvenzlicher Durchsetzungssperre'
M_HANDEL = 'Eingeschränkte Handelbarkeit'
M_WIB = 'WERTPAPIERINFORMATIONSBLATT'
M_PY = 'Aufbau von Nutzwaldpachtflächen in Ost-Paraguay'
M_BAUM = '(mindestens 10 Bäume pro Miller F1 Token)'
M_FELBER = 'Direkte Beteiligung in Form von Vorzugsaktien an dem lokalen Forst-, Verarbeitungs- und Veredelungsdienstleister Felber Forestal S.A.'
dice(MP, M_TIPO, M_ZINS, M_ZZ, M_LZ, M_VOL, M_MIN, M_PROG, M_WARN, M_NOGAR, M_SICH, M_RANG, M_HANDEL, M_WIB)
dice(MW, M_PY, M_BAUM, M_FELBER)
res = ('Bono en token de Miller Forst- und Land GmbH (Alemania) ligado a plantaciones forestales en el este de Paraguay, con al menos 10 árboles por token: '
       'interés variable según los beneficios, pagado una vez al año, y vencimiento el 31/12/2036. Desde 500 €. El emisor avisa de que se puede perder todo.')
OFERTAS.append(oferta(
    'miller-f1-token', 'miller-forst-land', 'Miller Forst & Land', 'Miller F1: bono en token de plantaciones forestales en Paraguay, desde 500 € y hasta 2036', 'Materias primas', 'DE', 'EUR',
    'principales', None, True, res, MP, None,
    [{'etiqueta': 'Mínimo', 'valor': '500 EUR (5 tokens)'},
     {'etiqueta': 'Emisor', 'valor': 'Miller Forst- und Land GmbH (Schlier, Alemania)'},
     {'etiqueta': 'Activo', 'valor': 'Plantaciones forestales en arriendo en el este de Paraguay; al menos 10 árboles por token'},
     {'etiqueta': 'Intereses', 'valor': 'Variables según los beneficios, una vez al año; la web habla de una media prevista de alrededor del 9 % anual, sin asegurarla'},
     {'etiqueta': 'Plazo', 'valor': 'Hasta el 31/12/2036 (unos 10 años)'},
     {'etiqueta': 'Importe', 'valor': 'Hasta 2.000.000 EUR'},
     {'etiqueta': 'Rango', 'valor': 'Subordinado y sin garantía'}],
    ['El propio emisor avisa de que puedes perder todo lo invertido y de que el interés que anuncia no está asegurado y puede ser menor.',
     'Es deuda subordinada y sin garantía ni fondo de garantía: si el emisor tiene problemas, cobran antes los demás acreedores.',
     'El interés depende de los beneficios de las plantaciones: no hay un tipo fijo.',
     'Se vende con una hoja informativa del valor, sin folleto aprobado.',
     'Unos 10 años y difícil de vender antes: su web habla de negociación limitada.',
     'La plantación está en Paraguay: el resultado depende de la madera, del clima y del país.'],
    [MP, MW],
    res + ' Qué se adquiere: un bono del emisor representado por un token (Miller F1), con interés ligado a los beneficios del proyecto forestal; no da la propiedad de la tierra ni de los árboles.',
    [{'etiqueta': 'Proveedor', 'valor': 'Miller Forst & Land (emisión directa)'},
     {'etiqueta': 'Emisor', 'valor': 'Miller Forst- und Land GmbH, Schlier (Alemania)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Un bono del emisor representado por un token (Miller F1), con interés ligado a los beneficios del proyecto forestal; no da la propiedad de la tierra ni de los árboles.'},
     {'etiqueta': 'Moneda', 'valor': 'EUR'},
     {'etiqueta': 'Identificador', 'valor': 'Miller F1 Token'}],
    [ref(f'Tipo de producto · consulta {FES}', 'Bono en token (valor sui generis)', MP, None, f'Página del proyecto: «{M_TIPO}».'),
     ref(f'Intereses · consulta {FES}', 'Variables, según los beneficios; pago anual', MP, None, f'Página del proyecto: «{M_ZINS}», «{M_ZZ}». Habla de «{M_PROG}», y avisa: «{M_NOGAR}»'),
     ref(f'Plazo · consulta {FES}', 'Hasta el 31/12/2036', MP, None, f'Página del proyecto: «{M_LZ}».'),
     ref(f'Riesgos · consulta {FES}', 'Puedes perder todo lo invertido; subordinado y sin garantía', MP, None, f'Página del proyecto: «{M_WARN}» «{M_SICH}». «{M_RANG}».'),
     ref('Mínimo de inversión', 'Desde 500 € (5 tokens)', MP, None, f'Página del proyecto: «{M_MIN}».'),
     ref('Acceso desde España', 'Sin confirmar: la página no dice desde qué países se puede invertir', MP, None, 'La página del Miller F1 no publica países admitidos ni excluidos.'),
     ref('Salida', 'Al vencimiento (31/12/2036); negociación limitada antes', MP, None, f'Página del proyecto: «{M_HANDEL}».')],
    disp([], [], [], [lit(MP, 'Miller Forst & Land · proyecto Miller F1', M_MIN)],
         'Miller Forst & Land no publica en la página del Miller F1 desde qué países se puede invertir: sin confirmar.',
         'Miller Forst & Land does not publish on the Miller F1 page from which countries you can invest: unconfirmed.'),
    {'supervisada': crit(False, 'La emite directamente una empresa forestal, no una entidad financiera; la página no nombra supervisor.', MW, 'Miller Forst & Land · portada'),
     'documentoEspana': crit(False, 'Solo hay una hoja informativa del valor en alemán, sin folleto aprobado ni KID en castellano.', MP, 'Miller Forst & Land · proyecto Miller F1'),
     'minimoCorto': '500 €', 'salidaCorta': 'Al vencimiento (2036)',
     'puntos': []}, {}))

# ====================================================================== comprobación y salida
for x in OFERTAS:
    t = json.dumps(x, ensure_ascii=False)
    m = re.search(r'oportunidad|garantiz|invierte en|invertir en', t, re.I)
    assert not m, (x['oferta']['slug'], m and m.group(0))
    for p in x['transparencia']['puntos']:
        assert len(p['texto']) <= 40, p['texto']
    assert len(x['oferta']['resumen']) <= 420, (x['oferta']['slug'], len(x['oferta']['resumen']))
    assert x['documentacion']['descripcion'].split('Qué se adquiere: ')[-1] and 'Qué se adquiere: ' in x['documentacion']['descripcion']
comprobar_grupo({'OFERTAS': OFERTAS})
NO_ENTRAN = {
 'domoblock-domo-lor-1': 'DOMO-LOR-1 (Domoblock, Lorca): Domoblock está descartada en RWAdar desde el 20/11/2026 y sus páginas, leídas hoy, no hablan de token; su web dice que no ofrece productos supervisados por la CNMV. Tampoco publica en la página leída hoy las cifras de captación que da el documento.',
 'andx-manila-one': 'Manila One (AndX): la lista de ofertas de AndX, leída hoy, solo da el nombre, «Raw Land — Pre-Development» y «24% Preferred»; no dice qué se adquiere ni sus condiciones. Sin eso no se hace la ficha.',
 'caliber-hyatt-studios': 'Caliber HS TSMC, HS Steamboat y HS Feeder: sus páginas, leídas hoy, son captaciones para inversores acreditados de EE. UU. y no dicen en ningún sitio que la participación sea un token; la presentación a la SEC respondió 403.',
 'mercado-bitcoin': 'Las 12 ofertas de Mercado Bitcoin: sus páginas respondieron 403 hoy. No se elude.',
 'liqi': 'Los 6 tramos de Liqi: su página de tokens respondió 403 hoy. No se elude.',
}
RUTA = os.path.join(AQUI, 'altas-revisadas.json')
A = json.load(open(RUTA, encoding='utf-8'))
assert A['fecha'] == FECHA and len(A['plataformas']) == 17
A['ofertas'] = OFERTAS
A['cierres'] = {}
A['descartes'] = {**A.get('descartes', {}), **NO_ENTRAN}
json.dump(A, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(RUTA, 'a').write('\n')
print(f'altas-revisadas.json: {len(OFERTAS)} ofertas nuevas y {len(A["plataformas"])} plataformas nuevas; {len(NO_ENTRAN)} cosas del documento que no entran, con su motivo')
