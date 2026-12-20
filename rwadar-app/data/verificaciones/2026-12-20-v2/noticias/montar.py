"""Edición del 20/12/2026 (documento V2 consolidado del 20/12, bloque 1): no hay ningún anuncio original del sector fechado el 20/12
acreditado. Entra la verificación editorial de RWAdar del día (N01): un titular fechado el 20/12 atribuye a hoy la aprobación del fondo SAFO
de Spiko y Amundi como respaldo de USDe, que el comité de riesgos de Ethena aprobó el 18/11 (voto en su foro de gobernanza y resumen de
gobernanza publicado el 10/12, leídos hoy: fuentes/lecturas-noticias.json). Va en «hoy» y la primera; las demás siguen en «importante».
Sale la más antigua para quedar en 24. El pulso de mercado (N02) no entra como noticia: la web no tiene un espacio de notas de Mercado
separado del feed, y el documento pide no duplicarlo. Escribe rwadar-site/datos/noticias-v2.json y edicion.json.
  python3 rwadar-app/data/verificaciones/2026-12-20-v2/noticias/montar.py"""
import hashlib, json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..'))
CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
d = json.load(open(RUTA, encoding='utf-8'))
assert d['actualizadoEl'] in ('2026-12-19', '2026-12-20')
ID = 'ethena-spiko-safo-fecha-verificada-2026-12-20'

# Las pruebas, leídas hoy (copia con hora UTC, HTTP y SHA-256).
L = json.load(open(os.path.join(CICLO, 'fuentes', 'lecturas-noticias.json'), encoding='utf-8'))
def copia(k):
    l = L[k]; p = os.path.join(CICLO, l['archivo'])
    assert l['http'] == 200 and l['horaUtc'].startswith('2026-12-20') and hashlib.sha256(open(p, 'rb').read()).hexdigest() == l['sha256'], k
    return open(p, encoding='utf-8').read()
voto = json.loads(copia('ethena-voto-json'))
p2 = [p for p in voto['post_stream']['posts'] if p['post_number'] == 2][0]
assert p2['created_at'].startswith('2026-11-18') and 'approved' in p2['cooked']
res = copia('ethena-resumen-json')
assert 'On November 18th the Committee approved SAFO' in res and '$500M' in res and '$1B in 2027' in res
assert 'December 20' in copia('cointime-fecha')

N = {
 'id': ID, 'fecha': '2026-12-20', 'seccion': 'hoy', 'categoria': 'mercado', 'ambito': 'Mundo',
 'titulo': 'Ethena y Spiko: la aprobación no fue hoy',
 'resumen': 'Un titular que circula con fecha del 20/12 atribuye a hoy la aprobación del fondo tokenizado de Spiko y Amundi como respaldo de '
            'USDe. El acta del comité de riesgos de Ethena lo aprobó el 18/11, con techos de 500 millones de dólares para 2026 y 1.000 '
            'millones para 2027.',
 'porQueImporta': 'Un techo es un límite de asignación, no dinero ya invertido. Para valorar una stablecoin cuenta lo que tiene de verdad '
                  'en reserva, y una fecha mal puesta hace parecer nuevo lo que ya pasó.',
 'en': {
  'titulo': 'Ethena and Spiko: the approval wasn’t today',
  'resumen': 'A headline circulating with a 20/12 date says today Ethena approved the Spiko–Amundi tokenised fund as USDe backing. '
             'Its risk committee had already approved it on 18/11, with allocation caps of 500 million dollars for 2026 and 1 billion for 2027.',
  'porQueImporta': 'A cap is an allocation limit, not money already deployed. What matters in a stablecoin is what it actually holds, '
                   'and a wrong date makes old news look new.',
  'tituloInformativo': 'Ethena’s risk committee approved the Spiko–Amundi SAFO fund as eligible USDe backing on 18/11, not on 20/12',
 },
 'fuente': {'nombre': 'Foro de gobernanza de Ethena: voto del comité de riesgos del 18/11/2026', 'url': 'https://gov.ethenafoundation.com/t/proposal-safo-as-usde-backing-asset/860/2', 'tipo': 'empresa'},
 'consultadaEl': '2026-12-20',
 'tituloInformativo': 'El comité de riesgos de Ethena aprobó el 18/11, no el 20/12, el fondo SAFO de Spiko y Amundi como respaldo elegible de USDe',
 'imagen': 'mesa-analisis-carpetas-dia',
}
ns = [n for n in d['noticias'] if n['id'] != ID]
antes = [n['id'] for n in ns if n['seccion'] == 'hoy']
for n in ns: n['seccion'] = 'importante'
ns = sorted(ns, key=lambda n: n['fecha'], reverse=True)
sale = ns[23:]
ns = [N] + ns[:23]
assert len(ns) == 24 and len({n['imagen'] for n in ns}) == 24, 'foto repetida en la edición'
d['noticias'] = ns
d['actualizadoEl'] = '2026-12-20'
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
ed = {'fecha': '2026-12-20',
      'nota': 'Edición del 20/12/2026 con el documento V2 consolidado del día: no consta ningún anuncio original del sector fechado el 20/12. '
              'Entra la verificación editorial de RWAdar (la aprobación de SAFO por el comité de Ethena fue el 18/11, no hoy), en «hoy» y la primera. '
              'Sale la más antigua para seguir en 24.',
      'documento': 'RWAdar_2026-12-20_V2_Investigacion_Consolidada_Claude.md, bloque 1',
      'entra': [ID], 'sale': [n['id'] for n in sale], 'bajanAImportante': antes,
      'fuera': [{'id': 'pulso-mercado-2026-12-20', 'motivo': 'N02: el documento lo pide solo como nota de Mercado si hay un espacio aparte del feed; no lo hay. El dato sale en el gráfico con la foto diaria.'},
                {'id': 'sec-reg-nms', 'motivo': 'Adoptada el 18/12: no es de hoy.'},
                {'id': 'tether-reservas', 'motivo': 'Declaración del 19/12; la republicación del 20 no es la fuente.'},
                {'id': 'bnb-hkgx-circle-canton', 'motivo': 'Fechados el 18/12.'},
                {'id': 'cvm-pilotos-dlt', 'motivo': 'Original del 16/12.'},
                {'id': 'sse-indices-reit', 'motivo': 'Del 18/12 y son índices de REIT, no tokens.'},
                {'id': 'goodman-estudio', 'motivo': 'Estudio de un tercero sin hora comprobada; el documento no lo cuenta en el feed.'},
                {'id': 'telcoin-etf-coinbase-dws-hashport', 'motivo': 'Fechas anteriores o ya publicadas.'}]}
json.dump(ed, open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'edicion.json'), 'a').write('\n')
print('entra:', ID, '· sale:', [n['id'] for n in sale], '· bajan:', antes)
