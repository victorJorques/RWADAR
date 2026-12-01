-- Generado por hausera-cartagena16-piloto/lanzamiento/construir.mjs (--oferta hausera-cartagena-16 --desde 2026-12-01 --hasta 2026-12-30).
-- Alta y encendido de la campaña Cartagena 16 en la medición (migración 40).
-- Se aplica DESPUÉS de 40_medicion_campanas.sql y 40_medicion_campanas_activar.sql.
insert into rwadar_medicion.campanas (campana, variantes, activa, desde, hasta)
values ('cartagena16', '{web-a,web-b,app-a,app-b}', true, date '2026-12-01', date '2026-12-30')
on conflict (campana) do update set variantes = excluded.variantes, activa = true, desde = excluded.desde, hasta = excluded.hasta;
select campana, activa, desde, hasta from rwadar_medicion.campanas where campana = 'cartagena16';
