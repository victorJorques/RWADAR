# Catálogo 2026-12-02 · la investigación del 02/12 (Hausera y Cartagena 16, las primeras)

Orden de Víctor del 02/12/2026, con su investigación del día (tres barridos, 168 pistas N/O/P/G): «Actualiza RWAdar y
mantén a Hausera y Cartagena 16 los primeros, que sigan los primeros. Y actualiza las ofertas, plataformas, noticias y
gráfico». A mitad del ciclo: «Para los agentes, solo tu uso»: a partir de ahí (revisión, montaje y publicación) lo hizo la
sesión principal, sin agentes.

Cada dato se comprobó hoy en su fuente primaria, leída como visitante (Chromium o curl con su propio agente, sin sesión
y sin eludir bloqueos). Lo que no se pudo leer así no entra. Las pistas no son altas: 168 pistas, no 168 cambios.

## Hausera y Cartagena 16: intactas y las primeras

- La entrega no cambia ni un campo de la oferta Cartagena 16 ni de la plataforma Hausera en el radar (lo exigen
  `preparar-entrega.mjs` y el ensayo en PGlite). En el escaparate de Hausera solo cambia la fecha de comprobación del
  radar, que hoy se ha comprobado entero, como la de todas las plataformas. Cartagena 16 sigue la primera del escaparate.
- Inicio y Ofertas: Cartagena 16 sigue «Destacada» y la primera; Plataformas: Hausera la primera (hasta el 23/12, en la
  web y en la app), aunque hoy entran 13 plataformas con fecha de alta más reciente.
- La fuente del radar del documento de emisión de Cartagena 16 se releyó hoy (el «nº» sale como «no» en la extracción de
  texto; dice lo mismo).

## Qué entra

**Entrega 2026-12-02** (revisión `a30763b2`): 105 plataformas y 48 ofertas (30 principales, 13 de reventa y 5 en camino).

| Qué | Resultado |
|---|---|
| Radar | Comprobado entero: 183 de 183 fuentes dicen lo que respaldan. 7 se leyeron a mano (OCC, REGAFI, Colb, Bondea, Tribe, Courtyard con WebFetch y el documento de Cartagena 16). ALTERNA, Liqi, Centrifuge y DigiFT bloquean hoy a cualquier visitante automático: se cambia su fuente por otra primaria que sí se lee (web corporativa de ALTERNA y de Liqi, repositorio público de Centrifuge, comunicado oficial de DigiFT) y su texto se ajusta a lo que esa fuente dice. |
| Reental | Alerta nueva: el incidente de seguridad del 18/11/2026, contado como lo cuenta la empresa (499.000 USDT repuestos con fondos propios, tokens recuperados, déficit de unos 454.815 USD en RNT Lend, operativa desde el 21/11). |
| PRYPCO Mint | Acceso: solo para titulares de Emirates ID; reventa solo en su app y con 3 meses de bloqueo. |
| 13 plataformas nuevas | Tokai Tokyo Securities (Japón, FSA), Minos Securities (CNMV, A.V. n.º 333 y ERIR), 360X (BaFin, DLT MTF), LISE (ACPR, DLT TSS), CSD Prague (Banco Nacional Checo, DLT SS), Bitfinex Securities (excluye a residentes en España), NexBridge (El Salvador), Kraken (CNMV n.º 4474 para su sociedad de Chipre), KuCoin, ChinaAMC (Hong Kong), PantherTrade (SFC), Polymesh y Reality. |
| Oferta nueva | Touchstone D-Square Shin Sapporo, en camino: valores tokenizados sobre un edificio de clínicas, tiendas y oficinas en Sapporo, del registro oficial EDINET (20/11 y rectificación del 26/11). Solicitudes del 14 al 23/12, desde 1.000.000 JPY, en Tokai Tokyo Securities y Juroku TT Securities. No disponible desde España. |
| Retirada | Bondea VPH Riga VI: financiada (750.000 € de 750.000 €, «Finansavimas surinktas»). |
| 26 ofertas releídas hoy (valen 15 días, hasta el 17/12) | Spiko Euro 2,43 %, Dólar 3,81 %, Libra 3,58 % y Smart Cash 2,84 % (VL del 01/12; Spiko Euro vuelve a estar en la base de la AMF y su web ya no dice «Garantizado por contrapartes»); Brickwise (las 11: cambian el local de Klagenfurt, el apartamento de Hinterstoder y la vivienda de Wiener Neustadt, desde 82 €); Switzerlend (66,99 ZCHF); CONDA devolo (366.500 € de 500.000 €, 72 inversores, quedan 8 días); IROXX (foto del 30/11); TOHKN x3 y MilAires (siguen abiertas); Franklin Euro, Kioicho y Nomura Landport (sin cambios); ALTERNA Mitsui (pre-solicitud hasta el 05/01/2027; desde 100.000 JPY; solo residentes en Japón: «No disponible desde España»). |
| Noticias | 8, con tres en «Hoy»: HKEX y su piloto de créditos de carbono tokenizados, Caimán supera los 1.500 millones en activos tokenizados y Uphold compra DLT Finance. Editor y verificador independientes (conforme en el primer pase). |
| Gráfico | Sin tocar su diseño. El directo (`/api/tokenizacion/directo`) respondía bien (dato de las 09:58 UTC). La serie diaria publicada era del 30/11; la del 02/12 (03:23 UTC, 364 puntos, 31 de 40 tokens, 43.806 millones de USD) está en la rama `datos-tokenizacion`, en orden, sin días repetidos ni valores negativos, y sale con «Publicar web». No se mezclan las cifras de RWA.xyz, DefiLlama ni la categoría de CoinGecko con la cesta propia. |

## Qué no entra y por qué

- **Fuente bloqueada hoy** (no se elude): Liqi (su ficha conserva su fecha del 26/11 y vale hasta el 16/12), mTBILL (web de
  Midas; el oráculo confirma 1,0801 USD, pero la ficha no se re-fecha sin sus páginas), Sygnum y FILQ, Euroclear France,
  Fidelity International, Aktionariat y Boss Info (no se re-fechan: sus cifras salen de páginas a horas concretas).
- **Solo cualificados, profesionales o institucionales**: FILQ (Fidelity International) y SWEEP (State Street y Galaxy),
  MetaWealth BESS3, las clases tokenizadas de ChinaAMC en PantherTrade (solo residentes de Hong Kong; las dos entidades sí
  entran en el radar), NexBridge USTBL como oferta (su canal directo es para profesionales y Bitfinex excluye España).
- **Sin documento o sin oferta abierta**: NordSpace Chorzów III (ningún documento prueba que ese tramo esté en DLT), los
  pagarés de Prosegur Cash (solo el registro de la CNMV: sin condiciones ni canal), los 13 candidatos de Mercado Bitcoin y
  TOKENMB27, BESS3, ALKN, USDM1, DL Holdings, LiquidManzana (token de utilidad), VESTN (previsualización), IVEST, Manila
  One, APC, SDAX, ADDX Innoven, BPI SIBOL y el resto de la vigilancia.
- **Ventanas solo para adjudicatarios**: las residencias de ALTERNA y Flat Kodaira.
- **Noticias**: las que no tenían fuente primaria legible hoy o no cabían (máximo 8).

## Publicado y comprobado

- PR #288 (entrega, noticias y lecturas), #289 (después de aplicar y sello), #290 (lockfile del APK, temporal) y el de
  cierre (vuelve `cross-spawn` 7.1.2 y estos documentos).
- «Aplicar catálogo» 2026-12-02 (10:37 UTC, con copia de seguridad antes): revisión `a30763b2` leída como visitante, 105
  plataformas y 48 ofertas (30/13/5); Cartagena 16 igual que esta mañana salvo los datos del lote; Hausera, igual salvo
  la fecha de comprobación.
- «Publicar web» revisión y producción (11:09 UTC), comprobadas con curl y Chromium a 390 y 1366 px: Cartagena 16
  «Destacada» y la primera en Ofertas; Hausera la primera en Plataformas, delante de las 13 nuevas; la ficha de
  Touchstone Sapporo («No disponible desde España») y las 13 de plataforma en 200; Riga VI, 404; noticias del 02/12 y
  serie del 02/12 (31 tokens, 43.806 millones de USD).
- El directo del gráfico (`/api/tokenizacion/directo`) respondía «directo_no_casa» justo después de publicar: la base
  sumaba la lista de 30 tokens de la serie anterior y la web ya sirve la de 31. La base relee la lista publicada cada
  15 minutos: a las 11:24 UTC ya respondía bien (dato de las 11:23, 31 tokens).
- OTA Android: grupo `14885ee7` (runtime 1.4.2), con el mismo paso temporal del lockfile que ayer.
- «Avisar novedad»: anuncio 39, «De Sapporo a Praga: 13 plataformas nuevas en tu radar, Kraken incluida» («Y más: la
  Bolsa de Hong Kong prueba créditos de carbono en tokens y un edificio de clínicas en Sapporo se trocea en tokens. Te lo
  contamos en RWAdar.»), enlace a /plataformas/. El anuncio automático 38 («1 ficha nueva») queda retenido, como siempre.

## Cómo

`2026-12-02-v2/`: `leer.mjs` (lecturas con copia, hora y SHA-256), `comun.py` (ayudantes y comprobación de cada grupo),
`grupos/*.py` (un módulo por grupo), `altas.py`, `comprobar-radar.mjs` y `cambios-radar.json`, `preparar-entrega.mjs`,
`comprobar-entrega.mjs` (PGlite: 16 pruebas y 6 casos de fallo) y `despues-de-aplicar.mjs`. Seis grupos de investigación
y el editor y el verificador de noticias (agentes) hasta la orden de no usar agentes; la revisión única la hizo la sesión
principal: cifras de cada oferta frente al vigía y a las copias, afirmaciones de cada plataforma nueva en sus copias,
palabras prohibidas, nombres de personas en las copias (retirados) y gitleaks. Lo que gitleaks confunde con claves (los
identificadores públicos de la API de Brickwise y Aktionariat) se queda en disco con su SHA-256, fuera de Git.

`rwadar-app/capturar-fuentes.mjs` se ha corregido: todavía se hacía pasar por un navegador de Windows, lo que está
prohibido desde el 01/12; ahora Chromium y curl van con su propio agente. Por eso hoy algunas webs bloquean.

## Cada oferta caduca cuando lo dice su web (entrega 2026-12-02.2)

Orden de Víctor, el mismo día: «que cada oferta caduque cuando ponga su web». Si la fuente de una oferta da una fecha de
cierre antes de los 15 días de vigencia, la ficha vale hasta ese día incluido y su tarjeta oculta las cifras desde el
siguiente (si cierra hoy o ya cerró, se retira). Queda en el motor (`ofertas.<slug>.cierre`), en `comun.py` (`cierre=`),
en la skill y en `FORMATO.md`. Entrega `2026-12-02.2` (revisión `c298f792`): Kioicho vale hasta el 08/12 (Daiwa:
solicitudes hasta el 08/12) y CONDA devolo hasta el 10/12 (quedaban 8 días el 02/12); ningún dato cambia. Aplicada,
sincronizada, sellada y publicada; sin OTA (la app no cambia).

## Pendiente

- **Programado** (permiso de Víctor del 02/12: «haz lo que quede»): el 07/12 a las 8:37 esta sesión pasa Nomura Landport
  a principales (abre solicitudes ese día; vale hasta su cierre, el 18/12), el 09/12 a las 8:37 retira Kioicho (cerró el
  08/12) y el 14/12 a las 8:37 pasa Touchstone Sapporo a principales (hasta su cierre, el 23/12), cada una con su
  entrega, su publicación y, si trae algo nuevo, su aviso.
- Liqi y mTBILL vencen el 16/12 con su fecha del 26/11: si sus webs siguen bloqueando, no se podrán re-fechar (la
  preparación automática lo verá el 13/12).
- Las dos destacadas (oferta y plataforma) dejan de aplicarse solas después del 23/12; luego se puede quitar el código.

Resuelto el mismo día: el control «sin agente falso» ya está en Git (`.claude/hooks/sin-agente-falso.mjs`, sus pruebas en
`npm test` y `.claude/settings.json`), y «Limpiar ramas» no tenía nada que borrar.
