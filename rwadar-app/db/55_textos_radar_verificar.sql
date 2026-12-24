-- =====================================================================
-- RWAdar · 55 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 55 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-55.py; no editar a mano.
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
    ('stake', 'aval', 'Stake RWA FZE tiene licencia activa de VARA (Dubái), VL/26/11/001 desde el 09/11/2026, para intermediación y para emitir tokens respaldados por inmuebles. Es la licencia de la entidad, no un aval de cada inmueble.'),
    ('boostry', 'nota', 'Empresa tecnológica japonesa que lleva la secretaría de ibet for Fin, la red de un consorcio de bancos y casas de valores para emitir y mover valores tokenizados (security tokens). Según BOOSTRY, por esa red se han emitido en oferta pública unos 190.000 millones de yenes hasta diciembre de 2026. En el consorcio están, entre otras, Nomura Securities y Tokai Tokyo Securities.'),
    ('tokai-tokyo-securities', 'nota', 'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens). Su web lista nueve ya colocados, todos con la venta cerrada.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 55: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('stake'),
    ('boostry'),
    ('tokai-tokyo-securities')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 3 then
    raise exception 'RWAdar 55: faltan plataformas (% de 3)', plataformas;
  end if;
  raise notice 'RWAdar 55 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
