# Entrega 2026-12-12.4 · escribe cambios-radar.json: los cuatro textos del radar de Etherfuse, que contradecían a sus cinco
# fichas publicadas hoy (decían que no identifica a la sociedad emisora y que no atiende a particulares), con la fuente nueva
# que los respalda (sus preguntas legales, leídas hoy) y las lecturas a mano de las 13 fuentes que la captura de la tarde no
# confirma (12 son las de la mañana, entrega 2026-12-12; la lista del OCC, leída esta tarde).
#   python3 rwadar-app/data/verificaciones/2026-12-12.4-v2/cambios-radar.py
import hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
sha = lambda p: hashlib.sha256(open(os.path.join(AQUI, p), 'rb').read()).hexdigest()
MAN = json.load(open(os.path.join(AQUI, 'verificaciones-manuales.json'), encoding='utf-8'))
LECT = json.load(open(os.path.join(AQUI, 'fuentes/lecturas-radar-2026-12-12.json'), encoding='utf-8'))
for k, v in MAN.items():
    assert sha(v['lectura']['archivo']) == v['lectura']['sha256'], k
LEG = LECT['etherfuse-legal']
COPIA = re.sub(r'\s+', ' ', open(os.path.join(AQUI, LEG['archivo']), encoding='utf-8').read())
COMPROBACIONES = ['Etherfuse Mx, S\\.A\\. de C\\.V\\.', 'Resolution P090/2024', 'does not require authorization, registration or concession',
                  'upon payment made by the customer through USDC', 'private and direct invitation',
                  'Etherfuse services are not available to individuals in the following countries', 'Russian Federation; Somalia; South Sudan; Sudan; Syrian Arab Republic; United States; Venezuela; Yemen',
                  'you will be only able to generate a profile on the platform in the event that the Company successfully verifies the data']
for p in COMPROBACIONES:
    assert re.search(p, COPIA, re.I), p
# Los 23 países que excluye para particulares, contados en la copia.
lista = COPIA.split('not available to individuals in the following countries:')[1].split('Business (institutional)')[0]
assert len([x for x in lista.split(';') if x.strip()]) == 23

WEB, LEGAL = 'etherfuse-web', 'etherfuse-legal'
PLATAFORMA = {
    'estadoOperativo': {'estado': 'observada',
        'detalle': 'La web presenta sus bonos soberanos tokenizados, que llama «Stablebonds», para tesorerías de empresas, fintechs y remesadoras, y remite a su aplicación a quien compra para sí. Según sus preguntas legales, se compran en su plataforma pagando con USDC.',
        'fuentes': [WEB, LEGAL]},
    'licenciaRegistro': {'estado': 'sin_registro_declarado',
        'detalle': 'Sus preguntas legales identifican a Etherfuse Mx, S.A. de C.V., sociedad mexicana, y dicen que el supervisor mexicano (CNBV) resolvió el 16/04/2024 que los tokens de Etherfuse Liquid, de su mismo grupo, no necesitan autorización, registro ni concesión. Lo dice la empresa: no hemos leído esa resolución, y no es una licencia.',
        'fuentes': [LEGAL]},
    'acceso': {'estado': 'no_verificable',
        'detalle': 'Sus preguntas legales dicen que no atiende a particulares de 23 países, entre ellos Estados Unidos. España no está en esa lista, pero eso no confirma que se pueda contratar: verifica la identidad antes del alta, dice que lo ofrece solo por invitación privada y directa, y no hemos comprobado ese paso.',
        'fuentes': [LEGAL]},
    'alertasCriticas': [{'codigo': 'fuera_ue',
        'detalle': 'Etherfuse Mx, S.A. de C.V. es una sociedad mexicana sin licencia financiera: según su web, el supervisor mexicano resolvió que sus tokens no la necesitan. No tiene folleto ni KID europeos y la CNMV no la supervisa: lo que ofrece se rige por la ley de su país.',
        'fuentes': [LEGAL]}],
}
EN = {
    PLATAFORMA['estadoOperativo']['detalle']: 'The website presents its tokenised sovereign bonds, which it calls “Stablebonds”, for the treasuries of companies, fintechs and remittance firms, and points anyone buying for themselves to its app. According to its legal Q&A, they are bought on its platform by paying in USDC.',
    PLATAFORMA['licenciaRegistro']['detalle']: 'Its legal Q&A names Etherfuse Mx, S.A. de C.V., a Mexican company, and says the Mexican supervisor (CNBV) resolved on 16/04/2024 that the tokens of Etherfuse Liquid, in the same group, need no authorisation, registration or concession. That is what the company says: we have not read that resolution, and it is not a licence.',
    PLATAFORMA['acceso']['detalle']: 'Its legal Q&A says it does not serve individuals from 23 countries, including the United States. Spain is not on that list, but that does not confirm you can sign up: it verifies your identity before opening an account, says it offers the service only by private and direct invitation, and we have not checked that step.',
    PLATAFORMA['alertasCriticas'][0]['detalle']: 'Etherfuse Mx, S.A. de C.V. is a Mexican company with no financial licence: according to its website, the Mexican supervisor resolved that its tokens do not need one. It has no European prospectus or KID and the CNMV does not supervise it: what it offers is governed by the law of its own country.',
}
salida = {
    'fecha': '2026-12-12', 'etiqueta': '2026-12-12.4',
    'nota': 'Cuarta entrega del 12/12/2026: solo cambian los cuatro textos del radar de Etherfuse, que contradecían a sus cinco fichas publicadas hoy. Entra una fuente nueva (sus preguntas legales, leídas hoy) y el radar se comprueba entero con la captura de la tarde; 13 fuentes, por lectura a mano de hoy.',
    'fuentes': {}, 'comprobacionesCambiadas': [], 'verificacionesManuales': MAN, 'sustituciones': {},
    'fuentesNuevas': [{'plataforma': 'etherfuse',
                       'fuente': {'id': LEGAL, 'tipo': 'empresa', 'titulo': 'Etherfuse · Preguntas legales', 'url': LEG['url']},
                       'lectura': {'http': 200, 'horaUtc': LEG['horaUtc'], 'archivo': LEG['archivo'], 'sha256': LEG['sha256']},
                       'comprobaciones': COMPROBACIONES}],
    'retiradas': {}, 'plataformas': {'etherfuse': PLATAFORMA}, 'textosEn': EN,
}
json.dump(salida, open(os.path.join(AQUI, 'cambios-radar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'cambios-radar.json'), 'a').write('\n')
json.dump({LEGAL: COMPROBACIONES}, open(os.path.join(AQUI, 'comprobaciones-nuevas.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(EN, open(os.path.join(AQUI, 'textos-en-nuevos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('cambios-radar.json: 1 plataforma, 1 fuente nueva,', len(MAN), 'lecturas a mano')
