// Los relojes de RWAdar cuadran con la hora de España (Víctor, 08/12/2026:
// «que el reloj de GitHub y todos los sitios cuadre con el mío para evitar
// errores mayores y errores futuros»).
//
// GitHub Actions solo entiende UTC. Por eso:
//  1. lo que tiene que salir a una hora de España (los avisos, cada 2 horas)
//     no lo decide un cron de GitHub, sino la base, con Europe/Madrid, y se
//     mira cada hora en punto: así no se descuadra con el cambio de hora;
//  2. las tareas programadas de GitHub (copia, vigilante, números…) pueden ir
//     a cualquier hora, pero siempre a una en que en España sea EL MISMO DÍA
//     que en UTC, en invierno (UTC+1) y en verano (UTC+2): entre las 00:00 y
//     las 21:59 UTC. Así ninguna fecha «de hoy» sale con un día de menos.
//  3. el día del catálogo es el día de España en la base, la web, la app y las
//     herramientas (Víctor, 08/12/2026: «el día del catálogo se queda en hora
//     universal, no en la de España… cámbialo, que sea a la misma hora y así
//     evitaremos problemas futuros»): una ficha «válida hasta el 10/12
//     incluido» deja de enseñar cifras a las 00:00 de España del 11/12 en los
//     tres sitios a la vez. Aquí se vigila que nadie vuelva a contar «hoy» en
//     UTC (current_date en la base; toISOString().slice(0, 10), Date.UTC(…
//     getUTC…) o setUTCHours(24…) en la web y la app).
// Uso: node --test .github/relojes.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HORAS_AVISO } from '../rwadar-app/encolar-avisos.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (r) => fs.readFileSync(path.join(raiz, r), 'utf8');

test('el reloj de los avisos decide con la hora de España y se mira cada hora', () => {
  for (const ruta of ['rwadar-app/db/44_cola_avisos.sql', 'rwadar-app/supabase/migrations/20261208090000_cola_avisos.sql']) {
    const sql = leer(ruta);
    assert.match(sql, /extract\(hour from v_ahora at time zone 'Europe\/Madrid'\)/, `${ruta}: la hora debe ser la de España`);
    assert.match(sql, /cron\.schedule\('rwadar-cola-avisos', '0 \* \* \* \*'/, `${ruta}: el reloj se mira cada hora en punto`);
    const horas = sql.match(/v_hora not in \(([\d, ]+)\)/);
    assert.ok(horas, `${ruta}: no encuentro las horas de aviso`);
    assert.deepEqual(horas[1].split(',').map(Number), [...HORAS_AVISO], `${ruta}: las horas no son las de encolar-avisos.mjs`);
    // Solo sale lo de hoy (día de España) y el día se cierra en el último turno: a las 22 h se retira lo que quede
    // (Víctor, 09/12/2026: «Después de las 10 no tiene que quedar ni una»).
    assert.match(sql, /v_hoy date := \(v_ahora at time zone 'Europe\/Madrid'\)::date/, `${ruta}: «hoy» debe ser el día de España`);
    assert.doesNotMatch(sql, /v_hoy - 1/, `${ruta}: lo que quedó de ayer ya no sale`);
    const cierre = sql.match(/if v_hora >= (\d+) then/);
    assert.ok(cierre, `${ruta}: no encuentro el cierre del día`);
    assert.equal(Number(cierre[1]), HORAS_AVISO.at(-1), `${ruta}: el día se cierra en el último turno de encolar-avisos.mjs`);
    assert.match(sql, /::date < v_hoy;/, `${ruta}: lo que entró otro día se retira`);
    assert.doesNotMatch(sql, /interval '48 hours'/, `${ruta}: ya no hay caducidad de 48 h`);
  }
});

test('ninguna tarea programada de GitHub cae en un día distinto en España', () => {
  const dir = path.join(raiz, '.github/workflows');
  let vistas = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /\.ya?ml$/.test(x))) {
    for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^\s*-\s*cron:\s*['"]([^'"]+)['"]/gm)) {
      vistas++;
      const [minuto, hora] = m[1].trim().split(/\s+/);
      assert.match(minuto, /^\d{1,2}$/, `${f}: «${m[1]}» debe llevar un minuto fijo`);
      assert.match(hora, /^\d{1,2}$/, `${f}: «${m[1]}» debe llevar una hora fija (UTC)`);
      assert.ok(Number(hora) <= 21, `${f}: «${m[1]}» son las ${hora} h UTC; en verano en España ya es el día siguiente. Usa una hora entre 0 y 21 UTC.`);
    }
  }
  assert.ok(vistas >= 1, 'no he encontrado ninguna tarea programada: ¿cambió el formato?');
});

/* ---------------------------------------------------------------------------
   El día del catálogo es el día de España (migración 45 y lib/dia-espana.js)
   --------------------------------------------------------------------------- */
const HOY_SQL = "(now() at time zone 'Europe/Madrid')::date";
const sinComentariosSql = (sql) => sql.split('\n').filter((l) => !/^\s*--/.test(l)).join('\n');
const funcionAvisar = (sql) => {
  const m = /^create or replace function rwadar_novedades\.avisar_ofertas_nuevas\(\)\n[\s\S]*?^\$funcion\$;$/m.exec(sql);
  assert.ok(m, 'no encuentro rwadar_novedades.avisar_ofertas_nuevas()');
  return m[0];
};

test('la base cuenta el día del catálogo en España: la 45 usa Europe/Madrid y no current_date', () => {
  const rutas = ['rwadar-app/db/45_dia_espana.sql', 'rwadar-app/supabase/migrations/20261208130000_dia_espana.sql'];
  assert.equal(leer(rutas[0]), leer(rutas[1]), 'las dos copias de la 45 son la misma');
  const sql = leer(rutas[0]);
  // Fuera de los comentarios y de su comprobación final (que nombra current_date para rechazarlo), ni una vez.
  const codigo = sinComentariosSql(sql.replace(/^do \$comprobar\$[\s\S]*?^\$comprobar\$;$/m, ''));
  assert.doesNotMatch(codigo, /current_date|current_timestamp::date|now\(\)::date|localtimestamp|current_time\b/i,
    'la 45 no puede contar el día con el reloj de la sesión (UTC en Supabase)');
  // 7 políticas V2 (1 cada una), 2 + 2 en las vistas V2, 14 en las 7 políticas V1, 3 + 2 en las vistas V1 y 1 en la función.
  assert.equal(codigo.split(HOY_SQL).length - 1, 31, 'las 31 veces que la 45 mira qué día es, con el día de España');
  for (const objeto of ['view rwadar_catalogo.revision_publicable_v2', 'view public.catalogo_ofertas_publicas_v2',
    'view rwadar_catalogo.revision_publicable ', 'view public.catalogo_ofertas_publicas ',
    'function rwadar_novedades.avisar_ofertas_nuevas()']) assert.ok(codigo.includes(`create or replace ${objeto}`), objeto);
  assert.equal((codigo.match(/^alter policy \w+ on rwadar_catalogo\.\w+$/gm) || []).length, 14, 'las 14 políticas del catálogo');
  // El verificador exige lo mismo en la base de verdad.
  const verificar = leer('rwadar-app/db/45_dia_espana_verificar.sql');
  assert.match(verificar, /^begin transaction read only;$/m);
  assert.match(verificar, /Europe\/Madrid/);
  assert.match(verificar, /raise notice 'RWAdar 45 OK: /);
});

test('la clave del anuncio de ofertas lleva el día de España, igual en la 30 y en la 45; anunciar.sql también', () => {
  const de30 = funcionAvisar(leer('rwadar-app/db/30_avisos_registrados.sql'));
  assert.equal(funcionAvisar(leer('rwadar-app/db/45_dia_espana.sql')), de30, 'la 45 instala la función de la 30, letra a letra');
  assert.equal(leer('rwadar-app/supabase/migrations/20261105200000_avisos_registrados.sql'), leer('rwadar-app/db/30_avisos_registrados.sql'));
  assert.ok(de30.includes(`'ofertas:' || to_char(${HOY_SQL}, 'YYYY-MM-DD')`), 'la clave ofertas:AAAA-MM-DD, con el día de España');
  assert.doesNotMatch(sinComentariosSql(de30), /current_date/i);
  const anunciar = sinComentariosSql(leer('rwadar-app/db/anunciar.sql'));
  assert.doesNotMatch(anunciar, /current_date/i, 'anunciar.sql no fecha sus claves con current_date');
  assert.equal(anunciar.split(`to_char(${HOY_SQL}, 'YYYY-MM-DD')`).length - 1, 2, 'las dos claves de anunciar.sql, con el día de España');
});

test('la guarda del SQL de cada entrega del catálogo mira el día de España', async () => {
  const { guarda, HOY_SQL: hoyMotor, ULTIMA_FECHA_CON_DIA_UTC } = await import('../.claude/skills/investigacion-catalogo/entrega/sql.mjs');
  assert.equal(hoyMotor, HOY_SQL);
  assert.equal(ULTIMA_FECHA_CON_DIA_UTC, '2026-12-08', 'solo las entregas de hasta el 08/12/2026 se rehacen con current_date');
  const g = guarda({ PREVIA: '0'.repeat(36), HASH_PREVIA: 'a'.repeat(64), NUEVA: '1'.repeat(36), HASH_NUEVA: 'b'.repeat(64),
    FECHA: '2026-12-09', ULTIMO: '2026-12-16' });
  assert.doesNotMatch(g, /current_date/i);
  assert.equal(g.split(HOY_SQL).length - 1, 2);
  // El montador antiguo (montar-revision.mjs) tampoco.
  const montar = leer('rwadar-app/montar-revision.mjs');
  assert.doesNotMatch(montar, /current_date/i);
  assert.ok(montar.includes(`if ${HOY_SQL} < date '\${fecha}' then`));
});

/* Dónde se decide «hoy» para el catálogo en la app y en la web. En estos archivos «hoy» sale de
   rwadar-movil/lib/dia-espana.js (o de su núcleo, copiado entre las marcas dia-espana:nucleo) y de ningún otro sitio.
   Si añades un archivo que compare fechas del catálogo con «hoy», añádelo aquí.
   Fuera, a propósito: lib/inicio-cifras.js (mercadoAlDia: las cifras del mercado, con el día del teléfono),
   lib/tokenizacion.js y el mercado (su propia horaEspana, comparada en rwadar-movil/tests/dia-espana.test.cjs),
   lib/noticias-sector.js («Hoy/Ayer» de las noticias), la cartera, los avisos push y el mercado directo (UTC adrede). */
const DECIDEN_HOY = [
  'rwadar-movil/lib/contrato-catalogo.js', 'rwadar-movil/lib/catalogo-remoto.js', 'rwadar-movil/lib/transparencia.js',
  'rwadar-movil/lib/verificacion-local.js', 'rwadar-movil/lib/destacadas.js', 'rwadar-movil/lib/orden-plataformas.js',
  'rwadar-movil/lib/recien-anadidas.js', 'rwadar-movil/lib/ficha-editorial.js', 'rwadar-movil/lib/calculadora.js',
  'rwadar-movil/lib/datos.js', 'rwadar-movil/componentes/Ofertas.js', 'rwadar-movil/componentes/Radar.js',
  'rwadar-site/assets/rwadar-20260820.js', 'rwadar-site/assets/aprende-20261110.js',
];
/* Formas de sacar el día de un instante en UTC (o en la zona del dispositivo). Lo que SÍ se admite, porque no pregunta
   qué día es hoy:
   - comprobar que un texto es una fecha de calendario: new Date(x).toISOString().slice(0, 10) === texto (o !==);
   - sumar días a una fecha de calendario: new Date(Date.parse(f + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10);
   - el núcleo de dia-espana.js (entre sus marcas), que es quien hace la cuenta;
   - las excepciones de abajo, cada una con su porqué. */
const DIA_UTC = /\.toISOString\(\)\.slice\(0, ?10\)/;
const ADMITIDO = [/\.toISOString\(\)\.slice\(0, ?10\) ?[!=]==/, /86400000\)\.toISOString\(\)\.slice\(0, ?10\)/];
const EXCEPCIONES = {
  // fechaIso(): pasa a texto una fecha que viene en los DATOS del catálogo (verificada_el…), no el reloj. «Hoy» va por diaDeHoy().
  'rwadar-movil/lib/contrato-catalogo.js': ["  ? valor.toISOString().slice(0, 10) : String(valor || '');"],
  // diasHasta(): días que faltan para la apertura de una emisión antigua, con el día del navegador (fuera del catálogo).
  // La campana de avisos: escribe la fecha de un aviso para leerla, con el día del navegador.
  'rwadar-site/assets/rwadar-20260820.js': [],
};
const sinNucleo = (texto) => texto.replace(/\/\* dia-espana:nucleo:ini \*\/[\s\S]*?\/\* dia-espana:nucleo:fin \*\//g, '');

test('en la app y en la web, «hoy» para el catálogo sale de dia-espana.js y no de la fecha UTC ni de la del dispositivo', () => {
  for (const ruta of DECIDEN_HOY) {
    const texto = leer(ruta);
    // lib/datos.js no mira el reloj: el día le llega de lib/verificacion-local.js (revisionTemporalOferta).
    if (ruta !== 'rwadar-movil/lib/datos.js') assert.match(texto, /dia-espana|hoyEspana|diaEspanaMs/, `${ruta}: debe contar el día con lib/dia-espana.js`);
    const lineas = sinNucleo(texto).split('\n');
    lineas.forEach((linea, i) => {
      const donde = `${ruta}:${i + 1}: «${linea.trim().slice(0, 120)}»`;
      assert.doesNotMatch(linea, /new Date\(\)\.toISOString\(\)\.slice\(0, ?10\)/, `${donde}: eso es el día UTC; usa hoyEspana()`);
      assert.doesNotMatch(linea, /Date\.UTC\([^\n]*getUTC(?:FullYear|Month|Date)\(\)/, `${donde}: eso es el día UTC; usa diaEspanaMs()`);
      assert.doesNotMatch(linea, /setUTCHours\(\s*24|setHours\(\s*24/, `${donde}: la medianoche es la de España; usa msHastaCambioDeDia()`);
      assert.doesNotMatch(linea, /current_date/i, donde);
      if (DIA_UTC.test(linea) && !ADMITIDO.some((rx) => rx.test(linea)) && !(EXCEPCIONES[ruta] || []).includes(linea)) {
        assert.fail(`${donde}: saca el día en UTC. Si pregunta qué día es hoy, usa hoyEspana(); si no, añádelo a EXCEPCIONES con su porqué`);
      }
    });
  }
  // Las excepciones siguen existiendo tal cual (si la línea cambia, hay que volver a mirarla).
  for (const [ruta, lineas] of Object.entries(EXCEPCIONES)) for (const l of lineas) assert.ok(leer(ruta).split('\n').includes(l), `${ruta}: «${l.trim()}»`);
  // La medianoche de la web y de la app es la de España.
  assert.match(leer('rwadar-site/assets/rwadar-20260820.js'), /msHastaCambioDeDiaEspana\(\)/);
  assert.match(leer('rwadar-movil/componentes/Ofertas.js'), /msHastaCambioDeDia\(/);
  assert.match(leer('rwadar-movil/lib/catalogo-remoto.js'), /msHastaCambioDeDia\(/);
});

test('las herramientas que publican y sellan cuentan el día en España', () => {
  for (const [ruta, pide] of [
    ['rwadar-publicacion-segura.js', /diaEspanaMs\(instanteActual\)/],
    ['.claude/skills/investigacion-catalogo/sellar.cjs', /e\.actualizadoEl = hoyEspana\(\);/],
    ['rwadar-app/validar-importacion.mjs', /hoyEspana\(hoy\)/],
    ['rwadar-app/reloj-catalogo.cjs', /inicioDelDiaEspana\(sumarDias\(/],
    ['.github/vigilante.mjs', /medianocheEspana\(base \+ \(plazo \+ 1\) \* DIA\)/],
    ['rwadar-noticias.js', /function cargarNoticias\(hoy = hoyEspana\(\)\)/],
    ['.claude/skills/investigacion-catalogo/entrega/comprobar.mjs', /const hoyReal = \(\) => hoyEspana\(\);/],
  ]) {
    const texto = leer(ruta);
    assert.match(texto, pide, ruta);
    assert.doesNotMatch(sinNucleo(texto), /new Date\(\)\.toISOString\(\)\.slice\(0, ?10\)/, `${ruta}: eso es el día UTC`);
  }
  // El sello y la compuerta usan el mismo módulo, y va en la huella de lo aprobado.
  assert.match(leer('rwadar-publicacion-segura.js'), /'rwadar-movil\/lib\/dia-espana\.js',/);
});
