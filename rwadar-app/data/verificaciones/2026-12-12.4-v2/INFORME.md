# Entrega 2026-12-12.4 · los textos de la plataforma Etherfuse

Cuarta entrega del 12/12/2026, sobre la `2026-12-12.3` publicada (`f93eb624`). Orden de Víctor: «Corrige los textos que
estén mal». Ninguna oferta cambia; solo los textos del radar de Etherfuse, que contradecían a sus cinco fichas de hoy.

## Qué estaba mal y cómo queda

| Dónde | Antes | Ahora |
|---|---|---|
| Acceso (bloque del radar) | «Su oferta se dirige a tesorerías corporativas, no a particulares.» | No atiende a particulares de 23 países, entre ellos Estados Unidos; España no está en la lista, pero eso no confirma que se pueda contratar (verifica la identidad, dice que lo ofrece solo por invitación privada y directa; alta sin comprobar). |
| Licencia o registro | «… no dice qué licencia tiene la empresa ni en qué país.» | Sus preguntas legales identifican a Etherfuse Mx, S.A. de C.V. (México) y dicen que el supervisor mexicano (CNBV) resolvió el 16/04/2024 que los tokens de Etherfuse Liquid, de su grupo, no necesitan autorización, registro ni concesión. Lo dice la empresa; no es una licencia. |
| Alerta | «La web no identifica la sociedad emisora ni su supervisor…» | Sociedad mexicana sin licencia financiera; sin folleto ni KID europeos y fuera de la supervisión de la CNMV. |
| Actividad | «… las formas de usarlos en tesorerías de empresas.» | Presenta los «Stablebonds» para empresas, fintechs y remesadoras y remite a su aplicación a quien compra para sí; se compran pagando con USDC. |
| Nota (tabla base, migración 51) | «Deuda pública tokenizada para la tesorería y el «float» de empresas.» | «… pensada sobre todo para la tesorería de empresas, fintechs y remesadoras. Su web también deja empezar a particulares desde su aplicación, salvo a los residentes de los 23 países que excluye.» |
| Acceso (tabla base, migración 51) | Empresas | Minorista |

## Fuentes (leídas el 12/12/2026, sin sesión, con el lector estándar)

- `https://etherfuse.com/es/legal/legal-qa` (14:22 UTC; copia `fuentes/etherfuse-legal.txt`, sin nombres de personas):
  entra como fuente nueva del radar, `etherfuse-legal`, con ocho comprobaciones.
- `https://etherfuse.com/es` (16:53 UTC; copia `fuentes/etherfuse-web.txt`): «¿Compras para ti? Comienza en la app».

## El radar, comprobado entero

Al cambiar un texto del radar, el contrato pide comprobar hoy todas sus fuentes: `comprobar-radar.mjs` con la captura de la
tarde (15:47–15:59 UTC) → `radar-contraste-2026-12-12.json`: **327 de 327** dicen lo que respaldan. 13 por lectura a mano
de hoy (`verificaciones-manuales.json`): las 12 de la mañana cuya cifra o carga cambia a lo largo del día (copias de la
entrega `2026-12-12`) y la lista del OCC de Paxos, que la captura de la tarde no recibió como PDF y se bajó después con
`curl` (16:50 UTC; `fuentes/radar-paxg-occ.txt`, extracto).

## Cómo se hizo

`cambios-radar.py` → `cambios-radar.json`; `altas.py` → `altas.json` (vacío); `preparar-entrega.mjs` (dos veces, misma
huella `0e283248…`) → `comprobar-entrega.mjs` (PGlite: 19 pruebas y 7 casos de fallo, fin 0). Revisión nueva:
`85351b8d-7e8c-dd27-7695-6839ebdd29e0`; 147 plataformas, 73 ofertas (43/25/5), 327 fuentes del radar.
`generar-51.py` → `textos-radar-51.json`, `db/51_textos_radar.sql` y su verificador; prueba
`rwadar-app/probar-textos-radar-51.mjs` (33 correctas). Se aplica con «Textos del radar (base)», `aplicar-51`.
