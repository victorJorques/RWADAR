/* =====================================================================
   RWAdar Academy · test de cada lección y progreso del alumno
   ---------------------------------------------------------------------
   Con una cuenta confirmada: el progreso (lecciones leídas y tests
   hechos) vive en el localStorage de este navegador separado por cuenta. Si el
   navegador no deja guardar (modo privado, almacenamiento bloqueado),
   la lección se lee igual y el test funciona; solo se oculta el botón
   de «Marcar como leída» para no prometer algo que no se cumplirá.

   La página funciona sin este script: el índice se despliega y cada
   respuesta del test se puede abrir con «Ver respuesta».
   ===================================================================== */
(async () => {
  'use strict';
  /* Sin cuenta (las cuentas están en pausa) la lección y el test funcionan
     igual; solo no se guarda el progreso. El test no espera a la cuenta. */
  let CLAVE = '';
  const cuentaLista = (async () => {
    try {
      const cuenta = await window.RWADAR_ACCESO.verificar();
      if (cuenta && cuenta.id) CLAVE = 'rwadar.academy.v1:' + cuenta.id;
    } catch (_) { CLAVE = ''; }
  })();
  const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const vacio = () => ({ leidas: [], tests: {} });

  function leer() {
    if (!CLAVE) return vacio();
    try {
      const valor = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return vacio();
      const leidas = Array.isArray(valor.leidas)
        ? [...new Set(valor.leidas.filter(s => typeof s === 'string' && SLUG.test(s)))] : [];
      const tests = {};
      if (valor.tests && typeof valor.tests === 'object' && !Array.isArray(valor.tests)) {
        for (const [slug, t] of Object.entries(valor.tests)) {
          if (SLUG.test(slug) && t && Number.isInteger(t.aciertos) && Number.isInteger(t.total) &&
              t.aciertos >= 0 && t.total > 0 && t.aciertos <= t.total) {
            tests[slug] = { aciertos: t.aciertos, total: t.total };
          }
        }
      }
      return { leidas, tests };
    } catch (_) { return vacio(); }
  }

  function guardar(estado) {
    if (!CLAVE) return false;
    const antes = leer();
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); }
    catch (_) { return false; }
    celebrar(antes, estado);
    pintarNiveles();
    return true;
  }

  /* ---- Niveles, insignias e hitos (06/12/2026) ----
     Las 9 lecciones van en 3 niveles: al terminar las de uno se desbloquea el
     siguiente y se gana su insignia (Explorador, Analista, Experto). Una
     lección se termina marcándola como leída o aprobando su test. Lo decide el
     motor común con la app (experiencia-modelo-20261206.js); sin él, o sin
     cuenta (sin progreso guardado), la Academy queda como antes. El candado es
     suave: «Leerla igualmente» abre la lección (el contenido legal y de
     riesgos no se esconde a nadie). */
  const EXP = window.RWAdarExperiencia;
  const LECCIONES = EXP && Array.isArray(EXP.LECCIONES_WEB) ? EXP.LECCIONES_WEB : [];
  const conNiveles = () => !!(EXP && LECCIONES.length && CLAVE);
  function nodo(etiqueta, clase, texto) {
    const n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }
  function celebrar(antes, despues) {
    if (!conNiveles()) return;
    const nuevos = EXP.hitosNuevos(LECCIONES, antes, despues, 'es').sort((a, b) => Number(b.nivel) - Number(a.nivel));
    if (!nuevos.length) return;
    const h = nuevos[0];
    const d = nodo('dialog', 'ac-hito');
    d.setAttribute('aria-labelledby', 'acHitoTit');
    const sobre = nodo('p', 'ac-hito-sobre', h.nivel ? 'Nivel superado' : 'Hito conseguido');
    const tit = nodo('h2', 'ac-hito-tit', h.titulo);
    tit.id = 'acHitoTit';
    const medalla = nodo('span', 'ac-hito-medalla', h.nivel ? '★' : '✓');
    medalla.setAttribute('aria-hidden', 'true');
    const seguir = nodo('button', 'ac-hito-boton', 'Continuar');
    seguir.type = 'button';
    seguir.addEventListener('click', () => d.close());
    d.append(medalla, sobre, tit, nodo('p', 'ac-hito-txt', h.texto));
    if (nuevos.length > 1) d.append(nodo('p', 'ac-hito-mas', 'Y además: ' + nuevos.slice(1).map(x => x.titulo).join(', ') + '.'));
    d.append(seguir);
    d.addEventListener('close', () => d.remove());
    document.body.append(d);
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    seguir.focus();
  }
  /* Lo que se pinta arriba no mueve lo que se está leyendo: se toma como
     ancla lo primero visible y, tras pintar, se compensa lo que se desplazó
     (al recargar, Chromium ya ha devuelto la página a donde estaba). */
  function sinSalto(pintar) {
    const ancla = scrollY > 0 ? [...document.querySelectorAll('[data-academy-tarjeta], main h2, main h3')]
      .find(n => n.getBoundingClientRect().bottom > 0) : null;
    const antes = ancla ? ancla.getBoundingClientRect().top : 0;
    pintar();
    if (ancla && ancla.isConnected) {
      const salto = ancla.getBoundingClientRect().top - antes;
      if (Math.abs(salto) > 1) scrollBy(0, salto);
    }
  }
  function pintarNiveles() {
    if (!conNiveles()) return;
    sinSalto(pintarNivelesYa);
  }
  function pintarNivelesYa() {
    const estado = EXP.estadoNiveles(LECCIONES, leer(), 'es');
    // Índice: tu nivel, el estado de cada nivel y las tarjetas de los bloqueados.
    const mio = document.querySelector('[data-academy-mi-nivel]');
    if (mio) {
      const cab = nodo('div', 'ac-mi-nivel-cab');
      const insignia = nodo('span', 'ac-mi-nivel-insignia', estado.insignia ? '★' : String(estado.nivelActual));
      insignia.setAttribute('aria-hidden', 'true');
      const textos = nodo('div', '');
      textos.append(nodo('p', 'ac-mi-nivel-sobre', estado.insignia ? 'Tu insignia: ' + estado.insignia : 'Tu nivel'),
        nodo('p', 'ac-mi-nivel-tit', estado.completada ? 'Academy completada' : 'Nivel ' + estado.nivelActual + ' · ' + (estado.niveles[estado.nivelActual - 1] || {}).nombre),
        nodo('p', 'ac-mi-nivel-sig', estado.siguiente));
      cab.append(insignia, textos, nodo('b', 'ac-mi-nivel-n', estado.hechas + '/' + estado.total));
      const chapas = nodo('ul', 'ac-mi-nivel-chapas');
      chapas.setAttribute('aria-label', 'Insignias');
      for (const n of estado.niveles) {
        const li = nodo('li', n.completo ? 'ganada' : '', (n.completo ? '★ ' : '') + n.insignia);
        if (!n.completo) li.append(nodo('span', 'ac-oculto', ' (pendiente)'));
        chapas.append(li);
      }
      const hitos = estado.hitos.filter(x => x.conseguido && !/^nivel-/.test(x.id));
      mio.replaceChildren(cab, chapas);
      if (hitos.length) mio.append(nodo('p', 'ac-mi-nivel-hitos', 'Hitos: ' + hitos.map(x => x.titulo).join(' · ')));
      mio.hidden = false;
    }
    for (const n of estado.niveles) {
      const linea = document.querySelector('[data-academy-nivel-estado="' + n.id + '"]');
      if (linea) {
        linea.textContent = n.completo ? '✓ Superado · insignia ' + n.insignia
          : n.desbloqueado ? n.hechas + ' de ' + n.total + ' hechas · termínalo y ganas la insignia ' + n.insignia
          : '🔒 Se desbloquea al terminar el Nivel ' + (n.numero - 1);
        linea.className = 'ac-nivel-estado' + (n.completo ? ' superado' : n.desbloqueado ? '' : ' bloqueado');
        linea.hidden = false;
      }
      for (const slug of n.lecciones) {
        const tarjeta = document.querySelector('[data-academy-tarjeta="' + slug + '"]');
        if (!tarjeta) continue;
        const cerrada = !n.desbloqueado && !EXP.leccionHecha(leer(), slug);
        tarjeta.classList.toggle('ac-tarjeta-cerrada', cerrada);
        let candado = tarjeta.querySelector('.ac-tarjeta-candado');
        if (cerrada && !candado) { candado = nodo('span', 'ac-tarjeta-candado', '🔒 Bloqueada'); tarjeta.append(candado); }
        if (!cerrada && candado) candado.remove();
      }
    }
  }

  function sePuedeGuardar() {
    if (!CLAVE) return false;
    try {
      const prueba = CLAVE + '.prueba';
      localStorage.setItem(prueba, '1');
      localStorage.removeItem(prueba);
      return true;
    } catch (_) { return false; }
  }

  /* ---- página de lección ---- */
  const leccion = document.querySelector('[data-academy-leccion]');
  if (leccion) {
    const slug = leccion.getAttribute('data-academy-leccion');
    const guardable = () => SLUG.test(slug) && sePuedeGuardar();

    const caja = document.querySelector('[data-academy-marcar-caja]');
    const boton = document.querySelector('[data-academy-marcar]');
    const aviso = document.querySelector('[data-academy-leida-aviso]');
    const pintarLeida = () => {
      const leida = leer().leidas.includes(slug);
      boton.setAttribute('aria-pressed', String(leida));
      boton.textContent = leida ? '✓ Leída · quitar la marca' : 'Marcar como leída';
      aviso.hidden = !leida;
    };
    cuentaLista.then(() => {
      if (!guardable() || !caja || !boton || !aviso) return;
      caja.hidden = false;
      pintarLeida();
      boton.addEventListener('click', () => {
        const estado = leer();
        estado.leidas = estado.leidas.includes(slug)
          ? estado.leidas.filter(s => s !== slug) : [...estado.leidas, slug];
        guardar(estado);
        pintarLeida();
      });
    });

    /* El candado suave del nivel (06/12/2026). */
    cuentaLista.then(() => {
      const caja = document.querySelector('[data-academy-bloqueo]');
      if (!conNiveles() || !caja) return;
      const bloqueo = EXP.bloqueoLeccion(slug, LECCIONES, leer(), 'es');
      if (!bloqueo) return;
      const previo = EXP.estadoNiveles(LECCIONES, leer(), 'es').niveles[bloqueo.requisito - 1];
      const pendiente = previo && LECCIONES.find(l => previo.lecciones.includes(l.slug) && !EXP.leccionHecha(leer(), l.slug));
      const tapados = [...leccion.children].filter(n => !n.matches('.ac-migas,.ac-leccion-cab'));
      const tapar = si => tapados.forEach(n => { n.toggleAttribute('inert', si); n.classList.toggle('ac-tapado', si); });
      const tit = nodo('p', 'ac-bloqueo-tit', '🔒 ' + bloqueo.titulo);
      const acciones = nodo('div', 'ac-bloqueo-acciones');
      if (pendiente) {
        const ir = nodo('a', 'ac-bloqueo-ir', 'Ir a la lección ' + pendiente.modulo);
        ir.href = pendiente.url;
        acciones.append(ir);
      }
      const indice = nodo('a', 'ac-bloqueo-indice', 'Ver todas las lecciones');
      indice.href = '/academy/';
      const igualmente = nodo('button', 'ac-bloqueo-igualmente', 'Leerla igualmente');
      igualmente.type = 'button';
      igualmente.addEventListener('click', () => { tapar(false); caja.hidden = true; });
      acciones.append(indice, igualmente);
      caja.replaceChildren(tit, nodo('p', 'ac-bloqueo-txt', bloqueo.texto), acciones);
      caja.hidden = false;
      tapar(true);
    });

    /* Test: al elegir una opción se corrige, se bloquea la pregunta y se
       abre siempre la explicación, aciertes o no. El test enseña. */
    const preguntas = [...document.querySelectorAll('[data-academy-pregunta]')];
    const resumen = document.querySelector('[data-academy-resumen]');
    const textoAciertos = document.querySelector('[data-academy-aciertos]');
    const resultados = new Map();
    const letras = 'ABCD';
    preguntas.forEach((pregunta, indice) => {
      const correcta = Number(pregunta.getAttribute('data-correcta'));
      const opciones = [...pregunta.querySelectorAll('input[type="radio"]')];
      const veredicto = pregunta.querySelector('[data-academy-veredicto]');
      const explicacion = pregunta.querySelector('[data-academy-explicacion]');
      opciones.forEach(opcion => opcion.addEventListener('change', () => {
        if (resultados.has(indice)) return;
        const elegida = Number(opcion.value);
        const acierto = elegida === correcta;
        resultados.set(indice, acierto);
        pregunta.classList.add('ac-respondida');
        opciones.forEach(o => {
          o.disabled = true;
          const etiqueta = o.closest('.ac-opcion');
          if (Number(o.value) === correcta) etiqueta.classList.add('ac-opcion-correcta');
          else if (o === opcion) etiqueta.classList.add('ac-opcion-incorrecta');
        });
        veredicto.textContent = acierto
          ? '✓ Correcto. Lee la explicación para fijarlo.'
          : `✕ No es esa. La correcta es la ${letras[correcta]}: aquí tienes por qué.`;
        veredicto.classList.add(acierto ? 'ac-bien' : 'ac-mal');
        veredicto.hidden = false;
        if (explicacion) explicacion.open = true;

        if (resultados.size === preguntas.length && resumen && textoAciertos) {
          const aciertos = [...resultados.values()].filter(Boolean).length;
          textoAciertos.textContent = `Has acertado ${aciertos} de ${preguntas.length}.` +
            (aciertos === preguntas.length ? ' Lección dominada.' : ' Repasa las explicaciones de las que fallaste.');
          resumen.hidden = false;
          if (guardable()) {
            const estado = leer();
            estado.tests[slug] = { aciertos, total: preguntas.length };
            guardar(estado);
          }
        }
      }));
    });

    /* Índice: abierto en escritorio (es lateral), plegado en el móvil. */
    const indicePlegable = document.querySelector('[data-academy-indice]');
    const estrecha = window.matchMedia('(max-width: 999px)');
    if (indicePlegable) {
      if (estrecha.matches) indicePlegable.open = false;
      indicePlegable.addEventListener('click', e => {
        if (estrecha.matches && e.target.closest('a')) indicePlegable.open = false;
      });
      /* Marca la sección que se está leyendo. */
      const enlaces = [...indicePlegable.querySelectorAll('a[href^="#"]')];
      const secciones = enlaces.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
      if ('IntersectionObserver' in window && secciones.length) {
        const observador = new IntersectionObserver(entradas => {
          for (const entrada of entradas) {
            if (!entrada.isIntersecting) continue;
            const id = entrada.target.id;
            enlaces.forEach(a => a.classList.toggle('ac-activa', a.getAttribute('href') === '#' + id));
          }
        }, { rootMargin: '0px 0px -70% 0px' });
        secciones.forEach(s => observador.observe(s));
      }
    }
  }

  /* ---- índice de la Academy ---- */
  const portada = document.querySelector('[data-academy-indice-pagina]');
  if (portada) await cuentaLista;
  /* Vuelta del correo de confirmación sin lección guardada (acceso.js):
     /academy/#cuenta-confirmada. Solo se avisa con la sesión ya confirmada
     (la misma que abre el candado): sin ella, o con la red caída, el índice
     sigue bloqueado y no puede decir «desbloqueada». El fragmento se quita
     siempre. */
  if (portada && location.hash === '#cuenta-confirmada') {
    const cab = portada.querySelector('.ac-portada-cab');
    if (cab && CLAVE) {
      const aviso = document.createElement('p');
      aviso.className = 'ac-confirmada';
      aviso.setAttribute('role', 'status');
      aviso.textContent = 'Cuenta confirmada: Academy desbloqueada';
      cab.insertBefore(aviso, cab.firstChild);
    }
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (_) {}
  }
  /* Con sesión, la invitación a crear cuenta ya no tiene sentido. */
  if (portada && CLAVE) {
    portada.querySelectorAll('.ac-acciones a[href^="/acceso"]').forEach(a => {
      const fila = a.closest('.ac-acciones');
      if (fila) fila.hidden = true;
    });
  }
  if (portada && sePuedeGuardar()) {
    const estado = leer();
    const tarjetas = [...document.querySelectorAll('[data-academy-tarjeta]')];
    let leidas = 0;
    tarjetas.forEach(tarjeta => {
      const slug = tarjeta.getAttribute('data-academy-tarjeta');
      const marca = tarjeta.querySelector('[data-academy-leida]');
      const leida = estado.leidas.includes(slug);
      const test = estado.tests[slug];
      if (leida) leidas++;
      if (marca && (leida || test)) {
        marca.textContent = [leida ? '✓ Leída' : '', test ? `Test ${test.aciertos}/${test.total}` : '']
          .filter(Boolean).join(' · ');
        marca.hidden = false;
      }
    });
    pintarNiveles();
    const progreso = document.querySelector('[data-academy-progreso]');
    const barra = progreso && progreso.querySelector('progress');
    const numero = document.querySelector('[data-academy-progreso-n]');
    if (progreso && barra && numero && tarjetas.length) {
      barra.value = leidas;
      numero.textContent = String(leidas);
      progreso.hidden = false;
    }
  }
})();
