# Entrega 2026-12-12.2 · la parte editorial de las 19 ofertas nuevas: su entrada en fichas.json (escena, lugar, tres pasos y
# concepto) y en fotos.json (encargo de la foto generada: activo genérico parecido al real, sin marcas, rótulos ni personas;
# nunca el exterior exacto de una vivienda concreta). Se puede repetir: no duplica entradas.
#   python3 rwadar-app/data/verificaciones/2026-12-12.2-v2/editorial.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
ED = os.path.join(AQUI, '..', '..', '..', '..', 'rwadar-editorial-source', 'ofertas')
SIN = ', no signs, no logos, no people'
VENTA = 'Vendes a otro inversor'
# slug: (escena, op, lugar, paso central, concepto de la ficha, semilla, concepto de la foto, encargo)
E_ = {
 'lofty-0-e-45th-st': ('terreno', {}, 'Jacksonville · EE. UU.', 'El terreno sigue sin edificar', 'un terreno comercial sin edificar', 4501,
   'un solar de hierba sin edificar junto a una calle del norte de Florida, imagen genérica; no la parcela de la oferta',
   'empty flat grassy vacant lot beside a quiet two-lane street in north Florida, pine trees and palmettos behind, overcast day'),
 'lofty-217-w-stone-st': ('casa', {}, 'Gibsonburg · EE. UU.', 'Las tres viviendas se alquilan', 'una casa de madera con varias viviendas en un pueblo de Ohio', 2171,
   'una casa de madera de dos plantas con porche en un pueblo de Ohio, imagen genérica; no el inmueble de la oferta',
   'modest two-storey wooden clapboard house with a front porch on a quiet small-town street in Ohio, bare trees, cloudy afternoon'),
 'lofty-4506-s-fallwood-ct': ('casa', {}, 'Columbia · EE. UU.', 'El vendedor la alquila y vive en ella', 'una casa unifamiliar de un barrio residencial de Misuri', 4506,
   'una casa unifamiliar de dos plantas en un barrio residencial del Medio Oeste, imagen genérica; no la vivienda de la oferta',
   'two-storey suburban family house with attached garage and lawn on a quiet cul-de-sac in the American Midwest, late autumn afternoon'),
 'lofty-1190-ridgetop-ave': ('casa', {}, 'Las Cruces · EE. UU.', 'Las dos viviendas se alquilan', 'una casa de adobe con una casita aparte en Nuevo México', 1190,
   'una casa baja de estuco con una casita aparte en un barrio de Nuevo México, imagen genérica; no el inmueble de la oferta',
   'single-storey tan stucco house with a small detached casita and a gravel yard in a New Mexico neighbourhood, desert mountains in the distance, clear morning'),
 'lofty-2208-murray-ave': ('casa', {}, 'Atlantic City · EE. UU.', 'Se alquila por noches', 'una casa de alquiler vacacional cerca del mar', 2208,
   'una casa estrecha de tres plantas con porche en una calle cercana a la costa de Nueva Jersey, imagen genérica; no la vivienda de la oferta',
   'narrow three-storey shingle house with a covered porch on a residential street near the New Jersey shore, off-season, grey sky'),
 'lofty-86-madison-ave': ('edificio', {'pisos': 3, 'mat': 'ladrillo', 'semilla': 86}, 'Albany · EE. UU.', 'Se alquila por noches', 'una casa adosada de ladrillo en un barrio histórico', 86,
   'una hilera de casas adosadas de ladrillo en un barrio histórico del norte del estado de Nueva York, imagen genérica; no el inmueble de la oferta',
   'row of historic three-storey red-brick townhouses with stone stoops on a quiet street in upstate New York, winter light'),
 'lofty-1048-hilton-rd': ('terreno', {}, 'Cinnaminson · EE. UU.', 'El dueño prevé vender el terreno', 'un terreno junto a un río', 1048,
   'una parcela de hierba y árboles a la orilla de un río ancho en Nueva Jersey, imagen genérica; no la parcela de la oferta',
   'undeveloped grassy riverside parcel with a few trees on the bank of a wide calm river in New Jersey, overcast autumn day'),
 'lofty-6601-e-hearn-rd': ('chalet', {}, 'Scottsdale · EE. UU.', 'Se alquila por noches', 'una casa con piscina en el desierto de Arizona', 6601,
   'una casa baja con piscina y cactus en una zona residencial de Arizona, imagen genérica; no la vivienda de la oferta',
   'single-storey desert home with a swimming pool, saguaro cactus and gravel landscaping in a residential area of Arizona, late afternoon'),
 'lofty-1317-south-solano-dr': ('local', {}, 'Las Cruces · EE. UU.', 'Viviendas y local se alquilan', 'un edificio bajo con viviendas y un local', 1317,
   'un edificio bajo de estuco con un local a pie de calle y viviendas en Nuevo México, imagen genérica; no el inmueble de la oferta',
   'low stucco mixed-use building with a small ground-floor shopfront and apartments along a wide street in New Mexico, clear day'),
 'lofty-29172-oakwood-st': ('casa', {}, 'Inkster · EE. UU.', 'La casa se alquila', 'una casa pequeña de una planta en las afueras de Detroit', 2917,
   'una casa pequeña de una planta con garaje aparte en las afueras de Detroit, imagen genérica; no la vivienda de la oferta',
   'small single-storey bungalow with a detached one-car garage and a fenced yard in a Detroit suburb, overcast winter day'),
 'lofty-9-country-club-ln-n': ('chalet', {}, 'Briarcliff Manor · EE. UU.', 'Se alquila por noches', 'una casa de piedra entre árboles en el valle del Hudson', 9105,
   'una casa grande de piedra entre árboles en el valle del Hudson, imagen genérica; no la vivienda de la oferta',
   'large stone manor house among tall bare trees on a hillside in the Hudson Valley, misty winter morning'),
 'lofty-222-57th-st': ('edificio', {'pisos': 3, 'mat': 'ladrillo', 'semilla': 222}, 'Pittsburgh · EE. UU.', 'Se alquila por noches', 'una casa adosada de ladrillo en Pittsburgh', 222,
   'una calle en cuesta de casas adosadas de ladrillo en Pittsburgh, imagen genérica; no la vivienda de la oferta',
   'steep street of narrow brick row houses with small front steps in a Pittsburgh neighbourhood, overcast afternoon'),
 'etherfuse-cetes': ('tesoro', {}, 'México', 'Etherfuse compra la deuda', 'deuda pública de México a corto plazo', 5301,
   'un edificio público de piedra en el centro histórico de Ciudad de México, imagen genérica de la deuda pública mexicana',
   'grand colonial stone government building on a wide plaza in the historic centre of Mexico City, early morning, empty square'),
 'etherfuse-tesouro': ('tesoro', {}, 'Brasil', 'Etherfuse compra la deuda', 'deuda pública de Brasil', 1186,
   'edificios públicos modernos de hormigón blanco en una explanada de Brasilia, imagen genérica de la deuda pública brasileña',
   'modernist white concrete government buildings on a broad esplanade in Brasilia under a wide blue sky, midday'),
 'etherfuse-eurob': ('tesoro', {}, 'Unión Europea', 'Etherfuse compra la deuda', 'deuda pública europea', 2161,
   'un edificio institucional de cristal y acero en el barrio europeo de Bruselas, imagen genérica de la deuda pública europea',
   'large glass and steel institutional office building on a broad avenue in the European quarter of Brussels, cloudy morning'),
 'etherfuse-gilts': ('tesoro', {}, 'Reino Unido', 'Etherfuse compra la deuda', 'deuda pública del Reino Unido', 3721,
   'una fachada de piedra clara de un edificio público en una calle del centro de Londres, imagen genérica de la deuda pública británica',
   'pale Portland stone facade of a classical government building on a quiet street in central London, grey morning'),
 'etherfuse-ustry': ('tesoro', {}, 'Estados Unidos', 'Etherfuse compra la deuda', 'deuda del Tesoro de EE. UU.', 3471,
   'una columnata de granito de un edificio público de Washington, imagen genérica de la deuda de EE. UU.',
   'granite colonnade of a neoclassical federal building in Washington DC seen from the side, late afternoon, empty steps'),
 'libeara-factr': ('credito', {}, 'Singapur', 'FundBridge gestiona el fondo', 'el distrito financiero de Singapur', 6101,
   'torres de oficinas del distrito financiero de Singapur junto al agua, imagen genérica; no las de la gestora',
   'office towers of the Singapore central business district seen across calm water, hazy morning'),
 'securitize-buidl': ('tesoro', {}, 'Estados Unidos', 'BlackRock gestiona el fondo', 'letras del Tesoro de EE. UU. a corto plazo', 7201,
   'la escalinata y las columnas de un edificio público de Washington, imagen genérica de la deuda de EE. UU.; no la sede de la gestora',
   'wide stone steps and tall columns of a neoclassical public building in Washington DC, early morning light, empty'),
}
PRIMERO = {'libeara-factr': 'El fondo se ha anunciado', 'securitize-buidl': 'Securitize aprueba tu cuenta'}
ULTIMO = {'libeara-factr': 'Suscripción aún sin comprobar', 'securitize-buidl': 'Pides el reembolso'}
rf, rfo = os.path.join(ED, 'fichas.json'), os.path.join(ED, 'fotos.json')
F, FO = json.load(open(rf, encoding='utf-8')), json.load(open(rfo, encoding='utf-8'))
for slug, (escena, op, lugar, paso, concepto, semilla, cfoto, prompt) in E_.items():
    primero = PRIMERO.get(slug, 'Compras participaciones' if slug.startswith('lofty-') else 'Compras el token')
    ultimo = ULTIMO.get(slug, VENTA if slug.startswith('lofty-') else 'Pides el reembolso')
    ficha = {'slug': slug, 'escena': escena, 'op': op, 'lugar': lugar, 'pasos': [primero, paso, ultimo], 'concepto': concepto}
    F['fichas'] = [x for x in F['fichas'] if x['slug'] != slug] + [ficha]
    FO['fotos'][slug] = {'modelo': 'realvisxl', 'semilla': semilla, 'encuadre': '70% 55%', 'concepto': cfoto, 'prompt': prompt + SIN}
for ruta, d in ((rf, F), (rfo, FO)):
    json.dump(d, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(ruta, 'a').write('\n')
print(len(E_), 'fichas y fotos apuntadas')
