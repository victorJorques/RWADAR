# Genera textos-radar-52.json (desde cambios-textos-publicos.json), rwadar-app/db/52_textos_radar.sql
# y su verificador (mismo molde que la 38, la 47, la 49 y la 50).
#   python3 rwadar-app/data/verificaciones/2026-12-17-v2/generar-52.py
import json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, '../../../..'))
NOTA = ('Textos base del radar (public.plataformas) de Hausera y Norvault, del 17/12/2026. Antes = lo que servía producción el 17/12 por la mañana '
        '(lectura-publica/plataformas-v2.json); ahora = Hausera ya no nombra Cartagena 16 (retirada del catálogo el 17/12 por orden de la dirección) y '
        'Norvault cuenta en pasado el plazo cerrado el 11/12 y el cierre y la emisión programados para el 17/12. Cada literal está en su copia, con hora y '
        'SHA-256 en fuentes/lecturas-*.json. El inglés (ahoraEn) va a rwadar-editorial-source/plataformas/textos-en.json. Los bloques del radar de las dos '
        'cambian aparte, dentro del lote 2026-12-17 (cambios-radar.json). Generado por generar-52.py desde cambios-textos-publicos.json; no editar a mano.')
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
    for k in ('aval', 'nota', 'acceso', 'web', 'fuentes', 'literales'):
        if k in p: p[k] = p.pop(k)
json.dump(J, open(os.path.join(AQUI, 'textos-radar-52.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(AQUI, 'textos-radar-52.json'), 'a', encoding='utf-8').write('\n')
COLUMNAS = ['aval', 'nota', 'acceso', 'web']
q = lambda s: "'" + s.replace("'", "''") + "'"
P = {slug: {c: v for c, v in d.items() if c in COLUMNAS} for slug, d in J['plataformas'].items()}
N = len(P)
L = ['''-- =====================================================================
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
''']
for slug, cols in P.items():
    L.append(f"-- {slug}: {', '.join(cols)}")
    L.append('do $guarda$\nbegin')
    L.append(f"  if (select count(*) from public.plataformas where slug = {q(slug)}) <> 1 then\n    raise exception 'RWAdar 52: no está la plataforma {slug}';\n  end if;")
    conds = '\n      and '.join(f"({c}::text is not distinct from {q(v['antes'])} or {c}::text is not distinct from {q(v['ahora'])})" for c, v in cols.items())
    L.append(f"  if not exists (select 1 from public.plataformas where slug = {q(slug)} and\n      {conds}) then\n    raise exception 'RWAdar 52: {slug} no tiene el texto de antes ni el nuevo; no se cambia nada';\n  end if;\nend\n$guarda$;")
    sets = ',\n'.join(f"       {c} = {q(v['ahora'])}" for c, v in cols.items())
    dist = '\n    or '.join(f"{c}::text is distinct from {q(v['ahora'])}" for c, v in cols.items())
    L.append(f"update public.plataformas set\n{sets}\n where slug = {q(slug)}\n   and ({dist});\n")
L.append(f"do $fin$\nbegin\n  raise notice 'RWAdar 52 aplicada: {N} plataformas con sus textos nuevos';\nend\n$fin$;\n\ncommit;\n")
open(os.path.join(RAIZ, 'rwadar-app/db/52_textos_radar.sql'), 'w', encoding='utf-8').write('\n'.join(L))
filas = ',\n'.join(f"    ({q(s)}, {q(c)}, {q(v['ahora'])})" for s, cols in P.items() for c, v in cols.items())
slugs = ',\n'.join(f"    ({q(s)})" for s in P)
V = f'''-- =====================================================================
-- RWAdar · 52 · comprobar los textos del radar (solo lee)
-- ---------------------------------------------------------------------
-- Cada columna de cada plataforma de la 52 tiene su texto nuevo. Si no,
-- raise con la lista de lo que no cuadra. Termina en rollback: no cambia
-- nada. Generado por generar-52.py; no editar a mano.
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
    raise exception 'RWAdar 52: textos sin corregir: %', array_to_string(mal, ', ');
  end if;
  select count(distinct slug) into plataformas from (values
{slugs}
  ) as p(slug) where exists (select 1 from public.plataformas x where x.slug = p.slug);
  if plataformas <> {N} then
    raise exception 'RWAdar 52: faltan plataformas (% de {N})', plataformas;
  end if;
  raise notice 'RWAdar 52 OK: % plataformas', plataformas;
end
$verificar$;

rollback;
'''
open(os.path.join(RAIZ, 'rwadar-app/db/52_textos_radar_verificar.sql'), 'w', encoding='utf-8').write(V)
print('52_textos_radar.sql y 52_textos_radar_verificar.sql escritos:', N, 'plataformas')
