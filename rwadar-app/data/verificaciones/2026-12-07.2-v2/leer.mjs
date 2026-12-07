// Lectura como visitante (sin sesión, con el agente propio de Chromium, sin eludir nada) de las fuentes de la entrega
// 2026-12-07.2: guarda el texto visible en fuentes/<id>.txt y apunta URL, hora UTC, HTTP y SHA-256 en
// fuentes/lecturas-2026-12-07.json. Uso: node leer.mjs id=URL [id=URL ...]   (un PDF se lee con pdftotext)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const LECT = process.env.RWADAR_LECT ? path.resolve(process.env.RWADAR_LECT) : path.join(DIR, 'fuentes', 'lecturas-2026-12-07.2.json');
const L = fs.existsSync(LECT) ? JSON.parse(fs.readFileSync(LECT, 'utf8')) : {};
const pares = process.argv.slice(2).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
const navegador = await chromium.launch();
const ctx = await navegador.newContext({ locale: 'es-ES' });
for (const [id, url] of pares) {
  let texto = '', http = 0, nota = process.env.RWADAR_COMPLETO ? 'texto completo de la página (textContent, también lo plegado) con Chromium, sin sesión' : 'texto visible con Chromium, sin sesión';
  try {
    if (process.env.RWADAR_PDF || /\.pdf(\?|#|$)/i.test(url)) {
      const r = await ctx.request.get(url, { timeout: 60000 }); http = r.status();
      const tmp = path.join(DIR, 'fuentes', `.${id}.pdf`); fs.writeFileSync(tmp, await r.body());
      texto = execFileSync('pdftotext', [...(process.env.RWADAR_SIN_LAYOUT ? [] : ['-layout']), tmp, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); fs.unlinkSync(tmp); nota = process.env.RWADAR_SIN_LAYOUT ? 'PDF público, texto con pdftotext en orden de lectura (sin -layout)' : 'PDF público, texto con pdftotext';
    } else {
      const p = await ctx.newPage();
      const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); http = r ? r.status() : 0;
      await p.waitForTimeout(4000);
      texto = await p.evaluate((completo) => document.body ? (completo ? document.body.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n') : document.body.innerText) : '', !!process.env.RWADAR_COMPLETO);
      await p.close();
    }
  } catch (e) { nota = 'error: ' + String(e.message).split('\n')[0]; }
  const archivo = `fuentes/${id}.txt`;
  fs.writeFileSync(path.join(DIR, archivo), texto);
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, archivo))).digest('hex');
  L[id] = { url, horaUtc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), http, archivo, sha256, nota };
  console.log(`${http} ${texto.length} ${id} ${url}`);
}
await navegador.close();
fs.writeFileSync(LECT, JSON.stringify(Object.fromEntries(Object.entries(L).sort()), null, 1) + '\n');
