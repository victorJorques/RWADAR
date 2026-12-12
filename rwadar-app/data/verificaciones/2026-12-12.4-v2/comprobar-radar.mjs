// Entrega «2026-12-12.4» (el comprobador de la 2026-12-12) · comprueba, con las mismas reglas que actualizar-catalogo.mjs,
// que cada una de las fuentes del radar capturadas HOY (12/12/2026, por la tarde) sigue diciendo lo que respalda
// (data/comprobaciones-fuentes.json). Solo lee archivos locales: la captura (node rwadar-app/capturar-fuentes.mjs
// 2026-12-12.2 capturas-tarde.json) y las copias de fuentes/. Parte del radar de la 2026-12-12.3 publicada.
//
// Uso: node rwadar-app/data/verificaciones/2026-12-12.4-v2/comprobar-radar.mjs capturas-tarde.json
// Escribe radar-contraste-2026-12-12.json en esta carpeta. Código 0 si todas cumplen; 2 si alguna falla (no se monta el
// lote hasta leerla a mano y apuntarla en cambios-radar.json).
//
// Más estricto que el del 06/12: una lectura a mano (cambios-radar.json, «verificacionesManuales») solo vale si su copia
// está en fuentes/ con el SHA-256 apuntado, es de hoy, respondió 200 y contiene cada literal que se cita.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(DIR, '../../..');
const FECHA = '2026-12-12';
const capturas = process.argv[2];
if (!capturas) throw new Error('Uso: comprobar-radar.mjs capturas.json');
const CAP = JSON.parse(fs.readFileSync(capturas, 'utf8'));
const COMPROBACIONES = JSON.parse(fs.readFileSync(path.join(APP, 'data', 'comprobaciones-fuentes.json'), 'utf8')).fuentes;
const radar = JSON.parse(fs.readFileSync(path.join(APP, 'data', 'verificaciones', '2026-12-12.3-v2', 'radar-canonico-26.json'), 'utf8'));
// Cambios de fuente comprobados a mano hoy (cambios-radar.json): se contrasta la página nueva.
const CAMBIOS = JSON.parse(fs.readFileSync(path.join(DIR, 'cambios-radar.json'), 'utf8'));
for (const f of radar.fuentes) {
  const c = CAMBIOS.fuentes[f.id];
  if (!c) continue;
  if (f.url !== c.antes.url) throw new Error(`${f.id}: la fuente de partida no es ${c.antes.url}`);
  f.url = c.url;
}

// Fuentes sustituidas hoy (cambios-radar.json, «sustituciones»): la página de antes ya no existe y se usa otra página
// primaria de la misma entidad, leída hoy; se contrasta su copia de hoy con sus propias comprobaciones.
const sha = archivo => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, archivo))).digest('hex');
const SUST = new Map();
for (const [id, s] of Object.entries(CAMBIOS.sustituciones || {})) {
  const i = radar.fuentes.findIndex(f => f.id === id);
  if (i < 0) throw new Error(`${id}: sustitución de una fuente que no está en el radar`);
  if (JSON.stringify(COMPROBACIONES[s.nueva.id]) !== JSON.stringify(s.comprobaciones)) throw new Error(`${s.nueva.id}: sus comprobaciones no son las de comprobaciones-fuentes.json`);
  if (radar.fuentes[i].url !== s.antes.url) throw new Error(`${id}: la fuente de partida no es ${s.antes.url}`);
  if (sha(s.lectura.archivo) !== s.lectura.sha256 || !s.lectura.horaUtc.startsWith(FECHA) || s.lectura.http !== 200)
    throw new Error(`${s.nueva.id}: la copia de la fuente nueva no es la lectura de hoy apuntada`);
  radar.fuentes[i] = { ...radar.fuentes[i], ...s.nueva };
  SUST.set(s.nueva.id, s);
}
// Fuentes que se añaden hoy (cambios-radar.json, «fuentesNuevas»): una página a la que ahora remite otra fuente del radar;
// se contrasta su copia de hoy con sus propias comprobaciones.
for (const n of CAMBIOS.fuentesNuevas || []) {
  if (radar.fuentes.some(f => f.id === n.fuente.id)) throw new Error(`${n.fuente.id}: ya estaba en el radar`);
  if (sha(n.lectura.archivo) !== n.lectura.sha256 || !n.lectura.horaUtc.startsWith(FECHA) || n.lectura.http !== 200)
    throw new Error(`${n.fuente.id}: la copia de la fuente nueva no es la lectura de hoy apuntada`);
  if (JSON.stringify(COMPROBACIONES[n.fuente.id]) !== JSON.stringify(n.comprobaciones)) throw new Error(`${n.fuente.id}: sus comprobaciones no son las de comprobaciones-fuentes.json`);
  radar.fuentes.push({ ...n.fuente, primaria: true });
  SUST.set(n.fuente.id, n);
}
for (const id of Object.keys(CAMBIOS.retiradas || {})) {
  const i = radar.fuentes.findIndex(f => f.id === id);
  if (i < 0) throw new Error(`${id}: retirada de una fuente que no está en el radar`);
  radar.fuentes.splice(i, 1);
}
const BLOQUEO = /^(Un momento|Just a moment|Attention Required|Access denied)/i;
const captura = url => CAP[url] || CAP[url.replace(/\/$/, '')] || CAP[url + '/'];
const legible = r => !!r && (r.texto || '').length > 100 && !BLOQUEO.test(r.titulo || '') &&
  !(typeof r.estado === 'number' && r.estado >= 400);
const plano = url => { const r = captura(url); return legible(r) ? `${r.titulo || ''} ${r.texto}`.replace(/[\s  ]+/g, ' ') : ''; };

const contraste = [];
// Los fragmentos (40 caracteres a cada lado del literal) arrastran a veces el nombre de un directivo que la página pone
// detrás de su cargo (directorio de la MAS, ficha de empresa). El fragmento es contexto, no el literal comprobado: el
// nombre se quita aquí, para que no llegue a Git, sin que este guion tenga que conocer ningún nombre.
const CARGO = /((?:Founder and CEO|Chief Executive Officer|Key Personnel CEO|Chairman|Managing Director)\s+)(?:\p{Lu}[\p{L}.'’-]*\s*)+/gu;
const sinNombres = t => t.replace(CARGO, '$1[nombre recortado] ').replace(/ +$/, m => (m.length > 1 ? ' ' : m));
const bloqueos = [];
for (const f of radar.fuentes) {
  const sust = SUST.get(f.id);
  const r = sust ? { estado: sust.lectura.http, metodo: 'navegador (copia de hoy)', capturadoEl: sust.lectura.horaUtc } : captura(f.url);
  const texto = sust ? fs.readFileSync(path.join(DIR, sust.lectura.archivo), 'utf8').replace(/[\s  ]+/g, ' ') : plano(f.url);
  const patrones = sust ? sust.comprobaciones : COMPROBACIONES[f.id];
  const entrada = { id: f.id, url: f.url, estado: r?.estado ?? r?.error ?? 'sin captura',
    metodo: r?.metodo || 'navegador', capturadoEl: r?.capturadoEl || r?.consultada || r?.hora || null };
  const manual = (CAMBIOS.verificacionesManuales || {})[f.id];
  // 10/11: la página de REGAFI carga, pero solo con el menú (sin los datos de la entidad); también
  // vale entonces la lectura manual del mismo registro, siempre que la página no diga lo que respalda.
  const sinDatos = !texto || (patrones || []).some(p => !new RegExp(p, 'i').test(texto));
  if (manual && sinDatos) {
    // La captura no lo confirma (no carga, carga sin datos o la cifra del día se movió): vale la lectura a mano de hoy,
    // con su copia (SHA-256), su hora y sus literales, que tienen que estar en la copia.
    const l = manual.lectura;
    if (!l || sha(l.archivo) !== l.sha256) throw new Error(`${f.id}: la copia de la lectura a mano no tiene el SHA-256 apuntado`);
    if (!l.horaUtc.startsWith(FECHA) || l.http !== 200) throw new Error(`${f.id}: la lectura a mano no es de hoy o no respondió 200`);
    const copia = fs.readFileSync(path.join(DIR, l.archivo), 'utf8').replace(/[\s  ]+/g, ' ');
    for (const x of manual.literales) if (!copia.includes(x.replace(/[\s  ]+/g, ' '))) throw new Error(`${f.id}: «${x}» no está en la copia de hoy`);
    // Salvo las excepciones explicadas (manual.sinPatrones), la copia cumple también las comprobaciones de la fuente.
    const noCumple = (patrones || []).filter(p => !new RegExp(p, 'i').test(copia));
    if (noCumple.length && !manual.sinPatrones) throw new Error(`${f.id}: la copia de hoy no dice «${noCumple.join('», «')}»`);
    Object.assign(entrada, { ok: true, metodo: manual.metodo, urlLeida: manual.url, capturadoEl: l.horaUtc, copia: l.archivo, sha256: l.sha256,
      literales: manual.literales, manual: manual.motivo, ...(noCumple.length ? { sinPatrones: manual.sinPatrones } : {}) });
  } else if (!patrones) { bloqueos.push(`${f.id}: sin comprobaciones`); entrada.ok = false; }
  else if (!texto) { bloqueos.push(`${f.id}: no se pudo leer ${f.url} (${entrada.estado})`); entrada.ok = false; }
  else {
    entrada.literales = [];
    entrada.faltan = [];
    for (const p of patrones) {
      const m = texto.match(new RegExp(p, 'i'));
      if (m) entrada.literales.push(sinNombres(texto.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40)));
      else entrada.faltan.push(p);
    }
    entrada.ok = !entrada.faltan.length;
    if (!entrada.ok) bloqueos.push(`${f.id}: ${f.url} ya no dice «${entrada.faltan.join('», «')}»`);
  }
  contraste.push(entrada);
}
const salida = { fecha: FECHA, capturas: path.basename(capturas), fuentes: radar.fuentes.length, correctas: contraste.filter(c => c.ok).length,
  bloqueos, contraste };
fs.writeFileSync(path.join(DIR, `radar-contraste-${FECHA}.json`), JSON.stringify(salida, null, 2) + '\n');
console.log(`Radar ${FECHA}: ${salida.correctas}/${salida.fuentes} fuentes dicen lo que respaldan.`);
for (const b of bloqueos) console.log(`  · ${b}`);
process.exit(bloqueos.length ? 2 : 0);
