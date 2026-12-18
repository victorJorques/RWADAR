# Ciclo 2026-12-18 · escribe cambios-textos-publicos.json (lo lee generar-53.py): los textos base del radar (public.plataformas)
# que cambian hoy, con el texto de antes (lectura-publica/plataformas-v2.json), el nuevo, su inglés, el motivo y los literales de
# las copias leídas hoy (cada literal se comprueba en su copia).
#   python3 rwadar-app/data/verificaciones/2026-12-18-v2/textos-publicos.py
import glob, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__))
P = {p['slug']: p for p in json.load(open(os.path.join(AQUI, 'lectura-publica', 'plataformas-v2.json'), encoding='utf-8'))}
L = {}
for f in sorted(glob.glob(os.path.join(AQUI, 'fuentes', 'lecturas-*.json'))):
    L.update(json.load(open(f, encoding='utf-8')))
plano = lambda t: re.sub(r'\s+', ' ', t)


def lit(fid, x):
    v = L[fid]
    assert v['http'] == 200 and v['horaUtc'].startswith('2026-12-18'), fid
    assert plano(x) in plano(open(os.path.join(AQUI, v['archivo']), encoding='utf-8').read()), (fid, x)
    return {'url': v['url'], 'literal': x}


KU = L['kucoin-respuesta']['url']
C = [
    dict(slug='kucoin', campo='aval',
         ahora='KuCoin Global es Peken Global Limited y sus condiciones de uso no dicen con qué licencia presta el servicio. En Europa opera también KuCoin EU Exchange GmbH (Austria), otra sociedad que, según KuCoin, no está incluida en las sanciones de la UE; no lo hemos comprobado en el registro de Austria.',
         ahoraEn='KuCoin Global is Peken Global Limited and its terms of use do not say under which licence it provides the service. In Europe there is also KuCoin EU Exchange GmbH (Austria), a separate company that, according to KuCoin, is not covered by the EU sanctions; we have not checked it in the Austrian register.',
         motivo='Documento V2 del 18/12/2026: la UE prohíbe desde el 18/12 las transacciones con KuCoin Global (Peken Global Limited). El comunicado de KuCoin leído hoy da la sociedad y dice que KuCoin EU Exchange GmbH es una entidad independiente no incluida en las sanciones.',
         fuente=lit('kucoin-respuesta', 'prohibición de transacciones con KuCoin Global (Peken Global Limited)'),
         fuentesAdicionales=[lit('kucoin-respuesta', 'KuCoin EU Exchange GmbH (Austria), son entidades legales independientes y no están incluidas en las sanciones')]),
    dict(slug='kucoin', campo='nota',
         ahora='Plataforma de criptoactivos. Desde el 18/12/2026 la UE prohíbe las transacciones con KuCoin Global, también depósitos y retiradas; KuCoin dice que no está de acuerdo y que lo recurrirá. El 01/12/2026 abrió en ese mercado la negociación de cinco xStocks frente a USDT; no los emite.',
         ahoraEn='Crypto-asset platform. Since 18/12/2026 the EU has banned transactions with KuCoin Global, including deposits and withdrawals; KuCoin says it disagrees and will challenge it. On 01/12/2026 it opened trading in five xStocks against USDT on that market; it does not issue them.',
         motivo='La nota solo contaba los xStocks; desde hoy lo importante para el lector es que la UE prohíbe operar con KuCoin Global (comunicado de KuCoin leído hoy).',
         fuente=lit('kucoin-respuesta', 'Discrepamos enérgicamente con esta decisión.'),
         fuentesAdicionales=[lit('kucoin-respuesta', 'Tribunal de Justicia de la Unión Europea')]),
    dict(slug='kucoin', campo='web', ahora=KU,
         motivo='El enlace lleva al comunicado de KuCoin sobre la prohibición de la UE, lo que hoy importa al lector.',
         fuente=lit('kucoin-respuesta', 'Esta declaración se refiere únicamente a KuCoin Global (Peken Global Limited).')),
    dict(slug='nomura-securities', campo='aval',
         ahora='Casa de valores japonesa (Nomura Securities), inscrita en el registro de intermediarios de la FSA de Japón con el n.º 142 de la Oficina de Kanto (corte del 31/10/2026), el que declara su web. Es el registro de la entidad, no un permiso para vender en España.',
         ahoraEn='Japanese securities house (Nomura Securities), listed in the Japanese FSA register of financial instruments business operators under Kanto number 142 (as of 31/10/2026), the one its website declares. It is the entity’s registration, not a permission to sell in Spain.',
         motivo='Documento V2 del 18/12/2026: el registro de la FSA leído hoy da a Nomura Securities con el n.º 142 de Kanto; el aval decía que no lo habíamos comprobado.',
         fuente=lit('fsa-registro-c', '関東財務局長(金商)第142号 平成19年9月30日 野村證券株式会社'),
         fuentesAdicionales=[lit('nomura-sto', '野村證券株式会社 金融商品取引業者 関東財務局長（金商）第142号')]),
    dict(slug='nomura-securities', campo='nota',
         ahora='Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens), con cuenta en Nomura Securities.',
         ahoraEn='It sells tokenised real estate securities (security tokens) to its clients in Japan, who need a Nomura Securities account.',
         motivo='La nota llamaba «el próximo» al de las naves Landport, cuyo plazo de venta acaba hoy (18/12/2026): deja de nombrarlo.',
         fuente=lit('nomura-sto', '「不動産セキュリティ・トークン」という選択肢。'),
         fuentesAdicionales=[lit('nomura-sto', '口座開設はこちら')]),
    dict(slug='ex-io', campo='nota',
         ahora='Mercado de Hong Kong con productos tokenizados (fondos, bonos y certificados); su producto USTNT sobre bonos del Tesoro de EE. UU. y los fondos digitales de WisdomTree EPXC y WTSIX son solo para profesionales.',
         ahoraEn='Hong Kong marketplace for tokenised products (funds, bonds and certificates); its USTNT product on US Treasury notes and the WisdomTree digital funds EPXC and WTSIX are for professional investors only.',
         motivo='Documento V2 del 18/12/2026: EX.IO lista EPXC y WTSIX de WisdomTree; sus fichas leídas hoy los reservan a inversores profesionales («PI Only»).',
         fuente=lit('exio-epxc', 'This product is offered to Professional Investor only'),
         fuentesAdicionales=[lit('exio-wtsix', 'WisdomTree Short-Duration Income Digital Fund PI Only')]),
    dict(slug='kraken', campo='nota',
         ahora='Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción. El 17/12/2026 su matriz, Payward, anunció xPO, tokens ligados a acciones de empresas privadas, con las primeras ventas previstas para enero de 2027.',
         ahoraEn='Crypto-asset platform that sells xStocks: tokenised certificates that track the price of US shares and ETFs, issued by Backed Assets (JE) Limited of Jersey. In the EU they can be bought from €1 and trade 24 hours a day, Monday to Friday; they do not give ownership of the share. On 17/12/2026 its parent, Payward, announced xPO, tokens linked to shares of private companies, with the first sales expected in January 2027.',
         motivo='Documento V2 del 18/12/2026: Payward anunció xPO el 17/12 (comunicado leído hoy).',
         fuente=lit('kraken-xpo-payward', 'The first three offerings are expected to launch in January 2027'),
         fuentesAdicionales=[lit('kraken-xpo-payward', 'today launched xPO, an offering that enables private companies to access onchain capital through tokenizing their shares')]),
    dict(slug='avenkira', campo='nota',
         ahora='Mercado digital gallego de productos y servicios, con viviendas para rehabilitar en Arbo (Pontevedra) y un servicio que estudia si una empresa puede tokenizar un proyecto. Anuncia un token propio, RGC, y un «saldo virtual» por las compras para adquirirlo. No hemos podido comprobar qué derechos da ese token ni sus condiciones.',
         ahoraEn='Galician digital marketplace for products and services, with homes to refurbish in Arbo (Pontevedra) and a service that assesses whether a company can tokenise a project. It announces its own token, RGC, and a “virtual balance” from purchases to acquire it. We have not been able to check what rights that token gives or its terms.',
         motivo='Su web leída hoy solo anuncia el token RGC (ya no el RPC).',
         fuente=lit('radar-tendencia-avenkira', 'se asigna como saldo virtual para avanzar hacia la adquisición de tokens RGC'),
         fuentesAdicionales=[lit('radar-tendencia-avenkira', 'Adquisición de Token RGC')]),
]
ORDEN = ['slug', 'campo', 'antes', 'ahora', 'ahoraEn', 'motivo', 'fuente', 'fuentesAdicionales']
for c in C:
    c['antes'] = P[c['slug']][c['campo']]
    assert c['antes'] != c['ahora'], c['slug']
    assert not re.search(r'oportunidad|garantiz|invierte en|invertir en', c['ahora'], re.I), c['slug']
C = [{k: c[k] for k in ORDEN if k in c} for c in C]
with open(os.path.join(AQUI, 'cambios-textos-publicos.json'), 'w', encoding='utf-8') as f:
    f.write(json.dumps({'fecha': '2026-12-18', 'cambios': C}, ensure_ascii=False, indent=1) + '\n')
print(f'cambios-textos-publicos.json: {len(C)} textos de {len({c["slug"] for c in C})} plataformas')
