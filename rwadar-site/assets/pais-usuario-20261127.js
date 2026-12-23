/* ---------------------------------------------------------------------
   País de residencia del usuario (27/11/2026). La web deja de mirar solo
   España: cada oferta dice su disponibilidad para el país que elija quien
   mira (motor común con la app: disponibilidad-pais-20261127.js).

   - País detectado por la conexión (Cloudflare, /cdn-cgi/trace, sin pedir
     permisos de ubicación): solo orientativo.
   - El que elija el usuario manda y se guarda en este navegador.
   - Sin nada: España, como hasta ahora.
   Los textos se escriben en castellano y los traduce el diccionario común
   (nombres de países y estados incluidos); los datos con versión inglesa
   (nota, requisito) llevan las dos y la hoja de estilos enseña la de su idioma.
   --------------------------------------------------------------------- */
(function () {
  'use strict';
  const CLAVE = 'rwadar-pais-residencia';
  const motor = () => (typeof window !== 'undefined' && window.RWAdarDisponibilidad) || null;
  let estado = { codigo: 'ES', origen: 'defecto' };
  const oyentes = [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fechaES = iso => /^\d{4}-\d{2}-\d{2}$/.test(String(iso || '')) ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
  const https = u => /^https:\/\//.test(String(u || '')) ? String(u) : '';

  function avisar() { for (const f of oyentes.slice()) { try { f(estado); } catch (e) { /* un oyente no rompe a los demás */ } } }
  function leerGuardado() {
    try {
      const m = motor(), c = m && m.normalizarCodigo(localStorage.getItem(CLAVE));
      if (c) { estado = { codigo: c, origen: 'elegido' }; return true; }
    } catch (e) { /* almacenamiento bloqueado: se queda el de por defecto */ }
    return false;
  }
  function elegir(codigo) {
    const m = motor(), c = m && m.normalizarCodigo(codigo);
    if (!c) return false;
    estado = { codigo: c, origen: 'elegido' };
    try { localStorage.setItem(CLAVE, c); } catch (e) { /* sin guardar: vale para esta visita */ }
    avisar();
    return true;
  }
  function detectar() {
    if (estado.origen === 'elegido' || typeof fetch !== 'function') return;
    fetch('/cdn-cgi/trace', { cache: 'no-store', credentials: 'omit' })
      .then(r => (r.ok ? r.text() : ''))
      .then(t => {
        const m = motor(), c = m && m.paisDesdeTrace(t);
        if (c && estado.origen !== 'elegido') { estado = { codigo: c, origen: 'detectado' }; avisar(); }
      })
      .catch(() => { /* sin red o servidor local: España por defecto */ });
  }

  const nombre = c => { const m = motor(); return m ? m.nombrePais(c || estado.codigo, 'es') : 'España'; };
  /* {estado, requisito, requisitoEn}: sin motor, lo de siempre (España desde disponibleEs). */
  function estadoOferta(o) {
    const m = motor();
    if (m) return m.estadoEnPais(o, estado.codigo);
    const es = o && o.disponibleEs;
    return { estado: estado.codigo === 'ES' && es === true ? 'disponible' : estado.codigo === 'ES' && es === false ? 'no_disponible' : 'sin_confirmar', requisito: '', requisitoEn: '' };
  }
  const etiqueta = e => { const m = motor(); return m ? m.etiquetaEstado(e, 'es') : 'Sin confirmar'; };
  const tieneReglas = o => { const m = motor(); return !!(m && m.disponibilidadDe(o)); };
  const accesible = o => { const e = estadoOferta(o).estado; return e === 'disponible' || e === 'con_requisitos'; };

  /* La ficha ampliada (27/11/2026): arriba, tu país y su estado en una tarjeta; debajo, los países por grupo
     como chips; las fuentes, plegadas. Los datos con versión inglesa llevan las dos (la hoja enseña la suya). */
  function detalleHtml(o) {
    const m = motor();
    if (!m) return '';
    const es = m.detalleDisponibilidad(o, estado.codigo, 'es'), en = m.detalleDisponibilidad(o, estado.codigo, 'en');
    const dos = (a, b) => a === b ? esc(a) : '<span data-es lang="es">' + esc(a) + '</span><span data-en lang="en">' + esc(b) + '</span>';
    const chips = nombres => '<ul class="disp-chips">' + nombres.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>';
    const grupo = (clase, titulo, nombres, extra) => nombres.length ? '<div class="disp-grupo ' + clase + '"><h4>' + titulo + '</h4>' + chips(nombres) + (extra || '') + '</div>' : '';
    const reglas = tieneReglas(o);
    const fuentes = es.fuentes.filter(f => https(f.url));
    return '<section class="escaparate-dialogo-seccion disp-pais" aria-labelledby="dispPaisTit">' +
      '<h3 id="dispPaisTit">Disponibilidad por país</h3>' +
      '<div class="disp-tarjeta disp-' + es.estado + '">' +
        '<p class="disp-tarjeta-cab"><span class="disp-tarjeta-pais">' + esc(es.nombre) + '</span><span class="disp-pill">' + esc(es.texto) + '</span></p>' +
        (es.requisito ? '<p class="disp-tarjeta-txt">' + dos(es.requisito, en.requisito) + '</p>' : '') +
        (es.estado === 'sin_confirmar' ? '<p class="disp-tarjeta-txt">No hay información oficial suficiente para tu país. No suponemos que esté disponible solo porque no aparezca excluido.</p>' : '') +
      '</div>' +
      (reglas ? (es.nota ? '<p class="disp-nota">' + dos(es.nota, en.nota) + '</p>' : '') +
        '<div class="disp-grupos">' + grupo('disp-g-si', 'Países admitidos', es.admitidos) +
          es.conRequisitos.map((r, i) => grupo('disp-g-req', 'Con requisitos', r.paises, r.requisito === es.requisito ? '' : '<p class="disp-grupo-txt">' + dos(r.requisito, en.conRequisitos[i].requisito) + '</p>')).join('') +
          grupo('disp-g-no', 'Países excluidos', es.excluidos) + '</div>' +
        (fuentes.length ? '<details class="disp-fuentes"><summary><span>Ver fuentes</span> <span class="disp-num">' + fuentes.length + '</span></summary><ol>' +
          fuentes.map(f => '<li><p class="disp-fuente-cab"><a href="' + esc(f.url) + '" target="_blank" rel="noopener nofollow"><span>' + esc(f.titulo) + '</span> ↗</a>' +
            (fechaES(f.consultadaEl) ? '<span class="disp-fecha">' + fechaES(f.consultadaEl) + '</span>' : '') + '</p>' +
            '<blockquote lang="und" translate="no">' + esc(f.literal) + '</blockquote></li>').join('') + '</ol></details>' : '')
        : '<p class="disp-nota">Esta oferta todavía no tiene la comprobación por país.</p>') +
      '<p class="disp-aviso">La disponibilidad depende de tu país de residencia, no de dónde te conectes. Compruébala siempre en la fuente antes de decidir.</p>' +
      '</section>';
  }

  leerGuardado();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', detectar);
  else detectar();

  /* Un enlace compartido lleva el país: vale para esta visita y no cambia lo guardado (23/12/2026). */
  function verDesdeEnlace(codigo) {
    const m = motor(), c = m && codigo && m.normalizarCodigo(codigo);
    if (c) estado = { codigo: c, origen: 'elegido' };
  }

  window.RWAdarPais = {
    codigo: () => estado.codigo, origen: () => estado.origen, nombre, elegir, alCambiar: f => { if (typeof f === 'function') oyentes.push(f); },
    estadoOferta, etiqueta, tieneReglas, accesible, verDesdeEnlace, detalleHtml,
  };
})();
