-- =====================================================================
-- RWAdar · 53 · textos del radar: KuCoin, Nomura, EX.IO, Kraken y Avenkira
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Investigación del 18/12/2026. Cinco plataformas:
--   · KuCoin (aval, nota y web): la UE prohíbe desde el 18/12/2026 las
--     transacciones con KuCoin Global (Peken Global Limited).
--   · Nomura Securities (aval y nota): registro de la FSA comprobado; la
--     nota deja de nombrar la oferta Landport, que cierra el 18/12.
--   · EX.IO (nota): EPXC y WTSIX de WisdomTree, solo profesionales.
--   · Kraken (nota): Payward anunció xPO el 17/12/2026.
--   · Avenkira (nota): solo anuncia el token RGC.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-18-v2/textos-radar-53.json.
--
-- Mismo molde que la 38, la 43 y de la 46 a la 52: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 53_textos_radar_verificar.sql.
-- Generado por generar-53.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- kucoin: aval, nota, web
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'kucoin') <> 1 then
    raise exception 'RWAdar 53: no está la plataforma kucoin';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'kucoin' and
      (aval::text is not distinct from 'Sus condiciones de uso no dicen qué sociedad presta el servicio ni con qué licencia. Para Europa tiene KuCoin EU, que se presenta «alineada con MiCA» sin dar sociedad ni número de licencia; no lo hemos comprobado en un registro.' or aval::text is not distinct from 'KuCoin Global es Peken Global Limited y sus condiciones de uso no dicen con qué licencia presta el servicio. En Europa opera también KuCoin EU Exchange GmbH (Austria), otra sociedad que, según KuCoin, no está incluida en las sanciones de la UE; no lo hemos comprobado en el registro de Austria.')
      and (nota::text is not distinct from 'Plataforma de criptoactivos que el 01/12/2026 abrió la negociación de cinco xStocks (Alphabet, S&P 500, Nasdaq, SanDisk y Micron) frente a USDT. No los emite: lista tokens que siguen el precio de esas acciones y ETF y que, según el anuncio, están respaldados 1:1 por el activo en un custodio regulado.' or nota::text is not distinct from 'Plataforma de criptoactivos. Desde el 18/12/2026 la UE prohíbe las transacciones con KuCoin Global, también depósitos y retiradas; KuCoin dice que no está de acuerdo y que lo recurrirá. El 01/12/2026 abrió en ese mercado la negociación de cinco xStocks frente a USDT; no los emite.')
      and (web::text is not distinct from 'https://www.kucoin.com/announcement/en-kucoin-spot-to-list-tokenized-stocks-googlx-spyx-qqqx-sndkx-and-mux' or web::text is not distinct from 'https://www.kucoin.com/announcement/en-kucoin-global-statement-on-the-eu-transaction-ban-we-disagree-with-the-decision')) then
    raise exception 'RWAdar 53: kucoin no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'KuCoin Global es Peken Global Limited y sus condiciones de uso no dicen con qué licencia presta el servicio. En Europa opera también KuCoin EU Exchange GmbH (Austria), otra sociedad que, según KuCoin, no está incluida en las sanciones de la UE; no lo hemos comprobado en el registro de Austria.',
       nota = 'Plataforma de criptoactivos. Desde el 18/12/2026 la UE prohíbe las transacciones con KuCoin Global, también depósitos y retiradas; KuCoin dice que no está de acuerdo y que lo recurrirá. El 01/12/2026 abrió en ese mercado la negociación de cinco xStocks frente a USDT; no los emite.',
       web = 'https://www.kucoin.com/announcement/en-kucoin-global-statement-on-the-eu-transaction-ban-we-disagree-with-the-decision'
 where slug = 'kucoin'
   and (aval::text is distinct from 'KuCoin Global es Peken Global Limited y sus condiciones de uso no dicen con qué licencia presta el servicio. En Europa opera también KuCoin EU Exchange GmbH (Austria), otra sociedad que, según KuCoin, no está incluida en las sanciones de la UE; no lo hemos comprobado en el registro de Austria.'
    or nota::text is distinct from 'Plataforma de criptoactivos. Desde el 18/12/2026 la UE prohíbe las transacciones con KuCoin Global, también depósitos y retiradas; KuCoin dice que no está de acuerdo y que lo recurrirá. El 01/12/2026 abrió en ese mercado la negociación de cinco xStocks frente a USDT; no los emite.'
    or web::text is distinct from 'https://www.kucoin.com/announcement/en-kucoin-global-statement-on-the-eu-transaction-ban-we-disagree-with-the-decision');

-- nomura-securities: aval, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'nomura-securities') <> 1 then
    raise exception 'RWAdar 53: no está la plataforma nomura-securities';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'nomura-securities' and
      (aval::text is not distinct from 'Casa de valores japonesa (Nomura Securities). En su web figura como intermediario financiero registrado en Japón (Kanto Local Finance Bureau, n.º 142); no lo hemos comprobado en el registro de la FSA.' or aval::text is not distinct from 'Casa de valores japonesa (Nomura Securities), inscrita en el registro de intermediarios de la FSA de Japón con el n.º 142 de la Oficina de Kanto (corte del 31/10/2026), el que declara su web. Es el registro de la entidad, no un permiso para vender en España.')
      and (nota::text is not distinct from 'Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens); el próximo, sobre dos naves logísticas Landport, desde 1.000.000 de yenes.' or nota::text is not distinct from 'Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens), con cuenta en Nomura Securities.')) then
    raise exception 'RWAdar 53: nomura-securities no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Casa de valores japonesa (Nomura Securities), inscrita en el registro de intermediarios de la FSA de Japón con el n.º 142 de la Oficina de Kanto (corte del 31/10/2026), el que declara su web. Es el registro de la entidad, no un permiso para vender en España.',
       nota = 'Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens), con cuenta en Nomura Securities.'
 where slug = 'nomura-securities'
   and (aval::text is distinct from 'Casa de valores japonesa (Nomura Securities), inscrita en el registro de intermediarios de la FSA de Japón con el n.º 142 de la Oficina de Kanto (corte del 31/10/2026), el que declara su web. Es el registro de la entidad, no un permiso para vender en España.'
    or nota::text is distinct from 'Vende en Japón a sus clientes valores inmobiliarios tokenizados (security tokens), con cuenta en Nomura Securities.');

-- ex-io: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'ex-io') <> 1 then
    raise exception 'RWAdar 53: no está la plataforma ex-io';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'ex-io' and
      (nota::text is not distinct from 'Mercado de Hong Kong con productos tokenizados (fondos, bonos y certificados); su producto USTNT sobre bonos del Tesoro de EE. UU. es solo para profesionales.' or nota::text is not distinct from 'Mercado de Hong Kong con productos tokenizados (fondos, bonos y certificados); su producto USTNT sobre bonos del Tesoro de EE. UU. y los fondos digitales de WisdomTree EPXC y WTSIX son solo para profesionales.')) then
    raise exception 'RWAdar 53: ex-io no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Mercado de Hong Kong con productos tokenizados (fondos, bonos y certificados); su producto USTNT sobre bonos del Tesoro de EE. UU. y los fondos digitales de WisdomTree EPXC y WTSIX son solo para profesionales.'
 where slug = 'ex-io'
   and (nota::text is distinct from 'Mercado de Hong Kong con productos tokenizados (fondos, bonos y certificados); su producto USTNT sobre bonos del Tesoro de EE. UU. y los fondos digitales de WisdomTree EPXC y WTSIX son solo para profesionales.');

-- kraken: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'kraken') <> 1 then
    raise exception 'RWAdar 53: no está la plataforma kraken';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'kraken' and
      (nota::text is not distinct from 'Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción.' or nota::text is not distinct from 'Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción. El 17/12/2026 su matriz, Payward, anunció xPO, tokens ligados a acciones de empresas privadas, con las primeras ventas previstas para enero de 2027.')) then
    raise exception 'RWAdar 53: kraken no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción. El 17/12/2026 su matriz, Payward, anunció xPO, tokens ligados a acciones de empresas privadas, con las primeras ventas previstas para enero de 2027.'
 where slug = 'kraken'
   and (nota::text is distinct from 'Plataforma de criptoactivos que vende xStocks: certificados tokenizados que siguen el precio de acciones y ETF de EE. UU. y que emite Backed Assets (JE) Limited, de Jersey. En la UE se compran desde 1 € y se negocian 24 horas de lunes a viernes; no dan la titularidad de la acción. El 17/12/2026 su matriz, Payward, anunció xPO, tokens ligados a acciones de empresas privadas, con las primeras ventas previstas para enero de 2027.');

-- avenkira: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'avenkira') <> 1 then
    raise exception 'RWAdar 53: no está la plataforma avenkira';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'avenkira' and
      (nota::text is not distinct from 'Mercado digital gallego de productos y servicios, con viviendas para rehabilitar en Arbo (Pontevedra) y un servicio que estudia si una empresa puede tokenizar un proyecto. Anuncia dos tokens propios, RGC y RPC, y un «saldo virtual» por las compras para adquirirlos. No hemos podido comprobar qué derechos dan esos tokens ni sus condiciones.' or nota::text is not distinct from 'Mercado digital gallego de productos y servicios, con viviendas para rehabilitar en Arbo (Pontevedra) y un servicio que estudia si una empresa puede tokenizar un proyecto. Anuncia un token propio, RGC, y un «saldo virtual» por las compras para adquirirlo. No hemos podido comprobar qué derechos da ese token ni sus condiciones.')) then
    raise exception 'RWAdar 53: avenkira no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Mercado digital gallego de productos y servicios, con viviendas para rehabilitar en Arbo (Pontevedra) y un servicio que estudia si una empresa puede tokenizar un proyecto. Anuncia un token propio, RGC, y un «saldo virtual» por las compras para adquirirlo. No hemos podido comprobar qué derechos da ese token ni sus condiciones.'
 where slug = 'avenkira'
   and (nota::text is distinct from 'Mercado digital gallego de productos y servicios, con viviendas para rehabilitar en Arbo (Pontevedra) y un servicio que estudia si una empresa puede tokenizar un proyecto. Anuncia un token propio, RGC, y un «saldo virtual» por las compras para adquirirlo. No hemos podido comprobar qué derechos da ese token ni sus condiciones.');

do $fin$
begin
  raise notice 'RWAdar 53 aplicada: 5 plataformas con sus textos nuevos';
end
$fin$;

commit;
