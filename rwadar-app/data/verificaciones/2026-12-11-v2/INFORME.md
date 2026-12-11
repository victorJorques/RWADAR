# Entrega del catálogo 2026-12-11 · informe del montaje

Una sola entrega sobre la publicada `2026-12-10` (revisión `814cf6bc…`): lo de cada día (fichas releídas con las cifras de
hoy) y lo del documento de la dirección del 11/12 (ninguna oferta nueva, cinco plataformas nuevas, Bit2Me STX con la
licencia comprobada en la CNMV y en la ESMA, y Securitize con su filial española). Al comprobar el radar entero salieron
además dos páginas que ya no dicen lo que respaldaban (Reality y Zamanat) y sus fichas se corrigen. Preparada y probada
**solo en local**: no se ha aplicado en Supabase, ni publicado, ni lanzado ningún flujo.

- **Revisión nueva:** `4ec625fa-1d92-5eca-2a05-2d988307d6c4` (rehecha a las 13:50 UTC con el libro de órdenes de Brickwise
  de la tarde y la corrección de la revisión única; la de la mañana era la `d58d2507`)
- **Hash de contenido:** `4ec625fa1d925eca2a052d988307d6c434bbd776672c805091f6829d84e01b98`
- **SHA-256 de `aplicar-y-aprobar.sql`:** `a5589678627e457d5d9b3e9c5d95987f7655bbddeeb2846d2f903d33e57624df`
  (igual en las dos pasadas de `preparar-entrega.mjs`; `catalogo.sql`: `0862f081…f883b`).
- **Catálogo resultante:** 135 plataformas (130 + AMINA Bank, Allfunds Blockchain, Finstreet, Justoken y Oceanpoint), 307
  fuentes del radar (290 − 1 retirada de Zamanat + 4 nuevas de plataformas que ya estaban + 14 de las plataformas nuevas)
  y 55 ofertas (38 principales, 13 de reventa y 4 en camino), las mismas que ayer. Cartagena 16 sigue la primera e
  idéntica byte a byte; Hausera, también.
- **Solo se puede aplicar hoy, 11/12 (día de España):** la primera ficha que caduca es NORVAULT Bacon Series 001, hoy
  mismo (su cierre). El SQL lo comprueba y falla si se aplica otro día.
- Lectura como visitante antes de preparar: `lectura-publica/` (08:48 UTC): la `814cf6bc`, 130 plataformas y 55 ofertas
  (38/13/4).
- Ensayo con PGlite (`comprobar-entrega.mjs` → `pruebas-locales.json`): **correcto**, 21 comprobaciones y 7 casos de fallo
  rechazados sin dejar nada.
- **Aparte, la migración 49** («Textos del radar (base)»): 7 textos de 5 plataformas (Bit2Me STX, Securitize, Figure,
  Reality y Zamanat). No va en el lote porque esos textos viven en la tabla base, no en el catálogo. Ver su apartado.

## Qué cambia

| Tipo | Qué | Fuente principal |
|---|---|---|
| Cifras del día | 7 fichas de Spiko con el valor liquidativo del 10/12 | API pública de Spiko y fichas GECO de la AMF (`fuentes/lecturas-releidas-spikoa.json`, `-spikob.json`) |
| Cifras del día | 11 fichas de reventa de Brickwise con el libro de órdenes de hoy | API pública de Brickwise (`fuentes/lecturas-releidas-brickwise.json`) y vigía de las 08:49 UTC |
| Cifras del día | Superstate APRIME con el patrimonio y el valor por participación del 09/12 | Ficha y hoja del fondo de Superstate (`fuentes/lecturas-releidas-aprime.json`, `grupos/ofertas/`) |
| Re-fechadas | Boss Info, Switzerlend y Raíz MilAires, sin cambio de cifras | Portal de cada emisor (`fuentes/lecturas-releidas-suiza.json`, `grupos/ofertas/`) |
| Alta plataforma | AMINA Bank, Allfunds Blockchain, Finstreet, Justoken y Oceanpoint | Web de cada una, FINMA, FSRA de ADGM (`grupos/plataformas/`) |
| Radar | Bit2Me STX: licencia «confirmada por el regulador» (CNMV y lista DLT de la ESMA). Securitize: se añade la filial española | `cnmv-bit2me-stx`, `esma-dlt-autorizadas` (2 fuentes nuevas) |
| Radar | Reality: su portada ya no nombra a la sociedad emisora ni su licencia; la ficha lo cuenta como lo que decía hasta el 10/12 | `reality-web` (2 comprobaciones menos) |
| Radar | Zamanat: retiró el anuncio de su fondo (404); sale esa fuente y la ficha se reescribe con lo que su web dice hoy | `zamanat-web`, `zamanat-preguntas` (2 fuentes nuevas, 1 retirada) |
| Radar | Se comprueba entero hoy; 5 plataformas llevan la cifra del día en su texto | `radar-contraste-2026-12-11.json`, `cambios-radar.json` |
| Textos base | Migración 49: aval de Bit2Me STX, Securitize y Reality; nota de Figure; aval, nota y enlace de Zamanat | `textos-radar-49.json` |

No se toca: Cartagena 16 y Hausera (idénticas), Liqi (su web dio 403 otra vez; vale hasta el 16/12), NORVAULT Bacon
Series 001 (vale hasta su cierre de hoy y se retira el 12/12), Nomura (sin cambios; vale hasta el 18/12), mTBILL (403),
Aktionariat (pendiente de rehacer a mano) y las otras 27 ofertas, que salen con la misma sentencia SQL que en la
`2026-12-10`.

## Fichas releídas hoy (22)

Todas leídas el 11/12/2026 entre las 09:08 y las 09:13 UTC con petición normal (el lector del proyecto o `curl` con su
agente por defecto), sobre el aviso del vigía de las 08:49 UTC; las dos del documento (APRIME y Raíz), con las lecturas
del investigador de las 09:01 a las 09:07 UTC y la mía de las 09:13. `verificadaEl` 2026-12-11, vigencia 15 días.

### Cambian de cifra

| Ficha | Antes (publicado) | Hoy | Fuente y hora UTC |
|---|---|---|---|
| Spiko Letras del Tesoro euro (EUTBL) | 2,41 % | **2,39 %** (valor liquidativo del 10/12) | API pública de Spiko, 09:08–09:13 |
| Spiko Letras del Tesoro dólar (USTBL) | 3,72 % | **3,76 %** (10/12) | ídem |
| Spiko Letras del Tesoro libra (UKTBL) | 3,65 %; patrimonio 9.537.629 GBP | **3,66 %**; **9.515.404 GBP** (10/12) | ídem |
| Spiko Smart Cash dólar | 4,37 %, valor 1,031041 | mismo tipo, valor **1,031163** | ídem |
| Spiko Smart Cash libra | 4,44 %, valor 1,031029 | mismo tipo, valor **1,031151** | ídem |
| Spiko Smart Cash franco suizo | 0,24 %, valor 1,00049 | mismo tipo, valor **1,000496** | ídem |
| Schwarzer Weg 18 (reventa) | Desde 68 € | **Desde 70,50 €** la participación en reventa (11/12); por la mañana, 71,90 € | API pública de Brickwise, 13:50 (tarde) |
| Randhartingergasse 9 (reventa) | Desde 75 € | **Desde 78 €** | ídem |
| Pottendorfer Straße 62 (reventa) | Desde 73 € | **Desde 79 €** | ídem |
| Fotovoltaica Greenpoint (reventa) | Desde 99 € | **Desde 102 €** | ídem |
| Superstate APRIME | 104.040.202 USD y 10,015859 USD por participación (08/12) | **110.279.016 USD** y **10,017630 USD** (09/12), en sus cuatro textos | Ficha del fondo en Superstate, 09:13 |

En las siete de Spiko, la métrica, la referencia y la rentabilidad mostrada dicen lo mismo (lo comprueba el ensayo). Las
de reventa siguen sin rentabilidad ni precio de portada y con el mínimo «Desde X € la participación en reventa (11/12)».
APRIME sigue sin rentabilidad.

**Relectura de la tarde (antes de aplicar).** El vigía de las 13:50 UTC contra esta entrega (`vigia-tarde.json`) dio una
ficha de Brickwise con el libro movido desde la mañana: **Schwarzer Weg 18**, con una orden de venta nueva de hoy (venta
más barata 71,90 → 70,50 € por participación, 1 a ese precio, orden del 11/12; orden de menor importe 71,56 € con el
1,5 %; participaciones en venta 287 → 288). Se releyó la API pública (v1 y v2) y el mercado de la app a las 13:50 UTC,
`releidas/brickwise.py` compara ahora con ese vigía, y la entrega se rehízo entera (dos pasadas, mismo SHA-256; PGlite
correcto, 21 comprobaciones y 7 casos de fallo). Las otras diez fichas de Brickwise dan las mismas cifras que por la
mañana; solo cambia la hora de lectura del libro que citan (09:07 → 13:50 UTC). Spiko, las suizas, las plataformas y la
migración 49 no se tocaron.

### Re-fechadas sin cambio de cifra

Spiko Smart Cash euro, Plüddemanngasse 101, Sonnleithnergasse 2, local de estanco de Klagenfurt, Stallhofstraße 28,
Drautalresidenz Paternion, apartamento de Hinterstoder, fotovoltaica Cohotel, Boss Info, Switzerlend y **Raíz MilAires**
(decisión de la coordinación: sus cuatro páginas son idénticas a las copias del 02/12; pasa de «comprobada el 02/12» a
hoy, sin tocar ningún texto).

### No re-fechadas

- **mTBILL:** `midas.app/mtbill` y su documentación respondieron 403 a las lecturas normales. No se insiste. Conserva
  su comprobación (vale hasta el 16/12).
- **Aktionariat:** sigue pendiente de rehacer a mano (dos operaciones entre accionistas que la ficha no recoge y tres
  datos que no se dejan comprobar con una lectura normal). Vale hasta el 16/12.
- **Liqi:** el catálogo y las seis fichas de tramo dieron 403 (verificación de Cloudflare). No se toca ni se reescribe con
  las cifras del documento. Vale hasta el 16/12.
- **Nomura:** sin cambios (solo cambia el botón, que hoy manda a la sucursal). Vale hasta su cierre del 18/12.
- **NORVAULT Bacon Series 001:** vale hasta su cierre de hoy; no se toca y se retira mañana.
- **Cartagena 16 y Hausera:** no se tocan nunca. El investigador comparó la web de hoy con la ficha: sin discrepancias.

## Ofertas nuevas: ninguna

El investigador revisó las candidatas del documento y no propone ninguna alta; el coordinador lo confirma. El detalle,
candidata a candidata, está en `grupos/ofertas/resumen.md` (bloqueos de Liqi, Mercado Bitcoin y Centrifuge; STOKR solo
para cualificados; Domoblock sigue descartada; el resto, sin oferta abierta comprobable).

## Alta de plataformas (5)

| Plataforma | Categoría · región | Tipo · acceso · ticket | Licencia en el radar | Alertas |
|---|---|---|---|---|
| AMINA Bank (`amina-bank`) | Tesoro y fondos · Suiza | Marketplace · Acreditado · No aplica | **confirmada por el regulador**: la lista de bancos de la FINMA (PDF del 11/12/2026) la incluye como banco; la licencia es del banco, no un aval de cada fondo | `solo_profesionales`, `fuera_ue` |
| Allfunds Blockchain (`allfunds-blockchain`) | Infraestructura · España | Infraestructura · Institucional · No aplica | **sin registro declarado**: se presenta como empresa de software; la autorización de Allfunds Bank no se ha comprobado hoy en el Banco de España y así se dice | `infraestructura_b2b` |
| Finstreet (`finstreet`) | Infraestructura · Oriente Medio | Infraestructura · Institucional · No aplica | **confirmada por el regulador**: el registro de la FSRA de ADGM da a Finstreet Capital Limited el permiso n.º 220148, activo desde el 04/09/2024; las otras dos sociedades del grupo no se han comprobado y la alerta lo dice | `solo_profesionales`, `grupo_multi_entidad` |
| Justoken (`justoken`) | Materias primas · Latinoamérica | Infraestructura · Empresas · No aplica | **sin registro declarado**: empresa de tecnología; su web no declara licencia, supervisor ni país de registro | `infraestructura_b2b` |
| Oceanpoint (`oceanpoint`) | Inmobiliario · Unión Europea | Marketplace · Minorista · Bajo | **sin registro declarado**: sociedad de Luxemburgo (Blocksquare S.à r.l., que pasará a llamarse Oceanpoint S.à r.l.); ni su web ni sus condiciones declaran licencia | `sin_licencia_declarada`, `liquidez` |

Cada una con sus fuentes leídas hoy (14 en total: 3, 2, 3, 2 y 4), sus comprobaciones en
`rwadar-app/data/comprobaciones-fuentes.json` y su inglés (52 textos).

**Las cinco van tal como las propuso el investigador**, con una sola corrección, la de la revisión única (apta, sin
bloqueos): en Finstreet, el aval y el detalle de la licencia decían «gestionar la custodia de acciones» y dicen
«organizar la custodia de acciones», porque el registro dice «Arranging Custody — Shares» (el inglés ya decía
«arranging custody of shares» y no cambia). Va en una línea de `montar-altas.py`; `grupos/` no se toca. Finstreet va con «confirmada por el
regulador» como decidió la coordinación; `montar-altas.py` comprueba que lleva a la vez esa licencia y la alerta
`grupo_multi_entidad`, para que la tarjeta no dé a entender que todo el grupo está comprobado.

**No entra RealUnit** (decisión de la coordinación): el investigador la proponía, pero el ticket «Bajo» era una
suposición sin fuente y no se comprobó su cotización en BX Swiss. Queda en vigilancia; sus copias se quedan en disco,
fuera de Git. Tampoco entran **3ERA** (el registro de la FSRA la inscribe, pero su web dio 403 dos veces) ni **Mercado
Bitcoin** (403 en su página de oferta pública).

**Portadas:** los cinco maestros (`rwadar-editorial-source/{amina-bank,allfunds-blockchain,finstreet,justoken,oceanpoint}.webp`)
y `portadas.json` los hizo el coordinador. `despues-de-aplicar.mjs` los convierte a 720×720 y los apunta en
`rwadar-site/plataformas/fuentes.json`.

## Radar comprobado entero

Al entrar plataformas y fuentes, cada fuente del radar tiene que estar consultada hoy. `comprobar-radar.mjs` con la
captura del día y `cambios-radar.json`: **293 de 293 fuentes correctas** (las 289 de antes que siguen y las 4 nuevas), 13
de ellas por lectura a mano entre las 09:10 y las 09:22 UTC, todas con HTTP 200 (copia, hora y SHA-256 en
`fuentes/lecturas-radar-2026-12-11.json`, que guarda 20 lecturas: las otras 7 las confirmó también la captura). Las 14 fuentes de las plataformas nuevas, 14 de 14
(`radar-contraste-altas-2026-12-11.json`).

La primera pasada dio 286 de 290. Las cuatro que fallaron, una a una:

| Fuente | Qué pasó | Qué se hizo |
|---|---|---|
| `goidr-preguntas` | La respuesta estaba plegada en la captura | Releída con el texto completo: dice lo que respaldaba. Sin cambios. |
| `mesh-sobre` | 502 a la captura y a dos lecturas más (09:19 y 09:23 UTC) | A las 09:22 UTC respondió 200, con una copia idéntica byte a byte a la del 08/12. Sin cambios. Las tres lecturas con 502 quedan como no válidas. |
| `reality-web` | La portada ya no nombra a «BG El Salvador, S.A. de C.V.» ni la licencia del artículo 19 (cuatro lecturas de hoy; `/about` tampoco) | Se quitan esas 2 comprobaciones y la ficha se corrige (abajo). |
| `zamanat-fondo` | El anuncio del fondo da 404; no está en su lista de noticias ni en el mapa del sitio, y ninguna página nombra ya el fondo | La fuente sale del radar y la ficha se reescribe (abajo). |

- **Cifras del día:** 7 comprobaciones cambiadas en `rwadar-app/data/comprobaciones-fuentes.json` y textos de 5
  plataformas con la cifra de hoy (con su inglés): bitwise-onchain, chinaamc-hk, nexbridge, panthertrade y plume.
- **Bit2Me STX:** `licenciaRegistro` pasa a «confirmada por el regulador» con la ficha de la CNMV (agencia de valores
  n.º 343, registro oficial del 18/09/2026) y la lista de infraestructuras DLT autorizadas de la ESMA (permiso desde el
  27/10/2026). Dos fuentes nuevas: `cnmv-bit2me-stx` y `esma-dlt-autorizadas`.
- **Securitize:** el detalle de su licencia añade la filial española, Securitize Europe Brokerage and Markets SV SA, que
  esa misma lista de la ESMA da con permiso de la CNMV desde el 26/11/2025. `esma-dlt-autorizadas` se declara una sola
  vez (con Bit2Me STX) y junta las comprobaciones de las dos plataformas. La alerta `entidades_separadas` de Securitize
  no se toca: sigue siendo cierta (cada función está en una filial distinta).
- **Reality** (no venía en las propuestas; salió al comprobar el radar): licencia sigue «no verificable», pero el detalle
  dice ahora que «hasta el 10/12/2026 decía que los rTokens los emite BG El Salvador, S.A. de C.V. … el 11/12/2026 ya no
  nombra a la sociedad emisora ni su licencia»; la alerta `fuera_ue` se reescribe igual. El contador de activos de su
  portada a veces sale «--»: vale la lectura de las 09:21 UTC, que lo trae.
- **Zamanat** (tampoco venía): los tres bloques cambian. Estado operativo: «coordina, para gestores de fondos y dueños de
  activos, la estructuración, la regulación, la tecnología y la distribución de productos … conformes a la sharía», y
  dice que el anuncio del fondo ya no está. Licencia: de «no verificable» a **sin registro declarado**. Acceso: **no
  aplica** (no vende a particulares). Una sola alerta, `infraestructura_b2b`. Fuentes nuevas: `zamanat-web` y
  `zamanat-preguntas`.
- **El alcance del radar que publica la revisión** dice «sale 1 fuente retirada por su web (404)» (la de Zamanat), no
  «que no se dejó leer»: no fue un bloqueo. Corrección de la revisión única.
- **Fuente del radar que no se dejó leer:** el RID de NexBridge dio 403 a `curl`; se leyó con el lector del proyecto y la
  copia es un extracto de los pasajes citados. La copia del registro de EDINET es la recortada de días anteriores (mismo
  SHA-256 del PDF).

## Migración 49 · textos base de cinco plataformas

El aval, la nota y el enlace de una plataforma son columnas de `public.plataformas`; el lote no las cambia en las
plataformas que ya existen. Van, como la 48 de ayer, en una migración de «Textos del radar (base)»:

| Plataforma | Columna | Antes | Ahora |
|---|---|---|---|
| bit2me-stx | aval | «Según Bit2Me, la CNMV la autorizó … (noviembre de 2025) …» | «La CNMV inscribe a Bit2Me Security Tokens Exchange STX, A.V., S.A. como agencia de valores con el n.º 343 (registro oficial del 18/09/2026), y la lista de la ESMA le da permiso desde el 27/10/2026 …» |
| securitize | aval | solo la filial de EE. UU. | lo mismo, más «En Europa, la lista de la ESMA da a su filial española … permiso de la CNMV, desde el 26/11/2025 …» |
| figure | nota | mercado de capitales en cadena con HELOC | lo mismo, más el anuncio del 10/12: el tramo AAA de su titulización FIGRE Trust 2026-HE13 se puede tener en cadena; colocaciones privadas para inversores admitidos |
| reality | aval | «Los rTokens los emite BG El Salvador, S.A. de C.V., que dice tener licencia …» | «Hasta el 10/12/2026 su web decía que los rTokens los emite … el 11/12/2026 ya no lo dice. No lo hemos comprobado en el registro.» |
| zamanat | aval | «Zamanat promueve Zamanat Fund CEIC Limited, fondo cerrado del DIFC que dice estar regulado por la DFSA …» | «Su web no declara ninguna licencia propia. El anuncio de su fondo …, que decía estar regulado por la DFSA (Dubái), ya no estaba en su web el 11/12/2026; no llegamos a comprobarlo en el registro.» |
| zamanat | nota | fondo de crédito a pymes del Golfo, tokens ZM1 en ZIGChain | «Firma que coordina, para gestores de fondos y dueños de activos, … No vende a particulares. El fondo … que anunció el 10/09/2026 ya no figura en su web.» |
| zamanat | web | `…/zamanat-news/zamanat-fund-launch` (hoy 404) | `https://www.zamanathq.com/` |

Los tres primeros van tal como los propuso el investigador (`cambiosTextos`); los cuatro de Reality y Zamanat son míos,
consecuencia de la comprobación del radar. Todos con su inglés. Archivos: `generar-49.py` → `textos-radar-49.json`,
`rwadar-app/db/49_textos_radar.sql` y `49_textos_radar_verificar.sql`; `rwadar-app/probar-textos-radar-49.mjs` (36
comprobaciones, todas correctas: cada «antes» es lo que sirve producción hoy, las fuentes se leyeron hoy con HTTP 200 y
sus literales están en las copias; falla sin dejar nada si el texto de antes no cuadra; repetirla no cambia nada); entra
en `npm test`, en las partes de la CI y en el flujo `textos-radar-base.yml` (`ensayo-49`, `verificar-49`, `aplicar-49`).

- El lote y la 49 son independientes: da igual el orden. El ensayo incluye el caso «con la 49 aplicada antes».
- **Para la revisión, sobre el aval de Bit2Me STX:** el texto publicado decía «noviembre de 2025»; el registro de la CNMV
  da 18/09/2026 como fecha de registro oficial de la agencia de valores y es la que se pone.
- **Pendiente de decisión, sobre Zamanat:** sus otras columnas base quedan desfasadas y este molde de migración no las
  cambia (solo admite aval, nota, acceso y web): `actor` («Emisor»), categoría («Crédito privado»), `ticket` («Alto») y
  `cadenas` («ZIGChain»). Con lo que su web dice hoy le corresponderían «Infraestructura», «No aplica» y una cadena que
  ya no publica. Hace falta otra migración o decidir si se descarta la plataforma.

## Lo que no se pudo leer (no se elude ningún bloqueo)

- **mTBILL:** 403 en `midas.app` y en su documentación. No se re-fecha.
- **Liqi:** 403 en el catálogo (dos lecturas) y en las seis fichas de tramo. No se re-fecha.
- **NORVAULT:** `cantra.io` y `globenewswire.com` dieron 403; no se pudo confirmar en la plataforma si cerró antes.
- **Portales suizos por `curl`:** las API de órdenes y de ajustes de Boss Info, Switzerlend y Aktionariat dan 403. Se
  usan las lecturas del lector del proyecto y las copias del vigía.
- **CNMV, búsqueda por ISIN** de las tres clases nuevas de Spiko: HTTP 400. No hace falta para lo que se publica.
- **Radar:** `mesh-sobre` (502 tres veces, 200 una), el anuncio de Zamanat (404) y el RID de NexBridge por `curl` (403).
- **Del investigador de plataformas:** 3ERA (403 en sus dos direcciones), Mercado Bitcoin (403), Centrifuge (403 en sus
  dos webs), el aviso de la FMA de Austria sobre Assetera (403) y el buscador de la CSSF para STOKR (502). Assetera y
  STOKR siguen «no verificable», como están publicadas.

Todo queda en `lecturasNoValidas` (35) de `contraste-2026-12-11.json`.

## Imágenes, inglés y vigía

- Ofertas: no entra ninguna ficha; `rwadar-editorial-source/ofertas/fichas.json` no se toca y `generar.mjs --comprobar`
  sigue correcto.
- Textos del radar en inglés: `rwadar-editorial-source/plataformas/textos-en.json` pasa de 901 a 953 (los de las cinco
  plataformas nuevas, los de las nueve que cambian y los siete de la migración 49); `textos-en.cjs` y
  `copiar-idiomas-web.cjs` ejecutados (web y app, idénticos).
- Fichas en inglés: `rwadar-fichas-en.json` suma 167 frases (2.981 → 3.148): 105 son las de ayer con la fecha o la cifra
  de hoy, 58 son nuevas (las cinco plataformas, Reality y Zamanat) y 4 son de la relectura de la tarde de Brickwise (la
  hora de lectura del libro y el mínimo de Schwarzer Weg). En la simulación tras aplicar, **192 de 192 páginas
  en inglés y 0 frases sin traducir**.
- Vigía: sin cambios.

## Nombres de personas y lo que queda fuera de Git

- Las copias de `grupos/` ya venían sin nombres (los investigadores los retiraron y recalcularon el SHA-256).
- `cambios-radar.py` recorta de la copia de la portada de Reality el nombre de una directiva de otra empresa
  («[nombre retirado]») y apunta las dos huellas (`sha256` de la copia y `sha256Lectura` de la lectura completa).
- `recortar-copias.py` (no contiene nombres: recorta por posición) quita de `fuentes/spiko-web-particulares.txt` el
  nombre de quien firma un testimonio, y apunta las dos huellas. **Ojo:** esa misma copia entró con el nombre en las
  entregas del 08/12, el 09/12 y el 10/12, que ya están en Git; no las he tocado.
- `comprobar-radar.mjs` quita de los fragmentos del contraste el nombre que algunas páginas ponen detrás de un cargo (el
  directorio de la MAS y la ficha de empresa de Progmat): ayer hubo que recortarlos a mano antes de subir.
- `.gitignore` del ciclo (como el del 10/12): lo crudo del vigía, las respuestas de API de Brickwise y de los portales
  suizos, las lecturas con 403, 404 o 502, el texto del folleto de la SICAV de Spiko (lleva nombres; su SHA-256 está en
  `fuentes/lecturas-pdf-curl.json`) y las copias de plataformas que la entrega no cita (candidatas en vigilancia y
  RealUnit). De `grupos/plataformas/fuentes/` van a Git solo las 17 copias citadas.
- **gitleaks 8.30.1** (`--config rwadar-app/gitleaks.toml`) sobre una copia de todo lo que iría a Git (239 archivos):
  **sin fugas**.

## Pruebas

- `preparar-entrega.mjs` dos veces seguidas (por la mañana, tras cada recorte de nombres, y otra vez por la tarde con el
  libro de Brickwise de las 13:50 UTC): mismo SHA-256 y misma revisión en cada par de pasadas.
- `comprobar-entrega.mjs` (PGlite): **correcto**, 21 comprobaciones y 7 casos de fallo. Inventario del SQL (una
  transacción, solo inserciones idempotentes, sin borrados ni DDL), cadena de producción hasta la `814cf6bc`, lectura
  pública igual a la local antes de aplicar, idempotencia, las 135 filas de `public.plataformas` de antes (130 en el radar y 5 descartadas) idénticas y las 5 nuevas
  exactas, Spiko
  (7), NORVAULT sin tocar, Cartagena 16 y Hausera idénticas byte a byte, reventa y próximas sin rentabilidad ni precio,
  lectores de la web y de la app, sincronizador real, worker con las 5 páginas nuevas, y los casos de fallo: publicada
  distinta, otra huella, catálogo retirado, destino con otra huella, lote caducado (después del 11/12), plataforma que
  falta y aplicada antes de su fecha (el 10/12). Más el caso de la 49 aplicada antes.
- `node rwadar-app/probar-textos-radar-49.mjs`: 36 correctas. `node --test .github/flujos.test.mjs`: 15 de 15.
- `textos-en.cjs --comprobar` (953, al día) y `generar.mjs --comprobar`: correctos.
- **Simulación del estado tras aplicar** (copia del repositorio en el directorio temporal de la sesión, con el lote y la
  49, sincronizada con las vistas que exporta el ensayo): ver «Resultado de la simulación», al final.
- **No he ejecutado `npm test` entero** (lo hace el coordinador).

## Después de aplicar

1. Aplicar el lote (`aplicar-y-aprobar.sql`) y la migración 49 (`aplicar-49`), en cualquier orden. **Hoy.**
2. `node rwadar-app/sincronizar.js`.
3. `node rwadar-app/data/verificaciones/2026-12-11-v2/despues-de-aplicar.mjs`: comprueba que lo sincronizado es la
   revisión nueva; añade las 5 páginas de plataforma a la lista cerrada; pone en `transparencia.json` las 22 releídas;
   publica las 5 portadas (WebP 720×720, `fuentes.json`, publicables y distintivo). Se puede repetir.
4. `node rwadar-app/volcar-seed.js && node rwadar-editorial-source/ofertas/transparencia.mjs && node
   rwadar-editorial-source/plataformas/altas.mjs && node rwadar-editorial-source/plataformas/textos-en.cjs --comprobar &&
   node rwadar-fichas-en.js --faltan && node rwadar-fichas.js && npm test`.
5. Publicar la web, la OTA si hace falta, y los avisos del día.

## Cómo reproducir

```
python3 rwadar-app/data/verificaciones/2026-12-11-v2/recortar-copias.py        # nombre del testimonio de Spiko (repetible)
python3 rwadar-app/data/verificaciones/2026-12-11-v2/cambios-radar.py          # radar del día (lecturas a mano ya guardadas)
node    rwadar-app/data/verificaciones/2026-12-11-v2/comprobar-radar.mjs <capturas-2026-12-11.json>   # 293 de 293
python3 rwadar-app/data/verificaciones/2026-12-11-v2/montar-altas.py           # las 5 plataformas y los textos de la 49
python3 rwadar-app/data/verificaciones/2026-12-11-v2/altas.py                  # altas.json (releídas + altas)
python3 rwadar-app/data/verificaciones/2026-12-11-v2/anadir-comprobaciones.py rwadar-app/data/verificaciones/2026-12-11-v2/comprobaciones-nuevas.json
python3 rwadar-app/data/verificaciones/2026-12-11-v2/generar-49.py             # migración 49
node    rwadar-app/data/verificaciones/2026-12-11-v2/preparar-entrega.mjs      # dos veces: mismo SHA-256
node    rwadar-app/data/verificaciones/2026-12-11-v2/comprobar-entrega.mjs     # PGlite
(cd rwadar-app && node probar-textos-radar-49.mjs)
```

Necesita las copias que el `.gitignore` del ciclo deja en disco (están en este árbol de trabajo) y la captura del radar
del día (`capturas-2026-12-11.json`, en el directorio temporal de la sesión; no va a Git).

## Candidatas del documento

### Ofertas

Ninguna entra. Fichas publicadas que cita el documento: Liqi (bloqueo, no se toca), Raíz MilAires (re-fechada), Nomura
(sin cambio), Superstate APRIME (cifra del día), NORVAULT (se queda hoy, se retira mañana) y Cartagena 16 (no se toca;
sin discrepancias). Las 22 candidatas nuevas y su motivo, en `grupos/ofertas/resumen.md`.

### Plataformas

| Candidata | Decisión | Motivo |
|---|---|---|
| AMINA Bank (Suiza) | **Alta** | Banco en la lista de la FINMA leída hoy; comunicado del 10/12 sobre fondos monetarios tokenizados para clientes elegibles. |
| Allfunds Blockchain (España) | **Alta** | Infraestructura para gestoras (Project Harmonia en Solana); sin licencia propia declarada, y así se dice. |
| Finstreet (Abu Dabi) | **Alta** | Registro de la FSRA de ADGM leído hoy para Finstreet Capital Limited; alerta de grupo con varias sociedades. |
| Justoken (Latinoamérica) | **Alta** | Tecnología para tokenizar materias primas y energía (proyecto con YPF en XRP Ledger); no vende a particulares. |
| Oceanpoint (Luxemburgo) | **Alta** | Mercado inmobiliario con el equipo de Blocksquare; sin licencia declarada y con salida solo si otro usuario compra. |
| RealUnit (Suiza) | Vigilancia | Decisión de la coordinación: ticket sin fuente y cotización en BX Swiss sin comprobar. |
| 3ERA Limited (Abu Dabi) | Vigilancia | La FSRA la inscribe (permiso n.º 260024), pero su web dio 403 dos veces. Candidata clara si se deja leer. |
| Mercado Bitcoin (Brasil) | Vigilancia | 403 en su página de oferta pública. |
| Cleanverse, TownSquare, Toyow, Finloop, CCIL, Dowgo, NAVRA | Vigilancia | Leídas hoy: sin producto para el lector, sin mercado abierto o sin licencia identificable (motivo de cada una en `altas-revisadas.json`). |
| Otras 23 filas del documento (Sunrise, ADI Chain, HKEX Core Climate, SBX Prime, Reity, Solevius, Tarmeez y demás) | Vigilancia | No leídas hoy; vale el motivo del documento, que se copia en `altas-revisadas.json` → `vigilanciaPlataformas`. |
| PropertyHandle Africa, BrickTable, RWA Brasil y RWA Wire | No procede | Lista de espera sin oferta, agregador y fuentes de noticias. |

Plataformas que ya estaban y cita el documento:

| Plataforma | Decisión | Motivo |
|---|---|---|
| bit2me-stx | Licencia confirmada (lote) y aval (migración 49) | CNMV y lista DLT de la ESMA leídas hoy. |
| securitize | Detalle de la licencia (lote) y aval (migración 49) | La misma lista de la ESMA nombra a su filial española. |
| figure | Nota (migración 49) | Comunicado del 10/12 sobre el tramo AAA en cadena. |
| reality | Licencia y alerta (lote) y aval (migración 49) | No venía en el documento: salió al comprobar el radar. |
| zamanat | Ficha del radar entera (lote) y aval, nota y enlace (migración 49) | No venía en el documento: salió al comprobar el radar. |
| stake | **Sin cambio** | El texto publicado ya dice lo que pide el documento («próximamente», licencia de VARA). |
| centrifuge, assetera, stokr | **Sin cambio** | Sus fuentes no se dejaron leer hoy (403, 403 y 502); lo publicado sigue siendo cierto. |
| blocksquare | **Sin cambio** | Oceanpoint entra como ficha propia. Para otro ciclo: releer blocksquare.io y revisar su estado operativo. |

## Pendientes

- **Zamanat:** decidir qué se hace con sus columnas base desfasadas (actor, categoría, ticket y cadenas).
- **NORVAULT Bacon Series 001:** se retira el 12/12.
- **Aktionariat:** rehacer la ficha con las dos operaciones nuevas (vale hasta el 16/12).
- **mTBILL y Liqi:** siguen sin poder leerse (valen hasta el 16/12). Ese día caducan si nada cambia.
- **Cartagena 16:** su fila lleva fecha del 01/12 con 15 días: llega al 16/12, el día de la preventa.
- **Nomura:** caduca el 18/12, su cierre. **Touchstone:** releer el 14/12, cuando abre.
- **Brickwise:** rehecho con el libro de las 13:50 UTC. Si el libro vuelve a moverse antes de aplicar, se relee otra vez.
- **Copias de Spiko del 08/12, el 09/12 y el 10/12** con el nombre de un testimonio, ya en Git.
- **Stake:** la nota pública sigue dando el mínimo en dirhams (pendiente de días anteriores, fuera de este lote).
- Anotar la entrega en `docs/tareas/PARA-CODEX.md` (lo hace el coordinador al cerrar).

## Archivos tocados fuera de esta carpeta

- `rwadar-app/data/importaciones/catalogo-2026-12-11-v2/` (nuevo: `aplicar-y-aprobar.sql`, `catalogo.sql`, `revision.json`).
- `rwadar-app/data/comprobaciones-fuentes.json` (7 cifras del día, 2 comprobaciones menos en `reality-web`, 4 fuentes
  nuevas de plataformas que ya estaban y 14 de las plataformas nuevas; la línea de `zamanat-fondo` se conserva).
- `rwadar-app/db/49_textos_radar.sql`, `rwadar-app/db/49_textos_radar_verificar.sql`, `rwadar-app/probar-textos-radar-49.mjs`
  (nuevos); `rwadar-app/package.json`, `.github/partes-ci.mjs`, `.github/workflows/textos-radar-base.yml` y
  `.github/flujos.test.mjs` (la 49, como se hizo con la 48).
- `rwadar-editorial-source/plataformas/textos-en.json`, `rwadar-movil/lib/idioma-en.js` y
  `rwadar-site/assets/idioma-en-20261022.js` (inglés del radar).
- `rwadar-fichas-en.json` (inglés de las fichas).

Del coordinador y de otros agentes, sin tocar por mí: las cinco portadas maestras y `portadas.json`, `grupos/`, y las
noticias.

## Resultado de la simulación

En una copia del repositorio (directorio temporal de la sesión), con el lote y la migración 49 aplicados en la base
local y las vistas exportadas por el ensayo:

- Sincronizado: 135 plataformas en el radar, 5 descartadas y 55 ofertas; CSV de plataformas con 140 filas.
- `despues-de-aplicar.mjs`: 5 páginas nuevas en la lista cerrada, transparencia con las 22 releídas y 5 portadas (WebP,
  `fuentes.json`, publicables y distintivo).
- `volcar-seed.js`, transparencia (55), fechas de alta (135) y fichas (393 archivos): correctos. Inglés: 192 de 192
  páginas y 0 frases sin traducir.
- `test:web`, `test:tools` y `test:acceso` (400 de 400) en verde en esa copia.

Esta simulación es la de la mañana (revisión `d58d2507`). Tras rehacer la entrega por la tarde no se repitió: cambian una
ficha de Brickwise, una frase de Finstreet y la frase del alcance del radar, y el ensayo de PGlite sí se repitió entero.
Las frases en inglés que faltaran las diría `rwadar-fichas-en.js --faltan` en el paso 4 de «Después de aplicar».

Lo que pase al aplicar de verdad lo añade aquí el coordinador.
