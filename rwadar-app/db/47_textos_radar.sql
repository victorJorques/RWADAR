-- =====================================================================
-- RWAdar · 47 · textos del radar: Etherfuse (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Pendiente del documento de la dirección del 09/12/2026. El aval de
-- Etherfuse decía «prueba de reservas semanal» y su web, leída el
-- 09/12/2026, dice «Prueba de reservas mensual» y «prueba de reservas
-- independiente cada mes» (su página de prueba de reservas lista un
-- reporte al mes; el último, del 25/11/2026). Solo cambia esa palabra.
-- Antes, ahora y fuente:
-- data/verificaciones/2026-12-09-v2/textos-radar-47.json.
--
-- Mismo molde que la 38, la 43 y la 46: una transacción; por plataforma, una
-- guarda y un UPDATE solo de sus columnas. Si alguna columna no tiene ni
-- el texto de antes ni el nuevo, raise y no queda nada. Si ya tiene el
-- nuevo, el UPDATE no toca la fila (se puede repetir). No cambia ni
-- ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 47_textos_radar_verificar.sql.
-- Generado por generar-47.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- etherfuse: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'etherfuse') <> 1 then
    raise exception 'RWAdar 47: no está la plataforma etherfuse';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'etherfuse' and
      (aval::text is not distinct from 'Emisor de bonos soberanos tokenizados (CETES de México, Tesouros de Brasil, letras de EE. UU., Eurobonos y gilts) con prueba de reservas semanal y custodios regulados, según su web.' or aval::text is not distinct from 'Emisor de bonos soberanos tokenizados (CETES de México, Tesouros de Brasil, letras de EE. UU., Eurobonos y gilts) con prueba de reservas mensual y custodios regulados, según su web.')) then
    raise exception 'RWAdar 47: etherfuse no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Emisor de bonos soberanos tokenizados (CETES de México, Tesouros de Brasil, letras de EE. UU., Eurobonos y gilts) con prueba de reservas mensual y custodios regulados, según su web.'
 where slug = 'etherfuse'
   and (aval::text is distinct from 'Emisor de bonos soberanos tokenizados (CETES de México, Tesouros de Brasil, letras de EE. UU., Eurobonos y gilts) con prueba de reservas mensual y custodios regulados, según su web.');

do $fin$
begin
  raise notice 'RWAdar 47 aplicada: 1 plataformas con sus textos nuevos';
end
$fin$;

commit;
