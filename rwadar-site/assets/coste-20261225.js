'use strict';
/* La calculadora de coste (/calculadora/, 25/12/2026, versión 22 del prototipo de Víctor). El importe y los años se quedan
   en la página: no se envían ni se guardan. Los datos son los del comparador (/datos/comparar.json) y la cuenta, la de
   ficha-editorial, la misma que en la app. Lo que una fuente no publica nunca cuenta como cero. */
(() => {
  const raiz = document.getElementById('coste'), motor = globalThis.RWAdarDisponibilidad, modelo = globalThis.RWAdarFichaEditorial;
  if (!raiz || !motor || !modelo) return;
  const CLAVE_PAIS = 'rwadar-pais-residencia', IMPORTES = [100, 250, 500, 1000, 2500, 5000, 10000, 50000, 100000];
  const $ = id => document.getElementById(id), el = (tag, clase, texto) => { const n = document.createElement(tag); if (clase) n.className = clase; if (texto !== undefined) n.textContent = texto; return n; };
  const euros = n => n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const pedida = new URLSearchParams(location.search).get('o') || '';
  let ofertas = [];
  function tarjeta({ o, c, e }, tope, anios) {
    const li = el('li', 'coste-of' + (o.slug === pedida ? ' coste-of--elegida' : '')), cab = el('div', 'coste-cab'), a = el('a', '', o.titulo);
    a.href = '/ofertas/' + o.slug;
    const h = el('h3'); h.append(a); cab.append(h, el('strong', '', (c.completo ? '' : 'Al menos ') + euros(c.total)));
    const barra = el('progress', 'coste-barra'); barra.max = tope || 1; barra.value = c.total; barra.setAttribute('aria-hidden', 'true');
    const partes = el('dl');
    for (const [t, v] of [['Al entrar', c.entrada], ['En ' + anios + (anios === 1 ? ' año' : ' años'), c.anual], ['Al salir', c.salida]]) { const d = el('div'); d.append(el('dt', '', t), el('dd', v === null ? 'comparar-sin' : '', v === null ? 'Sin confirmar' : euros(v))); partes.append(d); }
    li.append(cab, el('p', 'coste-emi', o.plataforma + ' · ' + motor.etiquetaEstado(e, 'es')), barra, partes);
    if (c.nota) li.append(el('p', 'coste-emi', c.nota));
    return li;
  }
  function pintar() {
    const importe = IMPORTES[Number($('costeImporte').value)] || 1000, anios = Number($('costeAnios').value) || 1, pais = $('costePais').value;
    $('costeImporteTxt').textContent = euros(importe); $('costeAniosTxt').textContent = anios;
    const hoy = ofertas.map(o => modelo.paraComparar(o)); // lo vencido (día de España) no entra en la cuenta
    const lista = hoy.map(o => ({ o, c: modelo.costeEnEuros(o.coste, importe, anios), e: motor.estadoEnPais(o, pais).estado })).filter(x => x.c && (x.e !== 'no_disponible' || x.o.slug === pedida))
      .sort((a, b) => (b.o.slug === pedida) - (a.o.slug === pedida) || a.c.total - b.c.total || a.o.titulo.localeCompare(b.o.titulo, 'es'));
    const tope = Math.max(...lista.map(x => x.c.total), 0), caja = $('costeLista'), sin = hoy.length - hoy.filter(o => o.coste).length;
    $('costeEstado').textContent = euros(importe) + ' durante ' + anios + (anios === 1 ? ' año' : ' años') + ' en ' + lista.length + ' ofertas que publican algún coste. Otras ' + sin + ' no lo publican o hay que leerlo en su ficha.';
    caja.replaceChildren();
    for (const [titulo, texto, grupo] of [['Publican todo', 'Al entrar, cada año y al salir.', lista.filter(x => x.c.completo)], ['Les falta algún dato', 'La suma es lo mínimo que sabemos: pueden costar más.', lista.filter(x => !x.c.completo)]]) {
      if (!grupo.length) continue;
      const ul = el('ul', 'coste-lista'); ul.append(...grupo.map(x => tarjeta(x, tope, anios)));
      caja.append(el('h2', '', titulo), el('p', 'coste-emi', texto), ul);
    }
  }
  async function iniciar() {
    const pais = $('costePais');
    for (const p of motor.listaPaises('es')) pais.append(new Option(p.nombre, p.codigo));
    try { pais.value = motor.normalizarCodigo(localStorage.getItem(CLAVE_PAIS)) || motor.PAIS_POR_DEFECTO; } catch { pais.value = motor.PAIS_POR_DEFECTO; }
    try {
      const r = await fetch(raiz.dataset.datos, { credentials: 'omit', cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      ofertas = (await r.json()).ofertas;
    } catch { $('costeEstado').textContent = 'Ahora no podemos cargar las ofertas. Inténtalo de nuevo en un momento.'; return; }
    pintar();
    for (const id of ['costeImporte', 'costeAnios']) $(id).addEventListener('input', pintar);
    pais.addEventListener('change', pintar);
    $('costeForm').addEventListener('submit', e => e.preventDefault());
  }
  iniciar();
})();
