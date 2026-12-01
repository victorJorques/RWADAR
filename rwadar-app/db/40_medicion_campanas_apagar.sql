-- RWAdar 40 · apaga la medición de campañas: el interruptor general y todas
-- las campañas. No borra los recuentos (se conservan 24 meses). La web y la
-- app siguen funcionando igual: /api/medir contesta 204 y no cuenta.
update rwadar_medicion.ajustes set activa = false, cambiada = now() where id;
update rwadar_medicion.campanas set activa = false where activa;
select activa, cambiada from rwadar_medicion.ajustes;
