'use strict';

/* Inicio como historia (ESPEC-INICIO.md y HISTORIA-v2.md, 04/11/2026): los
   mismos textos que la web, sin llamadas [n] (decisión de Víctor), con las
   cifras sacadas del catálogo y fallando cerrado sin catálogo vigente. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');

const RAIZ = path.resolve(__dirname, '..');
const leer = (...p) => fs.readFileSync(path.join(RAIZ, ...p), 'utf8');
function cargar(ruta, mocks = {}) {
  const nombre = path.join(RAIZ, ruta);
  const codigo = babel.transformSync(fs.readFileSync(nombre, 'utf8'), {
    filename: nombre, babelrc: false, configFile: false, plugins: [commonjs],
  }).code;
  const salida = { exports: {} };
  new Function('module', 'exports', 'require', codigo)(salida, salida.exports, (d) => {
    if (d === './dia-espana' || d === '../lib/dia-espana') return require('../lib/dia-espana'); // el día de España: el módulo de verdad (no tiene dependencias)
    if (Object.hasOwn(mocks, d)) return mocks[d];
    throw new Error(`Dependencia inesperada: ${d}`);
  });
  return salida.exports;
}

const contenido = cargar('lib/inicio-contenido.js');
const fuentes = cargar('lib/inicio-fuentes.js');
const transparencia = cargar('lib/transparencia.js', { './disponibilidad-pais': require('../lib/disponibilidad-pais'), './pais-usuario': require('../lib/pais-usuario'), './transparencia-contenido': cargar('lib/transparencia-contenido.js') });
const cifras = cargar('lib/inicio-cifras.js', { './ficha-editorial': require('../lib/ficha-editorial'), './transparencia': transparencia });

/* Todas las cadenas de un objeto de textos, llamando a las plantillas con cifras de prueba. */
function cadenas(valor) {
  if (typeof valor === 'string') return [valor];
  if (typeof valor === 'function') return [String(valor(24, 26, 1)), String(valor(0))];
  if (Array.isArray(valor)) return valor.flatMap(cadenas);
  if (valor && typeof valor === 'object') return Object.values(valor).flatMap(cadenas);
  return [];
}

test('el titular n.º 1 y la misma historia en castellano y en inglés', () => {
  const { es, en } = contenido.INICIO;
  assert.equal(es.portada.titular, 'La blockchain nació para pagar sin bancos. Hoy la usan los propios bancos.');
  assert.equal(en.portada.titular, 'Blockchain was born to pay without banks. Now the banks themselves use it.');
  const forma = (o) => JSON.stringify(o, (k, v) => (typeof v === 'string' ? 's' : typeof v === 'function' ? 'f' : v));
  assert.equal(forma(es), forma(en), 'las dos versiones tienen los mismos apartados');
  assert.deepEqual([...contenido.CAPITULOS_INICIO], ['cap1', 'cap2', 'cap3', 'cap4', 'cap5', 'cap6']);
  // Versión final de la web (04/11/2026): el carrusel del 03 lleva 5 hechos con
  // su cifra («1 de 5»); las opiniones y la previsión pasan a su «Saber más».
  assert.equal(es.capitulos.cap3.tarjetas.length, 5);
  assert.equal(es.capitulos.cap3.tarjetas[0].nombre, 'Banca europea', 'empieza por lo cercano');
  for (const t of es.capitulos.cap3.tarjetas) assert.ok(t.cifra && t.fecha, t.nombre);
});

test('sin llamadas [n] en el texto, sin frases vetadas y con «Descartadas»', () => {
  const textos = cadenas(contenido.INICIO.es).join('\n');
  const ingles = cadenas(contenido.INICIO.en).join('\n');
  assert.doesNotMatch(textos, /\[\d+\]/, 'DECISIÓN DE VÍCTOR: nada de [n] en el texto');
  assert.doesNotMatch(ingles, /\[\d+\]/);
  for (const vetada of ['vías', 'estaciones', 'ya está en marcha', 'a lo grande', '×125', '24/7', 'M$', 'Empieza aquí',
    'Las mejor documentadas', 'Menos no es ninguno', 'oportunidad de inversión', 'manos poderosas', 'subirse al tren',
    'sin intermediarios', 'Fuera del radar']) assert.ok(!textos.includes(vetada), `frase vetada en Inicio: ${vetada}`);
  assert.match(textos, /«Descartadas»/);
  // ESPEC-INICIO §2.11 (vinculante): en inglés es «Excluded», no «Discarded».
  assert.match(ingles, /"Excluded"/);
  assert.doesNotMatch(ingles, /Discard/i);
  const inicio = leer('componentes', 'Inicio.js');
  assert.doesNotMatch(inicio, /Fuera del radar|TextInput/, 'el radar vivo va sin caja de búsqueda');
  assert.match(inicio, /<RadarOfertas ofertas=\{ofertas\}/);
});

test('las cifras del catálogo no se escriben a mano y faltan si no hay catálogo vigente', () => {
  const { es, en } = contenido.INICIO;
  assert.equal(es.portada.boton(24), 'Ver las 24 ofertas');
  assert.equal(es.portada.boton(0), 'Ver las ofertas');
  assert.equal(en.portada.boton(0), 'See the offers');
  assert.match(es.portada.subtitulo(0), /Aquí ves las ofertas del radar/);
  // El 04 de Aprende (web y app) conserva la frase de los mínimos del catálogo y su aviso, solo con catálogo vigente.
  assert.equal(es.capitulos.cap4.minimos(5, 22, 1), 'En el radar, 5 de las 22 ofertas tienen un mínimo documentado de 1 € o de 1 $.');
  assert.equal(en.capitulos.cap4.minimos(5, 22, 0), 'On the radar, 5 of the 22 offers have a documented minimum of €1.');
  assert.match(fs.readFileSync(path.join(RAIZ, 'componentes', 'AprendeInicio.js'), 'utf8'),
    /cifras\.vigente && cifras\.minimos \? <>[\s\S]*cap4\.minimos\(cifras\.minimos, cifras\.ofertas, cifras\.usd\)[\s\S]*cap4\.aviso/);
  for (const t of cadenas({ a: es.portada.antetitulo, b: es.portada.titular, c: es.capitulos.cap6, d: es.seleccion.criterios })) {
    assert.doesNotMatch(t, /\b(?:24|26) (?:ofertas|plataformas)\b/, t);
  }
  const src = fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'assets', 'catalogo-publico-20261022.js'), 'utf8');
  const { P, FUERA, EMI } = new Function(`${src};return {P,FUERA,EMI};`)();
  const lote = EMI[0].verificado_lote_el;
  // El día de la oferta releída más reciente, si es posterior al del radar (27/12/2026).
  const ahora = new Date(`${[lote, ...EMI.map(o => o.verificadaEl)].map(f => String(f || '').slice(0, 10)).sort().at(-1)}T12:00:00Z`);
  const vivo = cifras.cifrasInicio({ ofertas: EMI, plataformas: P, descartadas: FUERA,
    fechaCatalogo: { fecha: lote, vigenciaDias: EMI[0].vigencia_lote_dias, caducado: false }, ahora });
  assert.equal(vivo.vigente, true);
  assert.equal(vivo.ofertas, EMI.length);
  assert.equal(vivo.plataformas, P.length);
  assert.equal(vivo.descartadas, FUERA.length);
  assert.ok(vivo.seleccion.length >= 1 && vivo.seleccion.every((o) => o.coleccion === 'principales'));
  assert.ok(vivo.minimos >= vivo.usd);
  assert.match(vivo.hasta, /^\d{2}\/\d{2}\/\d{4}$/);
  const caducado = cifras.cifrasInicio({ ofertas: EMI, plataformas: P, descartadas: FUERA,
    fechaCatalogo: { fecha: lote, vigenciaDias: 7, caducado: true }, ahora });
  assert.equal(caducado.vigente, false);
  assert.deepEqual(caducado.seleccion, []);
  assert.equal(caducado.minimos, 0);
  assert.equal(caducado.hasta, '');
  assert.equal(cifras.cifrasInicio({ ofertas: EMI, plataformas: P, descartadas: FUERA, fechaCatalogo: null }).vigente, false);
});

test('cada capítulo acaba en «Fuentes de este apartado» y las 38 fuentes van agrupadas con enlace', () => {
  // Rediseño del 10/11/2026: los seis capítulos y sus fuentes van en la
  // pantalla «Aprende» (AprendeInicio.js), como /aprende/ en la web.
  const aprende = leer('componentes', 'AprendeInicio.js');
  for (const cap of contenido.CAPITULOS_INICIO) assert.match(aprende, new RegExp(`irAFuentes\\('${cap}'\\)`), cap);
  assert.match(aprende, /irAFuentes\('portada'\)/);
  assert.match(aprende, /irAFuentes\('legal'\)/);
  // Inicio ya no lleva capítulos ni fuentes: solo los bloques cortos.
  assert.doesNotMatch(leer('componentes', 'Inicio.js'), /irAFuentes|<Bloque n=\{/);
  const numeros = new Set(fuentes.FUENTES_INICIO.map((f) => f.n));
  assert.equal(numeros.size, 38);
  const usados = new Set(fuentes.GRUPOS_FUENTES_INICIO.flatMap((g) => g.fuentes));
  for (const n of numeros) assert.ok(usados.has(n), `la fuente ${n} no está en ningún apartado`);
  for (const n of usados) assert.ok(numeros.has(n), `el apartado cita una fuente que no existe: ${n}`);
  for (const f of fuentes.FUENTES_INICIO) {
    assert.ok(f.urls.length >= 1);
    for (const u of f.urls) assert.equal(new URL(u).protocol, 'https:', u);
  }
  assert.deepEqual(fuentes.GRUPOS_FUENTES_INICIO.map((g) => g.id),
    ['portada', 'cap1', 'cap2', 'cap3', 'cap4', 'cap5', 'cap6', 'seleccion', 'legal']);
});

test('el aviso de riesgo va en la portada, con el botón y las cifras, antes del radar (23/12/2026)', () => {
  // Desde el 28/12/2026 (vídeo de Víctor) las herramientas van entre la portada y el radar.
  const inicio = leer('componentes', 'Inicio.js');
  const portada = inicio.slice(inicio.indexOf('<View style={e.portada}>'), inicio.indexOf('<Herramientas onAbrir'));
  assert.ok(portada.length > 100);
  assert.match(portada, /onDestino\('ofertas'\)/);
  assert.match(portada, /verUltimo\(\)/);
  assert.match(portada, /<Text style=\{e\.avisoPortada\}>Invertir tiene riesgos\. RWAdar no asesora, no vende ni custodia tu dinero\.<\/Text>/);
  assert.doesNotMatch(portada.slice(portada.indexOf('e.avisoPortada')), /numberOfLines/, 'el aviso no se corta');
  // El orden del Inicio del 28/12/2026 (el vídeo que pasó Víctor), el mismo que la web.
  const orden = ['<View style={e.portada}>', '<Herramientas onAbrir', '<RadarOfertas ofertas', '<RedesInicio', '<NoticiasSector modo="compacta"', '<MercadoCotizacion',
    '<LoUltimo', 'testID="inicio-ofertas"', '<Semana', '<Briefing', '<Categorias', '<BannerAcademy', '<CalculadoraInicio', '<VentanasInicio'].map((x) => inicio.indexOf(x));
  // «Tu semana» solo sale si hay algo guardado (ofertas o plataformas).
  assert.match(inicio, /\{guardadas\.length \+ plataformasGuardadas > 0 \? <Semana /);
  assert.ok(orden.every((x) => x > 0)); assert.deepEqual(orden, [...orden].sort((a, b) => a - b));
  // Sin catálogo vigente no se afirma nada: ni cifras ni ofertas elegidas.
  assert.match(inicio, /const elegidas = cifras\.vigente \? ofertasParaInicio\(/);
  assert.match(inicio, /const disponibles = cifras\.vigente/);
  assert.equal(contenido.INICIO.es.portada.aviso,
    'Invertir tiene riesgos: puedes perder parte o todo lo que inviertas. RWAdar informa, no asesora ni vende.');
});

test('la Selección sale en el orden de la web y conserva sus 5 comprobaciones', () => {
  const { es, en } = contenido.INICIO;
  const src = fs.readFileSync(path.join(RAIZ, '..', 'rwadar-site', 'assets', 'catalogo-publico-20261022.js'), 'utf8');
  const { P, FUERA, EMI } = new Function(`${src};return {P,FUERA,EMI};`)();
  const lote = EMI[0].verificado_lote_el;
  const vivo = cifras.cifrasInicio({ ofertas: EMI, plataformas: P, descartadas: FUERA, ahora: new Date(`${lote}T12:00:00Z`),
    fechaCatalogo: { fecha: lote, vigenciaDias: EMI[0].vigencia_lote_dias, caducado: false }, orden: Object.keys(es.seleccion.letraPequena) });
  const orden = Object.keys(es.seleccion.letraPequena);
  const puestos = vivo.seleccion.map((o) => (orden.indexOf(o.slug) + 1) || 99);
  assert.deepEqual(puestos, [...puestos].sort((a, b) => a - b), 'Robinhood, Euro y Dólar, como la web (ESPEC §2.8)');
  assert.equal(es.seleccion.letraRespaldo, 'Puedes perder parte o todo lo que inviertas.');
  assert.equal(en.seleccion.letraRespaldo, 'You can lose some or all of what you invest.');
  // Desde el 23/12/2026 Inicio enseña tres ofertas de tu país (ofertasParaInicio); el carrusel conserva sus notas.
  const carrusel = leer('componentes', 'RecienAnadidas.js');
  assert.match(carrusel, /t\.seleccion\.letraPequena\[o\.slug\] \|\| ''/);
  assert.match(carrusel, /t\.seleccion\.criterios\.map/);
  assert.match(carrusel, /b\.cincoNota/);
  assert.equal(es.bloques.ofertas.cincoNota, 'Pasarlas no hace a una oferta más segura ni más rentable. No es una recomendación de inversión.');
});

test('el 03 ya no lleva cifras de mercado: un enlace abre «Mercado y noticias» (rediseño del 10/11/2026; nombre del 11/11)', () => {
  const { es, en } = contenido.INICIO;
  // Una cifra, en un solo sitio: las del mercado están al día en su pantalla.
  assert.equal(contenido.CIFRAS_MERCADO_EL, undefined);
  for (const t of [es, en]) {
    assert.equal(t.capitulos.cap3.mercado, undefined);
    assert.equal(t.capitulos.cap3.sinCifra, undefined);
    assert.equal(t.capitulos.cap3.saberMas.filter((p) => p === null).length, 1, 'el hueco de la cifra sigue, para el enlace');
    assert.doesNotMatch(t.capitulos.cap3.saberMas.filter(Boolean).join(' '), /14\.230|125 veces|125 times|3,9 %|3\.9%/);
    assert.match(t.bloques.enlaceMercado, /Mercado y noticias|Market and news/);
  }
  const aprende = leer('componentes', 'AprendeInicio.js');
  assert.match(aprende, /onMercado\?\.\(\)/);
  assert.match(aprende, /b\.enlaceMercado/);
  assert.doesNotMatch(aprende, /mercadoAlDia|CIFRAS_MERCADO_EL/);
  // La función sigue en lib por si vuelve una cifra con caducidad.
  const dia = (iso) => new Date(`${iso}T12:00:00`);
  assert.equal(cifras.mercadoAlDia('2026-11-03', dia('2026-11-10')), true);
  assert.equal(cifras.mercadoAlDia('2026-11-03', dia('2026-11-11')), false);
});
