# rwadar-servidor · nuestro servidor con la base de datos

Supabase autoalojado (`self-hosted/v0.8.6`) en un VPS de Hetzner en la UE,
con `api.rwadar.app` delante (Caddy, HTTPS). La web sigue en Cloudflare.

- Guía paso a paso para Víctor: [`docs/GUIA-SERVIDOR-PROPIO.md`](../docs/GUIA-SERVIDOR-PROPIO.md)
- Ensayo con Docker y revisión: [`docs/VERIFICACION-SERVIDOR-PROPIO-2026-12-02.md`](../docs/VERIFICACION-SERVIDOR-PROPIO-2026-12-02.md)

| Archivo | Para qué |
|---|---|
| `instalar.sh` | Deja un Ubuntu 24.04 recién creado con Supabase, claves nuevas, HTTPS, cortafuegos, parches y copia nocturna. Se puede repetir |
| `mudanza.sh` | Trae la base de la nube (con comprobaciones antes de pausar nada); `activar`, `pausar`, `reanudar-nube`, `copiar`, `cargar [--copia]` |
| `tunel-github.sh` | Usuario `tunel-github` que solo reenvía a `127.0.0.1:5433` (la base), para los flujos de GitHub |
| `copia.sh` | Copia cifrada de todo (cartera y Vault incluidos); 14 en `/opt/rwadar/copias` |
| `estado.sh` | Cómo está el servidor, en llano (solo mira) |
| `correo.sh` | SMTP de Auth (puerto 587; Hetzner bloquea 25 y 465) |
| `empezar-de-cero.sh` | Base del servidor vacía (pide `BORRAR`); nunca después del cambio |
| `comun.sh` | Funciones comunes (copiar y cargar un «paquete») |
| `claves.mjs` | Claves nuevas del `.env` (también `sb_publishable_` y `sb_secret_`) |
| `docker-compose.rwadar.yml`, `Caddyfile` | Lo propio de RWAdar encima del compose oficial: puertos solo en 127.0.0.1, Auth como en la nube, plantillas de correo, solo `/auth/v1` y `/rest/v1` a internet |
| `servidor.test.mjs` | Pruebas sin Docker (van en `npm run test:tools`) |

Nada de aquí imprime secretos salvo donde la guía lo pide (el llavero del
paso 6 y los secretos de GitHub del paso 7.5), y solo en la pantalla de root.
