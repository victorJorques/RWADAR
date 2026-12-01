-- 41 · Vigencia del catálogo hasta 21 días (01/12/2026, orden de Víctor: «extiéndelo mínimo 15 días… Necesitamos 15
-- días por lo menos»). Hasta ahora una revisión del catálogo y cada oferta valían como mucho 7 días
-- (check «vigencia_dias between 1 and 7» de db/24). Solo se amplía el tope a 21: no cambia ninguna fila, ni las
-- vistas, ni los permisos. Cada oferta sigue llevando su fecha de comprobación y las vistas siguen exigiendo que la
-- vigencia de una oferta no supere la de su revisión. Idempotente.
do $guarda41$
begin
  if to_regclass('rwadar_catalogo.revisiones') is null or to_regclass('rwadar_catalogo.ofertas') is null then
    raise exception '41: falta el esquema del catálogo (db/24).';
  end if;
  if exists (select 1 from rwadar_catalogo.revisiones where vigencia_dias not between 1 and 21)
     or exists (select 1 from rwadar_catalogo.ofertas where vigencia_dias not between 1 and 21) then
    raise exception '41: hay vigencias fuera de 1..21: no aplicar.';
  end if;
end $guarda41$;

alter table rwadar_catalogo.revisiones drop constraint if exists revisiones_vigencia_dias_check;
alter table rwadar_catalogo.revisiones add constraint revisiones_vigencia_dias_check check (vigencia_dias between 1 and 21);
alter table rwadar_catalogo.ofertas drop constraint if exists ofertas_vigencia_dias_check;
alter table rwadar_catalogo.ofertas add constraint ofertas_vigencia_dias_check check (vigencia_dias between 1 and 21);
