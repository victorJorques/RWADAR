'use strict';
/* =====================================================================
   RWAdar · la experiencia del 06/12/2026, en la web
   ---------------------------------------------------------------------
   Víctor: «que se anuncie bien en grande en RWAdar, las novedades de RWAdar
   en 60/90 segundos, el avísame de los cambios, el chat, el resumen anual y
   los hitos desbloqueando niveles de academy». Lo mismo que la app, con el
   mismo motor (assets/experiencia-modelo-20261206.js, copia de
   rwadar-movil/lib/experiencia.js: lo que decide, cuenta y responde está
   allí; aquí solo se pinta):

   - window.RWAdarHistoria: el reproductor a pantalla completa, como las
     historias de las redes (barras, pasa sola, toca a la derecha o →,
     a la izquierda o ←, mantén o Espacio para pararla; con «reducir
     movimiento» no pasa sola). Lo usan «Novedades de RWAdar»
     (novedades-producto-20261112.js lo abre al entrar y aquí el cartel de
     Inicio) y «Tu año en RWAdar».
   - Inicio: el cartel grande de las novedades (14 días desde la edición),
     «Ha cambiado en las ofertas que sigues» y la fila «Para ti».
   - «Avísame si cambia» en la ficha de cada oferta (#escaparateDetalleLocal).
     Se guarda en este navegador (rwadar.avisame.v1), sin cuenta.
   - «Pregunta a RWAdar»: el botón redondo de Inicio y su chat, que responde
     en el navegador con lo publicado (nada sale del dispositivo).
   - Perfil › Novedades: «Pregunta a RWAdar», «Tu 2026 en RWAdar» y «Ofertas
     que sigues».

   Todo se escribe con textContent y createElementNS (CSP estricta) y con
   translate="no" y su lang: los textos ya vienen en el idioma elegido.
   ===================================================================== */
(() => {
  const X = globalThis.RWAdarExperiencia;
  if (!X || typeof document === 'undefined') return;
  const SVG = 'http://www.w3.org/2000/svg';
  const CLAVE_AVISAME = 'rwadar.avisame.v1';
  const PASO_MS = 100;

  /* ---------- utilidades ---------- */
  const idioma = () => (globalThis.RWAdarIdioma?.obtenerIdioma?.() === 'en' ? 'en' : 'es');
  const tx = (es, en) => (idioma() === 'en' ? en : es);
  function el(etiqueta, clase, texto) {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto !== undefined && texto !== null) n.textContent = texto;
    return n;
  }
  function propio(n) { n.setAttribute('translate', 'no'); n.lang = idioma(); return n; }
  function boton(clase, texto, datos = {}) {
    const b = propio(el('button', clase, texto));
    b.type = 'button';
    for (const [k, v] of Object.entries(datos)) b.dataset[k] = v;
    return b;
  }
  const ICONOS_PROPIOS = {
    flecha: ['M5 12h14', 'M13 6l6 6-6 6'],
    cerrar: ['M6 6l12 12', 'M18 6L6 18'],
    enviar: ['M12 19V5', 'M6 11l6-6 6 6'],
    campana: ['M6 9.5a6 6 0 0 1 12 0c0 6.2 2.5 6.8 2.5 8.5h-17C3.5 16.3 6 15.7 6 9.5z', 'M10 20.5a2.1 2.1 0 0 0 4 0'],
    hecho: ['M5 12.5l4.5 4.5L19 7.5'],
  };
  function icono(clave, tamano = 22) {
    const svg = document.createElementNS(SVG, 'svg');
    for (const [k, v] of [['width', String(tamano)], ['height', String(tamano)], ['viewBox', '0 0 24 24'], ['fill', 'none'],
      ['stroke', 'currentColor'], ['stroke-width', '1.85'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round'],
      ['aria-hidden', 'true'], ['focusable', 'false']]) svg.setAttribute(k, v);
    const modelo = globalThis.RWAdarNovedadesProducto;
    const trazos = ICONOS_PROPIOS[clave] || (modelo && typeof modelo.trazosIcono === 'function' ? modelo.trazosIcono(clave) : []);
    for (const d of trazos) {
      const p = document.createElementNS(SVG, 'path');
      p.setAttribute('d', d);
      svg.append(p);
    }
    return svg;
  }
  function almacen() { try { return globalThis.localStorage || null; } catch { return null; } }
  function leerJSON(clave, defecto) {
    try { const v = JSON.parse(almacen()?.getItem(clave) || 'null'); return v === null ? defecto : v; } catch { return defecto; }
  }
  function guardarJSON(clave, valor) {
    try { almacen()?.setItem(clave, JSON.stringify(valor)); return true; } catch { return false; }
  }
  const sinMovimiento = () => { try { return globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  const avisarCambio = () => document.dispatchEvent(new CustomEvent('rwadar:experiencia'));

  /* ---------- el catálogo publicado, en la forma del motor ---------- */
  const slugDe = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  function catalogoBloqueado() { try { return typeof CATALOGO_EMBEBIDO_BLOQUEADO !== 'undefined' && CATALOGO_EMBEBIDO_BLOQUEADO === true; } catch { return false; } }
  function plataformas() {
    try {
      if (typeof P === 'undefined' || !Array.isArray(P) || catalogoBloqueado()) return [];
      return P.filter((p) => p && p.slug).map((p) => ({ slug: p.slug, nombre: p.n, categoria: p.cat, region: p.reg, acceso: p.acceso,
        ticket: p.ticket, aval: p.aval, nota: p.nota, web: p.web, verificacionLocal: p.verificacionLocal,
        verificadaEl: p.verificacionLocal && p.verificacionLocal.verificadoEl }));
    } catch { return []; }
  }
  function descartadas() {
    try {
      if (typeof FUERA === 'undefined' || !Array.isArray(FUERA)) return [];
      return FUERA.filter((f) => f && f.n).map((f) => ({ slug: slugDe(f.n), nombre: f.n, etiqueta_descarte: f.badge, motivo_descarte: f.why }));
    } catch { return []; }
  }
  function ofertas() {
    try {
      if (typeof EMI === 'undefined' || !Array.isArray(EMI) || catalogoBloqueado()) return [];
      return EMI.filter((o) => o && o.slug && o.catalogo !== false);
    } catch { return []; }
  }
  const LECCIONES = Array.isArray(X.LECCIONES_WEB) ? X.LECCIONES_WEB : [];

  /* El progreso de la Academy (con cuenta, como academy-20261002.js). */
  let progresoAcademy = null;
  const progresoListo = (async () => {
    try {
      const cuenta = await globalThis.RWADAR_ACCESO?.verificar?.();
      if (cuenta && cuenta.id) progresoAcademy = leerJSON('rwadar.academy.v1:' + cuenta.id, { leidas: [], tests: {} });
    } catch { progresoAcademy = null; }
  })();

  /* ---------- «Avísame si cambia» ---------- */
  const seguidos = () => X.normalizarSeguimiento(leerJSON(CLAVE_AVISAME, []));
  const guardarSeguidos = (lista) => { guardarJSON(CLAVE_AVISAME, X.normalizarSeguimiento(lista)); avisarCambio(); };

  function botonAvisame(oferta) {
    const activo = X.estaSiguiendo(seguidos(), 'oferta', oferta.slug);
    const b = boton('exp-avisame' + (activo ? ' activo' : ''), '', { expAvisame: oferta.slug });
    b.setAttribute('aria-pressed', String(activo));
    const ico = el('span', 'exp-avisame-ico');
    ico.append(icono(activo ? 'hecho' : 'campana', 20));
    const textos = el('span', 'exp-avisame-txt');
    textos.append(el('b', '', activo ? tx('Te avisamos si cambia', 'We will tell you if it changes') : tx('Avísame si cambia', 'Tell me if it changes')),
      el('small', '', activo ? tx('Pulsa para dejar de seguirla', 'Tap to stop following it') : tx('Te decimos qué cambia, con lo de antes y lo de ahora', 'We tell you what changes, with before and now')));
    b.append(ico, textos);
    return b;
  }
  function ponerAvisame(d) {
    const slug = d.getAttribute('data-oferta-slug');
    const cuerpo = d.querySelector('.escaparate-dialogo-cuerpo');
    if (!slug || !cuerpo) return;
    const actual = cuerpo.querySelector('[data-exp-avisame]');
    if (actual && actual.dataset.expAvisame === slug) return;
    const oferta = ofertas().find((o) => o.slug === slug);
    if (!oferta) { actual?.remove(); return; }
    const nuevo = botonAvisame(oferta);
    if (actual) actual.replaceWith(nuevo);
    else {
      const compartir = cuerpo.firstElementChild && /compartir/.test(cuerpo.firstElementChild.className) ? cuerpo.firstElementChild : null;
      if (compartir) compartir.after(nuevo); else cuerpo.prepend(nuevo);
    }
  }
  function vigilarFichas() {
    const mirar = () => { const d = document.getElementById('escaparateDetalleLocal'); if (d) ponerAvisame(d); };
    new MutationObserver(mirar).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-oferta-slug'] });
    document.addEventListener('click', (e) => {
      const b = e.target.closest?.('[data-exp-avisame]');
      if (!b) return;
      const oferta = ofertas().find((o) => o.slug === b.dataset.expAvisame);
      if (!oferta) return;
      guardarSeguidos(X.alternarSeguir(seguidos(), 'oferta', oferta));
      const nuevo = botonAvisame(oferta);
      b.replaceWith(nuevo);
      nuevo.focus({ preventScroll: true });
      anunciar(X.estaSiguiendo(seguidos(), 'oferta', oferta.slug)
        ? tx(`Te avisaremos si cambia ${oferta.titulo}.`, `We will tell you if ${oferta.titulo} changes.`)
        : tx(`Has dejado de seguir ${oferta.titulo}.`, `You stopped following ${oferta.titulo}.`));
    });
  }
  let anunciador = null;
  function anunciar(texto) {
    if (!anunciador) {
      anunciador = el('p', 'exp-anuncio');
      anunciador.setAttribute('role', 'status');
      document.body.append(anunciador);
    }
    anunciador.textContent = '';
    setTimeout(() => { anunciador.textContent = texto; }, 30);
  }

  /* ---------- el reproductor de historias ---------- */
  /* opciones: { id, clase, titulo, sobre, diapositivas, pie(ultima) → nodos,
     etiquetaCerrar, accesible (nodo para el lector de pantalla), onCerrar } */
  function crearHistoria(op) {
    const lengua = idioma();
    const total = op.diapositivas.length;
    let indice = 0, transcurrido = 0, pausada = false, sujeta = false, reloj = null;
    const quieta = sinMovimiento();
    const d = propio(el('dialog', 'exp-historia' + (op.clase ? ' ' + op.clase : '')));
    if (op.id) d.id = op.id;
    const idTit = (op.id || 'expHistoria') + 'Tit';
    d.setAttribute('aria-labelledby', idTit);
    const brillo = el('div', 'exp-h-brillo'); brillo.setAttribute('aria-hidden', 'true');
    const barras = el('div', 'exp-h-barras'); barras.setAttribute('aria-hidden', 'true');
    const llenos = op.diapositivas.map(() => { const b = el('span', 'exp-h-barra'); const l = el('span', 'exp-h-lleno'); b.append(l); barras.append(b); return l; });
    const cab = el('div', 'exp-h-cab');
    const titulos = el('div', 'exp-h-titulos');
    if (op.sobre) titulos.append(op.sobre);
    const h2 = el('h2', 'exp-h-etiqueta', op.titulo);
    h2.id = idTit; h2.tabIndex = -1;
    titulos.append(h2);
    const pausa = boton('exp-h-icono', '', { expFoco: 'pausa' });
    const cerrar = boton('exp-h-icono', '', { expFoco: 'cerrar', expCerrar: '' });
    cerrar.setAttribute('aria-label', op.etiquetaCerrar || tx('Cerrar', 'Close'));
    cerrar.append(icono('cerrar', 22));
    if (op.cerrarDatos) for (const [k, v] of Object.entries(op.cerrarDatos)) cerrar.dataset[k] = v;
    cab.append(titulos, pausa, cerrar);
    const escena = el('div', 'exp-h-escena');
    const atras = el('div', 'exp-h-zona exp-h-atras'); atras.setAttribute('aria-hidden', 'true');
    const adelante = el('div', 'exp-h-zona exp-h-adelante'); adelante.setAttribute('aria-hidden', 'true');
    const diapo = el('div', 'exp-h-diapo');
    diapo.setAttribute('role', 'group');
    diapo.setAttribute('aria-roledescription', tx('diapositiva', 'slide'));
    escena.append(atras, adelante, diapo);
    const nav = el('div', 'exp-h-nav');
    const anterior = boton('exp-h-paso', '', { expFoco: 'anterior' });
    anterior.setAttribute('aria-label', tx('Anterior', 'Previous'));
    anterior.append(icono('flecha', 20));
    const contador = el('span', 'exp-h-contador');
    const siguiente = boton('exp-h-paso', '', { expFoco: 'siguiente' });
    siguiente.setAttribute('aria-label', tx('Siguiente', 'Next'));
    siguiente.append(icono('flecha', 20));
    nav.append(anterior, contador, siguiente);
    const pie = el('div', 'exp-h-pie');
    d.append(brillo, barras, cab, escena, nav, pie);
    if (op.accesible) d.append(op.accesible);

    const duracion = () => Math.max(3, Number(op.diapositivas[indice]?.segundos) || 6) * 1000;
    const ultima = () => indice >= total - 1;
    function pintarBarras() {
      llenos.forEach((l, i) => {
        const p = i < indice ? 1 : i > indice ? 0 : ultima() || quieta ? (i === indice && (ultima() || quieta) ? 1 : 0) : Math.min(1, transcurrido / duracion());
        l.style.transform = `scaleX(${p})`;
      });
    }
    function pintarPausa() {
      const parada = pausada || quieta;
      pausa.replaceChildren(el('span', 'exp-h-pausa-txt', parada ? '▶' : 'II'));
      pausa.setAttribute('aria-label', parada ? tx('Reanudar', 'Resume') : tx('Pausar', 'Pause'));
      pausa.hidden = quieta || ultima();
    }
    function pintar(enfocar) {
      const a = op.diapositivas[indice];
      const grande = a.tipo === 'cifra' || a.tipo === 'personal';
      const nodos = [];
      if (grande) nodos.push(el('p', 'exp-h-cifra', a.cifra));
      else {
        const caja = el('span', 'exp-h-ico');
        caja.append(icono(a.icono || (a.tipo === 'cierre' ? 'resumen' : 'reproducir'), 44));
        nodos.push(caja);
      }
      const t = el('h3', 'exp-h-tit' + (grande ? ' exp-h-tit-cifra' : ''), a.titulo);
      nodos.push(t);
      if (a.texto) nodos.push(el('p', 'exp-h-txt', a.texto));
      if (a.paso) nodos.push(el('p', 'exp-h-paso-txt', a.paso));
      diapo.replaceChildren(...nodos);
      escena.scrollTop = 0;
      diapo.dataset.expDiapositiva = a.id;
      diapo.setAttribute('aria-label', `${indice + 1} / ${total}`);
      contador.textContent = `${indice + 1} / ${total}`;
      anterior.disabled = indice === 0;
      siguiente.disabled = ultima();
      d.classList.toggle('exp-h-final', ultima());
      pie.replaceChildren(...(op.pie ? op.pie(ultima()) : []));
      if (!ultima() && !op.pieSiempre) {
        pie.append(propio(el('p', 'exp-h-ayuda', tx('Toca a la derecha para pasar · mantén para parar', 'Tap right to move on · hold to pause'))));
      }
      pintarPausa();
      pintarBarras();
      if (enfocar) {
        const activo = document.activeElement;
        if (ultima()) pie.querySelector('[data-exp-principal]')?.focus({ preventScroll: true });
        // Si el botón con el foco se ha desactivado (← en la primera), el foco no se pierde.
        else if (activo && activo.disabled) (activo === anterior ? siguiente : anterior).focus({ preventScroll: true });
      }
    }
    function ir(paso) {
      const nuevo = Math.max(0, Math.min(total - 1, indice + paso));
      if (nuevo === indice) return;
      indice = nuevo; transcurrido = 0;
      pintar(true);
    }
    function tic() {
      if (pausada || sujeta || quieta || ultima() || document.visibilityState === 'hidden') return;
      transcurrido += PASO_MS;
      if (transcurrido >= duracion()) { indice += 1; transcurrido = 0; pintar(false); } else pintarBarras();
    }
    pausa.addEventListener('click', () => { pausada = !pausada; pintarPausa(); });
    anterior.addEventListener('click', () => ir(-1));
    siguiente.addEventListener('click', () => ir(1));
    let pulsadoEn = 0, mantenido = false, tocado = null;
    const empezar = (zona) => (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      tocado = zona; pulsadoEn = Date.now(); mantenido = false;
      clearTimeout(empezar.t);
      empezar.t = setTimeout(() => { mantenido = true; sujeta = true; }, 250);
    };
    const soltar = (e) => {
      clearTimeout(empezar.t);
      if (!tocado) return;
      const zona = tocado; tocado = null; sujeta = false;
      if (!mantenido && Date.now() - pulsadoEn < 600) { e.preventDefault(); ir(zona === 'atras' ? -1 : 1); }
    };
    for (const [zona, nodo] of [['atras', atras], ['adelante', adelante]]) {
      nodo.addEventListener('pointerdown', empezar(zona));
      nodo.addEventListener('pointerup', soltar);
      nodo.addEventListener('pointercancel', () => { clearTimeout(empezar.t); tocado = null; sujeta = false; });
      nodo.addEventListener('pointerleave', () => { if (tocado) { clearTimeout(empezar.t); tocado = null; sujeta = false; } });
    }
    d.addEventListener('keydown', (e) => {
      if (e.target.closest?.('a,button,input,summary')) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(-1); }
      else if (e.key === ' ' && !e.target.closest?.('a,button,input,summary')) { e.preventDefault(); pausada = !pausada; pintarPausa(); }
    });
    d.addEventListener('click', (e) => { if (e.target.closest?.('[data-exp-cerrar]')) d.close(); });
    const origen = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    d.addEventListener('close', () => {
      clearInterval(reloj);
      document.documentElement.classList.remove('exp-historia-abierta');
      d.remove();
      op.onCerrar?.();
      if (origen && document.contains(origen)) origen.focus({ preventScroll: true });
    });
    return {
      dialogo: d,
      abrir() {
        document.body.append(d);
        document.documentElement.classList.add('exp-historia-abierta');
        pintar(false);
        if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
        h2.focus({ preventScroll: true });
        reloj = setInterval(tic, PASO_MS);
        return d;
      },
      repintar() { pintar(false); },
      get indice() { return indice; },
    };
  }

  /* ---------- «Novedades de RWAdar en 60 segundos» ---------- */
  let novedades = null;
  async function cargarNovedades() {
    if (novedades) return novedades;
    const modelo = globalThis.RWAdarNovedadesProducto;
    if (!modelo) return null;
    try {
      const r = await fetch(modelo.RUTA, { credentials: 'omit', cache: 'no-cache', headers: { Accept: 'application/json' } });
      if (!r.ok) return null;
      novedades = modelo.validarTexto(await r.text());
      return novedades;
    } catch { return null; }
  }
  /* datos: las novedades ya validadas. op: { visto(), onCerrar() }. Los
     botones «Ver en detalle» y «Entendido» se ven siempre, y la × también:
     nadie tiene que ver la historia entera para seguir. */
  function abrirNovedades(datos, op = {}) {
    if (document.getElementById('novedadesDialogo')) return null;
    const modelo = globalThis.RWAdarNovedadesProducto;
    const historia = X.historiaNovedades(datos, idioma());
    if (!historia || !modelo) return null;
    const textos = modelo.enIdioma(datos, idioma());
    const fecha = propio(el('time', 'exp-h-sobre', `${modelo.fechaLarga(datos.version, idioma())} · ${historia.etiqueta}`));
    fecha.dateTime = modelo.fechaISO(datos.version);
    // Para el lector de pantalla, todas las novedades de una vez.
    const lista = el('ul', 'exp-solo-lector');
    lista.id = 'novedadesPuntos';
    for (const p of textos.resumen) lista.append(propio(el('li', '', `${p.titulo}. ${p.texto}`)));
    const h = crearHistoria({
      id: 'novedadesDialogo', clase: 'nov-dialogo nov-historia', titulo: textos.titulo, sobre: fecha,
      diapositivas: historia.diapositivas, etiquetaCerrar: tx('Cerrar las novedades', 'Close the news'),
      cerrarDatos: { novCerrar: '', novFoco: 'cerrar' }, accesible: lista, pieSiempre: true,
      pie: (ultima) => {
        const ver = propio(el('a', 'b2 exp-h-boton nov-ver', tx('Ver en detalle', 'See details')));
        ver.href = modelo.PAGINA; ver.dataset.novVer = ''; ver.dataset.novFoco = 'ver';
        const vale = boton('b1 exp-h-boton nov-entendido', tx('Entendido', 'Got it'), { novEntendido: '', novFoco: 'entendido' });
        if (ultima) vale.dataset.expPrincipal = '';
        const fila = el('div', 'exp-h-botones');
        fila.append(ver, vale);
        return [fila];
      },
      onCerrar: () => { op.visto?.(); op.onCerrar?.(); },
    });
    const d = h.dialogo;
    d.setAttribute('aria-describedby', 'novedadesPuntos');
    d.dataset.novedadesVersion = datos.version;
    if (op.avisos) d.dataset.novedadesAvisos = op.avisos;
    d.addEventListener('click', (e) => {
      if (e.target.closest?.('[data-nov-entendido]')) { d.close(); return; }
      if (e.target.closest?.('[data-nov-ver]')) op.visto?.();
    });
    h.abrir();
    document.documentElement.classList.add('nov-abierta');
    d.addEventListener('close', () => document.documentElement.classList.remove('nov-abierta'), { once: true });
    return d;
  }

  /* ---------- «Tu año en RWAdar» ---------- */
  async function abrirAnio() {
    if (document.getElementById('anioDialogo')) return;
    await Promise.race([progresoListo, new Promise((ok) => setTimeout(ok, 1500))]);
    const anio = X.anioResumen(new Date());
    if (!anio) return;
    let altas = {};
    try { altas = typeof ALTA_PLATAFORMA_POR_SLUG === 'object' && ALTA_PLATAFORMA_POR_SLUG ? ALTA_PLATAFORMA_POR_SLUG : {}; } catch { altas = {}; }
    const r = X.resumenAnual({ idioma: idioma(), anio, plataformas: plataformas(), ofertas: ofertas(), altas,
      lecciones: progresoAcademy ? LECCIONES : null, progreso: progresoAcademy, seguidos: seguidos(), guardadas: 0 });
    if (!r) return;
    const h = crearHistoria({
      id: 'anioDialogo', clase: 'exp-anio', titulo: tx(`Tu ${anio} en RWAdar`, `Your ${anio} on RWAdar`),
      diapositivas: r.diapositivas,
      pie: (ultima) => {
        if (!ultima) return [];
        const compartir = boton('b1 exp-h-boton', tx('Compartir', 'Share'), { expPrincipal: '', expCompartir: '' });
        const cerrar = boton('b2 exp-h-boton', tx('Cerrar', 'Close'), { expCerrar: '' });
        const fila = el('div', 'exp-h-botones');
        fila.append(cerrar, compartir);
        return [fila];
      },
    });
    h.dialogo.addEventListener('click', async (e) => {
      if (!e.target.closest?.('[data-exp-compartir]')) return;
      try {
        if (navigator.share) { await navigator.share({ text: r.compartir }); return; }
        await navigator.clipboard.writeText(r.compartir);
        anunciar(tx('Copiado. Pégalo donde quieras.', 'Copied. Paste it wherever you like.'));
      } catch { /* cancelado */ }
    });
    h.abrir();
  }

  /* ---------- «Pregunta a RWAdar» (el chat) ---------- */
  function contextoChat() {
    const niveles = progresoAcademy ? X.estadoNiveles(LECCIONES, progresoAcademy, idioma()) : null;
    return { idioma: idioma(), plataformas: plataformas(), descartadas: descartadas(), ofertas: ofertas(), lecciones: LECCIONES, niveles };
  }
  let chat = null;
  function abrirChat(pregunta) {
    if (chat && chat.d.open) { if (pregunta) chat.preguntar(pregunta); return; }
    const d = propio(el('dialog', 'exp-chat'));
    d.id = 'chatDialogo';
    d.setAttribute('aria-labelledby', 'chatTit');
    const cab = el('div', 'exp-chat-cab');
    const avatar = el('span', 'exp-chat-avatar'); avatar.append(icono('chat', 20));
    const titulos = el('div', 'exp-chat-titulos');
    const h2 = el('h2', 'exp-chat-tit', tx('Pregunta a RWAdar', 'Ask RWAdar'));
    h2.id = 'chatTit';
    titulos.append(h2, el('p', 'exp-chat-sub', tx('Responde con lo publicado, sin inventar', 'Answers with what is published, no making things up')));
    const cerrar = boton('exp-h-icono exp-chat-cerrar', '', { expCerrar: '' });
    cerrar.setAttribute('aria-label', tx('Cerrar el chat', 'Close the chat'));
    cerrar.append(icono('cerrar', 22));
    cab.append(avatar, titulos, cerrar);
    const cuerpo = el('div', 'exp-chat-cuerpo');
    const registro = el('div', 'exp-chat-registro');
    registro.setAttribute('role', 'log');
    registro.setAttribute('aria-live', 'polite');
    cuerpo.append(el('p', 'exp-chat-aviso', X.AVISO_CHAT[idioma()]), registro);
    const chips = el('div', 'exp-chat-chips');
    chips.setAttribute('aria-label', tx('Preguntas sugeridas', 'Suggested questions'));
    chips.setAttribute('role', 'group');
    const form = el('form', 'exp-chat-entrada');
    const campo = el('input', 'exp-chat-campo');
    campo.type = 'text'; campo.maxLength = X.MAX_PREGUNTA; campo.autocomplete = 'off'; campo.enterKeyHint = 'send';
    campo.placeholder = tx('Escribe tu pregunta', 'Type your question');
    campo.setAttribute('aria-label', tx('Tu pregunta', 'Your question'));
    const enviar = boton('exp-chat-enviar', '');
    enviar.type = 'submit';
    enviar.setAttribute('aria-label', tx('Enviar', 'Send'));
    enviar.append(icono('enviar', 20));
    form.append(campo, enviar);
    d.append(cab, cuerpo, chips, form);

    const pintarChips = (lista) => {
      chips.replaceChildren(...(lista || []).map((q) => boton('exp-chat-chip', q, { expPregunta: q })));
    };
    const tarjeta = (t) => {
      const b = boton('exp-chat-ficha' + (t.descartada ? ' descartada' : ''), '', { expTarjeta: t.tipo, expSlug: t.slug || '', expUrl: t.url || '' });
      const txt = el('span', 'exp-chat-ficha-txt');
      const tipo = { plataforma: tx('Plataforma', 'Platform'), oferta: tx('Oferta', 'Offer'), leccion: tx('Lección', 'Lesson'), enlace: tx('Enlace', 'Link') }[t.tipo] || '';
      txt.append(el('small', '', tipo), el('b', '', t.titulo));
      if (t.subtitulo) txt.append(el('span', '', t.subtitulo));
      b.append(txt, icono('flecha', 18));
      return b;
    };
    const mostrarRespuesta = (q, conPregunta) => {
      if (conPregunta) registro.append(el('p', 'exp-chat-yo', q));
      const r = X.responder(q, contextoChat());
      const caja = el('div', 'exp-chat-rw');
      caja.dataset.expTema = r.tema;
      for (const parte of r.texto.split('\n\n')) caja.append(el('p', '', parte));
      if (r.lineas.length) {
        const ul = el('ul', 'exp-chat-lineas');
        for (const l of r.lineas) ul.append(el('li', '', l));
        caja.append(ul);
      }
      for (const t of r.tarjetas) caja.append(tarjeta(t));
      for (const a of r.acciones) {
        if (a.tipo === 'seguir' && r.tema === 'plataforma') continue;
        const datos = { expAccion: a.tipo };
        if (a.tipo === 'seguir') {
          const oferta = r.tarjetas.find((t) => t.tipo === 'oferta');
          if (!oferta) continue;
          datos.expSlug = oferta.slug;
        }
        caja.append(boton('b1 exp-chat-accion', a.etiqueta, datos));
      }
      registro.append(caja);
      pintarChips(r.sugerencias.length ? r.sugerencias : X.SUGERENCIAS[idioma()]);
      requestAnimationFrame(() => { cuerpo.scrollTop = cuerpo.scrollHeight; });
    };
    const hacer = (q) => { const t = String(q || '').slice(0, X.MAX_PREGUNTA).trim(); if (!t) return; mostrarRespuesta(t, true); campo.value = ''; };
    form.addEventListener('submit', (e) => { e.preventDefault(); hacer(campo.value); campo.focus(); });
    d.addEventListener('click', (e) => {
      const t = e.target;
      if (t === d || t.closest?.('[data-exp-cerrar]')) { d.close(); return; }
      const chip = t.closest?.('[data-exp-pregunta]');
      if (chip) { hacer(chip.dataset.expPregunta); return; }
      const ficha = t.closest?.('[data-exp-tarjeta]');
      if (ficha) { abrirTarjeta(ficha.dataset.expTarjeta, ficha.dataset.expSlug, ficha.dataset.expUrl, d); return; }
      const accion = t.closest?.('[data-exp-accion]');
      if (accion) hacerAccion(accion.dataset.expAccion, accion.dataset.expSlug, d, accion);
    });
    const origen = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    d.addEventListener('close', () => {
      document.documentElement.classList.remove('exp-chat-abierto');
      d.remove();
      chat = null;
      if (origen && document.contains(origen)) origen.focus({ preventScroll: true });
    });
    document.body.append(d);
    document.documentElement.classList.add('exp-chat-abierto');
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    chat = { d, preguntar: hacer };
    mostrarRespuesta('hola', false);
    if (pregunta) hacer(pregunta);
    campo.focus({ preventScroll: true });
  }
  function abrirTarjeta(tipo, slug, url, chatDialogo) {
    if (tipo === 'leccion' && slug) { location.assign('/academy/' + slug); return; }
    if (tipo === 'enlace' && url) { location.assign(url); return; }
    if (tipo === 'oferta' && slug && typeof abrirDetalleOfertaLocal === 'function') {
      chatDialogo?.close();
      abrirDetalleOfertaLocal(slug);
      return;
    }
    if (tipo === 'plataforma' && slug) {
      const ruta = typeof rutaFichaPublica === 'function' ? rutaFichaPublica('plataformas', slug) : '';
      if (ruta) { location.assign(ruta); return; }
      const i = typeof P !== 'undefined' ? P.findIndex((p) => p.slug === slug) : -1;
      if (i >= 0 && typeof openDrawer === 'function') { chatDialogo?.close(); openDrawer(i); }
    }
  }
  function hacerAccion(tipo, slug, chatDialogo, nodo) {
    if (tipo === 'seguir' && slug) {
      const oferta = ofertas().find((o) => o.slug === slug);
      if (!oferta) return;
      if (!X.estaSiguiendo(seguidos(), 'oferta', slug)) guardarSeguidos(X.seguir(seguidos(), 'oferta', oferta));
      if (nodo) { nodo.textContent = tx('✓ Te avisaremos si cambia', '✓ We will tell you if it changes'); nodo.disabled = true; }
      return;
    }
    if (tipo === 'academy') { location.assign('/academy/'); return; }
    chatDialogo?.close();
    if (tipo === 'avisos') { location.assign('/#perfil-avisos'); return; }
    if (tipo === 'novedades') { cargarNovedades().then((d) => { if (d) abrirNovedades(d, { visto: () => marcarNovedadesVistas(d) }); }); return; }
    if (tipo === 'resumen') { abrirAnio(); return; }
    if (tipo === 'cambios') {
      irAInicio();
      const bloque = document.querySelector('[data-experiencia="cambios"]:not([hidden])') || document.querySelector('[data-experiencia="para-ti"]');
      bloque?.scrollIntoView({ behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function marcarNovedadesVistas(datos) {
    const modelo = globalThis.RWAdarNovedadesProducto;
    try { modelo?.marcarVista?.(almacen(), datos.version); } catch { /* sin guardar */ }
  }
  function irAInicio() {
    const tab = document.getElementById('movilTabInicio');
    if (document.documentElement.classList.contains('movil-ui') && tab && tab.getAttribute('aria-selected') !== 'true') tab.click();
  }

  /* ---------- Inicio: cartel, «Ha cambiado» y «Para ti» ---------- */
  function hueco(nombre) { return document.querySelector(`[data-experiencia="${nombre}"]`); }

  async function pintarCartel() {
    const caja = hueco('cartel');
    if (!caja) return;
    const datos = await cargarNovedades();
    if (!datos || !X.bannerHistoriaVisible(datos.version, new Date())) { caja.hidden = true; caja.replaceChildren(); return; }
    const historia = X.historiaNovedades(datos, idioma());
    const textos = globalThis.RWAdarNovedadesProducto.enIdioma(datos, idioma());
    const b = boton('exp-cartel', '', { expAbrirNovedades: '' });
    const play = el('span', 'exp-cartel-play'); play.append(icono('reproducir', 32));
    const txt = el('span', 'exp-cartel-txt');
    txt.append(el('small', '', tx('Nuevo en RWAdar', 'New on RWAdar')),
      el('b', '', tx(`Novedades de RWAdar ${historia.etiqueta}`, `What's new on RWAdar ${historia.etiqueta}`)),
      el('span', '', textos.resumen.slice(0, 3).map((p) => p.titulo).join(' · ')));
    b.append(play, txt);
    caja.replaceChildren(propio(b));
    caja.hidden = false;
  }

  function pintarCambios() {
    const caja = hueco('cambios');
    if (!caja) return;
    const lista = seguidos();
    const catalogo = { ofertas: ofertas() };
    const cambios = lista.length && catalogo.ofertas.length ? X.cambiosSeguidos(lista, catalogo, idioma()) : [];
    if (!cambios.length) { caja.hidden = true; caja.replaceChildren(); return; }
    const sec = propio(el('section', 'exp-cambios'));
    sec.setAttribute('aria-labelledby', 'expCambiosTit');
    const cab = el('div', 'exp-cambios-cab');
    const ico = el('span', 'exp-cambios-ico'); ico.append(icono('campana', 20));
    const h2 = el('h2', 'exp-cambios-tit', tx('Ha cambiado en las ofertas que sigues', 'Changed in the offers you follow'));
    h2.id = 'expCambiosTit';
    cab.append(ico, h2, el('span', 'exp-cambios-n', String(cambios.length)));
    sec.append(cab);
    const ul = el('ul', 'exp-cambios-lista');
    for (const c of cambios.slice(0, 5)) {
      const li = el('li', 'exp-cambio');
      li.append(el('b', '', c.nombre), el('p', 'exp-cambio-res', c.resumen));
      if (c.diferencias.length) {
        const dl = el('dl', 'exp-cambio-dif');
        for (const dif of c.diferencias.slice(0, 3)) {
          const fila = el('div', '');
          const dd1 = el('dd', 'antes'); dd1.append(el('span', '', tx('Antes', 'Before')), document.createTextNode(dif.antes));
          const dd2 = el('dd', 'ahora'); dd2.append(el('span', '', tx('Ahora', 'Now')), document.createTextNode(dif.ahora));
          fila.append(el('dt', '', dif.campo), dd1, dd2);
          dl.append(fila);
        }
        li.append(dl);
      }
      if (!c.desaparecida) li.append(boton('b3 exp-cambio-ver', tx('Ver la oferta', 'See the offer'), { expVerOferta: c.slug }));
      ul.append(li);
    }
    sec.append(ul);
    if (cambios.length > 5) sec.append(el('p', 'exp-cambios-mas', tx(`Y ${cambios.length - 5} más.`, `And ${cambios.length - 5} more.`)));
    sec.append(boton('b1 exp-cambios-vale', tx('Entendido', 'Got it'), { expCambiosVistos: '' }));
    caja.replaceChildren(sec);
    caja.hidden = false;
  }

  function tarjetaParaTi(clave, sobre, titulo, texto, datos, href) {
    const t = href ? propio(el('a', 'exp-pt-tarjeta')) : boton('exp-pt-tarjeta', '', datos);
    if (href) t.href = href;
    const ico = el('span', 'exp-pt-ico'); ico.append(icono(clave, 22));
    t.append(ico, el('small', '', sobre), el('b', '', titulo));
    if (texto) t.append(el('span', '', texto));
    return t;
  }
  function pintarParaTi() {
    const caja = hueco('para-ti');
    if (!caja) return;
    const anio = X.anioResumen(new Date());
    const fila = el('div', 'exp-pt-fila');
    fila.append(tarjetaParaTi('chat', tx('Nuevo', 'New'), tx('Pregunta a RWAdar', 'Ask RWAdar'),
      tx('Escribe tu duda y te respondemos con las fichas al lado.', 'Type your question and we answer with the pages alongside.'), { expAbrirChat: '' }));
    if (anio) {
      fila.append(tarjetaParaTi('resumen', tx('Hasta el 31 de enero', 'Until 31 January'), tx(`Tu ${anio} en RWAdar`, `Your ${anio} on RWAdar`),
        tx('El año del radar en cifras y lo que has hecho tú.', "The radar's year in numbers and what you did."), { expAbrirAnio: '' }));
    }
    if (progresoAcademy) {
      const n = X.estadoNiveles(LECCIONES, progresoAcademy, idioma());
      fila.append(tarjetaParaTi('nivel', n.insignia ? tx(`Tu insignia: ${n.insignia}`, `Your badge: ${n.insignia}`) : 'RWAdar Academy',
        n.completada ? tx('Academy completada', 'Academy complete') : tx(`Nivel ${n.nivelActual}`, `Level ${n.nivelActual}`), n.siguiente, null, '/academy/'));
    } else {
      fila.append(tarjetaParaTi('nivel', 'RWAdar Academy', tx('9 lecciones en 3 niveles', '9 lessons in 3 levels'),
        tx('Termina un nivel y se desbloquea el siguiente, con tu insignia.', 'Finish a level and the next one unlocks, with your badge.'), null, '/academy/'));
    }
    const sec = propio(el('section', 'exp-pt'));
    sec.setAttribute('aria-labelledby', 'expParaTiTit');
    const h2 = el('h2', 'ini-bloque-tit exp-pt-tit', tx('Para ti', 'For you'));
    h2.id = 'expParaTiTit';
    sec.append(h2, fila);
    caja.replaceChildren(sec);
    caja.hidden = false;
  }

  /* El botón redondo: en Inicio (en el móvil, solo con la pestaña Inicio). */
  let fab = null;
  function ponerBotonChat() {
    if (!hueco('para-ti')) return;
    fab = boton('exp-fab', '', { expAbrirChat: '' });
    fab.setAttribute('aria-label', tx('Pregunta a RWAdar', 'Ask RWAdar'));
    fab.append(icono('chat', 26));
    document.body.append(fab);
    const panel = document.getElementById('movilPanelInicio');
    const mirar = () => {
      const movil = document.documentElement.classList.contains('movil-ui');
      fab.hidden = movil && (!panel || panel.hidden);
      fab.setAttribute('aria-label', tx('Pregunta a RWAdar', 'Ask RWAdar'));
    };
    mirar();
    if (panel) new MutationObserver(mirar).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(mirar).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }

  /* Perfil › Novedades: tres filas más. */
  function pintarPerfil() {
    const menu = hueco('perfil');
    if (!menu) return;
    menu.querySelectorAll('[data-exp-fila]').forEach((n) => n.remove());
    const anio = X.anioResumen(new Date());
    const n = seguidos().filter((s) => s.tipo === 'oferta').length;
    const fila = (clave, titulo, sub, datos) => {
      const b = boton('movil-menu-fila exp-fila', '', { ...datos, expFila: '' });
      const ico = el('span', 'movil-menu-icono'); ico.setAttribute('aria-hidden', 'true'); ico.append(icono(clave, 20));
      const t = el('span', ''); t.append(el('b', '', titulo), el('small', '', sub));
      const flecha = el('i', '', '›'); flecha.setAttribute('aria-hidden', 'true');
      b.append(ico, t, flecha);
      return b;
    };
    menu.append(fila('chat', tx('Pregunta a RWAdar', 'Ask RWAdar'), tx('El chat del radar: responde con lo publicado', "The radar's chat: answers with what is published"), { expAbrirChat: '' }));
    if (anio) menu.append(fila('resumen', tx(`Tu ${anio} en RWAdar`, `Your ${anio} on RWAdar`), tx('El año del radar y lo tuyo, hasta el 31 de enero', 'The radar\'s year and yours, until 31 January'), { expAbrirAnio: '' }));
    menu.append(fila('seguir', tx(`Ofertas que sigues · ${n}`, `Offers you follow · ${n}`),
      n ? tx('Te decimos en Inicio qué ha cambiado', 'Home tells you what changed') : tx('Pulsa «Avísame si cambia» en una oferta', 'Tap «Tell me if it changes» on an offer'), { expVerSeguidas: '' }));
  }
  function verSeguidas() {
    const lista = seguidos().filter((s) => s.tipo === 'oferta');
    if (!lista.length) { location.assign('/#emisiones'); return; }
    abrirChat(tx('¿Cómo me entero de los cambios?', 'How do I hear about changes?'));
    const registro = chat?.d.querySelector('.exp-chat-registro');
    if (!registro) return;
    const caja = propio(el('div', 'exp-chat-rw'));
    caja.append(el('p', '', tx(`Sigues ${lista.length} ${lista.length === 1 ? 'oferta' : 'ofertas'}:`, `You follow ${lista.length} ${lista.length === 1 ? 'offer' : 'offers'}:`)));
    for (const s of lista.slice(0, 12)) {
      const b = boton('exp-chat-ficha', '', { expTarjeta: 'oferta', expSlug: s.slug });
      const txt = el('span', 'exp-chat-ficha-txt');
      txt.append(el('small', '', tx('Oferta', 'Offer')), el('b', '', s.nombre));
      b.append(txt, icono('flecha', 18));
      caja.append(b);
    }
    registro.append(caja);
  }

  function pintarInicio() {
    pintarCartel();
    pintarCambios();
    pintarParaTi();
    pintarPerfil();
  }

  /* Los clics de todo lo de arriba (cartel, tarjetas, botón, filas). */
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t.closest) return;
    if (t.closest('[data-exp-abrir-novedades]')) {
      cargarNovedades().then((d) => { if (d) abrirNovedades(d, { visto: () => marcarNovedadesVistas(d) }); });
      return;
    }
    if (t.closest('[data-exp-abrir-chat]')) { abrirChat(); return; }
    if (t.closest('[data-exp-abrir-anio]')) { abrirAnio(); return; }
    if (t.closest('[data-exp-ver-seguidas]')) { verSeguidas(); return; }
    const ver = t.closest('[data-exp-ver-oferta]');
    if (ver && typeof abrirDetalleOfertaLocal === 'function') { abrirDetalleOfertaLocal(ver.dataset.expVerOferta); return; }
    if (t.closest('[data-exp-cambios-vistos]')) {
      const lista = seguidos();
      const catalogo = { ofertas: ofertas() };
      guardarSeguidos(X.aceptarCambios(lista, catalogo, X.cambiosSeguidos(lista, catalogo, idioma())));
      anunciar(tx('Hecho. Te avisaremos del próximo cambio.', 'Done. We will tell you about the next change.'));
    }
  });

  globalThis.RWAdarHistoria = Object.freeze({ crear: crearHistoria, abrirNovedades, abrirAnio, abrirChat });

  function empezar() {
    vigilarFichas();
    pintarInicio();
    ponerBotonChat();
    progresoListo.then(() => { pintarParaTi(); });
    document.addEventListener('rwadar:experiencia', () => { pintarCambios(); pintarPerfil(); });
    globalThis.RWAdarIdioma?.suscribirIdioma?.(() => { pintarInicio(); });
    addEventListener('storage', (e) => { if (e.key === CLAVE_AVISAME) { pintarCambios(); pintarPerfil(); } });
  }
  // Tras los demás scripts (el catálogo se carga después de este): DOMContentLoaded o, si ya pasó, load.
  let empezado = false;
  const una = () => { if (!empezado) { empezado = true; empezar(); } };
  if (document.readyState === 'complete') una();
  else { document.addEventListener('DOMContentLoaded', una, { once: true }); addEventListener('load', una, { once: true }); }
})();
