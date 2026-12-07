/* ---------------------------------------------------------------------
   Plataformas: los filtros y la tabla de la web (07/12/2026)
   ---------------------------------------------------------------------
   Víctor, 07/12/2026: «toda la app, no dejes ninguna pestaña ni ninguna
   parte por copiar». La web del móvil tiene, en Plataformas, el botón
   «Filtros» (región, tipo de inversor, mínimo y orden) y la vista «Tabla»
   (tipo de activo × quién puede entrar). Aquí está la misma regla que
   `filtered()` y `renderMatrix()` de rwadar-site/assets/rwadar-20260820.js,
   sin nada que pintar: se puede probar sola.
   --------------------------------------------------------------------- */
import { COLOR_CATEGORIA } from './tema';
import { ordenarPlataformasMasNuevas } from './orden-plataformas';

/* Los valores del catálogo y, a su lado, el texto del desplegable de la web. */
export const ACCESOS = Object.freeze(['Minorista', 'Acreditado', 'Institucional', 'Empresas']);
export const TICKETS = Object.freeze(['Bajo', 'Medio', 'Alto', 'No aplica']);
export const etiquetaAcceso = (acceso) => (acceso === 'Acreditado' ? 'Inversor acreditado' : acceso);
export const etiquetaTicket = (ticket) => (ticket === 'No aplica' ? 'Mínimo: no aplica' : `Mínimo ${String(ticket).toLowerCase()}`);

export const ORDENES_PLATAFORMAS = Object.freeze([
  ['nuevas', 'Más nuevas primero'],
  ['nombre', 'Por nombre (A-Z)'],
]);

export const FILTROS_VACIOS = Object.freeze({ region: '', acceso: '', ticket: '' });

/* A quién deja entrar, o '' si la revisión no pudo comprobarlo (la columna
   «Sin comprobar» de la tabla). Es `accesoClasificado` de la web. */
export function accesoClasificado(plataforma) {
  if (!plataforma) return '';
  if (plataforma.verificacionLocal?.acceso?.estado === 'no_verificable') return '';
  return plataforma.acceso || '';
}

/* Las regiones que hay en el catálogo, por orden alfabético (web: rellenaRegiones). */
export function regionesDe(plataformas = []) {
  const vistas = new Set((Array.isArray(plataformas) ? plataformas : []).map((p) => p && p.region).filter(Boolean));
  return [...vistas].sort((a, b) => a.localeCompare(b, 'es'));
}

/* Cuántos de los tres filtros están puestos: la cifra del botón «Filtros». */
export function filtrosActivos(filtros = FILTROS_VACIOS) {
  return [filtros.region, filtros.acceso, filtros.ticket].filter(Boolean).length;
}

export function cumpleFiltros(plataforma, filtros = FILTROS_VACIOS) {
  if (filtros.region && plataforma.region !== filtros.region) return false;
  if (filtros.acceso && accesoClasificado(plataforma) !== filtros.acceso) return false;
  if (filtros.ticket && plataforma.ticket !== filtros.ticket) return false;
  return true;
}

const porNombre = (a, b) => String(a?.nombre || '').localeCompare(String(b?.nombre || ''), 'es');

/* «Más nuevas primero» (el de siempre) o «Por nombre (A-Z)». */
export function ordenarPlataformas(plataformas, orden = 'nuevas') {
  return orden === 'nombre'
    ? (Array.isArray(plataformas) ? plataformas : []).slice().sort(porNombre)
    : ordenarPlataformasMasNuevas(plataformas);
}

/* La tabla: una fila por tipo de activo (todas, aunque queden vacías, como en
   la web) y una columna por tipo de inversor más «Sin comprobar». Las
   plataformas de cada celda conservan el orden en que llegan. */
export function matrizPlataformas(plataformas = [], categorias = Object.keys(COLOR_CATEGORIA)) {
  const columnas = [...ACCESOS, ''];
  const lista = Array.isArray(plataformas) ? plataformas : [];
  return {
    columnas: columnas.map((acceso) => ({ acceso, titulo: acceso || 'Sin comprobar' })),
    filas: categorias.map((categoria) => ({
      categoria,
      celdas: columnas.map((acceso) => lista.filter((p) => p.categoria === categoria && accesoClasificado(p) === acceso)),
    })),
  };
}
