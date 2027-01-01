# El tablero de RWAdar dentro de Ollivander

Ollivander es el organizador personal de Víctor (un artefacto de claude.ai). Desde el 1 de enero de 2027 tiene una
pestaña **RWAdar** con el mercado, las cifras del catálogo, las cuentas, los avisos, las noticias, lo pendiente y un
botón **Gestionar** (encender o apagar, ver, lanzar y pedir).

La página de un artefacto no puede salir a internet: las cifras las guarda Claude en su base, en el documento
`rwadar/panel`. Cuando Víctor diga «actualiza el tablero de RWAdar»:

1. (Opcional) lanzar «Números de RWAdar» para tener las cuentas de hoy.
2. `bash rwadar-panel/ollivander/actualizar.sh <carpeta vacía>` → deja `panel.json`.
3. Guardarlo con `db_write` (op `set`, ruta `rwadar/panel`, con su `ifVersion`) en el artefacto Ollivander y comprobarlo
   con `db_get`.

Lo que cambia a mano: `pendientes.json` (lo que depende de Víctor) y `gestion.json` (los botones de «Gestionar»).
Las visitas salen cuando GitHub tenga `CLOUDFLARE_ANALITICA_TOKEN`: se añaden al documento como
`visitas: { at, d7, d7prev, d30, paginas7, serie:[{d,v}], paises:[{n,v}] }`. Nunca con cifras de ejemplo.

El código de 4 dígitos para entrar en Ollivander lo elige Víctor; se guarda hecho un resumen en `settings/codigo`.
Si lo olvida, se borra ese documento y la página le pide uno nuevo.

## Noticias de sus inversiones (no es de RWAdar, pero vive en el mismo Ollivander)

- Ollivander las busca solo al abrirlo y cada hora mientras está abierto, y avisa dentro de la página.
- Para el aviso al móvil hay una tarea programada de Claude, «Ollivander: noticias de mis inversiones»
  (cada 2 horas, de 7:47 a 21:47, hora de España): lee `cartera` y `senales`, busca noticias nuevas, las guarda en
  `senales` y manda el aviso por la app de Claude. Gasta uso de IA en cada ejecución. Se pausa o se cambia en
  claude.ai › Code › Rutinas, o pidiéndoselo a Claude.
