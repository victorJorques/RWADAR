# RWAdar Academy · cómo se actualiza

Las lecciones de la Academy se escriben **una sola vez** y salen en dos sitios:
la web (`/academy/`) y la app (Más › RWAdar Academy, y el aviso del radar).

```
rwadar-academy/
├── lecciones/NN-slug.md   ← las lecciones (entrega de Eric con las correcciones del 2/10/2026)
├── academy.json           ← qué se publica, niveles y adónde lleva cada botón
├── aviso-legal.md         ← el aviso legal común (una sola fuente)
└── LEEME.md               ← este archivo
```

Después de cualquier cambio, desde la carpeta raíz del proyecto:

```bash
node rwadar-academy.js
```

Eso regenera las páginas de `rwadar-site/academy/`, el bloque de lecciones de
la portada, el `sitemap.xml` y `rwadar-movil/lib/academy-contenido.js`. Si una
lección tiene un fallo de formato, **se para y dice cuál**: no genera nada a
medias. Ninguna página de la Academy se edita a mano.

Para comprobar sin escribir nada: `node rwadar-academy.js --comprobar`.

---

## Cambiar el texto de una lección

1. Edita su archivo en `lecciones/`. Respeta la estructura (la valida el
   generador): título `##`, línea de metadatos, `### En 30 segundos (TL;DR)`
   con tres puntos, secciones `###`, `## Glosario`, `## Comprueba lo que has
   aprendido`, `## Da el siguiente paso…` y `## Aviso importante`.
2. Si cambia el cuerpo, **actualiza `ultima_revision_legal`** en el
   frontmatter y en la línea «Contenido revisado el…» del final (el generador
   comprueba que coinciden).
3. `node rwadar-academy.js` y `npm run test:web`.

Si Eric manda una versión nueva de un archivo, basta con sustituirlo y
ejecutar el generador.

## Publicar una lección que estaba «Próximamente»

1. En `academy.json`, cambia su `"estado": "en_revision"` por `"publicado"`
   (y borra su `"motivo"`).
2. Añade su página a `PAGINAS_ACADEMY` en `rwadar-publicacion-segura.js`
   (por ejemplo `'academy/como-leer-el-radar.html'`). Es la lista cerrada de
   lo que puede llegar a producción: así ninguna página se publica sin una
   decisión que quede escrita.
3. `node rwadar-academy.js`, `npm test`, y después el proceso normal de
   publicación (`docs/OPERACION-LANZAMIENTO.md`), **siempre con permiso de
   Víctor**.

En la app, una lección nueva llega con la siguiente actualización de la app:
la OTA basta (el contenido va en `rwadar-movil/lib/academy-contenido.js`, que
es JavaScript), o una compilación nueva.

Las lecciones 8 y 9 se publicaron así el 06/11/2026 por orden de Víctor
(«Publicar las 9 ya»): desde entonces no queda ninguna «Próximamente». Las
pruebas siguen exigiendo el 404 a una lección inventada y prueban el camino
«Próximamente» con una Academy simulada en la que la 9 vuelve a «en revisión».

## Quién abre las lecciones en la web: `"acceso"`

Desde el 05/11/2026 (`docs/tareas/AVISOS-Y-ACADEMY-REGISTRO-2026-11-05.md`),
`academy.json` lleva un interruptor:

| `"acceso"` | Qué pasa |
|---|---|
| `"cuenta"` | El índice `/academy/` sigue público e indexable. Cada lección pide una cuenta confirmada: sin sesión, la web manda a `/acceso?volver=/academy/<slug>` (303). Las lecciones llevan `noindex`, salen del `sitemap.xml` y los textos dicen «Gratis con tu cuenta». |
| `"publico"` | Todo como antes: lecciones abiertas, indexables y en el sitemap. |

Lo aplica el servidor de la web (`rwadar-acceso/servidor.mjs`, compilado en
`_worker.js` por `rwadar-acceso/compilar.cjs`), que lleva dentro la lista
cerrada de lecciones publicadas de este archivo: una lección «Próximamente» o
inventada da 404 sin mirar la cookie. Si Supabase no responde, la lección da
503 y nunca manda a entrar. Para cambiarlo: el valor, `node rwadar-academy.js`,
`npm test` y publicar, **con permiso de Víctor**.

No es un candado: el texto va en el paquete de la app. Nunca se pone material
privado en la Academy.

### El candado del índice y de la portada (08/11/2026)

Petición de Víctor: «que esté bloqueado Academy, que solo se desbloquee al
crearse la cuenta, que salga difuminada la página y con un candado, y al
registrarse y entrar ya se desbloquee». Con `"cuenta"`, el generador envuelve
las tarjetas de las lecciones del índice `/academy/` y el bloque de lecciones
de la portada (`htmlCandado` en `rwadar-academy.js`, el mismo HTML para las
dos) en un candado:

- **El HTML nace bloqueado:** `data-estado="bloqueado"`, las tarjetas con
  `inert` y `aria-hidden="true"` (no se pulsan, no se enfocan con el teclado y
  el lector de pantalla no las oye) y, encima, un recuadro con un candado,
  «Las lecciones se abren con tu cuenta gratuita», «Crear cuenta gratis»
  (`/acceso?volver=/academy/`) y «Ya tengo cuenta: entrar»
  (`/acceso?volver=/academy/&vista=entrar`). Sin JavaScript sigue así.
- **Solo se abre con una sesión confirmada:** `assets/academy-candado-20261108.js`
  pregunta con la pasarela de siempre (`window.RWADAR_ACCESO.verificar()`, que
  llama a `/api/acceso/sesion`). Si el servidor dice que sí, quita `inert`,
  `aria-hidden` y el recuadro. Sin sesión (401) o con una respuesta rara, nada
  cambia. Si la red o el servicio fallan, sigue bloqueado y lo dice en una
  línea: «No hemos podido comprobar tu sesión. Recarga la página».
- **El aspecto** está en `assets/academy-candado-20261108.css`: difuminado,
  recuadro oscuro con el verde de la marca, sin animación con «reducir
  movimiento». Las dos páginas cargan la misma hoja y el mismo script; las
  lecciones no los cargan.
- **El tutorial 3D sigue nítido y público** (decisión del 06/11/2026): queda
  fuera del candado (en el índice, justo detrás de él; ver abajo).
- **No es la puerta:** la lección la sigue cerrando el servidor (303 o 401).
  El candado solo cambia lo que se ve en el índice.

Ajustes tras la revisión independiente (09/11/2026):

- **El candado se ve sin bajar:** en el índice, el bloque del candado va justo
  debajo de la entradilla. Sin cuenta, la primera pantalla enseña ya el
  recuadro (candado, título y los dos botones) sobre las lecciones difuminadas.
  La cabecera solo lleva la sobrelínea «Gratis con tu cuenta» (con sesión,
  «Lecciones desbloqueadas»); no repite el botón del recuadro. Los saltos
  «Nivel 1/2/3» van dentro de lo difuminado e inerte: con el candado cerrado no
  llevan a un destino oculto.
- **El tutorial 3D va detrás del bloque**, nítido y fuera del candado. Para que
  quede cerca, cerrado y sin cuenta, lo difuminado se corta a 640 px y se
  desvanece (`.ac-portada` en la hoja del candado). Mientras se pregunta por la
  sesión no se corta: quien la tiene y recarga a mitad de la lista vuelve a su
  sitio. Con `"publico"` el índice queda como antes (tutorial y saltos en la
  cabecera).
- **Mientras se pregunta por la sesión no se invita a crear cuenta:** el script
  va en `<head>` sin `defer`, marca `html.candado-comprobando` antes de pintar
  y el recuadro dice «Comprobando tu sesión…». Los botones salen con el 401,
  con un fallo de red o a los 8 s; sin JavaScript se ven desde el principio.
  **Lo que no se puede quitar:** con sesión, durante esa ida y vuelta al
  servidor (unos 0,2-0,5 s) se ve el recuadro con «Comprobando tu sesión…»
  sobre las lecciones difuminadas, en la primera pantalla, y luego se
  desvanece. El HTML no puede nacer abierto sin que el servidor lo confirme.
- **Foco:** si estaba en el recuadro al abrirse, pasa al primer enlace de lo
  que se abre (el salto «Nivel 1»). Si se llega sin sesión con un ancla a un
  nivel (`/academy/#intermedio`), pasa al título del recuadro, para que el Tab
  siga en «Crear cuenta gratis».
- **Con poca altura** (zoom al 200 % o al 400 %, móvil apaisado) el recuadro no
  es fijo: queda arriba del bloque, más compacto, con los dos botones a la
  vista.
- **Lo que solo vale sin cuenta** lleva `data-academy-sin-cuenta`, y su versión
  con cuenta, `data-academy-con-cuenta hidden`. El script cambia uno por otro al
  abrir, en el índice y en la portada.
- **«Cuenta confirmada: Academy desbloqueada»** (`/academy/#cuenta-confirmada`)
  solo sale con la sesión ya confirmada, la misma que abre el candado.

### El índice desde el 28/12/2026 (boceto de Víctor)

`/academy/` ya no abre con «Entiende el RWA, sin humo», la «Ruta gratuita», las
tarjetas de rutas ni la lista larga. Lo que hay ahora, y lo que sustituye a los
párrafos de arriba sobre la sobrelínea, los saltos y el tutorial:

- **Cabecera:** «Academy» y el número real de lecciones publicadas.
- **Tarjeta con foto:** la primera lección que se lee sin cuenta, con su número,
  sus minutos y «Empezar gratis», que la abre. Debajo, la fila «Tutorial 3D ·
  4 pasos», que lleva a `/#explain` (el número está en `PASOS_TUTORIAL`).
- **«Tu recorrido»:** una pestaña por nivel de `academy.json` y una fila por
  lección (número, título corto, minutos y «Sin cuenta» o «Cuenta gratuita»;
  con sesión, esa coletilla desaparece y sale «Lecciones desbloqueadas»). El
  HTML trae los tres niveles seguidos, cada uno con su título, y las pestañas
  ocultas: así se lee sin JavaScript. `assets/academy-20261002.js` los convierte
  en pestañas (flechas, Inicio y Fin; `/academy/#intermedio`, el enlace de las
  migas de cada lección, abre la suya).
- **«Ver mi progreso»:** un plegable con la barra y el recuento de siempre
  (`data-academy-progreso`); no sale de la página.
- **El candado es el mismo** (misma envoltura, mismas marcas, mismo script y la
  misma hoja), pero en el índice **el recuadro va detrás de las lecciones**
  (`htmlCandado` con `cajaDetras`), sin taparlas ni moverlas al quitarse. En el
  bloque de la portada del sitio sigue delante, como estaba.
- **El título corto** de cada fila es `"tituloCorto"` en `academy.json` (44
  caracteres como mucho; el generador se para si falta). Está ahí y no en el
  Markdown para que sustituir un archivo de Eric no lo borre. El título largo
  sigue en la página de la lección y en la portada del sitio. Cada título corto
  nuevo necesita su inglés en `rwadar-movil/lib/idioma-en.js`.
- Los estilos, en `assets/interfaz-20261223.css` (bloque del 28/12/2026).

Con `"publico"` el candado desaparece solo al regenerar (no se escribe ni la
hoja ni el script en el índice). Pruebas:
`rwadar-acceso/academy-candado-navegador.test.mjs` (HTML, script en una VM con
la pasarela de verdad y, si Playwright está instalado, Chromium con el worker
local). La parte de Chromium falla si `rwadar-publicado/` no está construido con
el código de hoy: lanzada sola, ejecuta antes `npm run test:web`.
`probar-precarga.cjs` comprueba que `validarBase` rechaza un índice abierto, sin
`inert` o sin el script del candado.

### Volver a `"publico"`: lo que cambia solo y lo que hay que cambiar a mano

Con `"publico"`, `node rwadar-academy.js` y el worker reabren solos las
lecciones (sin 303, indexables y otra vez en el `sitemap.xml`). El tutorial 3D
es público en los dos modos (decisión de Víctor del 06/11/2026).

**No se revierten solos** y hay que cambiarlos a mano en el mismo cambio:

- **Privacidad** (`rwadar-site/privacidad.html`): los textos que dicen que las
  lecciones de la Academy son gratis *con cuenta* y que «para abrir una lección
  comprobamos tu sesión» (hoy en las líneas 55, 76, 131-134, 170, 223 y 234;
  busca «Academy» en el archivo).
- **Destino tras confirmar el alta** (`rwadar-site/assets/acceso.js`,
  `regresarTrasConfirmar`): sin lección guardada lleva a
  `/academy/#cuenta-confirmada`, que enseña «Cuenta confirmada: Academy
  desbloqueada» (`assets/academy-20261002.js`). En `acceso.js` está además el
  texto «Las lecciones son gratis con cuenta» de `/acceso?volver=/academy/…`.
- **Correo de confirmación** (`rwadar-app/plantillas-auth/confirmar-alta.html`,
  «desbloquea gratis la Academy»), si ya está puesto en Supabase Auth (cambiarlo
  es tocar Supabase en línea: con permiso de Víctor).

**Pruebas que fijan `"cuenta"`** (comprobado el 05/11/2026 cambiando el valor a
`"publico"` y regenerando): fallan hasta que se adapten al otro modo.

- `rwadar-acceso/academy-cuenta.test.mjs`: «el worker lleva el modo y la lista
  cerrada de lecciones de academy.json» y «el worker compilado aplica la puerta
  con sus cabeceras de seguridad y su página 404».
- `rwadar-acceso/compilar.test.mjs`: «una ficha que no está en la lista da 404
  sin pedir a ASSETS su copia de conservación» y «la copia de conservación de
  cualquier otro archivo retirado da 404, salvo en /assets/» (esperan el 404 de
  la puerta en `/academy/no-existe` y `/academy/leccion-borrada`).
- `rwadar-acceso/comprobar-publicado.test.mjs`: «el comprobador de la web
  publicada pasa contra el worker compilado, sin red» y «el arnés local abre la
  lección con la sesión de prueba y la cierra sin ella».
- `probar-web.mjs`: «academy.json declara quién abre las lecciones y hoy es
  "cuenta"», «el sitemap lleva el índice de la Academy y ninguna lección (van
  con cuenta)», «cada lección publicada lleva una sola etiqueta robots con
  noindex; el índice se indexa», «los datos estructurados del índice no anuncian
  lecciones que no se indexan», «el índice y la portada dicen «Gratis con tu
  cuenta»…» y «el worker publicado lleva la puerta de la Academy con la lista
  cerrada de lecciones». Además, al revertir a mano la privacidad, falla
  «privacidad: la Academy es gratuita con cuenta y no guardamos qué lecciones
  lees» (exige «para abrir una lección comprobamos tu sesión»), y en
  `rwadar-acceso/alta-avisos-navegador.test.mjs` las que esperan el destino
  `/academy/#cuenta-confirmada` y el texto «Las lecciones son gratis con
  cuenta», si también se revierten en `acceso.js`.
- `probar-precarga.cjs`: «con "acceso": "cuenta", las 9 lecciones publicadas se
  comprueban por su 303…», tres de los rechazos de «la verificación de
  producción rechaza…» (lección servida a cualquiera, 303 a otra vuelta y 303
  que se puede guardar) y «con "acceso": "publico", una lección vuelve a exigir
  200…» (su producción simulada sigue la puerta de `academy.json`). Este archivo
  se para en el primer fallo.

`npm run test:tools`, `npm run test:mobile`, `probar-fichas.cjs` y el resto de
`npm run test:acceso` pasan con los dos valores.

Para ver la web con la puerta funcionando en local (y hacer capturas):
`node rwadar-acceso/probar-worker-local.mjs --raiz=rwadar-publicado` (ver el
comentario del principio de ese archivo).

## Los botones de las lecciones

Las lecciones escriben botones así: `**[Abrir el radar →]**`. El texto del
botón se busca en `"acciones"` de `academy.json`, que dice a qué destino
lleva. Cada destino tiene un estado:

| Estado | Qué se ve |
|---|---|
| `disponible` | Un botón que lleva al sitio (`web` en la web, `app` en la app) |
| `parcial` | Un botón al radar y una nota que explica qué falta (por ejemplo, el filtro por supervisión) |
| `proximamente` | Una etiqueta «Próximamente», nunca un enlace roto |

Hoy son «Próximamente» el **Evaluador de Viabilidad** y la **checklist del
expediente**. Cuando existan, cambia su estado a `disponible` y pon su ruta.

Un botón a otra lección se escribe `"leccion:slug"`: enlaza si la lección
está publicada y si no, sale «Próximamente».

## El aviso legal

El texto común está en `aviso-legal.md` y es el **único sitio** donde vive. El
generador lo quita de cada lección y deja solo lo propio de esa lección (el
aviso reforzado de las lecciones 4, 7 y 9, o las notas «Sobre los costes»,
«Sobre la liquidez», etc.). Si una lección trae una versión distinta del
texto común, el generador se para y pide unificarla.

El generador avisa también cuando una lección publicada lleva **más de seis
meses** sin revisión legal.

## El progreso del alumno

Sin sincronizar. En la web se guarda en el navegador, separado por cuenta
(`localStorage`, clave `rwadar.academy.v1:<id de la cuenta>`); en la app, en el
dispositivo, y se borra con «Borrar datos del dispositivo». Nunca se envía a
RWAdar: para abrir una lección se comprueba la sesión, pero no se guarda qué
lecciones se leen. La política de privacidad ya lo dice.
