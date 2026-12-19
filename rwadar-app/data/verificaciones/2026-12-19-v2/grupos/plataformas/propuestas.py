# Ciclo 2026-12-19 · plataforma nueva del documento verificado del 19/12 (P01): TAS Digital Settlement Hub (TAS S.p.A., Italia),
# infraestructura institucional de liquidación (propuestas.json, lo lee montar-altas.py). Cada patrón de comprobación es un literal de
# la copia de hoy (fuentes/, con su SHA-256 en fuentes/lecturas-*.json). Fecha de alta editorial 19/12/2026: no es fecha de lanzamiento.
#   python3 rwadar-app/data/verificaciones/2026-12-19-v2/grupos/plataformas/propuestas.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); CICLO = os.path.normpath(os.path.join(AQUI, '..', '..'))
FECHA = '2026-12-19'
L = {}
for p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json'))):
    L.update(json.load(open(p, encoding='utf-8')))
plano = lambda s: re.sub(r'[\s\u00a0\u202f]+', ' ', s)
copia = lambda fid: plano(open(os.path.join(CICLO, L[fid]['archivo']), encoding='utf-8').read())


def pats(fid, *lits):
    t = copia(fid)
    for x in lits:
        assert plano(x) in t, (fid, x)
    return [re.escape(plano(x)) for x in lits]


def fuente(fid, tipo, titulo, fid_radar=None):
    l = L[fid]; assert l['http'] == 200 and l['horaUtc'].startswith(FECHA), fid
    return {'id': fid_radar or fid, 'tipo': tipo, 'titulo': titulo, 'url': l['url'], 'primaria': True, 'consultadaEl': FECHA}


B = lambda estado, detalle, fuentes: {'estado': estado, 'detalle': detalle, 'fuentes': fuentes}
A = lambda codigo, detalle, fuentes: {'codigo': codigo, 'detalle': detalle, 'fuentes': fuentes}


def alta(slug, nombre, publica, aval_en, nota_en, fuentes, comprobaciones, eo, lr, ac, al, compartidas=()):
    """Cada texto del radar llega como (bloque, inglés). `compartidas`: fuentes que ya declara otra plataforma hoy."""
    en = {x['detalle']: e for x, e in [eo, lr, ac, *al]}
    return {'slug': slug, 'nombre': nombre, 'publica': publica, 'avalEn': aval_en, 'notaEn': nota_en, 'fuentes': fuentes, 'comprobaciones': comprobaciones,
            'fuentesCompartidas': list(compartidas),
            'radar': {'estadoOperativo': eo[0], 'licenciaRegistro': lr[0], 'acceso': ac[0], 'alertasCriticas': [x for x, _ in al]}, 'textosEn': en}




# ------------------------------------------------------------------ TAS Digital Settlement Hub (Italia)
TW, TP, TC = 'tas-cdp', 'tas-cdp-pr', 'cdp-bono-digital'
T_HUB = ('announces that, through its Digital Settlement Hub, it provided connectivity between the systems of Cassa Depositi e Prestiti (CDP) and Pontes, '
         'the Eurosystem solution for settling transactions in tokenised assets in central bank money.')
T_BONO = 'The bond, issued on 9 December on the Polygon blockchain via the platform of partner BlockInvest, was fully subscribed by Banca MPS, BPER Banca and Intesa Sanpaolo.'
T_CIRC = 'On 10 December Banca Sella Holding purchased a portion from the other institutions.'
T_FECHA = 'Milan, 18 December 2026'
C_BONO = 'The bond was fully subscribed by Banca MPS , BPER Banca and Intesa Sanpaolo .'
C_VALOR = 'Nominal Value: 100 million euro'
C_CADENA = 'Blockchain: Polygon'
TAS = alta(
    'tas-digital-settlement-hub', 'TAS Digital Settlement Hub',
    {'categoria_slug': 'infraestructura', 'region_slug': 'union-europea', 'actor': 'Infraestructura', 'acceso': 'Institucional', 'ticket': 'No aplica',
     'cadenas': 'Polygon (caso CDP)', 'web': L[TW]['url'],
     'aval': 'TAS S.p.A. (Italia) es un proveedor de software de pagos y mercados financieros. No se presenta como intermediario, emisor ni distribuidor de valores: es un proveedor tecnológico, no un servicio de inversión supervisado.',
     'nota': 'Infraestructura de TAS para que entidades financieras conecten sus sistemas de liquidación con infraestructuras como Pontes. TAS dio conectividad a Cassa Depositi e Prestiti en una emisión digital de 100 millones de euros ya colocada. No vende ese bono ni abre una vía para invertir.'},
    'TAS S.p.A. (Italy) is a software provider for payments and financial markets. It does not present itself as an intermediary, issuer or distributor of securities: it is a technology provider, not a supervised investment service.',
    'TAS infrastructure connects financial institutions’ settlement systems to networks such as Pontes. It provided connectivity to Cassa Depositi e Prestiti for a fully placed EUR 100 million digital bond. It is not a bond issuer, distributor or retail venue.',
    [fuente(TW, 'empresa', 'TAS · Conecta a CDP con Pontes para el primer bono verde digital de Italia (18/12/2026)'),
     fuente(TP, 'empresa', 'TAS · Comunicado sobre la operación de CDP y BlockInvest (18/12/2026)'),
     fuente(TC, 'empresa', 'CDP · Primer bono verde digital de Italia, 100 millones de euros (10/12/2026)')],
    {TW: pats(TW, T_HUB, T_FECHA), TP: pats(TP, 'CDP–Pontes connectivity: TAS Digital Settlement Hub', 'Settlement: Central bank money via Pontes'),
     TC: pats(TC, C_VALOR, C_CADENA, 'Settlement Date: 9 December 2026 (T+0)')},
    (B('observada', 'TAS contó el 18/12/2026 que su Digital Settlement Hub conectó los sistemas de Cassa Depositi e Prestiti con Pontes, la plataforma del Eurosistema, para liquidar en dinero de banco central su bono verde digital de 100 millones de euros, emitido el 09/12 en Polygon y suscrito entero por tres bancos.', [TW, TP, TC]),
     'On 18/12/2026 TAS said its Digital Settlement Hub connected the systems of Cassa Depositi e Prestiti to Pontes, the Eurosystem platform, to settle in central bank money its EUR 100 million digital green bond, issued on 09/12 on Polygon and fully subscribed by three banks.'),
    (B('no_aplica_plataforma', 'Es un proveedor tecnológico: en las páginas leídas no se presenta como intermediario, emisor, operador de Pontes ni distribuidor, y RWAdar no lo ha catalogado como entidad supervisada de servicios de inversión.', [TW, TP]),
     'It is a technology provider: in the pages we read it does not present itself as an intermediary, issuer, Pontes operator or distributor, and RWAdar has not catalogued it as a supervised investment firm.'),
    (B('no_aplica_plataforma', 'Es un servicio para entidades financieras. El bono de CDP ya está colocado entre bancos y la transmisión del 10/12 fue entre instituciones: no hay una vía para que un particular invierta.', [TP, TC]),
     'It is a service for financial institutions. The CDP bond is already placed with banks and the 10/12 transfer was between institutions: there is no way for an individual to invest.'),
    [(A('infraestructura_b2b', 'Es software de liquidación para entidades financieras, no una plataforma para invertir: no vende el bono de CDP ni ningún otro.', [TW, TP]),
      'It is settlement software for financial institutions, not an investment platform: it does not sell the CDP bond or any other.'),
     (A('proveedor_no_emisor', 'TAS no es el emisor del bono (CDP), ni quien lo tokenizó (BlockInvest), ni el operador de Pontes. Que el caso usara Polygon no implica que todos sus servicios usen esa red.', [TP, TC]),
      'TAS is not the bond issuer (CDP), the tokenisation platform (BlockInvest) or the operator of Pontes. That this case used Polygon does not mean all its services use that network.')])

ALTAS = [TAS]
json.dump({'fecha': FECHA, 'altas': ALTAS}, open(os.path.join(AQUI, 'propuestas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for a in ALTAS:
    for k in ('aval', 'nota'):
        print(a['slug'], k, len(a['publica'][k]))
print(f'propuestas.json: {len(ALTAS)} altas')
