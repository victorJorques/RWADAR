// Lector estándar de fuentes del ciclo del catálogo (01/12/2026): lectura como visitante, sin sesión, con el agente
// propio de Chromium (nunca uno falso: lo impide además .claude/hooks/sin-agente-falso.mjs), sin eludir nada. Guarda el
// texto visible en <carpeta>/fuentes/<id>.txt y apunta URL, hora UTC, HTTP y SHA-256 en el JSON de lecturas.
//   RWADAR_CARPETA=rwadar-app/data/verificaciones/<etiqueta>-v2 node .claude/skills/investigacion-catalogo/acceso/leer.mjs id=URL [id=URL ...]
//   RWADAR_LECT=<ruta del JSON de lecturas> (por omisión <carpeta>/fuentes/lecturas-<fecha de hoy>.json)
//   RWADAR_COMPLETO=1  también el texto plegado (respuestas de preguntas frecuentes); un PDF se lee con pdftotext.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const DIR = path.resolve(process.env.RWADAR_CARPETA || process.cwd());
fs.mkdirSync(path.join(DIR, 'fuentes'), { recursive: true });
const LECT = process.env.RWADAR_LECT ? path.resolve(process.env.RWADAR_LECT) : path.join(DIR, 'fuentes', `lecturas-${new Date().toISOString().slice(0, 10)}.json`);
const L = fs.existsSync(LECT) ? JSON.parse(fs.readFileSync(LECT, 'utf8')) : {};
const pares = process.argv.slice(2).map(a => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
const navegador = await chromium.launch();
const ctx = await navegador.newContext({ locale: 'es-ES' });
for (const [id, url] of pares) {
  let texto = '', http = 0, nota = 'texto visible con Chromium, sin sesión';
  try {
    if (/\.pdf(\?|#|$)/i.test(url)) {
      const r = await ctx.request.get(url, { timeout: 60000 }); http = r.status();
      const tmp = path.join(DIR, 'fuentes', `.${id}.pdf`); fs.writeFileSync(tmp, await r.body());
      texto = execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', tmp, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); fs.unlinkSync(tmp); nota = 'PDF público, texto con pdftotext';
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
