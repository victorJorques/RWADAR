(function () { 'use strict'; const module={exports:{}};
'use strict';
/* ---------------------------------------------------------------------
   Experiencia de RWAdar (06/12/2026): un solo motor para la web y la app
   ---------------------------------------------------------------------
   Encargo de Víctor (06/12/2026): «el chat, el widget, que se anuncie bien
   en grande las novedades de RWAdar en 60/90 segundos, el avísame de los
   cambios, el permiso nada más abrir la app, el resumen anual y los hitos
   desbloqueando niveles de la Academy».

   Aquí está la lógica, sin pantallas, sin red y sin Intl (Hermes): la app
   la usa tal cual (componentes/*) y la web, la copia exacta que escribe
   rwadar-app/experiencia/copiar-modelo-web.cjs en
   rwadar-site/assets/experiencia-modelo-20261206.js (window.RWAdarExperiencia).
   tests/experiencia.test.cjs prueba cada parte y que las dos copias coinciden.

   Partes:
   1. Niveles de la Academy: el Nivel 2 se desbloquea al terminar el 1, y
      el 3 al terminar el 2; cada paso es un hito que se celebra. Una lección
      ya hecha no se bloquea nunca.
   2. «Avísame si cambia»: guarda lo que RWAdar publicaba de una plataforma
      o una oferta y, cuando el catálogo cambia, dice qué cambió (antes y
      ahora). Vive en el dispositivo; no se envía a ningún sitio.
   3. «Tu año en RWAdar»: el resumen del año (del 1 de diciembre al 31 de
      enero), con cifras del radar y lo de la persona.
   4. «RWAdar en 60 segundos»: las novedades de RWAdar como una historia a
      pantalla completa, sacada del mismo novedades-producto.json (sin
      campos nuevos: las versiones antiguas de la app lo siguen aceptando).
   5. «Pregunta a RWAdar»: el chat. Responde SOLO con lo publicado en
      RWAdar (catálogo, Academy y unas preguntas frecuentes de aquí abajo),
      con la ficha o la lección al lado. Si no lo sabe, lo dice. No
      recomienda ni dice si algo es buena inversión: la regla editorial.
   --------------------------------------------------------------------- */

const tx = (idioma, es, en) => (idioma === 'en' ? en : es);

/* ============================ utilidades ============================ */

const ACENTOS = { á: 'a', à: 'a', ä: 'a', â: 'a', ã: 'a', é: 'e', è: 'e', ë: 'e', ê: 'e', í: 'i', ì: 'i', ï: 'i', î: 'i',
  ó: 'o', ò: 'o', ö: 'o', ô: 'o', õ: 'o', ú: 'u', ù: 'u', ü: 'u', û: 'u', ñ: 'n', ç: 'c' };

// Minúsculas, sin acentos ni signos; los espacios, de uno en uno.
function normalizar(texto) {
  const bajo = String(texto == null ? '' : texto).toLowerCase();
  let fuera = '';
  for (const ch of bajo) fuera += ACENTOS[ch] || ch;
  return fuera.replace(/[^a-z0-9]+/g, ' ').trim();
}

const limpio = (v, max = 300) => {
  if (v === null || v === undefined) return '';
  const t = String(v).replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

const MESES = {
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

const DIA = /^(\d{4})-(\d{2})-(\d{2})/;
function fechaCorta(iso) {
  const m = DIA.exec(String(iso || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

function miles(n, idioma = 'es') {
  const s = String(Math.round(Math.abs(Number(n) || 0)));
  const sep = idioma === 'en' ? ',' : '.';
  // En castellano, 4 cifras van sin punto (2026, 1500), como pide la RAE.
  if (idioma !== 'en' && s.length <= 4) return (n < 0 ? '-' : '') + s;
  return (n < 0 ? '-' : '') + s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

const plural = (n, uno, varios) => (n === 1 ? uno : varios);

function enumerar(elementos, idioma = 'es') {
  const v = elementos.filter(Boolean);
  if (v.length <= 1) return v.join('');
  return `${v.slice(0, -1).join(', ')} ${tx(idioma, 'y', 'and')} ${v[v.length - 1]}`;
}

/* ===================== 1. Niveles de la Academy ===================== */

const NIVELES_ACADEMY = Object.freeze([
  Object.freeze({ id: 'principiante', numero: 1, insignia: 'Explorador', insigniaEn: 'Explorer', nombre: 'Principiante', nombreEn: 'Beginner' }),
  Object.freeze({ id: 'intermedio', numero: 2, insignia: 'Analista', insigniaEn: 'Analyst', nombre: 'Intermedio', nombreEn: 'Intermediate' }),
  Object.freeze({ id: 'avanzado', numero: 3, insignia: 'Experto', insigniaEn: 'Expert', nombre: 'Avanzado', nombreEn: 'Advanced' }),
]);

// Aprobado: 6 de cada 10 aciertos o más.
const APROBADO = 0.6;

function progresoSeguro(progreso) {
  const p = progreso && typeof progreso === 'object' ? progreso : {};
  const leidas = Array.isArray(p.leidas) ? p.leidas.filter((s) => typeof s === 'string') : [];
  const tests = p.tests && typeof p.tests === 'object' && !Array.isArray(p.tests) ? p.tests : {};
  return { leidas, tests };
}

function testDe(progreso, slug) {
  const t = progresoSeguro(progreso).tests[slug];
  return t && Number.isInteger(t.aciertos) && Number.isInteger(t.total) && t.total > 0 && t.aciertos >= 0 && t.aciertos <= t.total ? t : null;
}

/* Una lección está hecha si está marcada como leída o si su test está
   aprobado (quien aprueba el test sin marcarla también la ha hecho). */
function leccionHecha(progreso, slug) {
  const p = progresoSeguro(progreso);
  if (p.leidas.includes(slug)) return true;
  const t = testDe(p, slug);
  return Boolean(t && t.aciertos >= t.total * APROBADO);
}

function leccionesPorNivel(lecciones) {
  const porNivel = {};
  for (const n of NIVELES_ACADEMY) porNivel[n.id] = [];
  for (const l of Array.isArray(lecciones) ? lecciones : []) {
    if (l && porNivel[l.nivel]) porNivel[l.nivel].push(l);
  }
  return porNivel;
}

const HITOS = Object.freeze([
  { id: 'primera-leccion', es: ['Primer paso', 'Has terminado tu primera lección de la Academy.'],
    en: ['First step', 'You have finished your first Academy lesson.'] },
  { id: 'nivel-principiante', es: ['Nivel 1 superado: Explorador', 'Ya sabes qué es tokenizar y quién es quién. Se desbloquea el Nivel 2.'],
    en: ['Level 1 complete: Explorer', 'You know what tokenising is and who does what. Level 2 is unlocked.'] },
  { id: 'nivel-intermedio', es: ['Nivel 2 superado: Analista', 'Ya sabes leer el marco legal, los costes y la liquidez. Se desbloquea el Nivel 3.'],
    en: ['Level 2 complete: Analyst', 'You can read the legal framework, the costs and the liquidity. Level 3 is unlocked.'] },
  { id: 'nivel-avanzado', es: ['Academy completada: Experto', 'Has terminado las 9 lecciones. Enhorabuena.'],
    en: ['Academy complete: Expert', 'You have finished all 9 lessons. Well done.'] },
  { id: 'test-perfecto', es: ['Pleno', 'Has acertado todas las preguntas de un test.'],
    en: ['Full marks', 'You got every question in a test right.'] },
  { id: 'todos-los-tests', es: ['Todos los tests', 'Has hecho el test de todas las lecciones.'],
    en: ['Every test', 'You have taken the test of every lesson.'] },
]);

function estadoNiveles(lecciones, progreso, idioma = 'es') {
  const p = progresoSeguro(progreso);
  const porNivel = leccionesPorNivel(lecciones);
  const niveles = [];
  let anteriorCompleto = true;
  for (const n of NIVELES_ACADEMY) {
    const suyas = porNivel[n.id];
    const hechas = suyas.filter((l) => leccionHecha(p, l.slug)).length;
    const total = suyas.length;
    const completo = total > 0 && hechas === total;
    const desbloqueado = anteriorCompleto;
    niveles.push({
      id: n.id, numero: n.numero,
      nombre: tx(idioma, n.nombre, n.nombreEn),
      insignia: tx(idioma, n.insignia, n.insigniaEn),
      lecciones: suyas.map((l) => l.slug),
      hechas, total, completo, desbloqueado,
      minutos: suyas.reduce((s, l) => s + (Number(l.minutos) || 0), 0),
    });
    anteriorCompleto = completo;
  }
  const todas = niveles.reduce((s, n) => s + n.total, 0);
  const hechasTotal = niveles.reduce((s, n) => s + n.hechas, 0);
  const completos = niveles.filter((n) => n.completo);
  const insignia = completos.length ? completos[completos.length - 1].insignia : null;
  const actual = niveles.find((n) => n.desbloqueado && !n.completo) || null;
  const conseguidos = hitosConseguidos(lecciones, p);
  return {
    niveles,
    hechas: hechasTotal,
    total: todas,
    insignia,
    nivelActual: actual ? actual.numero : (todas && hechasTotal === todas ? niveles.length : 1),
    completada: todas > 0 && hechasTotal === todas,
    porcentaje: todas ? Math.round((hechasTotal / todas) * 100) : 0,
    hitos: HITOS.map((h) => ({ id: h.id, titulo: tx(idioma, h.es[0], h.en[0]), texto: tx(idioma, h.es[1], h.en[1]), conseguido: conseguidos.includes(h.id) })),
    siguiente: actual
      ? tx(idioma,
        `Te ${actual.total - actual.hechas === 1 ? 'falta 1 lección' : `faltan ${actual.total - actual.hechas} lecciones`} para ser ${actual.insignia}.`,
        `${actual.total - actual.hechas} ${actual.total - actual.hechas === 1 ? 'lesson' : 'lessons'} to go to become ${actual.insignia}.`)
      : (todas && hechasTotal === todas ? tx(idioma, 'Has completado la Academy.', 'You have completed the Academy.') : ''),
  };
}

/* La lección está bloqueada si su nivel no está desbloqueado y no la ha
   hecho ya (lo hecho no se quita nunca). Devuelve null o el motivo. */
function bloqueoLeccion(slug, lecciones, progreso, idioma = 'es') {
  const leccion = (Array.isArray(lecciones) ? lecciones : []).find((l) => l && l.slug === slug);
  if (!leccion || leccionHecha(progreso, slug)) return null;
  const estado = estadoNiveles(lecciones, progreso, idioma);
  const nivel = estado.niveles.find((n) => n.id === leccion.nivel);
  if (!nivel || nivel.desbloqueado) return null;
  const previo = estado.niveles[nivel.numero - 2];
  const faltan = previo ? previo.total - previo.hechas : 0;
  return {
    nivel: nivel.numero,
    requisito: previo ? previo.numero : null,
    faltan,
    titulo: tx(idioma, `Nivel ${nivel.numero} bloqueado`, `Level ${nivel.numero} locked`),
    texto: tx(idioma,
      `Se desbloquea al terminar el Nivel ${previo.numero} (llevas ${previo.hechas} de ${previo.total}). Termina una lección marcándola como leída o aprobando su test.`,
      `It unlocks when you finish Level ${previo.numero} (${previo.hechas} of ${previo.total} done). Finish a lesson by marking it as read or passing its test.`),
  };
}

function hitosConseguidos(lecciones, progreso) {
  const p = progresoSeguro(progreso);
  const porNivel = leccionesPorNivel(lecciones);
  const slugs = (Array.isArray(lecciones) ? lecciones : []).map((l) => l.slug);
  const hechas = slugs.filter((s) => leccionHecha(p, s));
  const ids = [];
  if (hechas.length >= 1) ids.push('primera-leccion');
  for (const n of NIVELES_ACADEMY) {
    const suyas = porNivel[n.id];
    if (suyas.length && suyas.every((l) => leccionHecha(p, l.slug))) ids.push(`nivel-${n.id}`);
  }
  if (slugs.some((s) => { const t = testDe(p, s); return t && t.aciertos === t.total; })) ids.push('test-perfecto');
  if (slugs.length && slugs.every((s) => testDe(p, s))) ids.push('todos-los-tests');
  return ids;
}

// Lo conseguido al pasar de «antes» a «después», para celebrarlo una vez.
function hitosNuevos(lecciones, antes, despues, idioma = 'es') {
  const ya = new Set(hitosConseguidos(lecciones, antes));
  return hitosConseguidos(lecciones, despues).filter((id) => !ya.has(id)).map((id) => {
    const h = HITOS.find((x) => x.id === id);
    return { id, titulo: tx(idioma, h.es[0], h.en[0]), texto: tx(idioma, h.es[1], h.en[1]), nivel: /^nivel-/.test(id) };
  });
}

/* =================== 2. «Avísame si cambia» =================== */

const MAX_SEGUIDOS = 100;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TIPOS_SEGUIDO = ['plataforma', 'oferta'];

const primero = (...valores) => {
  for (const v of valores) {
    const t = limpio(v);
    if (t) return t;
  }
  return '';
};

/* Lo que se vigila de cada cosa: solo datos publicados que importan a quien
   la sigue. No entra lo que cambia solo con el paso de los días (la fecha
   de comprobación, los días de vigencia), para no avisar de lo que no es
   un cambio. Acepta la forma de la web y la de la app. */
function camposDe(tipo, item) {
  const x = item && typeof item === 'object' ? item : {};
  const c = {};
  const poner = (etiqueta, valor) => { const v = limpio(valor); if (v) c[etiqueta] = v; };
  if (tipo === 'plataforma') {
    const estado = x.verificacionLocal && x.verificacionLocal.estadoOperativo && x.verificacionLocal.estadoOperativo.estado;
    poner('Estado', primero(x.etiqueta_descarte, x.etiquetaDescarte, x.estado, estado));
    poner('Para quién', x.acceso);
    poner('Inversión mínima', x.ticket);
    poner('Supervisión', x.aval);
    poner('Alerta', Array.isArray(x.alertas) ? x.alertas.map((a) => (typeof a === 'string' ? a : a && (a.texto || a.titulo))).filter(Boolean).join(' · ') : x.alerta);
    poner('Nota', x.nota);
    poner('Web', x.web);
    poner('Motivo del descarte', primero(x.motivo_descarte, x.motivoDescarte));
  } else {
    poner('Rentabilidad publicada', x.rentabilidad && typeof x.rentabilidad === 'object' ? x.rentabilidad.mostrada : x.rentabilidad);
    poner('Precio', x.precio && typeof x.precio === 'object' ? x.precio.mostrado : x.precio);
    if (x.disponibleEs === true) poner('Desde España', 'Se puede');
    else if (x.disponibleEs === false) poner('Desde España', 'No se puede');
    if (x.tipo !== 'secundario') {
      for (const m of Array.isArray(x.metricas) ? x.metricas : []) {
        if (m && m.etiqueta && m.valor && Object.keys(c).length < 14) poner(limpio(m.etiqueta, 40), m.valor);
      }
    }
    const avisos = (Array.isArray(x.avisos) ? x.avisos : []).map((a) => (typeof a === 'string' ? a : a && a.texto)).filter(Boolean);
    poner('Avisos', avisos.join(' · '));
    if (x.cierre && typeof x.cierre === 'object') poner('Cierre', fechaCorta(x.cierre.fecha));
  }
  return c;
}

function nombreDe(tipo, item) {
  const x = item && typeof item === 'object' ? item : {};
  return limpio(tipo === 'oferta' ? primero(x.titulo, x.nombre, x.slug) : primero(x.nombre, x.titulo, x.slug), 120);
}

function normalizarSeguimiento(valor) {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set();
  const fuera = [];
  for (const s of valor) {
    if (!s || typeof s !== 'object' || !TIPOS_SEGUIDO.includes(s.tipo) || typeof s.slug !== 'string' || !SLUG.test(s.slug) || s.slug.length > 120) continue;
    const clave = `${s.tipo}:${s.slug}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    const campos = {};
    if (s.campos && typeof s.campos === 'object' && !Array.isArray(s.campos)) {
      for (const [k, v] of Object.entries(s.campos).slice(0, 20)) {
        if (typeof k === 'string' && typeof v === 'string' && k.length <= 40) campos[k] = limpio(v);
      }
    }
    fuera.push({ tipo: s.tipo, slug: s.slug, nombre: limpio(s.nombre, 120) || s.slug, campos, desde: typeof s.desde === 'string' ? s.desde.slice(0, 30) : '' });
    if (fuera.length >= MAX_SEGUIDOS) break;
  }
  return fuera;
}

const estaSiguiendo = (lista, tipo, slug) => normalizarSeguimiento(lista).some((s) => s.tipo === tipo && s.slug === slug);

function seguir(lista, tipo, item, ahora = new Date()) {
  const actual = normalizarSeguimiento(lista);
  const slug = item && item.slug;
  if (!TIPOS_SEGUIDO.includes(tipo) || typeof slug !== 'string' || !SLUG.test(slug)) return actual;
  if (actual.some((s) => s.tipo === tipo && s.slug === slug)) return actual;
  const nuevo = { tipo, slug, nombre: nombreDe(tipo, item) || slug, campos: camposDe(tipo, item), desde: new Date(ahora).toISOString() };
  return normalizarSeguimiento([nuevo, ...actual]);
}

const dejarDeSeguir = (lista, tipo, slug) => normalizarSeguimiento(lista).filter((s) => !(s.tipo === tipo && s.slug === slug));

function alternarSeguir(lista, tipo, item, ahora = new Date()) {
  return estaSiguiendo(lista, tipo, item && item.slug) ? dejarDeSeguir(lista, tipo, item.slug) : seguir(lista, tipo, item, ahora);
}

/* Compara lo guardado con el catálogo de ahora. catalogo = { plataformas,
   ofertas } (cualquier lista: principales, reventa, en camino, descartadas).
   Si el catálogo no ha cargado (listas vacías), no dice nada: no se avisa de
   que algo «ya no está» por falta de conexión. */
function cambiosSeguidos(lista, catalogo, idioma = 'es') {
  const seguidos = normalizarSeguimiento(lista);
  const plataformas = Array.isArray(catalogo && catalogo.plataformas) ? catalogo.plataformas : [];
  const ofertas = Array.isArray(catalogo && catalogo.ofertas) ? catalogo.ofertas : [];
  const porTipo = { plataforma: new Map(), oferta: new Map() };
  for (const p of plataformas) if (p && p.slug) porTipo.plataforma.set(p.slug, p);
  for (const o of ofertas) if (o && o.slug) porTipo.oferta.set(o.slug, o);
  const cambios = [];
  for (const s of seguidos) {
    if (!porTipo[s.tipo].size) continue;
    const item = porTipo[s.tipo].get(s.slug);
    if (!item) {
      cambios.push({ tipo: s.tipo, slug: s.slug, nombre: s.nombre, desaparecida: true, diferencias: [],
        resumen: s.tipo === 'oferta' ? tx(idioma, 'Ya no está en el catálogo: puede haberse cerrado o retirado.', 'It is no longer in the catalogue: it may have closed or been withdrawn.')
          : tx(idioma, 'Ya no está en el radar.', 'It is no longer on the radar.') });
      continue;
    }
    const ahora = camposDe(s.tipo, item);
    const claves = [...new Set([...Object.keys(s.campos), ...Object.keys(ahora)])];
    const diferencias = claves
      .filter((k) => (s.campos[k] || '') !== (ahora[k] || ''))
      .map((k) => ({ campo: k, antes: s.campos[k] || tx(idioma, '(sin dato)', '(no data)'), ahora: ahora[k] || tx(idioma, '(sin dato)', '(no data)') }));
    if (diferencias.length) {
      cambios.push({ tipo: s.tipo, slug: s.slug, nombre: nombreDe(s.tipo, item) || s.nombre, desaparecida: false, diferencias,
        resumen: tx(idioma,
          `Ha cambiado: ${enumerar(diferencias.slice(0, 3).map((d) => d.campo.toLowerCase()), idioma)}${diferencias.length > 3 ? ` y ${diferencias.length - 3} más` : ''}.`,
          `Changed: ${enumerar(diferencias.slice(0, 3).map((d) => d.campo.toLowerCase()), idioma)}${diferencias.length > 3 ? ` and ${diferencias.length - 3} more` : ''}.`) });
    }
  }
  return cambios;
}

/* «Entendido»: guarda lo de ahora como lo visto. Lo que ya no está se
   deja de seguir (no hay nada más que vigilar). */
function aceptarCambios(lista, catalogo, cambios) {
  const seguidos = normalizarSeguimiento(lista);
  const vistos = new Set((Array.isArray(cambios) ? cambios : []).map((c) => `${c.tipo}:${c.slug}`));
  const desaparecidas = new Set((Array.isArray(cambios) ? cambios : []).filter((c) => c.desaparecida).map((c) => `${c.tipo}:${c.slug}`));
  const buscar = (tipo, slug) => ((tipo === 'oferta' ? catalogo && catalogo.ofertas : catalogo && catalogo.plataformas) || []).find((x) => x && x.slug === slug);
  return normalizarSeguimiento(seguidos
    .filter((s) => !desaparecidas.has(`${s.tipo}:${s.slug}`))
    .map((s) => {
      if (!vistos.has(`${s.tipo}:${s.slug}`)) return s;
      const item = buscar(s.tipo, s.slug);
      return item ? { ...s, nombre: nombreDe(s.tipo, item) || s.nombre, campos: camposDe(s.tipo, item) } : s;
    }));
}

/* ===================== 3. «Tu año en RWAdar» ===================== */

/* Del 1 de diciembre al 31 de enero se enseña el año que acaba (en enero,
   el anterior). Fuera de esas fechas, null. */
function anioResumen(ahora = new Date()) {
  const d = new Date(ahora);
  const mes = d.getUTCMonth();
  if (mes === 11) return d.getUTCFullYear();
  if (mes === 0) return d.getUTCFullYear() - 1;
  return null;
}

function resumenAnual(datos = {}) {
  const idioma = datos.idioma === 'en' ? 'en' : 'es';
  const anio = datos.anio || anioResumen(datos.ahora || new Date());
  if (!anio) return null;
  const plataformas = (Array.isArray(datos.plataformas) ? datos.plataformas : []).filter((p) => p && p.slug);
  const ofertas = (Array.isArray(datos.ofertas) ? datos.ofertas : []).filter((o) => o && o.slug);
  const altas = datos.altas && typeof datos.altas === 'object' ? datos.altas : {};

  // Altas de este año, por mes (fecha de alta en el radar, altas.json).
  const porMes = new Array(12).fill(0);
  let delAnio = 0;
  let primeraFecha = '';
  for (const p of plataformas) {
    const f = typeof altas[p.slug] === 'string' ? altas[p.slug] : '';
    const m = DIA.exec(f);
    if (!m || Number(m[1]) !== anio) continue;
    delAnio += 1;
    porMes[Number(m[2]) - 1] += 1;
    if (!primeraFecha || f < primeraFecha) primeraFecha = f.slice(0, 10);
  }
  const mesTop = porMes.reduce((mejor, n, i) => (n > porMes[mejor] ? i : mejor), 0);
  const primerMes = primeraFecha ? Number(primeraFecha.slice(5, 7)) - 1 : null;
  const alEmpezar = primerMes === null ? 0 : porMes[primerMes];

  const regiones = [...new Set(plataformas.map((p) => limpio(p.region || p.regionNombre, 60)).filter(Boolean))];
  const categorias = [...new Set([...plataformas, ...ofertas].map((x) => limpio(x.categoria, 60)).filter(Boolean))];

  const niveles = Array.isArray(datos.lecciones) && datos.lecciones.length ? estadoNiveles(datos.lecciones, datos.progreso, idioma) : null;
  const seguidos = normalizarSeguimiento(datos.seguidos);
  const guardadas = Number.isInteger(datos.guardadas) ? datos.guardadas : 0;

  const d = [];
  d.push({ id: 'portada', tipo: 'portada', titulo: tx(idioma, `Tu ${anio} en RWAdar`, `Your ${anio} on RWAdar`),
    texto: tx(idioma, 'Lo que ha pasado en el radar este año, y lo que has hecho tú.', 'What happened on the radar this year, and what you did.') });
  if (plataformas.length) {
    d.push({ id: 'radar', tipo: 'cifra', cifra: miles(plataformas.length, idioma),
      titulo: tx(idioma, 'plataformas en el radar', 'platforms on the radar'),
      texto: primerMes !== null && alEmpezar && alEmpezar < plataformas.length
        ? tx(idioma, `En ${MESES.es[primerMes]} eran ${alEmpezar}. Cada una, con su fuente y su fecha.`, `In ${MESES.en[primerMes]} there were ${alEmpezar}. Each one with its source and date.`)
        : tx(idioma, 'Cada una, con su fuente y su fecha.', 'Each one with its source and date.') });
  }
  if (delAnio && porMes[mesTop]) {
    d.push({ id: 'mes', tipo: 'cifra', cifra: miles(porMes[mesTop], idioma),
      titulo: tx(idioma, `plataformas nuevas en ${MESES.es[mesTop]}`, `new platforms in ${MESES.en[mesTop]}`),
      texto: tx(idioma, `El mes con más altas del año. En total, ${delAnio} ${plural(delAnio, 'entró', 'entraron')} en ${anio}.`,
        `The busiest month of the year. In total, ${delAnio} joined in ${anio}.`) });
  }
  if (ofertas.length) {
    d.push({ id: 'ofertas', tipo: 'cifra', cifra: miles(ofertas.length, idioma),
      titulo: tx(idioma, plural(ofertas.length, 'oferta publicada hoy', 'ofertas publicadas hoy'), plural(ofertas.length, 'offer published today', 'offers published today')),
      texto: tx(idioma, 'Con sus condiciones leídas en la fuente y hasta cuándo valen.', 'With their terms read at the source and how long they are valid.') });
  }
  if (regiones.length > 1) {
    d.push({ id: 'mundo', tipo: 'cifra', cifra: miles(regiones.length, idioma),
      titulo: tx(idioma, 'zonas del mundo', 'regions of the world'),
      texto: enumerar(regiones.slice(0, 6), idioma) + (regiones.length > 6 ? tx(idioma, '…', '…') : '.') });
  }
  if (categorias.length > 1) {
    d.push({ id: 'tipos', tipo: 'cifra', cifra: miles(categorias.length, idioma),
      titulo: tx(idioma, 'tipos de activo', 'asset types'),
      texto: enumerar(categorias.slice(0, 6), idioma) + '.' });
  }
  if (niveles) {
    d.push(niveles.hechas
      ? { id: 'academy', tipo: 'personal', cifra: `${niveles.hechas}/${niveles.total}`,
        titulo: tx(idioma, 'lecciones de la Academy', 'Academy lessons'),
        texto: niveles.insignia
          ? tx(idioma, `Tu insignia: ${niveles.insignia}. ${niveles.siguiente}`, `Your badge: ${niveles.insignia}. ${niveles.siguiente}`)
          : niveles.siguiente }
      : { id: 'academy', tipo: 'personal', cifra: '0',
        titulo: tx(idioma, 'lecciones… todavía', 'lessons… so far'),
        texto: tx(idioma, `El Nivel 1 de la Academy son ${niveles.niveles[0].total} lecciones, unos ${niveles.niveles[0].minutos} minutos. Buen propósito para el año nuevo.`,
          `Level 1 of the Academy is ${niveles.niveles[0].total} lessons, about ${niveles.niveles[0].minutos} minutes. A good new year's resolution.`) });
  }
  const sigues = seguidos.length + guardadas;
  d.push(sigues
    ? { id: 'sigues', tipo: 'personal', cifra: miles(sigues, idioma),
      titulo: tx(idioma, plural(sigues, 'cosa en tu radar', 'cosas en tu radar'), plural(sigues, 'thing on your radar', 'things on your radar')),
      texto: seguidos.length
        ? tx(idioma, `Te avisamos si cambia algo de ${plural(seguidos.length, 'la que sigues', `las ${seguidos.length} que sigues`)}.`, `We tell you if anything changes in the ${seguidos.length} you follow.`)
        : tx(idioma, 'Pulsa «Avísame si cambia» en una oferta y te diremos qué cambia.', 'Tap «Tell me if it changes» on an offer and we will tell you what changes.') }
    : { id: 'sigues', tipo: 'personal', cifra: '0',
      titulo: tx(idioma, 'cosas en tu radar… de momento', 'things on your radar… for now'),
      texto: tx(idioma, 'Cada oferta tiene un «Avísame si cambia». Pruébalo con la primera que te llame la atención.', 'Every offer has a «Tell me if it changes». Try it with the first one that catches your eye.') });
  d.push({ id: 'cierre', tipo: 'cierre', titulo: tx(idioma, `Gracias por este ${anio}`, `Thank you for ${anio}`),
    texto: tx(idioma, 'RWAdar informa, no vende ni recomienda. Nos vemos en el radar.', 'RWAdar informs; it does not sell or recommend. See you on the radar.') });

  const partes = [];
  if (niveles && niveles.hechas) partes.push(tx(idioma, `${niveles.hechas} de ${niveles.total} lecciones de la Academy`, `${niveles.hechas} of ${niveles.total} Academy lessons`));
  if (niveles && niveles.insignia) partes.push(tx(idioma, `insignia ${niveles.insignia}`, `${niveles.insignia} badge`));
  if (seguidos.length) partes.push(tx(idioma, `${seguidos.length} en seguimiento`, `${seguidos.length} followed`));
  const compartir = tx(idioma,
    `Mi ${anio} en RWAdar${partes.length ? `: ${enumerar(partes, idioma)}` : ''}. ${plataformas.length} plataformas de tokenización, con fuente y fecha: https://rwadar.pages.dev`,
    `My ${anio} on RWAdar${partes.length ? `: ${enumerar(partes, idioma)}` : ''}. ${plataformas.length} tokenisation platforms, with source and date: https://rwadar.pages.dev`);

  return { anio, diapositivas: d.map((x) => ({ ...x, segundos: x.tipo === 'portada' || x.tipo === 'cierre' ? 5 : 6 })), compartir };
}

/* ================== 4. «RWAdar en 60 segundos» ================== */

const palabras = (t) => String(t || '').split(/\s+/).filter(Boolean).length;
const tiempoLectura = (t) => Math.max(6, Math.min(14, Math.round(3 + palabras(t) / 3)));

/* novedades: el objeto ya validado (validar del modelo de la web o
   lib/novedades-rwadar.js), en castellano con su «en». */
function historiaNovedades(novedades, idioma = 'es') {
  if (!novedades || !Array.isArray(novedades.resumen) || !novedades.resumen.length) return null;
  const en = idioma === 'en';
  const detalle = Array.isArray(novedades.detalle) ? novedades.detalle : [];
  const d = [];
  for (const p of novedades.resumen) {
    const s = detalle.find((x) => x && x.id === p.id);
    const titulo = en && p.en ? p.en.titulo : p.titulo;
    const corto = en && p.en ? p.en.texto : p.texto;
    const parrafo = s ? ((en && s.en ? s.en.parrafos : s.parrafos) || [])[0] || '' : '';
    const paso = s ? ((en && s.en ? s.en.pasos : s.pasos) || [])[0] || '' : '';
    const texto = parrafo || corto;
    d.push({ id: p.id, tipo: 'novedad', icono: p.icono, titulo, texto, paso, segundos: tiempoLectura(`${titulo} ${texto} ${paso}`) });
  }
  const cuerpo = d.reduce((s, x) => s + x.segundos, 0);
  const total = cuerpo + 4 + 5;
  const etiqueta = total <= 75 ? 60 : 90;
  const fecha = DIA.exec(String(novedades.version || ''));
  const cuando = fecha ? (en ? `${MESES.en[Number(fecha[2]) - 1]} ${Number(fecha[3])}` : `${Number(fecha[3])} de ${MESES.es[Number(fecha[2]) - 1]}`) : '';
  return {
    version: novedades.version,
    etiqueta: tx(idioma, `en ${etiqueta} segundos`, `in ${etiqueta} seconds`),
    segundos: total,
    diapositivas: [
      { id: 'portada', tipo: 'portada', titulo: tx(idioma, `Novedades de RWAdar en ${etiqueta} segundos`, `What's new on RWAdar in ${etiqueta} seconds`),
        texto: tx(idioma, `${d.length} ${plural(d.length, 'novedad', 'novedades')}${cuando ? ` · ${cuando}` : ''}. Toca a la derecha para pasar y a la izquierda para volver.`,
          `${d.length} ${plural(d.length, 'new feature', 'new features')}${cuando ? ` · ${cuando}` : ''}. Tap right to move on and left to go back.`), segundos: 4 },
      ...d,
      { id: 'cierre', tipo: 'cierre', titulo: tx(idioma, 'Eso es todo', "That's all"),
        texto: tx(idioma, 'Pruébalo ahora. El detalle de cada novedad está en Perfil › Novedades de RWAdar.', 'Try it now. The detail of each feature is in Profile › RWAdar news.'), segundos: 5 },
    ],
  };
}

/* Para que la historia salga en grande al abrir solo cuando hay una
   edición nueva y, después, un tiempo como tarjeta en Inicio. */
function historiaPendiente(version, vista) {
  return typeof version === 'string' && version !== vista;
}
function bannerHistoriaVisible(version, ahora = new Date(), dias = 14) {
  const m = DIA.exec(String(version || ''));
  if (!m) return false;
  const inicio = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const t = new Date(ahora).getTime();
  return t >= inicio && t < inicio + dias * 86400000;
}

/* ============== 5. Permiso de avisos al abrir (como las demás) ============== */

/* Primera vez que se abre: se pide. Si dice «Ahora no», no se vuelve a
   pedir hasta 14 días después, y como mucho 3 veces en total. Con el
   permiso denegado por el sistema no se insiste (se explica en Perfil). */
function debePedirPermiso(estado = {}, ahora = new Date()) {
  if (estado.activos === true || estado.denegado === true || estado.soportado === false) return false;
  const veces = Number.isInteger(estado.veces) ? estado.veces : 0;
  if (veces >= 3) return false;
  if (!estado.ultima) return true;
  const ultima = Date.parse(estado.ultima);
  if (!Number.isFinite(ultima)) return true;
  return new Date(ahora).getTime() - ultima >= 14 * 86400000;
}
function registrarPeticionPermiso(estado = {}, ahora = new Date()) {
  const veces = Number.isInteger(estado.veces) ? estado.veces : 0;
  return { veces: Math.min(veces + 1, 99), ultima: new Date(ahora).toISOString() };
}

/* =================== 6. «Pregunta a RWAdar» (el chat) =================== */

const VACIAS = new Set(('a al algo algun alguna algunas alguno algunos ante como con cual cuales cuando de del desde donde el ella '
  + 'ellos en entre era es esa ese eso esta este esto estos fue ha hay la las le les lo los mas me mi mis muy no nos o para pero '
  + 'por que quien se ser si sin sobre son su sus te tiene tu tus un una uno unos y ya yo puedo puede quiero saber dime decir '
  + 'rwadar the an of to in on for is are what which who how can i me my do does it this that with about tell').split(' '));

const tokens = (t) => normalizar(t).split(' ').filter((w) => w && !VACIAS.has(w));
const contiene = (normal, frase) => ` ${normal} `.includes(` ${frase} `);

// Preguntas frecuentes: respuestas con lo que RWAdar publica y dice de sí mismo.
const FAQ = [
  { id: 'rwadar', claves: ['que es rwadar', 'para que sirve', 'quien sois', 'what is rwadar', 'quien esta detras'],
    es: 'RWAdar es un radar de plataformas de tokenización de activos reales: inmuebles, fondos del Tesoro, oro, crédito… Dice cuáles existen, cuáles están supervisadas y cuáles se han descartado, siempre con la fuente al lado. Informa: no vende, no invierte el dinero de nadie y no cobra a quien consulta.',
    en: 'RWAdar is a radar of real-world asset tokenisation platforms: property, Treasury funds, gold, credit… It says which exist, which are supervised and which were discarded, always with the source next to it. It informs: it does not sell, invest anyone\'s money or charge whoever looks.' },
  { id: 'tokenizar', claves: ['tokenizar', 'tokenizacion', 'tokenizado', 'tokenizada', 'tokenise', 'tokenize', 'tokenising', 'tokenizing', 'tokenised', 'tokenized', 'tokenization', 'tokenisation'],
    es: 'Tokenizar es representar un derecho sobre un activo real (un piso, un bono, oro) con un registro digital, el token. El token no cambia lo que es el activo: lo importante es qué derecho te da y quién responde. La Academy lo explica desde cero.',
    en: 'Tokenising means representing a right over a real asset (a flat, a bond, gold) with a digital record, the token. The token does not change what the asset is: what matters is which right it gives you and who answers for it. The Academy explains it from scratch.', leccion: 'que-significa-tokenizar-un-activo' },
  { id: 'rwa', claves: ['rwa', 'rwas', 'activos reales', 'real world assets', 'real world asset'],
    es: 'RWA son las siglas en inglés de «activos del mundo real»: inmuebles, deuda, materias primas o acciones que existen fuera de la cadena de bloques y se representan con tokens.',
    en: 'RWA stands for real-world assets: property, debt, commodities or shares that exist outside the blockchain and are represented by tokens.' },
  { id: 'recomienda', claves: ['recomiendas', 'recomienda', 'recomendacion', 'aconsejas', 'deberia invertir', 'debo invertir', 'en que invierto', 'cual es mejor', 'la mejor', 'merece la pena', 'buena inversion', 'que compro', 'should i', 'recommend', 'best', 'worth it'],
    es: 'RWAdar no recomienda ni dice si algo es buena inversión: no es asesoramiento. Lo que sí puedo hacer es enseñarte lo que está comprobado de cada plataforma u oferta (supervisión, para quién es, mínimo, alertas) para que compares con criterio. Antes de decidir, consulta a un profesional independiente.',
    en: 'RWAdar does not recommend or say whether something is a good investment: it is not advice. What I can do is show you what has been checked about each platform or offer (supervision, who it is for, minimum, alerts) so you can compare with judgement. Before deciding, ask an independent professional.' },
  { id: 'seguro', claves: ['es seguro', 'es segura', 'seguridad', 'estafa', 'fiable', 'fraude', 'riesgo', 'riesgos', 'puedo perder', 'scam', 'safe', 'risk'],
    es: 'Ninguna inversión es segura del todo: puedes perder dinero, cobrar más tarde o no poder vender cuando quieras. En cada ficha, RWAdar dice si hay supervisión y de quién, para quién es y las alertas que ha encontrado, con su fuente. Si una plataforma no pasa las comprobaciones, va a «Descartadas» con el motivo.',
    en: 'No investment is completely safe: you can lose money, get paid later or be unable to sell when you want. On each page, RWAdar says whether there is supervision and by whom, who it is for and any alerts found, with the source. A platform that fails the checks goes to «Discarded» with the reason.', leccion: 'liquidez-como-evaluarla' },
  { id: 'descartadas', claves: ['descartada', 'descartadas', 'fuera del radar', 'descartado', 'discarded', 'por que no esta'],
    es: 'Las «Descartadas» son plataformas que RWAdar ha estudiado y no pasan sus comprobaciones (por ejemplo, sin supervisión o sin datos verificables). Cada una dice el motivo y la fuente. Están en Plataformas › Descartadas.',
    en: '«Discarded» are platforms RWAdar studied that fail its checks (for example, no supervision or no verifiable data). Each one gives the reason and the source. They are in Platforms › Discarded.' },
  { id: 'fuentes', claves: ['fuente', 'fuentes', 'de donde sacais', 'verificado', 'verificada', 'comprobado', 'como comprobais', 'source', 'sources', 'verified'],
    es: 'Cada dato de RWAdar se lee en la fuente primaria (la web de la plataforma, el registro del supervisor o el documento de la emisión) y lleva su fecha. Las ofertas dicen hasta cuándo valen sus cifras; cuando caducan, se ocultan.',
    en: 'Every RWAdar figure is read at the primary source (the platform\'s site, the supervisor\'s register or the issue document) and carries its date. Offers say how long their figures are valid; when they expire, they are hidden.' },
  { id: 'acreditado', claves: ['acreditado', 'acreditados', 'mayorista', 'mayoristas', 'profesional', 'profesionales', 'accredited', 'wholesale', 'para quien'],
    es: '«Acreditado» o «mayorista» quiere decir que la plataforma solo admite a inversores con cierto patrimonio, ingresos o experiencia, según las normas de su país. Las fichas lo dicen en «Para quién». Una plataforma así no admite a cualquiera aunque esté en el radar.',
    en: '«Accredited» or «wholesale» means the platform only accepts investors with a certain wealth, income or experience, under its country\'s rules. Pages say so in «Who it is for». Such a platform does not accept everyone even if it is on the radar.' },
  { id: 'minimo', claves: ['minimo', 'cuanto necesito', 'con poco dinero', 'desde cuanto', 'ticket', 'minimum', 'how much'],
    es: 'El mínimo depende de cada plataforma y oferta: hay desde unos pocos euros o dólares hasta cientos de miles. En Ofertas, cada tarjeta dice el mínimo publicado y desde qué país se puede contratar. «Calcula tus números», en Inicio, te deja probar cifras.',
    en: 'The minimum depends on each platform and offer: from a few euros or dollars to hundreds of thousands. In Offers, each card shows the published minimum and from which country it can be taken. «Work out your numbers», on Home, lets you try figures.' },
  { id: 'rentabilidad', claves: ['rentabilidad', 'cuanto gano', 'cuanto se gana', 'intereses', 'interes', 'yield', 'return', 'returns', 'apy', 'tir'],
    es: 'RWAdar enseña la rentabilidad que publica cada plataforma, con su fuente y su fecha, pero no está asegurada: es lo que dice el emisor, no una promesa. Con «Calcula tus números» puedes ver cuánto quedaría con comisiones e impuestos.',
    en: 'RWAdar shows the return each platform publishes, with its source and date, but it is not assured: it is what the issuer says, not a promise. With «Work out your numbers» you can see what would be left after fees and taxes.' },
  { id: 'liquidez', claves: ['liquidez', 'vender', 'recuperar mi dinero', 'mercado secundario', 'reventa', 'liquidity', 'sell', 'secondary'],
    es: 'Liquidez es poder vender cuando quieras y a un precio razonable. Muchas plataformas no la aseguran: puede que haya que esperar al final del plazo o encontrar comprador. En Ofertas, la pestaña de reventa enseña los mercados secundarios con datos de la fuente.',
    en: 'Liquidity is being able to sell when you want at a reasonable price. Many platforms do not assure it: you may have to wait for the end of the term or find a buyer. In Offers, the resale tab shows secondary markets with data from the source.', leccion: 'liquidez-como-evaluarla' },
  { id: 'regulacion', claves: ['cnmv', 'mica', 'regulacion', 'regulado', 'regulada', 'supervisado', 'supervisada', 'licencia', 'legal', 'es legal', 'supervisor', 'regulated', 'licence', 'license'],
    es: 'Depende del país y del producto: en la UE, un token que es un valor sigue las normas de los valores (en España, la CNMV) y los criptoactivos siguen MiCA. Cada ficha dice qué licencia o registro tiene la plataforma y dónde comprobarlo.',
    en: 'It depends on the country and the product: in the EU, a token that is a security follows securities rules (in Spain, the CNMV) and crypto-assets follow MiCA. Each page says which licence or registration the platform holds and where to check it.', leccion: 'marco-legal-cuando-tu-token-es-un-valor' },
  { id: 'acciones', claves: ['acciones tokenizadas', 'tesla', 'apple', 'amazon', 'nvidia', 'xstocks', 'tokenized stocks', 'tokenised shares', 'dueno', 'soy dueno'],
    es: 'Ojo con las acciones tokenizadas: muchas no te hacen accionista. Suelen darte un derecho frente al emisor del token, que sigue el precio de la acción, pero sin voto y con el riesgo de ese emisor. Las fichas del radar lo avisan cuando es así.',
    en: 'Careful with tokenised shares: many do not make you a shareholder. They usually give you a claim against the token issuer that tracks the share price, with no vote and with that issuer\'s risk. Radar pages warn when that is the case.' },
  { id: 'tesoro', claves: ['tesoro', 'letras', 'treasury', 'monetario', 'fondo monetario', 'bonos del estado', 't bills', 'money market'],
    es: 'Los fondos del Tesoro tokenizados invierten en deuda pública a corto plazo (por ejemplo, letras de EE. UU.) y reparten lo que esta paga. Muchos son solo para inversores profesionales. Están en Ofertas y en Plataformas, en «Tesoro y fondos».',
    en: 'Tokenised Treasury funds invest in short-term government debt (for example, US T-bills) and pass on what it pays. Many are for professional investors only. They are in Offers and Platforms, under «Treasury and funds».' },
  { id: 'oro', claves: ['oro', 'plata', 'gold', 'silver', 'metales', 'materias primas', 'commodities'],
    es: 'El oro tokenizado representa oro físico guardado por un custodio; lo importante es quién lo custodia, si se puede canjear por metal y qué comisiones cobra. Están en «Materias primas».',
    en: 'Tokenised gold represents physical gold held by a custodian; what matters is who holds it, whether it can be redeemed for metal and what fees apply. They are under «Commodities».' },
  { id: 'avisos', claves: ['avisos', 'aviso', 'notificacion', 'notificaciones', 'avisame', 'avisarme', 'alertas', 'notifications', 'notify', 'alerts'],
    es: 'Puedes recibir un aviso en el móvil cuando haya algo nuevo en RWAdar, sin cuenta y gratis. Y en cada oferta, «Avísame si cambia» guarda lo que publicamos hoy y te dice qué ha cambiado cuando vuelvas.',
    en: 'You can get an alert on your phone when there is something new on RWAdar, free and without an account. And on every offer, «Tell me if it changes» saves what we publish today and tells you what changed when you come back.', accion: 'avisos' },
  { id: 'cuenta', claves: ['cuenta', 'registrarme', 'registro', 'contrasena', 'iniciar sesion', 'account', 'sign up', 'password'],
    es: 'La cuenta es gratis. Sirve para la lista de seguimiento, «Mis inversiones» y las lecciones de la Academy. El resto se consulta igual.',
    en: 'The account is free. It is for your watchlist, «My investments» and the Academy lessons. Everything else works the same.' },
  { id: 'privacidad', claves: ['privacidad', 'mis datos', 'datos personales', 'cookies', 'privacy', 'my data'],
    es: 'RWAdar no vende datos ni pone anuncios. Lo de este chat no sale del dispositivo: las respuestas se buscan aquí mismo. Lo que se guarda y por qué está en la política de privacidad, en el pie de la web y en Perfil.',
    en: 'RWAdar does not sell data or show ads. This chat does not leave your device: answers are looked up right here. What is stored and why is in the privacy policy, in the website footer and in Profile.' },
  { id: 'cobra', claves: ['cobrais', 'cuanto cuesta rwadar', 'es gratis', 'gratis', 'comision', 'comisiones', 'free', 'fees', 'patrocinado', 'patrocinada'],
    es: 'RWAdar es gratis para quien consulta y no cobra comisiones por invertir. Entrar en el radar también es gratis para las plataformas. Si alguna vez hay contenido patrocinado, lo dirá claramente.',
    en: 'RWAdar is free for readers and charges no fees for investing. Being on the radar is free for platforms too. If there is ever sponsored content, it will say so clearly.' },
  { id: 'academy', claves: ['academy', 'academia', 'curso', 'lecciones', 'leccion', 'aprender', 'nivel', 'niveles', 'insignia', 'course', 'lesson', 'learn', 'level'],
    es: 'La Academy son 9 lecciones en 3 niveles. Cada nivel que terminas desbloquea el siguiente y te da una insignia: Explorador, Analista y Experto. Una lección se termina marcándola como leída o aprobando su test.',
    en: 'The Academy is 9 lessons in 3 levels. Each level you finish unlocks the next and gives you a badge: Explorer, Analyst and Expert. You finish a lesson by marking it as read or passing its test.', accion: 'academy' },
  { id: 'novedades', claves: ['novedades', 'que hay de nuevo', 'que hay nuevo', 'nuevo en', 'actualizacion', 'whats new', 'what s new', 'news'],
    es: 'Las novedades de RWAdar, contadas en 60 a 90 segundos, salen en el cartel grande de Inicio y en Perfil › Novedades de RWAdar. Las noticias del sector, en «Mercado y noticias».',
    en: 'RWAdar\'s new features, told in 60 to 90 seconds, are on the big banner on Home and in Profile › What\'s new on RWAdar. Sector news is in «Market and news».', accion: 'novedades' },
  { id: 'resumen', claves: ['resumen', 'mi ano', 'resumen anual', 'wrapped', 'my year', 'year in review'],
    es: 'En diciembre y enero tienes «Tu año en RWAdar»: el radar en cifras y lo que has hecho tú, en unas pocas pantallas.',
    en: 'In December and January you have «Your year on RWAdar»: the radar in numbers and what you did, in a few screens.', accion: 'resumen' },
  { id: 'cambios', claves: ['que ha cambiado', 'cambios', 'cambiado', 'changed', 'changes'],
    es: 'Lo que cambia de lo que sigues sale arriba en Inicio, con lo de antes y lo de ahora. Para seguir una oferta, pulsa «Avísame si cambia» en su ficha; una plataforma, en la app, «Seguir esta plataforma».',
    en: 'What changes in what you follow shows at the top of Home, with before and now. To follow an offer, tap «Tell me if it changes» on its page; a platform, in the app, «Follow this platform».', accion: 'cambios' },
  { id: 'empresas', claves: ['soy una plataforma', 'aparecer en rwadar', 'salir en rwadar', 'colaborar', 'empresa', 'mi plataforma', 'partner', 'list my platform'],
    es: 'Entrar en el radar es gratis y no se puede comprar el veredicto. Si eres una plataforma, la página «Para empresas» explica cómo enviar tus datos y fuentes.',
    en: 'Being on the radar is free and the verdict cannot be bought. If you are a platform, the «For companies» page explains how to send your data and sources.', enlace: 'https://rwadar.pages.dev/para-empresas.html' },
];

const SUGERENCIAS = {
  es: ['¿Qué es tokenizar?', 'Ofertas de inmuebles', '¿Qué plataformas hay en Europa?', '¿Me recomiendas alguna?', '¿Cómo me entero de los cambios?'],
  en: ['What is tokenising?', 'Property offers', 'Which platforms are in Europe?', 'Do you recommend any?', 'How do I hear about changes?'],
};

// Temas de activo: palabras de la pregunta → parte del nombre de la categoría.
const TEMAS = [
  { cat: 'inmobiliario', claves: ['inmobiliario', 'inmobiliaria', 'inmuebles', 'inmueble', 'piso', 'pisos', 'casa', 'casas', 'vivienda', 'viviendas', 'ladrillo', 'alquiler', 'property', 'real estate', 'housing'] },
  { cat: 'tesoro', claves: ['tesoro', 'letras', 'treasury', 'monetario', 'monetarios', 'fondos', 'fondo', 'bonos del estado', 'money market'] },
  { cat: 'materias', claves: ['oro', 'plata', 'gold', 'silver', 'materias primas', 'metales', 'commodities'] },
  { cat: 'acciones', claves: ['acciones', 'accion', 'capital privado', 'stocks', 'shares', 'equity', 'private equity'] },
  { cat: 'credito', claves: ['credito', 'prestamo', 'prestamos', 'deuda', 'bono', 'bonos', 'pagare', 'pagares', 'credit', 'loan', 'loans', 'bond', 'bonds'] },
  { cat: 'infraestructura', claves: ['infraestructura', 'energia', 'solar', 'infrastructure', 'energy'] },
];

const ZONAS = [
  { zona: 'europa', claves: ['europa', 'europe', 'union europea', 'ue', 'eu', 'espana', 'spain', 'francia', 'alemania', 'italia', 'portugal', 'suiza', 'liechtenstein', 'lituania', 'austria', 'reino unido', 'uk'] },
  { zona: 'asia', claves: ['asia', 'singapur', 'singapore', 'japon', 'japan', 'hong kong', 'australia', 'corea', 'china'] },
  { zona: 'america', claves: ['eeuu', 'ee uu', 'estados unidos', 'usa', 'us', 'america', 'norteamerica', 'canada'] },
  { zona: 'latam', claves: ['latinoamerica', 'latam', 'brasil', 'mexico', 'argentina', 'colombia', 'el salvador', 'chile'] },
  { zona: 'oriente', claves: ['oriente medio', 'emiratos', 'dubai', 'abu dabi', 'arabia', 'bahrein', 'middle east', 'uae'] },
  { zona: 'africa', claves: ['africa'] },
];
const zonaDeRegion = (region) => {
  const r = normalizar(region);
  if (!r) return '';
  if (/(europa|union europea|espana|suiza|liechtenstein|reino unido|alemania|francia|lituania|austria|italia)/.test(r)) return 'europa';
  if (/(asia|pacifico|japon|singapur|hong kong|australia)/.test(r)) return 'asia';
  if (/(ee uu|estados unidos|norteamerica|canada)/.test(r)) return 'america';
  if (/(latinoamerica|brasil|mexico|argentina|salvador|colombia)/.test(r)) return 'latam';
  if (/(oriente|emiratos|arabia|bahrein)/.test(r)) return 'oriente';
  if (/africa/.test(r)) return 'africa';
  if (/global/.test(r)) return 'global';
  return '';
};

function hechosPlataforma(p, idioma) {
  const lineas = [];
  const add = (es, en, v) => { const t = limpio(v, 260); if (t) lineas.push(`${tx(idioma, es, en)}: ${t}`); };
  add('Tipo de activo', 'Asset type', p.categoria);
  add('Dónde', 'Where', p.region);
  add('Para quién', 'Who it is for', p.acceso);
  add('Inversión mínima', 'Minimum', p.ticket);
  add('Supervisión', 'Supervision', p.aval);
  add('Nota', 'Note', p.nota);
  const fecha = fechaCorta(p.verificada_el || p.verificadaEl || (p.verificacionLocal && p.verificacionLocal.verificadoEl));
  if (fecha) lineas.push(tx(idioma, `Comprobado el ${fecha}.`, `Checked on ${fecha}.`));
  return lineas;
}

function tarjetaPlataforma(p, idioma, descartada = false) {
  return { tipo: 'plataforma', slug: p.slug, titulo: limpio(p.nombre, 80),
    subtitulo: descartada ? tx(idioma, `Descartada · ${limpio(p.etiqueta_descarte || p.etiquetaDescarte, 60)}`, `Discarded · ${limpio(p.etiqueta_descarte || p.etiquetaDescarte, 60)}`)
      : [limpio(p.categoria, 40), limpio(p.region, 40)].filter(Boolean).join(' · '),
    descartada };
}

function tarjetaOferta(o, idioma) {
  const rent = o.rentabilidad && typeof o.rentabilidad === 'object' ? limpio(o.rentabilidad.mostrada, 30) : '';
  return { tipo: 'oferta', slug: o.slug, titulo: limpio(o.titulo, 80),
    subtitulo: [limpio(o.plataformaNombre, 40), rent ? tx(idioma, `publica ${rent}`, `publishes ${rent}`) : ''].filter(Boolean).join(' · ') };
}

// Primeras palabras demasiado corrientes para reconocer una plataforma solo por ellas.
const GENERICAS = new Set(['banco', 'grupo', 'fondo', 'fondos', 'capital', 'digital', 'global', 'token', 'tokens', 'tokenizacion',
  'securities', 'finance', 'markets', 'exchange', 'invest', 'bonos', 'letras', 'credito', 'inmobiliario', 'plataforma']);

function buscarNombres(normal, items, conPrimeraPalabra = true) {
  const encontrados = [];
  for (const it of items) {
    if (!it || !it.slug) continue;
    const nombre = normalizar(it.nombre);
    const slugTxt = normalizar(String(it.slug).replace(/-/g, ' '));
    const primeraPalabra = nombre.split(' ')[0];
    if ((nombre.length >= 3 && contiene(normal, nombre)) || (slugTxt.length >= 4 && contiene(normal, slugTxt))
      || (conPrimeraPalabra && primeraPalabra.length >= 5 && !VACIAS.has(primeraPalabra) && !GENERICAS.has(primeraPalabra) && contiene(normal, primeraPalabra))) {
      encontrados.push(it);
    }
  }
  // Si «Spiko» y «Spiko Letras» coinciden, se queda con el nombre más largo que esté entero.
  return encontrados.sort((a, b) => normalizar(b.nombre).length - normalizar(a.nombre).length).slice(0, 3);
}

function leccionesParecidas(pregunta, lecciones, idioma) {
  const mias = new Set(tokens(pregunta).filter((w) => w.length >= 4));
  if (!mias.size) return [];
  return (Array.isArray(lecciones) ? lecciones : [])
    .map((l) => {
      const suyas = new Set(tokens(`${l.titulo} ${l.resumen || ''} ${l.categoria || ''}`));
      let n = 0;
      for (const w of mias) if (suyas.has(w)) n += 1;
      return { l, n };
    })
    .filter((x) => x.n >= 2)
    .sort((a, b) => b.n - a.n)
    .slice(0, 2)
    .map(({ l }) => ({ tipo: 'leccion', slug: l.slug, titulo: limpio(l.titulo, 120), subtitulo: tx(idioma, `Academy · ${Number(l.minutos) || ''} min`, `Academy · ${Number(l.minutos) || ''} min`) }));
}

/* responder(pregunta, contexto) → { texto, lineas, tarjetas, acciones, sugerencias, tema }
   contexto = { idioma, plataformas, descartadas, ofertas, lecciones, niveles }
   (niveles: lo que da estadoNiveles, para «¿en qué nivel voy?»). */
function responder(pregunta, ctx = {}) {
  const idioma = ctx.idioma === 'en' ? 'en' : 'es';
  const normal = normalizar(pregunta);
  const plataformas = Array.isArray(ctx.plataformas) ? ctx.plataformas : [];
  const descartadas = Array.isArray(ctx.descartadas) ? ctx.descartadas : [];
  const ofertas = Array.isArray(ctx.ofertas) ? ctx.ofertas : [];
  const lecciones = Array.isArray(ctx.lecciones) ? ctx.lecciones : [];
  const r = { texto: '', lineas: [], tarjetas: [], acciones: [], sugerencias: [], tema: '' };

  if (!normal) {
    r.tema = 'vacia';
    r.texto = tx(idioma, 'Escribe tu pregunta sobre plataformas, ofertas o tokenización.', 'Type your question about platforms, offers or tokenisation.');
    r.sugerencias = SUGERENCIAS[idioma];
    return r;
  }
  if (/^(hola|buenas|hey|hi|hello|buenos dias|buenas tardes|buenas noches|ola)( .*)?$/.test(normal) && tokens(normal).length <= 2) {
    r.tema = 'saludo';
    r.texto = tx(idioma, '¡Hola! Pregúntame por una plataforma, un tipo de activo o cualquier duda sobre tokenización. Respondo con lo publicado en RWAdar, con su ficha al lado.',
      'Hi! Ask me about a platform, an asset type or any tokenisation question. I answer with what RWAdar has published, with its page alongside.');
    r.sugerencias = SUGERENCIAS[idioma];
    return r;
  }
  if (/^(gracias|muchas gracias|thanks|thank you|vale|ok|genial)$/.test(normal)) {
    r.tema = 'gracias';
    r.texto = tx(idioma, 'A ti. Si te surge otra duda, aquí estoy.', 'You are welcome. If anything else comes up, I am here.');
    r.sugerencias = SUGERENCIAS[idioma].slice(0, 3);
    return r;
  }

  const faq = FAQ.map((f) => ({ f, n: f.claves.filter((c) => contiene(normal, normalizar(c))).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const pideConsejo = faq.some((x) => x.f.id === 'recomienda');

  // 1) Una plataforma (o descartada) por su nombre.
  const encontradas = buscarNombres(normal, plataformas);
  const descEncontradas = buscarNombres(normal, descartadas);
  if (encontradas.length || descEncontradas.length) {
    r.tema = 'plataforma';
    const partes = [];
    if (pideConsejo) partes.push(FAQ.find((f) => f.id === 'recomienda')[idioma]);
    for (const p of encontradas) {
      partes.push(tx(idioma, `Esto es lo comprobado de ${limpio(p.nombre, 80)}:`, `This is what has been checked about ${limpio(p.nombre, 80)}:`));
      r.lineas.push(...hechosPlataforma(p, idioma));
      r.tarjetas.push(tarjetaPlataforma(p, idioma));
      const suyas = ofertas.filter((o) => o && o.plataformaSlug === p.slug);
      for (const o of suyas.slice(0, 3)) r.tarjetas.push(tarjetaOferta(o, idioma));
      if (suyas.length) r.lineas.push(tx(idioma, `Tiene ${suyas.length} ${plural(suyas.length, 'oferta', 'ofertas')} en el catálogo de hoy.`, `It has ${suyas.length} ${plural(suyas.length, 'offer', 'offers')} in today's catalogue.`));
    }
    for (const p of descEncontradas) {
      partes.push(tx(idioma, `${limpio(p.nombre, 80)} está fuera del radar (descartada): ${limpio(p.motivo_descarte || p.motivoDescarte, 300)}`,
        `${limpio(p.nombre, 80)} is off the radar (discarded): ${limpio(p.motivo_descarte || p.motivoDescarte, 300)}`));
      r.tarjetas.push(tarjetaPlataforma(p, idioma, true));
    }
    r.texto = partes.join('\n\n');
    if (encontradas.length) r.acciones.push({ tipo: 'seguir', etiqueta: tx(idioma, 'Seguir esta plataforma', 'Follow this platform') });
    r.sugerencias = encontradas.length
      ? [tx(idioma, `¿Qué ofertas tiene ${limpio(encontradas[0].nombre, 40)}?`, `What offers does ${limpio(encontradas[0].nombre, 40)} have?`), tx(idioma, '¿Qué significa «acreditado»?', 'What does «accredited» mean?'), tx(idioma, '¿Es segura?', 'Is it safe?')]
      : SUGERENCIAS[idioma].slice(0, 3);
    return r;
  }

  // 2) Una oferta por su nombre.
  const ofertasNombre = buscarNombres(normal, ofertas.map((o) => ({ ...o, nombre: o.titulo })), false);
  if (ofertasNombre.length) {
    r.tema = 'oferta';
    r.texto = (pideConsejo ? `${FAQ.find((f) => f.id === 'recomienda')[idioma]}\n\n` : '')
      + tx(idioma, 'Esto es lo publicado de esa oferta. Las cifras valen hasta la fecha que dice su ficha.', 'This is what has been published about that offer. Figures are valid until the date on its page.');
    for (const o of ofertasNombre) {
      r.tarjetas.push(tarjetaOferta(o, idioma));
      for (const m of (Array.isArray(o.metricas) ? o.metricas : []).slice(0, 4)) if (m && m.etiqueta && m.valor) r.lineas.push(`${limpio(m.etiqueta, 40)}: ${limpio(m.valor, 120)}`);
    }
    r.acciones.push({ tipo: 'seguir', etiqueta: tx(idioma, 'Avísame si cambia', 'Tell me if it changes') });
    r.sugerencias = SUGERENCIAS[idioma].slice(0, 3);
    return r;
  }

  // 3) Consejo: no se da (antes que los filtros, para no parecer una recomendación).
  if (pideConsejo) {
    r.tema = 'consejo';
    r.texto = FAQ.find((f) => f.id === 'recomienda')[idioma];
    r.sugerencias = [tx(idioma, '¿Qué significa «acreditado»?', 'What does «accredited» mean?'), tx(idioma, '¿Cómo sé si una plataforma está supervisada?', 'How do I know if a platform is supervised?'), tx(idioma, 'Ofertas de inmuebles', 'Property offers')];
    r.tarjetas.push(...leccionesParecidas('comparar proveedores criterio radar', lecciones, idioma).slice(0, 1));
    return r;
  }

  // 4) Ofertas o plataformas por tipo de activo y zona.
  const tema = TEMAS.find((t) => t.claves.some((c) => contiene(normal, normalizar(c))));
  const zona = ZONAS.find((z) => z.claves.some((c) => contiene(normal, normalizar(c))));
  const pideOfertas = /\b(oferta|ofertas|invertir|inversion|comprar|offer|offers|invest)\b/.test(normal);
  const pidePlataformas = /\b(plataforma|plataformas|empresa|empresas|platform|platforms|companies)\b/.test(normal);
  const desdeEspana = /\b(desde espana|en espana|from spain|in spain|espanol|espanoles|espana)\b/.test(normal);
  if ((tema || zona) && (pideOfertas || pidePlataformas || !faq.length)) {
    const enCat = (x) => !tema || normalizar(`${x.categoria || ''} ${x.titulo || ''}`).includes(tema.cat);
    if (pideOfertas || (!pidePlataformas && tema)) {
      let lista2 = ofertas.filter((o) => o && enCat(o));
      if (desdeEspana) lista2 = lista2.filter((o) => o.disponibleEs !== false);
      if (zona && !desdeEspana) lista2 = lista2.filter((o) => {
        const p = plataformas.find((x) => x.slug === o.plataformaSlug);
        return p ? zonaDeRegion(p.region) === zona.zona : true;
      });
      r.tema = 'ofertas';
      if (lista2.length) {
        r.texto = tx(idioma, `Hay ${lista2.length} ${plural(lista2.length, 'oferta', 'ofertas')} así en el catálogo de hoy${desdeEspana ? ' (sin las que no se pueden contratar desde España)' : ''}. Te enseño ${Math.min(5, lista2.length)}; todas están en Ofertas.`,
          `There ${lista2.length === 1 ? 'is 1 offer' : `are ${lista2.length} offers`} like that in today's catalogue${desdeEspana ? ' (without those not available from Spain)' : ''}. Here are ${Math.min(5, lista2.length)}; they are all in Offers.`);
        r.tarjetas = lista2.slice(0, 5).map((o) => tarjetaOferta(o, idioma));
      } else {
        r.texto = tx(idioma, 'Ahora mismo no hay ninguna oferta así en el catálogo. Las ofertas se comprueban cada pocos días: vuelve a mirarlo o pulsa «Avísame si cambia» en las ofertas que te interesen.',
          'Right now there is no offer like that in the catalogue. Offers are checked every few days: look again later or tap «Tell me if it changes» on the offers you are interested in.');
      }
      r.sugerencias = [tx(idioma, '¿Qué significa «acreditado»?', 'What does «accredited» mean?'), tx(idioma, '¿La rentabilidad está asegurada?', 'Is the return assured?'), tx(idioma, '¿Puedo vender cuando quiera?', 'Can I sell whenever I want?')];
      return r;
    }
    let lista3 = plataformas.filter((p) => p && enCat(p));
    if (zona) lista3 = lista3.filter((p) => zonaDeRegion(p.region) === zona.zona || (zona.zona === 'europa' && desdeEspana && normalizar(p.region).includes('espana')));
    r.tema = 'plataformas';
    if (lista3.length) {
      r.texto = tx(idioma, `En el radar hay ${lista3.length} ${plural(lista3.length, 'plataforma', 'plataformas')} así. Te enseño ${Math.min(6, lista3.length)}; el resto, en Plataformas.`,
        `There ${lista3.length === 1 ? 'is 1 platform' : `are ${lista3.length} platforms`} like that on the radar. Here are ${Math.min(6, lista3.length)}; the rest are in Platforms.`);
      r.tarjetas = lista3.slice(0, 6).map((p) => tarjetaPlataforma(p, idioma));
    } else {
      r.texto = tx(idioma, 'No hay plataformas así en el radar ahora mismo.', 'There are no platforms like that on the radar right now.');
    }
    r.sugerencias = SUGERENCIAS[idioma].slice(0, 3);
    return r;
  }

  // 5) ¿En qué nivel voy?
  if (ctx.niveles && /\b(nivel|insignia|level|badge|progreso|progress)\b/.test(normal)) {
    const n = ctx.niveles;
    r.tema = 'nivel';
    r.texto = n.hechas
      ? tx(idioma, `Llevas ${n.hechas} de ${n.total} lecciones${n.insignia ? ` y tu insignia es ${n.insignia}` : ''}. ${n.siguiente}`, `You have done ${n.hechas} of ${n.total} lessons${n.insignia ? ` and your badge is ${n.insignia}` : ''}. ${n.siguiente}`)
      : tx(idioma, 'Aún no has terminado ninguna lección. El Nivel 1 son 3 lecciones; al terminarlo, se desbloquea el 2.', 'You have not finished any lesson yet. Level 1 is 3 lessons; finishing it unlocks Level 2.');
    r.acciones.push({ tipo: 'academy', etiqueta: tx(idioma, 'Abrir la Academy', 'Open the Academy') });
    r.sugerencias = SUGERENCIAS[idioma].slice(0, 3);
    return r;
  }

  // 6) Preguntas frecuentes.
  if (faq.length) {
    const f = faq[0].f;
    r.tema = f.id;
    r.texto = f[idioma];
    if (f.accion) r.acciones.push({ tipo: f.accion, etiqueta: ETIQUETAS_ACCION[f.accion][idioma] });
    if (f.enlace) r.tarjetas.push({ tipo: 'enlace', url: f.enlace, titulo: tx(idioma, 'Para empresas', 'For companies'), subtitulo: 'rwadar.pages.dev' });
    const leccion = f.leccion && lecciones.find((l) => l.slug === f.leccion);
    if (leccion) r.tarjetas.push({ tipo: 'leccion', slug: leccion.slug, titulo: limpio(leccion.titulo, 120), subtitulo: `Academy · ${Number(leccion.minutos) || ''} min` });
    else r.tarjetas.push(...leccionesParecidas(pregunta, lecciones, idioma).slice(0, 1));
    r.sugerencias = SUGERENCIAS[idioma].filter((s) => normalizar(s) !== normal).slice(0, 3);
    return r;
  }

  // 7) Una lección que trate de eso.
  const parecidas = leccionesParecidas(pregunta, lecciones, idioma);
  if (parecidas.length) {
    r.tema = 'leccion';
    r.texto = tx(idioma, 'Esto lo explica la Academy:', 'The Academy explains this:');
    r.tarjetas = parecidas;
    r.sugerencias = SUGERENCIAS[idioma].slice(0, 3);
    return r;
  }

  // 8) No lo sabe: lo dice.
  r.tema = 'no-se';
  r.texto = tx(idioma, 'Eso no lo tengo en lo publicado en RWAdar, y prefiero no inventármelo. Prueba con el nombre de una plataforma, un tipo de activo (inmuebles, oro, Tesoro…) o una de estas preguntas:',
    'I do not have that in what RWAdar has published, and I would rather not make it up. Try the name of a platform, an asset type (property, gold, Treasury…) or one of these questions:');
  r.sugerencias = SUGERENCIAS[idioma];
  return r;
}

const ETIQUETAS_ACCION = {
  avisos: { es: 'Activar avisos', en: 'Turn on alerts' },
  academy: { es: 'Abrir la Academy', en: 'Open the Academy' },
  novedades: { es: 'Ver las novedades de RWAdar', en: 'See what\'s new on RWAdar' },
  resumen: { es: 'Ver mi año en RWAdar', en: 'See my year on RWAdar' },
  cambios: { es: 'Ver lo que ha cambiado', en: 'See what changed' },
  seguir: { es: 'Avísame si cambia', en: 'Tell me if it changes' },
};

const AVISO_CHAT = {
  es: 'Respondo solo con lo publicado en RWAdar, sin inventar. No es asesoramiento: no recomiendo invertir en nada. Lo que escribes no sale de tu dispositivo.',
  en: 'I only answer with what RWAdar has published, without making things up. This is not advice: I do not recommend investing in anything. What you type does not leave your device.',
};

const MAX_PREGUNTA = 300;

module.exports = {
  normalizar, fechaCorta, miles,
  // Academy
  NIVELES_ACADEMY, HITOS, APROBADO, leccionHecha, estadoNiveles, bloqueoLeccion, hitosConseguidos, hitosNuevos,
  // Avísame si cambia
  MAX_SEGUIDOS, camposDe, normalizarSeguimiento, estaSiguiendo, seguir, dejarDeSeguir, alternarSeguir, cambiosSeguidos, aceptarCambios,
  // Tu año
  anioResumen, resumenAnual,
  // 60 segundos
  historiaNovedades, historiaPendiente, bannerHistoriaVisible,
  // Permiso al abrir
  debePedirPermiso, registrarPeticionPermiso,
  // Chat
  FAQ, SUGERENCIAS, ETIQUETAS_ACCION, AVISO_CHAT, MAX_PREGUNTA, responder,
};

module.exports.LECCIONES_WEB=Object.freeze([{"slug":"que-significa-tokenizar-un-activo","nivel":"principiante","modulo":1,"titulo":"Tokenizar no es «meter tu activo en blockchain»: qué significa de verdad","resumen":"El token no es tu activo. Es la anotación digital de un derecho sobre ese activo. Tu edificio sigue siendo tu edificio, con su escritura, sus cargas y sus impuestos.","categoria":"Fundamentos","minutos":10,"publicado":true,"url":"/academy/que-significa-tokenizar-un-activo"},{"slug":"quien-es-quien-actores-tokenizacion","nivel":"principiante","modulo":2,"titulo":"Quién es quién en una tokenización","resumen":"Una tokenización no la hace una sola empresa. Intervienen seis roles, cada uno con una función distinta, una responsabilidad distinta y, en varios casos, una licencia distinta.","categoria":"Fundamentos","minutos":14,"publicado":true,"url":"/academy/quien-es-quien-actores-tokenizacion"},{"slug":"es-tu-activo-tokenizable","nivel":"principiante","modulo":3,"titulo":"¿Es tu activo tokenizable? Las cinco condiciones previas","resumen":"Casi cualquier activo es tokenizable en teoría. Muy pocos están listos cuando decides hacerlo. La diferencia está en cinco condiciones previas que se comprueban antes de hablar con nadie.","categoria":"Diagnóstico","minutos":15,"publicado":true,"url":"/academy/es-tu-activo-tokenizable"},{"slug":"marco-legal-cuando-tu-token-es-un-valor","nivel":"intermedio","modulo":4,"titulo":"El marco legal, explicado en llano: cuándo tu token es un valor y cuándo no","resumen":"La calificación no depende de la tecnología ni del nombre que le pongas. Depende de una sola cosa: qué derecho estás vendiendo.","categoria":"Marco regulatorio","minutos":16,"publicado":true,"url":"/academy/marco-legal-cuando-tu-token-es-un-valor"},{"slug":"cuanto-cuesta-tokenizar","nivel":"intermedio","modulo":5,"titulo":"Cuánto cuesta y cuánto tarda: las partidas de un presupuesto de tokenización","resumen":"No hay una tarifa única. Quien te da precio sin saber qué emites ni a quién no te está presupuestando: quiere captarte como cliente.","categoria":"Economía del proyecto","minutos":15,"publicado":true,"url":"/academy/cuanto-cuesta-tokenizar"},{"slug":"liquidez-como-evaluarla","nivel":"intermedio","modulo":6,"titulo":"Liquidez: cómo comprobar si de verdad podrás vender","resumen":"Fraccionar un activo lo hace divisible, pero no crea compradores. La liquidez depende del mercado, no de la tecnología del token.","categoria":"Gestión de riesgos","minutos":13,"publicado":true,"url":"/academy/liquidez-como-evaluarla"},{"slug":"como-leer-el-radar","nivel":"avanzado","modulo":7,"titulo":"Cómo usar RWAdar para comparar proveedores con criterio","resumen":"Un directorio te dice quién existe y quién ha superado un filtro. No te dice quién te conviene. Eso depende del encaje con tu caso, y ese análisis es tuyo.","categoria":"Selección de proveedor","minutos":13,"publicado":true,"url":"/academy/como-leer-el-radar"},{"slug":"expediente-de-tokenizacion","nivel":"avanzado","modulo":8,"titulo":"El expediente de tokenización: los doce documentos que te van a pedir","resumen":"El expediente es la única palanca de coste y plazo que está enteramente en tus manos. Cada semana que dedicas a prepararlo es una semana que no pagas a tarifa profesional.","categoria":"Preparación","minutos":15,"publicado":true,"url":"/academy/expediente-de-tokenizacion"},{"slug":"despues-de-emitir-ciclo-de-vida","nivel":"avanzado","modulo":9,"titulo":"Después de emitir: gobierno, informes, impuestos y ciclo de vida del token","resumen":"Emitir es el principio, no el final. Una emisión viva genera obligaciones de gobierno, información, fiscalidad y mantenimiento que duran tanto como la emisión.","categoria":"Post-emisión","minutos":17,"publicado":true,"url":"/academy/despues-de-emitir-ciclo-de-vida"}]);
window.RWAdarExperiencia=module.exports; })();
