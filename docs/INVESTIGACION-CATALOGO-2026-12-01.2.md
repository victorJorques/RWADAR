# Catálogo 2026-12-01.2 y .3 · la investigación del 01/12 (sin tocar Cartagena 16)

Orden de Víctor del 01/12/2026, con su investigación del día (4 barridos, 144 decisiones N/O/P/V/G): «Actualiza RWAdar
hoy… la oferta que hemos hecho hoy de Hausera sigue manteniéndola la primera en todos los sitios y no la toques porque
está perfecta. Solo quiero que añadas esto… que sigas manteniendo Hausera la primera de inicio, la primera de ofertas, la
primera en plataforma y que no toques nada de lo que ya hemos realizado, solo actualiza».

Cada dato se comprobó hoy en su fuente primaria, leída como visitante (Chromium o curl con su agente, sin sesión, sin
eludir bloqueos). Lo que no se pudo leer así no entra. La investigación es una lista de pistas: «144 decisiones, no 144
altas».

## Cartagena 16 y Hausera: intactas y las primeras

- La entrega no cambia ni un campo de Cartagena 16 ni de Hausera (lo exigen `preparar-entrega.mjs` y el ensayo en PGlite;
  leído en producción después de aplicar: idénticas salvo los contadores del lote).
- Inicio y Ofertas: Cartagena 16 sigue «Destacada» y la primera (web y app; sin cambios en `OFERTA_DESTACADA`).
- **Plataformas**: a igual fecha de alta se ordenaba por nombre, así que DTCC (que entra hoy) se habría puesto
  delante. Nuevo `PLATAFORMA_DESTACADA` (web) y `destacadaPrimero` (app, `lib/orden-plataformas.js`):
  Hausera la primera hasta el 23/12/2026, como la oferta destacada. Pruebas nuevas en la app y en `probar-web.mjs`.
- Ningún aviso nuevo de Cartagena 16; la Ficha clara, la medición y el vídeo, sin tocar.

## Qué entra

**Entrega 2026-12-01.2** (revisión `5d64d6f2`) y **.3** (revisión `c514a0d6`, publicada): 92 plataformas y 48 ofertas
(31 principales, 13 de reventa y 4 en camino).

| ID | Qué | Resultado |
|---|---|---|
| O09 | MUFG Realty Token Kioicho (Daiwa) | Actualizada: solicitudes abiertas hasta el 08/12 (en línea hasta el 03/12 12:00 JST, las 4:00 en España); pasa de «en camino» a principales |
| O10 | Bondea VPH Riga VI | Actualizada: 585.000 € de 750.000 €, quedan 4 días (ficha y listado coinciden hoy) |
| O11 | CONDA devolo | Actualizada: 366.000 € de 500.000 €, quedan 9 días; 7 % en efectivo y 10 % solo en vales, como estaba |
| O12 | Invesco IROXX (Superstate) | Actualizada a la foto del 30/11: 10.093.016 USD, 3,63 % SEC a 7 días (3,43 % sin subvención) |
| O14–O16 | TOHKN IBER1, MMLTI1, RNCRrev | Siguen «Open»: re-fechadas, sin cambios |
| O17, O18 | MilAires (Raíz), Nomura Landport | Sin cambios: re-fechadas |
| O19 | Franklin OnChain Euro | Ya tenía la disponibilidad por país (minoristas en 7 países, España incluida): re-fechada |
| O13 | Liqi | No se pudo releer (la web da 403): conserva su fecha del 26/11 y sus siete tramos |
| O04 | Spiko UK T-Bills (UKTBL) | **Alta**: «Spiko Letras del Tesoro Libra», desde 1 £, 3,59 % a 30 días (VL del 30/11), **solo en Francia** según la tabla de países de Spiko |
| P | Plataformas | **Altas**: Token City Exchange (CNMV, A.V. n.º 334 y ERIR), URSUS-3 Capital (CNMV, A.V. n.º 251 y ERIR; su texto no menciona Hausera), Progmat, Tribe (VARA; desde 2.000 AED), Synthesys, Streamex (GLDY, solo acreditados), DTCC e InvestaX |
| N | Noticias del 01/12 | 8, 3 en «Hoy»: Daiwa Kioicho, Progmat (106 emisiones en Japón), Securitize en el MSCI USA Small Cap; y DTCC–Solana entre las importantes |
| G | Gráfico | No se carga nada a mano: la serie de Inicio sale de la foto diaria (flujo «Tokenización diaria»). Las cifras de RWA.xyz y DefiLlama no entran en la cesta |

La **.3** corrige un texto de la .2 hallado en la revisión única: la referencia «Acceso desde España» de UKTBL empezaba
por «No:», que la ficha (web y app) no reconoce como negativa y enseñaba «Sin comprobar». Ahora: «No disponible desde
España: Spiko solo distribuye este fondo en Francia».

## Qué no entra y por qué

- **Fuente bloqueada** (no se elude): los bStocks de Binance (O01–O03, O21: Tencent, MiniMax, Z.AI, Take-Two) y RWA Earn
  (N03, N08, P01); WisdomTree (O06–O08, P02); GreatX (O20, N09, P09, comunicado con 403); CertiK–ABToken y
  SettleMint–Maybank (N10, N13, P15); el estudio de CoinGecko (N17); la SEC (N28, N32).
- **Solo acreditados, institucionales o profesionales**: Streamex GLDY por Equity Trust (O05; Streamex entra como
  plataforma), Centrifuge O23–O29, kTW50, JX, FACTR y Fidelity por DigiFT (O38, O41, O42, O45), Obligate oTFY (O31),
  OUSG por HashKey (O33).
- **Solo registro de interés**: InvestaX O39, O40, O43 y O44 (InvestaX entra como plataforma).
- **Ya publicadas, sin duplicar**: HSBC HKD clase SD (O22), BlackRock HKD (O35), Amundi STOXX Europe 600 (O30), Spiko
  SAFO clase EUR (O32: es «Spiko Smart Cash Euro»), Tokenkey (O34, noticia del 29/11).
- **Sin mínimo ni elegibilidad publicados**: Aviva (O36, O37, P28).
- **Pilotos o anuncios sin servicio**: Barzah Capital, Apex Digital (P06, P07), Allfunds, Harmonia, Ninety One, Wenia,
  Tangem como plataforma (canal de Ondo, ya en el radar), Aave Horizon, KGI, FundBridge, GetSolar.
- **Vigilancia** (V01–V25): cerrados o solo para adjudicatarios (Kenedix, ALTERNA, Renga 4), sin instrumento o fuera de
  plazo; se quedan en el expediente, sin oferta.
- **Noticias**: las de más de 30 días o sin conclusiones (ESMA, Comisión Europea, Cyberport…), las del BoJ (ya del 27/11)
  y las que no caben (máximo 8). La CNMV publicó el 30/11 un aviso sobre 4 entidades no registradas: candidata para mañana.

## Publicado y comprobado

- PR #261 (entrega .2, noticias y Hausera la primera), #262 (entrega .3), #263 (después de aplicar y sello), #264
  (lockfile del APK, temporal) y el de cierre (vuelve `cross-spawn` 7.1.2 y estos documentos).
- «Aplicar catálogo» 2026-12-01.2 (13:05 UTC) y 2026-12-01.3 (13:20 UTC): revisión `c514a0d6` leída como visitante.
- «Publicar web» revisión y producción (13:39 UTC), comprobadas con Playwright a 390 y 1366 px: Destacada Cartagena 16
  la primera en Inicio y Ofertas; Hausera la primera en Plataformas; ficha de UKTBL «No disponible desde España»; fichas
  nuevas con HTTP 200; noticias del 01/12; Ficha clara de Cartagena 16, 200.
- OTA Android: grupo `fd7a4a6e` (runtime 1.4.2), con el mismo paso temporal del lockfile que la de esta mañana.
- «Avisar novedad»: anuncio 36, «De Madrid a Dubái: 8 plataformas que no estaban en tu radar» («Y más: siete plantas de
  oficinas de Tokio, troceadas en tokens, y DTCC, que ya mira a Solana. Te lo contamos en RWAdar.»).
- PGlite: .2 con 18 pruebas y 8 casos de fallo; .3 con 16 y 6. `npm test` en verde. gitleaks sin hallazgos.

## Cómo

`2026-12-01.2-v2/leer.mjs` (lecturas con copia, hora y SHA-256), `altas.py` (con `ofertas_nuevas.py` y
`plataformas_borrador.py`), `preparar-entrega.mjs`, `comprobar-entrega.mjs` y `despues-de-aplicar.mjs`, adaptados de la
2026-12-01. Dos ayudantes: noticias (editor y verificación) y plataformas; revisión única en la sesión principal (corrigió
el ticket y el acceso de Tribe, que sí publica su mínimo, y el texto de acceso de UKTBL). Nombres de personas retirados de
las copias (un inversor de CONDA, directivos de Franklin y del folleto de Spiko, del que se guarda solo el extracto usado).

## Pendiente

- El catálogo sigue venciendo el **03/12** (Liqi y mTBILL, del 26/11). El vigía ve cifras movidas en Spiko EUR/USD,
  mTBILL y tres de Brickwise, que esta entrega no toca: para el próximo ciclo de ofertas (la tarea de la mañana).
- La próxima OTA necesitará otra vez el paso temporal del lockfile o un APK nuevo.
- Quitar las dos destacadas (oferta y plataforma) después del 23/12.
