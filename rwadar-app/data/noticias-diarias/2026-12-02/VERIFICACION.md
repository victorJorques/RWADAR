# Verificación de las noticias del sector · 02/12/2026 (pase 1)

**Veredicto: conforme.** Las ocho noticias se sostienen con lo que dice hoy su
fuente. No hace falta corregir nada.

- Edición verificada: `editor/noticias-2026-12-02.json`, SHA-256
  `cd5f40b4f176a2e8ba6c31dad00f1d8a10bec02d4f9ebb1165f3babdd857a7b8`.
- Guía de titulares leída: `rwadar-editorial-source/noticias/GUIA-TITULARES.md`.
- Abrí yo cada fuente el 02/12/2026 entre las 10:09:41 y las 10:09:49 UTC. Todas
  respondieron con HTTP 200. En seis de ellas la huella no coincide con la del
  inventario del programa (son páginas que cambian en cada carga); comparé el
  texto y dice lo mismo.

## Resumen

| # | Noticia | Sección | Fecha | Veredicto |
| --- | --- | --- | --- | --- |
| 1 | La Bolsa de Hong Kong prueba créditos de carbono en tokens | hoy | 02/12 | confirmada |
| 2 | Caimán supera los 1.500 millones de dólares en tokens | hoy | 01/12 | confirmada |
| 3 | Uphold compra la alemana DLT Finance para valores en tokens | hoy | 01/12 | confirmada |
| 4 | KuCoin suma cinco tokens de acciones, de Alphabet a Micron | importante | 01/12 | confirmada |
| 5 | Euroclear France podrá liquidar valores tokenizados | importante | 27/11 | confirmada |
| 6 | La CNMV inscribe una emisión tokenizada de 2,5 millones | importante | 27/11 | confirmada |
| 7 | Reental repone con dinero propio los 499.000 USDT robados | importante | 24/11 | confirmada |
| 8 | El BCE aceptará ciertos valores tokenizados en garantía | importante | 23/11 | confirmada |

Comprobaciones de conjunto:

- **«Hoy»**: las tres de la sección son de hoy (HKEX) o de ayer (Caimán, Uphold). Correcto.
- **Titulares**: todos tienen 60 caracteres o menos en las dos lenguas (el más
  largo, 59). No llevan punto final, signos de exclamación, promesas ni
  exageraciones.
- **Sin personas**: leí enteros el titular, el resumen, «por qué importa» y el
  título informativo de cada noticia, en castellano y en inglés. Solo aparecen
  empresas, organismos e índices. Las citas de abajo tampoco nombran a nadie.
- **Fotos**: ninguna se repite. Las seis fotos reales tienen en
  `rwadar-site/datos/fotos-noticias.json` el mismo autor, la misma licencia, la
  misma página de Commons y la misma descripción que en `fotos.json`. Ningún
  texto las presenta como foto del hecho. Las dos escenas de IA (Caimán y
  Euroclear) están bien elegidas: las fotos reales del tema o engañarían
  (fachada del Tesoro de EE. UU. o monedas de euro para unos fondos en dólares
  de Caimán; sede de la Comisión Europea para una decisión del supervisor
  francés) o ya las usan otras noticias de la edición (las dos de servidores).
- **Lo que falta**: en el barrido no hay nada de hoy ni de ayer más importante
  que lo elegido. Lo nuevo es un premio de periodismo de la CNMV, una nota de
  ESMA sobre la IA en los servicios de inversión y anuncios del BOE ajenos al
  sector.
- **Heredadas** (Euroclear, CNMV y BCE): el texto es idéntico al publicado;
  solo cambian la fecha de consulta y, en Euroclear, la foto.

## Noticia a noticia

### 1 · La Bolsa de Hong Kong prueba créditos de carbono en tokens — confirmada

- URL: https://www.hkex.com.hk/News/News-Release/2026/261202news?sc_lang=en
- Hora: 2026-12-02T10:09:41Z · HTTP 200 · SHA-256 `f01925818363ae07e9ca1856c8c84d1224040f793ee9fd565a1900a3b22880cc`
- Cita: «Hong Kong Exchanges and Clearing Limited (HKEX) is pleased to announce
  today (Wednesday) the successful completion of a tokenised carbon credit pilot
  on its Core Climate marketplace that leverages a tokenisation platform
  currently under development by HKEX.»
- El comunicado tiene fecha del 02/12/2026. Respalda que fue una operación
  fuera de mercado entre dos usuarios de Core Climate, que HKEX estudia usar la
  plataforma con otros activos y que prepara para 2027 un piloto con bancos de
  financiación con recibos de almacén tokenizados. Comprador y vendedor son
  empresas, así que «prueba entre empresas» es correcto.
- Foto: `real-sala-servidores-bastidores` (sala de servidores). Ilustra bien la
  plataforma de tokenización. No es la de la portada de ayer.

### 2 · Caimán supera los 1.500 millones de dólares en tokens — confirmada

- URL: https://caymanfinance.ky/2026/12/01/cayman-islands-tokenised-real-world-assets-surpass-us1-5bn/
- Hora: 2026-12-02T10:09:45Z · HTTP 200 · SHA-256 `8102e29ba434168247376684ab8760ab6f26a59106d42860bccf5a2aa8d0972d`
- Cita: «The Cayman Islands continues to strengthen its position as a leading
  jurisdiction for tokenised investment products, with the value of tokenised
  real-world assets attributed to Cayman Islands-domiciled issuers now
  exceeding US$1.5bn.»
- La nota se publicó el 01/12/2026. Respalda que los datos son de RWA.xyz, que
  hay 15 fondos registrados ante CIMA frente a 9 en abril, que cita el fondo de
  liquidez en dólares de Fidelity International y que la cifra excluye los
  fondos cuyo administrador de tokens está regulado en otra jurisdicción.
- Foto: `fondos-liquidez` (IA: un puerto con veleros de noche). Encaja y no
  engaña.
- Nota menor, que no cambia el veredicto: la ficha da a la fuente el tipo
  «organismo». Cayman Finance es una asociación del sector, no un organismo
  público. El resumen la describe bien.

### 3 · Uphold compra la alemana DLT Finance para valores en tokens — confirmada

- URL: https://www.dlt-finance.com/news/dltfinance-joins-uphold
- Hora: 2026-12-02T10:09:45Z · HTTP 200 · SHA-256 `2b42ec80690394d02ea96292132a0c949153a30650d137ac417e05622fa4f43b`
  (igual que en el inventario)
- Cita: «Uphold, a leading infrastructure provider for onchain finance, today
  announced it has completed the acquisition of DLT Finance, a
  Germany-headquartered, Bafin-licensed financial services firm and onchain
  securities infrastructure provider.»
- El comunicado tiene fecha del 01/12/2026. Respalda las nueve licencias MiFID,
  la autorización MiCA, la «sola conexión» para bancos, brókeres y fintechs, y
  la autorización MiCA de Uphold del Banco de Portugal.
- Foto: `real-bolsa-francfort-toro-oso` (toro y oso ante la Bolsa de
  Fráncfort). DLT Finance tiene su sede en Fráncfort y la noticia trata de
  mercados de valores, así que la foto ilustra el tema sin decir lo contrario.

### 4 · KuCoin suma cinco tokens de acciones, de Alphabet a Micron — confirmada

- URL: https://www.kucoin.com/announcement/en-kucoin-spot-to-list-tokenized-stocks-googlx-spyx-qqqx-sndkx-and-mux
- Hora: 2026-12-02T10:09:46Z · HTTP 200 · SHA-256 `a613bfdbacecd69aacaa8b9bd5c4c18606e5a4ad67e5b9cbb90f73e42478579b`
- Cita: «KuCoin is proud to announce 5 new tokenized stock assets coming to our
  Spot Trading platform. [...] Each xStock token is fully collateralized 1:1 by
  the corresponding underlying asset held with a regulated custodian.»
- El anuncio tiene fecha del 01/12/2026 y la negociación abrió ese día. Los pares
  son contra USDT y los depósitos van por la red Solana (SOL-SPL). La fuente
  avisa de que solo está disponible en jurisdicciones admitidas y de que los
  tokens recién listados pueden moverse mucho de precio. El anuncio llama
  «tokenized stocks» a los cinco, también a los ligados al S&P 500 y al Nasdaq.
- Foto: `real-bolsa-nueva-york-fachada`, la foto real que la guía asigna a las
  acciones tokenizadas.

### 5 · Euroclear France podrá liquidar valores tokenizados — confirmada

- URL: https://www.amf-france.org/fr/reglementation/regles-professionnelles-approuvees/decision-dapprobation-des-modifications-de-regles-de-fonctionnement-du-depositaire-central-euroclear
- Hora: 2026-12-02T10:09:47Z · HTTP 200 · SHA-256 `9666aaf221f4ef24b5295a52fe29c43cb6d8277d86d3de8025235a097980fc9e`
  (igual que en el inventario)
- Cita, del documento enlazado en la página («Décision et règles», PDF, HTTP
  200 a las 10:10:39Z): «Sont approuvées les modifications des règles de
  fonctionnement du dépositaire central Euroclear France telles qu’annexées à
  la présente décision, visant à intégrer le système de règlement DLT D-FMI+ au
  sein du Système ESES France. [...] Elles entreront en vigueur à la date
  déterminée par Euroclear France.»
- La página tiene fecha del 27/11/2026 y la decisión se firmó en París el
  26/11/2026. Las reglas citan el régimen piloto DLT (Reglamento 2022/858) y dicen
  que D-FMI+ gestiona la parte de los valores y otra plataforma la del efectivo
  («Règlement en Jetons espèces»).
- Foto: `red-europea` (IA). Sustituye a la de servidores, que pasa a Reental.

### 6 · La CNMV inscribe una emisión tokenizada de 2,5 millones — confirmada

- URL: https://www.cnmv.es/portal/consultas/esi/erir_esi?lang=es&nif=A86796182
- Hora: 2026-12-02T10:09:48Z · HTTP 200 · SHA-256 `7c40020c00e486af56ce1aed52d377235e3150b1cec704320a06b32032127966`
- Cita: «a URSUS-3 CAPITAL, A.V., S.A. como entidad responsable de la
  inscripción y del registro de la emisión de obligaciones simples no
  convertibles, representada mediante sistemas basados en tecnología de
  registros distribuidos, con ISIN ES0306102007 e importe de 2.500.000 euros,
  realizada por TOKENKEY PROPERTIES, S.A.U., e inscrita en el Registro Mercantil
  el 2 de octubre de 2026.»
- La anotación tiene fecha del 27/11/2026 y sigue siendo la primera del
  registro. La advertencia de la CNMV («no implica que la CNMV haya validado las
  condiciones de la emisión ni la información facilitada por el emisor») está en
  la misma página.
- Foto: `real-cnmv-sede-madrid`, la sede del supervisor de la noticia.

### 7 · Reental repone con dinero propio los 499.000 USDT robados — confirmada

- URL: https://www.reental.co/corporate/incidente-seguridad-18-noviembre-2026
- Hora: 2026-12-02T10:09:49Z · HTTP 200 · SHA-256 `fb4cebc47bf36e627377d223fc3efeeaaec22740ec26eac28966e88a909c03c8`
- Cita: «Se han restituido íntegramente, con recursos propios de Reental, los
  aproximadamente 499.000 USDT sustraídos: 340.083,29 USDT de 1.149 wallets de
  distribución interna y 159.000 USDT de un contrato de terminación de
  proyecto.»
- Fecha: el texto visible no lleva fecha, pero los datos estructurados de la
  propia página dicen «a fecha del comunicado del 24 de noviembre de 2026». Por
  eso la fecha del 24/11 es correcta.
- Respalda el ataque del 18/11 a credenciales del equipo, los contratos
  afectados (reparto de rendimientos y cierre de un proyecto), que se
  recuperaron el 100 % de los tokens inmobiliarios y que la plataforma volvió a
  operar el 21/11. También que los USDT robados aún no se han recuperado, que
  los inmuebles y los derechos de los inversores siguen intactos, que no se
  hallaron robos desde las carteras personales y que estudian ampliar las
  auditorías externas. El titular redondea «aproximadamente 499.000» y el
  resumen dice «unos 499.000».
- Foto: `real-servidores-cables` (cables y servidores), adecuada para un
  incidente de ciberseguridad.

### 8 · El BCE aceptará ciertos valores tokenizados en garantía — confirmada

- URL: https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr261123~76b6f57b74.en.html
- Hora: 2026-12-02T10:09:49Z · HTTP 200 · SHA-256 `fa577a66bcaa95178b64da0acecfd3a6bc2dcdd38486b80af80d4f6e3077d741`
- Cita: «The Governing Council of the European Central Bank (ECB) has approved
  the acceptance of marketable assets issued on DLT platforms licensed under the
  EU DLT Pilot Regime Regulation as eligible collateral for Eurosystem credit
  operations, subject to specific Eurosystem requirements.»
- El comunicado tiene fecha del 23/11/2026 y prevé la aplicación para junio de
  2027. Los sistemas de liquidación tendrán que ofrecer liquidación en
  TARGET2-Securities.
- Foto: `real-bce-francfort`, la sede del autor de la noticia.
