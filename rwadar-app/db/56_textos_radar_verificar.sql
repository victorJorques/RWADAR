-- =====================================================================
-- RWAdar · 56 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 56 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-56.py; no editar a mano.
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
    ('stake', 'nota', 'Stake RWA FZE (Dubái) ofrece tokens inmobiliarios con derechos económicos indirectos. Su primer producto identificado, US Healthcare Assets, abre suscripción según su documentación desde el 24/12/2026 y figura en el catálogo, con mínimo 500 USD. Sin salida anticipada al lanzamiento; la acuñación depende de condiciones de cierre. No consta admisión desde España.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 56: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('stake')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 1 then
    raise exception 'RWAdar 56: faltan plataformas (% de 1)', plataformas;
  end if;
  raise notice 'RWAdar 56 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
