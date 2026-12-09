# Entrega del catálogo 2026-12-09.3 · informe del montaje

Entrega de **altas y una retirada** sobre la publicada `2026-12-09.2` (revisión `9b14f6b0…`), con el documento de
investigación del día (segundo barrido). Preparada y probada **solo en local**: no se ha aplicado en Supabase ni publicado
nada.

- **Revisión nueva:** `081cdb62-ee5f-b03b-c3e8-a2557d67d509`
- **Hash de contenido:** `081cdb62ee5fb03bc3e8a2557d67d509ceccc48a331ea3ef8f7a1da55639041b`
- **SHA-256 de `aplicar-y-aprobar.sql`:** `1accc4645a7335a92fff1aa019566d68e21533c365a6b1a8b2f31bff2f7a3f62`
  (igual en las dos pasadas de `preparar-entrega.mjs`).
- **Catálogo resultante:** 126 plataformas (124 + DBS y NORVAULT), 273 fuentes del radar, 54 ofertas (37 principales,
  13 de reventa y 4 en camino). Cartagena 16 sigue la primera e idéntica byte a byte.
- **Solo se puede aplicar el 09/12/2026 (día de España):** retira CONDA devolo, que cierra hoy. Si no se aplica hoy, hay
  que rehacerla. La primera ficha que caduca es NORVAULT Bacon Series 001, el **11/12** (su cierre).
- Lectura como visitante antes de preparar: `lectura-publica/` (14:12 UTC): la `9b14f6b0`, 124 y 48 (31/13/4).
- Ensayo con PGlite (`comprobar-entrega.mjs` → `pruebas-locales.json`): **correcto**, 21 comprobaciones y 7 casos de
  fallo rechazados.

Reglas aplicadas: entrada 95 de PARA-CODEX (lo que cierra hoy se retira, no se re-fecha) y 96 (fechas en hora de España).

## Qué cambia

| Tipo | Qué | Fuente principal |
|---|---|---|
| Alta oferta | Spiko Smart Cash dólar, libra y franco suizo (`spiko-smart-cash-dolar/-libra/-franco-suizo`); España igual que la clase en euros (SPIKO SICAV inscrita en la CNMV, nº 2380, 30/01/2026; la CNMV no lista clases) | AMF GECO, folleto de la SICAV, CNMV (`fuentes/lecturas-spiko.json`) |
| Alta oferta | DBS, oro físico en token (`dbs-oro-fisico-tokenizado`) | DBS y MAS (`fuentes/lecturas-dbs-norvault.json`) |
| Alta oferta | NORVAULT Bacon Series 001, cierra el 11/12 (avisos de lo no leído: memorando, condiciones y KID) | Via Ritzau, MENAFN, Yahoo, BaFin (BMCP), CNMV, GLEIF |
| Alta oferta | HashKey JX y grBENJI, solo profesionales | comunicados de SBI y del grupo HashKey (`fuentes/lecturas-hsk.json`) |
| Alta plataforma | DBS y NORVAULT | ídem |
| Retirada | CONDA devolo: cuenta atrás de 08:44:25 leída a las 14:14:35 UTC, cierra hoy hacia las 23:59 de España | `fuentes/conda-devolo-0912.txt` |
| Radar | Se comprueba entero (ver abajo); sale la web de mercado de Token City | `radar-contraste-2026-12-09.json` |

Hausera: su entrada del escaparate solo cambia en fechas de comprobación; su entrada del radar es idéntica byte a byte.
Liqi no se re-fecha (sigue sin poder leerse: 403 de Cloudflare).

## Radar comprobado entero

Al añadir plataformas, cada fuente tiene que estar consultada hoy (`consultadaEl` = `fechaCanonica`). `comprobar-radar.mjs`
con `cambios-radar.json`: **265 de 265 fuentes correctas**, 19 de ellas por lectura a mano (copia, hora UTC y SHA-256 en
`fuentes/lecturas-radar-2026-12-09.json`). 8 comprobaciones cambiadas en `rwadar-app/data/comprobaciones-fuentes.json` y
textos de 7 plataformas actualizados con la cifra del día: bitwise-onchain (solo la fecha; sigue «37,0 millones»),
chinaamc-hk, nexbridge, panthertrade, plume, stake («desde 500 USD») y token-city.

- **Token City:** su web de mercado (`exchange.token-city.com`) respondió 403 («Intento de acceso no autorizado») a la
  captura, a Chromium cinco veces entre las 14:25 y las 14:36 UTC y a curl. No se eludió: la fuente se retira y la
  plataforma queda solo con la CNMV (observada; registra una emisión, Series A Grupo UAE, 60.000 €, 06/11/2026; acceso
  «no verificable»). Se quita su alerta de «lanzamiento».
- **Stake:** la nota pública y el ticket siguen diciendo AED 2.000; el radar ya dice «desde 500 USD». Queda pendiente
  fuera de este lote.
- Nombres de personas quitados de las copias (EDINET, Hausera y KuCoin).

## Lo que no se pudo leer (no se elude ningún bloqueo)

Cloudflare o Akamai bloquearon: CanTra, norvault.io, GlobeNewswire (los mismos comunicados se leyeron en Via Ritzau, MENAFN
y Yahoo), los artículos de soporte de HashKey, DigiFT, Circle (USYC), WisdomTree (cinco páginas) y Business Wire (502).
El KID español de usdSAFO dio 403. Todo queda en `lecturasNoValidas` de `contraste-2026-12-09.3.json`.

## Imágenes, inglés y vigía

- `rwadar-editorial-source/ofertas/fichas.json`: sale CONDA y entran las 7 fichas nuevas; `fotos.json` sin CONDA.
  `generar.mjs` hizo las 7 ilustraciones, pero las salidas (manifiesto, fixture, bloque EDITORIAL y webp) **se dejan como
  están publicadas hasta aplicar el lote** (precedente del 08/12): `probar-web` exige que el manifiesto case con el catálogo
  sincronizado. Las ilustraciones generadas están guardadas en `/tmp/ciclo-0912-3/generadas/`; `despues-de-aplicar.mjs`
  vuelve a ejecutar `generar.mjs` y comprueba que no queda CONDA y que están las 7.
- Portadas de plataforma de DBS y NORVAULT (`rwadar-editorial-source/dbs.webp` y `norvault.webp`): escenas vectoriales
  propias, porque aquí no hay modelo de imagen. Por eso `probar-web.mjs` acepta también «Escena vectorial propia de RWAdar».
- Inglés: `rwadar-fichas-en.json` suma 226 traducciones (2.551 → 2.777); en la simulación tras aplicar, 182 de 182
  páginas de oferta en inglés y **0 frases sin traducir**. `plataformas/textos-en.json` con los textos nuevos del radar
  (864 textos) y `copiar-idiomas-web.cjs` ejecutado.
- Vigía: SPIKO añade SAFO, gbpSAFO y chfSAFO (`.claude/skills/investigacion-catalogo/vigia.mjs`).

## Pruebas

- `npm test`, `npm run test:web` y `npm run test:tools`: pasan en el repositorio.
- Simulación del estado tras aplicar (copia en `/tmp/sim0912`, sincronizada con las vistas exportadas, `despues-de-aplicar`,
  `volcar-seed` con datos locales, transparencia, altas, textos en inglés y fichas): pasan `test:web`, `test:tools`,
  `test:qr` y `test:acceso`. Fallan solo por la simulación: el `git rm` (la copia no tiene repositorio), la prueba del motor
  (necesita git) y la del móvil (necesita la lectura en vivo tras aplicar).
- gitleaks (`/tmp/gitleaks dir` con `rwadar-app/gitleaks.toml`, sobre una copia de todo lo no ignorado): **sin fugas**.
  Saltaba un falso positivo (la huella de `fuentes/lecturas-hashkey.json` en el contraste); el archivo se llama ahora
  `fuentes/lecturas-hsk.json` y el lote sale idéntico. El folleto de la AMF en PDF (2 MB) se queda en disco con su SHA-256
  (en `.gitignore`); en Git va su texto.

## Después de aplicar

`node rwadar-app/data/verificaciones/2026-12-09.3-v2/despues-de-aplicar.mjs`: sincroniza, vuelve a generar las
ilustraciones, comprueba que sale CONDA y entran las 7, y hace `git rm` de las dos páginas de CONDA. Luego, las pruebas,
publicar la web, la OTA si hace falta y el aviso de novedad.

## Candidatas del documento

### Ofertas

| Nº | Candidata | Decisión | Motivo |
|---|---|---|---|
| O01 | NORVAULT Bacon Series 001 | INSERT | Comunicados leídos hoy; cierra el 11/12; avisos de lo no leído |
| O02 | DBS oro en token | INSERT | DBS y MAS leídos hoy |
| O03 | Nomura | NOOP | Ya está; vale hasta el 18/12 |
| O04 | Kioicho | RETIRADA | Ya retirada el 08/12 |
| O05 | Mitsui | NOOP | Ya está (`alterna-bono-digital-mitsui`, en camino) |
| O06 | CONDA devolo | RETIRADA | Cierra hoy (cuenta atrás 08:44:25 a las 14:14 UTC) |
| O07 | Holland Greentech | VIGILANCIA | Sin prueba de token; no está en los grupos de hoy |
| O08 | Domoblock | BLOQUEADO | Descartada en el catálogo; sin fuente leíble |
| O09 | Reental | VIGILANCIA | Sin ficha nueva comprobable hoy |
| O10 | Brickwise | NOOP | 16 fichas releídas el 09/12 (entrega 2026-12-09) |
| O11 | Spiko, clases existentes | NOOP | Corregidas en la .2 y la 2026-12-09; Bulgaria admitida; la nota de blanqueo no está en la lectura de hoy |
| O12 | mTBILL / Boss Info | NOOP | Boss Info releída el 09/12; mTBILL vale hasta el 16/12 |
| O13 | PRYPCO | VIGILANCIA | Sin fuente primaria suficiente hoy |
| O14 | Ondo | VIGILANCIA | Sin ficha comprobable hoy |
| O15 | Liqi / Mercado Bitcoin | NOOP / VIGILANCIA | Liqi no se re-fecha (403 de Cloudflare, `liqi-sin-lectura.json`); Mercado Bitcoin en vigilancia |
| O16 | Lofty | VIGILANCIA | Sin ficha comprobable hoy |
| O17 | STOKR / Caliber | VIGILANCIA | Sin ficha comprobable hoy |
| O18 | HSBC | NOOP | Ya está |
| O19 | Tailandia / Indonesia / El Salvador | VIGILANCIA / BLOQUEADO | Sin fuentes primarias leíbles o sin producto concreto |
| O20 | Otros activos | VIGILANCIA | Sin ficha comprobable hoy |
| O21 | Spiko dólar, libra y franco suizo | INSERT | AMF, folleto y CNMV leídos hoy; España como la clase en euros |
| O22 | Spiko, correcciones | NOOP | Igual que O11 |
| O23 | Spiko Cash & Carry | VIGILANCIA | Para profesionales; no entra en las altas preparadas hoy |
| O24 | HashKey JX | INSERT | Solo profesionales; comunicado de SBI leído; soporte de HashKey 403 |
| O25 | WisdomTree ×3 en HashKey | BLOQUEADO | Ninguna fuente se dejó leer (Cloudflare, 502) |
| O26 | USYC / grBENJI | BLOQUEADO / INSERT | USYC: Circle y HashKey 403; grBENJI entra, solo profesionales |
| O27 | Cierres en Japón | VIGILANCIA | Cerradas el 09/12 |
| O28 | Touchstone | NOOP | Ya está, sin cambios |
| O29 | FINEXITY | NOOP | Ya está, sin cambios |
| O30 | CONDA devolo (cierre) | RETIRADA | Igual que O06 |
| O31 | Liqi | BLOQUEADO | 403 de Cloudflare; no se re-fecha |
| O32 | RWA.xyz | VIGILANCIA | Pide iniciar sesión |

### Plataformas

| Nº | Candidata | Decisión | Motivo |
|---|---|---|---|
| P01 | Etherfuse | UPDATE (migración 47) | Va por la migración 47, aún sin aplicar en producción; el lote no la toca |
| P02 | Mercado Bitcoin | VIGILANCIA | Sin fuente nueva leída hoy |
| P03 | DBS | INSERT | DBS y MAS leídos hoy |
| P04 | NORVAULT | INSERT | Comunicados, BaFin (BMCP), CNMV y GLEIF leídos hoy |
| P05 | CanTra | VIGILANCIA | Web con 403 de Cloudflare |
| P06 | Cboe | VIGILANCIA | Sin producto tokenizado abierto comprobable |
| P07 | Circle | VIGILANCIA / infraestructura | No es plataforma para el lector; USYC 403 |
| P08 | ARACORE | VIGILANCIA | Sin fuente primaria suficiente |
| P09 | Paxos | NOOP | Ya está; su fuente del radar comprobada hoy |
| P10 | NRI | VIGILANCIA | Sin fuente primaria suficiente |
| P11 | Real Finance | VIGILANCIA | Sin fuente primaria suficiente |
| P12 | Hanwha | VIGILANCIA | Sin fuente primaria suficiente |
| P13 | Kubix | VIGILANCIA | Sin fuente primaria suficiente |
| P14 | Duplicados | NOOP | Ya están en el radar |
| P15 | STRAN / Domoblock | BLOQUEADO | Sin fuente leíble |
| P16 | Mercado Bitcoin (repetida) | VIGILANCIA | Igual que P02 |
| P17 | Qivalis | VIGILANCIA / infraestructura | Infraestructura, no plataforma para el lector |
| P18 | Clearstream / Euroclear | VIGILANCIA / infraestructura | Ídem |
| P19 | BayernLB | VIGILANCIA | Cashlink ya está |
| P20 | CMU | VIGILANCIA / infraestructura | Ídem P17 |
| P21 | Reality | NOOP | Ya está |
| P22 | Entidades ya presentes | NOOP | Ya están |
| P23 | Chartered | VIGILANCIA | Sin producto comprobable hoy |
| P24 | Blockstar y otras | VIGILANCIA | Sin fuente primaria suficiente |

## Pendiente

- Aplicar hoy (09/12) el SQL revisado, `despues-de-aplicar.mjs`, publicar la web, la OTA si hace falta y el aviso de
  novedad.
- Stake: la nota pública y el ticket siguen con AED 2.000.
- La entrada de PARA-CODEX la escribe la sesión que coordina.
