# Entrega 2026-12-27 · las siete clases de Spiko con el valor liquidativo del 23/12/2026 (EUTBL: Spiko lo fecha el 27/12), leído hoy en su
# API pública y en su página de datos. La base GECO de la AMF está hoy en mantenimiento: el folleto (el mismo, del 01/09/2026) se lee en la web
# de Spiko y lo que solo decía GECO se queda con la fecha en que se comprobó o sale de la ficha.
#   python3 rwadar-app/data/verificaciones/2026-12-27-v2/releidas/spiko.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

VL, VLISO = '23/12/2026', '2026-12-23'
for cls, nav, mon, dia, y in (('SAFO', '1.032833', 'USD', VLISO, '0.0465'), ('eurSAFO', '1.020324', 'EUR', VLISO, '0.0284'), ('gbpSAFO', '1.032773', 'GBP', VLISO, '0.0444'),
                              ('chfSAFO', '1.000592', 'CHF', VLISO, '0.0024'), ('USTBL', '1.107415', 'USD', VLISO, '0.0392'), ('UKTBL', '1.040388', 'GBP', VLISO, '0.0406'),
                              ('EUTBL', '1.066012', 'EUR', '2026-12-27', '0.0249')):
    dice(f'spiko-api-{cls}-nav', f'"day":"{dia}T00:00:00.000Z"', f'"value":"{nav}","currency":"{mon}"')
    dice(f'spiko-api-{cls}-yield', f'"monthlyYield":"{y}"')
for fid, isin, y in (('safo-usd', 'FR0014015LE1', '4.65'), ('safo-eur', 'FR0014015LD3', '2.84'), ('safo-gbp', 'FR0014015LF8', '4.44'), ('safo-chf', 'FR0014015LG6', '0.24'),
                     ('ustbl', 'FR001400ODM9', '3.92'), ('uktbl', 'FR0014012MN7', '4.06'), ('eutbl', 'FR001400', '2.49')):
    dice(f'spiko-data-{fid}', isin, f'30D YIELD {y}% Annualised')
dice('spiko-data-uktbl', '£9,061,099')
# El folleto que publica Spiko, con lo que las fichas citaban del ejemplar de GECO.
dice('r01', 'Publication date: 1 September 2026', 'FR0014015LE1 1 USD 1 USD 1 USD 1 USD All subscribers', 'before 3:00 p.m.', 'a threshold of 25% of net assets is reached',
     'shares: 0.25% incl. tax', 'Max. 0.10% incl. tax', 'may not exceed 0.50% of the net asset value')

# ------------------------------------------------------------------ GECO fuera de servicio hoy
FOLLETO = 'https://cdn.spiko.finance/legal_docs/EN/Prospectus_Spiko_SICAV_EN.pdf'
GECO = 'https://geco.amf-france.org/'
for o in ESC['ofertas']:
    s = o['slug']
    if not s.startswith('spiko-') or GECO not in json.dumps([o, DOC[s]]): continue
    d = DOC[s]
    for lista in (o['fuentesActuales'], d['fuentes']):
        nueva = list(dict.fromkeys(FOLLETO if u.endswith('/438274') else u for u in lista if '/produit-d-epargne/' not in u))
        lista[:] = nueva
    # La copia de hoy del KID intercala una palabra de la columna de al lado: se cita solo el trozo seguido.
    for f in d['disponibilidad']['fuentes']:
        if f['literal'].startswith('El Producto no se comercializa') and f['url'].endswith(('KID_EUTBL_ES.pdf', 'KID_USTBL_ES.pdf')):
            f['literal'] = 'El Producto no se comercializa entre inversores estadounidenses'
    for r in d['referencias']:
        r['alcance'] = r['alcance'].replace('en la base GECO de la AMF', 'que publica Spiko')
        if r['fuente'].endswith('/438274'): r['fuente'] = FOLLETO
        elif r['fuente'].startswith(GECO):
            assert r['etiqueta'].startswith('Estado de la oferta'), (s, r)
            fid = {'spiko-letras-del-tesoro-euro': 'spiko-data-eutbl', 'spiko-letras-del-tesoro-dolar': 'spiko-data-ustbl'}[s]
            r['valor'] = 'Abierta: Spiko publica su valor liquidativo'
            r['fuente'] = U[fid]
            vl = re.search(r'valor liquidativo del \S+ \(\S+ [$€]\)', r['alcance']).group(0)
            r['alcance'] = f'Página de datos y API pública de Spiko: {vl}. Sin alta por nuestra parte.'
    assert GECO not in json.dumps([o, d]), s

RENT = re.compile(r'^(?:Rentabilidad publicada|Rendimiento neto publicado)\b')
# Fechas que NO son de consulta ni del valor liquidativo y no se tocan.
FIJAS = ['excluía hasta el 07/12/2026', 'until 07/12/2026', '(GECO) lo muestra el 19/12/2026', '(GECO) el 19/12/2026']


def refechar_spiko(slug, consulta, vl, rent, valores, nota, VL=VL, VLISO=VLISO):
    """`consulta` (fecha de la consulta publicada) → hoy; `vl` (día del valor liquidativo publicado) → 16/12/2026; `rent`
    (antes, hoy): rentabilidad mostrada, que es también la de su métrica y la de su referencia (aserción de la 2026-12-09.2);
    y las cifras de `valores`. La fecha de alta de la ficha (anadidaEl) no cambia."""
    iso = lambda f: f'"{f[6:]}-{f[3:5]}-{f[:2]}"'
    o = next(x for x in ESC['ofertas'] if x['slug'] == slug)
    assert o['verificadaEl'] == iso(consulta)[1:-1], (slug, o['verificadaEl'])
    anadida = TRANS['ofertas'][slug]['anadidaEl']
    t = json.dumps({'oferta': o, 'documentacion': DOC[slug], 'transparencia': TRANS['ofertas'][slug]}, ensure_ascii=False)
    for i, f in enumerate(FIJAS):
        t = t.replace(f, f'@@FIJA{i}@@')
    assert consulta in t and vl in t, slug
    t = t.replace(consulta, '@@HOY@@').replace(iso(consulta), '"@@HOYISO@@"').replace(vl, '@@VL@@').replace(iso(vl), '"@@VLISO@@"')
    t = t.replace('@@HOY@@', FES).replace('@@HOYISO@@', FECHA).replace('@@VL@@', VL).replace('@@VLISO@@', VLISO)
    for viejo, nuevo in valores:
        assert viejo in t, (slug, viejo)
        t = t.replace(viejo, nuevo)
    for i, f in enumerate(FIJAS):
        t = t.replace(f'@@FIJA{i}@@', f)
    x = json.loads(t)
    x['transparencia']['anadidaEl'] = anadida
    o2, d2 = x['oferta'], x['documentacion']
    antes, hoy = rent
    assert o2['rentabilidad']['mostrada'] == antes, (slug, o2['rentabilidad']['mostrada'])
    o2['rentabilidad']['mostrada'] = hoy
    refs = [r for r in d2['referencias'] if RENT.match(r['etiqueta'])]
    assert len(refs) == 1 and refs[0]['fechaDato'] in (VLISO, FECHA), (slug, refs)
    refs[0]['fechaDato'] = VLISO
    for m in [m for m in o2['metricas'] if RENT.match(m['etiqueta'])] + refs:
        assert m['valor'] == antes, (slug, m)
        m['valor'] = hoy
    o2, d2, t2 = redatar(o2), redatar(d2), redatar(x['transparencia'])
    t2['anadidaEl'] = anadida
    o2['vigenciaDias'] = vigencia_hasta()
    queda = json.dumps({'o': o2, 'd': d2, 't': {k: v for k, v in t2.items() if k != 'anadidaEl'}}, ensure_ascii=False)
    for f in FIJAS:
        queda = queda.replace(f, '')
    for vieja in {consulta, vl, iso(consulta), iso(vl)} - {VL, f'"{VLISO}"'}:
        assert vieja not in queda, (slug, 'queda una fecha antigua', vieja)
    if antes != hoy:
        assert antes not in queda, (slug, 'queda la rentabilidad anterior', antes)
    return {'slug': slug, 'oferta': o2, 'documentacion': d2, 'transparencia': t2, 'nota': nota}


A = '19/12/2026', '18/12/2026'
N = 'Valor liquidativo del 18/12 → 23/12/2026 ({}); rentabilidad a 30 días {}. Página de datos y API pública de Spiko; folleto leído en la web de Spiko (GECO, en mantenimiento).'
ACTUALIZACIONES = [
    refechar_spiko('spiko-smart-cash-dolar', *A, ('4,65 %', '4,65 %'), [('1,032447 $', '1,032833 $')], N.format('1,032833 $', 'sin cambios (4,65 %)')),
    refechar_spiko('spiko-smart-cash-euro', *A, ('2,84 %', '2,84 %'), [], N.format('1,020324 €, que la ficha no enseña', 'sin cambios (2,84 %)')),
    refechar_spiko('spiko-smart-cash-libra', *A, ('4,44 %', '4,44 %'), [('1,032383 £', '1,032773 £')], N.format('1,032773 £', 'sin cambios (4,44 %)')),
    refechar_spiko('spiko-smart-cash-franco-suizo', *A, ('0,24 %', '0,24 %'), [('1,000576 CHF', '1,000592 CHF')], N.format('1,000592 CHF', 'sin cambios (0,24 %)')),
    refechar_spiko('spiko-letras-del-tesoro-dolar', *A, ('3,91 %', '3,92 %'), [('1,10682 $', '1,107415 $')], N.format('1,107415 $', '3,91 % → 3,92 %')),
    refechar_spiko('spiko-letras-del-tesoro-libra', *A, ('4,04 %', '4,06 %'), [('1,0398 £', '1,040388 £'), ('9.164.205 GBP', '9.061.099 GBP')],
                   N.format('1,040388 £', '4,04 % → 4,06 %') + ' Patrimonio 9.164.205 → 9.061.099 GBP.'),
    refechar_spiko('spiko-letras-del-tesoro-euro', '20/12/2026', '20/12/2026', ('2,46 %', '2,49 %'), [('1,065473 €', '1,066012 €')],
                   'Valor liquidativo que Spiko fecha el 20/12 → 27/12/2026 (1,066012 €); rentabilidad a 30 días 2,46 % → 2,49 %. Página de datos y API pública de Spiko.',
                   VL=FES, VLISO=FECHA),
]

if __name__ == '__main__': comprobar_grupo(globals())
