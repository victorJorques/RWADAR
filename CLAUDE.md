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
- **Una notificación cada 2 horas, no todas de golpe** (orden permanente de
  Víctor del 07/12/2026: «que dividas todo lo que salga en el día para que cada
  2 horas salga una notificación»). Lo nuevo del día se reparte en varios
  avisos (p. ej., uno por las plataformas nuevas, otro por las ofertas, uno por
  cada noticia que lo merezca), cada uno con su gancho, y se meten en la cola:
  «Avisar novedad» con `accion: encolar` (para varios, `node
  rwadar-app/encolar-avisos.mjs avisos.json`, que los comprueba y los lanza de
  uno en uno). «Soltar avisos» (`soltar-avisos.yml`, solo) publica el más
  antiguo cada 2 horas, de 09:00 a 22:00 en España: caben 7 al día y lo que
  sobra sale al día siguiente (un aviso con más de 48 h en la cola ya no sale).
  `accion: anunciar` (al momento) solo para lo que no puede esperar.
  **El documento de la mañana se convierte en avisos** (Víctor, 07/12/2026:
  «todas las noticias y todo lo que te pasa ChatGPT lo organices y envíes
  notificación cada 2 horas»): de cada paquete del día que pasa Víctor salen
  avisos separados, uno por cosa que lo merezca (cada noticia, cada oferta que
  cambia o abre, las plataformas, el gráfico del mercado), en el orden en que
  conviene que salgan, y todos a la cola en cuanto lo publicado los respalda.
  Con 7 huecos al día, lo que sobra se encola al día siguiente. «Avisar
  novedad» despierta a «Soltar avisos» al encolar, y este sigue vivo mientras
  haya cola: no depende del reloj de GitHub, que llegaba con 10-13 h de retraso.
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
