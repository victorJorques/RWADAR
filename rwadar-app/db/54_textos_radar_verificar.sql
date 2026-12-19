-- =====================================================================
-- RWAdar · 54 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 54 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-54.py; no editar a mano.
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
    ('1exchange', 'aval', 'La MAS de Singapur identifica a 1X Exchange Pte. Ltd. como mercado reconocido (Recognised Market Operator). Es la autorización de la entidad, no una aprobación de cada valor que lista.'),
    ('1exchange', 'nota', 'Mercado secundario de Singapur para valores tokenizados: lista 22 (fondos monetarios y de oro, acciones de EE. UU. referenciadas y participaciones privadas de Malasia) para inversores acreditados o institucionales en Singapur. Las operaciones dependen del cruce de órdenes y no se ha confirmado el acceso desde España.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 54: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('1exchange')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 1 then
    raise exception 'RWAdar 54: faltan plataformas (% de 1)', plataformas;
  end if;
  raise notice 'RWAdar 54 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
