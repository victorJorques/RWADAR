"""Edición del 24/12/2026 (documento de la dirección del 24/12, apartado 5): entran 16 piezas, todas en «hoy» y las primeras, con la fecha
de su fuente. Dos no estaban en el documento y se han leído hoy: Asset Management One con Ondo (23/12) y el informe de París (23/12).
Las demás bajan a «importante»; se conservan las 6 del 21/12, Pythagore (que el documento pide) y KuCoin. Quedan en 24.
Cada pieza, leída hoy como visitante (fuentes/lecturas-noticias.json: URL, hora UTC, HTTP y SHA-256).
Escribe rwadar-site/datos/noticias-v2.json, fuentes/lecturas-noticias.json y edicion.json.
  python3 rwadar-app/data/verificaciones/2026-12-24-v2/noticias/montar.py"""
import glob, hashlib, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../../..'))
CICLO = os.path.dirname(AQUI)
RUTA = os.path.join(RAIZ, 'rwadar-site/datos/noticias-v2.json')
d = json.load(open(RUTA, encoding='utf-8'))
assert d['actualizadoEl'] in ('2026-12-21', '2026-12-24')
HOY = '2026-12-24'
RL = os.path.join(CICLO, 'fuentes', 'lecturas-noticias.json')
L = json.load(open(RL, encoding='utf-8')) if os.path.exists(RL) else {}
for p in sorted(glob.glob(os.path.join(CICLO, 'fuentes', 'lec-not-*.json'))): L.update(json.load(open(p, encoding='utf-8')))
usadas = {}
def dice(k, *xs):
    l = L[k]; p = os.path.join(CICLO, l['archivo']); usadas[k] = l
    if not os.path.exists(p): return    # las copias no van a Git; sus lecturas, sí
    assert l['http'] == 200 and l['horaUtc'].startswith(HOY) and hashlib.sha256(open(p, 'rb').read()).hexdigest() == l['sha256'], k
    c = re.sub(r'\s+', ' ', open(p, encoding='utf-8').read())
    for x in xs: assert x in c, (k, x)
dice('nt-amone', '2026 年 12 月 23 日', '覚書(Memorandum of Understanding', '日本および米国の居住者は利用対象外')
dice('nt-paris', 'Publicado 23 dic 2026', 'centro líder de acciones tokenizadas para 2030', 'establece 17 recomendaciones', 'hiciera permanente su programa piloto')
dice('nt-vaneck', 'December 22, 2026', 'available with a $1,000 minimum', 'You could lose money by investing in the Fund', 'directly through Superstate')
dice('nt-cnmvadv', '21/12/2026 HTTPS://ASTRALISFINANCIAL.WORLD (CLON)', 'NO GUARDA RELACIÓN CON ASTRALIS FINANCIAL SERVICES EAF, S.L.', 'NO GUARDA RELACIÓN CON ALANTRA EQUITIES SOCIEDAD DE VALORES, S.A.', 'INVESTORS GATE (CLON)')
dice('nt-boe', 'Reglamento UE 2022/858', '1 de enero de 2027')
dice('nt-circular', 'trimestral')
dice('nt-orbe', '5.614 ativos tokenizados emitidos desde 2012', 'R$ 13,55 bilhões', '684 novos ativos tokenizados no Brasil, somando R$ 6,87 bilhões', 'RWA Monitor')
dice('nt-safo', '18/12/2026', 'eurSAFO affiche 2,3 milliards de dollars', '462,6 millions de dollars', 'RWA.xyz')
dice('nt-equiniti', 'December 18, 2026', 'will not recommend enforcement action', 'typically takes several business days', 'The relief is limited to Section 5')
dice('nt-onyze', '17 DICIEMBRE 2026', 'cuando se completen los trámites societarios y administrativos pendientes')
dice('nt-inj', 'December 16, 2026', 'Neuberger Securitize High Income Tokenized Fund (HINC)', 'does not establish that the three funds are already accepted as collateral')
dice('nt-xhk', 'Publicado: 17/12/2026', 'suma 88 activos', 'custodio regulado', 'no publica la lista completa')
dice('nt-colombia', '21/12/2026', '«Ley Cripto Ya»', 'Registro Nacional del Mercado de Activos Virtuales', 'se archivó en junio de 2026')
dice('nt-fcaboe', '07/12/2026', 'joint roadmap of 18 initiatives', 'by mid-2028', 'Digital Securities Sandbox')
dice('nt-econ', '19 DE DICIEMBRE DE 2026', '38 votos contra 8', '300.000 millones de euros', 'tendrá que negociarse con el Consejo')
dice('nt-dtcc', '6 NOVEMBER 2026', 'live since 28 October with 20 participants', '34 eligible securities')
dice('nt-investre', '11 November 2026', '€22.8 billion Core STOXX Europe 600 fund', '$100,000 minimum', 'outside the US')

def N(k, fecha, id, cat, amb, foto, fuente, tipo, es, en):
    t, inf, r, p = es; te, infe, re_, pe = en
    return {'id': id, 'fecha': fecha, 'seccion': 'hoy', 'categoria': cat, 'ambito': amb, 'titulo': t, 'resumen': r, 'porQueImporta': p,
            'en': {'titulo': te, 'resumen': re_, 'porQueImporta': pe, 'tituloInformativo': infe},
            'fuente': {'nombre': fuente, 'url': L[k]['url'], 'tipo': tipo}, 'consultadaEl': HOY, 'tituloInformativo': inf, 'imagen': foto}

NUEVAS = [
 N('nt-amone', '2026-12-23', 'ondo-asset-management-one-etf-japon-2026-12-23', 'producto', 'Mundo', 'tokio-torres-oficinas',
   'Asset Management One: comunicado del 23/12/2026', 'empresa',
   ('Japón quiere sus ETF en token. Los japoneses, fuera',
    'Asset Management One y Ondo firman un acuerdo para estudiar la tokenización de ETF japoneses',
    'La gestora japonesa Asset Management One y Ondo han firmado un acuerdo para estudiar cómo llevar sus ETF a blockchain. Es un memorando: no hay producto, fecha ni condiciones. Se dirige a residentes de fuera de Japón y de EE. UU., porque la plataforma de Ondo no admite a los de esos dos países.',
    'Es la segunda gran gestora asiática que se acerca a Ondo este mes, tras la coreana Hanwha. Un acuerdo de estudio no es un lanzamiento: hoy no se puede comprar nada.'),
   ('Japan wants its ETFs as tokens. Not for the Japanese',
    'Asset Management One and Ondo sign an agreement to explore tokenising Japanese ETFs',
    'Japanese manager Asset Management One and Ondo have signed an agreement to explore taking its ETFs onto a blockchain. It is a memorandum: there is no product, date or terms. It targets residents outside Japan and the US, because Ondo’s platform does not admit residents of those two countries.',
    'It is the second large Asian manager to approach Ondo this month, after Korea’s Hanwha. An agreement to explore is not a launch: there is nothing to buy today.')),
 N('nt-paris', '2026-12-23', 'paris-acciones-tokenizadas-2030-informe-2026-12-23', 'regulacion', 'UE', 'paris-barrio-negocios-dia',
   'Cointelegraph en español, 23/12/2026', 'medio',
   ('París quiere ser la bolsa de las acciones en token en 2030',
    'Un grupo de trabajo francés propone convertir París en un centro de acciones tokenizadas para 2030',
    'Un grupo de trabajo del sector financiero francés propone que París sea un centro de acciones tokenizadas en 2030. Su informe, publicado por el Tesoro, el Banco de Francia y la AMF, hace 17 recomendaciones: pide que el régimen piloto de la UE sea permanente y que los países reconozcan igual estos valores.',
    'Son propuestas, no normas. Pero señalan lo que falta para comprar una acción en token con los mismos derechos en toda la UE: una ley común.'),
   ('Paris wants to be the home of tokenised shares by 2030',
    'French working group proposes making Paris a hub for tokenised shares by 2030',
    'A working group from France’s financial industry proposes making Paris a hub for tokenised shares by 2030. Its report, published by the Treasury, the Bank of France and the AMF, makes 17 recommendations: it asks for the EU pilot regime to become permanent and for countries to recognise these securities alike.',
    'These are proposals, not rules. But they point to what is missing before a tokenised share carries the same rights across the EU: a common law.')),
 N('nt-vaneck', '2026-12-22', 'vaneck-vltxx-vault-superstate-2026-12-22', 'producto', 'Mundo', 'real-tesoro-eeuu-fachada',
   'VanEck: comunicado del 22/12/2026', 'empresa',
   ('VanEck abre un fondo en token desde 1.000 dólares',
    'VanEck lanza con Superstate su fondo monetario tokenizado VLTXX, representado por el token VAULT',
    'VanEck lanzó el 22/12 VLTXX, un fondo monetario registrado en EE. UU. que tiene efectivo, deuda pública y repos. Cada token VAULT es una participación y se entra desde 1.000 dólares en la plataforma de Superstate. Busca mantener 1 dólar por participación, pero no lo asegura: se puede perder dinero.',
    'Otros fondos parecidos piden 100.000 dólares o más. No está confirmado que se pueda contratar desde España: su ficha en RWAdar lo dice.'),
   ('VanEck opens a tokenised fund from 1,000 dollars',
    'VanEck launches its tokenised money market fund VLTXX with Superstate, represented by the VAULT token',
    'On 22/12 VanEck launched VLTXX, a US-registered money market fund holding cash, government debt and repos. Each VAULT token is one share, with a 1,000 dollar minimum on Superstate’s platform. It seeks to keep a 1 dollar share price but cannot assure it: you can lose money.',
    'Similar funds ask for 100,000 dollars or more. Access from Spain is not confirmed: its RWAdar page says so.')),
 N('nt-cnmvadv', '2026-12-21', 'cnmv-clones-astralis-alantra-diciembre-2026', 'riesgo', 'España', 'real-cnmv-entrada-edison',
   'CNMV: listado de advertencias (14 y 21/12/2026)', 'regulador',
   ('¿Tu asesor es el de verdad? La CNMV avisa de tres clones',
    'La CNMV advierte de webs que se hacen pasar por entidades registradas, el 14 y el 21 de diciembre',
    'La CNMV avisó el 21/12 de una web que imita a Astralis Financial Services y, el 14/12, de otras dos que copian los nombres de Alantra e Investors Gate. Las firmas auténticas no tienen relación con esas webs. En las mismas fechas advirtió de otras seis entidades no registradas.',
    'Un clon usa el nombre y el número de registro de una entidad real. Antes de enviar dinero, busca la web oficial en el registro de la CNMV y llama al teléfono que consta allí.'),
   ('Is your adviser the real one? Spain warns of three clones',
    'Spain’s CNMV warns of websites posing as registered firms, on 14 and 21 December',
    'On 21/12 the CNMV warned of a website imitating Astralis Financial Services and, on 14/12, of two others copying the Alantra and Investors Gate names. The genuine firms have no link to those websites. On the same dates it also warned of six other unregistered entities.',
    'A clone uses the name and registration number of a real firm. Before sending money, look up the official website in the CNMV register and call the phone number listed there.')),
 N('nt-boe', '2026-12-21', 'cnmv-circular-3-2026-infraestructuras-dlt', 'regulacion', 'España', 'real-bolsa-madrid-fachada',
   'BOE: Circular 3/2026 de la CNMV (21/12/2026)', 'organismo',
   ('Los mercados en blockchain rendirán cuentas como la Bolsa',
    'La Circular 3/2026 de la CNMV incluye a los mercados DLT en las normas contables de las infraestructuras',
    'El BOE publicó el 21/12 la Circular 3/2026 de la CNMV. Incluye a los mercados autorizados con el régimen piloto europeo de blockchain en las normas contables de las infraestructuras españolas, con cuentas trimestrales. Entra en vigor el 1 de enero de 2027.',
    'En España hay dos: Securitize Europe y Bit2Me STX. La norma vigila las cuentas de quien lleva el mercado; no avala lo que se negocie dentro ni asegura que haya compradores.'),
   ('Blockchain markets in Spain will report like an exchange',
    'CNMV Circular 3/2026 brings DLT markets under the accounting rules for market infrastructures',
    'On 21/12 Spain’s official gazette published CNMV Circular 3/2026. It brings markets authorised under the EU blockchain pilot regime into the accounting rules for Spanish market infrastructures, with quarterly accounts. It takes effect on 1 January 2027.',
    'Spain has two: Securitize Europe and Bit2Me STX. The rule covers the accounts of whoever runs the market; it does not endorse what trades there or ensure there will be buyers.')),
 N('nt-colombia', '2026-12-21', 'colombia-ley-cripto-ya-proyecto-2026-12-15', 'regulacion', 'Mundo', 'medellin-calle-arboles',
   'NAVIRDO: radar regulatorio del 21/12/2026', 'medio',
   ('Colombia vuelve a intentar su ley cripto',
    'Congresistas colombianos presentan el proyecto «Ley Cripto Ya» para los proveedores de activos virtuales',
    'Un grupo de congresistas presentó el 15/12 el proyecto «Ley Cripto Ya». Propone un registro nacional a cargo de la Superintendencia Financiera, separar el dinero de los clientes del de la empresa y sanciones. El proyecto anterior se archivó en junio tras aprobar un solo debate.',
    'Todavía no hay ley: quien ofrece estos servicios en Colombia no tiene ese registro. Si se aprobara, el Gobierno tendría seis meses para reglamentarla.'),
   ('Colombia tries again with its crypto law',
    'Colombian lawmakers file the «Ley Cripto Ya» bill for virtual asset service providers',
    'On 15/12 a group of lawmakers filed the «Ley Cripto Ya» bill. It proposes a national register run by the financial supervisor, keeping client money separate from the firm’s, and penalties. The previous bill was shelved in June after passing only one debate.',
    'There is no law yet: firms offering these services in Colombia have no such register. If passed, the government would have six months to write the detailed rules.')),
 N('nt-orbe', '2026-12-20', 'brasil-5614-activos-tokenizados-2026-12-20', 'mercado', 'Mundo', 'rio-centro-bahia',
   'Orbe Finance, con datos de RWA Monitor (20/12/2026)', 'medio',
   ('Brasil ya suma 5.614 activos en token: qué hay dentro',
    'Brasil acumula 5.614 activos tokenizados desde 2012, por unos 13.550 millones de reales',
    'Brasil ha emitido 5.614 activos tokenizados desde 2012, por unos 13.550 millones de reales, según RWA Monitor. Solo hasta julio de 2026 se registraron 684, por 6.870 millones. La mayoría dan derechos de cobro, como facturas o participaciones, y no la propiedad de un inmueble.',
    'La media de 2026 ronda los 10 millones de reales por emisión: son operaciones grandes, no para el pequeño ahorrador. La cifra es lo emitido, no lo que sigue vivo.'),
   ('Brazil already counts 5,614 tokenised assets: what is inside',
    'Brazil totals 5,614 tokenised assets since 2012, worth about 13.55 billion reais',
    'Brazil has issued 5,614 tokenised assets since 2012, worth about 13.55 billion reais, according to RWA Monitor. In 2026, up to July, 684 were registered, worth 6.87 billion. Most give economic claims, such as receivables or stakes, not ownership of a property.',
    'The 2026 average is around 10 million reais per issue: these are large deals, not for small savers. The figure is what has been issued, not what is still outstanding.')),
 N('nt-econ', '2026-12-19', 'econ-parlamento-europeo-umbral-dlt-300000-millones', 'regulacion', 'UE', 'real-parlamento-europeo-bruselas',
   'TokenPiso, 19/12/2026', 'medio',
   ('Europa quiere más sitio para los mercados en blockchain',
    'La comisión ECON del Parlamento Europeo apoya subir a 300.000 millones el umbral del régimen piloto DLT',
    'La comisión de Asuntos Económicos del Parlamento Europeo votó el 7/12, por 38 votos a 8, subir a 300.000 millones de euros el tope del régimen piloto para mercados en blockchain. También quiere que los supervise directamente la ESMA. No es ley: falta negociarlo con el Consejo.',
    'Afecta a los dos mercados españoles autorizados, Securitize Europe y Bit2Me STX. Un tope más alto deja crecer al mercado, pero no trae por sí solo compradores.'),
   ('Europe wants more room for blockchain markets',
    'European Parliament’s ECON committee backs raising the DLT pilot threshold to 300 billion euros',
    'On 7/12 the European Parliament’s economic affairs committee voted, 38 to 8, to raise the cap on the pilot regime for blockchain markets to 300 billion euros. It also wants ESMA to supervise them directly. It is not law: it still has to be negotiated with the Council.',
    'It affects Spain’s two authorised markets, Securitize Europe and Bit2Me STX. A higher cap lets the market grow, but does not bring buyers by itself.')),
 N('nt-safo', '2026-12-18', 'spiko-amundi-eursafo-2300-millones', 'mercado', 'UE', 'real-monedas-euro-bandera',
   'Boursorama (Cryptoast), 18/12/2026', 'medio',
   ('El fondo en euros de Spiko y Amundi ya mide 2.300 millones',
    'La clase en euros de SAFO, el fondo tokenizado de Spiko y Amundi, llega a 2.300 millones de dólares',
    'La clase en euros de SAFO, el fondo tokenizado de Spiko y Amundi, sumaba 2.300 millones de dólares el 18/12, según RWA.xyz: un tamaño parecido al de BUIDL, el fondo de BlackRock. La clase en dólares tenía otros 462,6 millones.',
    'Un fondo europeo y en euros se pone a la altura del más conocido de EE. UU. El tamaño no dice si te conviene: mira en su ficha qué compra y cómo se sale.'),
   ('Spiko and Amundi’s euro fund has reached 2.3 billion',
    'The euro share class of SAFO, Spiko and Amundi’s tokenised fund, reaches 2.3 billion dollars',
    'The euro share class of SAFO, the tokenised fund from Spiko and Amundi, stood at 2.3 billion dollars on 18/12, according to RWA.xyz: about the size of BUIDL, BlackRock’s fund. The dollar class held another 462.6 million.',
    'A European fund in euros now matches the best-known US one in size. Size does not tell you whether it suits you: check its page for what it buys and how you exit.')),
 N('nt-equiniti', '2026-12-18', 'sec-equiniti-conversion-acciones-token-2026-12-18', 'regulacion', 'Mundo', 'real-sec-washington',
   'Davis Polk, abogados de Equiniti (18/12/2026)', 'empresa',
   ('De acción a token casi al instante: la SEC no lo frena',
    'El personal de la SEC no se opone al programa de Equiniti para pasar acciones a token y al revés',
    'El personal de la SEC respondió el 18/12 que no actuará contra las empresas que usen el programa de Equiniti para convertir sus acciones en token, o al revés, sin registrar cada cambio. Hoy ese paso suele tardar varios días; en ciertos casos podrá ser casi inmediato, a cualquier hora.',
    'Aquí el token es la acción, anotada en los libros de la empresa, no una copia que sigue su precio. La respuesta solo cubre una parte de la ley y la cuenta el despacho que la pidió.'),
   ('Share to token almost instantly: the SEC does not object',
    'SEC staff do not object to Equiniti’s programme to move shares into tokens and back',
    'On 18/12 SEC staff replied that they will not act against companies using Equiniti’s programme to turn their shares into tokens, or back, without registering each change. That step usually takes several days today; in some cases it could be near-instant, at any hour.',
    'Here the token is the share, recorded in the company’s books, not a copy that tracks its price. The reply covers only one part of the law and is reported by the law firm that asked for it.')),
 N('nt-onyze', '2026-12-17', 'onyze-anuncia-autorizacion-mica-cnmv', 'regulacion', 'España', 'movil-cartera-mesa',
   'BitDiario, 17/12/2026', 'medio',
   ('Onyze anuncia su permiso MiCA. Aún no puede empezar',
    'Onyze anuncia la autorización MiCA de la CNMV y espera a completar los trámites para operar',
    'La española Onyze anunció el 15/12 que la CNMV la ha autorizado como proveedor de criptoactivos con MiCA, para custodiar, ejecutar y transmitir órdenes y transferir. Según la empresa, podrá empezar cuando acabe los trámites pendientes y su inscripción.',
    'Trabaja para bancos y entidades, no para particulares. Hasta que conste en el registro, en RWAdar aparece como «anunciado»: un comunicado de la empresa no sustituye al registro.'),
   ('Onyze announces its MiCA permit. It cannot start yet',
    'Onyze announces MiCA authorisation from the CNMV and awaits final steps before operating',
    'Spain’s Onyze announced on 15/12 that the CNMV has authorised it as a crypto-asset provider under MiCA, covering custody, executing and passing on orders, and transfers. The company says it can start once it completes pending formalities and its registration.',
    'It serves banks and institutions, not private individuals. Until it appears in the register, RWAdar shows it as «announced»: a company statement does not replace the register.')),
 N('nt-xhk', '2026-12-17', 'xstocks-88-acciones-hong-kong-2026-12-16', 'producto', 'Mundo', 'hong-kong-bahia-dia',
   'Observatorio Blockchain, 17/12/2026', 'medio',
   ('88 empresas de Hong Kong, en token. La lista no se publica',
    'xStocks suma 88 tokens de acciones cotizadas en Hong Kong con GTN',
    'xStocks, la marca de acciones en token del grupo de Kraken, anunció el 16/12 otros 88 tokens de empresas que cotizan en Hong Kong. Dice que cada uno se respalda con acciones reales en un custodio regulado. El comunicado no da la lista completa de empresas.',
    'Un xStock sigue el precio de la acción, pero no te hace accionista. Qué tokens se pueden comprar depende del país: mira la ficha de Kraken xStocks en RWAdar.'),
   ('88 Hong Kong companies as tokens. The list is not published',
    'xStocks adds 88 tokens of Hong Kong-listed shares with GTN',
    'xStocks, the tokenised share brand of Kraken’s group, announced on 16/12 another 88 tokens of companies listed in Hong Kong. It says each is backed by real shares held with a regulated custodian. The statement does not give the full list of companies.',
    'An xStock tracks the share price but does not make you a shareholder. Which tokens you can buy depends on your country: see the Kraken xStocks page on RWAdar.')),
 N('nt-inj', '2026-12-16', 'securitize-tres-fondos-injective-2026-12-16', 'producto', 'Mundo', 'nueva-york-midtown-manana',
   'ChainReport, sobre el anuncio de Securitize del 16/12/2026', 'medio',
   ('Tres fondos de crédito en token estrenan red: Injective',
    'Securitize lleva a la red Injective los fondos tokenizados HINC, STAC y SCOPE',
    'Securitize anunció el 16/12 que tres fondos llegan a la red Injective: HINC, de deuda de alto riesgo; STAC, de préstamos a empresas empaquetados; y SCOPE, de crédito privado de Hamilton Lane. Solo para inversores que cumplan sus requisitos en los países permitidos.',
    'La idea es poder usarlos como garantía de préstamos, pero el anuncio no dice que ya se acepten. Estar en otra red no cambia el riesgo del fondo ni quién puede entrar.'),
   ('Three tokenised credit funds reach a new network: Injective',
    'Securitize brings the tokenised funds HINC, STAC and SCOPE to the Injective network',
    'On 16/12 Securitize announced that three funds are reaching the Injective network: HINC, high-yield debt; STAC, packaged corporate loans; and SCOPE, Hamilton Lane private credit. Only for investors who meet its requirements in permitted countries.',
    'The aim is to use them as loan collateral, but the announcement does not say they are accepted yet. Being on another network does not change the fund’s risk or who can enter.')),
 N('nt-fcaboe', '2026-12-07', 'fca-banco-inglaterra-hoja-ruta-tokenizacion-2028', 'regulacion', 'Mundo', 'londres-city-piedra',
   'Autoridad de Conducta Financiera, 07/12/2026', 'regulador',
   ('Londres pone fecha a los valores en token: 2028',
    'La FCA y el Banco de Inglaterra publican una hoja de ruta con 18 medidas para la tokenización',
    'La FCA y el Banco de Inglaterra publicaron el 7/12 una hoja de ruta con 18 medidas. Prevén un régimen permanente para emitir y liquidar valores tokenizados a mediados de 2028 y conectarlos ese año con el dinero del banco central. Mientras, las empresas pueden usar su entorno de pruebas.',
    'Reino Unido da un calendario mientras la UE aún negocia el suyo. Es para el mercado mayorista: bancos, gestoras e infraestructuras, no una puerta para particulares.'),
   ('London sets a date for tokenised securities: 2028',
    'The FCA and the Bank of England publish a roadmap with 18 measures for tokenisation',
    'On 7/12 the FCA and the Bank of England published a roadmap with 18 measures. They plan a permanent regime for issuing and settling tokenised securities by mid-2028, linked that year to central bank money. Meanwhile, firms can use their sandbox.',
    'The UK has a timetable while the EU is still negotiating its own. It is for the wholesale market: banks, managers and infrastructures, not a door for private individuals.')),
 N('nt-investre', '2026-11-11', 'amundi-stoxx600-schroders-emergentes-token', 'producto', 'UE', 'real-bolsa-francfort-toro-oso',
   'Investre, 11/11/2026', 'empresa',
   ('Amundi y Schroders: dos fondos en token, dos caminos',
    'Amundi tokeniza una clase de su fondo STOXX Europe 600 y Schroders llega a Solana con un vehículo externo',
    'En noviembre, Amundi creó una clase en token de su fondo STOXX Europe 600, de 22.800 millones de euros. El de Schroders, de deuda emergente, llegó a Solana de otra forma: un vehículo de las Islas Vírgenes compra el fondo y emite el token, desde 100.000 dólares y solo para profesionales de fuera de EE. UU.',
    'En el primero tienes una participación del fondo europeo; en el segundo, un token de otra sociedad. Se parecen en la pantalla, pero tus derechos no son los mismos.'),
   ('Amundi and Schroders: two tokenised funds, two routes',
    'Amundi tokenises a STOXX Europe 600 fund share class and Schroders reaches Solana via an outside vehicle',
    'In November, Amundi created a tokenised share class of its 22.8 billion euro STOXX Europe 600 fund. Schroders’ emerging market debt fund reached Solana another way: a British Virgin Islands vehicle buys the fund and issues the token, from 100,000 dollars, only for professionals outside the US.',
    'With the first you hold a share of the European fund; with the second, a token from another company. They look alike on screen, but your rights are not the same.')),
 N('nt-dtcc', '2026-11-06', 'dtcc-tokenizacion-produccion-morgan-stanley', 'mercado', 'Mundo', 'manhattan-calle-piedra',
   'Meridial, 06/11/2026', 'empresa',
   ('El almacén de Wall Street ya guarda acciones en token',
    'El servicio de tokenización de DTCC funciona desde el 28 de octubre con 20 participantes',
    'El servicio de tokenización de DTCC, donde se registran casi todos los valores de EE. UU., funciona desde el 28/10 con 20 participantes y 34 valores admitidos: acciones del Russell 1000, ETF y deuda del Tesoro. Morgan Stanley dice ser de los primeros bancos en usarlo.',
    'No es una copia creada por un tercero: la hace la propia infraestructura del mercado. Por ahora es para entidades participantes, no para particulares.'),
   ('Wall Street’s vault now holds shares as tokens',
    'DTCC’s tokenisation service has been live since 28 October with 20 participants',
    'The tokenisation service of DTCC, where almost all US securities are recorded, has been live since 28/10 with 20 participants and 34 eligible securities: Russell 1000 shares, ETFs and Treasuries. Morgan Stanley says it is among the first banks to use it.',
    'It is not a copy made by a third party: the market’s own infrastructure creates it. For now it is for participating institutions, not private individuals.')),
]
usadas['nt-boe'] = L['nt-boe']
for n in NUEVAS:
    for x in (n, n['en']):
        assert len(x['titulo']) <= 60 and len(x['resumen']) <= 320 and len(x['porQueImporta']) <= 240, (n['id'], len(x['titulo']), len(x['resumen']), len(x['porQueImporta']))
ids = {n['id'] for n in NUEVAS}
ns = [n for n in d['noticias'] if n['id'] not in ids]
antes = [n['id'] for n in ns if n['seccion'] == 'hoy']
SIGUEN = ('euroclear-banque-france-pythagore-neu-cp', 'kucoin-global-ue-transacciones-18-diciembre')
for n in ns:
    n['seccion'] = 'importante'
    if n['id'] == SIGUEN[0]: n['imagen'] = 'oficina-financiera-dia'   # la de París pasa a la noticia de hoy
ns = sorted(ns, key=lambda n: (n['id'] in SIGUEN or n['fecha'] == '2026-12-21', n['fecha']), reverse=True)
cabe = 24 - len(NUEVAS)
sale = ns[cabe:]
ns = NUEVAS + sorted(ns[:cabe], key=lambda n: n['fecha'], reverse=True)
assert len(ns) == 24 and len({n['imagen'] for n in ns}) == 24, 'foto repetida en la edición'
d['noticias'] = ns
d['actualizadoEl'] = HOY
open(RUTA, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
open(RL, 'w', encoding='utf-8').write(json.dumps(dict(sorted(usadas.items())), ensure_ascii=False, indent=1) + '\n')
ed = {'fecha': HOY,
      'nota': 'Edición del 24/12/2026 con el documento de la dirección: 14 piezas del documento y 2 leídas hoy (Asset Management One–Ondo y el informe de París), todas en «hoy» con la fecha de su fuente. Ninguna fuente fecha hoy su noticia por la mañana.',
      'documento': 'RWADAR_ACTUALIZACION_PARA_CLAUDE_CODE_2026-12-24.md, apartado 5',
      'entra': [n['id'] for n in NUEVAS], 'sale': [n['id'] for n in sale], 'bajanAImportante': antes,
      'fuera': [{'id': 'bit2me-stx-cnmv', 'motivo': 'Ya publicada el 10/11/2026.'},
                {'id': 'bce-garantia-dlt-2027', 'motivo': 'Ya publicada el 26/11/2026.'},
                {'id': 'franklin-euro-espana', 'motivo': 'Ya publicada el 26/11/2026.'},
                {'id': 'pythagore', 'motivo': 'Ya publicada el 15/12/2026; sigue en la edición.'},
                {'id': 'hinc-aave-horizon', 'motivo': 'Su fuente (CryptoBriefing) respondió 403 y no se elude.'}],
      'fuentesBloqueadas': [{'url': 'https://cryptobriefing.com/neuberger-berman-hinc-aave-horizon-collateral/', 'http': 403, 'nota': 'No se elude: la noticia queda fuera.'},
                            {'url': 'https://crypto.ro/en/news/kraken-extends-xstocks-eu-uk-hong-kong-listed-companies/', 'http': 403, 'nota': 'No se elude: la noticia va con Observatorio Blockchain.'},
                            {'url': 'https://www.solvendiabogados.com/blog/cnmv-advierte-clones-alantra-investors-gate/', 'http': 0, 'nota': 'No cargó: la noticia va con el listado oficial de la CNMV.'}]}
json.dump(ed, open(os.path.join(AQUI, 'edicion.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'edicion.json'), 'a').write('\n')
print('entra:', len(NUEVAS), '· sale:', len(sale), '· bajan:', len(antes))
