-- =====================================================================
-- RWAdar · 52 · textos del radar: Hausera y Norvault
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Orden de la dirección del 17/12/2026. La nota de dos plataformas:
--   · Hausera: deja de nombrar Cartagena 16 como su próximo proyecto
--     (la oferta salió del catálogo el 17/12/2026).
--   · Norvault: el plazo de venta cerró el 11/12; la nota lo dice en
--     pasado y da el cierre y la emisión programados para el 17/12.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-17-v2/textos-radar-52.json.
--
-- Mismo molde que la 38, la 43 y de la 46 a la 51: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 52_textos_radar_verificar.sql.
-- Generado por generar-52.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- hausera: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'hausera') <> 1 then
    raise exception 'RWAdar 52: no está la plataforma hausera';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'hausera' and
      (nota::text is not distinct from 'Promotora inmobiliaria de Cartagena que financia cada proyecto con obligaciones tokenizadas en Polygon, desde 100 €. Su próximo proyecto, Cartagena 16, abre la preventa el 16/12/2026.' or nota::text is not distinct from 'Promotora inmobiliaria de Cartagena que financia cada proyecto con obligaciones tokenizadas en Polygon, desde 100 €.')) then
    raise exception 'RWAdar 52: hausera no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Promotora inmobiliaria de Cartagena que financia cada proyecto con obligaciones tokenizadas en Polygon, desde 100 €.'
 where slug = 'hausera'
   and (nota::text is distinct from 'Promotora inmobiliaria de Cartagena que financia cada proyecto con obligaciones tokenizadas en Polygon, desde 100 €.');

-- norvault: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'norvault') <> 1 then
    raise exception 'RWAdar 52: no está la plataforma norvault';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'norvault' and
      (nota::text is not distinct from 'Emisor de Liechtenstein de notas tokenizadas ligadas a activos de arte. Su primera serie, Bacon Series 001, da exposición indirecta a acciones de Art Share 002 S.A. y se vende en la plataforma CanTra a minoristas de Alemania y Liechtenstein hasta el 11/12/2026.' or nota::text is not distinct from 'Emisor de Liechtenstein de notas tokenizadas ligadas a activos de arte. Su primera serie, Bacon Series 001, da exposición indirecta a acciones de Art Share 002 S.A.; se vendió en la plataforma CanTra a minoristas de Alemania y Liechtenstein hasta el 11/12/2026, y su cierre y emisión están programados para el 17/12/2026.')) then
    raise exception 'RWAdar 52: norvault no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Emisor de Liechtenstein de notas tokenizadas ligadas a activos de arte. Su primera serie, Bacon Series 001, da exposición indirecta a acciones de Art Share 002 S.A.; se vendió en la plataforma CanTra a minoristas de Alemania y Liechtenstein hasta el 11/12/2026, y su cierre y emisión están programados para el 17/12/2026.'
 where slug = 'norvault'
   and (nota::text is distinct from 'Emisor de Liechtenstein de notas tokenizadas ligadas a activos de arte. Su primera serie, Bacon Series 001, da exposición indirecta a acciones de Art Share 002 S.A.; se vendió en la plataforma CanTra a minoristas de Alemania y Liechtenstein hasta el 11/12/2026, y su cierre y emisión están programados para el 17/12/2026.');

do $fin$
begin
  raise notice 'RWAdar 52 aplicada: 2 plataformas con sus textos nuevos';
end
$fin$;

commit;
