# Verificación de las noticias del sector · 2026-12-08 · pase 2

**Veredicto: conforme.**

Edición verificada: `corregido/noticias-2026-12-08.json`, SHA-256 `1f89fb10cb7580fbe839c85216bd3e7cb8225990958808b9a4daf8222bc722a3`.

Qué he comprobado:

- Las 7 correcciones que pedí en el pase 1 están aplicadas letra a letra (`corregido/correcciones.json` lleva las mismas 7, con el mismo «antes» y «después», y la huella de mi `verificacion.json`).
- Comparada campo a campo con la edición del editor, la corregida solo cambia en esos 7 campos: nada más ha cambiado (mismas 8 noticias, mismo orden, mismas fechas, secciones, fuentes y fotos).
- `titulares.json` corregido lleva como elegido el titular que se publica en las dos noticias corregidas, y la misma huella de la guía.
- Volví a abrir las ocho fuentes (HTTP 200 las ocho) y las citas siguen en ellas. En la del foro de Bitcoin sigue sin aparecer ninguna fecha para los borradores.
- Los titulares nuevos caben (56 y 49 caracteres en la de Bitcoin; 59 y 59 en la de Wintermute) y sus cifras están en el resumen.
- «Hoy» correcto (las dos de «hoy» son del 07/12), ninguna foto repetida, créditos de las fotos reales iguales a los de la biblioteca, y sin personas en ningún texto ni en las citas.

## Correcciones del pase 1, ya aplicadas

- `bitcoin-diseno-firmas-poscuanticas` · `titulo`: ahora dice «Diez desarrolladores proponen nuevas firmas para Bitcoin»
- `bitcoin-diseno-firmas-poscuanticas` · `en.titulo`: ahora dice «Ten developers propose new signatures for Bitcoin»
- `bitcoin-diseno-firmas-poscuanticas` · `resumen`: ahora dice «Diez desarrolladores de Bitcoin publicaron el 07/12 un diseño de alto nivel para pasar a una criptografía más conservadora: un nuevo tipo de dirección con firmas basadas en funciones hash (SHRINCS) y una curva elíptica más grande (P-521).»
- `bitcoin-diseno-firmas-poscuanticas` · `porQueImporta`: ahora dice «Es una propuesta, no un cambio aprobado: el grupo dice que trabaja para presentar borradores (BIP) con código. Como grupo, no toma postura sobre congelar o quemar las monedas vulnerables.»
- `bitcoin-diseno-firmas-poscuanticas` · `en.porQueImporta`: ahora dice «It is a proposal, not an approved change: the group says it is working towards draft BIPs with code. As a group, it takes no stance on freezing or burning vulnerable coins.»
- `wintermute-alpaca-acciones-tokenizadas-24-7` · `titulo`: ahora dice «Wintermute puede canjear acciones en token a cualquier hora»
- `wintermute-alpaca-acciones-tokenizadas-24-7` · `en.titulo`: ahora dice «Wintermute can now mint and redeem tokenized US shares 24/7»

## Noticia a noticia

| Noticia | Veredicto | Titular | Foto | Fecha | Sin personas |
| --- | --- | --- | --- | --- | --- |
| `bitcoin-diseno-firmas-poscuanticas` | confirmada | respaldado | adecuada (`real-sala-servidores-bastidores`) | correcta (2026-12-07) | sí |
| `reino-unido-hoja-ruta-tokenizacion-2028` | confirmada | respaldado | adecuada (`real-servidores-cables`) | correcta (2026-12-07) | sí |
| `clearstream-euroclear-red-eurobonos` | confirmada | respaldado | adecuada (`real-bolsa-francfort-toro-oso`) | correcta (2026-12-07) | sí |
| `dtcc-broadridge-voto-acciones-tokenizadas` | confirmada | respaldado | adecuada (`real-bolsa-nueva-york-fachada`) | correcta (2026-12-07) | sí |
| `broadridge-repo-tokenizado-record-noviembre` | confirmada | respaldado | adecuada (`real-pantalla-cotizaciones-grafico`) | correcta (2026-12-03) | sí |
| `basilea-revisa-norma-cripto-bancos` | confirmada | respaldado | adecuada (`real-cajero-teclado`) | correcta (2026-12-03) | sí |
| `wintermute-alpaca-acciones-tokenizadas-24-7` | confirmada | respaldado | adecuada (`acciones-movil`) | correcta (2026-12-03) | sí |
| `hkex-piloto-creditos-carbono-tokenizados` | confirmada | respaldado | adecuada (`planeta-noche`) | correcta (2026-12-02) | sí |

### `bitcoin-diseno-firmas-poscuanticas` · confirmada

- Titular: «Diez desarrolladores proponen nuevas firmas para Bitcoin» / «Ten developers propose new signatures for Bitcoin»
- URL: https://delvingbitcoin.org/t/design-for-a-bitcoin-cryptography-upgrade/3338
- Hora (UTC): 2026-12-08T11:06:14Z · HTTP 200 · caída: no
- SHA-256: `8d9914e057d4cee29719b9a81ba66ba2f72e5c0c594996e3a3e6a6c2b081947f`
- Cita: «Thus, we propose a Merkle tree of Tapscript-like Scripts (like P2MR), with SHRINCS as a cornerstone, and a P-521 (secp521r1) option to ease adoption.»

### `reino-unido-hoja-ruta-tokenizacion-2028` · confirmada

- Titular: «Reino Unido fija 2028 para su régimen de valores tokenizados» / «UK sets 2028 for its tokenised securities regime»
- URL: https://www.fca.org.uk/news/press-releases/fca-bank-england-transform-uk-wholesale-markets-tokenisation
- Hora (UTC): 2026-12-08T11:06:15Z · HTTP 200 · caída: no
- SHA-256: `d6c6476acef6ae1cb0a13875df9dc626c5b56b66ff30d44cb717302017b1fd07`
- Cita: «UK financial markets could take full advantage of tokenisation under a joint roadmap of 18 initiatives set out by the FCA and the Bank of England (The Bank). […] Issuance: a permanent regime for issuing and settling tokenised securities by mid-2028.»

### `clearstream-euroclear-red-eurobonos` · confirmada

- Titular: «Clearstream y Euroclear preparan una red para eurobonos» / «Clearstream and Euroclear plan a network for Eurobonds»
- URL: https://www.deutsche-boerse.com/dbg-en/media/news-stories/press-releases/Clearstream-and-Euroclear-to-Develop-a-European-Network-for-Digital-Assets-5811676
- Hora (UTC): 2026-12-08T11:06:15Z · HTTP 200 · caída: no
- SHA-256: `5b58c87559805bce1c78a5381372b6d497d4243b427e2acf2524310c54495804`
- Cita: «Clearstream and Euroclear today announce plans to jointly develop a European network for digitally native and tokenized assets. […] The first phase of the network is targeted to become operational in 2028.»

### `dtcc-broadridge-voto-acciones-tokenizadas` · confirmada

- Titular: «DTCC prepara el voto en acciones tokenizadas» / «DTCC plans voting for tokenised equities»
- URL: https://www.dtcc.com/press-releases/2026/DTCC-and-Broadridge-to-Enable-On-chain-Asset-Servicing-and-Governance
- Hora (UTC): 2026-12-08T11:06:16Z · HTTP 200 · caída: no
- SHA-256: `4d3200c74de4173eb41008e54a5c236789fbd5fc94a336ec65a9896f6522a5b5`
- Cita: «The firms plan to launch proxy voting capabilities in the first half of 2027, pending any necessary regulatory review and approval»

### `broadridge-repo-tokenizado-record-noviembre` · confirmada

- Titular: «Broadridge: 397.000 millones de dólares al día en repos» / «Broadridge handles $397 billion a day in tokenised repo»
- URL: https://www.broadridge.com/press-release/2026/broadridges-distributed-ledger-repo-reaches-record-397-billion-in-november
- Hora (UTC): 2026-12-08T11:06:17Z · HTTP 200 · caída: no
- SHA-256: `e3acd39dc449dcfb9d9d1104e82667235b5a7e951cee864b830dded26fd2bc67`
- Cita: «its Distributed Ledger Repo (DLR) solution processed a record $397 billion in average daily repo volume in November, up 8% from a year earlier. Total settled volume reached $7.7 trillion.»

### `basilea-revisa-norma-cripto-bancos` · confirmada

- Titular: «Basilea revisa cómo cuentan los bancos sus criptoactivos» / «Basel reviews how banks treat cryptoassets»
- URL: https://www.bis.org/media-releases/20261203-basel-committee-review-prudential-standard-banks-cryptoasset-exposures
- Hora (UTC): 2026-12-08T11:06:17Z · HTTP 200 · caída: no
- SHA-256: `bd327b60a59ecefadb1428a80f20cebad171747b4174878176ac06612f4c9576`
- Cita: «The Basel Committee is continuing its review of targeted elements of its prudential standard for banks’ exposures to cryptoassets. An update on this work will be provided in the first quarter of 2027.»

### `wintermute-alpaca-acciones-tokenizadas-24-7` · confirmada

- Titular: «Wintermute puede canjear acciones en token a cualquier hora» / «Wintermute can now mint and redeem tokenized US shares 24/7»
- URL: https://alpaca.markets/blog/wintermute-joins-alpacas-instant-tokenization-network-to-expand-liquidity-for-tokenized-us-equities/
- Hora (UTC): 2026-12-08T11:06:18Z · HTTP 200 · caída: no
- SHA-256: `371b1f2a10670f77c1f684ac15967507df60ffe7afcb72700f4ea6282abd46ff`
- Cita: «The integration enables Wintermute to mint and redeem supported tokenized US equities in kind, 24/7, against the underlying shares held in custody at Alpaca»

### `hkex-piloto-creditos-carbono-tokenizados` · confirmada

- Titular: «La bolsa de Hong Kong prueba créditos de carbono en token» / «Hong Kong’s exchange tests tokenised carbon credits»
- URL: https://www.hkex.com.hk/news/news-release/2026/261202news?sc_lang=en
- Hora (UTC): 2026-12-08T11:06:18Z · HTTP 200 · caída: no
- SHA-256: `b1621efc964c4aa9b7fe477455522088e9c1f4be1d996702ec9a6cffa4b2f98b`
- Cita: «The pilot put tokenised carbon credit settlement into practice through an over-the-counter (OTC) transaction between two Core Climate users»

## Lo que falta

Nada: el barrido no trae ningún elemento nuevo del sector de hoy ni de ayer.

Aviso del programa que no cambia el veredicto: en `basilea-revisa-norma-cripto-bancos`, «Banco de Pagos Internacionales (BIS)» sale en castellano en la versión inglesa (falta su nombre oficial en FUENTES_EN).
