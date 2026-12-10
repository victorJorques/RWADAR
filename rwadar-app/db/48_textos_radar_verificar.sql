-- =====================================================================
-- RWAdar · 48 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 48 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-48.py; no editar a mano.
-- =====================================================================
begin transaction read only;

do $verificar$
declare
  esperado record;
  actual text;
  mal text[] := '{}';
  plataformas int;
begin
  for esperado in
    select * from (values
    ('cashlink', 'aval', 'La base de datos de la BaFin inscribe a CASHLINK Technologies GmbH (Fráncfort, BaFin-ID 10160302) como entidad de servicios financieros con permiso para llevar un registro de criptovalores (desde el 26/06/2024) y para la custodia cualificada de criptoactivos (desde el 30/12/2024).'),
    ('cashlink', 'nota', 'Lleva el registro oficial de valores emitidos como tokens en Alemania para emisores y bancos depositarios; es, por ejemplo, el registro de la serie B del bono de FINEXITY, según el emisor. En un piloto con BayernLB y dwpbank llevó en Polygon el registro de un bono a dos meses que suscribió a principios de octubre un grupo escogido de clientes particulares de tres entidades alemanas y que se guardó en sus cuentas de valores de siempre.'),
    ('tangany', 'aval', 'La base de datos de la BaFin inscribe a Tangany GmbH (Múnich, BaFin-ID 50085612) como entidad de servicios financieros con permiso para la custodia cualificada de criptoactivos (desde el 30/12/2024) y, desde el 08/08/2025, para custodiar y transferir criptoactivos de clientes bajo el reglamento MiCA.'),
    ('superstate', 'nota', 'Fondos con las participaciones anotadas directamente en cadena. Empezó con deuda pública (USTB) y el 03/12/2026 lanzó APRIME, un fondo abierto que invierte en notas de crédito estructurado de Apollo (AMAPS) y que solo admite «qualified purchasers».')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 48: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('cashlink'),
    ('tangany'),
    ('superstate')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 3 then
    raise exception 'RWAdar 48: faltan plataformas (% de 3)', plataformas;
  end if;
  raise notice 'RWAdar 48 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
