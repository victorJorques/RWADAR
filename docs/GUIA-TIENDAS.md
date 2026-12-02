# RWAdar en Google Play y en la App Store, paso a paso

*Guía para Víctor · 2 de diciembre de 2026.* Va **después** del servidor
propio ([`GUIA-SERVIDOR-PROPIO.md`](GUIA-SERVIDOR-PROPIO.md)): la app que se
suba a las tiendas tiene que llamar ya a `api.rwadar.app`, y la privacidad
tiene que decir dónde están los datos de verdad. Subirla antes obligaría a
cambiarlo todo otra vez a las pocas semanas.

Las normas citadas se leyeron el 02/12/2026 en las páginas oficiales de
Google y Apple (enlaces al final). Cambian a menudo: Claude las vuelve a
mirar el día que empieces.

---

## Lo que tienes que decidir antes de pagar nada

1. **¿Te contestaron Google y Apple?** En septiembre se les preguntó si
   RWAdar puede publicarse como persona física. Busca en tu correo (el de la
   cuenta y `rwadares@gmail.com`) «Google Play Console» y «Apple Developer».
   Si hay respuesta, pásasela a Claude antes de seguir.
2. **Tu nombre a la vista.** En las dos tiendas, con cuenta de persona
   física, **se ve tu nombre legal**: Apple lo pone como vendedor de la app;
   Google enseña el nombre de desarrollador («RWAdar»), **tu nombre legal, el
   país y el correo** (y la dirección completa si algún día se cobra). Para
   que solo salga «RWAdar» hace falta una empresa con número D-U-N-S. Tú
   dijiste que no querías tu nombre en la primera capa: con persona física no
   hay forma de evitarlo.
3. **¿Eres «comerciante» (DSA)?** Las dos tiendas obligan a declarar si
   publicas como comerciante (*trader*) en la UE. Si dices que sí, enseñan
   tu **dirección, teléfono y correo** (en Google, desde el 01/03/2027). Hoy
   RWAdar no tiene ingresos; si piensa cobrar a las plataformas, quizá lo
   seas. Es la misma consulta pendiente con el abogado sobre los ingresos:
   decídelo con él. Declarar «no comerciante» siéndolo puede traer sanciones.
4. **Un Android a mano.** Google pide a las cuentas personales nuevas
   **verificar que tienes un móvil Android** con su app *Play Console*. Tú
   usas iPhone: sirve uno prestado o barato, solo para ese paso (y para
   probar la app).

## Cuánto cuesta y cuánto tarda

| | Precio | Tiempo hasta estar publicada |
|---|---|---|
| Google Play | 25 $ una sola vez | 3–5 semanas: verificación, **14 días de prueba cerrada** obligatoria y revisión |
| App Store | 99 $ al año (se cobra en euros al pagar; ronda los 99 €) | 1–3 semanas: alta, TestFlight y revisión |

## Quién hace qué

| Tú | Claude (con tu orden para compilar y enviar) |
|---|---|
| Crear las cuentas, pagar, verificar tu identidad, aceptar contratos | Preparar la versión de tienda de la app (sin el aviso de «descarga el APK de GitHub») |
| Declaraciones legales (comerciante, contenido) con los textos que te deje Claude | Textos de la ficha, capturas, imagen de presentación y respuestas de privacidad |
| Buscar 12 probadores con Android (Google) | Compilar con EAS y subirla (`eas build` / `eas submit`) |
| Probarla en tu iPhone con TestFlight | Cuenta de prueba para los revisores y avisar de la novedad al salir |

Claude y Codex **nunca** rellenan datos personales, bancarios ni de
identidad: esa parte es solo tuya.

---

## Google Play

### G1 · Crear la cuenta de desarrollador (20 minutos + verificación)

1. Entra en <https://play.google.com/console/signup> con la cuenta de
   Google que quieras usar para RWAdar.
2. Tipo de cuenta: **Personal** (para «Organización» hace falta empresa y
   número D-U-N-S). Ojo: Google exige cuenta de organización a quien presta
   ciertos servicios financieros; RWAdar solo informa, pero es justo lo que
   se le preguntó a soporte (punto 1 de arriba).
3. Nombre de desarrollador: `RWAdar`. Correo de contacto: `rwadares@gmail.com`.
4. Paga los 25 $ con una tarjeta **a tu nombre** (no de prepago) y
   **verifica tu identidad** (DNI). Si la verificación falla, Google no
   devuelve la cuota: que el nombre coincida exactamente con el del DNI.
5. Instala la app **Google Play Console** en el móvil Android, entra con la
   misma cuenta y sigue el paso **«Verificar el acceso a un dispositivo
   Android»**.
6. Verifica tu teléfono cuando te lo pida.

✅ En la Consola tienes que ver tu cuenta sin avisos pendientes de
verificación.

### G2 · Registrar el paquete de la app (también salva el APK de GitHub)

Android va a exigir que **toda** app esté registrada por un desarrollador
verificado, también la que se instala fuera de Play (nuestro APK de GitHub).
Hoy (desde el 30/09/2026) solo se aplica en Brasil, Indonesia, Singapur y
Tailandia; **en 2027 llega a todo el mundo**. Sin registro, el APK de GitHub
dejaría de instalarse en los móviles normales de España (solo con un
procedimiento «avanzado» muy incómodo).

- La identidad de G1 ya vale. Las apps que se publican en Play se registran
  solas; la de GitHub se registra en la misma Play Console demostrando que
  tenemos su llave de firma (un APK firmado). La llave la guarda EAS y Claude
  prepara la prueba. Como en G6 se usa la misma llave, queda todo cubierto.

### G3 · Crear la app en la Consola (10 minutos)

**Crear app** → Nombre `RWAdar` · Idioma español (España) · **Aplicación**
· **Gratis** → acepta las declaraciones.

### G4 · «Contenido de la aplicación» (30 minutos, con los textos de Claude)

En **Panel › Configurar tu aplicación** sale una lista. Claude te dejará las
respuestas escritas en un documento; tú las pegas:

| Apartado | Qué se contesta (lo prepara Claude) |
|---|---|
| Política de privacidad | `https://rwadar.pages.dev/privacidad` |
| Acceso a la app | Hay que iniciar sesión: una **cuenta de prueba** ya confirmada (Claude la crea en nuestro servidor) |
| Anuncios | No tiene anuncios |
| Clasificación de contenido | Cuestionario (informativa, sin violencia ni compras) |
| Público objetivo | Mayores de 18 |
| Seguridad de los datos (*Data safety*) | Correo, nombre opcional, cartera manual, lista de seguimiento, identificador de notificaciones, Firebase; cifrado en tránsito; se puede borrar la cuenta |
| Borrado de la cuenta | Dentro de la app (Perfil › Borrar mi cuenta) y por web: `https://rwadar.pages.dev/privacidad#derechos` |
| Funciones financieras | **Obligatorio aunque no haya ninguna.** Ojo: entre las categorías está «Stock trading and portfolio management», y la app tiene «Mis inversiones» (un registro manual). Se decide con la respuesta de soporte y leyendo la política de servicios financieros; nunca se declara una licencia que no tenemos |
| Comerciante (DSA) | Lo que decidiste arriba. En las cuentas nuevas se declara al crearlas (*Manage account › Account details › About you*); las demás, antes del **01/02/2027** |

### G5 · La ficha (Claude la deja lista)

Descripción corta (80 letras), descripción larga, icono 512 × 512, **imagen
de presentación 1024 × 500** (no existe todavía) y al menos 2 capturas del
móvil (las de septiembre enseñan una app vieja: se rehacen).

### G6 · La versión para Play (Claude, con tu orden «compila para Play»)

Claude compila un **AAB** con el flujo «Compilar app Android», perfil
`production`, ya apuntando a `api.rwadar.app` y **sin el aviso de
«descarga la versión nueva de GitHub»** (Play no permite que una app se
actualice por fuera). Ya cumple lo que pide Play en 2026 (Android 16, API 36).

**Antes, Claude separa la versión de Play de la de GitHub:** hoy las dos
compilaciones reciben las mismas actualizaciones automáticas (canal
`production`), y el aviso de «descarga el APK» va en esas actualizaciones.
Sin separar, la primera OTA normal devolvería el aviso a la app de Play, que
Play puede retirar. La versión de Play lleva su propio canal (`play`), un
número de versión mayor que el APK (25 o más) y el aviso apagado en ese
canal; el flujo «OTA Android» publica cada OTA en los dos canales. Sin esto,
no se sube.

**Lo más importante de Google Play para RWAdar: la llave de firma.** Android
solo deja actualizar una app si viene firmada con la misma llave. Al
configurar la firma de Play (*Play App Signing*) en la primera versión, hay
que elegir **«Change key / Usar mi propia clave»** y subir **la misma llave
del APK de GitHub** (Claude la saca de EAS y la prepara con la herramienta
PEPK de Google). Así quien tiene el APK de GitHub puede pasarse a Play sin
desinstalar. Si se deja que Google genere una llave nueva, ya no tiene
arreglo después de la prueba abierta o de producción.

### G7 · Prueba cerrada: 12 personas durante 14 días (lo más lento)

Para cuentas personales nuevas, Google exige **al menos 12 probadores que
sigan apuntados 14 días seguidos** antes de dejarte publicar.

1. En la Consola: **Probar › Prueba cerrada › Crear canal**; sube el AAB de
   G6 (o Claude lo sube).
2. Probadores: crea una lista con 12 correos de Gmail de personas con
   Android (familia, amigos, Eric…). **Mejor 15**, por si alguno se borra.
3. Mándales el enlace de la prueba: tienen que pulsar **«Hacerme
   probador»**, instalar la app desde Play y **no desapuntarse** en 14 días.
4. A los 14 días, en el Panel aparece **«Solicitar acceso a producción»**:
   contesta las preguntas sobre la prueba (Claude te ayuda).

### G8 · Producción y aviso

Envías a revisión (unos días; a veces más). Cuando esté publicada, Claude
lanza **«Avisar novedad»** con gancho, como siempre.

---

## App Store (iPhone)

### A1 · Apple Developer Program (15 minutos, desde tu iPhone)

1. Instala la app **Apple Developer** en el iPhone.
2. **Cuenta › Inscribirse** con tu Apple ID (con verificación en dos pasos).
3. Tipo: **Individual / Persona física**. Escanea tu DNI cuando lo pida.
4. Paga la cuota anual (99 $, en euros al pagar).

✅ En <https://developer.apple.com/account> tiene que poner que la
membresía está activa (puede tardar hasta 48 h).

### A2 · Comerciante (DSA) y contratos (5 minutos)

En <https://appstoreconnect.apple.com> › **Business › Agreements ›
Compliance › Digital Services Act**: declara si eres comerciante (lo decidido
arriba; si lo eres, Apple verifica y publica dirección, teléfono y correo).
Sin esa declaración, Apple **no publica apps en la UE**. El contrato de apps
gratuitas ya va aceptado.

### A3 · Crear la app (5 minutos)

1. Primero, el identificador: <https://developer.apple.com/account> ›
   **Certificates, Identifiers & Profiles › Identifiers › +** › **App IDs** ›
   **App** › descripción `RWAdar`, *Bundle ID* **Explicit**
   `com.rwadar.app`, marca **Push Notifications** › **Register**.
2. App Store Connect › **Apps › + › Nueva app**: plataforma iOS · nombre
   `RWAdar` · idioma español · identificador del paquete `com.rwadar.app`
   (el del punto 1) · SKU `rwadar`.

### A4 · Una llave para que Claude pueda compilar (5 minutos)

Para compilar la app de iPhone no hace falta un Mac: la compila Expo en la
nube. Pero necesita permiso en tu cuenta de Apple:

1. App Store Connect › **Usuarios y acceso › Integraciones › App Store
   Connect API** › **+**. Nombre `EAS RWAdar`, acceso **App Manager**.
2. **Descarga** el archivo `.p8` (solo se puede una vez) y apunta el **ID de
   la clave** y el **ID del emisor** (*Issuer ID*).
3. **La de las notificaciones (APNs)** es otra llave: en
   <https://developer.apple.com/account> › **Keys › +**, nombre
   `RWAdar push`, marca **Apple Push Notifications service (APNs)** ›
   Continue › Register › **Download** (solo se puede una vez). Apunta su
   **Key ID**.
4. Apunta tu **Team ID** (developer.apple.com/account › *Membership
   details*).
5. Guárdalo todo en GitHub (repositorio › Settings › Secrets and variables ›
   Actions › New repository secret): `ASC_KEY_P8` (el contenido del primer
   archivo), `ASC_KEY_ID`, `ASC_ISSUER_ID`, `APNS_KEY_P8` (el contenido del
   segundo), `APNS_KEY_ID` y `APPLE_TEAM_ID`. **No los pegues en el chat.**

### A5 · La versión de iPhone (Claude, con tu orden «compila para iPhone»)

Claude prepara el flujo de compilación de iPhone (hoy solo existe el de
Android), crea con esas llaves los certificados y configura las
notificaciones, compila en la nube de Expo (plan gratuito: 15 compilaciones de
iPhone al mes, con cola lenta) y la sube a **TestFlight**. Antes de enviarla hay que
decidir tres cosas que suelen hacer que Apple la rechace:

| Riesgo | Por qué | Propuesta |
|---|---|---|
| **Pide cuenta para todo** (desde la 1.4.1) | Apple no deja exigir registro si lo principal no depende de la cuenta (norma 5.1.1) | En la versión de iPhone, ver catálogo, plataformas y noticias sin cuenta, como en la web |
| **Tema financiero y cripto** | Apple pide que las apps de servicios financieros regulados las publique una empresa (5.1.1 ix), y que las de «invertir o gestionar dinero» las publique la entidad que presta el servicio (3.2.1 viii). «Mis inversiones» puede confundir al revisor | Dejar claro en la ficha y en las notas al revisor que es un radar informativo: no vende, no invierte, no custodia, y «Mis inversiones» es una libreta manual. Es el mayor riesgo de rechazo |
| **«Solo enlaces» o una web envuelta** | La 4.2 rechaza apps que son una web reempaquetada o una colección de enlaces (los catálogos sí se admiten) | Que el revisor vea lo propio de la app: fichas, filtros, cartera, avisos. Revisar qué pantallas son una vista web (el explicador, la Ficha clara) |
| **iPad** | La app dice que sirve para iPad: entonces piden capturas de iPad | Quitar el iPad de momento (solo iPhone) |

Borrar la cuenta desde la app (norma 5.1.1 v): **ya está** (Perfil › Borrar
mi cuenta), y en el servidor propio funciona (ensayado el 02/12/2026).

### A6 · Probarla en tu iPhone (TestFlight)

Antes, en App Store Connect › **TestFlight › Pruebas internas › +**, crea
un grupo `RWAdar` y **añádete** (si no, no llega ninguna invitación). Luego
instala la app **TestFlight** en el iPhone, acepta la invitación que te
llegará por correo y prueba: entrar, catálogo, ficha, cartera, avisos, borrar una cuenta
de prueba. Si algo falla, pásale captura a Claude.

### A7 · Ficha y envío a revisión

Claude te deja: descripción, palabras clave, capturas de iPhone 6,9", la
categoría (**Finanzas** o **Noticias**), la **etiqueta de privacidad**
(lo mismo que *Data safety*) y las notas al revisor con la cuenta de prueba.
Tú pulsas **Enviar a revisión**. Al salir, «Avisar novedad».

---

## Fuentes oficiales (leídas el 02/12/2026)

- Google Play · requisitos de prueba para cuentas personales nuevas (12
  probadores, 14 días): <https://support.google.com/googleplay/android-developer/answer/14151465>
- Google Play · requisitos de Play Console (tipo de cuenta, verificación del
  dispositivo Android): <https://support.google.com/googleplay/android-developer/answer/10788890>
- Google Play · declaración de funciones financieras (todas las apps):
  <https://support.google.com/googleplay/android-developer/answer/13849271>
- Google Play · estado de comerciante (DSA): <https://support.google.com/googleplay/android-developer/answer/17594752>
- Google Play · alta y verificación de la cuenta: <https://support.google.com/googleplay/android-developer/answer/6112435>
- Google Play · borrado de la cuenta (dentro de la app y por web): <https://support.google.com/googleplay/android-developer/answer/13327111>
- Android · verificación de desarrolladores (también fuera de Play):
  <https://developer.android.com/developer-verification>
- Apple · inscripción en el Developer Program y cuota:
  <https://developer.apple.com/programs/enroll/>
- Apple · estado de comerciante en la UE (DSA): App Store Connect Help ›
  *Manage compliance information* › *Digital Services Act*
- Apple · normas de revisión (4.2, 5.1.1): <https://developer.apple.com/app-store/review/guidelines/>
