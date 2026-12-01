/* Compartir una ficha (01/12/2026, petición de Víctor: «un botón compartir… se pulse y salga WhatsApp con el icono de
   WhatsApp, correo con el icono de gmail y copiar enlace con el icono de copiar enlace… y que esté al principio, cuando
   abres la ficha»).

   - RWAdarCompartir.html({url, titulo}): el botón «Compartir», que despliega WhatsApp, Correo y Copiar enlace (y, donde
     el navegador lo tenga, «Más opciones»), cada una con su icono y su nombre. Es un <details>: se abre y se cierra sin
     JavaScript; copiar el enlace sí lo necesita. Lo usan la web principal (al principio del detalle de cada oferta y
     plataforma), las fichas fijas (lo genera rwadar-fichas.js con este mismo archivo) y la Ficha clara.
   - En la Ficha clara (main[data-campana]) se pone solo, arriba, sin tocar su contenido. Dentro de la app no: allí lo
     pone la propia app.
   Sin datos de nadie: el enlace es la dirección pública de la ficha y nada más.

   Medición (migración 42, 01/12/2026, petición de Víctor: «que cuantifique también las entradas… las del link… y las
   compartidas»): el enlace que sale lleva por dónde salió (?via=whatsapp, correo, enlace u otro) y cada vez que alguien
   elige una opción la página recibe el evento «rwadar:compartir» ({via}). Las páginas que miden (la Ficha clara) lo
   cuentan como suma por día; las demás lo ignoran. Ni quién comparte ni con quién. */
(function (global) {
  'use strict';
  var ORIGEN = 'https://rwadar.pages.dev';
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  function valida(url) {
    return typeof url === 'string' && url.indexOf(ORIGEN + '/') === 0 && !/[\s"'<>]/.test(url) && url.length < 400;
  }
  var VIAS = ['whatsapp', 'correo', 'enlace', 'otro'];
  function sinVia(url) { return String(url).replace(/([?&])via=[^&#]*&?/, '$1').replace(/[?&](#|$)/, '$1'); }
  function conVia(url, via) {
    var u = sinVia(url), i = u.indexOf('#'), h = i < 0 ? '' : u.slice(i); u = i < 0 ? u : u.slice(0, i);
    return u + (u.indexOf('?') < 0 ? '?' : '&') + 'via=' + via + h;
  }
  function textoDe(titulo) { return String(titulo || 'RWAdar').replace(/\s+/g, ' ').trim().slice(0, 160) + ' · en RWAdar'; }
  function enlaces(url, titulo) {
    var t = textoDe(titulo);
    return {
      whatsapp: 'https://wa.me/?text=' + encodeURIComponent(t + '\n' + conVia(url, 'whatsapp')),
      correo: 'mailto:?subject=' + encodeURIComponent(t) + '&body=' + encodeURIComponent(t + '\n\n' + conVia(url, 'correo')),
      enlace: conVia(url, 'enlace'),
      otro: conVia(url, 'otro')
    };
  }
  /* Iconos en SVG, sin pedir nada fuera: los logos reales de WhatsApp (trazado oficial de Simple Icons 16.39.0, CC0) y de
     Gmail (icono de 2020, Wikimedia Commons: File:Gmail_icon_(2020).svg), y los genéricos de compartir, enlace y más. */
  var ICONOS = {
    compartir: '<svg class="compartir-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3" fill="currentColor"/><circle cx="6" cy="12" r="3" fill="currentColor"/><circle cx="18" cy="19" r="3" fill="currentColor"/><path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
    whatsapp: '<svg class="compartir-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="#25D366" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
    correo: '<svg class="compartir-ico" viewBox="52 42 88 66" aria-hidden="true" focusable="false"><path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/><path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/><path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/><path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/></svg>',
    enlace: '<svg class="compartir-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.8 5.8" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.4-1.4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    mas: '<svg class="compartir-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>'
  };
  function html(o) {
    var url = o && o.url, titulo = (o && o.titulo) || '';
    if (!valida(url)) return '';
    var e = enlaces(url, titulo);
    var nativo = o && o.nativo === true;
    return '<details class="compartir' + (o.clase ? ' ' + esc(o.clase) : '') + '">' +
      '<summary class="compartir-boton" aria-label="Compartir esta ficha">' + ICONOS.compartir + '<span>Compartir</span></summary>' +
      '<div class="compartir-menu">' +
      '<a class="compartir-op" href="' + esc(e.whatsapp) + '" target="_blank" rel="noopener" data-compartir-via="whatsapp" aria-label="Compartir por WhatsApp: ' + esc(titulo) + '">' + ICONOS.whatsapp + '<span>WhatsApp</span></a>' +
      '<a class="compartir-op" href="' + esc(e.correo) + '" data-compartir-via="correo" aria-label="Compartir por correo: ' + esc(titulo) + '">' + ICONOS.correo + '<span>Correo</span></a>' +
      '<button class="compartir-op" type="button" data-compartir-via="enlace" data-compartir-copiar="' + esc(e.enlace) + '">' + ICONOS.enlace + '<span>Copiar enlace</span></button>' +
      (nativo ? '<button class="compartir-op" type="button" data-compartir-via="otro" data-compartir-nativo="' + esc(e.otro) + '" data-compartir-titulo="' + esc(titulo) + '">' + ICONOS.mas + '<span>Más opciones</span></button>' : '') +
      '<p class="compartir-estado" role="status" aria-live="polite"></p></div></details>';
  }
  var api = { html: html, enlaces: enlaces, conVia: conVia, sinVia: sinVia, VIAS: VIAS, ICONOS: ICONOS, ORIGEN: ORIGEN };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  if (typeof document === 'undefined') return;

  var hayNativo = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  function htmlNavegador(o) { var x = {}; for (var k in o) x[k] = o[k]; x.nativo = hayNativo; return html(x); }
  function estado(boton, texto) {
    var s = boton.closest('.compartir'); var p = s && s.querySelector('.compartir-estado');
    if (p) { p.textContent = texto; setTimeout(function () { if (p.textContent === texto) p.textContent = ''; }, 4000); }
  }
  function copiarAntiguo(url) {
    var t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.className = 'compartir-oculto';
    document.body.appendChild(t); t.select(); var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(t); return ok;
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    // Pulsar fuera cierra el desplegable.
    document.querySelectorAll('details.compartir[open]').forEach(function (d) { if (!d.contains(t)) d.removeAttribute('open'); });
    // Se eligió una opción: la página que mide lo cuenta (solo «por dónde»).
    var op = t && t.closest && t.closest('[data-compartir-via]');
    var via = op && op.getAttribute('data-compartir-via');
    if (via && VIAS.indexOf(via) >= 0) {
      try { global.dispatchEvent(new CustomEvent('rwadar:compartir', { detail: { via: via } })); } catch (err) { /* navegador antiguo */ }
    }
    var b = t && t.closest && t.closest('[data-compartir-copiar],[data-compartir-nativo]');
    if (!b) return;
    var url = b.getAttribute('data-compartir-copiar') || b.getAttribute('data-compartir-nativo');
    if (!valida(url)) return;
    if (b.hasAttribute('data-compartir-nativo')) {
      var titulo = b.getAttribute('data-compartir-titulo') || 'RWAdar';
      navigator.share({ title: titulo, text: textoDe(titulo), url: url }).catch(function () {});
      return;
    }
    var hecho = function () { estado(b, 'Enlace copiado'); };
    var fallo = function () { estado(b, copiarAntiguo(url) ? 'Enlace copiado' : 'No se pudo copiar: ' + url); };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') navigator.clipboard.writeText(url).then(hecho, fallo);
    else fallo();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') document.querySelectorAll('details.compartir[open]').forEach(function (d) { d.removeAttribute('open'); });
  });
  /* Las fichas fijas traen el botón hecho (sin «Más opciones»); aquí se añade si el navegador lo tiene. */
  function completarFijas() {
    if (!hayNativo) return;
    document.querySelectorAll('details.compartir .compartir-menu').forEach(function (m) {
      if (m.querySelector('[data-compartir-nativo]')) return;
      var c = m.querySelector('[data-compartir-copiar]'); if (!c) return;
      var titulo = (document.querySelector('meta[property="og:title"]') || {}).content || document.title;
      c.insertAdjacentHTML('afterend', '<button class="compartir-op" type="button" data-compartir-via="otro" data-compartir-nativo="' + esc(conVia(c.getAttribute('data-compartir-copiar'), 'otro')) +
        '" data-compartir-titulo="' + esc(titulo) + '">' + ICONOS.mas + '<span>Más opciones</span></button>');
    });
  }
  /* La Ficha clara de Cartagena 16 (y las que vengan): el botón arriba, antes de su contenido, sin tocarlo. */
  function enCampana() {
    var main = document.querySelector('main[data-campana]');
    if (!main || window.ReactNativeWebView || document.querySelector('.compartir-campana')) return;
    var canon = document.querySelector('link[rel="canonical"]');
    var url = canon && canon.getAttribute('href');
    var titulo = (document.querySelector('meta[property="og:title"]') || {}).content || document.title;
    var bloque = htmlNavegador({ url: url, titulo: titulo, clase: 'compartir-campana' });
    if (bloque) main.insertAdjacentHTML('beforebegin', '<div class="compartir-campana-caja">' + bloque + '</div>');
  }
  function iniciar() { completarFijas(); enCampana(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  global.RWAdarCompartir = Object.freeze({ html: htmlNavegador, enlaces: enlaces, conVia: conVia, sinVia: sinVia, ORIGEN: ORIGEN });
})(typeof window !== 'undefined' ? window : this);
