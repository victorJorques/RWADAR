-- =====================================================================
-- RWAdar · 48 · textos del radar: Cashlink, Tangany y Superstate
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Del documento de la dirección del 10/12/2026. Cuatro textos:
--   · Cashlink, aval: decía «dice tener permiso de la BaFin»; la base de
--     datos de la BaFin, leída el 10/12/2026 (datos al 09/12), la inscribe
--     con permiso para llevar un registro de criptovalores y para la
--     custodia cualificada de criptoactivos.
--   · Cashlink, nota: añade el piloto con BayernLB y dwpbank (un bono a
--     dos meses registrado en Polygon), según sus dos comunicados.
--   · Tangany, aval: decía «dice tener la licencia»; la base de datos de
--     la BaFin la inscribe con custodia cualificada y, desde el
--     08/08/2025, con el permiso MiCA de custodia y transferencia.
--   · Superstate, nota: ya no son solo «fondos de deuda pública»; el
--     03/12/2026 lanzó APRIME, solo para «qualified purchasers».
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-10-v2/textos-radar-48.json.
--
-- Mismo molde que la 38, la 43, la 46 y la 48: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 48_textos_radar_verificar.sql.
-- Generado por generar-48.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- cashlink: aval, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'cashlink') <> 1 then
    raise exception 'RWAdar 48: no está la plataforma cashlink';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'cashlink' and
      (aval::text is not distinct from 'Cashlink Technologies GmbH (Fráncfort) dice tener permiso de la BaFin (n.º 10160302) para llevar un registro de criptovalores según la ley alemana de valores electrónicos (eWpG) y para custodiar criptoactivos.' or aval::text is not distinct from 'La base de datos de la BaFin inscribe a CASHLINK Technologies GmbH (Fráncfort, BaFin-ID 10160302) como entidad de servicios financieros con permiso para llevar un registro de criptovalores (desde el 26/06/2024) y para la custodia cualificada de criptoactivos (desde el 30/12/2024).')
      and (nota::text is not distinct from 'Lleva el registro oficial de valores emitidos como tokens en Alemania (bonos, fondos y productos estructurados) para emisores y bancos depositarios. Es, por ejemplo, el registro de la serie B del bono de FINEXITY, según el emisor.' or nota::text is not distinct from 'Lleva el registro oficial de valores emitidos como tokens en Alemania para emisores y bancos depositarios; es, por ejemplo, el registro de la serie B del bono de FINEXITY, según el emisor. En un piloto con BayernLB y dwpbank llevó en Polygon el registro de un bono a dos meses que suscribió a principios de octubre un grupo escogido de clientes particulares de tres entidades alemanas y que se guardó en sus cuentas de valores de siempre.')) then
    raise exception 'RWAdar 48: cashlink no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'La base de datos de la BaFin inscribe a CASHLINK Technologies GmbH (Fráncfort, BaFin-ID 10160302) como entidad de servicios financieros con permiso para llevar un registro de criptovalores (desde el 26/06/2024) y para la custodia cualificada de criptoactivos (desde el 30/12/2024).',
       nota = 'Lleva el registro oficial de valores emitidos como tokens en Alemania para emisores y bancos depositarios; es, por ejemplo, el registro de la serie B del bono de FINEXITY, según el emisor. En un piloto con BayernLB y dwpbank llevó en Polygon el registro de un bono a dos meses que suscribió a principios de octubre un grupo escogido de clientes particulares de tres entidades alemanas y que se guardó en sus cuentas de valores de siempre.'
 where slug = 'cashlink'
   and (aval::text is distinct from 'La base de datos de la BaFin inscribe a CASHLINK Technologies GmbH (Fráncfort, BaFin-ID 10160302) como entidad de servicios financieros con permiso para llevar un registro de criptovalores (desde el 26/06/2024) y para la custodia cualificada de criptoactivos (desde el 30/12/2024).'
    or nota::text is distinct from 'Lleva el registro oficial de valores emitidos como tokens en Alemania para emisores y bancos depositarios; es, por ejemplo, el registro de la serie B del bono de FINEXITY, según el emisor. En un piloto con BayernLB y dwpbank llevó en Polygon el registro de un bono a dos meses que suscribió a principios de octubre un grupo escogido de clientes particulares de tres entidades alemanas y que se guardó en sus cuentas de valores de siempre.');

-- tangany: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'tangany') <> 1 then
    raise exception 'RWAdar 48: no está la plataforma tangany';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'tangany' and
      (aval::text is not distinct from 'Tangany GmbH (Múnich) dice tener la licencia de custodia de criptoactivos de la BaFin (n.º 50085612).' or aval::text is not distinct from 'La base de datos de la BaFin inscribe a Tangany GmbH (Múnich, BaFin-ID 50085612) como entidad de servicios financieros con permiso para la custodia cualificada de criptoactivos (desde el 30/12/2024) y, desde el 08/08/2025, para custodiar y transferir criptoactivos de clientes bajo el reglamento MiCA.')) then
    raise exception 'RWAdar 48: tangany no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'La base de datos de la BaFin inscribe a Tangany GmbH (Múnich, BaFin-ID 50085612) como entidad de servicios financieros con permiso para la custodia cualificada de criptoactivos (desde el 30/12/2024) y, desde el 08/08/2025, para custodiar y transferir criptoactivos de clientes bajo el reglamento MiCA.'
 where slug = 'tangany'
   and (aval::text is distinct from 'La base de datos de la BaFin inscribe a Tangany GmbH (Múnich, BaFin-ID 50085612) como entidad de servicios financieros con permiso para la custodia cualificada de criptoactivos (desde el 30/12/2024) y, desde el 08/08/2025, para custodiar y transferir criptoactivos de clientes bajo el reglamento MiCA.');

-- superstate: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'superstate') <> 1 then
    raise exception 'RWAdar 48: no está la plataforma superstate';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'superstate' and
      (nota::text is not distinct from 'Fondos de deuda pública con las participaciones anotadas directamente en cadena.' or nota::text is not distinct from 'Fondos con las participaciones anotadas directamente en cadena. Empezó con deuda pública (USTB) y el 03/12/2026 lanzó APRIME, un fondo abierto que invierte en notas de crédito estructurado de Apollo (AMAPS) y que solo admite «qualified purchasers».')) then
    raise exception 'RWAdar 48: superstate no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Fondos con las participaciones anotadas directamente en cadena. Empezó con deuda pública (USTB) y el 03/12/2026 lanzó APRIME, un fondo abierto que invierte en notas de crédito estructurado de Apollo (AMAPS) y que solo admite «qualified purchasers».'
 where slug = 'superstate'
   and (nota::text is distinct from 'Fondos con las participaciones anotadas directamente en cadena. Empezó con deuda pública (USTB) y el 03/12/2026 lanzó APRIME, un fondo abierto que invierte en notas de crédito estructurado de Apollo (AMAPS) y que solo admite «qualified purchasers».');

do $fin$
begin
  raise notice 'RWAdar 48 aplicada: 3 plataformas con sus textos nuevos';
end
$fin$;

commit;
