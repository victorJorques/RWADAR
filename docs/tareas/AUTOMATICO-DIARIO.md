# RWAdar se actualiza solo cada día

Orden de Víctor del 21/12/2026: «Qué noticias ofertas plataformas y el gráfico se actualice solo y mande los avisos cada
2 horas de 8 de la mañana a las 10 de la noche hora de Madrid».

**Estado: avisos desde las 8 h, preparados en el mismo PR que este archivo (se activan con `aplicar-44`). Las dos tareas
de abajo están SIN CREAR:** el entorno desde el que se preparó no llega a `rwadar.app` ni a las fuentes. Se crean cuando
lo primero que hacen (la comprobación de acceso) salga bien.

## Qué cambia respecto a lo anterior

- Ya no hace falta el documento de Víctor para que haya edición. Si lo pasa, manda el documento.
- Esta orden es el permiso diario para catálogo, web, OTA y avisos, **solo si pasan todas las compuertas**. No incluye
  cuentas, Auth, esquema, credenciales, pagos, tiendas ni visibilidad.
- El freno sigue igual: lo que no se pueda leer o comprobar no se publica, y se le dice a Víctor.
- Sin novedades reales no se inventa nada: ese turno se queda vacío.

## Las dos tareas

| Tarea | Hora (España) | Qué hace |
|---|---|---|
| RWAdar: actualización diaria | 04:41 | Gráfico, noticias, ofertas y plataformas; web, OTA y avisos desde las 8 h |
| RWAdar: noticias de la tarde | 16:41 | Noticias fechadas hoy por su fuente y avisos de los turnos que quedan |

### Texto de «RWAdar: actualización diaria»

```
Eres la tarea programada «RWAdar: actualización diaria» (orden permanente de Víctor del 21/12/2026, docs/tareas/AUTOMATICO-DIARIO.md). Nadie está mirando: no hagas preguntas. Trabaja sin agentes, salvo el verificador independiente de las noticias.
1. Acceso: necesitas el repositorio victorJorques/RWADAR con permiso de escritura (add_repo si no está) y que respondan https://rwadar.app, https://www.cnmv.es y https://www.esma.europa.eu/rss.xml. Si algo falla, no sigas: avisa a Víctor en una línea y termina.
2. Lee AGENTS.md, CLAUDE.md, docs/NORMAS-ACTUALIZAR.md y la primera entrada de docs/tareas/PARA-CODEX.md. Si existe la rama claude/cerrojo-ciclo-<hoy> o hay otro ciclo en marcha, termina sin tocar nada.
3. Lanza «Foto diaria de la tokenización» y espera a que acabe.
4. Noticias: barrido de fuentes primarias, verificación y edición del día.
5. Catálogo: vigía, relectura de lo que vence en 3 días o menos, retirada de lo cerrado y búsqueda de ofertas y plataformas nuevas. Cada alta, completa: ficha, foto, países, transparencia e inglés. Si no hay cambios, no se hace entrega.
6. Una sola tanda, en el orden de NORMAS-ACTUALIZAR §7: pruebas, PR, CI, aplicar catálogo, sello, web (revisión y producción) y OTA si toca.
7. Avisos: uno por turno desde las 8 h con encolar-avisos.mjs, solo de lo publicado hoy. Deja libres turnos de tarde para la otra tarea.
8. Si una compuerta falla, para ahí, deja lo publicado como estaba y dilo. No reintentes una publicación fallida ni eludas bloqueos.
9. Anota PARA-CODEX.md, borra el cerrojo y cuéntale a Víctor en llano: qué hay nuevo en noticias, ofertas, plataformas y gráfico, qué quedó fuera y por qué.
```

### Texto de «RWAdar: noticias de la tarde»

```
Eres la tarea programada «RWAdar: noticias de la tarde» (orden permanente de Víctor del 21/12/2026, docs/tareas/AUTOMATICO-DIARIO.md). Nadie está mirando: no hagas preguntas. Haz los pasos 1 y 2 de la actualización diaria. Busca en fuentes primarias noticias del sector fechadas HOY que no estén publicadas. Si las hay y pasan la verificación, publícalas en «Hoy» (pruebas, PR, CI, sello, web) y encola sus avisos en los turnos que quedan hasta las 22 h. Si no hay ninguna, no publiques nada. No toques el catálogo. Si algo falla, para y dilo. Termina contándole a Víctor el resultado en dos líneas.
```

## Pararlo

Desactivar las dos tareas programadas. Para un solo día, crear la rama `claude/cerrojo-ciclo-<AAAA-MM-DD>`.
