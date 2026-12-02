# Edición del 02/12/2026

Preparada sobre el barrido de esta mañana y las pistas de la investigación de la dirección del 02/12 (pistas, no
fuentes: cada dato se ha leído hoy en su fuente primaria, con el fetch normal de Node, el mismo que usa el programa, sin
cambiar el agente ni eludir bloqueos). La edición vigente era la del 01/12. Quedan 8 noticias: 3 en «Hoy» y 5 en «Lo
más importante». `comprobar-fuentes` (8/8 responden) y `validar --fase editor` (13 reglas bien) pasan.

## Qué miré

- El barrido: CNMV (01/12, convocatoria de un premio de periodismo: fuera del sector; 30/11, advertencias de entidades
  no registradas: el documento no dice que sean firmas de criptoactivos o tokens y ya se valoró ayer), ESMA (01/12, uso
  de la IA en los servicios de inversión: no es de tokenización), BOE (nada del sector), BCE (el 23/11 ya está en la
  edición), Consejo, EBA y Comisión (nada del sector).
- Las fuentes de las noticias publicadas (`deNoticias`): las 8 responden. Las que se quedan las he vuelto a abrir yo.
- Las pistas N01–N33 de la investigación, con prioridad a las del 01–02/12.

## Qué entra

«Hoy» (3):

- **HKEX, piloto de créditos de carbono en tokens (02/12).** La pista decía «solo Reuters»; HKEX ha publicado hoy su
  propio comunicado en su web, y esa es la fuente (Reuters no se usa). Completó en Core Climate un piloto: una
  compraventa de créditos de carbono fuera de mercado entre dos usuarios, liquidada en tokens con una plataforma de
  tokenización que aún desarrolla. Prepara para 2027 otro piloto, con bancos, de financiación con recibos de almacén
  tokenizados. No se dice «primera» porque el comunicado no lo dice. Es la portada: es la más reciente y es un hecho
  terminado, no un plan.
- **Caimán supera los 1.500 millones de dólares en activos tokenizados (01/12).** La pista daba un medio; la nota
  primaria es la de Cayman Finance en su web (01/12). Cifra con datos de RWA.xyz los activos de emisores con sede en
  Caimán; 15 fondos tokenizados registrados ante su supervisor (CIMA), frente a 9 en abril. Se dice que la cifra excluye
  los fondos cuyo administrador de tokens está regulado fuera, como dice la nota. Tipo de fuente: «organismo» (es la
  asociación del sector financiero de las islas: ni regulador ni empresa). No se cita al autor ni a las personas que la
  nota recoge.
- **Uphold completa la compra de DLT Finance (01/12).** La página de DLT Finance se abrió completa (HTTP 200) con el
  comunicado conjunto del 01/12: firma con sede en Alemania, licencias de BaFin, nueve licencias MiFID y autorización
  MiCA; es para el negocio con empresas (bancos, brókeres, fintechs). Ámbito «UE»: la firma comprada y el negocio que
  amplía son europeos.

«Lo más importante» (5):

- **KuCoin, cinco xStocks (01/12).** Anuncio de KuCoin: compraventa contra USDT desde el 01/12 de tokens ligados a
  Alphabet, SanDisk, Micron, el S&P 500 y el Nasdaq; según KuCoin, respaldados 1 a 1 en un custodio regulado; solo en
  países admitidos; aviso de volatilidad. Va en «importante» porque «Hoy» admite 3 y las otras tres dicen más al lector.
  No se da a entender que se puedan comprar desde España: no lo hemos comprobado.
- **Reental, incidente de seguridad del 18/11.** Fecha 24/11: la propia página de Reental, en sus datos estructurados,
  habla de «su comunicado del 24 de noviembre de 2026» (la pista decía 27/11; la página no lleva fecha visible y manda
  la fuente). Cifras de la página: unos 499.000 USDT sacados de contratos de reparto de rendimientos y de cierre de un
  proyecto (340.083,29 de 1.149 carteras internas de reparto y unos 159.000 de un contrato de cierre), repuestos con
  fondos propios; tokens de inmuebles recuperados al 100 %; operativa de nuevo el 21/11; los USDT robados aún no se han
  recuperado. No entra el déficit de unos 454.815 dólares que asumió en RNT Lend, por espacio. Ámbito «España», como la
  ficha de Reental del catálogo («reg»: España); no se escribe «española» porque la ficha dice que la empresa es
  norteamericana y opera desde EE. UU. y España. Categoría «riesgo».
- **Se quedan** AMF/Euroclear France (27/11), CNMV/Tokenkey (27/11) y BCE/garantías (23/11), letra a letra como ayer
  salvo `consultadaEl` (hoy): AMF y CNMV con los mismos bytes que ayer; BCE con bytes nuevos y el mismo texto (junio de
  2027, TARGET2-Securities). AMF cambia de foto (abajo). Titulares heredados del 29/11.

## Qué sale y qué queda fuera

- Salen, para dejar sitio dentro de las 8: Daiwa/Kioicho (01/12; fue la portada de ayer, es solo para clientes de Daiwa
  y sigue en el catálogo), Progmat (30/11), Securitize en el índice MSCI (30/11), Emiratos (27/11) y DTCC–Solana (12/11).
  Progmat y Securitize ya no podían seguir en «Hoy» (son del 30/11).
- Fuentes que no se pueden leer con una petición normal (no entran):
  - Reality y sus 200 millones (N02): globenewswire.com responde 403.
  - Carta de AMC a la SEC (N03) y reunión del comité asesor de la SEC del 03/12 (N28): sec.gov responde 403.
  - Bursa Malaysia NEXT30 (N15): responde 202 sin contenido.
- Sin fuente primaria: XRPL aplaza su protocolo de préstamos (N24). El blog de XRPL no tiene ninguna entrada sobre ello;
  xrpldashboard.com es un panel de terceros que solo muestra el estado de las enmiendas; lo demás son medios.
- Por criterio:
  - Kraken y el canje de bStocks por xStocks (N27, 30/11): es una promoción comercial con una bonificación mensual; en
    noticias, no.
  - Polymath, activos confidenciales en Polymesh (N01, 01/12, leído en PR Newswire): infraestructura para instituciones;
    fuera por espacio frente a HKEX, Caimán y Uphold.
  - DL Holdings (N05, 01/12, leído): la tokenización de un edificio y de fondos privados es un proyecto dentro de una
    presentación de resultados, sin producto ni fechas.
  - Luno y Circle (N32, 01/12, leído): memorando para explorar USDC en África, sin producto de activos reales.
  - Las demás pistas (N07–N22, N29–N31, N33) son anteriores o no son noticia para el lector (programas de pruebas,
    registros ya contados, estados de servicio); no se abrieron.

## Fotos

Ninguna se repite y ninguna se presenta como foto del hecho.

- HKEX (portada): `real-sala-servidores-bastidores`, la sala de un centro de datos: la noticia va de una plataforma de
  tokenización; no hay foto de HKEX y una bolsa de otro país no casaría. La portada de ayer llevaba otra.
- Caimán: `fondos-liquidez` (escena de IA, un puerto de noche con veleros): fondos de liquidez y unas islas. Las fotos
  reales del tema no encajan: el Tesoro de EE. UU. no es Caimán y las monedas de euro no son un fondo en dólares.
- Uphold: `real-bolsa-francfort-toro-oso`, el toro y el oso de la Bolsa de Fráncfort, donde tiene su sede DLT Finance;
  ilustra mercados. Se descartó la sede de BaFin: daría a entender que el supervisor ha hecho algo.
- KuCoin: `real-bolsa-nueva-york-fachada`, acciones de EE. UU.
- Reental: `real-servidores-cables` (ciberseguridad), que deja la AMF; la AMF pasa a `red-europea` (escena de IA, red de
  luces sobre una ciudad europea), que encaja con una infraestructura de liquidación europea. No hay foto real del
  supervisor francés en la biblioteca.
- CNMV y BCE: las de ayer (sede de la CNMV y torre del BCE).

## Sin personas

Los comunicados de HKEX, DLT Finance, Polymath y Cayman Finance citan a directivos y la nota de Caimán lleva firma; en
la edición, sin personas.
