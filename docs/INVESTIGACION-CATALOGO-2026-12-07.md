# Catálogo 2026-12-07 · Nomura Landport abre solicitudes (entrega documental)

Tarea programada del 07/12/2026 con el permiso de Víctor del 02/12 («de lo que me comentas, haz lo que quede, te doy
permiso de todo lo que necesites y tengas que hacer») y su regla de ese día: «que cada oferta caduque cuando ponga su
web». Sin agentes («Para los agentes, solo tu uso»): la hizo la sesión principal, con una sola revisión.

## Qué dice hoy la fuente

Leídas hoy como visitante con `leer.mjs` (copia con hora y SHA-256 en
`rwadar-app/data/verificaciones/2026-12-07-v2/fuentes/`):

- **Nomura Realty Token Landport** (https://www.nomura.co.jp/sto/st12/): la ficha está en «販売中商品» (a la venta)
  y tiene el botón «お申し込みはこちらから» (solicitar aquí). La línea del 02/12 «2026年12月7日(月)からネット注文開始»
  (pedidos en línea desde el 07/12) ya no está. Plazo: 申込期間 2026年12月7日（月）～12月18日（金）; el dinero se
  ingresa como tarde el 18/12, pago el 22/12 y entrega el 23/12. Las cifras son las del 02/12 (29.081 unidades de
  1.000.000 JPY, LTV 59,1 %, tasación 70.700 millones de JPY, reparto previsto del 4,00 % en los dos primeros periodos,
  unos 7 años). Solo se compra y se vende en Nomura Securities.
- **MUFG Realty Token Kioicho** (Daiwa): igual que el 03/12, solicitudes del 01/12 al 08/12. Sigue abierta: no se
  retira hoy; su ficha caduca sola tras el 08/12 y la retira la tarea programada del 09/12.

## Qué cambia

**Entrega 2026-12-07** (revisión `8b131e7f`, sobre la `3f31209f`): 124 plataformas y 49 ofertas (31 principales, 13 de
reventa y 5 en camino; antes 30/13/6).

| Qué | Resultado |
|---|---|
| Nomura Landport | De «en camino» a **principales**, estado «actual». Título: «solicitudes abiertas hasta el 18 de diciembre». Aviso, resumen, cifra del plazo, descripción y referencia «Estado de la oferta · 07/12/2026», al día. **Vale hasta su cierre del 18/12** (11 días). El 4,00 % sigue solo como previsión en sus cifras, con la fuente; la tarjeta no enseña rentabilidad. |
| Kioicho | Sin cambios (caduca sola el 08/12). |
| Radar y plataformas | Sin cambios: entrega documental sobre el lote del 06/12, que vale hasta el 26/12. |
| Cartagena 16 y Hausera | Idénticas y las primeras (Cartagena 16 «Destacada»; Hausera la primera en Plataformas hasta el 23/12). |

## Dos arreglos que salieron hoy

Es la primera entrega en la que una ficha es más nueva que el lote del radar (lote del 06/12, Nomura del 07/12):

- **Mapa del sitio.** `rwadar-publicar.js` solo ponía la fecha de la portada si la dirección era `rwadar.pages.dev`;
  desde la mudanza del 06/12 es `rwadar.app` y la fecha de la portada se quedaba en la del radar. Lo cazó `probar-web`.
  Ahora usa `ORIGEN_PUBLICO` y se para si la portada no está en el mapa.
- **Dos pruebas de navegador** (calculadora y radar de Inicio) fijaban el reloj en el día del lote; con la ficha de
  Nomura «del futuro» la web bloquea, como debe, el catálogo incrustado. El reloj de la prueba va ahora a la última
  comprobación (lote u oferta). La web no cambia.

## Vigía (no entra hoy)

El vigía de fuentes encontró cambios en fichas que siguen siendo válidas (cifras con fecha, vigencia aún en pie). Quedan
para el próximo ciclo:

- Spiko Letras del Tesoro Euro: valor liquidativo del 06/12, del 2,43 % al 2,42 %; USTBL y eurSAFO, con fecha nueva.
  Sus fichas valen hasta el 18/12.
- mTBILL (Midas): del 3,42 % al 3,68 % (dato del 04/12). Su ficha vale hasta el 16/12.
- Brickwise: en Pottendorfer la mejor oferta de compra baja de 65 a 19 €; en Stallhofstraße el mínimo, de 70 a 69,90 €.

## Pruebas

- `grupos/nomura.py`: cada frase citada está en la copia de hoy y la línea de «pedidos en línea desde» ya no.
- `preparar-entrega.mjs` (radar, plataformas y orden idénticos a la base; nada en `public.*`) y `comprobar-entrega.mjs`
  (PGlite: 16 pruebas y 6 casos de fallo).
- `npm test` completo en verde; gitleaks sin hallazgos.

## Publicado

- PR #341 (entrega) y #342 (después de aplicar, arreglos y sello).
- «Aplicar catálogo» 2026-12-07 (run 47775830763): revisión `8b131e7f` leída como visitante: 124 plataformas, 49
  ofertas (31/13/5), Nomura en principales y «actual», con fecha 07/12 y 11 días de vigencia; toda la documentación igual
  que la entrega; Cartagena 16 igual salvo los datos del lote.
- «Publicar web» revisión (47780256310) y producción (47780815099; 714 comprobaciones en vivo, ninguna falla),
  comprobadas además con curl y Chromium a 390 y 1366 px en `https://rwadar.app`: Ofertas cuenta 31 principales, 13 de
  reventa y 5 próximas; Cartagena 16 «Destacada» y la primera; Hausera la primera en Plataformas; la ficha de Nomura
  (y su versión en `/en/`) dice «solicitudes abiertas hasta el 18 de diciembre»; el catálogo incrustado no se bloquea;
  el mapa del sitio da a la portada la fecha 2026-12-07.
- OTA Android (run 47781184123): grupo `997d8fcc`, runtime 1.4.2(24), por el texto de transparencia que lleva la app.
- Aviso 47 (novedad, run 47781616293): «Nomura abre hoy un token sobre sus dos mayores naves. Hasta el 18/12, con
  letra pequeña», con enlace a la ficha. Todo lo que dice está en la ficha publicada (las dos mayores naves de la serie
  Landport, 29.081 tokens de un millón de yenes, tasación de 70.700 millones, solo para clientes de Nomura, en japonés,
  solo se vende a través de Nomura).
