# Verificación de las noticias del 2026-12-10 (pase 1)

Verificador independiente: no escribió ni eligió estas noticias. Abrió cada fuente por su cuenta el 10/12/2026 entre las 09:51 y las 09:53 UTC.

- Edición verificada: `noticias-2026-12-10.json`, SHA-256 `cd74d8918d78c8d7efae852107b97f982b8e76868c3dc28f0c2a9560b06d6047`
- Guía de titulares: presente (SHA-256 `a66a3734a9fc02d8eff274b5d8c299764c895f1fb787904770c4e84c0628707f`, el mismo que apunta titulares.json)
- **Veredicto: conforme.** Las 8 noticias quedan confirmadas, sin correcciones.

| Noticia | Titular | Fecha | Sección | Foto | Veredicto |
| --- | --- | --- | --- | --- | --- |
| `mufg-tokyo-garden-terrace-token-inmobiliario` | Siete plantas de Tokio, el mayor token inmobiliario de Japón | 2026-12-09 | hoy | `inmuebles-ciudad` | confirmada |
| `cboe-ondo-etf-tokenizados` | La bolsa del VIX estudia con Ondo llevar sus ETF a token | 2026-12-09 | hoy | `chicago-rio-amanecer` | confirmada |
| `bayernlb-bono-token-ciclo-completo` | Un bono en token completa su ciclo en el depósito de siempre | 2026-12-08 | importante | `munich-tejados` | confirmada |
| `qivalis-eurqi-37-bancos-socios` | 37 bancos ya emiten su euro en token: solo socios hasta 2027 | 2026-12-08 | importante | `real-monedas-euro-bandera` | confirmada |
| `dbs-oro-tokenizado-un-gramo-singapur` | DBS vende oro en token desde un gramo, solo en Singapur | 2026-12-08 | importante | `real-lingotes-oro-400oz` | confirmada |
| `superstate-aprime-apollo-fondo-token` | Crédito de Apollo en un fondo en token: no es para todos | 2026-12-03 | importante | `pagares-deuda` | confirmada |
| `hong-kong-contabilidad-activos-tokenizados` | Hong Kong: un token se contabiliza por lo que hay detrás | 2026-12-02 | importante | `documentos-consulta` | confirmada |
| `asx-austraclear-servicio-tokenizacion-consulta` | La bolsa australiana propone mover deuda en token de noche | 2026-11-30 | importante | `real-sala-servidores-bastidores` | confirmada |

## Fuente por fuente

### Siete plantas de Tokio, el mayor token inmobiliario de Japón

- Noticia: `mufg-tokyo-garden-terrace-token-inmobiliario`
- URL: https://prtimes.jp/main/html/rd/p/000000400.000036656.html
- Hora (UTC): 2026-12-10T09:51:47Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `b1e1a1c8b1fdd43ebb01639f2832620d572f722038e1dbafa53a9d0d102c0ec9`
- Cita de la fuente: «本STは、東京都千代田区に所在するランドマーク性の高い複合施設「東京ガーデンテラス紀尾井町」のオフィス専有部分の10階～16階の区分所有権および敷地の共有持分（持分割合約18.6%）（以下「投資対象不動産」）の不動産信託受益権（以下「本件不動産受益権」）を信託財産として受益証券発行信託を組成し、その受益権に係る証券情報・取引情報を「Progmat ST」を用いて管理する不動産セキュリティ・トークンであり、発行額は341億円と国内過去最大規模となりました。»

### La bolsa del VIX estudia con Ondo llevar sus ETF a token

- Noticia: `cboe-ondo-etf-tokenizados`
- URL: https://ondo.finance/blog/ondo-finance-and-cboe-global-markets-collaborate
- Hora (UTC): 2026-12-10T09:52:07Z
- HTTP: 200
- SHA-256 (texto visible, lector estándar): `fff6dac59c726f4609c70356493f12d5ae92aee948719142105de6c5b5127693`
- Cita de la fuente: «The collaboration will explore building infrastructure for the issuance, delivery, trading, and clearing of tokenized stocks, ETFs, and derivatives. It will start with Cboe-listed ETFs, and over time expand to explore trading tokenized stocks, as well as bringing 24/7 derivatives onchain.»
- Lectura: `curl` recibió un 403 (página de control de seguridad del servidor) a las 09:51:48 UTC y no se insistió con él. El lector estándar del proyecto (Chromium con su agente propio, sin sesión y sin cambiar nada) recibió un 200 directo, sin desafío, a las 09:52:07 UTC; el programa también la abrió con 200 (inventario-fuentes.json). El SHA-256 es el del texto visible que guardó el lector.

### Un bono en token completa su ciclo en el depósito de siempre

- Noticia: `bayernlb-bono-token-ciclo-completo`
- URL: https://www.bayernlb.de/internet/de/blb/resp/bayernlb_rd/nachricht_388493.jsp
- Hora (UTC): 2026-12-10T09:51:48Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `445aa7b03103124406eda9a8e710eb51506dc0bd02c38c990a8aca1ec562a9c9`
- Cita de la fuente: «Der Pilot umfasste den gesamten Lebenszyklus: Zeichnung, Verwahrung, Zinszahlung und Fälligkeit. Anlegerinnen und Anleger konnten die Anleihe über vertraute Prozesse zeichnen und in ihrem bestehenden Wertpapierdepot halten.»

### 37 bancos ya emiten su euro en token: solo socios hasta 2027

- Noticia: `qivalis-eurqi-37-bancos-socios`
- URL: https://qivalis.eu/press/news-es/qivalis-inicia-el-despliegue-por-fases-de-su-token-de-dinero-electronico-denominado-en-euros
- Hora (UTC): 2026-12-10T09:51:49Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `563972377a35624e96d298e5d05e2d2162d0fde648235dbfe2e96fc8feeb9b5e`
- Cita de la fuente: «Emisión de los primeros tokens de dinero electrónico, qivalis EUR (EURqi), en Ethereum para socios seleccionados, como parte de un despliegue gradual - Ampliación del acceso al mercado, con cotización en bolsas de criptoactivos prevista para principios de 2027 Ámsterdam, 8 de diciembre de 2026 – Qivalis, el emisor europeo de stablecoins propiedad conjunta de 37 bancos europeos de referencia»

### DBS vende oro en token desde un gramo, solo en Singapur

- Noticia: `dbs-oro-tokenizado-un-gramo-singapur`
- URL: https://www.dbs.com/newsroom/DBS_launches_tokenised_physical_gold_for_customers_in_Singapore_from_as_little_as_one_gram
- Hora (UTC): 2026-12-10T09:51:50Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `1df979ac138b4a09b47ebbc10a0dabc90facd28a8e9ae57c6679f3b7606fbdf6`
- Cita de la fuente: «Customers, including those in the retail and wealth segments, can now buy and sell PGT from as little as one gram (~SGD 160 as of 8 Dec 2026). Each PGT is backed by one gram of physical gold held in a dedicated DBS vault in Singapore.»

### Crédito de Apollo en un fondo en token: no es para todos

- Noticia: `superstate-aprime-apollo-fondo-token`
- URL: https://superstate.com/newsroom/superstate-launches-the-first-fund-dedicated-to-apollo-multi-asset-prime-securities
- Hora (UTC): 2026-12-10T09:51:50Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `25124226af179d9d8818cb940566e10c7db9b476e99a874e80a23dd7a25571f9`
- Cita de la fuente: «today announced the launch of a new open-ended fund managed by Superstate called APRIME, which gives qualified purchasers access to AMAPS (Apollo Multi-Asset Prime Securities), Apollo's rated, multi-asset structured credit program. APRIME is available in traditional book-entry and tokenized form on Tempo, Solana, and Ethereum»

### Hong Kong: un token se contabiliza por lo que hay detrás

- Noticia: `hong-kong-contabilidad-activos-tokenizados`
- URL: https://www.info.gov.hk/gia/general/202612/02/P2026120200247.htm
- Hora (UTC): 2026-12-10T09:51:51Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `be1d46623e56aa4dae4ecfdc2af155c0b618a040007f2d08b36d9b50b5ec95f5`
- Cita de la fuente: «Enterprises (including issuers and holders) must determine the applicable accounting treatment based on the economic substance and specific characteristics of the relevant products, including the nature of the asset, contractual rights and obligations, redemption arrangements, and the purpose for which it is held»

### La bolsa australiana propone mover deuda en token de noche

- Noticia: `asx-austraclear-servicio-tokenizacion-consulta`
- URL: https://www.asx.com.au/about/regulation/consultations-and-submissions
- Hora (UTC): 2026-12-10T09:51:52Z
- HTTP: 200
- SHA-256 (bytes recibidos con curl): `1edda2af83e4c1584fe9e05e2ac886c79715a0193fd8818dbc270649b60a8970`
- Cita de la fuente: «ASX released a consultation paper on proposed amendments to the Austraclear Regulations and related Procedures, Determinations and Practice Notes to support a new Tokenisation Service. The service would enable securities held in Austraclear to be held and transferred on a tokenised basis during an overnight session»

## Lo comprobado

- **Titulares** (castellano e inglés): dicen lo que dice su fuente, sin promesas ni exageraciones; ninguno pasa de 60 caracteres (máximo 60 en los dos idiomas); el elegido coincide con titulares.json y la foto también.
- **Resumen y «por qué importa»**: cada dato (cifras, fechas, quién hace qué, límites) está en la fuente. Donde no se puede probar un «no» se usa «no hemos hallado» o «no consta».
- **Fechas**: son las del documento de cada fuente (09/12, 09/12, 08/12, 08/12, 08/12, 03/12, 02/12 y 30/11). En «Hoy» solo hay dos noticias y las dos son de ayer, 09/12: correcto.
- **Fotos**: 8 distintas, ninguna repetida. Tres son reales (`real-monedas-euro-bandera`, `real-lingotes-oro-400oz`, `real-sala-servidores-bastidores`): su descripción tiene que ver con la noticia, nada las presenta como foto del hecho y su autor, licencia y página de Commons son los mismos en `rwadar-site/datos/fotos-noticias.json` y en fotos.json. Las otras cinco son escenas de IA de su tema; para ellas no hay en la biblioteca una foto real que encaje (las reales cercanas son de otro lugar u otra entidad: una urbanización de Alicante, la Bolsa de Nueva York, una pantalla de la Bolsa de Taiwán, el Tesoro de EE. UU., sedes de otros supervisores). La portada cambia de foto respecto a la de ayer.
- **Sin personas**: leídos enteros el titular, el resumen, «por qué importa» y el título informativo de las 8 noticias, en castellano y en inglés, y las citas de este informe: solo hay empresas, organismos y productos. Varias fuentes citan a directivos; la edición no recoge a ninguno.
- **Frente a lo publicado**: Cboe-Ondo, Qivalis y DBS siguen letra a letra como estaban (Qivalis y DBS pasan de «Hoy» a «Importante» porque son del 08/12). Las otras cinco son nuevas.

## Observaciones (no piden cambio)

- Qivalis: el cuerpo del comunicado dice «comenzará a emitir» y su titular, «inicia el despliegue»; sus puntos de cabecera anuncian la «emisión de los primeros tokens» para socios y la ficha de la empresa dice que «emite» EURqi. Se da por respaldado «ya emiten» y «empezó el 08/12 a emitir», como ya estaba publicado.
- Cboe-Ondo: «no hay producto, fecha ni autorización» se lee como lo que trae el anuncio, que solo habla de estudiar y evaluar; la frase siguiente ya usa «no consta» para lo que no se puede probar.
- Superstate: «inversores cualificados» traduce «qualified purchasers», una categoría legal de EE. UU.; «por qué importa» da el término original.

## Lo que falta

- CNMV, 09/12/2026 (de ayer, en barrido.json): «Advertencias de la CNMV de entidades no registradas». La nota advierte de 7 entidades sin registro, dos de ellas clones de entidades registradas en España. Toca de lleno a quien invierte desde España y la edición no lleva ningún aviso; a juicio del verificador pesa más que la consulta de ASX del 30/11. No cambia el veredicto.
