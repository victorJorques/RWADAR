-- =====================================================================
-- RWAdar · 46 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 46 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-46.py; no editar a mano.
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
    ('daiwa-securities', 'web', 'https://www.daiwa.jp/products/securitytoken/'),
    ('daiwa-securities', 'aval', 'Casa de valores japonesa. Su web da su registro como operador de instrumentos financieros (Kanto, n.º 108), que no hemos comprobado en el supervisor japonés.'),
    ('daiwa-securities', 'nota', 'Vende en Japón valores inmobiliarios tokenizados (security tokens), con solicitud en línea para sus clientes. El 08/12/2026 su web decía que no tenía ninguna emisión abierta.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 46: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('daiwa-securities')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 1 then
    raise exception 'RWAdar 46: faltan plataformas (% de 1)', plataformas;
  end if;
  raise notice 'RWAdar 46 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
