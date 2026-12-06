# Dominio, Google y cuentas de tiendas · pasos para Víctor (06/12/2026)

Lo que **solo puede hacer Víctor** (pagar, aceptar contratos, enseñar el DNI).
Todo lo demás lo hace Claude en cuanto Víctor diga «hecho».

Comprobado el 06/12/2026: `rwadar.app` **está libre** (el registro público no
lo tiene); `rwadar.com` lo registró un tercero el 04/09/2026. En el Gmail
personal de Víctor no hay respuesta de Apple ni de Google a las consultas de
septiembre (si contestaron, sería en `rwadares@gmail.com`).

## 1 · Dominio `rwadar.app` · HECHO (06/12/2026)

Comprado, conectado y publicado: la web, la app (OTA) y el aviso a todos.
`rwadar.pages.dev` lleva sola a la dirección nueva.

## 1 bis · Google y Bing: que encuentren `rwadar.app` (10 minutos, solo Víctor)

Lo técnico está hecho: mapa del sitio con todas las fichas, índices
`/ofertas/` y `/plataformas/`, 301 de la dirección vieja para los buscadores
y aviso automático a Bing (IndexNow) cada vez que se publica. Falta decírselo a
Google, que solo lo acepta desde la cuenta que ya verificó la web el 30/09.

1. Abrir https://search.google.com/search-console con esa cuenta de Google.
2. Arriba a la izquierda, el desplegable de propiedades › **Añadir propiedad** ›
   recuadro de la derecha, **Prefijo de la URL** › escribir
   `https://rwadar.app/` › **Continuar**. Si no sale «Propiedad verificada» al
   momento: **Etiqueta HTML** › **Verificar** (la etiqueta ya está publicada).
3. Menú de la izquierda › **Sitemaps** › escribir `sitemap.xml` › **Enviar**.
4. **Inspección de URLs** (arriba) › pegar `https://rwadar.app/` › **Solicitar
   indexación**. Repetir con `https://rwadar.app/ofertas/` y
   `https://rwadar.app/plataformas/` (Google deja unas pocas al día).
5. Cambio de dirección: en el desplegable, elegir la propiedad vieja
   `https://rwadar.pages.dev/` › **Ajustes** (rueda, abajo a la izquierda) ›
   **Cambio de dirección** › elegir `https://rwadar.app/` › **Validar y
   actualizar**. Si Google dice que no lo admite para esa dirección, no pasa
   nada: el 301 y las canónicas hacen el mismo trabajo, algo más despacio.
6. Bing (y lo que usa ChatGPT para buscar): https://www.bing.com/webmasters ›
   entrar con la misma cuenta de Google › **Importar** desde Google Search
   Console › marcar `rwadar.app` › **Importar**.

Tarda días o semanas en notarse en los resultados; Search Console › **Páginas**
dice cuántas hay indexadas.

## 2 · Google Play (25 $ una sola vez; 20 minutos hoy + 14 días de prueba)

Cuenta **personal** («Para ti»). La cuenta de organización solo la exige Google
a quien da servicios financieros (bancos, préstamos, compraventa de valores,
fondos, monederos o casas de cambio de cripto,
https://support.google.com/googleplay/android-developer/answer/10788890 ).
RWAdar informa y enlaza: no abre cuentas ni mueve dinero. La declaración de
funciones financieras se rellena después, con Claude, al crear la ficha.

Antes: el DNI a mano, el **móvil Android de Víctor** cargado y con la cuenta
de Google con la que se va a dar de alta.

1. En el ordenador: https://play.google.com/console/signup con
   `rwadares@gmail.com`.
2. **Para ti** › nombre público de desarrollador: `RWAdar` › correo de contacto
   público: `rwadares@gmail.com` › web: `https://rwadar.app` › teléfono de
   contacto (lo verifica con un SMS; no es público) › aceptar el contrato ›
   pagar los 25 $ con tarjeta.
3. Verificación de identidad: subir foto del DNI por las dos caras cuando lo
   pida (puede tardar de horas a 2 días; llega un correo).
4. En el móvil Android: instalar **Google Play Console**
   (https://play.google.com/store/apps/details?id=com.google.android.apps.playconsole),
   entrar con `rwadares@gmail.com` y seguir **Verificar dispositivo Android**.
   Si ese móvil no tiene la cuenta, se añade en Ajustes › Cuentas.
5. Decir a Claude «Play hecho». Claude prepara la ficha (textos y gráficos
   listos), compila el AAB con EAS (1.4.2, `com.rwadar.app`), lo sube a prueba
   cerrada y deja el enlace para los probadores.
6. **Requisito de Google para cuentas personales nuevas:** 12 personas con
   Android apuntadas a la prueba cerrada durante 14 días seguidos antes de
   pedir la publicación. Víctor pasa los Gmail de 12 amigos o familiares (el
   suyo cuenta); Claude les manda el enlace y un texto de dos líneas.

Además: desde 2027 Google pedirá identidad verificada también para instalar
APK fuera de Play (como el de GitHub). Con esta cuenta, ya queda hecho.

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

El dominio ya está. Ahora: Google Play primero (cuanto antes empiecen los 14
días de prueba, antes se publica), Search Console el mismo día (10 minutos) y
Apple después. El dominio también desbloquea el correo `@rwadar.app` con
Lettermint, cuando se quiera.
