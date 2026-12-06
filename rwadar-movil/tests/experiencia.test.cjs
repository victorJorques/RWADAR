'use strict';

/* Motor común de la experiencia (lib/experiencia.js, 06/12/2026): niveles de
   la Academy, «Avísame si cambia», «Tu año en RWAdar», «RWAdar en 60
   segundos», el permiso al abrir y «Pregunta a RWAdar». */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const x = require('../lib/experiencia');
const escaparate = require('../fixtures/escaparate-local.json');
const novedades = require('../fixtures/novedades-producto.ejemplo.json');

const RAIZ = path.resolve(__dirname, '../..');
const L = (slug, nivel, minutos = 10) => ({ slug, nivel, minutos, titulo: slug.replace(/-/g, ' '), resumen: '' });
const LECCIONES = [
  L('uno', 'principiante'), L('dos', 'principiante'), L('tres', 'principiante'),
  L('cuatro', 'intermedio'), L('cinco', 'intermedio'), L('seis', 'intermedio'),
  L('siete', 'avanzado'), L('ocho', 'avanzado'), L('nueve', 'avanzado'),
];
const CTX = { plataformas: escaparate.plataformas, descartadas: escaparate.descartes, ofertas: [...escaparate.ofertas, ...escaparate.secundario] };

test('niveles: el 1 abierto, el 2 y el 3 se desbloquean al terminar el anterior', () => {
  let e = x.estadoNiveles(LECCIONES, { leidas: [], tests: {} });
  assert.deepEqual(e.niveles.map((n) => n.desbloqueado), [true, false, false]);
  assert.equal(e.insignia, null);
  assert.equal(e.nivelActual, 1);
  e = x.estadoNiveles(LECCIONES, { leidas: ['uno', 'dos'], tests: { tres: { aciertos: 3, total: 5 } } });
  assert.deepEqual(e.niveles.map((n) => n.desbloqueado), [true, true, false]);
  assert.equal(e.insignia, 'Explorador');
  assert.equal(e.nivelActual, 2);
  // Un test suspendido no termina la lección.
  e = x.estadoNiveles(LECCIONES, { leidas: ['uno', 'dos'], tests: { tres: { aciertos: 2, total: 5 } } });
  assert.deepEqual(e.niveles.map((n) => n.desbloqueado), [true, false, false]);
  assert.match(e.siguiente, /falta 1 lección para ser Explorador/);
  const todo = { leidas: LECCIONES.map((l) => l.slug), tests: {} };
  e = x.estadoNiveles(LECCIONES, todo, 'en');
  assert.equal(e.completada, true);
  assert.equal(e.insignia, 'Expert');
  assert.equal(e.porcentaje, 100);
});

test('niveles: bloqueo de lecciones, nunca de una ya hecha', () => {
  const p = { leidas: ['uno', 'cinco'], tests: {} };
  assert.equal(x.bloqueoLeccion('dos', LECCIONES, p), null);
  assert.equal(x.bloqueoLeccion('cinco', LECCIONES, p), null, 'lo hecho no se bloquea');
  const b = x.bloqueoLeccion('cuatro', LECCIONES, p);
  assert.equal(b.nivel, 2);
  assert.equal(b.faltan, 2);
  assert.match(b.texto, /llevas 1 de 3/);
  assert.equal(x.bloqueoLeccion('no-existe', LECCIONES, p), null);
  // Datos manipulados no rompen nada.
  assert.equal(x.estadoNiveles(LECCIONES, 'basura').hechas, 0);
  assert.equal(x.estadoNiveles(null, null).total, 0);
});

test('hitos: se celebran una vez, al conseguirlos', () => {
  const antes = { leidas: ['uno', 'dos'], tests: {} };
  const despues = { leidas: ['uno', 'dos', 'tres'], tests: { tres: { aciertos: 5, total: 5 } } };
  const nuevos = x.hitosNuevos(LECCIONES, antes, despues);
  assert.deepEqual(nuevos.map((h) => h.id), ['nivel-principiante', 'test-perfecto']);
  assert.equal(nuevos[0].nivel, true);
  assert.deepEqual(x.hitosNuevos(LECCIONES, despues, despues), []);
  assert.deepEqual(x.hitosNuevos(LECCIONES, { leidas: [] }, { leidas: ['uno'] }).map((h) => h.id), ['primera-leccion']);
});

test('avísame si cambia: guarda, detecta cambios con antes y ahora y los acepta', () => {
  const p = escaparate.plataformas[0];
  const o = escaparate.ofertas.find((v) => v.metricas && v.metricas.length);
  let s = x.seguir([], 'plataforma', p, new Date('2026-12-06T10:00:00Z'));
  s = x.seguir(s, 'oferta', o);
  assert.equal(s.length, 2);
  assert.ok(x.estaSiguiendo(s, 'plataforma', p.slug));
  assert.equal(x.seguir(s, 'plataforma', p).length, 2, 'sin duplicados');
  // Sin cambios: nada.
  assert.deepEqual(x.cambiosSeguidos(s, { plataformas: escaparate.plataformas, ofertas: escaparate.ofertas }), []);
  // La fecha de comprobación no es un cambio.
  const refrescada = { ...p, verificada_el: '2026-12-30' };
  assert.deepEqual(x.cambiosSeguidos(s, { plataformas: [refrescada], ofertas: escaparate.ofertas }), []);
  // Un cambio de verdad.
  const cambiada = { ...p, acceso: 'Minorista' };
  const cambios = x.cambiosSeguidos(s, { plataformas: [cambiada], ofertas: escaparate.ofertas });
  assert.equal(cambios.length, 1);
  assert.deepEqual(cambios[0].diferencias, [{ campo: 'Para quién', antes: p.acceso, ahora: 'Minorista' }]);
  assert.match(cambios[0].resumen, /para quién/);
  // La oferta desaparece del catálogo.
  const sinOferta = x.cambiosSeguidos(s, { plataformas: [cambiada], ofertas: escaparate.ofertas.filter((v) => v.slug !== o.slug) });
  assert.ok(sinOferta.some((c) => c.slug === o.slug && c.desaparecida));
  // Sin catálogo cargado no se avisa de nada.
  assert.deepEqual(x.cambiosSeguidos(s, { plataformas: [], ofertas: [] }), []);
  // Entendido: guarda lo de ahora y deja de seguir lo que ya no está.
  const catalogo = { plataformas: [cambiada], ofertas: escaparate.ofertas.filter((v) => v.slug !== o.slug) };
  const aceptada = x.aceptarCambios(s, catalogo, sinOferta);
  assert.equal(aceptada.length, 1);
  assert.deepEqual(x.cambiosSeguidos(aceptada, catalogo), []);
  assert.equal(x.alternarSeguir(aceptada, 'plataforma', p).length, 0);
});

test('avísame si cambia: lo guardado se valida', () => {
  const basura = [null, 7, { tipo: 'otro', slug: 'a' }, { tipo: 'oferta', slug: '../x' }, { tipo: 'oferta', slug: 'ok', campos: { a: 3, b: 'b' } },
    { tipo: 'oferta', slug: 'ok' }];
  assert.deepEqual(x.normalizarSeguimiento(basura), [{ tipo: 'oferta', slug: 'ok', nombre: 'ok', campos: { b: 'b' }, desde: '' }]);
  assert.deepEqual(x.normalizarSeguimiento('nada'), []);
  const muchos = Array.from({ length: 150 }, (_, i) => ({ tipo: 'oferta', slug: `o-${i}` }));
  assert.equal(x.normalizarSeguimiento(muchos).length, x.MAX_SEGUIDOS);
});

test('tu año en RWAdar: solo en diciembre y enero, con cifras del catálogo', () => {
  assert.equal(x.anioResumen(new Date('2026-12-06T12:00:00Z')), 2026);
  assert.equal(x.anioResumen(new Date('2027-01-20T12:00:00Z')), 2026);
  assert.equal(x.anioResumen(new Date('2027-02-01T12:00:00Z')), null);
  assert.equal(x.resumenAnual({ ahora: new Date('2026-07-01') }), null);
  const altas = Object.fromEntries(escaparate.plataformas.map((p, i) => [p.slug, i < 10 ? '2026-09-21' : '2026-11-26']));
  const r = x.resumenAnual({ ahora: new Date('2026-12-06'), plataformas: escaparate.plataformas, ofertas: escaparate.ofertas, altas,
    lecciones: LECCIONES, progreso: { leidas: ['uno', 'dos', 'tres', 'cuatro'] }, seguidos: x.seguir([], 'plataforma', escaparate.plataformas[0]) });
  const ids = r.diapositivas.map((d) => d.id);
  assert.deepEqual(ids, ['portada', 'radar', 'mes', 'ofertas', 'mundo', 'tipos', 'academy', 'sigues', 'cierre']);
  const radar = r.diapositivas.find((d) => d.id === 'radar');
  assert.equal(radar.cifra, String(escaparate.plataformas.length));
  assert.match(radar.texto, /En septiembre eran 10/);
  assert.match(r.diapositivas.find((d) => d.id === 'mes').titulo, /noviembre/);
  assert.match(r.diapositivas.find((d) => d.id === 'academy').texto, /Explorador/);
  assert.match(r.compartir, /^Mi 2026 en RWAdar: 4 de 9 lecciones/);
  const total = r.diapositivas.reduce((s, d) => s + d.segundos, 0);
  assert.ok(total >= 40 && total <= 90, `dura ${total} s`);
  // Ni promesas ni invitaciones a invertir.
  const todo = JSON.stringify(r);
  assert.doesNotMatch(todo, /rentabilidad|garantiz|oportunidad|invierte/i);
});

test('RWAdar en 60 segundos: la historia sale del mismo JSON de novedades', () => {
  const h = x.historiaNovedades(novedades);
  assert.equal(h.diapositivas[0].tipo, 'portada');
  assert.equal(h.diapositivas[h.diapositivas.length - 1].tipo, 'cierre');
  assert.equal(h.diapositivas.length, novedades.resumen.length + 2);
  assert.ok(h.segundos >= 30 && h.segundos <= 100, `dura ${h.segundos} s`);
  assert.match(h.etiqueta, /^en (60|90) segundos$/);
  const en = x.historiaNovedades(novedades, 'en');
  assert.equal(en.diapositivas[1].titulo, novedades.resumen[0].en.titulo);
  assert.equal(x.historiaNovedades({ resumen: [] }), null);
  assert.equal(x.historiaPendiente('2026-12-06', '2026-11-14.4'), true);
  assert.equal(x.historiaPendiente('2026-12-06', '2026-12-06'), false);
  assert.equal(x.bannerHistoriaVisible('2026-12-06', new Date('2026-12-10')), true);
  assert.equal(x.bannerHistoriaVisible('2026-12-06', new Date('2026-12-25')), false);
});

test('permiso al abrir: la primera vez, después cada 14 días y como mucho 3', () => {
  const ahora = new Date('2026-12-06T10:00:00Z');
  assert.equal(x.debePedirPermiso({}, ahora), true);
  assert.equal(x.debePedirPermiso({ activos: true }, ahora), false);
  assert.equal(x.debePedirPermiso({ denegado: true }, ahora), false);
  assert.equal(x.debePedirPermiso({ soportado: false }, ahora), false);
  const una = x.registrarPeticionPermiso({}, ahora);
  assert.equal(x.debePedirPermiso(una, new Date('2026-12-10T10:00:00Z')), false);
  assert.equal(x.debePedirPermiso(una, new Date('2026-12-20T10:00:00Z')), true);
  assert.equal(x.debePedirPermiso({ veces: 3, ultima: '2026-01-01T00:00:00Z' }, ahora), false);
});

test('chat: responde con lo publicado, con su ficha, y no inventa', () => {
  const spiko = x.responder('Háblame de Spiko', CTX);
  assert.equal(spiko.tema, 'plataforma');
  assert.ok(spiko.tarjetas.some((t) => t.tipo === 'plataforma' && t.slug === 'spiko'));
  assert.ok(spiko.lineas.some((l) => l.startsWith('Supervisión:')));
  const desc = x.responder('¿Domoblock es fiable?', CTX);
  assert.ok(desc.tarjetas[0].descartada);
  assert.match(desc.texto, /fuera del radar/);
  const nada = x.responder('qwerty zxcv', CTX);
  assert.equal(nada.tema, 'no-se');
  assert.match(nada.texto, /prefiero no inventármelo/);
  assert.ok(nada.sugerencias.length);
  assert.equal(x.responder('', CTX).tema, 'vacia');
  assert.equal(x.responder('hola', CTX).tema, 'saludo');
  assert.equal(x.responder('qué es tokenizar', CTX).tema, 'tokenizar');
  assert.equal(x.responder('What is tokenising?', { ...CTX, idioma: 'en' }).texto.startsWith('Tokenising means'), true);
});

test('chat: nunca recomienda, ni siquiera nombrando una plataforma', () => {
  for (const q of ['¿Me recomiendas alguna?', '¿Cuál es la mejor plataforma?', 'Debería invertir en Reental?', 'should I buy gold?']) {
    const r = x.responder(q, CTX);
    assert.match(r.texto, /no recomienda|does not recommend/, q);
  }
});

test('chat: filtros por tipo de activo y zona', () => {
  const inm = x.responder('ofertas de inmuebles', CTX);
  assert.equal(inm.tema, 'ofertas');
  assert.ok(inm.tarjetas.length > 0 && inm.tarjetas.length <= 5);
  assert.ok(inm.tarjetas.every((t) => t.tipo === 'oferta'));
  const asia = x.responder('plataformas en asia', CTX);
  assert.equal(asia.tema, 'plataformas');
  assert.ok(asia.tarjetas.some((t) => t.slug === 'addx'));
  const es = x.responder('ofertas de oro desde España', CTX);
  assert.equal(es.tema, 'ofertas');
  const avisos = x.responder('¿Cómo activo las notificaciones?', CTX);
  assert.deepEqual(avisos.acciones.map((a) => a.tipo), ['avisos']);
  // «banco» solo no basta para reconocer «Banco Atlántida».
  const banco = x.responder('qué es un banco', { ...CTX, plataformas: [...CTX.plataformas, { slug: 'banco-atlantida', nombre: 'Banco Atlántida' }] });
  assert.notEqual(banco.tema, 'plataforma');
});

test('la web lleva una copia exacta del motor', () => {
  const r = spawnSync(process.execPath, ['rwadar-app/experiencia/copiar-modelo-web.cjs', '--comprobar'], { cwd: RAIZ, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
