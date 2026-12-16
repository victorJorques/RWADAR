/* =====================================================================
   RWAdar · informe de una campaña medida (migración 40)
   ---------------------------------------------------------------------
   Convierte las sumas por día de una campaña en un informe en Markdown,
   en lenguaje llano: visitas, cómo llegaron, clics a la web de la empresa
   y la comparación entre versiones (a/b) y canales (web/app).
   Entrada: el JSON de /api/acceso/medicion?campana=… ({campana, filas}) o
   el CSV de 40_medicion_campanas_informe.sql (dia,variante,accion,detalle,n).
   Uso: node rwadar-app/informe-medicion.mjs datos.json|datos.csv [--nombre "Cartagena 16"]
   ===================================================================== */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export function leerFilas(texto) {
  const t = texto.replace(/^/, '').trim();
  if (t.startsWith('{') || t.startsWith('[')) {
    const d = JSON.parse(t);
    return (Array.isArray(d) ? d : d.filas || []).map(normal);
  }
  const lineas = t.split(/\r?\n/).filter(Boolean);
  const sep = lineas[0].includes(';') ? ';' : ',';
  const cab = lineas[0].split(sep).map(c => c.replace(/"/g, '').trim());
  return lineas.slice(1).map(l => { const v = l.split(sep).map(c => c.replace(/"/g, '').trim()); return normal(Object.fromEntries(cab.map((c, i) => [c, v[i]]))); });
}
function normal(f) { return { dia: String(f.dia).slice(0, 10), variante: f.variante, accion: f.accion, detalle: f.detalle || '', n: Number(f.n) || 0 }; }

const ORIGEN = { catalogo: 'Desde el catálogo de RWAdar', directo: 'Enlace directo (pegado o sin página de origen)',
  'compartido-whatsapp': 'Enlace compartido desde la ficha · WhatsApp', 'compartido-correo': 'Enlace compartido desde la ficha · correo',
  'compartido-enlace': 'Enlace compartido desde la ficha · enlace copiado', 'compartido-otro': 'Enlace compartido desde la ficha · otra app', buscador: 'Buscador', redes: 'Redes sociales', 'otra-web': 'Otra web', app: 'App de RWAdar', '': 'Sin dato' };
// Migración 42: el botón Compartir de la ficha.
const VIA = { whatsapp: 'WhatsApp', correo: 'Correo', enlace: 'Enlace copiado', otro: 'Otra app (menú del teléfono)' };
const num = (n, d = 0) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' }).format(n);
const pct = (a, b) => (b ? `${num(a / b * 100, 1)} %` : '—');

export function calcular(filas) {
  const suma = (f) => filas.filter(f).reduce((s, x) => s + x.n, 0);
  const variantes = [...new Set(filas.map(f => f.variante))].sort();
  const por = (v) => {
    const de = (a, d) => suma(f => f.variante === v && f.accion === a && (d === undefined || f.detalle === d));
    return { variante: v, tarjetas: de('tarjeta_vista'), aperturas: de('tarjeta_abierta'), visitas: de('ficha_vista'), lee75: de('lectura', '75'),
      min1: de('tiempo', '60'), docs: de('documento'), clics: de('clic_salida'), directo: de('ficha_vista', 'directo'), compartidas: de('compartir') };
  };
  const dias = [...new Set(filas.map(f => f.dia))].sort();
  const origen = {}; filas.filter(f => f.accion === 'ficha_vista').forEach(f => { origen[f.detalle] = (origen[f.detalle] || 0) + f.n; });
  const docs = {}; filas.filter(f => f.accion === 'documento').forEach(f => { docs[f.detalle] = (docs[f.detalle] || 0) + f.n; });
  const compartir = {}; filas.filter(f => f.accion === 'compartir').forEach(f => { compartir[f.detalle] = (compartir[f.detalle] || 0) + f.n; });
  return { desde: dias[0], hasta: dias[dias.length - 1], dias: dias.length, variantes: variantes.map(por), origen, docs, compartir,
    total: { visitas: suma(f => f.accion === 'ficha_vista'), clics: suma(f => f.accion === 'clic_salida'), tarjetas: suma(f => f.accion === 'tarjeta_vista'),
      aperturas: suma(f => f.accion === 'tarjeta_abierta'), directo: suma(f => f.accion === 'ficha_vista' && f.detalle === 'directo'),
      compartidas: suma(f => f.accion === 'compartir'), llegadasCompartidas: suma(f => f.accion === 'ficha_vista' && f.detalle.startsWith('compartido-')) } };
}

/* ¿La diferencia de clics por visita entre dos versiones puede ser casualidad?
   Prueba z de dos proporciones; con menos de 30 visitas por lado no se opina. */
export function comparar(a, b) {
  if (a.visitas < 30 || b.visitas < 30) return { veredicto: 'pocos datos', z: null };
  const p1 = a.clics / a.visitas, p2 = b.clics / b.visitas, p = (a.clics + b.clics) / (a.visitas + b.visitas);
  const se = Math.sqrt(p * (1 - p) * (1 / a.visitas + 1 / b.visitas));
  const z = se ? (p1 - p2) / se : 0;
  return { veredicto: Math.abs(z) >= 1.96 ? 'diferencia clara' : 'puede ser casualidad', z };
}

export function informe(filas, nombre = 'la campaña') {
  const r = calcular(filas);
  const L = [];
  L.push(`# Informe de medición · ${nombre}`, '', `Del ${r.desde} al ${r.hasta} (${r.dias} días con datos). Solo sumas: sin datos de personas.`, '');
  L.push('## Lo esencial', '', `- **Visitas a la oferta:** ${num(r.total.visitas)}`, `- **Entraron por enlace directo:** ${num(r.total.directo)} (${pct(r.total.directo, r.total.visitas)})`,
    `- **Clics a la web de la empresa:** ${num(r.total.clics)} (${pct(r.total.clics, r.total.visitas)} de las visitas)`,
    `- **Veces compartida desde la ficha:** ${num(r.total.compartidas)}; **visitas que llegaron por un enlace compartido:** ${num(r.total.llegadasCompartidas)} (${pct(r.total.llegadasCompartidas, r.total.visitas)})`,
    `- **Tarjeta vista en el catálogo:** ${num(r.total.tarjetas)} veces; abierta ${num(r.total.aperturas)} (${pct(r.total.aperturas, r.total.tarjetas)})`, '');
  L.push('## Cómo llegaron a la oferta', '', '| Origen | Visitas | % |', '|---|---:|---:|');
  Object.entries(r.origen).sort((x, y) => y[1] - x[1]).forEach(([k, n]) => L.push(`| ${ORIGEN[k] || k} | ${num(n)} | ${pct(n, r.total.visitas)} |`));
  L.push('', '## Por versión y canal', '', '| Variante | Visitas | Leen el 75 % | 1 min o más | Documentos | Clics a la empresa | Clic / visita |', '|---|---:|---:|---:|---:|---:|---:|');
  r.variantes.forEach(v => L.push(`| ${v.variante} | ${num(v.visitas)} | ${num(v.lee75)} | ${num(v.min1)} | ${num(v.docs)} | ${num(v.clics)} | ${pct(v.clics, v.visitas)} |`));
  for (const canal of ['web', 'app']) {
    const a = r.variantes.find(v => v.variante === `${canal}-a`), b = r.variantes.find(v => v.variante === `${canal}-b`);
    if (!a || !b) continue;
    const c = comparar(a, b);
    const mejor = a.clics / (a.visitas || 1) >= b.clics / (b.visitas || 1) ? 'versión 1 (a)' : 'versión 2 (b)';
    L.push('', `**${canal === 'web' ? 'Web' : 'App'}:** ${c.veredicto === 'pocos datos' ? 'todavía hay pocos datos para comparar las versiones.' : `convierte mejor la ${mejor} (versión 1: ${pct(a.clics, a.visitas)} de clics por visita; versión 2: ${pct(b.clics, b.visitas)}); ${c.veredicto === 'diferencia clara' ? 'la diferencia es clara (no parece casualidad)' : 'con estos números la diferencia puede ser casualidad'}.`}`);
  }
  if (Object.keys(r.compartir).length) {
    L.push('', '## Compartida desde la ficha', '', '| Por dónde | Veces |', '|---|---:|');
    Object.entries(r.compartir).sort((x, y) => y[1] - x[1]).forEach(([k, n]) => L.push(`| ${VIA[k] || k} | ${num(n)} |`));
    L.push('', `Por cada vez que se compartió, ${r.total.compartidas ? num(r.total.llegadasCompartidas / r.total.compartidas, 1) : '—'} visitas llegaron por un enlace compartido.`);
  }
  if (Object.keys(r.docs).length) {
    L.push('', '## Documentos oficiales abiertos', '');
    Object.entries(r.docs).sort((x, y) => y[1] - x[1]).forEach(([k, n]) => L.push(`- ${k}: ${num(n)}`));
  }
  L.push('', 'Notas: se cuenta por visita, no por persona. No se cuenta a quien pide «No rastrear» o Global Privacy Control, ni a los robots. Los registros, reservas e inversiones los mide la empresa con utm_content. «Compartida» cuenta cada vez que alguien elige WhatsApp, correo, copiar el enlace u otra app en el botón Compartir (no si de verdad lo envió); la visita «por enlace compartido» es la de quien abre ese enlace.');
  return L.join('\n') + '\n';
}

// pathToFileURL: en Windows, `file://C:\\…` no coincidía nunca y el programa acababa sin dar el informe (16/12/2026).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const archivo = process.argv[2];
  if (!archivo) { console.error('Uso: node rwadar-app/informe-medicion.mjs datos.json|datos.csv [--nombre "…"]'); process.exit(1); }
  const i = process.argv.indexOf('--nombre');
  process.stdout.write(informe(leerFilas(fs.readFileSync(archivo, 'utf8')), i > 0 ? process.argv[i + 1] : undefined));
}
