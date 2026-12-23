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
  const CLAVE = 'rwadar-pais-residencia', CLAVE_SOLO = 'rwadar-solo-disponibles';
  const motor = () => (typeof window !== 'undefined' && window.RWAdarDisponibilidad) || null;
  let estado = { codigo: 'ES', origen: 'defecto' };
  let soloAccesibles = false;
  const oyentes = [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fechaES = iso => /^\d{4}-\d{2}-\d{2}$/.test(String(iso || '')) ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
  const https = u => /^https:\/\//.test(String(u || '')) ? String(u) : '';

  function avisar() { for (const f of oyentes.slice()) { try { f(estado); } catch (e) { /* un oyente no rompe a los demás */ } } }
  /* El filtro «Solo las disponibles» también se recuerda (23/12/2026): antes se perdía al recargar. */
  function ponerSolo(v) {
    soloAccesibles = !!v;
    try { if (soloAccesibles) localStorage.setItem(CLAVE_SOLO, '1'); else localStorage.removeItem(CLAVE_SOLO); } catch (e) { /* vale para esta visita */ }
    avisar();
  }
  function leerGuardado() {
    try { soloAccesibles = localStorage.getItem(CLAVE_SOLO) === '1'; } catch (e) { /* sin guardar */ }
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
  const pasaFiltro = o => !soloAccesibles || accesible(o);

  /* El selector de la cabecera de Ofertas: país (con «detectado por tu conexión») y el filtro. */
  function montarSelector(caja) {
    const m = motor();
    if (!caja || !m) return;
    const opciones = m.listaPaises('es').map(p => '<option value="' + p.codigo + '"' + (p.codigo === estado.codigo ? ' selected' : '') + '>' + esc(p.nombre) + '</option>').join('');
    caja.innerHTML = '<label class="of-sel of-sel--pais" for="emiPais"><span aria-hidden="true">' + bandera(estado.codigo) + '</span>' +
      '<select id="emiPais" autocomplete="country" aria-label="Tu país de residencia"' + (estado.origen === 'detectado' ? ' aria-describedby="emiPaisNota"' : '') + '>' + opciones + '</select></label>' + (estado.origen === 'detectado' ? '<p class="emis-pais-nota" id="emiPaisNota">Detectado por tu conexión. Si resides en otro país, cámbialo.</p>' : '');
    const s = caja.querySelector('#emiPais');
    if (s) s.addEventListener('change', () => elegir(s.value));
  }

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

  /* El país en Inicio y en las cabeceras (23/12/2026): una línea con la bandera, el país y «Cambiar», y una cápsula
     con la bandera y el código. El desplegable va encima, invisible, para que sea el del teléfono. */
  const bandera = c => /^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map(x => 0x1F1E6 + x.charCodeAt(0) - 65)) : '';
  const selector = () => '<select data-pais-cambio autocomplete="country" aria-label="Tu país de residencia">' + motor().listaPaises('es')
    .map(p => '<option value="' + p.codigo + '"' + (p.codigo === estado.codigo ? ' selected' : '') + '>' + esc(p.nombre) + '</option>').join('') + '</select>';
  const CHEVRON = '<svg class="cab-pais-fl" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function lineaInicioHtml(accesibles) {
    if (!motor()) return '';
    return '<p class="ini-pais-linea"><span class="ini-pais-pre">Mostrando ofertas para</span> <label class="ini-pais-otro"><span aria-hidden="true">' + bandera(estado.codigo) + '</span> <b>' + esc(nombre()) + '</b>' +
      '<span class="solo-lector">Cambiar</span>' + CHEVRON + selector() + '</label>' +
      (accesibles == null ? '' : accesibles ? ' <span class="ini-pais-nota"><b>' + accesibles + '</b> <span>' + (accesibles === 1 ? 'oferta a tu alcance' : 'ofertas a tu alcance') + '</span></span>'
        : ' <span class="ini-pais-nota"><span>Aún sin ofertas confirmadas: te enseñamos las demás.</span></span>') + '</p>' +
      (estado.origen === 'detectado' ? '<p class="ini-pais-det">País detectado por tu conexión. Tócalo para cambiarlo.</p>' : '');
  }
  const cabeceraHtml = () => (motor() ? '<label class="cab-pais-chip"><span aria-hidden="true">' + bandera(estado.codigo) + '</span><span class="cab-pais-nombre" aria-hidden="true">' + esc(nombre()) + '</span><span class="cab-pais-cod" translate="no" aria-hidden="true">' + esc(estado.codigo) + '</span>' + CHEVRON + selector() + '</label>' : '');
  function montarCambio(caja) {
    const s = caja && caja.querySelector && caja.querySelector('[data-pais-cambio]');
    if (s) s.addEventListener('change', () => elegir(s.value));
  }

  leerGuardado();
  if (typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', detectar);
  else detectar();

  /* Un enlace compartido lleva el país y el filtro: valen para esta visita y no cambian lo guardado (23/12/2026). */
  function verDesdeEnlace(codigo, solo) {
    const m = motor(), c = m && codigo && m.normalizarCodigo(codigo);
    if (c) estado = { codigo: c, origen: 'elegido' };
    if (solo) soloAccesibles = true;
  }

  window.RWAdarPais = {
    codigo: () => estado.codigo, origen: () => estado.origen, nombre, elegir, alCambiar: f => { if (typeof f === 'function') oyentes.push(f); },
    estadoOferta, etiqueta, tieneReglas, accesible, pasaFiltro, soloAccesibles: () => soloAccesibles,
    ponerSoloAccesibles: v => { if (!!v !== soloAccesibles) ponerSolo(v); },
    montarSelector, verDesdeEnlace, detalleHtml, lineaInicioHtml, cabeceraHtml, montarCambio, bandera,
  };
})();
