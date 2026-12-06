-- =====================================================================
-- RWAdar · 43 · textos del radar desfasados (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Orden de la dirección del 06/12/2026 («Arregla lo que tengas que
-- arreglar», sobre los pendientes del ciclo de ese día). La comprobación
-- del radar del 06/12 encontró desfasados la nota y el aval de Shard
-- (ahora Shard Prime Ltd, en beta privada sin abrir), la web y la nota de
-- NexBridge (web nueva, con más tokens activos) y el acceso y la nota de
-- Luxivana (solo inversores mayoristas; vehículo no registrado). Antes,
-- ahora y fuente de cada cambio:
-- data/verificaciones/2026-12-06-v2/textos-radar-43.json.
--
-- Mismo molde que la 38: una transacción; por plataforma, una guarda y
-- un UPDATE solo de sus columnas. Si alguna columna no tiene ni el texto
-- de antes ni el nuevo, raise y no queda nada. Si ya tiene el nuevo, el
-- UPDATE no toca la fila (se puede repetir). No cambia ni ofertas, ni
-- fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 43_textos_radar_verificar.sql.
-- Generado por generar-43.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- shard: aval, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'shard') <> 1 then
    raise exception 'RWAdar 43: no está la plataforma shard';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'shard' and
      (aval::text is not distinct from 'Shard Developers Ltd, de Abuja (Nigeria), publica inmuebles tokenizados con documentación y restringe las transferencias a inversores verificados. En su web no declara una licencia de valores.' or aval::text is not distinct from 'Su web la firma Shard Prime Ltd y no declara una licencia de valores. Dice que verifica los activos con autoridades y socios independientes y que los tokens solo se pueden transferir a inversores con la identidad verificada.')
      and (nota::text is not distinct from 'Pisos y locales tokenizados en Nigeria (por ejemplo, en Abuja) para inversores del país y de la diáspora.' or nota::text is not distinct from 'Todavía sin abrir: anuncia una beta privada con lista de espera. Prepara inmuebles tokenizados en Nigeria para inversores del país y de fuera.')) then
    raise exception 'RWAdar 43: shard no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Su web la firma Shard Prime Ltd y no declara una licencia de valores. Dice que verifica los activos con autoridades y socios independientes y que los tokens solo se pueden transferir a inversores con la identidad verificada.',
       nota = 'Todavía sin abrir: anuncia una beta privada con lista de espera. Prepara inmuebles tokenizados en Nigeria para inversores del país y de fuera.'
 where slug = 'shard'
   and (aval::text is distinct from 'Su web la firma Shard Prime Ltd y no declara una licencia de valores. Dice que verifica los activos con autoridades y socios independientes y que los tokens solo se pueden transferir a inversores con la identidad verificada.'
    or nota::text is distinct from 'Todavía sin abrir: anuncia una beta privada con lista de espera. Prepara inmuebles tokenizados en Nigeria para inversores del país y de fuera.');

-- nexbridge: web, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'nexbridge') <> 1 then
    raise exception 'RWAdar 43: no está la plataforma nexbridge';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'nexbridge' and
      (web::text is not distinct from 'https://pre.nexbridge.io/en/issuances' or web::text is not distinct from 'https://sv.nexbridge.finance/issuances')
      and (nota::text is not distinct from 'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token en circulación es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo; anuncia acciones e índices tokenizados como «próximamente».' or nota::text is not distinct from 'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token principal es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo. Su web da también como activos tokens ligados a acciones (MicroStrategy y Tesla), al fondo cotizado Invesco QQQ y a un fondo mixto de renta (USYLD), y anuncia más como «próximamente».')) then
    raise exception 'RWAdar 43: nexbridge no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       web = 'https://sv.nexbridge.finance/issuances',
       nota = 'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token principal es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo. Su web da también como activos tokens ligados a acciones (MicroStrategy y Tesla), al fondo cotizado Invesco QQQ y a un fondo mixto de renta (USYLD), y anuncia más como «próximamente».'
 where slug = 'nexbridge'
   and (web::text is distinct from 'https://sv.nexbridge.finance/issuances'
    or nota::text is distinct from 'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token principal es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo. Su web da también como activos tokens ligados a acciones (MicroStrategy y Tesla), al fondo cotizado Invesco QQQ y a un fondo mixto de renta (USYLD), y anuncia más como «próximamente».');

-- luxivana: acceso, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'luxivana') <> 1 then
    raise exception 'RWAdar 43: no está la plataforma luxivana';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'luxivana' and
      (acceso::text is not distinct from 'Minorista' or acceso::text is not distinct from 'Acreditado')
      and (nota::text is not distinct from 'Tokens respaldados 1:1 por activos de un fondo de inversión regulado en Australia, desde 25.000 dólares.' or nota::text is not distinct from 'Tokens de proyectos inmobiliarios australianos, desde 25.000 dólares y solo para inversores mayoristas. Según su web, representan una participación en un vehículo de inversión colectiva no registrado, no una parte directa del activo.')) then
    raise exception 'RWAdar 43: luxivana no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       acceso = 'Acreditado',
       nota = 'Tokens de proyectos inmobiliarios australianos, desde 25.000 dólares y solo para inversores mayoristas. Según su web, representan una participación en un vehículo de inversión colectiva no registrado, no una parte directa del activo.'
 where slug = 'luxivana'
   and (acceso::text is distinct from 'Acreditado'
    or nota::text is distinct from 'Tokens de proyectos inmobiliarios australianos, desde 25.000 dólares y solo para inversores mayoristas. Según su web, representan una participación en un vehículo de inversión colectiva no registrado, no una parte directa del activo.');

do $fin$
begin
  raise notice 'RWAdar 43 aplicada: 3 plataformas con sus textos nuevos';
end
$fin$;

commit;
