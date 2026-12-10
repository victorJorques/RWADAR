# Ofertas · segundo barrido del 10/12/2026 · resumen del investigador

Todo lo de aquí se leyó hoy, 10/12/2026, en la web del emisor o de la plataforma, en sus documentos o en el supervisor,
como visitante y sin cuenta. Las copias están en `fuentes/` y la lista de lecturas (URL, hora UTC, HTTP, bytes y SHA-256)
en `fuentes/lecturas-ofertas.json`. El detalle, hecho por hecho, está en `expedientes.json`.

## En una frase

- Las tres fichas publicadas que cita el documento (Nomura, Touchstone y FINEXITY) **no cambian**.
- De las candidatas, **solo entra una: Superstate APRIME** (`alta-superstate-aprime.json`).
- Lena Buró, las seis de Pruv y GORO **no entran hoy**; el motivo de cada una va abajo.
- Kenedix FLAT Kodaira y MUFG Tokyo Garden Terrace no están en el catálogo: nada que hacer.

## A) Fichas ya publicadas

| Nº | Ficha | Decisión | Qué cambia |
|---|---|---|---|
| 1 | `nomura-landport-tokai-obu-yokohama-sugita` | Mantener | Nada. Solicitudes del 07/12 al 18/12, pago el 22/12, entrega el 23/12, 29.081 unidades de 1.000.000 JPY, 4,0 % previsto en los dos primeros periodos, unos 7 años, LTV 59,1 %. La web sigue sin decir si admite residentes fuera de Japón. |
| 2 | `touchstone-d-square-shin-sapporo` | Mantener, sigue «en camino» | Nada. Abre el 14/12. Los dos PDF de EDINET son hoy idénticos, byte a byte, a los de ayer. Sin reparto previsto en el registro: no se publica ninguno. |
| 3 | `finexity-bono-2026-2030-serie-b` | Mantener | Nada. Sigue abierta (botón de la serie B), 1.000 EUR de mínimo, solo oferta pública en Alemania hasta el 05/11/2027, Euribor a 6 meses + 6 % con mínimo del 7 %. |

Tres avisos menores:

- **Nomura** caduca sola el 18/12 (07/12 + 11 días), que es su cierre. Si se quiere re-fechar a hoy: `verificadaEl` 2026-12-10,
  `vigenciaDias` 8 y cierre 2026-12-18.
- **Touchstone:** el contrato de aseguramiento se firma el 11/12 y puede traer una rectificación en EDINET. El 14/12 toca
  releer y pasarla a «principales» con cierre el 23/12.
- **FINEXITY:** la nota de EQS da las próximas fechas de valor (11/12, 23/12 y, desde enero, el 27 de cada mes). El cupón del
  primer periodo se fijó el 25/11, pero ninguna fuente de hoy dice en cuánto: no se publica.

## B) Candidatas

### 5 · Superstate APRIME · se propone admitir

Fondo privado de EE. UU. que gestiona Superstate y que invierte en deuda estructurada de vehículos de Apollo (notas AMAPS).
Lanzado el 03/12/2026. Lo leído hoy:

- **Quién lo gestiona:** Superstate Advisers LLC, registrada como asesor en la SEC (n.º 801-132908). Apollo solo asesora,
  sin poder de decisión, y dice expresamente que no comercializa ni avala el fondo.
- **A quién va:** solo «qualified purchasers» (5 millones de USD invertibles si es un particular, 25 millones si es una
  entidad) de una lista de 29 países que publica Superstate. **España está en la lista.** No es para el pequeño inversor.
- **Mínimo:** 100.000 USD. **Comisión de gestión:** 0,15 % al año; gastos aparte, con tope del 0,20 %.
- **Entrada y salida:** cada día hábil hasta las 15:00 de Nueva York, en USD o USDC, con pago al día hábil siguiente. El
  fondo puede limitar o suspender los reembolsos si el mercado se tensa.
- **Cifras al 08/12:** 104.040.202 USD de patrimonio y 10,015859 USD por participación.
- **Redes:** Ethereum, Solana y Tempo, o anotación en cuenta.

Decisiones que dejo al coordinador (están también en el alta):

1. `disponibleEs` va en `null`: España está admitida, pero solo con ese requisito. Si la casa prefiere «No» en la tarjeta,
   se cambia a `false`; nunca `true`.
2. No se publica rentabilidad: Superstate tiene en blanco la de 30 días. El objetivo de la gestora (SOFR + 2,50 puntos,
   hipotético) va solo en las referencias de la ficha completa y se puede quitar.
3. La plataforma `superstate` ya está en el radar: no hace falta alta de plataforma.
4. De paso: la ficha publicada de IROXX dice que Superstate «no publica la lista» de países. La lista de hoy es la de los
   «Superstate Funds» y la documentación no nombra a IROXX entre ellos, así que IROXX no se toca.

### 4 · Lena Buró (Rosario, Argentina) · no se admite hoy, queda en vigilancia

Oficinas en construcción en Rioja 1187, Rosario, con entrega prevista en diciembre de 2028. Lo que se compra es un contrato
privado (boleto de compraventa digital) representado por un token: **derechos personales, no propiedad inscrita**. El propio
emisor dice que no son valores negociables y que no necesita registro en la CNV; eso es lo que declara él, no una autorización.

No entra por esto:

- **No se sabe quién vende.** La web no da razón social ni CUIT. La política de privacidad solo nombra a «ARTESA
  CONSTRUCCIONES S.A, fiduciaria de FIDEICOMISO RIOJA 1171» como representante para la UE.
- **No se ve si hay algo a la venta ni a qué precio** sin cuenta: las unidades enseñan «Valor actual USD 000» y el botón
  es «Ingresar para empezar».
- **El mínimo no cuadra:** 500, 400, 372 y 357 USD según la página. El máximo sí es claro: 10.000 USD por persona.
- **La web promete más que sus condiciones:** una ficha dice «renta garantizada», y las condiciones dicen que no se
  garantiza nada y que el token no da derecho a utilidades ni intereses.
- **Países:** no publica cuáles admite; paga a una cuenta argentina (CBU/CVU).
- **Salida:** hoy no hay reventa («Las cesiones no están habilitadas para este sitio»); se cobra cuando se vende la unidad.

La CNMV no tiene advertencias con los nombres buscados. La CNV de Argentina no se pudo consultar.

### 6 · Pruv (Indonesia), seis fichas · no se admite ninguna

Pruv no publica desde qué países se puede invertir, y sus condiciones dicen que la web es para inversores acreditados,
institucionales o expertos según la norma de la OJK, y que no es para personas de EE. UU. Las condiciones de cada producto
(emisor, derecho, comisiones) solo se ven con cuenta. Además, GSP está lleno (30.000 de 30.000) y Yield8 casi (99,78 %).

Para el texto de la plataforma `pruv` del radar sí hay datos nuevos: la sociedad es PT Desentra Teknologi Indonesia, la
carta de la OJK es la n.º S-445/IK.01/2025 y la propia Pruv aclara que el sandbox no es una licencia ni un aval. Las frases
propuestas están en `expedientes.json`, punto 6. El catálogo de hoy (seis fondos, con mínimo, plazo y lo suscrito) también.

### 7 · GORO (Indonesia) · no se admite

No hay ninguna oferta concreta abierta que se lea sin cuenta: en goro.id, todo lo que sale en portada y en la primera
página del mercado está «Sold Out». Los 27 activos del terminal de datos son inmuebles ya colocados, no ofertas nuevas.

### 8 · Control Japón · nada que hacer

Ni Kenedix FLAT Kodaira ni MUFG Tokyo Garden Terrace Kioicho están en el escaparate publicado. La primera cerraba el 09/12
y la segunda ya está emitida.

## Lo que no se pudo leer (no se eludió nada)

- **Lena Buró:** precios, fracciones, contrato y comisiones de cada unidad piden cuenta. CNV de Argentina: la página de
  alertas que se probó dio 404 y no se consultó ningún registro argentino.
- **Pruv:** fichas de producto y documentos, solo dentro de la app. La página del marco regulatorio no cargó en el navegador
  y se leyó en la versión Markdown que ofrece su propia documentación. No se comprobó la carta en la OJK.
- **GORO:** solo se leyó la primera página de su mercado.
- **EDINET:** el lector no pasa a texto los PDF japoneses; se bajaron con curl, se comparó su SHA-256 con el de ayer y se
  leyeron las primeras páginas. No se buscó si hay documentos nuevos (el buscador pide clave).
- **Superstate:** el documento de oferta (PPM) es confidencial; los gastos por encima de la comisión de gestión remiten a él.

## Copias

En `fuentes/` no hay nombres de personas (se recortaron en la nota de Superstate, la de EQS y los testimonios de Lena
Buró). De NADA News y PR TIMES solo se guarda el extracto que interesa. Donde la copia es un recorte, la huella de la
lectura completa está en `sha256Lectura`.
