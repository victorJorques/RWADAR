-- RWAdar 40 · datos para el informe de una campaña (SOLO LECTURA).
-- En el editor SQL de Supabase: cambia REEMPLAZAR por el nombre de la
-- campaña, ejecuta y exporta el resultado en CSV. Después:
--   node rwadar-app/informe-medicion.mjs resultado.csv > informe.md
-- (o con el JSON de /api/acceso/medicion?campana=…, abierto con una sesión
-- de administrador). Las cifras son sumas por día: no hay datos de personas.
select dia, variante, accion, detalle, n
from rwadar_medicion.recuentos
where campana = 'REEMPLAZAR'
order by dia, variante, accion, detalle;
