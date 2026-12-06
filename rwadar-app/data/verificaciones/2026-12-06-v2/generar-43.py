# Genera rwadar-app/db/43_textos_radar.sql y su verificador desde textos-radar-43.json (mismo molde que la 38).
#   python3 rwadar-app/data/verificaciones/2026-12-06-v2/generar-43.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../..'))
J = json.load(open(os.path.join(AQUI, 'textos-radar-43.json'), encoding='utf-8'))
COLUMNAS = ['aval', 'nota', 'acceso', 'web']
q = lambda s: "'" + s.replace("'", "''") + "'"
P = {slug: {c: v for c, v in d.items() if c in COLUMNAS} for slug, d in J['plataformas'].items()}
N = len(P)
L = ['''-- =====================================================================
-- RWAdar · 43 · textos del radar desfasados (tabla base public.plataformas)
-- ---------------------------------------------------------------------
-- Orden de la dirección del 06/12/2026 («Arregla lo que tengas que
-- arreglar», sobre los pendientes del ciclo de ese día). La comprobación
-- del radar del 06/12 encontró desfasados la nota y el aval de Shard
-- (ahora Shard Prime Ltd, en beta privada sin abrir), la web y la nota de
-- NexBridge (web nueva, con más tokens activos) y el acceso y la nota de
-- Luxivana (solo inversores mayoristas; vehículo no registrado). Antes,
-- ahora y fuente de cada cambio:
-- data/verificaciones/2026-12-06-v2/textos-radar-43.json.
--
-- Mismo molde que la 38: una transacción; por plataforma, una guarda y
-- un UPDATE solo de sus columnas. Si alguna columna no tiene ni el texto
-- de antes ni el nuevo, raise y no queda nada. Si ya tiene el nuevo, el
-- UPDATE no toca la fila (se puede repetir). No cambia ni ofertas, ni
-- fuentes, ni la revisión del catálogo.
--
-- Se aplica con «Textos del radar (base)» (textos-radar-base.yml).
-- Comprobación: 43_textos_radar_verificar.sql.
-- Generado por generar-43.py (en esa misma carpeta); no editar a mano.
-- =====================================================================
begin;
''']
for slug, cols in P.items():
    L.append(f"-- {slug}: {', '.join(cols)}")
    L.append('do $guarda$\nbegin')
    L.append(f"  if (select count(*) from public.plataformas where slug = {q(slug)}) <> 1 then\n    raise exception 'RWAdar 43: no está la plataforma {slug}';\n  end if;")
    conds = '\n      and '.join(f"({c}::text is not distinct from {q(v['antes'])} or {c}::text is not distinct from {q(v['ahora'])})" for c, v in cols.items())
    L.append(f"  if not exists (select 1 from public.plataformas where slug = {q(slug)} and\n      {conds}) then\n    raise exception 'RWAdar 43: {slug} no tiene el texto de antes ni el nuevo; no se cambia nada';\n  end if;\nend\n$guarda$;")
    sets = ',\n'.join(f"       {c} = {q(v['ahora'])}" for c, v in cols.items())
    dist = '\n    or '.join(f"{c}::text is distinct from {q(v['ahora'])}" for c, v in cols.items())
    L.append(f"update public.plataformas set\n{sets}\n where slug = {q(slug)}\n   and ({dist});\n")
L.append(f"do $fin$\nbegin\n  raise notice 'RWAdar 43 aplicada: {N} plataformas con sus textos nuevos';\nend\n$fin$;\n\ncommit;\n")
open(os.path.join(RAIZ, 'rwadar-app/db/43_textos_radar.sql'), 'w', encoding='utf-8').write('\n'.join(L))
filas = ',\n'.join(f"    ({q(s)}, {q(c)}, {q(v['ahora'])})" for s, cols in P.items() for c, v in cols.items())
slugs = ',\n'.join(f"    ({q(s)})" for s in P)
V = f'''-- =====================================================================
-- RWAdar · 43 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 43 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-43.py; no editar a mano.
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
    raise exception 'RWAdar 43: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
{slugs}
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> {N} then
    raise exception 'RWAdar 43: faltan plataformas (% de {N})', plataformas;
  end if;
  raise notice 'RWAdar 43 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
'''
open(os.path.join(RAIZ, 'rwadar-app/db/43_textos_radar_verificar.sql'), 'w', encoding='utf-8').write(V)
print('43_textos_radar.sql y 43_textos_radar_verificar.sql escritos:', N, 'plataformas')
