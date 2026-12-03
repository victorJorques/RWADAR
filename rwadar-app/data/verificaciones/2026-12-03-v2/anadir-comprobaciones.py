# Añade (o comprueba) comprobaciones en rwadar-app/data/comprobaciones-fuentes.json sin reformatear el archivo:
# una línea por fuente, al final. Uso: python3 anadir-comprobaciones.py archivo.json  ({"id": ["regex", ...], ...})
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(AQUI, '..', '..', 'comprobaciones-fuentes.json')
nuevas = json.load(open(sys.argv[1], encoding='utf-8'))
t = open(P, encoding='utf-8').read()
actual = json.loads(t)['fuentes']
lineas = []
for k, v in nuevas.items():
    if k in actual:
        assert actual[k] == v, f'{k}: ya existe con otras comprobaciones'
        continue
    lineas.append(f'    {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False)}')
if lineas:
    fin = t.rstrip().rfind('\n  }')
    cuerpo = t[:fin].rstrip()
    t = cuerpo + ',\n' + ',\n'.join(lineas) + t[fin:]
    json.loads(t)
    open(P, 'w', encoding='utf-8').write(t if t.endswith('\n') else t + '\n')
print(f'{len(lineas)} añadidas')
