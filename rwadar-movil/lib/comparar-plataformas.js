/* Las reglas del comparador de plataformas, las de la web (07/12/2026):
   `toggleCompare` y `minimoPlataformaTexto` de rwadar-20260820.js. */
import { resumenOferta } from './ficha-editorial';

export const TOPE_COMPARAR = 3;
export const AVISO_TOPE_COMPARAR = 'Puedes comparar hasta tres plataformas a la vez.';

/* Añade o quita una plataforma; con tres ya elegidas no entra otra. */
export function alternarComparada(elegidas = [], slug) {
  if (elegidas.includes(slug)) return { elegidas: elegidas.filter((s) => s !== slug), lleno: false };
  if (elegidas.length >= TOPE_COMPARAR) return { elegidas, lleno: true };
  return { elegidas: [...elegidas, slug], lleno: false };
}

/* El mínimo real: el más bajo documentado en euros entre sus ofertas con la
   revisión vigente. «Bajo», «Medio» y «Alto» son niveles, no importes. */
export function minimoPlataformaTexto(plataforma, ofertas = [], ahora = new Date()) {
  if (plataforma?.ticket === 'No aplica') return 'No aplica';
  const resumenes = (Array.isArray(ofertas) ? ofertas : []).filter((o) => o && o.plataformaSlug === plataforma.slug)
    .map((o) => resumenOferta(o, [], ahora)).filter((r) => r && r.cifrasVigentes && Number.isFinite(r.minimo?.euros));
  if (!resumenes.length) return 'Sin documentar';
  const menor = resumenes.reduce((a, b) => (b.minimo.euros < a.minimo.euros ? b : a));
  return { desde: resumenes.length > 1, texto: String(menor.minimo.texto || '') };
}
