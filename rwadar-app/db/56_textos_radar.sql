-- =====================================================================
-- RWAdar · 56 · textos del radar: Stake
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Investigación del 28/12/2026. Una plataforma:
--   · stake (nota): decía que sus inmuebles en token estaban por llegar;
--     desde el 24/12 tiene un producto abierto, US Healthcare Assets.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-28-v2/textos-radar-56.json.
--
-- Mismo molde que la 38, la 43 y de la 46 a la 55: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 56_textos_radar_verificar.sql.
-- Generado por generar-56.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- stake: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'stake') <> 1 then
    raise exception 'RWAdar 56: no está la plataforma stake';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'stake' and
      (nota::text is not distinct from 'Plataforma de inversión inmobiliaria de Dubái. Anuncia inmuebles de Dubái en tokens sobre Solana desde 2.000 AED (unos 545 USD), que en su web aún figuran como «próximamente».' or nota::text is not distinct from 'Stake RWA FZE (Dubái) ofrece tokens inmobiliarios con derechos económicos indirectos. Su primer producto identificado, US Healthcare Assets, abre suscripción según su documentación desde el 24/12/2026 y figura en el catálogo, con mínimo 500 USD. Sin salida anticipada al lanzamiento; la acuñación depende de condiciones de cierre. No consta admisión desde España.')) then
    raise exception 'RWAdar 56: stake no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Stake RWA FZE (Dubái) ofrece tokens inmobiliarios con derechos económicos indirectos. Su primer producto identificado, US Healthcare Assets, abre suscripción según su documentación desde el 24/12/2026 y figura en el catálogo, con mínimo 500 USD. Sin salida anticipada al lanzamiento; la acuñación depende de condiciones de cierre. No consta admisión desde España.'
 where slug = 'stake'
   and (nota::text is distinct from 'Stake RWA FZE (Dubái) ofrece tokens inmobiliarios con derechos económicos indirectos. Su primer producto identificado, US Healthcare Assets, abre suscripción según su documentación desde el 24/12/2026 y figura en el catálogo, con mínimo 500 USD. Sin salida anticipada al lanzamiento; la acuñación depende de condiciones de cierre. No consta admisión desde España.');

do $fin$
begin
  raise notice 'RWAdar 56 aplicada: 1 plataformas con sus textos nuevos';
end
$fin$;

commit;
