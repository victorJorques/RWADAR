# Catálogo 2026-12-07.2 · Bondea Laisvės 59 abre; Spiko USTBL y Stallhofstraße releídas

Ciclo del 07/12/2026 por la tarde, con la orden de Víctor «Sí, haz el ciclo entero» sobre el paquete del barrido
de ese día. Hecho por la sesión principal, sin agentes, con una sola revisión. Entrega montada a mano sobre la
publicada `2026-12-07` (como `2026-12-07-v2`).

## Qué dice hoy la fuente

Leídas hoy como visitante con `leer.mjs` (copias con hora y SHA-256 en
`rwadar-app/data/verificaciones/2026-12-07.2-v2/fuentes/`):

- **Bondea · Laisvės 59, tramo II** (https://bondea.lt/projects/laisves-59-bonds-2nd-tranche): «Finansuojamas»
  (en financiación), «25 days left», «Raised 9 000 €» de 1 580 000 €. El 06/12 estaba en «próximamente» sin
  fecha. Licencia lituana 16 / LB002302. No consta en el listado de proveedores europeos de la CNMV abierto hoy, así
  que la ficha dice que no hemos comprobado si admite a residentes en España.
- **Spiko USTBL**: la API pública da el 07/12 una rentabilidad de 3,74 % (antes 3,78 %) y una VL de 1,105567 $.
  `data.spiko.io` seguía mostrando la VL del 04/12; se usó la API, que es la fuente primaria y está más al día.
- **Brickwise · Stallhofstraße** (AT0000A2WCD0): mínimo en reventa 69,90 € (antes 70 €), 311 participaciones a la
  venta.

## Qué cambia

**Entrega 2026-12-07.2** (revisión `e6f86ab2`, sobre la `8b131e7f`): 124 plataformas y 49 ofertas (32 principales,
13 de reventa y 4 en camino; antes 31/13/5).

| Qué | Resultado |
|---|---|
| Bondea Laisvės 59 II | De «en camino» a **principales**, estado «actual»: «En financiación: 9.000 € captados de 1.580.000 €; quedan 25 días (07/12/2026)». |
| Spiko USTBL | 3,78 % → 3,74 %, VL del 07/12. |
| Brickwise Stallhofstraße | Desde 69,90 € la participación en reventa (07/12). |
| Nomura Landport | Sigue hasta su cierre del 18/12. |
| Cartagena 16 y Hausera | Idénticas y las primeras. |

## Lo que se vio y no entra hoy

- EUTBL y eurSAFO: VL nuevas del 07/12 (1,064555 € y 1,019058 €). Sus fichas siguen dentro de la vigencia de 15 días.
- mTBILL: el oráculo da 1,0806 $ (04/12) y 3,68 %; la web de Midas responde 403, y sin ella no se re-fecha.
- Boss Info: una operación de 1.000 acciones a 7,30 ZCHF el 07/12; el PDF de registro llega vacío o con 405.
- Candidatas nuevas del paquete (ChinaAMC en Hong Kong, Shiodome en Japón, Aave Horizon, CVM, SHUAA…): se quedan en
  vigilancia. Ninguna tiene oferta contratable comprobada desde España.

## Pruebas

- Ensayo local (PGlite): 16 pruebas y 6 casos de fallo, correcto. gitleaks 8.30.1: sin fugas. `npm test`: exit 0.
- Vigía antes de aplicar (15:27 UTC): solo lo de la lista anterior y una orden de compra de Brickwise al mismo
  precio con fecha nueva.
- PR #348 (catálogo y noticias), CI en verde, unido.

## Noticias del 07/12

Ocho, del paquete, con sus fuentes abiertas hoy (8/8 responden). La de Hanwha y Securitize cita el comunicado de
Securitize en PR Newswire, porque Yonhap respondía 403. `validar --publicada`: 14 reglas bien.

## Avisos

Desde hoy los avisos no salen de golpe: se encolan y «Soltar avisos» publica uno cada 2 horas de 09:00 a 22:00
(hora de España). Este ciclo encola cinco, cada uno con su gancho: el gráfico (crédito privado frente a inmuebles),
Clearstream y Euroclear, Bondea, Lloyds y las 124 plataformas.
