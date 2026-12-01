# Medición de campañas · 27/11/2026

Encargo de Víctor (27/11/2026): presentar una oferta junto con la empresa que la
ofrece (piloto A/B en la web y la app) y **medir de verdad** cómo funciona y
cuánta gente pasa a su web. La medición la ve solo el equipo de RWAdar; el
público ve la oferta como cualquier otra ficha.

## Cómo funciona

| Pieza | Dónde | Qué hace |
|---|---|---|
| Base | `rwadar-app/db/40_medicion_campanas.sql` (+ copia en `supabase/migrations/`) | Solo **sumas por día**: «día, campaña, variante, acción, detalle → n». Sin IP, cookies ni identificadores. Nace **apagada**. La única escritura es `medir_campana()` (lista cerrada de acciones, variantes, fechas, interruptor y cupo diario). Leer: solo administradores (`es_admin()`). Conservación: 24 meses. |
| Servidor | `rwadar-acceso/medicion-servidor.mjs` | `POST /api/medir` (la página con `sendBeacon`, la app con `fetch`): valida la forma, respeta DNT/GPC, ignora robots, cupo por visitante y contesta siempre 204 (medir nunca rompe la página). `GET /api/acceso/medicion?campana=…` devuelve las sumas, solo con sesión de administrador. |
| Enlace a la empresa | la página | Va **directo** a su web con `utm_content=<canal>-<piloto>`; el clic se cuenta aparte. Si el contador falla, la persona llega igual. |
| Web y app | paquete de lanzamiento de cada campaña | Tarjeta viva en el catálogo (`datos/campanas.json`), página de la campaña en `/campanas/<nombre>/` y, en la app, la tarjeta nativa y el visor. Se añaden **el día del lanzamiento**, no antes: el contenido es confidencial hasta que la empresa da su conformidad. |

Acciones que se cuentan: `tarjeta_vista`, `tarjeta_abierta`, `ficha_vista` (con el
origen de la visita: `catalogo`, `directo` —enlace pegado o compartido—,
`buscador`, `redes`, `otra-web` o `app`; nunca la dirección de origen),
`lectura` (25/50/75/100), `tiempo` (15/30/60/120 s), `simulador`, `planta`,
`foto`, `documento`, `guardar` y `clic_salida`.

El piloto (A o B) se sortea en cada visita y **no se guarda nada en el
dispositivo**, así que no hace falta pedir consentimiento (LSSI art. 22.2). Se
cuenta por visita, no por persona.

## Lo compartido (migración 42, 01/12/2026)

Petición de Víctor: «que cuantifique también las entradas… las del link… y las compartidas»; permiso: «Tienes mi
permiso para tocar lo que necesites».

- **Compartir**: cada vez que alguien elige WhatsApp, Correo, Copiar enlace o «Más opciones» en el botón Compartir de
  la Ficha clara (web, o la cabecera de la app), suma 1 en `compartir` con el detalle `whatsapp`, `correo`, `enlace` u
  `otro`. Cuenta la elección, no si de verdad se envió.
- **Llegadas por enlace compartido**: el enlace que sale lleva `?via=whatsapp|correo|enlace|otro`
  (`assets/compartir-20261201.js` y `rwadar-movil/componentes/Compartir.js`, en todas las fichas). En la Ficha clara,
  esa visita cuenta en `ficha_vista` como `compartido-whatsapp`, `compartido-correo`, `compartido-enlace` o
  `compartido-otro` (antes caía en `directo`), y la marca se quita de la dirección para no contarla dos veces.
- El botón avisa a la página con el evento `rwadar:compartir` ({via}); en la app, `FichaPropia.js` lo lanza dentro de la
  vista web. Lista cerrada en la base (`db/42_medicion_compartir.sql`), en el servidor (`ACCIONES_M`) y en la página.
- Informe: `informe-medicion.mjs` añade «Veces compartida», «visitas que llegaron por un enlace compartido» y la tabla
  por vía. Flujo «Medición de campañas (base)»: `ensayo-42`, `aplicar-42` (copia antes, confirmar `MEDICION`),
  `verificar-42`.

## Pruebas

- `node rwadar-app/probar-medicion-campanas.mjs`: la 40 en PGlite (51 pruebas:
  apagada por defecto, cada rechazo, fechas, cupo, permisos, lectura de
  administradores, apagado y limpieza). El verificador detecta tablas abiertas,
  RLS quitada o lectura abierta a `anon`.
- `node --test rwadar-acceso/medicion.test.mjs`: 11 pruebas del servidor.
- `rwadar-acceso/compilar.test.mjs` vigila además que el módulo sea autónomo.

## El informe (cuando Víctor lo pida)

No hay panel: los datos se guardan y el informe se saca a petición, por una vía
privada (el repositorio es público y los flujos de GitHub publican sus registros).

1. Víctor, con su sesión de administrador en la web, abre
   `https://rwadar.pages.dev/api/acceso/medicion?campana=<nombre>` y guarda la
   respuesta; o, en el editor SQL de Supabase, ejecuta
   `rwadar-app/db/40_medicion_campanas_informe.sql` y exporta el CSV.
2. `node rwadar-app/informe-medicion.mjs datos.json --nombre "…"` da el informe:
   visitas, cómo llegaron (enlace directo, catálogo, redes…), clics a la
   empresa, lectura y documentos por versión y canal, y si la diferencia entre
   versiones es clara o puede ser casualidad (prueba de dos proporciones).
   Prueba: `node rwadar-app/probar-informe-medicion.mjs`.

## Orden de lanzamiento (cada paso, con orden expresa de Víctor)

1. Aplicar la 40 en Supabase con copia antes, y su verificador.
2. Publicar la web con `/api/medir` (todavía sin campañas: no cambia nada visible).
3. Con la conformidad de la empresa: alta de la oferta en el catálogo (ciclo
   normal), aplicar el paquete de la campaña, `npm test`, revisión, publicar
   web, OTA de la app y alta de la campaña en la 40 (`activar` + campaña).
4. Probar de punta a punta: un clic en la web publicada sube el contador; la
   empresa confirma que ve la visita con su `utm_content` en su analítica.
5. Actualizar Privacidad (apartado de estadísticas) **en la misma publicación**.
6. A los 14 días: informe con las sumas de RWAdar y las de la empresa; cerrar
   la campaña (deja de contar; las sumas se conservan).
