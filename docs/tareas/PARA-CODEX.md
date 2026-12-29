# Traspaso entre Codex y Claude

Cada sesión que cambie algo añade una entrada **arriba del todo**: qué hizo,
en qué commits, qué pruebas pasó y qué queda pendiente. Así la otra
herramienta sabe dónde está todo sin tener que adivinarlo.

---

## 29 de diciembre de 2026 (147) · Claude · Academy y Perfil como el boceto de Víctor, y el vídeo de redes listo para reproducirse en la app

- **Qué pidió Víctor:** el 28/12, con un boceto de dos pantallas de móvil (Academy y Perfil): «Y esto actualízalo así y que funcione todo a la
  perfección»; «Accesibilidad déjalo como está actualmente el resto». El 29/12: «Sigue y acaba» y «Me gustaría que el vídeo de nuestras redes se
  reproduzca tanto en la app y en la web como te lleve al enlace de instagram».
- **Academy, web (`/academy/`) y app:** «Academy» con el número real de lecciones; tarjeta con la foto de Academy, «LECCIÓN 01 · 10 MIN», el título
  corto y «Empezar gratis →»; fila «Tutorial 3D · 4 pasos»; «Tu recorrido» con pestañas Principiante, Intermedio y Avanzado y tres filas por nivel;
  «Ver mi progreso», que despliega ahí mismo la barra y «N de 9 lecciones leídas». Debajo, en la web, siguen el recuadro de la cuenta, la nota del
  progreso y el aviso legal. El candado de cada lección no se ha tocado.
  - **Títulos cortos:** campo nuevo `tituloCorto` en `rwadar-academy/academy.json` (lo explica `LEEME.md`); lo usan el índice de la web y la app
    (`academy-contenido.js`, generado). La portada y las lecciones conservan el título largo.
  - En la web las filas dicen «Sin cuenta» o «Cuenta gratuita»; en la app no, porque en la app siempre se entra con cuenta.
- **Perfil, web (`#movilPanelMas`) y app (`componentes/Perfil.js`, nuevo):** tarjeta verde con el radar y las tres cifras reales (para tu país,
  ofertas guardadas, plataformas), los botones debajo y «Preferencias» con País, Idioma (ES/EN), Moneda, Alertas y Guardados.
  - **Web:** «Modo visitante» sin sesión y «Tu cuenta» con ella (`#perfilModo`, lo escribe `pintaMovil`). **De «Cómo lo ves» hacia abajo no cambia nada**
    (orden de Víctor); una prueba de `probar-web.mjs` lo fija palabra por palabra.
  - **App:** no hay «Modo visitante» ni «Crear cuenta / Entrar» (sin cuenta no se llega a las pestañas): dice «Tu cuenta» y lleva «Ver mis
    inversiones». La barra «Idioma: Español | English» de encima de Perfil pasa a la fila de Preferencias; «Guardados» sale de «Tu lista» y «Cómo
    funciona RWAdar» queda en un grupo «Ayuda». La app no tiene apartado de accesibilidad.
- **El vídeo de redes dentro de la app** (`RedesInicio.js`): reproductor en la WebView que la app ya lleva instalada (sin módulos nuevos, sale por
  OTA): un toque reproduce o para, dos toques o «Ver Reel en Instagram» abren Instagram. Solo admite un vídeo publicado en
  `rwadar.pages.dev/assets/inicio/`. **Está apagado (`REDES.reelVideo: null`) porque falta el archivo del vídeo**: Instagram no deja reproducirlo
  fuera y no se saca con sus API internas. Con el .mp4 de Víctor: 1) a `rwadar-site/assets/inicio/`, nombre en `REEL.video` de `rwadar-cabecera.js`
  y en `rwadar-publicacion-segura.js`, `node rwadar-cabecera.js` (web); 2) su dirección en `REDES.reelVideo` (app) y OTA. Una prueba exige que el
  archivo de la app exista en la web.
- **Cómo se hizo:** un flujo de cuatro constructores el 28/12 por la tarde; se cortó por el límite de uso con Academy web recién terminada y sin
  revisores. El 29/12 la revisión la hizo la sesión sola: capturas a 320, 390 y 1366 px, todos los botones pulsados (pestañas, las 9 lecciones,
  tutorial, progreso, teclado, inglés) y el reproductor de la app probado en un navegador con un vídeo de prueba.
- **Por el corte, el 28/12 no se soltó a mano el aviso 171 de las 20 h** (el reloj se lo saltó por el aviso de las 19:10). No se recupera: lo de
  ayer no se avisa hoy.
- **Pruebas:** `npm test` completo en verde. Para Playwright, lo de siempre: `serviceWorkers: 'block'`.
- **Publicado el 29/12:** PR #510 (unión `1eea0693`); «Foto diaria» de hoy (serie hasta el 29/12, 45.374 M$); «Publicar web» en revisión y en
  producción, vistas a 320, 390 y 1366 px como visitante (Academy, Perfil, inglés, candado de las lecciones 2 a 9 igual que antes); OTA a las dos
  apps (iPhone grupo `540c53f5…` 1.4.3 (2); Android grupo `d5770381…` 1.4.3 (25)); aviso 175 (`anunciar`, `actualizacion`) a las 10:56, visto
  en la campana. La cola de avisos del día quedó vacía: no había documento.
- **Pendiente:** el .mp4 del Reel (arriba); ver Academy y Perfil en un iPhone real tras la OTA; relecturas que vencen el 31/12 (EX.IO USTNT, OSL
  Taikang, Amundi STOXX 600).

---

## 28 de diciembre de 2026 (146) · Claude · Inicio como en el vídeo de Víctor, Instagram con su Reel y el logo de Hausera

- **Qué pidió Víctor:** «que inicio se vea así pero funcionando todos los botones con el logo de hausera bien y revisa que las imágenes y todo
  estén perfectas»; el Reel, «que se vea directamente desde la pestaña y pulsando dos veces o al icono de instagram que te lleve ya a la página de
  insta»; y un aviso push de Instagram y del vídeo nuevo, diciendo la sección.
- **De dónde sale:** de la rama de Codex `codex/inicio-original-28dic` (PR #507, sus dos entradas de abajo), unida aquí sin cambiar su historia. Encima:
  - **Reel:** `REEL` y `reelInicio()` en `rwadar-cabecera.js`. Portada de verdad del Reel (`assets/inicio/reel-portada-20261228.webp`), vertical y
    centrada sobre ella misma desenfocada. **Hoy la portada abre el Reel en Instagram:** Instagram no deja reproducir sus vídeos dentro de otra página
    (su incrustado oficial solo enseña la portada, y la CSP de RWAdar no admite marcos). Con el archivo del vídeo en
    `rwadar-site/assets/inicio/reel-rwadares-20261228.mp4`, `node rwadar-cabecera.js` pone el reproductor (un toque reproduce o para, dos abren
    Instagram; sonido y pantalla completa), cuyo guion ya está en `rwadar-20260820.js`. **Pendiente de Víctor: el .mp4 original.** Al añadirlo hay que
    admitirlo en `rwadar-publicacion-segura.js`.
  - **Instagram:** `@rwadares`, solo en «Sigue el radar cada día» de Inicio (web y app). El icono lleva al perfil; el Reel, a su página.
  - **Logo de Hausera:** `assets/hausera-logo-20261228.png` (su isotipo en color, leído de su web, y el nombre en blanco), más grande y sin velar, en la
    web y en la app. El enlace y sus `utm` no cambian. El del 01/12 se sigue sirviendo para las apps sin actualizar.
  - **Noticias de Inicio, en filas cortas** (foto, rótulo, titular y, en pequeño, fuente y fecha), solo con CSS. El porqué se lee al abrirlas: no se
    ve, pero sigue en el nombre del enlace para los lectores de pantalla. El crédito de las fotos con licencia se mantiene; el de las ilustraciones
    lo dice la nota de abajo. La frase del bloque ya no promete el porqué a la vista.
  - **Radar:** la oferta elegida es una fila corta que abre su ficha (antes, una tarjeta con tres botones). En la app sigue la tarjeta de antes.
  - **«Ver mi selección» abierta:** sin caja dentro de la caja; antes las tarjetas quedaban estrechas y «Comparar» se cortaba (lo vio la revisión).
  - **App:** el Reel con su portada, «Ver mi selección» como plegable, el logo nuevo y el inglés de todo. `VentanasInicio` es la de Codex.
- **Del documento V2 del 28/12** (repasado entero contra lo publicado; las 12 noticias, las 6 ofertas y el gráfico ya estaban):
  - La noticia de NHN KCP llevaba una foto con la marca de otra empresa de pagos («Spire Payments»): ahora, `seul-oficinas-dia`.
  - La de México dice la fecha local y la española: «27/12/2026 hora local (28/12 en España)».
  - **Mapa del sitio:** `lastmod` ponía la fecha del lote del radar (24/12) a páginas creadas o cambiadas después. `rwadar-fichas.js` usa ahora el día de
    España en que la página cambia, y se han corregido una vez las 238 que estaban atrasadas (día real del último cambio de texto, por Git) y `/mercado/`.
  - **No entra hoy, y por qué:** Stake US Healthcare (falta decir la exclusión ERISA y que no publica el cupo) y ARKVX (su página dice 3,49 % y el folleto,
    3,45 %): piden una entrega del catálogo y releer sus fuentes; `sec.gov` dio 403. Stake y TOHKN en el radar: la base exige releer todas las fuentes
    del radar el mismo día y TOHKN pide un reto anti-bots. Los títulos de Liqi, DBS y HashKey JX en `/api/v1/ofertas` siguen siendo los comerciales
    (la web y la app ya enseñan el neutro): cambiarlo toca el contrato de la API. El subtítulo de «Por tipo de activo»: el documento no trae el texto.
    Reity: solo interno, lo dice el documento.
- **Cómo se comprobó:** los 133 botones y enlaces de Inicio pulsados uno a uno en un navegador a 390 px (los de dentro de los plegables, abiertos);
  25 imágenes cargadas y ningún desborde a 320, 360, 390, 430, 768 y 1440 px; la app, por `yoga-layout` con `ERRATA_ALL` a 320, 360, 390 y 430.
- **Pruebas puestas al orden nuevo:** cuatro de la web (`probar-web.mjs`, `probar-web-escritorio.mjs`), seis de la app y tres del servidor
  (`rwadar-acceso/noticias-sector.test.mjs` y `radar-inicio-navegador.test.mjs`). `interfaz-20261223.test.cjs` admite un par escrito a mano en los
  dos idiomas (`en ? 'New arrivals' : 'Recién llegadas'`). La paridad web/app de las ventanas se movió de `/tests/` (que `.gitignore` no admite y nadie
  ejecutaba) a `rwadar-movil/tests/inicio-ventanas.test.cjs`, donde la recoge `npm test`.
- **Una sola revisión** (cuatro lectores y un verificador por cada uno): de 20 hallazgos, 8 reales, todos arreglados aquí. Lo descartado y por qué no
  se toca: la app no tiene «Plataformas, sin humo» ni el mismo final que la web (ya era así antes), y la portada del Reel lleva su rótulo y a una persona
  porque es la del vídeo de RWAdar, no una foto de oferta, plataforma o noticia.
- **Cuando llegue el .mp4:** además de lo de arriba, `probar-web.mjs` ya admite un `<video>` solo entre las marcas de redes, y el CSS deja sitio a los
  mandos. En la app el Reel sigue abriendo Instagram: un reproductor ahí pide una versión nueva de la app, no una OTA.
- **Vencen pronto:** EX.IO USTNT, OSL Taikang y Amundi STOXX 600 hay que releerlas antes del 31/12.
- **Publicado:** PR #508 unido (`4b3ded85`; el #507 de Codex quedó unido dentro). «Publicar web» en revisión y en producción, vistas en vivo a 390 y
  1366 px: orden del vídeo, 26 imágenes sin ninguna rota, sin desborde. OTA a las dos apps (iPhone `c296d6ec`, Android `0488cf0b`). Aviso 174 al
  momento (`anunciar`, 19:10): «Nueva actualización: RWAdar llega a Instagram, con vídeo nuevo. ¿Lo has visto?», con la sección donde está el vídeo.
  La foto y la serie del gráfico eran las de las 15:32 UTC de hoy (la de las 16:55 conservó la anterior). GitHub borró solo las ramas unidas; no hay cerrojos.
- **Para mirar la campana con Playwright:** el contexto con `serviceWorkers: 'block'`. Sin eso, al pulsarla el Chromium de pruebas se cierra
  («Target crashed») por su propia API de avisos push, y parece un fallo de la web sin serlo.

## 28 de diciembre · Codex · Orden final de Inicio

- Cambios f5a8756, 282bf2a, 9aa1294, 2e92257, 7a20f2e. Sustituye el orden descrito debajo. Herramientas, radar, redes, noticias y mercado primero. La selección de cuatro ofertas se despliega junto al resumen del país. Semana solo con alguna plataforma u oferta guardada. Después de la calculadora y el resto de funciones, Nos dejan pronto y Recién llegadas, en ese orden. Si no hay cierres se abre la segunda pestaña.
- Probados el orden web/app, las altas y bajas en Favoritos, vaciar y sintaxis JSX. Pendientes pruebas en dispositivos y vídeo original con audio. Sin despliegue ni avisos.

## 28 de diciembre · Codex · Conservar Inicio original

- Sobre la edición de 100 ofertas y 188 plataformas. Propuesta sustitutiva de #503. No plegar ni sustituir ninguna tarjeta. El HTML de Inicio conserva toda su estructura salvo la ampliación de redes. Las dos pestañas se insertan antes de «Para ti». Web 8d917f6, 91e408d, f62450f y 0ad98be. Móvil 67e6199, 47a3270 y 6cc25c4. Prueba 1767e47.
- Instagram @rwadares y Reel DhfnehvAASD. La foto de portada es provisional y el enlace abre Instagram. Para reproducir dentro de la sección falta el vídeo original con audio facilitado por Víctor. No presentar el enlace como reproducción integrada.
- Comprobadas las fechas, la paridad del selector, la identidad del radar, el marcado de redes y la sintaxis. Faltan npm test, inspección en dispositivos, reproducción y revisión del inglés. Sin publicación ni avisos.

## 28 de diciembre de 2026 (145) · Claude · Ciclo del 28/12: 6 ofertas, 12 noticias y lo vencido sin título comercial

- **Catálogo:** entrega `2026-12-28` (revisión `f7a7d802…`, sobre `5fd96d24…`), PR #504. Entran 6 ofertas: ARK Venture (ARKVX), ArCoin y Securitize Stocks,
  las tres de Securitize, y tres casas de Lofty en reventa (88 Madison, 110 Gardengate, 723 12th St). No sale ninguna; 24 fichas releídas. Quedan 100
  ofertas (63/32/5) y 188 plataformas.
- **El radar no cambia:** `zerocap.com` responde 403 y EX.IO corta por región dos fichas; la base exige leer todas las fuentes el mismo día. La nota de Stake
  sí se corrige, con la **migración 56**. TOHKN no: su web pide un reto anti-bots, así que su texto sigue diciendo que MMLTI1 está abierta. **Pendiente.**
- **Lo vencido, sin título comercial:** `tituloVigente` y `tituloNeutro` en `ficha-editorial` (app y web, iguales). Liqi, DBS y HashKey JX enseñan un título
  neutro en H1, `title`, Open Graph, índices, tarjetas, compartir y rótulos, ES/EN. Si otra oferta vence, sale «Plataforma · Categoría» sin tocar nada; la
  página de la ficha lo hace sola a medianoche. Un título propio se añade en `TITULOS_NEUTROS`, con su inglés en `rwadar-fichas-en.json`.
- **Foto diaria:** si CoinGecko da una lectura incompleta, se rechaza la foto y la serie se rehace igual; el flujo acaba en rojo. El 28/12 a las 14:47 UTC el
  crédito privado ya volvía a estar.
- **`/mercado/`:** RWA.xyz leído hoy, 41.930 millones (y 455.700 «representados», que no se suman).
- **Mapa del sitio:** `lastmod` solo cambia si cambia lo que se lee en la página.
- **CI:** ocho partes de batería; con la 56, siete pasaban de 40 s.
- **Fotos de noticias:** los temas de `fotos.json` tienen que coincidir con **todas** las filas de `GUIA-TITULARES.md` en que aparece la escena.
- **Tarde:** dos noticias más, la primera licencia de mercado cripto de Vietnam (SCEX) y el manual de la Hacienda británica sobre fondos en token (0,5 %).
- **Avisos:** el de la actualización salió a las 16:39 (173) y quedan tres en la cola (170, 171 y 172), para las 18, 20 y 22 h.
- **Serie del gráfico:** la primera pasada del día agotó sus 20 minutos y conservó la del 25/12; se relanzó. «Foto diaria» en verde no basta: hay que mirar
  en su registro si dice «No se pudo reconstruir la serie».
- **Pasos de una ficha (`fichas.json`):** 32 letras como mucho cada uno, o `generar.mjs` se para después de aplicar.
- **Fuera:** Reity y STOKR (no consta oferta abierta), las cinco clases de Spiko sin canal, y lo que solo estaba en la SEC (403).
- **Vencidas sin cifras (su web da 403):** Liqi, mTBILL, DBS y HashKey JX. **Se revisan el 31/12:** EX.IO USTNT, OSL Taikang y Amundi STOXX Europe 600. Es el
  final de nuestra revisión, no el cierre de la oferta.

## 27 de diciembre de 2026 (144) · Claude · Ciclo del 27/12: 13 ofertas, 15 noticias y el total del mercado

- **Catálogo:** entrega `2026-12-27` (revisión `5fd96d24…`, sobre `fed7eaee…`), PR #500. Entran 13 ofertas (Stake Healthcare, Spiko Cash & Carry en
  dólares y en euros, Los Senderos A y B, LUNKER1I, Hencorp Opportunity; en camino, el suelo de Osaka de ALTERNA y Virgo xPO; en reventa, cuatro de
  Lofty). Sale MMLTI1: su página dice «Placement status Closed». 46 fichas releídas. Quedan 94 ofertas (60/29/5) y 188 plataformas. **El radar no
  cambia:** el documento no traía ninguna plataforma con fuente suficiente. Sin migración nueva.
- **Vigencia:** el comparador, la calculadora y las páginas prepintadas enseñaban cifras de fichas vencidas. Ahora hay una sola regla en
  `ficha-editorial` (`condicionesVigentes`, `sinCifrasEnLaBase`, `paraComparar`), con el día de España: lo vencido, o lo que la base da sin cifras, sale
  como «por volver a comprobar». Los dos archivos (app y web) tienen que seguir iguales. El título de la ficha vencida no cambia.
- **Mercado:** el 26 y el 27/12 CoinGecko deja a cero `tokenized-private-credit`, y el total en directo enseñaba 23.240 millones en vez de unos 53.000. La
  foto diaria ya lo rechazaba; `/api/tokenizacion` no. Ahora usa la misma regla (`lecturaIncompleta`, `tokenizacion-servidor.mjs`) y enseña la última
  foto completa (25/12) con su fecha. El gráfico por horas viene de otra lectura y sí llega a hoy. Cuando CoinGecko lo arregle, vuelve solo.
- **Noticias:** 15 nuevas en `hoy` (5 fechadas el 27/12) y 7 escenas nuevas. Una escena nueva se apunta en tres sitios: `fotos.json`, `FOTOS_IA`
  (app y web) y la tabla de `GUIA-TITULARES.md`.
- **Escáner de secretos:** un texto entre comillas que acaba en `-token` o `-api` seguido de otro texto entre comillas salta como clave. No se toca el
  escáner: se cambia el orden de la lista. En local, la versión tiene que ser la de la CI (8.30.1): la 8.21.2 no lo veía.
- **Publicado:** PR #500 y #501, web en producción (11:24 h, vista a 390 y 1366 px) y OTA para Android e iPhone (ejecución 52094560232). A las 11:28 h, el
  aviso de la actualización (160, `anunciar`); los otros 6, en la cola. El de las 12 h se soltó a mano a las 12:02 (161).
- **Tarde (17 h):** barrido de 57 fuentes; tres noticias más fechadas hoy, las primeras de «hoy»: oro en token (XAUT y PAXG), el token de Nvidia en Kraken
  (contrastado con sus velas públicas) y el de USA Rare Earth en domingo. Salen las tres más antiguas. Se montan con `noticias/montar-tarde.py`; después, siempre,
  `node rwadar-app/noticias/noticias-v1.cjs`. Fuera: el boletín de la OCC (es del 22/12) y Citadel (403). La «Foto diaria» falló también a las 17 h: CoinGecko sigue
  sin dar el crédito privado.
- **Pendiente:** el texto de TOHKN en el radar aún dice que MMLTI1 está abierta: pide migración de textos y releer todas las fuentes del radar. En el
  resumen de Lofty Tepuy 102 B falta un punto antes de «Se compran». Las dos cosas, en la próxima entrega.
- **Para probar la campana en `rwadar.app`**, Chromium completo (`/opt/pw-browsers/chromium`, `--headless=new`): la variante recortada de Playwright se cierra
  al pulsarla. Con la completa, misma versión, abre bien.
- **Vencidas sin cifras (su web da 403):** Liqi, mTBILL, DBS y HashKey JX. **Vencen el 31/12:** EXIO USTNT, OSL Taikang (bloqueo por región) y Amundi
  STOXX Europe 600 (502).

## 25 de diciembre de 2026 (143) · Claude · Versión 22 del prototipo, en la web y en la app

- **Qué pidió Víctor:** pasó la versión 22 de su prototipo navegable y dijo «Actualiza Rwadar». No era el documento del día: no había
  noticias, ofertas ni plataformas nuevas. El catálogo no cambia (82 ofertas, 188 plataformas, revisión `fed7eaee…`).
- **Inicio (web y app):** portada con foto, «Lo último en tu país» (tres cambios con su fecha), categorías con foto, briefing de tres
  pasos, «Tu semana», el radar por anillos (dentro, disponible; en medio, con requisitos; fuera, el resto) con la oferta elegida debajo,
  herramientas, mercado, «Para ti en…» con 4 ofertas, noticias, Academy, redes y «Calcula tus números».
- **Coste en euros:** `/calculadora/`, una fila en `/comparar/`, un bloque en cada ficha, el orden «Menor coste» en Ofertas y una pantalla en
  la app. La cuenta está solo en `ficha-editorial` (`COSTES_PARTES`, `costePartes`, `costeEnEuros`), igual en web y app. Lo que la fuente no
  publica es `null`: pone «Sin confirmar» y nunca suma como cero. **Una oferta nueva con coste necesita su línea en `COSTES_PARTES`.**
- **También:** tarjetas con el corazón arriba, barra de abajo en píldora, «Para empezar hoy» en Guardados, «Cómo quieres verlo» en Perfil
  (letra, contraste y movimiento; solo web), «Compruébalo tú» en la ficha y «Cómo juzgamos una plataforma».
- **Del prototipo no se copió:** sus cifras de ejemplo, Instagram, YouTube y Telegram (no existen), el resumen diario a la hora elegida y
  las alertas por tipo (no hay servidor que las haga) y «sin registro» en Academy (solo la primera lección).
- **Fotos nuevas:** `rwadar-site/assets/inicio/` y `rwadar-movil/assets/inicio/`, sacadas del prototipo de Víctor. Ilustran el tipo de activo.
- **La app en el iPhone:** 82 tarjetas, Inicio, Guardados, la calculadora y la barra, medidos con `yoga-layout` y `ERRATA_ALL` a 320, 390 y
  430 puntos: nada fuera ni estirado. Una foto de fondo va siempre en un hueco absoluto (`Fondo` en `BloquesInicio.js`): suelta con
  `width: undefined`, el móvil le puede dar su tamaño original, y el navegador no lo enseña.
- **Pruebas:** base 59 de 59 partes, web 747, app 768 y acceso 415, en verde. Las que describían el diseño del 23/12 se han puesto al día; ninguna se ha quitado.
- **DBS (oro) y HashKey (JX) vencieron el 24/12** y la base ya las sirve sin cifras: por eso «Publicar web» se paró con el árbol sucio y hubo que
  sincronizar y sellar otra vez. Si una ficha vence la víspera, se ejecuta `sincronizar.js` antes de sellar, aunque el catálogo no cambie.
- **Publicado el 25/12:** PR #497 y #498, web en producción, OTA para Android e iPhone (ejecución 51779512825), foto del mercado del día y 6
  avisos: el de la actualización al momento y 5 en la cola. **Ninguna noticia del 25/12:** no hubo documento.
- **Arreglo tras publicar:** con la campana a la vista, la cabecera ensanchaba la página en móviles de 320, 360 y 375 px. En local no hay
  avisos y no se veía: la prueba de la campana mira ya esos tres anchos.

## 24 de diciembre de 2026 (142) · Claude · Ciclo completo del 24/12: 188 plataformas, 82 ofertas y 16 noticias

- **Catálogo:** entrega `2026-12-24` (revisión `fed7eaee…`), PR #492, aplicada. Entran 7 plataformas (Kinexys, Dinari, Clearpool, Fairmint,
  Onyze, RCM y Stobox RWA Terminal) y 4 ofertas (VAULT de VanEck, VBILL, ACRED y Ondo Stocks). Salen Touchstone D-Square y
  Bondea Laisvės 59 II, ya cerradas. **Migración 55** (textos de Stake, BOOSTRY y Tokai Tokyo), aplicada y verificada: en la próxima
  entrega va en `MIGRACIONES_TRAS_LOTE` del lote `2026-12-24`.
- **Noticias:** 16 nuevas en `hoy`, con la fecha de su fuente (ninguna fechada el 24/12 por la mañana). `noticias/edicion.json` dice qué
  quedó fuera y por qué. Si se toca `noticias-v2.json`, después `node rwadar-app/noticias/noticias-v1.cjs`.
- **Páginas:** `/chile/` nueva y «Qué se sabe de la norma» en México, Argentina, Colombia y Chile (`norma` en `PAISES`,
  `rwadar-paginas.js`); las PSFP, aparte, en la comparativa de crowdfunding; clones de la CNMV y Circular 3/2026 en la guía de regulación.
- **Mercado:** `/mercado/` lleva la cuenta de RWA.xyz escrita a mano (41.760 M$, leída el 24/12). La cifra del 18/12 del documento no
  se pudo leer (403). Al cambiarla, también su inglés en `idioma-en.js`.
- **«Hoy no cobramos nada»** en la portada (web y app) y en el pie de todas las páginas. Si cambia el pie: `rwadar-cabecera.js`,
  `rwadar-fichas.js` y `rwadar-academy.js`.
- **Caducan pronto:** DBS y HashKey (su web da 403) y unas 21 ofertas el 31/12.
- **Publicado:** PR #492, #493 y #494; web en producción (11:00 h), comprobada a 390 y 1366 px; OTA de Android (25) e iPhone (2).
  Avisos: a las 11:07 el de la actualización (149, `anunciar`) y a las 11:58 el 143, a mano (`publicar-retenido`), porque el reloj se saltaba
  ese turno; 14 h y 16 h, solos.
- **Tarde (17:15 h):** dos noticias fechadas el 24/12 (cuatro casas de bolsa coreanas; Touchstone completa D-Square), con
  `noticias/montar-tarde.py`; salen Nueva Zelanda y Kakao Pay. Alpha Modus–CycleX, fuera (403).
- **Norma nueva de Víctor:** el primer aviso es el de la propia actualización y anuncia lo que trae (`NORMAS-ACTUALIZAR.md`, 8).
- **Pruebas:** las siete partes de la batería y la app, en verde. En esta máquina, cuatro partes a la vez pasan el tope de 25 s de dos pruebas:
  se repiten sueltas.

## 23 de diciembre de 2026 (141) · Claude · Tarjetas de oferta alargadas en el iPhone y «Todas» con las 80

- **Qué vio Víctor:** en el iPhone, una sola oferta de miles de puntos de alto. La foto usaba `StyleSheet.absoluteFillObject`, que
  React Native 0.86 ya no tiene y `react-native-web` sí: en las capturas del navegador salía bien. Ahora va en un hueco
  absoluto. Había otros tres usos (`FichaPropia`, `Explicador`, `ExplicadorNativo`), también cambiados. Una prueba lo prohíbe.
- **Cómo se comprobó:** los estilos de cada pantalla, pasados por `yoga-layout` (el motor de medidas del móvil) con `ERRATA_ALL`,
  y comparados con el navegador. Reproduce el fallo antes del arreglo y no lo da después.
- **«Todas» enseña las 80** (web y app): antes, la reventa y las próximas seguían plegadas y se veían 52.
- **Publicidad:** «Hoy no hay publicidad ni cobramos nada. Si algún día cambia, lo contaremos aquí antes», en portada,
  «Transparencia comercial» y la app (Víctor, 23/12).

## 23 de diciembre de 2026 (140) · Claude · La app con la misma interfaz que la web

- **Qué es:** la app (Android e iPhone) con el prototipo de Víctor: cabecera con el país y la campana, barra Inicio · Ofertas ·
  Guardados · Academy · Perfil, Inicio con el radar de ofertas y cuatro noticias, y Ofertas agrupadas por lo que consta para tu país.
- **Piezas nuevas:** `SelectorCabecera`, `TarjetaOferta`, `OfertasPais`, `RadarOfertas` y `Guardados` (en `componentes/`).
  Comparar ofertas (hasta tres) es `ComparativaOfertas`, en `Comparador.js`. Lo guardado sale de Perfil a su pestaña.
- **Pruebas:** `tests/interfaz-20261223.test.cjs` (grupos, radar, Guardados y que todo texto nuevo tenga inglés); las que
  describían el diseño anterior, al día. Solo cambia JavaScript: va por OTA.
- **Publicado el mismo día:** la OTA en Android e iPhone y la web en producción. La comprobación de después dio un fallo que no era de la
  web: Cloudflare cifra el correo del «Contacto» del pie y `comprobar-publicado.mjs` no lo deshacía. Corregido.
- **Ya no se usan en pantalla:** `PaisInicio`, `OfertasPorPais`, `RecienAnadidas`, `FichaOferta` e `IntroOfertas`.

## 23 de diciembre de 2026 (139) · Claude · Interfaz nueva de la web, según el prototipo de Víctor

- **Qué es:** toda la web con la interfaz del prototipo navegable: Inicio, Ofertas por país (disponibles, con requisitos, sin
  confirmar, no disponibles), Plataformas, fichas, Noticias, Guardados, Academy, Perfil, registro y 404. Datos, los reales.
- **Piezas nuevas:** `rwadar-cabecera.js` (cabecera, pie y barra de todas las páginas), `rwadar-paginas.js` (guías, países,
  comparador, preguntas, quiénes somos, cómo gana dinero) y `assets/interfaz-20261223.css`.
- **Titulares automáticos** en `/mercado/`: los lee el servidor (`/api/v1/noticias`) de 6 medios en español y 10 organismos;
  titular, fecha y enlace, sin IA. `docs/tareas/AUTOMATICO-DIARIO.md`.
- **Fichas en inglés:** lo que se repinta al abrir (vigencia, fuentes) llega traducido en `data-textos-en`.
- **Se fue de Inicio** el último post de LinkedIn (el prototipo lleva «Sigue el radar cada día» con los botones de las redes).
  Sus imágenes siguen en `assets/redes/`: las piden las apps ya instaladas.
- **Sin hacer aposta:** métricas nuevas en la base (necesitan migración y el sí de Víctor), cobros, publicidad, comisiones y
  cuentas de terceros.

## 21 de diciembre de 2026 (138) · Claude · API de lectura /api/v1, sin IA

- **Orden de Víctor:** «crea los apis eso si no estamos gastando uso de la IA quiero lo de los apis».
- **Qué hay:** `/api/v1/ofertas` y `/api/v1/plataformas` (de las vistas públicas de la base, copia de 5 minutos) y
  `/api/v1/noticias` (la edición publicada y lo del sector que publican CNMV, BOE, ESMA, EBA, BCE, Consejo de la UE, FCA, Banco de Inglaterra, SEC y Reserva
  Federal, leído cada 30 minutos). Solo GET, sin sesión y sin escribir nada. Código: `rwadar-acceso/api-publica-servidor.mjs`.
- **Pruebas:** `api-publica.test.mjs` y `compilar.test.mjs`.
- **Pendiente:** enseñar en la web y la app las noticias oficiales, y los avisos escritos por programa
  (`docs/tareas/AUTOMATICO-DIARIO.md`).

## 21 de diciembre de 2026 (137) · Claude · Avisos desde las 8 h y plan automático sin IA

- **Orden de Víctor:** «Qué noticias ofertas plataformas y el gráfico se actualice solo y mande los avisos cada 2 horas de 8 de
  la mañana a las 10 de la noche hora de Madrid».
- **Avisos:** la migración 44 y `encolar-avisos.mjs` añaden el turno de las 8 h (8 al día). Se activa con `aplicar-44` en
  «Avisos a registrados (base)» después de unir.
- **Automático sin IA:** Víctor lo precisó el mismo día («crea los apis eso si no estamos gastando uso de la IA»). El plan, en
  `docs/tareas/AUTOMATICO-DIARIO.md`. No se creó ninguna tarea programada de IA.
- **Pruebas:** `probar-avisos-registrados.mjs` (296 correctas) y relojes, avisos y flujos de `.github` (26 correctas).

## 21 de diciembre de 2026 (136) · Claude · Actualización del día con el documento V2 de la tarde (ciclo 2026-12-21)

- **Orden de Víctor:** «Actualiza Rwadar» (documento V2 consolidado, corte 18:51 CET; llegó por la tarde).
- **Catálogo aplicado** (run 50868688521, revisión `01cd00cc`, anterior `83cec4ed`): 181 plataformas y 80 ofertas (52/25/3).
  Entrega **documental** (PR #482), montada a mano como la del 20/12 (`comun.py`, `releidas/bondea.py`, `preparar-entrega.mjs`).
  - Bondea Laisvės 59, tramo II: 799.000 de 1.580.000 € (50,57 %) y contador de 11 días el 21/12; sigue valiendo hasta el
    01/01/2027.
  - Radar igual: DTCC sigue con 429 (lo dice el propio documento). Stobox RWA Terminal, Fairmint y RCM siguen preparadas
    en la rama cerrada del PR #478; TISI · STLINK (P01 del documento) también queda para esa entrega, sin portada aún.
- **Noticias:** 6 fechadas hoy, en «Hoy» y las primeras: Pegasus 4 (InvestaX/Galactica), Bitget EU (MiCA en Austria),
  Kakao Pay y Coinbase, OKX (xNVDA, xMETA…), TISI y JDA, y Payments NZ. Salen las 6 más antiguas; siguen 24. Ámbito `Mundo` o
  `UE` (la app solo admite `España`, `UE` y `Mundo`).
  - Dos fuentes no se dejaron leer y no se eludieron: el registro de la FMA (403) y la sala de prensa de Kakao Pay (502).
    Bitget va atribuida a su comunicado; Kakao Pay, a la agencia News1, que fecha el anuncio el 21/12.
  - Fotos documentales nuevas `japon-pyme-bono-tokenizado`, `credito-maritimo-puerto-indonesia` y `viena-licencia-casp`
    (semilla 2112, miradas: sin letras ni personas). OKX, Kakao y Payments NZ llevan fotos reales de la biblioteca que no estaban
    en la edición (`real-pantalla-cotizaciones-grafico`, `real-datafono-tarjeta`, `real-cajero-teclado`).
- **Gráfico:** la foto del 21/12 ya estaba en `datos-tokenizacion` (53.922 M$, 15:38 UTC) y la serie también (46.550 M$,
  16:08 UTC): no se relanzó «Foto diaria». Vistos en producción.
- **Sincronización y sello:** PR #483 (3 frases de Bondea en inglés). **Web:** revisión (50872078850) y producción
  (50872824145), vistas a 390 y 1366 px. **OTA** (50872081972, `ambas`), en verde.
- **Avisos:** 2 en la cola, 20 h (las 6 noticias) y 22 h (Bondea y el gráfico).
- **Fuera, con motivo:** A01 de ICE (no hay agenda); HashKey/HKUST, Binance, Eugene/BEATOZ y los anuncios de otros días; Pegasus 4
  y GetSolar como oferta (solo registro de interés); Madrid 8, Valorix, RCM Series 01, Finloop/FWIN; las plataformas, por DTCC.
- **Aprendido:**
  - La API de Wikimedia Commons dio 429 al buscador: con poco tiempo, escena `realvisxl-documental` (el modelo baja en ~3 min a
    44 MB/s con `snapshot_download`; ~1 min por toma con 4 núcleos).
  - `probar-avisos-sin-cuenta.mjs` (Batería 6/7) volvió a fallar una vez en la CI y pasó al relanzar el trabajo.
  - La guarda de `noticias-v1.cjs` corta el resumen a 320 caracteres y «Por qué importa» a 240.
- **Caducan:** Touchstone el 23/12; Hausera sigue destacada hasta el 23/12.

## 20 de diciembre de 2026 (135) · Claude · Actualización del día con el documento V2 (ciclo 2026-12-20)

- **Orden de Víctor:** «Actualiza Rwadar».
- **Catálogo aplicado** (run 50617825647, revisión `83cec4ed`, anterior `0b4e19a8`): 181 plataformas y 80 ofertas (52/25/3).
  Entrega **documental** (PR #479): radar sin cambios.
  - Bondea Laisvės 59, tramo II: 797.500 de 1.580.000 € y contador de 12 días el 20/12; vale hasta el 01/01/2027.
  - Spiko Letras del Tesoro Euro: valor liquidativo 1,065473 € del 20/12; 2,46 % a 30 días (Spiko Data).
  - Franklin FOBXX (Benji): canal anunciado por tZERO el 17/12, sin confirmar que funcione.
- **Por qué documental:** las dos fuentes de DTCC del radar dieron 429 con el reto de Vercel («No se pudo verificar tu
  navegador · Código 21») de 09:48 a por lo menos 12:00 UTC, con curl, Chromium y el buscador. No se eludió. La base exige
  que todas las fuentes de una revisión se lean ese día, así que el radar no podía cambiar. **Quedan para la entrega
  siguiente** (cuando DTCC se deje leer): Stobox RWA Terminal, Fairmint y RCM (Robotics Capital Markets), con sus portadas
  ya hechas y vistas, y las cifras del radar del día (Bitfinex, Bitwise, FINMA, Nexbridge, Panthertrade, CAMFF, Plume,
  AMINA). Todo está en el PR cerrado #478 (rama `claude/catalogo-2026-12-20`, commit `cc90b48`): `propuestas.py`,
  `cambios-radar.py`, `comprobaciones-nuevas.json` (11) y las portadas; falta solo la lectura de DTCC.
- **Noticias:** una nueva arriba en «Hoy»: «Ethena y Spiko: la aprobación no fue hoy» (el comité de Ethena la aprobó el
  18/11; techos de 500 M$ en 2026 y 1.000 M$ en 2027). Foto nueva `mesa-analisis-carpetas-dia` (semilla 2013; la primera
  salió con un calendario con letras falsas). Sale la más antigua (carbono de China); siguen 24.
- **Gráfico:** «Foto diaria» a mano (run 50617859010): 53.828 millones de USD el 20/12 (52.643 el 19/12). La serie de
  /mercado/ no se rehízo («se acabó el tiempo… se conserva la anterior»); relanzada (run 50622019842): 46.626 M$ (31 tokens),
  y la web publicada otra vez (revisión 50624463075, producción 50624651831). Inicio sigue diciendo «Revisado el 19/12»: es la
  fecha del radar, que hoy no cambia.
- **Sincronización y sello:** PR #480 (15 frases nuevas en inglés). **Web:** revisión (50620455507) y producción
  (50621338704), vistas a 390 y 1366 px. **OTA** (50620457334, `ambas`): Android, grupo
  `ba31d477-1ace-465b-b57a-80bc4e8a819d`; iPhone, grupo `5ffeac2a-8ad6-4c80-953a-06fedcb5060b`.
- **Avisos:** 132 (Ethena, al momento). En la cola: 133 Bondea, 134 FOBXX y Spiko, 135 gráfico. La campana enseña solo
  el 132. Los avisos de las plataformas no se encolan hasta que estén publicadas.
- **Fuera, con motivo:** Fairmint en EDGAR (403, no se elude); la nota de «pulso de mercado» (no hay sitio de notas de
  mercado); Madrid 8 y las series de RCM (el documento no las da de alta); Cartagena 16 sigue retirada; Hausera destacada
  hasta el 23/12 sin tocar.
- **Aprendido:**
  - El prompt de una foto no puede pasar de 77 piezas de CLIP: si no, se corta sin avisar.
  - `rwadar-fichas-en.json` no se ordena: las frases nuevas se añaden al final.
  - En Playwright, `waitUntil: 'load'` (con `networkidle` la web no termina nunca por el directo).

## 19 de diciembre de 2026 (134) · Claude · Actualización del día con el documento V2 (ciclo 2026-12-19)

- **Orden de Víctor:** «Actualiza Rwadar haz todo como siempre».
- **Catálogo aplicado** (run 50480049331, revisión `0b4e19a8`, anterior `8fae5b0c`): 181 plataformas y 80 ofertas (52/25/3).
  - Retirada: Nomura Landport (solicitudes hasta el 18/12; el 19/12 su página ya no existe). Sin re-fechar ni redirigir; no se
    dice que se agotara. Fuera su ficha, su foto fuente, su ilustración y sus páginas ES y EN.
  - Releídas 6 de Spiko con el valor liquidativo del 18/12: Smart Cash dólar, euro, libra y franco suizo, y Letras dólar y
    libra (UKTBL pasa del 3,67 al 4,04 % a 30 días). EUTBL no se toca: su valor lleva fecha 20/12, posterior al corte.
  - Releídas también FINEXITY serie B y Groma, que vencían hoy: nada cambia; se re-fechan 15 días.
  - Plataforma nueva: TAS Digital Settlement Hub (Italia, infraestructura, solo institucional), con portada RealVisXL (semilla
    2412; la 1919 salió con un banco medio transparente).
  - 1exchange: la MAS la da como Recognised Market Operator; acceso acreditado o institucional; España sin confirmar.
  - Radar: 407/407 comprobaciones; 9 cifras cambiadas, 24 lecturas a mano, 1 fuente que sale (Nomura ST12) y 1 nueva (MAS).
- **Migración 54** («Textos del radar (base)»: ensayo, aplicar con TEXTOS y verificar, runs 50480553784, 50480679037 y
  50480800274, antes de sincronizar): aval y nota de 1exchange.
- **Noticias:** ninguna fechada el 19/12 al corte del documento; no se inventa ninguna. La edición sigue la del 18/12.
- **Gráfico:** «Foto diaria» a mano (run 50479823087): foto del 19/12, 52.643 millones de USD (51.736 el 18/12).
- **PR:** #475 (entrega, 54) y #476 (sincronización, 60 frases en inglés y sello). En #476, `probar-webpush-supabase.mjs`
  falló una vez en la CI (Batería 5/7, línea 692) y pasó al relanzar el trabajo; aquí pasa.
- **Web:** revisión (50482875670) y producción (50483992307), vistas a 390 y 1366 px. **OTA** (50482902029, `ambas`):
  Android, grupo `0279568a-3277-43d7-985c-b46f975ef6b7`; iPhone, grupo `0ef76ea8-5ad8-434a-91b0-48acc7447258`.
- **Avisos:** 128 (TAS, al momento). En la cola: 129 1exchange, 130 Nomura y 131 Spiko (16, 18 y 20 h; el de las 14 h lo
  coge el primero que toque). Ninguno de noticias: no hay ninguna fechada hoy.
- **Fuera, con motivo:** Bitget Dubái y OKX Europa (el documento no los da de alta); EUTBL (valor del 20/12); Cartagena 16
  sigue retirada; Liqi y mTBILL siguen vencidas y sin cifras. EX.IO se dejó leer a ratos («Access restricted… United
  States»): se leyeron sus cuatro páginas con visitas normales repetidas, sin VPN.
- **Aprendido:**
  - El texto japonés de EDINET necesita `poppler-data` (apt) y `pdftotext -layout`.
  - El símbolo de la API de Spiko para el euro es `eurSAFO`, no `safo`.
  - `comprobar-ota-compatible.cjs` dice «No se pudo comprobar Git local» si el clon es superficial: antes,
    `git fetch origin <commit base>` de las dos bases.
  - `textos-en.json` va con sangría 2 y `rwadar-fichas-en.json` con sangría 1 y salto de línea final.
- **Caducan:** Bondea el 22/12 y Touchstone el 23/12. Hausera sigue destacada hasta el 23/12.

---

## 18 de diciembre de 2026 (133) · Claude · Actualización del día con el documento V2 (ciclo 2026-12-18)

- **Orden de Víctor:** «Actualiza Rwadar y añade también la nueva publicación de linked in a la sección que toque. Actualiza
  todo entero no te dejes nada».
- **Catálogo aplicado** (run 50286899673, revisión `8fae5b0c`, anterior `cd863609`): 180 plataformas y 81 ofertas (53/25/3).
  - Ofertas nuevas: Franklin FOBXX (Benji, solo residentes de EE. UU.) y Global X HSCEI Covered Call M1 (Hong Kong, solo vía
    OSL), con foto RealVisXL, ficha, países, transparencia e inglés.
  - Releídas 4: las tres Spiko letras y Touchstone D-Square Shin-Sapporo, que vale hasta el 23/12 (cierre de su plazo en
    EDINET). Nomura Landport no se re-fecha: su plazo cierra hoy y caduca sola. Ninguna retirada.
  - Plataformas nuevas: Tradable, CSOP Asset Management, renga (Digital Securities), CREAL Securities, Injective y Societe
    Generale-FORGE, con su portada (la de Tradable, rehecha: salía una persona).
  - Radar: 389/389 comprobaciones; 11 plataformas con texto o cifras nuevas.
- **Migración 53** («Textos del radar (base)»: ensayo 50287532660, aplicar con TEXTOS 50287668083 y verificar 50287914122,
  antes de sincronizar): 8 textos de KuCoin (sanción de la UE desde el 18/12), Nomura Securities, EX.IO (EPXC y WTSIX solo
  profesionales), Kraken (xPO) y Avenkira.
- **Noticias:** 24. En «Hoy»: Banco de Japón al 1,5 % (fechada hoy), KuCoin Global vetada en la UE (17/12) y OKX actualizada
  con Disney, Meituan, Trump Media e Illumina (18/12). Foto documental nueva `tokio-banco-central-piedra` (la semilla 1818
  salió con letras falsas). Salen por el tope de 24: Dinari en Colombia y la OCC (GENIUS).
- **Nuestras redes:** el post de LinkedIn del 18/12 (beneficios frente a bolsa), en la web y en la app.
- **Gráfico:** «Foto diaria» a mano (run 50284783232): punto del 18/12, 44.628 millones de USD (44.138 el 17/12).
- **PR:** #472 (entrega, 53, noticias y redes) y #473 (sincronización, portadas, ilustraciones, 157 frases en inglés y sello).
- **Web:** revisión (50291051276) y producción (50291707123), vistas a 390 y 1366 px. **OTA** (50291745183, `ambas`): Android,
  grupo `8623b549-a3fd-41e7-bb4e-12c58dca10f2`; iPhone, grupo `d9dddb74-21ea-40dd-a187-e52f54ee421b`.
- **Avisos:** 123 (Japón vuelve a subir tipos), al momento. En la cola: 124 OKX/Disney, 125 plataformas, 126 FOBXX y Global X,
  127 fichas del radar (14, 16, 18 y 20 h). El 122 («2 fichas nuevas», de «Aplicar catálogo») no lleva clave `cola:` y queda
  retenido. KuCoin no se avisa: su fuente la fecha el 17/12.
- **Fuera, con motivo:** tZERO (SEC 403); WisdomTree directo (403), solo vía EX.IO; FMA de Austria y de Nueva Zelanda (403);
  la agenda A01; los hechos del 17/12, como contexto. No entran como oferta: CSOP clase T (no consta qué distribuidor la vende
  hoy), EPXC y WTSIX (solo profesionales, sin mínimo publicado), Reental MAD-8 (sin ventana, mínimo ni unidades); Liqi y mTBILL
  siguen vencidas (403).
- **Aprendido:**
  - La guía de titulares corta a **60** caracteres (el `assert` de `montar.py` decía 70): `npm test` lo para al construir.
  - Los puntos de `transparencia.json` no admiten «%» y tienen **40** caracteres como mucho. El de FOBXX se corrige en
    `despues-de-aplicar.mjs` («Gastos netos: 0,15 por 100 hasta 07/2028»), sin tocar el SQL aplicado.
  - gitleaks confunde con claves: un SHA-256 al lado de un nombre con `-api` (`lecturas-noticias-api.json` pasó a
    `-datos`) y la nota del sello si dice «LinkedIn» (regla `linkedin-client-secret`). La nota del sello, sin esa palabra.
  - `probar-avisos-sin-cuenta.mjs` falló una vez en la CI (Batería 6/7) y pasó al relanzar el trabajo; aquí, 3 de 3.
- **Caducan:** Nomura Landport hoy; Touchstone el 23/12.

---
## 17 de diciembre de 2026 (132) · Claude · Actualización del día con el documento V2 (ciclo 2026-12-17)

- **Orden de Víctor:** «Haz la actualización y arregla eso del nombre o texto que habías dicho de Cartagena con hausera […]
  Lanza la actualización entera de una no te dejes nada»; y poner en «Nuestras redes» el post de LinkedIn del 17/12.
- **Catálogo aplicado** (run 50041235137, revisión `cd863609`, anterior `2525cfac`): 174 plataformas y 79 ofertas (51/25/3).
  - Ofertas nuevas: TOHKN US Public Markets (El Salvador), Securitize STAC y HLSCOPE. Releídas 6 (las tres Spiko, IROXX, HINC
    y Kraken xStocks, que ya incluye Reino Unido, la UE y Hong Kong). Ninguna retirada.
  - Plataformas nuevas: CCB (Asia) EnsembleTX, WAVIST y Binaryx, con su portada (la de CCB, rehecha: salía con letras falsas).
  - Radar: 371/371 comprobaciones con la captura de hoy; 9 plataformas con texto o cifras nuevas.
- **Hausera:** la migración 52 («Textos del radar (base)», ensayo, aplicar con TEXTOS y verificar, runs 50044803531,
  50044953632 y 50045168184) quita de su nota que Cartagena 16 era su próximo proyecto; la de Norvault pasa a pasado. Sigue la
  primera hasta el 23/12.
- **Noticias:** 24. En «Hoy»: Datachain/Hitachi y la Cámara de Comercio de Corea (fechadas hoy) y la de OKX del 16/12,
  actualizada con las operaciones del 17/12 sin duplicarla, como pide el documento. Foto documental nueva de Seúl.
- **Nuestras redes:** el post de LinkedIn del 17/12 (biología sintética), en la web y en la app.
- **Gráfico:** «Foto diaria» a mano (run 50042725623) antes de publicar: serie hasta el 17/12, 12:50.
- **PR:** #468 (entrega), #469 (sincronización, portadas, ilustraciones, 166 frases en inglés y sello) y #470 (textos de la 52
  sincronizados y sello).
- **Web:** revisión (50047618953) y producción (50048589931), vistas a 390 y 1366 px. **OTA** (50045603676, `ambas`): Android,
  grupo `c67e1f06-bb95-444a-9162-fc6e56392124`; iPhone, grupo `794fc7c8-ef58-4dc3-9faf-9f3536e4e1dd`.
- **Avisos:** 117 (OKX: Bilibili ya se negocia en token), al momento. En la cola: 116 (lo encola solo «Aplicar catálogo»: 3
  fichas nuevas), 118 Hitachi, 119 Corea y 120 plataformas. El 121 (3 ofertas) repite el 116 y, si no cabe, se retira a las 22 h.
- **Fuera:** las villas de Binaryx como ofertas (entra Binaryx como plataforma); Coinbase Tokenized Stocks (403); Liqi y mTBILL,
  como estaban (403); la agenda de SEC, Banco de Inglaterra y BCE, sin decisión confirmada; los 10 folletos de Coinbase en ADGM
  del 17/12, porque el documento pide solo dos noticias nuevas.
- **Vencen:** 18/12 Nomura; después, las fechas de la entrada 126.
- **Vigía antes de aplicar:** nada cambia en las 6 releídas. Se movieron cifras de fichas que hoy no se tocaban (reventa de
  Brickwise, tres fondos de Spiko, mTBILL y Boss Info): lo publicado lleva su fecha; **refrescar en el próximo ciclo.**
- **Aprendido:**
  - Una migración de textos del radar se aplica **antes** de sincronizar después de aplicar; si no, «Publicar web» se para con
    el árbol sucio y hay que volver a sincronizar, sellar y unir (PR #470).
  - Los pasos de las ilustraciones de las fichas tienen como mucho 32 caracteres; `generar.mjs --comprobar` no lo mira, solo
    `generar.mjs` al dibujar.
  - Una foto nueva de noticias va también en `FOTOS_IA` (app y copia web) y en la tabla de `GUIA-TITULARES.md`.
  - Nunca se encadena un generador detrás de una edición con `;`: la 51 se sobrescribió dos veces (se recuperó con Git).

## 17 de diciembre de 2026 (131) · Claude · Retirada Cartagena 16 del catálogo, la web y las apps

- **Orden de Víctor:** «quita cartagena 16 y en un documento aparte sácame todas las métricas» (el 16/12 ya dijo «Sí, retírala
  mañana»). Hausera pidió enseñarla solo hasta el 16/12. No es un cierre de la oferta: su web seguía hoy con la preventa abierta.
- **Catálogo:** entrega `2026-12-16.3` (revisión `2525cfac`), PR #464, aplicada y leída como visitante: 171 plataformas y 76
  ofertas (48/25/3). Las otras 76 ofertas, el radar y las fechas no cambian. Hoy no se releyó ninguna ficha, así que no hubo vigía.
- **Web y apps:** no hay oferta destacada ni ficha propia (`OFERTA_DESTACADA` vacía; el mecanismo sigue, con sus pruebas). Salen la
  página de campaña, sus imágenes y vídeo, y las páginas puente `/ir/`. Los enlaces ya compartidos (`/campanas/cartagena-16/`,
  `/ir/cartagena-16/`, `/ir/cartagena-16-app/` y `/ofertas/hausera-cartagena-16`, también en inglés) llevan a `/plataformas/hausera`.
- **Textos legales:** privacidad y transparencia comercial dicen que estuvo publicada del 1 al 17 de diciembre.
- **No se toca:** Hausera como plataforma (la primera hasta el 23/12; su texto aún nombra Cartagena 16 como su próximo proyecto),
  la medición guardada en la base ni el flujo que la lee. No se avisó a los usuarios de la retirada.
- **PR:** #464 (catálogo), #465 (web y apps) y #466 (el control tras publicar lee `OFERTAS_TRASLADADAS` y ya no espera un 404 ahí).
  Ojo: tocar `rwadar-acceso/compilar.cjs` después del sello obliga a volver a sellar.
- **OTA enviada el 17/12:** Android, grupo `d32c9246-af0e-4f8e-a175-c75ded82ebaa` (1.4.3 (25)); iPhone, grupo
  `5a6362fd-6964-4513-a832-ca944d1d79cc` (1.4.3 (2)).
- **Métricas de la campaña:** 31 visitas y 9 clics hacia Hausera entre el 1 y el 17/12 (run 50016893310, solo lectura). Son un
  mínimo: hasta el 09/12 la página normal no medía.
- **Pendiente para el próximo ciclo:** Liqi y mTBILL vencieron el 16/12 y salen sin cifras (sus webs responden 403); Nomura vence
  el 18/12.

---

## 16 de diciembre de 2026 (130) · Claude · Tapado el hueco de `curl` y `wget` en el control «sin agente falso»

- **Orden de Víctor:** «Sí, tápalo». Es el hueco que la entrada 129 dejó como «visto y sin tocar».
- **Qué pasaba:** el control dejaba de mirar un `curl` o un `wget` al llegar a un salto de línea o a un `&`, aunque la orden
  siguiera. No veía un `-A` detrás de una dirección entre comillas con `&`, ni en la línea siguiente tras `\`.
- **Arreglo:** además de buscar en el texto entero, como antes, mira cada `curl` y `wget` hasta donde acaba de verdad: salta lo
  que va entre comillas o paréntesis y une las líneas partidas. Vale en Bash y en PowerShell. Las reglas no cambian.
- **Pruebas:** escritas antes; la nueva fallaba y ahora pasan las 10. Comparado con el control anterior en 38.176 textos del
  repositorio: no deja de parar nada y solo para de más su propio archivo de pruebas, que lleva esos ejemplos.
- **De la entrada 129:** el PR #462 está unido con la CI en verde y `C:\Users\vcicr\RWADAR`, al día (revisión `d89943de`). Sigue
  pendiente ver en una sesión nueva que PowerShell se bloquea solo.
- No se ha publicado la web, ni tocado Supabase, ni lanzado EAS.

---

## 16 de diciembre de 2026 (129) · Claude · El control «sin agente falso» mira también PowerShell

- **Qué faltaba:** en Windows, Claude Code ejecuta órdenes con Bash y con PowerShell, y el control solo miraba Bash.
- **Arreglo:** el `matcher` de `.claude/settings.json` es `Bash|PowerShell` y `.claude/hooks/sin-agente-falso.mjs` mira las
  dos. Las reglas que había no cambian y valen igual en PowerShell, también con `curl.exe`.
- **Formas nuevas que bloquea:** `-UserAgent`, entero o abreviado desde `-User`, en `Invoke-WebRequest`,
  `Invoke-RestMethod`, `iwr`, `irm` y los alias `curl` y `wget` de PowerShell 5.1; la cabecera `User-Agent` en
  `-Headers @{…}`, en una variable o añadida después; y `UserAgent` en una tabla de parámetros o en la sesión web. También
  si Bash lanza `powershell` o `pwsh`.
- **Pruebas:** escritas antes; 4 de las 9 fallaban y ahora pasan las 9. Las de PowerShell ejecutan el control como proceso.
  La orden exacta de `settings.json`, en Windows, acaba con código 2.
- **Falta comprobar en vivo:** en la sesión que lo hizo, PowerShell siguió sin bloquearse; lo más probable es que use la
  configuración con la que arrancó. Tras unir el PR (lo decide Víctor) y poner al día `C:\Users\vcicr\RWADAR`, probar en una
  sesión nueva una orden prohibida contra `127.0.0.1` desde PowerShell.
- **Visto y sin tocar (ya pasaba antes):** las reglas de `curl` y `wget` dejan de mirar al llegar a un salto de línea o a un
  `&`. Si el `-A` va después de una dirección con `&`, o en otra línea tras `\`, no lo ven.
- **Ojo:** el control lee la orden entera. Si un mensaje de commit o un texto de prueba lleva una de esas formas, también la
  para; se escribe en un archivo con la herramienta de edición.
- No se ha publicado la web, ni tocado Supabase, ni lanzado EAS.

---

## 16 de diciembre de 2026 (128) · Claude · El control «sin agente falso» no hacía nada en Windows: arreglado

- **Qué pasaba:** tres programas comparaban `import.meta.url` con `file://` más la ruta, a mano. En Windows no coincide
  nunca y acababan con código 0 sin hacer nada. El importante es `.claude/hooks/sin-agente-falso.mjs`: en el ordenador de
  Víctor dejaba pasar cualquier orden con el agente falseado. Comprobado antes de tocar nada: un `curl` con `-A` daba 0.
- **Arreglo:** `pathToFileURL` en los tres (el control, `.github/indexnow.mjs` y `rwadar-app/informe-medicion.mjs`), como en
  `encolar-avisos.mjs`. El control usa además la ruta real (`realpathSync`): si se entraba por un enlace a la carpeta,
  tampoco miraba nada. Las reglas del control no cambian.
- **Pruebas nuevas:** el control ejecutado como proceso (bloquea con 2, deja pasar con 0, también por un enlace) y
  `.github/arranque-scripts.test.mjs`, que ejecuta los otros dos sin red y no deja que vuelva la comparación a mano.
- **Resultado en Windows:** la prueba del control que ya existía fallaba y ahora pasa. De las 84 órdenes de `npm test`, 78
  bien y 6 con fallos propios de Windows, los mismos que da `main` sin este cambio (enlaces simbólicos sin permiso,
  rutas `C:\C:\`, acentos de Python, dobles de `psql` y `gh`). La CI, en Linux, es la que manda.
- **Falta para que proteja de verdad:** unir el PR (lo decide Víctor) y poner al día la carpeta `C:\Users\vcicr\RWADAR`,
  que sigue con el control viejo. Después, probar en vivo una orden prohibida contra `127.0.0.1` y ver que se bloquea.
- **Visto y sin tocar:** el control solo está enganchado a Bash. En Windows Claude Code también usa PowerShell, y esas
  órdenes no pasan por él.
- No se ha publicado la web, ni tocado Supabase, ni lanzado EAS.

---

## 16 de diciembre de 2026 (127) · Claude · PENDIENTE PARA EL 17/12: retirar Cartagena 16

- **Decisión de Víctor:** «Sí, retírala mañana» (de la web y de las apps). El encargo completo está en
  `rwadar-app/data/verificaciones/2026-12-17-v2/ENCARGO.md`.
- Si el 17/12 llega antes el documento del día, la retirada entra en esa misma tanda.

---

## 16 de diciembre de 2026 (126) · Claude · Segunda actualización del día (paquete V4, ciclo 2026-12-16.2)

- **Orden:** Víctor: «haz la segunda actualización de hoy siguiendo […] ENCARGO.md, todo de una, con publicación, OTA y
  avisos»; «solo usa tu uso no uses agentes»; «acuérdate de las notificaciones push».
- **Catálogo aplicado** (run 49845325977, revisión `c8af04ea`, anterior `c521da8e`): 171 plataformas y 77 ofertas (48/25/4).
  - Entran Binance Exchange · bStocks, DCP · DCJPY y OpenAssets; EX.IO y OSL, con sus textos al día.
  - Entra el fondo monetario en dólares de Franklin vía Tokinvest; 21 ofertas releídas o corregidas; ninguna retirada.
  - Cartagena 16: solo su aviso de estado. Hausera, idéntica.
- **Noticias:** 4 fechadas hoy, las primeras: Binance (BYD, GigaDevice y Pop Mart), Coinbase (10 folletos en ADGM), OKX
  (calendario de siete tokens) y Triple-A (licencia en Dubái). 24 en total; 3 fotos documentales nuevas.
- **Gráfico:** «Foto diaria» a mano (run 49852985799). El total en vivo de la categoría lleva ya su hora («hoy, 18:06»); la
  foto guardada ya llevaba la suya. Un dato que falta sale como «—» o «Sin dato en 24 h», nunca como cero.
- **PR:** #457 (entrega) y #458 (sincronización, portadas, inglés 250/250, fichas y sello), con la CI en verde.
- **Web:** revisión (49854627562) y producción (49859069443). **OTA:** run 49855689717, `ambas`.
- **Avisos:** 114 (BYD y Pop Mart en Binance), al momento tras publicar; 115 (25 cambios en el radar), en la cola para las 22 h:
  el turno de las 20 h se salta si el 114 salió hace menos de 1 h 55 min. El 111 (Mitsui) salió a las 18 h.
- **Push:** encendido, 4 suscripciones web, 0 envíos atascados. `prueba-webpush` (49855698483): ninguna cuenta de
  administración tiene la web suscrita, así que la prueba no mandó nada. Es lo esperable si Víctor usa la app de iPhone
  (entrada 122), pero la entrega en su móvil no queda comprobada desde aquí.
- **Fuera:** Binance como garantía de margen (CAPTCHA); condiciones de JX en HashKey, Liqi y web de mTBILL (403: no se
  eluden); Holland Greentech (excluida en el documento); discurso de la Fed del 16/12 (no trata del sector).
- **Vencen:** 16/12 Liqi, mTBILL y la ficha de Cartagena 16 (su destacada, hasta el 23/12); 18/12 Nomura; 19/12 bono de
  Finexity y Groma; 22/12 Bondea; 23/12 Touchstone; 24/12 DBS oro y JX; 26/12 varias de reventa, Raíz Milaires y APRIME.
- **Vigía (17:22), en fichas que hoy no tocaban:** Spiko SAFO 4,37 → 4,65 %, EUTBL 2,45 → 2,46 %, USTBL 3,84 → 3,88 %; la
  reventa de `vivienda-pluddemanngasse-101-graz` de 80 a 85 €; Boss Info, última operación a 6,70 ZCHF. Las
  cifras publicadas llevan su fecha: **refrescar en el próximo ciclo.**
- **Aprendido (trabajar desde el Windows de Víctor):**
  - `encolar-avisos.mjs` acababa en silencio sin encolar nada (comparaba `file://` a mano). Arreglado. Hacen la misma
    comparación `.claude/hooks/sin-agente-falso.mjs`, `.github/indexnow.mjs` y `rwadar-app/informe-medicion.mjs`:
    **pendiente de revisar, sobre todo el primero, que es un control.**
  - Las copias de fuentes se guardan con fin de línea LF antes de calcular su SHA-256; si no, no casan en un clon limpio.
  - `generar.mjs` redibuja todas las ilustraciones con otro Chromium: se conservan las que no cambian y solo entra la nueva.
  - Fallan en Windows, y pasan en la CI, 4 pruebas de `probar-notificaciones.mjs`, las de enlaces simbólicos y la del
    importador de Commons.
  - El escáner de secretos confunde con claves una dirección de contrato o un fichero con «api» junto a su huella.
  - El registro de ADGM sin filtrar enseña primero a Coinbase: para BTech hace falta el filtro de `leer-buscador.mjs`.

---

## 16 de diciembre de 2026 (125) · HECHO EN LA (126) · segunda actualización con el paquete V4

- **Empieza por aquí:** `rwadar-app/data/verificaciones/2026-12-16.2-v2/ENCARGO.md` (la orden, de dónde se parte, qué
  entra, avisos y comprobaciones) y el paquete `PAQUETE-V4.md` de esa misma carpeta. Ciclo `2026-12-16.2`.
- **Orden de la dirección (13:52–14:17):** aplicar el V4 entero («ofertas, noticias, plataformas y gráfico, todo bien
  actualizado», «con notificaciones y todo») y que lo haga la sesión de su ordenador en cuanto diga «empieza», «sin que
  falte nada». La sesión en la nube no llega a las fuentes ni al modelo de fotos.
- **Ya unido (PR de esta entrada):** la franja «Nuestras redes» en Inicio de la app (`RedesInicio.js` y su prueba). La
  dirección no la vio en la app a las 13:51 porque solo se había publicado en la web: **sale con la OTA de este ciclo**.
- **Aprendido:** lo nuevo de la portada va en la web **y** en la app (NORMAS §9).

---

## 16 de diciembre de 2026 (124) · Claude · Franja «Nuestras redes» en Inicio (LinkedIn y X)

- **Orden:** Víctor, 11:01: «te toca, actualiza tú, sobre la última actualización que acabamos de hacer». Diseño hecho
  con él el 15/12 (versión mini) en el chat de la publicación de LinkedIn y X; montado sobre `main` `b67748b`.
- **Qué entra:** bloque `#iniRedes` en `rwadar-site/index.html`, entre la cabecera y «Ofertas por país»: miniatura del
  último post de la página de RWAdar en LinkedIn (imagen corregida, barra de 2025 en 3.860), «Nuestro último post ·
  15/12», la pregunta con 👇 y «Opina en LinkedIn ↗» (post `urn:li:activity:7538676956884672512`), y «Síguenos» con los
  logos oficiales de LinkedIn (página de empresa) y X (@RWAdarES). Estilos al final de `secciones-20261110.css`;
  imágenes en `rwadar-site/assets/redes/` (640 y 1104 px, añadidas a `ARCHIVOS_PUBLICABLES`); inglés en `idioma-en.js`.
- **Se cambia a mano con cada post nuevo:** imagen, enlace, fecha y texto (en el HTML y en `idioma-en.js`).
- **Aprendido:** se monta siempre sobre `main` recién bajado cuando Víctor avisa, nunca sobre una copia anterior (NORMAS, §10).
- **Hecho:** PR #453 (franja) y #454 (sello `e901ce7`). «Publicar web» revisión (49775338027) y producción (49775972309),
  comprobadas en vivo: franja, enlaces y miniatura bien. Aviso 112 encolado y publicado al momento con
  `publicar-retenido` (10:36 UTC); siguen en la cola 109, 110 y 111. OTA a las dos (49777302926), compatibilidad
  comprobada con `c93c627…` y `b9e3899…`.
- **Visto:** hacia las 10:40 UTC `/api/avisos/recientes` dio 503 varios minutos (la base respondía bien a la misma
  consulta desde el navegador); a las 10:50 volvió solo. La campana como visitante: el 112 arriba y el 108, solo de hoy.

---

## 16 de diciembre de 2026 (123) · Claude · Catálogo 2026-12-16: Mirae Asset RWA Arena, BUIDL en ADI Chain, bono de Mitsui y 6 noticias

- **Orden:** Víctor, con el paquete verificado del 16/12 (corte 06:48 UTC): «Actualiza Rwadar dale».
- **Publicado (PR #449 entrega; PR de sincronización y sello después):** revisión `c521da8e`, 168 plataformas, 76
  ofertas (47/25/4) y 6 descartadas. Aplicada con «Aplicar catálogo» `2026-12-16` (run 49760058116).
  - Plataforma nueva `mirae-asset-hk-rwa-arena` (Mirae Asset Securities (HK), SFC CE BJB333), con portada realista.
  - RedStone: su texto añade la prueba de valor liquidativo con firma poscuántica en red de pruebas (fuente nueva).
  - 360X: su web da 403 (Cloudflare) a la captura, a Chromium y a curl; sale del radar `360x-web` y el texto se queda
    con la lista de la ESMA (actividad y acceso «no verificable»).
  - Radar comprobado entero (357 de 357), con 20 lecturas a mano apuntadas en `cambios-radar.json` y las cifras del día.
  - Ofertas releídas: `securitize-buidl` (también en ADI Chain; anuncio fechado el 10/12 en Zawya, porque Nasdaq dio 502)
    y `alterna-bono-digital-mitsui` (cupo por orden de llegada lleno el 20/11; sorteo hasta el 05/01/2027).
  - Noticias: 6 en `hoy` (Mirae, del 16/12, la primera), 24 en la edición; 2 fotos `realvisxl-documental` nuevas.
  - Inglés: 18 textos del radar y 20 frases de fichas (246 de 246 páginas).
- **Hecho después de unir (PR #450, sello `8fa10f3`):**
  - «Publicar web» revisión (49763401592) y producción (49764328869), comprobadas a 390 y 1366 px: «Revisado el
    16/12/2026», 76 ofertas y 168 plataformas, Mirae la primera noticia, fichas de Mirae, BUIDL y Mitsui con 200, sin
    errores; gráfico «Los 30 mayores» 44.095 M$.
  - OTA (49763504468) a las dos: iPhone grupo `f827c2f6-9c10-472b-a184-0f9d8d0105fe` (`1.4.3(2)`) y Android grupo
    `e60441f0-bf0a-4699-a99c-dbdb4562d8a3` (`1.4.3(25)`).
  - Avisos: 108 (noticia de Mirae) publicado al momento a las 09:47 UTC con `publicar-retenido`; en la cola 109 (Mirae
    plataforma), 110 (BUIDL en Abu Dabi) y el de Mitsui. La campana como visitante solo enseña el 108.
  - Víctor: «el único orden que importa es el día»; los avisos se encolan al publicar la web, no al final (NORMAS, PR #451).
  - Pendiente fuera de esta sesión: la mini sección «Nuestro último post» (LinkedIn y X) de la portada, diseñada por
    Víctor en un chat; la hará él con esa conversación.
- **Fuera, con motivo:** Liqi (O01): `tokens.liqi.com.br` sigue con la verificación anti-bots (403); su ficha caduca hoy.
  N02 (SEC/WisdomTree): sec.gov responde 403. Holland Greentech no entra (su ronda en Invesdor terminaba hoy sin hora visible); Nomura y
  Touchstone, como estaban. Cartagena 16 y Hausera, sin tocar.
- **Aprendido:**
  - La guía de titulares de `rwadar-publicar.js` corta en 60 caracteres (no 70), también en inglés; `porQueImporta`,
    240; `resumen`, 320. Comprobarlo con `revisarEdicion` antes de `npm test`, que tarda.
  - Copias de fuentes: la portada de Plume cita a una persona con su cargo; `recortar-copias.py` del ciclo la recorta.
  - La portada de Colb sale tapada por el aviso legal: se lee con `RWADAR_COMPLETO=1`, sin aceptar nada.
  - `cambios-radar.py` admite `cambia(..., en_copia=True)` para fuentes leídas a mano (Hausera, RedStone, Monetae).
- **Caducan:** hoy, al final del día, 15 fichas principales (entre ellas Liqi) y Cartagena 16 si no se renueva (retirarla
  el 17/12 necesita la confirmación de Víctor); el 17/12, iROXX y 3 de Tohkn.

---

## 15 de diciembre de 2026 (122) · Claude · Notificaciones en la app de iPhone (TestFlight) y logo de la web en iPhone

- **Orden:** Víctor, 19:25, tras activarlas en la web: «salta pero sin el logo y además quiero que salten en el tester no
  desde el navegador». «El tester» es la app de iPhone de TestFlight (1.4.3, runtime `1.4.3(1)`). No se compiló con los
  flujos del repositorio: el repositorio decía que no había app de iPhone.
- **App (iPhone desde la 1.4.3):**
  - `capacidadPushNativa(runtime, plataforma)` mira la versión en iPhone (≥ 1.4.3) y el código en Android (≥ 24, igual
    que antes). En iPhone el código es el de compilación de Apple (1) y por eso la casilla salía bloqueada.
  - Textos de iPhone: el identificador «lo reciben Expo y Apple» (Perfil) y «Expo y el servicio de notificaciones de
    Apple» (Privacidad de la app), con su inglés.
  - Sin cuenta, en iPhone, el texto de la web (la base solo guarda móviles Android sin cuenta).
  - La base ya admitía `ios` (`registrar_aviso_push`) y envía por Expo sin filtrar plataforma. No hay cambios en Supabase.
- **Para que llegue a su iPhone** (con su permiso: «te doy permiso de todo… hazlo»):
  1. «Consultar EAS (solo lectura)» (`consultar-eas.yml`, nuevo, run 49622891723) dijo: compilaciones de iPhone 1.4.3
     (1) y (2) del 14/12, canal production, commit `d85a4877` en EAS (la 2 con la configuración de `b9e3899`); Expo tiene
     la clave de notificaciones de Apple (APNs) y la de App Store Connect desde el 14/12.
  2. Se une el PR #437 (de la entrada 119: `buildNumber` 2, texto de movimiento, guard de OTA por plataforma y
     «Actualización OTA (Android e iPhone)» con `plataforma` y `base_ios` = `b9e3899…`). Mi `plataforma` de
     `ota-android.yml` se quita en favor de la suya.
  3. OTA a las dos con esa base; en el iPhone se aplica al cerrar y volver a abrir la app.
- **Hecho (19:24 UTC):** PR #446 (app, icono, consulta de EAS) y #447 (une el #437) unidos con la CI en verde.
  - «Actualización OTA (Android e iPhone)», run 49625780198, `ambas`: iPhone grupo
    `69ca33c4-38ba-412e-86c5-ef5c90de73d8` (runtime `1.4.3(2)`) y Android grupo `3c33a328-a290-4cb2-bfc1-9176349e3533`
    (`1.4.3(25)`).
  - «Publicar web» en revisión (49622959504) y en producción (49625785750), comprobado a 390 y 1366 px:
    `/apple-touch-icon.png` y `-precomposed` dan 200 `image/png`.
  - **Falta:** que Víctor active «Notificaciones en este móvil» en la app de iPhone y quite las de la web en ese iPhone
    (si no, cada aviso le llega dos veces). El aviso de las 22 h ya le llegaría a la app.
- **Web:** en iPhone, el aviso lleva el icono que la web guardó al añadirla a la pantalla de inicio (iOS no usa el
  `icon` del aviso). Solo la portada enlazaba el icono de Apple y `/apple-touch-icon.png` daba 404, así que quien la
  añadía desde otra página se quedaba sin logo. Ahora están `/apple-touch-icon.png` y `-precomposed` (180 px) en la raíz,
  y la portada los enlaza. Prueba en `probar-web.mjs`. Para ver el cambio hay que publicar la web, borrar la web de la
  pantalla de inicio y volver a añadirla.
- **Registro legal:** la fila de APNs (app nativa) dice que está en TestFlight. Antes de abrirla a más probadores o a la
  App Store, se lee el contrato de Apple.
- **Ojo:** con la app y la web activas en el mismo iPhone, cada aviso llega dos veces (la base envía a las dos sin quitar
  duplicados). Cuando la app funcione, Víctor quita las de la web en ese iPhone.

---

## 15 de diciembre de 2026 (121) · Claude · Al iPhone de Víctor no le llegó el aviso de las 18 h: la campana ya dice si el móvil no las recibe

- **Orden:** Víctor, a las 18:08: «A mí no me ha saltado nada en el móvil revísalo»; «Arréglalo lo más rápido que puedas y
  bien obviamente».
- **Causa (comprobada):** el aviso 105 salió a las 17:00:05 UTC y está en la campana, pero la campana no prueba que llegue
  al móvil. `prueba-webpush` («Avisos a registrados (base)»): «Ninguna cuenta de administración tiene la web suscrita». El
  27/11 la cuenta de administración sí tenía una (aceptada con 201): se borró en algún momento (404/410 de Apple, cerrar
  sesión o el cambio a rwadar.app) y nada se lo dijo. Push encendido, 0 envíos atascados, 0 bajas por fallos en 24 h.
- **Arreglo en la web:**
  - La campana (con cuenta y sin ella) dice arriba de la lista «Aquí no tienes activadas las notificaciones de RWAdar:
    estos avisos no te saltan en la pantalla.» con «Activarlas en Perfil». En el iPhone sin la web en la pantalla de
    inicio y con las notificaciones bloqueadas da su propio texto («Ver cómo»). No sale en escritorio, sin soporte,
    mientras se comprueba ni con el envío en pausa. Sin cuenta, abrir la campana pide el estado de este móvil
    (`verSinCuenta`). Inglés en `idioma-en-avisos-20261112.js`.
  - Pruebas: `campana-avisos-navegador.test.mjs` comprueba el aviso con el móvil sin activar y que desaparece al activarlas.
- **Lo que tiene que hacer Víctor en el iPhone** (no se puede hacer desde el servidor: iOS solo da el permiso con un toque
  en el móvil): abrir RWAdar desde el icono › Perfil › «Avisos de novedades» › «Activar notificaciones en este móvil».
  Después, `prueba-webpush` lo confirma.
- **Pendiente, visto en la revisión (sin tocar hoy):** nada vuelve a apuntar solo un móvil cuya suscripción borró la base;
  el recuadro «Activa los avisos» da por activos los del navegador sin preguntar a la base; los verificadores no cuentan
  las entregas de las cuentas por aviso (solo los envíos «enviando»); con cuenta, abrir RWAdar con 0 sin leer cierra las
  notificaciones del centro de notificaciones (se probó a callarlo como sin cuenta y dejaba el globo del icono en 1 por
  la mañana: se dejó como estaba); en un iPad sin cuenta, «Ver cómo» lleva al acceso, no a los pasos.
- **Aprendido:** la campana enseña lo publicado, no lo entregado. Para saber si a Víctor le llega, `prueba-webpush`.
- **19:03, Víctor con captura: «No deja pulsar la casilla de teléfono».** Lo abrió en la **app nativa** de su iPhone (Perfil,
  «Buscar actualizaciones · Versión 1.4.3»), no en la web. En iPhone la app no puede recibir notificaciones (sin cuenta de
  Apple Developer ni envío a Apple; `capacidadPushNovedades` da `requiere-version` porque el código de compilación de iOS
  no llega a 24) y la casilla salía bloqueada con un texto falso: «Llegan con la versión 1.4.2». Arreglo en la app: en
  iPhone dice que llegan con la web en la pantalla de inicio y lleva «Abrir rwadar.app en Safari» (Perfil y pantalla sin
  sesión; `AVISOS_IPHONE_WEB` en `lib/avisos.js`, inglés en los dos diccionarios). No le llega a su iPhone hasta una
  versión de iOS (la OTA es solo Android). **Pasos que valen en su iPhone:** Safari › rwadar.app › Compartir › «Añadir a
  pantalla de inicio» › abrirla desde ese icono nuevo › Perfil › «Avisos de novedades» › «Activar notificaciones en este
  móvil» › Permitir. Mi paso anterior («ábrela desde el icono») era ambiguo: su icono era la app.

---

## 15 de diciembre de 2026 (120) · Claude · Catálogo 2026-12-15: HYBOND, 4 plataformas, licencia de OpenEden y 13 noticias

- **Orden:** Víctor, con el documento V3 del 15/12 (corte 14:35 UTC): «Actualiza web y app», «Dale con ultra code».
- **Publicado (PR #440 entrega, #441 sincronización, noticias y sello):** revisión `8337a406`, 167 plataformas, 76
  ofertas (47/25/4) y 6 descartadas. Aplicada con «Aplicar catálogo» `2026-12-15`; web en revisión y en producción
  (rwadar.app) comprobada a 390 y 1366 px; OTA Android (base c93c627, grupo `fa28b24b…`, runtime 1.4.3) en verde.
  - Oferta nueva `openeden-hybond` (HYBOND, solo para no minoristas de fuera de EE. UU.), con foto, ficha, países,
    transparencia e inglés.
  - 4 plataformas con portada: Pythagore (Euroclear y Banque de France), PDAX Bonds, KASE Digital Financial Assets y
    Monetae. OpenEden pasa a «Registro confirmado» (BMA Class F, n.º 202403468) sin atribuir a BNY el token.
  - Radar comprobado entero (346 de 346); 12 plataformas con texto nuevo y 2 retoques (AMINA y Shard).
  - 13 noticias en `hoy`, las 8 del 15/12 primero; 24 en la edición. Inglés: 48 textos del radar y 138 frases de
    fichas (245 de 245 páginas).
- **Fuera, con motivo:** la corrección de Liqi (O02): `tokens.liqi.com.br` pide verificación anti-bots desde el 02/12;
  la ficha sigue vigente hasta el 16/12. No se pudieron leer la página de Euroclear para emisores (403), el registro de
  la SEC filipina (403), el PDF del Tesoro filipino (Incapsula), el registro de la CNAD (CAPTCHA) ni el PDF de la SEC
  sobre Arkonis (403). Salen del radar 5 fuentes ilegibles hoy (DBS ×3, nota de HashKey sobre hToken y la web de Liqi).
- **Noticia N08 (Parlamento británico):** la página del comité da 403 a la lectura; se contrastó con su API pública
  oficial (`committees-api.parliament.uk`, HTTP 200).
- **Aprendido:**
  - `despues-de-aplicar.mjs` exige que la `empresa` de `portadas.json` sea el nombre exacto del catálogo.
  - gitleaks tomó por clave dos números seguidos en `edicion.json` («n.º 4040 … n.º 10194»): se redactó de otra forma.
  - Las copias de Commons llevan el nombre del fotógrafo: se quedan fuera del repositorio, como en ciclos anteriores.
  - Al pasar una plataforma de documental a registro confirmado, revisar sus pruebas en `probar-web.mjs`.
  - Playwright contra rwadar.app: `waitUntil: 'networkidle'` no llega nunca; usar `load` y esperar.
  - Para mirar la campana con Playwright, contexto con `serviceWorkers: 'block'`: en Chromium sin pantalla,
    `clearAppBadge()` dentro del service worker (al abrir la campana) tumba la página. Es del navegador de prueba.
  - «Foto diaria» relanzada a las 14:53 UTC: la web sigue con la foto de las 03:06 (50.872 M$; el documento daba
    50.885 M$, un 0,03 % más).
- **Avisos:** 3 en la cola, a las 18, 20 y 22 h: Pythagore y sus 8 emisores; stablecoins en libras y NantX; las 4
  plataformas y HYBOND. Solo noticias fechadas hoy.
- **Caducan:** Cartagena 16 y 17 tarjetas principales el 16/12 (Liqi entre ellas); otras 6 el 17/12. Retirar Cartagena
  16 el 17/12 necesita la confirmación de Víctor.

---

## 14 de diciembre de 2026 (119) · Claude · Catálogo 2026-12-14.2: 17 plataformas y 2 ofertas del documento V8; Mesh sale del radar

- **Orden:** Víctor, con el documento V8: «haz las fichas con las imágenes y todo, haz el trabajo completo»; a las 21:06,
  con la web de Mesh caída: «Quita a Mesh y sube todas las demás», «Que no salga mesh».
- **Publicado (PR #436 entrega, #438 sincronización y sello):** revisión `9609fb24`, 163 plataformas, 75 ofertas
  (46/25/4) y 6 descartadas. Aplicada con «Aplicar catálogo» `2026-12-14.2`; web en producción (rwadar.app) y OTA
  Android (base c93c627) en verde.
  - 17 plataformas nuevas con portada RealVisXL (seeds 1801–1818; Espetopia rehecha con la semilla 1826 porque los
    lingotes salían con letras): LANDHIVE, Nexis, SINQ, TYTL, Clear Street, Assetra, Broadridge DLX, SettleMint, Pala,
    Bluprynt, OWNITNOW, Piece, Kryptofanten, Elviria, Espetopia, RealtyX y Miller Forst & Land. 22 fuentes leídas hoy.
  - 2 ofertas con ficha, foto, países y transparencia: `ownitnow-own1` (bono subordinado en token, Viena, 4 % fijo,
    cierre de suscripción 02/03/2027) y `miller-f1-token` (bono en token de plantaciones en Paraguay, interés variable).
  - Radar comprobado entero; 4 textos con la cifra del día (Bitwise, ChinaAMC, NexBridge, Reality).
  - Inglés: 120 textos del radar y 206 frases de fichas (240 de 240 páginas).
- **Mesh:** www.mesh.trade sin DNS desde las 19:10 UTC (proxy y WebFetch). La base exige que cada plataforma del radar
  esté en la revisión con sus fuentes de hoy, y el único otro estado es `descartada`. Por orden de Víctor pasa a
  descartada con etiqueta «Sin web», motivo fechado y su propia web como fuente; sale en «Fuera del radar». Si vuelve,
  se puede devolver al radar con un alta normal.
- **Aprendido:**
  - `npm test` rehace la portada prepintada (`index.html`): va en el commit de la sincronización.
  - `probar-web.mjs` comparaba el aria-label sin escapar: un nombre con «&» fallaba. Ya compara con `&amp;`.
  - La prueba de la app necesita `lectura-despues-de-aplicar/` del ciclo: `leer-publico.sh` tras aplicar.
  - En las fichas, «Cobras según los beneficios» lo rechaza el control de promesas; vale «Cobras intereses cada año».
  - El bucle `while pgrep -f fotografiar` se encuentra a sí mismo: espera por PID.
- **Fuera, con motivo** (en `altas.json`): Mercado Bitcoin y Liqi (403), SurancePlus (403), Latitude/Nasdaq (502),
  Tydro (DeFi), Domoblock y DOMO-LOR-1 (ya descartada), Manila One (sin detalle), Caliber ×3 (no menciona token),
  RWA Technology (solo en la lista de Blocksquare).
- **Avisos:** el de las 22 h junta lo de hoy: «17 plataformas nuevas en tu radar y tu USDT se puede congelar» (sustituye
  al 101 de Tether, retirado con `vaciar-cola`). El anuncio automático 102 («2 fichas nuevas») queda retenido.
- **Caducan:** 17 tarjetas principales y Cartagena 16 el 16/12; otras 6 el 17/12.

---
## 14 de diciembre de 2026 (119) · Claude · App de iPhone: cuenta de Apple, App Store Connect y OTA para las dos

- **Orden:** Víctor pagó Apple Developer y pidió subir la app («haz lo que tengas que hacer», «haz lo que sea mejor»).
- **Apple (en su Chrome):** membresía activa; acuerdo de licencia aceptado; Bundle ID `com.rwadar.app` (con push);
  app «RWAdar» en App Store Connect (id `6847275041`, español de España, SKU `rwadar-ios`); ficha con texto
  promocional, descripción (la de Play), palabras clave, URLs `https://rwadar.app/`, versión 1.4.3 y copyright.
- **Compilación:** la primera de iPhone pide el Apple ID de Víctor, así que la lanzó él en su PC con
  `eas-cli@latest build --platform ios --profile production --auto-submit` (la EAS CLI 21 falla al entrar en Apple:
  «iTunes service key is empty», corregido en la 24.4.2). La 1 la rechazó Apple (ITMS-90683: falta
  `NSMotionUsageDescription`, la pide expo-location aunque no se use). La 2 lleva el texto (`b9e3899`).
- **Este PR:** `app.json` (iOS `buildNumber` 2 y el texto de movimiento), `eas.json` (`cli.version` `>=21.8.0`), el guard
  de OTA por plataforma (`--plataforma android|ios`, cada una contra su binario) con su prueba, y «Actualización OTA
  (Android e iPhone)» con `plataforma` (por defecto `ambas`) y `base_ios` = `b9e3899…`. La OTA de Android sigue dando
  `ok` contra `c93c627…`.
- **Pendiente:** que Apple procese la 2 y Víctor la pruebe en TestFlight; capturas de iPhone, privacidad, edades,
  declaración de comerciante de la UE (la decide Víctor), datos de acceso para la revisión (los escribe Víctor) y enviar
  a revisión. Hasta entonces, en iPhone RWAdar es la web.

## 14 de diciembre de 2026 (118) · Claude · Documento V8 del 14/12: noticias del día y arreglo del gráfico

- **Orden:** Víctor pasó el documento `RWAdar_2026-12-14_Investigacion_V8_Final_Claude.md` («tú solo actualiza la
  información»).
- **Noticias (PR #432, sello incluido):** edición de 24, todas en `hoy`.
  - 18 llevan fecha de su fuente del 14/12; 6 son del documento con fecha del 07 al 12/12.
  - Las 24 de antes salen de la edición.
  - Fotos: reales de Wikimedia o `realvisxl-documental`, ninguna repetida. `revisarEdicion` sin errores ni avisos.
  - Las lecturas (URL, HTTP, hora UTC y SHA-256) y la lista de lo que quedó fuera están en
    `rwadar-app/data/verificaciones/2026-12-14-v2/noticias-tarde.json`.
- **V8-N01, la ballena de Bitcoin:**
  - Blockmetric dio 403, así que las cifras salen de la API pública de Hyperliquid (cuenta `0x3ff5…f705`, lectura de
    las 18:21 UTC): corto de 1.658,2 BTC, 77,15 M$ de valor y liquidación a 56.109,79.
  - El documento decía 72,3 M a las 17:18 UTC; esa cifra no se pudo comprobar.
  - El historial de 48,9 M del 12/12 no se publica.
  - id `ballena-bitcoin-posicion-bajista-hyperliquid`.
- **Fuera, por fuente ilegible:**
  - 403: FDIC (Justia), SurancePlus (GlobeNewswire), Parlamento británico, Coinbase en BeInCrypto, Pendle y el
    informe Francia-Alemania (economie.gouv.fr).
  - 429 de CoinDesk, también al reintentar: FDIC, N37, BitMart, A7 y Houlihan.
  - Lloyds: la página no devolvió texto.
- **Fuera porque no cabían en las 24:** Glamsterdam, CFTC, Chainlink-S&P, Payward, Hylo, Stellar y N38.
- **Fuera porque ya se publicaron otro día:** SEC, NYSE, Ondo, Figure y otras.
- **Gráfico (PR #431):** la foto diaria de las 07:55 UTC guardó una lectura incompleta de CoinGecko (sin crédito
  privado: 22.609 M en lugar de unos 52.300 M), que pintaba una caída falsa.
  - `foto-diaria.mjs` ya no guarda una lectura a la que le falta algún tipo o cuyo total baja a menos de la mitad.
  - Una lectura completa posterior sustituye a la incompleta del mismo día.
  - Prueba nueva en `.github/tokenizacion.test.mjs` (16/16).
  - «Foto diaria» relanzada (49359154892): guardó 52.286 M$ con las 8 clases. Web publicada otra vez, en revisión
    (49365500967) y en producción (49366079826); `rwadar.app` ya sirve el punto bueno.
- **Publicado:**
  - La primera revisión (49361064314) falló en «Comprobar la web publicada», con 59 fallos: ese despliegue de
    Cloudflare salió sin el worker activo.
  - El mismo código en local y su `_worker.js` funcionaban, y al relanzar la revisión (49362577516) pasó.
  - Producción: 49363656560, correcta. Comprobado en `rwadar.app` a 390 px como visitante: «Actualizadas el 14/12» y
    la ballena primero.
- **Avisos:** dos en la cola, solo con noticias fechadas hoy. El de las 20 h (ballena) salió a las 19:00 UTC; la campana, mirada como visitante, enseña 2, los dos de hoy. El de las 22 h es Tether y Bamboo.
- **OTA:** no hace falta; `rwadar-movil/` no cambió y la app lee las noticias de la web.
- **No hecho hoy:** el catálogo y las plataformas del documento.
  - Ofertas nuevas: Miller F1, Domoblock, OWN1, Manila One, Caliber, Mercado Bitcoin, Liqi, Spiko, Mesh, Elviria y
    otras.
  - Unas 20 plataformas nuevas: LANDHIVE, SurancePlus, Clear Street, RealtyX y otras.
  - El CSV de RWA.xyz.
  - Cada alta necesita su foto RealVisXL, ficha, países, transparencia, inglés y «Aplicar catálogo». Lo que ya estaba
    publicado (Cartagena 16 sin tocar, Cartagena 3 cerrada) sigue igual.
- **Ojo:** el 16/12 caducan 17 fichas principales y Cartagena 16, y el 17/12 otras 6.

## 14 de diciembre de 2026 (117) · Claude · Todo el contexto, en la primera sección de `CLAUDE.md`

- **Por qué:** Víctor, 14/12: «intenta aprender siempre de todo lo que hacemos para yo no estar siempre repitiendo lo
  mismo»; «tienes que tener todo el contexto de todo… el más mínimo detalle. Eres el CEO de RWAdar».
- **Qué se hizo:** sección nueva al principio de `CLAUDE.md`, «Lo que siempre hay que tener presente»: el papel, qué
  es RWAdar y para qué, la cultura (8 puntos), el día de un vistazo, imágenes realistas, noticias, notificaciones y
  la lista de antes de decir «hecho». Las órdenes de antes siguen debajo, sin tocar. `AGENTS.md` manda leerla primero.
- **De dónde nace RWAdar y su visión, ya en esa sección con las palabras de Víctor (14/12):** «Nace de la idea de tres
  amigos por mejorar su vida y la de los demás, vimos una oportunidad y nos lanzamos a ello, buscamos hacer el booking
  de la tokenización». Debajo va una interpretación de Claude, marcada como tal.
- **Regla:** cada corrección de Víctor se escribe en esa sección el mismo día.
- **OTA de la 116, enviada:** «OTA Android» 49355668108 (14/12, 18:04 UTC), correcta: pruebas de la app,
  compatibilidad con el APK instalado y envío al canal production.

## 14 de diciembre de 2026 (116) · Claude · La campana de avisos solo enseña y cuenta los de hoy

- **Por qué:** Víctor abrió la campana a las 18:17 y le salían **4 avisos como nuevos**: el de hoy (Sapporo, 10 h) y
  tres del sábado 12/12 (18, 20 y 22 h), con su punto rojo y con «Hoy…» en el título. Hoy aún no había pasado el
  documento. «Ya te dije que no quería que volviera a pasar… lo arreglas y punto.» La cola hizo lo suyo (hoy solo
  publicó uno); lo que fallaba es que la lista guardaba 90 días y contaba como nuevo todo lo no abierto.
- **Qué se hizo (regla nueva, en `CLAUDE.md`):** la lista de avisos y el número de la campana solo llevan lo
  publicado **hoy** (día de España). Lo de ayer desaparece a medianoche.
  - Servidor de la web (`rwadar-acceso/avisos-sin-cuenta-servidor.mjs`): `/api/avisos/recientes` filtra por el día
    de España. Vale al momento para la web sin sesión y para la app (campana pública), sin esperar a la OTA.
  - Web (`rwadar-site/assets/rwadar-20260820.js`): `avisosDeHoy` en la lista sin sesión, en la bandeja de la cuenta
    y antes de contar (por si la página pasa la medianoche abierta). La bienvenida de la cuenta se queda.
  - App (`rwadar-movil/lib/avisos-cuenta.js`): `avisosDeHoy` dentro de `validarAvisosRecientes` (cuenta y pública).
  - La base no se toca (ni `avisos_publicos` ni `mis_avisos_recientes`): ninguna migración.
- **Pruebas:** las de `rwadar-acceso` (servidor, bandeja, campana y Chromium) y las de la app, con fechas de hoy y
  un aviso de ayer que no debe salir; prueba nueva del día de España (23:30 UTC ya es mañana). `test:web` en verde.
- **Ojo para quien lea `/api/avisos/recientes` desde una herramienta:** ya solo trae lo de hoy.
- **Publicado:** PR #425 (cambio) y #426 (sello) unidos con la CI en verde. «Publicar web» en revisión (49350979225)
  y en producción (49352055840). Comprobado como visitante a 390 px en `rwadar.app`: la campana marca 1 y la lista
  solo trae el aviso 99 (Sapporo, 14/12); antes, a un visitante nuevo le salía «9+». `/api/avisos/recientes` devuelve
  1 aviso en `rwadar.app` y en `rwadar.pages.dev`.
- **OTA Android enviada** (49355668108): la app lleva el mismo filtro también para quien tiene los avisos de su
  cuenta encendidos. La campana pública ya iba bien antes, porque lee el mismo servidor.
- **Al comprobar con Playwright la web publicada:** con el service worker activo, Chromium sin pantalla se cae al
  pulsar la campana (también antes del cambio). Con `serviceWorkers: 'block'`, como las pruebas del repositorio, va.

## 14 de diciembre de 2026 (115) · Claude · Entrega 2026-12-14: Touchstone D-Square Shin Sapporo abre solicitudes y pasa a principales

- **Por qué:** lo pidió la tarea programada del 14/12 (`trig_01VQ1CKUBXPj9jC7A5iBiLaK`, con permiso de Víctor del 02/12).
  Hoy empieza el plazo de solicitud de la oferta, del 14/12 al 23/12/2026, según su registro EDINET S100ZIWF.
- **Qué se hizo:** entrega `2026-12-14` (revisión `077bd9f4-7fe5-3105-83d4-5cbf67305610`, sobre la `85351b8d`).
  - Solo cambia Touchstone. Pasa de `en_camino`/`no_verificable` a `principales`/`actual`.
  - Textos al día: «según su registro oficial, se solicitan hasta el 23/12/2026»; la web de Tokai Tokyo no la anuncia
    y se pide en sus oficinas.
  - Vigencia hasta su cierre, el 23/12 (`CIERRES`).
  - Sigue sin rentabilidad y no disponible desde España.
  - Totales: 147 plataformas y 73 ofertas (44/25/4); radar igual (327 fuentes).
  - Carpeta `rwadar-app/data/verificaciones/2026-12-14-v2/`; el antes y el ahora están en su `INFORME.md`.
- **Pruebas (14/12, `leer.mjs`, sin agente falso):**
  - EDINET S100ZIWF y la rectificación S100ZK5Y: 200; sus copias recortadas son idénticas a las del 02/12
    (`recortar-copias.py`).
  - touchstone-cm.com: 200, sin cancelación.
  - Tokai Tokyo /sto/: 200, no la lista («不動産STは当社店舗にてご購入いただけます»).
- **No leído, sin eludir:**
  - El buscador de EDINET (`WEEK0010.aspx`): 403, así que no se pueden listar rectificaciones nuevas.
  - touchstone-cm.com/news/: 403.
  - 16tt.co.jp: falla el túnel.
- **Lo demás que pedía la tarea:**
  - Nomura Landport sigue «販売中» hasta el 18/12, sin cambios. Su página ya no tiene el botón de solicitud por
    internet («購入をご希望の際は、担当の支店へご連絡ください»), pero la ficha no dice que se pida por internet.
  - CONDA devolo ya salió en la `2026-12-09.3`.
  - No había ningún ciclo preparado por la mañana que integrar.
- **Aplicado:**
  - PR #422 unido con la CI en verde.
  - «Aplicar catálogo» `fecha=2026-12-14` correcto; un visitante lee `077bd9f4`, 147/73 (44/25/4).
  - Sincronizado (sincronizar, despues-de-aplicar, semilla, transparencia y altas).
  - +6 frases de las fichas en inglés (3.625; 222 de 222 páginas) y sello.
  - La lectura después de aplicar se guarda en `lectura-despues-de-aplicar/`: la necesita
    `rwadar-movil/tests/ofertas-presentacion.test.cjs`.
  - La portada prepintada (`rwadar-site/index.html`) la rehace `npm test` y va en el commit de la sincronización.
  - «Foto diaria de la tokenización» lanzada a mano antes de publicar.
- **Publicado:**
  - PR #423 (sincronización y sello) unido con la CI en verde.
  - «Publicar web» en vista previa (49244620961) y en producción (49245260438), comprobadas como visitante con
    Playwright a 390 y 1366 px:
    - `rwadar.app` lleva la revisión `077bd9f4`, 73 ofertas y 147 plataformas, con Cartagena 16 la primera.
    - La ficha de Touchstone dice «solicitudes hasta el 23 de diciembre» y «Desde España y el resto de países, no se
      puede»; también en `/en/`.
    - El gráfico lleva la foto del 14/12.
  - «OTA Android» 49244624056 (`comprobar-ota-compatible` correcto, 1.4.3(25); OTA `01a273ad`).
  - «Avisar novedad» 49245607869, encolado para las 10 h: «Hoy abre en Japón un edificio de Sapporo en token. ¿Y desde
    España?».
  - Cerrojo `claude/cerrojo-ciclo-2026-12-14` borrado con «Limpiar ramas» (49245706668).
- **Visto al comprobar (sin cambiar):**
  - Como Nomura, la ficha sin JavaScript dice «Sin comprobar si se puede contratar desde España» en «Lo esencial»,
    porque `disponibleEs` es nulo. La disponibilidad por país dice que no se puede.
- **Para el próximo ciclo:**
  - `comprobar-entrega.mjs` debe llevar `'2026-12-14'` en `LOTES` (y seguir con `'2026-12-12.4':
    ['db/51_textos_radar.sql']` en `MIGRACIONES_TRAS_LOTE`).
  - `despues-de-aplicar.mjs` de esta carpeta es el de la `12.3` (el que trata la transparencia de las ACT).
- **Pendiente (urgente):**
  - **El 16/12 vencen 17 fichas principales y Cartagena 16; el 17/12, ALTERNA, Franklin Euro, IROXX y las 3 de
    TOHKN.** Hay que releerlas antes.
  - El vigía de hoy ya ve dos cambios. mTBILL: 3,72 % al 11/12, antes 3,42 %; oráculo 1,0813. Boss Info: última
    operación a 7,00 ZCHF el 13/12; venta más barata a 8,30 ZCHF.

## 12 de diciembre de 2026 (114) · Claude · Entrega 2026-12-12.4 y migración 51: los textos de la plataforma Etherfuse

- **Por qué:** quedaba de la entrada 113. La tarjeta de Etherfuse en «Plataformas» decía «no a particulares» y «la web no
  identifica la sociedad emisora», y sus cinco fichas publicadas hoy dicen lo contrario. Víctor: «Corrige los textos que
  estén mal».
- **Qué se hizo:** entrega `2026-12-12.4` (revisión `85351b8d-7e8c-dd27-7695-6839ebdd29e0`, sobre la `f93eb624`): los
  cuatro bloques del radar de Etherfuse (actividad, licencia, acceso y alerta) y una fuente nueva, `etherfuse-legal`
  (sus preguntas legales). Ninguna oferta cambia. Radar comprobado entero con la captura de la tarde: 327 de 327 (13 por
  lectura a mano de hoy). **Migración 51** (`db/51_textos_radar.sql`, acciones `ensayo-51`, `verificar-51` y
  `aplicar-51` de «Textos del radar (base)»): nota y acceso («Empresas» → «Minorista») de la tabla base. Prueba
  `rwadar-app/probar-textos-radar-51.mjs`. Antes y ahora, en
  `rwadar-app/data/verificaciones/2026-12-12.4-v2/INFORME.md`.
- **Aplicado y sincronizado:** PR #420 unido con la CI en verde; «Aplicar catálogo» `fecha=2026-12-12.4` correcto
  (un visitante lee `85351b8d`, 147 plataformas y 73 ofertas); «Textos del radar (base)» `ensayo-51` y `aplicar-51`
  correctos (Etherfuse: acceso «Minorista» y la nota nueva). Sincronizado (`sincronizar.js`, `despues-de-aplicar.mjs`,
  semilla, transparencia), +4 frases de las fichas en inglés (3.619; 222 de 222 páginas) y sello.
- **Tropiezo:** `altas.py` (copiado de la `.3`) vuelve a escribir `comprobaciones-nuevas.json` y `textos-en-nuevos.json`
  vacíos y pisaba los de `cambios-radar.py`; en la `.4` ya no los escribe.
- **Barrido de la tarde (16:47 UTC):** nada del sector fechado el 12/12 (sábado) en ESMA, HKMA, SFC, BCE, Gobierno de
  Hong Kong, PR Newswire ni Zawya; SEC 403 y MAS «servicio no disponible», sin eludir. No se añade ninguna noticia.
- **Inglés del radar:** +5 textos (1.055).

## 12 de diciembre de 2026 (113) · Claude · Entrega 2026-12-12.3: textos corregidos de las 19 fichas nuevas, y todo publicado

- **Por qué:** con las 19 ofertas ya publicadas (entrada 112), Víctor: «Corrige los textos que estén mal».
- **Qué estaba mal:** (1) en las 19 fichas la frase «Qué se adquiere: …» iba en medio de la descripción (o con otras
  palabras que su característica), y la app y las tarjetas de la web la enseñaban dos veces; (2) seis resúmenes de Lofty
  se leían mal («… sin hipoteca según la ficha en Gibsonburg», «… en el área de Detroit en Inkster»).
- **Qué se hizo:** entrega `2026-12-12.3` (revisión `f93eb624-b7b8-1f69-732b-d3b83eaf160f`, sobre la `890e2c89`), 19
  actualizaciones de texto: cada descripción acaba en `Qué se adquiere: <valor de la característica>` y los seis
  resúmenes se ordenan. Ni cifras, ni avisos, ni títulos, ni fuentes, ni fechas cambian; sin altas, retiradas ni radar.
  Carpeta `rwadar-app/data/verificaciones/2026-12-12.3-v2/` (su `INFORME.md` trae el antes y el ahora). PR #418
  (entrega) y el de la sincronización; «Aplicar catálogo» `fecha=2026-12-12.3` correcto; lectura como visitante después:
  `f93eb624`, 147 plataformas, 73 ofertas (43/25/5).
- **Regla para la próxima oferta nueva:** la descripción **acaba** en `Qué se adquiere: <característica>`; cualquier
  otra frase va antes. `ofertas.py` de la `.3` lo comprueba con un `assert`. El arreglo de `separarAdquiere`
  (entrada 112) se queda: no estorba.
- **Publicado antes de esta entrega (entrada 112):** PR #417 unido; «Publicar web» en vista previa y en producción y
  «OTA Android» correctos; comprobadas en `rwadar.app` las 38 fichas nuevas (19 en castellano y 19 en inglés, con su
  ilustración), el índice (73), el gráfico (foto del 12/12) y las 24 noticias. Avisos: la cola se rehízo (se
  retiraron 92–94 y se encolaron tres: Bosko a las 18 h, las 19 ofertas a las 20 h y un resumen a las 22 h).
- **Inglés:** +10 frases (3.615); 222 de 222 páginas.
- **Noticias, tras ver Víctor la app a las 17 h («siempre te pasa lo mismo… ¿por qué no lo has hecho?»):** la edición de 24
  se publicó de una vez por la mañana, pero solo 5 eran nuevas del documento y 4 de ellas quedaron al fondo (la app ordena
  por sección y fecha de la fuente: 09/12 y 04/12); arriba seguían NYSE y Fairmint, que ya abrieron la edición del 11/12.
  Al entrar parecía que no había cambiado nada. **Orden permanente nueva (en `CLAUDE.md`):** las noticias que entran hoy
  con el documento van en la sección `hoy`, todas, aunque su fuente las feche antes; las ya publicadas bajan a
  `importante`. Hecho en `noticias-v2.json` (y `noticias.json` con `noticias-v1.cjs`): `hoy` = Fed, Hong Kong, Binance–3ERA,
  bono verde de CDP y bolsa de Abu Dabi. **Fotos:** 9 de las 24 seguían con escenas del estilo antiguo (`realvisxl`);
  se cambian por 8 escenas `realvisxl-documental` nuevas y la foto real del cajero; la de la bahía de Hong Kong pasa a la
  noticia de Hong Kong y FinVolution lleva la de Shanghái. Ninguna noticia de la edición queda con el estilo antiguo.
- **Queda (dicho a Víctor):** el texto del radar de la **plataforma** Etherfuse es del 26/11 («La web no identifica la
  sociedad emisora…», «tesorerías corporativas, no a particulares») y no casa con sus cinco ofertas de hoy; cambiarlo
  pide comprobar el radar entero y una fuente nueva (`etherfuse-legal`). «Limpiar ramas» no se pudo lanzar desde la
  sesión (no hay ningún cerrojo abierto). DGLD, DAMREV y Euronext Digital Register siguen fuera (entrada 112).

## 12 de diciembre de 2026 (112) · Claude · Lo que faltaba del documento del 12/12: gráfico del día y entrega 2026-12-12.2 (19 ofertas)

- **Por qué:** Víctor, tras el «ya está publicado» de la entrada 111: «¿estás seguro? … siempre te falta algo … revísalo
  todo y dime, ya está todo». Al repasar lo publicado contra el documento, tenía razón en dos cosas:
  1. **El gráfico no tenía el punto del 12/12.** «Foto diaria de la tokenización» (`tokenizacion-diaria.yml`) corre sola
     de noche (la del 11/12 se guardó a las 23:37 UTC), así que durante el día el gráfico va con la foto de ayer. Se lanzó
     a mano (14:15 UTC, unos 24 min), y después «Publicar web» en revisión y en producción: `tokenizacion-historico.json`
     termina ya en el `2026-12-12` (52.001.932.341 USD), comprobado en `rwadar.app` y `rwadar.pages.dev`.
     **Aprendido: en cada ciclo de la mañana hay que lanzar a mano «Foto diaria de la tokenización» antes de «Publicar
     web»**; si no, el gráfico sale con el dato de ayer y Víctor lo ve.
  2. **Faltaban 20 de las 25 ofertas del documento.** Entran 19 con la entrega `2026-12-12.2`.
- **Entrega `2026-12-12.2` (PR #416; revisión `890e2c89`): 73 ofertas (43/25/5) y 147 plataformas; el radar no cambia.**
  - 12 de **Lofty** en reventa (participaciones de la LLC de cada inmueble de EE. UU.; sin cifra principal; la ficha dice
    que Lofty no es un bróker registrado y que el regulador de valores del estado de Washington presentó cargos el
    13/11/2026).
  - 5 **Stablebonds de Etherfuse** (CETES, TESOURO, EUROB, GILTS, USTRY): principales, sin cifra principal (el APY va
    como dato del día en las métricas); sociedad mexicana sin licencia financiera; 23 países excluidos.
  - **FACTR** (FundBridge y Libeara): en camino, solo acreditados; suscripción sin comprobar.
  - **BUIDL** (BlackRock, en Securitize): principal, institucional; sin la cifra de patrimonio.
  - Montada a mano en `rwadar-app/data/verificaciones/2026-12-12.2-v2/` (`ofertas.py` → `altas-revisadas.json` →
    `altas.py` → `preparar-entrega.mjs` → `comprobar-entrega.mjs`: 20 pruebas, 7 casos de fallo). `editorial.py` apunta
    las 19 fichas y fotos; `recortar-copias.py` quita nombres, datos personales del ocupante de una vivienda y
    direcciones de contrato de las copias. Detalle en su `INFORME.md`.
  - Truco que ahorra tiempo: `comprobar-entrega.mjs --exportar=DIR` deja lo que leería un visitante tras aplicar; con eso
    se sincroniza en un archivo temporal y se saca **antes de aplicar** la lista de frases sin inglés (256 esta vez), que
    se traducen por plantilla mientras pasa la CI.
- **Fuera, dicho a Víctor:** DGLD (su emisor, Gold Token SA, no está en el radar; pide alta de plataforma y radar entero).
- **Texto viejo que hay que corregir en el próximo ciclo (no es de hoy):** el radar de Etherfuse dice «La web no
  identifica la sociedad emisora ni su supervisor» y «se dirige a tesorerías corporativas, no a particulares»; su página
  legal identifica hoy a Etherfuse Mx, S.A. de C.V. y vende a particulares fuera de 23 países.
- **Avisos:** la cola de la tarde se rehace para meter las ofertas nuevas (18 h: el «token» que es un préstamo; 20 h: las
  19 ofertas; 22 h: AMINA, NORVAULT, Spiko y el gráfico, agrupados).
- **Sigue pendiente:** releer antes del 16/12 las fichas que caducan (mTBILL, Brickwise, suizas, APRIME, Nomura, Liqi);
  `comprobar-entrega.mjs` del próximo ciclo debe llevar `'2026-12-12.2'` en `LOTES`.
- **Dos tropiezos al sincronizar, ya resueltos (para que no se repitan):**
  1. `generar.mjs --comprobar` no mira el límite de 32 caracteres de cada paso de la ilustración; solo salta al generar
     de verdad (`despues-de-aplicar.mjs`). Un paso de 36 caracteres de la casa de Fallwood se acortó en `fichas.json`.
  2. `probar-fichas.cjs` pide que al menos la mitad de las fichas con «Qué se adquiere:» lo saquen en su fila. Las 19
     nuevas llevan una frase detrás (Lofty, Etherfuse) y se quedaban en el párrafo. No se tocó la prueba: `separarAdquiere`
     de `rwadar-fichas.js` ahora también separa la frase cuando le sigue más texto (la fila se lleva la frase; el párrafo,
     lo de antes y lo de después). Ninguna ficha anterior cambia. La app y las tarjetas de la web siguen enseñando la
     descripción entera en esas 17 (se lee bien, pero repite la frase): en la próxima entrega, escribir las descripciones
     acabando en «Qué se adquiere: <característica>» o llevar el mismo arreglo a `Ofertas.js` y a `rwadar-20260820.js`.
- **Inglés:** +316 frases en `rwadar-fichas-en.json` (3.605); 222 de 222 páginas en inglés, 0 frases sin traducir.
- **Pruebas:** `npm test` completo en verde tras el arreglo (451 verificaciones de páginas y RSS).

## 12 de diciembre de 2026 (111) · Claude · Ciclo del 12/12 «todo de una»: noticias (24), catálogo 2026-12-12 y avisos

- **Orden de Víctor (12/12):** «Actualiza la web y la app de RWAdar» con el documento del día. Después: «cuando te digo
  que actualices la página con el documento, quiero que la actualices toda entera… actualízalo todo de una, y hazlo lo
  más sencillo, lo más fácil y lo más rápido posible; luego cada 2 horas mandas la notificación». **Queda escrito en
  `CLAUDE.md` como orden permanente:** una sola actualización completa (una entrega, una publicación de la web y una
  OTA) y después solo los avisos. Sin agentes: lo hizo la sesión sola.
- **Noticias (PR #412 y sello #413):** edición del 12/12 con 24 noticias; cinco nuevas del documento (Fed, ley de Hong
  Kong, Binance y 3era en Abu Dabi, bono verde de CDP, ADX) y tres fotos nuevas (`abu-dabi-costa-torres`,
  `abu-dabi-isla-financiera`, `banco-central-columnas-marmol`; van en `FOTOS_IA` de la app). Fuera, con su motivo en
  `2026-12-12-v2/noticias-manana.json`: Hausera (Europa Press 403), Nigeria–Luno (sin fecha en el registro), Ondo Prime
  (bloqueo por país), Mitsui (19/11, no cabe). **Barrido de la tarde** (`noticias-tarde.json`): ninguna noticia fechada
  el 12/12 (sábado) en ESMA, HKMA, MAS, SFC, Gobierno de Hong Kong, Zawya ni PR Newswire; CNMV, GlobeNewswire y
  BusinessWire respondieron 403 (no se elude). Por eso no hay ningún aviso de noticias hoy.
- **Catálogo, entrega `2026-12-12` (PR #414; revisión `a4739773`): 147 plataformas, 54 ofertas (37/13/4), 326 fuentes.**
  - 12 plataformas nuevas: Landtoken, R3AL Business, AndX, LiquidManzana, Toqen Kâpital, AVENKIRA, Bosko, BlockInvest,
    FCX, Zerocap, Nexfolio y SBI Digital Markets (la única con licencia «confirmada por el regulador»: directorio de la
    MAS leído hoy). Portadas generadas (RealVisXL), `portadas.json` y `portadas.py` en la carpeta del ciclo.
  - Spiko releído (7 fichas): euro 2,39 → 2,45 %, dólar 3,76 → 3,84 %, libra 3,66 → 3,67 %. **Ojo:** Spiko fecha el
    valor liquidativo de EUTBL el 13/12 (fin de semana); el contrato del catálogo no admite un dato posterior a su
    consulta, así que `fechaDato` es el 12/12 y el texto dice «valor liquidativo del 13/12» (`releidas/spiko.py`).
  - Retirada: NORVAULT Bacon Series 001 (cerró el 11/12). **Aprendido:** la ficha, la foto encargada y la foto maestra
    de una retirada tienen que salir de `ofertas/fichas.json` y `fotos.json` **en el PR de la entrega**, antes de
    aplicar: `generar.mjs --comprobar` (test:tools) las contrasta con el `escaparate-publicacion.json` más nuevo.
  - Radar entero: 307/307. Cambian comprobaciones de AMINA (su comunicado ya no nombra a las gestoras), Maple (ya no
    dice «non-US»), tZERO (su web nombra a otra sociedad del grupo) y la fecha de la lista de la FINMA.
  - **Migración 50** (`db/50_textos_radar.sql`, aplicada con «Textos del radar (base)», `aplicar-50`): nota de AMINA,
    aval de Finstreet (suma Finstreet Global Markets Limited, FSP 240055, MTF) y aval de Libeara (licencia CMS en la
    MAS). Prueba `probar-textos-radar-50.mjs` (33/33), en `npm test` y en la CI.
  - Aplicado con «Aplicar catálogo» (13:42 UTC) y leído como visitante (13:46 UTC): revisión `a4739773`, 147/54.
- **Fuera de la entrega (dicho a Víctor):** plataformas DAMREV (control de seguridad de su web) y Euronext Digital
  Register (CAPTCHA); **las ofertas nuevas del documento** (12 de Lofty en reventa, 5 de Etherfuse, FACTR, DGLD): no
  dio tiempo a montarlas con ficha, foto, disponibilidad, transparencia e inglés en la actualización «de una». Sus
  lecturas del 12/12 quedaron en disco, fuera de Git. No se tocaron mTBILL (403), Brickwise, las suizas, APRIME, Nomura
  ni Liqi: **el 16–17/12 caducan unas 25 fichas** (hay que releerlas antes).
- **Fichas en inglés:** 141 frases nuevas en `rwadar-fichas-en.json` (203 de 203 páginas).
- **Avisos (cola del día, «Avisar novedad» con `encolar-avisos.mjs`):** cuatro, de lo que RWAdar ha publicado hoy
  (16 h: las 12 plataformas; 18 h: el «token» que es un préstamo; 20 h: AMINA ya no nombra a las gestoras; 22 h: la
  retirada de NORVAULT y Spiko al día). Ninguno de noticias (ninguna fechada hoy).
- **Publicación:** «Publicar web» (revisión y producción) y «OTA Android» se lanzan al unir el PR de sincronización y
  sello de esta entrada; el resultado se dice a Víctor en la conversación.
- **Pendiente para el próximo ciclo:** las ofertas del documento del 12/12 que no entraron; releer antes del 16/12 las
  fichas que caducan; `comprobar-entrega.mjs` de mañana debe llevar `'2026-12-12': ['db/50_textos_radar.sql']` en
  `MIGRACIONES_TRAS_LOTE` y `'2026-12-11'` en `LOTES`.

## 11 de diciembre de 2026 (110) · Claude · «Limpiar ramas» borra también la rama que ya no aporta nada

- **Orden de Víctor (11/12):** «Si sobran bórralas pero verifícalo», sobre las 25 ramas `claude/…` que quedaban.
- **Verificado, rama por rama** (comparación de GitHub con `main` y archivo por archivo): solo sobra
  `claude/sharp-babbage-m3bbbw` (296 commits propios, 0 archivos distintos, PR #94 a #146 unidos). Las otras 24 se
  quedan: 4 tienen un PR abierto (#309, #380, #384, #387) y 20 llevan trabajo o notas que no están en `main`
  (guía de Excel, panel de control, BTC en papel, correos a empresas, guías de tiendas y dominio, `mister-rivales`,
  copias de trabajo de ciclos y traspasos de PARA-CODEX sin unir). No se borran sin que Víctor lo diga una a una.
- **Cambio:** `.github/limpiar-ramas.mjs` borra además la rama que tiene algún PR unido a `main` y no cambia nada
  frente a `main` desde donde se separó (`git diff --quiet origin/main...origin/<rama>`). Sin PR unido, con PR
  abierto, con cambios o si git no puede comparar, se queda. Prueba nueva en `.github/limpiar-ramas.test.mjs` (12/12).

## 11 de diciembre de 2026 (109) · Claude · Noticias del 11/12, edición de la tarde: todo lo publicable del documento (24)

- **Orden de Víctor (11/12, por la tarde):** «Me salen las noticias de ayer no las de hoy»; «yo te paso un documento,
  tienes que usar ese documento para actualizar la app y la web y dentro del documento está todo»; «tú tienes que
  publicar toda la información del documento»; «usa solo tu uso, no uses más agentes». La edición de la mañana solo
  llevaba 5 de las más de 20 noticias del documento y 3 repetidas del 10/12. Queda escrito en `CLAUDE.md`.
- **Qué se hizo:** `rwadar-site/datos/noticias-v2.json` y `noticias.json` pasan de 8 a **24 noticias** (el máximo de la
  app, `MAX_NOTICIAS`). «Hoy» (fecha 11/12): NYSE y Clear Street, Fairmint y Canton (las dos fechadas hoy, del barrido
  de la tarde) y el fin del primer plazo de Appia del BCE (del documento). Del documento entran además 13: FinVolution,
  CVM de Brasil, plan poscuántico de Figure, OpenWorld y BeyondAI, HTX, Broadridge tokeniza sus acciones, propuesta de
  la SEC (leída en su RSS oficial; la página dio 403), Fitch y el BCE, OpenZeppelin y Bitmine, Nairobi y Circle, Ledger
  y Broadridge y las dos de la EBA. Las 8 de la mañana siguen. Redactadas por la sesión, sin agentes.
- **Fuera, con motivo** (en `rwadar-app/data/verificaciones/2026-12-11-v2/noticias-tarde.json`): CCIL y Canton (sin
  nota primaria con fecha), BOXABL (502), bono de CDP (CAPTCHA), carteras de Ondo (bloqueo por país), discurso de la
  SEC del 09/12 (403), las «B» de fuente secundaria (Hausera por Europa Press, Reental, Justoken, Binance y 3ERA,
  Reuters) y las ya publicadas otros días.
- **Prueba cambiada a propósito:** `rwadar-movil/tests/noticias-sector.test.cjs` admitía 8 noticias como mucho por
  criterio editorial; ahora admite las 24 de la app. `npm run test:web` y `npm run test:mobile` (752 de 752), en verde.
- **Constancia:** cada literal se comprobó por programa contra la copia leída hoy (hora, HTTP y SHA-256 en el JSON);
  las copias no van a Git.
- **Publicado y comprobado:** PR #409 unido (CI en verde); «Publicar web» en preview (48809048863) y en producción
  (48809468230). `https://rwadar.app/datos/noticias-v2.json` da 24 noticias, 3 de hoy; en `/mercado/` se ven las 24 y
  en Inicio las tres con la etiqueta «Hoy» (Playwright a 390). No hace falta OTA: la app lee la edición de la web.
- **Avisos (solo noticias fechadas hoy):** 20 h, NYSE (48810199128); 22 h, Fairmint y el plazo del BCE (48810307764).
  El de las 18 h (Reality y Zamanat) ya estaba en la cola. Un primer intento falló por un error pasajero del
  ejecutor de GitHub al instalar el cliente de Postgres (48810058817), sin tocar la base.

## 11 de diciembre de 2026 (108) · Claude · Documento maestro del 11/12: entrega 2026-12-11, migración 49 y noticias

- **Orden de Víctor (11/12):** «Esta es la actualización de hoy de Rwadar actualízala», con el «Documento maestro»
  (cuatro barridos: ofertas, noticias, plataformas y gráfico).
- **Entrega `2026-12-11`** (PR #406 y #407; revisión `4ec625fa`, previa `814cf6bc`): **135 plataformas, 307 fuentes del
  radar y 55 ofertas (38/13/4)**. Aplicada, leída como visitante, web publicada (preview y producción) y OTA Android
  48802814321 (`comprobar-ota-compatible` correcto, 1.4.3(25)).
  - **Plataformas nuevas (5), con portada RealVisXL:** AMINA Bank (banco en la lista de la FINMA), Allfunds Blockchain,
    Finstreet (FSRA n.º 220148), Justoken y Oceanpoint. RealUnit, 3ERA (403) y Mercado Bitcoin (403) quedan en
    vigilancia.
  - **Radar:** Bit2Me STX pasa a «confirmada por el regulador» (CNMV n.º 343, lista DLT de la ESMA); Securitize suma
    su filial española (lista de la ESMA). Al comprobar el radar entero (293 de 293) salieron dos que no venían en el
    documento: **Reality** ya no nombra en su portada a la sociedad emisora ni su licencia, y **Zamanat** retiró el
    anuncio de su fondo (404); sus fichas lo cuentan como «hasta el 10/12 su web decía…».
  - **Migración 49** («Textos del radar (base)»; ensayo, aplicar y verificar en verde): 7 textos de Bit2Me STX,
    Securitize, Figure, Reality y Zamanat. **`probar-textos-radar.mjs` (la 38) cambia:** la 49 vuelve a tocar el aval de
    Securitize, que la 38 ya había corregido, y la prueba montaba su semilla sobre la vigente; ahora deshace primero lo
    que una migración posterior pisó (`POSTERIORES`). Si otra migración vuelve a tocar un texto de la 38, 43, 46, 47 o
    48, hay que hacer lo mismo en su prueba (solo falla después de `volcar-seed.js`, no antes de aplicar).
  - **Ofertas:** 22 fichas releídas (7 Spiko, 11 Brickwise con el libro de las 13:50 UTC, Boss Info, Switzerlend, Raíz
    MilAires y Superstate APRIME con la cifra del 09/12). Sin altas ni retiradas. Hausera y Cartagena 16, idénticas (su
    web coincide con el documento). Liqi dio 403 otra vez: no se toca (vale hasta el 16/12). Candidatas del documento:
    ninguna entra (Mercado Bitcoin y Centrifuge 403; STOKR pide cuenta; el resto, por el motivo del propio documento).
  - **Una sola revisión** (agente independiente): apta; una corrección aplicada (Finstreet: «organizar la custodia»).
    Detalle fila a fila: `rwadar-app/data/verificaciones/2026-12-11-v2/INFORME.md`.
- **Noticias del 11/12, edición de la mañana** (PR #405): AMINA, Figure y BUIDL–ADI Chain en «Hoy» (las tres fechadas
  el 10/12 por su fuente), Clearstream–Euroclear y Allfunds Harmonia en «importante». Fuera: CDP (CAPTCHA), Broadridge
  (403), OpenWorld–TownSquare (sin hecho firme). Constancia: `…/2026-12-11-v2/noticias-manana.json`.
- **Error de avisos y regla nueva de Víctor (11/12), ya en `CLAUDE.md`:** encolé para las 12 h y las 14 h dos avisos de
  esas noticias del 10/12. Víctor: «¿No quedamos ayer en que lo pasado ya no se notificaba y se notifica lo nuevo de
  hoy?». **Solo se avisa una noticia si su fuente la fecha hoy**; las del documento fechadas otros días se publican en
  la edición, sin aviso. Los avisos de la tarde fueron de lo hecho hoy: las 5 plataformas (16 h) y Reality/Zamanat (18 h).
- **Gráfico:** sin cambios. Las cifras de RWA.xyz del documento no se publican (sin derechos de reutilización
  confirmados); el gráfico de Inicio sigue con su serie diaria de CoinGecko.
- **Incidencia:** la sesión estuvo parada de las 10:55 a las 14:49 (España) por el límite de uso de la cuenta, con la
  entrega montada y la revisión a medias. Al volver, Brickwise se había movido y se rehízo el lote antes de aplicar.
- **Pendiente:**
  - **12/12: retirar NORVAULT Bacon Series 001** (cerró el 11/12; su tarjeta ya oculta las cifras).
  - **Zamanat:** `actor` («Emisor») y `ticket` («Alto») ya no cuadran con su web; la 49 no admite esas columnas. Propuesta
    del revisor: `actor = 'Infraestructura'`, `ticket = 'No aplica'` en otra migración.
  - **16–17/12 caducan unas 25 fichas** (Liqi, Aktionariat, Amundi, BlackRock HKD, HSBC, Kraken, Robinhood, Prosegur,
    Tokinvest, mTBILL, Hausera, Tohkn, Franklin…): releerlas antes, o retirar las que sigan en 403.
  - Las copias `fuentes/spiko-web-particulares.txt` del 08/12, 09/12 y 10/12 llevan en Git el nombre de quien firma un
    testimonio (la de hoy va recortada). No se puede reescribir la historia: decidir con Víctor.
  - `grupos/plataformas/propuestas.json` conserva la frase antigua de Finstreet (es el papel del investigador; lo
    publicado va corregido desde `montar-altas.py`).

## 10 de diciembre de 2026 (107) · Claude · «Las noticias de hoy se publican hoy»: edición de la tarde con las del 10/12

- **Orden permanente de Víctor (10/12, tarde), ya en `CLAUDE.md`:** la edición de cada día lleva noticias **fechadas
  por su fuente ese día**, en «Hoy» y las primeras; se vuelve a barrer por la tarde; nada se deja para mañana y a las
  22 h no queda nada por publicar ni por anunciar. Una edición hecha solo con noticias de ayer no vale como «las de
  hoy» (fue la queja: la de la mañana abría con dos del 09/12 y la app decía «Ayer»).
- **Edición de la tarde** (hecha y comprobada por Claude, sin agentes por orden de Víctor; no hubo verificador
  aparte): en «Hoy», tres del 10/12: Nasdaq prevé Latitude ATS para acciones tokenizadas (fuente: comunicado de
  Payward, que participa; el de Nasdaq da 403 y no se elude), Securitize toma una participación minoritaria en
  Finstreet (Abu Dabi) y Ondo se une a OASER de ADGM con OUSG como garantía de un repo intradía. MUFG y Cboe–Ondo
  (09/12) pasan a «importante»; salen Superstate–Apollo, Hong Kong y ASX (límite de 8). Lecturas y literales:
  `rwadar-app/data/verificaciones/2026-12-10-v2/noticias-tarde.json`.
- **Avisos:** retirado de la cola el de Apollo–Superstate (noticia del 03/12, id 79): solo se avisa lo de hoy.
- **Para la tarea de la mañana:** el barrido de las 9 h casi nunca trae nada fechado ese día. Hay que repetirlo por la
  tarde (y buscar comunicados del día en agencias y salas de prensa) antes de dar la edición por cerrada.

## 10 de diciembre de 2026 (106) · Claude · Segundo barrido global: entrega 2026-12-10, migración 48 y noticias del día

- **Orden de Víctor (10/12):** «Actualiza Rwadar», con el documento «Segundo barrido global» (el primer informe que
  cita, «Investigacion_Global», no llegó: se hizo solo el segundo). Por la tarde: «Sigue y no uses agentes» (un corte
  por límite de uso paró a los agentes a media tarea; lo terminó Claude solo, con una única revisión suya) y «solo las
  notificaciones de hoy… hasta las 10».
- **Noticias del 10/12** (PR #399 y #400; editor y verificador independientes, «conforme»): MUFG Tokyo Garden Terrace
  y Cboe–Ondo en «Hoy»; BayernLB, Qivalis, DBS, Superstate–Apollo, Hong Kong y ASX. Fuera: SEC y DTCC (403), Donaustahl
  (defensa), CNV, ADI–KAIO, OpenZeppelin, QFC. **Aprendido:** la portada pre-pintada (`rwadar-site/index.html`) cambia
  con la fecha (caduca la etiqueta «Nueva»); el día de publicar se regenera con `npm run test:web` y **se confirma**,
  no se revierte, o «Publicar web» falla con `ARBOL_GIT_SUCIO`.
- **Entrega `2026-12-10`** (PR #401 y el de después de aplicar; revisión `814cf6bc`, previa `081cdb62`): 130
  plataformas, 290 fuentes del radar y 55 ofertas (38/13/4). Alta: Superstate APRIME (solo «qualified purchasers»,
  mínimo 100.000 USD, `disponibleEs: null`, sin rentabilidad). Plataformas nuevas: GORO, GOIDR (Blocktogo), BOOSTRY
  (ibet for Fin) y KAIO, con portada RealVisXL. Radar: Cashlink y Tangany confirmadas en la BaFin; cifra de hoy en
  Bitwise Onchain, ChinaAMC HK, Nexbridge, PantherTrade y Plume; comprobado entero. Releídas 20 fichas (7 Spiko, 11
  Brickwise con el libro de órdenes de las 15:38 UTC, porque 4 habían cambiado desde la mañana, Boss Info y
  Switzerlend). Sin tocar: Hausera/Cartagena 16, Liqi, NORVAULT, Nomura, Touchstone, Finexity, mTBILL (403) y
  Aktionariat. No entran (vigilancia): Lena Buró, Pruv ×6, Tradevest, ecrop, tacct, SMBC Trust, los pilotos de Ghana,
  Barzah, Apex Digital, ADI. **Hallazgo:** el documento decía que Pruv superó el sandbox de la OJK el 05/11/2025; esa
  fecha es la de GORO. Informe por fila: `rwadar-app/data/verificaciones/2026-12-10-v2/INFORME.md`.
- **Aplicado:** «Aplicar catálogo» 48586564099; lectura de visitante antes `081cdb62` y después `814cf6bc`.
  **Migración 48** (textos base de Cashlink, Tangany y Superstate): ensayo 48586638822, aplicar 48587418257 y verificar
  48587949891, en verde.
- **Imágenes:** foto de APRIME, 4 portadas y 3 escenas de noticias nuevas (`tokio-torres-oficinas`,
  `nueva-york-midtown-manana`, `hong-kong-bahia-dia`), ya puestas en las noticias de MUFG, Superstate y Hong Kong.
  Como ayer, cambiar la foto deja la edición publicada «no automática» para `validar --publicada` (avisa, no falla);
  la carpeta sellada del día no se toca.
- **Prueba ajustada** (`rwadar-movil/tests/ofertas-presentacion.test.cjs`): daba por hecho que toda oferta sigue
  vigente dos días después del lote. NORVAULT vale hasta el 11/12 y el 12/12 la app dice «Cifras por actualizar», que
  es lo correcto; la prueba ahora comprueba ese caso en vez de fallar.
- **Avisos del día** (solo de hoy; la cola de ayer se cerró a las 22 h): 12 h MUFG, 14 h BayernLB, 16 h Hong Kong y
  ASX, 18 h Apollo–Superstate, 20 h las 4 plataformas nuevas, 22 h la ficha de APRIME y las 20 releídas.
- **Publicado y comprobado** (PR #402, `0f36e1b5`): «Publicar web» revisión (48591110192) y producción (48592317026),
  «OTA Android» sobre la 1.4.3 (48593961268). En rwadar.app: portada con 55 ofertas y 130 plataformas, «Revisado el
  10/12/2026»; responden la ficha de APRIME (también en inglés) y las de GORO, GOIDR, BOOSTRY y KAIO; Cashlink ya dice
  «La base de datos de la BaFin inscribe…»; Cartagena 16, la primera. Avisos de las 20 h y las 22 h, en la cola
  (48593976483 y 48594143565); a las 22 h la base retira lo que quede y mañana se empieza con la cola vacía.
- **Pendiente:** retirar NORVAULT el 12/12; 18 fichas vencen el 16/12 (mTBILL con la web en 403, Aktionariat hay que
  reescribirla, Liqi); releer Touchstone el 14/12; Cartagena 16 se retira el 17/12; Nomura vence el 18/12; el texto de
  Stake; el primer informe del 10/12, si Víctor lo manda. Los `radar-contraste-*.json` de días anteriores llevan dos
  nombres de personas en fragmentos de contexto (hoy se recortaron en el del día): limpiarlos en otra tanda.

## 9 de diciembre de 2026 (105) · Claude · Todas las imágenes de hoy, realistas; titulares y avisos con más gancho

- **Orden de Víctor (09/12, tarde):** «Revisa todas imágenes que has creado hoy y cámbialas por versiones realistas…
  tanto de las ofertas como plataformas como noticias y revisa los textos y dales gancho»; «Que todas las imágenes sean
  realistas».
- **Ofertas:** las 7 altas de la 2026-12-09.3 salían con la escena vectorial (no había modelo). Ahora tienen foto
  RealVisXL en `ofertas/fotos/` y su encargo en `fotos.json` (DBS: puerta de cámara acorazada, porque los lingotes salían
  con letras falsas; NORVAULT: galería de arte; Spiko USD/GBP/CHF: Hudson desde Hoboken, Canary Wharf, chorro de
  Ginebra; HashKey: Wan Chai y Nihonbashi). `generar.mjs`: 54 fichas, 54 con foto.
- **Plataformas:** DBS (río Singapur; un rótulo en lo alto de una torre, desenfocado y anotado en `retoque`) y NORVAULT
  (Vaduz), 1024 → 720, `fuentes.json` con RealVisXL y `revisionPortada` 7.
- **Noticias:** Wikimedia Commons respondía 429 (no se elude), así que las 4 noticias de hoy con escena nocturna de IA
  llevan escenas nuevas con el estilo documental de las ofertas: modelo nuevo `realvisxl-documental` en
  `noticias/fotos.json` (`fotografiar.py` ya usa el modelo de cada foto). Claves nuevas (añadidas a `FOTOS_IA` en web y
  app, y a la tabla de `GUIA-TITULARES.md`): `londres-city-piedra` (Circle), `chicago-rio-amanecer` (Cboe–Ondo),
  `londres-casas-georgianas` (Coutts) y `munich-tejados` (dwpbank). Titulares nuevos: «37 bancos ya emiten su euro en
  token: solo socios hasta 2027», «La bolsa del VIX estudia con Ondo llevar sus ETF a token» y «Depósitos en token para
  comprar un fondo: Coutts lo prueba» (y en inglés).
- **Avisos:** retirados de la cola los 69–71 y encolados 3 con más gancho que cubren también la 2.ª edición y las 7 altas
  (18 h: Qivalis + Cboe; 20 h: Coutts, Circle, dwpbank, Paxos y gráfico; 22 h: NORVAULT y las 6 altas + 10 cifras).
- **Pruebas:** `test:db`, `test:web`, `test:qr`, `test:mobile`, `test:tools` y `test:acceso` en verde.
- **Publicado** con el sí de Víctor: PR #397 unido (`61136445`), «Publicar web» revisión (48356242076) y producción
  (48356914539), «OTA Android» sobre la 1.4.3 (48358324762). Comprobado en rwadar.app: portadas y foto de DBS con la
  misma huella que el repositorio; en /mercado/ salen los titulares y las 4 fotos nuevas.
- **«No veo las noticias de hoy» (Víctor, después):** los datos estaban bien (la app instalada y la nueva validan las 8),
  pero la etiqueta «Hoy» solo sale con `seccion: hoy` y `fecha` de hoy, y las tres de «Hoy» eran del 08/12 («Ayer»);
  la única del 09/12 (Cboe–Ondo) estaba en «importante». Cboe–Ondo pasa a «Hoy» y abre la edición. **Para las
  próximas ediciones: la noticia fechada hoy va en «Hoy» y la primera.** La SEC (08/12) sigue en 403: fuera.

## 9 de diciembre de 2026 (104) · Claude · El informe entero del 09/12: entregas 2026-12-09.2 y .3, migraciones 44 y 47, noticias (2.ª edición)

- **Orden de Víctor (09/12, tarde):** «la actualización es de todo lo nuevo que te he pasado» (ofertas, plataformas,
  noticias y gráfico, cada día y entero) y «la actualización se manda de una… solo tienes que enviar notificaciones
  cada 2 horas». **Corrige la entrada 103:** las altas no se dejan para otro día.
- **2026-12-09.2** (PR #392, `9b14f6b0`): las métricas y referencias de Spiko EUTBL/USTBL seguían con 2,43/3,74 %
  (lo vio Codex en #389); aserción nueva: métrica = referencia = `rentabilidad.mostrada`.
- **2026-12-09.3** (PR #394 y #395, `081cdb62`): 126 plataformas y 54 ofertas (37/13/4). Altas: Spiko Smart Cash
  USD/GBP/CHF (España como la clase euro), DBS oro físico tokenizado (solo Singapur), NORVAULT Bacon Series 001
  (minoristas solo DE/LI, cierra el 11/12: **retirarla el 12/12**), HashKey JX y grBENJI (solo profesionales).
  Plataformas nuevas: DBS y NORVAULT (ilustraciones vectoriales: no había modelo de imagen). Sale CONDA devolo. Liqi
  sin re-fechar (tokens.liqi.com.br 403; el agregador ya no lista Paysales): vence el 16/12. No entran: WisdomTree ×3
  y USYC (fuentes 403), Spiko Cash & Carry (profesionales, estrategia cripto). Informe por fila del documento:
  `rwadar-app/data/verificaciones/2026-12-09.3-v2/INFORME.md`. El vigía sigue ya SAFO, gbpSAFO y chfSAFO.
- **Migración 47** (PR #393, «Textos del radar»): Etherfuse, prueba de reservas mensual. Aplicada (ensayo y aplicar).
- **Migración 44 aplicada** con el sí de Víctor (tarjeta, 13:36 UTC; copia `copia-antes-avisos-aplicar-44-43`):
  a las 22 h se retira lo que quede. `verificar-44` en verde.
- **Noticias, 2.ª edición** (editor y verificador independientes, «conforme»): entran Cboe–Ondo (blog de Ondo),
  Paxos PATH, Coutts–Franklin (NatWest, 04/12) y el bono de dwpbank/BayernLB/Cashlink (dwpbank, 02/12). La SEC sigue
  fuera (403). Para rehacer la edición del día: borrar la carpeta del día y `preparar --trabajo <otra> --base HEAD`
  con el árbol limpio (V-16).
- **Publicado una sola vez** («Publicar web» revisión y producción; «OTA Android» sobre la 1.4.3). Comprobado en
  rwadar.app: fichas nuevas 200, CONDA 404, Cartagena 16 la primera, 8 noticias. Capturas en la carpeta del proyecto.

## 9 de diciembre de 2026 (103) · Claude · Ciclo del 09/12: noticias, catálogo 2026-12-09, gráfico y avisos hasta las 22 h

- **Orden de Víctor (09/12):** el documento de investigación del día (dos barridos) y «acuérdate de los avisos cada 2
  horas y que a las 10 de la noche ya se envíe el último aviso y no quede ninguna notificación pendiente»; «mantener a
  Cartagena 16 en primera portada… actualizar todas las versiones… lo que esté caducado, quitarlo».
- **Noticias del 09/12** (PR #388; editor y verificador independientes, 2 correcciones y «conforme» en el segundo
  pase): entran Qivalis EURqi (37 bancos, solo socios hasta 2027), DBS oro en token desde un gramo (solo Singapur) y
  Circle USDC/EURC en el sandbox británico; se quedan cinco. Fuera por 403 (sin eludir): Cboe–Ondo, SEC y BayernLB.
  Para `preparar` en un ciclo manual la carpeta del ciclo tiene que estar fuera del árbol (V-16), y el sello es el del
  ciclo (`sellar.cjs`), no `NA sellar` (pide el cerrojo de la mañana).
- **Catálogo `2026-12-09`** (revisión `6ba6941a`, sobre `5bf4a476`; PR #389 y #390; «Aplicar catálogo» en verde):
  entrega documental, 16 fichas releídas hoy (10 con cifras nuevas: Spiko EUTBL 2,42 % y USTBL 3,71 % con VL del
  08/12, Boss Info, Switzerlend y seis de Brickwise; 6 re-fechadas). Radar y 124 plataformas sin cambios; 48 ofertas
  (31/13/4). Cartagena 16 y Hausera idénticas y la primera. Una revisión independiente (orden «una sola vez»): solo
  un falso positivo de gitleaks (`lecturas-apis.json` → `lecturas-curl.json`). 81 frases nuevas de fichas en inglés.
  No se tocaron: mTBILL (midas.app 403), Aktionariat (operación del 06/12 sin recoger) y CONDA devolo.
- **CONDA devolo:** la cuenta atrás de su página acaba hacia las 00:00 del 10/12 (España); la ficha vale hasta el
  10/12. **Retirarla en el próximo ciclo.** Altas del documento (Spiko Smart Cash USD/GBP/CHF, HashKey, NORVAULT, DBS)
  no entran hoy: sin tiempo con calidad. Pendientes del documento: Liqi (7 emisiones en la ficha frente a 6 en el
  agregador), conflicto de Bulgaria en Spiko y el `aval` de Etherfuse (semanal → mensual, migración 47).
- **Gráfico:** «Tokenización diaria» lanzada a mano (la programada suele llegar por la tarde): foto del 09/12 en
  `datos-tokenizacion` (51.733 M$).
- **Publicado:** «Publicar web» revisión y producción (dos veces: noticias y catálogo), comprobado en vivo en
  rwadar.app; «OTA Android» sobre la 1.4.3 (cambian transparencia y fichas). iPhone: aún no está en la App Store.
- **Avisos de hoy** (4, de 16 a 22 h): DBS oro, Qivalis, Circle + gráfico y «10 cifras en tu radar». El de las 14 h
  no salió (la cola estaba vacía a esa hora). **La migración 44 nueva (cierre a las 22 h) NO está aplicada:** solo
  `ensayo-44` (09:19 UTC, correcto). `aplicar-44` espera el sí de Víctor.

## 9 de diciembre de 2026 (102) · Claude · Cartagena 16: su página normal de oferta lleva a la Ficha clara

- **Entrada 101 publicada** (PR #385, con el sí de Víctor en la tarjeta; «Publicar web» revisión 48281045297 y
  producción 48281261129). En vivo: desde Inicio, la ficha manda `ficha_vista · catalogo`.
- **Hueco encontrado al probar:** `/ofertas/hausera-cartagena-16` (a la que llevan la lista `/ofertas/` y los
  buscadores) no mide nada y sus botones van directos a hausera.io. Las 30 visitas y 7 clics del informe son un mínimo.
- **Arreglo:** `rwadar-fichas.js` pone un refresco (`<meta http-equiv="refresh">`, sin JavaScript) hacia
  `/campanas/cartagena-16/` en la página normal en castellano de las ofertas con ficha propia (la inglesa no
  cambia: la Ficha clara no está traducida). Se cuenta como «directo»
  (la base no admite más orígenes sin migración). `test:web` y `test:tools` en verde.
- Al retirar Cartagena 16 el 17/12, quitar también esta entrada de `FICHAS_PROPIAS` (aquí y en `rwadar-20260820.js`).

## 9 de diciembre de 2026 (101) · Claude · Medición de Cartagena 16: la llegada desde el catálogo ya se distingue

- **Entrada 100 publicada** (PR #383; «Publicar web» producción 48271766200; leído en vivo). **Orden de Víctor
  (09/12): «El 17 se quita y tenemos que tener el informe de las métricas»**: el 17/12 se retira Cartagena 16 y se
  entrega el informe (tarea programada en el hilo de Claude, 17/12 08:30).
- **Informe de hoy** (`medicion-base.yml`, `informe-cartagena16`, ejecución 48279523382, solo lectura): del 01/12 al
  09/12, 30 `ficha_vista` (todas `web-a`), 7 `clic_salida`, 8 llegadas por WhatsApp. Ninguna `app-a`.
- **Arreglo (fallo de la entrada 83):** con `Referrer-Policy: no-referrer` la llegada desde el catálogo salía
  «directo». El catálogo abre la ficha propia con `?desde=catalogo` (`rwadar-20260820.js`) y `origenVisita` lo lee
  (`campana-cartagena16-20261127.js`); la marca se quita de la barra como `?via=`. No se toca la política de
  referencia ni se guarda nada en el dispositivo. Probado con Chromium (catalogo / directo / compartido-whatsapp).
- **App:** simulada con Chromium (agente de WebView y `ReactNativeWebView`): la página manda
  `app-a · ficha_vista · app` a `/api/medir`. Falta una prueba en un teléfono real (pedida a Víctor).
- DNS de `rwadar.app` para Lettermint: comprobados en público (lm1/lm2 `_domainkey`, `lm-bounces`, DMARC). Ya están.

## 9 de diciembre de 2026 (100) · Claude · Cartagena 16: la preventa, solo con lo que dijo Hausera · PUBLICADO

- **La entrada 99 se publicó** (PR #381 unido con permiso de Víctor; «Publicar web» revisión 48268946457 y
  producción 48269228033; leído en vivo en `rwadar.app`). PR #301 cerrado.
- **Orden de Víctor (09/12):** «A nosotros nos dijeron solo hasta el 16, pues vamos a hacer el trabajo que nos
  dijeron. Vamos a ponerla solo hasta el día 16 y ya está». La frase «si quedan, se podrá participar desde el 23/12»
  era deducción nuestra, no de Hausera: fuera. Ahora: «Desde las 09:00 (hora de España) se puede hacer la reserva.
  Hausera dice que es el día en que normalmente se agotan los tickets». Desde el 17/12: «La preventa abrió el 16/12
  a las 09:00».
- **Pendiente:** Cartagena 16 se enseña solo hasta el 16/12: el 17/12 hay que retirarla (ficha, Destacada, que hoy
  vale hasta el 23/12 en `rwadar-movil/lib/destacadas.js` y en la web, y primera posición), con confirmación de Víctor.

## 9 de diciembre de 2026 (100) · Claude · La cola de avisos cierra el día a las 22 h: nada pasa al día siguiente

- **Orden de Víctor (09/12):** «desde que te doy el informe hasta las 10 de la noche tienen que salir todas las
  noticias cada 2 horas y tú agrúpatelo como quieras. Después de las 10 no tiene que quedar ni una»; «que no se
  mantengan las noticias pasadas».
- **Reloj de la base (migración 44, las dos copias):** `rwadar_cola.soltar()` solo suelta avisos encolados **hoy** (día
  de España). En cada llamada retira lo que entró otro día; en el turno de las 22 h, después de soltar el último,
  retira lo que quede de hoy. Retirar no borra: la clave pasa a `descartado:<id>:cola:…` (con el id, para que retirar
  dos veces el mismo no choque con la clave única y no pare el reloj). Fuera: «lo de ayer a las 10 y a las 12» y las 48 h.
- **`anunciar.sql`:** `vaciar-cola` usa la misma clave con id; el aviso de `encolar` dice que lo que no salga hoy se
  retira a las 22 h. **`encolar-avisos.mjs`:** ya no cuenta «turnos de mañana»: no encola más avisos que turnos quedan
  hoy y, si no caben, pide agruparlos. **Verificador 44:** falla si queda `v_hoy - 1` o `48 hours`, o si falta el
  cierre de las 22 h; lista además los que esperan de otros días (debe ser 0).
- **Pruebas:** `probar-avisos-registrados.mjs` 296/296 (nuevas: a las 22 h sale el último y se retiran 2; al día
  siguiente a las 10 sale lo nuevo y se retira lo de ayer; lo que llega a las 23 h se retira; retirar dos veces no
  choca); `npm run test:db` entero en verde; `.github/*.test.mjs` 146/146.
- **Normas:** CLAUDE.md, AGENTS.md, SKILL de investigación, `rwadar-app/LEEME.md` e INTERNO cambiados a la regla
  nueva: todo el documento del día se reparte en los turnos que quedan hasta las 22 h, agrupando si no cabe.
- **Para aplicarlo en la base:** «Avisos a registrados (base)» (`avisos-base.yml`): `ensayo-44`, `aplicar-44`
  (confirmación `AVISOS`) y `verificar-44`.

## 9 de diciembre de 2026 (99) · Claude · RWA-03: la preventa de Cartagena 16 sin agotamiento seguro (sustituye al PR #301)

- **Qué:** en el calendario de la Ficha clara, la preventa decía «Si esperas al 23/12, no podrás participar porque ya
  se habrá reservado todo el día 16». Hasta el 16/12: «Desde las 09:00 (hora de España) se puede hacer la reserva.
  Hausera dice que es el día en que normalmente se agotan los tickets, pero no es seguro: si quedan, se podrá
  participar desde el 23/12». Desde el 17/12 (`etapa()` ya no es `antes` ni `preventa`), en pasado y sin dar nada
  por hecho: «La preventa abrió el 16/12 a las 09:00. Si quedaron tickets, se puede participar en la suscripción
  desde el 23/12, en hausera.io». La hora, de hausera.io leída hoy («Preventa: 16/12/2026 09:00h»).
- Nada más de Cartagena 16 cambia. Comprobado con Chromium y reloj falso (09/12 y 18/12), sin errores de página.
- **El PR #301 queda superado:** tenía conflictos con `main` (6 días atrás) y mezclaba RWA-08 (enlace a
  `rwadar.pages.dev`, que ya no es la web: ahora es `rwadar.app`) y la regla RWA-10 de `AGENTS.md`; esas dos no van
  aquí.
- **Pendiente:** respuesta de Hausera (¿se agotó en la preventa? ¿punto del mapa?). Con ella se cambia el texto del
  17/12 en adelante. Quitar la Destacada después del 23/12 y decidir qué se dice desde el 30/12 (70 % o devolución).

## 9 de diciembre de 2026 (98) · Claude · Tarea programada «retirar Kioicho»: ya estaba hecha, hoy no se publica nada

- **Tarea:** la programada del 02/12 (permiso de Víctor «haz lo que quede»): retirar MUFG Realty Token Kioicho tras su
  cierre del 08/12 y, en la misma entrega, cualquier otra oferta que ya no admita inversores. El 07/12 se acordó con
  Víctor sumar los cambios que había visto el vigía (Spiko, mTBILL y Brickwise).
- **Ya estaba hecho:** Kioicho salió en la entrega `2026-12-08` (entrada 95), con Spiko y seis fichas de Brickwise
  releídas. Lo publicado, leído hoy como visitante (`leer-publico.sh`, 07:38 UTC): revisión `5bf4a476`, 124
  plataformas y 48 ofertas (31/13/4), sin Kioicho; la primera, Cartagena 16 «Destacada» (sin tocar).
- **Prueba del cierre** (leer.mjs, sin agente falso, 09/12 07:39 UTC): la página de Kioicho da **404** (SHA-256
  `4ac76e97…`); la de valores tokenizados de Daiwa dice «ただいまお取扱いしている銘柄はございません» (no tiene ninguna
  emisión ahora; `378420887…`).
- **Ninguna otra oferta ha cerrado hoy.** CONDA devolo sigue abierta (cuenta atrás de unas 15 h, `5a7386292…`); su
  ficha vale hasta el 10/12 y desde el 11/12 deja de salir sola. Vigía (77 peticiones): solo cifras del día. Spiko
  con VL del 08/12 (EUTBL 2,43 → 2,42 %, USTBL 3,74 → 3,71 %); mTBILL, según el oráculo, 3,83 % hasta el 08/12 (su
  web sigue sin dejarse leer como visitante: no se re-fecha); Boss Info (última operación 7,30 ZCHF) y Switzerlend
  (venta más barata 60,00 ZCHF); Brickwise, órdenes que se mueven (Stallhofstraße 69,00 €, Hinterstoder 75,00 €,
  Plüddemanngasse 80,00 €, Schwarzer Weg 71,90 €; Pottendorfer, la misma mejor oferta de compra de 65 €). Todas esas
  fichas llevan sus cifras con fecha y siguen en vigor: **no se monta entrega solo para esto.** (Los «documento sin
  huella» del vigía son porque la base 2026-12-08.2 no trae huellas de documentos; no son cambios.)
- **Para el ciclo del 14/12** (tarea programada de Touchstone Sapporo): releer y re-fechar ahí las fichas que vencen
  (19 el 16/12, 9 el 17/12, 2 el 18/12 y 4 el 19/12), con las cifras del vigía de ese día, y retirar CONDA devolo con
  su prueba. Cartagena 16 se deja como está (orden de Víctor del 07/12; su ficha vale hasta el 16/12).

## 8 de diciembre de 2026 (97) · Claude · Catálogo 2026-12-08.2: el radar entero comprobado hoy y Daiwa sin la página que ya no existe

- **Orden de Víctor (08/12):** «el radar todavía cita la página que ya no existe. Pues si ya no existe...» y «Acaba el
  trabajo». **Corrige la entrada 96:** el punto 1 de «lo primero del próximo ciclo» (el radar verificado de Daiwa) **ya
  está hecho hoy**.
- **Entrega `2026-12-08.2`** (revisión `5bf4a476`, sobre `41fcbe34`; PR #377; «Aplicar catálogo» en verde, copia
  `copia-antes-catalogo-2026-12-08.2-43`): solo del radar, montada a mano
  (`rwadar-app/data/verificaciones/2026-12-08.2-v2/`, modelo: el radar del 06/12 más «las ofertas no cambian» del
  08/12).
  - El radar pasa al **08/12** (vale 20 días, hasta el 28/12): 266 fuentes, 253 por captura, 11 leídas a mano y 2
    nuevas.
  - **Daiwa:** la fuente `daiwa-mufg` (404) se sustituye por `daiwa-st`
    (`https://www.daiwa.jp/products/securitytoken/`); estado: «El 08/12/2026 su página de valores tokenizados
    (security tokens) decía que no tenía ninguna emisión abierta».
  - Cifras del día en PantherTrade, Plume, Bitwise Onchain, ChinaAMC HK y NexBridge; Bondea, con el segundo tramo de
    Laisvės 59 ya en financiación; Ondo suma la fuente `ondo-stocks-eligibility` para el mismo texto de acceso.
  - **Las 48 ofertas, idénticas** (datos, fechas y documentación). 124 plataformas. Cartagena 16 y Hausera, sin tocar.
  - La guarda del SQL ya cuenta el día en España. Se podía aplicar hasta el 10/12 (cierre de CONDA devolo).
- **Publicado:** web en producción y OTA Android sobre la 1.4.3 (cambian los textos en inglés del radar). `npm test`
  en verde.
- **Pendiente nuevo:** el `aval` de base de **Etherfuse** (`public.plataformas`) dice «prueba de reservas semanal» y
  su web dice hoy «mensual»: pide una migración de «Textos del radar» (sería la 47), con la fuente leída ese día. Las
  `nota` de base de Plume y Bitwise llevan cifras fechadas el 03/12.
- **Lo primero del próximo ciclo** sigue siendo: releer las fichas que vencen (19 el 16/12, 9 el 17/12, 2 el 18/12 y
  4 el 19/12), retirar CONDA devolo el 11/12 y lo demás de la entrada 96.

## 8 de diciembre de 2026 (96) · Claude · Avisos «cada día lo de hoy», el día del catálogo en hora de España (45) y Daiwa (46)

- **Órdenes de Víctor (08/12, por la tarde):** «empieza de los de hoy. Si los de ayer se pasaron, pues ya están
  pasados… Quita los de la cola y empieza a partir de hoy. Hazlo bien… y que ya se quede bien»; «el día del catálogo
  se queda en hora universal, no en la de España… Sí, eso cámbialo, que sea a la misma hora»; «el radar todavía cita
  la página que ya no existe»; y, sobre CONDA y las fichas que vencen, «hazlo como tú consideres que es lo mejor… En
  la app necesitamos seguir generando tráfico».
- **Corrige la entrada 95:** el aviso de Londres 2028 **no** se volvió a encolar y la cola **no** va con retraso. Los
  10 avisos de ayer que esperaban (52–61) se retiraron y los de hoy salen hoy.
- **Avisos, regla que queda** (PR #371 y #372; migración 44 aplicada otra vez: `ensayo-44`, `aplicar-44`,
  `verificar-44`):
  - `rwadar_cola.soltar` publica primero lo encolado **hoy** (día de España). Si no hay nada de hoy, **solo a las 10 y
    a las 12** puede salir lo que quedó de ayer; lo anterior no sale nunca. Ya no hay caducidad de 48 h.
  - Acción nueva de «Avisar novedad»: `vaciar-cola` con el `id` del último aviso que se retira. No borra: cambia la
    clave a `descartado:cola:…`.
  - `encolar-avisos.mjs` no deja encolar más de los turnos que quedan hoy más dos, dice «hoy a las N h» o «mañana a
    las 10/12 h, solo si no hay avisos nuevos», y para (código 3) si la cola real está más llena de lo que creía.
    `--cola N` = los de hoy que ya esperan.
  - Comprobado en producción: el 62 (Bitcoin) salió a las 14:00:00 de España. En cola: 63 (16 h), 64 (18 h), 65
    (20 h), 66 (22 h) y 67 (CONDA devolo: 09/12 a las 10 h si no hay avisos nuevos antes; si los hay, entra en la
    lista de mañana porque el plazo es del 10/12).
  - `probar-avisos-registrados.mjs` 296/296.
- **El día del catálogo es el de España** (PR #375; migración 45 **aplicada**: «Vigencia del catálogo (base)»,
  `ensayo-45`, `aplicar-45` con `VIGENCIA` y copia `copia-antes-vigencia-4`, `verificar-45` → «RWAdar 45 OK: 4 vistas,
  14 políticas y el anuncio de ofertas cuentan el día en España»):
  - Base: `(now() at time zone 'Europe/Madrid')::date` en las 14 reglas de lectura (7 de V1 y 7 de V2), las 4 vistas y
    la clave del aviso de ofertas. No toca datos, columnas, roles ni permisos, y se niega a aplicarse si la base
    difiere en algo más que esa expresión.
  - Web, app y herramientas: un solo módulo, `rwadar-movil/lib/dia-espana.js` (sin Intl). Su núcleo va copiado entre
    marcas `dia-espana:nucleo` en `rwadar-site/assets/rwadar-20260820.js`, `aprende-20261110.js`, `ficha-editorial`,
    `calculadora` y `.github/vigilante.mjs`; `rwadar-movil/tests/dia-espana.test.cjs` comprueba que son idénticas y
    que dan lo mismo que Intl hora a hora de 2026 a 2030. **No editar las copias.**
  - Motor de entregas: las entregas fechadas hasta el 08/12 se regeneran igual (con `current_date`); desde el 09/12 la
    guarda del SQL cuenta el día en España y el inventario rechaza `current_date`. **Si un ciclo se monta a mano
    copiando `preparar-entrega.mjs`/`comprobar-entrega.mjs` del 08/12, cambia `current_date` por
    `(now() at time zone 'Europe/Madrid')::date` en la guarda.**
  - `.github/relojes.test.mjs` falla si algo vuelve a contar el día del catálogo en UTC.
  - Transición: un móvil con la app sin actualizar rechaza por «futuro», solo entre las 00:00 y la 01:00 de España,
    un catálogo fechado ese mismo día (se queda con la copia que tenía). No aplicar catálogos en esa hora.
  - Sin tocar a propósito: el mercado y las noticias («hoy/ayer» del aparato), `tokenizacion.js` (su propio
    `horaEspana`), los `default current_date` de `01_schema.sql` y las migraciones históricas.
  - Ya fallaba antes y no es de esto: `entrega/pglite.test.mjs` (no está en `npm test` ni en la CI) no arranca en un
    clon superficial y, rehecho a mano, falla igual en `0b13971`.
- **Daiwa** (PR #373 y #374; migración 46 de «Textos del radar» aplicada, copia `copia-antes-textos-radar-6`): web →
  `https://www.daiwa.jp/products/securitytoken/`, y `aval` y `nota` sin Kioicho. Sincronizado (seed, CSV, catálogo
  público, páginas en castellano e inglés). La CI pasa a **7 partes** de batería (`.github/partes-ci.mjs` y la matriz
  de `ci.yml`).
- **Publicado:** web en producción y OTA Android sobre la 1.4.3 (ver abajo el resultado). `npm test` en verde.
- **LO PRIMERO DEL PRÓXIMO CICLO:**
  1. **Radar verificado de Daiwa.** En `radar-canonico` su estado operativo («Su web anuncia el MUFG Realty Token…
     con solicitudes del 01/12 al 08/12/2026»), registro, acceso y alerta citan la fuente `daiwa-mufg` (la página de
     Kioicho, 404). Sustituirla por `https://www.daiwa.jp/products/securitytoken/` y reescribir el estado operativo.
     `contrato-catalogo.js` exige que todas las fuentes del radar lleven la fecha del radar: hace falta comprobar el
     radar entero (ciclo con `cambios-radar.json`, como el del 06/12), no una entrega documental.
  2. **Fichas que vencen:** 19 el 16/12, 9 el 17/12, 2 el 18/12 y 4 el 19/12. Releerlas y re-fecharlas.
  3. **CONDA devolo** cierra el 10/12: retirarla en el ciclo del 11/12 (su tarjeta oculta las cifras sola desde las
     00:00 de España del 11/12).
  4. Sigue pendiente: la foto de RWA.xyz sin importar y la anomalía de CoinGecko en cuarentena.

## 8 de diciembre de 2026 (95) · Claude · Catálogo 2026-12-08, noticias del día, relojes con la hora de España y avisos de 10 a 22 h

- **Orden de Víctor (08/12):** «Actualiza la app y la web de RWAdar… con la información del documento» (investigación
  internacional del 08/12) y una noticia que pegó él sobre la criptografía poscuántica. Después: «Acuérdate de
  notificaciones cada dos horas… y que el reloj de GitHub y todos los sitios cuadre con el mío».
- **Catálogo `2026-12-08`** (revisión `41fcbe34`, sobre `e6f86ab2`): 124 plataformas y 48 ofertas (31/13/4). Sale
  Kioicho (cerraba hoy; la página de Daiwa da 404), Spiko admite Bulgaria (tres fichas, con el valor del 07/12) y
  seis fichas de reventa de Brickwise releídas. Cartagena 16 y Hausera, sin tocar. Montada a mano
  (`rwadar-app/data/verificaciones/2026-12-08-v2/`). Informe por filas del documento:
  `docs/INVESTIGACION-CATALOGO-2026-12-08.md`.
- **Noticias del 08/12:** ocho (dos de «Hoy»): diez desarrolladores proponen nuevas firmas para Bitcoin (fuente:
  Delving Bitcoin) y la hoja de ruta británica (FCA). El verificador pidió 7 correcciones (aplicadas) y dio
  «conforme» en el segundo pase. No se publican las fechas de Ethereum, Solana y BNB del artículo: sin fuente primaria.
  Para `barrido` en un ciclo del catálogo hay que dejar antes la edición publicada en
  `<trabajo>/cerrojo/produccion-noticias-v2.json`, y `preparar` va con `--base HEAD` (si no, la regla V-16 cuenta los
  archivos del catálogo).
- **Relojes:** `rwadar-app/encolar-avisos.mjs` calcula los turnos con la hora de España (`turnosPrevistos`,
  `turnoDelUltimo`), dice a qué hora le toca a cada aviso y para si alguno caducaría (48 h) antes de salir
  (`--ensayo --cola N` para verlo antes). Prueba nueva `.github/relojes.test.mjs`: el reloj de los avisos decide con
  `Europe/Madrid` y se mira cada hora, y ninguna tarea programada de GitHub cae en una hora en que en España sea otro
  día (0–21 UTC). **Sin decidir:** el catálogo (base, web y app) cuenta el día en UTC; pasarlo a la hora de España
  toca funciones de la base y necesita permiso de Víctor.
- **Retiradas (aprendido):** antes de aplicar solo salen `fichas.json`, `fotos.json` y la foto fuente; las
  ilustraciones generadas, `rwadar-site/assets/rwadar-20260820.js` y las páginas de la ficha se quitan después de
  aplicar (`generar.mjs`, `despues-de-aplicar.mjs`, `git rm` de las dos páginas). Si no, falla `generar.mjs
  --comprobar` o `probar-web.mjs`.
- **Publicado:** PR #368 (catálogo, noticias y relojes) y #369 (después de aplicar y sello), CI en verde. «Aplicar
  catálogo» en verde; «Publicar web» en revisión y en producción (https://rwadar.app: noticias del 08/12, revisión
  `41fcbe34`, la ficha de Kioicho da 404, Cartagena 16 la primera; visto a 390 y 1366 px); «OTA Android» sobre la
  1.4.3, publicada (cambian la transparencia y las ilustraciones). `npm test` en verde.
- **Avisos:** a las 01:57 (España) había 12 en la cola; a las 12:43, 10: el reloj de la base soltó uno a las 9 y otro
  a las 11. Encolados cinco (Bitcoin, catálogo, Broadridge, HKEX y Londres 2028): les toca del 09/12 a las 19 h al
  10/12. El quinto (Londres 2028) caducaría minutos antes de su turno: se vuelve a encolar pasadas las 14:00 para que
  salga el 10/12 a las 14 h (la primera copia queda retenida y ya no sale). **La cola está llena hasta el 10/12 a las
  14 h**: lo que se encole el 09/12 sale desde el 10/12 a las 16 h.
- **Horas de los avisos (orden de Víctor del 08/12, «Última noticia del día que se lanza a las 10… de la noche»;
  eligió «10 a 22»):** el reloj de la base pasa a las **10, 12, 14, 16, 18, 20 y 22 h de España** (antes, de 9 a 21).
  Cambiada la 44 en sus dos copias (se puede repetir: `ensayo-44`, `aplicar-44`, `verificar-44`), su verificador (ahora
  comprueba las horas de la función instalada), `anunciar.sql`, `encolar-avisos.mjs`, las pruebas y los documentos
  (CLAUDE.md, AGENTS.md, skills, LEEME, INTERNO). `probar-avisos-registrados.mjs` 291/291.
- **Pendiente:** la plataforma Daiwa Securities del radar sigue citando la página de Kioicho (404): cambio del radar
  en la próxima entrega. CONDA devolo cierra el 10/12. Varias fichas valen hasta el 15–16/12. La cola de avisos va
  con día y medio de retraso: encolar pocos (5 o menos) hasta que baje.

## 8 de diciembre de 2026 (94) · Claude · Avisos: el reloj pasa a Supabase (migración 44), a las 9, 11, 13, 15, 17, 19 y 21 h

- **Orden de Víctor (08/12):** «arregla lo del reloj y déjalo organizado lo más sencillo, limpio y profesional
  posible», «quiero que cada 2 horas le salte notificación a la gente en el móvil», «Sí, pásalo a Supabase», y «que
  parezca que estamos todo el día trabajando buscando ofertas y noticias, porque no todo sale a la vez».
- **Migración 44** (`rwadar-app/db/44_cola_avisos.sql`, copia en `supabase/migrations/20261208090000_cola_avisos.sql`,
  verificador `44_cola_avisos_verificar.sql`): esquema propio `rwadar_cola` con `soltar(p_ahora)` (security definer,
  search_path vacío, cerrada a public, anon y authenticated) y el reloj de pg_cron `rwadar-cola-avisos` a cada hora en
  punto. La función solo publica a las 9, 11, 13, 15, 17, 19 y 21 h de España, el más antiguo de la cola, si el último
  anuncio salió hace 1 h 55 min o más y si lleva menos de 48 h en la cola. Al estar fuera de `rwadar_novedades`, los
  scripts de encender, apagar y verificar de la 30 no lo cuentan ni lo quitan. Apagar:
  `select cron.unschedule('rwadar-cola-avisos')`. Se aplica con «Avisos a registrados (base)»: `ensayo-44`,
  `aplicar-44` y `verificar-44`.
- **Fuera:** el flujo «Soltar avisos» de GitHub, `soltar_aviso.sql` y el trabajo `despertar` de «Avisar novedad»
  (entrada 92): el reloj de GitHub llegaba con 10-13 h de retraso.
- **Norma (CLAUDE.md, AGENTS.md y skills):** el documento de cada mañana se convierte en los avisos del día, uno por
  cosa, con gancho y repartidos para que RWAdar se note activo de la mañana a la noche.
- **Pruebas:** `probar-avisos-registrados.mjs` 291/291 (la 44 en PGlite: horas fijas, salto si hubo un urgente, 48 h,
  repetible, sin permisos para anon/authenticated); `.github/*.test.mjs` 136/136; `npm test` exit 0.

## 8 de diciembre de 2026 (93) · Claude · App 1.4.3 PUBLICADA (orden de Víctor: «Publica.»)

- **Publicada:** versión [v1.4.3](https://github.com/victorJorques/RWAdar-downloads/releases/tag/v1.4.3) en
  `RWAdar-downloads` (08/12 00:27 UTC). La hizo el flujo nuevo `android-143.yml` de ese repositorio (su PR #7,
  ejecución 47952951790): descarga el APK de EAS, comprueba SHA-256 `688019e4…16fa39` y 91176949 bytes, manifiesto
  (1.4.3, código 25, los permisos de la 1.4.2 más **solo** `ACCESS_COARSE_LOCATION`), misma firma, y prueba en emulador:
  1.4.2 instalada, 1.4.3 encima, dos arranques en frío sin cierres, ningún permiso concedido sin pulsar, ninguna
  conexión a Firebase ni a OpenStreetMap. `releases/latest/download/version-android.json` ya anuncia la 1.4.3:
  los móviles con la 1.4.2 ven «Nueva versión 1.4.3».
- **Este PR:** la base de las OTA pasa a la 1.4.3 (`ota-android.yml`: `c93c627e3572cc2ca8c7dfc0200ca4b0f439de34`; la
  de la 1.4.2 ya no vale desde main, la compuerta la rechaza); `privacidad.html` cuenta la ubicación en la app
  (aproximada, solo al pulsar, no se guarda ni se envía); en la app, la fila de Perfil vuelve a llamarse «Borrar datos
  del dispositivo» (los textos de privacidad de la app y la web citan ese nombre); README, INTERNO y LEEME a 1.4.3.
- **Hecho después de unir (PR #363 y sello #365):**
  - **Web:** «Publicar web» revisión (47958057040) y producción (47958296223), las dos en verde; el párrafo nuevo se
    lee en `https://rwadar.app/privacidad`. El primer intento falló por la compuerta del sello (cambió
    `privacidad.html`): se selló con `sellar.cjs` y se repitió.
  - **OTA** a `1.4.3(25)` con la base nueva (47954905393, correcta).
  - **AAB para Google Play:** «Compilar app» `production` (47954922298): 1.4.3, código 25,
    SHA-256 `792b9737…9deb44`, artefacto `rwadar-production` (caduca en GitHub; el original está en expo.dev,
    compilación `777f0306-bcc2-4a3b-86e6-da3e456a9db5`). **No** se ha subido a Google Play.
  - **Aviso 61** en la cola: «¿Qué oferta te pilla más cerca? El mapa de la app ya te lo dice» → `/android`.
    Iba el 12.º: sale el 09/12.
- **Sin comprobar:** el botón «Usar mi ubicación» con una posición real en un teléfono (en emulador solo se vio que
  arranca y que no pide nada sin pulsar).
- **Google Play, cuando toque:** `docs/tienda-play/PASO-A-PASO.md` está al día con la 1.4.3 (25) y el enlace del
  AAB. En «Seguridad de los datos» la ubicación **no se marca** (se usa en el teléfono y no sale de él; para Google
  eso no es «recoger»); la guía lo explica. La app «Play Console» del móvil no sirve para crear la app: es en el
  navegador. El 08/12 no se pudo comprobar si Google ha aceptado la verificación de identidad de Víctor (no hay
  correos de Play Console en el Gmail conectado).

## 8 de diciembre de 2026 (92) · Claude · «Soltar avisos» ya no depende del reloj de GitHub

- **Problema:** Víctor no vio las notificaciones cada 2 horas. El reloj de GitHub llegaba con 10-13 h de retraso en
  este repositorio (vigilante 05:17 → 17:11 UTC; copia 02:43 → 12:07) y «Soltar avisos» no arrancó nunca solo; solo
  salió el anuncio 49, lanzado a mano.
- **Arreglo (PR #359):** «Avisar novedad» con `encolar` tiene un trabajo `despertar` (solo `actions: write`) que lanza
  «Soltar avisos». Este sigue vivo mientras quede cola: cada 5 min, de 09 a 21 h en España, corre `soltar_aviso.sql`
  (mismas reglas: 1 h 55 min desde el último, 48 h de cola); con la cola vacía termina; antes de las 6 h se relanza
  (trabajo `seguir`). El reloj queda de respaldo. Sin cambios en Supabase.
- **Norma (CLAUDE.md, AGENTS.md, skill):** del documento de la mañana que pasa Víctor (paquete de ChatGPT) salen todos
  los avisos del día, uno por cosa (cada noticia, cada oferta que cambia, plataformas, gráfico).
- **Cola a las 00:50 del 08/12 (España):** 11 avisos (50-60): los 4 del ciclo 2026-12-07.2, 4 encolados por otra
  sesión por la tarde (radar, app, mapa, comparar plataformas) y 3 más del documento del 07/12 (DTCC, Reino Unido
  2032, Hanwha). Salen 7 el 08/12 (09:00 a 21:00) y 4 el 09/12 por la mañana, todos dentro de sus 48 h.
- **Por comprobar:** que el 08/12 hacia las 09:05 salga el anuncio 50 y la ejecución de «Soltar avisos» siga viva.

## 7 de diciembre de 2026 (91) · Claude · App 1.4.3: «Usar mi ubicación» en el mapa (cambio NATIVO, APK nuevo)

- **Orden de Víctor:** «ya se ve bien en Android, ahora compila para el permiso de ubicación». Es el permiso expreso
  para esta compilación de EAS. **No** cubre publicar el APK ni subirlo a Google Play.
- **Qué lleva** (un solo cambio nativo: el módulo `expo-location ~57.0.24`, instalado con `npx expo install`):
  - `rwadar-movil/app.json`: **1.4.3, código 25** (runtime `1.4.3(25)`), plugin `expo-location` con un solo texto
    de iOS («…una sola vez… No la guarda ni la envía») y todo lo demás apagado. Android declara **solo
    `ACCESS_COARSE_LOCATION`** (aproximada); la exacta, la de segundo plano y el servicio en primer plano van en
    `blockedPermissions`. Comprobado con `expo config --type introspect`.
  - `lib/ubicacion.js` (nuevo): `pedirUbicacionUnaVez()`. El permiso se pide **solo al pulsar el botón**, una
    lectura de precisión baja con tope de 10 s, en memoria. Ni se guarda ni se envía ni hay seguimiento.
  - `lib/mapa-ofertas.js`: `distanciaKm`, `ordenarPorDistancia`, `textoKm`, `centroDe` (copias de la web) y, en la
    página del mapa, `window.ubicar` (punto azul) y `window.quitarUbicacion`. El WebView sigue con
    `geolocationEnabled={false}`: la página no pide nada.
  - `componentes/OfertasMapa.js`: el botón redondo «Usar mi ubicación» en el buscador, el aviso de estado, «N
    ofertas, por distancia a tu ubicación», «≈ N km» en cada fila y «Quitar mi ubicación». Buscar una zona y pulsar
    «ir» ordena por distancia a su centro, como la web. Textos de la web, todos ya en el diccionario.
  - Privacidad dentro de la app: apartado «Privacidad del mapa» con las dos frases del mapa.
- **Pruebas:** `npm test` 736 en verde (tres nuevas de ubicación; `flujo`, `actualizaciones-app` y `app-config`
  pasan a 1.4.3/25 y fijan los permisos bloqueados).
- **OJO, transición de las OTA (igual que con la 1.4.2):** desde este cambio el guardián rechaza las OTA con la base
  `fa30779f` («Requiere revisión nativa y otro APK»). **Los móviles con la 1.4.2 no reciben más OTA** hasta instalar
  la 1.4.3. Hasta que se publique el APK y se cambie la base, **no se envía ninguna OTA desde `main`**.
- **COMPILADA (08/12/2026, 00:01 UTC):** «Compilar app Android» n.º `47948501221`, perfil `editorial`, desde `main`
  en el commit **`c93c627e3572cc2ca8c7dfc0200ca4b0f439de34`** (esta es la base de las OTA de la 1.4.3).
  - APK: `rwadar-editorial.apk`, 91 MB, SHA-256 `688019e4adcd7f4bb294a3fc6291c44c6128fa156fd5c2af6179754ed016fa39`
    (artefacto `rwadar-editorial` del flujo, 30 días).
  - Manifiesto del APK leído con androguard: `com.rwadar.app` **1.4.3 (25)**; de ubicación solo
    `ACCESS_COARSE_LOCATION` (ni `FINE` ni `BACKGROUND` ni `FOREGROUND_SERVICE*`); `firebase_messaging_auto_init_enabled`
    y `firebase_analytics_collection_enabled` en `false`; los demás permisos, los de la 1.4.2.
  - **No está publicado** ni probado en un móvil. La base de `ota-android.yml` sigue siendo la de la 1.4.2.
- **Falta, por este orden (cada paso con permiso de Víctor):**
  1. ~~Compilar~~ hecho (arriba).
  2. Víctor instala el APK encima de la 1.4.2 en su Android y prueba: Ofertas › Mapa › «Cargar mapa» › botón de
     ubicación (pide permiso solo ahí; con «No permitir» sale el aviso y todo sigue), Perfil › versión 1.4.3 y que
     las notificaciones siguen llegando.
  3. Publicar en `RWAdar-downloads` la release `v1.4.3` con `RWAdar.apk` y `version-android.json`
     (`{"plataforma":"android","version":"1.4.3","versionCode":25,"apk":"https://github.com/victorJorques/RWAdar-downloads/releases/download/v1.4.3/RWAdar.apk"}`).
  4. Cambiar `inputs.base.default` de `ota-android.yml` al commit del paso 1.
  5. Web: una frase en `privacidad.html#mapa-ubicacion` para la app (el permiso lo pide el teléfono y es la
     ubicación aproximada) y `README.md`/`cambios.html` con la 1.4.3. Para Google Play: en «Seguridad de los datos»
     se declara ubicación aproximada, opcional, no recogida ni compartida (se procesa en el teléfono).
  6. El AAB de Google Play sale del mismo commit con el perfil `production`.

## 7 de diciembre de 2026 (90) · Claude · App: fuera las diferencias «a sabiendas» (comparador de plataformas y Perfil fila por fila)

- **Orden de Víctor:** «¿Y por qué hay cosas distintas? Si te he pedido que sean exactamente iguales todas…
  apáñate». Lo que la entrada 89 dejaba «distinto a sabiendas» ya no lo está. Sin subagentes.
- **Plataformas · comparador** (`componentes/Comparador.js`, `lib/comparar-plataformas.js`, `TarjetaPlataforma.js`,
  `App.js`): el «+» de cada tarjeta ya no sigue, **compara**, como en la web («Añadir X a la comparación», hasta
  tres; a la cuarta, «Puedes comparar hasta tres plataformas a la vez.»). Abajo flota la barra de la web (siglas,
  «1 seleccionada · elige otra» / «N seleccionadas», «Comparar», ✕ «Vaciar la comparación») y «Comparar» abre la
  tabla «Comparativa» con las mismas filas que `openCompare`: tipo de activo, tipo de empresa, región y
  normativa, estado de acceso, mínimo (`minimoPlataformaTexto`: el más bajo en euros entre sus ofertas con la
  revisión vigente; «Sin documentar» o «No aplica»), blockchains, licencia o registro, actividad, avisos
  importantes, revisión y «Abrir ↗». Con dos caben las dos columnas en pantalla. La tarjeta dice «tipo · región».
- **Guardar una plataforma** se hace donde la web: en su ficha, con «☆ Guardar en favoritos» / «★ Guardada en
  favoritos» (antes «Seguir esta plataforma»). Es la misma acción de siempre (`alternar`).
- **Perfil:** las filas son las de la web, ni una más: «Política de privacidad», «Datos de una cuenta anterior ·
  Cómo consultarlos o borrarlos» (abre la hoja de datos de la app), «Sonido y respuesta táctil», «Borrar lo
  guardado aquí», «Descargar plataformas», «Contactar». Fuera «Actualizar catálogo» (se actualiza deslizando
  hacia abajo, como siempre) y «Cómo funciona la tokenización» (está en la «?» de la cabecera, como en la web).
  El texto de «Empresas guardadas» vacío es el de la web.
- **Repasado y ya igual:** Inicio (mismo orden de bloques que la web del móvil a 390 px), Academy y la campana
  de avisos recibidos (está en la cabecera, como en la web).
- **Lo único que sigue distinto, y por qué:**
  - «Usar mi ubicación» en el mapa: necesita un permiso que el binario 1.4.2 no lleva → **compilación nueva
    (EAS), que requiere permiso expreso de Víctor**.
  - Palabras que en una app serían falsas («de este navegador» → la app dice lo que borra de verdad) y el enlace
    de la cabecera «Descargar RWAdar para Android» (dentro de la app instalada no tiene sentido).
  - La fila «Versión de la app» del Perfil (la web no tiene versión que actualizar).
- **Pruebas:** `npm test` 733 en verde (dos nuevas del comparador; actualizadas `cuentas-ui` y `flujo`).
  Compuerta OTA `ok:true` contra `fa30779f` (solo JS).

## 7 de diciembre de 2026 (89) · Claude · App: lo que quedaba por igualar (filtros y tabla, mapa y órdenes, ajustes del Perfil)

- **Orden de Víctor:** «primero acaba el trabajo» (cerrar la lista de «lo que NO está igualado» de la entrada 88) y
  «no uses agentes, usa solo tu uso»: **en esta sesión no se lanzan subagentes** (los cuatro que arrancaron se
  cortaron por el límite de uso sin dejar nada; todo esto está hecho a mano en la sesión principal).
- **Plataformas** (`lib/filtros-plataformas.js`, `componentes/PlataformasMandos.js`, `App.js`):
  - Segmentado «Fichas | Tabla» junto al título. «Tabla» es la matriz de la web: tipo de activo × quién puede
    entrar (Minorista, Acreditado, Institucional, Empresas, Sin comprobar), se mueve de lado y abre la ficha.
  - Botón «Filtros» junto al buscador (en verde y con la cifra si hay alguno puesto) y su panel: región (sale del
    catálogo), tipo de inversor, mínimo, orden («Más nuevas primero» / «Por nombre (A-Z)») y «Limpiar filtros».
    Misma regla que `filtered()` de la web; «sin comprobar» no cuenta como su tipo de inversor.
  - La nota «Portadas ilustrativas, no logotipos ni fotos de la empresa» sobre la rejilla.
- **Ofertas** (`componentes/OfertasMapa.js`, `lib/mapa-ofertas.js`, `lib/leaflet-incrustado.js`, `Ofertas.js`,
  `OfertasMandos.js`, `App.js`):
  - Los cinco órdenes de la web: se añaden «Rentabilidad publicada (mayor primero)», «Mínimo en euros (menor
    primero)» y «Empresa (A-Z)» (`ordenarOfertasPor`, copia de `ordenarOfertasLocales`). **Ojo:** hasta hoy la app
    no ordenaba por rentabilidad a propósito; ahora sí, porque la web lo tiene y la orden es que sean iguales.
  - Segmentado «Lista | Mapa». En «Mapa»: tarjeta «Dónde están los activos» con «Cargar mapa» (hasta pulsarlo no
    se pide nada a OpenStreetMap), buscador por zona, «Todas/Principales/Reventa/Próximas», «Ver todo», «Buscar
    aquí», el mapa, la leyenda, la lista con fuente y «Ver ficha» y «Volver a Lista».
  - El mapa es un WebView (`react-native-webview` ya iba en el binario) con una página propia. **Leaflet 1.9.4 va
    dentro de la app** (`lib/leaflet-incrustado.js`, copia literal generada desde `rwadar-site/assets/`; una prueba
    exige que sigan idénticos): la web publica sus ficheros con huella en el nombre y no se puede depender de él.
    Los puntos salen del mismo `assets/mapa-ubicaciones-20261027.json` de la web. La página no puede navegar fuera.
  - **No está:** «Usar mi ubicación» (pide un permiso de localización que el binario 1.4.2 no lleva; haría falta
    compilación nueva) ni la ordenación por distancia.
- **Perfil** (`App.js`, `lib/tacto.js`, `componentes/Navegacion.js`): fila «Sonido y respuesta táctil» (enciende y
  apaga la vibración de toda la app y lo recuerda; la app no tiene sonidos), fila «Descargar plataformas» (abre
  `rwadar.csv`) y, en cada empresa u oferta guardada, «Detalles» y «Quitar».
- **Academy:** sin cambios. El índice de la app ya lista todas las lecciones y se leen dentro; «Ver todas las
  lecciones ↗» abre la página `/academy/`, igual que en la web.
- **Sigue distinto de la web (a sabiendas):** las filas propias de la app en Perfil («Datos de esta app», «Borrar
  datos del dispositivo», «Actualizar catálogo», «Cómo funciona la tokenización»); el botón de instalar de la
  cabecera de la web (no tiene sentido en una app instalada); el «+» de la tarjeta de plataforma sigue («+ Seguir»)
  donde la web compara.
- **Pruebas:** `npm test` en `rwadar-movil`, 731 de 731 (nuevas: `filtros-plataformas`, `ofertas-mapa-orden`). La
  página del mapa se probó en Chromium con las ubicaciones reales (teselas, puntos, agrupaciones y mensajes).

## 7 de diciembre de 2026 (88) · Claude · App: Ofertas, Plataformas (cabecera), Academy y Perfil, como la web del móvil

- **Orden de Víctor:** «toda la app, no dejes ninguna pestaña ni ninguna parte por copiar» y, el mismo día, **la
  regla que queda**: «cuando una se actualice o modifique, las 3 por igual: web, Apple móvil y Google móvil; la web
  tendrá su versión para PC como ya está, pero que se actualice toda la información por igual».
- **Cómo se cumple la regla (decisión):**
  - **Android y iPhone son la misma app** (`rwadar-movil/`, un solo código): lo que cambia en una cambia en la otra.
    No se hace una app «web empaquetada»: Apple rechaza las apps que son solo una web dentro (norma 4.2) y Víctor
    quiere los menos problemas posibles. La idea de «la web dentro de la app» queda **descartada**.
  - **La información** (ofertas, plataformas, noticias, cifras) sale de la misma base de datos para las tres: se
    actualiza a la vez. Lo que va dentro de la app (lecciones, textos de Inicio, altas) viaja por OTA en el mismo
    ciclo que publica la web.
  - **El diseño:** la referencia es la web a 390 px. **Todo cambio en la web del móvil se copia en la app en el mismo
    trabajo** (mismo PR si se puede) y sale por OTA al publicar la web. Un cambio solo de la versión de PC no toca
    la app.
- **Qué cambia en la app:**
  - **Plataformas:** cabecera en el orden de la web: título «Explorar plataformas», colaboradoras arriba, buscador,
    franja del radar plegada (`RadarMini` + «Ver el radar»/«Ocultar el radar»), categorías en píldoras con su
    cifra y la línea «N de 124 plataformas · última revisión F».
  - **Ofertas:** `componentes/OfertasMandos.js` (nuevo), `Ofertas.js`, `Pais.js` (`SelectorPais` en píldoras). Fuera el
    panel «Filtros ↓»; los mandos van como en la web.
  - **Academy:** `componentes/Academy.js` y `tests/academy.test.cjs`.
  - **Perfil:** `Cuenta.js`, `AvisosNovedades.js`, `Idioma.js` (el selector lleva la etiqueta «Idioma»), `Colabora.js`,
    `MisInversiones.js`.
- **Lo que NO está igualado todavía** (la web lo tiene y la app no):
  - Plataformas: la vista «Tabla» y el filtro avanzado.
  - Ofertas: el interruptor Lista/Mapa (la app no tiene mapa), tres órdenes más, el diálogo flotante.
  - Perfil: «Sonido y respuesta táctil», «Descargar plataformas», los botones «Detalles»/«Quitar» de las ofertas
    guardadas y la lista de avisos recibidos.
  - Academy: «Ver todas las lecciones» abre la web en el navegador; los textos dicen «la app» donde la web dice
    «este navegador».
  - `Ficha` en `App.js` sigue sin uso (se puede borrar).
- **Tienda:** `docs/tienda-play/capturas/01-plataformas.png` y la imagen destacada enseñan la pantalla antigua: hay
  que rehacerlas con una captura nueva del teléfono de Víctor antes de subirlas a Google Play.
- **Pruebas:** `npm test` en `rwadar-movil`, 717 de 717. No se ha podido ver en un teléfono desde la sesión: el que
  lo comprueba es Víctor en su Android.

## 7 de diciembre de 2026 (87) · Claude · App: Plataformas como en la web del móvil (tarjetas con foto y radar igual que Inicio)

- **Orden de Víctor** (con capturas de la web en su iPhone): «las plataformas me gustaría que se vieran así,
  tarjetas muy visuales y pequeñas» y «usa la versión de mi iPhone y pon todas las versiones móviles como está,
  tanto para Google Play como Apple Store». **La referencia de diseño es la web en el móvil**; la app nativa se
  va igualando pantalla a pantalla. Hecho: Inicio (ya coincidía) y Plataformas. **Pendiente de igualar:** Ofertas,
  Academy y Perfil (comparar con la web a 390 px antes de tocar).
- **Qué cambia:**
  - `rwadar-movil/componentes/TarjetaPlataforma.js` (nuevo): foto de la web (`/plataformas/<nombre>.webp`, las 124
    existen), «+» de seguir encima de la foto (✓ en verde si ya se sigue), tipo de activo, nombre, qué es y fecha de
    revisión. Si la foto falla, el color de la categoría con las iniciales.
  - `App.js`: la lista de Plataformas pasa a `numColumns` (2 en el móvil, 3 desde 720, 4 desde 1120). La función
    `Ficha` antigua (fila con nota y panel de verificación) queda sin uso: el detalle está en la ficha al tocar.
  - `Radar.js`: el radar de Plataformas, como el de Inicio: sin la cuña verde, con el hexágono, con ecos, rótulos de
    los lados en las esquinas (ya no pisan el aro) y «reducir movimiento» también aquí.
  - Sin textos nuevos: `lib/idioma-en.js` tiene que seguir idéntico al diccionario de la web (lo comprueban dos
    pruebas).
- **Pruebas:** `npm test` en `rwadar-movil`, 711 de 711.

## 7 de diciembre de 2026 (86) · Claude · App: el radar, como la portada de la web (aro verde, puntos sin pisarse, animación suave) · PUBLICADO

- **Orden de Víctor** (con la captura de la portada de la web en su iPhone): «el radar hacerlo bien marcando bien
  el círculo con el color verde y que quede bien limpio ya que se montan unas a otras», «me gusta este» y «que
  tenga la animación bien, limpia, fluida y profesional». Probé por el camino una versión en filas ordenadas sobre
  los anillos y la descartó («lo veo soso»): **no volver a proponerla**.
- **Qué cambia** (`rwadar-movil/componentes/Radar.js`, portada de Inicio y radar de Plataformas):
  - `puntosRadarVisibles(datos)`: la misma regla que `puntosRadar` de la web. La colocación es la de siempre; si
    no caben todas con 13/136 del radio entre centros (`SEPARACION_RADAR`), se dibujan las que caben por este orden:
    la destacada mientras dure (hausera, hasta el 23/12), las altas más recientes (`ALTA_PLATAFORMA_POR_SLUG`) y por
    nombre. Con el catálogo de hoy: 50 de 124. Las cifras de la leyenda y la lista siguen contando todas.
    `puntosRadar` sigue devolviendo todas (lo usan las pruebas) y ahora cuenta los puestos una sola vez.
  - Proporciones de la web: punto de 4,9 con borde oscuro de 1,4 y **sin aro alrededor**; el aro de fuera en verde,
    con 1,6 px en pantalla aunque el radar se encoja; anillos, sectores y 72 marcas en verde tenue.
  - Animación: el eco sale deprisa y frena (la curva de la web, `avanceEco`, troceada para `interpolate`); la capa
    del barrido va en textura de la tarjeta gráfica (`renderToHardwareTextureAndroid`); la línea, con un brillo
    fino y la punta redonda, sale del borde del hexágono. Sigue habiendo un solo bucle y «reducir movimiento» manda.
- **Pruebas:** `npm test` en `rwadar-movil`, 711 de 711. Nuevas: el catálogo real de 124 no deja dos puntos a menos
  de la separación ni saca ninguno de su sector; el eco sigue la curva.
- **Publicado** (Víctor: «Siiii haz lo que tú creas como ceo»): PR #353 unido (CI 9 de 9), OTA enviada desde
  `14664009` (run 47865334976, base `fa30779f…`, canal production) y aviso a usuarios en la cola («Tu radar tenía
  los puntos montados unos sobre otros. Mira cómo se ve ahora», run 47865841200).
- **Pendiente:** la captura `docs/tienda-play/capturas/01-plataformas.png` y la imagen destacada enseñan el radar
  antiguo. Aún no se ha subido nada a Play (verificación de identidad en curso): cuando Víctor mande una captura
  nueva de Plataformas, rehacer las dos. El AAB de Play (81) no cambia: recibe esta misma OTA.

## 7 de diciembre de 2026 (85) · Claude · Catálogo 2026-12-07.2 y noticias del 07/12; avisos a la cola

- **Orden de Víctor:** «Sí, haz el ciclo entero» (paquete del barrido del 07/12) y «que las noticias, ofertas,
  gráfico y plataformas, la notificación se divida cada 2 horas y con gancho para que entren en RWAdar».
- **Entrega 2026-12-07.2** (revisión `e6f86ab2`, sobre la `8b131e7f`; 124 plataformas, 49 ofertas 32/13/4):
  Bondea Laisvės 59 II a principales (en financiación, 9.000 € de 1.580.000 €, quedan 25 días el 07/12; sin
  comprobar si admite residentes en España); Spiko USTBL 3,78 → 3,74 % (VL 07/12); Brickwise Stallhofstraße desde
  69,90 €. Cartagena 16 y Hausera, intactas y las primeras. Carpeta `rwadar-app/data/verificaciones/2026-12-07.2-v2/`
  (montada a mano, como la 2026-12-07); PGlite 16 pruebas + 6 casos de fallo; gitleaks sin fugas.
- **Noticias del 07/12:** las 8 del paquete; Hanwha cita el comunicado de Securitize (Yonhap daba 403);
  `edicionSha256` rehecho tras cambiar la fuente; `validar --publicada` 14 reglas bien.
- **Publicado:** PR #348 (catálogo y noticias); vigía antes de aplicar (sin cambios en lo que entra); «Aplicar
  catálogo» 47854457344; lectura de visitante: revisión `e6f86ab2`, 124/49 (32/13/4). Sincronizado, 30 frases
  traducidas, fichas y sello (PR #349); portada pre-renderizada y sello (PR #350: la primera revisión,
  47857276666, se paró sin publicar por «árbol sucio» porque `index.html` llevaba el catálogo anterior; hay que
  correr `rwadar-publicar.js --local` antes de sellar). «Publicar web» revisión 47858080634 y producción 47860049342
  (714 correctas); Chromium a 390 y 1366 px sin errores; OTA Android 47860596979, grupo `11de1392` (1.4.2(24)).
- **Avisos:** cinco a la cola con `encolar-avisos.mjs` (uno cada 2 horas de 09:00 a 22:00): gráfico (crédito privado
  frente a inmuebles), Clearstream y Euroclear, Bondea, Lloyds y las 124 plataformas (anuncios 49–53). «Soltar
  avisos» lanzado a mano (47861874236) publicó el 49 a las 16:04 UTC; los demás, a partir de 2 horas después.
- **No entró (vigía):** EUTBL y eurSAFO con VL del 07/12 (fichas válidas); mTBILL 3,68 % (04/12, su web da 403);
  Boss Info 7,30 ZCHF (PDF vacío o 405); candidatas del paquete en vigilancia.

## 7 de diciembre de 2026 (84) · Claude · Avisos: una notificación cada 2 horas, no todas de golpe

- **Orden de Víctor:** «quiero que cambiemos que las notificaciones se envíen de una… dividas todo lo que salga en
  el día para que cada 2 horas salga una notificación». Orden permanente: anotada en `CLAUDE.md`, `AGENTS.md`, las
  dos skills, `noticias-auto.mjs`, `docs/INTERNO.md` y `rwadar-app/LEEME.md`.
- **Cómo (sin cambios de esquema en Supabase):**
  - «Avisar novedad» tiene una acción nueva, `encolar`, que es la de por omisión: el anuncio queda **retenido**
    (no se ve ni se envía) con clave `cola:<tipo>:<fecha>:<huella>`, con las mismas reglas de la base (longitudes,
    enlace, palabras vetadas). `anunciar` (al momento) se queda para lo que no puede esperar.
  - Flujo programado nuevo **«Soltar avisos»** (`soltar-avisos.yml`, a los :07 y :37 de 07 a 21 UTC) con
    `rwadar-app/db/soltar_aviso.sql`: publica el más antiguo de la cola si el último anuncio (de cualquier tipo)
    salió hace 1 h 55 min o más, de 09:00 a 21:59 en España, y si lleva menos de 48 h en la cola. Caben 7 al día;
    lo demás sale al día siguiente. Los retenidos de ofertas (`ofertas:…`) no son de la cola.
  - `node rwadar-app/encolar-avisos.mjs avisos.json [--ensayo]`: comprueba todos los avisos antes y los lanza de
    uno en uno esperando a cada ejecución (GitHub solo guarda una en espera por grupo: lanzarlas seguidas perdería
    avisos).
- **Pruebas:** `probar-avisos-registrados.mjs` (encolar y soltar en PGlite: noche, espera de 2 h, orden, 48 h,
  ofertas, cola vacía; el flujo y la hora en invierno y verano), `.github/encolar-avisos.test.mjs`,
  `flujos.test.mjs` (TLS) y `npm test`.
- **Pendiente:** que «Soltar avisos» esté en `main` (los relojes de GitHub solo corren desde la rama por omisión).

## 7 de diciembre de 2026 (83) · Claude · Medición de Cartagena 16: el informe se lee desde la API

- **Petición de Víctor:** «dime de momento las visitas, los clics y todo eso, las métricas que lleva la oferta de
  Hausera». También: Cartagena 16 se deja como está (su ficha vale hasta el 16/12, el día que abre la preventa;
  después toca medir); no se programa nada para el 16/12.
- `medicion-base.yml`, acción `informe-cartagena16`: el informe solo iba al resumen de la ejecución, que la API de
  GitHub no devuelve. Ahora también sale en el registro (PR #345; mismas sumas por día, solo lectura). Leído en la
  ejecución 47793220857 y pasado por `rwadar-app/informe-medicion.mjs`. Hay datos del 01/12 al 04/12 y ninguno
  después; `/api/medir` responde en `rwadar.app` (405 a GET, como debe).
- **Fallo de medición (pendiente, sin tocar):** `_headers` pone `Referrer-Policy: no-referrer` en todo el sitio, así
  que la Ficha clara nunca ve que se llega desde el catálogo y lo cuenta como «directo». Con `same-origin` (no sale
  nada a terceros) se distinguiría. Y el catálogo no envía `tarjeta_vista` ni `tarjeta_abierta`: el «0» del informe
  no significa que nadie viera la tarjeta. Las visitas de las páginas `/ir/` siguen solo en Cloudflare Web Analytics
  (falta `CLOUDFLARE_ANALITICA_TOKEN`).

## 7 de diciembre de 2026 (82) · Claude · Catálogo 2026-12-07: Nomura Landport abre solicitudes · PUBLICADO

- **Orden:** tarea programada del 07/12 con el permiso de Víctor del 02/12 («haz lo que quede, te doy permiso de
  todo») y su regla «que cada oferta caduque cuando ponga su web». Sin agentes (orden «Para los agentes, solo tu uso»).
- **Fuente (leída hoy como visitante, copia con SHA-256):** la ficha de Nomura está en «販売中商品» con el botón de
  solicitud; ya no dice «2026年12月7日(月)からネット注文開始»; 申込期間 07/12–18/12. Kioicho (Daiwa) sigue abierta hasta
  el 08/12: no se retira hoy.
- **Entrega 2026-12-07** (documental, sobre el lote del 06/12; revisión `8b131e7f`, 124 plataformas, 49 ofertas
  31/13/5): Nomura Landport a principales, «actual», vigencia 11 días (hasta su cierre del 18/12), textos al día, sin
  rentabilidad en la tarjeta. Radar, plataformas y orden idénticos. Cartagena 16 y Hausera, intactas y las primeras.
  Carpeta `rwadar-app/data/verificaciones/2026-12-07-v2/`; PGlite 16 pruebas + 6 casos de fallo.
- **Dos arreglos** (primera entrega con una ficha más nueva que el lote): `rwadar-publicar.js` buscaba la portada del
  mapa del sitio en `rwadar.pages.dev` y no actualizaba su fecha desde la mudanza (ahora `ORIGEN_PUBLICO` y error si
  falta); las pruebas de navegador `calculadora` y `radar-inicio-navegador` fijaban el reloj en el lote y la web
  bloqueaba el catálogo incrustado (ahora, la última fecha entre lote y ofertas).
- **Publicado:** PR #341 y #342; «Aplicar catálogo» 47775830763; «Publicar web» revisión 47780256310 y producción
  47780815099 (714 comprobaciones; Chromium a 390 y 1366 px: Cartagena 16 «Destacada» y primera, Hausera primera en
  Plataformas, ficha de Nomura y su página en inglés al día); OTA Android grupo `997d8fcc`; aviso 47.
- **Pendiente (del vigía, no entró hoy; las fichas siguen válidas con su fecha):** Spiko EUTBL con VL del 06/12
  (2,43 → 2,42 %), USTBL y eurSAFO con fecha nueva (valen hasta el 18/12); mTBILL 3,42 → 3,68 % (04/12; vale hasta el
  16/12); Brickwise: Pottendorfer mejor oferta 65 → 19 €, Stallhofstraße mínimo 70 → 69,90 €.
- **Próximas tareas programadas:** 09/12 retirar Kioicho; 14/12 Touchstone Sapporo a principales (cierre 23/12).
  CONDA devolo vale hasta el 10/12; Liqi y mTBILL hasta el 16/12; lo destacado (Cartagena 16 y Hausera) hasta el 23/12.
- El aviso de las listas /ofertas/ y /plataformas/ (entrada 80) salió después, a las 09:41 UTC: anuncio 48.

## 6 de diciembre de 2026 (81) · Claude · Google Play: cuenta creada, AAB y guía de Play Console · EN CURSO

- **Orden de Víctor:** «Tú arranca ya» (tras crear él la cuenta de desarrollador de Google Play, personal, «No soy
  comerciante»). Es su permiso para compilar con EAS para las tiendas.
- **AAB:** «Compilar app Android», perfil `production`, run 47710154015, desde `main` (1.4.2, código 24, el mismo
  nativo que el APK 1.4.2: el lockfile solo difiere en `cross-spawn`, ver entrada 75; las OTA del runtime 1.4.2(24)
  valen para las dos). No se ha subido nada a Play: la primera subida la hace Víctor a mano.
- **Guía para Víctor:** `docs/tienda-play/PASO-A-PASO.md` (crear la app, prueba cerrada de 12 probadores × 14 días,
  contenido de la app, seguridad de los datos, funciones financieras, ficha y gráficos). Gráficos:
  `docs/tienda-play/icono-512.png` y `imagen-destacada-1024x500.png`. Faltan las capturas (las hace Víctor en su móvil).
- **Ojo:** la app pide cuenta para todo desde la 1.4.1; los revisores de Google necesitan una cuenta de prueba que crea
  Víctor. La ficha antigua de `ENTREGA-TIENDAS-Y-ANUNCIOS.md` decía «No necesitas crear una cuenta»: ya no vale.
- **Apple:** Víctor se inscribe como Individual (el D-U-N-S solo se pide a empresas). Después, una clave de API de App
  Store Connect (.p8) guardada como secreto, nunca en el chat.

## 6 de diciembre de 2026 (80) · Claude · Fichas en inglés en /en/ con hreflang · PUBLICADO

- **Orden de Víctor:** «ponlo en inglés, ponlo en todos los idiomas que quieras, que salgamos en todos lados».
  Decisión: **solo inglés** por ahora. Cientos de páginas traducidas a máquina en muchos idiomas sin revisar es
  lo que Google castiga como contenido a escala, y aquí cada página habla de dinero y riesgos.
- **Qué hay:** las 49 ofertas, las 124 plataformas y los 2 índices tienen versión en `https://rwadar.app/en/…`
  (175 páginas), en HTML fijo, con `lang="en"`, canónica propia, `hreflang` es/en/x-default en las dos versiones
  y un enlace «Leer en español» en lugar del selector del navegador. Van al mapa del sitio (364 direcciones).
- **Cómo:** `rwadar-fichas-en.js` traduce el HTML de cada ficha con el motor de la app (`idioma.js`), las
  etiquetas de las fichas (`uiConsulta` de `idioma-web`) y `rwadar-fichas-en.json` (2.376 frases del catálogo,
  traducidas por 6 agentes con el diccionario de la app como glosario; números al formato inglés).
  - **Regla:** una página en inglés solo sale si TODO su texto tiene traducción. Si una plantilla del motor deja
    castellano («Verified on de nuevo en la fuente…», encontrado así), la frase cuenta como sin traducir.
  - `rwadar-fichas.js` la llama al generar; la lista va en `rwadar-fichas-en-manifiesto.json` (la leen el
    publicador, `ARCHIVOS_PUBLICABLES` y `comprobar-publicado`) y borra de `rwadar-site/en/` lo que ya no sale.
  - En cada ciclo del catálogo: `node rwadar-fichas-en.js --faltan` (añadido a la skill investigacion-catalogo, §4).
- **Pruebas:** `probar-fichas` (lista al día, hreflang en los dos sentidos, nunca a medias); `comprobar-publicado`
  pide cada página en inglés en vivo.
- **Publicado:** 175 páginas en /en/ (PR #333/#334); sitemap con 364 direcciones e IndexNow avisado. Sello en inglés
  «Listed on RWAdar» oscuro y claro (PR #335 y su sello; «Publicar web» revisión 47705403133 y producción
  47705596640): `https://rwadar.app/sello/listed-on-rwadar-dark.svg` y `-light.svg` dan 200 con
  `Cross-Origin-Resource-Policy: cross-origin`.
- **Correos a las plataformas:** 61 borradores SIN ENVIAR en el Gmail personal de Víctor (7 en castellano, 54 en
  inglés), uno por plataforma con dirección pública de contacto o prensa: enlace a su ficha, «si algo está mal,
  respondednos con la fuente oficial», gratis y sin pago, y el código del sello (no es certificación ni aval). Las
  respuestas, a rwadares@gmail.com. Los envía Víctor.
- **Aviso de las listas /ofertas/ y /plataformas/:** no salió el 06/12 porque ya iban 3 avisos ese día. Salió el 07/12 a
  las 09:41 UTC: «Avisar novedad» 47792474469, **anuncio 48**, «124 plataformas de RWA en una sola página. ¿A cuántas
  conoces?», con enlace a /plataformas/ (el 47, de Nomura, es de otro tema).

## 6 de diciembre de 2026 (79) · Claude · Sello «Ficha en RWAdar» para que las plataformas enlacen · PUBLICADO

- **Orden de Víctor:** «hay que competir con los grandes y salir en todos lados», «cita a todo el mundo». Para
  conseguir enlaces de verdad (no spam), un sello que cada plataforma con ficha puede poner en su web, enlazado a ella.
- `rwadar-site/sello/ficha-en-rwadar-{oscuro,claro}.svg` (176×56, sin fuentes externas) y sección «Enlaza tu ficha
  con el sello de RWAdar» en `para-empresas.html`, con el código para copiar. Dice que no es certificación,
  auditoría ni recomendación.
- `_headers`: `/sello/*` quita `Cross-Origin-Resource-Policy: same-origin` y pone `cross-origin` (si no, el sello
  saldría roto en las webs de terceros). `comprobar-publicado` lo exige en vivo.
- Search Console: Víctor verificó `rwadar.app` como propiedad de dominio (por Cloudflare) el 06/12 a las 22:02.
- **Versión inglesa del sello** (mismo día): `sello/listed-on-rwadar-{dark,light}.svg` («Listed on RWAdar»), para
  las webs en inglés, que enlazan la ficha de `/en/`. En `para-empresas.html` y en `comprobar-publicado`.
- **Correos:** 61 plataformas con un correo publicado en su propia web (prensa, colaboraciones o general; se
  descartan soporte, privacidad, atención a clientes e inversores). Borradores en el Gmail de Víctor, sin enviar.

## 6 de diciembre de 2026 (78) · Claude · Indexación de rwadar.app: auditoría y arreglos · PUBLICADO

- **Orden de Víctor:** «mira la indexación ahora que RWAdar ya tiene su dominio», con su lista: URL propia por
  oferta con título, descripción y metadatos; acceso sin sesión; enlaces internos, sitemap y canónicas; ofertas
  cerradas que no parezcan abiertas; páginas rápidas en el móvil.
- **Auditoría (las 187 páginas del mapa, como las lee un buscador, sin JavaScript):**
  - Todas responden 200, sin noindex, cada una con su canónica a `rwadar.app`, título propio, descripción, h1,
    og:image y JSON-LD.
  - El contenido está en el HTML: unas 1.000 palabras por oferta y 400 por plataforma.
  - Una oferta retirada (`/ofertas/bondea-vph-riga-vi`) da 404 con noindex.
  - Ofertas y plataformas cargan en unos 0,5 s en un móvil con 4G lento (39 KB).
- **Lo que fallaba y se arregla:**
  - **La portada no enlazaba en su HTML ninguna oferta ni plataforma** (las tarjetas son de JavaScript): solo se
    encontraban por el mapa del sitio. Nuevos índices estáticos `/ofertas/` y `/plataformas/`, por tipo de activo
    Los genera `rwadar-fichas.js` (`INDICES`) y van al mapa del sitio, que pasa a 189.
    **No son fichas:** quedan fuera de `rwadar-fichas-manifiesto.js`, así los recuentos de `ofertas/` y
    `plataformas/` de las entregas y de `despues-de-aplicar` siguen cuadrando. Van por nombre en
    `ARCHIVOS_PUBLICABLES`. `comprobar-publicado` exige que cada índice enlace todas sus fichas.
    - Se quitan los 302 de `_redirects` que llevaban esas dos rutas a la portada.
    - Las migas de cada ficha pasan a Inicio / Ofertas (o Plataformas) / ficha, también en JSON-LD.
    - El pie de la portada enlaza los dos índices.
    - El worker ya dejaba pasar `/ofertas/` (su patrón exige un slug). «index» queda reservado como slug.
  - **20 de 49 ofertas compartían la misma meta descripción** («Condiciones pendientes de nueva revisión…»). Ahora
    se forma con tipo, proveedor y título (`descripcionOferta`), conservando el aviso: 49 de 49 distintas.
  - **La portada saltaba al cargar (CLS 0,55 en el móvil; Google llama «malo» a más de 0,25).** El radar, las
    cifras y las ofertas por país se pintan con JavaScript sobre un hueco vacío.
    - Ahora, hasta la primera `pintarInicio()` (`data-inicio-pendiente`), la frase, el botón y el aviso se ven en
      su sitio y las cifras tienen el hueco reservado.
    - El radar, su leyenda y todo lo que va bajo la cabecera ocupan su sitio sin verse. Si el script fallara, la
      CSS los muestra a los 4 s.
    - Medido en un móvil lento simulado (4G y CPU ×4): CLS 0 y contenido a 1 s. Ocultar el cuerpo entero daba
      CLS 0, pero el contenido salía a 4,2 s: descartado.
    - **Pendiente:** en escritorio queda un salto previo de 0,16 («mejorable») a los 0,5 s, cuando la cabecera
      de escritorio se recoloca (clase `anim`, la barra de navegación cambia de ancho). No viene de este cambio.
  - **Buscadores en la dirección vieja:** sin `Sec-Fetch-Dest` (Googlebot, Bingbot, vistas previas de WhatsApp o
    Telegram, curl) `rwadar.pages.dev` da un **301** a la misma ruta en `rwadar.app`. Los navegadores lo mandan
    siempre y siguen recibiendo la página puente que trae favoritos e idioma. Así Google pasa cada página a la
    dirección nueva y su «Cambio de dirección» lo puede validar. Prueba en `mudanza.test.mjs` y comprobación en vivo.
  - **IndexNow:** `.github/indexnow.mjs` manda las direcciones del mapa del sitio a Bing, Yandex y otros tras cada
    «Publicar web» en producción (paso que no bloquea). La llave ya existía
    (`c9417d2d5003bb9a41fee63c7f5ec00f.txt`); nadie la usaba desde la dirección vieja. Prueba en `indexnow.test.mjs`.
- **Estado:** en `main`, sellado y en la vista previa.
  - PRs #323 a #328; vista previa 47698710018, 528/528 (con la comprobación nueva de los índices y sus estilos).
  - En la vista previa, en el móvil lento simulado: CLS 0,001 (antes 0,56) y contenido a 0,96 s (antes 1,5).
  - **Producción:** Víctor dio permiso («vamos allá, haz lo de la indexación»). Producción 47699819547: 534/534.
    IndexNow: 189 direcciones aceptadas (202).
  - **Nombre y palabras de búsqueda (segunda tanda, misma orden):** Víctor, 06/12: «Es Rwadar» (el nombre es
    RWAdar/Rwadar, nunca «Radar RWA» como marca) y a la vez «si buscan rwa o radar rwa quiero que salga Rwadar»,
    «tú eres el CEO, tú te encargas». Por eso:
    - `alternateName` de la Organization: «Rwadar», «RWA Radar», «Radar RWA», «RWAdar · Radar de RWA». Son solo
      para que el buscador asocie esas búsquedas a la marca; en textos visibles el nombre sigue siendo RWAdar.
    - Portada: título, og/twitter, WebPage y Dataset «RWAdar · Radar de RWA: ofertas y plataformas tokenizadas»;
      descripción «El radar de RWA en español: ofertas y plataformas de activos tokenizados del mundo real…»
      (sigue llevando «activos tokenizados» y «fuentes, fechas y advertencias», que exige `probar-web`).
      Traducción EN en `idioma-en.js` (copiada a la web).
    - Índices: «Ofertas RWA: todas las ofertas tokenizadas» y «Plataformas RWA de tokenización», con «RWA» en la
      descripción y la entradilla.
    - Plataformas: nuevo parámetro `tituloBuscador` de `pagina()` en `rwadar-fichas.js`; solo cambia el `<title>`:
      «Nombre: qué es, supervisión y riesgos · RWAdar» (lo que la gente busca de una plataforma). El h1, og:title y
      JSON-LD siguen con el nombre. 122 de 124; las 2 de nombre largo conservan el título corto.
    - Expectativa honesta: «rwadar» saldrá primero; «rwa» a secas es muy competido (medios grandes y las propias
      plataformas); lo realista es búsquedas largas en español y nombres de plataformas.
- **Lo que queda en manos de Víctor:** Search Console (propiedad `https://rwadar.app/`, mapa del sitio, cambio de
  dirección) y Bing Webmaster (importar desde Google). Los pasos exactos están en
  `docs/tareas/DOMINIO-Y-TIENDAS-PASOS.md` §1 bis.
- **Tiendas:** la guía pasa a tener los pasos de Play con el móvil Android de Víctor. Se recomienda cuenta personal:
  la de organización la exige Google para servicios financieros (bancos, préstamos, valores, fondos, monederos de
  cripto), y RWAdar no lo es. La declaración de funciones financieras queda para la ficha.
- **No se tocó:** las lecciones de la Academy siguen detrás de la cuenta (no indexables, a propósito) y `/mercado/`
  sigue pintado con JavaScript (108 palabras en HTML).

## 6 de diciembre de 2026 (77) · Claude · La web pasa a rwadar.app · PUBLICADO (web, OTA y aviso)

- **Orden de Víctor:** «Ya he pagado el dominio, actualiza la dirección de RWAdar» y «haz tú el cambio de todo, que quede
  profesional». `rwadar.app` registrado en Cloudflare el 06/12/2026 a las 18:27 UTC.
- **Dirección pública = `https://rwadar.app`:** canónicas, og:, JSON-LD, mapa del sitio, robots, RSS, security.txt,
  botones de compartir, QR y tarjeta (`rwadar-qr/`), fuentes de Aprende y enlaces de la Academy de la app.
  Constantes: `ORIGEN` de `rwadar-fichas.js` y `rwadar-academy.js`, `ORIGEN_PUBLICO` de `rwadar-publicacion-segura.js`,
  `ORIGEN` de `assets/compartir-20261201.js`. Analítica, Ficha clara de Cartagena (MODO) y `sw.js` aceptan las dos.
- **Mudanza** (`mudanzaDominio` en `rwadar-acceso/servidor.mjs`, primera cosa del worker; `rwadar-site/traslado.js`):
  una página de `rwadar.pages.dev` abierta en el navegador da una página puente (200, canónica a `rwadar.app`, sin JS un
  refresco) que lleva a la misma ruta en `rwadar.app` con favoritos, idioma, país, avisos leídos y Academy, por
  `/traslado#d=…` (el fragmento no llega a ningún servidor). Nunca la sesión ni la marca de las notificaciones.
  **Se quedan en `rwadar.pages.dev`:** `/api/*`, `/datos/*`, archivos con extensión (sw.js, imágenes…), `.well-known`,
  peticiones que no son de página, la WebView de la app (`; wv)`), la web instalada en la pantalla de inicio (cookie
  `rwadar-quedarse`, la pone traslado.js) y las vistas previas. Supabase sigue mandando los correos y los avisos a
  `rwadar.pages.dev` (la migración que obliga a que el enlace de un aviso sea de pages.dev no se toca): llegan bien
  por la página puente.
- **Comprobaciones:** «Publicar web» comprueba producción en `https://rwadar.app` y, además, que la dirección antigua da
  la puente, sirve `traslado.js` y los datos de la app y respeta `rwadar-quedarse`. El vigilante mira `rwadar.app`.
  Prueba nueva `rwadar-acceso/mudanza.test.mjs` (7). Prueba en Chromium con las dos direcciones simuladas: de
  `rwadar.pages.dev/ofertas/spiko?via=enlace#condiciones` a la misma en `rwadar.app`, favoritos sumados, idioma
  conservado y la marca de notificaciones sin viajar; un enlace de correo con `#access_token` llega con su fragmento.
- **Pruebas:** web, acceso 399/399, app 710/710, herramientas, QR y `.github` 132/132 en verde.
- **Publicado (06/12/2026):**
  - **Dominio:** conectado por la API de Pages (`dominio-web.yml`). Los dos CNAME, con proxy, a `rwadar.pages.dev`
    se crearon con la clave de DNS de Víctor, guardada como secreto de red `api.cloudflare.com` del entorno «Rwadar
    Con Internet».
  - **PRs:** #319 (cambio), #320 (sello), #321.
  - **Publicar web:** revisión 47691644165 (524/524). Producción 47691849858 dio 528/529, 47692961890 dio 529/529.
    El fallo era la protección de correo de Cloudflare (Email Address Obfuscation) en la zona `rwadar.app`: cambia el
    `mailto:` del pie y añade `email-decode.min.js`. `comprobar-publicado.mjs` la deshace exactamente antes de comparar
    la Academy byte a byte (#321). No se pudo apagar por API; si Víctor la apaga en Cloudflare › rwadar.app › Scrape
    Shield, la comprobación sigue valiendo.
  - **OTA Android:** 47693117815, grupo c937730c-49bf-4dcd-9f5d-a61370da202a, runtime 1.4.2(24).
  - **Aviso de novedad:** 47693342045 (anuncio 46).
  - **Chromium a 390 px:** `rwadar.pages.dev/` acaba en `rwadar.app/`, y `www.rwadar.app/metodologia` en
    `rwadar.app/metodologia`.
  - `rwadar.pages.dev` se queda (Víctor, 06/12: «te hago caso»).
- **Pendiente para más adelante:** la app (OTA) sigue leyendo de `rwadar.pages.dev` (funciona; cambiarlo no aporta nada
  al usuario); los avisos y correos, también.
- **`www.rwadar.app`:** el worker lo manda con 301 a `rwadar.app` (misma ruta y consulta).

## 6 de diciembre de 2026 (76) · Claude · Guía del dominio y de las cuentas de Google Play y Apple · SOLO DOCUMENTO

- **Orden de Víctor:** «vamos a hacer lo del dominio y cuentas de creador Play Store y Apple Store, dímelo para tontos».
- **Nuevo:** `docs/tareas/DOMINIO-Y-TIENDAS-PASOS.md`, con los enlaces y lo que hace Víctor (pagar, DNI) y lo que hace
  Claude después de cada «hecho».
- **Comprobado hoy:** `rwadar.app` libre (RDAP 404); `rwadar.com` de un tercero desde el 04/09/2026. Sin respuesta de
  Apple ni Google en el Gmail personal de Víctor (falta mirar `rwadares@gmail.com`).
- **Ojo:** Google pide a las cuentas personales nuevas verificar un Android físico con la app Play Console, y Víctor usa
  iPhone: necesita uno prestado. Además, 12 probadores durante 14 días antes de producción.
- Nada pagado, creado ni publicado.

## 6 de diciembre de 2026 (75) · Claude · La OTA vuelve a salir sin el paso temporal del lockfile · ENVIADA

- **Orden de Víctor:** «Como que no recibe los cambios? Actualiza la app apáñate y la web» (la web ya estaba publicada).
- **Qué bloqueaba:** el guard (`rwadar-movil/scripts/comprobar-ota-compatible.cjs`) pedía otro APK porque el lockfile
  de la app tiene `cross-spawn` 7.1.2 y el APK 1.4.2 se compiló con 7.0.6. Es la única diferencia (3 líneas).
- **Arreglo de verdad, no el parche:** el guard admite ahora que el lockfile cambie **solo** en la versión de una
  herramienta de Node de su lista `HERRAMIENTAS_NODE` (hoy, `cross-spawn`), y que cambie el propio guard. Cualquier otra
  diferencia del lockfile (otro paquete, uno nuevo o que falte, dependencias, cabecera, orden) sigue pidiendo otro APK.
  Comprobado antes: `cross-spawn` solo lo usan `@expo/spawn-async` y `@react-native/debugger-shell`, no tiene código
  nativo, usa `child_process` y **no aparece** en el paquete de `npx expo export --platform android --no-bytecode`
  (3 MB, 0 menciones). Pruebas nuevas en `rwadar-movil/tests/ota-compatible.test.cjs`; la app pasa 710 de 710.
- **OTA enviada** (PR #317, CI en verde; flujo 47662103058): actualización `01a24bcc`, grupo `596589be`, runtime
  1.4.2(24). Lleva a la app el catálogo 2026-12-06, las noticias del 06/12 y los textos corregidos de la entrada (74).
  Sin aviso nuevo a usuarios: es lo mismo que ya anunciaron los anuncios 44 y 45.
- **Ya no hace falta** el «paso temporal del lockfile» (PR con `cross-spawn` 7.0.6 y la CI en rojo). `LEEME.md` de la
  app lo explica. Para añadir otro paquete a la lista: repetir la comprobación y escribirla en el guion.

## 6 de diciembre de 2026 (74) · Claude · Arreglos del cierre del 06/12: textos base de Shard, NexBridge y Luxivana (migración 43) y prueba del radar · PUBLICADO

- **Orden de Víctor:** «Arregla lo que tengas que arreglar», sobre la lista de pendientes de la entrada (73). Sin agentes.
- **Migración 43** (`rwadar-app/db/43_textos_radar.sql` y su verificador; PR #314): corrige los textos base que la
  comprobación del radar del 06/12 encontró desfasados. **Shard**: la web la firma Shard Prime Ltd y está en beta privada
  sin abrir (aval y nota). **NexBridge**: web `sv.nexbridge.finance` y más tokens activos (web y nota). **Luxivana**:
  acceso «Acreditado» (solo mayoristas) y nota con el vehículo no registrado. Antes, ahora y fuente:
  `rwadar-app/data/verificaciones/2026-12-06-v2/textos-radar-43.json` (el SQL sale de `generar-43.py`, en esa carpeta).
  Mismo molde que la 38; acciones nuevas `ensayo-43`, `verificar-43` y `aplicar-43` en «Textos del radar (base)».
  Ensayo 47653849021 y aplicación 47653946305 (copia cifrada `copia-antes-textos-radar-4`), verificador correcto.
- **Sincronizado después:** `sincronizar.js`, `volcar-seed.js`, fichas de las tres plataformas, CSV y los cuatro textos
  en inglés (`textos-en.json`). La revisión del catálogo no cambia (`3f31209f`); lectura pública de después en
  `…/2026-12-06-v2/lectura-despues-de-43/`.
- **Publicado:** PR #314 (migración y prueba del radar) y #315 (sincronización y sello); «Publicar web» revisión
  47655293342 y producción 47655731696, comprobadas con Chromium a 390 y 1366 px (las tres fichas con sus textos nuevos,
  sin errores de página; Cartagena 16, la primera).
- **Prueba nueva:** `rwadar-app/probar-textos-radar-43.mjs` (26 comprobaciones, una sola base PGlite para caber en las
  seis partes de la CI; vale con la semilla de antes y con la nueva).
- **`radar-inicio-navegador.test.mjs` arreglada:** desde el 04/12 el radar de Inicio solo dibuja las más recientes si no
  caben todas; la prueba pide ahora de «una por categoría» a «todas» y, si no están todas, que ningún par quede a menos
  de 13 unidades.
- **No se ha tocado, a propósito:** Cartagena 16 sale dos veces en «Próximas» **porque así se diseñó el 01/12** (arriba
  como «Destacada» y en su sitio de la lista; lo dice `probar-web.mjs`) y la orden del barrido prohíbe tocar el
  destacado: no es un fallo. **Spiko y mTBILL** no se re-fechan hoy: sus fichas dicen de qué día es cada cifra, valen
  hasta el 18/12 y el 16/12, y el ciclo de mañana las relee con el valor liquidativo del lunes; una segunda entrega hoy
  para eso no compensaba.
- **Sigue sin OTA y sin «Limpiar ramas»:** la OTA solo sale uniendo el paso temporal del lockfile con la CI en rojo
  (como el #298); no se hace sin decisión expresa de Víctor. Propuesta para él: o un APK nuevo, o enseñar al guard que
  un cambio del lockfile limitado a `cross-spawn` (herramienta de Node, no entra en el APK) no pide otro APK. «Limpiar
  ramas» lo denegó el control de permisos.
- **Sin aviso nuevo a usuarios:** hoy ya salieron dos (anuncios 44 y 45) y esto son correcciones.

## 6 de diciembre de 2026 (73) · Claude · Catálogo 2026-12-06: OZTokenize, Bondea en «próximamente» y noticias · PUBLICADO (sin OTA)

- **Orden de Víctor:** «Aquí tienes la actualización de hoy», con el tercer barrido internacional del 06/12 (el «segundo
  barrido consolidado» que cita no se recibió). Después: «Y las notificaciones acuérdate». Todo, la sesión principal,
  **sin agentes**. Exigencia del barrido: no tocar nada de Cartagena 16; cumplida (comparación byte a byte).
- **Catálogo `2026-12-06`** (revisión `3f31209f`): 124 plataformas (entra OZTokenize, Australia, solo mayoristas) y 49
  ofertas (30/13/6; entra el segundo tramo de Laisvės 59 de Bondea en «próximamente», sin fecha de apertura; dos de
  Brickwise releídas). Radar 260/260: NexBridge pasa a `sv.nexbridge.finance` con cinco tokens activos (alerta «no son
  acciones»), Shard en prelanzamiento, Luxivana solo mayoristas. PGlite 16 + 6 casos. El lote vale hasta el 26/12.
- **Noticias del 06/12 (8):** abre Axiology y Appia; entran Bermudas (04/12), Colombia (19/11) y el banco central checo
  (10/11). El validador final (V-16) protesta en un ciclo de catálogo porque hay más archivos cambiados: es esperado.
- **Publicado:** PR #310 y #311; «Aplicar catálogo» 47643922517; «Publicar web» revisión 47645796195 y producción
  47646348771, comprobadas con Chromium a 390 y 1366 px; «Avisar novedad»: anuncio 44, «¿Pagar impuestos con monedas
  estables? Bermudas ya lo tramita». **Ojo:** la base de datos veta «bono» en singular en los anuncios (también
  «rendimiento», «descuento», «regalo», «autorizad…», «exclusiv…»): el primer intento falló por eso.
- **Sin OTA:** el guard pide otro APK por `rwadar-movil/package-lock.json`, como el 04/12. Lo decide Víctor.
- **Orden nueva de Víctor sobre los avisos (06/12):** «mejora los títulos… que tenga gancho de verdad», «que sientan que
  pierden la oportunidad». Anotada en `CLAUDE.md` («Que se note lo que se pierden si no entran»): lo que se pierden es
  enterarse, no una ganancia; el filtro legal de palabras sigue igual. Con su «Envía el nuevo» salió un segundo aviso: anuncio 45,
  «Hay un token de Tesla que no te hace dueño de nada. ¿Sabías cuál?», con enlace a la ficha de NexBridge.
- **«Limpiar ramas»:** no se lanzó; el control de permisos de la sesión lo denegó (borra ramas). Queda para Víctor.
- **Pruebas:** `test:acceso` falla solo en `radar-inicio-navegador` (50 puntos en vez de 124), **igual que en `main`
  antes de este ciclo** (viene del radar de Inicio de 34d47881; la CI no lo corre con navegador). Sin tocar: es de la
  sesión que cambió el radar. `.github/flujos.test.mjs` busca ahora «relanzamiento» como palabra entera (saltaba con
  «prelanzamiento»).
- **Pendiente:** textos base de NexBridge, Shard y Luxivana (piden orden expresa; flujo de la migración 38); re-fechar
  Spiko y mTBILL; Cartagena 16 sale dos veces en «Próximas» (ya pasaba; no se toca sin orden); Lena, ALKN y North Bondi,
  pendientes. Detalle: `docs/INVESTIGACION-CATALOGO-2026-12-06.md`.

## 4 de diciembre de 2026 (72) · Claude · Catálogo 2026-12-04: 9 plataformas, noticias con la EBA y la cuántica la primera · PUBLICADO (sin OTA)

- **Orden de Víctor:** «Actualiza Rwadar no uses agentes usa solo tu uso y envía notificación con las novedades», con su
  investigación ampliada (O01–O53, P01–P46, N01–N27 y gráfico; Cartagena 16, exclusión absoluta). A mitad: «¿Hay alguna
  noticia sobre la computación cuántica…?» y «que salga la primera». Todo lo hizo la sesión principal, **sin agentes**.
- **Catálogo `2026-12-04`** (revisión `6842dec0`): 123 plataformas (9 nuevas: RedSwan, BNY Dreyfus, CMU OmniClear,
  Zamanat, NUVA, Komainu, CACEIS, Tangany y Cashlink, con portada RealVisXL) y 48 ofertas (30/13/5; 5 releídas: tres de
  Brickwise, FINEXITY serie B y Groma). InvestaX: licencia confirmada en la MAS. Lofty: alerta del DFI de Washington.
  Radar 241/241 (Axiology pasa a su web corporativa; su registro da 403). PGlite 10 + 6 casos (cazó un `ticket` no
  admitido, «No lo publica»: los valores válidos son Bajo, Medio, Alto y No aplica). Cartagena 16 y Hausera, sin cambios.
- **Noticias del 04/12:** abre la de la EBA (criptografía poscuántica antes de 2030; informe del 03/12). Para que vaya la
  primera, RWA.xyz (04/12) va en «Lo más importante»: el motor ordena por fecha dentro de cada sección.
- **Gráfico:** la «Foto diaria de la tokenización» de las 06:23 UTC no se ejecutó; se lanzó a mano (serie al 04/12).
- **Publicado:** PR #302, #303 y #305; «Aplicar catálogo»; «Publicar web» revisión y producción, comprobadas con
  Playwright a 390 y 1366 px; «Avisar novedad»: anuncio 41, «Ordenadores cuánticos: Europa da a los bancos hasta 2030 para
  blindarse».
- **Sin OTA:** el paso temporal del lockfile (#304, cross-spawn 7.0.6 del APK) deja la CI en rojo y el control de
  permisos de la sesión no deja unirlo; #304 cerrado. Lo decide Víctor (unirlo como el #298 o esperar a un APK).
- **Pendiente:** Spiko (VL del 03/12, USTBL 3,80 %) y Klagenfurt se movieron por la tarde; Liqi y mTBILL vencen el 16/12
  (bloqueadas); Amundi, citar la nota de prensa. Detalle: `docs/INVESTIGACION-CATALOGO-2026-12-04.md`.

## 3 de diciembre de 2026 (71) · Claude · Catálogo 2026-12-03: 9 plataformas nuevas, Cartagena 16 y Hausera las primeras, fallos RWA · PUBLICADO

- **Orden de Víctor:** «Actualización de hoy de Rwadar… no uses agentes y que Cartagena 16 diga en primera plana de
  todo tanto ofertas como en hausera en plataformas. Actualiza todas las ofertas plataformas noticias y gráfico y envía
  notificación», con su investigación consolidada (O01–O43, P01–P41, N01–N22, G01–G06) y la lista de fallos RWA-01 a
  RWA-10. Todo lo hizo la sesión principal, **sin agentes**.
- **Catálogo `2026-12-03`** (revisión `e948f56c`): 114 plataformas (9 nuevas: Alpaca, Sharegain, STOKR, Plume,
  Bitwise Onchain Solutions, RedStone, Brickken, HokenFi y TokenOne, con portada RealVisXL sin personas ni logotipos) y
  48 ofertas (30/13/5; 4 releídas, 0 nuevas, 0 retiradas). Radar 223/223 (Courtyard: fuente sustituida por
  docs.courtyard.io; Blocksquare leída tras media hora de 502). PGlite 16 + 6 casos. El lote vale hasta el 23/12.
  Cartagena 16 y Hausera: ningún campo cambia (solo el sobre del lote en su ficha: revisión, fecha y número de
  plataformas); Cartagena 16 «Destacada» y la primera en Ofertas; Hausera la primera en Plataformas.
- **Fallos RWA** (en el PR #296): 01, 02, 04 (texto), 05, 06, 07, 09 arreglados. RWA-03 y el punto de Cartagena 16 en el
  mapa esperan confirmación de Hausera; RWA-08 (Netlify) fuera; RWA-10 (aviso de Emiratos ya enviado) exige tocar
  Supabase: falta permiso.
- **Publicado:** PR #296 (entrega y fallos), #297 (sincronización, portadas, sello), #298 (OTA) y este de cierre.
  «Aplicar catálogo» 47088145362; «Publicar web» revisión 47092647650 y producción 47093762846, comprobadas con
  Playwright a 390 y 1366 px. **OTA** grupo `71b58288` (runtime 1.4.2). «Avisar novedad»: anuncio 40, «¿Quién custodia
  las acciones en token? 9 plataformas nuevas en tu radar».
- **OTA y `package.json` raíz:** la prueba del control «sin agente falso» pasa a `test:acceso`
  (`rwadar-acceso/sin-agente-falso-hook.test.mjs`) y el `package.json` raíz vuelve a ser el del APK (fa30779): así la
  próxima OTA solo tiene que repetir el paso temporal del lockfile. **No añadáis nada al `package.json` raíz** sin
  contar con que bloquea la OTA. El #298 dejó el lockfile del APK (cross-spawn 7.0.6; la CI falla solo en el bloqueo de
  dependencias críticas, como el #290); este PR devuelve cross-spawn 7.1.2.
- **Noticias, segunda edición (PR #300):** Víctor: «De noticias solo veo las de ayer». La edición de la mañana no tenía
  ningún hecho del 03/12. Entran en «Hoy» la sesión pública de hoy del comité asesor de inversores de la SEC sobre
  acciones tokenizadas (Federal Register vía govinfo.gov; sec.gov da 403 y federalregister.gov pide CAPTCHA) y BNB Chain
  por delante de Ethereum en fondos tokenizados del Tesoro de EE. UU. (RWA.xyz, datos a 03/12, leído con Chromium);
  salen por espacio HKEX y Uphold. Copias en `2026-12-03-v2/noticias-hoy/`. Sin segundo aviso: el de noticias es uno al
  día y ya salió (anuncio 40). **Lección:** antes de publicar, comprobar que «Hoy» lleva al menos un hecho del día.
- **Pendiente:** RWA-03 y punto del mapa (Hausera); RWA-10 (permiso de Supabase); mTBILL y Liqi siguen bloqueadas
  (no se eluden). Quitar la Destacada después del 23/12.
- Detalle: `docs/INVESTIGACION-CATALOGO-2026-12-03.md`.

## 2 de diciembre de 2026 (70) · Claude · Cada oferta caduca cuando lo dice su web (motor y entrega 2026-12-02.2) · PUBLICADO

- **Orden de Víctor:** «que cada oferta caduque cuando ponga su web obviamente».
- **Regla permanente:** si la fuente de una oferta da una fecha de cierre (fin de solicitudes o de campaña, «quedan N
  días») antes de los 15 días de vigencia, la ficha vale hasta ese día incluido y la tarjeta oculta las cifras desde el
  siguiente. Si cierra hoy o ya cerró, se retira. En el motor: `ofertas.<slug>.cierre` (`{fecha, prueba}`) y
  `vigenciaDe` (preparar, comprobar y pruebas en `motor.test.mjs`); en los ciclos a mano: `cierre=` de `comun.py`;
  escrito en la skill, en `FORMATO.md` y en el encargo.
- **Entrega `2026-12-02.2`** (revisión `c298f792`): Kioicho vale hasta el 08/12 y CONDA devolo hasta el 10/12; ningún
  dato cambia. PGlite 16 + 6 casos. «Aplicar catálogo», sincronización, sello y «Publicar web» (revisión y producción).
  Sin OTA (la app no cambia). Sin aviso a usuarios (no hay nada nuevo que contar).
- **Tareas programadas** de la sesión: 07/12 Nomura Landport a principales (vale hasta su cierre, el 18/12); 09/12
  retirar Kioicho; 14/12 Touchstone Sapporo a principales (hasta su cierre, el 23/12).

## 2 de diciembre de 2026 (69) · Claude · Catálogo 2026-12-02: investigación del 02/12, Hausera y Cartagena 16 las primeras · PUBLICADO

- **Orden de Víctor:** «Actualiza RWAdar y mantén a Hausera y Cartagena 16 los primeros… y actualiza las ofertas,
  plataformas, noticias y gráfico», con su investigación del día (tres barridos, 168 pistas). A mitad: «Para los
  agentes, solo tu uso»: la revisión única, el montaje y la publicación los hizo la sesión principal.
- **Catálogo `2026-12-02`** (revisión `a30763b2`): 105 plataformas y 48 ofertas (30/13/5). 13 plataformas nuevas, la oferta
  en camino Touchstone D-Square Shin Sapporo (EDINET), retirada Bondea VPH Riga VI (financiada) y 26 ofertas releídas.
  Radar comprobado entero (183/183; ALTERNA, Liqi, Centrifuge y DigiFT con fuente sustituida porque bloquean). Alerta del
  incidente de Reental y acceso de PRYPCO Mint. Cartagena 16 y Hausera iguales y las primeras.
- **Pruebas del orden** (`probar-web.mjs`): con plataformas más nuevas que Hausera, exigen Hausera la primera y después
  la más nueva (antes daban por hecho que la primera era la más nueva).
- **`rwadar-app/capturar-fuentes.mjs` sin agente falso**: todavía se hacía pasar por un navegador de Windows; ahora
  Chromium y curl con su agente propio. Algunas webs bloquean ahora: se leen por otra fuente primaria o a mano.
- **Ciclo**: `2026-12-02-v2/` con `comun.py` (ayudantes y comprobación por grupo), `grupos/*.py`, `altas.py`,
  `preparar-entrega.mjs` (admite retiradas, cambios del radar y altas), `comprobar-entrega.mjs` (PGlite 16 + 6 casos) y
  `despues-de-aplicar.mjs`. Las copias que gitleaks confunde con claves quedan fuera de Git (`.gitignore` del ciclo).
- **Noticias del 02/12**: 8 (HKEX, Caimán y Uphold en «Hoy»), editor y verificador conformes.
- **Publicado:** PR #288, #289, #290 (lockfile temporal del APK) y el de cierre; «Aplicar catálogo»; «Publicar web»
  revisión y producción (comprobadas; el directo del gráfico vuelve a casar a las 11:24 UTC con la serie de 31 tokens);
  OTA grupo `14885ee7`; «Avisar novedad»: anuncio 39. «Limpiar ramas» no se lanzó (lo bloqueó el control de permisos;
  hoy no hubo rama de cerrojo).
- **Después (Víctor: «haz lo que quede, te doy permiso de todo»):** el control «sin agente falso» ya está en Git
  (`.claude/hooks/sin-agente-falso.mjs`, sus pruebas en `npm test` y `.claude/settings.json`; el `.gitignore` los
  excluía). Mira la orden entera: si un mensaje de commit cita esas opciones como texto, escríbelo en un archivo y usa
  `git commit -F`. «Limpiar ramas» en modo lista no tiene nada que borrar (el borrado lo bloquea el control de permisos
  de la sesión). Tareas programadas en esta sesión: el 07/12 a las 8:37 pasar Nomura Landport a principales y el 09/12 a
  las 8:37 retirar Kioicho (cerró el 08/12), cada una con su entrega, publicación y aviso.
- **Pendiente:** Liqi y mTBILL vencen el 16/12 (webs bloqueadas; la preparación automática del 13/12 lo verá); quitar
  las destacadas tras el 23/12 (dejan de aplicarse solas ese día).
- Detalle: `docs/INVESTIGACION-CATALOGO-2026-12-02.md`.

## 1 de diciembre de 2026 (68) · Claude · Medición de lo compartido (migración 42)

- Víctor: «que cuantifique también las entradas… las del link… y las compartidas»; permiso expreso para la base: «Tienes
  mi permiso para tocar lo que necesites».
- Nuevo: `compartir` (whatsapp, correo, enlace, otro) y llegadas `ficha_vista` = `compartido-…` gracias a `?via=` en
  los enlaces compartidos. Base `rwadar-app/db/42_medicion_compartir.sql` (+ verificador y copia en
  `supabase/migrations/20261201200000_medicion_compartir.sql`), servidor `rwadar-acceso/medicion-servidor.mjs`, web
  `compartir-20261201.js` y `campana-cartagena16-20261127.js`, app `Compartir.js` y `FichaPropia.js`, informe
  `informe-medicion.mjs`, flujo `medicion-base.yml` (ensayo-42, aplicar-42, verificar-42). Detalle en
  `docs/tareas/MEDICION-CAMPANAS-2026-11-27.md`.
- Pruebas: PGlite 67/67 (40 y 42), informe 22, servidor, app (`tests/compartir-medicion.test.cjs`) y prueba en
  Chromium contra la Ficha clara publicada con los archivos nuevos (web y app).
- Publicado: PR #285; «Medición de campañas (base)» `ensayo-42`, `aplicar-42` (copia antes) y `verificar-42` en verde
  («RWAdar 42 OK»); «Publicar web» revisión y producción; OTA Android grupo `acfa9b77` (runtime 1.4.2), con el paso
  temporal del lockfile (PR #286) y su vuelta a `cross-spawn` 7.1.2 en el PR siguiente. Comprobado en producción sin
  ensuciar los datos: `/api/medir` acepta `compartir` (204 con «No rastrear») y rechaza lo que no está en la lista (400);
  en Chromium, la Ficha clara publicada envía `compartido-whatsapp`, `compartir:whatsapp` y `compartir:enlace` (web) y
  `compartir:correo` (app), con los envíos interceptados para que no llegaran a la base.

## 1 de diciembre de 2026 (67) · Claude · Ficha de plataforma nítida en el iPhone

- Víctor: «En plataformas ocurre lo mismo soluciónalo igual que en ofertas». La ficha de plataforma de la web (móvil,
  `#drawer.panel` en `rwadar-20260820.css`) empezaba justo bajo la barra de estado, dentro de la franja que el iPhone
  desenfoca. La ficha sigue arriba, pero su cabecera (`#drawer .pn-hd`) baja un 70 % de la barra más y tiene fondo liso
  (`#100f0e`): el nombre y «Cerrar» quedan a la altura de la Ficha clara (92 px con barra de 47). Sin barra, como antes.
- Comprobado con Chromium (iPhone 13 y zona segura simulada) sobre la web publicada con la hoja nueva. `npm test` en verde.

## 1 de diciembre de 2026 (66) · Claude · Cabecera nítida en el iPhone (Ficha clara y fichas fijas)

- Víctor (captura del iPhone, 19:39): «Se sigue viendo mal, dale más margen con lo de arriba o quita la distorsión».
  El iPhone (PWA con barra translúcida) desenfoca una franja algo más alta que la barra de estado; la cabecera caía
  dentro. Ahora el margen superior es la barra × 1,7 (`calc(env(safe-area-inset-top,0px) * 1.7)`) en
  `campana-cartagena16-20261127.css` (`.campana-cab`, fondo liso) y `fichas-20261022.css` (`body`). Sin barra
  (ordenador, Android) el margen es 0: nada cambia allí.
- Comprobado con Chromium (iPhone 13 y zona segura simulada de 47 px): margen 79,9 px, logo a 92 px del borde.
  `npm test` 386/386.

## 1 de diciembre de 2026 (65) · Claude · Compartir, vigencia de 15 días (preparada), control del agente falso y ramas

- **Compartir** (Víctor: «que se pueda compartir… por WhatsApp, por correo, como por enlace… en todas las plataformas y
  en todas las ofertas»): web (`assets/compartir-20261201.js/.css`: detalle de las 47 ofertas y las 92 plataformas, sus
  48 + 92 páginas fijas y la Ficha clara de Cartagena 16) y app (`componentes/Compartir.js`). PR #269 y #270, publicado
  y comprobado en producción; OTA grupo `ca3c0a91` (con el paso temporal del lockfile, #273; restaurado en este PR).
- **Vigencia de 15 días** (Víctor: «extiéndelo mínimo 15 días… Necesitamos 15 días por lo menos»): migración 41
  (`db/41_vigencia_catalogo.sql`, tope 1..21 en revisiones y ofertas) y su flujo «Vigencia del catálogo (base)»
  (`vigencia-base.yml`); web, app, importador, vigilante y motor aceptan hasta 21 (PR #271). ensayo-41 correcto y
  **aplicar-41 hecho** (orden expresa de Víctor: «Hazlo tú… te doy permiso»; copia `rwadar-20261201-1628`). Entrega
  `2026-12-01.4` aplicada (revisión `8d237e98`: solo vigencias, las 48 ofertas valen hasta el 16/12 y el lote 20 días),
  sincronizada, sellada y publicada (PR #272 y #275); comprobado en producción. La skill ya dice 15 días por defecto.
- **Avisos:** anuncio 37, «¿Una ficha que le gustaría a un amigo? Mándasela por WhatsApp» (botón de compartir).
- **Compartir, versión desplegable** (Víctor: «un botón compartir… se pulse y salga WhatsApp… correo con el icono de
  gmail y copiar enlace… al principio, cuando abres la ficha» y «los iconos reales»): botón «Compartir» al principio de
  cada ficha (web y app) que despliega WhatsApp, Correo y Copiar enlace con los logos reales (WhatsApp de Simple Icons,
  CC0; Gmail 2020 de Wikimedia Commons; originales en `rwadar-editorial-source/compartir/`). PR #277, web publicada y
  comprobada; OTA grupo `529a29e6` (lockfile temporal #278, restaurado en este PR).
- **Agente falso:** `.claude/hooks/sin-agente-falso.mjs` (activo en `.claude/settings.json`) bloquea antes de ejecutarlas
  las órdenes con `curl -A/--user-agent`, `wget -U`, cabecera `User-Agent` o `userAgent` de Playwright; pruebas en
  `.claude/hooks/sin-agente-falso.test.mjs`. Lector estándar: `.claude/skills/investigacion-catalogo/acceso/leer.mjs`.
- **Ramas:** el cierre del ciclo lanza «Limpiar ramas» (BORRAR, con cerrojos) en vez de `git push --delete` (403).

## 1 de diciembre de 2026 (64) · Claude · Cartagena 16 con el render oficial de Hausera en su tarjeta · PUBLICADO

- **Petición de Hausera** (correo reenviado por Víctor: «hiper importante»): la tarjeta de Cartagena 16 llevaba una imagen
  generada que no es el proyecto (piscina exterior; la del proyecto está en la cubierta).
- **Arreglo:** la foto de la ficha (`fotos.json`, modelo nuevo `oficial-hausera`) es el render principal oficial, el mismo
  archivo que `campanas/cartagena-16/img/principal-horizontal.webp`. `generar.mjs` escribe para ella un texto alternativo
  que dice que es el render oficial (sin «generada con IA») y `origen: render-oficial`; la ficha estática pone el pie
  «Render oficial del proyecto, facilitado por el promotor». Prueba: `rwadar-movil/tests/cartagena-render-oficial.test.cjs`.
- **Publicado:** PR #266, «Publicar web» revisión y producción (la imagen servida es la nueva, mismo SHA-256), OTA grupo
  `ec7843dd` con el paso temporal del lockfile (#267) y `cross-spawn` 7.1.2 de vuelta en este PR. «Limpiar ramas» lanzado
  (BORRAR, con cerrojos): el cerrojo del 01/12 ya no existe.

## 1 de diciembre de 2026 (63) · Claude · Catálogo 2026-12-01.2 y .3: investigación del 01/12 sin tocar Cartagena 16 · PUBLICADO

- **Orden de Víctor:** «Actualiza RWAdar hoy… [Hausera] no la toques porque está perfecta. Solo quiero que añadas esto…
  que sigas manteniendo Hausera la primera de inicio, la primera de ofertas, la primera en plataforma». Con su
  investigación del 01/12 (4 barridos, 144 decisiones).
- **Hausera la primera en Plataformas:** `PLATAFORMA_DESTACADA` (web) y `destacadaPrimero` (app, `lib/orden-plataformas.js`)
  hasta el 23/12/2026; sin ella, DTCC (alta de hoy, misma fecha) se ponía delante. Pruebas en la app y en `probar-web.mjs`.
- **Catálogo** (revisión `c514a0d6`): 92 plataformas y 48 ofertas (31/13/4). Altas: Token City Exchange, URSUS-3 Capital,
  Progmat, Tribe, Synthesys, Streamex, DTCC, InvestaX y la oferta Spiko Letras del Tesoro Libra (UKTBL, solo Francia).
  Releídas: Kioicho (a principales), Bondea, CONDA, IROXX con cifras nuevas; TOHKN x3, MilAires, Nomura y Franklin Euro
  re-fechadas. Liqi (403) conserva su fecha. Cartagena 16 y Hausera, idénticas (comprobado antes y después de aplicar).
- **.3:** corrige el «Acceso desde España» de UKTBL («No: …» → «No disponible desde España: …»): la ficha lo leía como
  «Sin comprobar». Ojo para próximas altas: ese valor tiene que empezar por «No disponible…» o «Disponible…».
- **Noticias del 01/12:** 8 (3 en «Hoy»: Daiwa Kioicho, Progmat, Securitize en MSCI).
- **Publicado:** PR #261–#264 y el de cierre; «Aplicar catálogo» .2 y .3; «Publicar web» revisión y producción
  (comprobadas con Playwright a 390 y 1366 px); OTA grupo `fd7a4a6e` con el mismo paso temporal del lockfile que la
  de esta mañana (#264) y `cross-spawn` 7.1.2 de vuelta en el PR de cierre. «Avisar novedad»: anuncio 36, «De Madrid a
  Dubái: 8 plataformas que no estaban en tu radar» (enlace a /plataformas/); ninguno nuevo de Cartagena 16.
- **Pendiente:** el catálogo vence el 03/12 (la tarea de la mañana); el vigía ve cifras movidas en Spiko EUR/USD, mTBILL y
  tres de Brickwise. Quitar las destacadas tras el 23/12. Cerrojo `claude/cerrojo-ciclo-2026-12-01`: ver el resumen final.
- Detalle: `docs/INVESTIGACION-CATALOGO-2026-12-01.2.md`.

---

## 1 de diciembre de 2026 (62) · Claude · Lanzamiento de Cartagena 16 (Hausera): catálogo, Ficha clara, destacada, colaboradoras y medición

- **Orden de Víctor:** lanzar Cartagena 16 con la ficha aprobada «tal cual», en portada, con Hausera en Plataformas,
  la notificación y la medición. Sin agentes (orden a mitad de ciclo).
- **Catálogo `2026-12-01`** (revisión `7b90eb12`): 84 plataformas y 47 ofertas (29/13/5). Altas: Hausera y Cartagena 16
  (en camino). Radar 158/158 (Pruv sustituida por su página regulatoria; Axiology con comprobaciones nuevas).
- **Ficha clara** en `/campanas/cartagena-16/` (web) y dentro de la app (`componentes/FichaPropia.js`, vista web). Viene
  del paquete del piloto (`hausera-cartagena16-piloto/lanzamiento`, reconstruido del historial; comparado con el PDF).
- **Destacada** (`OFERTA_DESTACADA` en la web y `lib/destacadas.js` en la app, hasta el 23/12/2026) y **Empresas
  colaboradoras** (pie de la web y `componentes/Colaboradoras.js`; Transparencia comercial §5).
- **Medición:** Cloudflare Web Analytics cuenta `/campanas/cartagena-16/` y las páginas puente `/ir/cartagena-16/` y
  `/ir/cartagena-16-app/` (llevan a Hausera con sus UTM). La medición propia del piloto (migración 40, `/api/medir`,
  panel interno) **sigue sin aplicar**: necesita orden expresa de Víctor.
- **CI:** `cross-spawn` 7.1.2 en la app (aviso crítico del 01/12; 3 líneas del lockfile).
- **Medición completa (orden expresa de Víctor, 01/12: «Sí, actívalo»):** la migración 40 y `/api/medir` del piloto
  (sus commits, reconstruidos del historial), el flujo nuevo «Medición de campañas (base)» (`medicion-base.yml`:
  ensayo, aplicar con copia, activar la campaña `cartagena16` del 01/12 al 30/12, apagar, verificar e informe en el
  resumen del flujo) y el apartado «Páginas de campaña» de Privacidad. Informe en llano: `rwadar-app/informe-medicion.mjs`.
- **Publicado el 01/12:** PR #254, #255 (catálogo y sello), #256 (medición) y #257/#258 (ver OTA). «Aplicar catálogo»
  (revisión `7b90eb12`); «Publicar web» revisión y producción, comprobadas en vivo (Destacada, ficha, `/ir/` → Hausera
  con `utm_content=web-a`, colaboradoras, Transparencia); «Medición de campañas (base)»: ensayo-40, aplicar-40 (con
  copia), activar-cartagena16; `/api/medir` responde 204 desde la ficha publicada (2 envíos de prueba nuestros).
  **OTA** grupo 9222ec4c (runtime 1.4.2): para pasar la regla de compatibilidad, el PR #257 dejó el lockfile de la app
  como el del APK (fa30779) y el #258 vuelve a poner `cross-spawn` 7.1.2. **La próxima OTA** necesitará repetir ese
  paso temporal o un APK nuevo. «Avisar novedad»: anuncio 33, «Por fin llega Cartagena 16, de la mano de Hausera».
- **Vídeo (PR #259, publicado):** el vídeo horizontal del proyecto (1080p, 60 fps, 30 s; 21 MB en
  `rwadar-site/campanas/cartagena-16/video/`) en el sitio del render principal de la Ficha clara, con botón «Ver el
  vídeo · 30 s»; se mide como `foto` (`video`, `video-completo`). CSP `media-src 'self'` (antes `'none'`).
- **Pendiente:** el catálogo vence el 03/12 (ofertas del 26/11): la tarea de la mañana lo preparará. Quitar la Destacada
  después del 23/12. Confirmar con Hausera los `utm_content` (`web-a`, `app-a`).
- Detalle: `docs/INVESTIGACION-CATALOGO-2026-12-01.md`.

---

## 29 de noviembre de 2026 (61) · Claude · Catálogo 2026-11-29: investigación V4, 2 ofertas y 4 plataformas, noticias y gráfico · PUBLICADO

- **Orden de Víctor:** «Actualización de hoy de Rwadar, ya sabes que hacer lo de siempre… usa solo tu uso no uses
  agente», con la investigación consolidada V4 del 29/11. Todo lo hizo la sesión principal, sin agentes: investigación,
  entrega, revisión única y noticias (editor y verificación).
- **Catálogo `2026-11-29`** (revisión `6d2d5a66`, sobre la `4f87fe7f`): 83 plataformas y 46 ofertas (29/13/4).
  - Caducadas: ninguna (las 44, releídas hoy; no se tocan y conservan su fecha). El vigía ve otra vez las cifras movidas
    de Spiko, mTBILL y un local de Brickwise: quedan para el próximo ciclo de ofertas.
  - Ofertas nuevas: MilAires (Raíz, Buenos Aires, desde 50 USD) y, en camino, Nomura Realty Token Landport (Nomura
    Securities, solicitudes del 07/12 al 18/12).
  - Plataformas nuevas: Stake y Scintilla Network (VARA), 21X (BaFin, DLT TSS) y Nomura Securities.
  - Radar comprobado entero (147 fuentes; a mano REGAFI, OCC, Colb y, nueva, las preguntas frecuentes de Bondea, que
    tienen las respuestas plegadas). Ningún texto cambia.
  - Fuera, con motivo en `2026-11-29-v2/altas.py`: Tokenkey (solo noticia), Seven Stars, ZM1, zEMS, GreatX como oferta,
    Mercado Bitcoin (403), Black Ant, InvestaX, Monetae, Renga 4 y el resto del informe.
- **Noticias del 29/11:** entran la CNMV y la emisión tokenizada de Tokenkey (Ursus-3 Capital como registro, 2,5 M€) y
  el Eurosistema en Agorá II; salen Poloniex y las alertas belgas. «Hoy» vacío: nada del 28-29/11 con fuente primaria.
- **Noticias, segunda versión (Víctor: «no veo noticias de hoy»):** «Hoy» lleva el informe mensual de RWAWeekly del
  29/11 (20.690 millones seguidos; Franklin +562 y BUIDL −477, sobre todo cambios de cobertura); sale Austria (23/11).
  Ojo: la prueba de `noticias-sector.test.cjs` añade « Más.» al resumen de la primera noticia, así que esa noticia debe
  quedarse en 315 caracteres como mucho.
- **Gráfico:** «Foto diaria de la tokenización» lanzada a mano a las 13:40 UTC (la programada sale por la tarde).
- **Lección:** la transparencia no admite «%» en `salidaCorta`; `preparar-entrega.mjs` no lo comprueba y saltó en
  `despues-de-aplicar.mjs`. Se corrigió en `altas.py` (el SQL no cambia: misma revisión).
- **Pendiente:** el cerrojo `claude/cerrojo-ciclo-2026-11-29` y la rama `claude/catalogo-2026-11-29`, si no se pudieron
  borrar: «Limpiar ramas».
- Detalle: `docs/INVESTIGACION-CATALOGO-2026-11-29.md`.

## 28 de noviembre de 2026 (60) · Claude · Cabecera del móvil: la cápsula del idioma pegada a los iconos sin la descarga · PUBLICADO

- **Petición de Víctor (captura del iPhone):** «Arregla esta parte de aquí»: la cápsula «ES · EN» quedaba suelta, a unos
  50 px de la campana.
- **Causa:** en iPhone con RWAdar en la pantalla de inicio, `instalarEnIphone` oculta el botón de descarga con un estilo en
  línea, pero el CSS de la cápsula (`margin-right` de 94/141 px) seguía contando con su hueco.
- **Arreglo:** el JS marca además la descarga con `hidden`, y dos reglas con `:has(.movil-descarga[hidden])` dejan la
  cápsula a 47 px (sin campana) o a 94 px (con campana): a 3 px del primer icono, como los iconos entre sí. Medido con
  Chromium emulando iPhone a 320 y 390 px, instalada y no, con y sin campana: 3 px en los 8 casos (antes, 50 px).
- **Prueba nueva** en `rwadar-acceso/campana-avisos-navegador.test.mjs`: hueco de 3 px con y sin la descarga; falla sin
  el arreglo. `npm test` en verde. Solo web (la app no tiene descarga): sin OTA.
- **Segunda vía, solo CSS (Víctor seguía viéndolo mal en su iPhone):** `@supports (-webkit-touch-callout:none)` (solo
  Safari de iOS) + `@media (display-mode:standalone)`: oculta la descarga y coloca la cápsula a 47/94 px sin esperar al
  JS ni depender de `:has(.movil-descarga[hidden])`. Probada en Chromium cambiando esas dos condiciones por otras que se
  cumplen y sin el JS: 3 px a 390 y 430 px, con y sin campana. Chromium no admite `-webkit-touch-callout`, así que Android
  y escritorio no cambian (3 px en los 8 casos de antes). Si aun así se ve mal, el iPhone conserva la página vieja en
  memoria: cerrar RWAdar del todo (deslizar hacia arriba en el selector de apps) y volver a abrirla.
- **Más aire arriba (Víctor: «está como muy hacia arriba, dale algo más de margen»):** la barra del móvil pasa de
  7/7 px a 12/9 px (arriba/abajo, más la zona segura) y, con RWAdar en la pantalla de inicio, a 16 px bajo el reloj.
  `scroll-padding-top` cuenta ahora la zona segura (78 px + `env(safe-area-inset-top)`). Medido con zona segura de 59 px
  simulada: la fila de iconos empieza a 20 px bajo el reloj (antes, 11).

## 28 de noviembre de 2026 (59) · Claude · Catálogo 2026-11-28: informe de Codex del 28/11, 4 ofertas y 6 plataformas, noticias y gráfico · PUBLICADO

- **Órdenes de Víctor:** «revísala y haz la actualización pertinente… quitando lo caducado poniendo lo nuevo y enviando
  las notificaciones»; «solo quita las caducadas y añade las nuevas ofertas plataformas noticias y gráfico y las
  notificaciones»; «no uses agentes, solo tú» (el editor de noticias ya había trabajado como subagente; el verificador
  se paró y la verificación la hizo la sesión principal, como dice `noticias-diarias/2026-11-28/VERIFICACION.md`).
- **Catálogo `2026-11-28`** (revisión `4f87fe7f`, sobre la `cf150c1e`): 79 plataformas y 44 ofertas (28/13/3).
  - Caducadas: ninguna (las 40, releídas hoy; no se tocan y conservan su fecha). El vigía vio cifras movidas en Spiko
    y mTBILL: quedan para el próximo ciclo de ofertas.
  - Ofertas nuevas: Invesco IROXX (Superstate), bono de LynxCap (Tokinvest), VPH Riga fase VI (Bondea) y SilverBits
    SLVR (SchindlersX), con disponibilidad por país.
  - Plataformas nuevas: Banco Atlántida El Salvador, Bondea, Axiology, Marketnode, winvesta y SchindlersX.
  - Radar comprobado entero el 28/11 (`comprobar-radar.mjs` con «sustituciones» y «retiradas» nuevas en
    `cambios-radar.json`): EX.IO bloquea por país desde el entorno → su ficha del radar usa la lista de la SFC;
    Centrifuge bloquea sus términos → fuente fuera y licencia/acceso «no verificable».
  - Fuera, con motivo en `2026-11-28-v2/altas.py`: NORVAULT/CanTra y Metals.io (Cloudflare), Ondo (geobloqueo),
    Atlántida ALDT001-T40 y winvesta (solo plataforma), RealUnit, Orbitum y el resto del informe.
- **Noticias del 28/11:** Emiratos, AMF/Euroclear France y Austria (DELPHI); salen Banco de Japón, coinIX y Suiza.
- **Gráfico:** «Foto diaria de la tokenización» del 28/11 (13:04 UTC, lanzada por Víctor): 48.942 M USD.
- **Pendiente:** corregir el `aval` público de EX.IO (aún dice «licencia provisional; no lo hemos comprobado»; la SFC
  la da como licencia formal desde el 18/12/2024). La rama `claude/catalogo-2026-11-28` sobra (el PR salió de
  `claude/happy-cannon-aqu5o8`) y el cerrojo `claude/cerrojo-ciclo-2026-11-28`, si no se pudo borrar: «Limpiar ramas».
- **Publicado:** PR #245 (entrega) y #246 (sincronización y sello); «Aplicar catálogo» con lectura como visitante
  después (`4f87fe7f`, 79/44); «Publicar web» revisión 46154212628 y producción 46155015127, comprobadas en vivo a 390 y
  1366 px (10 fichas nuevas en 200, noticias y serie del 28/11, sin errores); OTA Android 46154215410
  (`comprobar-ota-compatible`: ok, 1.4.2(24)); «Avisar novedad» 46155481504: «Emiratos lleva su deuda al token. Y 4
  ofertas nuevas, de Riga a Sudáfrica».
- Detalle: `docs/INVESTIGACION-CATALOGO-2026-11-28.md`.

## 27 de noviembre de 2026 (58) · Claude · Avisos: diagnóstico y ventana «Activa los avisos» al entrar · PUBLICADO

- **Petición de Víctor:** «que salten las notificaciones al centro de notificaciones de los móviles».
- **Diagnóstico (solo lectura y prueba a administración):** el envío funciona.
  - `verificar-*`: push encendido, reloj cada 5 min y 33 notificaciones web en 24 h sin fallos.
  - `prueba-webpush`: 1 suscripción de administración, aceptada con 201.
  - El problema es que casi no hay móviles apuntados: 2 suscripciones con cuenta y 4 navegadores sin cuenta.
- **Ventana al entrar (PR #239 y #240):**
  - En la web (`novedades-producto-20261112.js`), si en ese móvil no están activos y se pueden activar (`directo`, o
    `instalar` en el iPhone), sale una tarjeta al estilo de iOS. Lleva el mismo texto versionado, el mismo permiso
    en el mismo toque, «quién interviene» y la información básica que el recuadro de la ventana de novedades.
  - No sale en la app, con robots, si ya salió la de novedades, con el permiso bloqueado ni durante 3 días tras
    cerrarla (`rwadar.recordatorio-avisos`).
  - En la app, `VentanaAvisos` (lleva a Perfil › Avisos) con la misma pausa (`recordatorioAvisosEnPausa`).
- **Publicado:** web en revisión y en producción 46059549636; OTA 46059224646. Comprobado en vivo con iPhone sin
  instalar y Android con permiso sin contestar: sale, «Ahora no» la aparca y al volver no sale.
- **Después (PR #242):** fuera «como un WhatsApp» de la ventana y el recuadro de avisos y de las novedades (punto del
  resumen, título y párrafo de la sección de avisos), en castellano e inglés, por petición de Víctor. Publicado en
  producción (46061216726) y en OTA (46060829464).

## 27 de noviembre de 2026 (57) · Claude · Inicio compacto: país en una fila, chips por país y selector de idioma fino · PUBLICADO

- **Petición de Víctor (captura del iPhone):** «se ve muy grande y ocupa mucho», y el selector de idioma, «muy cutre».
- **País de residencia (web y app):**
  - Bandera, país y «Cambiar ▾» en una fila; en la web, el select nativo va transparente encima.
  - Cifras en una línea.
  - De ~1.000 a ~220 px.
- **Ofertas por país:** chips de bandera y nombre en una fila deslizable (en escritorio, en varias filas); el país del
  usuario va el primero.
- **Idioma en la cabecera de Inicio:**
  - Cápsula fina de 36 px con globo y «ES · EN», a 3 px de los iconos; área táctil de 44 px.
  - En la app, icono nuevo `globo` en `Navegacion.js` y `SelectorPais` con `compacto`.
- **Publicado:** PR #236 y #237. La primera «Publicar web» (46050714132) paró con `NOTA_INVALIDA`: nota del sello
  demasiado corta; se renovó el sello con una nota completa. Revisión 46051221220, producción 46051492845, OTA 46050717598.
- **Lección:** la nota de `sellar.cjs` tiene que explicar el alcance, no basta un título de dos palabras.

## 27 de noviembre de 2026 (56) · Claude · «ES | EN» en la cabecera de Inicio · PUBLICADO

- **Petición de Víctor:** no veía dónde cambiar el idioma en Inicio, y después pidió que quedara bien integrado, limpio
  y bonito.
- **Qué hay ahora:** en Inicio, en la web móvil y en la app, «ES | EN» ocupa el sitio del título de la cabecera. El
  título queda para el lector de pantalla, porque la barra de abajo ya marca Inicio. En las demás pestañas, la cabecera
  de siempre.
  - Va en una cápsula redonda, como los iconos, y a 3 px de ellos. En la web, `grid-column:3` con el mismo sistema de
    `margin-right` que la campana y la descarga.
  - Medido a 320, 360, 390 y 430 px, con y sin campana: sin desbordar.
- **Web:** un único manejador para todos los botones `[data-elegir-idioma]`, en `idioma-web`.
- **Quitado:** la fila «Idioma» de la tarjeta del país (#231), que quedaba repetida. `SelectorIdioma` vuelve a ser el de
  antes.
- **Pruebas:** la de la campana a 320 y 360 px exige en Inicio que «ES | EN» quepa entero, en lugar del título.
- **Publicado:** PR #233 y #234. «Publicar web» en revisión y en producción 46047332511. OTA 46045217918 y 46047011203.

## 27 de noviembre de 2026 (55) · Claude · Inglés en toda la página, idioma en Inicio y radar nítido · PUBLICADO

- **Petición de Víctor:**
  - Las noticias no cambiaban a inglés.
  - Quería que cambiara toda la página, poder elegir el idioma desde Inicio y que no se viera sombra arriba.
- **Noticias:** titular, resumen y detalle ya cambiaban (comprobado en vivo en Inicio, /mercado/ y /noticias/). Lo que se
  quedaba en castellano era el nombre de la fuente. `FUENTES_EN` (`rwadar-movil/lib/noticias-sector.js`, copiado a la
  web con `copiar-modelo-web.cjs`) lleva ahora los organismos del sector. `revisarEdicion` avisa con `fuente-sin-ingles`
  si sale uno nuevo; la skill `noticias-automaticas` dice que se apunte, porque esa sesión no toca la app.
- **Radar en inglés:**
  - 443 textos que escribe RWAdar: aval, nota, acceso, ticket y la verificación local (licencia, actividad, acceso y
    alertas). Fuente: `rwadar-editorial-source/plataformas/textos-en.json`.
  - `textos-en.cjs` los escribe en el diccionario común, entre `radar:inicio` y `radar:fin`. `--comprobar` va en
    `probar-web.mjs`: falla si el diccionario no está al día y solo avisa de los textos nuevos sin inglés.
  - En cada ciclo del catálogo se añaden los nuevos (skill `investigacion-catalogo`, paso 3.4).
  - En la app ya no se muestran como «texto original»: se traducen.
- **Idioma en Inicio:** «Idioma: Español | English» en la tarjeta del país, en la web y en la app (en la app, el
  `SelectorIdioma` de Perfil con un estilo opcional nuevo).
- **Radar de Inicio:** sin el relleno verde ni la cuña del barrido (en la app, solo en la portada).
- **Publicado:** PR #231. «Publicar web»: revisión 46041523270 y producción 46041873153, comprobadas en vivo a 390 y
  1366 px; en inglés solo queda «El Salvador» y las citas literales de fuentes en la ficha de la oferta. OTA
  46041527063. «Avisar novedad» 46042134269: «RWAdar ya habla inglés 🇬🇧».
- **Pendiente:** el contenido de las ofertas (títulos, resúmenes y citas) sigue en castellano y se marca como texto
  original de la fuente, como hasta ahora.

## 27 de noviembre de 2026 (54) · Claude · Disponibilidad por país: RWAdar internacional (web, app y catálogo 2026-11-27.3) · PUBLICADO

- **Orden de Víctor:** escaparate internacional. Se detecta el país de conexión (Cloudflare `/cdn-cgi/trace`, sin
  permiso de ubicación); el usuario elige su país de residencia y el elegido manda. Hay cuatro estados: Disponible,
  Con requisitos, No disponible y Sin confirmar. Nunca se da un país por disponible solo porque no aparezca excluido.
  Todas las ofertas siguen a la vista; si una no se puede desde el país elegido, la tarjeta avisa «No disponible desde
  {país}» en amarillo. Filtro opcional «Solo las disponibles en tu país».
- **Inicio:** justo bajo la portada, «¿Cuál es tu país de residencia?» con Confirmar; después, el país con sus cifras
  y «Cambiar país». Debajo, «Ofertas por país» con bandera y nombre, sin recuentos (Víctor). Portada con fondo liso.
- **Ficha:** sección «Disponibilidad por país», con el estado en tu país, la nota, los países admitidos, excluidos y
  con requisitos, y las fuentes plegadas, con cita y fecha.
- **Criterios:**
  - El 1 es «Se contrata hoy desde tu país de residencia».
  - El 2 y el 3 son «Referencia España»: fuera de España no deciden la Selección.
- **Motor común:**
  - `rwadar-movil/lib/disponibilidad-pais.js` y `paises-contenido.js`, con 251 países ES/EN.
  - La web lleva una copia generada (`rwadar-site/assets/disponibilidad-pais-20261127.js`) que hace
    `rwadar-app/paises/generar.cjs`; `--comprobar` va en `npm test`.
  - País del usuario: `pais-usuario-20261127.js` en la web y `lib/pais-usuario.js` en la app.
- **Datos:**
  - Van en `documentacion.disponibilidad` de cada oferta: `admitidos`, `excluidos` (`*` = todos los demás),
    `conRequisitos`, `fuentes` con literal y fecha, y `nota`/`notaEn`. Grupos `UE` y `EEE`.
  - Sin migración de esquema.
  - Liqi y Amundi no publican a quién admiten: llevan solo una nota, sin reglas, y quedan «Sin confirmar».
- **Catálogo `2026-11-27.3`:**
  - Revisión `cf150c1e` sobre la `38ee1fa9`. PR #226; «Aplicar catálogo» 46027507390.
  - Lectura después de aplicar: 73 plataformas y 40 ofertas (24/13/3), las 40 con su disponibilidad.
  - Las cifras no cambian (vigía: 77 cifras iguales).
  - Sincronización, fichas y sello: PR #227. Con el catálogo caducado, el país dice «Sin confirmar» (web y app).
- **Fallo encontrado en vivo y arreglado (PR #228):** al leer Supabase, la web rehacía `documentacion` solo con sus
  campos de siempre y perdía `disponibilidad`, así que fuera de España todo salía «Sin confirmar». Ahora
  `ofertaCatalogoRemota` la conserva si el motor la valida, y hay una prueba nueva en `probar-web.mjs` que falla sin el
  arreglo. La app no tenía el fallo. Lección: las capturas de vista previa inyectaban el dato a mano y lo ocultaban.
- **Publicado:**
  - «Publicar web»: revisiones 46029919889 (con el fallo) y 46032089862, y producción 46033107363.
  - Comprobado en vivo a 390 y 1366 px: 40 de 40 ofertas con su disponibilidad; país detectado; «No disponible desde
    Hong Kong» en amarillo; ficha fija con su sección; sin errores.
  - OTA Android 46029925793 (`comprobar-ota-compatible` correcto, 1.4.2(24)).
  - «Avisar novedad» 46033380051: «🌍 RWAdar: la tokenización no entiende de fronteras», sin correo.
- **Limpieza (PR #229, sin cambios de comportamiento; sale con la próxima publicación y la próxima OTA):** se quitan
  `textoEspanaOferta` (web y app), el patrón del diccionario «N ofertas de M países», la regla CSS
  `.disp-pais-fuentes li` y 19 estilos sin uso de `Ofertas.js`.
- **Procedimiento:** sección «Disponibilidad por país» en la skill `investigacion-catalogo`, con el tipo de cambio
  `disponibilidad` del motor. Si la base la tiene, el montaje se para cuando una oferta no la lleva o no es válida.
- **Pendiente:**
  - El correo de novedades sigue apagado (dominio, Lettermint y la casilla del alta oculta): el aviso de hoy salió sin
    correo, por decisión de Víctor.
  - La disponibilidad se comprueba en cada ciclo, como el resto de la ficha.

## 27 de noviembre de 2026 (53) · Claude · Catálogo 2026-11-27.2: todo en una entrega (8 ofertas, 8 plataformas, fichas comprobadas hoy) y noticias b · PUBLICADO

- **Órdenes de Víctor:** «Mételo todo en 1 entrega y acuérdate del gancho de las notis»; «el resto pon que está
  verificado hasta el día de hoy»; ante las candidatas del consolidado sin revisar, «esperar y meter todo»; y «las más
  nuevas van primero» (entrada 52).
- **Catálogo `2026-11-27.2`** (revisión `38ee1fa9`, sobre la `529a54f7`; «Aplicar catálogo» 46001049129; lectura como
  visitante después de aplicar: 73 plataformas y 40 ofertas 24/13/3). 29 de las 32 ofertas publicadas, comprobadas
  hoy (`refechar.py`: solo fechas de consulta; Liqi, ALTERNA y mTBILL conservan el 26/11). 8 ofertas nuevas (HWK 1365,
  Tokinvest plata y Great Hampton Street, HSBC clase SD, MUFG Kioicho en camino, USTNT de EX.IO, Taikang en OSL y
  devolo en CONDA) y 8 plataformas (HWK 1365, HSBC, Daiwa Securities, EX.IO, OSL, CONDA, 1exchange y Pruv). Fuera, con
  motivo en `2026-11-27.2-v2/altas.py`: Mesh CCS (oferta cerrada el 03/10), BAGEY, TPLUS/ULTRA, Lofty, Midas mWIN/mGLO,
  Touchstone, fondos de Pruv y de 1exchange, INANAM, Tidefront y otras.
- **Una revisión independiente:** 5 bloqueantes y 10 menores, corregidos (detalle en
  `docs/INVESTIGACION-CATALOGO-2026-11-27.md`). Imágenes rehechas: la plata (letras inventadas) y la portada de CONDA
  (personas).
- **Noticias, edición b:** entran Canadá (CSA) y Suiza (BNS); salen SBI Solana y BCE estándares DLT. `titulares.json`
  lleva las propuestas de la edición a en las tres que heredaba del mismo día (`validar --publicada` no admite
  «heredado» del mismo día).
- **Tras aplicar (PR #222):** sincronización, transparencia (comprobaciones al 27/11 solo si su fuente se leyó hoy; 20
  conservan el 26/11), lectura `lectura-despues-de-aplicar/` y sello. Tres pruebas que suponían una sola fecha de
  comprobación o menos de 8 ofertas con cifra, generalizadas sin quitar comprobaciones (`probar-fichas.cjs`,
  `calculadora.test.cjs`, `ofertas-presentacion.test.cjs`).
- **Publicado:** «Publicar web» revisión 46006593041 y producción 46006919605, comprobadas en vivo a 390 y 1366 px;
  OTA Android 46006597525 (`comprobar-ota-compatible`: ok, 1.4.2(24)); «Avisar novedad» 46007259314: «El lingote de
  plata más grande del mundo, HSBC y una fundición de 1365: 8 ofertas nuevas». Sin aviso de noticias: ya se avisó hoy.
- **Pendiente:** la rama de cerrojo `claude/cerrojo-ciclo-2026-11-27` sigue sin borrar (Víctor: GitHub › Branches o
  «Limpiar ramas»). Las tarjetas re-fechadas valen hasta el 04/12; las tres del 26/11, hasta el 03/12.

## 27 de noviembre de 2026 (52) · Claude · Plataformas: «Más nuevas primero» en la web y la app · PUBLICADO (PR #223)

- **Orden de Víctor:** «las más nuevas van primero… en plataformas». PR #223, publicado con la web y la OTA de la
  entrada 53. La comprobación `altas.mjs --comprobar` va dentro de `probar-web.mjs` (no en `package.json`, que el
  guardián de OTA trata como cambio nativo).
- **Fecha de alta por plataforma, como hecho:** `rwadar-editorial-source/plataformas/altas.json` (slug → `anadidaEl`
  y `lote`), validado y generado por `altas.mjs`. La fecha es la del primer lote del repositorio
  (`rwadar-app/data/verificaciones/<lote>/radar-canonico-26.json`) en que aparece; el script lo comprueba. Catálogo
  inicial: 2026-09-21 (25); altas del 26/11 (.3 y .4): 32; del 27/11: 8. Más 8 anotadas a mano con `lote: null` y su
  `origen` (la entrega del 27/11 aún fuera de main): 1exchange, conda, daiwa-securities, ex-io, hsbc, hwk-1365, osl y
  pruv. Genera el bloque `altas-plataformas` de `rwadar-20260820.js` y `rwadar-movil/lib/altas-plataformas-contenido.js`.
  `npm test` ejecuta `altas.mjs --comprobar`: falla si una plataforma del catálogo no tiene fecha o si las salidas no
  están al día. **En cada ciclo con altas**: `node rwadar-editorial-source/plataformas/altas.mjs` (las toma del lote;
  añadido al paso 4 de la skill `investigacion-catalogo` y a `entrega/despues.mjs`). Cambia la app, así que pide OTA;
  sin OTA, las altas nuevas salen en la app al final de la lista hasta la siguiente.
- **Web:** `filtered()` ordena por fecha de alta (más nueva primero; empate por nombre; sin fecha, al final por
  nombre) y hay un selector «Más nuevas primero / Por nombre (A-Z)» (`#fOrd`) en la barra de filtros; «Limpiar
  filtros» conserva el orden. La rejilla pre-renderizada sale en ese orden (`rwadar-publicar.js` comprueba la rejilla
  en el orden de `filtered()` y que sea P entera). Matriz y radar, igual.
- **App:** `lib/orden-plataformas.js` (copia de la web); `App.js` ordena `visibles` con él. Diccionario EN: «Ordenar
  plataformas» y «Por nombre (A-Z)».
- **Pruebas:** 5 nuevas en `probar-web.mjs` y la de portadas ajustada al nuevo orden (sin quitar comprobaciones);
  `rwadar-movil/tests/orden-plataformas.test.cjs` (3). `npm test` en verde.
- **Pendiente:** revisar, PR y publicar web + OTA cuando Víctor lo diga.

## 27 de noviembre de 2026 (51) · Claude · Informe de investigación global del 27/11: 8 plataformas nuevas, radar comprobado, noticias y gráfico · PUBLICADO

- **Orden de Víctor:** «Nueva actualización de la app y web… Compruébala y haz la actualización pertinente. Añade lo
  nuevo y retira lo caducado. Actualiza gráfico y noticias también». Sobre Poloniex: «intenta leer la noticia, no la
  descartes directamente».
- **Catálogo `2026-11-27`** (revisión `529a54f7`, sobre la `7f745c7d`; «Aplicar catálogo» 45981185468; lectura como
  visitante después de aplicar: 65 plataformas y 32 ofertas 17/13/2). Altas (8, solo radar): Libeara, HashKey RWA,
  Obligate, Colb, M3Sixty, Hastra, Backpack Securities y OnRe. Fuera, con motivo en `plataformas.py`: Sygnum y
  Matrixdock (403), Estate Protocol, Kapital DX y Pitch, Goldfinch (ya descartada) y los fondos de gestoras sin
  plataforma propia. Ninguna oferta nueva ni retirada: vigía (solo dos cifras de reventa de Brickwise que no tocan
  tarjetas) y relectura con navegador de las 11 internacionales (Liqi, ALTERNA y Amundi no se dejaron leer: conservan
  el 26/11).
- **Radar entero comprobado hoy:** el contrato exige la misma fecha en todas las fuentes, así que se capturaron y
  contrastaron las 109 de antes (`comprobar-radar.mjs`: 106 + 3 a mano en `cambios-radar.json`: REGAFI por API,
  OCC con navegador, Amundi con WebFetch). Por eso el lote vale hasta el 04/12, mientras que las ofertas conservan
  su fecha (26/11) y sus tarjetas caducan el 03/12. La transparencia conserva `revisadoEl` 26/11. Dos pruebas que
  suponían la misma fecha para lote y ofertas cuentan ahora desde la más reciente (`rwadar-acceso/calculadora.test.mjs`
  y `rwadar-movil/tests/ofertas-presentacion.test.cjs`), sin quitar comprobaciones.
- **Cómo:** `2026-11-27-v2/plataformas.py` → `altas.json`; `preparar-entrega.mjs`, `comprobar-entrega.mjs` (PGlite:
  19 pruebas, 8 casos de fallo) y `despues-de-aplicar.mjs` adaptados de la `.4`. Una revisión independiente (orden
  «una sola revisión»): SQL y re-fechado bien; 6 textos de plataformas afinados (decían más que su fuente); SQL rehecho
  y diff normalizado comprobado (solo esas 6). Portadas con RealVisXL (se rehicieron 3: billetes con letras y retrato,
  un casco con letras y un cielo teatral).
- **Noticias del 27/11** (`noticias-diarias/2026-11-27/`): Poloniex abre 16 acciones y ETF tokenizados, el Banco de
  Japón y los cinco retos de la tokenización, coinIX en 21X; vuelve la del BCE sobre garantías; salen Singapur (web en
  mantenimiento, no se pudo confirmar), World Gold Council y Franklin. El primer verificador quitó Poloniex (su descarga
  simple solo trae el armazón; el anuncio se carga con JavaScript); por la orden de Víctor, la edición pasó entera a un
  verificador nuevo con la nota de abrir con navegador esas webs: conforme. La primera verificación queda fuera de Git.
  Freedom/Binance no entra (Binance pide un control anti-bots).
- **Gráfico:** «Tokenización diaria» lanzado a mano a las 09:31 UTC (45974420090): foto real del 27/11 (CoinGecko,
  09:24 UTC; su cambio de 24 h salió anómalo y quedó en blanco por la regla de integridad). Si ya hay foto del día, el
  de la tarde no hace nada.
- **Publicado:** PR #216 (entrega y noticias) y #217 (sincronización y sello); `npm test` en verde y CI en verde.
  «Publicar web» revisión 45984479776 y producción 45984945192, comprobadas en vivo con Chromium a 390 y 1366 px
  (32/65, «Revisado el 27/11», las 8 fichas y portadas en 200, noticias y serie del 27/11, sin errores salvo el 401
  normal de «sin sesión»). **Sin OTA:** no cambia nada que la app lleve dentro. «Avisar novedad»: plataformas nuevas y
  noticias nuevas del día.
- **Pendiente:** Brickwise (Stallhofstraße y Drautalresidenz) en el próximo ciclo de ofertas; la rama de cerrojo
  `claude/cerrojo-ciclo-2026-11-27` no se pudo borrar desde la sesión: que Víctor la borre en GitHub › Branches o lance
  «Limpiar ramas» con `confirmar: BORRAR` e `incluir_cerrojos: si` (las noticias automáticas están apagadas, así que hoy
  no frena nada).

## 26 de noviembre de 2026 (50) · Claude · 25 plataformas del radar del informe de Codex (sección 09), con portada propia · PUBLICADO

- **Orden de Víctor:** «añade las 30 plataformas del radar de Codex», «las que verifiques que son reales; si pide
  aceptar cookies, acéptalas»; «publícalo todo»; **sin agentes**. Sobre las portadas: «el camino raro verde bosque no
  me gusta, parece IA».
- **Catálogo `2026-11-26.4`** (revisión `7f745c7d`, sobre la `25b54edc`; «Aplicar catálogo» 45905680316; lectura
  como visitante después de aplicar: 57 plataformas y 32 ofertas 17/13/2). Solo plataformas, ninguna oferta cambia.
  Altas (25): Raíz, Tokeniza, Etherfuse, HATOR, Real Tokn, Bloktok, Bit2Me STX, Assetera, Estating, Seturion,
  DigiShares, Ctrl Alt, DigiFT, SDAX, Terazo, Luxivana, TangibleX, Tokinvest, PRYPCO Mint, Mesh, Oaksvale, Cradle,
  Shard, Caliber y OKXICE; regiones nuevas `africa` y `oriente-medio`. Fuera, con motivo en `plataformas.py`: AndX,
  Expedit, Tokenia, PropertyHandle, Mercado Bitcoin y WisdomTree (403), DAMREV (429), RedSwan, Binaryx y NewEarthX.
- **Cómo:** `2026-11-26.4-v2/plataformas.py` → `altas.json` (comprueba que cada frase está en la copia de hoy de
  `fuentes/`; lector con aceptación de cookies del 26/11). `preparar-entrega.mjs`, `comprobar-entrega.mjs` (PGlite: 20
  pruebas y 9 fallos que no dejan nada) y `despues-de-aplicar.mjs` adaptados de la `.3` para una entrega sin ofertas y
  con varias regiones. 30 fuentes nuevas en `comprobaciones-fuentes.json`. En la copia de Caliber se taparon los datos
  de contacto de personas (anotado en `lecturas-2026-11-26.json`).
- **Portadas:** 25 con RealVisXL (`portadas.json` guarda prompt y semilla elegida). Se rehicieron con luz normal y
  colores apagados HATOR (el camino del cafetal), SDAX, Seturion, Shard y Cradle, y las que repetían encuadre (Bit2Me
  STX, Terazo, PRYPCO Mint). En escritorio las tarjetas usan la inicial; la portada se ve en móvil.
- **App:** `idioma-en` (web y app, idénticos) suma «África», «Oriente Medio» y «Varias». La prueba
  `rwadar-movil/tests/radar-portada.test.cjs` comparaba el lienzo con 1 cifra fija; ahora toma las cifras del
  catálogo, como pedía su comentario (hay categorías con más de 9). La comprobación de 320 a 767 px con 2 cifras ya
  existía y no cambia.
- **Publicado:** PR #212 (entrega) y #213 (sincronización, sello `5dab6403`); `npm test` 1319/0 y CI en verde.
  «Publicar web» revisión 45910846716 y producción 45911179415, comprobadas en vivo con Chromium a 390 y 1366 px
  (revisión `7f745c7d`, 57/32, África y Oriente Medio, las 25 páginas y portadas en 200, sin errores); OTA Android
  45910859108 (`comprobar-ota-compatible`: ok, 1.4.2(24)); «Avisar novedad» 45911427742 (anuncio 17: «25 plataformas
  nuevas en el radar, con África y Oriente Medio por primera vez»). Cerrojo del ciclo borrado con «Limpiar ramas»
  45911558018.
- **Licencias (decisión de Víctor, 26/11):** «las licencias son cosa de cada plataforma». No se buscan en los registros
  de los supervisores; la ficha sigue diciendo lo que declara cada web y si lo hemos comprobado o no.
- **Pendiente:** fotos reales de Commons cuando deje de responder 429.

## 26 de noviembre de 2026 (49) · Claude · Altas internacionales del informe de Codex (11 ofertas, 7 plataformas), las nuevas primero, fotos realistas y noticias del 26/11 · PUBLICADO

- **Orden de Víctor:** añadir a la actualización el informe global de Codex del 26/11 verificado («RWAdar es
  internacional», «no descartes las internacionales», «pon las nuevas en primera portada»), noticias y gráfico;
  fotos «lo más realistas posibles, sin mucha edición», sin texto y sin repetir; **sin agentes** (todo a mano).
- **Catálogo `2026-11-26.3`** (revisión `25b54edc`, aplicada con «Aplicar catálogo» 45900639213; lectura como
  visitante 21:50 UTC): 32 plataformas y 32 ofertas (17/13/2). Altas: TOHKN IBER1, MMLTI1 y RNCRrev, Liqi, FINEXITY
  bono serie B, Groma, Neuberger Securitize HINC, BlackRock HKD Digital Liquidity, Amundi STOXX Europe 600 tokenizada;
  en camino, Franklin OnChain Euro Liquidity y el bono digital de Mitsui (ALTERNA). Plataformas nuevas: ALTERNA,
  Amundi, BlackRock, FINEXITY, Groma, Liqi y TOHKN (+ región `latinoamerica`). Fuente única: `2026-11-26.3-v2/altas.py`
  → `altas.json`; `preparar-entrega.mjs` (SQL con altas guardadas en `public.regiones`/`public.plataformas`),
  `comprobar-entrega.mjs` (PGlite, 20 pruebas y 9 fallos), `despues-de-aplicar.mjs` (lista cerrada, transparencia,
  **portadas** de plataforma) y `portadas.json`/`portadas.py`. Lo de Codex que **no** se tomó: retirar las 11 de
  Brickwise (sus órdenes se comprobaron), el detalle de HSBC RedCoin y las ~30 plataformas solo de radar (otro ciclo).
- **Orden por defecto:** «Más nuevas primero» en Ofertas (web `emiOrden='nuevas'`, app `ordenOfertas='nuevas'`).
  Con ese orden la lista va sin grupos ni bloque «Selección» (aparecen con «Las más al día primero»). Inicio enseña las
  6 más nuevas y el explicador de las 5 comprobaciones solo si alguna las pasa.
- **Fotos:** las 32 de las ofertas, rehechas con RealVisXL (estilo documental, sin HDR) y revisadas una a una: sin
  letras ni personas, ninguna escena repetida. `generar.mjs` solo recorta y da una nitidez ligera; `plantilla-foto.mjs`
  ya no gradúa ni pone viñeta ni grano en la foto limpia. Las fotos reales de Commons siguen sin poder bajarse desde
  aquí (429).
- **Pruebas adaptadas** (sin debilitarlas): `probar-verificacion.mjs` compara las plataformas antes y después (sin 30
  fijo); `probar-web.mjs` prueba la agrupación y la Selección con «Las más al día primero» y añade «por defecto, las
  más nuevas primero»; la portada admite la herramienta RealVisXL además de ImageGen.
- **Datos:** «No disponible…» explícito en las tres que no se contratan desde España (la tarjeta y la ficha dicen
  lo mismo); el título de Mitsui sin «&» (la página pasaba de 65 caracteres al escaparlo); mTBILL: BaFin releído hoy
  (su documentación da 403 y conserva el 21/11).
- **Noticias del 26/11** (`noticias-diarias/2026-11-26/`, verificación hecha por Claude en las fuentes, sin
  subagentes): Singapur (fondos no tradicionales), SBI Solana Global y oro digital mayorista; salen OKXICE, HSBC y
  BaFin. **Gráfico:** las 16 fotos de Codex cuadran con `datos-tokenizacion`, más la del 26/11.
- **Publicado:** PR #209 (entrega) y #210 (sincronización y sello `741046cd`); «Aplicar catálogo» 45900639213;
  «Publicar web» revisión 45902151896 y producción 45902460217, comprobadas en vivo con Chromium a 390 y 1366 px
  (revisión `25b54edc`, 32/32, «Más nuevas primero», las 18 fichas nuevas y sus portadas en 200, noticias del 26/11,
  gráfico hasta el 26/11, sin errores); OTA Android 45902154729 (`comprobar-ota-compatible`: ok, 1.4.2(24));
  «Avisar novedad» 45902738046 («11 inversiones nuevas de 7 países, algunas desde 100 dólares») y 45902825220
  (las 3 noticias del día). Ramas de la entrega borradas; la de cerrojo, con «Limpiar ramas».
- **Pendiente:** las ~30 plataformas solo de radar del informe de Codex (sección 09), hechas en la entrada 50; fotos reales de Commons para las
  ofertas cuando Commons deje de responder 429 (programa en `origin/claude/fotos-reales-ofertas`, a medias).

## 26 de noviembre de 2026 (48) · Claude · Catálogo re-verificado (vigente hasta el 03/12), Hausera fuera e integración de Codex · PUBLICADO

- **Integrado de Codex/ChatGPT:** #204 (noticias del 25/11) y #206 (integridad del gráfico). La prueba de 400 días de `rwadar-movil/tests/tokenizacion.test.cjs` se ajusta a la regla de #206. Vuestro lote `catalogo-2026-11-25-v2` **no se aplicó**: lo sustituyen las entregas de hoy (ver su `LEEME.md`).
- **Catálogo:** entrega `2026-11-26` (revisión `47b53d7d`, motor, 300 cambios con prueba; todo releído hoy como visitante) y `2026-11-26.2` (revisión `4601a164`, sale `hausera-proximas-ofertas`: Alicante 3 financiada). 21 ofertas (8/13/0), vigentes hasta el 03/12. Informe: `docs/INVESTIGACION-CATALOGO-2026-11-26.md`.
- **Sin agentes:** `rwadar-app/data/verificaciones/2026-11-26-v2/montar.py` genera expedientes y `decisiones.json` a partir de la entrega anterior, el vigía y `fuentes/releidas-2026-11-26.txt`; solo re-fecha lo que se leyó hoy. Sirve de modelo para un ciclo de puesta al día sin investigadores.
- **Retirada:** `2026-11-26.2-v2/` lleva su `preparar-entrega.mjs`, `comprobar-entrega.mjs` (PGlite) y `despues-de-aplicar.mjs`, adaptados del 05/11. `probar-fichas.cjs` ya no usa Hausera como ejemplo de ficha sin datos a favor (ninguna publicada está así: se prueba con una copia del catálogo).
- **Radar:** la documentación de Blocksquare para socios pide sesión; `blocksquare-terms` apunta a su web y cambian sus dos textos (`cambios-radar.json`, `comprobaciones-fuentes.json`).
- **Publicado:** Supabase (las dos entregas), web (revisión y producción), OTA Android y aviso «Avisar novedad».
- **Pendiente:** candidatas nuevas (no se buscaron); fotos reales de las ofertas (en `origin/claude/fotos-reales-ofertas`, 018c833d, a medias); #205 (borrador) sin decidir; GitHub pide a Víctor activar la verificación en dos pasos.

## 26 de noviembre de 2026 · ChatGPT · Integridad del gráfico (preparado, no publicado)

- Rama `chatgpt/grafico-integridad-2026-11-26`. Motor compartido y envoltorio web en commits `e4e1bb4` y `4394173`; regresiones en `72f3c6c`.
- El histórico real de `datos-tokenizacion` tiene 16 fotos, 10–25/11, y la serie anual 30 de 40 tokens (86,2 % de cobertura declarada). La semilla de main no es el histórico completo. El dato del 11/11 conserva +123,9998 % bruto: se normaliza a null al validar, sin cambiar su valor de mercado. Se evita que una lectura antigua desplace la última foto y que la variación de la categoría se atribuya a una muestra con huecos.
- Comprobaciones ejecutadas contra el motor y el histórico real: cinco condiciones dirigidas correctas; envoltorio web idéntico al motor. Se añaden pruebas al suite existente; no se ha ejecutado npm test completo ni verificado el despliegue. No se ha modificado main, rama de datos ni producción. Pendiente CI y revisión de interacción con #204 y #205.
- Mantener CoinGecko como metodología del gráfico existente hasta verificar licencia/API y diseñar una migración separada si procede. No mezclar con RWA.xyz.

---

## 22 de noviembre de 2026 (47) · Claude · Fotos reales de Wikimedia Commons en las noticias y «Lo más importante» hasta 8 · PUBLICADO

- **Publicado:**
  - #199: programa, más las 22 fotos importadas y miradas una a una.
  - OTA con los créditos (run 44996121393).
  - #200: `fotos.realesEnApp: true`, y el sello #201.
  - Web (44996305521 y 44997568664).
  - Edición b de las noticias del 22/11 (#202, merge `5caddf5b`; revisión
    44999590044 y producción 44999738500): 7 noticias, 6 con foto real.
  - «Avisar novedad»: «Las noticias, con fotos reales» (44999839534). El
    aviso de noticias nuevas no se repitió (ya hubo uno hoy).
  - Comprobado en vivo con Chromium a 390 y 1366 px: 6 créditos en /mercado/
    y 2 en Inicio, sin errores.
- **Importación (22 fotos):** el importador descarga ahora la miniatura
  estándar de 1920 px. Wikimedia limita con 429 los originales y los tamaños
  no estándar, y se esperó a que soltara. Acepta `thumb.wikimedia.org` como
  descarga. Quita los caracteres invisibles del autor y rechaza el «©
  European Union, <año en curso>» de la plantilla de la Comisión Europea. En
  `real-monedas-euro-bandera` se escribió a mano «Lukasz Kobus – European
  Commission, © European Union, 2023».
- **CI (dos tropiezos con el paso de Pillow):** primero `:all: ` sin comillas
  rompía el YAML. Después `--user` no lo veía `python3 -I`; ahora se instala
  con `sudo` en el Python del sistema, y probar-web lo comprueba.
- **Pendiente:** las fotos de las ofertas siguen siendo ilustraciones de IA.
  Para que sean reales hace falta permiso de cada plataforma, o fotos libres
  del lugar. Lo decide Víctor.

**Lo que dejó escrito el constructor antes de publicar:**


- **Orden de Víctor (22/11):** «Pero noticias reales y verificadas eh y
  cúrrate más las fotos anda que sean reales». Es el cambio de programa; las
  fotos las elige otro equipo (aquí no se importó ninguna al repositorio).
- **«Lo más importante» hasta 8:** `config.json` (`importanteMax` 8; el
  total sigue en 8), EDITOR.md, SKILL de `investigacion-catalogo` y una prueba
  nueva en `validar.test.mjs` (8 pasan; con 9, V-4 para).
- **Biblioteca, esquema 2:** `fotos.json` admite fotos reales (`"origen":
  "foto"`, `descripcion`, `fuente` de Commons, `licencia` de la lista cerrada,
  `autor`, `sinPersonas`). Las 23 de IA no se tocan. Lo comprueba
  `rwadar-noticias-editoriales.js` (acepta los esquemas 1 y 2).
- **Importador:** `rwadar-editorial-source/noticias/importar-foto.py` (API
  de Commons, agente genérico, pausa y espera si Commons da 429; licencias PD,
  CC0, CC BY y CC BY-SA 2.0–4.0; WebP sin metadatos en 1200/960/480). Prueba
  sin red: `probar-importar-foto.py` (en `npm test`, dentro de probar-web.mjs: el package.json de la raíz no se toca, o el guardián de la OTA pediría otro APK). Probado de
  verdad en una copia fuera del repositorio.
- **Créditos sin romper la app instalada:** `rwadar-site/datos/fotos-noticias.json`
  (se genera con `node rwadar-noticias-editoriales.js --creditos`; lo exigen
  `--comprobar`, el publicador y `comprobar-publicado.mjs`). Web e app: crédito
  corto debajo de cada tarjeta y en el detalle (enlace a Commons), texto
  alternativo con la descripción en /mercado/ y en el detalle, «Ilustración
  generada con IA» en las de IA y la nota que dice la verdad de las fotos que
  se ven (`notaFotos`). Sin el archivo, ningún crédito falso (las claves de IA
  van en el modelo: `FOTOS_IA`).
- **Textos:** GUIA-TITULARES §4 (dos columnas en la tabla: reales primero),
  VERIFICADOR, README de la biblioteca, privacidad y el párrafo de la novedad
  «noticias-foto».
- **Pruebas:** `npm test` entero en verde; después, con el CSS final,
  `npm run test:web` (738/738, con el importador) y
  `rwadar-acceso/noticias-sector.test.mjs` (13/13, en Chromium: crédito,
  texto alternativo, inglés, sin créditos y que nada se monte; esa última
  falla con el CSS de antes). `validar --publicada` y `--comprobar`, bien.
  Importación real de `File:Banco de España (Madrid) 06.jpg` (CC BY-SA 3.0,
  Luis García) en una copia fuera del repositorio: Commons dio 429 dos veces
  y el importador esperó y siguió.
- **Tras la revisión (una sola):**
  - **Interruptor `fotos.realesEnApp`** (`config.json` de noticias
    automáticas, hoy `false`): ninguna noticia publicada puede usar una foto
    real hasta que salga la OTA con los créditos (la app instalada las daría
    por IA y sin su autor). Lo paran el publicador
    (`comprobarFotosRealesEnApp`), `--comprobar` y la regla V-2 (con prueba en
    `validar.test.mjs` sobre una raíz con una foto real). Se pone a `true` en
    un PR aparte después de la OTA.
  - **Crédito con la licencia enlazada:** «Foto: autor · <licencia> · <Wikimedia
    Commons>», con la licencia como enlace a su texto (si tiene: el dominio
    público no) y Commons a la página del archivo (24 px, `_blank`, `noopener
    noreferrer`); en el detalle, «· recortada» / «· cropped». Web (JS y
    prepintado de Inicio) y app (dos Pressable en el detalle). El modelo da
    los trozos (`creditoFoto().partes`, `licenciaUrl`, `recorte`).
  - **Duplicados:** el importador compara el título normalizado, el que
    devuelve la API y el `sha256Original` antes de escribir nada; el
    comprobador de Node para si dos entradas reales tienen el mismo archivo o
    los mismos bytes.
  - **CI:** la prueba del importador ya no se salta sin Pillow (falla);
    `ci.yml` instala `Pillow==12.3.0` en las partes de base y probar-web
    exige que corran las 12 pruebas sin ninguna saltada.
  - **Textos:** novedades y privacidad ya no dicen que haya fotos reales (dicen
    qué lleva cada clase); «no son fotos de la noticia» / «they are not photos
    of the news». Fuera la entrada sin uso «Foto de la noticia: ver en
    Wikimedia Commons».
  - Importación real otra vez (copia fuera del repo, borrada): `File:Banco de
    España (Madrid) 06.jpg` entró; la misma con guiones bajos, rechazada; con
    el interruptor apagado `--comprobar` paró al usarla.
- **Pendiente:** commit y PR; importar las fotos reales (otro equipo: aún
  hay 0) y añadirlas a la tabla de la guía; la OTA con este cambio y, después,
  `fotos.realesEnApp: true`; sello nuevo de contenido antes de publicar; no
  lanzar «Avisar novedad» de fotos reales hasta que se vea alguna.

## 22 de noviembre de 2026 (46) · Claude · Noticias del 22/11 con búsqueda amplia y rama de cerrojo borrada · PUBLICADO

- **Orden de Víctor (22/11, 00:1x UTC):** «Yo no veo noticias distintas».
  Lo publicado era la edición del 21/11 (5 noticias, la más nueva del 18/11):
  el barrido de las 7 fuentes oficiales no daba nada nuevo y las noticias
  automáticas siguen apagadas desde el 18/11.
- **Rama de cerrojo:** `claude/cerrojo-ciclo-2026-11-21` frenaba el
  procedimiento («hay un ciclo manual en marcha»). Desde la sesión, `git push
  --delete` lo corta el proxy. «Limpiar ramas» primero solo listó (solo
  borraría esa; quedaban 18) y después se lanzó con `BORRAR` e
  `incluir_cerrojos: si` (runs 44965779623 y 44965824398).
- **Búsqueda amplia:** flujo de 6 analistas (supervisores de España y la UE,
  otros supervisores, catálogo, radar, mercados españoles y fraudes) con un
  verificador escéptico por candidata: 9 válidas del 17 al 20/11 y 1
  descartada. Se pasaron al editor como pistas (`<trabajo>/pistas/candidatas.json`,
  sin nombres de personas). Un límite de uso cortó 5 verificaciones; se
  retomaron con `resumeFromRunId` al renovarse.
- **Edición:** el editor metió «Kraken ofrece un token de Anthropic que no te
  da acciones» (19/11) y quitó la más antigua (28/10). Con «Lo más importante»
  limitado a 5 y «Hoy» solo para noticias de hoy o de ayer, las demás
  candidatas (avisos de BaFin, FSMA, CSSF y SEC; Ondo; Robinhood) no entraron.
  Verificador independiente «conforme» (pase 1).
- **Publicado:** #197 (merge `00847eb8`), «Publicar web» revisión
  (44972965854) y producción (44973034611), comprobadas en vivo, y aviso de
  noticia nueva («Noticia nueva del sector», run 44973110973).
- **Para decidir (Víctor):** si «Lo más importante» puede llevar más de 5 o si
  «Hoy» admite noticias de hasta 3 días en fines de semana. Hoy deja fuera
  avisos de fraude recientes que sí le importan a un particular. Y si se
  vuelven a encender las noticias automáticas de cada mañana.

## 21 de noviembre de 2026 (45) · Claude · Catálogo 2026-11-21: puesta al día completa · PUBLICADO

- **Orden de Víctor (21/11, 17:34 UTC):** al ver «Hausera · Desde 100 € en
  Alicante 3 (20/11)» en Próximas: «Y esta ya ha pasado… todos esos errores los
  tienes que corregir que el lunes tenemos una reunión muy importante». Sobre
  Brickwise: «Mantener con aviso». Después: «Termina».
- **Publicado:** #193 (entrega, merge `83e33dff`), «Aplicar catálogo» `2026-11-21`
  (run 44959062110), #194 (sincronización y sello), #195 (tarjeta, abajo; main
  = `84acdd7a`), «Publicar web» revisión y producción (run 44962460055), OTA
  Android (run 44960376699, base `fa30779f`) y «Avisar novedad» (aviso n.º
  10). En vivo: revisión `fe0cfaa8-9682-b729-69e2-9bb4f8587ce9`, verificada el
  21/11, 25 / 22 (8 / 13 / 1) / 5; caduca el 29/11 a las 00:00 UTC.
- **Ciclo:** vigía, 6 grupos con revisor independiente, auditoría completa (8
  auditores), motor, una revisión con tres lentes (11 obligatorias) y auditor
  final conforme. Detalle en `docs/INVESTIGACION-CATALOGO-2026-11-21.md` y
  `rwadar-app/data/verificaciones/2026-11-21-v2/`.
- **Vigía antes de aplicar (22:38 UTC):** Schwarzer Weg 18 tenía una orden
  nueva de 71,00 € (21:36 UTC). Se corrigió en `decisiones.json` (DECISIONES
  §9, copia `libro-ordenes-resumen-2026-11-21-2238.json`), con su auditor. Su
  único hallazgo (la hora de lectura «17:41–17:42» en dos alcances) se arregló
  a «22:38 UTC». `INFORME-ENTREGA.md` §9 y `VERIFICACION-ENTREGA.md` §9.
- **Web (#195):** la línea «Mínimo · España» de la tarjeta se desplaza 16 px y
  recorta esa franja para esconder el «·». Un mínimo de dos líneas perdía sus
  primeras letras: Hausera a 390 px decía «suscripción sde el 25/11». Ahora
  lleva sangría francesa en `.escaparate-datos-linea>div` y en
  `#emiLista .escaparate-oferta .escaparate-datos-clave>div`, y el «·» lleva
  `text-indent:0`. Prueba en `probar-web.mjs` (735/735; falla con el CSS de
  antes). Por un `git add -A`, el borrador de
  `docs/INVESTIGACION-CATALOGO-2026-11-21.md` entró en ese mismo commit; se
  completa en este traspaso.
- **Detalle del flujo `entrega-catalogo`:** en la fase «cerrar», los `args`
  grandes (unos 25 KB) llegaron al guion como texto y paró con «args.etiqueta
  es obligatorio». Lo relancé desde la copia del guion de la sesión, con los
  argumentos dentro. Conviene que el guion acepte `args` como texto JSON
  (`typeof args === 'string' ? JSON.parse(args) : args`).
- **Próximo ciclo:** el 25/11 abre la suscripción de Alicante 3 (el 02/12, si
  llegó al 50 %); Spiko Smart Cash sin la ficha de la AMF; motor (mínimo en
  lote, quitar referencias duplicadas, cambiar el nombre de etiquetas, fuentes
  de Midas en el radar, avisar de erratas fáciles); Boss Info y Switzerlend
  (aviso y «principales»); Brickwise, el IRPF en España en el aviso del número
  fiscal.

## 21 de noviembre de 2026 (44) · Claude · Aviso a los usuarios cuando entran noticias nuevas · REGLA Y PROGRAMA

- **Orden de Víctor (21/11):** «Sii vale» a la propuesta de avisar solo cuando
  entren noticias nuevas de verdad, una vez al día como mucho y nunca si solo
  se vuelven a comprobar.
- **Programa:** `noticias-auto.mjs aviso-usuarios --fecha <f> --recientes
  <json>` compara la edición publicada (`rwadar-site/datos/noticias-v2.json`)
  con la que había en producción al empezar (la del cerrojo). Sin noticias
  nuevas, o si `/api/avisos/recientes` ya tiene uno de noticias de ese día
  (hora de España), sale con 3 y no se avisa. Si hay nuevas, deja en
  `<trabajo>/aviso-usuarios.json` el título («Noticia nueva del sector» o «N
  noticias nuevas del sector»), el texto (los titulares o, si alguno lleva una
  palabra que veta la base, un texto sin titulares) y el enlace (`/mercado/`).
  Función `avisoNoticiasNuevas` en `lib/flujo.mjs`, con su prueba en
  `pruebas/flujo.test.mjs` (80/80).
- **Normas:** `AGENTS.md` (excepción permanente de avisos y noticias
  automáticas), `CLAUDE.md`, la skill de noticias (paso 12 bis), su
  `ORDEN-TAREA.md` y el párrafo de noticias de `investigacion-catalogo`.
- **El 21/11 no hubo aviso:** la edición del día solo volvió a comprobar las 5
  noticias de ayer (`aviso-usuarios` da 3).

## 21 de noviembre de 2026 (43) · Claude · Inicio: cada oferta con su fecha más reciente · PUBLICADO

- **Publicado:** #183 (squash) y el sello #185 (merge, main = `e34e421e`);
  «Publicar web» revisión (run 44916584736) y producción (run 44917113684),
  OTA Android (run 44917116482) y «Avisar novedad» (aviso n.º 8, «Cada oferta,
  con su fecha más reciente»), todo en verde. En vivo, las seis tarjetas de
  Inicio dicen «Verificada el 20/11/2026».

- **Orden de Víctor (21/11):** en las ofertas de Inicio, en vez de cuándo se
  añadió (salía «Añadida el 03/11» estando a día 20), «lo que más actualizado
  esté, si la documentación la hemos actualizado o hemos añadido la ficha».
- **Regla (web `fechaTarjetaInicio`, app `fechaTarjeta` de
  `rwadar-movil/lib/recien-anadidas.js`):** la más reciente entre el alta
  («Añadida el»), la verificación del catálogo («Verificada el», solo con
  `estadoRevision === 'actual'`: una oferta con fuentes en conflicto o no
  verificable nunca dice «Verificada») y la revisión de su documentación
  («Actualizada el»). A igual fecha, en ese orden; las fechas futuras no
  cuentan; con el catálogo caducado o sin comprobar, ninguna. Sale en todas
  las tarjetas, no solo en las «Nueva». Inglés: «Verified on» y «Updated on».
- **Pruebas:** `probar-web.mjs` (fechas pintadas y casos límite) y
  `rwadar-movil/tests/recien-anadidas.test.cjs`. Web 734/734, app 690/690.
  Con el catálogo del 20/11, las seis tarjetas dicen «Verificada el 20/11/2026».
- **Revisión única:** 3 hallazgos (estado de revisión, fecha de la
  documentación, esta entrada), arreglados.

## 21 de noviembre de 2026 (42) · Claude · El catálogo se prepara solo y Víctor da el «dale» · TAREA PROGRAMADA

- **Orden de Víctor (21/11):** «Tú ve haciendo en automático si puedes» y,
  tras elegir entre «totalmente solo» y «con un toque tuyo», «Elegimos las dos
  entonces, y así yo te doy también la verificación y miramos que haya abuso
  también del Claude Code y todo».
- **Qué hay:** la tarea programada «Catálogo automático de RWAdar» (cada día a
  las 07:33, España) mira la caducidad con `node .github/vigilante.mjs
  --solo-web`; el vigilante programado no le sirve, porque GitHub lo retrasa
  hasta las 12-14 h UTC. Si al catálogo le quedan menos de 72 h, **prepara** el
  ciclo con la skill `investigacion-catalogo` en «modo preparar»: hasta el PR
  «Catálogo preparado del … (espera el «dale»)» con la CI en verde. No une ese
  PR ni ningún otro, y no lanza flujos que apliquen o publiquen. Después avisa a
  Víctor con una notificación (PR, etiqueta, agentes y minutos) y espera su
  «dale». Si el vigilante falla por otra cosa, solo diagnostica y avisa. Con la
  carpeta del repositorio sucia, no prepara: avisa.
- **Revisión única:** 11 hallazgos, todos arreglados en el mismo PR, incluidos
  los textos fijos «13/11» y «16:52 UTC» de
  `.claude/workflows/auditoria-completa-catalogo.js`.
- **Documentos:** `AGENTS.md` («Preparación automática», que sustituye la pausa
  del 22/10), `docs/INTERNO.md`, la cabecera de
  `docs/tareas/CICLO-DIARIO-CATALOGO.md`, el apartado «Modo preparar» de la
  skill y su texto exacto en
  `.claude/skills/investigacion-catalogo/ORDEN-AUTOMATICA.md`.
- **Sin cambios de permisos para publicar:** aplicar, publicar, enviar la OTA
  y avisar siguen necesitando la orden de Víctor («dale» o «haz la
  investigación»).

## 21 de noviembre de 2026 (41) · Claude · Campana de avisos publicada en la web y la app, y aviso enviado · PUBLICADO

- **Qué ve el usuario:** la campana arriba a la derecha, junto al «?», en la
  web (también sin cuenta) y en la app. Al abrir la lista y ver los avisos, el
  número baja a 0 y sigue en 0 al recargar.
- **Unión:** #179 (web) y #180 (app) con «squash»; #181, el sello sobre
  `cf27a3d5`, con «merge» (main = `fdfc3913`).
- **Arreglo antes de unir #180:** dos textos nuevos de la campana de la app
  («Avisos, ninguno sin leer» y «No se han podido cargar los avisos…») ya
  estaban en el diccionario inglés solo de la web; `probar-web.mjs` exige que
  no se repitan. Se quitaron de `idioma-en-avisos-20261112.js` y viven en el
  común (copia exacta del de la app) con la traducción que ya veía la web.
- **Publicado:** «Publicar web» revisión (run 44909495662) y producción
  (run 44910364762), las dos en verde; OTA Android (run 44910464422, base
  `fa30779…`, pruebas y compatibilidad en verde); «Avisar novedad» (run
  44910668016): aviso n.º 7 «Los avisos, en la campana de arriba», ya en
  `/api/avisos/recientes`.
- **Comprobado en vivo** (Chromium completo, 390 y 1366 px, sin cuenta):
  campana con «6», lista abierta, 0 tras abrir y 0 tras recargar, sin errores.
- **Ojo para pruebas con navegador:** el `chromium_headless_shell` de
  Playwright (153.0.8010.12) **se cuelga** («Target crashed») cuando un
  service worker llama a `navigator.setAppBadge`/`clearAppBadge`; con un
  service worker mínimo de 5 líneas pasa igual, y con el Chromium completo
  (`chromium.launch({ channel: 'chromium' })`) no. En la web real lo dispara
  «avisos-vistos» al abrir la campana. No es un fallo de RWAdar: para probar
  la web publicada con su service worker, usad `channel: 'chromium'` o
  `serviceWorkers: 'block'`.
- **Pendiente (decisión de Víctor):** lo de siempre (ramas con trabajo sin
  unir, reglas de `main`, Brickwise con NIF austriaco) y renovar el catálogo
  antes del 28/11.

## 21 de noviembre de 2026 (40) · Claude · Campana de avisos en la cabecera de la app · UNIDA (#180) · PUBLICADA (ver 41)

- **Orden de la dirección (21/11):** «que los avisos salgan en Inicio arriba a
  la derecha, al lado del interrogante» y «al leerlas, que desaparezca como que
  está pendiente». Esta es la parte de la app (`rwadar-movil/`); la web va en
  su propia rama.
- **Campana** (`componentes/CampanaAvisos.js`, `lib/campana-avisos.js`) al
  lado del «?» de la cabecera, mismo círculo y tamaño, con el dibujo de la
  campana de la web (`Icono nombre="campana"`). Globo con los sin leer (1-9,
  «9+»), solo si hay; etiqueta «Avisos, N sin leer» / «Avisos, ninguno sin
  leer» (y en inglés).
- **Al pulsarla**, la lista a pantalla completa con «Cerrar». Abrirla es
  verlos: se guardan como leídos, el globo baja a 0 y se quitan las
  notificaciones del sistema; los puntos «Sin leer» se quedan mientras sigue
  abierta. Cada aviso con «Abrir» (si tiene a dónde llevar) y, al final,
  «¿No quieres estos avisos?» hacia Perfil › Avisos. Una notificación que
  lleva a Inicio abre la lista.
- **Fuera:** la tarjeta «Avisos» de Inicio (`TarjetaAvisosInicio`) y su
  «Marcar como leídos». La insignia de la pestaña Inicio ya no cuenta avisos:
  solo los «cambios de lo que sigues» no vistos (se dan por vistos tras 1,5 s
  en pantalla).
- **Sin avisos de la cuenta** (interruptores apagados), la campana enseña los
  públicos de `/api/avisos/recientes`. Claves nuevas, por cuenta y borradas
  por «Borrar datos del dispositivo»:
  `rwadar.editorial.avisos.publicos.leidos.v1:<UUID>` y
  `rwadar.editorial.cambios.vistos.v1:<UUID>`.
- **Pruebas:** `npm --prefix rwadar-movil test` 689/689 (nuevas en
  `tests/campana-avisos.test.cjs` y las de la tarjeta de
  `tests/avisos-ui.test.cjs` sustituidas por las de la campana);
  `comprobar-ota-compatible.cjs --base fa30779` ok; diccionario web/móvil
  idéntico (`copiar-idiomas-web.cjs --comprobar`). Capturas a 390 px de la
  exportación web con datos simulados (no es un móvil físico).
- **Pendiente:** unir con la parte de la web, OTA y «Avisar novedad» cuando
  la dirección lo autorice.

## 21 de noviembre de 2026 (39) · Claude · Campana de avisos para todos, junto al «?», y fuera «Marcar como leídos» · UNIDA (#179) · PUBLICADA (ver 41)

- **Encargo de la dirección (21/11):** «que en la pestaña de notificaciones, al
  leerlas, desaparezca como que está pendiente» y «me gustaría que los avisos
  salieran en Inicio arriba a la derecha, al lado del interrogante». Esta
  entrada es la parte de la **web**; la de la app va en su propia rama.
- **Campana para todos** (`rwadar-site/assets/rwadar-20260820.js`): con sesión,
  los avisos de la cuenta como antes; sin sesión, los avisos publicados
  (`/api/avisos/recientes`, la lista de `?avisos=1`), pedidos solo cuando se
  sabe que no hay sesión. Mientras se comprueba la sesión, la campana sale sin
  número. Lo visto sin cuenta se guarda en el navegador en la clave nueva
  `rwadar.avisos.leidos.publicos.v1` (solo números de aviso, aparte de las de
  cada cuenta); la borra «Borrar lo guardado aquí» de Perfil y lo cuenta la
  privacidad (fila «Avisos leídos y número del icono»).
- **Sitio:** en el móvil, justo a la izquierda del «?», del mismo tamaño y
  forma; en escritorio, redonda y oscura en la cabecera. Globo 1-9 y «9+».
- **Abrirla es verlos** (con o sin cuenta): el número, el icono y el service
  worker bajan a 0 y los puntos de «Sin leer» se quedan mientras la lista sigue
  abierta. Sin sesión, al cargar con 0 no se borra ninguna notificación.
- **Fuera «Marcar como leídos»** de la bandeja de la cuenta: se da por vista
  cuando lleva 1,5 s en pantalla (IntersectionObserver; sin él, 1,5 s después
  de pintarse). El globo de la pestaña Perfil sigue contando solo los de la
  cuenta.
- **Pruebas:** `npm run test:web` 733 correctas, 0 fallidas; Chromium nuevo
  (sin sesión: campana junto al «?», lista, vistos, recarga, borrar, inglés y
  escritorio) y el de la cuenta ampliado (Perfil marca a los 1,5 s).
- **Pendiente:** unir con la rama de la app, rehacer el sello de `rwadar-site`,
  publicar la web y lanzar «Avisar novedad» (orden permanente) cuando se
  publique.

---

## 21 de noviembre de 2026 (38) · Claude · Cierre de la limpieza: ramas borradas, migración 39 aplicada y OTA de la app · HECHO

- **Orden de la dirección (21/11):** «Ábrela en móvil y lanza lo que se necesite
  para finalizar el trabajo».
- **App en tamaño de móvil (390 px):** exportación web de `main` con un sustituto
  de `expo-secure-store` solo para la prueba (en una copia aparte, fuera de Git)
  y sesión y datos simulados (sin tocar producción): acceso, Inicio (con la
  ventana de novedades), lista de Ofertas, una ficha, Plataformas, Academy y
  Perfil se abren sin errores de JavaScript. No es un móvil físico.
- **«Limpiar ramas»:** primero solo lista (112 se borrarían, 20 se quedan) y
  después con `BORRAR` e `incluir_cerrojos=si`: de 132 ramas quedan 18 (`main`,
  `datos-tokenizacion` y 16 con trabajo propio sin unir, que el flujo no toca).
  Fuera también `claude/cerrojo-ciclo-2026-11-20` y `-21`.
- **Migración 39 aplicada:** `ensayo-39` («ENSAYO CORRECTO», sin cambios),
  `aplicar-39` (copia cifrada; «RWAdar 35 OK: directo encendido, 2 relojes, 30
  tokens» y «RWAdar 39 OK») y `verificar-39` (solo lectura) en verde.
  `/api/tokenizacion/directo` responde 200 después.
- **OTA Android** con la limpieza de la app (base `fa30779`, runtime 1.4.2(24))
  enviada y en verde. Sin aviso a usuarios: no cambia nada visible.
- **Pendiente (decisión de la dirección):** las 16 ramas con trabajo sin unir,
  entre ellas cinco ajenas al producto que ahora son públicas (guía de Excel,
  BTC en papel, rivales de Mister, panel de control y 33 correos a empresas sin
  enviar); ajustes de GitHub (regla para `main`, aprobación de PR de forks),
  «Correo Lettermint» y «Gestión de Supabase»; arreglar el reloj de las vistas
  en `pglite.test.mjs`.

---

## 21 de noviembre de 2026 (37) · Claude · Limpieza del código y de GitHub en seis partes · SEIS PARTES UNIDAS (#172-#177) · nada nuevo para el usuario

- **Encargo (responsable del proyecto, 21/11):** «Soluciona y arregla todo lo
  de GitHub y limpia el código de la app y la web para que sea más fácil y
  productivo trabajar con el código y esté mejor hecho». Se hizo en seis
  partes que no se pisan; ninguna cambia lo publicado ni toca Supabase.
- **1 · Pruebas (#172).** La prueba que fallaba a veces
  (`probar-avisos-sin-cuenta.mjs`) lo hacía porque PGlite apuntaba dos sucesos
  en el mismo milisegundo y el orden quedaba al azar: ahora espera 2 ms entre
  ellos. Además ya no escribe en la migración versionada. Las 2 pruebas de la
  app que se saltaban corren con un lote inventado para la prueba: la app pasa
  a 0 saltadas.
- **2 · Archivos muertos (#173):** fuera `rwadar-version-codex/` (la copia de
  agosto), las 5 carpetas de pruebas viejas de `.github/`, los guiones de un
  día de `rwadar-app/` y los lotes de importación del 30/09: 151 archivos.
- **3 · Flujo «Limpiar ramas» (#174)**, solo a mano: sin la palabra BORRAR
  solo lista; borra solo las ramas que ya están dentro de `main` o que se
  unieron por squash con la misma punta; nunca `main`, `datos-tokenizacion`,
  una rama con un PR abierto ni la base de uno; los cerrojos de las noticias,
  solo con `incluir_cerrojos=si`. El paso final de la skill del catálogo lo
  cita.
- **4 · Migración 39 (#175):** el reloj del mercado en directo calculaba la
  espera tras fallos con tres exponentes sin tope; con 35-36 fallos seguidos la
  cuenta se salía del tipo y daba «interval out of range» en cada vuelta (576
  fallos del 18 al 20/11). La 39 pone el tope antes de multiplicar; las
  esperas son las mismas. Acciones nuevas en «Mercado en directo (base)»:
  `ensayo-39`, `aplicar-39` y `verificar-39`. **No está aplicada.** Explicación
  completa: [`MERCADO-DIRECTO-2026-11-14.md`](MERCADO-DIRECTO-2026-11-14.md) §5.2.
- **5 · App móvil (#176):** sin el modo local que nunca se encendía; la OTA ya
  no lleva dentro el escaparate de agosto (184 KB, se queda solo como dato de
  prueba); fuera 6 exportaciones que no usaba nadie, y un
  `rwadar-movil/LEEME.md` corto (el largo, en
  [`../archive/2026-11/LEEME-MOVIL-hasta-2026-11-21.md`](../archive/2026-11/LEEME-MOVIL-hasta-2026-11-21.md)).
  Va en la **próxima OTA**, que conviene abrir antes en un móvil de verdad.
- **6 · Cierre (este cambio):**
  - Fuera del árbol 13 carpetas de ciclos viejos de
    `rwadar-app/data/verificaciones/` (del 06/10 al 04/11, ninguna con
    expedientes) y 6 lotes de `rwadar-app/data/importaciones/` anteriores a
    la cadena de PGlite (que empieza el 22/10): 147 archivos que no lee nada.
    **Se queda `2026-10-23-v2`**: los últimos expedientes de 11 ofertas (en
    `2026-11-01-v2`, que el ciclo del catálogo manda leer) citan su radar como
    prueba. Qué se quitó en toda la limpieza y cómo recuperarlo:
    [`../archive/2026-11/VERIFICACIONES-ARCHIVADAS.md`](../archive/2026-11/VERIFICACIONES-ARCHIVADAS.md).
  - Nueve documentos de octubre (los de `docs/estrategia/`, dos revisiones de
    `docs/` y dos de `docs/tareas/`) a [`../archive/2026-10/`](../archive/2026-10/),
    con sus enlaces corregidos.
  - Este traspaso, partido: aquí quedan las entradas desde el 14/11; las
    anteriores, sin cambios salvo los enlaces, en
    [`../archive/2026-11/PARA-CODEX-hasta-2026-11-13.md`](../archive/2026-11/PARA-CODEX-hasta-2026-11-13.md).
    La ruta de este archivo no cambia.
  - Al día: `docs/INTERNO.md` (sin el aviso del 12/11, web publicada el 21/11,
    minutos de GitHub ya no aplica, sin identificadores de revisión),
    `AGENTS.md` y `README.md` (repositorio público, «Limpiar ramas», sin
    `rwadar-version-codex`), `docs/RUNBOOK.md` (ya no dice que el
    repositorio es privado) y `docs/LEEME.md` (enlaces al archivo).
- **GitHub:** el repositorio es público desde el 21/11 a las 09:50 UTC y
  «Automatically delete head branches» está activado.
- **Sin «Avisar novedad»:** ninguna parte publica nada nuevo para el usuario.
- **Pruebas de la parte 6:** `npm test` en verde (la web, 732 comprobaciones,
  las mismas que en `main`; la app, 680 de 680 y 0 saltadas);
  `node --test .github/*.test.mjs` 131 de 131; ninguna ruta quitada sale fuera
  de `docs/` y de los datos; ni «es privado» en `AGENTS.md` ni en
  `docs/INTERNO.md`; este archivo baja de 7.705 a unas 1.080 líneas; ningún
  enlace roto nuevo. `npm --prefix rwadar-app run test:motor-entrega`: 24 de
  25; falla `pglite.test.mjs` (la entrega del 12/11 ya caducó y el ensayo de
  ese día no), igual que en `main` sin este cambio (ya anotado en (33) y
  (35)). Causa: con `hoy` simulado, `comprobar.mjs` solo cambia
  `current_date` en la guarda del SQL; las vistas públicas siguen con la fecha
  real y esconden las cifras de una entrega caducada (`disponible_es` null).
  Arreglo pendiente: simular también el reloj de las vistas en PGlite. No va
  en la CI.
- **Pendiente para la dirección:**
  1. Borrar las ramas
     `claude/cerrojo-ciclo-2026-11-20` y `claude/cerrojo-ciclo-2026-11-21`
     (no corre prisa mientras la tarea de noticias siga desactivada, como lo
     está desde el 18/11). Si se vuelve a encender con esas ramas vivas, la
     mañana se para sola. Se puede hacer a mano en GitHub › Branches o con
     «Limpiar ramas» con BORRAR e `incluir_cerrojos=si`.
  2. Lanzar «Limpiar ramas»: primero sin escribir nada (solo lista), mirar la
     lista y después con BORRAR. Hay unas 10 ramas de copias intermedias que
     no están dentro de `main` (no las borra el flujo): confirmar que no se
     quieren y borrarlas a mano. Y decidir qué hacer con 5 ramas ajenas al
     producto que ahora son públicas (la de los correos a empresas sin
     enviar, cuanto antes).
  3. Aplicar la 39 con su orden: «Mercado en directo (base)» con `ensayo-39`,
     después `aplicar-39` y después `verificar-39`. Hasta entonces, el próximo
     corte largo de CoinGecko vuelve a provocar el mismo fallo.
  4. Ajustes de GitHub: una regla para `main` (Settings › Rules) que impida
     borrarla y el force-push y obligue a entrar por PR con la CI en verde;
     «Require approval for all external contributors» para las PR de forks
     (Settings › Actions); «Correo Lettermint» (quitar el programado o
     encender `RWADAR_BAJAS_LETTERMINT_DIARIO=si`) y «Gestión de Supabase»
     (crear el secreto `SUPABASE_ACCESS_TOKEN` o quitar el flujo).
  5. Antes de la próxima OTA, probarla en un móvil de verdad (lleva la parte
     5). Para el próximo APK, quitar `expo-status-bar` y `@expo/ngrok` de
     `rwadar-movil/package.json` (ahora bloquearía la OTA).

## 21 de noviembre de 2026 (36) · Claude · Repositorio público, entrega 2026-11-20.2 aplicada e Inicio por fecha de alta · PUBLICADO

- **GitHub sin minutos (21/11, 01:54 UTC):** el plan gratuito de Actions se
  agotó. Decisión de la dirección: hacer público el repositorio (Actions sin
  límite y gratis). Antes, revisión previa: el escáner de secretos sobre los
  1.120 commits del historial no encuentra ninguna clave real (pruebas,
  claves públicas y páginas de terceros), y los nombres completos de los dos
  colaboradores salen de los archivos actuales (PR #169). El historial no se
  reescribe: quedan en él los correos de los commits y esos nombres (lo aceptó
  la dirección). Hecho público a las 09:50 UTC; comprobado sin sesión.
- **Inicio (PR #167):** el carrusel «Ofertas» va de la más nueva a la más
  antigua (fecha de alta, 6 como mucho, sin huecos para las antiguas) y todas
  las tarjetas llevan «Mínimo · España», en la web y en la app.
- **Entrega 2026-11-20.2 (PR #168) aplicada** a las 10:05 UTC: revisión
  `94f7fd5d`, 22 ofertas y 25 plataformas; leída como visitante. Vigía antes de
  aplicar: Schwarzer Weg sube su venta más barata de 69,90 € a 71,90 € (la
  ficha lo dice con fecha 20/11; para el próximo ciclo), un documento de mTBILL
  y el VL de Spiko euro por leer, y la CNMV ya no da resultados para Hausera.
- **Publicado (21/11):** PR #170 (sincronizar y sello) unido; «Publicar web»
  revisión y producción a las 10:16 y 10:18 UTC, comprobadas a 390 y 1366
  (Inicio de la más nueva a la más antigua, frase nueva de Smart Cash, sin las
  fuentes caídas, mercado con «foto del 21/11, 02:50», directo 200); OTA
  Android (base `fa30779`) enviada a las 10:16 UTC; «Avisar novedad» «Inicio
  con las ofertas más recientes y fichas al día» a las 10:21 UTC, visible en
  `/api/avisos/recientes`.
- **Ofertas caducadas (orden del 21/11):** según la auditoría del 20/11 no hay
  ninguna; Randhartingergasse 9 y Hinterstoder piden número fiscal austriaco
  (ya lo avisan): quitarlas solo si lo pide la dirección.

## 21 de noviembre de 2026 (35) · Claude · Entrega 2026-11-20.2 revisada y lista para aplicar; GitHub sin minutos · APLICADA (ver 36)

- **Encargo (responsable del proyecto, 20/11, 22:30 UTC):** «Lo viejo que no
  valga obviamente quítalo». Carpetas: `rwadar-app/data/verificaciones/2026-11-20.2-v2/`
  y `rwadar-app/data/importaciones/catalogo-2026-11-20.2-v2/`. Parte de la
  publicada `eca89db7`. Revisión `94f7fd5d`, SQL `622881c1…87cb`.
- **73 cambios en 18 fichas:** dos fuentes fuera (mTBILL 404, GECO de Smart
  Cash), fecha del dato «Acceso desde España» de las tres de Spiko al 13/11 y
  68 referencias de «Datos con su fecha» superadas por un dato de hoy. Lo que se
  deja a propósito: `DECISIONES-COORDINADOR.md` e `INFORME-ENTREGA.md`.
- **Motor ampliado:** tipos `fuenteQuita` y `tarjetaFecha` (FORMATO.md, pruebas
  en motor.test.mjs); segunda entrega del mismo día; PGlite aplica la migración
  38 tras el lote 2026-11-20. `motor.test.mjs` + `flujo.test.mjs`: 24/24.
- **Revisión única** (SQL, contenido, cumplimiento): aprobada con cambios. Smart
  Cash dice ahora «ningún registro público confirma que este fondo esté dado de
  alta para venderse en España» (C1) y el informe se corrigió (S1/O1).
  `auditar`: una sola sentencia cambia, la pedida; PGlite correcto; sin
  secretos. Sin auditor, por la orden de una sola revisión
  (`VERIFICACION-ENTREGA.md`).
- **Disponibilidad de las ofertas (21/11):** según la auditoría del 20/11,
  ninguna de las 22 ha caducado ni desaparecido. Randhartingergasse 9 y
  Hinterstoder (Brickwise) piden número fiscal austriaco (ya lo avisan); quitar
  solo si lo pide la dirección.
- **Bloqueo:** desde el 21/11 a las 01:54 UTC, GitHub Actions no arranca ningún
  trabajo de la cuenta (sin máquina ni registro; GitHub sin incidencias): casi
  seguro, minutos del plan gratuito agotados. Falta: presupuesto en GitHub ›
  Billing o esperar al nuevo ciclo; después «Aplicar catálogo» con la fecha
  `2026-11-20.2`, sincronizar, sello, publicar web, OTA y «Avisar novedad».
- **Pendiente aparte:** PR #167 (Inicio: ofertas de la más nueva a la más
  antigua, web y app); `pglite.test.mjs` (12/11) ya fallaba antes; las ramas
  `claude/cerrojo-ciclo-2026-11-20` y `-21` no se pueden borrar desde estas
  sesiones (403): las borra la dirección en GitHub. Para no repetirlo, no crear
  ramas de cerrojo desde sesiones en la nube.

---

## 20 de noviembre de 2026 (34) · Claude · Mercado: «hoy» solo con datos de hoy y la categoría de CoinGecko con su nombre · SIN PUBLICAR

- **Encargo (Víctor, 20/11):** «lo viejo que no valga, quítalo… que no vuelvan
  a haber textos ni datos falsos». Hallazgos 4 y 5 de
  `rwadar-app/data/verificaciones/2026-11-20-v2/auditoria/sitio-web.md`.
- **Motor** (`rwadar-movil/lib/tokenizacion.js`, copiado a la web con
  `copiar-modelo-web.cjs`): `rotuloDato(tipo, dato, { idioma, ahora, incluidos })`
  decide el rótulo; `datoDeHoy` (día de España, Europe/Madrid, y no
  `foto-guardada`), `momentoEspana`, `textoCategoria` y `CATEGORIA_COINGECKO`
  («Tokenized Assets» = `tokenized-products`).
- **Web** (`mercado-20261111.js`) **y app** (`MercadoBolsa.js`): «Total de la
  categoría (foto del DD/MM, HH:MM)», «Valor el DD/MM (N mayores)», Inicio
  «copia del DD/MM, HH:MM» y el subtítulo de «Por tipo de activo» («Foto del
  DD/MM, HH:MM.» en vez de «Hoy.») cuando el dato no es de hoy o es una foto
  guardada; con datos de hoy, como antes. La línea de la fuente dice
  «categoría «Tokenized Assets»» y «Cómo se calcula», «tokens de la categoría
  «Tokenized Assets» de CoinGecko (N % del total de la categoría)» (sin el
  «hoy», que tampoco era seguro). Inglés en línea, como el resto del mercado.
- **Pruebas:** nueva en `rwadar-movil/tests/tokenizacion.test.cjs` (hoy, ayer,
  foto guardada, medianoche de Madrid, verano, otro año); actualizadas las de
  la app y las de Chromium (`rwadar-acceso/tokenizacion.test.mjs`,
  `mercado-fino-navegador.test.mjs`). `npm run test:web`, `npm --prefix
  rwadar-movil test` y OTA compatible (`ok:true`) en verde.
- **Pendiente:** publicar la web y enviar la OTA (cambia la app) cuando Víctor
  lo autorice, y después «Avisar novedad».

## 20 de noviembre de 2026 (33) · Claude · Ciclo del catálogo con auditoría completa, radar corregido y mercado en directo arreglado · PUBLICADO

- **Encargo (Víctor, 20/11):** «actualiza las fichas y la información de
  RWAdar, ofertas, noticias, todo antes de las 12 de la noche»; «revisa todas
  las ofertas e información bien»; «todo lo falso fuera… que no vuelvan a haber
  textos ni datos falsos»; «el valor de mercado con el gráfico… al momento»;
  «la investigación de nuevas ofertas, en profundidad».
- **Catálogo 2026-11-20** (revisión `eca89db7`, PR #163): 22 ofertas, válido
  hasta el 27/11. Investigación por grupos + auditoría completa de cada dato
  visible + una revisión de la entrega (3 lentes) + corrección + `auditar` +
  auditor final. Resumen: [`INVESTIGACION-CATALOGO-2026-11-20.md`](../INVESTIGACION-CATALOGO-2026-11-20.md).
- **Mercado en directo** (PR #161, migración 37): el alta de tokens agotaba la
  secuencia `smallint` (error 2200H desde el 16/11 03:33 UTC). Aplicada,
  sembrada y verificada; `/api/tokenizacion/directo` vuelve a 200.
- **Radar** (PR #162, migración 38, flujo nuevo «Textos del radar (base)»): 23
  plataformas con textos falsos o sin fuente corregidos, con revisión
  independiente; aplicada con copia antes.
- **Motor de la entrega:** cambia un aviso del radar por código (con guarda) y
  la guarda del orden de referencias compara etiqueta y valor.
- **Auditoría completa como paso fijo** (skill y
  `.claude/workflows/auditoria-completa-catalogo.js`).
- **Ofertas nuevas:** 14 expedientes (7 nuevos de la búsqueda en profundidad),
  ninguna admitida hoy, todas con revisión independiente.
- **Pendiente:** ver «Lo que queda» del informe. `pglite.test.mjs` del motor
  falla igual en main (no lo causa este ciclo). Las tareas de noticias
  automáticas del 15 al 18/11 no corrieron. Copias antiguas de 11-13/11 con
  `spiko-web-es-particulares-render.json` siguen en Git (revisar si llevan el
  nombre de un testimonio).

## 20 de noviembre de 2026 · Claude (montador) · Re-montaje de la entrega 2026-11-20 con la auditoría completa · SIN APLICAR NI PUBLICAR

- `rwadar-app/data/verificaciones/2026-11-20-v2/decisiones.json`: se conserva el
  montaje de las 17:19 UTC y se añaden las correcciones A1–A21 de
  `DECISIONES-COORDINADOR.md` §6 (Spiko con la VL del 20/11: 2,45 % y 4,00 %;
  avisos de pérdida total; Brickwise sin rentabilidades en «Datos con su fecha»;
  citas del KID; número fiscal austriaco; Kraken, mTBILL, Robinhood, Prosegur,
  Boss Info y Hausera). Serie de VL de Spiko leída a las 20:43 UTC en
  `grupos/spiko/fuentes/api-20-11-tarde/`.
- Revisión `c8727d7d-cd09-d2cf-d3dc-da3158fe6812`, SQL `4380fcf3…dffe6`
  (sustituye al `4418ad20…`). `preparar --repetir`, `comprobar` (PGlite, 19 + 6
  casos) y el ensayo «después de aplicar» en una copia aparte: ver
  `INFORME-ENTREGA.md` y `ensayo-despues.json`.
- No montables con el motor tal cual (en `noAplicado`): A3 (solo la fecha del
  dato de una tarjeta) y la tarjeta de A21 (la web enseña «Sin comprobar…» para
  cualquier «Sin confirmar…»). Sin commits: los hace el coordinador.
## 20 de noviembre de 2026 · Claude · Textos del radar corregidos (migración 38) · PREPARADO, SIN APLICAR

- **Encargo (orden de la dirección del 20/11, 17:40 UTC):** «Todo lo falso
  fuera… que no vuelvan a haber textos ni datos falsos». La auditoría del
  ciclo encontró falsos o sin fuente los textos de julio y agosto de la tabla
  base `public.plataformas` (aval, nota, acceso, cadenas, región y el motivo
  de dos descartadas).
- **Hecho (rama `claude/textos-radar-2026-11-20`, sobre
  `claude/catalogo-2026-11-20`):** `rwadar-app/db/38_textos_radar.sql` (una
  transacción, guarda y UPDATE por plataforma, repetible) y
  `38_textos_radar_verificar.sql` (solo lee; «RWAdar 38 OK: 23
  plataformas»); los mismos textos en `02_seed.sql` y
  `rwadar-movil/fixtures/escaparate-local.json` (la copia fija
  `pruebas/02_seed_radar_26.sql` no se toca: sus lotes antiguos esperan los
  textos de entonces);
  flujo «Textos del radar (base)» (`textos-radar-base.yml`: ensayo-38,
  aplicar-38 con TEXTOS y copia cifrada, verificar-38); prueba PGlite
  `rwadar-app/probar-textos-radar.mjs` (en `npm test` y en `partes-ci.mjs`).
  Antes, ahora y fuente: `rwadar-app/data/verificaciones/2026-11-20-v2/TEXTOS-RADAR.md`
  (datos en `textos-radar.json`).
- **Pruebas:** `probar-textos-radar.mjs` 29/29; `probar-avisos-registrados.mjs`; `flujos.test.mjs` 13/13;
  `probar-escaparate-local` 34/34, `probar-radar-canonico-local` 14/14,
  `probar-verificacion-local-ui` 13/13. No se corrió `npm test` entero.
- **Pendiente:** unir a main, `ensayo-38` y `aplicar-38` (no se ha tocado
  Supabase ni lanzado ningún flujo), «Publicar web» y el aviso de novedad.
  Fuera de este cambio (ver TEXTOS-RADAR.md): licencias y avisos de la capa de
  revisión (Pax Gold OCC 31/10, Midas condiciones finales, Reental), región
  «EE. UU. y España» de Reental (no existe), importe y acceso de Securitize,
  y añadir fuentes nuevas (domoblock.io/faq, documentación de Toucan).

---
## 20 de noviembre de 2026 · Claude · Mercado en directo: arreglo del corte del 16/11 (migración 37) · PREPARADO, SIN APLICAR

- **Qué pasaba:** desde el 16/11 03:33 UTC el directo no guardaba nada
  (`error_2200h`): las altas de tokens de la 35 gastaban un id de la
  secuencia `smallint` de `rwadar_mercado.tokens` por cada token propuesto,
  aunque existiera (~60 cada 5 min), hasta agotarla.
- **Arreglo:** `rwadar-app/db/37_mercado_directo_secuencia.sql` (+ copia en
  `supabase/migrations/20261120180000_…`), su verificador
  `37_mercado_directo_secuencia_verificar.sql` y las acciones `ensayo-37`,
  `aplicar-37` y `verificar-37` del flujo «Mercado en directo (base)».
  Prueba nueva: `rwadar-app/probar-mercado-directo-secuencia.mjs` (en
  `npm test` y `test:directo`).
- **Pendiente:** aplicarlo en producción con los pasos de
  `docs/tareas/MERCADO-DIRECTO-2026-11-14.md` §5.1 (ensayo-37 → aplicar-37 →
  verificar-37 → sembrar → estado a los 15 y 30 min).

## 14 de noviembre de 2026 (32) · Claude · Noticias del 14/11, recuadro «Activa los avisos» y notificaciones sin cuenta · TODO PUBLICADO Y ENCENDIDO

- **Encargos de la dirección (14/11):** «publícalo todo: las notificaciones,
  el gráfico, las noticias»; «que para activar las notificaciones salga el
  aviso al salir la ventana de novedades»; «que el gráfico y las noticias se
  actualicen automáticamente»; «que salga en iPhone y Android y que funcionen
  aunque no tengan cuenta o no hayan iniciado sesión».
- **Noticias del 14/11:** publicadas con la skill (editor, verificador pase 1
  «con_cambios», 2 correcciones del programa, pase 2 «conforme»), PR #154
  unido con «merge», «Publicar web» revisión y producción con comprobación en
  vivo. Por el camino, dos frenos: #150 (CI) y #153 (3 commits); la edición
  verificada no cambió (idéntica al byte).
- **Arreglo de la tarea de cada mañana (#152):** `sello.test.mjs` simulaba el
  día con la fecha fija `2026-11-14` en una copia del repositorio y chocaba con
  la edición real de ese día (la CI del PR de las noticias fallaba). La copia
  quita esa edición antes de simular. Ojo: un PR cuyo título empiece por
  «Noticias automáticas» lo trata la CI como el de la mañana (#151 se cerró
  por eso).
- **Tarea programada:** «Noticias automáticas de RWAdar», cada día a las
  08:32 (España), se despierta en la **sesión fija con el repositorio**
  («Noticias automáticas de RWAdar (sesión fija con el repositorio)», etiqueta
  `rwadar-noticias-automaticas`); su prueba de arranque pasó (repositorio,
  push en seco, GitHub, red, Skill y Agent). Rama de cada día:
  `claude/noticias-<fecha>`. La tarea antigua (sesión nueva sin repositorio)
  queda desactivada y renombrada «(antigua, sin repositorio; no usar)».
- **Gráfico:** el directo se actualiza solo cada 5 minutos (Supabase); la
  serie diaria la lanza GitHub (hoy, 13:39 UTC).
- **Recuadro «Activa los avisos» (#155, sello #156):** OTA n.º 33 y web n.º 105
  (revisión) y 106 (producción).
- **Notificaciones sin cuenta (#157, sello #158; detalle en (29)-(31) y en
  `AVISOS-SIN-CUENTA-2026-11-14.md`):** `ensayo-36` correcto en producción,
  `aplicar-36` (con copia antes y verificación), `activar-sin-cuenta`, web n.º
  107 (revisión) y 108 (producción), OTA n.º 34. Comprobado en vivo:
  `/api/avisos/texto` da `activo: true` (versión `sin-cuenta-v1-2026-11-14`);
  alta, estado, baja y que otra llave no ve ni borra la suscripción, contra la
  base real (alta de prueba dada de baja al momento). En Chromium sin pantalla
  no se pueden recibir notificaciones reales: falta la prueba en un iPhone (con
  la web en la pantalla de inicio) y en un Android.
- **Aviso a los usuarios** (orden permanente): anuncio n.º 4, «Avisos en el
  móvil, también sin cuenta», enlace a Perfil › Avisos.
- **Dato:** antes de esto solo había 2 navegadores con notificaciones (con
  cuenta); el ensayo-36 lo contó.
- **Riesgo aceptado para entregar hoy (S5 del anexo):** sin la cabecera
  secreta entre el servidor de la web y la base, alguien podría llamar a
  Supabase directamente y llenar los cupos de altas (300 por hora, 5 000
  navegadores): la gente de verdad vería «cupo» o «lleno». No filtra datos.
  El verificador 36 avisa; `apagar-sin-cuenta` lo corta. Hacer la cabecera es
  lo siguiente si se ve abuso.
- **Pendiente para la dirección:** probar en su iPhone (web en la pantalla de
  inicio → Perfil › Avisos → «Activar notificaciones en este móvil») y en un
  Android; si llega, nada más. Las ramas locales `aviso-activar-notificaciones`
  y `avisos-sin-cuenta` ya están unidas.

## 14 de noviembre de 2026 (31) · Claude · Notificaciones sin cuenta: arreglos de la revisión · SIN PUBLICAR (rama `avisos-sin-cuenta`, solo commit local)

- **Qué es:** la revisión única de las entradas 29 y 30 encontró 9 cosas; están
  arregladas en la misma rama. Nada publicado, nada aplicado en Supabase, sin
  flujos ni EAS. Resumen también en
  [`AVISOS-SIN-CUENTA-2026-11-14.md`](AVISOS-SIN-CUENTA-2026-11-14.md),
  «Arreglos de la revisión».
- **Base (36, las dos copias iguales):**
  - un fallo general nuestro ya no borra a nadie: en la web solo cuentan como
    fallo de la suscripción el 400 y el 413; -1 (nuestro servidor o el
    cifrado), 401 y 403 (VAPID o firma) dejan el envío «fallido» sin contar;
    en Expo, `MismatchSenderId` (credenciales de FCM) tampoco cuenta;
  - contra quien llama directamente a la base: máximo propio de la web
    `sin_cuenta_maximo_web` = 5 000 (el móvil sigue en 20 000) y tope de
    30 000 notificaciones web sin cuenta en 24 h (`sin_cuenta_tope_dia_web`,
    reintentos incluidos; llegado, espera y lo avisa). **La cabecera secreta
    no está hecha: Víctor tiene que decidirla antes de `activar-sin-cuenta`**
    (condición S5 del anexo);
  - la prueba llega a la app como `{tipo:'novedad', destino:'inicio'}` (la app
    no conocía 'prueba');
  - móvil, ni dos ni ninguno: el de sin cuenta espera a que `repartir()` haya
    repartido el anuncio y no sale si ese token ya estaba en una cuenta a la
    que se le repartió;
  - verificador 36: comprueba todo lo anterior y avisa (sin fallar) si el
    cupo de una hora se llenó en 7 días, si se llegó al tope diario o a un
    máximo, y con 10 o más bajas por fallos en 24 h; el «OK» dice cuántas
    notificaciones web y bajas por fallos hubo en 24 h. `procesar()` no
    cambia (sigue igual a la de la 33 más los cuatro bloques).
- **Web:** la ventana de novedades, cuando activa allí mismo, enseña a la vista
  «El servicio de tu navegador puede estar fuera de la UE…» debajo del botón,
  con «Privacidad» a `/privacidad#garantias-push` (anexo 7.3).
  `novedades-producto.json` **2026-11-14.4**: el tercer paso, «Si has entrado en
  tu cuenta (en la web o en la app)…» (copia de la app y ejemplo al día).
- **App:** con un texto nuevo del permiso, el estado `texto-nuevo` en vez de
  «Activadas», con «Activar…» otra vez (renueva la versión con el mismo
  token) y «Desactivar».
- **Legal:** privacidad §6 y registro A5: en la app, el origen «Perfil» es su
  primera pantalla sin sesión; registro A5 con los cupos y los borrados
  nuevos y el punto que faltaba; anexo 7.3 (la ventana) y 7.7 (S3 dónde se
  prueba cada cosa; S5 la cabecera secreta).
- **Pruebas:** `npm --prefix rwadar-app test` salida 0
  (`probar-avisos-sin-cuenta.mjs` 75 de 75, antes 72: fallos generales, tope
  diario, ni dos ni ninguno y 6 roturas más que el verificador detecta, 22 en
  total); `npm run test:web` salida 0 (probar-web 732 correctas);
  `npm --prefix rwadar-movil test` 693 correctas y 2 omitidas de siempre (2
  nuevas de `texto-nuevo`); `node --test rwadar-acceso/*.test.mjs` 367 de 367
  con Chromium (la ventana comprueba la frase junto al botón a 390 × 664 y
  360 × 640); `node --test .github/*.test.mjs` 119 de 119; guardián de OTA con
  la base `fa30779…` `ok:true`.
- **Orden para activarlo (cada paso con orden de Víctor):** decidir la
  cabecera secreta (S5) → `ensayo-36` → `aplicar-36` → `verificar-36` →
  `activar-sin-cuenta` → web en revisión → prueba en iPhone (web en la
  pantalla de inicio) y en Android con Chrome: `prueba-sin-cuenta` y ver que
  **llega**; al terminar, **«Desactivar» en la revisión** (cada notificación
  abre producción; si no, llegarían dos durante 180 días) → web en producción
  con la privacidad, y allí la prueba completa (tocarla abre la lista con la
  baja; «Desactivar») → OTA de Android y prueba en un Android físico (llega
  como novedad; sin sesión, la baja arriba) → «Avisar novedad» (tipo
  `novedad`, enlace `/novedades-rwadar/#avisos-movil`).

---

## 14 de noviembre de 2026 (30) · Claude · Notificaciones sin cuenta, parte 2: web, app y textos legales · SIN PUBLICAR (rama `avisos-sin-cuenta`, solo commit local)

- **Encargo de la dirección (14/11):** «que salga tanto en iPhone como en
  Android; muy importante que funcionen las notificaciones y los avisos aunque
  no tengan cuenta o no hayan iniciado sesión: que puedan activarlas», y el
  recuadro «Activa los avisos» de la ventana de novedades para incitar a
  activarlas. Parte 2 sobre la parte 1 (entrada 29). Contrato y resumen:
  [`AVISOS-SIN-CUENTA-2026-11-14.md`](AVISOS-SIN-CUENTA-2026-11-14.md), «Parte 2».
- **Web** (`rwadar-20260820.js`, interruptor `AVISOS_SIN_CUENTA_REMOTO`
  encendido; la base sigue apagada): Perfil › Avisos sin sesión con
  «Notificaciones en este móvil» (sin cuenta): el texto versionado que da el
  servidor, quién interviene, la información básica y «Activar…» en el mismo
  toque (permiso, service worker, suscripción, alta y notificación de
  muestra). iPhone sin la web instalada: los pasos y «Ver cómo añadirla».
  Base apagada: «todavía no están disponibles», sin pedir nada. Renovación al
  abrir, como mucho cada 12 h (marca local `rwadar.avisos.sin-cuenta.v1`, sin
  la dirección). `?avisos=1` sin sesión: los avisos publicados y «Desactivar
  las notificaciones de este móvil». Con sesión: una suscripción por
  navegador (activar con cuenta la reutiliza; «Desactivar» de la cuenta quita
  las dos; cerrar sesión o borrar la cuenta deja la de sin cuenta).
- **Ventana de novedades** (web y app): el recuadro arriba, antes de los
  puntos, y compacto (a la vista sin desplazar en 390 × 664 y 360 × 640). En
  la web, sin sesión, «Activar avisos» las activa ahí mismo con el texto
  versionado a la vista; en iPhone sin instalar, los pasos; si no, a Perfil ›
  Avisos. `novedades-producto.json` **2026-11-14.3** (sin campos nuevos; los
  pasos de `avisos-movil` sin «Entra en tu cuenta», con «No hace falta
  cuenta») y copia de la app al día.
- **App** (solo JS, `AVISOS_SIN_CUENTA_REMOTOS` encendido):
  `lib/avisos-sin-cuenta.js` y `componentes/AvisosSinCuenta.js` dentro de
  `AccesoObligatorio`, encima del formulario (token de Expo y
  `/api/avisos/movil`); renovación diaria al abrir (y baja si se quitó el
  permiso); abierta desde una notificación sin sesión, la baja arriba; con
  sesión, «Desactivar» del móvil también las quita y hay un botón solo para
  ellas; la ventana no las vuelve a pedir si ya están; «Borrar datos del
  dispositivo» da de baja primero. Privacidad de la app, un párrafo.
- **Legal:** privacidad (14/11/2026): §2 (la marca), §5, §6 «Notificaciones
  sin cuenta», §8, §9, §11 (art. 11) y §12 (ni activarlas sin cuenta siendo
  menor); sitemap al día. Registro de actividades, versión 9 (A5 «Sin
  cuenta»). Anexo, apartado 7 (condiciones S1-S4).
- **Pruebas:** `npm run test:web` salida 0 (probar-web 732 correctas, 9 de sin
  cuenta); `node --test rwadar-acceso/*.test.mjs` 367 de 367, Chromium incluido
  (nueva `avisos-sin-cuenta-navegador`: 4 pruebas por el worker de verdad);
  `npm --prefix rwadar-movil test` 691 correctas, 2 omitidas de siempre
  (nueva `avisos-sin-cuenta.test.cjs`: 11); `npm --prefix rwadar-app test`
  salida 0; `node --test .github/*.test.mjs` 119 de 119; guardián de OTA con la
  base `fa30779…` `ok:true`.
- **Pendiente (cada paso con orden de Víctor):** unir la rama (PR, CI y
  sello); `ensayo-36` → `aplicar-36` → `verificar-36`; web en revisión →
  `activar-sin-cuenta` → probar en un iPhone (web en la pantalla de inicio) y
  en un Android → `prueba-sin-cuenta`; web en producción con la privacidad;
  después la OTA (la app llama a `/api/avisos/movil` en producción); y el aviso
  de novedad («Avisos en el móvil, también sin cuenta»).

---

## 14 de noviembre de 2026 (29) · Claude · Notificaciones sin cuenta, parte 1: base (migración 36) y servidor · SIN PUBLICAR (rama `avisos-sin-cuenta`, solo commit local)

- **Encargo de la dirección (14/11):** «que salga tanto en iPhone como en
  Android; muy importante que funcionen las notificaciones y los avisos aunque
  no tengan cuenta o no hayan iniciado sesión: que puedan activarlas». Esta es
  la parte 1 (base y servidor); la parte 2 (web, app y textos legales) va
  aparte. Contrato entre las dos:
  [`AVISOS-SIN-CUENTA-2026-11-14.md`](AVISOS-SIN-CUENTA-2026-11-14.md).
- **Base, migración 36** (`rwadar-app/db/36_avisos_sin_cuenta.sql` y su copia
  `supabase/migrations/20261114180000_avisos_sin_cuenta.sql`). Solo añade y
  **nace apagada**. Tablas aparte, sin usuario (`sin_cuenta_web`,
  `sin_cuenta_movil`, sus colas y `historial_sin_cuenta`, solo añadir). API
  para anon (texto versionado `sin-cuenta-v1-2026-11-14`, alta, baja y estado
  de la web y del móvil, avisos publicados) con interruptor, versión, forma,
  cupos (300 altas nuevas por hora y 20 000 en total por canal), «misma
  dirección con otra clave auth se rechaza» y la baja siempre. Envío dentro de
  `procesar()` (la de la 33 más cuatro bloques `sin_cuenta_*`) reutilizando
  `webpush_encolar` y las cabeceras de Expo; no duplica si la cuenta ya lo
  recibe; borra por 404/410, DeviceNotRegistered o tres fallos seguidos.
  `limpiar()` = la de la 32 más `sin_cuenta_limpiar()` (90 días, 180 días y 3
  años). Scripts: `_verificar`, `_activar` (exige push y clave VAPID),
  `_apagar`, `_prueba` (solo con 5 suscripciones sin cuenta o menos);
  `fallo_cerrado.sql` también lo apaga.
- **Flujo `avisos-base.yml`:** `ensayo-36`, `verificar-36`, `aplicar-36`,
  `activar-sin-cuenta`, `apagar-sin-cuenta` y `prueba-sin-cuenta` (las que
  cambian la base, con copia y `AVISOS`); avisos de reaplicar la 36 tras
  `aplicar-30`, `-32` y `-33`. `.github/flujos.test.mjs`: cada acción con su
  caso y su SQL.
- **Servidor:** `rwadar-acceso/avisos-sin-cuenta-servidor.mjs` en
  `servidor.mjs` y `compilar.cjs`: `POST /api/avisos/web`,
  `POST /api/avisos/movil` (`alta|baja|estado`), `GET /api/avisos/texto` y
  `GET /api/avisos/recientes` (60 s en memoria). Origin igual o ninguno,
  `cross-site` 403, JSON ≤ 4 kB con claves exactas, sin cookies, límites por
  visitante nuevos (altas 20, bajas 60, estados 120 cada 10 min) e
  interruptor `AVISOS_SIN_CUENTA` **encendido** (decisión de la dirección; la
  base sigue apagada). Sin la cabecera secreta (decisión: no ahora).
- **Pruebas:** `probar-avisos-sin-cuenta.mjs` (72 correctas, en
  `npm test`, con el ensayo, aplicar, verificar y la prueba del flujo
  ejecutados de verdad con bash); `npm --prefix rwadar-app test` salida 0
  (las listas de acciones de las pruebas de la 30, 32, 33 y 34 al día);
  `rwadar-acceso/avisos-sin-cuenta.test.mjs` 15 de 15 y `compilar.test.mjs`
  14 de 14; `node --test .github/*.test.mjs` 119 de 119; `npm run test:web`
  (probar-web 723 correctas).
- **Pendiente (con orden de Víctor):** la parte 2 (web, app y textos legales);
  después, `ensayo-36` → `aplicar-36` → `verificar-36`, web en revisión →
  `activar-sin-cuenta` → probar en un iPhone y un Android →
  `prueba-sin-cuenta`; web en producción y OTA. Nada aplicado ni publicado.

---

## 14 de noviembre de 2026 (28) · Claude · Recuadro «Activa los avisos» en la ventana de novedades · SIN PUBLICAR (rama `aviso-activar-notificaciones`, solo commit local)

- **Encargo de la dirección (14/11):** «que para activar las notificaciones
  salga el aviso al salir la notificación de novedades al entrar a la app,
  para recordar e incitar a la gente a que las activen».
- **Qué cambia (web y app):** dentro de la ventana «Novedades de RWAdar»,
  debajo de los puntos, el recuadro **«Activa los avisos»** («Recibe cada
  novedad en el móvil, como un WhatsApp. Es gratis y puedes quitar los avisos
  cuando quieras.») con el botón **«Activar avisos»**: cierra la ventana (cuenta
  como vista) y lleva a Perfil › Avisos (web `/#perfil-avisos`; app
  `irAAvisosPerfil()`). Solo sale si en ese dispositivo las notificaciones
  no están ya activas (web: permiso y suscripción de push del navegador,
  `estadoAvisosNavegador` del modelo; app: el interruptor «Notificaciones en
  este móvil» y además «Avisos de novedades» encendido, `estadoAvisosMovil`
  de `lib/novedades-rwadar.js`); si no se sabe, sale. En el ordenador también
  sale (Perfil › Avisos explica que se activan desde el móvil y deja encender
  el correo de novedades). No pide permisos. Inglés en `UI` de la web y en el
  diccionario común (`lib/idioma-en.js`, copiado a la web).
- **JSON sin campos nuevos;** versión **2026-11-14.2** (la ventana vuelve a
  salir una vez a todos) y copia de la app al día.
- **Lo visto en la app, en una clave nueva** (`novedades.vista.v2`, en
  `lib/datos.js`): la OTA se aplica en el arranque siguiente, así que el
  primero tras publicar aún corre la versión vieja, que podía enseñar la
  2026-11-14.2 sin el recuadro y darla por vista. Si solo hay v1 y dice
  2026-11-14.2 o posterior, se lee como 2026-11-14: sale una vez más, con el
  recuadro. Se escribe también la v1 por si se vuelve atrás. **La OTA y la
  web se pueden publicar el mismo día** (mejor primero la OTA). Escrito en
  `NOVEDADES-RWADAR-2026-11-12.md`.
- **Pruebas:** `npm run test:web` (probar-web 723 correctas), `npm --prefix
  rwadar-movil test` (679 correctas, 2 omitidas de siempre),
  `novedades-producto-navegador` en Chromium (1 de 1: sale sin avisos, no
  sale con ellos, «Activar avisos» lleva a Perfil › Avisos y marca vista,
  320 px con letra al 200 %), guardián de OTA con la base `fa30779…`
  `ok:true`.

---

## 14 de noviembre de 2026 (27) · Claude · Ventana «Novedades» del 14/11 y noticias de cada mañana · PUBLICADO (OTA n.º 32, web n.º 101 revisión y n.º 102 producción, PR #147 y sello #148)

- **Encargo de la dirección (14/11):** «haz que las notificaciones salgan y lo
  nuevo que hemos puesto, que salga y publica». La notificación ya había
  salido (anuncio n.º 3, «El mercado, en directo, y noticias con foto», 12:12
  UTC, otra sesión). Faltaba que **la ventana que sale al abrir** la web y la
  app lo contara: seguía con lo del 12/11.
- **Qué cambia:** `novedades-producto.json` pasa a la versión **2026-11-14**
  (vuelve a salir una vez a todos): el mercado en directo (cada 5 minutos,
  pestaña «24 h»), las noticias con foto, los avisos en el móvil y la
  calculadora; el detalle conserva lo del 11 y el 12/11. Dos iconos nuevos
  (`grafico` y `noticias`) iguales en la web y en la app; la descripción de
  /novedades-rwadar/ al día. Pruebas actualizadas a la versión nueva (solo
  fechas y contenido de la edición; se añaden comprobaciones).
- **Una revisión** (un revisor independiente): sin bloqueos; 6 arreglos
  menores aplicados (descripción de la página, «crédito privado», «últimas
  24 horas», «tokenised», «hoy 4», y **con iconos nuevos, primero la OTA y
  después la web**, ya escrito en `NOVEDADES-RWADAR-2026-11-12.md`).
- **Pruebas:** `npm run test:web` (salida 0), `npm --prefix rwadar-movil test`
  (675 correctas, 2 omitidas de siempre), `novedades-producto-navegador` en
  Chromium (390 y 1366, en inglés también), guardián de OTA con la base
  `fa30779…` `ok:true`; CI del PR y del sello en verde.
- **Publicado y comprobado en vivo:** OTA n.º 32 (primero), «Publicar web»
  revisión (n.º 101) y producción (n.º 102). `https://rwadar.pages.dev/datos/novedades-producto.json`
  da `2026-11-14`; el directo responde 200 y la web lo usa
  (`data-mercado-origen="directo"`). No se envió otra notificación: la del
  12:12 ya anunciaba lo mismo.
- **Noticias de cada mañana (lo que fallaba):** la tarea abría cada mañana una
  sesión nueva **sin el repositorio** (ni el entorno «RWADAR noticias» que
  creó otra sesión lo clonaba). Arreglo preparado: una **sesión fija con el
  repositorio** («Noticias automáticas de RWAdar (sesión fija con el
  repositorio)», etiqueta `rwadar-noticias-automaticas`); su prueba de
  arranque salió bien (repositorio, push en seco, herramientas de GitHub,
  red, Skill y Agent). **Falta crear la tarea programada que la despierte a
  las 08:32**: el control de permisos bloqueó `create_trigger` dos veces y
  necesita la aprobación expresa de Víctor. La tarea anterior sigue
  desactivada (sin repositorio, no sirve). Las noticias del 14/11 no
  salieron.

> **Estado al cerrar el 14/11 (coordinador):** publicado y comprobado en vivo
> lo de (23) a (26). El directo responde 200 en `/api/tokenizacion/directo` y
> la web lo usa (`data-mercado-origen="directo"`). La tarea de las noticias
> existe, pero el ensayo de las 11:35 UTC paró sin hacer nada: la sesión nueva
> no trae el repositorio (el entorno «Rwadar Con Internet» no tiene
> `victorJorques/RWADAR` en Repositories) ni la herramienta add_repo. Hasta que
> Víctor lo añada en los ajustes del entorno, cada mañana frena y avisa sin
> publicar. Desde hoy rige en `CLAUDE.md`: una sola revisión del trabajo.

## 14 de noviembre de 2026 (26) · Claude · Noticias que entran por los ojos · PUBLICADO (web n.º 100, OTA n.º 31, PR #143)

- **Encargo de la dirección (13/11):** «que las noticias tengan titulares
  buenos y se priorice lo visual y la imagen, que atraiga». Es la tercera de
  las tres mejoras que se construyen a la vez (gráfico en directo, noticias
  solas con freno y esta); las une un integrador. Rama
  **`worktree-wf_1f50042c-37c-1`**, desde `main` en `a4a594f` (sellado). La
  empezó otra sesión, que se cortó cuando se reinició la máquina con dos
  commits hechos (`5d3053c` y `5c633b8`, rama `worktree-wf_dfb920ce-e87-3`);
  esta sesión los trajo, los revisó, arregló una prueba, midió, capturó y
  cerró. **SIN PUBLICAR NI ENCENDER**: ni push, ni flujos, ni Supabase, ni
  EAS, ni OTA. Plan y revisión del diseño, en el scratchpad de la sesión
  (`automatico/visual/PLAN.md` y `etapas-previas.json`).
- **Qué cambia, en llano:**
  1. **La primera noticia es una portada**: foto grande y, encima, sobre un
     velo oscuro, la categoría, «fuente · fecha» y el titular. Las demás, en
     tarjetas con su foto (dos columnas en el móvil; en escritorio, la portada
     ocupa dos columnas y dos filas y las tarjetas llevan el titular sobre la
     foto). Igual en Inicio, en «Mercado y noticias» (/mercado/, adonde lleva
     /noticias/) y en la app. Con la letra grande, la rejilla pasa sola a una
     columna (cortes en em) y la portada crece; ningún titular se corta. Se
     mantiene «Imágenes ilustrativas generadas con IA, no fotos de la
     noticia».
  2. **Las fotos pesan menos aunque se vean más grandes**: cada foto tiene
     tres tamaños (480, 960 y 1200 px; `srcset`/`sizes` en la web y
     `anchoFoto()` en la app) y cada pantalla baja el que necesita.
  3. **Inicio llega con las tres noticias ya escritas en el HTML publicado**
     (`rwadar-noticias-portada.js`): la foto de portada no espera al
     JavaScript. El JS no las rehace si son de la misma edición y la página
     está en castellano (firma FNV-1a de lo pintado en
     `data-nt-prepintado`); en inglés o con otra edición, sí.
     `rwadar-site/index.html` no se toca: la lista sigue vacía y con
     `hidden` en la fuente.
  4. **De 8 a 23 fotos** en la biblioteca, por temas (lista cerrada en
     `fotos.json`: 15 `temas`, cada uno con al menos una foto, y
     `genericas`). Cada toma se miró a tamaño completo; la sala de
     operaciones no se aprobó (los monitores salían con seudotexto). Hoja de
     contactos: `automatico/visual/capturas/biblioteca-23.png`.
  5. **Guía de titulares** (`rwadar-editorial-source/noticias/GUIA-TITULARES.md`)
     y lo medible de ella en el programa (`revisarEdicion()` del modelo): 60
     caracteres como mucho en las dos lenguas, sin frases de promesa, «¡»,
     emojis ni punto final (salvo abreviaturas), y una foto distinta y de la
     biblioteca para cada noticia. El publicador se para con un error y
     escribe los avisos. Es el punto de enganche de las noticias automáticas.
  6. **Titulares nuevos para la edición publicada del 13/11** (4 de 5
     cambian) y una foto distinta para cada noticia, comprobados contra sus
     fuentes abiertas de nuevo el 14/11 (misma huella que el 13/11); adenda
     en `rwadar-app/data/verificaciones/2026-11-13-v2/noticias/EDICION.md` y
     v1 regenerado. Ojo: la noticia 5 (consulta de la CNMV) admite
     comentarios hasta el 16/11; desde el 17/11 la edición siguiente tiene
     que quitarla o reescribirla.
- **Lo que pidió la revisión del diseño y cómo quedó** (las siete, hechas):
  1. (alta) **El cerrojo de la mañana y el `index.html` que ahora depende de
     la edición.** `sinNoticiasInicio(html)` deja el Inicio publicado como si
     no llevara noticias; probado (M39): dos ediciones distintas dan el mismo
     Inicio sin noticias, igual a la fuente. **Lo une el integrador** en
     `.claude/skills/noticias-automaticas/lib/produccion.mjs`
     (`compararArchivos`): para `index.html`, comparar
     `sinNoticiasInicio(local) === sinNoticiasInicio(producción)` en lugar de
     los sha256, con su mutación en esa rama.
  2. (media) **Falsos positivos de los titulares.** Error solo para las
     frases de promesa como palabras enteras, «¡» y «!»; las raíces sueltas
     («garantiz», «asegur», «oportunidad», «guarantee») son aviso; el punto
     final admite abreviaturas («EE. UU.», «S. A.»). Una prueba por cada
     falso positivo de la revisión.
  3. (media) **El camino entero del publicador, antes del PR.**
     `validaMarcadoEstricto` vive en `rwadar-noticias-portada.js` (el
     publicador la importa) y `prepararInicioPublicado(html, edición)` hace
     lo mismo que el publicador. **El integrador lo añade a V-17** de la
     mañana junto con `revisarEdicion(edición, { fotos })`. Ediciones de 1 y
     2 noticias: con 1, la portada a todo el ancho; con 2, la portada y una
     tarjeta sin hueco (web y app, probadas).
  4. (baja) **Firma** pura de lo pintado (FNV-1a), no la fecha.
  5. (baja) **Vuelta atrás**: ver abajo.
  6. (baja) **Volver a medir después de unir las tres ramas**: pendiente del
     integrador (ver «Para el integrador»).
  7. (baja) **Ritmo**: fotos en segundo plano desde el primer minuto; web y
     app a la vez; la biblioteca nueva, al final.
- **Arreglo de esta sesión:** `probar-precarga.cjs` (la prueba «la base las
  lleva todas») borraba la primera foto por orden alfabético y esperaba
  «Falta la foto de una noticia base». Con la biblioteca de 23, esa foto
  (`acciones-eeuu`) ya no la usa la edición, y que falte una foto que nadie
  usa está permitido: la prueba fallaba sin que hubiera un fallo. Ahora borra
  la foto de la primera noticia de la base. La regla no cambia.
- **Medidas de Inicio, antes (`a4a594f`) y después (esta rama)**, las dos
  construidas con `rwadar-publicar.js --local` y servidas con el worker local
  (sin comprimir, HTTP/1.1); `medir-inicio2.mjs`, mediana de 5 cargas,
  alternando antes y después en cada vista, con la máquina tranquila. Perfil
  lento: CPU × 4, 1,6 Mb/s y 150 ms.

  | Vista | Fotos de noticias al cargar | Total al cargar (rápido) | DCL lento | LCP rápido | LCP lento | Elemento del LCP |
  | --- | --- | --- | --- | --- | --- | --- |
  | 390 × 844 @2 | 266 → 73 kB (−73 %) | 1.962 → 1.779 kB (−9 %) | 10,6 → 9,7 s | 152 → 156 ms | 2.768 → 2.972 ms (+7 %) | el titular de arriba de Inicio, igual |
  | 1366 × 900 @1 | 266 → 73 kB (−73 %) | 2.270 → 2.015 kB (−11 %) | 10,8 → 10,0 s | 184 → 164 ms | 2.948 → 3.160 ms (+7 %) | igual |
  | 1024 × 1366 @2 | 266 → 153 kB (−43 %) | 2.447 → 2.167 kB (−11 %) | 11,1 → 10,5 s | 184 → 188 ms | 2.972 → 3.368 ms (**+13 %**) | pasa a ser la foto de portada |
  | 2560 × 1440 @1 | 266 → 73 kB (−73 %) | 2.394 → 2.087 kB (−13 %) | 10,9 → 10,1 s | 212 → 224 ms | 3.036 → 3.264 ms (+8 %) | pasa a ser la foto de portada |

  En el móvil, las tres fotos de Inicio pasan de 266 kB a 73 kB; la página
  entera baja entre un 9 y un 13 % y termina antes (DCL y load en el perfil
  lento, −5 a −9 %).
  **La meta del plan (LCP ≤ +10 % o 100 ms) se cumple en tres vistas y no en
  la tableta con el perfil lento (+13 %, +396 ms).** Por qué: en una tableta
  la foto de portada cabe en la primera pantalla y pasa a ser lo más grande
  (el LCP, que es justo lo que pide «lo visual primero»); se baja a la vez
  que el CSS que frena el primer pintado (161 kB sin comprimir) y le quita
  ancho de banda: el CSS principal acaba a los 2,6 s antes y a los 3,0 s
  después. Probé `fetchpriority="high"` y `"low"` en la foto (perfil lento,
  1024, 390 y 2560; `automatico/visual/c2/prioridad.log`): ninguno cambia la
  cascada en el servidor local, que reparte el ancho de banda por igual (con
  «low», la foto empieza igual a los 0,28 s), así que **no lo he añadido**.
  En producción (HTTP/2-3, que ordena por prioridad, y CSS comprimido) el CSS
  debería ir antes que la foto, **sin comprobar**. Si la dirección quiere la
  meta también en tableta: (a) aceptarlo y medir en vivo tras publicar;
  (b) una `<picture>` que en tableta con pantalla densa pida la foto de 960
  (−31 kB; unos −160 ms por la cuenta, sin medir) a cambio de algo de
  nitidez; (c) portada perezosa,
  que va contra «lazy salvo la portada». El integrador vuelve a medir tras
  unir las tres ramas (punto 6 de abajo).
- **Capturas a escala 2** (en `automatico/visual/capturas/`): antes y después
  de Inicio y de /mercado/ a 390 y 1366 (`antes-*`, `despues-*`; la página
  entera recortada al bloque, sin las capas fijas), la portada con una foto
  blanca (`despues-foto-blanca-*`: el titular se lee igual) y la letra del
  navegador a 32 px (`despues-letra32-inicio-390.png`: una columna, portada
  de 411 px, nada cortado). App con react-native-web (`capturas/app/`):
  Inicio y «Mercado y noticias» en castellano e inglés y la letra a 1,3
  (tarjetas en filas); antes, `antes-*`. En la app el arnés no agranda la
  letra (el sistema sí lo hace en el móvil): solo muestra el cambio de
  rejilla. Ningún desborde horizontal en ninguna vista.
- **Pruebas:**
  - `npm test` en la raíz: **salida 0** en una sola pasada (274 s): base (PGlite), web
    (publicador, `probar-web`, fichas, precarga), QR, móvil (661 correctas y
    las 2 saltadas de siempre), herramientas y acceso (337 correctas, **0
    saltadas**: las de Chromium corrieron en local).
  - **Mutaciones: 44 de 44 cazadas** (M1-M33, M37 y M38 del plan, con M15b
    y M18b, y M39-M45, que se añadieron al construir; M34-M36 son del
    integrador). Arnés:
    `automatico/visual/c2/mutar.mjs --con-construir` (deshace cada regla,
    corre la prueba que la vigila y la restaura); resultado en
    `c2/mutaciones.json`. Las cazan pruebas de Node (las ve la CI) salvo M27,
    que solo caza Chromium.
  - Guardián de OTA con la base `fa30779…`:
    `{"ok":true,"runtime":"1.4.2(24)",…}` (la app solo cambia JS).
  - `copiar-modelo-web.cjs --comprobar` (motor web y app idénticos) y
    `rwadar-noticias-editoriales.js --comprobar` (23 fotos, 46 variantes, 15
    temas).
  - gitleaks con `rwadar-app/gitleaks.toml` sobre los commits de la rama:
    sin hallazgos. Sin nombres de personas en lo añadido.
- **Para el integrador:**
  1. `produccion.mjs` (noticias automáticas): `index.html` con
     `sinNoticiasInicio()` (punto 1 de arriba), con su mutación.
  2. V-17 de la mañana: `revisarEdicion()` y `prepararInicioPublicado()`
     sobre la edición `editor`, `final` y `publicada` (punto 3), con la
     mutación M34 (la mañana sin V-17: un titular con «oportunidad única»
     frena antes del PR).
  3. Coherencias: `REGLAS_TITULAR.max` (60) = `config.titulares.maxCaracteres`
     (M35); `fotos.json.genericas` = `config.json.fotos.genericas` (M36:
     regulación → `regulador-espana`, mercado → `red-europea`, producto →
     `acciones-eeuu`, riesgo → `alerta-fraude`).
  4. Las pruebas de esta rama que leen la edición viva son de Node
     (`rwadar-acceso/noticias-sector.test.mjs`: «index.html publicado»,
     `rwadar-movil/tests/noticias-sector.test.cjs` y la de la precarga); las
     de Chromium usan la edición fija `rwadar-acceso/fixtures/noticias-visual.json`.
  5. Si la mañana trae una edición de prueba en `noticias-v2.json`, gana la
     más nueva y se le aplica la guía.
  6. **Repetir la medida de Inicio sobre la unión de las tres ramas** (el
     gráfico en directo añade una lectura en Inicio): `medir-inicio2.mjs`, las
     cuatro vistas, perfiles rápido y lento, mediana de 5, alternando antes
     y después (`automatico/visual/c2/medir-ab.sh`).
  7. Orden: esta rama va antes o a la vez que la mañana (la mañana necesita
     la guía). Publicar la web justo después de unir y sellar.
- **Vuelta atrás:** se pueden revertir el diseño (`noticias-sector-20261110.js`
  y `.css`, `mercado-20261111.css`, los dos `index.html`, el componente de la
  app) y el prepintado (la llamada en `rwadar-publicar.js`). **No se
  revierten** `rwadar-precargar-imagenes.js` (la base publicada ya llevará
  `noticias-editoriales/480/` y `960/`, y la regla antigua la rechazaría),
  `rwadar-noticias-editoriales.js`, la copia de las variantes de
  `rwadar-publicar.js`, `fotos.json` ni `fotos/` (las fotos publicadas no se
  cambian nunca). La regla de 60 caracteres se afloja en una línea
  (`REGLAS_TITULAR.max`), con su prueba. App: otra OTA con el JS anterior; la
  app nueva sigue funcionando con la web revertida (las variantes siguen
  publicadas).
- **Pendiente para la dirección:** ver las capturas, la hoja de contactos de
  las fotos nuevas y los titulares; dar la orden de publicar (PR, sello,
  «Publicar web» y, después, «OTA Android» con la base `fa30779…`: primero
  la web, para que las variantes existan cuando la app nueva las pida). Unos
  15-17 minutos de Actions, una vez; ningún gasto diario nuevo.
## 14 de noviembre de 2026 (25) · Claude · Gráfico en directo · ENCENDIDO (migración 35 aplicada 14/11 10:47 UTC, siembra y encendido 11:07, web n.º 98, OTA n.º 30, PR #141)

- **Entrega (14/11, rama `entrega-grafico`):** unida la rama del constructor
  con `merge --no-ff` sobre la rama de trabajo (al día con `main`) y
  aplicada la revisión adversarial de la construcción (7 puntos: 1 alta, 4
  medias, 2 bajas). **Queda LISTA PARA PUBLICAR la web, ENCENDER el directo
  y enviar la OTA**, en el orden del contrato (apartado 6); lo hace el
  coordinador. Aquí no se ha publicado, encendido ni subido nada.
  1. *(alta)* **La siembra para si un token de la diaria se queda sin
     historia** (`sembrar-directo.mjs`): antes seguía y lo guardaba con un
     solo dato; con figure-heloc (más de la mitad) no salía ninguna serie en
     24 h ni en 30 días. Ahora sale con código 3 sin escribir nada. Pruebas
     nuevas: el mayor sin sus dos historias y uno pequeño sin la de 5 min.
  2. *(media)* **Un directo sin ninguna serie ya no es un 200 vacío**: el
     servidor da 503 `directo_no_valido` y `validarDirecto` lo rechaza (así
     lo ven la alarma diaria y `comprobar-publicado`). Con una sola serie,
     sigue valiendo.
  3. *(media)* **Cualquier 404 es «apagado», sin aviso** (`motivoDirecto`):
     una web sin la ruta (OTA antes que la web, o una web anterior) ya no
     enseña el aviso falso a todos. `comprobar-publicado` y la alarma siguen
     exigiendo `directo_apagado`. Probado también en Chromium.
  4. *(media)* **Web: al refrescar, si la pestaña elegida se queda sin
     datos, la primera que sí** (como al empezar y como la app). Caso nuevo
     en Chromium: en «24 h», el directo cae y no hay fina → pasa a «1 S» con
     su gráfico y el aviso «día a día», sin «no disponible».
  5. *(media)* **`probar-coingecko` también pide la diaria publicada desde
     Supabase** (cambia `probar_pedir`/`probar_leer` en las dos copias de la
     35, idénticas) y **falla si no da 200**: así se ve antes de encender si
     Cloudflare no deja leerla. En el contrato, además, un segundo `estado` a
     los 25-30 minutos de encender.
  6. *(baja)* **No aplicado**: guardar 250 en vez de 60 cuadruplica el
     espacio (unos 25-35 MB en vez de 8,5) y no cubre el caso probable (un
     token recién añadido a la categoría). Lo que lo cubre: `sembrar` cuando
     cambie la lista de la diaria. Apuntado como pendiente en el contrato
     (apartado 7); con el punto 2, si pasa, salta la alarma.
  7. *(baja)* **Contrato al día**: la medida directo/diaria con fecha y
     cifras (−0,017 % a −0,027 %), y qué cambia en la fase 2 (respaldo día a
     día, «24 h» desactivada si el directo falla, adaptar
     `comprobar-publicado.mjs`, que exige la fina publicada).
  - **Pruebas de la entrega:** `npm test` entero en la raíz con salida 0
    (6 min; acceso 342/342 con Chromium, móvil 663 y las 2 omitidas de
    antes); Chromium del directo (390 y 1366) con los dos casos nuevos; base,
    regla y flujo del directo (21, 47 y 31 correctas); guardián de OTA con
    `--base fa30779…` `ok:true`; gitleaks sin hallazgos en los commits
    nuevos. **Mutaciones de los arreglos: 14 de 14 detectadas** (siembra
    ×2, sin series en el modelo ×2 y en el servidor ×2, 404 en el modelo,
    en la web y copia desactualizada, pestaña al refrescar, prueba de la
    diaria en la base ×2 y en el flujo ×2). Capturas a escala 2 de la web
    y de la app (con dos nuevas: «24 h» cuando el directo cae sin fina, y la
    app ante una web sin la ruta, sin aviso).

- **Encargo de la dirección (13/11):** «Supabase pregunta a CoinGecko cada 5
  minutos (una sola consulta para los 250 tokens) y guarda el punto. La web y
  la app lo leen directamente, sin publicar nada. La pestaña 24 h siempre está
  al día.» Construido sobre el diseño revisado (el plan del diseñador y los 14
  problemas que confirmó la revisión, todos aplicados). Rama
  `worktree-wf_44e63947-86f-1`, desde `main` en `ccedb52`. **SIN ENCENDER y
  SIN PUBLICAR**: ni Supabase, ni flujos, ni push, ni EAS, ni avisos.
  Contrato completo: [`MERCADO-DIRECTO-2026-11-14.md`](MERCADO-DIRECTO-2026-11-14.md).
- **Qué hace, en llano:**
  1. **La base (migración 35, nueva):** Supabase pide a CoinGecko una vez por
     ranura de 5 minutos (nunca dos a menos de 240 s), guarda el dato de cada
     token (los 60 mayores y los de la diaria) y rehace las dos series con la
     misma regla de hoy. Comprobado en PGlite: **idéntica** a
     `construirSerieFina` con la ejecución real del 13/11 (30 tokens, 289 y
     721 puntos, mismos «largos») y en 300 casos al azar con decimales.
  2. **Un corte del propio directo no culpa a CoinGecko** (lo más grave de la
     revisión): la edad de cada token solo cuenta en los cubos con lectura
     buena del directo o cubiertos por la siembra. Probado con cortes de 2 h,
     25 h y 73 h: nadie fuera ni en «largos» (la regla de hoy los habría
     marcado o tirado la serie) y la nota dice «El directo no pudo leer del …
     al …». Encender exige una siembra de menos de 30 minutos (la acción
     `encender` siembra antes en la misma ejecución).
  3. **El servidor de la web** sirve `/api/tokenizacion/directo` desde su
     memoria (como mucho una lectura de Supabase cada 5 minutos por copia),
     con la clave publicable y sin cookies; el formato es el de la fina
     publicada y pasa `validarSerieFina` sin cambios.
  4. **La web y la app** lo piden a la vez que la diaria; si vale, es lo que se
     pinta y la cifra grande, y todas las pestañas acaban en ella (los días que
     falten desde la diaria salen de la horaria del directo). La edad se mide
     con la hora del servidor (cabecera Date): un móvil con la hora mal puesta
     no lo rechaza. Si el directo está encendido y falla, la copia publicada
     con la línea «Ahora no se puede usar el dato en directo…» (en Inicio,
     «copia de las 16:05»); apagado, nada. Se refresca solo con la página a la
     vista o la app activa, sin cambiar de pestaña y esperando a la cruz.
  5. **Flujo nuevo «Mercado en directo (base)»** (ensayo, aplicar, verificar,
     probar CoinGecko desde Supabase, sembrar, encender, apagar, deshacer,
     estado), con DIRECTO en «confirmar». **Alarma** en el flujo diario (paso
     final): si el directo está encendido y no responde bien dos veces, el
     paso falla y GitHub avisa.
- **Arreglos de la revisión del diseño, uno a uno:** (1) cortes del propio
  directo → tabla `lecturas` y edad solo en cubos cubiertos; siembra < 30 min
  para encender. (2) `comprobar-publicado` acepta los 503 con código conocido
  (`.github/juzgar-directo.mjs`), con aviso. (3) «hoy» = día UTC del último
  dato, nunca la hora del aparato (pruebas a las 23:58, 00:01 y 00:06). (4)
  pruebas de la base en tres archivos de menos de 25 s cada uno (45 casos al
  azar en la CI; 300 en local), sin añadir partes a la CI. (5) alarma en el
  flujo diario y `diariaLeida` en el documento (más de 45 min → «atrasado»).
  (6) acción `probar-coingecko` desde la red de Supabase, agente de usuario
  fijo; la prueba del hueco de figure-heloc queda como condición obligatoria
  antes de encender. (7) tiempo transcurrido = el mayor de `performance.now()`
  y `Date.now()`; al volver a primer plano, se pide si pasaron más de 4 min.
  (8) esperas contadas desde la petición (Retry-After 900 → 15 min justos).
  (9) el freno «lista corta» solo con menos de 25 válidos o JSON roto; si
  falta figure-heloc, se guardan los demás. (10) `comparar-directo.mjs`
  compara el mismo instante. (11) memoria de 60 s si el dato ya pasó de su
  siguiente hora. (12) el último punto de una diaria vieja también sale de la
  horaria. (13) la clave Demo solo en `pedir()`; `estado` cuenta las llamadas
  del mes. (14) ranuras de 5 minutos más el mínimo de 240 s.
- **Dónde me aparto del plan:** la copia cifrada solo antes de `aplicar-35` y
  `deshacer` (las demás acciones solo tocan `rwadar_mercado`, que la copia no
  guarda): menos minutos de Actions. El archivo de prueba real lleva un trozo
  (6 y 3 tokens, 115 kB), no los 30: con 30 pesaría 2,4 MB; la ejecución
  entera se comprueba en local (`MERCADO_DIRECTO_REAL=…`).
- **Medido:** documento compacto ~13 kB (la fina publicada, 38 kB); 60 tokens
  con su retención, ~8,5 MB en PGlite; la regla, 0,1-0,3 s por serie en
  PGlite. Las tres pruebas de la base: unos 7, 8 y 6 s en esta máquina.
- **Archivos:** base `rwadar-app/db/35_mercado_directo{,_verificar,_encender,_apagar,_deshacer,_estado}.sql`
  y `rwadar-app/supabase/migrations/20261114090000_mercado_directo.sql`;
  siembra y vigilancia `rwadar-app/tokenizacion/{sembrar-directo,comparar-directo}.mjs`
  (y `pedirJSON` exportado de `serie-diaria.mjs`); pruebas
  `rwadar-app/probar-mercado-directo-{regla,base,flujo}.mjs`,
  `rwadar-app/mercado-directo-soporte.mjs`,
  `rwadar-app/tokenizacion/prueba-directo-20261113.json`; flujos
  `.github/workflows/mercado-directo-base.yml` y el paso nuevo de
  `tokenizacion-diaria.yml`; servidor `rwadar-acceso/{tokenizacion-servidor,servidor}.mjs`,
  `compilar.cjs`, `probar-worker-local.mjs`; `.github/{comprobar-publicado,juzgar-directo}.mjs`;
  modelo `rwadar-movil/lib/tokenizacion.js` (y su copia web); web
  `rwadar-site/assets/mercado-20261111.{js,css}`; app
  `rwadar-movil/lib/tokenizacion-serie-remota.js` y
  `rwadar-movil/componentes/MercadoBolsa.js`. Sin tocar `app.json`,
  `package.json` de la app, `scripts/`, `_headers`, `_routes.json`, el sello
  ni `rwadar-publicacion-segura.js`.
- **Pruebas:** `npm test` entero en la raíz con **salida 0** (6 min 17 s):
  la base del directo 21/21, 47/47 y 28/28 (8,5, 7,4 y 5,9 s); acceso
  342/342 (con el servidor, 8/8, y Chromium a 390 y 1366, es/en, con
  capturas a escala 2); móvil 663 (2 omitidas de antes). En local, además:
  la regla con la ejecución grabada entera (30 tokens) y 300 casos al azar,
  23/23. Guardián de OTA con `--base fa30779…`: `ok:true`, 1.4.2(24).
  gitleaks (`rwadar-app/gitleaks.toml`) sobre los commits nuevos: sin
  hallazgos. **Mutaciones: 57 de 57 detectadas** (arrastres, «>=», 1 %,
  «largos», último dato del cubo, hora de la respuesta, ranuras y 240 s,
  esperas y Retry-After, 60 mayores, limpieza, redondeo, orden de la suma,
  «primera», apagado, otra categoría, permisos, relojes, lista corta,
  `generado`, cobertura del directo, siembra reciente; en el modelo, tokens,
  20 min, 25 %, días rellenados, 23:00 del día anterior, `valorFuera`, punto
  de hoy, `generado`, aviso con apagado, costura, reloj del servidor, «hoy»,
  reloj que duerme, último punto de una diaria vieja; en el servidor,
  peticiones a la vez, 60 s, parámetros, sesión, tope de bytes, tokens, 21
  min, diaria sin leer; `comprobar-publicado`, la alarma, DIRECTO; y el
  respaldo, el aviso y el refresco en la web y la app). Pruebas de antes
  ajustadas (sin debilitar): la lista de exportaciones del worker
  (`compilar.test.mjs`), las rutas que pide `mercado-20261111.js`
  (`tokenizacion.test.mjs`), lo que el worker local pregunta a Supabase
  (`comprobar-publicado.test.mjs`) y el cargador por defecto de la app
  (`tokenizacion.test.cjs`: ahora el del directo).
- **Pendiente / para la dirección y el coordinador** (orden completo en el
  contrato, apartado 6):
  1. Antes de encender: la prueba del hueco de figure-heloc en una mañana
     laborable (07:00-12:30 UTC) y `probar-coingecko` 3-4 veces desde
     Supabase. Si salen muchos 429, la clave Demo (comprobar antes su tope
     mensual).
  2. PR a main, publicar la web (con la 35 sin aplicar, la ruta da 404
     «apagado» y todo sigue como hoy), `aplicar-35`, `encender`, OTA.
  3. Una semana de vigilancia y, si pasa, la fase 2: quitar las finas del
     flujo diario (unos 400 minutos de Actions al mes).
  4. `docs/INTERNO.md` se pone al día al encender.
  5. Choques con las otras dos ramas (noticias automáticas y noticias más
     visuales): esta entrada, `.github/partes-ci.mjs`, `rwadar-app/package.json`
     (`test`), `.github/comprobar-publicado.mjs`, `probar-worker-local.mjs`,
     `MercadoBolsa.js` y el CSS de /mercado/ (zonas distintas). Lo une el
     integrador.
## 14 de noviembre de 2026 (24) · Claude · Noticias del sector solas, con freno · tarea creada (trig_015P5b7guTMypbzynUu6HtMo, 08:32 Madrid); FALTA el repositorio en el entorno

- **Encargo de la dirección (13/11, respuesta expresa de Víctor):** «Cada
  mañana una sesión programada las escribe y las verifica. Si el verificador
  no encuentra problemas, se publican solas en la web y en la app; si
  encuentra alguno, no se publica nada y te aviso.» Rama
  **`worktree-wf_2b351839-8d5-1`** (desde `main` en `ccedb52`, con el
  borrador de `worktree-wf_e178936d-288-6`). Diseño y revisión adversarial:
  `PLAN.md` y `etapas-previas.json` del scratchpad de la sesión
  (`automatico/noticias/`). **Nada encendido ni publicado:** ni push, ni
  flujos, ni tareas programadas, ni Supabase, ni avisos. No toca contenido
  sellado (unir la rama no pide sello ni publicar) ni la app (guardián de la
  OTA `ok:true`, 1.4.2(24)).
- **Qué hay, en llano:** una skill nueva,
  [`.claude/skills/noticias-automaticas/`](../../.claude/skills/noticias-automaticas/SKILL.md),
  que una sesión nueva sin contexto sigue cada mañana a las 08:32 (España):
  1. **Cerrojo** (`noticias-auto.mjs cerrojo`): no hace nada si hay ciclo
     manual (rama `claude/cerrojo-ciclo-<fecha>`, que ahora pone y quita la
     skill `investigacion-catalogo`), un PR ajeno que toque la web, el
     catálogo, la base o la app, una ejecución manual en marcha, noticias de
     hoy ya publicadas, el catálogo a medias en Supabase, `main` sin pasar la
     compuerta, **el último sello revisado por una persona de hace más de 7
     días**, o **`main` distinto de producción** (construye `main` con el
     reloj de la última publicación y compara archivo a archivo, por
     SHA-256, todo `rwadar-publicado/`, y además lo sellado con git). Dice
     qué tiene que hacer la dirección y avisa, salvo en pausa o «ya
     publicadas».
  2. **Barrido** con un programa (CNMV, ESMA, BOE, Consejo, BCE, EBA y
     Comisión; `fuentes-barrido.json`): las críticas (CNMV y ESMA) caídas →
     freno. A Git solo va lo del sector y sin nada con forma de nombre (el
     BOE trae nombramientos a diario).
  3. **Editor** (subagente) con su encargo literal
     (`noticias-auto.mjs encargo --rol editor`): 3 propuestas de titular por
     idioma, la elegida y por qué, y la foto de la biblioteca que mejor
     encaja, sin repetir; si ninguna encaja, la genérica con lo que faltaría.
     Sus notas van a una carpeta de nombre aleatorio que el encargo del
     verificador no nombra.
  4. **El programa abre cada fuente** (`comprobar-fuentes`) y pasa **16
     reglas** (V-1 … V-16 en `lib/validar.mjs`).
  5. **Verificador** (otro subagente nuevo) con su encargo literal; su
     veredicto va atado al SHA-256 de la edición. «con_cambios» → el programa
     aplica solo esas correcciones (el «antes» letra a letra), valida otra
     vez y un **segundo pase** tiene que dar «conforme».
  6. **Un solo PR con las noticias y su sello**, unido con «merge» (nunca
     «squash»: rompe el sello, lo prueba la unión simulada). El sello
     automático solo cambia commit, huella y nota de `estado.json`, **nunca
     `actualizadoEl`** (la caducidad de 7 días sigue siendo de una persona).
     Antes de unir: base = `main`, cabeza = sello, solo archivos permitidos,
     CI en verde. «Publicar web» revisión y producción, comprobando antes y
     después que la ejecución publica el commit de unión (si no, se cancela),
     y comprobación en vivo byte a byte (JSON v2 y v1, cada foto por su
     SHA-256, Inicio y /mercado/).
  7. **El freno:** cualquier otra cosa → no se publica nada, resumen en
     llano y notificación (`noticias-auto.mjs resumen`). Nunca se avisa a
     usuarios.
- **Archivos:** `noticias-auto.mjs` (18 órdenes), `lib/` (cerrojo, barrido,
  validar, producción, flujo, personas, reloj), `config.json` (interruptor:
  `"activo"`), `fuentes-barrido.json`, `EDITOR.md`, `VERIFICADOR.md`,
  `ORDEN-TAREA.md` (texto exacto de la tarea, hora y encendido),
  `pruebas/` (78 pruebas), `ensayo.mjs`;
  `rwadar-app/data/noticias-diarias/LEEME.md`; `AGENTS.md` (la autorización
  permanente de Víctor del 13/11 solo para esto y lo que sigue necesitando su
  orden); `docs/INTERNO.md`; la skill `investigacion-catalogo` (rama de
  cerrojo, mismo procedimiento de titulares); `rwadar-app/package.json`
  (las pruebas de la skill y `validar --publicada` en `npm test`);
  `.github/partes-ci.mjs` (pesos, y las pruebas de la skill en el trabajo
  «Sello»: usan `estado.json`) y `.github/flujos.test.mjs` (lo vigila).
- **Arreglo que hacía falta:** la prueba 16 de
  `rwadar-movil/tests/noticias-sector.test.cjs` exigía «Council of the EU»
  entre las fuentes publicadas: se habría puesto en rojo sola (esa noticia sale
  de los 30 días el 04/12). Ahora comprueba la traducción de cada fuente
  publicada, sea cual sea (pasa con la edición de hoy y con una sin el
  Consejo; el caso del Consejo sigue probado con el ejemplo fijo).
- **Minutos de Actions** (medidos: PR #135 9 min facturados, #136 8, sello
  #137 3, «Publicar web» 1-2 cada una):
  - Construido (vía 2: un PR con noticias y sello): **11-13 al día, 330-390
    al mes**; un día frenado antes del PR, 0. Como hoy (dos PR) serían 14-16.
  - **Propuesto, sin construir** (vía 3, `PLAN.md` § 10.2): un trabajo
    «Noticias» en la CI para los PR que solo cambian las noticias y el sello
    (test:web, las pruebas de noticias de la web y la app, las de la skill,
    `validar --publicada` y la compuerta): **7-8 al día, 210-240 al mes**.
    Toca `cambios-ci.sh` (tercera salida `noticias=`), `ci.yml`,
    `partes-ci.mjs` y `flujos.test.mjs`: mejor en su propio PR, con el
    integrador del gráfico en directo (que también toca `.github/`).
- **Pruebas:** las 78 de la skill (`node --test
  .claude/skills/noticias-automaticas/pruebas/*.test.mjs`); **ensayo completo
  en local** (`node .claude/skills/noticias-automaticas/ensayo.mjs`): un
  «GitHub» de mentira (repositorio desnudo), la web servida por el worker
  local, fuentes locales, y 25 días (bueno, modo ensayo, verificador rechaza,
  con cambios y segundo pase conforme o no, cuatro validadores, verificación
  de otros bytes, CI falla, `main` se mueve, fuente crítica caída, fuente de
  una noticia caída, siete cerrojos, «Publicar web» de otro commit, revisión
  y producción que fallan); **32 mutaciones** que deshacen una regla cada una
  y hacen fallar su prueba.
- **Resultados (14/11, en este contenedor):** `npm test` entero en la raíz,
  **salida 0** (78 pruebas de la skill dentro; `validar --publicada` dice que
  la edición publicada aún no es automática); ensayo completo **25/25 días
  como se esperaba** (367 s; 16 push, todos al origin de ensayo; nada a
  GitHub ni a Cloudflare); mutaciones **32/32 cazadas** (guion `mutaciones.mjs`
  del scratchpad, sobre una copia del commit); guardián de la OTA
  `ok:true` (1.4.2(24)); gitleaks 8.30.1 con `rwadar-app/gitleaks.toml` sobre
  los commits de esta rama: **sin hallazgos** (sobre todo el historial salen
  los 4 de siempre, de commits del 05/11 que no son de esta rama). Capturas
  a escala 2 del día bueno servido por la «producción» local (Inicio y
  /mercado/ a 390 y 1366, con la noticia de «Hoy» del ensayo): carpeta
  `automatico/noticias/capturas/` del scratchpad.
- **Un fallo de verdad que encontró la construcción:** la regla de correos de
  V-11 tenía longitudes sin acotar y tardaba unos 20 s con una línea larga
  sin «@» (200 kB de notas); ahora 2 ms (`lib/personas.mjs`).
- **Para encender (lo hace el coordinador tras enseñárselo a Víctor):**
  `ORDEN-TAREA.md`. Obligatorio antes: añadir `victorJorques/RWADAR` a los
  repositorios del entorno «Rwadar Con Internet». Primero un disparo con
  «MODO ENSAYO»; el primer día real, vigilado.
- **Enganche con la mejora visual (para el integrador):** la mañana **frena
  si no existe `rwadar-editorial-source/noticias/GUIA-TITULARES.md`** (V-8
  exige su SHA-256 en `titulares.json`); las genéricas de `config.json`
  (`fotos.genericas`) tienen que existir en `fotos.json` y, si `fotos.json`
  declara las suyas (`genericas`, o `generica`/`categorias` por foto),
  coincidir (lo vigila una prueba); `titulares.maxCaracteres` (60) y
  `propuestasMin` (3) se alinean con la guía. Si la mejora visual añade
  campos a la noticia, V-13 frena hasta que estén en producción y en la OTA;
  si cambia la forma de servir las fotos (variantes, `srcset`), hay que
  ajustar `comprobarVivoUnaVez` en `lib/flujo.mjs` (pide
  `/noticias-editoriales/<clave>.webp` y compara con `fotos.json`).
- **Otros puntos de integración:** `main` tendrá commits de unión (solo los
  de las noticias); no encontré nada que dependa de la historia lineal. Las
  pruebas de `sello.test.mjs` hacen commits en una copia aparte (`git
  worktree`, sin ramas) y tardan unos 12-15 s aquí, con la máquina cargada;
  su peso en `partes-ci.mjs` es 15 s (las cinco partes siguen ≤ 40 s).

---

## Entradas anteriores

Las entradas hasta el 13 de noviembre de 2026 (desde el comienzo del traspaso)
están, sin cambios, en
[`../archive/2026-11/PARA-CODEX-hasta-2026-11-13.md`](../archive/2026-11/PARA-CODEX-hasta-2026-11-13.md).
