# Entrega 2026-12-12 · informe

Orden de la dirección del 12/12/2026: «Actualiza la web y la app de RWAdar», con el documento del día (paquete auditado).
Después: «actualízalo todo de una, y hazlo lo más sencillo, lo más fácil y lo más rápido posible; luego cada 2 horas
mandas la notificación». Una sola sesión, sin agentes.

## Qué lleva

| | Antes (2026-12-11) | Ahora (2026-12-12) |
|---|---|---|
| Plataformas en el radar | 135 | **147** |
| Ofertas | 55 (38 / 13 / 4) | **54** (37 / 13 / 4) |
| Fuentes del radar | 307 | **326** |
| Revisión | `4ec625fa-…` | `a4739773-8c7a-f93b-46a5-07d77f1dc83c` |

- **12 plataformas nuevas**, cada una con lo que su web o su registro decían hoy (copia, hora UTC y SHA-256 en
  `grupos/plataformas/fuentes/`): Landtoken, R3AL Business, AndX, LiquidManzana, Toqen Kâpital, AVENKIRA, Bosko,
  BlockInvest, FCX, Zerocap, Nexfolio y SBI Digital Markets. Solo SBI Digital Markets lleva la licencia como
  «confirmada por el regulador» (directorio de la MAS, leído hoy). En las demás, lo que la empresa dice se cuenta como
  «dice» y lo que no se pudo comprobar, como no comprobado.
- **Spiko, 7 fichas releídas** en su API pública y su web: Letras del Tesoro euro 2,39 → 2,45 %, dólar 3,76 → 3,84 %,
  libra 3,66 → 3,67 %; Smart Cash (euro, dólar, libra, franco) conserva su tipo. El valor liquidativo de la clase en
  euros lo fecha Spiko el 13/12 (incluye el fin de semana): el texto lo dice así y el dato se apunta el día en que se leyó.
- **Retirada: NORVAULT Bacon Series 001.** Su libro cerró el 11/12/2026 (prórroga publicada por NORVAULT, leída hoy).
- **Radar comprobado entero: 307 de 307 fuentes.** Cambian las cifras del día de Bitwise, NexBridge, PantherTrade y
  Plume; AMINA (su comunicado ya no nombra a las gestoras; lista de la FINMA del 12/12) y tZERO (su web presenta hoy a
  tZERO Digital Asset Securities como bróker y operadora del mercado; el informe de FINRA sigue nombrando a tZERO
  Securities). La portada de Maple ya no dice «non-US»: cambia la comprobación, no el texto.
- **Migración 50** (textos base, aparte del lote): nota de AMINA (deja de nombrar a las gestoras), aval de Finstreet
  (suma Finstreet Global Markets Limited, permiso n.º 240055 de la FSRA para operar un MTF) y aval de Libeara (licencia
  de servicios de mercados de capitales en el directorio de la MAS). Prueba: `rwadar-app/probar-textos-radar-50.mjs`.

## Qué no entra y por qué

- **Plataformas:** DAMREV (su web responde con un control de seguridad; no se elude) y Euronext Digital Register (la
  página que lo describe pide un CAPTCHA; dos direcciones probadas dan 404).
- **Ofertas nuevas del documento** (12 anuncios de reventa de Lofty, 5 bonos de Etherfuse, FACTR, DGLD): no entran en
  esta entrega. Cada alta necesita ficha, foto, disponibilidad por país, transparencia e inglés; hacerlo con calidad
  no cabía en la actualización «de una» de hoy. Sus lecturas de hoy están en disco (fuera de Git).
- **No se tocan hoy:** mTBILL (midas.app responde 403 a una lectura normal), reventa de Brickwise, Aktionariat, Boss
  Info, Switzerlend, Superstate APRIME, Nomura y Liqi: conservan su fecha y su vigencia. Cartagena 16 y Hausera, idénticas.
- **Gráfico del mercado:** sin cambios (el documento pide no crear un punto ficticio del 12/12).

## Pruebas

- `preparar-entrega.mjs` dos veces: mismo SHA-256 del SQL (`c8da3889…`).
- `comprobar-entrega.mjs` (PGlite): 19 comprobaciones, 7 casos de fallo, idempotente, Cartagena 16 y Hausera byte a byte.
- `comprobar-radar.mjs`: 307/307. `probar-textos-radar-50.mjs`: 33/33. Escáner de secretos: sin hallazgos.
- Copias de fuentes sin nombres de personas (`recortar-copias.py`, extractos de tres páginas en `cambios-radar.py`).
