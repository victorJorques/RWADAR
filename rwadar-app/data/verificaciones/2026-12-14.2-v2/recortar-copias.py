# Entrega 2026-12-14.2 · quita de las copias de las fuentes que van a Git los nombres de personas (y los correos con nombre de
# pila), como la 2026-12-12. No guarda ningún nombre: recorta la línea que va justo antes de un cargo, o por lo que va antes y
# después. Recalcula el SHA-256 de la copia y conserva el de la lectura (sha256Lectura). Repetible.
#   python3 rwadar-app/data/verificaciones/2026-12-14.2-v2/recortar-copias.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
M = '[nombre recortado]'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
CARGO = (r'(?:VORSTAND[^\n]*|Vorstand Miller AG|Geschäftsführerin|Oberförster|Verkaufsleiter|Chief \w+ Officer|Regulatory Advisor|CEO of Uniquecreo Group|'
         r'Co-Founder & C\wO|Legal Advisor|CTO|Web3 Strategy & Partnership Director|Assistant Operation Manager|System Analyst|Bitget CEO|'
         r'Head of Legal & Compliance|Head of Strategic Initiatives and Partnerships|Head of Sales Operations)')


def antes_del_cargo(t):
    """La línea con texto que va justo antes de cada cargo (con líneas en blanco entre medias) pasa a ser «[nombre recortado]»."""
    return re.sub(r'(?m)^(?!\[nombre recortado\]$)([^\n]+)\n((?:[ \t]*\n)*)(' + CARGO + r')[ \t]*$', M + r'\n\2\3', t)


CORREO = lambda dom: (r'\b(?!(?:info|hello|contact|support|privacy|legal|press|media|office|investors|hi|kyc|comercio|miller)@)[\w.+-]+@' + re.escape(dom), M + '@' + dom)
REGLAS = {
 'grupos/plataformas/fuentes/bluprynt-pr.txt': [(r'said [^,\n]+, founder and CEO of Bluprynt', 'said ' + M + ', founder and CEO of Bluprynt'), CORREO('bluprynt.com')],
 'grupos/plataformas/fuentes/broadridge-dlx.txt': [(r'said [^,\n]+, Global Head of Digital Innovation', 'said ' + M + ', Global Head of Digital Innovation')],
 'grupos/plataformas/fuentes/clear-street-nyse.txt': [(r'(?m)^[^,\n]+(, Chief Executive Officer and Co-Founder of Clear Street, said)', M + r'\1'),
                                                      (r'(?m)^[^,\n]+(, Head of Data & Digital Asset Products, NYSE)', M + r'\1')],
 'grupos/plataformas/fuentes/kryptofanten-web.txt': [],
 'grupos/plataformas/fuentes/landhive-web.txt': [(r'(?m)^[^,\n]+(, CEO, Ktesius Projects, UK)$', M + r'\1')],
 'grupos/plataformas/fuentes/nexis-web.txt': [],
 'grupos/plataformas/fuentes/ownitnow-web.txt': [],
 'grupos/plataformas/fuentes/realtyx-web.txt': [],
 'grupos/plataformas/fuentes/settlemint-cma.txt': [(r'said [^,\n]+, Regional Director, CMA', 'said ' + M + ', Regional Director, CMA'),
                                                   (r'said [^,\n]+, Chief Executive Officer, SettleMint', 'said ' + M + ', Chief Executive Officer, SettleMint'),
                                                   CORREO('cma.se'), CORREO('lunapr.io')],
 'grupos/plataformas/fuentes/settlemint-web.txt': [(r'CTO and Co-Founder, [^,\n]+, walks', 'CTO and Co-Founder, ' + M + ', walks'), (r'\bRoderik covers', M + ' covers')],
 'grupos/plataformas/fuentes/espetopia-tokens.txt': [(r'which features [^.\n]+\.', 'which features ' + M + '.'),
                                                     (r'(?m)^(CW40 is an investment token[^\n]*?interests in )[^\n]*?(will be held)', r'\1' + M + r' \2'),
                                                     (r'concert - [^\n]+? which is held', 'concert - ' + M + ' which is held')],
 'grupos/plataformas/fuentes/miller-web.txt': [(r'(?m)^(?!\[nombre recortado\]$)[^\n|]+( \| Seit 16 Jahren bei Felber Forestal)', M + r'\1'),
                                               (r'informiert Sie [^\n]+? kompakt', 'informiert Sie ' + M + ' kompakt')],
 'grupos/plataformas/fuentes/miller-proyecto.txt': [(r'informiert Sie [^\n]+? kompakt', 'informiert Sie ' + M + ' kompakt')],
 'fuentes/radar-reality-web.txt': [],
 'fuentes/radar-chinaamc-fondo-usd.txt': [],
 'fuentes/radar-plume-web.txt': [(r'”[^”“\n]{2,60}?(Partner and Head of Digital Assets at Apollo)', '”' + M + r' \1')],
 'fuentes/radar-kucoin-anuncio-xstocks.txt': [(r'Conoce a [^\n]+? y Experimenta Tomorrowland', 'Conoce a [nombre retirado] y Experimenta Tomorrowland')],
}
# Las copias de Miller que cita la oferta (fuentes/) son las mismas que las de la plataforma: se recortan igual.
REGLAS['fuentes/miller-web.txt'] = REGLAS['grupos/plataformas/fuentes/miller-web.txt']
REGLAS['fuentes/miller-proyecto.txt'] = REGLAS['grupos/plataformas/fuentes/miller-proyecto.txt']
REGLAS['fuentes/own1-web.txt'] = []
LECT = {'grupos/plataformas/fuentes': 'grupos/plataformas/fuentes/lecturas-2026-12-14.json'}
for rel, reglas in REGLAS.items():
    p = os.path.join(AQUI, rel)
    if not os.path.exists(p): continue
    t0 = t = open(p, encoding='utf-8').read()
    t = antes_del_cargo(t)
    for pat, por in reglas:
        t = re.sub(pat, por, t)
    if t != t0:
        open(p, 'w', encoding='utf-8').write(t)
# Apunta el SHA-256 nuevo de cada copia en su fichero de lecturas (conserva el de la lectura).
for lf in ['grupos/plataformas/fuentes/lecturas-2026-12-14.json'] + [os.path.join('fuentes', n) for n in os.listdir(os.path.join(AQUI, 'fuentes')) if n.startswith('lecturas-') and n.endswith('.json')]:
    rl = os.path.join(AQUI, lf)
    L = json.load(open(rl, encoding='utf-8'))
    base = os.path.dirname(os.path.dirname(rl)) if lf.startswith('grupos') else AQUI
    for v in L.values():
        if not v.get('archivo'): continue
        p = os.path.join(base, v['archivo'])
        if os.path.exists(p) and sha(p) != v['sha256']:
            v.setdefault('sha256Lectura', v['sha256']); v['sha256'] = sha(p)
    json.dump(L, open(rl, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(rl, 'a').write('\n')
print('copias recortadas')
