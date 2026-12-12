-- =====================================================================
-- RWAdar · 50 · textos del radar: AMINA Bank, Finstreet y Libeara
-- (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Del documento de la dirección del 12/12/2026 y de la comprobación del
-- radar de ese día. Tres textos:
--   · AMINA Bank, nota: su comunicado del 10/12 ya no nombra a las
--     gestoras de los fondos monetarios; la nota deja de nombrarlas.
--   · Finstreet, aval: suma a Finstreet Global Markets Limited, que el
--     registro de la FSRA inscribe con el permiso n.º 240055 (MTF).
--   · Libeara, aval: suma la licencia de servicios de mercados de
--     capitales que le da el directorio de la MAS.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-12-v2/textos-radar-50.json.
--
-- Mismo molde que la 38, la 43, la 46, la 47, la 48 y la 49: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 50_textos_radar_verificar.sql.
-- Generado por generar-50.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- amina-bank: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'amina-bank') <> 1 then
    raise exception 'RWAdar 50: no está la plataforma amina-bank';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'amina-bank' and
      (nota::text is not distinct from 'Banco suizo especializado en criptoactivos. El 10/12/2026 anunció que sus clientes elegibles pueden acceder desde el propio banco a fondos monetarios tokenizados de BlackRock, Franklin Templeton, UBS y WisdomTree, y usarlos como garantía para pedir prestado al banco. Dice que irá añadiendo otros valores tokenizados.' or nota::text is not distinct from 'Banco suizo especializado en criptoactivos. El 10/12/2026 anunció que sus clientes elegibles pueden acceder desde el propio banco a fondos monetarios tokenizados de grandes gestoras de activos, y usarlos como garantía para pedir prestado al banco. Dice que irá añadiendo otros valores tokenizados.')) then
    raise exception 'RWAdar 50: amina-bank no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Banco suizo especializado en criptoactivos. El 10/12/2026 anunció que sus clientes elegibles pueden acceder desde el propio banco a fondos monetarios tokenizados de grandes gestoras de activos, y usarlos como garantía para pedir prestado al banco. Dice que irá añadiendo otros valores tokenizados.'
 where slug = 'amina-bank'
   and (nota::text is distinct from 'Banco suizo especializado en criptoactivos. El 10/12/2026 anunció que sus clientes elegibles pueden acceder desde el propio banco a fondos monetarios tokenizados de grandes gestoras de activos, y usarlos como garantía para pedir prestado al banco. Dice que irá añadiendo otros valores tokenizados.');

-- finstreet: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'finstreet') <> 1 then
    raise exception 'RWAdar 50: no está la plataforma finstreet';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'finstreet' and
      (aval::text is not distinct from 'El registro público de la FSRA (ADGM, Abu Dabi) inscribe a Finstreet Capital Limited con permiso activo n.º 220148, desde el 04/09/2024, para asesorar, intermediar en operaciones, organizar la custodia de acciones, operar una plataforma de financiación privada y gestionar un fondo. El grupo dice tener tres sociedades reguladas por la FSRA; hoy solo hemos comprobado esa.' or aval::text is not distinct from 'El registro público de la FSRA (ADGM, Abu Dabi) inscribe a Finstreet Capital Limited con permiso activo n.º 220148, desde el 04/09/2024, para asesorar, intermediar en operaciones, organizar la custodia de acciones, operar una plataforma de financiación privada y gestionar un fondo, y a Finstreet Global Markets Limited con permiso activo n.º 240055, desde el 19/07/2024, para operar un sistema multilateral de negociación (MTF). El grupo dice tener tres sociedades reguladas por la FSRA; hemos comprobado esas dos.')) then
    raise exception 'RWAdar 50: finstreet no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'El registro público de la FSRA (ADGM, Abu Dabi) inscribe a Finstreet Capital Limited con permiso activo n.º 220148, desde el 04/09/2024, para asesorar, intermediar en operaciones, organizar la custodia de acciones, operar una plataforma de financiación privada y gestionar un fondo, y a Finstreet Global Markets Limited con permiso activo n.º 240055, desde el 19/07/2024, para operar un sistema multilateral de negociación (MTF). El grupo dice tener tres sociedades reguladas por la FSRA; hemos comprobado esas dos.'
 where slug = 'finstreet'
   and (aval::text is distinct from 'El registro público de la FSRA (ADGM, Abu Dabi) inscribe a Finstreet Capital Limited con permiso activo n.º 220148, desde el 04/09/2024, para asesorar, intermediar en operaciones, organizar la custodia de acciones, operar una plataforma de financiación privada y gestionar un fondo, y a Finstreet Global Markets Limited con permiso activo n.º 240055, desde el 19/07/2024, para operar un sistema multilateral de negociación (MTF). El grupo dice tener tres sociedades reguladas por la FSRA; hemos comprobado esas dos.');

-- libeara: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'libeara') <> 1 then
    raise exception 'RWAdar 50: no está la plataforma libeara';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'libeara' and
      (aval::text is not distinct from 'Plataforma de tokenización de Singapur nacida en SC Ventures, la incubadora de Standard Chartered. Da la tecnología; la gestión y el cumplimiento de cada fondo son de su gestora.' or aval::text is not distinct from 'Plataforma de tokenización de Singapur nacida en SC Ventures, la incubadora de Standard Chartered. El directorio de la MAS da a LIBEARA (SINGAPORE) PTE. LTD. como titular de una licencia de servicios de mercados de capitales para negociar valores y participaciones de fondos (consultado el 12/12/2026). Da la tecnología; la gestión y el cumplimiento de cada fondo son de su gestora.')) then
    raise exception 'RWAdar 50: libeara no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Plataforma de tokenización de Singapur nacida en SC Ventures, la incubadora de Standard Chartered. El directorio de la MAS da a LIBEARA (SINGAPORE) PTE. LTD. como titular de una licencia de servicios de mercados de capitales para negociar valores y participaciones de fondos (consultado el 12/12/2026). Da la tecnología; la gestión y el cumplimiento de cada fondo son de su gestora.'
 where slug = 'libeara'
   and (aval::text is distinct from 'Plataforma de tokenización de Singapur nacida en SC Ventures, la incubadora de Standard Chartered. El directorio de la MAS da a LIBEARA (SINGAPORE) PTE. LTD. como titular de una licencia de servicios de mercados de capitales para negociar valores y participaciones de fondos (consultado el 12/12/2026). Da la tecnología; la gestión y el cumplimiento de cada fondo son de su gestora.');

do $fin$
begin
  raise notice 'RWAdar 50 aplicada: 3 plataformas con sus textos nuevos';
end
$fin$;

commit;
