-- =====================================================================
-- RWAdar · 53 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 53 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-53.py; no editar a mano.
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
    ('kucoin', 'aval', 'KuCoin Global es Peken Global Limited y sus condiciones de uso no dicen con qué licencia presta el servicio. En Europa opera también KuCoin EU Exchange GmbH (Austria), otra sociedad que, según KuCoin, no está incluida en las sanciones de la UE; no lo hemos comprobado en el registro de Austria.'),
    ('kucoin', 'nota', 'Plataforma de criptoactivos. Desde el 18/12/2026 la UE prohíbe las transacciones con KuCoin Global, también depósitos y retiradas; KuCoin dice que no está de acuerdo y que lo recurrirá. El 01/12/2026 abrió en ese mercado la negociación de cinco xStocks frente a USDT; no los emite.'),
    ('kucoin', 'web', 'https://www.kucoin.com/announcement/en-kucoin-global-statement-on-the-eu-transaction-ban-we-disagree-with-the-decision'),
    ('nomura-securities', 'aval', 'Casa de valores japonesa (Nomura Securities), inscrita en el registro de intermediarios de la FSA de Japón con el n.º 142 de la Oficina de Kanto (corte del 31/10/2026), el que declara su web. Es el registro de la entidad, no un permiso para vender en España.'),
    ('nomura-securities', 'nota', 'Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens), con cuenta en Nomura Securities.'),
    ('ex-io', 'nota', 'Mercado de Hong Kong con productos tokenizados (fondos, bonos y certificados); su producto USTNT sobre bonos del Tesoro de EE. UU. y los fondos digitales de WisdomTree EPXC y WTSIX son solo para profesionales.'),
    ('kraken', 'nota', 'Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción. El 17/12/2026 su matriz, Payward, anunció xPO, tokens ligados a acciones de empresas privadas, con las primeras ventas previstas para enero de 2027.'),
    ('avenkira', 'nota', 'Mercado digital gallego de productos y servicios, con viviendas para rehabilitar en Arbo (Pontevedra) y un servicio que estudia si una empresa puede tokenizar un proyecto. Anuncia un token propio, RGC, y un «saldo virtual» por las compras para adquirirlo. No hemos podido comprobar qué derechos da ese token ni sus condiciones.')
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 53: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
    ('kucoin'),
    ('nomura-securities'),
    ('ex-io'),
    ('kraken'),
    ('avenkira')
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> 5 then
    raise exception 'RWAdar 53: faltan plataformas (% de 5)', plataformas;
  end if;
  raise notice 'RWAdar 53 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
