# Ensayo del servidor propio · 2 de diciembre de 2026

**Qué se probó:** que RWAdar funciona entero en un Supabase **autoalojado**
(nuestro servidor) y que la mudanza desde la nube conserva todo, con los
scripts de [`rwadar-servidor/`](../rwadar-servidor/) que se usarán en el
servidor de verdad. Guía para Víctor: [`GUIA-SERVIDOR-PROPIO.md`](GUIA-SERVIDOR-PROPIO.md).

**Dónde:** en la máquina de Claude, con Docker y contenedores de usar y tirar.
Sin tocar Supabase en línea, la web publicada ni la app. Supabase
autoalojado `self-hosted/v0.8.6` (Postgres 17.6.1.136, Auth v2.199.0,
PostgREST v14.18, Envoy y Caddy 2), el mismo que instala `instalar.sh`.

## Resultado en llano

| Prueba | Resultado |
|---|---|
| Las 41 migraciones de RWAdar (01 a 42, en el orden de producción) en el Postgres del servidor propio | 39 + 2 tras sus lotes, **sin un error** |
| Los 34 lotes del catálogo publicados (del 22/10 al 01/12.4) | **34 de 34**; revisión publicada `8d237e98`, la misma de producción |
| Lo que ve un visitante por la API (clave `sb_publishable_…`, por HTTPS) | **92 plataformas y 48 ofertas**, como hoy |
| `instalar.sh` desde cero (modo ensayo) y otra vez encima | Funciona; la segunda vez no cambia ninguna clave |
| Mudanza: copiar (dirección con contraseña, como desde la nube) → **borrar el servidor entero** → instalar otro con **claves nuevas** → cargar | **57 tablas idénticas**, catálogo con la misma huella, cuentas, perfiles, cartera, trabajos programados, secretos de Vault y **los 3 disparadores de las cuentas** |
| Las personas entran con su **misma contraseña** en el servidor nuevo | 3 de 3; una contraseña equivocada se rechaza |
| Cartera privada | Su dueña la ve y la guarda; sin sesión, acceso denegado |
| Alta nueva con correo (buzón falso Mailpit) | Llega «Confirma tu correo y desbloquea gratis la Academy» con la plantilla de RWAdar (pie de Alzira y párrafo de avisos); sin confirmar no entra; el enlace confirma y lleva a rwadar.pages.dev; **se crea su perfil**; una contraseña de 8 letras se rechaza (`weak_password`, mínimo 12 como en la nube) |
| Borrar la cuenta (`borrar_mi_cuenta`, lo exigen Play y Apple) | Se borra de Auth, ya no entra y no deja perfil |
| Trabajos programados (avisos, limpiezas) | La mudanza comprueba que no haya avisos a medio enviar, pausa los de la nube al copiar (2 → 0), los deja en pausa en el servidor; `activar`, `pausar` y otra vez `activar` funcionan: **nunca corren en los dos sitios a la vez** |
| Datos personales que sobran | Al `activar` se borra la copia de la mudanza (0 archivos); `empezar-de-cero.sh` borra también la del ensayo |
| Copia de cada noche (`copia.sh`) y servidor perdido | Copia cifrada y comprobada; `empezar-de-cero.sh` + `mudanza.sh cargar --copia` la recupera **idéntica**, también en un servidor recién instalado sin trabajos programados |
| Túnel de GitHub (`tunel-github.sh`, con un SSH real) | Con la llave y la huella guardadas se llega a la base (usuario `postgres`, catálogo y cuentas); la misma llave **no** abre una terminal («This account is currently not available») **ni** reenvía a otro puerto |
| Seguridad de la entrada | Solo `/auth/v1` y `/rest/v1` salen a internet; el panel (Studio) da 404 desde fuera y 401 sin contraseña por el túnel; base, repartidor y API escuchan solo en 127.0.0.1; Auth ve la IP real y descarta una `X-Forwarded-For` falsa |
| Memoria y disco | Menos de 1 GB de memoria con todo en marcha; la base de RWAdar ocupa ~100 MB; las imágenes, ~3 GB |

El permiso de avisos de la casilla del alta no se apunta en el historial
porque en la configuración copiada **la casilla está apagada**, igual que hoy
en producción («la casilla del alta sigue oculta», `INTERNO.md`): se comporta
como el origen.

## Fallos que encontró el ensayo (corregidos)

1. **Permisos:** con `umask 077`, los archivos de Supabase salían solo para
   root y la base no arrancaba (`98-webhooks.sql: Permission denied`).
2. **Carrera al arrancar:** cargar antes de que Auth cree sus tablas falla.
   `esperar_servidor` espera a Auth y a la API.
3. **Esquema `public`:** la copia trae `CREATE SCHEMA public`, que ya existe.
4. **Permisos por defecto de Supabase:** solo los toca el superusuario; la
   parte final se carga como superusuario.
5. **Extensiones:** `pg_cron` y `pg_net` no viajan con los esquemas.
6. **`cron.job`:** `postgres` no puede editarla a mano; `cron.alter_job`.
7. **`copia.sh`** daba por mala una copia buena (`grep -q` con `pipefail`) y
   dejaba el archivo.

## Lo que corrigió la revisión independiente (una sola, 02/12/2026)

Scripts:

- **Grave:** los **disparadores de RWAdar sobre `auth.users`**
  (`usuarios_alta_perfil`, `rwadar_novedades_confirmacion`,
  `rwadar_novedades_borrado`) no viajaban: un alta nueva se quedaba sin
  perfil. Confirmado en el ensayo (0 disparadores, perfil 0) y corregido
  (3 disparadores, perfil 1).
- Todo lo que puede hacer fallar la copia (conexión, cartera con FORCE RLS,
  Vault, Auth y extensiones del servidor, servidor vacío, **avisos a medio
  enviar**) se comprueba **antes** de pausar la nube.
- El estado original de los trabajos de la nube se guarda fuera de la copia
  (`cron-nube-original.csv`): repetir la mudanza ya no los da todos por
  apagados. `reanudar-nube` pausa antes este servidor; nueva orden `pausar`.
- Auth como en la nube: contraseña mínima 12, cambio de correo seguro, 30
  correos por hora y redirecciones exactas (también la de revisión).
- La contraseña de la nube va por el entorno y la clave secreta por la
  entrada estándar de curl: no salen en `ps`.
- `correo.sh` rechaza los puertos 25 y 465 (Hetzner los bloquea), prueba la
  conexión y guarda la contraseña entre comillas simples (un `$` no la rompe).
- Instalador: espera a cloud-init y al bloqueo de apt, limita los registros
  de Docker (3 × 10 MB), comprueba que fail2ban protege SSH y avisa si no.
- Mensaje claro si algo falla sin un error previsto (`set -E` + `trap ERR`).

Guías: el **túnel de GitHub** (no estaba: `tunel-github.sh` y paso 7.5), la
vuelta atrás y la recuperación coherentes con los scripts, el **ensayo con
los datos de verdad** (paso 6 bis), el **APK nuevo** y cerrar las altas en la
nube la noche del cambio, la contraseña de la base el día antes, la ciudad
real del servidor en la privacidad, el PDF del DPA fuera del repositorio
público, el cierre de la conexión tras el primer cambio de contraseña, el
puerto 587, la prueba de la app sin Android, nada de «Avisar novedad» esa
noche, el canal propio de la versión de Play y los pasos de Apple que
faltaban (identificador, llave APNs, Team ID y probador interno).

## Lo que este ensayo NO demuestra

- La copia desde la **nube de verdad**, con su usuario `postgres` (no
  superusuario): eso es el **paso 6 bis** de la guía, sin pausar nada. Si ese
  usuario no puede saltarse la protección de la cartera, `mudanza.sh` se para
  antes de tocar nada.
- El certificado real de Let's Encrypt (aquí Caddy usó su autoridad interna
  para `localhost`), el cortafuegos de Hetzner, `ufw`, `fail2ban`, cloud-init
  y el reloj de las copias (`systemd`): en el ensayo no se toca el sistema.
- La web, la app y los flujos de GitHub apuntando al servidor: es el PR del
  día de la mudanza.
- Fuera de RWAdar: en la máquina de ensayo, `supabase-pooler` (no puede
  subir su límite de archivos) y `edge-functions` (certificado del proxy) se
  reiniciaban. RWAdar no usa ninguno de los dos (el túnel va directo a la
  base, `127.0.0.1:5433`).

## Salida del ensayo completo (después de los arreglos)

Rutas cambiadas a las del servidor (`/opt/rwadar`), claves recortadas.
Cuentas de prueba inventadas (`@ensayo.rwadar.test`).

```text
════ A · «Nube falsa»: servidor nuevo con RWAdar completo ════
Claves nuevas: 19 (no se enseñan; están en .env).
✔ LISTO. Nuestro servidor funciona en https://localhost (todavía sin datos).
Resumen: 39 bien, 0 con fallo
Lotes: 34 bien, 0 con fallo
alta ana@ensayo.rwadar.test -> HTTP 200
alta beto@ensayo.rwadar.test -> HTTP 200
alta carla@ensayo.rwadar.test -> HTTP 200
cartera de ana guardada por la API -> HTTP 200
3 secretos de Vault de ensayo
── Foto de ANTES ──
plataformas por la API: 92 · ofertas: 48
catálogo (huella sha256 de las ofertas por la API): 7df847bab335b634
cuentas: 3 · huella ids+hash contraseña: 320766a1b409f86d
perfiles: 3
carteras: 1
trabajos programados: rwadar-novedades-limpieza(postgres), rwadar-retencion-dispositivos(postgres)
secretos Vault: EXPO_ACCESS_TOKEN, RWADAR_COINGECKO_DEMO, RWADAR_VAPID_PRIVADA
revisión publicada del catálogo: 8d237e98
clave pública de la nube falsa: sb_publishable_…
════ B · mudanza.sh copiar ════
trabajos encendidos en la nube falsa antes: 2
(la copia entra como desde la nube: dirección con contraseña, por la entrada estándar)
── Copia de Supabase en la nube ──
── 1/3 · Comprobaciones (todavía no se ha tocado nada) ──
  ✔ Conectado. Esquemas de RWAdar: public rwadar_catalogo rwadar_comunidad_privada rwadar_cuentas_privadas rwadar_medicion rwadar_mercado rwadar_novedades
  ✔ Extensiones: pg_cron pg_net pg_stat_statements pgcrypto plpgsql supabase_vault uuid-ossp. Disparadores de las cuentas: 3.
  ✔ Trabajos programados: 2 (2 encendidos).
── 2/3 · Pausando los trabajos programados de la nube ──
  ✔ Trabajos programados de la nube EN PAUSA y sin avisos a medias (se reanudan con: bash mudanza.sh reanudar-nube).
── 3/3 · Copiando ──
  ✔ Datos de RWAdar copiados (2.2M).
  ✔ Cuentas copiadas (con sus contraseñas cifradas: nadie tendrá que cambiarla).
  ✔ Secretos de Vault: 3 (no se enseñan).
  ✔ Recuentos guardados: 57 tablas.
  ✔ Copia guardada en /opt/rwadar/mudanza (solo la puede leer root).
trabajos encendidos en la nube falsa después de copiar: 0
════ C · Se BORRA el servidor entero y se instala otro desde cero ════
Claves nuevas: 19 (no se enseñan; están en .env).
✔ LISTO. Nuestro servidor funciona en https://localhost (todavía sin datos).
clave pública nueva: sb_publishable_… (distinta: sí)
buzón falso (Mailpit) en marcha como supabase-mail:2500, solo para el ensayo
════ D · mudanza.sh cargar ════
── Comprobaciones antes de cargar ──
  ✔ Este servidor está listo, vacío y es compatible (Auth y extensiones).
── Cargando (esto tarda poco: la base de RWAdar ocupa unos 100 MB) ──
  ✔ Extensiones listas: pg_cron pg_net pg_stat_statements pgcrypto plpgsql supabase_vault uuid-ossp.
  ✔ Estructura creada (esquemas, tablas, vistas y funciones).
  ✔ Cuentas cargadas.
  ✔ Datos cargados.
  ✔ Índices, políticas de seguridad y permisos creados.
  ✔ Disparadores de las cuentas: 3.
  ✔ Trabajos programados: 2, EN PAUSA hasta «mudanza.sh activar» (2 se encenderán); secretos de Vault: 3.
── Comparando tabla por tabla (filas en la copia → filas en este servidor) ──
  ✔ Las 57 tablas coinciden. Cuentas: 3.
✔ MUDANZA CARGADA. Comprueba con: bash /opt/rwadar/repo/rwadar-servidor/estado.sh
  Los trabajos programados de aquí siguen EN PAUSA hasta «bash /opt/rwadar/repo/rwadar-servidor/mudanza.sh activar».
trabajos encendidos en el servidor tras cargar: 0
  ✔ Encendidos: rwadar-novedades-limpieza, rwadar-retencion-dispositivos.
  ✔ Borrada la copia de la mudanza (ya no hace falta; las copias de cada noche siguen en /opt/rwadar/copias).
  ✔ Trabajos de este servidor EN PAUSA (para que no avisen dos veces).
  encendidos tras pausar: 0
  ✔ Encendidos: rwadar-novedades-limpieza, rwadar-retencion-dispositivos.
  ¿queda la copia de la mudanza con datos personales? 0 archivos (0 = borrada al activar)
── Foto de DESPUÉS ──
plataformas por la API: 92 · ofertas: 48
catálogo (huella sha256 de las ofertas por la API): 7df847bab335b634
cuentas: 3 · huella ids+hash contraseña: 320766a1b409f86d
perfiles: 3
carteras: 1
trabajos programados: rwadar-novedades-limpieza(postgres), rwadar-retencion-dispositivos(postgres)
secretos Vault: EXPO_ACCESS_TOKEN, RWADAR_COINGECKO_DEMO, RWADAR_VAPID_PRIVADA
revisión publicada del catálogo: 8d237e98
── ¿Iguales? ──
IDÉNTICAS
════ E · Las personas entran con su MISMA contraseña en el servidor nuevo ════
  ✔ ana entra con su contraseña de siempre
  ✔ beto entra con su contraseña de siempre
  ✔ carla entra con su contraseña de siempre
  contraseña equivocada -> SIN_TOKEN invalid_credentials
  cartera de ana (vista mi_cartera, con su sesión): [{"version":1}]
  cartera de ana SIN sesión (debe denegarse): denegado (correcto)
  ana puede seguir guardando su cartera: HTTP 200
  alta nueva en el servidor nuevo: HTTP 200
  ¿entra sin confirmar el correo? SIN_TOKEN email_not_confirmed
  correo recibido: «Confirma tu correo y desbloquea gratis la Academy» de fake_sender para nuevo@ensayo.rwadar.test
  plantilla de RWAdar: pie con Alzira=true, párrafo de avisos=true, enlace a https://localhost/auth/v1/verify…/auth/v1/verify
  al pulsar el enlace del correo -> HTTP 303 y lleva a https://rwadar.pages.dev/#…(sesión)
  ¿entra ya confirmado? eyJhbGciOiJF…
  disparadores de RWAdar en las cuentas: rwadar_novedades_borrado, rwadar_novedades_confirmacion, usuarios_alta_perfil
  ¿el alta nueva tiene perfil? 1 (1 = sí)
  ¿y su permiso de avisos (casilla marcada en el alta)? 0 filas en el historial
  contraseña de 8 letras en un alta: weak_password
════ F · Copia de cada noche y recuperación ════
  ✔ Conectado. Esquemas de RWAdar: public rwadar_catalogo rwadar_comunidad_privada rwadar_cuentas_privadas rwadar_medicion rwadar_mercado rwadar_novedades
  ✔ Extensiones: pg_cron pg_net pg_stat_statements pgcrypto plpgsql supabase_vault uuid-ossp. Disparadores de las cuentas: 3.
  ✔ Trabajos programados: 2 (2 encendidos).
  ✔ Datos de RWAdar copiados (2.2M).
  ✔ Cuentas copiadas (con sus contraseñas cifradas: nadie tendrá que cambiarla).
  ✔ Secretos de Vault: 3 (no se enseñan).
  ✔ Recuentos guardados: 57 tablas.
  ✔ Guardada y comprobada: /opt/rwadar/copias/rwadar-20261202-1044.tar.gpg (1.7M).
  ✔ Copias guardadas: 5.
════ G · Recuperar la copia de esta noche en un servidor NUEVO (si se pierde el servidor) ════
  La base de este servidor tiene 4 cuentas. Se va a BORRAR entera.
  ✔ Base vacía y servidor en marcha, con las mismas claves. Ya puedes repetir la mudanza.
  cuentas tras empezar de cero: 0
  ✔ Copia rwadar-20261202-1044.tar.gpg descifrada.
  ✔ Este servidor está listo, vacío y es compatible (Auth y extensiones).
  ✔ Extensiones listas: pg_cron pg_net pg_stat_statements pgcrypto plpgsql supabase_vault uuid-ossp.
  ✔ Estructura creada (esquemas, tablas, vistas y funciones).
  ✔ Cuentas cargadas.
  ✔ Datos cargados.
  ✔ Índices, políticas de seguridad y permisos creados.
  ✔ Disparadores de las cuentas: 3.
  ✔ Trabajos programados: 2, EN PAUSA hasta «mudanza.sh activar» (2 se encenderán); secretos de Vault: 3.
  ✔ Las 57 tablas coinciden. Cuentas: 4.
✔ MUDANZA CARGADA. Comprueba con: bash /opt/rwadar/repo/rwadar-servidor/estado.sh
  ✔ Encendidos: rwadar-novedades-limpieza, rwadar-retencion-dispositivos.
  ✔ IDÉNTICA a la de antes de perder el servidor
════ H · estado.sh ════
── Piezas del servidor ──
  ✔ db: en marcha
  ✔ auth: en marcha
  ✔ rest: en marcha
  ✔ api-gw: en marcha
  ✔ caddy: en marcha
  ✔ studio: en marcha
  ✔ meta: en marcha
── API ──
  ✔ Cuentas (Auth) responden por dentro
  ✔ Un visitante ve 92 plataformas y 48 ofertas
── Máquina ──
  ✔ Disco: 46G libres (34% usado)
  ✔ Memoria: 13Gi disponibles de 15Gi
  ✔ Última copia: rwadar-20261202-1044.tar.gpg (hace 0 h)
  ! 73 actualizaciones pendientes (se instalan solas por la noche)
✔ TODO BIEN
```

Túnel de GitHub, probado con un SSH real (puerto 2222 en el ensayo):

```text
  ✔ La base escucha solo dentro del servidor, en 127.0.0.1:5433.
  ✔ Usuario tunel-github: sin contraseña, sin terminal, solo el túnel a la base (llave nueva).
  ✔ Túnel probado: se llega a la base, y el usuario no puede ejecutar órdenes.
túnel abierto como lo abrirá GitHub (llave + huella guardadas)
por el túnel: usuario postgres, 97 plataformas, 3 cuentas
¿shell con la llave del túnel? This account is currently not available.
¿túnel a la API (8000) en vez de la base? 000 (000 = rechazado)
```

(97 filas en `public.plataformas`: las 92 del radar público más las
descartadas.)

Borrar una cuenta por la API (como el botón de la app), en la primera vuelta:

```text
borrar_mi_cuenta por la API ->  HTTP 204
¿carla sigue en auth.users? 0
¿carla puede entrar? SIN_TOKEN invalid_credentials
¿su perfil? 0
```
