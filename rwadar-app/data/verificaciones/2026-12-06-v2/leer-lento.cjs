// Lee una página con Chromium (agente propio, sin sesión) esperando más tiempo a que pinte.
const { chromium } = require('playwright'); const fs = require('fs'); const crypto = require('crypto');
(async () => { const [url, out, espera] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage();
  const r = await p.goto(url, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(+espera || 20000);
  const t = await p.evaluate(() => document.body.innerText); fs.writeFileSync(out, t);
  console.log(r.status(), t.length, new Date().toISOString().slice(0,19)+'Z', crypto.createHash('sha256').update(t).digest('hex')); await b.close(); })();
