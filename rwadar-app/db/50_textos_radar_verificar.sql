-- =====================================================================
-- RWAdar · 50 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 50 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-50.py; no editar a mano.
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
    ('amina-bank', 'nota', 'Banco suizo especializado en criptoactivos. El 10/12/2026 anunció que sus clientes elegibles pueden acceder desde el propio banco a fondos monetarios tokenizados de grandes gestoras de activos, y usarlos como garantía para pedir prestado al banco. Dice que irá añadiendo otros valores tokenizados.'),
    ('finstreet', 'aval', 'El registro público de la FSRA (ADGM, Abu Dabi) inscribe a Finstreet Capital Limited con permiso activo n.º 220148, desde el 04/09/2024, para asesorar, intermediar en operaciones, organizar la custodia de acciones, operar una plataforma de financiación privada y gestionar un fondo, y a Finstreet Global Markets Limited con permiso activo n.º 240055, desde el 19/07/2024, para operar un sistema multilateral de negociación (MTF). El grupo dice tener tres sociedades reguladas por la FSRA; hemos comprobado esas dos.'),
    ('libeara', 'aval', 'Plataforma de tokenización de Singapur nacida en SC Ventures, la incubadora de Standard Chartered. El directorio de la MAS da a LIBEARA (SINGAPORE) PTE. LTD. como titular de una licencia de servicios de mercados de capitales para negociar valores y participaciones de fondos (consultado el 12/12/2026). Da la tecnología; la gestión y el cumplimiento de cada fondo son de su gestora.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 50: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('amina-bank'),
    ('finstreet'),
    ('libeara')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 3 then
    raise exception 'RWAdar 50: faltan plataformas (% de 3)', plataformas;
  end if;
  raise notice 'RWAdar 50 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
