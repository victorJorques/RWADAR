-- =====================================================================
-- RWAdar · 51 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 51 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-51.py; no editar a mano.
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
    ('etherfuse', 'nota', 'Deuda pública tokenizada (los «Stablebonds») pensada sobre todo para la tesorería de empresas, fintechs y remesadoras. Su web también deja empezar a particulares desde su aplicación, salvo a los residentes de los 23 países que excluye.'),
    ('etherfuse', 'acceso', 'Minorista')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 51: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('etherfuse')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 1 then
    raise exception 'RWAdar 51: faltan plataformas (% de 1)', plataformas;
  end if;
  raise notice 'RWAdar 51 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
