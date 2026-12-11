# Entrega 2026-12-11 · grupo «documento»: las dos fichas publicadas que el investigador de ofertas releyó hoy por el documento
# de la dirección y que la coordinación decide tocar (grupos/ofertas/expedientes.json y resumen.md):
#   · raiz-milaires-devoto: su web dice hoy lo mismo que el 02/12, palabra por palabra → se re-fecha sin cambiar ningún texto
#     (los «afinados opcionales» del expediente no entran);
#   · superstate-aprime: solo se mueve la cifra del día (patrimonio y valor por participación, datos a 09/12/2026), en sus
#     cuatro textos, tal como los propone el expediente.
# Las lecturas son las del investigador (fuentes/lecturas-inv-ofertas.json, copias en grupos/ofertas/fuentes/) y, para las dos
# URL de APRIME que no releyó (ficha del asesor en la SEC y comunicado del lanzamiento), las de fuentes/lecturas-releidas-aprime.json.
# Liqi (403), Nomura (sin cambios, vale hasta su cierre del 18/12), NORVAULT (cierra hoy) y Cartagena 16 no se tocan.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

EXP = {e['slug']: e for e in json.load(open(os.path.join(AQUI, 'grupos', 'ofertas', 'expedientes.json'), encoding='utf-8'))['expedientes'] if e.get('slug')}


def hechos(slug):
    """Cada hecho del expediente: su literal está en la copia de hoy de su URL (leída con HTTP 200)."""
    for h in EXP[slug]['hechos']:
        assert leida_hoy(h['url']), (slug, h['url'])
        assert plano(h['literal']) in copia_url(h['url']), (slug, h['literal'][:80])
    return len(EXP[slug]['hechos'])


# ------------------------------------------------------------------ Raíz · MilAires (sin cambios)
assert EXP['raiz-milaires-devoto']['decision'] == 'mantener' and EXP['raiz-milaires-devoto']['cambios'] == []
N_RAIZ = hechos('raiz-milaires-devoto')
# Las cuatro páginas son las mismas que el 02/12 (comparación del investigador) y siguen diciendo lo que cita la ficha.
dice('inv-o-raiz-milaires-1211', 'Disponible', 'retorno anual estimado', 'USD 50', 'Mensual en USD')
dice('inv-o-raiz-proyectos-1211', 'Disponibles para invertir', 'MilAires', 'Sold Out')
RAIZ = [
    ('Estado de la oferta · 02/12/2026', 'Estado de la oferta · ' + FES),
    ('"fechaDato": "2026-12-02"', f'"fechaDato": "{FECHA}"'),
]

# ------------------------------------------------------------------ Superstate APRIME (cifra del día)
assert EXP['superstate-aprime']['decision'] == 'actualizar'
N_APRIME = hechos('superstate-aprime')
dice('inv-o-superstate-aprime-ficha-1211', '$110,279,016', '$10.017630', 'AS OF DEC 9, 2026', 'Qualified purchasers in supported jurisdictions', '$100,000')
dice('sec-iapd-superstate', 'SUPERSTATE ADVISERS LLC')
dice('superstate-comunicado-aprime', 'APRIME')
CAMBIOS_APRIME = EXP['superstate-aprime']['cambios']
assert [c['campo'] for c in CAMBIOS_APRIME] == ['metricas[Patrimonio].valor', 'documentacion.referencias[Patrimonio y valor].valor',
                                                'documentacion.referencias[Patrimonio y valor].alcance', 'documentacion.descripcion (última frase)']
# De más largo a más corto, para que un texto no se coma un trozo de otro.
APRIME = sorted([(c['antes'], c['ahora']) for c in CAMBIOS_APRIME], key=lambda x: -len(x[0])) + [('"fechaDato": "2026-12-08"', '"fechaDato": "2026-12-09"')]
# El inglés de los textos que cambian (para rwadar-fichas-en.json, después de aplicar).
TEXTOS_EN_FICHAS = {c['ahora']: c['ahoraEn'] for c in CAMBIOS_APRIME}


def limpia(r, viejas):
    # La fecha de alta de la ficha (anadidaEl) no es de consulta y no cambia.
    queda = json.dumps({'o': r['oferta'], 'd': r['documentacion'], 't': {k: v for k, v in r['transparencia'].items() if k != 'anadidaEl'}}, ensure_ascii=False)
    for v in viejas:
        assert v not in queda, (r['slug'], 'queda', v)
    return r


ACTUALIZACIONES = [
    limpia(actualizar('raiz-milaires-devoto', RAIZ, None,
                      f'Releída hoy por el investigador de ofertas ({N_RAIZ} literales en sus copias): la ficha de MilAires, la lista de proyectos, el marco '
                      'legal y las preguntas de Raíz dicen lo mismo que el 02/12/2026. Se re-fecha sin cambiar ningún texto.'),
           ['02/12/2026', '2026-12-02']),
    limpia(actualizar('superstate-aprime', APRIME, None,
                      'Cifra del día: patrimonio 104.040.202 → 110.279.016 USD y valor por participación 10,015859 → 10,017630 USD (datos a 08/12 → '
                      f'09/12/2026, ficha de APRIME en Superstate; {N_APRIME} literales en las copias de hoy). Todo lo demás, igual.'),
           ['08/12/2026', '2026-12-08', '104.040.202', '10,015859', '2026-12-10']),
]

if __name__ == '__main__': comprobar_grupo(globals())
