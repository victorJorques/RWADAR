# Segunda actualización del 16/12/2026 (ciclo `2026-12-16.2`) · encargo para la sesión del ordenador

Dejado por la sesión en la nube (Claude, 16/12, hacia las 14:30 peninsulares), que **no puede hacerlo**: desde allí no
se llega a las fuentes (solo GitHub y registros de paquetes) ni al modelo de las fotos (RealVisXL). Lo hace entero la
sesión del ordenador de la dirección, en **una sola actualización**, en cuanto le diga «empieza».

## La orden, con sus palabras (16/12)

- 13:52, con el paquete V4: «añade esto a la actualización también con notificaciones y todo».
- 13:53: «ofertas noticias plataformas y gráfico todo bien actualizado».
- 14:17: «déjame todo preparado para que le diga empieza a mi ordenador y lo haga todo ya sin que falte nada, no me la
  líes».

**Esa orden es el permiso de este ciclo** (NORMAS §1): aplicar el catálogo, publicar la web, enviar la OTA y avisar,
sin volver a preguntar. Lo único que necesita su confirmación aparte es retirar Cartagena 16 el 17/12 (ver abajo).

## Qué hay que leer

- `PAQUETE-V4.md` (en esta carpeta): el paquete consolidado V4, corte 10:38 UTC del 16/12. Sustituye a los anteriores.
  Copia literal del que pasó la dirección (SHA-256 del original `42dd1053d3554508…`), con dos nombres de personas
  recortados en la sección 4, que es agenda y no se publica. **Sus filas son pistas: cada dato entra solo si se lee hoy
  en su fuente** (`leer.mjs`, NORMAS §2).
- `docs/NORMAS-ACTUALIZAR.md` (§7 el orden fijo; §8 avisos) y la skill `investigacion-catalogo`.
- La entrada (123) de `docs/tareas/PARA-CODEX.md`: la actualización de esta mañana, el modelo de hoy (ciclo
  `2026-12-16-v2`, revisión `c521da8e`, 168 plataformas, 76 ofertas).

## De dónde se parte (ya hecho hoy después de la mañana; no rehacer)

1. **Franja «Nuestras redes» en la web**: PR #453 y sello #454, publicada en rwadar.app (revisión y producción).
2. **Aviso 112** (la franja) publicado a las 10:36 UTC. En la cola quedaban 109 (Mirae plataforma), 110 (BUIDL en Abu
   Dabi) y 111 (Mitsui), que salen en los turnos de las 12, 14 y 16 h: comprueba con «Avisar novedad» cuáles quedan.
3. OTA 49777302926 (solo textos en inglés).
4. **Franja «Nuestras redes» en la app**: `rwadar-movil/componentes/RedesInicio.js`, colocada en Inicio después de la
   cabecera, con su prueba `tests/redes-inicio.test.cjs`, ya unida a `main`. **Todavía no ha salido en ninguna OTA**: la
   OTA de este ciclo la lleva. La dirección entró en la app a las 13:51 y no la vio: después de la OTA, compruébalo.

## Qué entra (de la «Orden para Claude» del V4; todo, de una)

**Noticias** (sección `hoy`, las primeras; foto real de Wikimedia o `realvisxl-documental`; titular de ≤ 60 caracteres):
- N01 Binance bStocks BYD, GigaDevice y Pop Mart (fuente del 16). N02 Triple-A, licencia VARA (comunicado del 16; la
  licencia es del 9/12, decirlo). N03 OKX, siete acciones en token (calendario del 16; negociación el 17 y el 18).
- Mirae ya está: no duplicar. Fed: revisión a las 15:30 CET; si hay pieza verificable del 16, se publica aparte por la
  tarde (barrido de la tarde, NORMAS §5).

**Plataformas** (cada alta con su portada RealVisXL y `altas.mjs`):
- Altas: `binance-exchange-bstocks`, `dcp-dcjpy`, `openassets`.
- Completar: `ex-io` (libro secundario TBILL/USD de OpenEden) y `osl` (reembolso en el día solo para productos
  designados y profesionales).
- No: Triple-A como plataforma, Mirae ni RedStone otra vez.

**Ofertas** (cada una releída hoy; vigencia 15 días o su fecha de cierre):
- Alta: `tokinvest-franklin-onchain-usd-sgbenji` (con foto RealVisXL, ficha, países, transparencia e inglés).
- Correcciones (15): `hausera-cartagena-16` (solo el texto de estado que da el V4; nada más de Hausera), `liqi-creditos-empresas`,
  `hashkey-jx-sbi-dividendo-japon`, `tokinvest-lynxcap-bono`, `tokinvest-great-hampton-street`,
  `tokinvest-lingote-plata-record`, `prosegur-digital-gold`, `securitize-hinc`, `blackrock-hkd-digital-liquidity`,
  `osl-taikang-kaitai-usd-mmf` (con el canal EX.IO TKUSD), `aktionariat`, `robinhood-classic-stock-tokens`,
  `schindlersx-silverbits-slvr`, `exio-ustnt-bonos-tesoro-eeuu`, `kraken-xstocks`.
- Canal añadido sin clonar fondo: grBENJI en EX.IO, en `hashkey-grbenji`.
- Fuera: Holland Greentech. Sin tocar: BUIDL/ADI, ALTERNA/Mitsui, Nomura Landport y Touchstone.
- **Caducan hoy**, según la entrada (123): 15 fichas principales (entre ellas Liqi) y Cartagena 16. Las que se relean
  hoy se re-fechan; las que no, caducan. Esta mañana Liqi dio 403 (anti-bots): si sigue igual, no se elude y se dice.
- **Cartagena 16**: Hausera pidió enseñarla solo hasta el 16/12. Hoy se cambia solo su texto (V4) y **se pregunta a la
  dirección** si se retira el 17/12.

**Gráfico**: lanzar «Foto diaria de la tokenización» antes de «Publicar web» (NORMAS §6) y comprobar que no queden dos
puntos del 16. El V4 (§3) pide además que la web y la app distingan foto guardada, lectura en vivo y serie intradía, con
modo y hora junto a la cifra, y que un porcentaje no disponible no salga como 0: compruébalo y, si falla, arréglalo en
esta misma actualización.

## Avisos (NORMAS §8)

- Se encolan **en el momento de publicar la web**, y el primero sale al momento con «Avisar novedad» ›
  `publicar-retenido` y su `id`. Turnos que quedan hoy: 16, 18, 20 y 22 h (más los que queden al publicar). Si hay más
  cosas que turnos, se agrupan.
- De noticias solo las fechadas hoy por su fuente (N01, N02 y N03 lo están). Las plataformas nuevas, la ficha de
  Franklin y las correcciones van como «lo que RWAdar hizo hoy». Con gancho y sin las palabras vetadas.

## Antes de decir «hecho» (NORMAS §9)

1. Web en producción a 390 y 1366 px: portada (con la franja de redes), noticias nuevas arriba, fichas tocadas, las 3
   plataformas nuevas, gráfico y campana.
2. **La app**: la OTA enviada a las dos y la franja «Nuestras redes» visible en Inicio.
3. El V4 repasado entero contra lo publicado; lo que quede fuera, con su motivo.
4. Avisos en la cola para los turnos de hoy; la campana como visitante, solo lo de hoy.
5. Entrada arriba en `PARA-CODEX.md` y, a la dirección, el resumen corto: qué se publicó, qué quedó fuera y por qué, y
   la pregunta de Cartagena 16.
