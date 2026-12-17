// Entrega 2026-12-17 · (copia del de la 2026-12-16.2) lectura como visitante (Chromium sin sesión, con su propio agente) de dos casos que leer.mjs no
// cubre: páginas que tardan más de cuatro segundos en pintar su texto, y el registro público de folletos de ADGM, cuyo
// buscador hay que usar para ver las filas de un emisor (igual que el de entidades autorizadas de FINMA). No elude nada: si la página pide una comprobación, se apunta así.
//   RWADAR_LECT=<json> node leer-buscador.mjs id=URL [id=URL::emisor]
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = path.dirname(fileURLToPath(import.meta.url));
const LECT = path.resolve(process.env.RWADAR_LECT);
const ESPERA_MS = 15000;
const leidas = fs.existsSync(LECT) ? JSON.parse(fs.readFileSync(LECT, 'utf8')) : {};
const navegador = await chromium.launch();
const contexto = await navegador.newContext({ locale: 'es-ES' });
const nuevas = {};
for (const arg of process.argv.slice(2)) {
  const id = arg.slice(0, arg.indexOf('='));
  const [url, busca] = arg.slice(id.length + 1).split('::');
  const pagina = await contexto.newPage();
  const respuesta = await pagina.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await pagina.waitForTimeout(busca ? 5000 : ESPERA_MS);
  if (busca && url.includes('finma.ch')) { // registro de entidades autorizadas: se escribe el nombre en su buscador
    await pagina.getByPlaceholder('Search term').first().fill(busca);
    await pagina.keyboard.press('Enter'); await pagina.waitForTimeout(8000);
  } else if (busca && url.includes('aktionariat.com')) { // ficha de venta del libro entre accionistas: muestra su comisión
    await pagina.getByText(busca, { exact: true }).last().click(); await pagina.waitForTimeout(4000);
  } else if (busca) {
    await pagina.getByText('Reject cookies', { exact: true }).first().click();
    await pagina.locator('#issuerdropdown .select-btn').click();
    await pagina.locator('#issuerdropdown li.option', { hasText: busca }).first().click();
    await pagina.getByText('Search', { exact: true }).first().click(); await pagina.waitForTimeout(8000);
  }
  const texto = await pagina.evaluate(() => document.body.innerText);
  const archivo = `fuentes/${id}.txt`;
  fs.writeFileSync(path.join(DIR, archivo), texto);
  nuevas[id] = {
    url, horaUtc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), http: respuesta.status(), archivo,
    sha256: crypto.createHash('sha256').update(texto).digest('hex'),
    nota: busca ? `texto visible con Chromium, sin sesión, tras buscar «${busca}» en el buscador de la página` : 'texto visible con Chromium, sin sesión, tras 15 segundos',
  };
  console.log(respuesta.status(), texto.length, id, pagina.url());
  await pagina.close();
}
await navegador.close();
fs.writeFileSync(LECT, JSON.stringify({ ...leidas, ...nuevas }, null, 1) + '\n');
