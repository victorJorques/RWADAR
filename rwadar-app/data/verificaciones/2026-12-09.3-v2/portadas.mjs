// Portadas de las dos plataformas nuevas de la entrega 2026-12-09.3 (DBS y NORVAULT). Hoy no se generan fotos (no hay
// modelo en esta máquina): la portada es la ESCENA VECTORIAL PROPIA de RWAdar, la misma que usa la ficha de su oferta
// cuando no tiene foto (rwadar-editorial-source/ofertas/escenas.mjs), sin texto, en 1024×1024. Deja los maestros en
// rwadar-editorial-source/<slug>.webp, como los de las demás plataformas; despues-de-aplicar.mjs los convierte a la portada
// publicable de 720×720 y los apunta en rwadar-site/plataformas/fuentes.json. Cuando haya foto (portadas.json trae su
// encargo: semilla y descripción), se sustituye y se sube revisionPortada.
//
//   node rwadar-app/data/verificaciones/2026-12-09.3-v2/portadas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../../../..');
const require = createRequire(import.meta.url);
const OF = path.join(ROOT, 'rwadar-editorial-source/ofertas');
const ESCENAS = await import(path.join(OF, 'escenas.mjs'));
const { defs } = await import(path.join(OF, 'motor.mjs'));
// El color de la categoría, el mismo que generar.mjs (COLOR): las dos son «Materias primas».
const COLOR_CATEGORIA = { 'Materias primas': '#FF8A5B' };
const P = JSON.parse(fs.readFileSync(path.join(DIR, 'portadas.json'), 'utf8')).portadas;
const sharp = require(require.resolve('sharp', { paths: [ROOT] }));
let pw; try { pw = require('playwright'); } catch { pw = createRequire(path.join(execSync('npm root -g', { encoding: 'utf8' }).trim(), 'x.js'))('playwright'); }
const W = 1280, H = 880;
const nav = await pw.chromium.launch();
const pag = await nav.newPage({ viewport: { width: W, height: H } });
try {
  for (const x of P) {
    const color = COLOR_CATEGORIA[x.escena.categoria];
    const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${defs(color)}` +
      `<rect width="${W}" height="${H}" fill="#0B0A0A"/><rect width="${W}" height="${H}" fill="url(#halo)"/>${ESCENAS[x.escena.nombre](color, x.escena.op || {})}</svg>`;
    await pag.setContent(`<!doctype html><html><body style="margin:0;background:#0B0A0A">${svg}</body></html>`, { waitUntil: 'load' });
    const png = await pag.screenshot({ type: 'png', clip: { x: 560, y: 150, width: 720, height: 720 } });
    const destino = path.join(ROOT, 'rwadar-editorial-source', x.maestro);
    const bytes = await sharp(png).resize(1024, 1024, { kernel: 'lanczos3' }).webp({ quality: 90, effort: 6 }).toBuffer();
    fs.writeFileSync(destino, bytes);
    console.log(`${x.empresa}: ${x.maestro} (${bytes.length} bytes, escena «${x.escena.nombre}»)`);
  }
} finally { await nav.close(); }
