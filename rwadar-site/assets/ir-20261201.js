/* Página puente hacia la web de un proveedor (01/12/2026, lanzamiento de Cartagena 16). Deja que el medidor de visitas
   (analitica-20260927.js) cuente la visita y sigue al destino del enlace [data-ir-destino], que solo puede ser HTTPS.
   Sin JavaScript, la meta refresh lleva al mismo sitio a los 3 segundos y el enlace queda a la vista. */
(() => {
  'use strict';
  const enlace = document.querySelector('a[data-ir-destino]');
  if (!enlace) return;
  let destino;
  try { destino = new URL(enlace.href); } catch (_) { return; }
  if (destino.protocol !== 'https:' || destino.username || destino.password) return;
  const ir = () => location.replace(destino.href);
  // El medidor manda la visita al cargar la página; se le dan 1,2 s (o lo que tarde «load», si es menos de 2,5 s).
  let hecho = false;
  const una = () => { if (!hecho) { hecho = true; ir(); } };
  window.addEventListener('load', () => setTimeout(una, 1200), { once: true });
  setTimeout(una, 2500);
})();
