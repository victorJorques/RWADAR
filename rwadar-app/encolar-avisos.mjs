#!/usr/bin/env node
/*
 * RWAdar · meter en la cola los avisos del día (Víctor, 07/12/2026: «que
 * dividas todo lo que salga en el día para que cada 2 horas salga una
 * notificación»).
 *
 *   node rwadar-app/encolar-avisos.mjs avisos.json            # encola
 *   node rwadar-app/encolar-avisos.mjs avisos.json --ensayo   # solo comprueba
 *   node rwadar-app/encolar-avisos.mjs avisos.json --ensayo --cola 2
 *                       # con 2 de hoy ya esperando, a qué hora de España saldría cada uno
 *
 * avisos.json es una lista, en el orden en que deben salir:
 *
 *   [{ "titulo": "…", "texto": "…", "enlace": "https://rwadar.pages.dev/…",
 *      "tipo": "novedad" }]           // tipo opcional: novedad (por omisión) o actualizacion
 *
 * Comprueba cada aviso con las mismas reglas que la base (longitudes, enlace
 * y palabras vetadas) ANTES de lanzar nada: si uno falla, no se encola
 * ninguno. Después lanza «Avisar novedad» con `accion: encolar` una vez por
 * aviso y espera a que cada ejecución acabe en verde antes de lanzar la
 * siguiente (GitHub solo guarda una ejecución en espera por grupo: lanzarlas
 * seguidas perdería avisos). El reloj de la base (migración 44) los publica
 * uno cada 2 horas: a las 10, 12, 14, 16, 18, 20 y 22 h de España.
 *
 * Cada día empieza con lo de ese día: no encola avisos que no vayan a salir
 * (más de los turnos que quedan hoy más los dos de mañana a las 10 y a las 12).
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const REPO = 'victorJorques/RWADAR';
const FLUJO = 'avisar-novedad.yml';
const ENLACE = /^https:\/\/rwadar\.pages\.dev(\/[A-Za-z0-9._~%-]+)*\/?([?#][A-Za-z0-9._~%=&-]*)?$/;
// Igual que la restricción anuncio_sin_palabras_vetadas (db/30_avisos_registrados.sql).
// \m y \M de Postgres (principio y fin de palabra) como límites con letras españolas.
const L = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9_';
const VETADAS = new RegExp(
  `(oportunidad|rentabilidad|garantiz|%|rendimiento|(?<![${L}])apy(?![${L}])|(?<![${L}])apr(?![${L}])|sin\\s+riesgo|exclusiv|`
  + `[uúÚ]ltimas\\s+plazas|no\\s+te\\s+lo\\s+pierdas|(?<![${L}])gana|regalo|(?<![${L}])bono(?![${L}])|descuento|autorizad)`, 'iu');

export function comprobarAviso(a, i = 0) {
  const fallos = [];
  const n = `aviso ${i + 1}`;
  if (!a || typeof a !== 'object') return [`${n}: no es un objeto`];
  const tipo = a.tipo ?? 'novedad';
  const titulo = typeof a.titulo === 'string' ? a.titulo.trim() : '';
  const texto = typeof a.texto === 'string' ? a.texto.trim() : '';
  const enlace = typeof a.enlace === 'string' ? a.enlace.trim() : '';
  if (!['novedad', 'actualizacion'].includes(tipo)) fallos.push(`${n}: tipo «${tipo}» no válido`);
  if ([...titulo].length < 3 || [...titulo].length > 90) fallos.push(`${n}: el título debe tener 3-90 caracteres`);
  if ([...texto].length < 3 || [...texto].length > 400) fallos.push(`${n}: el texto debe tener 3-400 caracteres`);
  if (/[\u0000-\u001f\u007f]/.test(titulo + texto)) fallos.push(`${n}: sin saltos de línea ni caracteres de control`);
  const vetada = `${titulo} ${texto}`.match(VETADAS);
  if (vetada) fallos.push(`${n}: palabra vetada «${vetada[0]}»`);
  if (enlace.length > 200 || !ENLACE.test(enlace)) fallos.push(`${n}: el enlace debe ser de https://rwadar.pages.dev`);
  return fallos;
}

/* ---- El reloj: siempre la hora de España (Europe/Madrid), como el de la base ----
 * Víctor, 08/12/2026: «que el reloj de GitHub y todos los sitios cuadre con el
 * mío». GitHub y esta máquina van en UTC; la base decide con la hora de
 * España (migración 44). Aquí se calcula igual, para decir de antemano a qué
 * hora sale cada aviso y no encolar ninguno que no vaya a salir.
 *
 * Cada día empieza con lo de ese día (Víctor, 08/12/2026: «si los de ayer se
 * pasaron, pues ya están pasados… empieza a partir de hoy»): un aviso sale en
 * los turnos que quedan HOY; lo que no quepa solo puede salir mañana a las 10
 * y a las 12, y solo si para entonces no hay avisos nuevos esperando. Lo
 * demás no saldría nunca: no se encola. */
export const HORAS_AVISO = Object.freeze([10, 12, 14, 16, 18, 20, 22]);
export const HORAS_DE_AYER = Object.freeze([10, 12]);
const PARTES_ES = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23',
  weekday: 'short', year: 'numeric', day: '2-digit', month: '2-digit', hour: '2-digit' });
const DIAS = { Mon: 'lun', Tue: 'mar', Wed: 'mié', Thu: 'jue', Fri: 'vie', Sat: 'sáb', Sun: 'dom' };
const partesEspana = (instante) => Object.fromEntries(PARTES_ES.formatToParts(new Date(instante)).map((x) => [x.type, x.value]));
export const horaEspana = (instante) => Number(partesEspana(instante).hour);
export function diaEspana(instante) {
  const x = partesEspana(instante);
  return `${x.year}-${x.month}-${x.day}`;
}
export function enEspana(instante) {
  const x = partesEspana(instante);
  return `${DIAS[x.weekday]} ${x.day}/${x.month} a las ${Number(x.hour)} h`;
}
// Los próximos `cuantos` turnos después de `ahora`. España va siempre a horas
// enteras de UTC, así que basta mirar cada hora en punto; vale en invierno,
// en verano y el día del cambio de hora.
export function turnosPrevistos(ahora, cuantos) {
  const turnos = [];
  let t = Math.floor(new Date(ahora).getTime() / 3600000) * 3600000;
  while (turnos.length < cuantos) {
    t += 3600000;
    if (HORAS_AVISO.includes(horaEspana(new Date(t)))) turnos.push(new Date(t));
  }
  return turnos;
}
// Los turnos que quedan hoy (día de España) y los dos de mañana por la mañana
// en los que aún puede salir lo que no cupo hoy.
export function turnosDeHoy(ahora) {
  const hoy = diaEspana(ahora);
  return turnosPrevistos(ahora, HORAS_AVISO.length).filter((t) => diaEspana(t) === hoy);
}
export function turnosDeManana(ahora) {
  const hoy = diaEspana(ahora);
  const proximos = turnosPrevistos(ahora, HORAS_AVISO.length * 2).filter((t) => diaEspana(t) !== hoy);
  const manana = diaEspana(proximos[0]);
  return proximos.filter((t) => diaEspana(t) === manana && HORAS_DE_AYER.includes(horaEspana(t)));
}
// El aviso que ocupa el `puesto` (1 = el primero) entre los de hoy que esperan:
// cuándo sale. `sale: null` = no saldría (ni hoy ni mañana por la mañana).
export function turnoDe(ahora, puesto) {
  const hoy = turnosDeHoy(ahora);
  if (puesto <= hoy.length) return { sale: hoy[puesto - 1], cuando: 'hoy' };
  const manana = turnosDeManana(ahora);
  const resto = puesto - hoy.length;
  return resto <= manana.length ? { sale: manana[resto - 1], cuando: 'manana' } : { sale: null, cuando: null };
}
export function fraseTurno(ahora, puesto) {
  const { sale, cuando } = turnoDe(ahora, puesto);
  if (!sale) return `OJO: es el ${puesto}.º de hoy y ya no quedan turnos (hoy quedan ${turnosDeHoy(ahora).length} y mañana solo las 10 y las 12 h): NO saldría.`;
  return cuando === 'hoy'
    ? `le toca el ${enEspana(sale)} (hora de España), si no se salta ningún turno`
    : `no cabe hoy: saldría el ${enEspana(sale)} (hora de España), solo si para entonces no hay avisos nuevos esperando`;
}

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// La base dice cuántos avisos de hoy esperan, este incluido («Anuncio N en la
// cola (M por salir)»): es su puesto. Si el registro no se puede leer, el
// aviso ya está encolado igual.
function porSalirSegunElRegistro(idEjecucion) {
  try {
    const trabajo = JSON.parse(gh(['api', `repos/${REPO}/actions/runs/${idEjecucion}/jobs`])).jobs[0].id;
    const m = gh(['api', `repos/${REPO}/actions/jobs/${trabajo}/logs`]).match(/en la cola \((\d+) por salir\)/);
    return m ? Number(m[1]) : null;
  } catch { return null; }
}

async function encolarUno(a, i) {
  const desde = Date.now() - 5000;
  gh(['api', '-X', 'POST', `repos/${REPO}/actions/workflows/${FLUJO}/dispatches`, '-f', 'ref=main',
    '-f', 'inputs[accion]=encolar', '-f', `inputs[tipo]=${a.tipo ?? 'novedad'}`,
    '-f', `inputs[titulo]=${a.titulo.trim()}`, '-f', `inputs[texto]=${a.texto.trim()}`,
    '-f', `inputs[enlace]=${a.enlace.trim()}`, '-f', 'inputs[confirmacion]=ENVIAR']);
  let id = null;
  for (let intento = 0; intento < 120; intento++) {
    await esperar(5000);
    const runs = JSON.parse(gh(['api', `repos/${REPO}/actions/workflows/${FLUJO}/runs?event=workflow_dispatch&per_page=5`])).workflow_runs;
    const run = id ? runs.find((r) => r.id === id)
      : runs.filter((r) => Date.parse(r.created_at) >= desde).sort((x, y) => x.id - y.id)[0];
    if (!run) continue;
    id = run.id;
    if (run.status === 'completed') {
      if (run.conclusion !== 'success') throw new Error(`aviso ${i + 1}: la ejecución ${run.html_url} acabó en ${run.conclusion}`);
      console.log(`aviso ${i + 1} en la cola: ${run.html_url}`);
      const porSalir = porSalirSegunElRegistro(run.id);
      if (porSalir) console.log(`  ${porSalir} de hoy por salir; ${fraseTurno(new Date(), porSalir)}`);
      return porSalir;
    }
  }
  throw new Error(`aviso ${i + 1}: la ejecución no acabó en 10 minutos`);
}

async function main() {
  const [archivo, ...resto] = process.argv.slice(2);
  if (!archivo) {
    console.error('Uso: node rwadar-app/encolar-avisos.mjs avisos.json [--ensayo] [--cola N]');
    process.exit(2);
  }
  const avisos = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  if (!Array.isArray(avisos) || avisos.length === 0) throw new Error('avisos.json debe ser una lista con al menos un aviso');
  const fallos = avisos.flatMap(comprobarAviso);
  if (fallos.length) {
    console.error(fallos.join('\n'));
    console.error('No se ha encolado nada.');
    process.exit(1);
  }
  // --cola N: cuántos avisos de hoy esperan ya (lo dice el último «Avisar
  // novedad» o «verificar-44»). Sin él se cuenta con que no hay ninguno.
  const iCola = resto.indexOf('--cola');
  const yaEnCola = iCola >= 0 ? Number(resto[iCola + 1]) : 0;
  if (iCola >= 0 && !(Number.isInteger(yaEnCola) && yaEnCola >= 0)) throw new Error('--cola necesita un número (cuántos avisos de hoy esperan ya)');
  const ensayo = resto.includes('--ensayo');
  const ahora = new Date();
  console.log(`Ahora en España: ${enEspana(ahora)}. Turnos que quedan hoy: ${turnosDeHoy(ahora).length}${iCola >= 0 ? `; ya esperan ${yaEnCola}` : ' (contando con que no espera ninguno de hoy)'}.`);
  avisos.forEach((a, i) => console.log(`${i + 1}. ${a.titulo.trim()}\n   ${fraseTurno(ahora, yaEnCola + i + 1)}`));
  const sinTurno = avisos.filter((_, i) => !turnoDe(ahora, yaEnCola + i + 1).sale).length;
  if (ensayo) {
    console.log(`Ensayo: ${avisos.length} aviso(s) correctos${sinTurno ? `, pero ${sinTurno} no saldría(n): quítalos o déjalos para mañana` : ''}. No se ha lanzado nada.`);
    return;
  }
  if (sinTurno) {
    throw new Error(`${sinTurno} aviso(s) no saldrían: cada día empieza con lo de ese día. No se ha encolado nada: deja los ${avisos.length - sinTurno} mejores y guarda el resto para mañana.`);
  }
  let hechos = 0;
  let puesto = null;
  for (const [i, a] of avisos.entries()) {
    // La cola real puede ir más llena de lo previsto: si el siguiente ya no saldría, se para aquí.
    if (puesto && !turnoDe(new Date(), puesto + 1).sale) break;
    puesto = await encolarUno(a, i);
    hechos += 1;
  }
  console.log(`${hechos} aviso(s) en la cola. Salen uno cada 2 horas: a las 10, 12, 14, 16, 18, 20 y 22 h (España).`);
  if (hechos < avisos.length) {
    console.error(`OJO: ${avisos.length - hechos} aviso(s) NO se han encolado porque ya no quedaban turnos (la cola de hoy iba más llena):`);
    avisos.slice(hechos).forEach((a) => console.error(`  · ${a.titulo.trim()}`));
    process.exitCode = 3;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
