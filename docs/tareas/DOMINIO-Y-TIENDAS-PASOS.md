# Dominio y cuentas de tiendas · pasos para Víctor (06/12/2026)

Lo que **solo puede hacer Víctor** (pagar, aceptar contratos, enseñar el DNI).
Todo lo demás lo hace Claude en cuanto Víctor diga «hecho».

Comprobado el 06/12/2026: `rwadar.app` **está libre** (el registro público no
lo tiene); `rwadar.com` lo registró un tercero el 04/09/2026. En el Gmail
personal de Víctor no hay respuesta de Apple ni de Google a las consultas de
septiembre (si contestaron, sería en `rwadares@gmail.com`).

## 1 · Dominio `rwadar.app` (10 minutos, unos 8 $ el primer año y unos 14 $ los siguientes)

1. Entrar en https://dash.cloudflare.com/?to=/:account/domains/register
   (la misma cuenta de Cloudflare donde está la web).
2. Escribir `rwadar.app`, «Purchase», pagar con tarjeta. Dejar la renovación
   automática encendida. Los datos personales los oculta Cloudflare solo.
3. Conectar la web: https://dash.cloudflare.com/?to=/:account/workers-and-pages
   › proyecto **rwadar** › pestaña **Custom domains** › **Set up a custom
   domain** › `rwadar.app` › **Continue** › **Activate domain**. Repetir con
   `www.rwadar.app`.
4. Decir a Claude «dominio hecho». Claude: comprueba que abre, cambia los
   enlaces de la web a `rwadar.app` (canónicas, mapa del sitio, fichas),
   publica y deja `rwadar.pages.dev` funcionando (la app lo usa).

## 2 · Google Play (20 minutos + 14 días de prueba, 25 $ una sola vez)

Antes: tener a mano el DNI y **un móvil Android** (de un familiar vale): las
cuentas personales nuevas tienen que verificar un Android de verdad con la app
Play Console.

1. https://play.google.com/console/signup con `rwadares@gmail.com`.
2. Tipo de cuenta: **Para ti** (personal). Nombre de desarrollador: `RWAdar`.
3. Correo de contacto público: `rwadares@gmail.com` (se cambia a uno de
   `rwadar.app` cuando haya correo). Pagar los 25 $. Subir foto del DNI.
4. En el Android prestado: instalar «Google Play Console»
   (https://play.google.com/store/apps/details?id=com.google.android.apps.playconsole),
   entrar con la misma cuenta y seguir la verificación del dispositivo.
5. Decir a Claude «Play hecho». Claude: crea la ficha (textos y gráficos ya
   preparados), compila el AAB con EAS, lo sube a prueba cerrada y deja lista
   la lista de probadores.
6. **Requisito de Google para cuentas personales nuevas:** 12 personas con
   Android apuntadas a la prueba cerrada durante 14 días seguidos antes de
   pedir la publicación. Víctor solo pasa los correos de Gmail de 12 amigos o
   familiares; Claude les manda el enlace.

Ojo pendiente (lo resuelve Claude con Víctor en la declaración, no al crear la
cuenta): la «declaración de funciones financieras». RWAdar no mueve dinero ni
abre cuentas; ver `docs/PREPARACION-PLAY-2026-09-30.md`.

## 3 · Apple App Store (15 minutos, 99 al año; el precio en euros sale al pagar)

1. En el iPhone, activar la verificación en dos pasos del Apple Account si no
   lo está (Ajustes › tu nombre › Inicio de sesión y seguridad).
2. Instalar la app «Apple Developer»:
   https://apps.apple.com/app/apple-developer/id640199958
3. En la app: Cuenta › **Inscribirse ahora** › tipo **Individual** › escanear
   el DNI › pagar con Apple Pay o tarjeta.
4. Esperar el correo de bienvenida (de horas a dos días). Si sale «Your
   enrollment could not be completed», escribir a Apple desde
   https://developer.apple.com/contact/ (Claude prepara el texto).
5. Decir a Claude «Apple hecho». Claude: compila la versión de iPhone con EAS,
   la prueba en TestFlight y prepara App Store Connect. Al publicar, Apple
   pregunta si eres «comerciante» (ley europea DSA): si dices que sí, tu
   dirección y teléfono salen públicos. Se decide en ese momento con Claude.

En la App Store sale como vendedor el **nombre completo** de Víctor (así son
las cuentas individuales).

## Orden recomendado

Primero el dominio (lo más corto y desbloquea el correo con Lettermint),
después Google Play (empieza ya a correr el plazo de 14 días) y después Apple.
