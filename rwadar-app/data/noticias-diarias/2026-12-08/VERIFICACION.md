# Verificación de las noticias del sector · 2026-12-08 · pase 1

**Veredicto: con_cambios** (7 correcciones en 2 noticias; las otras 6, confirmadas).

Edición verificada: `editor/noticias-2026-12-08.json`, SHA-256 `b89b993ffa142566d452b1f1e011e64bd1b9afcb9cb8acb1912393496440c1ad`.

Abrí yo mismo las ocho fuentes el 08/12/2026 hacia las 11:00 UTC: las ocho respondieron (HTTP 200), ninguna caída. Del foro Delving Bitcoin leí además el texto del tema en su versión `.json`, el texto crudo del primer mensaje, las 25 respuestas y el diagrama.

## Resumen

| Noticia | Veredicto | Titular | Foto | Fecha | Sin personas |
| --- | --- | --- | --- | --- | --- |
| `bitcoin-diseno-firmas-poscuanticas` | corregir | no respaldado tal cual | adecuada (`real-sala-servidores-bastidores`) | correcta (2026-12-07) | sí |
| `reino-unido-hoja-ruta-tokenizacion-2028` | confirmada | respaldado | adecuada (`real-servidores-cables`) | correcta (2026-12-07) | sí |
| `clearstream-euroclear-red-eurobonos` | confirmada | respaldado | adecuada (`real-bolsa-francfort-toro-oso`) | correcta (2026-12-07) | sí |
| `dtcc-broadridge-voto-acciones-tokenizadas` | confirmada | respaldado | adecuada (`real-bolsa-nueva-york-fachada`) | correcta (2026-12-07) | sí |
| `broadridge-repo-tokenizado-record-noviembre` | confirmada | respaldado | adecuada (`real-pantalla-cotizaciones-grafico`) | correcta (2026-12-03) | sí |
| `basilea-revisa-norma-cripto-bancos` | confirmada | respaldado | adecuada (`real-cajero-teclado`) | correcta (2026-12-03) | sí |
| `wintermute-alpaca-acciones-tokenizadas-24-7` | corregir | no respaldado tal cual | adecuada (`acciones-movil`) | correcta (2026-12-03) | sí |
| `hkex-piloto-creditos-carbono-tokenizados` | confirmada | respaldado | adecuada (`planeta-noche`) | correcta (2026-12-02) | sí |

«Hoy» es correcto: las dos noticias de «hoy» son del 07/12 (ayer). Ninguna foto se repite. Las seis fotos reales llevan en `rwadar-site/datos/fotos-noticias.json` el mismo autor, licencia y página de Commons que en `fotos.json`; ningún texto las presenta como foto del hecho. Las dos escenas de IA (`acciones-movil`, `planeta-noche`) valen: las fotos reales de sus temas ya están usadas en la edición o serían de otra bolsa.

Sin personas: leí entero cada titular, resumen, «por qué importa» y título informativo, en castellano y en inglés, y no hay ningún nombre de persona física, cargo con nombre, correo ni teléfono. Las citas de abajo tampoco los llevan.

## Correcciones que pido

- **`bitcoin-diseno-firmas-poscuanticas` · `titulo`**
  - Antes: «Bitcoin ya tiene diseño para cambiar su criptografía»
  - Después: «Diez desarrolladores proponen nuevas firmas para Bitcoin»
  - Motivo: La fuente es la propuesta de diez desarrolladores en un foro («we propose»), sin aprobar y en discusión: «Bitcoin ya tiene diseño» suena a hecho de toda la red (guía § 1, reglas 2 y 6). Se pone la segunda propuesta del editor.
- **`bitcoin-diseno-firmas-poscuanticas` · `en.titulo`**
  - Antes: «Bitcoin now has a design to change its cryptography»
  - Después: «Ten developers propose new signatures for Bitcoin»
  - Motivo: Lo mismo en inglés: el sujeto exacto son diez desarrolladores que proponen («we propose»), no Bitcoin.
- **`bitcoin-diseno-firmas-poscuanticas` · `resumen`**
  - Antes: «Diez desarrolladores de Bitcoin publicaron el 07/12 un diseño de alto nivel para pasar a una criptografía más segura: un nuevo tipo de dirección con firmas basadas en funciones hash (SHRINCS) y una curva elíptica más grande (P-521).»
  - Después: «Diez desarrolladores de Bitcoin publicaron el 07/12 un diseño de alto nivel para pasar a una criptografía más conservadora: un nuevo tipo de dirección con firmas basadas en funciones hash (SHRINCS) y una curva elíptica más grande (P-521).»
  - Motivo: La fuente dice «more conservative cryptographic assumptions» (como ya pone la versión inglesa), no que sea más segura.
- **`bitcoin-diseno-firmas-poscuanticas` · `porQueImporta`**
  - Antes: «Es una propuesta, no un cambio aprobado: el grupo prevé tener sus borradores (BIP) antes de finales de enero de 2027 y su adopción dependerá de los usuarios. No toma postura sobre las monedas que no se muevan a las direcciones nuevas.»
  - Después: «Es una propuesta, no un cambio aprobado: el grupo dice que trabaja para presentar borradores (BIP) con código. Como grupo, no toma postura sobre congelar o quemar las monedas vulnerables.»
  - Motivo: La fuente no da ninguna fecha para los borradores (no menciona enero de 2027) ni dice que la adopción dependa de los usuarios. Dice «with the intention of producing BIP drafts (with code)» y «We do not take a stance as a group on the orthogonal question of “freezing” or burning vulnerable coins».
- **`bitcoin-diseno-firmas-poscuanticas` · `en.porQueImporta`**
  - Antes: «It is a proposal, not an approved change: the group plans to have its draft BIPs by the end of January 2027 and adoption will depend on users. It takes no position on coins that are not moved to the new addresses.»
  - Después: «It is a proposal, not an approved change: the group says it is working towards draft BIPs with code. As a group, it takes no stance on freezing or burning vulnerable coins.»
  - Motivo: Lo mismo en inglés: la fuente no da fecha para los borradores ni dice que la adopción dependa de los usuarios; sobre las monedas dice «“freezing” or burning vulnerable coins».
- **`wintermute-alpaca-acciones-tokenizadas-24-7` · `titulo`**
  - Antes: «Acciones de EE. UU. en token, canjeables a cualquier hora»
  - Después: «Wintermute puede canjear acciones en token a cualquier hora»
  - Motivo: Según la fuente, quien puede crear y canjear a cualquier hora es Wintermute como proveedor de liquidez («enables Wintermute to mint and redeem… 24/7»), no cualquier titular: «canjeables» sin sujeto da a entender que puede el lector (guía § 1, regla 2).
- **`wintermute-alpaca-acciones-tokenizadas-24-7` · `en.titulo`**
  - Antes: «US shares on-chain, minted and redeemed at any hour»
  - Después: «Wintermute can now mint and redeem tokenized US shares 24/7»
  - Motivo: Lo mismo en inglés: el sujeto exacto es Wintermute; la cifra 24/7 está en el resumen.

## Noticia a noticia

### `bitcoin-diseno-firmas-poscuanticas` · corregir

- Titular: «Bitcoin ya tiene diseño para cambiar su criptografía» / «Bitcoin now has a design to change its cryptography»
- URL: https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338
- Hora (UTC): 2026-12-08T11:00:11Z · HTTP 200 · caída: no
- SHA-256: `9bd867f4d3e351c677441c513ab56d5cbef9c889cf224c32ddbd3d14d0b17af3`
- Cita: «Thus, we propose a Merkle tree of Tapscript-like Scripts (like P2MR), with SHRINCS as a cornerstone, and a P-521 (secp521r1) option to ease adoption.»
- La fuente respalda: diez firmantes (nueve más quien escribe), publicado el 07/12 a las 22:53 UTC, diseño de alto nivel, nuevo tipo de salida con firmas SHRINCS (basadas en hash) y P-521 (la mayor curva estandarizada). **No respalda:** que los borradores estén previstos «antes de finales de enero de 2027» (la fuente no da ninguna fecha; solo habla de «short timeline») ni que «su adopción dependerá de los usuarios». Sobre las monedas, lo que dice es que el grupo no toma postura sobre congelar o quemar las monedas vulnerables. El titular atribuye a Bitcoin lo que es una propuesta de diez desarrolladores, con respuestas en contra en el mismo hilo.

### `reino-unido-hoja-ruta-tokenizacion-2028` · confirmada

- Titular: «Reino Unido fija 2028 para su régimen de valores tokenizados» / «UK sets 2028 for its tokenised securities regime»
- URL: https://www.fca.org.uk/news/press-releases/fca-bank-england-transform-uk-wholesale-markets-tokenisation
- Hora (UTC): 2026-12-08T11:00:11Z · HTTP 200 · caída: no
- SHA-256: `51d14bb85ba4cf8f932c6b5137ba81355f857c3a9ffe59cce7bfc6d2346e434c`
- Cita: «UK financial markets could take full advantage of tokenisation under a joint roadmap of 18 initiatives set out by the FCA and the Bank of England (The Bank). […] Issuance: a permanent regime for issuing and settling tokenised securities by mid-2028.»
- Todo consta: hoja de ruta conjunta con 18 medidas, régimen permanente para emitir y liquidar valores tokenizados para mediados de 2028, y las empresas ya pueden emitir, negociar y liquidar en el Digital Securities Sandbox. Publicado el 07/12/2026.

### `clearstream-euroclear-red-eurobonos` · confirmada

- Titular: «Clearstream y Euroclear preparan una red para eurobonos» / «Clearstream and Euroclear plan a network for Eurobonds»
- URL: https://www.deutsche-boerse.com/dbg-en/media/news-stories/press-releases/Clearstream-and-Euroclear-to-Develop-a-European-Network-for-Digital-Assets-5811676
- Hora (UTC): 2026-12-08T11:00:12Z · HTTP 200 · caída: no
- SHA-256: `29bbcc00eb177131538311f7cb035f9e05748653a614923fcccc04123876c4cc`
- Cita: «Clearstream and Euroclear today announce plans to jointly develop a European network for digitally native and tokenized assets. […] The first phase of the network is targeted to become operational in 2028.»
- Todo consta: anuncio del 07/12, red europea, eurobonos como primer caso de uso, primera fase prevista para 2028, sujeto a autorizaciones, modelo abierto a otras entidades. Heredada de ayer: solo cambian la sección (de «hoy» a «importante») y la fecha de consulta.

### `dtcc-broadridge-voto-acciones-tokenizadas` · confirmada

- Titular: «DTCC prepara el voto en acciones tokenizadas» / «DTCC plans voting for tokenised equities»
- URL: https://www.dtcc.com/press-releases/2026/DTCC-and-Broadridge-to-Enable-On-chain-Asset-Servicing-and-Governance
- Hora (UTC): 2026-12-08T11:00:13Z · HTTP 200 · caída: no
- SHA-256: `4d3200c74de4173eb41008e54a5c236789fbd5fc94a336ec65a9896f6522a5b5`
- Cita: «The firms plan to launch proxy voting capabilities in the first half of 2027, pending any necessary regulatory review and approval»
- Todo consta: anuncio del 07/12, voto por representación para lo tokenizado con DTS, contratos probados en el entorno Launchpad de DTCC, objetivo primer semestre de 2027 pendiente de revisión regulatoria. Heredada de ayer: solo cambian la sección y la fecha de consulta.

### `broadridge-repo-tokenizado-record-noviembre` · confirmada

- Titular: «Broadridge: 397.000 millones de dólares al día en repos» / «Broadridge handles $397 billion a day in tokenised repo»
- URL: https://www.broadridge.com/press-release/2026/broadridges-distributed-ledger-repo-reaches-record-397-billion-in-november
- Hora (UTC): 2026-12-08T11:00:13Z · HTTP 200 · caída: no
- SHA-256: `e3acd39dc449dcfb9d9d1104e82667235b5a7e951cee864b830dded26fd2bc67`
- Cita: «its Distributed Ledger Repo (DLR) solution processed a record $397 billion in average daily repo volume in November, up 8% from a year earlier. Total settled volume reached $7.7 trillion.»
- Todo consta: comunicado del 03/12, media diaria récord de 397.000 millones de dólares en noviembre, un 8 % más que un año antes, 7,7 billones (7.7 trillion) liquidados en el mes; la fuente la describe como plataforma institucional.

### `basilea-revisa-norma-cripto-bancos` · confirmada

- Titular: «Basilea revisa cómo cuentan los bancos sus criptoactivos» / «Basel reviews how banks treat cryptoassets»
- URL: https://www.bis.org/media-releases/20261203-basel-committee-review-prudential-standard-banks-cryptoasset-exposures
- Hora (UTC): 2026-12-08T11:00:14Z · HTTP 200 · caída: no
- SHA-256: `bd327b60a59ecefadb1428a80f20cebad171747b4174878176ac06612f4c9576`
- Cita: «The Basel Committee is continuing its review of targeted elements of its prudential standard for banks’ exposures to cryptoassets. An update on this work will be provided in the first quarter of 2027.»
- Todo consta: comunicado del 03/12, sigue la revisión de partes concretas de la norma, novedades en el primer trimestre de 2027, y las decisiones del Comité no tienen fuerza legal. Aviso del programa (no cambia el veredicto): «Banco de Pagos Internacionales (BIS)» sale en castellano en la versión inglesa; falta su nombre oficial en FUENTES_EN.

### `wintermute-alpaca-acciones-tokenizadas-24-7` · corregir

- Titular: «Acciones de EE. UU. en token, canjeables a cualquier hora» / «US shares on-chain, minted and redeemed at any hour»
- URL: https://alpaca.markets/blog/wintermute-joins-alpacas-instant-tokenization-network-to-expand-liquidity-for-tokenized-us-equities/
- Hora (UTC): 2026-12-08T11:00:16Z · HTTP 200 · caída: no
- SHA-256: `2fe59d7b98a7a2e8f295cc7ce9fa6de8fae3c3090ff9c69b69dbf4b450435844`
- Cita: «The integration enables Wintermute to mint and redeem supported tokenized US equities in kind, 24/7, against the underlying shares held in custody at Alpaca»
- El resumen y «por qué importa» constan: anuncio del 03/12, Wintermute ya activo como proveedor de liquidez, crea y canjea tokens contra las acciones a cualquier hora, y Alpaca custodia las acciones, no el token. El titular no dice quién puede canjear, y la fuente solo lo dice de Wintermute; además avisa de que la red no garantiza un canje ininterrumpido.

### `hkex-piloto-creditos-carbono-tokenizados` · confirmada

- Titular: «La bolsa de Hong Kong prueba créditos de carbono en token» / «Hong Kong’s exchange tests tokenised carbon credits»
- URL: https://www.hkex.com.hk/news/news-release/2026/261202news?sc_lang=en
- Hora (UTC): 2026-12-08T11:00:16Z · HTTP 200 · caída: no
- SHA-256: `c104ef014c953489beb5cd87d8c8195a925a5be197c1c4d1f7d5baf0a5ac5f31`
- Cita: «The pilot put tokenised carbon credit settlement into practice through an over-the-counter (OTC) transaction between two Core Climate users»
- Todo consta: comunicado del 02/12, piloto completado en Core Climate con una operación OTC entre dos usuarios, sobre una plataforma de tokenización en desarrollo, y un piloto de recibos de almacén de materias primas que quiere lanzar en 2027.

## Lo que falta

Nada: en el barrido no hay ningún elemento nuevo del sector de hoy ni de ayer (CNMV, ESMA, BOE, Consejo, BCE, EBA y Comisión, sin novedades del sector desde el 07/12).
