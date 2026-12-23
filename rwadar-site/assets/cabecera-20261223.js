/* Cabecera única (23/12/2026): buscador con sugerencias, menú, país y cuenta. En Inicio el país y la cuenta los lleva
   la propia página (pais-usuario y rwadar); aquí solo el buscador y el menú. Los datos se piden al usarlos. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const CLAVE = 'rwadar-pais-residencia', CUENTA = 'rwadar-con-cuenta';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const llano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const enIngles = () => document.documentElement.lang === 'en';
  let datos = null, pidiendo = null;
  const pedir = () => (datos ? Promise.resolve(datos) : (pidiendo = pidiendo || fetch('/datos/cabecera.json', { credentials: 'omit' })
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then(d => (datos = d)).catch(e => { pidiendo = null; throw e; })));

  /* ---- Buscador ---- */
  function buscar(texto) {
    const partes = llano(texto).split(/\s+/).filter(Boolean);
    if (!datos || !partes.length) return [];
    const de = (lista, tipo) => lista.map(x => {
      const n = llano(x[0]), todo = n + ' ' + llano(x[1]) + ' ' + llano(x[3]);
      // Por principio de palabra: «oro» no es «tesoro».
      const palabras = todo.split(/[^a-z0-9]+/);
      if (!partes.every(p => palabras.some(w => w.startsWith(p)))) return null;
      return { nombre: x[0], detalle: (tipo ? tipo + ' · ' : '') + (x[1] || x[3]), ruta: x[2], peso: n.startsWith(partes[0]) ? 0 : n.includes(partes[0]) ? 1 : 2 };
    }).filter(Boolean).sort((a, b) => a.peso - b.peso || a.nombre.localeCompare(b.nombre, 'es'));
    const o = de(datos.ofertas, enIngles() ? 'Offer' : 'Oferta'), p = de(datos.plataformas, enIngles() ? 'Platform' : 'Plataforma');
    return o.slice(0, Math.max(4, 7 - p.length)).concat(p).slice(0, 7);
  }
  function montarBuscador(form) {
    const campo = form.querySelector('input'), lista = form.querySelector('.cb-lista');
    let marcado = -1;
    const opciones = () => [...lista.querySelectorAll('a')];
    const cerrar = () => { lista.hidden = true; marcado = -1; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant'); };
    const marcar = n => {
      const os = opciones(); if (!os.length) return;
      marcado = (n + os.length) % os.length;
      os.forEach((a, i) => a.setAttribute('aria-selected', String(i === marcado)));
      campo.setAttribute('aria-activedescendant', os[marcado].id); os[marcado].scrollIntoView({ block: 'nearest' });
    };
    function pintar() {
      const q = campo.value.trim();
      if (q.length < 2) return cerrar();
      const r = buscar(q);
      lista.innerHTML = r.length ? r.map((x, i) => '<a role="option" aria-selected="false" tabindex="-1" id="' + lista.id + i + '" href="' + esc((enIngles() ? '/en' : '') + x.ruta) + '"><span translate="no" lang="es">' + esc(x.nombre) + '</span><small translate="no">' + esc(x.detalle) + '</small></a>').join('')
        : '<p translate="no">' + (enIngles() ? 'Nothing with that name in RWAdar.' : 'No hay nada con ese nombre en RWAdar.') + '</p>';
      marcado = -1; lista.hidden = false; campo.setAttribute('aria-expanded', 'true');
    }
    const abrir = () => pedir().then(pintar).catch(() => { /* sin datos: el formulario lleva al índice de ofertas */ });
    campo.addEventListener('focus', abrir);
    campo.addEventListener('input', abrir);
    campo.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); marcar(marcado + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marcar(marcado - 1); }
      else if (e.key === 'Escape' && !lista.hidden) { e.preventDefault(); e.stopPropagation(); cerrar(); }
    });
    form.addEventListener('submit', e => {
      const os = opciones(), a = os[marcado] || (!lista.hidden && os[0]);
      e.preventDefault();
      if (a) location.assign(a.href); else if (!datos) location.assign('/ofertas/');
    });
    form.addEventListener('focusout', e => { if (!form.contains(e.relatedTarget)) setTimeout(() => { if (!form.contains(document.activeElement)) cerrar(); }, 120); });
  }

  /* ---- Menú ---- */
  function montarMenu() {
    const panel = document.getElementById('cbPanel'), botones = [...document.querySelectorAll('[data-cb-menu]')];
    if (!panel || !botones.length) return;
    let origen = null;
    const abierto = () => !panel.hidden;
    function poner(abrir, devolver) {
      if (abrir) for (const n of [origen && origen.closest('header')]) if (n && panel.parentNode !== n) n.appendChild(panel);
      panel.hidden = !abrir;
      for (const b of botones) b.setAttribute('aria-expanded', String(abrir));
      document.documentElement.style.overflow = abrir ? 'hidden' : '';
      if (!abrir && devolver && origen) origen.focus();
    }
    for (const b of botones) b.addEventListener('click', () => { origen = b; poner(!abierto()); });
    panel.addEventListener('click', e => { if (e.target.closest('a')) poner(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto()) poner(false, true); });
    document.addEventListener('click', e => { if (abierto() && !panel.contains(e.target) && !e.target.closest('[data-cb-menu]')) poner(false); });
    window.addEventListener('pagehide', () => poner(false));
  }

  /* ---- País (fuera de Inicio) ---- */
  const leer = c => { try { return localStorage.getItem(c) || ''; } catch (e) { return ''; } };
  const guardar = (c, v) => { try { localStorage.setItem(c, v); } catch (e) { /* vale para esta página */ } };
  const bandera = c => (/^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map(x => 0x1F1E6 + x.charCodeAt(0) - 65)) : '');
  const nombre = c => { const p = datos && datos.paises.find(x => x[0] === c); if (p) return p[enIngles() ? 2 : 1];
    try { return new Intl.DisplayNames([enIngles() ? 'en' : 'es'], { type: 'region' }).of(c); } catch (e) { return c; } };
  let codigo = /^[A-Z]{2}$/.test(leer(CLAVE)) ? leer(CLAVE) : 'ES';
  function pintarPais() {
    for (const caja of document.querySelectorAll('[data-cab-pais]')) {
      caja.innerHTML = '<label class="cab-pais-chip"><span aria-hidden="true">' + bandera(codigo) + '</span><span class="cab-pais-nombre" translate="no" aria-hidden="true">' + esc(nombre(codigo)) + '</span><span class="cab-pais-cod" translate="no" aria-hidden="true">' + esc(codigo) + '</span>' +
        '<svg class="cab-pais-fl" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
        '<select translate="no" autocomplete="country" aria-label="' + (enIngles() ? 'Your country of residence' : 'Tu país de residencia') + '">' + (datos ? datos.paises.map(p => '<option value="' + p[0] + '"' + (p[0] === codigo ? ' selected' : '') + '>' + esc(p[enIngles() ? 2 : 1]) + '</option>').join('') : '<option value="' + codigo + '">' + esc(nombre(codigo)) + '</option>') + '</select></label>';
      caja.querySelector('select').addEventListener('change', e => {
        codigo = e.target.value; guardar(CLAVE, codigo); pintarPais();
        document.dispatchEvent(new CustomEvent('rwadar:pais', { detail: { codigo } }));
      });
    }
  }
  function montarPais() {
    if (window.RWAdarPais) return;
    pintarPais();
    const alHueco = window.requestIdleCallback ? f => window.requestIdleCallback(f, { timeout: 2500 }) : f => setTimeout(f, 600);
    alHueco(() => pedir().then(pintarPais).catch(() => { /* se queda el país guardado */ }));
    if (window.MutationObserver) new MutationObserver(pintarPais).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    document.addEventListener('rwadar:pais-externo', e => { codigo = e.detail.codigo; pintarPais(); });
  }
  /* Quien ha entrado en este navegador ve su perfil en vez de «Entrar». Lo apunta Inicio al confirmar la sesión. */
  function montarCuenta() {
    if (window.RWAdarPais || leer(CUENTA) !== '1') return;
    for (const a of document.querySelectorAll('[data-cb-entrar]')) { a.textContent = 'Mi perfil'; a.href = '/#perfil'; }
    for (const a of document.querySelectorAll('[data-cb-crear]')) a.hidden = true;
  }
  function iniciar() { document.querySelectorAll('[data-cb-buscar]').forEach(montarBuscador); montarMenu(); montarPais(); montarCuenta(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true }); else iniciar();
})();
