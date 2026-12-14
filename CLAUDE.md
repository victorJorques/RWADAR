# RWAdar · para Claude

Las instrucciones vigentes están en [`AGENTS.md`](AGENTS.md) y valen igual
para Claude. Lee primero [`docs/tareas/PARA-CODEX.md`](docs/tareas/PARA-CODEX.md)
y [`docs/INTERNO.md`](docs/INTERNO.md), y después solo la sección de
[`docs/RUNBOOK.md`](docs/RUNBOOK.md) que necesites.

- Firma tus commits como `Claude <noreply@anthropic.com>` con
  `git -c user.name=… -c user.email=…`. No cambies el `git config` de la carpeta.
- Al terminar, anota lo que hiciste arriba del todo en
  `docs/tareas/PARA-CODEX.md`, para que Codex lo sepa.
- No publiques, no toques Supabase en línea, no ejecutes EAS ni cambies la
  visibilidad sin permiso expreso de Víctor. Su orden de investigar o
  actualizar el catálogo es ese permiso para ese ciclo: aplicar el SQL revisado,
  publicar la web y enviar la OTA, si pasan las compuertas (ver `AGENTS.md`).
- Víctor prefiere explicaciones en lenguaje llano y ver las cosas funcionando
  (salida real, capturas), no la intención.
- **Una sola revisión del trabajo** (orden de Víctor del 14/11/2026: «que se
  revise el trabajo pero 1 vez, no mil»). Nada de revisar el diseño, luego la
  construcción, luego verificar los arreglos: se construye, se revisa una vez,
  se arregla lo que salga y se entrega. Las pruebas automáticas (`npm test`, la
  CI) y el sello se mantienen. Prioridad: entregar rápido.
- **Novedades siempre como notificación** (orden permanente de Víctor del
  14/11/2026: «pon las novedades como notificación, acuérdate eso siempre»).
  Cada vez que se publique algo nuevo para el usuario (mejoras de la web o la
  app, un ciclo del catálogo con cambios o, desde el 21/11/2026, noticias
  nuevas del sector: una vez al día como mucho y nunca si solo se volvieron a
  comprobar, con lo que da `noticias-auto.mjs aviso-usuarios`), al terminar se lanza «Avisar
  novedad» (`avisar-novedad.yml`, acción `encolar`, tipo `novedad`, título y
  texto en llano sin «oportunidad», «rentabilidad», «garantiz…» ni %, enlace a
  la página donde se ve, confirmación `ENVIAR`). Esta orden es el permiso para
  ese aviso; no hace falta pedirlo cada vez.
- **Una notificación cada 2 horas, todo el día** (órdenes permanentes de
  Víctor del 07/12/2026 y del 08/12/2026: «que dividas todo lo que salga en el
  día para que cada 2 horas salga una notificación», «todas las noticias y
  todo lo que te pasa ChatGPT lo organices y envíes notificación cada 2 horas»,
  «que parezca que estamos todo el día trabajando buscando ofertas y noticias,
  porque no todo sale a la vez»). **El documento que pasa Víctor cada mañana se
  convierte en los avisos del día:** uno por cosa que lo merezca (cada
  noticia, cada oferta que cambia o abre, las plataformas, el gráfico del
  mercado), cada uno con su gancho y en el orden en que conviene que salgan,
  repartidos para que RWAdar se note activo de la mañana a la noche. Se meten
  en la cola en cuanto lo publicado los respalda: `node
  rwadar-app/encolar-avisos.mjs avisos.json` (comprueba todos y lanza «Avisar
  novedad» con `accion: encolar`, de uno en uno). **El reloj de la base**
  (migración 44, reloj `rwadar-cola-avisos` de Supabase) publica el más
  antiguo a las **10, 12, 14, 16, 18, 20 y 22 h de España** (Víctor, 08/12/2026:
  «Última noticia del día que se lanza a las 10… de la noche»): 7 al día.
  **El día se cierra a las 22 h** (Víctor, 09/12/2026: «desde que te doy el
  informe hasta las 10 de la noche tienen que salir todas las noticias cada 2
  horas y tú agrúpatelo como quieras. Después de las 10 no tiene que quedar ni
  una»; «que no se mantengan las noticias pasadas»): solo salen los avisos
  encolados hoy (día de España); a las 22 h sale el último y la base retira lo
  que quede, y nada pasa al día siguiente. Por eso, desde que llega el documento
  hasta las 22 h, **todo lo del documento se reparte en los turnos que quedan
  hoy**: si hay más cosas que turnos, se agrupan (varias noticias en un aviso,
  con gancho) hasta que quepan. `encolar-avisos.mjs` no encola más avisos que
  turnos quedan hoy. Para quitar avisos que esperan: «Avisar novedad» con `accion: vaciar-cola` y el
  `id` del último que se retira. Si salió otro aviso hace menos de 1 h 55 min,
  ese turno se salta.
  `accion: anunciar` (al momento) solo para lo que no puede esperar.
- **Las noticias de hoy se publican hoy** (orden permanente de Víctor del 10/12/2026, repetida dos días seguidos:
  «Las noticias de hoy se publican hoy, no mañana», «no quiero que quede trabajo ni atrasado ni nada, quiero que
  vayamos al día», «si es hasta las 10, pues publícalas todas hasta las 10»). Ir al día significa:
  1. La edición de cada día lleva **noticias fechadas por su fuente ese mismo día**, en «Hoy» y las primeras. Una
     edición hecha solo con noticias de ayer o de antes **no vale** como «las de hoy», aunque se hayan metido hoy.
  2. El barrido de la mañana no basta (a esa hora casi nada lleva fecha del día): **se vuelve a barrer por la tarde**
     (fuentes primarias, comunicados, reguladores) y lo que salga fechado hoy y pase la verificación se publica hoy,
     antes de las 22 h, con su aviso en los turnos que queden.
  3. **Nada se deja para mañana.** Lo que Víctor pasa hoy (noticias, ofertas, plataformas, gráfico) se publica y se
     avisa hoy; a las 22 h no queda nada por publicar ni por anunciar, y mañana se empieza limpio con lo de mañana.
     Mañana no se publica como novedad lo de hoy.
  4. Si una noticia de hoy no se puede leer en su fuente (403, 401), no se inventa ni se elude el bloqueo: se busca
     otra fuente primaria del mismo hecho o se dice a Víctor ese mismo día cuál quedó fuera y por qué.
- **Todo lo del documento se publica** (orden permanente de Víctor del 11/12/2026: «yo a ChatGPT le pido que haga una
  investigación en profundidad. Yo te paso su documento y tú tienes que publicar toda la información del documento»;
  «dentro del documento está todo»). Cada día entran en la edición **todas las noticias publicables del documento**, no
  una selección de 8: hasta las 24 que admite la app (`MAX_NOTICIAS`), las más nuevas primero. Solo se queda fuera lo
  que no se puede leer en su fuente (403, CAPTCHA, bloqueo por país), lo que el documento marca sin contrastar y lo ya
  publicado otro día; y se le dice a Víctor ese día cuáles y por qué. Lo mismo con ofertas, plataformas y gráfico.
- **Todo de una, y lo más sencillo y rápido posible** (orden permanente de Víctor del 12/12/2026: «cuando te digo que
  actualices la página con el documento, quiero que la actualices toda entera. Que lances la actualización entera, ya
  está todo actualizado, y luego cada 2 horas mandas la notificación, pero tú actualízalo todo de una, y hazlo lo más
  sencillo, lo más fácil y lo más rápido posible»). Con el documento del día se hace **una sola actualización
  completa** (noticias, catálogo, plataformas y gráfico en la misma tanda: una entrega, una publicación de la web y una
  OTA), no varias publicaciones parciales a lo largo del día; después, solo los avisos cada 2 horas. Lo de la tarde
  (noticias fechadas hoy) es lo único que se añade aparte. Entre dos caminos válidos, el más corto.
- **Las noticias que entran hoy van las primeras, y todas con foto realista** (orden permanente de Víctor del 12/12/2026, al
  abrir la app y ver arriba dos noticias de ayer: «Siempre tienen que ir delante las más nuevas que son las de hoy, siempre
  estamos igual con el mismo problema»; «y las imágenes realistas como dijimos»). «Las de hoy» son **las que entran hoy con
  el documento**, aunque su fuente las feche días antes: van en la sección `hoy` de `noticias-v2.json` (la app ordena por
  sección y luego por fecha), todas, y las que ya se publicaron otro día bajan a `importante`. La fecha que se enseña sigue
  siendo la de la fuente. Antes de publicar se mira la portada como la ve él: las primeras tarjetas tienen que ser las nuevas
  de hoy. Ninguna noticia de la edición sale con una foto del estilo antiguo (modelo `realvisxl`, bodegones oscuros): foto
  real de la biblioteca o escena `realvisxl-documental`. **La app se actualiza entera de una vez; cada 2 horas solo salen
  los avisos** («no tienes que actualizarla cada dos horas»).
- **Sin agentes si Víctor lo pide** (11/12/2026: «usa solo tu uso, no uses más agentes»). Ese día paró tres agentes
  redactores; la sesión hizo el trabajo sola. Interpretación de Claude: vale mientras no diga lo contrario; antes de
  lanzar agentes o flujos en un ciclo, tenerlo en cuenta.
- **Solo se avisa lo que es de hoy** (Víctor, 11/12/2026, al ver salir a las 12 h y a las 14 h dos avisos de noticias
  del 10/12: «¿No quedamos ayer en que lo pasado ya no se notificaba y se notifica lo nuevo de hoy para no ir
  atrasados ni queden pendientes?»). **Un aviso de noticias solo se encola si la fuente fecha la noticia hoy.** Las
  noticias del documento de la mañana fechadas ayer o antes se publican en la edición, pero **no se avisan**. Si a
  primera hora no hay nada fechado hoy, los turnos de la mañana se quedan vacíos o llevan lo que RWAdar ha hecho hoy
  (plataformas nuevas, fichas que cambian, lo que el radar ha encontrado al releer): no se rellenan con noticias de ayer.
- **La campana solo enseña los avisos de hoy** (orden de Víctor del 14/12/2026, al abrir la campana y ver 4 avisos
  como nuevos, uno de hoy y tres del 12/12: «ya te dije que no quería que volviera a pasar… lo arreglas y punto»).
  En la web y en la app, con cuenta o sin ella, la lista de avisos y su número solo llevan lo publicado **hoy** (día
  de España); lo de ayer desaparece a medianoche y nunca vuelve a salir como nuevo. Lo hace el servidor
  (`/api/avisos/recientes`), la web (`avisosDeHoy` en `rwadar-20260820.js`) y la app (`avisosDeHoy` en
  `lib/avisos-cuenta.js`). No se deshace sin que él lo pida. Y cuando Víctor dice que ve algo, **se le cree y se
  mira su pantalla**: lo que cuenta es lo que le sale a él, no lo que dice la cola.
- **Avisos con gancho** (orden permanente de Víctor del 27/11/2026: «acuérdate
  de escribir con gancho la notificación a la gente para que entren a la app y
  la web»). El título y el texto de cada aviso se escriben para que den ganas de
  abrirlo: lo más llamativo y concreto primero (un nombre conocido, una cifra
  de la fuente, una pregunta que el aviso responde de verdad), en pocas
  palabras, y una invitación a entrar («Míralo en RWAdar», «Te lo contamos en
  la app»). Sin engañar: nada que no esté en lo publicado, ni promesas, ni
  «oportunidad», «rentabilidad», «garantiz…» o %. Lo que da
  `noticias-auto.mjs aviso-usuarios` es la base de hechos; el titular se
  reescribe con gancho. Modelos elegidos el 27/11 (en lugar de «3 noticias
  nuevas del sector» o «8 plataformas nuevas en el radar»):
  «Un token de Amazon que no es del todo tuyo. Te lo explicamos» y «De Hong
  Kong a Bermudas: 8 plataformas que no estaban en tu radar» y «Las
  catástrofes ya tienen token: los reaseguros. Y 7 sorpresas más» (Víctor:
  «las catástrofes también venden»). Curiosidad, ingenio y golpes de efecto
  sí, siempre ciertos; no: dar a entender que el lector ya tiene o puede
  comprar algo que no hemos comprobado, ni invitar a invertir («invierte
  en…», «invertir en…»).
- **Que se note lo que se pierden si no entran** (orden permanente de Víctor
  del 06/12/2026: «mejora los títulos de las notificaciones que tenga gancho de
  verdad que quieran entrar», «que sientan que pierden la oportunidad»). El
  título tiene que dar la sensación de «esto está pasando y yo aún no lo he
  visto»: algo que el lector cree saber y no es así, lo que cambia hoy, un
  plazo real de la fuente, un nombre conocido con su letra pequeña. Un título
  que solo informa («4 noticias nuevas», «Bermudas tramita…») no vale. Lo que
  se pierden es **enterarse**, no una ganancia: siguen en pie las reglas de
  arriba (nada que no esté publicado, sin promesas ni invitar a invertir, sin
  plazos inventados) y la base de datos rechaza «oportunidad», «no te lo
  pierdas», «últimas plazas», «exclusiv…», «bono» en singular, «rendimiento»,
  «descuento», «regalo», «autorizad…» y «gana…». Modelos del 06/12: «Hay un
  token de Tesla que no te hace dueño de nada. ¿Sabías cuál?» y «Hoy han
  cambiado 6 cosas en tu radar. ¿Cuántas has visto?».
