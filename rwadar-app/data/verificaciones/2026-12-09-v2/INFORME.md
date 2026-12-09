# Entrega del catálogo 2026-12-09 · informe del montaje

Entrega **documental** sobre la publicada `2026-12-08.2` (revisión `5bf4a476…`). El radar y las 124 plataformas no
cambian; siguen 48 ofertas (31 principales, 13 de reventa y 4 en camino). Preparada y probada **solo en local**: no se ha
aplicado en Supabase ni publicado nada.

- **Revisión nueva:** `6ba6941a-3682-517f-7a4c-afa66aaed2ca`
- **Hash de contenido:** `6ba6941a3682517f7a4cafa66aaed2caacd856115da2c1ffc8457fdee258444b`
- **SHA-256 de `aplicar-y-aprobar.sql`:** `6321f3db09be7a324445c31e4d92450073638f9712a288884b8733bdbdec8625`
- **Se puede aplicar hasta el 10/12/2026** (día de España): ese día vence la primera ficha, CONDA devolo.
- Lectura como visitante antes de preparar: `lectura-publica/` (12:32 UTC), la `5bf4a476`, 124 y 48 (31/13/4).
- Vigía: `vigia.json` (12:32 UTC, 77 peticiones). Su copia en bruto está en `vigia-crudo/`, fuera de Git.

## Cómo se leyó hoy

Todas las URL de cada ficha tocada se leyeron hoy, entre las 12:39 y las 12:55 UTC, con petición normal y sin cambiar el
agente. Cada lectura tiene su copia, su hora UTC y su SHA-256:

- páginas: `leer.mjs` (`fuentes/lecturas-releidas.json`, `lecturas-completo.json` y `lecturas-pdf.json`);
- API públicas: `curl` (`fuentes/lecturas-curl.json`);
- KID de Spiko en texto: `fuentes/lecturas-pdf-texto.json`;
- los PDF y la cadena de bloques que leyó el vigía: con su lectura y su SHA-256, marcados `segunVigia: true`
  (`fuentes/lecturas-vigia.json`).

Las API releídas con curl dan la misma copia, byte a byte, que el vigía (Spiko, Brickwise v1 y v2, operaciones y
configuración de Boss Info). Solo cambian la hora de actualización del rendimiento de eurSAFO y el campo `whenUpdated` de los
libros suizos.

## Fichas que cambian de cifra (10)

| Ficha | Antes → hoy | Fuente (hora UTC) |
|---|---|---|
| Spiko Letras del Tesoro Euro (EUTBL) | 2,43 % → **2,42 %**; valor liquidativo del 07/12 (1,064555 €) → **08/12 (1,064621 €)** | API pública de Spiko (12:39:30) y data.spiko.io |
| Spiko Letras del Tesoro Dólar (USTBL) | 3,74 % → **3,71 %**; valor liquidativo del 07/12 (1,105567 $) → **08/12 (1,105649 $)** | API pública de Spiko (12:39:31) y data.spiko.io |
| Boss Info | última operación 8,40 ZCHF (1 acción, 05/11) → **7,30 ZCHF (1.000 acciones, 07/12)**; libro Bid/Ask 7,30/8,40 → **7,00/8,40**; accionistas 155 → **154** | portal y página de operaciones (12:39:28 y 12:39:42) y API de operaciones |
| Switzerlend | venta más barata 66,99 → **60,00 ZCHF (5 acciones)**; antes no había órdenes de compra y ahora hay una: **5 acciones a 50,00 ZCHF** | página de operaciones (12:40:06) y API del libro (12:39:34) |
| Plüddemanngasse 101 | mínimo 75 € → **80 €**; en venta 335 → **333** | API de Brickwise v1/v2 (12:39:32–33) |
| Stallhofstraße 28 | mínimo 69,90 € → **69 €** (10 participaciones, orden del 08/12); en venta 311 → **321** | ídem |
| Schwarzer Weg 18 | mínimo 71 € → **71,90 €**; orden de menor importe 71,00 € → **71,90 €** (72,98 € con el 1,5 %); en venta 288 → **287** | ídem |
| Hinterstoder 50 | mínimo 77 € → **75 €** (25 en 2 órdenes); en venta 247 → **347** | ídem |
| Pottendorfer Straße 62 | mejor compra, también 65 €, pero ahora con una orden del 07/12 (antes, del 05/12) | ídem |
| Cohotel (fotovoltaica) | en venta 59 → **60** | ídem |

Spiko Smart Cash Euro cambia solo de fecha: el valor liquidativo pasa al 08/12 (1,019136 €) y sigue en 2,84 %. Por eso cuenta
entre las re-fechadas.

## Fichas re-fechadas sin cambio de cifras (6)

- **Spiko Smart Cash Euro:** como se explica arriba.
- **Cinco de Brickwise:** Sonnleithnergasse 2, Local de estanco Klagenfurt, Drautalresidenz, Randhartingergasse 9 y
  Greenpoint (fotovoltaica). Para el vigía «no cambian», y la API releída da las mismas cifras.

Las 16 fichas tocadas pasan a `verificadaEl` 2026-12-09, con vigencia de 15 días (hasta el 24/12). Ninguna de ellas tiene
en su web un cierre antes de esa fecha.

## Lo que no se leyó o no se toca (se queda como estaba)

- **mTBILL:** el oráculo, según el vigía, da 3,83 % hasta el 08/12 y 1,0808 USD. Pero `midas.app/mtbill` y la documentación
  de `docs.midas.app` responden **403** a una lectura normal. No se re-fecha: vale hasta el 16/12.
- **Aktionariat (DAKS):** el vigía no ve cambios en sus cifras. Pero el portal enseña hoy «Last trade • 6 Dec 2026, 16:01», una
  operación que la ficha no recoge (dice que la última venta fue la del 21/11). No se re-fecha a ciegas: vale hasta el 16/12 y
  hay que releerla a mano en el próximo ciclo.
- **Boss Info, límite de lo comprobado:** la comisión del 1,9 % al vender sale de la pestaña «Sell», que no se puede leer sin
  pulsar. Hoy no se volvió a ver, y la ficha lo dice («se vio en la pestaña «Sell» el 26/11/2026»).
- **CONDA devolo:** no se toca. Su ficha vale hasta el 10/12. Su página (12:42:35 UTC) no da una fecha de cierre escrita, pero
  su cuenta atrás marcaba **10:16:24**. Termina hacia las 23:00 UTC del 09/12, es decir, a medianoche del 10/12 en España:
  **el último día para suscribir parece ser hoy, 09/12**, y la ficha seguiría mostrándose el 10/12. Lo decide el coordinador.
- **Las demás 31 fichas** no las cubre el vigía o no las cambia. Siguen igual, con su fecha.

## Nada caducado hoy

Con `verificadaEl` + vigencia de cada ficha publicada:

- la primera que vence es CONDA devolo (10/12);
- después, 18 fichas el 16/12 (Cartagena 16 entre ellas), 8 el 17/12, 2 el 18/12, 2 el 19/12, 1 el 22/12 y las 16 releídas hoy el 24/12;
- ninguna vence el 09/12 ni antes.

## Cartagena 16 y Hausera

Quedan idénticas, byte a byte. Lo comprueban dos guiones:

- **`preparar-entrega.mjs`:** compara el texto JSON de la oferta y de su documentación, y la plataforma tanto en el radar como
  en el escaparate.
- **`comprobar-entrega.mjs`:**
  - la primera sentencia de ofertas del SQL es Cartagena 16 e igual a la de la 2026-12-08.2, salvo la revisión;
  - la de Hausera, también;
  - en PGlite, sus filas de `rwadar_catalogo.ofertas` y `rwadar_catalogo.plataformas` y de `public.plataformas` son iguales
    columna a columna;
  - las otras 32 ofertas no tocadas llevan la misma sentencia.

Cartagena 16 es la primera oferta.

## Pruebas

- `preparar-entrega.mjs`, ejecutado dos veces: mismo SQL (reproducible).
- `comprobar-entrega.mjs` (PGlite): **correcto**, 16 pruebas y 6 casos de fallo (`pruebas-locales.json`). Comprueba:
  - la cadena de 43 lotes;
  - que la base local es igual a lo leído como visitante;
  - la idempotencia;
  - el lector de la web y de la app;
  - el sincronizador;
  - el worker.
- `despues-de-aplicar.mjs` está preparado. Solo trabaja después de aplicar el SQL y sincronizar: si no, para sin tocar nada.
- `npm run test:web`, `npm run test:tools` y `npm run test:db`: en verde (09/12/2026, en local). Las pruebas no cambian
  ningún archivo del repositorio.
