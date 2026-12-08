#!/usr/bin/env node
/*
 * RWAdar · meter en la cola los avisos del día (Víctor, 07/12/2026: «que
 * dividas todo lo que salga en el día para que cada 2 horas salga una
 * notificación»).
 *
 *   node rwadar-app/encolar-avisos.mjs avisos.json            # encola
 *   node rwadar-app/encolar-avisos.mjs avisos.json --ensayo   # solo comprueba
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
 * uno cada 2 horas: a las 9, 11, 13, 15, 17, 19 y 21 h de España.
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

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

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
      return;
    }
  }
  throw new Error(`aviso ${i + 1}: la ejecución no acabó en 10 minutos`);
}

async function main() {
  const [archivo, ...resto] = process.argv.slice(2);
  if (!archivo) {
    console.error('Uso: node rwadar-app/encolar-avisos.mjs avisos.json [--ensayo]');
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
  if (avisos.length > 7) console.log(`Ojo: ${avisos.length} avisos; caben 7 al día (09-22 h, uno cada 2 h): el resto sale mañana.`);
  if (resto.includes('--ensayo')) {
    avisos.forEach((a, i) => console.log(`${i + 1}. ${a.titulo.trim()} → ${a.enlace.trim()}`));
    console.log(`Ensayo: ${avisos.length} aviso(s) correctos. No se ha lanzado nada.`);
    return;
  }
  for (const [i, a] of avisos.entries()) await encolarUno(a, i);
  console.log(`${avisos.length} aviso(s) en la cola. Salen uno cada 2 horas: a las 9, 11, 13, 15, 17, 19 y 21 h (España).`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
