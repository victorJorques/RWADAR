-- =====================================================================
-- RWAdar · 49 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 49 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-49.py; no editar a mano.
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
    ('bit2me-stx', 'aval', 'La CNMV inscribe a Bit2Me Security Tokens Exchange STX, A.V., S.A. como agencia de valores con el n.º 343 (registro oficial del 18/09/2026), y la lista de la ESMA le da permiso desde el 27/10/2026 para operar un sistema de negociación y liquidación del régimen piloto europeo DLT.'),
    ('securitize', 'aval', 'Su filial Securitize Markets, LLC es bróker-dealer registrado ante la SEC, miembro de FINRA, y opera un sistema alternativo de negociación (ATS). En Europa, la lista de la ESMA da a su filial española Securitize Europe Brokerage and Markets SV SA permiso de la CNMV, desde el 26/11/2025, para operar un sistema de negociación y liquidación del régimen piloto DLT. Las demás funciones del grupo están en otras filiales.'),
    ('figure', 'nota', 'Mercado de capitales nativo en blockchain para crédito privado y activos tokenizados, con préstamos hipotecarios (HELOC) en su propia cadena. El 10/12/2026 anunció que el tramo con calificación AAA de su titulización FIGRE Trust 2026-HE13 (261 millones de dólares en total) se puede tener directamente en cadena, en Provenance, además de por la vía tradicional; son colocaciones privadas para inversores admitidos.'),
    ('reality', 'aval', 'Hasta el 10/12/2026 su web decía que los rTokens los emite BG El Salvador, S.A. de C.V., con licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; el 11/12/2026 ya no lo dice. No lo hemos comprobado en el registro.'),
    ('zamanat', 'aval', 'Su web no declara ninguna licencia propia. El anuncio de su fondo Zamanat Fund CEIC, que decía estar regulado por la DFSA (Dubái), ya no estaba en su web el 11/12/2026; no llegamos a comprobarlo en el registro.'),
    ('zamanat', 'nota', 'Firma que coordina, para gestores de fondos y dueños de activos, la estructuración, la regulación, la tecnología y la distribución de productos de inversión tokenizados conformes a la sharía. No vende a particulares. El fondo de crédito a pymes que anunció el 10/09/2026 ya no figura en su web.'),
    ('zamanat', 'web', 'https://www.zamanathq.com/')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 49: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('bit2me-stx'),
    ('securitize'),
    ('figure'),
    ('reality'),
    ('zamanat')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 5 then
    raise exception 'RWAdar 49: faltan plataformas (% de 5)', plataformas;
  end if;
  raise notice 'RWAdar 49 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
