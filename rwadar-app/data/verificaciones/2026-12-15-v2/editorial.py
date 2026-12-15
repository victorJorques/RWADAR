# Entrega 2026-12-15 · la parte editorial de la oferta nueva (HYBOND de OpenEden): su entrada en fichas.json (escena, lugar, tres
# pasos y concepto) y en fotos.json (encargo de la foto generada: escena documental genérica, sin marcas, rótulos ni personas; no
# la sede del emisor). Como la 2026-12-14.2. Se puede repetir: no duplica entradas.
#   python3 rwadar-app/data/verificaciones/2026-12-15-v2/editorial.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
ED = os.path.join(AQUI, '..', '..', '..', '..', 'rwadar-editorial-source', 'ofertas')
SIN = ', no signs, no logos, no people'
# slug: (escena, op, lugar, pasos, concepto de la ficha, semilla, concepto de la foto, encargo)
E_ = {
 'openeden-hybond': ('credito', {}, 'Bermudas',
   ['Depositas USDC (no minoristas)', 'El token sigue un fondo de bonos', 'Pides el reembolso'],
   'un fondo de bonos corporativos de alto rendimiento a corto plazo, representado por un distrito financiero genérico de Bermudas', 5101,
   'calle de oficinas del distrito financiero de Hamilton (Bermudas), de día, imagen documental genérica; no es la sede del emisor ni del gestor',
   'street of low-rise pastel colonial-style office buildings in the financial district of Hamilton, Bermuda, bright daylight, blue sky, documentary photo'),
}
rf, rfo = os.path.join(ED, 'fichas.json'), os.path.join(ED, 'fotos.json')
F, FO = json.load(open(rf, encoding='utf-8')), json.load(open(rfo, encoding='utf-8'))
for slug, (escena, op, lugar, pasos, concepto, semilla, cfoto, prompt) in E_.items():
    assert all(len(p) <= 32 for p in pasos), pasos
    ficha = {'slug': slug, 'escena': escena, 'op': op, 'lugar': lugar, 'pasos': pasos, 'concepto': concepto}
    F['fichas'] = [x for x in F['fichas'] if x['slug'] != slug] + [ficha]
    FO['fotos'][slug] = {'modelo': 'realvisxl', 'semilla': semilla, 'encuadre': '60% 55%', 'concepto': cfoto, 'prompt': prompt + SIN}
for ruta, d in ((rf, F), (rfo, FO)):
    json.dump(d, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(ruta, 'a').write('\n')
print(len(E_), 'fichas y fotos apuntadas')
