'use strict';
/* Comparador de ofertas (/comparar/, 23/12/2026). Hasta tres ofertas lado a lado, con el país de residencia de la
   portada (la misma clave de almacenamiento). La selección va en la dirección (?o=a,b,c), para poder compartirla; no
   se envía a RWAdar. Los datos salen de /datos/comparar.json, que rwadar-paginas.js escribe con el catálogo. */
(() => {
  const raiz = document.getElementById('comparar'), motor = globalThis.RWAdarDisponibilidad, modelo = globalThis.RWAdarFichaEditorial;
  if (!raiz || !motor) return;
  const CLAVE_PAIS = 'rwadar-pais-residencia', SIN = 'Sin confirmar';
  const $ = id => document.getElementById(id);
  const selectores = [1, 2, 3].map(n => $('compararO' + n)), estado = $('compararEstado');
  let ofertas = [];
  /* Con la revisión vencida (día de España) no se enseña mínimo, coste, salida, país ni título comercial. */
  const aplicarVigencia = lista => modelo && modelo.paraComparar ? lista.map(o => modelo.paraComparar(o)) : [];
  const corta = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d.split('-').reverse().join('/') : SIN;
  const el = (tag, clase, texto) => { const n = document.createElement(tag); if (clase) n.className = clase; if (texto !== undefined) n.textContent = texto; return n; };
  const guardado = () => { try { return motor.normalizarCodigo(localStorage.getItem(CLAVE_PAIS)); } catch { return ''; } };
  const enlaceSeguro = u => { try { return new URL(u).protocol === 'https:' ? u : ''; } catch { return ''; } };

  function elegidas() {
    const vistas = new Set();
    return selectores.map(s => s.value).filter(v => v && !vistas.has(v) && vistas.add(v)).map(v => aplicarVigencia(ofertas.filter(o => o.slug === v))[0]).filter(Boolean);
  }
  /* El coste en euros del importe y los años elegidos, con lo que publica cada fuente (ficha-editorial). */
  const IMPORTES = [100, 250, 500, 1000, 2500, 5000, 10000, 50000, 100000];
  const euros = n => n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const importe = () => IMPORTES[Number($('compararImporte').value)] || 1000, anios = () => Number($('compararAnios').value) || 1;
  const FILAS = [
    ['¿Desde tu país?', (o, pais) => {
      const e = motor.estadoEnPais(o, pais), caja = el('span');
      caja.append(el('strong', 'comparar-pais comparar-pais--' + e.estado, motor.etiquetaEstado(e.estado, 'es')));
      if (o.coleccion === 'en_camino') caja.append(el('small', '', 'Anunciada: todavía no sabemos dónde se contrata.'));
      else if (e.estado === 'con_requisitos' && e.requisito) caja.append(el('small', '', e.requisito));
      return caja;
    }],
    ['Tipo', o => o.categoria], ['Qué compras', o => o.adquiere], ['Mínimo', o => o.minimo], ['Costes', o => o.costes],
    ['Coste en euros', o => {
      const c = modelo && modelo.costeEnEuros(o.coste, importe(), anios()); if (!c) return '';
      const caja = el('span'); caja.append(el('strong', '', (c.completo ? '' : 'Al menos ') + euros(c.total)));
      caja.append(el('small', '', [['Al entrar', c.entrada], ['En ' + anios() + (anios() === 1 ? ' año' : ' años'), c.anual], ['Al salir', c.salida]].map(([t, v]) => t + ': ' + (v === null ? 'sin confirmar' : euros(v))).join(' · ') + (c.nota ? '. ' + c.nota : '')));
      return caja;
    }],
    ['Cómo se sale', o => o.salida], ['Quién lo guarda', o => o.custodia], ['Supervisión', o => o.supervision],
    ['Revisada', o => {
      const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
      return corta(o.revisada) + (hoy > o.caduca || o.vigente === false ? ' · toca volver a comprobarla' : '');
    }],
    ['Más detalle', o => {
      const caja = el('span', 'comparar-enlaces'), ficha = el('a', '', 'Ver ficha'), web = enlaceSeguro(o.url);
      ficha.href = '/ofertas/' + o.slug; caja.append(ficha);
      if (web) { const a = el('a', '', 'Web oficial ↗'); a.href = web; a.target = '_blank'; a.rel = 'noopener noreferrer'; caja.append(a); }
      return caja;
    }],
  ];
  function pintar() {
    $('compararImporteTxt').textContent = euros(importe()); $('compararAniosTxt').textContent = anios();
    const lista = elegidas(), pais = $('compararPais').value;
    // Una oferta elegida en un hueco no se puede repetir en otro.
    for (const s of selectores) for (const op of s.options) op.disabled = !!op.value && op.value !== s.value && selectores.some(x => x !== s && x.value === op.value);
    const url = new URL(location.href);
    if (lista.length) url.searchParams.set('o', lista.map(o => o.slug).join(',')); else url.searchParams.delete('o');
    history.replaceState(null, '', url.pathname + (url.search ? decodeURIComponent(url.search) : ''));
    $('compararAcciones').hidden = lista.length < 2;
    estado.textContent = lista.length === 0 ? 'Elige al menos dos ofertas.' : lista.length === 1 ? 'Elige otra para comparar.' : 'Comparas ' + lista.length + ' ofertas para residentes en ' + motor.nombrePais(pais, 'es') + '.';
    const caja = $('compararTabla');
    if (!lista.length) { caja.replaceChildren(); return; }
    const t = el('table', 'comparar-tabla'); t.dataset.columnas = lista.length;
    const cab = el('thead'), fila = el('tr'), esquina = el('th', 'comparar-esquina', 'Dato'); esquina.scope = 'col'; fila.append(esquina);
    for (const o of lista) { const th = el('th'); th.scope = 'col'; th.append(el('span', 'comparar-titulo', o.titulo), el('small', '', o.plataforma)); fila.append(th); }
    cab.append(fila);
    const cuerpo = el('tbody');
    for (const [nombre, valor] of FILAS) {
      const tr = el('tr'), th = el('th', '', nombre); th.scope = 'row'; tr.append(th);
      for (const o of lista) { const td = el('td'), v = valor(o, pais); if (v && v.nodeType) td.append(v); else { td.textContent = v || SIN; if (!v) td.className = 'comparar-sin'; } tr.append(td); }
      cuerpo.append(tr);
    }
    t.append(cab, cuerpo); caja.replaceChildren(t);
  }
  async function iniciar() {
    const pais = $('compararPais');
    for (const p of motor.listaPaises('es')) pais.append(new Option(p.nombre, p.codigo));
    pais.value = guardado() || motor.PAIS_POR_DEFECTO;
    try {
      const r = await fetch(raiz.dataset.datos, { credentials: 'omit', cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      ofertas = (await r.json()).ofertas;
    } catch { estado.textContent = 'Ahora no podemos cargar las ofertas. Inténtalo de nuevo en un momento.'; return; }
    const tipos = [...new Set(ofertas.map(o => o.categoria))].sort((a, b) => a.localeCompare(b, 'es'));
    for (const s of selectores) for (const tipo of tipos) {
      const g = document.createElement('optgroup'); g.label = tipo;
      for (const o of aplicarVigencia(ofertas)) if (o.categoria === tipo) g.append(new Option(o.titulo, o.slug));
      s.append(g);
    }
    // Sin ofertas en la dirección, se empieza por las guardadas sin cuenta en este navegador.
    const guardadas = () => { try { const j = JSON.parse(localStorage.getItem('rwadar.favoritos.v1:invitado') || 'null'); return Array.isArray(j && j.ofertas) ? j.ofertas : []; } catch { return []; } };
    const parametro = new URLSearchParams(location.search).get('o');
    const pedidas = (parametro === null ? guardadas() : parametro.split(',')).filter(v => ofertas.some(o => o.slug === v));
    [...new Set(pedidas)].slice(0, 3).forEach((v, i) => { selectores[i].value = v; });
    pintar();
    for (const s of selectores) s.addEventListener('change', pintar);
    for (const id of ['compararImporte', 'compararAnios']) $(id).addEventListener('input', pintar);
    pais.addEventListener('change', () => { try { localStorage.setItem(CLAVE_PAIS, pais.value); } catch { /* vale para esta visita */ } pintar(); });
    $('compararForm').addEventListener('submit', e => e.preventDefault());
    $('compararCopiar').addEventListener('click', async e => {
      const b = e.currentTarget, antes = 'Copiar el enlace de esta comparación';
      try { await navigator.clipboard.writeText(location.href); b.textContent = 'Enlace copiado'; } catch { b.textContent = 'Copia la dirección del navegador'; }
      setTimeout(() => { b.textContent = antes; }, 2500);
    });
  }
  iniciar();
})();
