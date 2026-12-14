# Entrega 2026-12-14 · Touchstone D-Square Shin Sapporo abre solicitudes

Entrega del lunes 14/12/2026, sobre la `2026-12-12.4` publicada (`85351b8d`). La hizo la tarea programada del 14/12,
con permiso de Víctor del 02/12: «haz lo que quede, te doy permiso de todo lo que necesites». Solo cambia una oferta:
Touchstone D-Square Shin Sapporo. Hoy abre su plazo de solicitud y pasa de «en camino» a «principales».

## Qué cambia en la ficha

| Campo | Antes (02/12) | Ahora (14/12) |
|---|---|---|
| Colección | En camino (`en_camino`, `no_verificable`) | Principales (`actual`) |
| Título | «… solicitudes del 14 al 23 de diciembre» | «… solicitudes hasta el 23 de diciembre» |
| Resumen | «Se solicitan del 14/12 al 23/12/2026 en…» | «Según su registro oficial, se solicitan hasta el 23/12/2026 en…» |
| Solicitudes (cifra) | «Del 14/12 al 23/12/2026; pago el 24/12 y anotación el 25/12» | «Del 14/12 al 23/12/2026, según su registro oficial; pago el 24/12 y anotación el 25/12» |
| Aviso de plazo | «Solicitudes del 14/12 al 23/12/2026: todavía no se pueden pedir.» | «Según su registro oficial, las solicitudes van del 14/12 al 23/12/2026. La web de Tokai Tokyo no la anuncia: se pide en sus oficinas.» |
| Estado de la oferta | «Solicitudes del 14/12 al 23/12/2026» (02/12) | «En plazo de solicitud hasta el 23/12/2026, según su registro oficial» (14/12) |
| Vigencia | Hasta el 17/12 | Hasta su cierre, el 23/12 (regla del 02/12: «que cada oferta caduque cuando ponga su web») |

Lo demás no cambia: mínimo de 1.000.000 JPY, unos 5 años y 2 meses, inmueble, deuda y fiduciario. Sigue **sin rentabilidad**
(el registro no da un reparto previsto) y **no disponible desde España**: se pide en las oficinas de Tokai Tokyo
Securities o Juroku TT Securities en Japón.

## Pruebas (leídas el 14/12/2026 como visitante, con `leer.mjs`, sin sesión ni agente falso)

- **Registro EDINET S100ZIWF** (07:40 UTC, 200): 申込期間 «2026年12月14日（月）から2026年12月23日（水）まで», pago el
  24/12. Copia `fuentes/touchstone-edinet.txt`, sin nombres de personas.
- **Rectificación S100ZK5Y** (07:40 UTC, 200): copia `fuentes/touchstone-rect.txt`.
- **Registro y rectificación sin cambios.** Las dos copias de hoy, recortadas igual (`recortar-copias.py`), son idénticas
  byte a byte a las del 02/12.
- **Web de la gestora, touchstone-cm.com** (07:41 UTC, 200): la última novedad es del 20/11. No anuncia ninguna
  cancelación ni aplazamiento.
- **Web de Tokai Tokyo, /sto/** (07:40 UTC, 200): su tabla de ofertas es «a 1 de octubre de 2026» y no la lista. Dice
  «不動産STは当社店舗にてご購入いただけます» (las de inmuebles se compran en sus oficinas). De ahí el «según su registro
  oficial» de los textos.

## Lo que no se pudo leer (sin eludir nada)

- **Buscador de EDINET** (`WEEK0010.aspx`): 403 «The request is blocked». No se pueden listar rectificaciones posteriores
  al 26/11. Los dos PDF públicos sí se leen.
- **Noticias de touchstone-cm.com** (`/news/`): 403.
- **Juroku TT Securities** (16tt.co.jp): el túnel de conexión falla.

## Lo demás que pedía la tarea

- **Nomura Realty Token Landport:** sigue «販売中» con plazo del 07/12 al 18/12, así que su ficha no cambia y vale hasta
  el 18/12. Su página ya no tiene el botón «お申し込みはこちらから»; ahora dice «購入をご希望の際は、担当の支店へご
  連絡ください» (para comprar, llame a su oficina). La ficha no dice que se pida por internet, así que no hay nada que
  corregir.
- **CONDA devolo:** se retiró en la entrega `2026-12-09.3`, así que no hay nada que hacer.
- **Preparación automática:** no había ningún ciclo preparado que integrar.

## Pendiente: vencen fichas el 16 y el 17/12

- **El 16/12 vencen 17 fichas principales y Cartagena 16** (protegida): Aktionariat, Amundi, BlackRock HKD, EX.IO USTNT,
  HSBC HKD, HWK 1365, Kraken xStocks, Liqi, mTBILL, OSL, Prosegur, Robinhood, SchindlersX, Securitize HINC y las 3 de
  Tokinvest.
- **El 17/12 vencen** ALTERNA (Mitsui), Franklin Euro, IROXX y las 3 de TOHKN. Touchstone ya no, porque ahora vence
  el 23/12.
- **Hay que releerlas antes de que venzan.** Si no, la protección de la base retira la tarjeta.
- **Lo que vio el vigía hoy (sin aplicar en esta entrega):**
  - mTBILL: 3,72 % al 11/12, antes 3,42 %; oráculo 1,0813.
  - Boss Info: última operación a 7,00 ZCHF el 13/12; venta más barata a 8,30 ZCHF.

## Cómo se hizo

1. `releidas/touchstone.py` → `altas.py` → `altas.json`.
2. `preparar-entrega.mjs`: revisión nueva `077bd9f4-7fe5-3105-83d4-5cbf67305610`, huella `077bd9f4…d619`. Quedan
   147 plataformas y 73 ofertas (44 principales, 25 secundario y 4 en camino); el radar, igual (327 fuentes).
3. `comprobar-entrega.mjs` (PGlite): 19 pruebas y 7 casos de fallo, correcto.
4. `npm test` en verde y gitleaks limpio.
5. Revisión única, campo a campo: solo cambian los campos de Touchstone de la tabla y sus fechas. El orden de las
   ofertas no cambia, y Cartagena 16 y Hausera siguen las primeras.
