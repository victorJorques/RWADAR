-- =====================================================================
-- RWAdar · 55 · textos del radar: Stake, BOOSTRY y Tokai Tokyo
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Investigación del 24/12/2026. Tres plataformas:
--   · stake (aval): VARA cambió la condición de su licencia; ya no la
--     limita a clientes de Emiratos y añade la emisión de tokens
--     respaldados por inmuebles;
--   · boostry (nota): su cifra de diciembre de 2026;
--   · tokai-tokyo-securities (nota): sale la emisión cuyo plazo de
--     solicitudes terminó el 23/12.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-24-v2/textos-radar-55.json.
--
-- Mismo molde que la 38, la 43 y de la 46 a la 54: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 55_textos_radar_verificar.sql.
-- Generado por generar-55.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- stake: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'stake') <> 1 then
    raise exception 'RWAdar 55: no está la plataforma stake';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'stake' and
      (aval::text is not distinct from 'Stake RWA FZE tiene licencia activa de VARA (Dubái), VL/26/11/001 desde el 09/11/2026, para intermediación, con permiso para atender solo a clientes con base en Emiratos.' or aval::text is not distinct from 'Stake RWA FZE tiene licencia activa de VARA (Dubái), VL/26/11/001 desde el 09/11/2026, para intermediación y para emitir tokens respaldados por inmuebles. Es la licencia de la entidad, no un aval de cada inmueble.')) then
    raise exception 'RWAdar 55: stake no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Stake RWA FZE tiene licencia activa de VARA (Dubái), VL/26/11/001 desde el 09/11/2026, para intermediación y para emitir tokens respaldados por inmuebles. Es la licencia de la entidad, no un aval de cada inmueble.'
 where slug = 'stake'
   and (aval::text is distinct from 'Stake RWA FZE tiene licencia activa de VARA (Dubái), VL/26/11/001 desde el 09/11/2026, para intermediación y para emitir tokens respaldados por inmuebles. Es la licencia de la entidad, no un aval de cada inmueble.');

-- boostry: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'boostry') <> 1 then
    raise exception 'RWAdar 55: no está la plataforma boostry';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'boostry' and
      (nota::text is not distinct from 'Empresa tecnológica japonesa que lleva la secretaría de ibet for Fin, la red de un consorcio de bancos y casas de valores para emitir y mover valores tokenizados (security tokens). Según BOOSTRY, por esa red se han emitido en oferta pública unos 157.000 millones de yenes hasta noviembre de 2026. En el consorcio están, entre otras, Nomura Securities y Tokai Tokyo Securities.' or nota::text is not distinct from 'Empresa tecnológica japonesa que lleva la secretaría de ibet for Fin, la red de un consorcio de bancos y casas de valores para emitir y mover valores tokenizados (security tokens). Según BOOSTRY, por esa red se han emitido en oferta pública unos 190.000 millones de yenes hasta diciembre de 2026. En el consorcio están, entre otras, Nomura Securities y Tokai Tokyo Securities.')) then
    raise exception 'RWAdar 55: boostry no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Empresa tecnológica japonesa que lleva la secretaría de ibet for Fin, la red de un consorcio de bancos y casas de valores para emitir y mover valores tokenizados (security tokens). Según BOOSTRY, por esa red se han emitido en oferta pública unos 190.000 millones de yenes hasta diciembre de 2026. En el consorcio están, entre otras, Nomura Securities y Tokai Tokyo Securities.'
 where slug = 'boostry'
   and (nota::text is distinct from 'Empresa tecnológica japonesa que lleva la secretaría de ibet for Fin, la red de un consorcio de bancos y casas de valores para emitir y mover valores tokenizados (security tokens). Según BOOSTRY, por esa red se han emitido en oferta pública unos 190.000 millones de yenes hasta diciembre de 2026. En el consorcio están, entre otras, Nomura Securities y Tokai Tokyo Securities.');

-- tokai-tokyo-securities: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'tokai-tokyo-securities') <> 1 then
    raise exception 'RWAdar 55: no está la plataforma tokai-tokyo-securities';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'tokai-tokyo-securities' and
      (nota::text is not distinct from 'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens); ha colocado nueve y el próximo, sobre el edificio D-Square Shin Sapporo, se pide del 14 al 23 de diciembre desde 1.000.000 de yenes.' or nota::text is not distinct from 'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens). Su web lista nueve ya colocados, todos con la venta cerrada.')) then
    raise exception 'RWAdar 55: tokai-tokyo-securities no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens). Su web lista nueve ya colocados, todos con la venta cerrada.'
 where slug = 'tokai-tokyo-securities'
   and (nota::text is distinct from 'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens). Su web lista nueve ya colocados, todos con la venta cerrada.');

do $fin$
begin
  raise notice 'RWAdar 55 aplicada: 3 plataformas con sus textos nuevos';
end
$fin$;

commit;
