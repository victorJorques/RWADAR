# RWAdar en Google Play y en la App Store, paso a paso

*Guía para Víctor · 3 de diciembre de 2026.* Cada paso dice qué pulsar,
con su enlace directo, qué tienes que ver y qué hacer si no sale. **No hace
falta dominio propio ni servidor propio**: las tiendas solo piden enlaces que
funcionen (privacidad, borrar la cuenta, soporte), y `rwadar.pages.dev` vale.
Cuando esté `rwadar.app` ([`GUIA-DOMINIO.md`](GUIA-DOMINIO.md)), se cambian
los enlaces de las fichas en un minuto. La app sigue con la base de datos de
siempre.

> **Truco para ganar tiempo:** las cuentas (G1 y A1) puedes crearlas **hoy
> mismo**, aunque el dominio no esté listo. Google y Apple tardan de horas a
> varios días en verificar tu identidad, y Google exige además 14 días de
> prueba. Cuanto antes empiece el reloj, antes sale la app.

Las normas se leyeron el 02/12/2026 en las páginas oficiales (enlaces al
final). Cambian a menudo: Claude las vuelve a mirar el día que envíes.

---

## Antes de pagar: 4 cosas que decides tú (5 minutos)

1. **¿Te contestaron Google y Apple?** En septiembre se les preguntó si
   RWAdar puede publicarse como persona física. Busca en Gmail:
   👉 <https://mail.google.com/mail/u/0/#search/%22Play+Console%22+OR+%22Apple+Developer%22>
   (y lo mismo en `rwadares@gmail.com`). Si hay respuesta, pásasela a Claude
   antes de pagar.
2. **Tu nombre se va a ver.** Con cuenta de persona física, Apple pone **tu
   nombre legal** como vendedor de la app, y Google enseña el nombre
   «RWAdar» **más tu nombre legal, el país y el correo**. Para que solo
   salga «RWAdar» hace falta una empresa con número D-U-N-S. Si te parece
   bien, sigue.
3. **¿Eres «comerciante»?** Las dos tiendas te lo preguntan (ley europea de
   servicios digitales). Si dices que sí, enseñan **tu dirección, teléfono y
   correo**. Hoy RWAdar no cobra nada; si va a cobrar a las plataformas,
   seguramente lo seas. Decídelo con el abogado (es la misma consulta que la
   de los ingresos). Mentir aquí puede traer sanciones.
4. **Un móvil Android prestado.** Google obliga a las cuentas personales
   nuevas a demostrar que tienen un Android (con la app Play Console). Te
   vale el de cualquier familiar, solo para ese paso.

## Cuánto cuesta y cuánto tarda

| | Precio | Hasta estar publicada |
|---|---|---|
| Google Play | **25 $, una sola vez** | 3–5 semanas (verificación, **14 días de prueba obligatoria** y revisión) |
| App Store | **99 $ al año** (se cobra en euros, ronda los 99 €) | 1–3 semanas (alta, prueba en tu iPhone y revisión) |

## Quién hace qué

| Tú (piden tu identidad, tu tarjeta o tu firma) | Claude (con tu orden para compilar y enviar) |
|---|---|
| Crear las cuentas, pagar, verificar tu identidad | Preparar la versión de tienda de la app |
| Pegar las respuestas que te deje Claude | Textos, capturas, imágenes y respuestas de privacidad |
| Buscar 12 probadores con Android (Google) | Compilar la app y subirla |
| Probar la app en tu iPhone | Avisar de la novedad cuando salga |

Claude **nunca** rellena datos personales, bancarios ni de identidad.

---

# GOOGLE PLAY

## G1 · Crear la cuenta de Google Play (20 minutos + verificación) · puede ser HOY

1. Abre el alta de desarrolladores con la cuenta de Google que quieras usar
   para RWAdar:
   👉 <https://play.google.com/console/signup>
2. **Tipo de cuenta:** elige **Personal / Para uso propio** (la de
   «Organización» pide empresa y número D-U-N-S).
3. **Nombre de desarrollador:** `RWAdar`.
4. **Correo de contacto:** `rwadares@gmail.com`.
5. **Pago:** 25 $ con una tarjeta **a tu nombre** (no de prepago).
6. **Identidad:** sube tu DNI. Que el nombre sea **exactamente** el del DNI:
   si la verificación falla, Google no devuelve los 25 $.
7. **Teléfono:** verifícalo con el código que te llega por SMS.
8. **Comerciante:** contesta lo que decidiste en el punto 3 de arriba.
9. **El Android prestado:** instala en él la app *Google Play Console*:
   👉 <https://play.google.com/store/apps/details?id=com.google.android.apps.playconsole>
   Entra con **tu** cuenta de Google y sigue «**Verificar el acceso a un
   dispositivo Android**». Después puedes cerrar sesión en ese móvil.

✅ **Tienes que ver** en 👉 <https://play.google.com/console> tu cuenta sin
avisos rojos de verificación (puede tardar de horas a unos días).

➡️ **Dile a Claude: «cuenta de Google creada».**

## G2 · Crear la ficha vacía de la app (10 minutos)

1. 👉 <https://play.google.com/console> › botón **Crear aplicación**.
2. Nombre: `RWAdar` · Idioma: **español (España)** · **Aplicación** (no
   juego) · **Gratis**.
3. Marca las dos casillas de declaraciones › **Crear aplicación**.

## G3 · Las preguntas de «Contenido de la aplicación» (30 minutos)

En la app recién creada: menú **Panel** › **Configurar tu aplicación**.
Sale una lista de apartados. Claude te deja un documento con **la respuesta
exacta de cada uno**; tú la copias y la pegas. Para hacerte una idea:

| Apartado | Respuesta (te la deja Claude) |
|---|---|
| Política de privacidad | `https://rwadar.pages.dev/privacidad` (o `https://rwadar.app/privacidad` si ya está el dominio) |
| Acceso a la app | Hace falta cuenta: la **cuenta de prueba** del paso G4 |
| Anuncios | No tiene anuncios |
| Clasificación de contenido | Cuestionario (app informativa, sin violencia ni compras) |
| Público objetivo | Mayores de 18 |
| Seguridad de los datos | Qué datos usa la app y para qué (correo, cartera, avisos…) |
| Eliminación de cuenta | Dentro de la app (Perfil › Borrar mi cuenta) y en `https://rwadar.pages.dev/privacidad#derechos` (o en `rwadar.app`) |
| Funciones financieras | Obligatorio aunque no haya ninguna; Claude te explica qué marcar |

## G4 · Una cuenta de prueba para los revisores (5 minutos)

Google y Apple entran en la app para revisarla y necesitan una cuenta.

1. En 👉 <https://rwadar.pages.dev> pulsa **Crear cuenta** con este correo:
   `rwadares+revision@gmail.com` (llega a tu mismo buzón de `rwadares`) y una
   contraseña de 12 letras o más.
2. Abre el correo de confirmación en `rwadares@gmail.com` y confírmala.
3. Guarda el correo y la contraseña en tu gestor como «RWAdar · cuenta de
   revisión». Esos dos datos se pegan en «Acceso a la app» (G3) y en Apple
   (A7).

## G5 · La versión de la app para Play (Claude) · tu orden: «compila para Play»

Claude prepara y compila la app para Play. Te lo cuenta en llano, pero lo
importante es:

- La versión de Play **no** muestra el aviso de «descarga el APK de
  GitHub» (Play no lo permite).
- Se firma con **la misma llave** que el APK de GitHub. Así quien ya tiene la
  app puede pasarse a la de Play sin desinstalar, y el APK de GitHub sigue
  valiendo cuando Android empiece a exigir apps registradas, en 2027.
- Claude te dirá el momento exacto de la configuración de firma de Play
  (*Play App Signing*) en que hay que elegir **«Usar mi propia clave»**. Ese
  paso solo tiene marcha atrás antes de publicar: lo hacéis juntos.

## G6 · La prueba con 12 personas durante 14 días (lo más lento)

Google obliga a las cuentas personales nuevas a probar la app con **al menos
12 personas que sigan apuntadas 14 días seguidos** antes de publicarla.

1. **Busca 15 personas** con móvil Android y cuenta de Gmail (familia,
   amigos, Eric, Samu…). Pon 15 por si alguna se borra. Apunta sus Gmail.
2. En la Consola, menú **Probar y publicar › Pruebas › Prueba cerrada** ›
   **Crear canal** (o usa el canal *Alpha* que ya viene).
3. Pestaña **Testers** › **Crear lista de correo** › nombre `Probadores
   RWAdar` › pega los 15 Gmail › **Guardar**.
4. Claude sube la versión de G5 a ese canal (o te dice dónde pulsar).
5. Copia el **enlace para unirse a la prueba** (sale en esa misma página) y
   mándaselo por WhatsApp a los 15 con este mensaje:
   > «Hola, ¿me ayudas? Abre este enlace en tu Android, pulsa *Convertirse
   > en tester* y después instala RWAdar desde Google Play. Déjala
   > instalada 14 días, no hace falta usarla mucho. ¡Gracias!»
6. Pasados 14 días, en el **Panel** aparece **«Solicitar acceso a
   producción»**: contesta las preguntas sobre la prueba (Claude te ayuda con
   las respuestas).

✅ En **Prueba cerrada** tiene que poner **12 o más** testers apuntados.

## G7 · Publicar y avisar

Pulsas **Enviar a revisión** (unos días). Cuando esté publicada, Claude
lanza **«Avisar novedad»** («RWAdar ya está en Google Play»).

---

# APP STORE (iPhone)

## A1 · Apple Developer Program (15 minutos, desde tu iPhone) · puede ser HOY

1. Instala la app **Apple Developer** en tu iPhone:
   👉 <https://apps.apple.com/app/apple-developer/id640199958>
2. Ábrela › pestaña **Cuenta** › entra con tu Apple ID (tiene que tener la
   verificación en dos pasos, que en iPhone casi seguro ya está).
3. Pulsa **Inscribirse ahora** › tipo **Persona física / Individual**.
4. Escanea tu DNI cuando te lo pida y confirma tus datos (nombre legal, sin
   apodos).
5. Paga la cuota anual (99 $; te sale en euros) con tu tarjeta.

✅ **Tienes que ver** «Membresía activa» en
👉 <https://developer.apple.com/account> (de minutos a 48 horas).

➡️ **Dile a Claude: «cuenta de Apple creada».**

## A2 · Declarar si eres comerciante (5 minutos)

Sin esto, Apple **no publica la app en Europa**.

1. 👉 <https://appstoreconnect.apple.com/business>
   (o App Store Connect › **Negocio** / *Business*).
2. Busca el apartado **Ley de servicios digitales de la UE** (*Digital
   Services Act*) › **Configurar**.
3. Contesta lo que decidiste en el punto 3 de arriba. Si dices que eres
   comerciante, Apple te pedirá verificar dirección y teléfono (se
   publican).

## A3 · Registrar el nombre de la app (5 minutos)

1. Abre la lista de identificadores:
   👉 <https://developer.apple.com/account/resources/identifiers/add/bundleId>
2. Elige **App IDs** › **Continue** › **App** › **Continue**.
3. **Description:** `RWAdar`. **Bundle ID:** marca **Explicit** y escribe
   `com.rwadar.app`.
4. Baja hasta **Capabilities** y marca **Push Notifications**.
5. **Continue** › **Register**.
6. Ahora crea la ficha de la app:
   👉 <https://appstoreconnect.apple.com/apps>
   › botón **+** › **Nueva app**: plataforma **iOS** · nombre `RWAdar` ·
   idioma **español (España)** · identificador del paquete
   `com.rwadar.app` (el del punto 3) · SKU `rwadar` · acceso **Completo** ›
   **Crear**.

## A4 · Tres llaves para que Claude pueda compilar (10 minutos)

La app de iPhone se compila en la nube de Expo, sin Mac. Pero Expo necesita
permiso en tu cuenta de Apple. **Estos archivos solo se descargan una vez:
guárdalos bien.**

1. **Llave de App Store Connect:**
   👉 <https://appstoreconnect.apple.com/access/integrations/api>
   (o App Store Connect › **Usuarios y acceso** › **Integraciones** ›
   **App Store Connect API**). Pulsa **+** › nombre `EAS RWAdar` › acceso
   **App Manager** › **Generar**. Pulsa **Descargar** (un archivo `.p8`) y
   apunta el **ID de clave** (*Key ID*) y el **ID del emisor** (*Issuer ID*,
   arriba de la tabla).
2. **Llave de las notificaciones:**
   👉 <https://developer.apple.com/account/resources/authkeys/add>
   Nombre `RWAdar push` › marca **Apple Push Notifications service (APNs)**
   › **Continue** › **Register** › **Download** (otro `.p8`). Apunta su
   **Key ID**.
3. **Tu Team ID:** 👉 <https://developer.apple.com/account> › baja a
   **Membership details** › copia el **Team ID** (10 letras y números).
4. **Guárdalo todo en GitHub** (no en el chat):
   👉 <https://github.com/victorJorques/RWADAR/settings/secrets/actions/new>
   Crea **seis** secretos, uno por uno (*Name* y *Secret* › **Add secret**):

   | Name | Secret |
   |---|---|
   | `ASC_KEY_P8` | El contenido del **primer** `.p8` (ábrelo con el Bloc de notas, copia todo) |
   | `ASC_KEY_ID` | Su Key ID |
   | `ASC_ISSUER_ID` | El Issuer ID |
   | `APNS_KEY_P8` | El contenido del **segundo** `.p8` |
   | `APNS_KEY_ID` | Su Key ID |
   | `APPLE_TEAM_ID` | Tu Team ID |

➡️ **Dile a Claude: «llaves de Apple guardadas».**

## A5 · La versión de iPhone (Claude) · tu orden: «compila para iPhone»

Claude prepara la compilación de iPhone y la sube a **TestFlight** (la
prueba de Apple). Antes resolvéis juntos 3 cosas que suelen hacer que Apple
rechace una app como RWAdar:

| Riesgo | Qué propone Claude |
|---|---|
| La app **pide cuenta para todo**, y Apple no deja exigirla si lo principal no la necesita | En iPhone, ver catálogo, plataformas y noticias **sin cuenta**, como en la web |
| **Tema de inversiones y cripto**: Apple pide que lo publique una empresa con licencia si la app invierte o gestiona dinero | Dejar claro en la ficha y al revisor que RWAdar **solo informa**: no vende, no invierte, no guarda dinero; «Mis inversiones» es una libreta |
| **iPad**: si la app dice que vale para iPad, piden capturas de iPad | De momento, solo iPhone |

Borrar la cuenta desde la app (Apple lo exige) **ya está** (Perfil › Borrar
mi cuenta).

## A6 · Probarla en tu iPhone (15 minutos)

1. Apúntate como probador:
   👉 <https://appstoreconnect.apple.com/apps> › **RWAdar** › pestaña
   **TestFlight** › **Pruebas internas** › **+** › grupo `RWAdar` › añádete
   a ti mismo.
2. Instala **TestFlight** en tu iPhone:
   👉 <https://apps.apple.com/app/testflight/id899247664>
3. Abre el correo de invitación que te llega y pulsa **Ver en TestFlight** ›
   **Instalar**.
4. Prueba: entrar con tu cuenta, ver ofertas y plataformas, abrir una ficha,
   la cartera, los avisos, y borrar la cuenta de prueba de G4 (después la
   vuelves a crear).

❌ Si algo falla: captura de pantalla a Claude.

## A7 · Ficha y envío a revisión (15 minutos)

1. 👉 <https://appstoreconnect.apple.com/apps> › **RWAdar** › la versión
   **1.0** (o la que ponga).
2. Pega lo que te deja Claude: descripción, palabras clave, capturas,
   categoría (**Finanzas**), enlaces (`https://rwadar.pages.dev` y
   `https://rwadar.pages.dev/privacidad`, o los de `rwadar.app` si ya está)
   y la **etiqueta de privacidad**.
3. En **Información de la revisión de la app**: correo y contraseña de la
   cuenta de revisión (G4) y las notas al revisor que te deja Claude.
4. **Añadir para revisión** › **Enviar a revisión de App Review**.

Cuando esté publicada, Claude lanza **«Avisar novedad»** («RWAdar ya está en
la App Store»).

---

## Si algo sale mal

| Pasa esto | Haz esto |
|---|---|
| Google rechaza la verificación de identidad | No pagues otra vez. Captura del mensaje a Claude. |
| No tengo ningún Android para verificar | Cualquiera prestado sirve unos minutos; si no hay forma, díselo a Claude. |
| No llego a 12 probadores | Pide ayuda en el Instagram de RWAdar o a Hausera; los 14 días empiezan a contar cuando hay 12. |
| Apple no me deja inscribirme desde la app | Prueba en la web: <https://developer.apple.com/programs/enroll/> |
| Perdí un archivo `.p8` | Se revoca y se crea otro (A4); avisa a Claude. |
| Apple rechaza la app | Pásale a Claude el mensaje de *Resolution Center*: casi siempre se arregla y se reenvía. |

---

## Fuentes oficiales (leídas el 02/12/2026)

- Google Play · prueba con 12 probadores durante 14 días: <https://support.google.com/googleplay/android-developer/answer/14151465>
- Google Play · requisitos de la cuenta (tipo de cuenta, Android): <https://support.google.com/googleplay/android-developer/answer/10788890>
- Google Play · alta y verificación: <https://support.google.com/googleplay/android-developer/answer/6112435>
- Google Play · funciones financieras: <https://support.google.com/googleplay/android-developer/answer/13849271>
- Google Play · comerciante (DSA): <https://support.google.com/googleplay/android-developer/answer/17594752>
- Google Play · borrado de la cuenta: <https://support.google.com/googleplay/android-developer/answer/13327111>
- Android · registro de desarrolladores (también fuera de Play): <https://developer.android.com/developer-verification>
- Apple · inscripción y cuota: <https://developer.apple.com/programs/enroll/>
- Apple · normas de revisión: <https://developer.apple.com/app-store/review/guidelines/>
