"""Edición del 27/12/2026 (documento de la dirección del 27/12, apartado 1): entran 15 piezas, todas en «hoy» y las primeras, con la fecha de su
fuente (5 son del 27/12). La ley colombiana firmada sustituye a la pieza del proyecto. Se conservan 9 de la edición del 24/12, en «importante».
Cada pieza, leída hoy como visitante (URL, hora UTC, HTTP y SHA-256 en fuentes/lecturas-noticias.json; las copias no van a Git).
  python3 rwadar-app/data/verificaciones/2026-12-27-v2/noticias/montar.py"""
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..')); CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json'); RL = os.path.join(CICLO, 'fuentes', 'lecturas-noticias.json'); HOY = '2026-12-27'
d = json.load(open(RUTA, encoding='utf-8')); assert d['actualizadoEl'] in ('2026-12-24', HOY)
L = {}
for p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lecturas-*.json'))):
    for k, v in json.load(open(p, encoding='utf-8')).items():
        if k not in L or v['http'] == 200: L[k] = v
usadas = {}
def dice(k, *xs):
    l = L[k]; p = os.path.join(CICLO, l['archivo']); usadas[k] = l
    if not os.path.exists(p): return
    assert l['http'] == 200 and l['horaUtc'].startswith(HOY) and hashlib.sha256(open(p, 'rb').read()).hexdigest() == l['sha256'], k
    c = re.sub(r'\s+', ' ', open(p, encoding='utf-8').read())
    for x in xs: assert x in c, (k, x)
dice('akt-trade', 'CHF 1.585', '0.10 / 6.20', '26 Dec 2026 / 23:09 Secondary Trade 1.59 ZCHF 2 DAKS 3.17 ZCHF', 'Buy DAKS at 7.25 CHF')
dice('nt-ley2646', 'LEY N o. 2646'); dice('nt-cijuf'); dice('nt-tokenpost', 'Published Dec 26, 2026, 9:06 PM EST', 'one-time 5% tax mechanism', 'until June 30, 2027')
dice('nt-criptoinforme', 'hasta el 30 de junio de 2027', 'No borra las ganancias de años anteriores')
dice('nt-corea-dt', '입력 2026-12-27 13:58', '내년 2월 4일 토큰증권(STO) 시장 개화', '최소 3개 기관', '504억600만원'); dice('nt-fsc-sto', 'such as stocks, bonds, and funds')
dice('nt-sedaily', 'Published 2026.12.27. 15:17:07', 'there has still been no word on guidelines'); dice('nt-fsc-ruta', '3,500')
dice('nt-glassnode', 'As of 26 Dec 2026, 5.45M BTC, 27.1% of supply', 'down 1.77M BTC over 30 days', 'largest 30-day drop on record'); dice('nt-glass-met'); dice('nt-watchdesk', '27 December 2026')
dice('nt-reental', '135 millones de euros invertidos en 131 proyectos', '50.000 inversores de 106 países', 'en los próximos tres'); dice('nt-japanst', '12月25日は2銘柄30口の約定', '2026-12-26')
dice('nt-objective', 'confidencial los requisitos funcionales'); dice('nt-boe-aeat', '23 de diciembre de 2026', '26 de enero de 2027', 'Herramienta Online de Cálculo Fiscal de Operaciones con Criptoactivos')
dice('nt-jpysc', '2026/12/25', '2027年1月6日', '325億円', 'レイヤー2、サイドチェーン等には対応していません'); dice('nt-showa', '13 百万円の実取引', '建設機械３台')
dice('nt-jym', '1 月 15', '欧州経済領域居住者等は対象外'); dice('nt-htx', 'Published on 12-25-2026', 'may deviate from the US stock closing price')
dice('nt-boj', 'ダミーのトークン化中銀マネー'); dice('nt-boj-indice', '2026年12月24日'); dice('nt-fpt', '12/25/2026', 'equivalent to 49% of VIXEX, subject to approval'); dice('nt-tesoro', 'December 23, 2026', 'up to twelve months', 'up to $10 billion')

def N(k, fecha, id, cat, amb, foto, fuente, tipo, es, en):
    c = ('titulo', 'tituloInformativo', 'resumen', 'porQueImporta')
    return {'id': id, 'fecha': fecha, 'seccion': 'hoy', 'categoria': cat, 'ambito': amb, **dict(zip(c, es)), 'en': dict(zip(c, en)),
            'fuente': {'nombre': fuente, 'url': L[k]['url'], 'tipo': tipo}, 'consultadaEl': HOY, 'imagen': foto}
NUEVAS = [
 N('akt-trade', HOY, 'aktionariat-daks-liquidez-2026-12-27', 'riesgo', 'Mundo', 'zurich-rio-casco-antiguo', 'Aktionariat: su mercado, consultado el 27/12/2026', 'empresa',
   ('La misma acción en token: 7,25, 6,20 o 1,585. ¿Cuánto vale?', 'El mercado de Aktionariat muestra tres precios muy distintos para sus propias acciones tokenizadas',
    'Aktionariat vende sus acciones en token (DAKS) a 7,25 francos. En su mercado de reventa, el vendedor más barato pide 6,20 y el mejor comprador ofrece 0,10. La última operación fue a 1,585: solo dos acciones, unos 3 francos en total. Los datos son del 27/12.',
    'Tener un token no significa tener a quién vendérselo. Dos acciones bastan para mover el último precio: mira siempre cuánta gente compra, no solo la cifra grande.'),
   ('One tokenised share: 7.25, 6.20 or 1.585. What is it worth?', 'Aktionariat’s market shows three very different prices for its own tokenised shares',
    'Aktionariat sells its tokenised shares (DAKS) at 7.25 francs. On its resale market, the cheapest seller asks 6.20 and the best buyer offers 0.10. The last trade was at 1.585: just two shares, about 3 francs in total. Figures as of 27/12.',
    'Holding a token does not mean having someone to sell it to. Two shares are enough to move the last price: always check how many buyers there are, not just the headline figure.')),
 N('nt-corea-dt', HOY, 'corea-sto-organizaciones-mercado-febrero-2026-12-27', 'mercado', 'Mundo', 'seul-distrito-financiero-tarde', 'Digital Times (Corea del Sur), 27/12/2026', 'medio',
   ('Corea abre su mercado de tokens el 4 de febrero: así se arma', 'Las casas de bolsa coreanas reorganizan sus equipos antes de la entrada en vigor del marco de valores tokenizados',
    'Las grandes casas de bolsa coreanas han rehecho sus equipos y firmado alianzas antes del 4/2/2027, cuando entra en vigor la ley de valores en token: acciones, bonos y fondos incluidos. Cada red necesitará al menos tres entidades que la validen. 17 firmas prevén invertir 50.400 millones de wones.',
    'Corea pasa de los ensayos a un mercado con fecha y ley. Aun así, buena parte de lo anunciado son acuerdos y pruebas: hoy todavía no se negocia ninguno de esos productos.'),
   ('Korea opens its token market on 4 February: who is ready', 'Korean brokers reshuffle their teams ahead of the tokenised securities framework',
    'Korea’s big brokers have reshuffled teams and signed alliances ahead of 4/2/2027, when the tokenised securities law takes effect, covering stocks, bonds and funds. Each network will need at least three institutions to validate it. 17 firms plan to spend 50.4 billion won.',
    'Korea moves from trials to a market with a date and a law. Even so, much of what has been announced is agreements and tests: none of those products trades today.')),
 N('nt-sedaily', HOY, 'corea-cripto-corporativa-retraso-2026-12-27', 'regulacion', 'Mundo', 'seul-edificio-bancario-piedra', 'Seoul Economic Daily, 27/12/2026', 'medio',
   ('Corea abre la puerta a los tokens, pero no a las empresas', 'Las normas para que las empresas coreanas operen con criptomonedas siguen sin llegar',
    'El regulador coreano prometió en 2025 que unas 3.500 empresas e inversores profesionales podrían operar con criptomonedas. Según Seoul Economic Daily, las normas siguen sin publicarse y el plan pasa a otro año, a la espera de una ley de activos digitales. Es un trámite distinto al de los valores en token.',
    'Un mismo país puede correr con los valores en token y frenar con las criptomonedas. Si lees «Corea abre el mercado», mira de cuál de los dos habla.'),
   ('Korea opens the door to tokens, but not to companies', 'Rules letting Korean companies trade crypto have still not arrived',
    'In 2025 Korea’s regulator said about 3,500 companies and professional investors would be able to trade crypto. According to Seoul Economic Daily, the rules are still unpublished and the plan slips another year, pending a digital assets law. This is separate from tokenised securities.',
    'One country can speed up on tokenised securities and hold back on crypto. If you read “Korea opens its market”, check which of the two it means.')),
 N('nt-glassnode', HOY, 'bitcoin-exposicion-cuanti-glassnode-2026-12-27', 'riesgo', 'Mundo', 'real-sala-servidores-bastidores', 'Glassnode: su panel, consultado el 27/12/2026', 'empresa',
   ('Uno de cada cuatro bitcoins aún teme al ordenador cuántico', 'Glassnode mide una caída récord de los bitcoins con la clave pública a la vista',
    'Glassnode calcula que 5,45 millones de bitcoins, el 27,1 % del total, tienen a la vista la clave que un ordenador cuántico podría atacar algún día. Hace un mes eran 1,77 millones más: es la mayor bajada de su serie. El dato es del 26/12.',
    'Nadie ha roto Bitcoin: es un riesgo futuro, no un robo. Pero los tokens de activos reales usan una criptografía parecida, y su seguridad también dependerá de cómo se prepare cada red.'),
   ('One in four bitcoins is still exposed to quantum computers', 'Glassnode measures a record fall in bitcoins with a visible public key',
    'Glassnode estimates that 5.45 million bitcoins, 27.1% of supply, have visible the key a quantum computer could one day attack. A month ago it was 1.77 million more: the biggest fall in its series. Data as of 26/12.',
    'Nobody has broken Bitcoin: this is a future risk, not a theft. But real-asset tokens use similar cryptography, and their safety will also depend on how each network prepares.')),
 N('nt-tokenpost', HOY, 'colombia-ley-2646-normalizacion-cripto-2026-12-24', 'regulacion', 'Mundo', 'medellin-calle-arboles', 'TokenPost, 27/12/2026 (hora de España)', 'medio',
   ('Ya es ley en Colombia: un 5 % por lo cripto sin declarar', 'La Ley 2646, firmada el 24/12, crea un impuesto único para regularizar activos digitales',
    'Colombia firmó el 24/12 la Ley 2646. Quien tenga activos digitales que debió declarar y no declaró podrá regularizarlos una sola vez, pagando un 5 % hasta el 30/6/2027. No borra los impuestos de ganancias que no se declararon.',
    'Es de las primeras leyes que ponen precio a regularizar activos digitales. Solo afecta a contribuyentes de Colombia que cumplan las condiciones; no cambia nada para quien tributa en España.'),
   ('Now law in Colombia: 5% on undeclared crypto assets', 'Law 2646, signed on 24/12, creates a one-off tax to regularise digital assets',
    'Colombia signed Law 2646 on 24/12. Anyone holding digital assets they should have declared but did not can regularise them once, paying 5% by 30/6/2027. It does not erase tax on gains that were never declared.',
    'It is one of the first laws to put a price on regularising digital assets. It only affects Colombian taxpayers who meet the conditions; nothing changes for those taxed in Spain.')),
 N('nt-reental', '2026-12-26', 'reental-entrevista-2026-12-26', 'mercado', 'España', 'real-urbanizacion-punta-prima', 'Expansión, 26/12/2026', 'medio',
   ('¿Todo tokenizado en tres años? Es el pronóstico de Reental', 'El consejero delegado de Reental cree que cualquier activo financiero acabará en token',
    'El consejero delegado de Reental dijo a Expansión que cualquier activo financiero estará en token en tres o cuatro años. La empresa declara 135 millones de euros invertidos en 131 proyectos, 51 de ellos terminados, y 50.000 inversores de 106 países.',
    'Son cifras de la propia empresa y una opinión, no un hecho comprobado. Lo que decidirá si se cumple es lo de siempre: que comprar cueste menos y que puedas vender cuando lo necesites.'),
   ('Everything tokenised in three years? Reental’s forecast', 'Reental’s chief executive believes every financial asset will end up as a token',
    'Reental’s chief executive told Expansión that every financial asset will be tokenised within three or four years. The company reports 135 million euros invested in 131 projects, 51 of them completed, and 50,000 investors from 106 countries.',
    'These are the company’s own figures and an opinion, not a verified fact. What will decide it is the usual: cheaper buying, and being able to sell when you need to.')),
 N('nt-japanst', '2026-12-26', 'japon-st-balance-diciembre-liquidez-2026-12-26', 'mercado', 'Mundo', 'osaka-rio-edificios-dia', 'JAPAN-ST.jp, 26/12/2026', 'medio',
   ('Pisos en token en Japón: en un día se revendieron solo 30', 'En la sesión del 25/12, dos de los diez valores inmobiliarios de START tuvieron operaciones',
    'START es el mercado japonés donde se revenden inmuebles en token. El 25/12, dos de sus diez valores inmobiliarios tuvieron operaciones: 30 participaciones en todo el día, 1,48 millones de yenes. En noviembre fueron 309 en todo el mes.',
    'Japón emite como pocos, pero revender es otra cosa. Es el dato de un solo día y de un solo mercado; aun así, enseña por qué conviene preguntar cómo se sale antes de entrar.'),
   ('Tokenised homes in Japan: just 30 units resold in a day', 'On 25/12, two of START’s ten property securities saw any trades',
    'START is the Japanese market where tokenised property is resold. On 25/12, two of its ten property securities saw trades: 30 units in the whole day, 1.48 million yen. In November it was 309 units in the entire month.',
    'Japan issues like few others, but reselling is another matter. It is one day on one market; still, it shows why it pays to ask how you get out before you get in.')),
 N('nt-objective', '2026-12-26', 'aeat-software-fiscal-cripto-reportaje-2026-12-26', 'regulacion', 'España', 'mesa-analisis-carpetas-dia', 'The Objective, 26/12/2026', 'medio',
   ('Hacienda busca un programa para calcular tus criptomonedas', 'La Agencia Tributaria licita una herramienta de cálculo fiscal y declara confidencial parte de los requisitos',
    'El BOE del 23/12 recoge que Hacienda busca una herramienta para calcular los impuestos de las operaciones con criptoactivos. Las empresas pueden presentarse hasta el 26/1/2027. Según The Objective, qué debe hacer el programa y cuántas licencias se piden figura como confidencial.',
    'No hay impuesto nuevo ni programa en marcha: es un concurso sin adjudicar. Pero indica hacia dónde va el control, así que guarda el historial de tus operaciones, también las de tokens.'),
   ('Spain’s tax agency wants software to work out your crypto', 'The tax agency tenders a tax-calculation tool and marks part of the requirements confidential',
    'Spain’s official gazette of 23/12 shows the tax agency is seeking a tool to work out tax on crypto transactions. Companies can bid until 26/1/2027. According to The Objective, what the program must do and how many licences are needed are marked confidential.',
    'There is no new tax and no program running: the tender is not awarded. But it shows where checks are heading, so keep a record of your transactions, tokens included.')),
 N('nt-jpysc', '2026-12-25', 'sbi-jpysc-ethereum-circulacion-2026-12-25', 'producto', 'Mundo', 'tokio-calle-oficinas-manana', 'SBI VC Trade: comunicado del 25/12/2026', 'empresa',
   ('Una moneda estable en yenes sale a Ethereum el 6 de enero', 'SBI abrirá la circulación de JPYSC en una blockchain pública',
    'JPYSC, la moneda estable en yenes del grupo SBI, solo se movía dentro de las cuentas de SBI VC Trade. Desde el 6/1/2027 se podrá enviar y recibir por Ethereum. A 24/12 había emitidos 32.500 millones de yenes, contando los prestados.',
    'Para pagar activos en token en su propia moneda hace falta dinero digital que circule. No es el yen digital del banco central, y para usarla hará falta cuenta en SBI VC Trade.'),
   ('A yen stablecoin moves onto Ethereum on 6 January', 'SBI will open JPYSC to circulation on a public blockchain',
    'JPYSC, the SBI group’s yen stablecoin, has only moved inside SBI VC Trade accounts. From 6/1/2027 it can be sent and received on Ethereum. As of 24/12, 32.5 billion yen had been issued, including lent balances.',
    'Paying for tokenised assets in their own currency needs digital money that circulates. This is not the central bank’s digital yen, and you will need an SBI VC Trade account to use it.')),
 N('nt-showa', '2026-12-25', 'showa-sbi-jpysc-maquinaria-nft-2026-12-25', 'producto', 'Mundo', 'patio-maquinaria-excavadoras', 'Showa Leasing, Tozai Boeki y SBI: comunicado del 25/12/2026', 'empresa',
   ('Tres máquinas de obra, pagadas y entregadas en blockchain', 'Showa Leasing prueba en una venta real el pago con JPYSC y el registro de la entrega con un NFT',
    'Dos empresas japonesas cerraron una venta real de tres máquinas de obra usadas por 13 millones de yenes. Se pagó con la moneda estable JPYSC y la entrega quedó apuntada con un NFT, un recibo digital único, después de confirmar el pago.',
    'Es tokenización útil y sin promesas: menos papeleo en una compra corriente. Ojo, que el propio comunicado aclara que el NFT apunta la entrega, no da por sí solo la propiedad.'),
   ('Three diggers, paid for and delivered on blockchain', 'Showa Leasing tests payment in JPYSC and an NFT delivery record in a real sale',
    'Two Japanese companies closed a real sale of three used construction machines for 13 million yen. Payment was made in the JPYSC stablecoin and delivery was recorded with an NFT, a unique digital receipt, once payment was confirmed.',
    'This is useful tokenisation without promises: less paperwork in an ordinary purchase. Note that the statement itself says the NFT records delivery; it does not grant ownership on its own.')),
 N('nt-jym', '2026-12-25', 'sbi-digift-jym-monetario-yen-2026-12-25', 'producto', 'Mundo', 'singapur-bahia-oficinas-dia', 'SBI Global Asset Management: comunicado del 25/12/2026', 'empresa',
   ('Un monetario en yenes, abierto 24 horas. No para Europa', 'SBI y DigiFT anuncian JYM, un fondo monetario en yenes en token',
    'El grupo japonés SBI quiere ofrecer desde el 15/1/2027 un fondo monetario en yenes en forma de token, JYM, a través de DigiFT en Singapur y con operaciones a cualquier hora. Quedan fuera los residentes en el Espacio Económico Europeo, España incluida, y los de EE. UU.',
    'Los monetarios en token son casi todos en dólares; este abre la vía del yen. Todavía no se puede comprar, y el fondo no garantiza el capital.'),
   ('A yen money fund, open 24 hours. Not for Europeans', 'SBI and DigiFT announce JYM, a tokenised yen money market fund',
    'Japan’s SBI group wants to offer from 15/1/2027 a yen money market fund as a token, JYM, through DigiFT in Singapore, with dealing at any hour. Residents of the European Economic Area, Spain included, and of the US are excluded.',
    'Tokenised money funds are almost all in dollars; this one opens the way for the yen. It cannot be bought yet, and the fund does not guarantee capital.')),
 N('nt-htx', '2026-12-25', 'htx-tron-inc-xstock-navidad-2026-12-25', 'mercado', 'Mundo', 'sala-mercados-dia', 'HTX: publicación del 25/12/2026', 'empresa',
   ('Wall Street cerró por Navidad. Este token siguió abierto', 'HTX mantuvo abierta la negociación de un certificado sobre la acción de Tron Inc.',
    'Con el Nasdaq cerrado por Navidad, la plataforma HTX siguió negociando TRONx, un certificado que sigue el precio de la acción de Tron Inc. Cada uno está respaldado por una acción guardada, según HTX. Su precio puede separarse del de la acción.',
    'Que un token no cierre nunca tiene truco: con la bolsa parada no hay precio de referencia y puedes pagar de más. Tampoco es la acción, ni la criptomoneda TRX.'),
   ('Wall Street shut for Christmas. This token stayed open', 'HTX kept trading open in a certificate on Tron Inc. shares',
    'With Nasdaq shut for Christmas, the HTX platform kept trading TRONx, a certificate that follows the price of Tron Inc. shares. Each one is backed by a share held in custody, according to HTX. Its price can drift from the share’s.',
    'A token that never closes has a catch: with the exchange shut there is no reference price and you may overpay. Nor is it the share itself, or the TRX cryptocurrency.')),
 N('nt-fpt', '2026-12-25', 'vietnam-sbi-fpt-gelex-vixex-2026-12-25', 'mercado', 'Mundo', 'hanoi-avenida-arboles-dia', 'FPT: comunicado del 25/12/2026', 'empresa',
   ('Vietnam prepara su mercado digital y Japón quiere el 49 %', 'SBI, FPT, GELEX y VIXEX firman un acuerdo; SBI aspira al 49 % de VIXEX',
    'El grupo japonés SBI, las vietnamitas FPT y GELEX y la plataforma VIXEX han firmado un acuerdo de colaboración. SBI aspira a quedarse con el 49 % de VIXEX, si lo aprueban las autoridades. VIXEX es una de las cinco empresas que pasaron el primer filtro para operar en Vietnam.',
    'Asia sigue repartiéndose el mercado digital antes de que abra. Por ahora es un acuerdo: ni la compra está cerrada, ni VIXEX tiene permiso definitivo, ni hay nada que contratar.'),
   ('Vietnam readies its digital market; Japan wants 49%', 'SBI, FPT, GELEX and VIXEX sign an agreement; SBI aims for 49% of VIXEX',
    'Japan’s SBI group, Vietnam’s FPT and GELEX and the VIXEX platform have signed a cooperation agreement. SBI aims to take 49% of VIXEX if the authorities approve. VIXEX is one of five companies that passed the first screening to operate in Vietnam.',
    'Asia keeps dividing up the digital market before it opens. For now it is an agreement: the purchase is not closed, VIXEX has no final licence and there is nothing to sign up for.')),
 N('nt-boj', '2026-12-24', 'banco-japon-sandbox-dinero-central-onchain-2026-12-24', 'regulacion', 'Mundo', 'real-kasumigaseki-avenida', 'Banco de Japón: informe del 24/12/2026', 'organismo',
   ('El Banco de Japón ensaya pagar tokens con dinero oficial', 'El banco central cuenta cómo avanza su entorno de pruebas para liquidar activos tokenizados',
    'El Banco de Japón ha publicado cómo van sus pruebas para pagar activos en token con dinero del banco central. Conecta su red de ensayo con las de los bancos que quieren participar y usa dinero ficticio, solo para probar.',
    'Si un token y su pago cambian de manos a la vez, nadie se queda a medias. Hoy es un ensayo: no hay yen digital para el público ni fecha para que lo haya.'),
   ('Bank of Japan tests paying for tokens with official money', 'The central bank reports on its test environment for settling tokenised assets',
    'The Bank of Japan has published how its tests are going for paying for tokenised assets with central bank money. It links its test network to those of banks that want to take part and uses dummy money, for testing only.',
    'If a token and its payment change hands at the same time, nobody is left halfway. Today it is a trial: there is no digital yen for the public, nor a date for one.')),
 N('nt-tesoro', '2026-12-23', 'tesoro-genius-act-regimen-estatal-transicion-2026-12-23', 'regulacion', 'Mundo', 'real-tesoro-eeuu-fachada', 'Tesoro de EE. UU.: nota del 23/12/2026', 'regulador',
   ('EE. UU. da hasta un año a las monedas estables ya activas', 'El Tesoro publica la norma final sobre los regímenes estatales de la ley GENIUS',
    'El Tesoro de EE. UU. publicó el 23/12 la norma que decide cuándo la ley de un estado vale tanto como la federal para las monedas estables. Los emisores de hasta 10.000 millones de dólares podrán elegir la vía estatal, y los que ya tienen licencia estatal seguirán hasta doce meses.',
    'Muchos tokens de activos reales se pagan con monedas estables en dólares. Esta norma evita un corte para las que ya funcionan, pero no autoriza a ninguna en concreto.'),
   ('US gives existing stablecoins up to a year to adapt', 'The Treasury publishes the final rule on state regimes under the GENIUS Act',
    'On 23/12 the US Treasury published the rule deciding when a state’s law is as good as the federal one for stablecoins. Issuers of up to 10 billion dollars may choose the state route, and those already licensed by a state can carry on for up to twelve months.',
    'Many real-asset tokens are paid for with dollar stablecoins. This rule avoids a cut-off for those already running, but does not authorise any in particular.')),
]
MAL = []
for x in NUEVAS:
    for y in (x, x['en']):
        for c, m in (('titulo', 60), ('resumen', 320), ('porQueImporta', 240)):
            if len(y[c]) > m: MAL.append((x['id'], c, len(y[c]), y[c][:40]))
assert not MAL, MAL
SIGUEN = ['corea-cuatro-casas-valores-token-2026-12-24', 'touchstone-d-square-sapporo-emision-completada-2026-12-24', 'ondo-asset-management-one-etf-japon-2026-12-23',
          'paris-acciones-tokenizadas-2030-informe-2026-12-23', 'vaneck-vltxx-vault-superstate-2026-12-22', 'cnmv-clones-astralis-alantra-diciembre-2026',
          'cnmv-circular-3-2026-infraestructuras-dlt', 'brasil-5614-activos-tokenizados-2026-12-20', 'econ-parlamento-europeo-umbral-dlt-300000-millones']
porId = {n['id']: n for n in d['noticias']}; ids = {n['id'] for n in NUEVAS}
resto = [dict(porId[i], seccion='importante') for i in SIGUEN]
for n in resto:
    if n['id'].startswith('vaneck'): n['imagen'] = 'nueva-york-midtown-manana'   # la fachada del Tesoro pasa a la noticia del Tesoro
sale = [i for i in porId if i not in SIGUEN and i not in ids]
ns = NUEVAS + resto
assert len(ns) == 24 and len({n['imagen'] for n in ns}) == 24, 'foto repetida en la edición'
d['noticias'] = ns; d['actualizadoEl'] = HOY
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
open(RL, 'w', encoding='utf-8').write(json.dumps(dict(sorted(usadas.items())), ensure_ascii=False, indent=1) + '\n')
if sale:
    json.dump({'fecha': HOY, 'nota': 'Edición del 27/12/2026 con el documento de la dirección: 15 piezas, todas en «hoy» con la fecha de su fuente; cinco son del 27/12. La ley colombiana firmada sustituye a la pieza del proyecto.',
      'documento': 'RWAdar_2026-12-27_Investigacion_Consolidada_Claude.md, apartado 1', 'entra': [n['id'] for n in NUEVAS], 'sale': sale, 'bajanAImportante': SIGUEN,
      'fuentesBloqueadas': [{'url': L['nt-gelex']['url'], 'http': 403, 'nota': 'No se elude: la noticia de Vietnam va con FPT, que firma el mismo comunicado.'}]},
      open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(os.path.join(AQUI, 'edicion.json'), 'a').write('\n')
print('entran', len(NUEVAS), '· salen', len(sale))
