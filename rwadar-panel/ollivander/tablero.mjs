// Junta en un JSON las cifras de RWAdar para la pestaña de Ollivander. Solo lee.
import fs from 'node:fs';
const D = process.argv[2];
const leer = f => JSON.parse(fs.readFileSync(`${D}/${f}`, 'utf8'));
const hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
const tok = leer('tokenizacion'), ofertas = leer('catalogo_ofertas_publicas_v2.json'), plats = leer('catalogo_plataformas_publicas_v2.json');
const not = leer('noticias-v2.json').noticias, avisos = leer('recientes').avisos || [];
const csv = fs.readFileSync(`${D}/rwadar.csv`, 'utf8').split('\n').slice(1).filter(Boolean);
const descartadas = csv.filter(r => r.startsWith('"Descartada"')).length;
const dias = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);
const vence = o => o.permanente ? null : new Date(Date.parse(String(o.verificada_el).slice(0, 10)) + (o.vigencia_dias || 0) * 864e5).toISOString().slice(0, 10);
const conFecha = ofertas.map(o => ({ t: o.titulo, p: o.plataforma_nombre, v: vence(o), e: o.estado_revision })).filter(o => o.v);
const cuenta = (l, k) => Object.entries(l.reduce((m, x) => (m[x[k] || 'Sin categoría'] = (m[x[k] || 'Sin categoría'] || 0) + 1, m), {})).map(([n, v]) => ({ n, v })).sort((a, b) => b.v - a.v);
const c = JSON.parse(fs.readFileSync(`${D}/numeros.json`, 'utf8'));
const per = k => (tok.periodos.find(p => p.clave === k && p.estado === 'ok') || {}).cambio ?? null;
import { execFileSync } from 'node:child_process';
const codigo = u => { try { return execFileSync('curl', ['-sS', '-m', '20', '-o', '/dev/null', '-w', '%{http_code}', u]).toString().trim(); } catch { return '000'; } };
const corto = s => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(s + 'T12:00:00Z'));
const hace = s => { const n = dias(hoy, s); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : `hace ${n} días`; };
const web = codigo('https://rwadar.app/'), edic = String(leer('noticias-v2.json').actualizadoEl || '').slice(0, 10), ult = ofertas.map(o => String(o.verificada_el).slice(0, 10)).sort().pop();
const estado = [
  { t: 'Web', n: web === '200' ? 'bien' : 'mal', d: web === '200' ? 'Encendida: rwadar.app responde.' : `rwadar.app no responde bien (código ${web}).` },
  { t: 'Catálogo', n: dias(hoy, ult) <= 7 ? 'bien' : 'aviso', d: `Visible, con ${ofertas.length} ofertas. Última ficha comprobada el ${corto(ult)} (${hace(ult)}).` },
  { t: 'Noticias', n: dias(hoy, edic) <= 1 ? 'bien' : 'aviso', d: `Última edición: ${corto(edic)} (${hace(edic)}).` },
  { t: 'Avisos', n: avisos.length ? 'bien' : 'aviso', d: avisos.length ? `${avisos.length} publicados hoy.` : 'Hoy todavía no ha salido ninguno.' },
  { t: 'Gráfico', n: dias(hoy, tok.fecha) <= 1 ? 'bien' : 'aviso', d: `Último dato del mercado: ${corto(tok.fecha)} (${hace(tok.fecha)}).` },
];
const doc = {
  v: 1, at: new Date().toISOString(),
  mercado: { fecha: tok.fecha, total: tok.total.valor, c7: per('7d'), c30: per('30d'), fuente: tok.atribucion.nombre,
    serie: tok.serie.slice(-45).map(p => ({ d: p.fecha, v: Math.round(p.valor / 1e6) })),
    tipos: tok.tipos.map(t => ({ n: t.nombre, p: t.cuota })) },
  catalogo: { revision: (ofertas[0] || {}).verificado_lote_el || null, ofertas: ofertas.length, plataformas: plats.length, descartadas,
    porCategoria: cuenta(ofertas, 'categoria').slice(0, 8),
    ultima: ofertas.map(o => String(o.verificada_el).slice(0, 10)).sort().pop() || null },
  noticias: { total: not.length, edicion: leer('noticias-v2.json').actualizadoEl || null, deHoy: not.filter(n => n.fecha === hoy).length,
    ultimas: not.slice(0, 5).map(n => ({ t: n.titulo, d: n.fecha, u: `https://rwadar.app/noticias/#${n.id}` })) },
  avisos: { hoy: avisos.slice(0, 8).map(a => ({ t: String(a.titulo || a.title || '').slice(0, 120), h: a.publicado || a.fecha || null })) },
  cuentas: c.cuentas, app: c.app, visitas: c.visitas || null,
  pendientes: JSON.parse(fs.readFileSync(`${D}/pendientes.json`, 'utf8')),
  ...JSON.parse(fs.readFileSync(`${D}/gestion.json`, 'utf8')),
  estado,
};
fs.writeFileSync(`${D}/panel.json`, JSON.stringify(doc));
console.log(JSON.stringify(doc, null, 1).slice(0, 2600), '\n…', JSON.stringify(doc).length, 'bytes');
