# Radar de plataformas · ciclo del 11/12/2026

Todo leído hoy, 11/12/2026, con el lector del proyecto (Chromium con su agente propio, sin sesión). Copias, hora UTC,
HTTP y SHA-256 en `fuentes/lecturas-2026-12-11.json` (39 lecturas). Propuestas en `propuestas.json`. Las 112
comprobaciones (regex y literales) casan con las copias de hoy. No se ha tocado nada fuera de esta carpeta.

## Lo más importante

1. **Entran 6 candidatas:** AMINA Bank, Allfunds Blockchain, Finstreet, Justoken, Oceanpoint y RealUnit.
2. **Bit2Me STX ya se puede dar por confirmada por el regulador:** la CNMV la inscribe como agencia de valores n.º 343
   y la lista de la ESMA le da el permiso DLT desde el 27/10/2026. Ojo: el texto publicado decía «noviembre de 2025»
   y el registro de la CNMV da el **18/09/2026**.
3. **Securitize tiene filial española con permiso DLT** (lista de la ESMA, CNMV, desde el 26/11/2025): se añade a su `aval`.
4. **Figure:** se añade a su `nota` la emisión del 10/12 (tramo AAA que se puede tener en cadena).
5. **3ERA y Mercado Bitcoin se quedan fuera** porque sus webs dieron 403. No se eludió nada.

## Candidatas a alta

| Entidad | Mercado | Decisión | Motivo |
|---|---|---|---|
| AMINA Bank | Suiza | **alta_propuesta** | Comunicado del 10/12 legible (fondos monetarios tokenizados de BlackRock, Franklin Templeton, UBS y WisdomTree para clientes elegibles) y la lista de bancos de la FINMA, con fecha de hoy, incluye a AMINA Bank AG (Zug). Solo clientes elegibles; su web avisa de que sus productos solo están autorizados en Suiza. |
| Allfunds Blockchain | España | **alta_propuesta** | Infraestructura para gestoras y distribuidores, como CACEIS o Progmat. Comunicado del 04/12 legible: 29 fondos de 22 gestoras admitidos en Project Harmonia, con Solana Foundation. No declara licencia propia y así se dice. |
| Finstreet | Abu Dabi | **alta_propuesta** | Web legible (plataforma para clientes profesionales, con depositario propio) y el registro de la FSRA inscribe a Finstreet Capital Limited (n.º 220148, activo desde el 04/09/2024). La alianza con Securitize del 10/12 se cuenta como acuerdo, no como servicio en marcha. |
| Justoken | Latinoamérica | **alta_propuesta** | Web legible: tecnología para tokenizar materias primas y energía para bancos y empresas (Enertoken con YPF Luz, en XRP Ledger). No declara licencia; sus cifras son suyas. No vende a particulares. |
| Oceanpoint | Luxemburgo / UE | **alta_propuesta** | Ficha propia, no nota de Blocksquare: su web dice que es otra sociedad (de Luxemburgo) con mercado propio, tres inmuebles en negociación y verificación de identidad. Sin licencia declarada y con salida solo si otro usuario compra: van dos alertas. |
| RealUnit | Suiza | **alta_propuesta** | El documento la traía en «hold», pero su web es clara: sociedad de inversión con acciones que se pueden tener como token en Ethereum, folleto de bolsa aprobado por BX Swiss el 30/04/2026 (según la empresa) y solo para residentes en Suiza, Alemania, Austria y Liechtenstein. Se dice todo eso en la ficha. |
| 3ERA Limited | Abu Dabi | vigilancia | El registro de la FSRA sí la inscribe (n.º 260024, desde el 15/09/2026), pero su web dio 403 dos veces. Sin web no queda claro qué ofrece. |
| Mercado Bitcoin | Brasil | vigilancia | 403 de Cloudflare en la página de oferta pública. |
| Cleanverse, TownSquare, Toyow, Finloop, CCIL | varios | vigilancia | Webs leídas hoy: red de cumplimiento, plataforma sin sociedad identificada, mercado «coming soon», servicios tecnológicos sin venta y un anuncio de integración. |
| Otras 25 filas del documento | varios | vigilancia | Con el motivo del propio documento (sin inventario, licencia pendiente, lista de espera, web vacía…). No leídas hoy. |
| PropertyHandle Africa, BrickTable, RWA Brasil / RWA Wire | — | no_procede | Lista de espera sin oferta ni aprobación; agregador de datos; fuentes de noticias. |

## Plataformas que ya están en el radar

| Plataforma | ¿Cambia? | Qué |
|---|---|---|
| bit2me-stx | **Sí: `aval` y licencia** | `aval` con el registro de la CNMV (agencia de valores n.º 343, 18/09/2026) y la lista de la ESMA (permiso DLT desde el 27/10/2026). `licenciaRegistro` pasa de «no verificable» a «confirmada por el regulador». La alerta de lanzamiento sigue. |
| securitize | **Sí: `aval` y detalle de la licencia** | Se añade la filial española Securitize Europe Brokerage and Markets SV SA (lista de la ESMA, CNMV, 26/11/2025). El estado ya era «confirmada». |
| figure | **Sí: `nota`** | Se añade la emisión del 10/12/2026: el tramo AAA de FIGRE Trust 2026-HE13 se puede tener en cadena (Provenance) o por la vía tradicional; colocación privada. |
| stake | No | El texto publicado ya dice «próximamente» / «Coming soon» y la página sigue igual hoy. |
| centrifuge | No | Sus dos webs siguen dando 403; el texto publicado sigue siendo cierto. |
| assetera | No | El aviso de la FMA dio 403 hoy. |
| stokr | No | El buscador de la CSSF dio 502 hoy. |
| blocksquare | No | Oceanpoint va en ficha propia. Para otro ciclo: releer blocksquare.io y revisar su estado operativo. |

## Lo que no se pudo leer (no se eludió nada)

- `3era.com` y `www.3era.com`: 403 de CloudFront.
- `mercadobitcoin.com.br/oferta-publica`: 403 de Cloudflare.
- `invest.centrifuge.io/pools` y `centrifuge.io`: 403 de Cloudflare.
- `fma.gv.at` (aviso de Assetera): 403 con verificación anti-bots.
- Buscador de entidades de la CSSF (STOKR): 502.
- `marketplace.oceanpoint.fi`: solo la pantalla de inicio de sesión; no se creó cuenta.
- Las pestañas de condiciones del registro de ADGM no salen en el texto visible: no se cita ninguna condición.

## Para el coordinador

- `cambiosRadar` es un apartado nuevo de `propuestas.json` (bit2me-stx y securitize), con `antes`, `ahora`,
  `fuentesNuevas`, `comprobaciones` y `textosEn`.
- Finstreet: «confirmada por el regulador» se apoya en una de las tres sociedades reguladas del grupo; va dicho en el
  aval y en una alerta. Si se prefiere más prudencia, «no verificable» con la misma redacción también vale.
- RealUnit: el ticket «Bajo» es una propuesta; no se ha visto el precio de la acción.
- Se retiraron nombres de personas de 14 copias y se recalculó su SHA-256.
- **Incidencia, ya resuelta:** hacia las 09:01 UTC un `git stash` se llevó durante un rato `ENCARGO.md`,
  `lectura-publica/` y `vigia.json` de la carpeta del ciclo; al cerrar ya estaban de vuelta. No toqué el stash: leí lo
  publicado desde él, en solo lectura (copia idéntica a la de `lectura-publica/`).
- Hausera: ni tocada ni leída.
