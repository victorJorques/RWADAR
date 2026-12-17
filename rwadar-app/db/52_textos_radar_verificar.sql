-- =====================================================================
-- RWAdar · 52 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 52 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-52.py; no editar a mano.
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
    ('hausera', 'nota', 'Promotora inmobiliaria de Cartagena que financia cada proyecto con obligaciones tokenizadas en Polygon, desde 100 €.'),
    ('norvault', 'nota', 'Emisor de Liechtenstein de notas tokenizadas ligadas a activos de arte. Su primera serie, Bacon Series 001, da exposición indirecta a acciones de Art Share 002 S.A.; se vendió en la plataforma CanTra a minoristas de Alemania y Liechtenstein hasta el 11/12/2026, y su cierre y emisión están programados para el 17/12/2026.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 52: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('hausera'),
    ('norvault')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 2 then
    raise exception 'RWAdar 52: faltan plataformas (% de 2)', plataformas;
  end if;
  raise notice 'RWAdar 52 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
