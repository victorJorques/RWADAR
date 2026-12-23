/* El radar de Inicio (23/12/2026, plan «Escalón 2» de Víctor: «radar detallado
   e instrumentado, con muchos puntos», «ninguna etiqueta sobre puntos»), en
   Chromium sobre el worker local con las fuentes de rwadar-site, de 320 × 568 a
   1920 × 1080, en castellano y en inglés.
   - Un punto por plataforma, dentro del aro y sin pisarse; el único texto del
     dibujo son los grados, por fuera del aro.
   - Las seis categorías, en píldoras debajo (o al lado) del radar, sin tocarlo:
     nombre corto, color y cifra, con diana de 44 px y contraste AA.
   - Tocar una píldora deja sus puntos y atenúa los demás, y ofrece ir a esas
     plataformas; tocarla otra vez lo deshace. Tocar el radar lleva a Plataformas.
   - Sin cifras (revisión vencida o sin comprobar), solo los nombres; una
     categoría sin plataformas se queda con su «0» atenuado.
   - En el móvil, el título y «Explorar ofertas…» quedan en la primera pantalla,
     por encima de la barra de abajo. Nada se sale a lo ancho.
   - Con «reducir movimiento», el barrido no se mueve.
   En local (127.0.0.1, modo local seguro) la web no consulta Supabase y el
   catálogo sale «sin comprobar», sin cifras. Como en la web publicada, donde
   se comprueba, la prueba lo marca comprobado (CATALOGO_SIN_COMPROBAR = false)
   y vuelve a pintar Inicio, con el reloj en el día de la revisión. Sin red.
   Con RWADAR_CAPTURAS=<carpeta> guarda además las capturas (a 2×). */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { arrancarWorkerLocal } from './probar-worker-local.mjs';

const require = createRequire(import.meta.url);
const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const CAPTURAS = process.env.RWADAR_CAPTURAS || '';
const INGLES = require(path.join(RAIZ, 'rwadar-site', 'assets', 'idioma-en-20261022.js'));

/* El catálogo que publica la web: cuántas plataformas hay de cada tipo y el día de la revisión. */
const { P, EMI } = (() => {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'rwadar-site/assets/catalogo-publico-20261022.js'), 'utf8') + ';globalThis.__P=P;globalThis.__EMI=EMI;', ctx);
  return JSON.parse(JSON.stringify({ P: ctx.__P, EMI: ctx.__EMI }));
})();
const CATEGORIAS = ['Inmobiliario', 'Crédito privado', 'Tesoro y fondos', 'Acciones y capital privado', 'Materias primas', 'Infraestructura'];
const CORTOS = ['Inmobiliario', 'Crédito', 'Tesoro', 'Acciones', 'Materias primas', 'Infraestructura'];
const CUENTAS = CATEGORIAS.map(c => P.filter(p => p.cat === c).length);
// El reloj, el día de la última revisión: la del lote o la de la oferta comprobada más tarde, si es posterior (entrega
// documental del 07/12/2026: con el reloj antes de la fecha de una ficha, la web bloquea el catálogo incrustado).
const RELOJ = new Date([P[0].verificado_lote_el, ...EMI.map(o => o.verificadaEl)].filter(Boolean).sort().at(-1) + 'T12:00:00Z');
const MOVIL = [[320, 568], [320, 720], [360, 640], [360, 780], [360, 800], [375, 667], [390, 664], [390, 844], [412, 915], [430, 932]];
const ESCRITORIO = [[768, 1024], [820, 1180], [1024, 768], [1366, 900], [1920, 1080], [1000, 650]];

function cargarPlaywright() {
  for (const intento of [() => require('playwright'),
    () => createRequire(path.join(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(), 'x.js'))('playwright')]) {
    try { return intento(); } catch { /* siguiente */ }
  }
  return null;
}
const playwright = cargarPlaywright();
const sinNavegador = playwright ? false : 'Playwright no está instalado (en CI no lo está): se omite la prueba en Chromium';

/* Contraste WCAG entre el color del texto (o el relleno, en un texto SVG) y el primer fondo opaco de debajo. */
const CONTRASTE = `(n, relleno = false) => {
  const rgb = (c) => (c.match(/[\\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const color = rgb(relleno ? getComputedStyle(n).fill : getComputedStyle(n).color);
  let fondo = null;
  for (let x = n; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] === 1)) { fondo = c; break; } }
  fondo = fondo || rgb(getComputedStyle(document.body).backgroundColor);
  const [a, b] = [lum(color), lum(fondo)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}`;

/* Lo que se mide en cada tamaño. */
const LEER = `() => {
  const contraste = ${CONTRASTE}, rect = n => { const b = n.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; };
  const svg = document.getElementById('inicioRadar'), ley = document.getElementById('inicioRadarLista'), portada = document.getElementById('relPortada');
  const nav = document.getElementById('movilNav'), limite = nav && nav.getClientRects().length ? nav.getBoundingClientRect().top : innerHeight;
  const aro = svg.querySelector('circle.radar-borde').getBoundingClientRect();
  const puntos = [...svg.querySelectorAll('circle.ir-p:not(.ir-eco)')].map(c => [+c.getAttribute('cx'), +c.getAttribute('cy'), +c.getAttribute('r')]);
  let hueco = Infinity;
  for (let i = 0; i < puntos.length; i++) for (let j = i + 1; j < puntos.length; j++) hueco = Math.min(hueco, Math.hypot(puntos[i][0] - puntos[j][0], puntos[i][1] - puntos[j][1]) - puntos[i][2] - puntos[j][2]);
  return {
    lang: document.documentElement.lang, limite, diametro: aro.width, svg: rect(svg), ley: rect(ley),
    puntos: puntos.length, hueco, fueraDelAro: puntos.filter(([x, y, r]) => Math.hypot(x - 200, y - 200) + r > 140).length,
    textos: [...svg.querySelectorAll('text')].map(t => ({ t: t.textContent, d: Math.hypot(+t.getAttribute('x') - 200, +t.getAttribute('y') - 200) })),
    animacion: getComputedStyle(svg.querySelector('g')).animationName,
    pildoras: [...ley.querySelectorAll('li')].map(li => { const b = li.querySelector('button'), n = li.querySelector('.ir-ley-n'), q = b.getBoundingClientRect(), d = getComputedStyle(b, '::before');
      return { nombre: li.querySelector('.ir-ley-nombre').textContent, n: n ? n.textContent : null, lector: li.querySelector('.solo-lector')?.textContent ?? null,
        oculto: n ? n.getAttribute('aria-hidden') : null, diana: q.height - parseFloat(d.top) - parseFloat(d.bottom) - 2, letra: parseFloat(getComputedStyle(li.querySelector('.ir-ley-nombre')).fontSize),
        cNombre: contraste(li.querySelector('.ir-ley-nombre')), cN: n ? contraste(n) : null, dentro: q.left >= 0 && q.right <= innerWidth }; }),
    titulo: rect(document.getElementById('inicioPortadaTit')), cta: rect(portada.querySelector('.rel-cta')), margen: portada.getBoundingClientRect().left,
    fuera: [...portada.querySelectorAll('*')].filter(n => !n.closest('.solo-lector,svg')).filter(n => { const b = n.getBoundingClientRect(); return b.width > 0 && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length,
    anchoDoc: document.documentElement.scrollWidth, anchoVentana: innerWidth,
  };
}`;

async function abrir(navegador, ancho, alto, idioma) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: CAPTURAS ? 2 : 1 });
  // Sin la ventana de novedades encima (ya vista) y en el idioma pedido.
  await contexto.addInitScript(i => { try { localStorage.setItem('rwadar.novedades.vista', '2026-11-12'); localStorage.setItem('rwadar.idioma', i); } catch {} }, idioma);
  const pagina = await contexto.newPage();
  await pagina.clock.setFixedTime(RELOJ);
  const errores = [];
  pagina.on('pageerror', e => errores.push(e.message));
  // En local no hay fotos de las noticias (404) ni sesión (401): solo cuentan los errores de la página.
  pagina.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errores.push(m.text()); });
  return { contexto, pagina, errores };
}
/* Con o sin cifras, como cuando Supabase confirma el catálogo o no. */
async function conCifras(pagina, si = true) {
  await pagina.evaluate(s => { CATALOGO_SIN_COMPROBAR = !s; huellaInicio = ''; pintarInicio(); }, si);
  await pagina.waitForTimeout(150);
}
/* Carga Inicio y espera a que acabe la carga del catálogo local (en
   127.0.0.1 la web va en modo local seguro: sin escaparate local marca
   body.modo-local-seguro): así no vuelve a pintar encima de lo que fija la prueba. */
async function cargar(pagina, url) {
  await pagina.goto(url, { waitUntil: 'load' });
  await pagina.waitForFunction(() => document.body.classList.contains('modo-local-seguro'), null, { timeout: 15000 });
  await pagina.waitForSelector('#inicioRadarLista li', { state: 'attached', timeout: 20000 });
  await pagina.waitForTimeout(200);
  await conCifras(pagina, true);
}
function comprobar(m, { ancho, alto, idioma, cifras = true }) {
  const donde = `${idioma} ${ancho}×${alto}`, nombres = idioma === 'en' ? CORTOS.map(n => INGLES[n]) : CORTOS;
  assert.equal(m.lang, idioma);
  assert.equal(m.puntos, P.length, `${donde}: un punto por plataforma`);
  assert.equal(m.fueraDelAro, 0, `${donde}: ningún punto fuera del aro`);
  assert.ok(m.hueco > 0, `${donde}: los puntos no se pisan (${m.hueco.toFixed(2)})`);
  assert.ok(m.textos.length === 12 && m.textos.every(x => /^\d+$/.test(x.t) && x.d > 148), `${donde}: solo los grados, por fuera del aro`);
  assert.ok(m.diametro >= 220, `${donde}: el radar se ve grande (${m.diametro.toFixed(0)} px)`);
  assert.deepEqual(m.pildoras.map(f => f.nombre), nombres, `${donde}: las seis categorías, en su orden`);
  assert.ok(m.pildoras.every(f => f.dentro && f.diana >= 44 && f.letra >= 12), `${donde}: píldoras a la vista, con diana de 44 px: ${JSON.stringify(m.pildoras.map(f => [f.dentro, f.diana, f.letra]))}`);
  assert.ok(m.pildoras.every(f => f.cNombre >= 4.5 && (f.cN === null || f.cN >= 4.5)), `${donde}: contraste AA`);
  if (cifras) {
    assert.deepEqual(m.pildoras.map(f => f.n), CUENTAS.map(String), `${donde}: cifras de plataformas`);
    assert.ok(m.pildoras.every(f => f.oculto === 'true'), `${donde}: la cifra a la vista va oculta al lector`);
    assert.deepEqual(m.pildoras.map(f => f.lector), CUENTAS.map(n => idioma === 'en' ? `${n} platform${n === 1 ? '' : 's'}` : `${n} plataforma${n === 1 ? '' : 's'}`), `${donde}: el lector oye la cifra con su unidad`);
  } else assert.ok(m.pildoras.every(f => f.n === null && f.lector === null), `${donde}: sin cifras, solo los nombres`);
  const solapan = m.ley.left < m.svg.right && m.ley.right > m.svg.left && m.ley.top < m.svg.bottom && m.ley.bottom > m.svg.top;
  assert.ok(!solapan, `${donde}: las píldoras no pisan el radar`);
  assert.equal(m.fuera, 0, `${donde}: nada se sale a lo ancho`);
  assert.ok(m.anchoDoc <= m.anchoVentana, `${donde}: sin desplazamiento horizontal (${m.anchoDoc} > ${m.anchoVentana})`);
  assert.ok(m.titulo.top >= 0 && m.cta.bottom <= m.limite, `${donde}: el título y el botón en la primera pantalla (${m.cta.bottom.toFixed(0)} ≤ ${m.limite.toFixed(0)})`);
}

const leer = pagina => pagina.evaluate(`(${LEER})()`);
for (const idioma of ['es', 'en']) {
  test(`en Chromium: radar de Inicio con todas las plataformas y sus píldoras, del móvil al escritorio (${idioma})`, { skip: sinNavegador, timeout: 300000 }, async () => {
    assert.equal(CUENTAS.reduce((a, b) => a + b, 0), P.length, 'cada plataforma tiene una de las seis categorías');
    if (CAPTURAS) fs.mkdirSync(CAPTURAS, { recursive: true });
    const local = await arrancarWorkerLocal({ raiz: path.join(RAIZ, 'rwadar-site'), puerto: 0 });
    const navegador = await playwright.chromium.launch();
    try {
      await Promise.all([MOVIL, ESCRITORIO].map(async tamanos => {
        for (const [ancho, alto] of tamanos) {
          const { contexto, pagina, errores } = await abrir(navegador, ancho, alto, idioma);
          await cargar(pagina, local.url + '/');
          comprobar(await leer(pagina), { ancho, alto, idioma });
          if (CAPTURAS) await pagina.locator('#relPortada').screenshot({ path: path.join(CAPTURAS, `radar-${idioma}-${ancho}x${alto}.png`) });
          assert.deepEqual(errores, [], `${idioma} ${ancho}×${alto}: sin errores de página`);
          await contexto.close();
        }
      }));
    } finally { await navegador.close(); await local.cerrar(); }
  });
}

test('en Chromium: las píldoras resaltan su categoría, el radar lleva a Plataformas, y sin cifras, con un 0 o quieto se comporta', { skip: sinNavegador, timeout: 180000 }, async () => {
  const local = await arrancarWorkerLocal({ raiz: path.join(RAIZ, 'rwadar-site'), puerto: 0 });
  const navegador = await playwright.chromium.launch();
  try {
    const { contexto, pagina, errores } = await abrir(navegador, 390, 844, 'es');
    await cargar(pagina, local.url + '/');
    await conCifras(pagina, false);
    comprobar(await leer(pagina), { ancho: 390, alto: 844, idioma: 'es', cifras: false });
    await conCifras(pagina, true);
    // Tocar «Tesoro»: sus puntos se quedan y los demás se atenúan; y un enlace a esas plataformas.
    const opacidades = () => pagina.evaluate(() => [0, 1, 2, 3, 4, 5].map(c => +getComputedStyle(document.querySelector('#inicioRadar circle.ir-c' + c + ':not(.ir-eco)')).opacity));
    const pildora = pagina.locator('[data-ini-radar-cat="Tesoro y fondos"]');
    await pildora.click();
    await pagina.waitForTimeout(400);
    assert.equal(await pildora.getAttribute('aria-pressed'), 'true');
    const con = await opacidades();
    assert.ok(con[2] === 1 && con.every((o, i) => i === 2 || o < 0.5), JSON.stringify(con));
    assert.match(await pagina.locator('#inicioRadarLee').textContent(), /Ver las plataformas de/);
    await pildora.click();
    await pagina.waitForTimeout(400);
    assert.equal(await pildora.getAttribute('aria-pressed'), 'false');
    assert.deepEqual(await opacidades(), [1, 1, 1, 1, 1, 1]);
    // El enlace abre Plataformas con esa categoría; tocar el radar, también Plataformas.
    await pildora.click();
    await pagina.click('[data-ini-radar-ver]');
    await pagina.waitForFunction(() => document.body.dataset.movilPestana === 'buscar', null, { timeout: 5000 });
    assert.equal(await pagina.evaluate(() => document.body.dataset.movilBuscar), 'plataformas');
    await pagina.click('#movilTabInicio');
    await pagina.waitForFunction(() => document.body.dataset.movilPestana === 'inicio', null, { timeout: 5000 });
    await pagina.click('#inicioRadar');
    await pagina.waitForFunction(() => document.body.dataset.movilPestana === 'buscar', null, { timeout: 5000 });
    await pagina.click('#movilTabInicio');
    await pagina.waitForFunction(() => document.body.dataset.movilPestana === 'inicio', null, { timeout: 5000 });
    // Una categoría sin plataformas: su píldora se queda, con «0» atenuado y legible.
    await pagina.evaluate(() => { P.splice(0, P.length, ...P.filter(p => p.cat !== 'Materias primas')); huellaInicio = ''; pintarInicio(); });
    const cero = await pagina.evaluate(`(() => { const li = [...document.querySelectorAll('#inicioRadarLista li')], n = li[4].querySelector('.ir-ley-n');
      return { filas: li.length, cero: li[4].classList.contains('ir-ley-cero'), n: n.textContent, atenuado: getComputedStyle(n).color !== getComputedStyle(li[0].querySelector('.ir-ley-n')).color, contraste: (${CONTRASTE})(n) }; })()`);
    assert.deepEqual([cero.filas, cero.cero, cero.n, cero.atenuado], [6, true, '0', true]);
    assert.ok(cero.contraste >= 4.5, `el 0 se lee (contraste ${cero.contraste.toFixed(2)})`);
    assert.deepEqual(errores, [], 'sin errores de página');
    await contexto.close();
    // Con «reducir movimiento», nada gira.
    const quieta = await abrir(navegador, 390, 844, 'es');
    await quieta.pagina.emulateMedia({ reducedMotion: 'reduce' });
    await cargar(quieta.pagina, local.url + '/');
    assert.equal((await leer(quieta.pagina)).animacion, 'none');
    assert.equal(await quieta.pagina.locator('#inicioRadar .ir-eco').count(), 0);
    await quieta.contexto.close();
  } finally { await navegador.close(); await local.cerrar(); }
});
