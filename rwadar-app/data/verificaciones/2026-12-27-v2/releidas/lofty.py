# Entrega 2026-12-27 · las 12 participaciones de Lofty publicadas y las cuatro que entran hoy (NUEVAS, de fuentes/<slug>). Se rehacen con el mismo guion
# que las escribió (2026-12-12.2-v2/ofertas.py), que comprueba cada cita literal contra la copia de hoy, con las cifras de hoy leídas de cada ficha.
# El resumen, la descripción y las características son los publicados (se retocaron después), con la cifra y la fecha de hoy.
#   python3 rwadar-app/data/verificaciones/2026-12-27-v2/releidas/lofty.py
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


src = src[:src.index('# ====================================================================== Etherfuse: 5 Stablebonds')]
NUEVOS = """
 dict(fid='lofty-tepuy-juan-dolio-102b', titulo='Apartamento vacacional Tepuy 102 B · Juan Dolio', lugar='Juan Dolio (República Dominicana)', tipo='Apartamento para alquiler vacacional',
      precio='45.10', inv='58', tpv='$191,300', deuda=None, avg='0.06%', cur='0.06%',
      que='un apartamento vacacional de 2 dormitorios a un paseo de la playa, sin hipoteca según la ficha,',
      lits=['This mortgage-free 2-bedroom, 2-bathroom condo is located in the Tepuy Condominium in Juan Dolio, just a short walk from the beach', 'Operating Reserve $1,750'],
      avisos=[A_VACACIONAL, 'El inmueble está en la República Dominicana y no hemos comprobado allí en el registro de quién es: compras una parte de la sociedad que describe Lofty, no una escritura.']),
 dict(fid='lofty-84-madison-ave-albany', titulo='Dúplex vacacional 84 Madison Ave · Albany', lugar='Albany (Nueva York)', tipo='Casa de dos plantas para alquiler vacacional',
      precio='36.55', inv='20', tpv='$394,050', deuda='$207,983.43', avg='0%', cur='0%',
      que='una casa de dos plantas y 5 dormitorios para alquiler vacacional en un barrio histórico',
      lits=['5-bedroom, 3-bath duplex in Albany’s historic Pastures neighborhood', 'Operating Reserve -$233.53', 'Net operating income: $1,726.76'],
      avisos=[A_VACACIONAL, 'La ficha marca una reserva para gastos negativa (−233,53 USD): si hay una reparación, puede hacer falta más dinero o quedarse sin repartir renta.']),
 dict(fid='lofty-724-3rd-ave-watervliet', titulo='Tríplex 724 3rd Ave · Watervliet', lugar='Watervliet (Nueva York)', tipo='Casa con tres viviendas en alquiler',
      precio='21.92', inv='108', tpv='$236,850', deuda='$77,309.52', avg='0%', cur='0%',
      que='una casa con tres viviendas, dos alquiladas y una vacía en obras según la ficha,',
      lits=['Triplex with three residential units, currently 2 of 3 units leased at $1,050/month. One unit is vacant and under renovation.', 'Operating Reserve $1,432.75', '$10,000 Capital Raise', 'including NOI allocation authority and the dilutive equity raise'],
      avisos=['En julio de 2026 los socios votaron cambiar de gestor y emitir participaciones nuevas por 10.000 USD: si no pones más dinero, tu parte del inmueble se hace más pequeña. No hemos comprobado si ya se ha hecho.',
              'La reserva para gastos es de 1.432,75 USD: poca para una casa con una vivienda en obras.']),
 dict(fid='lofty-323-e-9th-st-davenport', titulo='Vivienda 323 E 9th St · Davenport', lugar='Davenport (Iowa)', tipo='Vivienda unifamiliar en alquiler',
      precio='32.80', inv='149', tpv='$118,300', deuda=None, avg='0%', cur='0%',
      que='una vivienda unifamiliar de 5 dormitorios reformada, sin hipoteca según la ficha,',
      lits=['Fully renovated 5-bedroom home with renovations completed in Spring/Summer 2022', 'currently occupied on a month-to-month lease at $1,375 per month', 'Operating Reserve $3,703.49'],
      avisos=['La ficha dice que está alquilada mes a mes por 1.375 USD: el inquilino puede irse con poco aviso, y no hemos comprobado que se cobre.']),
]

DISPO_LOFTY = """
assert src.count("\n]\n\nDISPO_LOFTY = ") == 1
src = src.replace("\n]\n\nDISPO_LOFTY = ", NUEVOS)
g = {'__name__': 'rehechas', '__file__': ORIGEN}
exec(compile(src, ORIGEN, 'exec'), g)

ANT = '24/12/2026'
CADUCA = r'12/12(?:/2026)?|2026-12-12|24/12(?:/2026)?|2026-12-24'


def rehecha(x):
    s = x['oferta']['slug']
    pub = next(o for o in ESC['ofertas'] if o['slug'] == s)
    dp, tp = DOC[s], TRANS['ofertas'][s]
    o, d, t = copy.deepcopy(x['oferta']), copy.deepcopy(x['documentacion']), copy.deepcopy(x['transparencia'])
    cambios = [(ANT, FES)]
    if s in CIFRAS:
        a, h = CIFRAS[s]
        a = dict(a, precio=re.search(r'marcaba (\S+) USD', pub['resumen']).group(1).replace(',', '.'))  # la publicada el 24/12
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


SLUGS_NUEVAS = ['lofty-tepuy-juan-dolio-102b', 'lofty-84-madison-ave-albany', 'lofty-724-3rd-ave-watervliet', 'lofty-323-e-9th-st-davenport']
ACTUALIZACIONES = [rehecha(x) for x in g['OFERTAS'] if x['oferta']['slug'] not in SLUGS_NUEVAS]
assert len(ACTUALIZACIONES) == 12
NUEVAS = {}
for x in g['OFERTAS']:
    s = x['oferta']['slug']
    if s not in SLUGS_NUEVAS: continue
    # La descripción de un alta acaba en «Qué se adquiere: …».
    d = x['documentacion']
    que = next(c['valor'] for c in d['caracteristicas'] if c['etiqueta'] == 'Qué se adquiere')
    trozo = ' Qué se adquiere: ' + que
    assert d['descripcion'].count(trozo) == 1
    d['descripcion'] = d['descripcion'].replace(trozo, '') + trozo
    if s == 'lofty-tepuy-juan-dolio-102b':
        t = json.dumps(x, ensure_ascii=False)
        assert t.count('en Juan Dolio (República Dominicana), EE. UU.') == 2
        x = json.loads(t.replace('en Juan Dolio (República Dominicana), EE. UU.', 'en Juan Dolio (República Dominicana)'))
        x['oferta']['pais'] = 'DO'
        for c in x['documentacion']['caracteristicas']:
            if c['etiqueta'] == 'Identificador': c['valor'] = 'Tepuy Juan Dolio 102 B'
            if c['etiqueta'] == 'Emisor': c['valor'] = 'Una sociedad (LLC) propia de este inmueble, según Lofty'
    NUEVAS[s] = x
assert set(NUEVAS) == set(SLUGS_NUEVAS)

if __name__ == '__main__':
    for a in ACTUALIZACIONES: print(a['slug'], '·', a['nota'])
    comprobar_grupo({'ACTUALIZACIONES': ACTUALIZACIONES, 'OFERTAS': list(NUEVAS.values())})
