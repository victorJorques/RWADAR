/* ---------------------------------------------------------------------
   Recién añadidas (04/11/2026): las mismas reglas que la web
   ---------------------------------------------------------------------
   Copia de altaOferta, ofertaNueva, masNuevasPrimero y
   ofertasRecienAnadidas de `rwadar-site/assets/rwadar-20260820.js`.

   La fecha de alta en el radar es un HECHO (`anadidaEl` de
   transparencia.json), no una nota ni una recomendación:
   - Inicio, «Recién añadidas»: las altas de Principales (la lista que abre
     «Ver todas las ofertas nuevas») de los últimos 30 días, de la más
     nueva a la más antigua y 6 como mucho; sin ninguna, no sale.
   - Ofertas: «Nueva» durante 14 días y el orden «Más nuevas primero».
   Con el catálogo caducado no se enseña nada de esto.
   --------------------------------------------------------------------- */
import { TRANSPARENCIA_POR_SLUG } from './transparencia-contenido';
import { ofertaDestacada } from './destacadas';
import { hoyEspana, diaEspanaMs } from './dia-espana';

export const DIAS_RECIEN = 30;
export const DIAS_NUEVA = 14;
export const MAX_RECIEN = 6;

const dia = /^\d{4}-\d{2}-\d{2}$/;
const fechaValida = (v) => typeof v === 'string' && dia.test(v) &&
  Number.isFinite(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

/* La fecha de alta de la oferta, o '' si no consta. */
export function fechaAlta(oferta, tabla = TRANSPARENCIA_POR_SLUG) {
  const slug = oferta && typeof oferta.slug === 'string' ? oferta.slug : '';
  const e = tabla && slug && Object.prototype.hasOwnProperty.call(tabla, slug) ? tabla[slug] : null;
  return e && fechaValida(e.anadidaEl) ? e.anadidaEl : '';
}

/* La fecha de cada tarjeta de Inicio (21/11/2026, orden de Víctor: «lo que más
   actualizado esté, si la documentación la hemos actualizado o hemos añadido
   la ficha»), como fechaTarjetaInicio de la web: la más reciente entre el
   alta ('anadida'), la verificación del catálogo ('verificada', solo si la
   revisión pudo verificarla: estadoRevision 'actual') y la revisión de su
   documentación ('actualizada'). A igual fecha, en ese orden. Con el catálogo
   caducado, o sin ninguna fecha válida, null. */
export function fechaTarjeta(oferta, { ahora = new Date(), catalogoCaducado = false, tabla = TRANSPARENCIA_POR_SLUG } = {}) {
  const hoy = hoyEspana(ahora); // el día de España, como en la base
  if (catalogoCaducado || !oferta || !hoy) return null;
  const valida = (f) => (fechaValida(f) && f <= hoy ? f : '');
  const candidatas = [['anadida', fechaAlta(oferta, tabla)],
    ['verificada', oferta.estadoRevision === 'actual' ? valida(oferta.verificadaEl) : ''],
    ['actualizada', valida(oferta.documentacion?.revisadaEl)]];
  let mejor = null;
  for (const [tipo, fecha] of candidatas) if (fecha && (!mejor || fecha > mejor.fecha)) mejor = { tipo, fecha };
  return mejor;
}

/* Añadida hace menos de `dias` días, contados en el día de España (hasta el
   08/12/2026, en el día del teléfono). */
export function esNueva(oferta, { ahora = new Date(), catalogoCaducado = false, dias = DIAS_NUEVA, tabla = TRANSPARENCIA_POR_SLUG } = {}) {
  const f = fechaAlta(oferta, tabla), hoy = diaEspanaMs(ahora);
  if (!f || catalogoCaducado || !Number.isFinite(hoy)) return false;
  const d = Math.round((hoy - Date.parse(`${f}T00:00:00Z`)) / 86400000);
  return d >= 0 && d < dias;
}

/* De la más nueva a la más antigua; a igual fecha, por proveedor y título. */
export function compararMasNuevas(tabla = TRANSPARENCIA_POR_SLUG) {
  return (a, b) => fechaAlta(b, tabla).localeCompare(fechaAlta(a, tabla))
    || String(a.plataformaNombre || '').localeCompare(String(b.plataformaNombre || ''), 'es')
    || String(a.titulo || '').localeCompare(String(b.titulo || ''), 'es');
}

export function ordenarMasNuevas(ofertas, tabla = TRANSPARENCIA_POR_SLUG) {
  return (Array.isArray(ofertas) ? ofertas : []).slice().sort(compararMasNuevas(tabla));
}

export function recienAnadidas(ofertas, { ahora = new Date(), catalogoCaducado = false, dias = DIAS_RECIEN, max = MAX_RECIEN,
  tabla = TRANSPARENCIA_POR_SLUG } = {}) {
  if (catalogoCaducado) return [];
  // Sin colección (copia local de pruebas), cuenta como Principales.
  return ordenarMasNuevas((Array.isArray(ofertas) ? ofertas : [])
    .filter((o) => (o?.coleccion ?? 'principales') === 'principales' && esNueva(o, { ahora, dias, tabla })), tabla).slice(0, max);
}

/* Ofertas de Inicio (21/11/2026, como ofertasInicio de la web): las de
   Principales por su fecha de alta, de la más nueva a la más antigua, 6 como
   mucho y sin huecos guardados para las antiguas. A igual fecha, primero las
   de la Selección (las que pasan las 5 comprobaciones) y después por
   proveedor y título. Con el catálogo caducado no sale ninguna. */
export function ofertasDestacadas(ofertas = [], seleccion = [], { catalogoCaducado = false, max = MAX_RECIEN,
  tabla = TRANSPARENCIA_POR_SLUG, ahora = new Date() } = {}) {
  if (catalogoCaducado) return [];
  const enSeleccion = new Set((Array.isArray(seleccion) ? seleccion : []).filter((o) => o && typeof o.slug === 'string').map((o) => o.slug));
  const vistas = new Set();
  // La destacada (lib/destacadas.js), la primera aunque no sea de Principales; como ofertasInicio de la web.
  const destacada = ofertaDestacada(ofertas, { ahora });
  if (destacada) vistas.add(destacada.slug);
  const porFecha = compararMasNuevas(tabla);
  const resto = (Array.isArray(ofertas) ? ofertas : [])
    .filter((o) => o && typeof o.slug === 'string' && (o.coleccion ?? 'principales') === 'principales'
      && !vistas.has(o.slug) && vistas.add(o.slug))
    .sort((a, b) => fechaAlta(b, tabla).localeCompare(fechaAlta(a, tabla))
      || (enSeleccion.has(b.slug) ? 1 : 0) - (enSeleccion.has(a.slug) ? 1 : 0) || porFecha(a, b));
  return (destacada ? [destacada, ...resto] : resto).slice(0, max);
}

/* «Disponibles ahora en España» de Inicio (23/12/2026), como ofertasInicio de la
   web: primero lo que consta disponible en el país elegido, luego con requisitos
   y sin confirmar (lo no disponible, nunca), de lo más al día a lo menos y sin
   repetir tipo de activo mientras se pueda. `estadoDe` da el estado de cada una. */
const ORDEN_ESTADO = { disponible: 0, con_requisitos: 1, sin_confirmar: 2 };
export function ofertasParaInicio(ofertas = [], estadoDe, { max = 3, ahora = new Date(), bloqueada = () => false } = {}) {
  const vistas = new Set();
  const lista = ofertas.filter((o) => o && o.coleccion === 'principales' && !vistas.has(o.slug) && vistas.add(o.slug) && !bloqueada(o))
    .map((o) => ({ o, puesto: ORDEN_ESTADO[estadoDe(o)], fecha: fechaTarjeta(o, { ahora })?.fecha || '' }))
    .filter((x) => x.puesto !== undefined)
    .sort((a, b) => a.puesto - b.puesto || b.fecha.localeCompare(a.fecha) || compararMasNuevas()(a.o, b.o))
    .map((x) => x.o);
  const destacada = ofertaDestacada(ofertas, { ahora });
  const salida = destacada ? [destacada] : [], tipos = new Set(salida.map((o) => o.categoria));
  for (const o of lista) if (salida.length < max && !salida.includes(o) && !tipos.has(o.categoria)) { tipos.add(o.categoria); salida.push(o); }
  for (const o of lista) if (salida.length < max && !salida.includes(o)) salida.push(o);
  return salida;
}
