/* Cabecera única (23/12/2026, prototipo navegable de Víctor): el menú de país, los dos avisos que lo acompañan (idioma y
   «en revisión») y la cuenta. En Inicio el país lo lleva pais-usuario (RWAdarPais); en las demás páginas, este archivo.
   El país y el idioma van aparte: elegir país nunca cambia el idioma, solo lo ofrece. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const CLAVE = 'rwadar-pais-residencia', CUENTA = 'rwadar-con-cuenta', POPULARES = ['ES', 'MX', 'AR', 'CO', 'US'], DE_INGLES = new Set(['US', 'GB', 'IE', 'AU', 'NZ', 'CA', 'SG', 'IN', 'ZA']);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const enIngles = () => document.documentElement.lang === 'en', di = (es, en) => (enIngles() ? en : es);
  let datos = null, pidiendo = null;
  const pedir = () => (datos ? Promise.resolve(datos) : (pidiendo = pidiendo || fetch('/datos/cabecera.json', { credentials: 'omit' })
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(d => (datos = d)).catch(e => { pidiendo = null; throw e; })));
  const leer = (c, donde = 'localStorage') => { try { return window[donde].getItem(c) || ''; } catch (e) { return ''; } };
  const guardar = (c, v, donde = 'localStorage') => { try { window[donde].setItem(c, v); } catch (e) { /* vale para esta página */ } };

  let propio = /^[A-Z]{2}$/.test(leer(CLAVE)) ? leer(CLAVE) : 'ES', abierto = null;
  const codigo = () => (window.RWAdarPais ? window.RWAdarPais.codigo() : propio);
  const ficha = c => datos && datos.paises.find(x => x[0] === c);
  const nombre = (c, idioma = enIngles() ? 'en' : 'es') => { const p = ficha(c); if (p) return p[idioma === 'en' ? 2 : 1];
    try { return new Intl.DisplayNames([idioma], { type: 'region' }).of(c); } catch (e) { return c; } };
  /* Lo que se sabe de cada país, contado en el catálogo publicado. Si no hay nada confirmado, se dice. */
  function notaPais(c) {
    const p = ficha(c); if (!p) return '';
    if (!p[3] && !p[4]) return di('Aún sin ofertas confirmadas', 'No offers confirmed yet');
    return [p[3] ? p[3] + di(p[3] === 1 ? ' disponible' : ' disponibles', ' available') : '', p[4] ? p[4] + di(' con requisitos', ' with requirements') : ''].filter(Boolean).join(' · ');
  }
  /* La bandera del país, con sus dos letras (donde el sistema no trae banderas, se ven las letras). */
  const bandera = c => (/^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map(l => 127397 + l.charCodeAt(0))) : '');
  function pintarPais() {
    const c = codigo(), n = nombre(c);
    for (const caja of document.querySelectorAll('[data-cab-pais]')) {
      let b = caja.querySelector('.cb-pais-btn');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'cb-pais-btn'; b.innerHTML = '<i aria-hidden="true"></i><span translate="no"></span>'; b.setAttribute('aria-expanded', 'false'); caja.append(b); }
      b.querySelector('span').textContent = n; b.dataset.codigo = c;
      const i = b.querySelector('i'); if (i) i.textContent = bandera(c);
      b.setAttribute('aria-label', di('País de residencia: ' + n + '. Cambiar', 'Country of residence: ' + n + '. Change'));
    }
    if (!window.RWAdarPais) for (const x of document.querySelectorAll('[data-pais-nombre]')) { x.setAttribute('translate', 'no'); x.textContent = n; }
    pintarBandas();
  }
  function cerrar(devolver) {
    if (!abierto) return;
    const { menu, boton } = abierto; abierto = null; menu.remove(); boton.setAttribute('aria-expanded', 'false');
    if (devolver) boton.focus();
  }
  function abrir(boton) {
    const caja = boton.closest('[data-cab-pais]'), menu = document.createElement('div'), c = codigo();
    menu.className = 'cb-pais-menu'; menu.setAttribute('role', 'dialog'); menu.setAttribute('translate', 'no');
    menu.setAttribute('aria-label', di('Elige tu país de residencia', 'Choose your country of residence'));
    const lista = datos ? datos.paises : [[c, nombre(c, 'es'), nombre(c, 'en'), 0, 0]], orden = lista.slice().sort((a, b) => a[enIngles() ? 2 : 1].localeCompare(b[enIngles() ? 2 : 1], di('es', 'en')));
    menu.innerHTML = '<h2>' + di('Tu país de residencia', 'Your country of residence') + '</h2><p>' + di('Determina qué ofertas puedes contratar. El idioma se elige aparte: cambiar de país nunca lo cambia por ti.', 'It decides which offers you can take up. Language is separate: changing country never changes it for you.') + '</p>' +
      [...new Set([...(POPULARES.includes(c) ? [] : [c]), ...POPULARES])].map(k => '<button type="button" class="cb-pais-op" data-codigo="' + k + '" aria-pressed="' + (k === c) + '"><span>' + esc(nombre(k)) + '<small>' + esc(notaPais(k)) + '</small></span></button>').join('') +
      '<label class="cb-pais-otro">' + di('Otro país', 'Another country') + '<select autocomplete="country">' + orden.map(p => '<option value="' + p[0] + '"' + (p[0] === c ? ' selected' : '') + '>' + esc(p[enIngles() ? 2 : 1]) + '</option>').join('') + '</select></label>';
    caja.append(menu); boton.setAttribute('aria-expanded', 'true'); abierto = { menu, boton };
    menu.addEventListener('click', e => { const o = e.target.closest('[data-codigo]'); if (o) { elegir(o.dataset.codigo); cerrar(true); } });
    menu.querySelector('select').addEventListener('change', e => { elegir(e.target.value); cerrar(true); });
    const primero = menu.querySelector('[aria-pressed=true]') || menu.querySelector('button'); if (primero) primero.focus({ preventScroll: true });
  }
  function elegir(c) {
    if (window.RWAdarPais) window.RWAdarPais.elegir(c);
    else { propio = c; guardar(CLAVE, c); }
    pintarPais();
    document.dispatchEvent(new CustomEvent('rwadar:pais', { detail: { codigo: c } }));
  }

  /* ---- Los dos avisos de debajo de la cabecera, solo con un país elegido y una vez por visita ---- */
  function pintarBandas() {
    const cab = document.getElementById('cbCabecera'), c = codigo(); if (!cab) return;
    for (const b of document.querySelectorAll('.cb-banda')) b.remove();
    if (!leer(CLAVE)) return;
    const visto = k => leer('rwadar-aviso-' + k + '-' + c, 'sessionStorage') === '1', p = ficha(c);
    const poner = (k, clase, html, si, textoSi, textoNo) => {
      const d = document.createElement('div'); d.className = 'cb-banda' + clase; d.setAttribute('translate', 'no'); d.setAttribute('role', 'status');
      d.innerHTML = '<div class="cb-banda-in"><p>' + html + '</p>' + (textoSi ? '<button type="button" class="cb-banda-si">' + textoSi + '</button>' : '') + '<button type="button" class="cb-banda-no">' + textoNo + '</button></div>';
      const fuera = () => { guardar('rwadar-aviso-' + k + '-' + c, '1', 'sessionStorage'); d.remove(); };
      const b = d.querySelector('.cb-banda-si'); if (b) b.addEventListener('click', () => { fuera(); si(); });
      d.querySelector('.cb-banda-no').addEventListener('click', fuera);
      (cab.nextElementSibling && cab.nextElementSibling.classList.contains('cb-gratis') ? cab.nextElementSibling : cab).after(d);
    };
    const n = '<strong>' + esc(nombre(c)) + '</strong>';
    if (p && !p[3] && !p[4] && !visto('revision')) poner('revision', ' cb-banda--ambar', di(n + ' está en revisión. Aún no hemos confirmado ninguna oferta para quien reside allí, así que no la damos por hecha.', n + ' is under review. We have not confirmed any offer for its residents yet, so we do not assume it.'), null, '', di('Entendido', 'Got it'));
    if (DE_INGLES.has(c) && !enIngles() && document.querySelector('[data-elegir-idioma=en]') && !visto('idioma')) poner('idioma', '', 'Estás explorando ' + n + '. ¿Quieres ver RWAdar en inglés? Tu idioma no cambia solo por cambiar de país.',
      () => document.querySelector('[data-elegir-idioma=en]').click(), 'Ver en English', 'Seguir en español');
  }

  function montarPais() {
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.cb-pais-btn'), otro = e.target.closest && e.target.closest('[data-cab-abrir-pais]');
      const boton = b || (otro && document.querySelector('.cb-pais-btn'));
      if (boton) { const ya = abierto && abierto.boton === boton; cerrar(); if (!ya) { if (otro) window.scrollTo({ top: 0 }); pedir().catch(() => {}).then(() => abrir(boton)); } return; }
      if (abierto && !abierto.menu.contains(e.target)) cerrar();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto) { e.stopPropagation(); cerrar(true); } });
    if (window.RWAdarPais) window.RWAdarPais.alCambiar(pintarPais);
    pintarPais();
    const alHueco = window.requestIdleCallback ? f => window.requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 600);
    alHueco(() => pedir().then(pintarPais).catch(() => { /* se queda el país guardado */ }));
    if (window.MutationObserver) new MutationObserver(() => { cerrar(); pintarPais(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  /* Quien ha entrado en este navegador ve su cuenta en vez de «Entrar». Lo apunta Inicio al confirmar la sesión. */
  function montarCuenta() {
    if (window.RWAdarPais || leer(CUENTA) !== '1') return;
    for (const a of document.querySelectorAll('[data-cb-entrar]')) { a.textContent = 'Mi cuenta'; a.href = '/#perfil'; }
  }
  /* Cómo lo ves (Perfil, versión 22): letra grande, más contraste y sin movimiento. Se guarda en este navegador. */
  const VISTAS = ['letra', 'contraste', 'quieto'], CLAVE_VER = 'rwadar-ver';
  function montarVer() {
    let puestas = leer(CLAVE_VER).split(',').filter(x => VISTAS.includes(x));
    const poner = () => { for (const v of VISTAS) document.documentElement.classList.toggle('ver-' + v, puestas.includes(v)); for (const b of document.querySelectorAll('[data-ver]')) b.setAttribute('aria-pressed', String(puestas.includes(b.dataset.ver))); };
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-ver]'); if (!b) return;
      const v = b.dataset.ver; puestas = puestas.includes(v) ? puestas.filter(x => x !== v) : [...puestas, v]; guardar(CLAVE_VER, puestas.join(',')); poner();
    });
    poner();
  }
  function iniciar() { montarVer(); montarPais(); montarCuenta(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true }); else iniciar();
})();
