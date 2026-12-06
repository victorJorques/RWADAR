# Catálogo 2026-12-06 · el tercer barrido internacional del 06/12

Orden de Víctor del 06/12/2026, con el «Tercer barrido internacional · 6 de diciembre de 2026»: «Aquí tienes la
actualización de hoy». Más tarde: «Y las notificaciones acuérdate». Todo lo hizo la sesión principal, **sin agentes**
(orden vigente de Víctor), también la revisión única y la verificación de las noticias.

El barrido es incremental y dice complementar un «Segundo barrido consolidado del 06/12» que **no se recibió**: este ciclo
solo trabaja con el tercero. Cada dato se comprobó hoy en su fuente primaria, leída como visitante (Chromium o curl con
su propio agente, sin sesión y sin eludir bloqueos). Lo que no se pudo leer así no entra.

## Cartagena 16 y Hausera: ni un cambio

- El barrido lo exigía: «no modificar el destacado, rutas, imágenes, vídeos, documentos, fechas, condiciones, CTA ni
  notificaciones de Cartagena; si el lote las toca, abortar». La entrega no cambia ni un campo de la oferta Cartagena 16
  ni de la plataforma Hausera (lo comprueban `preparar-entrega.mjs` y el ensayo en PGlite, byte a byte con la publicada).
- En sus páginas solo cambia el sobre del lote (revisión, fecha del lote y número de plataformas y ofertas) y, en la de
  Hausera, la fecha en que se comprobaron sus fuentes del radar, que se releyó entero hoy. Ni rutas, ni imágenes, ni
  CTA, ni fechas de la oferta.
- Cartagena 16 sigue «Destacada» y la primera en Ofertas; Hausera, la primera en Plataformas. Ningún aviso sobre
  Cartagena 16. La página directa de Hausera se usó solo como fuente de comprobación.

## Cifras por sección

| Sección | Antes (2026-12-04) | Hoy (2026-12-06) |
|---|---|---|
| Plataformas del radar | 123 | 124 (entra OZTokenize) |
| Fuentes del radar | 260 (comprobadas hoy: 260 de 260) | 265 (5 nuevas, leídas hoy) |
| Ofertas | 48 (30/13/5) | 49 (30/13/6): 1 nueva en «próximamente», 2 releídas, 0 retiradas |
| Noticias | 8 (edición del 04/12) | 8 (edición del 06/12: 4 nuevas) |
| Gráfico | serie hasta el 04/12 | serie hasta el 05/12 (la foto diaria del 06/12 sale con su horario) |

## Radar: comprobado entero

260 de 260 fuentes dicen hoy lo que respaldan (`radar-contraste-2026-12-06.json`; detalle en `cambios-radar.json`).

- **NexBridge** (encargo 2 del barrido): su web antigua redirige a `sv.nexbridge.finance`; la fuente de emisiones se
  sustituye por la nueva. Lectura descriptiva de los cinco instrumentos que da como activos: USTBL (30.125.140 en
  circulación, 32.316.029 USD de valor liquidativo total y 1,0727 USD de último precio; en NexPlace, Bitfinex, Coinstore
  y XT) y, de su serie nueva, svMSTR, svTSLA, svNSDQ y USYLD (mínimo de 5.000 USD por suscripción o reembolso; fuera de El
  Salvador, solo por proveedores con licencia o a petición del inversor). Alerta nueva: no son acciones. No entran como
  fichas de oferta: el documento de registro se leyó, pero la compra pasa por terceros que no se pudieron comprobar.
- **Shard**: su web anuncia ahora una beta privada «próximamente» y otra sociedad (Shard Prime Ltd). Estado operativo y
  alerta nueva de prelanzamiento. Chromium recibe una página de error; se guardó el texto del HTML leído con curl.
- **Luxivana**: solo clientes mayoristas («Fund 1», 25 Hardy Street, North Bondi; mínimo de 25.000 dólares). Alerta nueva.
- **Axiology**: añade la colocación como agente vinculado y la convocatoria del 06/12 para Appia.
- **Cifras del día**: Panther Trade, Plume, Bitwise PPLUS, Reality, Bitfinex Securities y Bondea.
- **Lecturas a mano** (copia con hora y SHA-256): 17, entre ellas la lista de bancos fiduciarios de la OCC (curl recibe
  una redirección de seguridad; se leyó con Chromium) y el documento de emisión de Cartagena 16 (solo lectura: misma
  huella que el 04/12).
- Nombres de personas retirados de las copias (EDINET, Axiology, Brickwise, ČNB, Hacienda de Colombia, Luxivana, Reality).

## Qué entra

- **OZTokenize** (plataforma, Australia): tokenización para clientes mayoristas. Licencia «no verificable»: dice ser
  representante autorizada de Capital Matters RE Services Limited (AFSL 563036) y no se comprobó en ASIC. Alertas: no es
  para minoristas, la licencia es de un tercero y está fuera de la UE. Portada genérica (bahía de Sídney, RealVisXL).
- **Bondea · Laisvės 59, segundo tramo** (encargo 3): en «próximamente», sin fecha ni hora de apertura (la fuente dice
  «Will be announced soon»). 1.580.000 € en bonos de 500 €, 23 meses, 8,5 % anual anunciado; 0 € captados el 06/12. Ocho
  avisos, entre ellos que no se ha leído el documento del tramo (pide cuenta) y la retención lituana a no residentes.
- **Brickwise**: Pottendorfer Straße (mínimo de la tarjeta de 73 € a 82 €) y el estanco de Klagenfurt (menor orden de
  99,10 € a 95 €), releídas.

## Qué no entra y por qué

| Pista | Resultado | Motivo |
|---|---|---|
| NexBridge, cinco instrumentos | radar, sin ficha | Lectura descriptiva en el radar; la compra pasa por terceros no comprobados. |
| ALKN (Bitfinex Securities) | pendiente (encargo 4) | En «Capital raise» desde 120.000 USD y solo para acreditados; no se comprobó que el tramo siga abierto y Bitfinex Securities excluye a residentes en España. Consta en el radar. |
| Lena Buró (Rosario) | pendiente (encargo 4) | Su web no da un precio utilizable y sus términos definen el token como prueba de un contrato, sin derechos reales por sí mismo. Falta inventario, precio, contrato y quién puede contratar. |
| North Bondi Fund 1 (Luxivana) | pendiente (encargo 4) | Solo mayoristas, con una previsión «solo ilustrativa»; no se comprobó suscripción, documentos ni permiso. Queda descrito en el radar de Luxivana. |
| Bondea: NordSpace Chorzów III, VPH Riga VI, Bukčiai IV | no entra | Cerradas (captación completa). VPH Riga VI ya se retiró el 02/12. |
| Tewox | no entra | Oferta de bonos convencional (Nasdaq CSD, suscripción del 1 al 15/12), sin tecnología de registro distribuido comprobada en su anuncio. |
| bStocks de Tencent, MiniMax y Z.AI (ADGM) | no entra | No son lanzamientos nuevos: amplían la nota de Binance ya publicada. |
| Spiko (4 fichas) y mTBILL | conservar | No se re-fecharon hoy: sus tarjetas dicen la fecha de su cifra y siguen vigentes (Spiko, hasta el 18/12). |
| Liqi | bloqueo | Cloudflare (403); no se elude. |
| Nexfolio, Homeshare, ETTIOS, Wenia, Hashgreed, Myriad, Orchestrate | vigilancia / no entra | Sin licencia u oferta comprobadas; Homeshare (registro de la FMA) da 403. |
| Laboratorio del QFC (Barzah, Apex, Commercial Bank) | no entra | Participantes de un laboratorio, no plataformas abiertas. |
| Banco Coinag, Musicow, Kasa | bloqueo | 403, respuesta vacía o error de túnel. |

## Textos base: corregidos el mismo día (migración 43)

Los textos base del radar (aval, nota, acceso y web de `public.plataformas`) no se cambian en un ciclo. Tres habían
quedado viejos; con la orden de Víctor del 06/12 («Arregla lo que tengas que arreglar») se corrigieron con la migración
43 (flujo `textos-radar-base.yml`: ensayo, copia cifrada, aplicación y verificador), y la web se sincronizó después:

- **NexBridge**: la web pasa a `https://sv.nexbridge.finance/issuances` y la nota cuenta los tokens que su web da como
  activos (USTBL, MicroStrategy, Tesla, Invesco QQQ y USYLD).
- **Shard**: el aval nombra a Shard Prime Ltd (antes «Shard Developers Ltd, de Abuja») y la nota dice que aún no ha
  abierto (beta privada con lista de espera).
- **Luxivana**: el acceso pasa de «Minorista» a «Acreditado» (solo mayoristas) y la nota dice que los tokens representan
  una participación en un vehículo no registrado, no una parte directa del activo.

Antes, ahora y fuente de cada cambio: `rwadar-app/data/verificaciones/2026-12-06-v2/textos-radar-43.json`.

## Noticias del 06/12 (8)

Hoy: Axiology busca socios para Appia, la iniciativa del Eurosistema (06/12). Lo más importante: el proyecto de ley de
Bermudas para pagar al Gobierno con monedas estables (04/12; no es ley), la EBA y la criptografía poscuántica (03/12),
Obligate (03/12), Alpaca y FINRA (02/12), el BCE y la garantía con valores tokenizados (23/11), el piloto de bono soberano
tokenizado de Colombia (19/11, sin fecha) y el primer bono tokenizado del banco central checo (10/11, una prueba).
Cada cita, encontrada en la copia de hoy de su fuente (`rwadar-app/data/noticias-diarias/2026-12-06/`). El barrido decía
que el proyecto de Bermudas iba por segunda y tercera lectura: la lista oficial lo da presentado el 04/12 y así se cuenta.
El PDF de Hacienda de Colombia dio un 403 pasajero dos veces. Fuera: Bahamas, Nueva Zelanda, Francia, Rusia y FinCEN
(contexto), Bulgaria, Letonia y Kirguistán (control de directorio), SEC y ADX (403), Brasil (admisión no confirmada).

## Gráfico e integraciones

- La serie diaria publicada llega al 05/12. La rama de datos del 05/12 usa otra cesta de 30 que la serie web: no se
  mezclan (encargo 7). Los dos saltos de cinco minutos del 05/12 no se publican como entrada de dinero.
- Las integraciones de producto que propone el barrido (§ 5) son propuestas: no se construyen en este ciclo.

## Publicación

- PR #310 (entrega y noticias) y #311 (sincronización, portada, ficha, inglés y sello). «Aplicar catálogo» 47643922517.
- «Publicar web»: revisión 47645796195 y producción 47646348771, comprobadas con curl y Chromium a 390 y 1366 px
  (revisión `3f31209f`, sin errores de página, Cartagena 16 la primera, Bondea en «Próximas», fichas nuevas con 200).
- «Avisar novedad»: anuncio 44, «¿Pagar impuestos con monedas estables? Bermudas ya lo tramita». El primer intento lo
  rechazó la base de datos por la palabra «bono» en singular (vetada en los anuncios); se reescribió sin ella.
  Después, Víctor pidió títulos con más gancho («que sientan que pierden la oportunidad»): queda como orden permanente
  en `CLAUDE.md`. Con su «Envía el nuevo» salió un segundo aviso, el anuncio 45: «Hay un token de Tesla que no te hace
  dueño de nada. ¿Sabías cuál?», que lleva a la ficha de NexBridge (donde está publicado que esos tokens no son acciones).
- «Limpiar ramas» no se lanzó: el control de permisos de la sesión lo denegó.
- **Sin OTA**: `comprobar-ota-compatible.cjs` dice «Requiere revisión nativa y otro APK: rwadar-movil/package-lock.json»,
  como el 04/12. El catálogo le llega a la app sola; la ficha con foto de Bondea, la fecha de alta de OZTokenize y el
  inglés nuevo esperan a esa OTA.

## Pruebas

- Ensayo de la entrega en PGlite: 16 pruebas y 6 casos de fallo; SQL idéntico en dos pasadas. gitleaks 8.30.1 limpio.
- `npm test`: base de datos, web, QR, app (707) y herramientas pasan. En `test:acceso` falla solo
  `radar-inicio-navegador` («un punto por plataforma», 50 en vez de 124): **ya fallaba en `main` antes de este ciclo**,
  desde el cambio del radar de Inicio que pinta menos puntos (34d47881). La CI no la corre con navegador. Sin tocar.
- La prueba que vigila qué archivos nombran el sello busca ahora la palabra entera: saltaba con «prelanzamiento».
- El validador final de las noticias (V-16) se queja de que hay más archivos cambiados que los de una mañana automática:
  es lo normal en un ciclo de catálogo; el resto de reglas pasan.

## Pendiente

- Decidir la OTA (lockfile del APK): o un APK nuevo, o que el guard admita un cambio del lockfile limitado a
  `cross-spawn`. No se une el paso temporal con la CI en rojo sin decisión expresa.
- Mañana, re-fechar Spiko (VL del 04/12 y 06/12) y mTBILL (1,0806 USD el 04/12), que el vigía da como movidas.
- En «Próximas», Cartagena 16 sale dos veces (la destacada arriba y su sitio en la lista): es así a propósito desde el
  01/12 y no se toca, por ser de Cartagena.
- `radar-inicio-navegador.test.mjs`: arreglada el 06/12 (PR #314).
