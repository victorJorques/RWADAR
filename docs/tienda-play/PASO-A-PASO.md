# Google Play · paso a paso para Víctor

Todo está listo para copiar y pegar. Lo que va entre comillas angulares (« ») se escribe tal cual.
Preparado el 06/12/2026 y puesto al día el 08/12/2026 con la app 1.4.3 (código 25), la misma que ya recibe las OTA.

> **Ojo:** la app «Play Console» del móvil solo enseña apps ya publicadas («No tienes apps publicadas en esta
> cuenta»). Crear la app y subir el archivo se hace en el navegador: https://play.google.com/console

## 0. Antes de empezar

- **Archivo de la app:** `rwadar-production.aab` (1.4.3, código 25), compilado el 08/12/2026:
  https://expo.dev/artifacts/eas/DrfNbVUfPbdoayrTUVMpltElPLuwpC6lkgdNHVMW7U8.aab
  (si el enlace ya no baja, pide otro: se vuelve a compilar en un cuarto de hora).
- **Cuenta de prueba para los revisores de Google.** La app pide entrar con una cuenta. Crea una en
  https://rwadar.app con un correo tuyo de prueba (por ejemplo `rwadares+revision@gmail.com`, que llega a
  rwadares@gmail.com), confírmala y apunta el correo y la contraseña. Solo los verá Google.
- **Capturas del móvil:** abre la app en tu Android y haz 4 capturas (Inicio, la lista de ofertas, una
  ficha y Noticias). Mándamelas y te las devuelvo con el tamaño que pide Google.

## 1. Crear la app

Play Console › **Crear aplicación**

| Campo | Qué poner |
|---|---|
| Nombre | «RWAdar» |
| Idioma predeterminado | Español (España) – es-ES |
| App o juego | App |
| Gratis o de pago | Gratis |
| Declaraciones | Marca las dos casillas (políticas y leyes de exportación de EE. UU.) |

## 2. Prueba cerrada (los 12 probadores)

Menú › Probar y publicar › Pruebas › **Prueba cerrada** › Crear canal (o usa «Alpha»).

1. **Probadores:** «Crear lista de correo» › nombre «Probadores RWAdar» › pega los 12 Gmail (uno por línea).
2. **Crear versión:**
   - Te preguntará por la **firma de la app**: deja **«Usar la clave de firma generada por Google»**
     (lo recomendado). Así Google guarda la llave de la app.
   - Sube `rwadar-production.aab`.
   - Nombre de la versión: «1.4.3 (25)».
   - Notas de la versión: «Primera versión de RWAdar en Google Play.»
3. **Revisar versión › Iniciar lanzamiento en prueba cerrada.**
4. Copia el **enlace para unirse a la prueba** y mándaselo a los 12. Cada uno lo abre con su Gmail,
   pulsa «Convertirme en probador» e instala la app desde Play. **Tienen que tenerla instalada 14 días.**

> Quien tenga ya instalada la app descargada de la web (el APK) tendrá que desinstalarla antes de instalar
> la de Play: las dos tienen el mismo nombre de paquete pero distinta firma.

## 3. Contenido de la app (menú › Política › Contenido de la app)

### Política de privacidad
«https://rwadar.app/privacidad»

### Acceso a la app
- «Toda la funcionalidad o parte de ella está restringida» › Añadir instrucciones:
  - Nombre: «Cuenta de revisión»
  - Usuario: el correo de la cuenta de prueba · Contraseña: la suya
  - Instrucciones: «Abre la app, pulsa Entrar y escribe este correo y contraseña. No hace falta ningún código
    adicional.»

### Anuncios
«No, mi aplicación no contiene anuncios.»

### Clasificación de contenido
- Correo: rwadares@gmail.com · Categoría: **«Todas las demás categorías»** (no es juego ni red social).
- A todo lo de violencia, sexo, lenguaje, drogas, juego con dinero: **No**.
- ¿Los usuarios pueden interactuar o intercambiar contenido? **No.**
- ¿Comparte la ubicación del usuario con otros? **No.**
- ¿Permite comprar productos digitales? **No.**

### Público objetivo
- Edades: **solo «18 años o más»**.
- ¿Puede atraer a niños? **No.**

### Aplicación de noticias
«No». RWAdar es un catálogo de plataformas y ofertas; las noticias son una sección secundaria.

### Seguridad de los datos
1. ¿Recoge o comparte datos de usuario? **Sí.**
2. ¿Todos los datos se cifran en tránsito? **Sí.**
3. ¿Cómo pueden pedir que se eliminen? **Desde la app (Perfil › Borrar mi cuenta)** y escribiendo a
   rwadares@gmail.com.
4. URL para eliminar la cuenta: «https://rwadar.app/privacidad#derechos»

Marca estos tipos de datos. En todos: **Recogido = Sí · Compartido = No** (Supabase, Expo y Firebase son
proveedores que trabajan por encargo, eso no cuenta como «compartir») · **Tratado de forma efímera = No**.

| Tipo de dato | ¿Obligatorio u opcional? | Para qué |
|---|---|---|
| Información personal › **Dirección de correo electrónico** | Obligatorio | Funcionalidad de la app; Gestión de la cuenta |
| Información personal › **Nombre** | Opcional | Gestión de la cuenta |
| Información financiera › **Otra información financiera** (el registro de inversiones que escribe el usuario) | Opcional | Funcionalidad de la app |
| Actividad en la app › **Otras acciones** (las plataformas que sigue) | Opcional | Funcionalidad de la app |
| Dispositivo u otros identificadores › **Dispositivo u otros identificadores** (identificador para enviar notificaciones) | Opcional | Funcionalidad de la app |

No marques: ubicación, contactos, fotos, audio, archivos, calendario, salud, mensajes, historial web,
identificadores de publicidad. La app no los recoge.

**Ubicación (desde la 1.4.3):** la app tiene el permiso de ubicación **aproximada** y Google lo verá en el
archivo. Aun así **no se marca** en este formulario: para Google «recoger» es sacar el dato del teléfono, y
aquí la posición se usa una vez en el propio teléfono, al pulsar «Usar mi ubicación», para ordenar las ofertas
por distancia; no se guarda ni se envía. Si Google pregunta por el permiso, esa es la respuesta. No hay
ubicación exacta ni en segundo plano, así que no sale el formulario de «Permisos de ubicación».

### Funciones financieras
Marca **«Otro»** y pega:

«RWAdar es un catálogo informativo y gratuito de plataformas y ofertas de activos tokenizados, con sus
fuentes, supervisión y riesgos. No abre cuentas de inversión, no recibe dinero, no ejecuta órdenes, no
custodia activos ni ofrece asesoramiento personalizado. Los usuarios pueden anotar a mano sus propias
inversiones para consultarlas; esos datos no proceden de ningún proveedor.»

> Si el formulario no deja «Otro» solo, añade también la opción más cercana a «gestión de finanzas
> personales / seguimiento». Si Google pide una licencia, **para y dímelo**: no hay que inventar ninguna.

### Aplicación gubernamental · Salud · Identificación de rostros/COVID
Todo **No**.

## 4. Ficha de Play Store (menú › Crecer › Presencia en Play Store › Ficha principal)

**Nombre:** «RWAdar»

**Descripción breve** (máximo 80):
«El radar de RWA: ofertas y plataformas tokenizadas, con fuentes y riesgos.»

**Descripción completa:**

«RWAdar es el radar de los activos tokenizados del mundo real (RWA): inmuebles, deuda, fondos, acciones,
materias primas e infraestructura, en un solo lugar y en español.

Qué encontrarás:
• Las ofertas tokenizadas que seguimos, con sus cifras y la fecha de cada dato.
• Más de 100 plataformas de tokenización de todo el mundo: quién está detrás, qué supervisión consta y
quién puede acceder.
• Las fuentes oficiales de cada ficha, para que lo compruebes tú.
• Noticias del sector, explicadas en lenguaje llano.
• RWAdar Academy: lecciones gratuitas para entender la tokenización.
• Calcula tus números: una calculadora para hacer tus propias cuentas.
• Avisos en el móvil cuando entra algo nuevo en el radar, si los activas.

Para usar la app necesitas una cuenta gratuita con tu correo. Es solo para mayores de 18 años.

RWAdar es un radar informativo e independiente: no emite activos, no recibe dinero, no tramita
inversiones ni ofrece asesoramiento financiero. Aparecer en el radar es gratis y no es una recomendación.
Consulta las condiciones de cada proveedor. Un activo tokenizado conserva sus riesgos y puedes perder
dinero.»

**Gráficos:**
- Icono: `docs/tienda-play/icono-512.png`
- Imagen destacada: `docs/tienda-play/imagen-destacada-1024x500.png`
- Capturas de teléfono: las 4 que te devuelvo ajustadas.

**Ajustes de la ficha** (menú › Presencia en Play Store › Configuración de la tienda):
- Categoría: **Finanzas** · Etiquetas: «Finanzas», «Noticias financieras» si aparecen.
- Correo: «rwadares@gmail.com» · Sitio web: «https://rwadar.app»

## 5. Países
Menú › Probar y publicar › Producción › Países o regiones: empieza por **España** y los países de
Latinoamérica. Se pueden añadir más después.

## 6. Pasados los 14 días
Menú › Panel › **«Solicitar acceso a producción»**. Google pregunta cómo fue la prueba; las respuestas te
las preparo ese día. Después revisa en unos días y RWAdar sale en Play Store.
