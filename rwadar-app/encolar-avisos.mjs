#!/usr/bin/env node
/*
 * RWAdar · meter en la cola los avisos del día (Víctor, 07/12/2026: «que
 * dividas todo lo que salga en el día para que cada 2 horas salga una
 * notificación»).
 *
 *   node rwadar-app/encolar-avisos.mjs avisos.json            # encola
 *   node rwadar-app/encolar-avisos.mjs avisos.json --ensayo   # solo comprueba
 *   node rwadar-app/encolar-avisos.mjs avisos.json --ensayo --cola 10
 *                       # con 10 ya por salir, a qué hora de España saldría cada uno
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
 * hora sale cada aviso y avisar si alguno caducaría (48 h) antes de salir. */
export const HORAS_AVISO = Object.freeze([10, 12, 14, 16, 18, 20, 22]);
export const CADUCA_HORAS = 48;
const PARTES_ES = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hourCycle: 'h23',
  weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit' });
const DIAS = { Mon: 'lun', Tue: 'mar', Wed: 'mié', Thu: 'jue', Fri: 'vie', Sat: 'sáb', Sun: 'dom' };
const partesEspana = (instante) => Object.fromEntries(PARTES_ES.formatToParts(instante).map((x) => [x.type, x.value]));
export const horaEspana = (instante) => Number(partesEspana(instante).hour);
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
// Con `porSalir` avisos en la cola (este incluido), cuándo sale el último y si
// para entonces habría caducado.
export function turnoDelUltimo(ahora, porSalir) {
  const sale = turnosPrevistos(ahora, porSalir).at(-1);
  return { sale, caduca: sale.getTime() - new Date(ahora).getTime() > CADUCA_HORAS * 3600000 };
}
export function fraseTurno(ahora, porSalir) {
  const { sale, caduca } = turnoDelUltimo(ahora, porSalir);
  return caduca
    ? `OJO: con ${porSalir} por salir le tocaría el ${enEspana(sale)} (hora de España), más de ${CADUCA_HORAS} h después: NO saldría.`
    : `le toca el ${enEspana(sale)} (hora de España), si no se salta ningún turno`;
}

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// La base dice cuántos quedan por salir («Anuncio N en la cola (M por salir)»).
// Si el registro no se puede leer, el aviso ya está encolado igual.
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
      if (porSalir) console.log(`  ${porSalir} por salir; ${fraseTurno(new Date(), porSalir)}`);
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
  if (avisos.length > 7) console.log(`Ojo: ${avisos.length} avisos; caben 7 al día (de 10 a 22 h, uno cada 2 h): el resto sale mañana.`);
  // --cola N: cuántos avisos hay ya por salir (lo dice el último «Avisar
  // novedad»). Con eso se ve a qué hora de España saldría cada uno.
  const iCola = resto.indexOf('--cola');
  const yaEnCola = iCola >= 0 ? Number(resto[iCola + 1]) : null;
  if (iCola >= 0 && !(Number.isInteger(yaEnCola) && yaEnCola >= 0)) throw new Error('--cola necesita un número (cuántos hay ya por salir)');
  const ahora = new Date();
  if (yaEnCola != null) {
    avisos.forEach((a, i) => console.log(`${i + 1}. ${a.titulo.trim()}\n   ${fraseTurno(ahora, yaEnCola + i + 1)}`));
    if (turnoDelUltimo(ahora, yaEnCola + avisos.length).caduca && !resto.includes('--ensayo')) {
      throw new Error(`Alguno caducaría (${CADUCA_HORAS} h) antes de salir. No se ha encolado nada: quita avisos o espera a que la cola baje.`);
    }
  }
  if (resto.includes('--ensayo')) {
    if (yaEnCola == null) avisos.forEach((a, i) => console.log(`${i + 1}. ${a.titulo.trim()} → ${a.enlace.trim()}`));
    console.log(`Ensayo: ${avisos.length} aviso(s) correctos. No se ha lanzado nada.`);
    return;
  }
  let ultimo = null;
  for (const [i, a] of avisos.entries()) ultimo = await encolarUno(a, i);
  console.log(`${avisos.length} aviso(s) en la cola. Salen uno cada 2 horas: a las 10, 12, 14, 16, 18, 20 y 22 h (España).`);
  if (ultimo && turnoDelUltimo(new Date(), ultimo).caduca) {
    console.error(`OJO: hay ${ultimo} por salir y el último no llegaría a tiempo (caduca a las ${CADUCA_HORAS} h). Díselo a Víctor.`);
    process.exitCode = 3;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
