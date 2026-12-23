# RWAdar se actualiza solo, sin IA

Órdenes de Víctor del 21/12/2026: «Qué noticias ofertas plataformas y el gráfico se actualice solo y mande los avisos cada
2 horas de 8 de la mañana a las 10 de la noche hora de Madrid» y, el mismo día, «crea los apis eso si no estamos gastando
uso de la IA quiero lo de los apis».

**Regla:** la actualización automática la hacen programas (la base, el servidor de la web y los flujos de GitHub), nunca
una tarea programada de IA. Los relojes que importan van en Supabase: los de GitHub llegan con horas de retraso.

| Qué | Cómo va sin IA | Estado |
|---|---|---|
| Gráfico en directo | La base lee el mercado cada 5 minutos | Funciona |
| Ofertas y plataformas caducadas | La base deja de enseñar sus cifras el día que toca | Funciona |
| Reloj de avisos | 8, 10, 12, 14, 16, 18, 20 y 22 h | Funciona desde el 21/12/2026 (migración 44) |
| API de lectura | `/api/v1/ofertas`, `/plataformas` y `/noticias` | `rwadar-acceso/api-publica-servidor.mjs`; sale con «Publicar web» |
| Titulares en pantalla | `/mercado/` › «Más titulares del sector»: prensa en español y organismos, de `/api/v1/noticias` (medio, fecha y enlace; sin IA) | En la web desde el 23/12/2026; en la app, por hacer |
| Avisos escritos por programa | Con plantillas fijas y solo con datos publicados | Por hacer |
| Cifras de ofertas con API propia (Spiko, Aktionariat, Brickwise) | Leer su API y actualizar solo la cifra | Por hacer |

**Lo que un programa no puede hacer bien:** descubrir una oferta o plataforma sin API, comprobar su supervisión y escribir
su ficha. Eso sigue entrando con el documento de Víctor y las compuertas de siempre.
