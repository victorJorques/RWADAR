/* Mudanza de rwadar.pages.dev a rwadar.app (06/12/2026).
   El servidor (mudanzaDominio, rwadar-acceso/servidor.mjs) da esta página
   puente a quien abre una página en la dirección antigua, y también en
   /traslado de la nueva. Aquí:
   - En rwadar.pages.dev: si es la web instalada en la pantalla de inicio, se
     queda (cookie rwadar-quedarse y recarga: sus notificaciones son de esta
     dirección). Si no, se lleva lo que guarda este navegador (favoritos,
     idioma, país, avisos leídos y progreso de la Academy; nunca la sesión ni
     la marca de las notificaciones) en el fragmento, que no llega a ningún
     servidor, y abre la misma página en rwadar.app.
   - En rwadar.app/traslado: guarda esos datos sin pisar lo que ya haya (los
     favoritos se suman), borra el fragmento y abre la página pedida. */
(function () {
  'use strict';
  var NUEVO = 'https://rwadar.app';
  var CLAVES = ['rwadar.favoritos.v1', 'rwadar.idioma', 'rwadar-pais-residencia', 'rwadar.novedades.vista',
    'rwadar.avisos.leidos.publicos.v1'];
  var PREFIJOS = ['rwadar.favoritos.v1:', 'rwadar.academy.v1:', 'rwadar.avisos.leidos.v1:'];
  var MAX = 6000;
  function vale(clave) {
    if (CLAVES.indexOf(clave) >= 0) return true;
    for (var i = 0; i < PREFIJOS.length; i++) if (clave.indexOf(PREFIJOS[i]) === 0 && clave.length < 120) return true;
    return false;
  }
  function rutaSegura(r) {
    return typeof r === 'string' && r.charAt(0) === '/' && r.charAt(1) !== '/' && r.indexOf('\\') < 0 && r.length < 2000 ? r : '/';
  }
  function b64(texto) { return btoa(unescape(encodeURIComponent(texto))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deb64(texto) { return decodeURIComponent(escape(atob(texto.replace(/-/g, '+').replace(/_/g, '/')))); }
  /* Favoritos: {"empresas":[…],"ofertas":[…]}; se suman sin repetir. */
  function unirFavoritos(antes, nuevos) {
    try {
      var a = JSON.parse(antes), b = JSON.parse(nuevos);
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return antes;
      ['empresas', 'ofertas'].forEach(function (tipo) {
        if (!Array.isArray(b[tipo])) return;
        if (!Array.isArray(a[tipo])) a[tipo] = [];
        b[tipo].forEach(function (x) { if (a[tipo].indexOf(x) < 0) a[tipo].push(x); });
      });
      return JSON.stringify(a);
    } catch (e) { return antes; }
  }

  var aqui = location.pathname + location.search + location.hash;
  if (location.hostname === 'rwadar.pages.dev') {
    var instalada = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    if (instalada) {
      document.cookie = 'rwadar-quedarse=1; Max-Age=31536000; Path=/; Secure; SameSite=Lax';
      location.reload();
      return;
    }
    var datos = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var clave = localStorage.key(i);
        if (clave && vale(clave)) datos[clave] = localStorage.getItem(clave);
      }
    } catch (e) { datos = {}; }
    var empaquetado = Object.keys(datos).length ? b64(JSON.stringify(datos)) : '';
    location.replace(empaquetado && empaquetado.length <= MAX
      ? NUEVO + '/traslado#d=' + empaquetado + '&r=' + encodeURIComponent(aqui)
      : NUEVO + aqui);
    return;
  }

  if (location.pathname !== '/traslado') return;
  var partes = {};
  location.hash.slice(1).split('&').forEach(function (p) {
    var i = p.indexOf('=');
    if (i > 0) partes[p.slice(0, i)] = p.slice(i + 1);
  });
  var destino = '/';
  try { destino = rutaSegura(decodeURIComponent(partes.r || '/')); } catch (e) { destino = '/'; }
  try {
    if (partes.d && partes.d.length <= MAX) {
      var recibidos = JSON.parse(deb64(partes.d));
      if (recibidos && typeof recibidos === 'object' && !Array.isArray(recibidos)) {
        Object.keys(recibidos).forEach(function (clave) {
          var valor = recibidos[clave];
          if (!vale(clave) || typeof valor !== 'string' || valor.length > MAX) return;
          var actual = localStorage.getItem(clave);
          if (actual === null) localStorage.setItem(clave, valor);
          else if (clave.indexOf('rwadar.favoritos.v1') === 0) localStorage.setItem(clave, unirFavoritos(actual, valor));
        });
      }
    }
  } catch (e) { /* sin datos: se abre la página igual */ }
  location.replace(destino);
})();
