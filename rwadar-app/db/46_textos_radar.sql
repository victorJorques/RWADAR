-- =====================================================================
-- RWAdar · 46 · textos del radar: Daiwa Securities (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Orden de Víctor del 08/12/2026 («el radar todavía cita la página que ya
-- no existe. Pues si ya no existe…»). La web, el aval y la nota de Daiwa
-- Securities salían de la página del MUFG Realty Token Kioicho, que desde
-- el 08/12/2026 responde 404 (solicitudes cerradas; la oferta salió del
-- catálogo ese día). Pasan a lo que dice su página de valores
-- tokenizados, leída ese día. Antes, ahora y fuente de cada cambio:
-- data/verificaciones/2026-12-08-v2/textos-radar-46.json.
--
-- Mismo molde que la 38 y la 43: una transacción; por plataforma, una
-- guarda y un UPDATE solo de sus columnas. Si alguna columna no tiene ni
-- el texto de antes ni el nuevo, raise y no queda nada. Si ya tiene el
-- nuevo, el UPDATE no toca la fila (se puede repetir). No cambia ni
-- ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 46_textos_radar_verificar.sql.
-- Generado por generar-46.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- daiwa-securities: web, aval, nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'daiwa-securities') <> 1 then
    raise exception 'RWAdar 46: no está la plataforma daiwa-securities';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'daiwa-securities' and
      (web::text is not distinct from 'https://www.daiwa.jp/products/securitytoken/info/mufg_kioicho/' or web::text is not distinct from 'https://www.daiwa.jp/products/securitytoken/')
      and (aval::text is not distinct from 'Casa de valores japonesa; es la entidad que coloca el MUFG Realty Token, con Mitsubishi UFJ Trust and Banking como fiduciario.' or aval::text is not distinct from 'Casa de valores japonesa. Su web da su registro como operador de instrumentos financieros (Kanto, n.º 108), que no hemos comprobado en el supervisor japonés.')
      and (nota::text is not distinct from 'Vende en Japón valores inmobiliarios tokenizados (security tokens) desde 100.000 yenes, con solicitud en línea para sus clientes.' or nota::text is not distinct from 'Vende en Japón valores inmobiliarios tokenizados (security tokens), con solicitud en línea para sus clientes. El 08/12/2026 su web decía que no tenía ninguna emisión abierta.')) then
    raise exception 'RWAdar 46: daiwa-securities no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       web = 'https://www.daiwa.jp/products/securitytoken/',
       aval = 'Casa de valores japonesa. Su web da su registro como operador de instrumentos financieros (Kanto, n.º 108), que no hemos comprobado en el supervisor japonés.',
       nota = 'Vende en Japón valores inmobiliarios tokenizados (security tokens), con solicitud en línea para sus clientes. El 08/12/2026 su web decía que no tenía ninguna emisión abierta.'
 where slug = 'daiwa-securities'
   and (web::text is distinct from 'https://www.daiwa.jp/products/securitytoken/'
    or aval::text is distinct from 'Casa de valores japonesa. Su web da su registro como operador de instrumentos financieros (Kanto, n.º 108), que no hemos comprobado en el supervisor japonés.'
    or nota::text is distinct from 'Vende en Japón valores inmobiliarios tokenizados (security tokens), con solicitud en línea para sus clientes. El 08/12/2026 su web decía que no tenía ninguna emisión abierta.');

do $fin$
begin
  raise notice 'RWAdar 46 aplicada: 1 plataformas con sus textos nuevos';
end
$fin$;

commit;
