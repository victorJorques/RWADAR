# Entrega del catálogo 2026-12-10 · informe del montaje

Una sola entrega sobre la publicada `2026-12-09.3` (revisión `081cdb62…`): lo de cada día (fichas releídas con las cifras de
hoy) y lo del documento de la dirección del 10/12 (una oferta y cuatro plataformas nuevas, y Cashlink y Tangany con la
licencia comprobada en la BaFin). Preparada y probada **solo en local**: no se ha aplicado en Supabase, ni publicado, ni
lanzado ningún flujo.

- **Revisión nueva:** `814cf6bc-d970-c1da-fe20-2faa4aef2d06` (rehecha a las 15:38 UTC con el libro de órdenes de Brickwise de la tarde; la de la mañana era la `5134b226`)
- **Hash de contenido:** `814cf6bcd970c1dafe202faa4aef2d062e6e07b25c3adf3d2caed06314fceff1`
- **SHA-256 de `aplicar-y-aprobar.sql`:** `acaaede03cc403edaea69fd15a557d12263b43f7df8abe3659b041099ef095a3`
  (igual en las dos pasadas de `preparar-entrega.mjs`).
- **Catálogo resultante:** 130 plataformas (126 + GORO, GOIDR, BOOSTRY y KAIO), 290 fuentes del radar (273 + 2 de la BaFin
  + 15 de las plataformas nuevas) y 55 ofertas (38 principales, 13 de reventa y 4 en camino). Cartagena 16 sigue la primera
  e idéntica byte a byte; Hausera, también.
- **Se puede aplicar el 10/12 o el 11/12 (día de España), no después:** la primera ficha que caduca es NORVAULT Bacon
  Series 001, el 11/12 (su cierre). El SQL lo comprueba y falla si se aplica otro día.
- Lectura como visitante antes de preparar: `lectura-publica/` (09:31 UTC): la `081cdb62`, 126 plataformas y 54 ofertas
  (37/13/4).
- Ensayo con PGlite (`comprobar-entrega.mjs` → `pruebas-locales.json`): **correcto**, 21 comprobaciones y 7 casos de fallo
  rechazados sin dejar nada.
- **Aparte, la migración 48** («Textos del radar (base)»): el aval y la nota de Cashlink, el aval de Tangany y la nota de
  Superstate. No va en el lote porque esos dos textos viven en la tabla base, no en el catálogo. Ver su apartado.

## Qué cambia

| Tipo | Qué | Fuente principal |
|---|---|---|
| Cifras del día | 7 fichas de Spiko con el valor liquidativo del 09/12 | API pública de Spiko y fichas GECO de la AMF (`fuentes/lecturas-releidas-spikoa.json`, `-spikob.json`) |
| Cifras del día | 11 fichas de reventa de Brickwise con el libro de órdenes de hoy | API pública de Brickwise (`fuentes/lecturas-releidas-brickwise.json`) y vigía de las 09:31 UTC |
| Re-fechadas | Boss Info y Switzerlend, sin cambio de cifras | Portal de cada emisor (`fuentes/lecturas-releidas-suiza.json`) |
| Alta oferta | Superstate APRIME (`superstate-aprime`): principales, «Crédito privado», solo «qualified purchasers», desde 100.000 USD | Superstate (ficha, hoja del fondo, documentación y comunicado) y SEC (`grupos/ofertas/`) |
| Alta plataforma | GORO, GOIDR (Blocktogo), BOOSTRY (ibet for Fin) y KAIO | Web de cada una, OJK, MAS (`grupos/plataformas/`) |
| Radar | Cashlink y Tangany: licencia «confirmada por el regulador» con la base de datos de la BaFin leída hoy | `bafin-cashlink`, `bafin-tangany` (2 fuentes nuevas) |
| Radar | Se comprueba entero hoy; 5 plataformas llevan la cifra del día en su texto | `radar-contraste-2026-12-10.json`, `cambios-radar.json` |
| Textos base | Migración 48: aval y nota de Cashlink, aval de Tangany, nota de Superstate | `textos-radar-48.json` |

No se toca: Cartagena 16 y Hausera (idénticas), Liqi (su fuente daba 403 el 09/12; vale hasta el 16/12), NORVAULT Bacon
Series 001 (vale hasta su cierre del 11/12 y se retira el 12/12), Nomura, Touchstone y FINEXITY (el investigador no
encontró nada que cambie) y las otras 31 ofertas, que salen con la misma sentencia SQL que en la `2026-12-09.3`.

## Fichas releídas hoy (20)

Todas leídas el 10/12/2026 entre las 09:37 y las 09:45 UTC con petición normal (el lector del proyecto o `curl` con su
agente por defecto), sobre el aviso del vigía de las 09:31 UTC. `verificadaEl` 2026-12-10, vigencia 15 días.

### Cambian de cifra

| Ficha | Antes (publicado) | Hoy | Fuente y hora UTC |
|---|---|---|---|
| Spiko Letras del Tesoro euro (EUTBL) | 2,42 % | **2,41 %** (valor liquidativo 1,064699 EUR, 09/12) | API pública de Spiko, 09:37–09:39 |
| Spiko Letras del Tesoro dólar (USTBL) | 3,71 % | **3,72 %** (1,105769 USD, 09/12) | ídem |
| Spiko Letras del Tesoro libra (UKTBL) | 3,60 % (comprobada el 03/12) | **3,65 %** (1,03862 GBP, 09/12) | ídem |
| Spiko Smart Cash dólar | 4,37 %, valor 1,030921 | 4,37 %, valor **1,031041** | ídem |
| Spiko Smart Cash libra | 4,44 %, valor 1,030906 | 4,44 %, valor **1,031029** | ídem |
| Spiko Smart Cash franco suizo | 0,24 %, valor 1,000484 | 0,24 %, valor **1,00049** | ídem |
| Drautalresidenz Paternion (reventa) | Desde 70 €; mejor compra 60 € | **Desde 75 €** la participación en reventa (10/12); mejor compra **63 €** | API pública de Brickwise, 15:38 (tarde) |
| Pottendorfer Straße 62 (reventa) | Desde 82 € | **Desde 73 €** (por la mañana, 79 €) | ídem |
| Fotovoltaica Greenpoint (reventa) | Desde 102 € | **Desde 99 €** | ídem |
| Schwarzer Weg 18 (reventa) | Desde 71,90 €; mejor compra 62 € | **Desde 68 €**; mejor compra **35 €** | ídem |
| Randhartingergasse 9 (reventa) | Desde 78 €; mejor compra 65 € | **Desde 75 €**; mejor compra **41,50 €** | ídem |

En las siete de Spiko, la métrica, la referencia y la rentabilidad mostrada dicen lo mismo (lo comprueba el ensayo). Las
de reventa siguen sin rentabilidad ni precio de portada y con el mínimo «Desde X € la participación en reventa (10/12)».

**Relectura de la tarde (antes de aplicar).** El vigía de las 15:38 UTC contra esta entrega (`vigia-tarde.json`) dio cuatro
fichas de Brickwise con el libro movido desde la mañana (Schwarzer Weg, Drautalresidenz, Randhartingergasse y Pottendorfer).
Se releyó la API pública (v1 y v2) y el mercado de la app a las 15:38 UTC, `releidas/brickwise.py` compara ahora con ese
vigía, y la entrega se rehízo entera (dos pasadas, mismo SHA-256; PGlite correcto, 21 comprobaciones y 7 casos de fallo).
Spiko y las suizas no cambian desde la mañana. mTBILL sigue sin re-fechar (su web da 403).

### Re-fechadas sin cambio de cifra

Spiko Smart Cash euro (2,84 %; valor 1,019214), Plüddemanngasse 101, Sonnleithnergasse 2, local de estanco de Klagenfurt,
Stallhofstraße 28, apartamento de Hinterstoder, fotovoltaica Cohotel, Boss Info y Switzerlend.

### No re-fechadas

- **mTBILL:** `midas.app/mtbill` y su documentación respondieron 403 a las dos lecturas normales. No se insiste. Conserva
  su comprobación (vale hasta el 16/12).
- **Aktionariat:** se dejó leer, pero su página de operaciones enseña dos ventas entre accionistas que la ficha no recoge
  (30/11 y 06/12, a 6,20) y hay tres datos que hoy no se pudieron volver a comprobar con una lectura normal (la búsqueda
  de la FINMA, la comisión de venta y la API de ajustes, que da 403 a `curl`). Cambiarla pide redactar a mano, no solo
  re-fechar: queda para el ciclo siguiente. Vale hasta el 16/12.

## Alta de oferta: Superstate APRIME

Fondo privado de EE. UU. que gestiona Superstate y que tiene casi todo en notas AMAPS (deuda estructurada con calificación
de vehículos de Apollo). Lanzado el 03/12/2026. Expediente y alta del investigador: `grupos/ofertas/`.

Decisiones del coordinador, aplicadas en `montar-altas.py` (cada una con su comprobación):

- `disponibleEs`: **`null`** (España está en la lista de Superstate, pero solo para «qualified purchasers»).
- **Sin rentabilidad** (`null`) y sin la referencia del objetivo hipotético de la gestora («SOFR + 2,50»), que se quita de
  la documentación; el montaje comprueba que no queda en ningún texto.
- Colección `principales`, categoría «Crédito privado» (ya existe: 8 ofertas la usan), plataforma `superstate`.
- La tarjeta dice dos veces para quién es: la métrica de acceso y el segundo aviso («Solo para «qualified purchasers» …
  y desde 100.000 USD: no es para el pequeño inversor»); el mínimo es «100.000 USD en la primera inversión».

Ajustes de redacción que hice al montar (no cambian lo que se dice):

- La compuerta del catálogo no deja pasar «invierte en» ni «garantizado». El título pasa de «… que invierte en deuda
  estructurada de Apollo …» a «APRIME: el fondo tokenizado de Superstate **con** deuda estructurada de Apollo, solo para
  grandes patrimonios», y el aviso «El reembolso diario no está garantizado: …» a «El reembolso diario **no es seguro**: …».
- Transparencia: el punto «Valor diario y cartera publicados en la ficha» tenía 45 caracteres y el validador admite 40:
  queda «Valor diario y cartera, en su ficha». Lo cazó la simulación de «después de aplicar».
- Ilustración: los pasos caben en 32 caracteres y el tercero no da el reembolso por hecho (el aviso dice que no es
  seguro): «Superstate aprueba tu cuenta», «Compra deuda estructurada», «Pides el reembolso».

Ficha editorial añadida a `rwadar-editorial-source/ofertas/fichas.json`. La foto y su entrada de `fotos.json` las puso el
fotógrafo (otro agente): no las he tocado.

## Alta de plataformas (4)

| Plataforma | Categoría · región | Acceso · ticket | Licencia en el radar | Alertas |
|---|---|---|---|---|
| GORO (`goro`) | Inmobiliario · Asia-Pacífico | Minorista · Bajo | **no verificable**: la OJK dice que superó el sandbox el 05/11/2025 y que puede pedir el registro; no es una licencia | `sandbox`, `fuera_ue` |
| GOIDR (Blocktogo) (`goidr`) | Materias primas · Asia-Pacífico | Minorista · Bajo | **no verificable**: sandbox de la OJK superado el 08/08/2025 con el producto GIDR (hoy GOIDR) | `sandbox`, `oro_tokenizado`, `fuera_ue` |
| BOOSTRY (ibet for Fin) (`boostry`) | Infraestructura · Asia-Pacífico | Empresas · No aplica | **sin registro declarado**: se presenta como empresa tecnológica | `infraestructura_b2b` |
| KAIO (`kaio`) | Tesoro y fondos · Global | Acreditado · **Alto** | **no verificable**: la licencia que inscribe la MAS es la de Conduit Asset Management, el gestor | `solo_profesionales`, `licencia_de_tercero` |

Cada una con sus fuentes leídas hoy (15 en total; GOIDR comparte los dos comunicados de la OJK que declara GORO), sus
comprobaciones en `rwadar-app/data/comprobaciones-fuentes.json` y su inglés.

**Dos cosas que cambié respecto a la propuesta del investigador, las dos en KAIO** (una línea cada una en
`montar-altas.py`; si la revisión prefiere lo propuesto, se quita la línea y se vuelve a preparar):

1. **Ticket «Alto» en vez de «Bajo».** KAIO es solo para acreditados e institucionales. En el radar, las 15 plataformas
   con acceso «Acreditado» llevan «Alto» (11) o «No aplica» (4); ninguna «Bajo». Las equivalentes (DigiFT, InvestaX, ADDX)
   llevan «Alto».
2. **Licencia «no verificable» en vez de «confirmada por el regulador».** Lo que confirma la MAS es la licencia de
   Conduit Asset Management, que es el gestor de los fondos *según la web de KAIO*; el propio aval dice «no hemos visto
   una licencia propia de KAIO». Con «confirmada» la tarjeta daría a entender que KAIO tiene licencia. Las cuatro
   plataformas del radar con la alerta `licencia_de_tercero` y actividad propia (Luxivana, OzTokenize, TangibleX y
   winvesta) van como «no verificable». El detalle no cambia: sigue diciendo qué inscribe la MAS y de quién es la
   licencia, con la fuente del directorio. Este cambio movió la revisión de `337a274b` (primera preparación de
   la fase 2) a `5134b226`: una sola fila del SQL.

Un inglés que no usé: la alerta «No es para particulares: inversores acreditados o institucionales. …» ya estaba
publicada con otra traducción («Not for individual investors …»). El diccionario tiene una sola traducción por texto y
se conserva la publicada.

**Portadas:** los cuatro maestros (`rwadar-editorial-source/{goro,goidr,boostry,kaio}.webp`, 1024×1024, realistas) y
`portadas.json` los hizo otro agente. `despues-de-aplicar.mjs` los convierte a 720×720 y los apunta en
`rwadar-site/plataformas/fuentes.json` **con el nombre del catálogo** («GOIDR (Blocktogo)» → `goidr-blocktogo.webp`,
«BOOSTRY (ibet for Fin)» → `boostry-ibet-for-fin.webp`): `portadas.json` las llama «GOIDR» y «BOOSTRY», y la web busca la
portada por el nombre entero. No he cambiado ese archivo; el guion las casa por el maestro (`<slug>.webp`).

## Radar comprobado entero

Al entrar plataformas y fuentes, cada fuente del radar tiene que estar consultada hoy. `comprobar-radar.mjs` con la
captura del día (432 direcciones) y `cambios-radar.json`: **275 de 275 fuentes correctas** (las 273 de antes y las 2
nuevas de la BaFin), 17 de ellas por lectura a mano entre las 09:56 y las 09:58 UTC, todas con HTTP 200 (copia, hora y
SHA-256 en `fuentes/lecturas-radar-2026-12-10.json`). Las 15 fuentes de las plataformas nuevas, 15 de 15
(`radar-contraste-altas-2026-12-10.json`). **Hoy ninguna fuente del radar dio 403 y no sale ninguna.**

- 7 comprobaciones de cifra diaria cambiadas en `rwadar-app/data/comprobaciones-fuentes.json` y textos de 5 plataformas
  con la cifra de hoy (con su inglés): bitwise-onchain (41,9 millones de USD el 10/12), chinaamc-hk (104,9450 USD el
  10/12), nexbridge (32.330.512 USD; 1,0736), panthertrade (104,9348 y 103,2778) y plume (270,2 millones, 14 bóvedas).
- **Cashlink y Tangany:** `licenciaRegistro` pasa de «no verificable» a «confirmada por el regulador» con la ficha de cada
  una en la base de datos de la BaFin (datos al 09/12/2026; leídas a las 09:41 UTC). El esquema lo admite sin migración:
  es un estado que ya usan otras plataformas y una fuente nueva por plataforma.
- La copia del registro de EDINET es la de ayer recortada: el PDF de hoy tiene el mismo SHA-256 (`8a30f701…`) y aquí no
  se puede pasar a texto el japonés. La del RID de NexBridge es un extracto de los pasajes citados.

## Migración 48 · textos base de Cashlink, Tangany y Superstate

El aval y la nota de una plataforma son columnas de `public.plataformas`; el lote no las cambia en las plataformas que ya
existen. Van, como la 38, la 43, la 46 y la 47, en una migración de «Textos del radar (base)»:

| Plataforma | Columna | Antes | Ahora |
|---|---|---|---|
| cashlink | aval | «… dice tener permiso de la BaFin (n.º 10160302) …» | «La base de datos de la BaFin inscribe a CASHLINK Technologies GmbH (Fráncfort, BaFin-ID 10160302) … registro de criptovalores (desde el 26/06/2024) y … custodia cualificada de criptoactivos (desde el 30/12/2024).» |
| cashlink | nota | registro de la serie B de FINEXITY | lo mismo, más el piloto con BayernLB y dwpbank (bono a dos meses en Polygon, un grupo escogido de clientes particulares de tres entidades) |
| tangany | aval | «… dice tener la licencia de custodia …» | «La base de datos de la BaFin inscribe a Tangany GmbH (Múnich, BaFin-ID 50085612) … custodia cualificada (desde el 30/12/2024) y, desde el 08/08/2025, … bajo el reglamento MiCA.» |
| superstate | nota | «Fondos de deuda pública …» | «Fondos con las participaciones anotadas directamente en cadena. Empezó con deuda pública (USTB) y el 03/12/2026 lanzó APRIME … solo admite «qualified purchasers».» |

Los cuatro van tal como los propuso el investigador (`cambiosTextos`), con su inglés. Archivos: `generar-48.py` →
`textos-radar-48.json`, `rwadar-app/db/48_textos_radar.sql` y `48_textos_radar_verificar.sql`;
`rwadar-app/probar-textos-radar-48.mjs` (33 comprobaciones, todas correctas: cada «antes» es lo que sirve producción hoy,
las 7 fuentes se leyeron hoy con HTTP 200 y sus 15 literales están en las copias; falla sin dejar nada si el texto de
antes no cuadra; repetirla no cambia nada); entra en `npm test`, en las partes de la CI y en el flujo
`textos-radar-base.yml` (`ensayo-48`, `verificar-48`, `aplicar-48` con `TEXTOS` y copia cifrada antes).

- El lote y la 48 son independientes: da igual el orden. El ensayo incluye el caso «con la 48 aplicada antes».
- **Para la revisión:** la nota nueva de Superstate dice «un fondo abierto que invierte en notas de crédito estructurado».
  Describe el fondo, no invita al lector, y hay cuatro notas publicadas con esa misma fórmula (bitwise-onchain,
  bny-dreyfus, tokinvest, tribe); la compuerta de «invierte en» es del lote, no de estos textos. La dejo como venía. Si
  se prefiere evitarla: «un fondo abierto con notas de crédito estructurado de Apollo (AMAPS)», cambiando también el
  inglés.
- Las cadenas de Superstate («Ethereum, Solana, Plume») no se tocan: el comunicado habla de Tempo solo para APRIME.

## Lo que no se pudo leer (no se elude ningún bloqueo)

- **mTBILL:** 403 en `midas.app` y en su documentación (dos lecturas). No se re-fecha.
- **Portales suizos por `curl`:** las API de Boss Info, Switzerlend y Aktionariat dan 403 (pantalla de comprobación de
  Vercel). Se usan las lecturas del lector del proyecto y las copias del vigía; nada se saltó.
- **CNMV, búsqueda por ISIN** de las tres clases nuevas de Spiko: HTTP 400. No hace falta para lo que se publica.
- **De los investigadores:** `tradevest.ai` (403 de CloudFront), `tradevest.de` (sin respuesta), `tacct.de` (502), la
  página de documentación de Pruv (falla en el navegador; leída con `curl`), la página de condiciones de GORO (solo pinta
  menú y pie: por eso su acceso es «no verificable»), los detalles de Lena Buró (piden cuenta), la CNV de Argentina
  (404), el documento de oferta de APRIME (confidencial) y el buscador de EDINET (pide clave). `blocktogo.com` es un
  dominio en venta: la web buena es `blocktogo.id`.

Todo queda en `lecturasNoValidas` (19) de `contraste-2026-12-10.json`.

## Imágenes, inglés y vigía

- `rwadar-editorial-source/ofertas/fichas.json`: entra la ficha de APRIME (55). Las salidas de `generar.mjs` (ilustración,
  manifiesto, bloque de la web y de la app) **se dejan como están publicadas hasta aplicar el lote**, como el 08/12 y el
  09/12: las hace `despues-de-aplicar.mjs`.
- Textos del radar en inglés: `rwadar-editorial-source/plataformas/textos-en.json` pasa de 864 a 901 (los textos de las
  cuatro plataformas, los de las siete que cambian y los cuatro de la migración 48); `textos-en.cjs` y
  `copiar-idiomas-web.cjs` ejecutados (web y app, idénticos).
- Fichas en inglés: `rwadar-fichas-en.json` suma 189 frases (2.784 → 2.973): 103 son las de ayer con la fecha o la cifra
  de hoy y 86 son nuevas (APRIME y las cuatro plataformas). En la simulación tras aplicar, **187 de 187 páginas en inglés
  y 0 frases sin traducir**.
- Vigía: sin cambios. APRIME no entra en el vigía (no tiene una API pública como la de Spiko).

## Nombres de personas y lo que queda fuera de Git

- `recortar-nombres.py` (no contiene nombres: se le pasan por argumento) recortó 10 copias de
  `grupos/plataformas/fuentes/` con «[nombre recortado]» o las dejó en el extracto citado (los dos comunicados de la
  OJK), y anotó en `lecturas-plataformas.json` el SHA-256 de la copia recortada y el de la lectura original
  (`sha256Lectura`). Las copias de `grupos/ofertas/fuentes/` ya venían recortadas por el investigador.
- Copias propias con nombres, tratadas como ayer: Hausera, KuCoin, EDINET y el RID de NexBridge (extracto).
- `.gitignore` del ciclo (como el del 09/12): lo crudo del vigía, las respuestas de API de Brickwise y de los portales
  suizos, las lecturas con 403, **el texto del folleto de la SICAV de Spiko** (lleva nombres; su SHA-256 está en
  `fuentes/lecturas-pdf-curl.json`) y las copias de plataformas que la entrega no cita (candidatas en vigilancia). De
  `grupos/plataformas/fuentes/` van a Git solo las 21 copias citadas.
- **gitleaks 8.30.1** (binario con la huella del paso 0.5 de `noticias-automaticas`, `--config rwadar-app/gitleaks.toml`,
  mismas opciones que la CI) sobre una copia de todo lo que iría a Git: **sin fugas**.

## Pruebas

- `preparar-entrega.mjs` dos veces: mismo SHA-256 y misma salida.
- `comprobar-entrega.mjs` (PGlite): **correcto**. Inventario del SQL (una transacción, solo inserciones idempotentes, sin
  borrados ni DDL), cadena de producción hasta la `081cdb62`, lectura pública igual a la local antes de aplicar,
  idempotencia, las 131 plataformas de antes idénticas y las 4 nuevas exactas, Spiko (7), NORVAULT sin tocar, reventa y
  próximas sin rentabilidad ni precio, lectores de la web y de la app, sincronizador real, worker con las 5 páginas
  nuevas, y los casos de fallo: publicada distinta, otra huella, catálogo retirado, destino con otra huella, lote
  caducado (después del 11/12), plataforma que falta y aplicada antes de su fecha. Más el caso de la 48 aplicada antes.
- `node rwadar-app/probar-textos-radar-48.mjs`: 33 correctas. `node --test .github/flujos.test.mjs`: 15 de 15.
- `textos-en.cjs --comprobar` y `generar.mjs --comprobar`: correctos.
- **Simulación del estado tras aplicar** (copia del repositorio en el directorio temporal de la sesión, sincronizada con
  las vistas que exporta el ensayo; `despues-de-aplicar.mjs`, `volcar-seed.js` con esos datos, transparencia, fechas de
  alta, textos en inglés y fichas): salen las 5 páginas nuevas en castellano y en inglés y las 4 portadas. Resultado de
  `test:web`, `test:tools` y `test:acceso` en esa copia: ver «Resultado de la simulación», al final.
- **No he ejecutado `npm test` entero** (lo hace el coordinador).

## Después de aplicar

1. Aplicar el lote (`aplicar-y-aprobar.sql`) y la migración 48 (`aplicar-48`), en cualquier orden.
2. `node rwadar-app/sincronizar.js`.
3. `node rwadar-app/data/verificaciones/2026-12-10-v2/despues-de-aplicar.mjs`: comprueba que lo sincronizado es la
   revisión nueva; añade las 5 páginas a la lista cerrada; pone en `transparencia.json` la entrada de APRIME y las 20
   releídas; publica las 4 portadas (WebP 720×720, `fuentes.json`, publicables y distintivo) y genera la ilustración de
   APRIME. Se puede repetir.
4. `node rwadar-app/volcar-seed.js && node rwadar-editorial-source/ofertas/transparencia.mjs && node
   rwadar-editorial-source/plataformas/altas.mjs && node rwadar-editorial-source/plataformas/textos-en.cjs --comprobar &&
   node rwadar-fichas-en.js --faltan && node rwadar-fichas.js && npm test`.
5. Publicar la web, la OTA si hace falta, y los avisos del día.

## Cómo reproducir

```
python3 rwadar-app/data/verificaciones/2026-12-10-v2/cambios-radar.py          # radar del día (lecturas a mano ya guardadas)
node    rwadar-app/data/verificaciones/2026-12-10-v2/comprobar-radar.mjs       # 275 de 275
python3 rwadar-app/data/verificaciones/2026-12-10-v2/montar-altas.py           # APRIME y las 4 plataformas, con las decisiones
python3 rwadar-app/data/verificaciones/2026-12-10-v2/altas.py                  # altas.json (releídas + altas)
node    rwadar-app/data/verificaciones/2026-12-10-v2/preparar-entrega.mjs      # dos veces: mismo SHA-256
node    rwadar-app/data/verificaciones/2026-12-10-v2/comprobar-entrega.mjs     # PGlite
python3 rwadar-app/data/verificaciones/2026-12-10-v2/generar-48.py             # migración 48
(cd rwadar-app && node probar-textos-radar-48.mjs)
```

Necesita las copias que el `.gitignore` del ciclo deja en disco (están en este árbol de trabajo).

## Candidatas del documento

### Ofertas

| Nº | Candidata | Decisión | Motivo |
|---|---|---|---|
| 1 | Nomura Landport Tokai Obu y Yokohama Sugita (publicada) | Sin cambio | Sigue igual (solicitudes del 07/12 al 18/12). Caduca sola el 18/12, su cierre. |
| 2 | Touchstone D-Square Shin Sapporo (publicada, en camino) | Sin cambio | Abre el 14/12; los PDF de EDINET son idénticos a los de ayer. El 14/12 toca releerla y pasarla a principales. |
| 3 | FINEXITY bono 2026-2030 serie B (publicada) | Sin cambio | Sigue abierta con las mismas condiciones. El cupón del primer periodo no lo da ninguna fuente de hoy. |
| 4 | Lena Buró (Rosario, Argentina) | **No entra · vigilancia** | No identifica a la sociedad que vende; sin cuenta no enseña precio ni unidades a la venta; el mínimo no cuadra entre páginas (500, 400, 372 y 357 USD); una ficha dice «renta garantizada» y sus condiciones lo niegan; hoy no hay reventa. |
| 5 | Superstate APRIME | **Entra** | Leído hoy en Superstate y en la SEC. Solo «qualified purchasers», 100.000 USD; sin rentabilidad publicada. |
| 6 | Pruv (Indonesia): ATFUS, Yield5, Yield8, GSF, SATE y GSP | **No entra ninguna · vigilancia** | No publica desde qué países se puede invertir; sus condiciones la reservan a acreditados, institucionales o expertos; las condiciones de cada producto piden cuenta; GSP está lleno y Yield8 casi. |
| 7 | GORO como oferta | **No entra** | Todo lo que enseña su mercado sin cuenta figura como agotado. GORO entra como plataforma. |
| 8 | Kenedix FLAT Kodaira y MUFG Tokyo Garden Terrace Kioicho | Nada que hacer | No están en el catálogo (la primera cerraba el 09/12; la segunda se retiró el 08/12 y ya está emitida). |

### Plataformas (26 candidatas; entran 4)

| Candidata | Decisión | Motivo |
|---|---|---|
| GORO (Indonesia) | **Alta** | Web legible y dos comunicados de la OJK que la nombran: sandbox superado el 05/11/2025. Se dice así, sin llamarlo licencia. |
| Blocktogo → GOIDR (Indonesia) | **Alta** | Web del token y de la empresa, y los mismos comunicados de la OJK: sandbox superado el 08/08/2025. |
| BOOSTRY / ibet for Fin (Japón) | **Alta** | Infraestructura con equivalente ya publicado (Progmat); lleva la secretaría del consorcio que el radar ya cita en Nomura y Tokai Tokyo. No declara licencia financiera y así se dice. |
| KAIO (EAU / Singapur) | **Alta** | Cinco fondos tokenizados solo para acreditados e institucionales; el gestor que cita está en el directorio de la MAS. La licencia es del gestor, no de KAIO. |
| ADI Foundation / ADI Chain (EAU) | Vigilancia | Es la red del anuncio de KAIO; el propio comunicado dice que la FSRA no la regula para servicios financieros. Se sigue dentro de la ficha de KAIO. |
| Lena Buró (Argentina) | Vigilancia | Mercado de un único edificio; sus condiciones dicen que queda fuera de la CNV; no identifica a la sociedad. |
| Tradevest Markets AG / Tradevest Digital Assets GmbH (Alemania) | Vigilancia | La BaFin las inscribe, pero su web dio 403 hoy y el único caso conocido es Donaustahl (fuera de perímetro). Buena candidata si la web se deja leer. |
| ecrop / OmniOmni (Alemania) | Vigilancia | Proveedor de tecnología sin entrada en la BaFin. |
| tacct (Alemania) | Vigilancia | Su web dio 502; sin fuente primaria propia. |
| SMBC Trust Bank (Japón) | Vigilancia | Fiduciaria de una emisión; no es plataforma para el lector. |
| Touchstone Capital Management (Japón) | Vigilancia | Gestor de una única emisión; solo consta en una ficha secundaria. |
| Africoin Ghana, Vaulta Digital Assets, GFX Brokers, One Africa Securities y WeWire Ghana | Vigilancia (las cinco) | Pilotos del sandbox de la SEC de Ghana (aviso del 19/08/2026): no autorizados a vender al público. |
| Ghana Gold Board | Vigilancia | Mismo aviso: piloto de custodia de oro, no de tokenización. |
| Barzah Capital (Catar) | Vigilancia | Entra en el laboratorio de activos digitales del QFC (19/10/2026): laboratorio, sin producto. |
| Apex Digital 3.0 (Catar) | Vigilancia | Mismo laboratorio (18/11/2026); sin producto. |
| Commercial Bank (Catar) | No procede | Banco socio del laboratorio: asesora, no tokeniza nada. |
| 11 propuestas de pilotos DLT de la CVM (Brasil) | No procede | Propuestas, no aprobaciones. Liqi ya está. |
| Donaustahl (Alemania) | No procede | Fuera de perímetro (defensa). |

Plataformas que ya estaban y cita el documento:

| Plataforma | Decisión | Motivo |
|---|---|---|
| pruv | **Sin cambio** | El documento le atribuía haber superado el sandbox el 05/11/2025: los dos comunicados de la OJK dan esa fecha a GORO y no nombran a Pruv. El texto publicado es correcto. |
| cashlink | Licencia confirmada (lote) y aval y nota (migración 48) | Base de datos de la BaFin leída hoy; piloto con BayernLB y dwpbank. |
| tangany | Licencia confirmada (lote) y aval (migración 48) | Base de datos de la BaFin leída hoy. No venía en el documento: salió al comprobar Cashlink. |
| superstate | Nota (migración 48) | Lanzó APRIME el 03/12/2026. |
| dtcc, tokai-tokyo-securities, nomura-securities, finexity | Sin cambio | Sin fuente nueva que contradiga lo publicado. |

## Pendientes

- **Aktionariat:** rehacer la ficha con las dos operaciones nuevas (ciclo siguiente; vale hasta el 16/12).
- **mTBILL:** sigue sin poder leerse su web (vale hasta el 16/12).
- **NORVAULT Bacon Series 001:** se retira el 12/12.
- **Nomura:** caduca el 18/12, su cierre. **Touchstone:** releer el 14/12.
- **Stake:** la nota pública y el ticket siguen diciendo AED 2.000 (pendiente de ayer, fuera de este lote).
- Anotar la entrega en `docs/tareas/PARA-CODEX.md` (lo hace el coordinador al cerrar).

## Archivos tocados fuera de esta carpeta

- `rwadar-app/data/importaciones/catalogo-2026-12-10-v2/` (nuevo: `aplicar-y-aprobar.sql`, `catalogo.sql`, `revision.json`).
- `rwadar-app/data/comprobaciones-fuentes.json` (7 cifras del día, 2 fuentes de la BaFin y 15 de las plataformas nuevas).
- `rwadar-app/db/48_textos_radar.sql`, `rwadar-app/db/48_textos_radar_verificar.sql`, `rwadar-app/probar-textos-radar-48.mjs`
  (nuevos); `rwadar-app/package.json`, `.github/partes-ci.mjs`, `.github/workflows/textos-radar-base.yml` y
  `.github/flujos.test.mjs` (la 48, como se hizo con la 47).
- `rwadar-editorial-source/ofertas/fichas.json` (ficha de APRIME).
- `rwadar-editorial-source/plataformas/textos-en.json`, `rwadar-movil/lib/idioma-en.js` y
  `rwadar-site/assets/idioma-en-20261022.js` (inglés del radar).
- `rwadar-fichas-en.json` (inglés de las fichas).

De otros agentes, sin tocar por mí: las cuatro portadas maestras, `ofertas/fotos.json` y la foto de APRIME, y las fotos
y titulares de las noticias.

## Resultado de la simulación

- **Entrega unida a `main`** con el PR #401 (CI en verde: 10 comprobaciones) y **aplicada** con «Aplicar catálogo»
  (ejecución 48586564099). Antes de aplicar, la lectura como visitante daba la revisión `081cdb62…` (126 plataformas,
  54 ofertas); después, `814cf6bc-d970-c1da-fe20-2faa4aef2d06`, 130 plataformas y 55 ofertas (38/13/4). La lectura
  queda en `lectura-despues-de-aplicar/`.
- **Migración 48** («Textos del radar (base)»): ensayo (48586638822), aplicar (48587418257) y verificar (48587949891),
  los tres en verde.
- **Después de aplicar:** sincronizado, 5 páginas nuevas (APRIME y las 4 plataformas), transparencia (1 nueva, 20
  releídas), 4 portadas, ilustración de APRIME, semilla con los textos de la 48 e inglés al día (187 de 187 páginas;
  6 frases nuevas de la relectura de la tarde de Brickwise).
- **Pruebas:** `npm test` entero en verde. Una prueba de la app daba por hecho que toda oferta sigue vigente dos días
  después del lote; NORVAULT (vigente hasta el 11/12) no lo está el 12/12 y la app dice, bien, «Cifras por
  actualizar»: la prueba ahora lo comprueba así (`rwadar-movil/tests/ofertas-presentacion.test.cjs`).
- **Revisión única:** la hizo Claude leyendo la entrega entera (la ficha de APRIME, los 4 textos de plataforma y las
  cifras releídas contra sus copias); por orden de Víctor de la tarde («no uses agentes») no hubo revisor aparte.
- **Dos nombres de personas** que venían en fragmentos de `radar-contraste-2026-12-10.json` se recortaron antes de
  subirlo; el SQL salió con la misma huella.
