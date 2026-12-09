# App Store (iPhone) · paso a paso para Víctor

Preparado el 09/12/2026 con la app 1.4.3. Lo técnico ya está hecho: la app compila para iPhone (antes
fallaba porque pedía el archivo de Firebase, que en iPhone no existe). Lo que queda son 5 pasos tuyos,
porque piden tu identidad, tu pago o tu cuenta de Apple. Todo lo demás está abajo para copiar y pegar.

## Tus 5 pasos

**1. Date de alta en Apple Developer (99 $ al año).**
Desde el iPhone es lo más fácil: instala la app «Apple Developer»
(https://apps.apple.com/app/apple-developer/id640199958), entra con tu Apple Account, pulsa
**Cuenta › Inscribirse** y elige **Persona física**. Te pedirá tus datos, puede que una foto del DNI, y el pago.
- Tu nombre y apellidos tienen que ser los del DNI (nada de «RWAdar» en el nombre).
- Hace falta la verificación en dos pasos activada (la tienes si usas iPhone con código).
- En la tienda saldrá tu nombre como vendedor. Si un día quieres que salga «RWAdar», habrá que pasar a
  empresa (con número D-U-N-S); se puede cambiar más adelante.
- Apple tarda de unas horas a 2 días en aprobarlo. Te llega un correo.
- Requisitos oficiales: https://developer.apple.com/programs/enroll/

**2. Acepta los acuerdos.** Cuando te aprueben, entra en https://appstoreconnect.apple.com y acepta lo
que te salga arriba (acuerdos de Apple). La app es gratis: **no** hace falta poner banco ni impuestos.

**3. Crea la cuenta de prueba para el revisor de Apple.** En https://rwadar.app crea una cuenta con
`rwadares+apple@gmail.com` (llega a rwadares@gmail.com), confírmala y apunta la contraseña. Solo la verá
Apple.

**4. Compila y sube la app (en el PC).** Abre la carpeta `rwadar-movil` del proyecto y haz doble clic en
**`subir-iphone.cmd`**. Cuando pregunte, pulsa Intro y, cuando pida la cuenta de Apple, escribe tu correo
de Apple, tu contraseña y el código que te llega al iPhone. Tarda unos 30 minutos. Si algo falla, haz una
captura y mándamela.

**5. Rellena la ficha y envíala a revisión.** En https://appstoreconnect.apple.com/apps › RWAdar, copia lo
de la sección «Para copiar y pegar» de abajo. Antes de enviarla, instálala en tu iPhone desde
**TestFlight** (https://apps.apple.com/app/testflight/id899247664) y hazle 4 capturas (Inicio, Ofertas, una
ficha y Noticias). Mándamelas y te las devuelvo con el tamaño que pide Apple. Luego pulsa **Enviar para
revisión**. Apple suele contestar en 1 o 2 días.

---

## Para copiar y pegar en App Store Connect

### Información de la app
| Campo | Qué poner |
|---|---|
| Nombre | «RWAdar» |
| Subtítulo (máx. 30) | «Radar de activos tokenizados» |
| Categoría principal | Finanzas |
| Categoría secundaria | Noticias |
| Idioma principal | Español (España) |
| Bundle ID | com.rwadar.app (ya viene puesto) |
| SKU | «rwadar-ios» |
| Precio | Gratis |

### Ficha de la versión 1.4.3
**Texto promocional** (máx. 170):
«Ofertas y plataformas de activos tokenizados de todo el mundo, con sus fuentes, fechas y riesgos. Gratis y
en español.»

**Descripción:** la misma que en Google Play
([`../tienda-play/PASO-A-PASO.md`](../tienda-play/PASO-A-PASO.md), «Descripción completa»).

**Palabras clave** (máx. 100, sin espacios tras las comas):
«tokenización,RWA,tokens,activos tokenizados,inmuebles,bonos,blockchain,fintech,radar,plataformas»

**URL de soporte:** «https://rwadar.app» · **URL de marketing:** «https://rwadar.app»
**Copyright:** «2026 RWAdar»
**Novedades de esta versión:** «Primera versión de RWAdar para iPhone.»

### Información para la revisión de Apple
- Inicio de sesión necesario: **Sí** › usuario `rwadares+apple@gmail.com` y su contraseña.
- Contacto: tu nombre, tu teléfono y «rwadares@gmail.com».
- Notas (pegar tal cual):
  «RWAdar es un catálogo informativo y gratuito de plataformas y ofertas de activos tokenizados, con sus
  fuentes y riesgos. No abre cuentas de inversión, no recibe dinero, no ejecuta órdenes, no custodia
  activos ni ofrece asesoramiento. La cuenta sirve para guardar el registro manual de inversiones del
  usuario («Mis inversiones») y sus avisos; se puede borrar desde la app en Perfil › Borrar mi cuenta. La
  ubicación solo se usa una vez, al pulsar "Usar mi ubicación" en el mapa, y no sale del teléfono.»

### Privacidad de la app (App Store Connect › Privacidad de la app)
- URL de la política: «https://rwadar.app/privacidad»
- ¿Recoges datos? **Sí.** Marca solo estos. En todos: **Rastreo = No**.

| Tipo de dato | ¿Vinculado a la persona? | Para qué |
|---|---|---|
| Información de contacto › **Correo electrónico** | Sí | Funcionalidad de la app |
| Información de contacto › **Nombre** | Sí | Funcionalidad de la app |
| Información financiera › **Otra información financiera** (lo que el usuario anota en «Mis inversiones») | Sí | Funcionalidad de la app |
| Contenido del usuario › **Otro contenido del usuario** (las plataformas que sigue) | Sí | Funcionalidad de la app |
| Identificadores › **ID del dispositivo** (para enviar las notificaciones) | Sí | Funcionalidad de la app |
| Datos de uso › **Interacción con el producto** (visitas anónimas a fichas, sin cuenta) | No | Analíticas |

No marques ubicación (no sale del teléfono), contactos, fotos, historial, compras ni identificadores de
publicidad.

### Clasificación por edades (cuestionario)
Todo **No / Ninguno** (violencia, sexo, lenguaje, drogas, apuestas, terror, temas médicos, contenido
generado por usuarios, chat, navegador web sin restricciones). Al final, como la app es solo para mayores
de 18 años, elige **«18+»** en «Edad mínima de la app» si te lo ofrece.

### Cumplimiento de la UE (Ley de Servicios Digitales)
Apple obliga a decir si eres **«comerciante»**. RWAdar es un proyecto con intención de negocio, así que
lo honrado es marcar **Sí, soy comerciante**. Como persona física, Apple **enseñará en la ficha de la UE**
una dirección, un teléfono y un correo. Pon «rwadares@gmail.com» y, si no quieres tu casa a la vista,
un **apartado de correos** (Apple lo admite para esto). Más información:
https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements

### Cifrado (exportación)
Ya está respondido dentro de la app (`ITSAppUsesNonExemptEncryption = false`): Apple no lo preguntará.

---

## Notas técnicas (para Claude y Codex)
- `app.config.js` solo exige `GOOGLE_SERVICES_JSON` en compilaciones de Android; en iPhone
  (`EAS_BUILD_PLATFORM=ios`) los avisos van por APNs con la clave que EAS crea en el paso 4.
- `app.json`: `ios.buildNumber` «1» (súbelo a mano en cada compilación nueva de iPhone, como `versionCode`
  en Android), `supportsTablet: false` (así Apple no pide capturas ni revisión de iPad) y el manifiesto de
  privacidad (`NSPrivacyTracking: false`, `UserDefaults` CA92.1). Comprobado con `expo prebuild --platform
  ios` en Linux: Info.plist con Face ID, ubicación «al usarse», cifrado y versión 1.4.3 (1).
- La primera compilación de iPhone tiene que ser interactiva (EAS crea el certificado con la cuenta de
  Apple). Las siguientes pueden ir por GitHub Actions si se añade `--platform ios` a `compilar-app.yml`.
- **Las OTA:** `ota-android.yml` publica solo para Android. En cuanto la app de iPhone esté en la tienda,
  las OTA deben salir también para iOS (`--platform all`), con la misma `runtimeVersion` 1.4.3.
- **Riesgo de revisión:** la app exige cuenta para ver el catálogo. Apple (norma 5.1.1) puede pedir que lo
  que no depende de la cuenta se vea sin entrar. Si lo pide, la respuesta es dejar el catálogo abierto en
  la app y la cuenta solo para «Mis inversiones» y los avisos (decisión de Víctor).
