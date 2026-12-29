# Cómo se actualiza RWAdar: todas las normas

Se carga solo en cada chat nuevo, porque `CLAUDE.md` lo importa. Víctor (14/12/2026): «no me creo que abra un nuevo chat y
se te olvide siempre todo». **Cada norma nueva o corrección de Víctor se añade aquí el mismo día, en una línea.**
Las palabras exactas de cada orden están en `CLAUDE.md`.

## 1. Cuando Víctor pasa el documento y dice «actualiza»

- **Su orden es el permiso de ese ciclo:** aplicar el catálogo, publicar la web, enviar la OTA y avisar.
- **Se actualiza TODO lo del documento, de una vez:** noticias, ofertas (nuevas, cambiadas, caducadas o cerradas),
  plataformas, gráfico y radar.
  - Nada se deja para otro día ni «para el siguiente ciclo».
  - «Solo actualiza la información» también significa todo.
- **Una sola tanda:** una entrega del catálogo, una publicación de la web (revisión → comprobar → producción →
  comprobar) y una OTA. Después, solo los avisos cada 2 horas. Por la tarde solo se añaden las noticias fechadas hoy.
- **Solo queda fuera** lo que no se puede leer en su fuente (403, CAPTCHA, bloqueo por país), lo que el documento marca
  sin contrastar y lo ya publicado. Ese mismo día se le dice a Víctor qué quedó fuera y por qué.
- **Sin agentes** (11/12: «usa solo tu uso, no uses más agentes»), salvo que él diga lo contrario. Lo más simple y
  rápido, gastando poco uso.
- **Una sola revisión** del trabajo. Las pruebas (`npm test`, la CI) y el sello sí se mantienen.

- **Lo automático va con programas y API, sin gastar uso de IA** (Víctor, 21/12: «crea los apis eso si no estamos gastando
  uso de la IA»). Qué va solo y qué falta: `docs/tareas/AUTOMATICO-DIARIO.md`.

## 2. Fuentes y datos

- Cada dato, con su fuente leída hoy como visitante: `leer.mjs`, con URL, hora UTC, código HTTP y SHA-256.
- **Nunca** se falsea el agente (`-A`, `User-Agent`, `userAgent`): lo bloquea un control del proyecto.
- No se eluden 403, CAPTCHA, VPN, cuentas ni API internas.
- Un dato que no se puede comprobar no se publica: un hueco vale, un dato inventado no.
- Ninguna plataforma se descarta sin una fuente citable. Las licencias son las que declara cada plataforma.
- En las copias de las fuentes no van nombres de personas.
- Nada secreto en Git: gitleaks antes del PR.
- **Si una fuente del radar pone un reto anti-bots** (DTCC, 20/12: 429 de Vercel toda la mañana), no se elude. Como la base
  exige leer hoy todas las fuentes del radar para cambiarlo, ese día sale la entrega documental (ofertas y noticias, radar
  igual) y las plataformas y cifras del radar van en la entrega siguiente, cuando la fuente se deje leer.

## 3. Ofertas

- Cada ficha vale **15 días** desde que se comprueba. **Si su web da una fecha de cierre, vale hasta ese día**; si ya
  cerró, se retira.
- **Antes de que venzan, se releen.** Si no, la base retira la tarjeta.
- **Cartagena 16 está retirada de la web y de las apps desde el 17/12** (orden de Víctor). No vuelve sin orden suya. Sus enlaces
  viejos llevan a la ficha de Hausera (`_redirects` y `OFERTAS_TRASLADADAS` en `rwadar-acceso/compilar.cjs`).
- **Hausera, como plataforma, sigue la primera** hasta el 23/12: no se toca sin orden de Víctor.
- **Si hoy solo se retira una oferta y no se relee nada,** la entrega lleva la fecha de la última (`2026-12-16.3`, no `2026-12-17`):
  el contrato del catálogo exige que la carpeta coincida con el último corte documental.
- **Rentabilidad:** solo si la fuente la da. Reventa y «en camino» no llevan rentabilidad ni precio principal.
- **España y países:** nunca se da un país por disponible solo porque no esté excluido; lo que no consta queda «sin
  confirmar».
- **Descripción de una oferta nueva:** acaba en `Qué se adquiere: <característica>`.
- **Mínimo de una tarjeta:** «Desde X € la participación en reventa (DD/MM)». Nunca «por token».
- **`salidaCorta` sin «%».**
- **Una oferta nueva lleva** su foto RealVisXL, su ficha, sus países, su transparencia y su inglés. Si no da tiempo
  con calidad, no entra hoy.
- **Al retirar una oferta:**
  - Antes de aplicar, se quitan su entrada en `fichas.json` y en `fotos.json`, y su foto fuente.
  - Después de aplicar, sus ilustraciones y sus páginas (`generar.mjs`, `despues-de-aplicar.mjs` y `git rm`).

## 4. Plataformas y radar

- Cada plataforma nueva lleva su portada RealVisXL y su fecha de alta (`altas.mjs`). Las más nuevas van primero.
- Si cambia un texto del radar, se comprueban todas sus fuentes ese día.
- **Una migración de textos del radar se aplica antes de sincronizar** (17/12): si va después, «Publicar web» se para con el
  árbol sucio y hay que sincronizar, sellar y unir otra vez.
- Los textos del radar sin inglés se traducen en `textos-en.json`.
- **Si el radar no cambia (DTCC bloqueado), se le dice a Víctor en la primera línea** (21/12, tras preguntar «hay plataformas nuevas,
  ofertas nuevas…?»): qué hay nuevo y qué no, cada bloque con un sí o un no.

## 5. Noticias

- Todas las publicables del documento, hasta 24.
- **Las que entran hoy van en la sección `hoy` y las primeras**, aunque su fuente las feche antes. Las de otros días
  bajan a `importante`. Se enseña la fecha de la fuente.
- Por la tarde, otro barrido: lo fechado hoy por su fuente se publica antes de las 22 h.
- Titular con gancho, sin engañar.
- **Fotos realistas:**
  - primero, una foto real de Wikimedia, con su crédito;
  - si no, una escena `realvisxl-documental`;
  - **nunca** el estilo antiguo `realvisxl` (bodegones oscuros);
  - ninguna se repite en la misma edición, y cada imagen se mira antes de publicarla.

## 6. Gráfico

- **Antes de «Publicar web», se lanza a mano «Foto diaria de la tokenización».** Si no, el gráfico sale con el dato de
  ayer.
- Tras publicar, se mira que el punto de hoy tenga sentido. El 14/12, CoinGecko dio una lectura incompleta que pintaba
  una caída falsa; `foto-diaria.mjs` ya la rechaza.
- **Se mira también la cifra del total, no solo el gráfico** (27/12): CoinGecko dejó a cero el crédito privado y la portada marcaba 23.240 millones
  en vez de 53.000. `/api/tokenizacion` ya rechaza esa lectura y enseña la última completa, con su fecha.
- «Foto diaria» puede acabar en verde sin rehacer la serie de **/mercado/** («se acabó el tiempo para la serie diaria. Se
  conserva la anterior», 20/12). Se mira su registro; si pasa, se relanza y se vuelve a publicar la web.

## 7. Publicar el catálogo (orden fijo)

- **Antes de sellar, `node rwadar-app/sincronizar.js`, aunque el catálogo no cambie** (25/12): si una ficha venció la víspera, la base la da sin
  cifras, el árbol queda sucio y «Publicar web» se para.

1. Cerrojo de las noticias: crear la rama `claude/cerrojo-ciclo-<fecha>`.
2. Entrega en `rwadar-app/data/verificaciones/<fecha>-v2/`: `preparar-entrega.mjs` y `comprobar-entrega.mjs` (PGlite).
   - `comprobar-entrega.mjs` lleva en `LOTES` la entrega anterior y en `MIGRACIONES_TRAS_LOTE` sus migraciones.
3. `npm test`, PR, CI verde, unir.
4. Vigía y lectura como visitante; después, «Aplicar catálogo» con la fecha.
5. Lectura como visitante otra vez: revisión nueva y recuentos. **Se guarda en `<ciclo>/lectura-despues-de-aplicar/`**,
   porque una prueba la necesita.
6. Rama nueva desde `main`. Se ejecutan, en orden:
   1. `sincronizar.js`
   2. `despues-de-aplicar.mjs`
   3. `volcar-seed.js`
   4. `transparencia.mjs`
   5. `altas.mjs`
   6. `textos-en.cjs --comprobar`
   7. `rwadar-fichas-en.js --faltan`: se traducen las frases que falten en `rwadar-fichas-en.json` y se borra el
      archivo de faltan.
   8. `rwadar-fichas.js`
   9. `npm test`
7. **`rwadar-site/index.html` (la portada prepintada) la rehace `npm test`: se confirma, no se revierte.** Si no,
   «Publicar web» falla.
8. Commit y después el sello: `sellar.cjs "nota que explique el alcance"`, con `estado.json` en un commit aparte.
   Luego PR, CI y unir.
9. «Publicar web»:
   1. `preview`, comprobado en vivo a 390 y 1366 px;
   2. `produccion`, comprobado igual en `rwadar.app`.
10. «Actualización OTA (Android e iPhone)» (`ota-android.yml`, plataforma `ambas`) si cambió `rwadar-movil/` o
    `transparencia.json`. Bases: Android 1.4.3 (25) `c93c627…` e iPhone 1.4.3 (2) `b9e3899…`; antes se
    pasa `comprobar-ota-compatible.cjs`.
11. «Limpiar ramas» con `BORRAR` e `incluir_cerrojos=si`. Después se comprueba que no queda ningún cerrojo.

## 8. Avisos

- Uno por turno: **8, 10, 12, 14, 16, 18, 20 y 22 h** de España. El día se cierra a las 22 h y nada pasa a mañana.
- **El único orden que importa es el día** (Víctor, 16/12: «Si es el día 14, la noticia sale el día 14»). Lo de hoy sale
  hoy, sin falta; el orden dentro del día da igual. Los avisos se encolan en el mismo momento en que se publica la web,
  nunca al final, y el primero sale al momento con «Avisar novedad» › `publicar-retenido` y su `id`.
- **El primer aviso es el de la propia actualización** (Víctor, 24/12: «una vez se mande la actualización, ese es el primer aviso, y
  luego ya conforme haya más, pues se van añadiendo»). En cuanto la web está en producción y la OTA enviada: «Avisar novedad» ›
  `anunciar`, tipo `actualizacion`, con lo que hay nuevo. Es aparte de los de cada 2 horas. El reloj se salta el turno siguiente si cae a menos
  de 1 h 55 min: el aviso que tocaba se suelta a mano (`publicar-retenido`, su `id`) a esa hora, no más tarde de y cinco.
  - **Anuncia lo nuevo, no que «ya está actualizado»** (Víctor, 24/12, al ver «RWAdar acaba de actualizarse»: «no digas que ya está
    actualizado y ya, sino eso anuncia pues la nueva actualización»). El título lleva lo que trae: «Nueva actualización: J.P. Morgan entra
    en el radar, con 6 plataformas y 4 ofertas más».
- Se encolan con `node rwadar-app/encolar-avisos.mjs avisos.json`; antes se hace el ensayo con `--ensayo`.
- `encolar-avisos.mjs` tiene que decir «N aviso(s) en la cola». Si no imprime nada, no ha encolado nada (16/12, Windows).
- **Solo lo de hoy:** un aviso de noticias solo si su fuente la fecha hoy. Si no hay nada de hoy, el turno lleva lo
  que RWAdar hizo hoy o se queda vacío.
- **La campana solo enseña y cuenta lo de hoy.**
  - Para abrirla con Playwright, el contexto lleva `serviceWorkers: 'block'` (28/12): si no, el navegador de pruebas se cierra al pulsarla y no es fallo de la web.
- **La campana no prueba que llegue al móvil** (15/12). Si a Víctor no le salta, «Avisos a registrados (base)» ›
  `prueba-webpush` dice si su móvil está apuntado; si no, se activa en su iPhone **desde la web añadida a la pantalla de
  inicio** (Safari › Compartir › «Añadir a pantalla de inicio»), Perfil › «Activar notificaciones». En iPhone la app
  nativa no recibía notificaciones hasta la 1.4.3: no se le manda a «su icono» sin decir cuál.
- **Víctor quiere los avisos en la app de iPhone (TestFlight), no en el navegador** (15/12). La app los activa desde la
  1.4.3; Expo tiene la clave de Apple (lo dice «Consultar EAS»). Con la app y la web a la vez, llegan dos veces.
- **Con Víctor, siempre en castellano** (15/12: «Castellano acuérdate»). Y su «hazlo» o «te doy permiso de todo» vale
  para unir, publicar la web y enviar la OTA de ese arreglo sin volver a preguntar.
- **Gancho de verdad:** lo que el lector se pierde es enterarse.
  - Nada que no esté publicado, sin promesas y sin invitar a invertir.
  - Sin dar a entender que se puede comprar lo que no se ha comprobado.
  - Vetadas: «oportunidad», «rentabilidad», «garantiz…», «%», «rendimiento», «sin riesgo», «exclusiv…», «últimas
    plazas», «no te lo pierdas», «gana…», «regalo», «bono» (en singular), «descuento» y «autorizad…».
  - El enlace va a `https://rwadar.pages.dev/…`.

## 8 bis. La interfaz (23/12/2026)

- **Manda el prototipo navegable que pasó Víctor el 23/12** («aquí tienes como se tiene que ver todo»). Toda pantalla nueva o
  cambiada se compara con él, en captura de móvil y de ordenador, **antes** de enseñarla: el 23/12 se quejó de que «en las
  capturas no se veía como se debería ver».
  - **La vigente es la versión 22** (Víctor, 25/12/2026: la pasó con «Actualiza Rwadar»). Si llega un prototipo en vez del documento, la
    orden es ponerlo en la web y en la app con los datos reales, nunca con sus cifras de ejemplo.
- Cabecera, pie y barra de abajo: solo en `rwadar-cabecera.js` (`node rwadar-cabecera.js`; `--comprobar`). La barra es
  Inicio, Ofertas, Guardados, Academy y Perfil. Los estilos nuevos, en `interfaz-20261223.css`, con la letra en rem.
- **Una captura en el navegador no prueba cómo se ve en el iPhone** (23/12: una oferta salía alargada y tapaba las demás). Todo
  cambio de diseño de la app se pasa además por `yoga-layout`, el motor de medidas del móvil, antes de la OTA (PARA-CODEX, 141).
- **La cabecera se mira también con la campana encendida** (25/12), a 320, 360, 375 y 390 px: solo sale si hay avisos de hoy, y en local no hay.
- **«Todas» enseña todas las ofertas**, sin nada plegado (Víctor, 23/12: «Que se vean todas las ofertas»).
- **Hoy no se cobra nada** (Víctor, 23/12): no se escribe que se prepara publicidad ni se le ponen cobros como pendientes.
- **Redes: solo las que existen** (X, LinkedIn e Instagram). Instagram es `@rwadares` (Víctor la dio el 28/12) y va **solo en Inicio**, en «Sigue el radar
  cada día»; el pie sigue con X y LinkedIn. YouTube y Telegram se añaden cuando Víctor dé su dirección.
- **Inicio es el del vídeo de Víctor del 28/12** («que inicio se vea así pero funcionando todos los botones»): portada, herramientas, radar, redes con el
  Reel, noticias en filas cortas, mercado, «Lo último en {país}» con «Ver mi selección», semana (solo con algo guardado), briefing, categorías, Academy,
  plataformas, calculadora, «Nos dejan pronto / Recién llegadas» y colaboradoras. Sus cifras de ejemplo no se copian: van los datos reales.
- **El Reel de Instagram** (Víctor, 28/12: «que se vea directamente desde la pestaña y pulsando dos veces o al icono de Instagram que te lleve ya a la
  página de insta»). Instagram no deja reproducir sus vídeos dentro de otra página: hace falta **el archivo del vídeo**. Con él en
  `rwadar-site/assets/inicio/` (nombre en `REEL.video` de `rwadar-cabecera.js`, y en la lista de `rwadar-publicacion-segura.js`),
  `node rwadar-cabecera.js` pone el reproductor: un toque lo reproduce o lo para, dos abren Instagram. Sin él, la portada abre el Reel en Instagram.
  El vídeo nunca se saca de Instagram con sus API internas. Un Reel nuevo: cambiar `REEL` (web) y `REDES.reel` con su portada (app).
- **El vídeo de redes se reproduce en la web y en la app, y además lleva a Instagram** (Víctor, 29/12). La app ya tiene su reproductor
  (`RedesInicio.js`, `REDES.reelVideo`); sigue apagado hasta tener el archivo. Con él: primero la web, después su dirección en la app y OTA.
- **Academy y Perfil son los del boceto de Víctor del 28/12** («actualízalo así y que funcione todo a la perfección»), en la web y en la app. En Perfil,
  de «Cómo lo ves» hacia abajo no se toca («Accesibilidad déjalo como está»). Las filas de la Academy usan `tituloCorto` de `academy.json`.
- **Si una sesión se corta con avisos en la cola, lo primero al volver es mirar la campana y la cola** (29/12: el aviso de las 20 h del 28/12 no salió).
- **Antes de publicar Inicio se pulsan todos sus botones** con un navegador (28/12): los de dentro de un plegable, con el plegable abierto.
- Guardar una oferta funciona sin cuenta. `/para-empresas` sigue sin enlazarse (04/11).
- Un archivo nuevo en la raíz hay que admitirlo en `.gitignore` (es una lista blanca): si no, no entra en Git.
- Al terminar una publicación grande, los avisos push de lo nuevo (Víctor, 23/12).

## 9. Antes de decir «hecho»

1. Visto en producción, en un móvil y como visitante: portada, noticias, fichas tocadas, gráfico y campana.
2. El documento repasado entero contra lo publicado: nada fuera sin decirlo.
3. Avisos en la cola para los turnos de hoy.
4. OTA enviada si cambió la app.
   - **Lo nuevo de la portada va en la web y en la app** (Víctor, 16/12, al no ver la franja de redes en la app: «yo entro en
     la app y no lo veo, no lo has hecho»). Se comprueba en las dos antes de decir «hecho».
5. Entrada arriba del todo en `docs/tareas/PARA-CODEX.md` y, si Víctor corrigió algo, una línea nueva aquí.
6. **A Víctor, en llano y corto:** qué se publicó, qué quedó fuera y por qué, y qué vence pronto. Sin excusas: el
   arreglo y la prueba.

## 10. Git

- **Siempre sobre la última versión** (Víctor, 16/12: «Lo que no está no lo puedes tener… te tendrás que esperar a que
  salga la nueva actualización para trabajar sobre la nueva»). Si otra sesión está publicando, se espera a su aviso; luego
  se baja `main` en ese momento, se abre la rama desde ahí y se aplica encima solo lo propio. Nunca se da por buena una
  copia montada antes.
- Commits firmados con `git -c user.name="Claude" -c user.email="noreply@anthropic.com"`.
- Nunca se reescribe la historia.
- No se cambia el `git config` de la carpeta.
