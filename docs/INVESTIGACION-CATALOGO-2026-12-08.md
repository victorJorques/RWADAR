# Catálogo 2026-12-08 · sale Kioicho, Spiko admite Bulgaria, Brickwise releída

Ciclo del 08/12/2026 con la orden de Víctor «Actualiza la app y la web de RWAdar… con la información del
documento» (documento «RWAdar | Investigación internacional — 2026-12-08») y la noticia que él mismo pegó sobre la
criptografía poscuántica. Hecho por la sesión principal, con una sola revisión. Entrega montada a mano sobre la
publicada `2026-12-07.2` (revisión `e6f86ab2`).

## Qué dice hoy la fuente

Leídas hoy como visitante con `leer.mjs` (copias con hora y SHA-256 en
`rwadar-app/data/verificaciones/2026-12-08-v2/fuentes/`):

- **MUFG · Tokyo Garden Terrace Kioicho** (O03): Japan-ST da la emisión para el 09/12/2026 y la página de Daiwa de
  esta oferta responde 404; su listado ya no la nombra. El plazo de solicitudes acababa hoy: **se retira**.
- **Spiko** (EUTBL, eurSAFO y USTBL): su página de restricciones ya no excluye **Bulgaria** (ahora «Europe:
  Belarus, Monaco, Russia, Ukraine»). La API pública da el 07/12: EUTBL 1,064555 €; eurSAFO 1,019058 €; USTBL
  1,105567 $. Se actualizan las tres fichas y su disponibilidad por país.
- **Brickwise**: seis fichas de reventa que llevaban fecha del 02/12 releídas en su libro de órdenes público
  (Sonnleithnergasse: desde 88 € la participación, 100 a la venta; las otras cinco, sin orden de venta hoy).
- **Cartagena 16 (Hausera)**: control, **no se toca**. Su web dice hoy lo mismo que la ficha publicada: preventa el
  16/12/2026 a las 09:00, 7.924.000 €, 23/08/2028. Sigue idéntica y la primera.

## Qué cambia

**Entrega 2026-12-08** (revisión `41fcbe34`, sobre la `e6f86ab2`): 124 plataformas y **48 ofertas** (31
principales, 13 de reventa y 4 en camino; antes 32/13/4). 9 fichas releídas, 1 retirada, 0 altas.

## Informe por filas del documento

Acciones: `UPDATE`, `NOOP_DUPLICADO`, `ARCHIVAR`, `VIGILANCIA`, `BLOQUEADO`. No hay ningún `INSERT` hoy.

### Ofertas

| Fila | Qué | Acción | Motivo y estado final |
|---|---|---|---|
| O01 | Nomura · Landport Tokai Obu / Yokohama Sugita | NOOP_DUPLICADO | Ya publicada desde el 07/12, con su ventana hasta el 18/12. Sigue igual. |
| O02 | DOMO-LOR-1 (Domoblock, Lorca) | BLOQUEADO | Documentación tras el registro; no consta instrumento, tokenización ni acceso. Domoblock sigue como plataforma descartada del radar. |
| O03 | Tokyo Garden Terrace Kioicho | ARCHIVAR | El plazo acababa hoy y la página del distribuidor ya no existe. Retirada de las ofertas. |
| O04 | Brasil, 21 operaciones | VIGILANCIA | La fuente es un agregador; sin el documento de cada emisión en el distribuidor no entra ninguna. |
| O05 | Lofty (reventa, EE. UU.) | VIGILANCIA | Precios de listado, no ejecutables. Lofty sigue en el radar con su alerta. |
| O06 | HSBC RedCoin | NOOP_DUPLICADO | La clase SD ya está publicada; hoy no hay oferta nueva. |
| O07 | Ondo Prime | VIGILANCIA | ondo.finance bloquea por país; sin fuente abierta no se publica nada. Ondo ya está en el radar. |
| O08 | PRYPCO Mint | VIGILANCIA | Sin oferta nueva concreta. Ya en el radar. |
| O09 | Caliber | VIGILANCIA | Objetivo de captación anunciado, no apertura comprobada. Ya en el radar. |
| O10 | Reental | NOOP_DUPLICADO | Proyectos financiados o en reforma: no se reabren como captación. |
| O11 | USDM1 / Islas Marshall | BLOQUEADO | sec.gov responde 403 al lector; sin el expediente no se publica. |
| Control | Cartagena 16 (Hausera) | NOOP (protegida) | Idéntica y primera destacada. |
| Vigía | Spiko EUTBL, eurSAFO, USTBL | UPDATE | Valor liquidativo del 07/12 y Bulgaria admitida. |
| Vigía | Brickwise, 6 fichas de reventa | UPDATE | Releídas hoy en el libro de órdenes. |
| Vigía | mTBILL, Boss Info | VIGILANCIA | Su web no se deja leer como visitante; valen hasta el 15/12. |

### Plataformas

| Fila | Qué | Acción | Motivo |
|---|---|---|---|
| P01 Nomura, P02 Daiwa, P03 Liqi, P05 Backpack, P06 Alpaca, P07 Caliber, P08 Estating, P09 Bloktok, P10 Bit2Me STX, P13 HSBC, P14 PRYPCO Mint, P15 Ondo | | NOOP_DUPLICADO | Ya están en el radar (124 plataformas). |
| P04 | Mercado Bitcoin | VIGILANCIA | No está en el radar; entra cuando se relea su regulación en fuente primaria. |
| P11 | Hanwha Asset Management | VIGILANCIA | Solo un memorando con Securitize; sin producto. |
| P12 | STRAN | BLOQUEADO | Sin oferta ni autorización identificadas. |

### Noticias

Edición del 08/12: ocho noticias (dos de «Hoy», seis de «Lo más importante»), con cada fuente abierta hoy.

| Fila | Qué | Acción |
|---|---|---|
| N01 | Reino Unido: hoja de ruta FCA y Banco de Inglaterra | INSERT («Hoy») |
| N02 | Hanwha y Securitize | NOOP_DUPLICADO (publicada el 07/12; sale hoy de la portada) |
| N03 | Wintermute en la red de Alpaca | INSERT |
| N04 | SEC, posible propuesta | BLOQUEADO (sec.gov 403) |
| N05, N14 | EBA | VIGILANCIA (no entran en las ocho) |
| N06 | Broadridge, récord de repos | INSERT |
| N07 | Comité de Basilea | INSERT |
| N08 | HKEX, créditos de carbono | INSERT |
| N09, N10, N12, N13 | Hong Kong, Alpaca–FINRA, Circle–Luno, CFTC | VIGILANCIA (no entran en las ocho) |
| N11 | Ondo Prime | BLOQUEADO (bloqueo por país) |
| N15 | MAS, letras tokenizadas | BLOQUEADO (la web no abre al lector) |
| N16 | Islas Marshall / USDM1 | BLOQUEADO (sec.gov 403) |
| N17 | Nomura abre su ventana | NOOP_DUPLICADO (es la oferta ya publicada) |
| Víctor | Criptografía poscuántica en Bitcoin | INSERT («Hoy», portada) |

La noticia de Víctor se cuenta con la fuente primaria (foro Delving Bitcoin, 07/12): diez desarrolladores publican
un diseño de alto nivel; es una propuesta, sin aprobar, y el grupo no toma postura sobre las monedas vulnerables. Del artículo
**no** se publican las fechas de Ethereum, Solana y BNB: no se localizó fuente primaria (la de Ethereum para 2028
es una propuesta; su objetivo oficial es 2029).

### Gráfico

| Qué | Acción | Motivo |
|---|---|---|
| Serie propia «La tokenización en el mundo» | NOOP | La actualiza sola «Tokenización diaria» con su cesta; no se toca la composición. |
| Foto de RWA.xyz del 08/12 | VIGILANCIA | RWAdar no tiene un panel macro de RWA.xyz donde ponerla; no se mezcla con la serie propia. |
| CoinGecko, categoría RWA (+71 % en 24 h) | BLOQUEADO (cuarentena) | Anomalía: no se importa. |
| DefiLlama, RWA Tracker, RWAWeekly, RWA Pipe | VIGILANCIA | Universos distintos: no se fusionan. |

## Relojes (orden de Víctor del 08/12: «que el reloj de GitHub y todos los sitios cuadre con el mío»)

- **Avisos**: los suelta la base, no GitHub. Mira el reloj cada hora en punto y decide con la hora de España
  (`Europe/Madrid`): 10, 12, 14, 16, 18, 20 y 22 h desde esta tarde (antes, de 9 a 21), también con el cambio de hora.
- **GitHub** solo entiende UTC. Sus tareas programadas (copia, vigilante, tokenización, números) corren de
  madrugada o a primera hora, cuando en España es el mismo día. Desde hoy una prueba (`.github/relojes.test.mjs`)
  falla si alguien programa una tarea a una hora en que en España ya sea otro día, o si el reloj de los avisos
  deja de usar la hora de España.
- **`encolar-avisos.mjs`** dice ahora a qué hora de España le toca a cada aviso y avisa si alguno caducaría (48 h)
  antes de salir (`--ensayo --cola N` para verlo antes de lanzar).
- **El día del catálogo, también en hora de España** (orden de Víctor de la tarde: «cámbialo, que sea a la misma
  hora y así evitaremos problemas futuros»). Hasta hoy la base, la web y la app contaban el día en hora universal: el
  catálogo cambiaba de día a la 1:00 de España en invierno y a las 2:00 en verano. Desde la migración 45 (aplicada el
  08/12) cambia a las 00:00 de España en los tres sitios. La 45 solo cambia cómo se cuenta «hoy» en 4 vistas, 14
  reglas de lectura y la clave del aviso de ofertas; no toca datos, columnas ni permisos.

## Pendiente

- **Daiwa Securities (plataforma del radar)**: arreglado por la tarde lo que se ve primero (migración 46 de «Textos
  del radar»): el enlace va a `https://www.daiwa.jp/products/securitytoken/` y la descripción ya no habla de Kioicho
  («El 08/12/2026 su web decía que no tenía ninguna emisión abierta»). **Queda** el radar verificado de su ficha
  (estado operativo, registro, acceso y alerta), que sigue citando como fuente la página de Kioicho (404) y diciendo
  «su web anuncia el MUFG Realty Token… con solicitudes del 01/12 al 08/12/2026». El contrato del catálogo exige que
  todas las fuentes del radar lleven la fecha del radar, así que cambiar una obliga a comprobar el radar entero: va lo
  primero en el próximo ciclo.
- **Fichas que vencen**: 19 el 16/12, 9 el 17/12, 2 el 18/12 y 4 el 19/12 (comprobadas entre el 26/11 y el 04/12).
  Releerlas en el próximo ciclo (objetivo, 15 días por delante).
- **CONDA devolo** cierra el 10/12 (leída el 08/12 a las 12:41 UTC: «2 Tage», 387.250 € de 500.000 €, 75 inversores).
  Su tarjeta deja de enseñar cifras sola el 11/12 a las 00:00 de España; retirarla en el ciclo del 11/12. Su aviso
  («…La campaña de devolo acaba el 10/12») está en la cola.

## Pruebas y publicación

- Ensayo local (PGlite): 16 pruebas y 6 casos de fallo, correcto. gitleaks 8.30.1: sin fugas. `npm test`: exit 0.
- Vigía antes de aplicar: solo mTBILL y Boss Info (ya anotadas) y una orden de compra de Brickwise al mismo precio.
- PR #368 (catálogo, noticias y relojes), CI en verde, unido. «Aplicar catálogo» en verde; lectura como visitante
  después: revisión `41fcbe34`, 124 plataformas y 48 ofertas (31/13/4).
- Una retirada no borra antes de aplicar las ilustraciones generadas ni las páginas de la ficha: en el primer PR
  salen solo `fichas.json`, `fotos.json` y la foto; lo demás, después de aplicar (como el 02/12).

## Avisos

La cola tenía 12 avisos esperando a la 01:57 (hora de España) del 08/12 y los cinco de este ciclo habrían salido
entre el 09/12 y el 10/12. Víctor lo cortó por la tarde: «empieza de los de hoy. Si los de ayer se pasaron, pues ya
están pasados… Quita los de la cola y empieza a partir de hoy». Hecho: los 10 de ayer que aún esperaban (52 a 61) se
retiraron con la acción nueva `vaciar-cola`, y los cinco de hoy salen hoy: Bitcoin a las 14 h (comprobado: salió a
las 14:00:00), el catálogo (Kioicho y Bulgaria) a las 16 h, Broadridge a las 18 h, HKEX a las 20 h y Londres 2028 a
las 22 h. El sexto (el plazo de CONDA devolo) sale el 09/12 a las 10 h si para entonces no hay avisos nuevos.

**Regla que queda** (migración 44, aplicada de nuevo): cada día salen primero los avisos encolados ese día; lo que
quedó de ayer solo puede salir a las 10 y a las 12 y solo si no hay nuevos; lo anterior no sale. `encolar-avisos.mjs`
no deja encolar más de los turnos que quedan hoy más dos.

Por la tarde, por orden de Víctor («Última noticia del día que se lanza a las 10… de la noche»), los avisos pasan a
salir a las 10, 12, 14, 16, 18, 20 y 22 h de España (antes, de 9 a 21).

Comprobado de paso que el reloj cuadra: de los 12 avisos que esperaban de madrugada quedaban 10 a las 12:43, es
decir, salió uno a las 9 y otro a las 11, hora de España.

## Publicación

PR #369 (después de aplicar y sello), CI en verde. «Publicar web» en revisión y en producción: https://rwadar.app
sirve las noticias del 08/12 y la revisión `41fcbe34`; la ficha de Kioicho da 404; Cartagena 16 sigue la primera
(visto a 390 y 1366 px). «OTA Android» sobre la 1.4.3, publicada.
