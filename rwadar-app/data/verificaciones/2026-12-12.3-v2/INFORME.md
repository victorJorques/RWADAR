# Entrega 2026-12-12.3 · corrección de textos de las 19 fichas de la 2026-12-12.2

Tercera entrega del 12/12/2026, sobre la `2026-12-12.2` publicada (`890e2c89`). Víctor, al ver lo publicado: «Corrige los
textos que estén mal». Entrega documental: no entra ni sale nada y el radar no cambia.

## Qué se corrige

1. **«Qué se adquiere», una sola vez.** En las 19 fichas la descripción llevaba la frase «Qué se adquiere: …» en medio
   (Lofty y Etherfuse, con otra frase detrás) o con otras palabras que su característica (FACTR y BUIDL). La web y la app
   solo la pasan a su fila cuando la descripción **acaba** en `Qué se adquiere: <valor de la característica>`; si no,
   la enseñan dos veces. Ahora las 19 acaban así; la frase que iba detrás («Según Lofty, cada inmueble…», «Se compra
   en la aplicación de Etherfuse…») va antes. En FACTR y BUIDL la característica lleva el texto completo de la descripción.
2. **Seis resúmenes de Lofty que se leían mal**, porque el lugar iba pegado detrás de otra frase:

| Ficha | Antes | Ahora |
|---|---|---|
| 217 W Stone St | «… en alquiler, sin hipoteca según la ficha en Gibsonburg (Ohio), EE. UU.» | «… en alquiler en Gibsonburg (Ohio), EE. UU.; según la ficha, no tiene hipoteca.» |
| 4506 S Fallwood Ct | «… que su anterior propietario, ahora copropietario, sigue habitando y alquila en Columbia (Misuri), EE. UU.» | «… de 5 dormitorios en Columbia (Misuri), EE. UU.; su anterior propietario, ahora copropietario, sigue viviendo en ella de alquiler.» |
| 2208 Murray Ave | «… con licencia de alquiler de corta estancia según la ficha en Atlantic City…» | «… en Atlantic City (Nueva Jersey), EE. UU.; según la ficha, tiene licencia de alquiler de corta estancia.» |
| 86 Madison Ave | «… en un barrio histórico del centro en Albany (Nueva York)…» | «… en un barrio histórico del centro de Albany (Nueva York)…» |
| 1048 Hilton Rd | «… junto al agua, sin deuda según la ficha en Cinnaminson…» | «… junto al agua en Cinnaminson (Nueva Jersey), EE. UU.; según la ficha, no tiene deuda.» |
| 29172 Oakwood St | «… en el área de Detroit en Inkster (Míchigan)…» | «… en Inkster (Míchigan), en el área de Detroit…» |

No cambia ninguna cifra, aviso, título, fuente ni fecha. Las fuentes son las lecturas de hoy de la 2026-12-12.2
(`fuentes/`, con hora UTC y SHA-256); `ofertas.py` vuelve a comprobar cada literal contra su copia.

## Cómo se hizo

`ofertas.py` (el de la 2026-12-12.2 con los textos corregidos) → `altas-revisadas.json` (19 actualizaciones) → `altas.py`
→ `altas.json` → `preparar-entrega.mjs` (dos veces, misma huella) → `comprobar-entrega.mjs` (PGlite: 20 pruebas y 7 casos
de fallo).

## Pendiente (no es de esta entrega)

El texto del radar de la **plataforma** Etherfuse sigue siendo el del 26/11 («La web no identifica la sociedad emisora…»,
«tesorerías corporativas, no a particulares») y ya no casa con lo leído hoy para sus cinco ofertas. Cambiarlo pide
comprobar el radar entero (contrato del catálogo) y una fuente nueva.
