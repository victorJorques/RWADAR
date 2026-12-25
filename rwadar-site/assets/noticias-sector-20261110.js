'use strict';
/* =====================================================================
   RWAdar · «Noticias del sector» (10/11/2026; rediseño de Inicio, el mismo día)
   ---------------------------------------------------------------------
   Pinta la sección [data-noticias] con /datos/noticias-v2.json (estático,
   del propio despliegue; el navegador no habla con nadie más). Dos modos:
   (diseño del 23/12/2026: prototipo de Víctor; estilos en interfaz-20261223.css).
   - data-noticias="portada" (Inicio): la primera, grande, y tres tarjetas. Cada una es un enlace a su
     detalle en /mercado/#<id>. «Hoy» o «Ayer» según la fecha de quien mira.
     Llegan ya escritas en el HTML publicado (rwadar-noticias-portada.js):
     si son de esta edición y la página está en castellano, no se rehacen.
   - data-noticias="lista" (/mercado/, «Noticias relacionadas»; /noticias/
     lleva ahí): todas; debajo de la portada, «Por qué te importa»
     (data-noticias-nivel="3": los titulares son h3). Al pulsar, un
     <dialog> con todo el detalle: «Por qué te importa», la fuente y «Leer
     en la fuente (sales de RWAdar) ↗» (rel="noopener noreferrer"). Escape o
     «×» lo cierran y el foco vuelve a la tarjeta. Un enlace /noticias/#<id>
     abre esa noticia (/noticias/#<id> lleva a /mercado/#<id>).
   Las fotos son ilustrativas (ilustran el tema, no son de la noticia) y las
   sirve RWAdar en /noticias-editoriales/<clave>.webp (la clave es el campo
   «imagen»). Si una no carga o la noticia no trae «imagen», queda el fondo
   oscuro y el titular sigue legible. Desde el 22/11/2026 unas son fotos
   reales con licencia libre de Wikimedia Commons y otras, escenas generadas
   con IA: su origen y su crédito salen de /datos/fotos-noticias.json
   (modelo.RUTA_CREDITOS). Debajo de cada tarjeta, el crédito corto («Foto:
   autor · licencia · Wikimedia Commons», enlace a la página del archivo) o
   «Ilustración generada con IA»; en /mercado/ y en el detalle, el texto
   alternativo de una foto real es su descripción (en Inicio la foto va
   dentro del enlace de la noticia y sigue decorativa: el nombre del enlace
   es el titular). Sin ese archivo, una foto real se ve sin crédito, nunca
   con uno falso, y las de IA siguen diciendo que lo son (modelo.FOTOS_IA).
   La línea de debajo de la sección dice la verdad de las fotos que se ven
   (modelo.notaFotos).
   Los textos de cada noticia salen del archivo en el idioma elegido (los
   campos «en» en inglés) y no pasan por el diccionario; los de la interfaz
   los traduce idioma-web con lib/idioma-en.js. Todo se escribe con
   textContent: ningún dato puede meter marcado.
   ===================================================================== */
(() => {
  const modelo = globalThis.RWAdarNoticiasModelo;
  const RUTA = '/datos/noticias-v2.json', PLAZO_MS = 10000;
  let seccion, modo, lista, estado, fecha, nota, dialogo, cuerpoDlg, datos = null, creditos = null, abierta = null, origenFoco = null, suscrito = false, filtro = 'todo';

  const idioma = () => (globalThis.RWAdarIdioma?.obtenerIdioma?.() === 'en' ? 'en' : 'es');
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // «Hoy» y «Ayer» se cuentan con el día local de quien mira.
  const hoy = () => modelo.fechaLocal(new Date());
  function el(etiqueta, clase, texto) {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }
  function etiqueta(n, clase) {
    const cual = modelo.etiquetaReciente(n, hoy());
    return cual ? el('span', `nt-hoy${cual === 'Ayer' ? ' nt-hoy--ayer' : ''}${clase ? ' ' + clase : ''}`, cual) : null;
  }
  /* Un dato de la noticia: en su idioma y sin pasar por el diccionario. */
  function dato(etiqueta, clase, texto) {
    const n = el(etiqueta, clase, texto);
    n.setAttribute('translate', 'no');
    n.lang = idioma();
    return n;
  }
  /* La foto: decorativa (el titular ya lo dice todo) y sin datos de quien mira
     para nadie más que RWAdar. Los atributos (src, srcset, sizes, loading…)
     los da el modelo (atributosFoto), los mismos que escribe el publicador en
     Inicio: aquí no se escribe ninguno a mano. Si falla, se quita y queda el fondo. */
  function foto(n, clase, papel, { describir = false } = {}) {
    const caja = el('span', clase);
    const a = modelo.atributosFoto(n, papel);
    // Una foto real fuera de un enlace (/mercado/ y el detalle) dice lo que se ve; las demás, decorativas.
    const c = describir ? modelo.creditoFoto(n, creditos, idioma()) : null;
    const alt = a && c && c.origen === 'foto' ? c.alt : '';
    if (!alt) caja.setAttribute('aria-hidden', 'true');
    if (!a) { caja.classList.add('nt-foto--sin'); return caja; }
    const img = document.createElement('img');
    img.alt = alt;
    // La descripción está en castellano (también con la web en inglés).
    if (alt) { img.lang = 'es'; img.setAttribute('translate', 'no'); }
    for (const k of ['width', 'height', 'decoding', 'loading']) if (a[k] !== undefined) img.setAttribute(k, a[k]);
    img.addEventListener('error', () => { img.remove(); caja.classList.add('nt-foto--sin'); }, { once: true });
    for (const k of ['src', 'srcset', 'sizes']) img.setAttribute(k, a[k]);
    caja.append(img);
    return caja;
  }
  /* El crédito de la foto, fuera del enlace de la tarjeta: una foto real,
     «Foto: autor · licencia · Wikimedia Commons», con la licencia enlazada a
     su texto (si tiene dirección) y «Wikimedia Commons» a la página del
     archivo (los trozos los da el modelo: creditoFoto().partes); en el
     detalle, además, «· recortada»; una de IA, «Ilustración generada con
     IA»; sin crédito conocido, nada. El mismo marcado que escribe el
     publicador en Inicio (rwadar-noticias-portada.js). */
  function credito(n, clase = 'nt-credito', { detalle = false } = {}) {
    const c = modelo.creditoFoto(n, creditos, idioma());
    if (!c) return null;
    if (c.origen === 'ia') return dato('span', clase + ' nt-credito--ia', c.texto);
    const caja = dato('span', clase + ' nt-credito--foto', '');
    for (const parte of c.partes) {
      if (!parte.enlace) { caja.append(parte.texto); continue; }
      const a = el('a', 'nt-credito-enl', parte.texto);
      a.href = parte.enlace;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      caja.append(a);
    }
    if (detalle) caja.append(' · ' + c.recorte);
    return caja;
  }
  function meta(n, clase) {
    const lengua = idioma(), p = el('p', clase);
    const cuando = dato('time', '', modelo.fechaCorta(n.fecha, lengua));
    cuando.dateTime = n.fecha;
    p.append(cuando, ' · ', dato('span', '', modelo.etiquetaCategoria(n.categoria, lengua)), ' · ', dato('span', '', modelo.etiquetaAmbito(n.ambito, lengua)));
    return p;
  }
  /* Como en una app de bolsa: la fuente (lo que va antes de la primera coma
     de su nombre, tal como lo escribe RWAdar; en inglés, los organismos
     traducidos: modelo.fuenteCorta) y la fecha, en pequeño. El mismo marcado
     que escribe el publicador en Inicio (rwadar-noticias-portada.js). */
  function metaFuente(n) {
    const p = el('span', 'nt-meta x-nc-meta');
    const fuente = el('span', 'nt-fuente-corta', modelo.fuenteCorta(n, idioma()));
    fuente.lang = modelo.fuenteTraducida(n, idioma()) ? 'en' : 'es'; fuente.setAttribute('translate', 'no');
    const cuando = el('time');
    cuando.setAttribute('translate', 'no'); cuando.lang = idioma();
    cuando.dateTime = n.fecha; cuando.textContent = modelo.fechaCorta(n.fecha, idioma());
    p.append(fuente, ' · ', cuando);
    return p;
  }

  /* «Tu país»: el que tienes elegido. Lo de la Unión Europea cuenta para quien vive en ella. */
  const UE = new Set(['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK']);
  function esDeTuPais(n) {
    let c = 'ES'; try { c = localStorage.getItem('rwadar-pais-residencia') || 'ES'; } catch { /* España */ }
    return (n.ambito === 'España' && c === 'ES') || (n.ambito === 'UE' && UE.has(c));
  }

  async function pedirJSON(ruta) {
    const abort = new AbortController(), reloj = setTimeout(() => abort.abort(), PLAZO_MS);
    try {
      const r = await fetch(ruta, { credentials: 'omit', cache: 'no-cache', headers: { Accept: 'application/json' }, signal: abort.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(reloj); }
  }
  async function cargar() {
    try { return modelo.validarNoticias(await pedirJSON(RUTA)); } catch { return null; }
  }
  // Los créditos: si no llegan o no valen, ninguno (nunca uno falso).
  async function cargarCreditos() {
    try { return modelo.creditosValidos(await pedirJSON(modelo.RUTA_CREDITOS)); } catch { return null; }
  }

  /* Una noticia (23/12/2026, prototipo de Víctor): foto a la izquierda, antetítulo con su color, titular y «fuente ·
     fecha»; en Inicio la primera va grande. En Inicio cada una es un enlace a su detalle; en /mercado/ el titular es un
     botón que abre el diálogo (su ::after cubre la tarjeta). */
  function tarjeta(n, i) {
    const t = modelo.textos(n, idioma()), enLista = modo === 'lista', papel = i === 0 && !enLista ? 'portada' : 'tarjeta';
    const li = el('li'), caja = el(enLista ? 'article' : 'a', 'x-nc x-cat-' + n.categoria), txt = el(enLista ? 'div' : 'span', 'x-nc-txt');
    const ante = el('span', 'x-nc-ante'); ante.append(dato('span', '', modelo.antetitulo(n, idioma())));
    let titular;
    if (enLista) {
      li.id = n.id;
      caja.setAttribute('aria-labelledby', 'nt-t-' + n.id);
      titular = el('h2', 'x-nc-tit'); titular.id = 'nt-t-' + n.id;
      const b = el('button', 'nt-abrir'); b.type = 'button'; b.dataset.ntId = n.id; b.append(dato('span', '', t.titulo));
      titular.append(b);
    } else {
      caja.href = '/mercado/#' + encodeURIComponent(n.id); caja.dataset.ntId = n.id;
      titular = dato('span', 'x-nc-tit', t.titulo);
    }
    const porque = el('span', 'x-nc-porque'); porque.append(el('b', '', 'Por qué te importa:'), ' ', dato('span', '', t.porQueImporta));
    txt.append(ante, titular, porque, metaFuente(n));
    caja.append(foto(n, 'x-nc-foto', papel, { describir: enLista }), txt);
    li.append(caja);
    const cr = credito(n);
    if (cr) li.append(cr);
    return li;
  }
  /* «Hoy» o «Ayer», según el día de quien mira, al final de «fuente · fecha». */
  function ponerRecientes() {
    for (const m of lista.querySelectorAll('.x-nc-ante')) {
      m.querySelector('.nt-hoy')?.remove();
      const id = m.closest('[data-nt-id]')?.dataset.ntId || m.closest('li[id]')?.id;
      const n = datos.noticias.find(x => x.id === id);
      const cual = n && etiqueta(n);
      if (cual) m.append(' ', cual);
    }
    pintarTitulos();
  }
  /* «Novedades de hoy» solo si alguna noticia lleva fecha de hoy; si no, «Últimas novedades». Nunca se dice «hoy» de más. */
  function pintarTitulos() {
    const deHoy = datos.noticias.some(n => n.fecha === hoy()), rotulo = deHoy ? 'Novedades de hoy' : 'Noticias que importan';
    for (const [id, texto] of [['ntTit', rotulo], ['iniTiraRot', deHoy ? 'Noticia de hoy' : 'Última noticia']]) { const x = document.getElementById(id); if (x && x.textContent !== texto && !(x.dataset.puesto === texto)) { x.textContent = texto; x.dataset.puesto = texto; } }
    const tira = document.getElementById('iniTira'), txt = document.getElementById('iniTiraTxt'), primera = datos.noticias[0];
    if (tira && txt && primera) { txt.textContent = modelo.textos(primera, idioma()).titulo; txt.lang = idioma(); tira.href = '/mercado/#' + encodeURIComponent(primera.id); tira.hidden = false; }
  }

  function pintar() {
    if (!seccion) return;
    // idioma-web carga después (defer, en orden): se suscribe al pintar.
    if (!suscrito && globalThis.RWAdarIdioma?.suscribirIdioma) { suscrito = true; globalThis.RWAdarIdioma.suscribirIdioma(pintar); }
    /* Sin el archivo, la lista que trae Inicio ya escrita es la misma edición
       publicada: se queda (solo en castellano) en lugar del aviso de error. */
    if (!datos && lista.dataset.ntPrepintado && lista.children.length && idioma() === 'es') {
      seccion.dataset.noticiasEstado = 'prepintado';
      estado.hidden = true;
      return;
    }
    seccion.dataset.noticiasEstado = datos ? 'listo' : 'sin-datos';
    if (!datos) {
      lista.hidden = true; nota.hidden = true; if (fecha) fecha.hidden = true;
      estado.hidden = false;
      estado.textContent = 'Ahora no podemos mostrar las noticias. Vuelve a intentarlo más tarde.';
      return;
    }
    estado.hidden = true;
    estado.textContent = '';
    if (fecha) {
      fecha.replaceChildren(el('span', '', 'Actualizadas el'), ' ');
      const cuando = el('time', 'nt-fecha', modelo.fechaBreve(datos.actualizadoEl, idioma()));
      cuando.dateTime = datos.actualizadoEl;
      cuando.setAttribute('translate', 'no');
      fecha.append(cuando);
      fecha.hidden = false;
    }
    lista.hidden = false;
    /* Inicio llega con las tres ya escritas por el publicador
       (data-nt-prepintado = la firma de lo pintado): si es la misma edición y
       la página está en castellano, no se rehacen, solo se pone «Hoy» o
       «Ayer». Si no (inglés, otra edición), se rehacen. */
    if (modo === 'portada' && !modelo.debeRepintar({ prepintado: lista.dataset.ntPrepintado, datos, idioma: idioma() })) {
      // El publicador ya escribió los créditos y la nota de esta edición.
      nota.hidden = false;
      ponerRecientes();
      return;
    }
    delete lista.dataset.ntPrepintado;
    const enfocada = document.activeElement?.closest?.('[data-nt-id]')?.dataset.ntId;
    const noticias = modo === 'lista' ? datos.noticias.filter(n => modelo.pasaFiltro(n, filtro, esDeTuPais(n))) : datos.noticias.slice(0, modelo.EN_INICIO);
    if (modo === 'lista' && !noticias.length) { estado.hidden = false; estado.textContent = 'Ninguna noticia con este filtro ahora mismo.'; }
    // La línea de debajo: la verdad de las fotos que se ven (todas reales, de IA, de las dos o sin crédito).
    nota.textContent = modelo.notaFotos(noticias, creditos, idioma());
    nota.lang = idioma(); nota.setAttribute('translate', 'no');
    nota.hidden = false;
    lista.replaceChildren(...noticias.map(tarjeta));
    ponerRecientes();
    if (enfocada) lista.querySelector(`[data-nt-id="${CSS.escape(enfocada)}"]`)?.focus({ preventScroll: true });
    if (abierta && dialogo?.open) pintarDetalle(abierta);
  }

  /* ---- Detalle (/noticias/) ---- */
  function pintarDetalle(n) {
    const lengua = idioma(), t = modelo.textos(n, lengua);
    const marco = el('article', 'nt-dlg-art');
    const arte = foto(n, 'nt-dlg-arte', 'detalle', { describir: true });
    const cr = credito(n, 'nt-dlg-credito', { detalle: true });
    const m = meta(n, 'nt-dlg-meta');
    const reciente = etiqueta(n, 'nt-hoy--dlg');
    if (reciente) m.append(' ', reciente);
    const titulo = dato('h2', 'nt-dlg-tit', t.titulo);
    titulo.id = 'ntDlgTit';
    // Sin «tituloInformativo»: repetía el titular con otras palabras.
    marco.append(arte, ...(cr ? [cr] : []), m, titulo, dato('p', 'nt-dlg-resumen', t.resumen));
    const importa = el('section', 'nt-dlg-bloque nt-dlg-importa');
    importa.append(el('h3', '', 'Por qué te importa'), dato('p', '', t.porQueImporta));
    const fuente = el('section', 'nt-dlg-bloque nt-dlg-fuente');
    // El nombre de la fuente va como lo escribe RWAdar, en castellano; en
    // inglés se avisa, como hace FuenteOriginal en la app.
    const nombre = el('p', 'nt-dlg-fuente-nombre', n.fuente.nombre);
    nombre.lang = 'es'; nombre.setAttribute('translate', 'no');
    const enCastellano = lengua === 'en' ? el('p', 'nt-dlg-fuente-idioma', 'Texto original de la fuente (en castellano)') : null;
    const consulta = el('p', 'nt-dlg-consulta');
    const dia = el('time', '', modelo.fechaCorta(n.consultadaEl, lengua));
    dia.dateTime = n.consultadaEl; dia.setAttribute('translate', 'no');
    consulta.append(el('span', '', 'Consultada el'), ' ', dia);
    fuente.append(el('h3', '', 'Fuente'), ...(enCastellano ? [enCastellano] : []), nombre, consulta);
    const ir = el('a', 'nt-dlg-ir');
    ir.href = n.fuente.url;
    ir.target = '_blank';
    ir.rel = 'noopener noreferrer';
    // La flecha va dentro del mismo texto, pegada a la última palabra con un
    // espacio de no separación: si el texto pasa a dos líneas, baja con ella.
    const leer = el('span', 'nt-dlg-ir-txt', 'Leer en la fuente (sales de RWAdar)');
    const flecha = el('span', 'nt-dlg-ir-flecha', ' ↗'); flecha.setAttribute('aria-hidden', 'true');
    leer.append(flecha);
    ir.append(leer);
    const aviso = el('p', 'nt-dlg-aviso', 'Selección editorial de RWAdar con enlace a la fuente. No es una recomendación.');
    marco.append(importa, fuente, ir, aviso);
    cuerpoDlg.replaceChildren(marco);
  }
  function abrir(id, boton) {
    const n = datos?.noticias.find(x => x.id === id);
    if (!n || !dialogo) return;
    abierta = n;
    origenFoco = boton || lista.querySelector(`[data-nt-id="${CSS.escape(id)}"]`);
    pintarDetalle(n);
    cuerpoDlg.scrollTop = 0;
    if (!dialogo.open) {
      if (typeof dialogo.showModal === 'function') dialogo.showModal(); else dialogo.setAttribute('open', '');
    }
    document.documentElement.classList.add('nt-dialogo-abierto');
    dialogo.querySelector('[data-nt-cerrar]').focus({ preventScroll: true });
  }
  function cerrar() { if (dialogo.open) dialogo.close(); }
  function alCerrar() {
    abierta = null;
    document.documentElement.classList.remove('nt-dialogo-abierto');
    // El enlace /noticias/#id ya se ha usado: no vuelve a abrir al recargar.
    if (/^#[a-z0-9-]+$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    const destino = origenFoco && document.contains(origenFoco) ? origenFoco : null;
    origenFoco = null;
    if (destino) {
      destino.scrollIntoView({ block: 'nearest', behavior: quieto() ? 'auto' : 'smooth' });
      destino.focus({ preventScroll: true });
    }
  }
  /* /noticias/#<id>: abre esa noticia (llegando desde Inicio). */
  function abrirDesdeAncla() {
    const m = /^#([a-z0-9-]+)$/.exec(location.hash || '');
    if (m && datos?.noticias.some(n => n.id === m[1])) abrir(m[1]);
  }

  /* Titulares automáticos de /mercado/: prensa en español y organismos, del servidor de RWAdar. En inglés, solo los de los
     organismos que publican en inglés. Texto plano y enlace https; si algo falla, el bloque se queda oculto. */
  async function titulares() {
    const caja = document.getElementById('titulares'), ul = document.getElementById('titularesLista');
    if (!caja || !ul) return;
    try {
      const r = await fetch('/api/v1/noticias', { credentials: 'omit', headers: { Accept: 'application/json' } });
      if (!r.ok) return;
      const d = await r.json(), lengua = idioma();
      const filas = [...(d.prensa || []), ...(d.oficiales || [])].filter(n => n && n.idioma === lengua && typeof n.titulo === 'string' && /^https:\/\//.test(n.enlace) && /^\d{4}-\d\d-\d\d$/.test(n.fecha))
        .sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
      ul.replaceChildren(...filas.map(n => {
        const li = el('li'), a = el('a', 'x-titular'), dia = el('time', '', modelo.fechaCorta(n.fecha, lengua)), pie = el('small');
        a.href = n.enlace; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow';
        const t = el('b', '', n.titulo); t.lang = n.idioma; t.setAttribute('translate', 'no');
        const medio = el('span', '', n.organismo); medio.setAttribute('translate', 'no');
        dia.dateTime = n.fecha; pie.append(medio, ' · ', dia, ' ↗'); a.append(t, pie); li.append(a); return li;
      }));
      caja.hidden = !filas.length;
    } catch { /* sin titulares: la página sigue igual */ }
  }

  async function iniciar() {
    seccion = document.querySelector('[data-noticias]');
    lista = document.getElementById('ntLista');
    estado = document.getElementById('ntEstado');
    fecha = document.getElementById('ntFecha');
    nota = document.getElementById('ntNota');
    dialogo = document.getElementById('ntDialogo');
    cuerpoDlg = document.getElementById('ntDlgCuerpo');
    if (!seccion || !lista || !estado || !nota || !modelo) return;
    modo = seccion.dataset.noticias === 'lista' ? 'lista' : 'portada';
    if (modo === 'lista') {
      if (!dialogo || !cuerpoDlg) return;
      lista.addEventListener('click', ev => {
        const b = ev.target.closest('.nt-abrir');
        if (b) abrir(b.dataset.ntId, b);
      });
      dialogo.addEventListener('click', ev => {
        // Pulsar fuera de la caja (en el fondo oscuro) también cierra.
        if (ev.target.closest('[data-nt-cerrar]') || ev.target === dialogo) cerrar();
      });
      dialogo.addEventListener('close', alCerrar);
      addEventListener('hashchange', abrirDesdeAncla);
      const filtros = document.getElementById('ntFiltros');
      filtros?.addEventListener('click', ev => {
        const b = ev.target.closest('[data-nt-filtro]'); if (!b || !datos) return;
        filtro = b.dataset.ntFiltro;
        for (const x of filtros.querySelectorAll('[data-nt-filtro]')) x.setAttribute('aria-pressed', String(x === b));
        pintar();
      });
      document.addEventListener('rwadar:pais', () => { if (datos && filtro === 'pais') pintar(); });
    }
    [datos, creditos] = await Promise.all([cargar(), cargarCreditos()]);
    pintar();
    if (modo === 'lista') { abrirDesdeAncla(); titulares(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  else iniciar();
})();
