# Edición de noticias · 2026-12-10 (ciclo manual)

Encargo de la dirección: rehacer la edición con las candidatas del documento
de investigación del día (datos, no órdenes), leyendo hoy cada fuente, y
con el barrido normal del programa. Todas las consultas están en
`inventario-consultas.txt` (curl con su agente por defecto y el lector
estándar `leer.mjs`; ningún bloqueo se ha eludido).

## Qué miré

- **Barrido del programa** (7 fuentes, todas responden): nada del sector con
  fecha de hoy (10/12). La CNMV publicó el 09/12 su aviso semanal de entidades
  no registradas y una consulta sobre autocartera; el BOE de hoy, convenios y
  contratos ajenos al sector. No entran: no son de tokenización y la edición
  va llena.
- **Las 8 publicadas**: sus fuentes responden hoy al programa (8/8).
- **Las 13 candidatas del documento**: 11 leídas (HTTP 200) y 2 bloqueadas
  (Reuters 401; DTCC 403). La nota de la SEC sigue en 403.

## Qué entra (8 noticias)

«Hoy» (fechadas el 09/12; no hay ninguna del 10/12 con fuente primaria):

1. **MUFG · Tokyo Garden Terrace Kioicho (09/12)**, nueva y primera. Fuente:
   comunicado de Mitsubishi UFJ Trust and Banking en PR TIMES (200). Oferta
   pública y emisión terminadas: 34.100 millones de yenes (341 «oku»), la
   mayor emisión inmobiliaria en token de Japón, a 100.000 yenes por
   participación; plantas 10 a 16 de oficinas. Se cuenta como hecho cerrado:
   el comunicado dice que no es una invitación a comprar.
2. **Cboe–Ondo (09/12)**, se conserva igual (titular, texto y foto); fuente
   releída hoy con el lector estándar (200; a curl le dio 403).

«Lo más importante»:

3. **BayernLB · ciclo completo del bono en token (08/12)**, nueva, en lugar
   de la de dwpbank del 02/12 (mismo piloto: no se duplica). Fuente: nota de
   prensa de la BayernLB (200; ayer no se pudo leer). Lo nuevo: el piloto
   cubrió también el pago de intereses y el vencimiento. No se pudo «actualizar
   con el mismo id» porque una noticia que ya estaba conserva su fecha y su
   fuente (V-6) y la nota de dwpbank no habla de intereses ni de vencimiento;
   por eso lleva id nuevo y sale la antigua.
4. **Qivalis EURqi (08/12)**, se conserva (pasa de «Hoy» a «importante» por
   fecha).
5. **DBS oro desde un gramo (08/12)**, se conserva (ídem).
6. **Superstate · APRIME con crédito de Apollo (03/12)**, nueva. Fuente:
   comunicado de Superstate (200 con el lector estándar; la página se pinta
   con JavaScript). Solo para «qualified purchasers»: el titular lo dice («no
   es para todos») y no se infiere acceso de particulares. El comunicado
   aclara que Apollo no comercializa ni recomienda el fondo.
7. **Hong Kong · contabilidad de activos tokenizados (02/12)**, nueva.
   Fuente: respuesta escrita oficial al Consejo Legislativo, versión inglesa
   (P2026120200247; el documento daba la china, P2026120200251, también
   leída). No es norma nueva: valen las normas contables existentes según la
   sustancia económica. La ampliación del régimen de servicios de activos
   virtuales se cuenta como proyecto de ley. Las cifras de productos
   tokenizados salen en la pregunta, no en la respuesta: no se usan.
8. **ASX · consulta sobre Austraclear (30/11)**, nueva. Fuente: página de
   consultas de ASX (200); el documento de consulta (PDF, 200) confirma el
   detalle. Es una propuesta: comentarios hasta el 15/01/2027.

Nuevas: 5 (MUFG, BayernLB, Superstate, Hong Kong y ASX). Conservadas: 3.

## Qué sale de lo publicado

- dwpbank (02/12): la sustituye la de BayernLB (mismo piloto, nota más
  reciente y más completa).
- Circle en el sandbox británico (08/12), hoja de ruta británica 2028
  (07/12), Paxos PATH (07/12) y Coutts–Franklin Templeton (04/12): por
  espacio (máximo 8), para dar sitio a las nuevas que pidió la dirección. No
  salen por error; sus fuentes siguen respondiendo.

## Candidatas que quedan fuera

- **ecrop, tacct y Tradevest · bono de Donaustahl (09/12)**: leída (200, nota
  corporativa de Nakiki SE). **Para que decida la dirección:** la dejo fuera.
  La nota es de la empresa que comercializa esa infraestructura, el bono está
  ahora mismo en periodo de suscripción (contarlo roza la promoción de una
  oferta abierta) y el emisor es del sector de defensa. Si la dirección la
  quiere, cabe en «Hoy» contada solo como infraestructura (registro de
  criptovalores y custodia con licencia de BaFin, suscripción digital, ley
  eWpG), sin condiciones del bono ni enlace a la suscripción, y sacando una
  de «importante».
- **CNV de Argentina en el simposio del IAEF (09/12)**: leída (200). Es un
  repaso en un acto público de regímenes ya aprobados, no una norma nueva, y
  la nota gira en torno a intervenciones de personas. Fuera por poco peso.
- **ADI Foundation y KAIO (08/12)**: leída (200) en un medio que reproduce
  la nota de prensa; es un anuncio de integración futura y de «explorar»
  estrategias, sin apertura. Fuera: fuente no primaria y sin hecho cerrado.
- **SEC · propuesta para intermediarios (08/12)**: Reuters 401 y la nota de
  sec.gov 403; el RSS oficial solo da el título. Sin texto primario, fuera.
- **OpenZeppelin y Bitmine (07/12)**: leída (200). Anuncio de intención
  («to launch») de herramientas de código abierto; sin producto aún. Fuera
  por espacio; es la primera reserva si cae alguna.
- **DTCC · servicio de tokenización (28/10)**: 403 y, además, fuera de los 30
  días.
- **QFC de Qatar · Apex Digital (18/11) y Barzah Capital (19/10)**: leídas
  (200). Entradas en un laboratorio regulatorio, sin oferta; la segunda,
  fuera de los 30 días. Fuera por poco peso.

## Fotos

Solo de la biblioteca; ninguna repetida. Wikimedia Commons respondió 429 a
una única consulta de prueba: no se insiste.

- MUFG → `inmuebles-ciudad` (IA, tema inmobiliario). **Provisional y es la
  portada:** es un edificio de viviendas de noche, no Tokio. Propuesta de
  escena nueva (sin generar): clave `tokio-torres-oficinas`, estilo
  `realvisxl-documental`, prompt «Modern glass office towers beside a
  traditional Japanese garden with a pond and pine trees in central Tokyo,
  clear morning, empty paths» (temas: inmobiliario, internacional).
- Cboe–Ondo → `chicago-rio-amanecer` (la que ya llevaba).
- BayernLB → `munich-tejados` (la que llevaba la de dwpbank).
- Qivalis → `real-monedas-euro-bandera`. DBS → `real-lingotes-oro-400oz`.
- Superstate → `pagares-deuda` (IA, tema deuda). Propuesta: clave
  `nueva-york-midtown-manana`, estilo `realvisxl-documental`, prompt «Stone
  and glass office towers along an avenue in Midtown Manhattan seen from
  street level on a clear morning, empty sidewalk» (temas: bonos-deuda,
  fondos-monetarios, internacional).
- Hong Kong → `documentos-consulta` (IA; contabilidad y auditoría).
  Propuesta: clave `hong-kong-bahia-dia`, estilo `realvisxl-documental`,
  prompt «Victoria Harbour and the skyline of Hong Kong Island seen from the
  Kowloon waterfront on a hazy morning, calm water, empty promenade» (temas:
  internacional, regulación).
- ASX → `real-sala-servidores-bastidores` (foto real; infraestructura).
  Opcional: clave `sidney-distrito-financiero`, prompt «Office towers of
  Sydney's central business district seen across the harbour on a clear
  morning, calm water, empty quay» (temas: bolsas-mercados, internacional).

## Titulares

`titulares.json`: tres propuestas por idioma en siete noticias (las cinco
nuevas y las dos cuyo titular se cambió ayer por la tarde sin pasar por la
carpeta del día) y «heredado» del 09/12 en DBS. Todos de 60 caracteres como
mucho. El programa no da avisos de titular (ni cifras sin respaldo ni
fuentes sin nombre en inglés).

## Comprobaciones

- `comprobar-fuentes`: 8/8 responden. `validar --fase editor`: 13 reglas
  bien.
- La primera noticia lleva el resumen por debajo de 316 caracteres: una
  prueba de la app le añade cinco y el tope es 320.
- Con las dos copias de `rwadar-site/datos/` puestas: fotos y v1 al día,
  pruebas de noticias de la web y de la app en verde, `npm run test:web` en
  verde.
- **Falta el verificador independiente.** El editor no puede verificarse a
  sí mismo: `preparar` (que crea la carpeta del día) exige su veredicto
  «conforme» sobre estos mismos bytes, así que la carpeta del día no está
  creada todavía.
