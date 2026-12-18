"""Edición de noticias del 18/12/2026 (documento V2, N01–N03): la del Banco de Japón (fechada hoy) y la de KuCoin Global (norma del
17/12 que se aplica desde hoy) en «hoy»; la de OKX del 16/12, actualizada con las operaciones del 18/12 de las otras cuatro
referencias (sin duplicarla, como pide el documento); las demás, a «importante».
Escribe rwadar-site/datos/noticias-v2.json, lecturas.json, nuevas.json y edicion.json."""
import json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..'))
CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
FUENTES = {}
for n in ('lecturas-noticias.json', 'lecturas-noticias-datos.json', 'lecturas-plataformas.json'):
    FUENTES.update(json.load(open(os.path.join(CICLO, 'fuentes', n), encoding='utf-8')))
plano = lambda t: re.sub(r'\s+', ' ', t)


def dice(k, *lits):
    t = plano(open(os.path.join(CICLO, FUENTES[k]['archivo']), encoding='utf-8').read())
    for x in lits:
        assert plano(x) in t, (k, x)


dice('boj-decision', 'December 18, 2026', 'by a 7-2 majority vote', 'remain at around 1.5 percent', 'effective from December 21, 2026')
dice('boj-previa', 'October 30, 2026', 'remain at around 1.25 percent')
dice('kucoin-respuesta', '17/12/2026', 'prohibición de transacciones con KuCoin Global (Peken Global Limited)', 'no una congelación de activos',
     'incluidos depósitos y retiros', 'KuCoin EU Exchange GmbH (Austria), son entidades legales independientes y no están incluidas en las sanciones',
     'Tribunal de Justicia de la Unión Europea')
dice('kucoin-reglamento-celex', 'KuCoin (Peken Global Limited) 18 December 2026')
dice('okx-calendario', 'xMEITUAN/USDT', 'xDIS/USDT', 'xDJT/USDT', 'xILMN/USDT', "Payward's tokenized equity framework")
for s in ('XMEITUAN', 'XDIS', 'XDJT', 'XILMN'):
    tr = json.load(open(os.path.join(CICLO, FUENTES[f'okx-trades-{s}']['archivo']), encoding='utf-8'))['data']
    assert tr and all(x['instId'] == f'{s}-USDT' for x in tr), s
    # Operaciones del 18/12 (UTC): 1797552000000 ms = 18/12/2026 00:00 UTC.
    assert all(1797552000000 <= int(x['ts']) < 1797638400000 for x in tr), s

d = json.load(open(RUTA, encoding='utf-8'))
assert d['actualizadoEl'] == '2026-12-17'

N01 = {
 "id": "boj-tipos-150-diciembre-2026", "fecha": "2026-12-18", "seccion": "hoy", "categoria": "mercado", "ambito": "Mundo",
 "titulo": "Japón sube tipos al 1,5 %: más listón para fondos en yenes",
 "resumen": "El Banco de Japón decidió el 18/12, por siete votos a dos, que el tipo a un día se sitúe en torno al 1,5 %, desde el 1,25 % que fijó el 30/10. La nueva pauta se aplica desde el 21/12, y lo que paga por los saldos de los bancos en su cuenta también pasa al 1,5 %.",
 "porQueImporta": "Para quien compara activos tokenizados en yenes, cambia el tipo de referencia con el que medir lo que pagan. No cambia por sí solo el reparto ni el valor de ningún token concreto.",
 "en": {
  "titulo": "Japan raises rates to 1.5%: the bar for yen funds goes up",
  "resumen": "The Bank of Japan decided on 18/12, by a 7–2 vote, to guide the overnight rate to around 1.5%, from the 1.25% it set on 30/10. The new guideline applies from 21/12, and the rate it pays on banks’ current account balances also moves to 1.5%.",
  "porQueImporta": "For anyone comparing yen-denominated tokenised assets, the benchmark rate they are measured against changes. It does not by itself change the payout or value of any specific token.",
  "tituloInformativo": "The Bank of Japan raises its overnight rate guideline from around 1.25% to around 1.5%, effective 21/12"
 },
 "fuente": {"nombre": "Banco de Japón, decisión del 18/12/2026", "url": FUENTES['boj-decision']['url'], "tipo": "organismo"},
 "consultadaEl": "2026-12-18",
 "tituloInformativo": "El Banco de Japón sube su pauta para el tipo a un día de en torno al 1,25 % a en torno al 1,5 %, desde el 21/12",
 "imagen": "tokio-banco-central-piedra"
}
N02 = {
 "id": "kucoin-global-ue-transacciones-18-diciembre", "fecha": "2026-12-17", "seccion": "hoy", "categoria": "regulacion", "ambito": "UE",
 "titulo": "La UE veta KuCoin Global desde el 18/12: ¿quién te atiende?",
 "resumen": "Las sanciones contra Rusia que la UE aprobó el 17/12 prohíben, desde el 18/12, las transacciones con KuCoin Global (Peken Global Limited), también depósitos y retiradas. KuCoin dice que no es una congelación de activos y que lo recurrirá ante el Tribunal de Justicia de la UE.",
 "porQueImporta": "La marca no dice qué sociedad te atiende: según KuCoin, KuCoin EU Exchange GmbH (Austria) es otra entidad y no está en las sanciones. No damos indicaciones sobre retiradas: la norma prevé excepciones acotadas.",
 "en": {
  "titulo": "EU bans KuCoin Global from 18/12: which company serves you?",
  "resumen": "The sanctions against Russia adopted by the EU on 17/12 ban, from 18/12, transactions with KuCoin Global (Peken Global Limited), including deposits and withdrawals. KuCoin says it is not an asset freeze and that it will challenge it before the EU Court of Justice.",
  "porQueImporta": "The brand does not tell you which company serves you: according to KuCoin, KuCoin EU Exchange GmbH (Austria) is a separate entity and is not covered by the sanctions. We give no guidance on withdrawals: the rule has narrow exceptions.",
  "tituloInformativo": "Regulation (EU) 2026/2846 bans transactions with KuCoin Global (Peken Global Limited) from 18/12"
 },
 "fuente": {"nombre": "KuCoin, declaración del 17/12/2026 sobre el Reglamento (UE) 2026/2846", "url": FUENTES['kucoin-respuesta']['url'], "tipo": "empresa"},
 "consultadaEl": "2026-12-18",
 "tituloInformativo": "El Reglamento (UE) 2026/2846 prohíbe desde el 18/12 las transacciones con KuCoin Global (Peken Global Limited)",
 "imagen": "real-comision-europea-berlaymont"
}
OKX = {
 "titulo": "Disney ya se negocia en token en OKX: no te hace accionista",
 "resumen": "Actualizado el 18/12: ya hay operaciones de las siete referencias del calendario de OKX. A Kuaishou, Bilibili y Critical Metals, que empezaron el 17/12, se sumaron el 18/12 Meituan, Disney, Trump Media e Illumina, contra USDT. OKX publicó el calendario el 16/12; se apoyan en xStocks, de Payward.",
 "en": {
  "titulo": "Disney now trades as a token on OKX, but not as a share",
  "resumen": "Updated 18/12: all seven references in OKX’s schedule have now traded. Kuaishou, Bilibili and Critical Metals, which started on 17/12, were joined on 18/12 by Meituan, Disney, Trump Media and Illumina, against USDT. OKX published the schedule on 16/12; they are powered by Payward’s xStocks.",
  "tituloInformativo": "OKX records trades on 18/12 in xMEITUAN, xDIS, xDJT and xILMN: all seven references have now traded"
 },
 "fuente": {"nombre": "OKX, aviso del 16/12/2026 y operaciones del 17 y el 18/12/2026", "url": FUENTES['okx-calendario']['url'], "tipo": "empresa"},
 "consultadaEl": "2026-12-18",
 "tituloInformativo": "OKX registra el 18/12 operaciones con xMEITUAN, xDIS, xDJT e xILMN: ya han negociado las siete referencias"
}
ID_OKX = 'okx-siete-unified-tokenized-stocks-calendario'
lista = []
for n in d['noticias']:
    if n['id'] == ID_OKX:
        for k, v in OKX.items():
            if k == 'en': n['en'].update(v)
            else: n[k] = v
        n['seccion'] = 'hoy'
    else:
        n['seccion'] = 'importante'
    lista.append(n)
assert not any(n['id'] in (N01['id'], N02['id']) for n in lista)
okx = next(n for n in lista if n['id'] == ID_OKX); lista.remove(okx)
lista = [N01, N02, okx] + sorted(lista, key=lambda n: n['fecha'], reverse=True)   # «importante», de la más nueva a la más antigua
fuera_por_tope = [n['id'] for n in lista[24:]]
lista = lista[:24]
imgs = [n['imagen'] for n in lista]; assert len(imgs) == len(set(imgs)), 'foto repetida'
for n in (N01, N02, okx):
    assert len(n['titulo']) <= 60 and len(n['en']['titulo']) <= 70, n['titulo']
    for x in (n, n['en']):   # topes de la app (motor-app): resumen 320, porQueImporta 240
        assert len(x['resumen']) <= 320 and len(x['porQueImporta']) <= 240, n['id']
d['noticias'] = lista; d['actualizadoEl'] = '2026-12-18'
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')

claves = {N01['id']: ['boj-decision', 'boj-previa'],
          N02['id']: ['kucoin-respuesta', 'kucoin-reglamento-celex'],
          ID_OKX: ['okx-calendario', 'okx-terminos', 'okx-trades-XMEITUAN', 'okx-trades-XDIS', 'okx-trades-XDJT', 'okx-trades-XILMN']}
lect = {k: {**FUENTES[k], 'archivo': f'(fuera de Git) {FUENTES[k]["archivo"]}'} for v in claves.values() for k in v}
json.dump(lect, open(os.path.join(AQUI, 'lecturas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump([N01, N02, okx], open(os.path.join(AQUI, 'nuevas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ed = {"fecha": "2026-12-18",
 "nota": "Edición del 18/12/2026 con el documento V2 del día (N01–N03): 24 noticias. En «hoy», la del Banco de Japón (fechada hoy), la de KuCoin Global (norma del 17/12, con su fecha, que se aplica desde hoy) y la de OKX del 16/12, actualizada con las operaciones del 18/12 y con su fecha original, como pide el documento. Las demás bajan a «importante»; salen por el tope de 24 las más antiguas. Lecturas con el lector del proyecto (petición normal, sin eludir bloqueos); las copias no van a Git. EUR-Lex respondió 202 con el texto completo del reglamento (se cita como apoyo de la fecha del 18/12; la fuente de la noticia es la declaración de KuCoin, leída con 200).",
 "documento": "RWAdar_2026-12-18_V2_Investigacion_Consolidada_Claude.md, noticias N01–N03 y A01",
 "fuera": [{"id": "a01-nueva-zelanda-consulta-stablecoins-nzd", "motivo": "El documento la deja para una Agenda que la web no tiene y la página de la FMA respondió 403 (no se elude): no entra como noticia."},
           {"id": "kucoin-fma-austria", "motivo": "La orden de la FMA de Austria a KuCoin EU Exchange GmbH respondió 403 (no se elude): la noticia no la cuenta."},
           {"id": "hechos-del-17", "motivo": "xPO de Payward, U.S. Bank con USDC, tZERO y FOBXX, la propuesta de la SEC, FAAST de Figure y Agora, las cifras de la SFC y la tanda de Coinbase en ADGM: el documento los da como contexto del 17, no como noticias del 18 (xPO entra en el radar de Kraken; FOBXX, como oferta)."},
           {"id": "tope", "motivo": "Por el tope de 24 salen de la edición: " + (', '.join(fuera_por_tope) or 'ninguna') + '.'}],
 "noticias": [{"id": n['id'], "fechaFuente": n['fecha'], "seccion": n['seccion'], "imagen": n['imagen'], "fuente": n['fuente']['url'],
               "lecturas": [{"clave": k, "url": lect[k]['url'], "http": lect[k]['http'], "horaUtc": lect[k]['horaUtc'], "sha256Lectura": lect[k]['sha256']} for k in claves[n['id']]]}
              for n in [N01, N02, okx]]}
json.dump(ed, open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for n in lista[:4]: print(n['seccion'], n['fecha'], len(n['titulo']), n['titulo'])
print('fuera por el tope:', fuera_por_tope)
