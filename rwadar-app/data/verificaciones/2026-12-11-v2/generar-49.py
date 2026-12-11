# Genera textos-radar-49.json (desde cambios-textos-publicos.json, que escribe montar-altas.py), rwadar-app/db/49_textos_radar.sql
# y su verificador (mismo molde que la 38, la 47 y la 49).
#   python3 rwadar-app/data/verificaciones/2026-12-11-v2/generar-49.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../..'))
NOTA = ('Textos base del radar (public.plataformas) de Bit2Me STX, Securitize, Figure, Reality y Zamanat, del 11/12/2026. Antes = lo que servía '
        'producción el 11/12 a las 08:49 UTC (lectura-publica/plataformas-v2.json); ahora = lo leído hoy: el registro de la CNMV y la lista de '
        'infraestructuras DLT de la ESMA (Bit2Me STX y Securitize), el comunicado de Figure del 10/12, la portada de Reality (que ya no nombra a la '
        'sociedad emisora) y la portada y las preguntas frecuentes de Zamanat (que retiró el anuncio de su fondo). Cada literal está en su copia, con '
        'hora y SHA-256 en fuentes/lecturas-altas.json, fuentes/lecturas-radar-2026-12-11.json y fuentes/lecturas-radar-nuevas.json. El inglés de cada '
        'texto (ahoraEn) va a rwadar-editorial-source/plataformas/textos-en.json. Los bloques del radar de Bit2Me STX, Securitize, Reality y Zamanat '
        'cambian aparte, dentro del lote 2026-12-11 (cambios-radar.json). Generado por generar-49.py desde cambios-textos-publicos.json; no editar a mano.')
C = json.load(open(os.path.join(AQUI, 'cambios-textos-publicos.json'), encoding='utf-8'))
J = {'fecha': C['fecha'], 'nota': NOTA, 'plataformas': {}}
for c in C['cambios']:
    p = J['plataformas'].setdefault(c['slug'], {})
    p[c['campo']] = {'antes': c['antes'], 'ahora': c['ahora'], **({'ahoraEn': c['ahoraEn']} if c.get('ahoraEn') else {}), 'motivo': c['motivo']}
    for f in [c['fuente']] + c.get('fuentesAdicionales', []):
        if f['url'] not in p.setdefault('fuentes', []): p['fuentes'].append(f['url'])
        l = {'url': f['url'], 'literal': f['literal']}
        if l not in p.setdefault('literales', []): p['literales'].append(l)
for p in J['plataformas'].values():   # las columnas, en el orden de la tabla, antes que las fuentes
    for k in ('aval', 'nota', 'web', 'fuentes', 'literales'):
        if k in p: p[k] = p.pop(k)
json.dump(J, open(os.path.join(AQUI, 'textos-radar-49.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'textos-radar-49.json'), 'a', encoding='utf-8').write('\n')
COLUMNAS = ['aval', 'nota', 'acceso', 'web']
q = lambda s: "'" + s.replace("'", "''") + "'"
P = {slug: {c: v for c, v in d.items() if c in COLUMNAS} for slug, d in J['plataformas'].items()}
N = len(P)
L = ['''-- =====================================================================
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
''']
for slug, cols in P.items():
    L.append(f"-- {slug}: {', '.join(cols)}")
    L.append('do $guarda$\nbegin')
    L.append(f"  if (select count(*) from public.plataformas where slug = {q(slug)}) <> 1 then\n    raise exception 'RWAdar 49: no está la plataforma {slug}';\n  end if;")
    conds = '\n      and '.join(f"({c}::text is not distinct from {q(v['antes'])} or {c}::text is not distinct from {q(v['ahora'])})" for c, v in cols.items())
    L.append(f"  if not exists (select 1 from public.plataformas where slug = {q(slug)} and\n      {conds}) then\n    raise exception 'RWAdar 49: {slug} no tiene el texto de antes ni el nuevo; no se cambia nada';\n  end if;\nend\n$guarda$;")
    sets = ',\n'.join(f"       {c} = {q(v['ahora'])}" for c, v in cols.items())
    dist = '\n    or '.join(f"{c}::text is distinct from {q(v['ahora'])}" for c, v in cols.items())
    L.append(f"update public.plataformas set\n{sets}\n where slug = {q(slug)}\n   and ({dist});\n")
L.append(f"do $fin$\nbegin\n  raise notice 'RWAdar 49 aplicada: {N} plataformas con sus textos nuevos';\nend\n$fin$;\n\ncommit;\n")
open(os.path.join(RAIZ, 'rwadar-app/db/49_textos_radar.sql'), 'w', encoding='utf-8').write('\n'.join(L))
filas = ',\n'.join(f"    ({q(s)}, {q(c)}, {q(v['ahora'])})" for s, cols in P.items() for c, v in cols.items())
slugs = ',\n'.join(f"    ({q(s)})" for s in P)
V = f'''-- =====================================================================
-- RWAdar · 49 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 49 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-49.py; no editar a mano.
-- =====================================================================
begin transaction read only;

do $verificar$
declare
  esperado record;
  actual text;
  mal text[] := '{{}}';
  plataformas int;
begin
  for esperado in
    select * from (values
{filas}
    ) as e(slug, columna, valor)
  loop
    execute format('select %I::text from public.plataformas where slug = $1', esperado.columna)
      into actual using esperado.slug;
    if actual is distinct from esperado.valor then
      mal := mal || (esperado.slug || '.' || esperado.columna);
    end if;
  end loop;
  if cardinality(mal) > 0 then
    raise exception 'RWAdar 49: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
{slugs}
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> {N} then
    raise exception 'RWAdar 49: faltan plataformas (% de {N})', plataformas;
  end if;
  raise notice 'RWAdar 49 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
'''
open(os.path.join(RAIZ, 'rwadar-app/db/49_textos_radar_verificar.sql'), 'w', encoding='utf-8').write(V)
print('49_textos_radar.sql y 49_textos_radar_verificar.sql escritos:', N, 'plataformas')
