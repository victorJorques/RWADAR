# Panel de control de RWAdar · traspaso

*23 de octubre de 2026 · Claude.* Lo pidió Víctor el 22/10: un panel para
vigilar la web y la app y gestionar las cuentas, compartido con Eric y Samuel
por WhatsApp sin que tengan que hacerse cuenta. Manual de uso:
[`rwadar-panel/LEEME.md`](../../rwadar-panel/LEEME.md).

## El tablero dentro de Ollivander (1 de enero de 2027 · Claude)

Víctor pidió ver y gestionar RWAdar desde Ollivander, su organizador (artefacto de claude.ai). Hecho allí, no en
este repositorio: una pestaña **RWAdar** (mercado, cifras en tarjetas de cristal, estado de un vistazo, lo pendiente,
visitas, catálogo, cuentas, avisos y noticias), un botón **Gestionar** (encender o apagar → Interruptores de este
panel; ver; lanzar flujos de GitHub; órdenes para Claude) y un **código de 4 dígitos** para entrar en Ollivander.
Las cifras las guarda Claude en la base del artefacto (`rwadar/panel`); cómo rehacerlas: `rwadar-panel/ollivander/LEEME.md`.
Falta: las visitas (GitHub no tiene `CLOUDFLARE_ANALITICA_TOKEN` y la conexión de Cloudflare de la sesión no ve la cuenta).

## Aspecto nuevo (1 de enero de 2027 · Claude)

Víctor pasó un Reel de Instagram con un «Admin Dashboard» claro y pidió ese
panel para RWAdar. Se ha cambiado **solo el aspecto** (`rwadar-panel/publico/`
y la página de aviso de `nube/manejador.mjs`); la API, las claves, los
permisos y los enlaces de los socios no se tocan.

- **Tema claro:** fondo casi blanco con azul, tarjetas blancas redondeadas y
  la letra Geist. Las variables de `panel.css` conservan su nombre.
- **Menú con iconos** (`icono()` en `util.js`, trazos propios) y sección
  activa en azul. En el móvil, pastillas que se deslizan.
- **Cabecera:** saludo con el nombre de quien entra, buscador de secciones
  (escribe «cuentas», «visitas», «ofertas»… y Enter), botón de actualizar,
  campana con el número de cosas que corregir (abre Salud) y círculo con la
  inicial (abre Ajustes).
- **Resumen:** cuatro cifras con icono (visitas de 7 días con su cambio frente
  a la semana anterior, cuentas, cargas del catálogo y ofertas en el radar),
  gráfico de área de las visitas de 30 días, rosco de dónde se abre el
  catálogo, estado general y cosas que corregir. Todas las cifras salen de la
  API: si una consulta falla, su tarjeta lo dice y las demás siguen.
- **Gráficos:** curva suave que no inventa picos (`curva()`), relleno bajo la
  primera serie y `rosco()` en `graficos.js`.
- **Comprobado** con la demostración (`npm run panel:demo`) en un navegador a
  1366, 390 y 320 px: todas las secciones, el buscador, la campana, el
  círculo y actualizar; nada se sale de la pantalla. `npm run test:panel`:
  49/49.
- **Pendiente:** subirlo a la nube con `npm run panel:nube` desde el ordenador
  de Víctor (ahí están las llaves de los enlaces), cuando él lo diga.

## Dónde está

- **Código:** `rwadar-panel/`, en la rama `claude/panel-control`. No está
  unida a `main`; `package.json` añade `panel`, `panel:demo`, `panel:nube`,
  `panel:nube:demo` y `test:panel` (este último dentro de `npm test`), y
  `.gitignore` readmite `rwadar-panel/` e ignora `datos/`, `datos-demo/` y
  `nube/generado/`. No toca `rwadar-site/` ni ninguna ruta con huella aprobada.
- **En internet:** Worker `rwadar-panel` en
  <https://rwadar-panel.victorjorquesgranero.workers.dev>, con KV
  `rwadar-panel-almacen` y un cron cada hora. Lo subió Claude con permiso
  expreso de Víctor (22 y 23/10) usando `npm run panel:nube`.
- **Claves:** en `rwadar-panel/.env.local` del ordenador de Víctor (fuera de
  Git) y como secretos del Worker: token de Cloudflare (solo Account Analytics
  Read), clave secreta de Supabase, token de registros de Supabase y un
  `GITHUB_TOKEN` fino de solo lectura sobre RWADAR y RWAdar-downloads (no ve
  Calix; caduca el 23/10/2027).
- **Enlaces de los socios:** uno por persona; las llaves están en
  `rwadar-panel/datos/nube.json` (fuera de Git) y en Cloudflare solo su huella.
  `publicar.mjs` las conserva al volver a subir.

## Qué hace

Salud (15 comprobaciones), visitas de Web Analytics y velocidad real (LCP,
INP y CLS por móvil y ordenador), uso de la app (aperturas del catálogo leídas
de los registros de Supabase), descargas del APK, cuentas (confirmar, bloquear,
borrar) con el estado de sus correos, catálogo y Academy por dentro, lo que
caduca y lo gastado de cada plan gratis, y registro con quién hizo cada cosa.
**No apaga ni enciende la web**: Víctor lo decidió el 22/10; cuando haga falta
os lo pide.

## Lo comprobado contra producción

- Web Analytics por GraphQL funciona. Cloudflare solo cuenta exacto 7 días;
  más allá muestrea 1 de cada 10. El panel apunta cada día las visitas exactas
  (`visitas-AAAA-MM-DD`) para que los 30 días se corrijan solos.
- Registros de Supabase: la tabla `logs` filtra por `source` (no
  `source_name`); los detalles van en `log_attributes['request.path']`,
  `['request.headers.user_agent']`, `['request.headers.x_client_info']`. La app
  es `okhttp` + `runtime=react-native`. La API da 429 si se consulta seguido.
- Desde Cloudflare, GitHub corta las consultas sin clave: hace falta el token.
- La sesión antigua de `wrangler` solo tenía Pages; se rehízo `wrangler login`.
  La fecha de compatibilidad del Worker no puede pasar de 2026-08-27 con
  wrangler 4.125.0.
- **La web no mide las fichas de oferta y plataforma.** `assets/analitica-*.js`
  solo carga el beacon de Web Analytics en portada, Academy y páginas legales
  (`spa: false`); las fichas abiertas dentro de la portada tampoco cambian de
  ruta. Saber qué fichas se miran o qué clics van a cada plataforma exige un
  cambio en la web; `lib/contenido.js` cruzará las rutas `/ofertas/…` solas si
  algún día aparecen.
- Uso de los planes: `workersInvocationsAdaptive` y `kvOperationsAdaptiveGroups`
  por GraphQL (token con *Account Analytics: Read*); Supabase da
  `/v1/projects/{ref}/analytics/endpoints/usage.api-counts?interval=7day`,
  `/health` y el plan en `/v1/organizations/{slug}`. La facturación de GitHub
  (`/users/{user}/settings/billing/usage`) no la deja leer el token fino (403):
  los minutos se cuentan con los trabajos de cada ejecución. La app se compila
  con EAS (Expo, 15 compilaciones Android al mes gratis) lanzado desde GitHub.
- En la nube cada visita tiene **50 consultas externas** como mucho; la salud
  completa gasta unas 32.

## Pendiente (decisión de Víctor)

- **Retirar el catálogo desde el panel:** la base devuelve 42501 a
  `service_role` sobre `public.catalogo_publicacion` (y también sobre
  `perfiles` y `vigilancia`). Haría falta `GRANT SELECT, UPDATE ON
  public.catalogo_publicacion TO service_role;`. No se ha aplicado: es un
  cambio de permisos en producción. Mientras, el panel no enseña el botón.
- Unir la rama a `main` cuando Víctor lo diga.

## Pruebas

`npm run test:panel`: 45/45 (contra el simulador `rwadar-panel/demo/simulador.js`
y `demo/simulador-extra.js`). Recorrido completo con datos reales en el panel
local y en el de la nube el 23/10.
