"""Edición de noticias del 17/12/2026 (documento V2, N01–N03): 2 nuevas fechadas hoy en «hoy», la de OKX del 16/12
actualizada con las operaciones del 17/12 (sin duplicarla, como pide el documento) y las de ayer, a «importante».
Escribe rwadar-site/datos/noticias-v2.json, lecturas.json, nuevas.json y edicion.json."""
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..'))
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
FUENTES = json.load(open(os.path.join(AQUI, '../fuentes/lecturas-noticias.json'), encoding='utf-8'))
d = json.load(open(RUTA, encoding='utf-8'))
assert d['actualizadoEl'] == '2026-12-16'

N01 = {
 "id": "hitachi-datachain-privacidad-tokio", "fecha": "2026-12-17", "seccion": "hoy", "categoria": "mercado", "ambito": "Mundo",
 "titulo": "¿Quién ve tus pagos en cadena? Hitachi entra en el debate",
 "resumen": "Datachain anunció el 17/12 que Hitachi patrocinará el encuentro sobre seguridad y privacidad de las stablecoins y los depósitos en token que organiza con au Coincheck Digital Assets el 22/12 en Tokio, y que participará en su mesa redonda. Es gratis, con inscripción aprobada, para unas 200 personas.",
 "porQueImporta": "Es un patrocinio, no un producto, una norma ni un acuerdo: el encuentro ya estaba anunciado. Hablarán la agencia financiera de Japón, bancos como SMBC y empresas como Progmat y JPYC de cómo usar dinero en cadena sin exponer datos.",
 "en": {
  "titulo": "Who sees your on-chain payments? Hitachi joins the debate",
  "resumen": "Datachain announced on 17/12 that Hitachi will sponsor the summit on security and privacy for stablecoins and tokenised deposits that it is co-hosting with au Coincheck Digital Assets on 22/12 in Tokyo, and will join its panel. Admission is free, with approved registration, for about 200 people.",
  "porQueImporta": "This is a sponsorship, not a product, a rule or a deal: the summit had already been announced. Japan’s financial regulator, banks such as SMBC and firms such as Progmat and JPYC will discuss using on-chain money without exposing data.",
  "tituloInformativo": "Datachain announces on 17/12 that Hitachi will sponsor the Japan Onchain Security & Privacy Summit on 22/12 in Tokyo"
 },
 "fuente": {"nombre": "Datachain, anuncio del 17/12/2026", "url": "https://www.datachain.jp/news/japan-onchain-security-privacy-summit-2026-hitachi-sponsor", "tipo": "empresa"},
 "consultadaEl": "2026-12-17",
 "tituloInformativo": "Datachain anuncia el 17/12 que Hitachi patrocinará la Japan Onchain Security & Privacy Summit del 22/12 en Tokio",
 "imagen": "tokio-torres-oficinas"
}
N02 = {
 "id": "kcci-corea-stablecoins-reservas-2026-12-17", "fecha": "2026-12-17", "seccion": "hoy", "categoria": "regulacion", "ambito": "Mundo",
 "titulo": "Cámara coreana: reservas de stablecoins, aparte del emisor",
 "resumen": "La Cámara de Comercio e Industria de Corea publicó el 17/12 un informe que compara las normas de EE. UU., la UE, Japón, Hong Kong, Singapur y el Reino Unido. Propone que el emisor de una stablecoin tenga activos líquidos por lo emitido o más, guarde las reservas aparte, devuelva su valor nominal y no pague intereses.",
 "porQueImporta": "Es una propuesta de la Cámara para el debate de la ley coreana, no una norma aprobada ni una decisión del supervisor. También pide abrir por etapas los ETF de criptoactivos al contado y permitir las emisiones de tokens (ICO) con folleto.",
 "en": {
  "titulo": "Korean chamber wants stablecoin reserves kept apart",
  "resumen": "The Korea Chamber of Commerce and Industry published a report on 17/12 comparing the rules of the US, the EU, Japan, Hong Kong, Singapore and the UK. It proposes that stablecoin issuers hold liquid assets worth at least what they issue, keep reserves separate, redeem at face value and pay no interest.",
  "porQueImporta": "It is the Chamber’s proposal for the debate on Korea’s law, not an approved rule or a supervisor’s decision. It also calls for phasing in spot crypto ETFs and allowing token offerings (ICOs) with a disclosure document.",
  "tituloInformativo": "The Korea Chamber of Commerce and Industry publishes on 17/12 a report comparing digital-asset rules in six markets"
 },
 "fuente": {"nombre": "Cámara de Comercio e Industria de Corea, informe del 17/12/2026 (red de cámaras)", "url": "https://yongincci.korcham.net/front/boardlink/boardlinkContentsView.do?boardId=13&contId=20120946534&menuId=5104", "tipo": "organismo"},
 "consultadaEl": "2026-12-17",
 "tituloInformativo": "La Cámara de Comercio e Industria de Corea publica el 17/12 un informe que compara las normas de criptoactivos de seis mercados",
 "imagen": "seul-oficinas-dia"
}
OKX = {
 "titulo": "Bilibili ya se negocia en token en OKX: no eres accionista",
 "resumen": "Actualizado el 17/12: el registro público de OKX ya muestra operaciones de ese día con xKUAISHOU, xBILI y xCRML (Critical Metals) contra USDT. xMEITUAN, xDIS, xDJT e xILMN siguen programados para el 18/12. OKX publicó el calendario el 16/12; se apoyan en xStocks, de Payward.",
 "en": {
  "titulo": "Bilibili now trades as a token on OKX, but not as a share",
  "resumen": "Updated 17/12: OKX’s public trade record already shows trades that day in xKUAISHOU, xBILI and xCRML (Critical Metals) against USDT. xMEITUAN, xDIS, xDJT and xILMN remain scheduled for 18/12. OKX published the calendar on 16/12; they are powered by Payward’s xStocks.",
  "tituloInformativo": "OKX records trades on 17/12 in xKUAISHOU, xBILI and xCRML; four more are scheduled for 18/12"
 },
 "fuente": {"nombre": "OKX, aviso del 16/12/2026 y operaciones del 17/12/2026", "url": "https://www.okx.com/help/okx-to-list-unified-tokenized-stocks-xkuaishou-xbili-and-more-for-spot-trading", "tipo": "empresa"},
 "consultadaEl": "2026-12-17",
 "tituloInformativo": "OKX registra el 17/12 operaciones con xKUAISHOU, xBILI y xCRML; otros cuatro, programados para el 18/12"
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
okx = next(n for n in lista if n['id'] == ID_OKX); lista.remove(okx)
lista = [N01, N02, okx] + sorted(lista, key=lambda n: n['fecha'], reverse=True)   # «importante», de la más nueva a la más antigua
fuera_por_tope = [n['id'] for n in lista[24:]]
lista = lista[:24]
imgs = [n['imagen'] for n in lista]; assert len(imgs) == len(set(imgs)), 'foto repetida'
d['noticias'] = lista; d['actualizadoEl'] = '2026-12-17'
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')

claves = {'hitachi-datachain-privacidad-tokio': ['n-datachain', 'n-prtimes', 'n-datachain-programa'],
          'kcci-corea-stablecoins-reservas-2026-12-17': ['n-kcci'],
          ID_OKX: ['okx-aviso', 'okx-trades-xkuaishou', 'okx-trades-xbili', 'okx-trades-xcrml', 'okx-uts']}
lect = {k: {**FUENTES[k], 'archivo': f'(fuera de Git) fuentes/{k}.txt'} for v in claves.values() for k in v}
json.dump(lect, open(os.path.join(AQUI, 'lecturas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump([N01, N02, okx], open(os.path.join(AQUI, 'nuevas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ed = {"fecha": "2026-12-17",
 "nota": "Edición del 17/12/2026 con el documento V2 del día (N01–N03): 24 noticias. En «hoy», las 2 nuevas fechadas hoy por su fuente (Datachain/Hitachi y la Cámara de Comercio de Corea) y la de OKX del 16/12, actualizada con las operaciones del 17/12 y con su fecha original, como pide el documento. Las demás bajan a «importante»; salen por el tope de 24 las 2 más antiguas. Lecturas con el lector del proyecto (petición normal, sin eludir bloqueos); las copias no van a Git.",
 "documento": "RWAdar_2026-12-17_V2_INVESTIGACION_CONSOLIDADA_CLAUDE.md, noticias N01–N03",
 "fuera": [{"id": "agenda", "motivo": "SEC/Federal Register, Banco de Inglaterra y BCE: el documento los da como agenda sin decisión confirmada; no se presentan como hechos."},
           {"id": "tope", "motivo": "Por el tope de 24 salen de la edición: " + ', '.join(fuera_por_tope) + '.'}],
 "noticias": [{"id": n['id'], "fechaFuente": n['fecha'], "seccion": n['seccion'], "imagen": n['imagen'], "fuente": n['fuente']['url'],
               "lecturas": [{"clave": k, "url": lect[k]['url'], "http": lect[k]['http'], "horaUtc": lect[k]['horaUtc'], "sha256Lectura": lect[k]['sha256']} for k in claves[n['id']]]}
              for n in [N01, N02, okx]]}
json.dump(ed, open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for n in lista[:4]: print(n['seccion'], n['fecha'], len(n['titulo']), n['titulo'])
print('fuera por el tope:', fuera_por_tope)
