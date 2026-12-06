-- =====================================================================
-- RWAdar · 43 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 43 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-43.py; no editar a mano.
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
    ('shard', 'aval', 'Su web la firma Shard Prime Ltd y no declara una licencia de valores. Dice que verifica los activos con autoridades y socios independientes y que los tokens solo se pueden transferir a inversores con la identidad verificada.'),
    ('shard', 'nota', 'Todavía sin abrir: anuncia una beta privada con lista de espera. Prepara inmuebles tokenizados en Nigeria para inversores del país y de fuera.'),
    ('nexbridge', 'web', 'https://sv.nexbridge.finance/issuances'),
    ('nexbridge', 'nota', 'Emisor salvadoreño de activos digitales sobre la Liquid Network de Bitcoin. Su token principal es USTBL, ligado a un ETF de letras del Tesoro de EE. UU. a muy corto plazo más efectivo. Su web da también como activos tokens ligados a acciones (MicroStrategy y Tesla), al fondo cotizado Invesco QQQ y a un fondo mixto de renta (USYLD), y anuncia más como «próximamente».'),
    ('luxivana', 'acceso', 'Acreditado'),
    ('luxivana', 'nota', 'Tokens de proyectos inmobiliarios australianos, desde 25.000 dólares y solo para inversores mayoristas. Según su web, representan una participación en un vehículo de inversión colectiva no registrado, no una parte directa del activo.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 43: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('shard'),
    ('nexbridge'),
    ('luxivana')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 3 then
    raise exception 'RWAdar 43: faltan plataformas (% de 3)', plataformas;
  end if;
  raise notice 'RWAdar 43 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
