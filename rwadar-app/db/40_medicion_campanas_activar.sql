-- RWAdar 40 · enciende la medición de campañas (orden expresa de Víctor).
-- No da de alta ninguna campaña: cada una se activa aparte
-- (40_medicion_campanas_campana_ejemplo.sql). Se apaga con
-- 40_medicion_campanas_apagar.sql.
update rwadar_medicion.ajustes set activa = true, cambiada = now() where id;
select activa, cupo_diario, cambiada from rwadar_medicion.ajustes;
