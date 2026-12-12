# Entrega 2026-12-12.2 · las 19 ofertas del documento del día que faltaban

Segunda entrega del 12/12/2026, sobre la `2026-12-12` publicada (`a4739773`). La dirección pidió que **todo** lo del
documento del día estuviera publicado; al repasar lo publicado contra el documento faltaban 20 de sus 25 ofertas. Esta
entrega mete 19. No entra ninguna plataforma y el radar no cambia (entrega documental).

## Qué entra

| Grupo | Fichas | Colección | Lo que hay que saber |
|---|---|---|---|
| Lofty (EE. UU.) | 12 inmuebles | Reventa | Participaciones de la sociedad dueña de cada inmueble, que se compran y venden entre inversores. Sin cifra principal: el precio es el del mercado ese día. Lofty dice que no es un bróker registrado y el regulador de valores del estado de Washington presentó cargos contra ella el 13/11/2026; la ficha lo dice. |
| Etherfuse (México) | CETES, TESOURO, EUROB, GILTS, USTRY | Principales | Tokens sobre deuda pública. Sociedad mexicana sin licencia financiera. El APY va como dato del día en las métricas, no como cifra principal. No atiende a 23 países (EE. UU. entre ellos); España no está excluida, pero el alta no está comprobada. |
| FACTR (FundBridge y Libeara) | 1 | En camino | Anunciado; solo acreditados e institucionales; la suscripción no está comprobada. |
| BUIDL (BlackRock, en Securitize) | 1 | Principales | Fondo institucional; la página no publica mínimo ni países. Sin la cifra de patrimonio (el documento manda no publicar las de RWA.xyz). |

Catálogo resultante: **73 ofertas** (43 principales, 25 de reventa, 5 en camino) y 147 plataformas.

## Cómo se ha hecho

- `fuentes/lecturas-ofertas.json`: 25 lecturas de hoy (14:17–14:22 UTC, todas 200) con el lector estándar, cada una con su
  copia y su SHA-256. `recortar-copias.py` quita de las copias los nombres de personas, los datos personales del ocupante
  de una vivienda y las direcciones de contrato (que el escáner de secretos confunde con claves), y vuelve a calcular el
  SHA-256.
- `ofertas.py` monta las 19 fichas; cada cita literal se comprueba contra la copia de hoy (`dice()`, `lit()`), y el guion
  para si la fuente no lo dice. Deja `altas-revisadas.json`; `altas.py` lo une en `altas.json`.
- `editorial.py` apunta las 19 fichas y fotos encargadas (`fichas.json`, `fotos.json`); las fotos maestras son
  ilustraciones genéricas, no fotografías del activo (la ficha lo dice), y ninguna recrea el inmueble real.
- `preparar-entrega.mjs` (dos veces, misma huella) y `comprobar-entrega.mjs` (PGlite: 20 pruebas y 7 casos de fallo).

Revisión de la única pasada: se repasó cada afirmación contra su copia y se corrigieron cuatro frases que la fuente no
respaldaba tal cual (una calculadora de 10.000 USD que no está en la página, «por menos de 50 USD», «SEC» en lugar de
FINRA/SIPC y «multiactivo»).

## Qué queda fuera y por qué

- **DGLD** (oro tokenizado de Gold Token SA, Suiza): su emisor no está en el radar; darlo de alta pide añadir la
  plataforma y comprobar el radar entero otra vez. Pasa al próximo ciclo.
- El texto del radar de Etherfuse («La web no identifica la sociedad emisora…», «tesorerías corporativas, no a
  particulares») se ha quedado viejo: su página legal identifica hoy a Etherfuse Mx, S.A. de C.V. No se toca en esta
  entrega (el radar no cambia); hay que corregirlo en el próximo ciclo con el radar comprobado.

## Huellas

- Revisión nueva: `890e2c89-2e7f-b766-13f0-1d7d0bf7799f`
- `aplicar-y-aprobar.sql`: SHA-256 `4982173c2d0c60c1e6d3f7e80a9fbcccb890ae686e6002f95b0a0cc742b3be00`
- Vale hasta el 16/12/2026 (la primera ficha de la base que caduca).
