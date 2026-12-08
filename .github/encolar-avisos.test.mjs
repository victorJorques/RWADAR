// Pruebas sin red de rwadar-app/encolar-avisos.mjs: comprueba los avisos con
// las mismas reglas que la base antes de lanzar nada.
// Uso: node --test .github/encolar-avisos.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { comprobarAviso, turnosPrevistos, turnoDelUltimo, enEspana, fraseTurno, HORAS_AVISO } from '../rwadar-app/encolar-avisos.mjs';

const bueno = { titulo: 'Hay un token de Tesla que no te hace dueño de nada. ¿Sabías cuál?', texto: 'Te lo contamos en la app.',
  enlace: 'https://rwadar.pages.dev/' };

test('acepta avisos con gancho que la base acepta', () => {
  assert.deepEqual(comprobarAviso(bueno), []);
  assert.deepEqual(comprobarAviso({ ...bueno, tipo: 'actualizacion', enlace: 'https://rwadar.pages.dev/plataformas/' }), []);
  assert.deepEqual(comprobarAviso({ ...bueno, texto: 'Bonos tokenizados, abonos y la organización: aprende en la Academy.' }), []);
});

test('rechaza lo que la base rechazaría', () => {
  for (const malo of [
    { ...bueno, titulo: 'Una gran oportunidad' }, { ...bueno, texto: 'Sube un 5 %' }, { ...bueno, texto: 'Gana dinero' },
    { ...bueno, texto: 'Un bono de entrada' }, { ...bueno, texto: 'Hasta 7 APY' }, { ...bueno, titulo: 'No te lo pierdas' },
    { ...bueno, texto: 'Plataforma autorizada' }, { ...bueno, texto: 'Últimas plazas' }, { ...bueno, titulo: 'No' },
    { ...bueno, titulo: 'x'.repeat(91) }, { ...bueno, texto: 'Dos\nlíneas' }, { ...bueno, enlace: 'https://evil.example/' },
    { ...bueno, enlace: 'https://rwadar.app/' }, { ...bueno, tipo: 'ofertas' }, null,
  ]) assert.notDeepEqual(comprobarAviso(malo), [], JSON.stringify(malo));
});

// El reloj de los avisos es el de España, no el de GitHub ni el de la máquina (UTC).
test('los turnos se calculan con la hora de España, en invierno y en verano', () => {
  // Invierno: 11:56 en España (10:56 UTC). Siguiente turno, las 12 h = 11:00 UTC.
  const invierno = turnosPrevistos('2026-12-08T10:56:00Z', 8).map((d) => d.toISOString());
  assert.deepEqual(invierno.slice(0, 6), ['2026-12-08T11:00:00.000Z', '2026-12-08T13:00:00.000Z', '2026-12-08T15:00:00.000Z',
    '2026-12-08T17:00:00.000Z', '2026-12-08T19:00:00.000Z', '2026-12-08T21:00:00.000Z']); // el último, a las 22 h
  assert.equal(invierno[6], '2026-12-09T09:00:00.000Z'); // las 10 h del día siguiente
  // Verano: las 10 h de España son las 08:00 UTC.
  assert.equal(turnosPrevistos('2027-07-01T00:00:00Z', 1)[0].toISOString(), '2027-07-01T08:00:00.000Z');
  // El día del cambio de hora (28/03/2027) siguen siendo 7 turnos, a las mismas horas de España.
  const cambio = turnosPrevistos('2027-03-27T21:30:00Z', 7);
  assert.deepEqual(cambio.map((d) => enEspana(d)), HORAS_AVISO.map((h) => `dom 28/03 a las ${h} h`));
  assert.deepEqual([...HORAS_AVISO], [10, 12, 14, 16, 18, 20, 22]);
  assert.equal(enEspana(new Date('2026-12-08T21:00:00Z')), 'mar 08/12 a las 22 h');
});

test('avisa si un aviso caducaría (48 h) antes de que le toque', () => {
  const ahora = '2026-12-08T13:30:00Z'; // 14:30 en España; quedan hoy 16, 18, 20 y 22
  assert.equal(turnoDelUltimo(ahora, 4).sale.toISOString(), '2026-12-08T21:00:00.000Z');
  assert.equal(turnoDelUltimo(ahora, 14).caduca, false); // 4 hoy + 7 mañana + 3 pasado: sale a las 14 h, a las 47 h 30 min
  assert.equal(turnoDelUltimo(ahora, 15).caduca, true); // le tocaría a las 16 h de pasado mañana: 49 h 30 min
  assert.match(fraseTurno(ahora, 16), /NO saldría/);
  assert.match(fraseTurno(ahora, 5), /mié 09\/12 a las 10 h \(hora de España\)/);
});
