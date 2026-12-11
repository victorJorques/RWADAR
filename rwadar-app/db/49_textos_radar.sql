-- =====================================================================
-- RWAdar · 49 · textos del radar: Bit2Me STX, Securitize, Figure,
-- Reality y Zamanat (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Del documento de la dirección del 11/12/2026 y de la comprobación del
-- radar de ese día. Siete textos:
--   · Bit2Me STX, aval: decía «según Bit2Me»; el registro de la CNMV la
--     inscribe como agencia de valores n.º 343 (18/09/2026) y la lista de
--     la ESMA le da el permiso DLT desde el 27/10/2026.
--   · Securitize, aval: añade la filial española, que la lista de la ESMA
--     da con permiso DLT de la CNMV desde el 26/11/2025.
--   · Figure, nota: añade la emisión del 10/12/2026 (el tramo AAA de su
--     titulización se puede tener en cadena; colocación privada).
--   · Reality, aval: su portada ya no nombra a la sociedad emisora ni su
--     licencia; pasa a contarse como lo que decía hasta el 10/12/2026.
--   · Zamanat, aval, nota y web: retiró de su web el anuncio de su fondo
--     (404); se cuenta lo que su web dice hoy y el enlace pasa a su portada.
-- Antes, ahora, fuentes y literales:
-- data/verificaciones/2026-12-11-v2/textos-radar-49.json.
--
-- Mismo molde que la 38, la 43, la 46, la 47 y la 49: una transacción; por
-- plataforma, una guarda y un UPDATE solo de sus columnas. Si alguna
-- columna no tiene ni el texto de antes ni el nuevo, raise y no queda
-- nada. Si ya tiene el nuevo, el UPDATE no toca la fila (se puede
-- repetir). No cambia ni ofertas, ni fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 49_textos_radar_verificar.sql.
-- Generado por generar-49.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;

-- bit2me-stx: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'bit2me-stx') <> 1 then
    raise exception 'RWAdar 49: no está la plataforma bit2me-stx';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'bit2me-stx' and
      (aval::text is not distinct from 'Según Bit2Me, la CNMV la autorizó como agencia de valores (noviembre de 2025) y le dio la licencia de sistema de negociación del régimen piloto DLT (octubre de 2026).' or aval::text is not distinct from 'La CNMV inscribe a Bit2Me Security Tokens Exchange STX, A.V., S.A. como agencia de valores con el n.º 343 (registro oficial del 18/09/2026), y la lista de la ESMA le da permiso desde el 27/10/2026 para operar un sistema de negociación y liquidación del régimen piloto europeo DLT.')) then
    raise exception 'RWAdar 49: bit2me-stx no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'La CNMV inscribe a Bit2Me Security Tokens Exchange STX, A.V., S.A. como agencia de valores con el n.º 343 (registro oficial del 18/09/2026), y la lista de la ESMA le da permiso desde el 27/10/2026 para operar un sistema de negociación y liquidación del régimen piloto europeo DLT.'
 where slug = 'bit2me-stx'
   and (aval::text is distinct from 'La CNMV inscribe a Bit2Me Security Tokens Exchange STX, A.V., S.A. como agencia de valores con el n.º 343 (registro oficial del 18/09/2026), y la lista de la ESMA le da permiso desde el 27/10/2026 para operar un sistema de negociación y liquidación del régimen piloto europeo DLT.');

-- securitize: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'securitize') <> 1 then
    raise exception 'RWAdar 49: no está la plataforma securitize';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'securitize' and
      (aval::text is not distinct from 'Su filial Securitize Markets, LLC es bróker-dealer registrado ante la SEC, miembro de FINRA, y opera un sistema alternativo de negociación (ATS). Las demás funciones del grupo están en otras filiales.' or aval::text is not distinct from 'Su filial Securitize Markets, LLC es bróker-dealer registrado ante la SEC, miembro de FINRA, y opera un sistema alternativo de negociación (ATS). En Europa, la lista de la ESMA da a su filial española Securitize Europe Brokerage and Markets SV SA permiso de la CNMV, desde el 26/11/2025, para operar un sistema de negociación y liquidación del régimen piloto DLT. Las demás funciones del grupo están en otras filiales.')) then
    raise exception 'RWAdar 49: securitize no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Su filial Securitize Markets, LLC es bróker-dealer registrado ante la SEC, miembro de FINRA, y opera un sistema alternativo de negociación (ATS). En Europa, la lista de la ESMA da a su filial española Securitize Europe Brokerage and Markets SV SA permiso de la CNMV, desde el 26/11/2025, para operar un sistema de negociación y liquidación del régimen piloto DLT. Las demás funciones del grupo están en otras filiales.'
 where slug = 'securitize'
   and (aval::text is distinct from 'Su filial Securitize Markets, LLC es bróker-dealer registrado ante la SEC, miembro de FINRA, y opera un sistema alternativo de negociación (ATS). En Europa, la lista de la ESMA da a su filial española Securitize Europe Brokerage and Markets SV SA permiso de la CNMV, desde el 26/11/2025, para operar un sistema de negociación y liquidación del régimen piloto DLT. Las demás funciones del grupo están en otras filiales.');

-- figure: nota
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'figure') <> 1 then
    raise exception 'RWAdar 49: no está la plataforma figure';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'figure' and
      (nota::text is not distinct from 'Mercado de capitales nativo en blockchain para crédito privado y activos tokenizados, con préstamos hipotecarios (HELOC) en su propia cadena.' or nota::text is not distinct from 'Mercado de capitales nativo en blockchain para crédito privado y activos tokenizados, con préstamos hipotecarios (HELOC) en su propia cadena. El 10/12/2026 anunció que el tramo con calificación AAA de su titulización FIGRE Trust 2026-HE13 (261 millones de dólares en total) se puede tener directamente en cadena, en Provenance, además de por la vía tradicional; son colocaciones privadas para inversores admitidos.')) then
    raise exception 'RWAdar 49: figure no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       nota = 'Mercado de capitales nativo en blockchain para crédito privado y activos tokenizados, con préstamos hipotecarios (HELOC) en su propia cadena. El 10/12/2026 anunció que el tramo con calificación AAA de su titulización FIGRE Trust 2026-HE13 (261 millones de dólares en total) se puede tener directamente en cadena, en Provenance, además de por la vía tradicional; son colocaciones privadas para inversores admitidos.'
 where slug = 'figure'
   and (nota::text is distinct from 'Mercado de capitales nativo en blockchain para crédito privado y activos tokenizados, con préstamos hipotecarios (HELOC) en su propia cadena. El 10/12/2026 anunció que el tramo con calificación AAA de su titulización FIGRE Trust 2026-HE13 (261 millones de dólares en total) se puede tener directamente en cadena, en Provenance, además de por la vía tradicional; son colocaciones privadas para inversores admitidos.');

-- reality: aval
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'reality') <> 1 then
    raise exception 'RWAdar 49: no está la plataforma reality';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'reality' and
      (aval::text is not distinct from 'Los rTokens los emite BG El Salvador, S.A. de C.V., que dice tener licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; no lo hemos comprobado en el registro.' or aval::text is not distinct from 'Hasta el 10/12/2026 su web decía que los rTokens los emite BG El Salvador, S.A. de C.V., con licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; el 11/12/2026 ya no lo dice. No lo hemos comprobado en el registro.')) then
    raise exception 'RWAdar 49: reality no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Hasta el 10/12/2026 su web decía que los rTokens los emite BG El Salvador, S.A. de C.V., con licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; el 11/12/2026 ya no lo dice. No lo hemos comprobado en el registro.'
 where slug = 'reality'
   and (aval::text is distinct from 'Hasta el 10/12/2026 su web decía que los rTokens los emite BG El Salvador, S.A. de C.V., con licencia de proveedor de servicios financieros de categoría I según el artículo 19 de la Ley de Emisión de Activos Digitales de El Salvador; el 11/12/2026 ya no lo dice. No lo hemos comprobado en el registro.');

-- zamanat: aval, nota, web
do $guarda$
begin
  if (select count(*) from public.plataformas where slug = 'zamanat') <> 1 then
    raise exception 'RWAdar 49: no está la plataforma zamanat';
  end if;
  if not exists (select 1 from public.plataformas where slug = 'zamanat' and
      (aval::text is not distinct from 'Zamanat promueve Zamanat Fund CEIC Limited, fondo cerrado del DIFC que dice estar regulado por la DFSA como fondo exento de crédito; lo gestiona Truleum Venture Partners y lo administra Apex Group.' or aval::text is not distinct from 'Su web no declara ninguna licencia propia. El anuncio de su fondo Zamanat Fund CEIC, que decía estar regulado por la DFSA (Dubái), ya no estaba en su web el 11/12/2026; no llegamos a comprobarlo en el registro.')
      and (nota::text is not distinct from 'Fondo de crédito privado a pymes del Golfo con un objetivo de hasta 100 millones de USD, anunciado el 10/09/2026, cuyas participaciones se emiten como tokens ZM1 en ZIGChain. Solo para clientes profesionales según la DFSA.' or nota::text is not distinct from 'Firma que coordina, para gestores de fondos y dueños de activos, la estructuración, la regulación, la tecnología y la distribución de productos de inversión tokenizados conformes a la sharía. No vende a particulares. El fondo de crédito a pymes que anunció el 10/09/2026 ya no figura en su web.')
      and (web::text is not distinct from 'https://www.zamanathq.com/zamanat-news/zamanat-fund-launch' or web::text is not distinct from 'https://www.zamanathq.com/')) then
    raise exception 'RWAdar 49: zamanat no tiene el texto de antes ni el nuevo; no se cambia nada';
  end if;
end
$guarda$;
update public.plataformas set
       aval = 'Su web no declara ninguna licencia propia. El anuncio de su fondo Zamanat Fund CEIC, que decía estar regulado por la DFSA (Dubái), ya no estaba en su web el 11/12/2026; no llegamos a comprobarlo en el registro.',
       nota = 'Firma que coordina, para gestores de fondos y dueños de activos, la estructuración, la regulación, la tecnología y la distribución de productos de inversión tokenizados conformes a la sharía. No vende a particulares. El fondo de crédito a pymes que anunció el 10/09/2026 ya no figura en su web.',
       web = 'https://www.zamanathq.com/'
 where slug = 'zamanat'
   and (aval::text is distinct from 'Su web no declara ninguna licencia propia. El anuncio de su fondo Zamanat Fund CEIC, que decía estar regulado por la DFSA (Dubái), ya no estaba en su web el 11/12/2026; no llegamos a comprobarlo en el registro.'
    or nota::text is distinct from 'Firma que coordina, para gestores de fondos y dueños de activos, la estructuración, la regulación, la tecnología y la distribución de productos de inversión tokenizados conformes a la sharía. No vende a particulares. El fondo de crédito a pymes que anunció el 10/09/2026 ya no figura en su web.'
    or web::text is distinct from 'https://www.zamanathq.com/');

do $fin$
begin
  raise notice 'RWAdar 49 aplicada: 5 plataformas con sus textos nuevos';
end
$fin$;

commit;
