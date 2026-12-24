# Entrega 2026-12-24 · las 12 participaciones de Lofty, los 5 Stablebonds de Etherfuse y FACTR (vencían el 27/12). Se rehacen con el mismo guion
# que las escribió (2026-12-12.2-v2/ofertas.py), que comprueba cada cita literal contra la copia de hoy, con las cifras de hoy leídas de cada ficha.
# El resumen, la descripción y las características son los publicados (se retocaron después), con la cifra y la fecha de hoy.
#   python3 rwadar-app/data/verificaciones/2026-12-24-v2/releidas/lofty_etherfuse.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *
import copy, json, re

ORIGEN = os.path.join(AQUI, '..', '2026-12-12.2-v2', 'ofertas.py')
src = open(ORIGEN, encoding='utf-8').read()
src = src[:src.index('# ====================================================================== BUIDL')]
src = src.replace('AQUI = os.path.dirname(os.path.abspath(__file__))\nsys.path.insert(0, AQUI)\n', '')
CIFRAS, NOTA = {}, {}


def uno(t, pat):
    m = re.findall(pat, t)
    assert len(set(m)) == 1, (pat, m)
    return m[0]


# ------------------------------------------------------------------ cifras de hoy: Lofty
def lofty(m):
    s, ant = m.group('slug'), {k: m.group(k) for k in ('precio', 'inv', 'tpv', 'deuda', 'avg', 'cur')}
    t = copia(s)
    precio, inv = uno(t, r'\$([\d.,]+) /share ([\d,]+)')
    hoy = {'precio': precio, 'inv': inv, 'tpv': uno(t, r'Total Property Value (\$[\d.,]+)'), 'avg': uno(t, r'Avg Rental Yield (\S+)'), 'cur': uno(t, r'Current Rental Yield (\S+)')}
    d = uno(t, r'Debt (\$[\d.,]+|None)')
    hoy['deuda'] = 'None' if d == 'None' else f"'{d}'"
    CIFRAS[s] = (ant, hoy)
    b = m.group(0)
    for k in ant:
        v, n = (f"{k}={ant[k]}", f"{k}={hoy[k]}") if k == 'deuda' else (f"{k}='{ant[k]}'", f"{k}='{hoy[k]}'")
        assert b.count(v) == 1, (s, k)
        b = b.replace(v, n)
    cambia = [f'{k} {ant[k]} → {hoy[k]}' for k in ant if ant[k] != hoy[k]]
    NOTA[s] = 'Releída hoy; ' + ('cambia: ' + '; '.join(cambia) if cambia else 'mismas cifras') + '.'
    return b


src, n = re.subn(r"dict\(fid='(?P<slug>lofty-[^']+)'.*?precio='(?P<precio>[^']+)', inv='(?P<inv>[^']+)', tpv='(?P<tpv>[^']+)', deuda=(?P<deuda>None|'[^']+'), avg='(?P<avg>[^']+)', cur='(?P<cur>[^']+)'", lofty, src, flags=re.S)
assert n == 12, n


# ------------------------------------------------------------------ cifras de hoy: Etherfuse (informe de reservas del 22/12/2026)
def ether(m):
    s, ant = 'etherfuse-' + m.group('t'), {k: m.group(k) for k in ('apy', 'precio', 'circ', 'atest', 'cob', 'rating')}
    t = copia(s)
    r = re.search(r'EN CIRCULACIÓN (\S+ ?(?:MXN|BRL|€|GBP|US\$)) ATESTIGUADO (\S+ ?(?:MXN|BRL|€|GBP|US\$)) COBERTURA (\S+) Reportado el 22 de diciembre de 2026', t)
    hoy = {'apy': uno(t, r'APY ACTUAL (\S+)'), 'circ': r.group(1), 'atest': r.group(2), 'cob': r.group(3), 'rating': uno(t, r'Calificación crediticia (\S+)')}
    p = re.search(r'PRECIO DEL TOKEN.{0,60}?(\d+,\d+ (?:MXN|BRL|€|GBP|US\$))', t)
    hoy['precio'] = p.group(1)
    CIFRAS[s] = (ant, hoy)
    b = m.group(0)
    for k in ant:
        v = f"{k}='{ant[k]}'"; assert b.count(v) == 1, (s, k)
        b = b.replace(v, f"{k}='{hoy[k]}'")
    NOTA[s] = 'Releída hoy; cambia: ' + '; '.join(f'{k} {ant[k]} → {hoy[k]}' for k in ant if ant[k] != hoy[k]) + '; informe de reservas del 25/11/2026 → 22/12/2026.'
    return b


src, n = re.subn(r"dict\(t='(?P<t>[a-z]+)'.*?apy='(?P<apy>[^']+)', precio='(?P<precio>[^']+)', circ='(?P<circ>[^']+)', atest='(?P<atest>[^']+)', cob='(?P<cob>[^']+)', rating='(?P<rating>[^']+)'", ether, src, flags=re.S)
assert n == 5, n
src = src.replace('25/11/2026', '22/12/2026').replace('25 de noviembre de 2026', '22 de diciembre de 2026').replace("'2026-11-25'", "'2026-12-22'")
src = src.replace('solo había 505 € en circulación', f"solo había {CIFRAS['etherfuse-eurob'][1]['circ']} en circulación")
src = src.replace('''f"Compra {x['nombre']} en la app"''', '''f"COMPRA {x['nombre']} EN LA APP"''')
g = {'__name__': 'rehechas', '__file__': ORIGEN}
exec(compile(src, ORIGEN, 'exec'), g)

ANT = '12/12/2026'
CADUCA = r'12/12(?:/2026)?|2026-12-12|25/11/2026|2026-11-25|25 de noviembre'


def rehecha(x):
    s = x['oferta']['slug']
    pub = next(o for o in ESC['ofertas'] if o['slug'] == s)
    dp, tp = DOC[s], TRANS['ofertas'][s]
    o, d, t = copy.deepcopy(x['oferta']), copy.deepcopy(x['documentacion']), copy.deepcopy(x['transparencia'])
    cambios = [(ANT, FES)]
    if s in CIFRAS:
        a, h = CIFRAS[s]
        k = 'precio' if s.startswith('lofty') else 'apy'
        f = (lambda v: v.replace('.', ',') + ' USD por participación') if k == 'precio' else (lambda v: v.replace('%', '').replace('.', ',') + ' %')
        cambios.append((f(a[k]), f(h[k])))
    for donde, viejo in ((o, pub['resumen']), (d, dp['descripcion'])):
        n = viejo
        if s in CIFRAS:
            for v, w in cambios:
                assert v in n, (s, v)
                n = n.replace(v, w)
        donde['resumen' if donde is o else 'descripcion'] = n
    d['caracteristicas'] = copy.deepcopy(dp['caracteristicas'])
    assert d['disponibilidad']['admitidos'] == dp['disponibilidad']['admitidos'] and d['disponibilidad']['excluidos'] == dp['disponibilidad']['excluidos'], s
    assert (o['disponibleEs'], o['coleccion'], o['titulo'], o['rentabilidad']) == (pub['disponibleEs'], pub['coleccion'], pub['titulo'], pub['rentabilidad']), s
    assert set(o) == set(pub) and [m['etiqueta'] for m in o['metricas']] == [m['etiqueta'] for m in pub['metricas']], s
    t['anadidaEl'] = tp['anadidaEl']
    queda = re.findall(CADUCA, json.dumps([o, d, {k: v for k, v in t.items() if k != 'anadidaEl'}], ensure_ascii=False))
    assert not queda, (s, queda)
    return {'slug': s, 'oferta': o, 'documentacion': d, 'transparencia': t,
            'nota': NOTA.get(s, 'Releída hoy: el comunicado de Libeara dice lo mismo; se re-fecha.')}


ACTUALIZACIONES = [rehecha(x) for x in g['OFERTAS']]
if __name__ == '__main__':
    for a in ACTUALIZACIONES: print(a['slug'], '·', a['nota'])
    comprobar_grupo({'ACTUALIZACIONES': ACTUALIZACIONES})
