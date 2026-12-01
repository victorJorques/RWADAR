-- Verificador de la 41 (solo lee): las dos vigencias admiten de 1 a 21 días y nada más.
do $verificar41$
declare r text; o text;
begin
  select pg_get_constraintdef(oid) into r from pg_constraint
   where conrelid = 'rwadar_catalogo.revisiones'::regclass and conname = 'revisiones_vigencia_dias_check';
  select pg_get_constraintdef(oid) into o from pg_constraint
   where conrelid = 'rwadar_catalogo.ofertas'::regclass and conname = 'ofertas_vigencia_dias_check';
  if r is null or o is null or r !~ '>= 1' or r !~ '<= 21' or o !~ '>= 1' or o !~ '<= 21' then
    raise exception '41 sin aplicar o distinta: revisiones=% ofertas=%', r, o;
  end if;
  if (select count(*) from pg_constraint where conrelid = 'rwadar_catalogo.revisiones'::regclass and contype = 'c'
        and pg_get_constraintdef(oid) ~ 'vigencia_dias') <> 1
     or (select count(*) from pg_constraint where conrelid = 'rwadar_catalogo.ofertas'::regclass and contype = 'c'
        and pg_get_constraintdef(oid) ~ 'vigencia_dias') <> 1 then
    raise exception '41: hay más de una regla sobre vigencia_dias';
  end if;
  raise notice '41 correcta: revisiones %, ofertas %', r, o;
end $verificar41$;
