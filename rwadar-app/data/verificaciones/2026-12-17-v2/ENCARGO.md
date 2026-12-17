# Encargo del 17/12/2026: retirar Cartagena 16

**Decisión de Víctor (16/12/2026, hacia las 18:45).** A la pregunta «Hausera pidió enseñar Cartagena 16 solo hasta hoy:
¿la retiro mañana, 17 de diciembre, de la web y de las apps?» contestó: «Sí, retírala mañana».

Ese sí cubre, **el 17/12 y solo para retirar `hausera-cartagena-16`**: aplicar la entrega del catálogo, publicar la web
(revisión y producción) y enviar la OTA a las dos apps. No cubre nada más.

## Antes de empezar

- No se hace antes del 17/12 (día de España).
- Si hay otro ciclo en marcha (rama `claude/cerrojo-ciclo-*`) o Víctor ya ha pasado el documento del día, la retirada **va
  dentro de ese ciclo**, en la misma tanda. No se hacen dos publicaciones a la vez.
- Si ya está retirada, no se repite: se dice y se acaba.

## Qué se retira

1. **Catálogo:** `hausera-cartagena-16` sale de la entrega. Quedan 76 ofertas si no cambia nada más (hoy 77: 48/25/4; sale
   de «en camino»). Nada más se toca ni se vuelve a fechar.
2. **Antes de aplicar** (NORMAS §3): su entrada en `rwadar-editorial-source/ofertas/fichas.json` y `fotos.json`, y su foto.
3. **Después de aplicar:** su ilustración, sus páginas `rwadar-site/ofertas/` y `rwadar-site/en/ofertas/`, y sus entradas en
   `transparencia.json` y en el inglés. El resto de ilustraciones se conserva como está publicado (entrada 126).
4. **Oferta destacada:** `OFERTA_DESTACADA` en `rwadar-site/assets/rwadar-20260820.js` y `rwadar-movil/lib/destacadas.js`.
5. **Ficha propia:** `FICHAS_PROPIAS` en esos dos archivos y en `rwadar-fichas.js`.
6. **Página de campaña:** `/campanas/cartagena-16/` deja de enseñar la oferta, sus imágenes y su vídeo, y salen de
   `rwadar-publicacion-segura.js`. Los enlaces ya compartidos (`/campanas/cartagena-16/`, `/ofertas/hausera-cartagena-16`,
   `/ir/cartagena-16/` y `/ir/cartagena-16-app/`) no pueden acabar en un error ni seguir llevando a la oferta: llevan a
   `/plataformas/hausera`. Es criterio de Claude, no palabras de Víctor.
7. **Pruebas** que dan por hecho que la oferta está: se adaptan a que ya no está, sin quitar las comprobaciones generales.

## Qué no se toca

- **Hausera como plataforma:** sigue en el radar y la primera hasta el 23/12 (`PLATAFORMA_DESTACADA`). Víctor no ha pedido
  quitarla.
- La medición de la campaña en la base: los recuentos se conservan y no se cambia la base para esto.
- Ningún aviso a los usuarios por la retirada. No se borra nada de la historia de Git ni de las entregas anteriores.

## Terminado significa

- Visto en `rwadar.app` a 390 y 1366 px: Cartagena 16 no sale en Inicio, Ofertas ni el buscador, Hausera sigue bien y los
  cuatro enlaces antiguos llevan a Hausera.
- OTA enviada a Android y iPhone, con su grupo anotado.
- Entrada en `docs/tareas/PARA-CODEX.md`, la línea de NORMAS §3 al día y ningún cerrojo abierto.

---

**Hecho el 17/12/2026.** La entrega es la `2026-12-16.3` (`../2026-12-16.3-v2/`): lleva la fecha del último corte documental
porque no se releyó ninguna ficha. No hay que aplicar nada desde esta carpeta.
