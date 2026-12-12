-- =====================================================================
-- RWAdar · 51 · textos del radar: Etherfuse
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Orden de la dirección del 12/12/2026 («corrige los textos que estén
-- mal»). Dos textos de Etherfuse, que contradecían a sus fichas:
--   · nota: decía que era solo para empresas; su web remite a su
--     aplicación a quien compra para sí.
--   · acceso: de «Empresas» a «Minorista»; sus preguntas legales dan
--     la lista de países a cuyos particulares no atiende.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-12.4-v2/textos-radar-51.json.
--
-- Mismo molde que la 38, la 43, la 46, la 47, la 48, la 49 y la 50: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 51_textos_radar_verificar.sql.
-- Generado por generar-51.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- etherfuse: nota, acceso
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'etherfuse') <> 1 then
    raise exception 'RWAdar 51: no está la plataforma etherfuse';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'etherfuse' and
      (nota::text is not distinct from 'Deuda pública tokenizada para la tesorería y el «float» de empresas.' or nota::text is not distinct from 'Deuda pública tokenizada (los «Stablebonds») pensada sobre todo para la tesorería de empresas, fintechs y remesadoras. Su web también deja empezar a particulares desde su aplicación, salvo a los residentes de los 23 países que excluye.')
      and (acceso::text is not distinct from 'Empresas' or acceso::text is not distinct from 'Minorista')) then
    raise exception 'RWAdar 51: etherfuse no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Deuda pública tokenizada (los «Stablebonds») pensada sobre todo para la tesorería de empresas, fintechs y remesadoras. Su web también deja empezar a particulares desde su aplicación, salvo a los residentes de los 23 países que excluye.',
       acceso = 'Minorista'
 where slug = 'etherfuse'
   and (nota::text is distinct from 'Deuda pública tokenizada (los «Stablebonds») pensada sobre todo para la tesorería de empresas, fintechs y remesadoras. Su web también deja empezar a particulares desde su aplicación, salvo a los residentes de los 23 países que excluye.'
    or acceso::text is distinct from 'Minorista');

do $fin$
begin
  raise notice 'RWAdar 51 aplicada: 1 plataformas con sus textos nuevos';
end
$fin$;

commit;
