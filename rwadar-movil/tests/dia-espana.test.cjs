'use strict';

/* «Hoy» es el día de España (Europe/Madrid) en la base, la web y la app
   (orden de Víctor del 08/12/2026). lib/dia-espana.js es el único ayudante;
   aquí se comprueba contra Intl (que Node sí trae entero) hora a hora de 2026
   a 2030, en los cambios de hora minuto a minuto, y que las copias del núcleo
   que viven en los archivos servidos en la web son idénticas a la canónica. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.resolve(__dirname, '..');
const dia = require('../lib/dia-espana.js');
const tokenizacion = require('../lib/tokenizacion.js');

const HORA = 3600000, DIA = 86400000, MIN = 60000;
const formato = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });
const formatoHora = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const diaIntl = ms => formato.format(new Date(ms));
const DESDE = Date.UTC(2026, 0, 1), HASTA = Date.UTC(2031, 0, 1);

// Los cambios de hora de 2026 a 2030 (último domingo de marzo y de octubre, 01:00 UTC).
const CAMBIOS = [
  ['2026-03-29', '2026-10-25'], ['2027-03-28', '2027-10-31'], ['2028-03-26', '2028-10-29'],
  ['2029-03-25', '2029-10-28'], ['2030-03-31', '2030-10-27'],
];

test('hoyEspana da el día de Europe/Madrid en cada hora de 2026 a 2030', () => {
  let vistas = 0, distintasDeUTC = 0;
  for (let ms = DESDE; ms < HASTA; ms += HORA) {
    const esperado = diaIntl(ms);
    if (dia.hoyEspana(ms) !== esperado) assert.fail(`${new Date(ms).toISOString()}: ${dia.hoyEspana(ms)} y debería ser ${esperado}`);
    if (esperado !== new Date(ms).toISOString().slice(0, 10)) distintasDeUTC++;
    vistas++;
  }
  assert.equal(vistas, (HASTA - DESDE) / HORA);
  // Una hora al día en invierno y dos en verano España ya va un día por delante de UTC.
  assert.ok(distintasDeUTC > 5 * 365 && distintasDeUTC < 5 * 366 * 2, `horas con día distinto al de UTC: ${distintasDeUTC}`);
});

test('en los días de cambio de hora, minuto a minuto, coincide con Intl', () => {
  for (const fecha of CAMBIOS.flat()) {
    const base = Date.parse(fecha + 'T00:00:00Z') - DIA;
    for (let ms = base; ms < base + 3 * DIA; ms += MIN) {
      if (dia.hoyEspana(ms) !== diaIntl(ms)) assert.fail(`${new Date(ms).toISOString()}: ${dia.hoyEspana(ms)} ≠ ${diaIntl(ms)}`);
    }
  }
});

test('el día cambia a las 00:00 de España: 23:00 UTC en invierno y 22:00 UTC en verano', () => {
  // Invierno: «válida hasta el 10/12 incluido» se acaba a las 00:00 de España del 11/12.
  assert.equal(dia.hoyEspana('2026-12-10T22:59:59.999Z'), '2026-12-10');
  assert.equal(dia.hoyEspana('2026-12-10T23:00:00.000Z'), '2026-12-11');
  assert.equal(dia.hoyEspana('2026-12-10T23:59:59.999Z'), '2026-12-11', 'entre las 00:00 y la 01:00 de España ya es el día siguiente (antes, no)');
  // Verano.
  assert.equal(dia.hoyEspana('2026-07-10T21:59:59.999Z'), '2026-07-10');
  assert.equal(dia.hoyEspana('2026-07-10T22:00:00.000Z'), '2026-07-11');
  // Día del cambio a verano (29/03/2026, de 23 horas) y a invierno (25/10/2026, de 25).
  assert.equal(dia.hoyEspana('2026-03-28T22:59:59Z'), '2026-03-28');
  assert.equal(dia.hoyEspana('2026-03-28T23:00:00Z'), '2026-03-29');
  assert.equal(dia.hoyEspana('2026-03-29T21:59:59Z'), '2026-03-29');
  assert.equal(dia.hoyEspana('2026-03-29T22:00:00Z'), '2026-03-30');
  assert.equal(dia.hoyEspana('2026-10-24T21:59:59Z'), '2026-10-24');
  assert.equal(dia.hoyEspana('2026-10-24T22:00:00Z'), '2026-10-25');
  assert.equal(dia.hoyEspana('2026-10-25T22:59:59Z'), '2026-10-25');
  assert.equal(dia.hoyEspana('2026-10-25T23:00:00Z'), '2026-10-26');
});

test('hoyEspana admite fecha, milisegundos y texto; sin nada es ahora; lo inválido da null', () => {
  const ms = Date.parse('2026-12-10T23:30:00Z');
  assert.equal(dia.hoyEspana(new Date(ms)), '2026-12-11');
  assert.equal(dia.hoyEspana(ms), '2026-12-11');
  assert.equal(dia.hoyEspana('2026-12-10T23:30:00Z'), '2026-12-11');
  // Una fecha creada en otro contexto (como las pruebas con vm) también vale.
  assert.equal(dia.hoyEspana(vm.runInNewContext('new Date(' + ms + ')')), '2026-12-11');
  assert.equal(dia.hoyEspana(), diaIntl(Date.now()));
  assert.equal(dia.hoyEspana(undefined), diaIntl(Date.now()));
  assert.equal(dia.hoyEspana(null), diaIntl(Date.now()));
  for (const malo of [new Date(NaN), NaN, 'no es fecha', {}, Infinity, 8.64e15]) assert.equal(dia.hoyEspana(malo), null);
  assert.equal(dia.diaEspanaMs(ms), Date.parse('2026-12-11T00:00:00Z'));
  assert.ok(Number.isNaN(dia.diaEspanaMs('no es fecha')));
});

test('inicioDelDiaEspana: las 00:00 de España de cada día de 2026 a 2030', () => {
  let dias = 0;
  for (let utc = DESDE; utc < HASTA; utc += DIA) {
    const fecha = new Date(utc).toISOString().slice(0, 10);
    const inicio = dia.inicioDelDiaEspana(fecha).getTime();
    assert.equal(diaIntl(inicio), fecha, `${fecha}: empieza en su día`);
    assert.equal(formatoHora.format(new Date(inicio)), '00:00', `${fecha}: a las 00:00 de España`);
    assert.equal(diaIntl(inicio - 1), new Date(utc - DIA).toISOString().slice(0, 10), `${fecha}: un milisegundo antes es la víspera`);
    assert.equal(dia.hoyEspana(inicio), fecha);
    dias++;
  }
  assert.equal(dias, 1826);
  assert.equal(dia.inicioDelDiaEspana('2026-12-11').toISOString(), '2026-12-10T23:00:00.000Z');
  assert.equal(dia.inicioDelDiaEspana('2026-07-11').toISOString(), '2026-07-10T22:00:00.000Z');
  assert.equal(dia.inicioDelDiaEspana('2026-03-29').toISOString(), '2026-03-28T23:00:00.000Z', 'el día del cambio a verano empieza aún en invierno');
  assert.equal(dia.inicioDelDiaEspana('2026-03-30').toISOString(), '2026-03-29T22:00:00.000Z');
  assert.equal(dia.inicioDelDiaEspana('2026-10-25').toISOString(), '2026-10-24T22:00:00.000Z', 'el día del cambio a invierno empieza aún en verano');
  assert.equal(dia.inicioDelDiaEspana('2026-10-26').toISOString(), '2026-10-25T23:00:00.000Z');
  for (const malo of ['2026-02-30', '2026-13-01', 'hoy', '', null, undefined, 20261211]) {
    assert.ok(Number.isNaN(dia.inicioDelDiaEspana(malo).getTime()), `«${malo}» no es una fecha`);
  }
});

test('msHastaCambioDeDia: hasta la próxima medianoche de España, con días de 23, 24 y 25 horas', () => {
  assert.equal(dia.msHastaCambioDeDia('2026-12-10T22:59:59.000Z'), 1000);
  assert.equal(dia.msHastaCambioDeDia('2026-12-10T23:00:00.000Z'), 24 * HORA, 'justo a medianoche falta un día entero');
  assert.equal(dia.msHastaCambioDeDia('2026-07-10T21:00:00.000Z'), HORA);
  // 29/03/2026 tiene 23 horas y 25/10/2026, 25.
  assert.equal(dia.msHastaCambioDeDia(dia.inicioDelDiaEspana('2026-03-29')), 23 * HORA);
  assert.equal(dia.msHastaCambioDeDia(dia.inicioDelDiaEspana('2026-10-25')), 25 * HORA);
  assert.equal(dia.msHastaCambioDeDia(dia.inicioDelDiaEspana('2026-03-28')), 24 * HORA);
  // En cualquier hora de cinco años: mayor que 0, como mucho 25 h, y llega justo al cambio de día.
  const largos = new Map();
  for (let ms = DESDE; ms < HASTA; ms += HORA) {
    const falta = dia.msHastaCambioDeDia(ms);
    if (!(falta > 0 && falta <= 25 * HORA)) assert.fail(`${new Date(ms).toISOString()}: faltan ${falta} ms`);
    if (dia.hoyEspana(ms + falta) === dia.hoyEspana(ms) || dia.hoyEspana(ms + falta - 1) !== dia.hoyEspana(ms)) {
      assert.fail(`${new Date(ms).toISOString()}: ${falta} ms no llevan justo al cambio de día`);
    }
    if (falta > 24 * HORA) largos.set(dia.hoyEspana(ms), true);
  }
  assert.deepEqual([...largos.keys()], CAMBIOS.map(c => c[1]), 'solo el día del cambio a invierno pasa de 24 h');
  assert.ok(Number.isNaN(dia.msHastaCambioDeDia('no es fecha')));
  const ahora = Date.now();
  assert.ok(Math.abs(dia.msHastaCambioDeDia() - dia.msHastaCambioDeDia(ahora)) < 2000);
});

test('sumarDias cuenta días de calendario', () => {
  assert.equal(dia.sumarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(dia.sumarDias('2026-03-29', 1), '2026-03-30');
  assert.equal(dia.sumarDias('2028-03-01', -1), '2028-02-29');
  assert.equal(dia.sumarDias('2026-02-30', 1), null);
  assert.equal(dia.sumarDias('2026-02-01', 1.5), null);
});

test('la regla es la misma que horaEspana de tokenizacion.js (que se sirve entera en la web y no puede hacer require)', () => {
  for (let ms = DESDE; ms < HASTA; ms += HORA) {
    if (tokenizacion.horaEspana(ms).fecha !== dia.hoyEspana(ms)) assert.fail(`${new Date(ms).toISOString()}: horaEspana y hoyEspana no coinciden`);
  }
  for (const fecha of CAMBIOS.flat()) {
    const base = Date.parse(fecha + 'T00:00:00Z') - DIA;
    for (let ms = base; ms < base + 3 * DIA; ms += MIN) {
      if (tokenizacion.horaEspana(ms).fecha !== dia.hoyEspana(ms)) assert.fail(`${new Date(ms).toISOString()}: horaEspana y hoyEspana no coinciden`);
    }
  }
});

/* ---- Las copias del núcleo en los archivos que se sirven enteros en la web ---- */
test('no depende de la zona horaria del dispositivo: da lo mismo con el teléfono en Los Ángeles, en Kiritimati o en UTC', () => {
  const { spawnSync } = require('node:child_process');
  const guion = `const d = require(${JSON.stringify(path.join(RAIZ, 'lib', 'dia-espana.js'))});
    console.log(JSON.stringify(['2026-12-10T22:59:59Z', '2026-12-10T23:00:00Z', '2026-07-10T21:59:59Z', '2026-07-10T22:00:00Z',
      '2026-03-29T00:59:59Z', '2026-03-29T01:00:00Z', '2026-10-25T00:59:59Z', '2026-10-25T01:00:00Z']
      .map(i => [d.hoyEspana(i), d.inicioDelDiaEspana(d.hoyEspana(i)).toISOString(), d.msHastaCambioDeDia(i)])));`;
  const salidas = ['America/Los_Angeles', 'Pacific/Kiritimati', 'UTC', 'Europe/Madrid', 'Asia/Kolkata'].map((TZ) => {
    const r = spawnSync(process.execPath, ['-e', guion], { env: { ...process.env, TZ }, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  });
  assert.equal(new Set(salidas).size, 1, 'el mismo resultado en todas las zonas');
  assert.deepEqual(JSON.parse(salidas[0]).map(x => x[0]),
    ['2026-12-10', '2026-12-11', '2026-07-10', '2026-07-11', '2026-03-29', '2026-03-29', '2026-10-25', '2026-10-25']);
});

const NUCLEO = /\/\* dia-espana:nucleo:ini \*\/\n([\s\S]*?)\n[ \t]*\/\* dia-espana:nucleo:fin \*\//g;
const nucleos = ruta => [...fs.readFileSync(path.join(RAIZ, ruta), 'utf8').matchAll(NUCLEO)]
  .map(m => m[1].split('\n').map(l => l.trim()).join('\n'));
const COPIAS = [
  'lib/ficha-editorial.js',
  'lib/calculadora.js',
  '../rwadar-site/assets/rwadar-20260820.js',
  '../rwadar-site/assets/aprende-20261110.js',
  // Generadas a partir de las de arriba (sus --comprobar las vigilan también).
  '../rwadar-site/assets/ficha-editorial-20261022.js',
  '../rwadar-site/assets/calculadora-modelo-20261111.js',
  // El vigilante se descarga solo en su flujo (sparse-checkout): lleva su copia.
  '../.github/vigilante.mjs',
];

test('el núcleo copiado en la web y en los módulos compartidos es idéntico al de lib/dia-espana.js', () => {
  const canon = nucleos('lib/dia-espana.js');
  assert.equal(canon.length, 1, 'lib/dia-espana.js tiene un solo núcleo marcado');
  assert.match(canon[0], /function hoyEspana\(ahora\)/);
  for (const ruta of COPIAS) {
    const copias = nucleos(ruta);
    assert.equal(copias.length, 1, `${ruta}: una copia del núcleo, entre sus dos marcas`);
    assert.equal(copias[0], canon[0], `${ruta}: la copia no es la de lib/dia-espana.js (cópiala tal cual)`);
  }
});

test('cada copia, ejecutada por separado, da el mismo día que Intl en cada hora de 2026 a 2030', () => {
  for (const ruta of ['lib/dia-espana.js', ...COPIAS]) {
    const hoyCopia = vm.runInNewContext(nucleos(ruta)[0] + '\nhoyEspana;');
    for (let ms = DESDE; ms < HASTA; ms += HORA) {
      if (hoyCopia(ms) !== diaIntl(ms)) assert.fail(`${ruta}: ${new Date(ms).toISOString()} da ${hoyCopia(ms)} y es ${diaIntl(ms)}`);
    }
    assert.equal(hoyCopia(new Date(NaN)), null, ruta);
  }
});
