# Investigación del catálogo · 29/11/2026

Orden de Víctor (29/11): «Actualización de hoy de Rwadar, ya sabes que hacer lo de siempre que te pido, usa solo tu uso
no uses agente». Material de partida: la investigación consolidada V4 del 29/11 (con su histórico V1-V3 del mismo día).
Como el 28/11: quitar lo caducado, añadir las ofertas, plataformas, noticias y gráfico nuevos, y avisar a los usuarios.
Todo lo hizo la sesión principal, sin agentes ni subagentes: la investigación, la entrega, la revisión única y las
noticias (editor y verificación). El propio informe dice que es una lista de pistas, no un lote listo para publicar:
cada cosa se comprobó hoy en su fuente original antes de usarla.

## Ofertas

**Caducadas: ninguna.** Las 44 publicadas siguen abiertas o en plazo: TOHKN (IBER1, MMLTI1 y RNCRrev) dicen «Open»; el
bono de devolo en CONDA sigue en suscripción (11 días, 363.500 € de 500.000 €); VPH Riga fase VI en Bondea sigue
captando (6 días, 415.000 € de 750.000 €); HWK 1365 y Finexity siguen con su suscripción abierta; MUFG Kioicho abre el
01/12. El vigía (13:15 UTC) vio cifras movidas en Spiko (fecha de la VL y rentabilidad de EUTBL, 2,44 → 2,45 %),
mTBILL (3,42 → 3,29 %) y la orden más barata de un local de Brickwise en Klagenfurt: como el 28/11, las 44 no se tocan
y conservan su fecha; se actualizarán en el próximo ciclo de ofertas.

**Nuevas: 2.**

| Oferta | Plataforma | Lo esencial | Disponibilidad |
|---|---|---|---|
| MilAires (Villa Devoto, Buenos Aires) | Raíz | Tokens en Polygon de un piso de Grupo ECIPSA con renta mensual en USD; desde 50 USD; Raíz estima un 7,8 % anual, sin garantía; salir antes cuesta un 2 % | Argentina; fuera EE. UU. y Canadá; resto sin confirmar |
| Nomura Realty Token Landport Tokai Obu I y Yokohama Sugita (en camino) | Nomura Securities (nueva) | Dos grandes naves logísticas; solicitudes del 07/12 al 18/12; desde 1.000.000 JPY; unos 7 años; reparto previsto del 4,0 % los dos primeros periodos, con devolución de capital | Clientes de Nomura en Japón; resto sin confirmar |

Ya estaban publicadas y no se duplican: IROXX, LynxCap, Great Hampton Street, el lingote de plata, HINC, HSBC HKD clase
SD, BlackRock HKD, Amundi, Franklin OnChain Euro, el bono de Mitsui, MUFG Kioicho y los tramos de Liqi.

No entran (motivo en `2026-11-29-v2/altas.py`): Tokenkey (el registro de la CNMV no da cupón, plazo ni mínimo: sale
como noticia), Seven Stars, Zamanat ZM1, zEMS, Ninety One, GromaCoin y GreatX como oferta (profesionales, lista de
espera o documentos tras la elegibilidad), Luxivana Bondi, Mercado Bitcoin y sus tokens (403: no se elude), Black Ant y
los pilotos de Ghana, InvestaX (sus fichas solo registran interés), Monetae (el registro de la CNAD no carga), Renga 4 y
la cartera de Mitsui en ALTERNA (cierran el 01/12), Kenedix FLAT Kodaira, Caliber, los institucionales y el resto que el
propio informe deja en vigilancia.

## Plataformas: 4 nuevas y el radar entero comprobado hoy (83)

- Entran, cada una con su registro leído hoy: **Stake** (licencia activa de VARA del 09/11/2026, solo clientes con base
  en Emiratos; sus inmuebles tokenizados aún están «Coming soon»), **Scintilla Network** (licencia activa de VARA;
  distribuye GreatX solo a cualificados e institucionales), **21X** (BaFin: sistema DLT de negociación y liquidación
  desde el 16/12/2024) y **Nomura Securities** (la casa de valores que coloca la oferta de Landport).
- Radar comprobado entero hoy: 147 fuentes, 143 en la captura y 4 a mano (REGAFI por su API, el PDF de la OCC y Colb con
  navegador, como ayer, y las preguntas frecuentes de Bondea, cuyas respuestas están plegadas). Ningún texto cambia.
- Portadas generadas en local (RealVisXL), como las demás; textos del radar en inglés añadidos.

## Noticias

Edición del 29/11 (8, todas en «Lo más importante»; «Hoy» vacío porque no hay ninguna del 28 o 29/11 con fuente
primaria): entran la CNMV, que inscribe a Ursus-3 Capital como registro de una emisión tokenizada de obligaciones de
Tokenkey Properties por 2,5 millones de euros (27/11), y el Eurosistema, que se suma a la fase II de Agorá hasta 2027
(27/11). Salen Poloniex (anuncio comercial) y las alertas del supervisor belga (25/11). Editor y verificación, por la
sesión principal: conforme.

## Gráfico

«Foto diaria de la tokenización» (CoinGecko) lanzada hoy; si la foto no es coherente, se conserva la del 28/11. Las
cifras de RWA.xyz y DefiLlama del informe no se cargan a mano: la serie de Inicio solo usa la foto diaria.

## Cómo

`2026-11-29-v2/altas.py` → `altas.json`; `comprobar-radar.mjs` (con `cambios-radar.json`), `preparar-entrega.mjs`
(dos veces, mismo SQL), `comprobar-entrega.mjs` (PGlite: 19 pruebas y 8 casos de fallo que no dejan nada) y
`despues-de-aplicar.mjs`, adaptados de la 2026-11-28. Una sola revisión (la sesión principal).
