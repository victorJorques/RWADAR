# Catálogo 2026-12-04 · la investigación ampliada del 04/12 (Cartagena 16 de Hausera, exclusión absoluta)

Orden de Víctor del 04/12/2026, con la investigación consolidada y ampliada del día (O01–O53, P01–P46, N01–N27 y datos
del gráfico): «Actualiza Rwadar no uses agentes usa solo tu uso y envía notificación con las novedades». Más tarde:
«Ahora haz la actualización de Rwadar con todo lo pedido». Todo lo hizo la sesión principal, **sin agentes**: también la
revisión única y la verificación de las noticias.

Cada dato se comprobó hoy en su fuente primaria, leída como visitante (Chromium o curl con su propio agente, sin sesión y
sin eludir bloqueos). Lo que no se pudo leer así no entra. Una pista no es un alta, y una alta no es una oferta abierta.

## Cartagena 16 y Hausera: ni un cambio

- La entrega no cambia ni un campo de la oferta Cartagena 16 ni de la plataforma Hausera en el radar (lo exigen
  `preparar-entrega.mjs` y el ensayo en PGlite, que comparan byte a byte con la publicada). En el escaparate de Hausera
  solo cambia la fecha de comprobación del radar, que se comprobó entero hoy, como todas.
- Cartagena 16 sigue «Destacada» y la primera en Ofertas; Hausera, la primera en Plataformas (sin tocar el código de la
  destacada). No se envía ningún aviso sobre Cartagena 16.
- El documento de emisión de Cartagena 16 solo se leyó (contraste del radar): dice lo mismo que ayer.

## Cifras por sección

| Sección | Antes (2026-12-03) | Hoy (2026-12-04) |
|---|---|---|
| Plataformas del radar | 114 | 123 (9 nuevas) |
| Fuentes del radar | 242 (comprobadas hoy: 241 + 1 retirada) | 260 (19 nuevas, leídas hoy) |
| Ofertas | 48 (30/13/5) | 48 (30/13/5): 5 releídas hoy, 0 nuevas, 0 retiradas |
| Noticias | 8 (edición del 03/12) | 8 (edición del 04/12: 6 nuevas; abre la de la EBA y la criptografía poscuántica) |
| Gráfico | serie hasta el 03/12 | serie hasta el 04/12 (foto diaria lanzada a mano: el horario de GitHub se la saltó) |

## Radar: comprobado entero

241 de 241 fuentes dicen hoy lo que respaldan (`radar-contraste-2026-12-04.json`). Lo que la captura no pudo confirmar se
resolvió así (`2026-12-04-v2/cambios-radar.json`):

- **Cifras del día** (texto del radar actualizado, con su inglés): ChinaAMC (104,8796 USD el 04/12), PantherTrade
  (104,8681 USD y 103,2429 HKD), NexBridge (USTBL: 30.125.140 tokens, 32.316.589,61 USD, 1,073 USD), Plume (282,8 millones
  en 14 bóvedas) y Bitwise PPLUS (39,4 millones de USDC). Bitfinex Securities: solo cambia el precio que comprueba la fuente.
- **Lecturas a mano** (copia con hora y SHA-256): Tribe, Bondea y Colb (texto plegado), KuCoin, REGAFI (API pública),
  EDINET (PDF japonés, con las tablas de idioma de pdftotext) y el documento de Cartagena 16 (solo lectura).
- **Axiology**: su registro de bonos (tss.axiology.xyz) responde 403 hoy; se retira esa fuente y su estado operativo pasa
  a apoyarse en su web corporativa (emisión de bonos tokenizados, registro digital de acciones por 400 millones de euros).
- Nombres de personas retirados de las copias (EDINET, Komainu, Cashlink, Tangany, FINRA, MAS, HKMA, Zamanat y otras).

## Matriz de resultados

Estados: **alta**, **actualización**, **conservar** (sigue igual y vigente), **cerrar**, **vigilancia**, **duplicado**,
**bloqueo** (la fuente no se deja leer como visitante; no se elude) y **no entra**. Ninguna oferta nueva abre CTA hoy.

### Ofertas (O01–O53)

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| O01–O08 | Liqi, ocho series | bloqueo | tokens.liqi.com.br responde con la verificación de Cloudflare (403) a Chromium y a curl; no se elude. La ficha publicada conserva su fecha del 26/11 y deja de valer el 16/12. **Ojo:** según la investigación, CLFIXUNQ17, SCUNQ20 y MTGINCUNQ17, que nombra la tarjeta, ya terminaron; no lo hemos podido comprobar. |
| O09 | GetSolar AssetCo (InvestaX) | vigilancia | Registro de interés, sin mínimo ni fecha de apertura comprobados. |
| O10–O12 | Franklin, Matrixdock XAUm y STBT (InvestaX) | no entra | Catálogo para acreditados; ya cubierto por InvestaX en el radar (licencia ahora confirmada en la MAS). |
| O13–O20 | AndX (Manila One y demás) | vigilancia | Su web, leída hoy, no publica entidad, licencia ni documentos; casi todo «In the Pipeline». |
| O21 | Valorix / Bit2Me STX | vigilancia | Sin fecha firme ni cupón del bono 2026. |
| O22 | Zamanat Fund CEIC | no entra (ficha) | Solo clientes profesionales; Zamanat entra en el radar. |
| O23 | DigiFT / SBI | vigilancia | Términos y compra no comprobados. |
| O24 | Mitsui (ALTERNA) | conservar | Ficha vigente hasta el 17/12. |
| O25 | Nomura Landport | conservar | Solicitudes desde el 07/12 (tarea programada). |
| O26 | MUFG Kioicho | conservar | Vale hasta el 08/12, su cierre. |
| O27 | Reental Miami 7 | no entra | Financiada. |
| O28 | PRYPCO Mint | conservar | Sin propiedad concreta abierta. |
| O29 | Yapı Kredi | no entra (ficha) | Colocado a IFC; entra como noticia. |
| O30 | Islas Marshall | bloqueo | sec.gov responde 403. |
| O31 | Lofty | actualización (radar) | Alerta con el pliego de cargos del DFI de Washington (13/11), leído hoy. Sin afirmar condena ni cierre. |
| O32 | RealT | no entra | Ya está entre las descartadas del radar; sin resolución oficial nueva. |
| O33 | FINEXITY serie B | actualización | Hoja de términos, KID y web releídos hoy: mismas cifras; se re-fecha (vale hasta el 19/12). No se publica el 9 % ilustrativo. |
| O34–O37 | Caliber (Steamboat, Phoenix, feeder, PURE) | vigilancia | Solo acreditados con solicitud de documentos; Caliber ya está en el radar. |
| O38 | Obligate oTFY | no entra | Condiciones de liquidez distintas entre portada y producto; rendimiento indicativo; mínimo 100.000 USD. |
| O39 | TradeFlow eNote | no entra | Emisión inaugural completada. |
| O40–O43 | CNAD (El Salvador) | bloqueo | cnad.gob.sv no se deja leer. |
| O44 | BNY Dreyfus BCLXX | alta (plataforma) | Su ficha (abierta, mínimo 3.000 USD) es para emisores de stablecoins e institucionales: entra en el radar, sin ficha de oferta. |
| O45 | Amundi STOXX Europe 600 | conservar | El artículo que cita su ficha ya no nombra el índice: no se re-fecha; conserva el 27/11 (vale hasta el 16/12). |
| O46 | Schroders / Centrifuge | bloqueo | centrifuge.io responde 403. |
| O47 | Aviva Investors | no entra (ficha) | Clase para elegibles; su custodio, Komainu, entra en el radar. |
| O48 | RedSwan Altus | no entra (ficha) | Expresión de interés para acreditados; RedSwan entra en el radar. |
| O49 | GromaCoin | actualización | Precio, reparto del 3T y cartera iguales; se re-fecha. No se toma el mínimo de Chronicle (no es del emisor). |
| O50–O51 | Canal Front (RWA.xyz) | no entra | Sin fuente contractual primaria. |
| O52 | Pentiv | no entra | Dato de infraestructura, sin derecho económico comprobado. |
| O53 | Stobox STBX | cerrar | Ventana vencida el 22/10. |

Además, por el vigía: **Brickwise**, tres fichas de reventa releídas (actualización): Pottendorfer Straße (el mínimo de la
tarjeta baja de 82 € a 73 €), Randhartingergasse (orden de menor importe 85 € → 90 €) y Schwarzer Weg (participaciones en
venta 298 → 288). Securitize HINC no se re-fecha (su página se carga sin texto). mTBILL sigue bloqueada.

### Plataformas (P01–P46)

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| P01 | InvestaX / IC SG | actualización | Licencia CMS y operador de mercado reconocido, comprobados hoy en el directorio de la MAS. |
| P02 | GetSolar | no entra | Originador, no plataforma. |
| P03 | AndX | vigilancia | Sin entidad ni licencia publicadas. |
| P04 | Zamanat | alta | DIFC; licencia «no verificable» (el registro de la DFSA no se deja leer). |
| P05–P15 | Prospección de África y otros | vigilancia / duplicado | Shard, Cradle y Oaksvale ya están; el resto, sin licencia ni oferta comprobadas. |
| P16 | CapBridge / 1exchange | duplicado | 1exchange ya está. |
| P17 | Finloop | bloqueo | Pide aceptar un aviso antes de enseñar nada. |
| P18–P20 | DigiFT, Bit2Me STX, NUVA | duplicado / alta | DigiFT y Bit2Me STX ya están; **NUVA entra** (bóvedas en cadena sin licencia declarada, con alertas). |
| P21 | Lofty | actualización | Alerta del DFI (ver O31). |
| P22 | RealT | no entra | Ya descartada. |
| P23–P28 | Monitores (Castle Labs, Suit Up, WSJourney, RWA Signal, BrickTable, The Token Times) | no entra | Fuentes, no plataformas. |
| P29 | FINEXITY | duplicado | Ya está. |
| P30 | Cashlink | alta | Registro de criptovalores (eWpG); licencia BaFin declarada, no comprobada en el registro. |
| P31 | Tangany | alta | Custodio; licencia BaFin declarada, no comprobada en el registro. |
| P32 | Caliber Tokenization | duplicado | Caliber ya está. |
| P33–P34 | Obligate, TradeFlow | duplicado / no entra | Obligate ya está; TradeFlow es un gestor. |
| P35 | RedSwan | alta | RedSwan Markets, LLC confirmada en FINRA BrokerCheck (CRD 322259). |
| P36 | Groma | duplicado | Ya está. |
| P37 | BNY Dreyfus | alta | Fondo monetario con registro en cadena (BCLXX). |
| P38 | CACEIS | alta | Banco depositario de Crédit Agricole; socio de tokenización de Amundi. |
| P39 | Licuido | bloqueo | Su web se carga sin texto legible. |
| P40 | Komainu | alta | Custodio institucional (JFSC, VARA, FCA declarados). |
| P41 | Stobox | vigilancia | Su terminal no publica licencia. |
| P42–P43 | TokenBank, tokenisation.org.uk | no entra | Fuentes de prospección. |
| P44 | CMU DAP | alta | Comunicado de la propia HKMA (25/11). |
| P45–P46 | RWA.xyz, Chronicle | no entra | Fuentes de datos. |

### Noticias (N01–N27)

| ID | Pista | Resultado | Motivo |
|---|---|---|---|
| N01–N02 | SEC, discursos y debate del 03/12 | no entra | sec.gov responde 403; la otra fuente es secundaria. Sale la noticia de ayer de la sesión del 03/12 (decía «hoy»). |
| N03 | Centrifuge | no entra | Fuente secundaria; centrifuge.io responde 403. |
| N04 | Zamanat | no entra | El fondo es de septiembre; entra en el radar. |
| N05 | Yapı Kredi | alta (importante) | Comunicado del emisor (26/11). |
| N06 | Islas Marshall | bloqueo | sec.gov 403. |
| N07 | GetSolar | no entra | Sin fecha de lanzamiento comprobada. |
| N08–N10 | Solana, Chainalysis, Plume y ether.fi | no entra | Fuentes secundarias. |
| N11 | BCE y MEDE | no entra | Por espacio; sigue la del BCE del 23/11. |
| N12 | Lofty | alta (importante) | Expediente del DFI (13/11). |
| N13 | RealT | no entra | Sin hecho nuevo. |
| N14 | RWA.xyz a 04/12 | alta (importante, la primera) | 41.690 millones (−2,46 %) y 6.022.492 titulares (+6,61 %). Va en «Lo más importante» para que la de la EBA abra la edición. |
| N15–N18 | Ondo Prime, Uphold, HKEX, NRI y Sharegain | no entra | Ya publicadas antes o fuera por espacio. |
| N19 | Obligate, 1.000 millones | alta (Hoy) | Anuncio del 03/12 en su web. |
| N20 | TradeFlow | no entra | Por espacio. |
| N21 | Letras de la MAS | no entra | Vencimiento previsto, no un hecho comprobado. |
| N22 | Blockhead, depósitos tokenizados | no entra | Análisis secundario. |
| N23 | BNY (EDGAR) | no entra | sec.gov 403; BNY entra en el radar. |
| N24 | Bursa Malaysia | no entra | Sin comunicado primario. |
| N25 | CMU DAP | alta (importante) | Comunicado de la HKMA (25/11). |
| N26–N27 | BCE estándares, Stobox | no entra | Antecedentes o por espacio. |

**Añadida por la tarde, a petición de Víctor** («¿Hay alguna noticia sobre la computación cuántica…? … que salga la
primera»): la EBA, en su informe de tendencias de innovación del 03/12 (PDF oficial, fechado en su página de
publicaciones), pide a los bancos prepararse para la criptografía poscuántica antes de 2030 en los usos de riesgo alto y
de 2035 en los de riesgo medio; el mismo informe dice que el 28 % de los bancos europeos espera ofrecer depósitos
tokenizados. Abre «Hoy». El titular no habla de bolsas ni de pánico: la fuente no lo dice.

Siguen además Alpaca (02/12) y el BCE (23/11). Salen BNB Chain (sus cifras ya son de hoy), mTBILL, Sharegain, Plume y
Reental por espacio.

### Gráfico

El gráfico de RWAdar no cambia de diseño ni de fuente: es la suma diaria de los mayores tokens de CoinGecko. Los datos de
RWA.xyz de la sección 4 de la investigación no se mezclan con esa serie (metodología distinta); su cifra del día va en la
noticia de «Hoy». La foto diaria del 04/12 no se hizo a su hora (GitHub se saltó el horario): se lanzó a mano y sale con
«Publicar web».

## Pruebas

- `comprobar-radar.mjs`: 241/241. `preparar-entrega.mjs` dos veces: mismo SQL (SHA-256 `7310985a…`).
- `comprobar-entrega.mjs` (PGlite, cadena de producción de 37 lotes): 10 pruebas y 6 casos de fallo que se detienen sin
  dejar nada. El ensayo cazó un valor no admitido («No lo publica» en el importe mínimo de dos plataformas): corregido.
- Noticias: `comprobar-fuentes` 8/8, `validar` (13 reglas) y verificación conforme atada a los bytes de la edición (rehecha
  por la tarde con la de la EBA).
- `npm test` y gitleaks 8.30.1, antes del PR.

## Publicado

- PR #302 (entrega), #303 (sincronización, 9 portadas, fichas, inglés del radar y sello) y #305 (noticias con la EBA la
  primera y sello). «Aplicar catálogo» 2026-12-04 en verde: revisión `6842dec0`, 123 plataformas y 48 ofertas (30/13/5),
  leídas como visitante.
- «Foto diaria de la tokenización» lanzada a mano (el horario de las 06:23 UTC no se ejecutó): serie hasta el 04/12, 30
  tokens.
- «Publicar web» revisión y producción. Comprobado en vivo con Playwright a 390 y 1366 px: Cartagena 16 «Destacada» y la
  primera en Ofertas; Hausera la primera en Plataformas; «123 de 123 plataformas · última revisión 04/12/2026»; la noticia
  de la EBA abre la edición del 04/12; gráfico a 04/12 (43.632 M$ a las 16:20); fichas de RedSwan, BNY Dreyfus y
  Pottendorfer («Desde 73 €»), la campaña de Cartagena 16 y el CSV responden 200. Sin desbordamiento horizontal.
- «Avisar novedad», anuncio 41: «Ordenadores cuánticos: Europa da a los bancos hasta 2030 para blindarse» · «Y 9
  plataformas nuevas en tu radar, de BNY a la plataforma de bonos de la Autoridad Monetaria de Hong Kong, más una alerta
  sobre Lofty. Te lo contamos en RWAdar.» · enlace /noticias/.
- **OTA Android: no enviada.** Para pasar el guardián hace falta el paso temporal del lockfile (cross-spawn 7.0.6 del
  APK), y su PR (#304) tiene la CI en rojo por esa dependencia; el control de permisos de esta sesión no deja unir un PR
  con la CI en rojo. #304 está cerrado. La app ya recibe el catálogo (Supabase) y las noticias (web); lo que espera la OTA
  es el inglés de los textos nuevos del radar, la transparencia y la fecha de alta de las 9 plataformas.

## Pendiente

- OTA: decidir si se une el paso temporal del lockfile con la CI en rojo (como el #298) o se espera a un APK nuevo.
- Spiko publicó por la tarde su valor del 03/12 (USTBL 3,78 % → 3,80 %) y el libro de Klagenfurt se movió: las tarjetas
  llevan la fecha de su dato; se re-fechan en la próxima entrega.
- Liqi y mTBILL vencen el 16/12 y siguen bloqueadas; la investigación dice que tres series que nombra la tarjeta de Liqi
  ya terminaron (sin poder comprobarlo).
- Amundi: citar también la nota de prensa del 05/11 en la próxima entrega.
