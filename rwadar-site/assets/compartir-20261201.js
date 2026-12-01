/* Compartir una ficha (01/12/2026, petición de Víctor: «dentro de las ofertas y las plataformas haya como un botón
   para compartir… por WhatsApp, por correo, como por enlace… por ejemplo, en Cartagena»).

   - RWAdarCompartir.html({url, titulo}): la fila «Compartir» (WhatsApp, Correo, Copiar enlace y, si el navegador lo
     tiene, el menú del sistema «Más…»). La usan la web principal (detalle de oferta y de plataforma) y las fichas fijas.
   - Los botones funcionan por delegación: vale para lo que se pinte después.
   - En la Ficha clara (main[data-campana]) se añade sola al final de la página, sin tocar su contenido. Dentro de la
     app no: allí la pone la propia app, con sus botones.
   Sin datos de nadie: el enlace es la dirección pública de la ficha y nada más. */
(function () {
  'use strict';
  var ORIGEN = 'https://rwadar.pages.dev';
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  function valida(url) {
    return typeof url === 'string' && url.indexOf(ORIGEN + '/') === 0 && !/[\s"'<>]/.test(url) && url.length < 400;
  }
  function textoDe(titulo) { return String(titulo || 'RWAdar').replace(/\s+/g, ' ').trim().slice(0, 160) + ' · en RWAdar'; }
  function enlaces(url, titulo) {
    var t = textoDe(titulo);
    return {
      whatsapp: 'https://wa.me/?text=' + encodeURIComponent(t + '\n' + url),
      correo: 'mailto:?subject=' + encodeURIComponent(t) + '&body=' + encodeURIComponent(t + '\n\n' + url)
    };
  }
  function html(o) {
    var url = o && o.url, titulo = o && o.titulo;
    if (!valida(url)) return '';
    var e = enlaces(url, titulo);
    var nativo = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
    return '<section class="compartir' + (o.clase ? ' ' + esc(o.clase) : '') + '" aria-labelledby="compartirTit-' + esc(url.replace(/[^a-z0-9]+/gi, '-')) + '">' +
      '<h3 class="compartir-tit" id="compartirTit-' + esc(url.replace(/[^a-z0-9]+/gi, '-')) + '">Compartir esta ficha</h3>' +
      '<div class="compartir-botones">' +
      '<a class="compartir-b compartir-whatsapp" href="' + esc(e.whatsapp) + '" target="_blank" rel="noopener" aria-label="Compartir por WhatsApp: ' + esc(titulo || '') + '">WhatsApp</a>' +
      '<a class="compartir-b compartir-correo" href="' + esc(e.correo) + '" aria-label="Compartir por correo: ' + esc(titulo || '') + '">Correo</a>' +
      '<button class="compartir-b compartir-copiar" type="button" data-compartir-copiar="' + esc(url) + '">Copiar enlace</button>' +
      (nativo ? '<button class="compartir-b compartir-mas" type="button" data-compartir-nativo="' + esc(url) + '" data-compartir-titulo="' + esc(titulo || '') + '">Más…</button>' : '') +
      '</div><p class="compartir-estado" role="status" aria-live="polite"></p></section>';
  }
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
    var b = ev.target && ev.target.closest && ev.target.closest('[data-compartir-copiar],[data-compartir-nativo]');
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
  /* La Ficha clara de Cartagena 16 (y las que vengan): la fila, al final, fuera de su contenido. */
  function enCampana() {
    var main = document.querySelector('main[data-campana]');
    if (!main || window.ReactNativeWebView || document.querySelector('.compartir-campana')) return;
    var canon = document.querySelector('link[rel="canonical"]');
    var url = canon && canon.getAttribute('href');
    var titulo = (document.querySelector('meta[property="og:title"]') || {}).content || document.title;
    var bloque = html({ url: url, titulo: titulo, clase: 'compartir-campana' });
    if (!bloque) return;
    if (!document.querySelector('link[href="/assets/compartir-20261201.css"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/compartir-20261201.css'; document.head.appendChild(l);
    }
    main.insertAdjacentHTML('afterend', '<div class="compartir-campana-caja">' + bloque + '</div>');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enCampana); else enCampana();
  window.RWAdarCompartir = Object.freeze({ html: html, enlaces: enlaces, ORIGEN: ORIGEN });
})();
