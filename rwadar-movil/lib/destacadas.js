/* ---------------------------------------------------------------------
   Oferta destacada (01/12/2026, lanzamiento de Cartagena 16; orden de
   Víctor: «ponla en inicio en la portada en primera plana de ofertas»).
   Copia de OFERTA_DESTACADA y FICHAS_PROPIAS de
   `rwadar-site/assets/rwadar-20260820.js`.

   - Sale la primera en Inicio con la etiqueta «Destacada» mientras esté en
     el catálogo vigente y hasta el día `hasta`. No hay pago ni es una
     recomendación (Transparencia comercial).
   - Su ficha es la «Ficha clara» revisada con Hausera, publicada en la web
     (/campanas/cartagena-16/): la app la abre dentro, en una vista web.
   --------------------------------------------------------------------- */
import { hoyEspana } from './dia-espana';

export const OFERTA_DESTACADA = Object.freeze({ slug: 'hausera-cartagena-16', hasta: '2026-12-23',
  colabora: 'Hausera colabora con RWAdar facilitando su documentación oficial. No hay pago: RWAdar no cobra por la ficha ni recibe dinero de las inversiones.' });
export const FICHAS_PROPIAS = Object.freeze({
  'hausera-cartagena-16': 'https://rwadar.pages.dev/campanas/cartagena-16/',
});

/* El día de España (lib/dia-espana.js): «hasta el 23/12» acaba a las 00:00 de España del 24/12. */
const hoyIso = (ahora) => hoyEspana(ahora) || '';

/* La oferta destacada si está en la lista y el catálogo vale; si no, null. */
export function ofertaDestacada(ofertas = [], { ahora = new Date(), catalogoCaducado = false } = {}) {
  const hoy = hoyIso(ahora);
  if (catalogoCaducado || !hoy || hoy > OFERTA_DESTACADA.hasta) return null;
  return (Array.isArray(ofertas) ? ofertas : []).find((o) => o && o.slug === OFERTA_DESTACADA.slug) || null;
}

export const esDestacada = (oferta) => !!oferta && oferta.slug === OFERTA_DESTACADA.slug;

/* La dirección de la ficha propia de una oferta, o null. */
export function fichaPropia(oferta) {
  const slug = oferta && typeof oferta.slug === 'string' ? oferta.slug : '';
  return slug && Object.prototype.hasOwnProperty.call(FICHAS_PROPIAS, slug) ? FICHAS_PROPIAS[slug] : null;
}
