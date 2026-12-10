# Radar de plataformas · ciclo del 10/12/2026 · segundo barrido (sección B)

Todo leído hoy, 10/12/2026, con el lector del proyecto (Chromium con su agente propio) o con `curl` por defecto.
Copias, hora UTC, HTTP y SHA-256 en `fuentes/lecturas-plataformas.json` (56 lecturas). Propuestas en `propuestas.json`.
No se ha tocado nada fuera de esta carpeta.

## Lo más importante

1. **Entran 4 de 26 candidatas:** GORO, GOIDR (Blocktogo), BOOSTRY (ibet for Fin) y KAIO.
2. **Pruv NO ha superado el sandbox, que sepamos.** El documento le atribuía la superación del 05/11/2025; los dos
   comunicados de la OJK leídos hoy dan esa fecha a **GORO**, y no nombran a Pruv. La web de Pruv sigue diciendo
   «participant». El texto publicado de Pruv es correcto y no se toca.
3. **Cashlink y Tangany, comprobadas hoy en la BaFin:** su `aval` puede dejar de decir «dice tener».
4. Los seis de Ghana y los de Catar quedan en vigilancia: un sandbox o un laboratorio no es una autorización.

## Candidatas a alta

| Entidad | Mercado | Decisión | Motivo |
|---|---|---|---|
| GORO (PT Teknologi Gotong Royong) | Indonesia | **alta_propuesta** | Web legible (mercado de villas y viviendas tokenizadas, tokens de 10.000 rupias) y dos comunicados de la OJK que la nombran: superó el sandbox el 05/11/2025 y puede pedir el registro. Se dice así, sin llamarlo licencia. |
| Blocktogo → **GOIDR** (PT Indonesia Blockchain Persada) | Indonesia | **alta_propuesta** | Web del token y de la empresa legibles (1 GOIDR = 1 gramo de oro guardado en Pegadaian; se compra en Gudang Kripto e Indodax; Polygon) y los mismos dos comunicados de la OJK: superó el sandbox el 08/08/2025. El token se llamaba GIDR hasta julio de 2026. |
| BOOSTRY / ibet for Fin | Japón | **alta_propuesta** | Infraestructura con equivalente ya publicado (Progmat). Web legible: lleva la secretaría del consorcio ibet for Fin, la red que el radar ya cita en Nomura y Tokai Tokyo; unos 157.000 millones de yenes emitidos según BOOSTRY. No declara licencia financiera y así se dice. |
| KAIO | EAU / Singapur | **alta_propuesta** | Web legible con cinco fondos tokenizados solo para acreditados e institucionales; el gestor que cita (Conduit Asset Management) está en el directorio de la MAS con licencia de gestión de fondos. La licencia es del gestor, no de KAIO. La integración con ADI Chain (08/12) es un anuncio pendiente de completar. |
| ADI Foundation / ADI Chain | EAU | vigilancia | Es la red del anuncio; el propio comunicado dice que la FSRA no la regula para servicios financieros. Se sigue dentro de la ficha de KAIO. |
| Lena Buró | Argentina | vigilancia | Mercado de un único edificio; sus condiciones dicen que queda fuera de la CNV; no identifica la sociedad; fichas con «USD 000». Sin fuente de supervisor. |
| Tradevest Markets AG / Tradevest Digital Assets GmbH | Alemania | vigilancia | La BaFin las inscribe (registro de criptovalores y custodia; Wertpapierinstitut), pero su web dio 403 hoy y el único caso conocido es Donaustahl (fuera de perímetro). Buena candidata si la web se deja leer. |
| ecrop / OmniOmni | Alemania | vigilancia | Proveedor de tecnología sin entrada en la BaFin; caso de uso anunciado fuera de perímetro. |
| tacct | Alemania | vigilancia | Su web dio error 502; sin fuente primaria propia. |
| SMBC Trust Bank | Japón | vigilancia | Fiduciaria de una emisión; no es plataforma para el lector. |
| Touchstone Capital Management | Japón | vigilancia | Gestor de una única emisión; hoy solo consta en una ficha secundaria. |
| Africoin Ghana, Vaulta Digital Assets, GFX Brokers, One Africa Securities, WeWire Ghana | Ghana | vigilancia (los cinco) | Pilotos de tokenización del sandbox de la SEC de Ghana (aviso del 19/08/2026). No autorizados a vender al público. Seguimiento con fecha original 19/08/2026. |
| Ghana Gold Board | Ghana | vigilancia | Mismo aviso: piloto de custodia de oro, no de tokenización. |
| Barzah Capital | Catar | vigilancia | Entra en el Digital Assets Lab del QFC (19/10/2026) para probar un modelo inmobiliario. Laboratorio, sin producto. |
| Apex Digital 3.0 | Catar | vigilancia | Entra en el mismo laboratorio (18/11/2026) para tokenización de fondos. Sin producto. |
| Commercial Bank | Catar | no_procede | Banco socio del laboratorio: asesora a los participantes, no tokeniza nada. |
| 11 propuestas de pilotos DLT de la CVM | Brasil | no_procede | Propuestas, no aprobaciones. Liqi ya está. |
| Donaustahl | Alemania | no_procede | Fuera de perímetro (defensa). |

## Plataformas que ya están en el radar

| Plataforma | ¿Cambia el texto? | Qué |
|---|---|---|
| pruv | **No** | El dato del documento no se confirma (ver arriba). Texto publicado correcto. |
| cashlink | **Sí, `aval` y `nota`** | `aval`: la BaFin la inscribe (registro de criptovalores desde el 26/06/2024, custodia cualificada desde el 30/12/2024). `nota`: se añade el piloto con BayernLB y dwpbank (bono a dos meses en Polygon, clientes particulares escogidos de tres entidades, guardado en su cuenta de valores de siempre). |
| tangany | **Sí, `aval`** | La BaFin la inscribe (custodia cualificada desde el 30/12/2024; custodia y transferencia bajo MiCA desde el 08/08/2025). No venía en el documento: salió al comprobar Cashlink. |
| superstate | **Sí, `nota`** | Ya no son solo «fondos de deuda pública»: el 03/12/2026 lanzó APRIME (crédito estructurado de Apollo, solo «qualified purchasers»). |
| dtcc | No | El comunicado del 28/10 dice lo mismo que lo publicado. |
| tokai-tokyo-securities, nomura-securities, finexity | No | Sin fuente nueva que los contradiga. |

## Lo que no se pudo leer (no se eludió nada)

- `tradevest.ai`: 403 de CloudFront. `tradevest.de`: sin respuesta. `tacct.de`: 502.
- La página de documentación de Pruv falló con Chromium (error de la propia página) y se leyó con `curl`.
- `blocktogo.com` es un dominio en venta (la web buena es `blocktogo.id`); `omniomni.io` es otra empresa. No se usan.
- La página de condiciones de GORO solo pintó menú y pie: por eso su acceso queda como «no verificable».

## Para el coordinador

- GORO y GOIDR llevan `licenciaRegistro: no_verificable` y la alerta `sandbox`, para no presentar un sandbox superado como licencia.
- En Cashlink y Tangany convendría pasar además `licenciaRegistro` a `confirmada_regulador` con la fuente de la BaFin.
- `cadenas` de Superstate («Ethereum, Solana, Plume») no se toca: el comunicado de APRIME habla de Tempo, Solana y Ethereum, pero solo para ese fondo.
- Las copias llevan nombres de portavoces de los comunicados: son de trabajo y no se publican. Ningún texto propuesto cita a una persona.
