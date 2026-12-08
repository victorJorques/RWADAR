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
// Uso: node --test .github/relojes.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HORAS_AVISO, HORAS_DE_AYER } from '../rwadar-app/encolar-avisos.mjs';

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
    // Cada día empieza con lo de ese día (día de España); lo de ayer, solo a las 10 y a las 12.
    assert.match(sql, /v_hoy date := \(v_ahora at time zone 'Europe\/Madrid'\)::date/, `${ruta}: «hoy» debe ser el día de España`);
    const deAyer = sql.match(/if v_hora in \(([\d, ]+)\) then/);
    assert.ok(deAyer, `${ruta}: no encuentro las horas en que aún sale lo de ayer`);
    assert.deepEqual(deAyer[1].split(',').map(Number), [...HORAS_DE_AYER], `${ruta}: las horas de «lo de ayer» no son las de encolar-avisos.mjs`);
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
