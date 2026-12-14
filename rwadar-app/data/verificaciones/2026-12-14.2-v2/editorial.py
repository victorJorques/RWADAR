# Entrega 2026-12-14.2 · la parte editorial de las 2 ofertas nuevas: su entrada en fichas.json (escena, lugar, tres pasos y
# concepto) y en fotos.json (encargo de la foto generada: activo genérico parecido al real, sin marcas, rótulos ni personas;
# nunca el exterior exacto de un inmueble concreto). Como la 2026-12-12.2. Se puede repetir: no duplica entradas.
#   python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/editorial.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__))
ED = os.path.join(AQUI, '..', '..', '..', '..', 'rwadar-editorial-source', 'ofertas')
SIN = ', no signs, no logos, no people'
# slug: (escena, op, lugar, pasos, concepto de la ficha, semilla, concepto de la foto, encargo)
E_ = {
 'ownitnow-own1': ('edificio', {'pisos': 5, 'mat': 'blanco', 'semilla': 41}, 'Viena · Austria',
   ['Compras el bono en token', 'Cobras intereses cada semestre', 'Cobras al vencimiento'],
   'un edificio de viviendas de alquiler en Austria', 4101,
   'un edificio de viviendas de alquiler de cinco plantas en un barrio residencial de Viena, imagen genérica; no un inmueble del emisor',
   'five-storey residential apartment building with balconies on a quiet tree-lined street in a residential district of Vienna, soft morning daylight'),
 'miller-f1-token': ('terreno', {}, 'Paraguay',
   ['Compras el token', 'Cobras según los beneficios', 'Cobras al vencimiento'],
   'una plantación forestal joven en Paraguay', 1036,
   'una plantación forestal joven en hileras sobre tierra roja en el este de Paraguay, imagen genérica; no la plantación del emisor',
   'young eucalyptus forestry plantation in long straight rows on red soil in rolling countryside of eastern Paraguay, bright daylight, documentary photo'),
}
rf, rfo = os.path.join(ED, 'fichas.json'), os.path.join(ED, 'fotos.json')
F, FO = json.load(open(rf, encoding='utf-8')), json.load(open(rfo, encoding='utf-8'))
for slug, (escena, op, lugar, pasos, concepto, semilla, cfoto, prompt) in E_.items():
    assert all(len(p) <= 32 for p in pasos), pasos
    ficha = {'slug': slug, 'escena': escena, 'op': op, 'lugar': lugar, 'pasos': pasos, 'concepto': concepto}
    F['fichas'] = [x for x in F['fichas'] if x['slug'] != slug] + [ficha]
    FO['fotos'][slug] = {'modelo': 'realvisxl', 'semilla': semilla, 'encuadre': '70% 55%', 'concepto': cfoto, 'prompt': prompt + SIN}
for ruta, d in ((rf, F), (rfo, FO)):
    json.dump(d, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(ruta, 'a').write('\n')
print(len(E_), 'fichas y fotos apuntadas')
