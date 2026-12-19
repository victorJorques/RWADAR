-- =====================================================================
-- RWAdar · 54 · textos del radar: 1exchange
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Investigación del 19/12/2026. Una plataforma:
--   · 1exchange (aval y nota): el directorio de la MAS da a 1X Exchange
--     Pte. Ltd. como mercado reconocido (Recognised Market Operator); la
--     nota dice que es para inversores acreditados o institucionales en
--     Singapur y que el acceso desde España no está confirmado.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-19-v2/textos-radar-54.json.
--
-- Mismo molde que la 38, la 43 y de la 46 a la 53: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 54_textos_radar_verificar.sql.
-- Generado por generar-54.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- 1exchange: aval, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = '1exchange') <> 1 then
    raise exception 'RWAdar 54: no está la plataforma 1exchange';
  end if;
  if not exists (select 1 from public.plataformas where slug = '1exchange' and
      (aval::text is not distinct from 'Según su web, 1X Exchange Pte. Ltd. es un mercado reconocido (Recognised Market Operator) por la Autoridad Monetaria de Singapur (MAS); no lo hemos comprobado en el registro de la MAS.' or aval::text is not distinct from 'La MAS de Singapur identifica a 1X Exchange Pte. Ltd. como mercado reconocido (Recognised Market Operator). Es la autorización de la entidad, no una aprobación de cada valor que lista.')
      and (nota::text is not distinct from 'Mercado secundario de Singapur para valores tokenizados: lista 22 (fondos monetarios y de oro, acciones de EE. UU. referenciadas y participaciones privadas de Malasia), que se compran y venden entre inversores.' or nota::text is not distinct from 'Mercado secundario de Singapur para valores tokenizados: lista 22 (fondos monetarios y de oro, acciones de EE. UU. referenciadas y participaciones privadas de Malasia) para inversores acreditados o institucionales en Singapur. Las operaciones dependen del cruce de órdenes y no se ha confirmado el acceso desde España.')) then
    raise exception 'RWAdar 54: 1exchange no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'La MAS de Singapur identifica a 1X Exchange Pte. Ltd. como mercado reconocido (Recognised Market Operator). Es la autorización de la entidad, no una aprobación de cada valor que lista.',
       nota = 'Mercado secundario de Singapur para valores tokenizados: lista 22 (fondos monetarios y de oro, acciones de EE. UU. referenciadas y participaciones privadas de Malasia) para inversores acreditados o institucionales en Singapur. Las operaciones dependen del cruce de órdenes y no se ha confirmado el acceso desde España.'
 where slug = '1exchange'
   and (aval::text is distinct from 'La MAS de Singapur identifica a 1X Exchange Pte. Ltd. como mercado reconocido (Recognised Market Operator). Es la autorización de la entidad, no una aprobación de cada valor que lista.'
    or nota::text is distinct from 'Mercado secundario de Singapur para valores tokenizados: lista 22 (fondos monetarios y de oro, acciones de EE. UU. referenciadas y participaciones privadas de Malasia) para inversores acreditados o institucionales en Singapur. Las operaciones dependen del cruce de órdenes y no se ha confirmado el acceso desde España.');

do $fin$
begin
  raise notice 'RWAdar 54 aplicada: 1 plataformas con sus textos nuevos';
end
$fin$;

commit;
