# Entrega 2026-12-28 · las 16 participaciones de Lofty publicadas y las tres que entran hoy (NUEVAS, de fuentes/<slug>). Se rehacen con el mismo guion
# que las escribió (2026-12-12.2-v2/ofertas.py), que comprueba cada cita literal contra la copia de hoy, con las cifras de hoy leídas de cada ficha.
# El resumen, la descripción y las características son los publicados (se retocaron después), con la cifra y la fecha de hoy.
#   python3 rwadar-app/data/verificaciones/2026-12-28-v2/releidas/lofty.py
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
 dict(fid='lofty-88-madison-ave-albany', titulo='Casa vacacional 88 Madison Ave · Albany', lugar='Albany (Nueva York)', tipo='Casa con cuatro alojamientos turísticos',
      precio='23.26', inv='361', tpv='$375,750', deuda='$179,661.02', avg='0%', cur='0%',
      que='una casa histórica dividida en cuatro alojamientos turísticos',
      lits=['Fourplex in downtown Albany with all four units operated as short-term rentals across Airbnb, VRBO, and other platforms', 'Operating Reserve -$855.7', 'Recorded unpaid obligations: $8,004.12'],
      avisos=[A_VACACIONAL, 'La ficha marca una reserva para gastos negativa (−855,70 USD) y en julio de 2026 el gestor apuntaba 8.004,12 USD en facturas sin pagar: puede hacer falta más dinero o quedarse sin repartir renta.']),
 dict(fid='lofty-110-gardengate-dr-harvest', titulo='Vivienda 110 Gardengate Dr · Harvest', lugar='Harvest (Alabama)', tipo='Vivienda unifamiliar en alquiler',
      precio='30.75', inv='418', tpv='$302,026', deuda=None, avg='7.03%', cur='7.03%',
      que='una vivienda unifamiliar de 2014, sin hipoteca según la ficha,',
      lits=['Modern 2014-built home in the Burwell Gardens subdivision near Huntsville', '1-year lease from 11/08/2024 to 11/07/2025', 'This LLC purchased $6,000 of Bitcoin at approximately $95,000 with Operating Reserve funds', 'Operating Reserve $22,400.64'],
      avisos=['La sociedad compró 6.000 USD de bitcoin con la reserva para gastos, a unos 95.000 USD por bitcoin: parte del colchón de la casa sube y baja con el bitcoin, y no hemos comprobado cuánto queda.',
              'El contrato de alquiler que enseña la ficha acabó el 07/11/2025: no hemos comprobado si está alquilada hoy ni por cuánto.']),
 dict(fid='lofty-723-12th-st-moline', titulo='Vivienda 723 12th St · Moline', lugar='Moline (Illinois)', tipo='Vivienda unifamiliar en alquiler',
      precio='35.15', inv='180', tpv='$146,476.9', deuda=None, avg='7.94%', cur='7.94%',
      que='una vivienda unifamiliar de 4 dormitorios, sin hipoteca según la ficha,',
      lits=['Two-story, four-bedroom, two-bathroom home', '12-month lease from 03/17/2025 to 03/31/2026 at $1,575 per month', 'Operating Reserve $6,697.42'],
      avisos=['El contrato de alquiler que enseña la ficha acabó el 31/03/2026: no hemos comprobado si está alquilada hoy ni por cuánto.']),
]

DISPO_LOFTY = """
assert src.count("\n]\n\nDISPO_LOFTY = ") == 1
src = src.replace("\n]\n\nDISPO_LOFTY = ", NUEVOS)
# Las cifras de las cuatro que entraron el 27/12 y de las tres de hoy, también de la copia de hoy.
src, n = re.subn(r"dict\(fid='(?P<slug>lofty-(?:tepuy|84-|724|323|88-|110|723)[^']*)'.*?precio='(?P<precio>[^']+)', inv='(?P<inv>[^']+)', tpv='(?P<tpv>[^']+)', deuda=(?P<deuda>None|'[^']+'), avg='(?P<avg>[^']+)', cur='(?P<cur>[^']+)'", lofty, src, flags=re.S)
assert n == 7, n
g = {'__name__': 'rehechas', '__file__': ORIGEN}
exec(compile(src, ORIGEN, 'exec'), g)

ANT = '27/12/2026'
CADUCA = r'12/12(?:/2026)?|2026-12-12|24/12(?:/2026)?|2026-12-24|27/12(?:/2026)?|2026-12-27'


def rehecha(x):
    s = x['oferta']['slug']
    pub = next(o for o in ESC['ofertas'] if o['slug'] == s)
    dp, tp = DOC[s], TRANS['ofertas'][s]
    o, d, t = copy.deepcopy(x['oferta']), copy.deepcopy(x['documentacion']), copy.deepcopy(x['transparencia'])
    cambios = [(ANT, FES)]
    if s in CIFRAS:
        a, h = CIFRAS[s]
        a = dict(a, precio=re.search(r'marcaba (\S+) USD', pub['resumen']).group(1).replace(',', '.'))  # la publicada el 27/12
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


SLUGS_NUEVAS = ['lofty-88-madison-ave-albany', 'lofty-110-gardengate-dr-harvest', 'lofty-723-12th-st-moline']
TEPUY = 'lofty-tepuy-juan-dolio-102b'
ACTUALIZACIONES = [rehecha(x) for x in g['OFERTAS'] if x['oferta']['slug'] not in SLUGS_NUEVAS]
assert len(ACTUALIZACIONES) == 16
for a in ACTUALIZACIONES:
    if a['slug'] != TEPUY: continue
    # No está en EE. UU.; y se pone el punto que faltaba en el texto publicado el 27/12.
    a['oferta']['pais'] = 'DO'
    for donde, campo_ in ((a['oferta'], 'resumen'), (a['documentacion'], 'descripcion')):
        assert donde[campo_].count('(República Dominicana) Se compran') == 1
        donde[campo_] = donde[campo_].replace('(República Dominicana) Se compran', '(República Dominicana). Se compran')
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
    NUEVAS[s] = x
assert set(NUEVAS) == set(SLUGS_NUEVAS)

if __name__ == '__main__':
    for a in ACTUALIZACIONES: print(a['slug'], '·', a['nota'])
    comprobar_grupo({'ACTUALIZACIONES': ACTUALIZACIONES, 'OFERTAS': list(NUEVAS.values())})
