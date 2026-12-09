// Entrega 2026-12-09.3 · une lo preparado hoy por cada grupo (grupos/<grupo>.json: las altas de la investigación del 09/12,
// con sus copias, hora UTC, HTTP y SHA-256 en fuentes/lecturas-<grupo>.json) con las decisiones de la coordinación y la
// retirada de CONDA devolo, y escribe altas.json (lo lee preparar-entrega.mjs), comprobaciones-nuevas.json (las de las
// fuentes nuevas del radar, para rwadar-app/data/comprobaciones-fuentes.json) y textos-en-nuevos.json.
//
//   node rwadar-app/data/verificaciones/2026-12-09.3-v2/altas.mjs
//
// Decisiones de la coordinación (09/12/2026):
//   · Spiko Smart Cash dólar, libra y franco suizo: la disponibilidad en España, igual que la ficha publicada
//     spiko-smart-cash-euro, que se apoya en la misma prueba (la tabla de Spiko marca España en la columna Smart Cash, que
//     según Spiko cubre las cuatro clases). Se conserva el aviso de que ningún registro público lo confirma por clase.
//   · NORVAULT, con sus avisos de lo no leído (memorando, condiciones y KID); cierre el 11/12/2026 según el emisor.
//   · HashKey: JX y grBENJI, solo profesionales (como exio-ustnt y securitize-hinc).
//   · CONDA devolo: su campaña termina esta medianoche (cuenta atrás de la página leída hoy): se retira (regla del 02/12:
//     «si cierra hoy o ya cerró, no se re-fecha: se retira»).
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const FECHA = '2026-12-09';
const leer = p => JSON.parse(fs.readFileSync(path.join(DIR, p), 'utf8'));
const escribir = (p, v) => fs.writeFileSync(path.join(DIR, p), JSON.stringify(v, null, 2) + '\n');
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(path.join(DIR, p))).digest('hex');
const plano = t => t.replace(/\s+/g, ' ');
const GRUPOS = ['spiko', 'dbs-norvault', 'hashkey'];
const G = Object.fromEntries(GRUPOS.map(n => [n, leer(`grupos/${n}.json`)]));
// NORVAULT: «garantiz…» no se usa en los textos de RWAdar (reglas del catálogo y de los avisos); se dice lo mismo sin esa palabra.
{ const RE = [['valores de deuda garantizados con recurso limitado', 'valores de deuda con garantía y recurso limitado'],
    ['valores de deuda garantizados;', 'valores de deuda con garantía;'], ['tokenizadas y garantizadas (ISIN', 'tokenizadas y con garantía (ISIN'],
    ['y nadie garantiza recomprarlas', 'y nadie se compromete a recomprarlas'],
    // Puntos de transparencia: 40 caracteres como mucho (transparencia.mjs).
    ['"Oro guardado en una cámara de DBS en Singapur"', '"Oro en una cámara de DBS en Singapur"'],
    ['"Distribuidor inscrito en la BaFin (BMCP GmbH)"', '"Distribuye BMCP, inscrita en la BaFin"'],
    // Acceso desde España: como DBS y HashKey, empieza por «No disponible» (la tarjeta y la ficha dicen lo mismo).
    ['"No para minoristas de España: a minoristas solo se ofrece en Alemania y Liechtenstein"', '"No disponible para particulares en España: a minoristas solo se ofrece en Alemania y Liechtenstein"']];
  let t = JSON.stringify(G['dbs-norvault']);
  for (const [a, b] of RE) { assert.ok(t.includes(a), a); t = t.replaceAll(a, b); }
  assert.doesNotMatch(t, /garantiz/i);
  G['dbs-norvault'] = JSON.parse(t); }
// HashKey: cada ficha lleva una referencia canónica de salida («Reembolso»), como las demás; si no se leyó, lo dice.
{ const jx = G.hashkey.ofertas.find(x => x.oferta.slug === 'hashkey-jx-sbi-dividendo-japon').documentacion.referencias;
  const r = jx.find(x => x.etiqueta === 'Suscripción y reembolso'); assert.ok(r);
  r.etiqueta = 'Reembolso'; assert.equal(r.valor, 'En USDC en HashKey Earn; plazos sin leer');
  r.valor = 'Suscripción y reembolso en USDC en HashKey Earn; plazos sin leer';
  const gr = G.hashkey.ofertas.find(x => x.oferta.slug === 'hashkey-grbenji').documentacion.referencias;
  assert.ok(!gr.some(x => /^(Salida|Reembolso)$/.test(x.etiqueta)));
  const min = gr.find(x => x.etiqueta === 'Mínimo de inversión');
  gr.splice(gr.indexOf(min) + 2, 0, { etiqueta: 'Reembolso', valor: 'Sin leer: la ficha de HashKey con las condiciones de suscripción y reembolso bloqueó la lectura el 09/12/2026',
    fechaDato: null, fechaConsulta: '2026-12-09', fuente: min.fuente, alcance: min.alcance });
  // La referencia tiene que citar una fuente leída hoy (contrato del catálogo): cita el comunicado leído, que no da el dato,
  // y apunta en el alcance la ficha de HashKey que no se dejó leer.
  for (const [refs, comunicado, quien] of [[jx, 'https://www.sbigroup.co.jp/news/2026/1105_16718.html', 'El comunicado de SBI del 05/11/2026'],
    [gr, 'https://group.hashkey.com/en/hashkey-exchange-and-franklin-templeton-to-bring-onchain-u-s-government-liquidity-fund-to-asia/', 'El comunicado de HashKey del 24/08/2026']])
    for (const x of refs) if (/support\.hashkey\.com/.test(x.fuente)) {
      x.alcance = `${quien} no da este dato. La ficha del centro de ayuda de HashKey (${x.fuente}) respondió con la verificación de Cloudflare («Verificación de seguridad en curso», HTTP 403) el 09/12/2026; no se eludió.`;
      x.fuente = comunicado;
    } }
const L = {};
for (const n of fs.readdirSync(path.join(DIR, 'fuentes')).filter(n => /^lecturas-.*\.json$/.test(n)).sort())
  for (const [id, l] of Object.entries(leer(`fuentes/${n}`))) { assert.ok(!L[id] || L[id].url === l.url, `${id}: repetido`); L[id] = l; }
const copia = id => { const l = L[id]; assert.ok(l && l.horaUtc.startsWith(FECHA) && l.http === 200, `${id}: lectura de hoy`);
  assert.equal(sha(l.archivo), l.sha256, `${id}: copia con su SHA-256`); return plano(fs.readFileSync(path.join(DIR, l.archivo), 'utf8')); };

// ---------------------------------------------------------------- Spiko: España como en la ficha del euro
const MONEDA = { 'spiko-smart-cash-dolar': 'dólares', 'spiko-smart-cash-libra': 'libras', 'spiko-smart-cash-franco-suizo': 'francos suizos' };
const MONEDA_EN = { 'spiko-smart-cash-dolar': 'US dollar', 'spiko-smart-cash-libra': 'pound sterling', 'spiko-smart-cash-franco-suizo': 'Swiss franc' };
const cambiar = (obj, campo, antes, ahora, slug) => {
  assert.ok(obj[campo].includes(antes), `${slug}: «${antes}» no está en ${campo}`);
  obj[campo] = obj[campo].replace(antes, ahora);
};
for (const x of G.spiko.ofertas) {
  const o = x.oferta, d = x.documentacion, s = o.slug, mon = MONEDA[s];
  assert.ok(mon, s);
  // Prueba: la tabla de Spiko leída hoy marca España en la columna Smart Cash, que cubre las cuatro clases.
  const tabla = copia('spiko-fund-availability');
  for (const lit of ['The Smart Cash column covers all four share classes: Spiko Euro, Spiko Dollar, Spiko Pound and Spiko Swiss Franc', '🇪🇸 Spain ✅ ✅ ✅ ❌'])
    assert.ok(tabla.includes(lit), `la tabla de Spiko de hoy no dice «${lit}»`);
  o.disponibleEs = true;
  cambiar(o, 'resumen', ' España, sin confirmar en la CNMV.', '', s);
  const av = o.avisos.find(a => a.texto.includes('Por eso, en RWAdar, España figura como «sin confirmar».'));
  assert.ok(av, `${s}: aviso de España`);
  cambiar(av, 'texto', ' Por eso, en RWAdar, España figura como «sin confirmar».', ' Por eso, como en la clase en euros, RWAdar da España por disponible según Spiko, con este aviso.', s);
  const acc = d.referencias.find(r => r.etiqueta === 'Acceso desde España');
  acc.valor = 'Disponible para particulares residentes en España según Spiko, tras el alta y la verificación de identidad (KYC)';
  acc.alcance = acc.alcance.replace('Tabla de disponibilidad de Spiko (26/11/2026): España marcada', 'Comprobado en la fuente el 09/12/2026. Tabla de disponibilidad de Spiko (26/11/2026): España marcada') +
    ' RWAdar la da por disponible según Spiko, igual que la clase en euros, que se apoya en la misma tabla.';
  const disp = d.disponibilidad;
  // La ficha de la CNMV es una tabla: la cabecera va antes que los valores; la cita sigue el orden de la copia.
  const cnmv = disp.fuentes.find(f => f.url.includes('cnmv.es/portal/consultas/iic/iicextranjera'));
  assert.equal(cnmv.literal, 'SPIKO SICAV · Nº Registro oficial 2380 · Fecha registro oficial 30/01/2026 · SICAV · FRANCIA · IIC Comunitaria (no lista compartimentos ni clases)');
  cnmv.literal = 'SPIKO SICAV · Nº Registro oficial · Fecha registro oficial · 2380 · 30/01/2026 · SICAV · FRANCIA · IIC Comunitaria · (no lista compartimentos ni clases)';
  assert.ok(!disp.admitidos.includes('ES') && !disp.excluidos.includes('ES'));
  disp.admitidos.splice(disp.admitidos.indexOf('SE'), 0, 'ES'); // mismo orden que la ficha del euro (… SI, ES, SE, GB)
  cambiar(disp, 'nota', 'España, sin confirmar: Spiko la marca, pero dice que cada clase necesita su propio registro y la CNMV no muestra qué fondos ni qué clases de Spiko SICAV están dados de alta aquí.',
    `España, según Spiko, como en la clase en euros: la marca en esa columna; la misma página dice que cada clase necesita su propio registro y la CNMV no muestra qué fondos ni qué clases de Spiko SICAV están dados de alta aquí.`, s);
  cambiar(disp, 'notaEn', 'Spain unconfirmed: Spiko ticks it, but says each share class needs its own registration, and the CNMV does not show which Spiko SICAV funds or share classes are registered there.',
    'Spain, according to Spiko, as for the euro share class: it is ticked in that column; the same page says each share class needs its own registration, and the CNMV does not show which Spiko SICAV funds or share classes are registered there.', s);
  // «sigue a el SOFR» → «sigue al SOFR» (y lo mismo en el resto de textos).
  const t = JSON.stringify(x).replaceAll('sigue a el ', 'sigue al ').replaceAll('una bajada del libra', 'una bajada de la libra');
  Object.assign(x, JSON.parse(t));
  // El mínimo corto de la tarjeta, como en las demás clases de Spiko («1 USD», «1 GBP»): Inicio cuenta «1 €» y «1 USD».
  if (x.transparencia && x.transparencia.minimoCorto === '1 $') x.transparencia.minimoCorto = '1 USD';
  if (x.transparencia && x.transparencia.minimoCorto === '1 £') x.transparencia.minimoCorto = '1 GBP';
  assert.ok(!JSON.stringify(x).includes('sin confirmar') && !JSON.stringify(x).includes('Sin confirmar'), `${s}: queda «sin confirmar»`);
  assert.ok(MONEDA_EN[s]);
}

// ---------------------------------------------------------------- DBS y NORVAULT: el cierre de NORVAULT
const CIERRES = {};
for (const [slug, c] of Object.entries(G['dbs-norvault'].cierres)) {
  const l = L['norvault-ampliacion-ritzau'];
  assert.equal(c.prueba.copia.archivo, l.archivo);
  // La copia se recortó (nombre y correo de una persona) antes de Git: su SHA-256 es el de la copia recortada.
  assert.equal(c.prueba.copia.sha256, l.sha256Lectura, 'la prueba del cierre es la lectura de hoy');
  c.prueba.copia.sha256 = l.sha256; c.prueba.copia.sha256Lectura = l.sha256Lectura;
  const t = copia('norvault-ampliacion-ritzau');
  for (const x of [c.prueba.literal, ...c.prueba.copia.contiene]) assert.ok(t.includes(plano(x)), `${slug}: «${x}»`);
  CIERRES[slug] = c;
}

// ---------------------------------------------------------------- CONDA devolo: se retira
const RET = [{
  slug: 'conda-devolo-bono-2026',
  url: 'https://conda-capital.com/kampagnen/devolo-solutions-gmbh-anleihe',
  literales: ['devolo solutions GmbH - Anleihe', '08:44:25', '402.250 € investiert'],
  lectura: { id: 'conda-devolo-0912', horaUtc: L['conda-devolo-0912'].horaUtc, sha256: L['conda-devolo-0912'].sha256 },
  motivo: 'Campaña que termina hoy: leída el 09/12/2026 a las 14:14:35 UTC (15:14:35 en España), la página de CONDA muestra una cuenta atrás de 08:44:25, que acaba hacia las 23:59 del 09/12 (España). Cierra hoy: no se re-fecha, se retira (regla del 02/12/2026). Sale del escaparate; queda en las revisiones anteriores.',
}];
{ const t = copia('conda-devolo-0912'); for (const x of RET[0].literales) assert.ok(t.includes(x), `CONDA: «${x}»`);
  const [h, m, s] = L['conda-devolo-0912'].horaUtc.slice(11, 19).split(':').map(Number);
  const fin = (h + 1) * 3600 + m * 60 + s + 8 * 3600 + 44 * 60 + 25; // hora de España (UTC+1 en diciembre) + cuenta atrás
  assert.ok(fin <= 24 * 3600, 'la cuenta atrás acaba hoy (España)'); }

// ---------------------------------------------------------------- altas.json
const OFE = GRUPOS.flatMap(n => G[n].ofertas);
const PLA = G['dbs-norvault'].plataformas;
const COMP = Object.assign({}, ...PLA.map(p => p.comprobaciones));
for (const p of PLA) for (const f of p.fuentes) {
  const ids = Object.entries(L).filter(([, l]) => l.url === f.url && l.horaUtc.startsWith(FECHA) && l.http === 200).map(([id]) => id);
  assert.ok(ids.length, `${f.id}: sin lectura de hoy`);
  const t = ids.map(copia).join(' ');
  for (const pat of p.comprobaciones[f.id]) assert.match(t, new RegExp(pat, 'i'), `${f.id}: /${pat}/`);
}
const slugs = OFE.map(x => x.oferta.slug);
assert.equal(new Set(slugs).size, slugs.length);
const DES = {
  'hashkey: hashkey-wisdomtree-wtsyx, -wttsx, -wtstx (O25)': 'Sin fuente primaria legible hoy: soporte de HashKey (403 de Cloudflare), wisdomtree.com, wisdomtreeprime.com, wisdomtreeconnect.com y la nota de BusinessWire bloqueadas; no hay comunicado de HashKey en su sitemap. No se elude nada.',
  'hashkey: hashkey-usyc (O26)': 'Sin fuente primaria legible hoy: soporte de HashKey y circle.com/usyc bloqueados; sin comunicado de HashKey.',
  'spiko: clases «D» (eurSAFOd, SAFOd, gbpSAFOd)': 'Existen en la API, para suscriptores a través de ciertos intermediarios: no forman parte de estas altas.',
};
const salida = { fecha: FECHA, regiones: [], plataformas: PLA, ofertas: OFE, actualizaciones: [], retiradas: RET, cambiosRadar: {}, cierres: CIERRES,
  descartes: DES, grupos: GRUPOS, notas: Object.fromEntries(GRUPOS.map(n => [n, G[n].notas])) };
escribir('altas.json', salida);
escribir('comprobaciones-nuevas.json', COMP);
console.log(`altas.json: ${PLA.length} plataformas (${PLA.map(p => p.slug).join(', ')}), ${OFE.length} ofertas nuevas, ${RET.length} retirada; cierres: ${Object.keys(CIERRES).join(', ')}`);
