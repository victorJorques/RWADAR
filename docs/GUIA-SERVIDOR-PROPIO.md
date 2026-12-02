# Nuestro propio servidor para RWAdar, paso a paso

*Guía para Víctor · 2 de diciembre de 2026.* Escrita para hacerla sin saber
de servidores: cada paso dice qué pulsar, qué pegar, qué tienes que ver y
qué hacer si no sale. Lo técnico lo hacen los scripts de
[`rwadar-servidor/`](../rwadar-servidor/) y Claude.

> **Ensayado en la máquina de Claude con datos de prueba.** El 02/12/2026
> Claude montó este servidor desde cero, metió RWAdar entero (las 41
> migraciones, los 34 lotes del catálogo: 92 plataformas y 48 ofertas,
> cuentas, cartera, avisos), lo borró, montó otro con claves nuevas y trajo
> los datos: **todo idéntico y la gente entra con su misma contraseña**.
> Lo que no se pudo ensayar allí (copiar de la nube de verdad, el
> certificado real, Hetzner) se prueba en el **paso 6 bis**, sin afectar a
> nadie. Informe: [`VERIFICACION-SERVIDOR-PROPIO-2026-12-02.md`](VERIFICACION-SERVIDOR-PROPIO-2026-12-02.md).

---

## Qué vamos a hacer, en una imagen

| | Hoy | Con nuestro servidor |
|---|---|---|
| **Web** | Cloudflare (`rwadar.pages.dev`) | **Igual**, no se mueve (es gratis y va bien) |
| **Base de datos** (catálogo, cuentas, cartera, avisos) | Supabase en la nube, plan gratuito, en Irlanda | **Nuestro servidor** de Hetzner en la UE (Helsinki o Núremberg), con el mismo programa (Supabase de código abierto) |
| **Dirección de la base** | `exgpmjpaaebyoolpwced.supabase.co` | **`api.rwadar.app`** (dominio nuestro) |
| **Copias** | Una cada noche en GitHub | Una cada noche en el servidor (14 días) + copia de Hetzner + la de GitHub |
| **App Android** | Igual | Igual: se cambia la dirección con una actualización automática (OTA) y un APK nuevo |

**Qué notará la gente:** casi nada. Las cuentas, contraseñas, listas y
carteras pasan tal cual. Solo tendrán que **volver a entrar una vez** (con su
misma contraseña), porque las sesiones abiertas no se mudan.

**Lo bueno:** la base es nuestra (sin límites del plan gratuito, sin pausas
de Supabase, con copias completas que incluyen la cartera), y deja de
depender de un proyecto gratuito en la nube.

**Lo que hay que saber (sin adornos):** un servidor propio hay que
cuidarlo. Los scripts dejan hecho lo importante (parches de seguridad
automáticos, cortafuegos, copias cada noche, HTTPS que se renueva solo), y
`estado.sh` te dice en un minuto si algo va mal. Pero si el servidor se cae,
las cuentas no funcionan hasta que se arregle (el catálogo de la web se sigue
viendo, porque va guardado en la propia web). Claude **no tiene llave del
servidor**: lo que haya que hacer dentro lo pegas tú (él te da la línea).
Para que un fallo no pase días sin verse, Claude añadirá al vigilante de cada
mañana una comprobación de `api.rwadar.app` que manda un correo si no
responde.

## Cuánto cuesta y cuánto tiempo te lleva

| | Precio | Cuándo |
|---|---|---|
| Servidor Hetzner (ver paso 3) | **CPX22** (4 GB) en Helsinki: **16,99 €** sin IVA. Si vuelve a estar disponible, **CX33** (8 GB): 8,99 € | cada mes |
| Copia de seguridad de Hetzner | +20 % del servidor (3,40 € con la CPX22) | cada mes |
| Dominio `rwadar.app` (Cloudflare) | unos 8 $ el primer año, unos 14 $ los siguientes | cada año |

Con la CPX22 en Helsinki y sus copias: unos **20,40 € al mes sin IVA**
(unos 24,70 € si Hetzner te cobra el 21 % español). Precios leídos en la web
de Hetzner el 02/12/2026: la gama barata (CX) salía como «not available» y
los precios subieron dos veces en 2026. Si te parece caro, **OVHcloud**
(francesa, también en la UE) anuncia un VPS de 8 GB con copia diaria incluida
desde 8,72 € al mes con IVA (o de 4 GB desde 4,61 €; hay que mirar en el
carrito si exige permanencia): los scripts valen igual, solo cambian los
pasos 2 y 3 (pídele a Claude esa versión).

**Tu tiempo:** unos 30 minutos para los pasos 1 a 6 (un día cualquiera),
20 minutos para el ensayo del paso 6 bis (otro día) y una hora la noche de la
mudanza (paso 7), con Claude.

## Quién hace qué

| Tú (porque piden tu identidad, tu tarjeta, tu firma o la llave del servidor) | Claude (con tu orden en cada paso que toca algo en línea) |
|---|---|
| Comprar el dominio, crear la cuenta de Hetzner, aceptar su contrato y crear el servidor | Los scripts del servidor (hechos y ensayados) |
| Pegar en el servidor las líneas que dice la guía y guardar el llavero | Cambiar la web, la app, la privacidad y los flujos de GitHub a la dirección nueva |
| La noche de la mudanza: lanzar `mudanza.sh`, guardar 3 secretos en GitHub y probar con tu cuenta | Publicar la web, la OTA y el APK nuevo, y comprobar que todo va |
| Pegarle a Claude lo que salga en `estado.sh` si algo va mal | Leerlo y decirte qué hacer |
| Dar la orden de borrar el proyecto de la nube (semanas después) | Comprobar antes que nadie lo usa |

## Lo que necesitas a mano

- El **ordenador** (Windows). Se puede hacer desde el iPhone con una app de
  SSH (por ejemplo, Termius), pero con el ordenador es más cómodo pegar.
- Tu **tarjeta** y tu **DNI** (Hetzner puede pedir verificar la identidad).
- Tu **gestor de contraseñas** (el del iPhone, Bitwarden, 1Password…): vas
  a guardar unas cuantas claves nuevas.
- Para el paso 6 bis y la mudanza: acceso a tu cuenta de **Supabase** y a
  **GitHub**.

**Antes del paso 5**, los scripts tienen que estar en la rama principal
(`main`) del repositorio. Dile a Claude «voy a montar el servidor» y lo deja
hecho.

---

## Paso 1 · Comprar el dominio `rwadar.app` (10 minutos)

Es la «dirección» nuestra. La API quedará en `api.rwadar.app` y, más
adelante, el correo en `avisos@rwadar.app`.

1. Entra en <https://dash.cloudflare.com> con la cuenta de siempre (la de
   la web). El correo de esa cuenta tiene que estar **verificado** (si no,
   el dominio queda bloqueado).
2. Menú de la izquierda: **Domain Registration › Register Domains**.
3. Escribe `rwadar.app` y pulsa **Search**.
4. Si sale disponible, **Purchase**. Rellena tus datos sin tildes ni eñes
   (solo admite letras sin acentos). Cloudflare oculta los datos personales.
5. Paga con la tarjeta y acepta los acuerdos. La renovación automática ya
   viene puesta.

✅ **Tienes que ver:** `rwadar.app` en la lista de sitios, con estado
**Active** (puede tardar unos minutos).

❌ **Si no está disponible o el precio es muy distinto:** no compres nada y
díselo a Claude.

> Un `.app` solo abre con HTTPS. No es un problema: el servidor pone el
> certificado solo.

## Paso 2 · Cuenta de Hetzner y contrato de datos (15 minutos, más la verificación)

Hetzner es una empresa alemana que alquila servidores. Los datos de la gente
se quedan en la UE.

1. Entra en <https://accounts.hetzner.com/signUp> y crea la cuenta con tu
   correo. Activa la **verificación en dos pasos** cuando te la ofrezca
   (Cuenta › Seguridad): protege el servidor entero.
2. Añade la forma de pago. Hetzner puede pedirte **verificar la
   identidad** (foto del DNI o un pago pequeño de prueba). Puede tardar de
   minutos a un día: espera a que te confirmen por correo.
3. **Acepta el contrato de encargo de datos (DPA).** Es obligatorio por el
   RGPD, porque en el servidor estarán los datos de las cuentas. Entra en
   <https://accounts.hetzner.com/account/dpa>, marca **«I agree to the
   agreement»** y guarda el contrato en **PDF** (no hace falta firmar a mano).
4. **Guarda ese PDF en tu ordenador o en tu nube privada, nunca en el
   repositorio** (es público y el PDF lleva tu nombre y tu dirección). A
   Claude dile solo **la fecha** en que lo aceptaste: él apunta a Hetzner en
   el registro de proveedores («el PDF lo guarda Víctor»).

✅ **Tienes que ver:** la cuenta verificada y el contrato aceptado.

## Paso 3 · Crear el servidor (10 minutos)

1. Entra en <https://console.hetzner.com> (la consola de Hetzner Cloud).
2. **+ New project** → nombre `RWAdar` → entra en el proyecto.
3. Antes del servidor, crea el **cortafuegos** (la puerta de fuera):
   **Firewalls › Create Firewall**, nombre `rwadar`. En **Inbound rules**
   deja exactamente estas (borra cualquier otra):

   | Protocolo | Puerto | Para qué |
   |---|---|---|
   | TCP | 22 | Entrar tú a administrar (SSH) y el túnel de GitHub |
   | TCP | 80 | El certificado HTTPS |
   | TCP | 443 | La API (`api.rwadar.app`) |
   | UDP | 443 | La API por HTTP/3 (opcional, más rápido) |

   **Create Firewall**.
4. **Servers › Add Server** y elige, en este orden:
   - **Location:** **Helsinki** (Finlandia; la más barata) o **Nuremberg**
     (Alemania; unos 3 € más al mes). Nunca Ashburn, Hillsboro ni Singapur:
     los datos tienen que quedarse en la UE. (Falkenstein también es UE, pero
     hoy no ofrece la CPX22.) **Apunta la ciudad y díselo a Claude: va en la
     privacidad.**
   - **Image:** **Ubuntu 24.04**.
   - **Type:** mira primero la pestaña **Cost-Optimized**: si la **CX33**
     (x86, 4 vCPU, 8 GB, 8,99 €) se puede elegir, cógela. Lo normal hoy es
     que ponga **«not available»**: entonces pestaña **Regular
     Performance** → **CPX22** (AMD, 2 vCPU, 4 GB, 80 GB). Con 4 GB va
     sobrado: en el ensayo, RWAdar entero usó menos de 1 GB. No elijas los
     **CAX** (procesador Arm) ni nada de menos de **4 GB**: el instalador se
     negaría.
   - **Networking:** deja **IPv4** e **IPv6** marcados.
   - **SSH keys:** déjalo vacío (Hetzner te mandará la contraseña por
     correo).
   - **Firewalls:** marca `rwadar`.
   - **Backups:** **actívalo** (copia de todo el servidor cada día, se
     guardan 7; +20 % del precio). Es lo que nos salva si el servidor se rompe.
   - **Name:** `rwadar-servidor`.
5. **Create & Buy now**. En un minuto aparece con una **IP** (4 números
   separados por puntos, por ejemplo `167.235.10.20`). **Apúntala.**
6. Te llega un correo de Hetzner con la **contraseña de root** (el
   administrador). No la borres todavía.

✅ **Tienes que ver:** `rwadar-servidor` en verde (Running) con su IP.

## Paso 4 · Apuntar `api.rwadar.app` al servidor (5 minutos)

1. En Cloudflare: **Websites › rwadar.app › DNS › Records › Add record**.
2. Rellena:
   - **Type:** `A`
   - **Name:** `api`
   - **IPv4 address:** la IP del paso 3.
   - **Proxy status:** pulsa la nube para que quede **gris («DNS only»)**.
   - **TTL:** Auto.
3. **Save**.

✅ **Tienes que ver:** una fila `A · api · (tu IP) · DNS only`.

> ¿Por qué gris y no naranja? Con la nube gris, el servidor saca su propio
> certificado HTTPS y ve la IP real de quien entra (lo necesita para frenar
> a quien prueba contraseñas). La naranja es una mejora posible más adelante
> (ver «Si algo sale mal», Android 7.0).

## Paso 5 · Entrar al servidor y lanzar el instalador (15 minutos, casi todo esperar)

1. En el ordenador, abre **PowerShell** (tecla Windows, escribe
   `PowerShell`, Intro).
2. Escribe esto, con tu IP, y pulsa Intro:

   ```
   ssh root@TU-IP
   ```

3. La primera vez pregunta *«Are you sure you want to continue
   connecting?»*: escribe `yes` e Intro.
4. Te pide la contraseña (*password*): copia la del correo de Hetzner y
   pégala con **clic derecho**. **No se ve nada al pegarla: es normal.**
   Intro.
5. Te obliga a cambiarla: pega otra vez la del correo (*current password*) y
   después **una nueva, larga, que guardes en tu gestor** (dos veces).
   Tampoco se ve al escribirla.
6. **Es normal que después salga** `passwd: password updated successfully` y
   `Connection to … closed`: te ha echado para que entres con la nueva.
   Vuelve a escribir `ssh root@TU-IP` y entra con la contraseña **NUEVA**
   (la del correo ya no vale).
7. Ya estás dentro cuando ves algo como `root@rwadar-servidor:~#`.
8. Pega estas dos líneas **de una en una** (clic derecho e Intro), cambiando
   `TU-CORREO` por tu correo (ahí avisa Let's Encrypt si el certificado da
   problemas):

   ```
   git clone --depth 1 https://github.com/victorJorques/RWADAR.git /opt/rwadar/repo
   bash /opt/rwadar/repo/rwadar-servidor/instalar.sh api.rwadar.app TU-CORREO
   ```

   (Si la primera dice `git: command not found`, pega antes
   `apt-get install -y git`.)

9. Espera unos 10–15 minutos (al principio espera a que el servidor termine
   de prepararse solo). Irás viendo líneas con ✔ (sistema al día,
   cortafuegos, Docker, Supabase, claves nuevas, arrancando…).

✅ **Tienes que ver**, al final:

```text
✔ LISTO. Nuestro servidor funciona en https://api.rwadar.app (todavía sin datos).
```

❌ **Si sale una línea con ✘ ERROR:** lee lo que dice (está en castellano y
dice qué hacer). Si no lo ves claro, copia la pantalla y pásasela a Claude.
Se puede volver a lanzar la misma línea sin miedo: no repite lo que ya hizo
ni cambia las claves. Si sale `! fail2ban NO está protegiendo SSH`, sigue,
pero pásaselo a Claude.

## Paso 6 · Guardar el llavero y comprobar (5 minutos)

1. Pega:

   ```
   cat /opt/rwadar/CLAVES-NO-COMPARTIR.txt
   ```

2. Sale una lista con las claves (panel de Supabase, contraseña de la base,
   clave secreta de la API, **contraseña de las copias**) y la dirección y la
   clave pública. **Cópialas a tu gestor de contraseñas** con el título
   «RWAdar · servidor». La contraseña de las copias es la más importante: sin
   ella, las copias no se pueden abrir.
3. Cuando lo tengas guardado, borra el archivo:

   ```
   rm /opt/rwadar/CLAVES-NO-COMPARTIR.txt
   ```

4. Comprueba el servidor:

   ```
   bash /opt/rwadar/repo/rwadar-servidor/estado.sh
   ```

✅ **Tienes que ver** varias líneas con ✔, entre ellas
`https://api.rwadar.app responde por internet con HTTPS`, y al final
`✔ TODO BIEN`. Recién instalado también son normales estas líneas con «!»:
`! Todavía no hay catálogo` (aún no hay datos) y `! Aún no hay copias` (la
primera sale esta noche). Si sale `! El sistema pide reiniciar`, pega
`reboot`, espera 2 minutos, vuelve a entrar con `ssh` y repite `estado.sh`:
todavía no lo usa nadie.

5. Escribe `exit` para salir. **Dile a Claude: «servidor montado».**

**Hasta aquí no ha cambiado nada para nadie:** el servidor está abierto pero
vacío, y RWAdar sigue funcionando en la nube como siempre.

## Paso 6 bis · Ensayo con los datos de verdad (20 minutos, otro día, sin afectar a nadie)

Copia la base de la nube **sin pausar nada**, la carga en el servidor, la
comprueba y la borra. Así se ve, antes de la noche buena, si la copia desde
la nube funciona (la cartera protegida, la versión de las cuentas…).

1. Ten a mano la **dirección de la base** (paso 7.2, más abajo).
2. En el servidor, de una en una:

   ```
   bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh copiar
   bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh cargar
   bash /opt/rwadar/repo/rwadar-servidor/estado.sh
   ```

   La primera pide la dirección (no se ve al pegarla). La segunda tiene que
   terminar en `✔ MUDANZA CARGADA` y la tercera decir `Un visitante ve 92
   plataformas y 48 ofertas` (o las que haya ese día).
3. Bórralo (la copia lleva datos de las personas y no debe quedarse):

   ```
   bash /opt/rwadar/repo/rwadar-servidor/empezar-de-cero.sh
   ```

   Escribe `BORRAR` e Intro. Borra solo la base de este servidor (nunca la de
   la nube) y la copia del ensayo.

4. Pásale a Claude lo que salió (bien o mal). Con eso fija la noche de la
   mudanza.

---

## Paso 7 · La noche de la mudanza (1 hora, con Claude)

Se hace de noche porque, mientras se copia y la web cambia de dirección
(20–30 minutos), lo que alguien haga en la nube (un alta, una cartera
guardada) no viaja. **En la app tarda más**: cada móvil cambia de dirección
al abrir la app dos veces o al instalar el APK nuevo; la app 1.4.1 no recibe
OTA. Por eso esa noche también se cierran las altas en la nube (7.3) y Claude
publica un APK nuevo.

**Antes, Claude tendrá listo** (lo pides con «prepara la mudanza al
servidor»): el cambio de la web, de la app (OTA y APK nuevo), de la
privacidad («los datos están en nuestro servidor de Hetzner en <la ciudad
del paso 3>, en la UE») y de los flujos de GitHub (el túnel). Ese día **no se
lanza ningún otro flujo** (ni catálogo, ni avisos, ni «dale»).

**Tu orden esa noche** («haz la mudanza») es el permiso para tocar Supabase
en línea, publicar la web, enviar la OTA, compilar el APK y cambiar los
secretos de GitHub.

### 7.0 · El día de antes: la contraseña de la base de la nube

Si **no recuerdas** la contraseña de la base de Supabase, cámbiala **el día
antes, no esa noche**:

1. Supabase › tu proyecto › **Project Settings › Database › Reset database
   password**. Pulsa **Generate a password** (así no lleva símbolos raros) y
   guárdala en tu gestor.
2. En GitHub › repositorio RWADAR › **Settings › Secrets and variables ›
   Actions › SUPABASE_DB_URL** › lápiz › **Update**: pega la dirección del
   *Session pooler* (paso 7.2) con la contraseña nueva.
3. **Actions › Copia de seguridad › Run workflow**: tiene que salir en verde.

### 7.1 · El correo de las cuentas (5 minutos)

Las confirmaciones de alta y los «he olvidado mi contraseña» tienen que
salir también desde el servidor. Hoy salen por un Gmail; cuando Lettermint
esté aprobado, por Lettermint.

1. En Supabase: tu proyecto **RWAdar › Authentication › Emails › SMTP
   Settings**. Apunta **Host**, **Username**, **Sender email** y **Sender
   name**. La contraseña no la enseña: es la **contraseña de aplicación** de
   Gmail. Si no la tienes guardada, crea una nueva en
   <https://myaccount.google.com/apppasswords> (esa cuenta de Google necesita
   la verificación en dos pasos), y pon la nueva también en Supabase.
2. Entra al servidor (`ssh root@TU-IP`) y pega:

   ```
   bash /opt/rwadar/repo/rwadar-servidor/correo.sh
   ```

3. Contesta cada pregunta con lo que apuntaste. En **Puerto** deja `587`
   aunque Supabase diga 465 (Hetzner bloquea el 465; Gmail y Lettermint
   admiten 587). La contraseña no se ve al escribirla.

✅ **Tienes que ver:** `✔ El servidor llega a …:587` y `✔ Correo puesto y
Auth reiniciado.`

### 7.2 · La dirección de la base de la nube (2 minutos)

1. En Supabase, en tu proyecto, botón **Connect** (arriba) → pestaña
   **Session pooler**. Copia la dirección que empieza por
   `postgresql://postgres.`
2. En un bloc de notas, cambia `[YOUR-PASSWORD]` por la contraseña de la
   base (la de 7.0 o la que ya tenías).

### 7.3 · Traer los datos (10 minutos)

En el servidor, pega:

```
bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh
```

1. Escribe `PARAR` e Intro.
2. Pega la dirección de 7.2 (clic derecho) e Intro. **No se ve: es normal.**
3. Primero comprueba todo **sin tocar nada** (conexión, cartera, secretos,
   este servidor vacío y compatible, que no haya avisos saliendo). Después
   **pausa** los avisos y el mercado en directo de la nube (para que nadie
   reciba avisos repetidos), copia y carga.

✅ **Tienes que ver**, entre otras:

```text
  ✔ Trabajos programados de la nube EN PAUSA y sin avisos a medias …
  ✔ Disparadores de las cuentas: 3.
  ✔ Las 57 tablas coinciden. Cuentas: (las que haya)
✔ MUDANZA CARGADA.
```

(El número de tablas puede variar un poco; lo importante es «coinciden».)

4. **Cierra las altas en la nube** para que nadie se registre allí: Supabase
   › **Authentication › Sign In / Providers** › *Allow new users to sign up*
   → **apagado** › Save. (Quien ya tiene cuenta sigue pudiendo entrar.)

❌ **Si sale ✘ ERROR:**

- **Antes** de la línea `Trabajos programados de la nube EN PAUSA`: no se ha
  tocado nada. Lee el mensaje (dirección mal pegada, contraseña, «hay avisos
  saliendo: espera 10 minutos»…), corrígelo y repite `mudanza.sh`.
- **Después** de esa línea: vuelve a encender la nube con
  `bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh reanudar-nube` (te pide
  otra vez la dirección) y pásale la pantalla a Claude. Para volver a
  intentarlo otro día: `bash /opt/rwadar/repo/rwadar-servidor/empezar-de-cero.sh`
  (escribe `BORRAR`; borra solo la base del servidor). **Antes de repetir
  `mudanza.sh`, lanza siempre `reanudar-nube`.**

### 7.4 · Claude cambia la web, la app y los flujos (30 minutos)

Dile **«mudanza cargada»**. Claude une su PR, publica la web (revisión y
producción), envía la OTA, compila y publica el APK nuevo y comprueba en vivo
que la web y la app leen el catálogo y dejan entrar.

### 7.5 · La llave de GitHub (10 minutos)

Cuando Claude te diga que los flujos ya usan el túnel:

1. En el servidor:

   ```
   bash /opt/rwadar/repo/rwadar-servidor/tunel-github.sh
   ```

   Prueba él mismo el túnel (`✔ Túnel probado`) y enseña **tres secretos**:
   `SERVIDOR_SSH_CLAVE` (varias líneas), `SERVIDOR_SSH_HOSTKEY` y
   `SUPABASE_DB_URL` (la nueva).
2. En GitHub › repositorio RWADAR › **Settings › Secrets and variables ›
   Actions**: crea los dos primeros con **New repository secret** y, en
   `SUPABASE_DB_URL`, lápiz › **Update**. Nombre exacto y valor exacto.
3. Escribe `clear` para borrar la pantalla y dile a Claude **«túnel
   guardado»**: lanza la copia de GitHub para comprobar que llega. **Hasta
   que salga en verde, nada de «dale», «Avisar novedad» ni ningún otro flujo
   de la base.**

### 7.6 · Encender los trabajos programados en el servidor (1 minuto)

```
bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh activar
```

✅ **Tienes que ver:** `✔ Encendidos:` con la lista (avisos, mercado,
limpiezas) y `✔ Borrada la copia de la mudanza`. Si dice
`Encendidos: ninguno` o sale el aviso de «lista vacía», **para** y avisa a
Claude.

### 7.7 · Tu prueba (10 minutos)

1. En la web, entra con tu cuenta (te pedirá entrar otra vez: es normal) y
   mira tu lista y tu cartera.
2. Cierra sesión y pulsa **«He olvidado mi contraseña»** con tu correo:
   tiene que llegarte el correo de RWAdar (mira también en spam).
3. La app: si tienes un Android a mano (prestado, o el del punto 4 de
   [`GUIA-TIENDAS.md`](GUIA-TIENDAS.md)), ábrela, ciérrala del todo, ábrela
   otra vez (la OTA se aplica en el segundo arranque) y entra. Si no, Claude
   lo comprueba con el emulador de Android y te enseña la captura. **No se da
   por terminado sin una de las dos.**
4. En el servidor, `bash /opt/rwadar/repo/rwadar-servidor/estado.sh`: tiene
   que decir `Un visitante ve 92 plataformas y 48 ofertas` (o las que haya
   ese día) y `✔ TODO BIEN`.

**Hecho: RWAdar funciona en nuestro servidor.** Esa noche **no** se lanza
«Avisar novedad». Si se quiere avisar («si te pide entrar otra vez, es
normal»), se hace al día siguiente, con la copia de GitHub ya en verde.

---

## Paso 8 · Las copias, de cerca a lejos (ya en marcha)

1. **Cada noche en el propio servidor** (`/opt/rwadar/copias`, cifradas, se
   guardan 14). Sirven si alguien borra algo por error. Las hace solo, a las
   03:30.
2. **La de Hetzner** (paso 3, «Backups»): todo el servidor, cada día, 7
   días. Sirve si el servidor se rompe: en la consola, *Backups › Restore* o
   *Create server from backup*.
3. **La de GitHub de cada noche, como hoy**, ya por el túnel del paso 7.5.

## Paso 9 · Retirar la nube (2–4 semanas después)

La nube se deja quieta un tiempo como vuelta atrás. Pasados unos días,
Claude mira si alguien (por ejemplo, con la app 1.4.1) siguió escribiendo en
ella después de la mudanza y, si hay algo, lo trae. Cuando nadie la use, con
tu orden expresa:

1. Se **pausa** el proyecto de RWAdar en Supabase (no se borra).
2. Semanas después, se **borra solo ese proyecto**. Ni la organización ni
   otros proyectos que tengas allí.
3. Claude pasa a Supabase a «histórico» en el registro de actividades y en la
   privacidad.

---

## El día a día

| Cada… | Qué | Cómo |
|---|---|---|
| Semana (1 minuto) | Mirar que todo va | `ssh root@TU-IP` y `bash /opt/rwadar/repo/rwadar-servidor/estado.sh`; si sale algo con ✘, pégaselo a Claude |
| Cuando `estado.sh` diga «pide reiniciar» | Reiniciar (1 minuto sin servicio) | `reboot` de noche; vuelve solo |
| Antes de un cambio en la base | Copia | La hace el flujo de GitHub por el túnel. `copia.sh` a mano solo cuando Claude te lo pida |
| Unos meses | Actualizar Supabase | Lo prepara Claude, con copia antes y tu orden |

Abrir el **panel de Supabase** (Studio), si algún día hace falta: desde el
ordenador, `ssh -L 8000:127.0.0.1:8000 root@TU-IP`, deja esa ventana
abierta y entra en <http://localhost:8000> con el usuario y la contraseña del
panel que guardaste. Desde internet no se puede abrir: es a propósito.

## Si algo sale mal

| Pasa esto | Haz esto |
|---|---|
| `ssh` dice *Connection timed out* | Mira que el servidor esté **Running** en Hetzner y que el cortafuegos `rwadar` tenga el 22. |
| `ssh` dice *Permission denied* | Contraseña mal pegada (tras el primer acceso vale la **nueva**). Si no la recuerdas: Hetzner › tu servidor › **Rescue › Reset root password**. |
| El instalador dice que la memoria o el disco no llegan | El tipo de servidor es pequeño: en Hetzner, servidor apagado › **Rescale** al tipo del paso 3. |
| `estado.sh`: *api.rwadar.app no responde por internet* | Comprueba el registro `A` del paso 4 (IP correcta, **gris**) y espera 10 minutos. Sigue igual: pásaselo a Claude. |
| `mudanza.sh` dice *row-level security* o *no puede leer la cartera* | No sigas. No se ha pausado nada. Pásaselo a Claude. |
| No llega el correo de RWAdar (ni en spam) | Repite `correo.sh` con el puerto `587` y revisa la contraseña de aplicación. Si sigue igual, díselo a Claude antes de dar la mudanza por buena. |
| Tras la mudanza no puede entrar nadie (vuelta atrás) | 1) `bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh pausar` · 2) `bash /opt/rwadar/repo/rwadar-servidor/copia.sh` · 3) `bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh reanudar-nube` (pide otra vez la dirección de 7.2) y vuelve a encender las altas en Supabase. Claude vuelve a publicar la web y la app apuntando a la nube. Lo guardado en el servidor desde el cambio no está en la nube: díselo a Claude. |
| Recuperar la copia de una noche | Mejor con Claude. 1) `bash /opt/rwadar/repo/rwadar-servidor/copia.sh` (por si acaso) · 2) `ls -lt /opt/rwadar/copias` (la primera es la más nueva) · 3) `bash /opt/rwadar/repo/rwadar-servidor/empezar-de-cero.sh` · 4) `bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh cargar --copia /opt/rwadar/copias/(la elegida)` · 5) `bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh activar`. Se pierde lo hecho después de esa copia. |
| Alguien con Android 7.0 dice que la app no conecta | El certificado gratuito (Let's Encrypt) no lo reconoce Android 7.0 (sí 7.1 y posteriores). Solución: Claude pone `api.rwadar.app` detrás de Cloudflare (nube naranja) con su configuración. |

## Palabras que salen

- **Servidor / VPS:** un ordenador alquilado que está siempre encendido en un
  centro de datos.
- **SSH:** la forma de «entrar» en el servidor desde tu ordenador, escribiendo.
- **Túnel SSH:** un pasillo cifrado por el que GitHub llega a la base sin que
  la base esté abierta a internet.
- **Dominio y DNS:** el nombre (`api.rwadar.app`) y la libreta que dice a qué
  IP lleva.
- **HTTPS / certificado:** el candado; lo pide y lo renueva solo el
  servidor (Caddy con Let's Encrypt).
- **Docker:** cajas donde corre cada pieza (base, cuentas, API) sin
  mezclarse.
- **Supabase autoalojado:** el mismo programa que usamos en la nube, pero
  en nuestro servidor.
- **Trabajos programados:** tareas que la base hace sola cada pocos minutos
  (mandar avisos, leer el mercado, limpiar). Nunca deben correr a la vez en
  la nube y en el servidor.
- **OTA:** la actualización de la app que llega sola, sin pasar por la
  tienda.

---

## Para Claude y Codex: lo que hay que cambiar para la mudanza

Inventario del 02/12/2026 (lectores y revisores independientes sobre el
repositorio):

- **Web** (`rwadar-acceso/servidor.mjs:8` ORIGEN_AUTH, `compilar.cjs:58-72`
  configuración y CSP, `rwadar-site/_headers:9`, `rwadar-site/assets/rwadar-20260820.js:3490-3491,4321`,
  `rwadar-publicacion-segura.js:9-10`, `rwadar-app/sincronizar.js:26-27`,
  `rwadar-arrancar.js:24-26`) y sus ~16 pruebas: dirección
  `https://api.rwadar.app` y la clave `sb_publishable_…` nueva (la acepta la
  regex de `servidor.mjs:326`). `correo-lettermint.sh` exige hoy una URL
  `*.supabase.co`.
- **App** (`rwadar-movil/lib/supabase.js:18-19`, `lib/cuentas.js:9-11` y 3
  pruebas): OTA (con el paso temporal del lockfile, como en los PR
  #257/#286) **y** APK nuevo publicado esa noche (la 1.4.1 no recibe OTA y las
  instalaciones nuevas del APK 1.4.2 arrancan contra la nube).
- **Privacidad y «Información básica»** (`privacidad.html` §8 y 16 menciones,
  7 sitios de web y app y sus pruebas): Hetzner Online GmbH, servidor en la
  ciudad elegida (UE), sin transferencias; publicarlo antes o el mismo día.
  Registro de actividades (versión 10), `encargados/README.md` (ficha de
  Hetzner; el PDF del DPA lo guarda Víctor, lleva sus datos),
  `BRECHAS-DE-DATOS.md`, `SECURITY.md`.
- **Flujos de GitHub:** los 13 que usan `SUPABASE_DB_URL` abren antes el
  túnel (`ssh -N -L 5433:127.0.0.1:5433 tunel-github@api.rwadar.app` con
  `SERVIDOR_SSH_CLAVE` y `SERVIDOR_SSH_HOSTKEY`, probado el 02/12 con
  `tunel-github.sh`). La URL nueva lleva `?sslmode=disable` (el cifrado lo
  pone el túnel; la dirección manda sobre `PGSSLMODE=require`): adaptar
  `.github/flujos.test.mjs:29-56`. `supabase-gestion.yml` (Management API) no
  existe en autoalojado: SMTP y plantillas van en el `.env` (`correo.sh`,
  `docker-compose.rwadar.yml`). `dominio-correo.yml crear-token-base` usa la
  CA de Supabase. Añadir a `vigilante.yml` la salud de
  `https://api.rwadar.app/auth/v1/health`.
- **Copia de GitHub:** hoy copia `public rwadar_catalogo auth rwadar_novedades`
  y **no** `rwadar_medicion`, `rwadar_mercado`, `rwadar_comunidad_privada`,
  `rwadar_acceso_privado`, la cartera, Vault ni los disparadores de `auth`;
  `copia.sh` del servidor copia todo.
- **Al día siguiente:** comprobar en la nube si hubo escrituras tras la
  copia; en el servidor, `auth.audit_log_entries` y los registros de Caddy
  (Docker los limita a 3 × 10 MB por contenedor), y fijar su plazo
  (registro A10).
