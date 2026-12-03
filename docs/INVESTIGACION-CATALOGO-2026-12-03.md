# Catálogo 2026-12-03 · la investigación del 03/12 (Cartagena 16 y Hausera, las primeras)

Orden de Víctor del 03/12/2026, con la investigación consolidada del día (O01–O43, P01–P41, N01–N22, G01–G06) y, aparte,
la lista de fallos RWA-01 a RWA-10: «Actualización de hoy de Rwadar… no uses agentes y que Cartagena 16 diga en primera
plana de todo tanto ofertas como en hausera en plataformas. Actualiza todas las ofertas plataformas noticias y gráfico y
envía notificación a nuestros usuarios». Todo lo hizo la sesión principal, sin agentes.

Cada dato se comprobó hoy en su fuente primaria, leída como visitante (Chromium o curl con su propio agente, sin sesión y
sin eludir bloqueos). Lo que no se pudo leer así no entra. Una pista no es un alta.

## Cartagena 16 y Hausera: intactas y las primeras

- La entrega no cambia ni un campo de la oferta Cartagena 16 ni de la plataforma Hausera en el radar (lo exigen
  `preparar-entrega.mjs` y el ensayo en PGlite). En el escaparate de Hausera solo cambia la fecha de comprobación del
  radar, que se comprobó entero hoy, como todas.
- Ofertas: Cartagena 16 sigue «Destacada» y la primera. Plataformas: Hausera la primera (destacada hasta el 23/12, web y
  app), delante de las 9 nuevas.
- Su portada ya no dice «NUEVO PROYECTO: CARTAGENA 16» sino «Cartagena 16 PRÓXIMA OPORTUNIDAD», con la preventa el
  16/12/2026 y la oferta pública el 23/12/2026: se cambia solo el patrón que comprueba la fuente; el texto del radar de
  Hausera no cambia (lo sigue respaldando). El documento de emisión se releyó hoy (dice lo mismo).
- RWA-03 (texto de la preventa) y el punto de Cartagena 16 en el mapa (RWA-04) no se tocan: son de la ficha protegida y
  esperan confirmación de Hausera.

## Cifras por sección

| Sección | Antes (2026-12-02.2) | Hoy (2026-12-03) |
|---|---|---|
| Plataformas del radar | 105 | 114 (9 nuevas) |
| Fuentes del radar | 223 (comprobadas hoy: 223 de 223) | 242 (19 nuevas, leídas hoy) |
| Ofertas | 48 (30/13/5) | 48 (30/13/5): 4 releídas hoy, 0 nuevas, 0 retiradas |
| Noticias | 8 (edición del 02/12) | 8. Segunda edición de la tarde: en «Hoy», 2 hechos del 03/12 (SEC y RWA.xyz) y Alpaca (02/12); en «Lo más importante», Sharegain, mTBILL, Plume, Reental y el BCE |
| Gráfico | serie hasta el 02/12 | serie hasta el 03/12 (44.041 millones de USD, 30 tokens de la cesta) |

## Radar: comprobado entero

223 de 223 fuentes dicen hoy lo que respaldan. Lo que la captura automática no pudo confirmar se resolvió así
(`2026-12-03-v2/cambios-radar.json`):

- **Cifras del día**: ChinaAMC (valor liquidativo 104,8687 USD del 03/12), PantherTrade (104,8463 USD y 103,2362 HKD) y
  NexBridge (USTBL del 03/12: 30.125.140 tokens, 32.311.660,53 USD, 1,073 USD): texto del radar actualizado con su
  inglés. Bitfinex Securities: solo cambia el precio que comprueba la fuente (su texto no lo cita).
- **Textos que cambiaron en la web**: Hausera (arriba) y LISE, que hoy se sirve en francés (mismas frases en francés).
- **Lecturas a mano** (copia con hora y SHA-256): Tribe, Bondea y Colb (texto plegado), tZERO, OCC (Paxos), las fichas
  de la CNMV de Minos y Ursus-3, KuCoin, el documento de Cartagena 16, REGAFI (API pública), EDINET (el PDF japonés: mismo
  SHA-256 que ayer) y Blocksquare (su servidor respondió 502 durante media hora; cargó a las 10:29 UTC).
- **Fuente sustituida**: Courtyard bloquea su portada (403); se usa su documentación pública (docs.courtyard.io), y su
  texto pasa a «Su documentación describe un mercado y servicio de tokenización de coleccionables físicos…».
- Nombres de personas retirados de las copias (LISE, tZERO, Blocksquare, Hausera, EDINET y las de las plataformas nuevas).

## Matriz de resultados

Estados: **alta**, **actualización**, **conservar** (sigue igual y vigente), **cerrar**, **vigilancia**, **duplicado**,
**bloqueo** (la fuente no se deja leer como visitante; no se elude) y **no entra**.

### Ofertas (O01–O43)

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| O01 | Mitsui, bono digital (ALTERNA) | conservar | Ficha del 02/12 vigente hasta el 17/12; la portada de ALTERNA, leída hoy, sigue igual. |
| O02 | Nomura Landport Tokai Obu / Yokohama Sugita | conservar | Sin cambios en la web de Nomura (solicitudes desde el 07/12). |
| O03 | MUFG Realty Token Kioicho | actualización | Daiwa: la solicitud en línea cerró el 03/12 a las 12:00 de Japón; el periodo sigue hasta el 08/12. La ficha vale hasta el 08/12. |
| O04 | Kenedix FLAT Kodaira | vigilancia | Sin fuente primaria de oferta abierta leída hoy. |
| O05 | ALTERNA, cuatro residencias de Tokio | vigilancia | Ventana solo para adjudicatarios. |
| O06 | Touchstone D-Square Shin-Sapporo | conservar | EDINET, mismo documento (SHA-256 igual); solicitudes del 14 al 23/12. |
| O07 | renga 4 | no entra | Su fecha final fue el 01/12. |
| O08 | Credix | no entra | Su web describe crédito comercial B2B en Brasil, sin activos tokenizados para inversores. |
| O09 | Ondo Prime | bloqueo | Su página dice al visitante que no es accesible en su jurisdicción. |
| O10 | mTBILL | conservar | midas.app devuelve la verificación de Cloudflare (403). El vigía lee 1,0804 USD y 3,69 % hasta el 02/12; la ficha publica 3,42 % hasta el 24/11, con su fecha, vigente hasta el 16/12. |
| O11 | Reental Miami 5 | no entra | Contenido editorial; no prueba una captación abierta. |
| O12 | TYTL / BHEI | vigilancia | Acceso con acreditación; BHEI «próximamente». |
| O13 | GBx | vigilancia | Acceso institucional, sin ventana ni condiciones. |
| O14 | sGold / Republic | vigilancia | Reserva de interés para una oferta Reg CF en EE. UU.; no es una compra. |
| O15 | Republic / Bitget pre-IPO | vigilancia | Exposición económica, no titularidad; no se leyó su fuente primaria. |
| O16 | STOKR (STRC, Metaplanet, PKH) | alta (plataforma) | STOKR entra en el radar; sus valores son solo para inversores cualificados: sin ficha de oferta. |
| O17–O21 | Liqi (Smart Compass, Reconluz, Lebasq, Principia, Paysales) | bloqueo | tokens.liqi.com.br responde 403. Su ficha publicada conserva su fecha. Nota: sus tipos son en reales (ver RWA-02). |
| O22–O24 | Nest / Plume: BlackOpal, FALX, FACTOR | no entra (ficha) | Bóvedas en cadena sin folleto ni KID; Plume entra en el radar con estas cifras. |
| O25 | Bitwise PPLUS | no entra (ficha) | Bóveda apalancada sin licencia declarada; Bitwise Onchain entra en el radar. |
| O26–O30 | Plume Treasury, AAA CLO, AXI, ONyc, CRDYX | no entra (ficha) | Igual que O22–O24; AXI, llena. |
| O31–O34 | Token MB 27, 24, 28, 23 | bloqueo | mercadobitcoin.com.br responde 403. |
| O35–O37 | Ativos Judiciais 39, Trabalhistas 02, Prata Digital | no entra | Solo un monitor; sin fuente primaria. |
| O38–O39 | Tradable (notas sénior) | vigilancia | Solo DefiLlama; sin emisor ni acceso. |
| O40 | SINQ / Sinclair Copper Mine | no entra | Financiación privada institucional. |
| O41 | Bosko Micro-Token | no entra | Contacto comercial; sin captación digital comprobada. |
| O42 | Reental Miami 7 | no entra | Su catálogo la da por financiada (FUNDED). |
| O43 | Blockstar | no entra | Su web dice que la venta aún no se abre. |

Además, releídas hoy por el vigía y su fuente: **Spiko Euro, Dólar y Libra** (actualización: valor liquidativo del 02/12 y
su rentabilidad). Spiko Smart Cash no se re-fecha (la página de la CNMV que cita responde 400). Brickwise, Robinhood,
Kraken, Finexity, HWK y las suizas conservan su comprobación (ninguna cifra de su tarjeta cambia).

### Plataformas (P01–P41)

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| P01 | Ondo Prime | duplicado / bloqueo | Ondo ya está en el radar; la página de Prime no se deja leer. |
| P02 | Alpaca Clearing | alta | FINRA BrokerCheck: CRD 288202 (licencia confirmada en el regulador). |
| P03 | DLT Finance / Uphold | no entra | La compra solo consta en prensa; la web de DLT Finance no la menciona. |
| P04 | ALTERNA | conservar | Ya en el radar. |
| P05 | Nomura Securities | conservar | Ya en el radar. |
| P06 | Daiwa Securities | conservar | Ya en el radar. |
| P07 | Touchstone Capital Management | no entra | Su oferta ya está publicada (O06) con Tokai Tokyo, que está en el radar. |
| P08 | Black Ant | vigilancia | Sin oferta abierta ni licencia comprobadas. |
| P09 | TokenOne | alta | Licencia «no verificable»: dice estar autorizada por la CVM; no lo hemos comprobado en su registro. |
| P10 | HokenFi | alta | Software para emisores (no entidad regulada, lo dice ella misma). |
| P11 | TYTL | vigilancia | Acceso con acreditación. |
| P12 | GBx | vigilancia | Institucional. |
| P13 | Credix | no entra | Ver O08. |
| P14 | HKEX Core Climate | vigilancia | Prueba de liquidación; contada como noticia (N02). |
| P15 | RedStone (Settle) | alta | Infraestructura de oráculos y liquidez; sin licencia financiera. |
| P16 | Polymesh | conservar | Ya en el radar. |
| P17 | RWA Leads | no entra | Fuente de prospección, no plataforma. |
| P18 | NADA News / JAPAN-ST | no entra | Fuentes editoriales. |
| P19 | Liqi | conservar | Ya en el radar (fuente sustituida el 02/12 por su web corporativa). |
| P20 | Mercado Bitcoin | bloqueo | 403. |
| P21 | RWA Brasil | no entra | Monitor, no emisor. |
| P22 | Binance Wallet RWA Earn | bloqueo | El anuncio responde 405. |
| P23 | Plume / Nest | alta (plume) | 14 bóvedas, 262 millones de USD el 03/12; no se vende en EE. UU. |
| P24 | Ember Protocol | duplicado | Es el operador de PPLUS: va dentro de Bitwise Onchain. |
| P25 | Bitwise Onchain | alta | PPLUS: 36,4 millones de USDC el 03/12; no para personas estadounidenses. |
| P26 | Tradable | vigilancia | Solo DefiLlama. |
| P27 | Sharegain | alta | FINRA BrokerCheck: CRD 318555 (confirmada en el regulador); la FCA no se pudo leer (403). |
| P28 | Nomura Research Institute | no entra | Acuerdo de intenciones B2B; no duplicar Nomura. |
| P29 | DFlow / MoonPay | no entra | Fuente secundaria. |
| P30 | Brickken | alta | Tecnología para emisores (España). |
| P31 | Tendencia Total | vigilancia | Promotor; emisiones sin verificar. |
| P32 | Doc Energy / TEJ | vigilancia | Su web no se deja leer; solo el listado de Brickken. |
| P33 | Bosko | vigilancia | Ver O41. |
| P34 | SINQ / Starseed | vigilancia | Ver O40. |
| P35 | HiveBond | vigilancia | Web sin texto legible. |
| P36 | Kabal | vigilancia | Autorización declarada, no comprobada. |
| P37 | Estating | conservar | Ya en el radar; el anuncio es de noviembre. |
| P38 | Tribe / Qatar | conservar (Tribe) | Tribe ya está en el radar (EAU, comprobada hoy); el piloto de Qatar es de fuente secundaria. |
| P39 | PRYPCO Mint | conservar | Actualizada el 02/12. |
| P40 | DefiLlama RWA | no entra | Fuente de datos. |
| P41 | RWAWeekly | no entra | Fuente de datos. |

También entra **STOKR** (O16): licencia «no verificable» (dice estar registrada en la CSSF; no lo hemos visto en el
registro), solo para inversores cualificados.

### Noticias (N01–N22)

Fecha del hecho y fecha de publicación, distintas: «Hoy» solo lleva hechos del 02/12 o del 03/12; las que vienen de
ediciones anteriores conservan su fecha.

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| N01 | Ondo Prime | no entra | Su página no es accesible para el visitante (jurisdicción). |
| N02 | HKEX y los créditos de carbono | conservar (Hoy) | Hecho del 02/12, ya publicada; su fuente dice lo mismo. |
| N03 | Alpaca y FINRA | alta (Hoy) | Hecho del 02/12. |
| N04 | La SEC y la tokenización de acciones | no entra | Sin fuente primaria leída hoy. |
| N05 | mTBILL y RedStone Settle | alta (importante) | Hecho del 01/12. |
| N06 | Hong Kong, contabilidad de activos digitales | no entra | Sin fuente primaria leída hoy. |
| N07 | Uphold y DLT Finance | conservar | Hecho del 01/12, ya publicada. |
| N08 | Polymesh, confidencialidad | no entra | Máximo 8 noticias; Polymesh ya está en el radar. |
| N09 | Mitsui, primer bono digital | no entra | Ya es una ficha publicada (O01). |
| N10 | Brasil, 11 propuestas | no entra | Sin fuente primaria leída hoy. |
| N11 | Nueva York, negociación tras tokenizar | no entra | Sin fuente primaria leída hoy. |
| N12 | Nomura, ventana logística | no entra | Ya es una ficha publicada (O02). |
| N13 | Binance Wallet, sección RWA | no entra | El anuncio responde 405; se cuenta con la fuente de Plume (N14). |
| N14 | Plume en Binance Wallet | alta (importante) | Hecho del 30/11. |
| N15 | Sharegain y Digital Asset | alta (Hoy) | Hecho del 02/12. |
| N16 | NRI y Digital Asset | no entra | Fuera por espacio (máximo 8). |
| N17 | AMC y las acciones tokenizadas | no entra | Sin fuente primaria leída hoy. |
| N18 | DFlow | no entra | Fuente secundaria. |
| N19 | Qatar | no entra | Fuente secundaria. |
| N20 | Singapur, letras de la MAS | no entra | Es un vencimiento previsto, no un hecho. |
| N21 | DTCC | no entra | Operativo desde octubre: no es de hoy. |
| N22 | Estating, Serie A | no entra | Anuncio de noviembre. |

Siguen además Reental (24/11) y el BCE (23/11). Salen por espacio Caimán, KuCoin, Euroclear France y TokenKey.

### Gráfico (G01–G06)

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| G01–G03 | RWA.xyz (distribuidos, por red, representados) | no entra | El gráfico usa su propia cesta de CoinGecko; no se mezclan fuentes. |
| G04 | DefiLlama | no entra | Igual. |
| G05 | RWA Brasil | no entra | Igual. |
| G06 | RWAWeekly | no entra | Igual. |

El gráfico no cambia de diseño: la serie diaria del 03/12 (08:10 UTC, 364 puntos, 30 tokens, 44.041 millones de USD) está
en la rama `datos-tokenizacion`, en orden y sin días repetidos, y sale con «Publicar web». El directo respondía bien.

## Fallos RWA-01 a RWA-10

| Fallo | Qué se hizo |
|---|---|
| RWA-01 Reino Unido dos veces | Fuera «UK» de la lista de países; «UK» se lee como «GB». |
| RWA-02 La calculadora y el 20,98 % de Liqi | La calculadora dice la moneda de cada oferta («en reales brasileños (BRL), sin el tipo de cambio») y avisa de que el resultado en euros no incluye el efecto del cambio. |
| RWA-03 Preventa de Cartagena 16 | Corregido con el permiso general de Víctor (tarde del 03/12): «Hausera dice que es el día en que normalmente se agotan los tickets, pero no es seguro: si quedan, se podrá participar desde el 23/12», con la hora oficial (09:00). |
| RWA-04 Mapa | El texto dice ahora «aún no tiene punto en el mapa (su ubicación, si la hay, está en su ficha)». El punto de Cartagena 16 no se añade (protegida). |
| RWA-05 Gráfico, 31 frente a 29 tokens | El nombre accesible dice «Suma de X de los Y mayores» cuando la suma no incluye todos. |
| RWA-06 Campana | Los avisos nuevos dicen «Nuevo» en lugar de «Sin leer». |
| RWA-07 Inglés parcial | Traducidos los textos que faltaban; las imágenes con texto en castellano llevan `lang="es"`. |
| RWA-08 Netlify | Preparado: la página de `rwadar.netlify.app` (`rwadar-limpieza/`) enlaza ya a rwadar.pages.dev; falta subirla a Netlify (no hay credencial aquí). Los correos ya enlazan a la web actual. |
| RWA-09 Etiqueta del CSV | «Descargar plataformas (CSV)». |
| RWA-10 Aviso de Emiratos | No se reescribe: la base guarda cada aviso como copia de lo enviado. Regla nueva en `AGENTS.md` para los siguientes (el de hoy ya la cumple: enlace a /plataformas/). |

## Pruebas

- `comprobar-radar.mjs`: 223/223. `preparar-entrega.mjs` dos veces: mismo SQL (SHA-256 `9cb9e04d…`).
- `comprobar-entrega.mjs` (PGlite, cadena de producción): 16 pruebas y 6 casos de fallo que se detienen sin dejar nada.
- `npm test` y gitleaks 8.30.1, antes del PR.

## Publicado

- PR #296 (entrega y fallos RWA), #297 (sincronización, 9 portadas, fichas y sello), #298 (OTA: `package.json` raíz y
  lockfile del APK) y el PR de cierre (cross-spawn 7.1.2 y documentos).
- «Aplicar catálogo» 2026-12-03: revisión `e948f56c`, 114 plataformas y 48 ofertas leídas como visitante.
- «Publicar web» revisión y producción. Comprobado en vivo con Playwright a 390 y 1366 px: Cartagena 16 «Destacada» y la
  primera en Ofertas; Hausera la primera en Plataformas, delante de las 9 nuevas con su portada; «114 de 114 plataformas
  · última revisión 03/12/2026»; noticias del 03/12 (8); gráfico «44.041 M$» (30 tokens); CSV, calculadora en reales y
  ficha y campaña de Cartagena 16 responden 200. Sin desbordamiento horizontal.
- OTA Android: grupo `71b58288-ea74-4264-9fa4-85fff8e40997`, runtime 1.4.2.
- «Avisar novedad», anuncio 40: «¿Quién custodia las acciones en token? 9 plataformas nuevas en tu radar» · «Alpaca, el
  bróker que guarda la mayoría de las acciones tokenizadas, anuncia el sí de FINRA. Entran también Plume, Sharegain,
  STOKR y Brickken, y 4 noticias nuevas. Te lo contamos en RWAdar.» · enlace /plataformas/.
- Noticias, segunda edición (PR #300): la de la mañana no tenía ningún hecho del 03/12 (Víctor: «solo veo las de
  ayer»). Entran en «Hoy» «La SEC debate hoy en público las acciones en token» (Federal Register, sesión del 03/12) y
  «BNB Chain ya supera a Ethereum en fondos del Tesoro en token» (RWA.xyz, datos a 03/12). Salen por espacio HKEX y
  Uphold.
