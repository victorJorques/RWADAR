"""Edición del 28/12/2026 (documento maestro de la dirección, apartado de noticias): entran 12 piezas, todas en «hoy» y las primeras, con la fecha
de su fuente (11 son del 28/12 en hora de España y una del 27/12). Se conservan 12 de la edición del 27/12, en «importante»; una de ellas, la de
Corea, con el título corregido, como pide el documento. Cada pieza, leída hoy como visitante (URL, hora UTC, HTTP y SHA-256 en
fuentes/lecturas-noticias-edicion.json; las copias no van a Git).
  python3 rwadar-app/data/verificaciones/2026-12-28-v2/noticias/montar.py"""
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..')); CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json'); RL = os.path.join(CICLO, 'fuentes', 'lecturas-noticias-edicion.json'); HOY = '2026-12-28'
d = json.load(open(RUTA, encoding='utf-8')); assert d['actualizadoEl'] in ('2026-12-27', HOY)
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
dice('n12-theblock', 'December 28, 2026', 'Marex will acquire 100% of Nomura', 'expected to close in the first half of 2027, subject to regulatory approval', 'low profitability'); dice('n12-marex', '28 Dec 2026 Marex agrees to acquire institutional digital asset platform Laser Digital')
dice('n01-herald', 'due in the second half of 2027, will require exchanges to weigh a token', 'disclose their findings to investors', 'expected by the second quarter'); dice('n01-fsc')
dice('n02-delving', 'I’m excited to share an alpha of it here', 'without requiring a consensus upgrade for each one'); dice('n02-regscript', 'Requires activation of P2MR (BIP 360) and RegScript')
dice('n03-elmundo', '28 diciembre 2026 - 01:45', 'existen 202 compañías', 'Solo españolas hay registradas 21', 'eliminar páginas web fraudulentas o no autorizadas'); dice('n03-esma-dic'); dice('n03-esma-sep')
dice('n04-nada', '2026年12月28日11:53', '6億円', '18億円', '4件程度')
dice('n05-edaily', '2026-12-28'); dice('n05-kbipa')
dice('n06-edaily', '2026-12-28', '한 달 의견수렴 후 확정', '기술위험 못 줄이면 일반 채권과 등급 달라질 수도')
dice('n07-fiu', '2026-12-28', '접속차단(9건)', '총 28개')
dice('n08-joy', '28 December 2026 4:50am', 'the investment decision must still be based on the underlying asset'); dice('n08-sims')
dice('n09-edaily', '2026-12-28 14:58:10', 'coupons do not automatically qualify as tokenized securities', 'must consent via digital signature'); dice('n09-newswire', '2026-12-24 10:50')
dice('n10-economista', '27.12.2026 - 22:47', 'compañías que pagan a proveedores', 'limitan las operaciones con activos virtuales'); dice('n10-banxico')
dice('n11-bok'); dice('n11-pdf', 'tokenized deposits and a wholesale digital currency', 'Project Agorá, and asset tokenization, e.g., government bonds')

def N(k, fecha, id, cat, amb, foto, fuente, tipo, es, en):
    c = ('titulo', 'tituloInformativo', 'resumen', 'porQueImporta')
    return {'id': id, 'fecha': fecha, 'seccion': 'hoy', 'categoria': cat, 'ambito': amb, **dict(zip(c, es)), 'en': dict(zip(c, en)),
            'fuente': {'nombre': fuente, 'url': L[k]['url'], 'tipo': tipo}, 'consultadaEl': HOY, 'imagen': foto}
NUEVAS = [
 N('n12-theblock', HOY, 'marex-nomura-laser-digital-tokenizacion-2026-12-28', 'mercado', 'Mundo', 'londres-city-piedra', 'The Block, 28/12/2026', 'medio',
   ('Nomura vende su filial cripto: ser un gigante no bastaba', 'La británica Marex acuerda comprar a Nomura el 100 % de Laser Digital',
    'El banco japonés Nomura ha acordado vender su filial de activos digitales, Laser Digital, a la británica Marex. La razón que da: ganaba poco, porque guardar criptomonedas exige mucho capital y el mercado se mueve mucho. El cierre se espera en el primer semestre de 2027, si lo aprueban los reguladores.',
    'Ni el respaldo de un gran banco asegura que un negocio de activos digitales salga a cuenta. No está cerrada la venta ni hay una oferta nueva: mira siempre quién estará detrás de la plataforma dentro de unos años.'),
   ('Nomura sells its crypto arm: being a giant was not enough', 'UK firm Marex agrees to buy 100% of Laser Digital from Nomura',
    'Japan’s Nomura has agreed to sell its digital asset subsidiary, Laser Digital, to UK firm Marex. The reason it gives: low profits, because holding crypto ties up a lot of capital and the market swings sharply. Closing is expected in the first half of 2027, if regulators approve.',
    'Even a big bank behind it does not make a digital asset business pay. The sale is not closed and there is no new offer: always check who will still be behind a platform in a few years.')),
 N('n01-herald', HOY, 'corea-fsc-seguridad-postcuantica-2026-12-28', 'regulacion', 'Mundo', 'seul-edificio-oficial-dia', 'The Korea Herald, 28/12/2026', 'medio',
   ('¿Aguanta tu token al ordenador cuántico? Corea lo mirará', 'Corea presenta su plan para cambiar la criptografía de bancos y plataformas de criptoactivos',
    'El regulador financiero coreano presentó el 28/12 su plan contra los futuros ordenadores cuánticos. Las plataformas tendrán que valorar ese riesgo antes de admitir un token y contárselo al inversor: las guías llegarán en el segundo semestre de 2027. Las normas para los monederos, antes, en el segundo trimestre.',
    'Es un plan, no una norma en vigor, y nadie ha roto ninguna red. Pero marca el camino: la seguridad de las claves puede acabar siendo un dato más de la ficha de cada token.'),
   ('Would your token survive a quantum computer? Korea will ask', 'Korea unveils its plan to replace the encryption used by banks and crypto exchanges',
    'On 28/12 Korea’s financial regulator presented its plan against future quantum computers. Exchanges will have to weigh that risk before listing a token and tell investors: guidelines are due in the second half of 2027. Wallet rules come earlier, in the second quarter.',
    'It is a plan, not a rule in force, and nobody has broken any network. But it points the way: key security may end up as one more line in every token’s fact sheet.')),
 N('n02-delving', HOY, 'bitcoin-regscript-rubin-alpha-2026-12-28', 'riesgo', 'Mundo', 'real-servidores-cables', 'Delving Bitcoin: mensaje del autor, 28/12/2026', 'medio',
   ('¿Puede Bitcoin cambiar de cerradura? Ya hay un borrador', 'Un desarrollador publica una versión alfa de RegScript para facilitar firmas resistentes a la computación cuántica',
    'Un desarrollador de Bitcoin ha publicado RegScript, un borrador para que la red pueda adoptar firmas nuevas, también las pensadas contra ordenadores cuánticos, sin tener que ponerse de acuerdo cada vez. Es una versión alfa: necesita revisión y que la red apruebe dos cambios antes de usarla.',
    'Bitcoin no ha cambiado nada ni se ha roto su seguridad. Interesa porque un token vale lo que aguante la red en la que vive, y estos cambios tardan años en acordarse.'),
   ('Can Bitcoin change its locks? There is now a draft', 'A developer releases an alpha of RegScript to make quantum-resistant signatures easier',
    'A Bitcoin developer has published RegScript, a draft that would let the network adopt new signatures, including ones built against quantum computers, without a fresh agreement each time. It is an alpha: it needs review and two network changes approved before anyone can use it.',
    'Bitcoin has changed nothing and its security has not been broken. It matters because a token is only as solid as the network it lives on, and these changes take years to agree.')),
 N('n03-elmundo', HOY, 'espana-mica-supervision-cuentas-afectadas-2026-12-28', 'regulacion', 'España', 'real-cnmv-sede-madrid', 'El Mundo, 28/12/2026', 'medio',
   ('202 empresas cripto en el registro. Españolas, solo 21', 'Balance de los seis primeros meses de la norma europea MiCA en España',
    'Seis meses después de MiCA, la norma europea de criptoactivos, el registro de la CNMV suma 202 empresas y solo 21 son españolas, según El Mundo. El supervisor europeo pide más poder para bloquear webs fraudulentas, y el 15/12 ya pidió comprobar qué empresa concreta te da el servicio.',
    'Una marca conocida no basta: lo que cuenta es la entidad exacta que aparece en el registro. Míralo antes de mover dinero; es gratis y se tarda un minuto.'),
   ('202 crypto firms on Spain’s register. Only 21 are Spanish', 'Six months of the EU’s MiCA rules in Spain',
    'Six months after MiCA, the EU’s crypto-asset rules, the register of Spain’s CNMV lists 202 firms and only 21 are Spanish, El Mundo reports. The EU supervisor wants more power to block fraudulent websites, and on 15/12 it asked people to check exactly which company serves them.',
    'A well-known brand is not enough: what counts is the exact entity on the register. Check before you move money; it is free and takes a minute.')),
 N('n04-nada', HOY, 'japon-plan-finanzas-onchain-presupuesto-2026-12-28', 'regulacion', 'Mundo', 'japon-puerto-logistica-dia', 'NADA NEWS (Japón), 28/12/2026', 'medio',
   ('Japón pone dinero público para llevar la blockchain a pagos', 'El plan de crecimiento japonés prevé 1.800 millones de yenes en tres años para casos de uso',
    'El Gobierno japonés prevé gastar 1.800 millones de yenes entre 2027 y 2029 para que empresas prueben finanzas en blockchain. Para 2027 pide 600 millones y quiere arrancar unos cuatro proyectos, ligados a mejorar los pagos, el comercio y la logística. El plan se aprobó el 25/12.',
    'Es una previsión de gasto, no dinero ya repartido. Interesa el enfoque: no busca crear más tokens, sino que la tecnología ahorre papeleo a las empresas.'),
   ('Japan puts public money into blockchain payments and trade', 'Japan’s growth plan earmarks 1.8 billion yen over three years for use cases',
    'Japan’s government plans to spend 1.8 billion yen between 2027 and 2029 so that companies can test finance on blockchain. It is asking for 600 million for 2027 and wants to start about four projects, linked to better payments, trade and logistics. The plan was approved on 25/12.',
    'This is planned spending, not money already handed out. The approach is what matters: the aim is not more tokens, but technology that saves companies paperwork.')),
 N('n05-edaily', HOY, 'corea-renovables-seminario-sto-kbipa-2026-12-28', 'producto', 'Mundo', 'aerogeneradores-colinas', 'EDAILY (Corea del Sur), 28/12/2026', 'medio',
   ('¿Un trozo de parque eólico en token? Corea quiere probarlo', 'Dos asociaciones coreanas estudian financiar energías renovables con valores en token',
    'Las asociaciones coreanas de blockchain y de energías renovables celebraron el 28/12 un seminario para estudiar cómo financiar plantas solares y eólicas con valores en token. Quieren empezar poco a poco, con modelos que funcionen. La ley coreana de estos valores entra en vigor el 4/2/2027.',
    'Es una idea en estudio: no hay ningún parque a la venta ni cifras. Si llega, seguirá mandando lo de siempre: cuánta luz se vende y a qué precio.'),
   ('A slice of a wind farm as a token? Korea wants to try', 'Two Korean associations look at funding renewables with tokenised securities',
    'Korea’s blockchain and renewable energy associations held a seminar on 28/12 on funding solar and wind plants with tokenised securities. They want to go step by step, with models that work. Korea’s law on these securities takes effect on 4/2/2027.',
    'It is an idea under study: no wind farm is on sale and there are no figures. If it comes, the usual will still rule: how much power is sold, and at what price.')),
 N('n06-edaily', HOY, 'corea-kis-rating-bonos-tokenizados-2026-12-28', 'riesgo', 'Mundo', 'oficina-financiera-dia', 'EDAILY (Corea del Sur), 28/12/2026', 'medio',
   ('El mismo bono, peor nota: el fallo puede estar en el código', 'La agencia Korea Investors Service prepara cómo valorar los bonos en token',
    'La agencia de calificación Korea Investors Service quiere mirar algo más que las cuentas del emisor cuando el bono sea un token: los fallos del programa, la seguridad y si se podría pagar por otra vía en una avería. Si esos riesgos no se reducen, la nota podría ser distinta a la del bono normal.',
    'La propuesta está un mes en consulta y aún no es definitiva. La lección sirve ya: pregunta qué pasa con tu cobro si la red o el programa fallan.'),
   ('Same bond, lower rating: the weak spot may be the code', 'Korea Investors Service is working out how to rate tokenised bonds',
    'Rating agency Korea Investors Service wants to look beyond the issuer’s accounts when a bond is a token: software errors, security and whether payment could be made another way in an outage. If those risks are not reduced, the rating could differ from the ordinary bond’s.',
    'The proposal is open for comment for a month and is not final. The lesson already applies: ask what happens to your payment if the network or the software fails.')),
 N('n07-fiu', HOY, 'corea-fiu-bloqueo-nueve-operadores-2026-12-28', 'riesgo', 'Mundo', 'movil-cartera-mesa', 'FIU de Corea del Sur: nota del 28/12/2026', 'regulador',
   ('Corea quiere cerrar el paso a nueve webs cripto sin registro', 'La unidad antiblanqueo coreana pide bloquear nueve servicios que no están dados de alta',
    'La unidad antiblanqueo de Corea del Sur pidió el 28/12 que se bloquee el acceso a nueve servicios de criptoactivos que no están registrados. También se ha pedido que se investiguen. En el país solo hay 28 operadores registrados; el bloqueo lo decide otro organismo.',
    'Es una petición, no una condena. La costumbre vale en cualquier país: antes de usar una plataforma, búscala en el registro del supervisor. RWAdar te enseña ese dato en cada ficha.'),
   ('Korea wants to shut out nine unregistered crypto websites', 'Korea’s anti-money-laundering unit asks for nine unregistered services to be blocked',
    'South Korea’s anti-money-laundering unit asked on 28/12 for access to nine unregistered crypto-asset services to be blocked. An investigation has also been requested. Only 28 operators are registered in the country; another body decides on the block.',
    'This is a request, not a conviction. The habit is worth having anywhere: before using a platform, look it up in the supervisor’s register. RWAdar shows you that in every profile.')),
 N('n08-joy', HOY, 'ghana-stanbic-tokenizacion-claridad-regulatoria-2026-12-28', 'mercado', 'Mundo', 'accra-oficinas-dia', 'Joy Business (Ghana), 28/12/2026', 'medio',
   ('«La tokenización es solo tecnología»: el aviso desde Ghana', 'El director de la gestora de Stanbic en Ghana pide reglas claras y mirar el activo de debajo',
    'El director de la gestora de Stanbic en Ghana recuerda que tokenizar cambia cómo se compra y se vende un activo, no si es bueno. «La decisión de inversión debe seguir basándose en el activo que hay debajo», dijo en una cumbre africana. Pide reglas claras sobre qué es cada token y quién lo guarda.',
    'Es una opinión, no una norma, y buena para leer cualquier ficha: primero qué hay debajo y quién responde, y después el token.'),
   ('“Tokenisation is a technology”: a reminder from Ghana', 'The head of Stanbic’s asset manager in Ghana asks for clear rules and a look at the underlying asset',
    'The head of Stanbic’s asset manager in Ghana points out that tokenising changes how an asset is bought and sold, not whether it is good. “The investment decision must still be based on the underlying asset,” he told an African summit. He wants clear rules on what each token is and who holds it.',
    'It is an opinion, not a rule, and a good way to read any offer: first what is underneath and who answers for it, and only then the token.')),
 N('n09-edaily', HOY, 'nhn-kcp-patente-cupon-tokenizado-2026-12-28', 'producto', 'Mundo', 'real-datafono-tarjeta', 'EDAILY (Corea del Sur), 28/12/2026', 'medio',
   ('Un vale en token que no se puede usar dos veces', 'La firma de pagos coreana NHN KCP patenta un sistema para comprobar derechos digitales',
    'La empresa de pagos coreana NHN KCP ha registrado una patente para convertir vales en tokens. El sistema comprueba quién lo emite y de quién es, pide la firma digital del dueño para usarlo y lo anula después. La empresa quiere llevar la idea a los valores en token.',
    'Un vale no es un valor financiero: para eso harán falta permisos que hoy no tiene. Pero enseña lo que importa de un token: qué derecho te da y cómo se demuestra.'),
   ('A tokenised voucher you cannot use twice', 'Korean payments firm NHN KCP patents a system to verify digital rights',
    'Korean payments company NHN KCP has registered a patent for turning vouchers into tokens. The system checks who issued it and who owns it, asks for the owner’s digital signature to use it and cancels it afterwards. The company wants to take the idea to tokenised securities.',
    'A voucher is not a security: that would take approvals it does not have today. But it shows what matters about a token: what right it gives you and how you prove it.')),
 N('n10-economista', HOY, 'mexico-stablecoins-pagos-empresas-2026-12-28', 'mercado', 'Mundo', 'ciudad-mexico-avenida-dia', 'El Economista (México), 28/12/2026 (hora de España)', 'medio',
   ('Pagar a proveedores con monedas estables: el freno mexicano', 'Las reglas del Banco de México limitan lo que bancos y fintech pueden ofrecer al público',
    'Donde más útiles son las monedas estables es en los pagos entre empresas, dice a El Economista el director de un emisor de Malta: proveedores, filiales o dinero de caja en dólares. En México hay un límite: el banco central restringe lo que bancos y fintech pueden ofrecer al público con activos virtuales.',
    'La blockchain cruza fronteras en segundos; los permisos, no. Cada país decide quién puede ofrecer estos pagos. Es la visión de una empresa del sector y no hay ninguna norma nueva.'),
   ('Paying suppliers with stablecoins: Mexico’s brake', 'Bank of Mexico rules limit what banks and fintechs may offer the public',
    'Stablecoins are most useful for payments between companies, the head of a Maltese issuer tells El Economista: suppliers, subsidiaries or working cash in dollars. Mexico has a limit: its central bank restricts what banks and fintechs may offer the public with virtual assets.',
    'Blockchain crosses borders in seconds; licences do not. Each country decides who may offer these payments. This is the view of one company in the sector and there is no new rule.')),
 N('n11-bok', '2026-12-27', 'banco-corea-politica-2027-depositos-bonos-tokenizados-2026-12-27', 'regulacion', 'Mundo', 'seul-banco-central-dia', 'Banco de Corea: comunicado del 27/12/2026', 'organismo',
   ('El Banco de Corea quiere deuda pública y depósitos en token', 'El banco central coreano incluye la tokenización en sus líneas de trabajo para 2027',
    'El Banco de Corea ha publicado sus planes para 2027. Seguirá preparando los depósitos bancarios en token y una moneda digital para pagos entre bancos, y trabajará en llevar a token activos como la deuda pública. También sigue en Agorá, un proyecto internacional de pagos entre países.',
    'Son líneas de trabajo, sin fecha de lanzamiento ni nada que contratar. Pero cuando un banco central pone la deuda pública en la lista, el resto del mercado toma nota.'),
   ('Bank of Korea wants government debt and deposits as tokens', 'Korea’s central bank includes tokenisation in its work plan for 2027',
    'The Bank of Korea has published its plans for 2027. It will keep preparing tokenised bank deposits and a digital currency for payments between banks, and will work on turning assets such as government bonds into tokens. It also stays in Agorá, an international cross-border payments project.',
    'These are lines of work, with no launch date and nothing to sign up for. But when a central bank puts government debt on the list, the rest of the market takes note.')),
]
MAL = []
for x in NUEVAS:
    for y in (x, x['en']):
        for c, m in (('titulo', 60), ('resumen', 320), ('porQueImporta', 240)):
            if len(y[c]) > m: MAL.append((x['id'], c, len(y[c]), y[c][:40]))
assert not MAL, MAL
SIGUEN = ['corea-sto-organizaciones-mercado-febrero-2026-12-27', 'aktionariat-daks-liquidez-2026-12-27', 'robinhood-chain-usar-prima-domingo-2026-12-27',
          'kraken-xstocks-chips-nvidia-amd-diciembre-2026-12-27', 'oro-token-xaut-paxg-navidad-2026-12-27', 'corea-cripto-corporativa-retraso-2026-12-27',
          'bitcoin-exposicion-cuanti-glassnode-2026-12-27', 'colombia-ley-2646-normalizacion-cripto-2026-12-24', 'reental-entrevista-2026-12-26',
          'aeat-software-fiscal-cripto-reportaje-2026-12-26', 'sbi-jpysc-ethereum-circulacion-2026-12-25', 'tesoro-genius-act-regimen-estatal-transicion-2026-12-23']
porId = {n['id']: n for n in d['noticias']}; ids = {n['id'] for n in NUEVAS}
resto = [dict(porId[i], seccion='importante') for i in SIGUEN]
# El título del 27/12 daba por abierto el mercado; lo que entra en vigor el 4 de febrero es la ley. Fecha y fuente, las mismas.
corea = resto[0]
corea['titulo'] = 'Corea prepara las reglas de los valores en token para 2027'
corea['en'] = dict(corea['en'], titulo='South Korea prepares its token securities rules for 2027')
assert len(corea['titulo']) <= 60 and len(corea['en']['titulo']) <= 60
sale = [i for i in porId if i not in SIGUEN and i not in ids]
ns = NUEVAS + resto
assert len(ns) == 24 and len({n['imagen'] for n in ns}) == 24, 'foto repetida en la edición'
d['noticias'] = ns; d['actualizadoEl'] = HOY
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
open(RL, 'w', encoding='utf-8').write(json.dumps(dict(sorted(usadas.items())), ensure_ascii=False, indent=1) + '\n')
if sale:
    json.dump({'fecha': HOY, 'nota': 'Edición del 28/12/2026 con el documento maestro de la dirección: 12 piezas, todas en «hoy» con la fecha de su fuente; una es del 27/12.',
      'documento': 'RWAdar_2026-12-28_Investigacion_Maestra_V2_Claude.md, noticias N01 a N12', 'entra': [n['id'] for n in NUEVAS], 'sale': sale, 'bajanAImportante': SIGUEN,
      'fuentesBloqueadas': [{'url': L['n12-streetinsider']['url'], 'http': 403, 'nota': 'No se elude: la noticia de Marex va con The Block y la portada de Marex.'},
        {'url': L['n04-kantei']['url'], 'http': 404, 'nota': 'El plan japonés va con NADA NEWS.'}]},
      open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(os.path.join(AQUI, 'edicion.json'), 'a').write('\n')
print('entran', len(NUEVAS), '· salen', len(sale))
