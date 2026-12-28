/* El radar de Inicio del prototipo de Víctor (23/12/2026), en Chromium sobre
   el worker local con las fuentes de rwadar-site, de 320 × 568 a 1920 × 1080,
   en castellano y en inglés.
   - Un punto por oferta, dentro del aro, y ningún rótulo encima de un punto
     («ninguna etiqueta sobre puntos»): los grados y el nombre de cada sector.
   - Las categorías, en píldoras debajo del radar, sin tocarlo: nombre corto,
     color y cifra, con diana de 44 px y contraste AA.
   - Tocar una píldora deja sus puntos y atenúa los demás; tocarla otra vez lo
     deshace. Tocar el radar lleva a Ofertas, con esa categoría.
   - Sin cifras (revisión vencida o sin comprobar), solo los nombres.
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
const CORTOS = ['Inmuebles', 'Crédito', 'Tesoro', 'Acciones', 'Materias', 'Infraestructura'];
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
  const nav = document.getElementById('cbAbajo'), limite = nav && nav.getClientRects().length ? nav.getBoundingClientRect().top : innerHeight;
  const puntos = [...svg.querySelectorAll('g.rg circle:not([opacity])')].map(c => [+c.getAttribute('cx'), +c.getAttribute('cy'), +c.getAttribute('r')]);
  const cajas = [...svg.querySelectorAll('text')].map(t => { const b = t.getBBox(); return { t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height, c: contraste(t, true) }; });
  const pisa = (c, [x, y, r]) => { const dx = Math.max(c.x - x, 0, x - c.x - c.w), dy = Math.max(c.y - y, 0, y - c.y - c.h); return Math.hypot(dx, dy) < r - 0.5; };
  return {
    lang: document.documentElement.lang, limite, diametro: svg.querySelector('circle').getBoundingClientRect().width, svg: rect(svg), ley: rect(ley),
    puntos: puntos.length, fueraDelAro: puntos.filter(([x, y, r]) => Math.hypot(x - 220, y - 220) + r > 198).length,
    sectores: cajas.map(c => c.t),
    // Versión 22 (25/12/2026): el anillo dice lo que consta para el país; dentro, disponible; en medio, con requisitos; fuera, el resto.
    anillos: radarInicioPuntos.filter(p => { const o = ofertasCatalogoInicio().find(x => x.slug === p.slug), [a, b] = ANILLOS_RADAR[estadoListaPais(o)], d = Math.hypot(p.x - 220, p.y - 220); return d < a - 0.5 || d > b + 0.5; }).length,
    tapados: cajas.flatMap(c => puntos.filter(q => pisa(c, q)).map(() => c.t)),
    recortados: cajas.filter(c => c.x < 0 || c.y < 0 || c.x + c.w > 440 || c.y + c.h > 440).map(c => c.t),
    animacion: getComputedStyle(document.getElementById('iniRadarCaja'), '::before').animationName,
    pildoras: [...ley.querySelectorAll('li')].map(li => { const b = li.querySelector('button'), n = li.querySelector('b'), q = b.getBoundingClientRect(), d = getComputedStyle(b, '::after');
      return { nombre: b.querySelector('span').textContent, n: n ? n.textContent : null, diana: d.position === 'absolute' ? q.height - parseFloat(d.top) - parseFloat(d.bottom) - 2 : q.height,
        letra: parseFloat(getComputedStyle(b).fontSize), cNombre: contraste(b.querySelector('span')), cN: n ? contraste(n) : null, dentro: q.left >= 0 && q.right <= innerWidth || /auto|scroll/.test(getComputedStyle(ley).overflowX) }; }),
    titulo: rect(document.getElementById('inicioPortadaTit')), cta: rect(portada.querySelector('.x-b')),
    fuera: [...portada.querySelectorAll('*')].filter(n => !n.closest('.solo-lector,svg')).filter(n => { const b = n.getBoundingClientRect(); return b.width > 0 && (b.right > innerWidth + 0.5 || b.left < -0.5); }).length,
    anchoDoc: document.documentElement.scrollWidth, anchoVentana: innerWidth,
    esperado: catsRadarInicio(ofertasCatalogoInicio()).map(c => [c.k, c.lista.length]), ofertas: ofertasCatalogoInicio().length,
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
  const donde = `${idioma} ${ancho}×${alto}`, corto = k => { const n = CORTOS[CATEGORIAS.indexOf(k)]; return idioma === 'en' ? INGLES[n] : n; };
  const nombres = m.esperado.map(([k]) => corto(k)), cuentas = m.esperado.map(([, n]) => n);
  assert.equal(m.lang, idioma);
  assert.ok(m.ofertas > 40 && m.puntos === m.ofertas && cuentas.reduce((a, b) => a + b, 0) === m.ofertas, `${donde}: un punto por oferta`);
  assert.equal(m.fueraDelAro, 0, `${donde}: ningún punto fuera del aro`);
  assert.deepEqual(m.tapados, [], `${donde}: ningún rótulo encima de un punto`);
  assert.deepEqual(m.recortados, [], `${donde}: ningún rótulo cortado`);
  assert.equal(m.anillos, 0, `${donde}: cada punto en el anillo de su disponibilidad`);
  assert.deepEqual(m.sectores, nombres.map((n, i) => cifras ? `${n} ${cuentas[i]}` : n), `${donde}: el nombre de cada sector`);
  assert.ok(m.diametro >= 220, `${donde}: el radar se ve grande (${m.diametro.toFixed(0)} px)`);
  assert.deepEqual(m.pildoras.map(f => f.nombre), nombres, `${donde}: las categorías, en su orden`);
  assert.ok(m.pildoras.every(f => f.dentro && f.diana >= 43.5 && f.letra >= 12), `${donde}: píldoras a la vista, con diana de 44 px: ${JSON.stringify(m.pildoras.map(f => [f.dentro, f.diana, f.letra]))}`);
  assert.ok(m.pildoras.every(f => f.cNombre >= 4.5 && (f.cN === null || f.cN >= 4.5)), `${donde}: contraste AA`);
  assert.deepEqual(m.pildoras.map(f => f.n), cuentas.map(n => cifras ? String(n) : null), `${donde}: ${cifras ? 'cifras de ofertas' : 'sin cifras, solo los nombres'}`);
  assert.ok(m.ley.top >= m.svg.bottom - 1, `${donde}: las píldoras no pisan el radar`);
  assert.equal(m.fuera, 0, `${donde}: nada se sale a lo ancho`);
  assert.ok(m.anchoDoc <= m.anchoVentana, `${donde}: sin desplazamiento horizontal (${m.anchoDoc} > ${m.anchoVentana})`);
  assert.ok(m.titulo.top >= 0 && m.cta.bottom <= m.limite, `${donde}: el título y el botón en la primera pantalla (${m.cta.bottom.toFixed(0)} ≤ ${m.limite.toFixed(0)})`);
}

const leer = pagina => pagina.evaluate(`(${LEER})()`);
for (const idioma of ['es', 'en']) {
  test(`en Chromium: radar de Inicio con todas las ofertas y sus píldoras, del móvil al escritorio (${idioma})`, { skip: sinNavegador, timeout: 300000 }, async () => {
    assert.ok(P.every(p => CATEGORIAS.includes(p.cat)), 'cada plataforma tiene una de las seis categorías');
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

test('en Chromium: las píldoras resaltan su categoría, el radar lleva a Ofertas, y sin cifras o quieto se comporta', { skip: sinNavegador, timeout: 180000 }, async () => {
  const local = await arrancarWorkerLocal({ raiz: path.join(RAIZ, 'rwadar-site'), puerto: 0 });
  const navegador = await playwright.chromium.launch();
  try {
    const { contexto, pagina, errores } = await abrir(navegador, 390, 844, 'es');
    await cargar(pagina, local.url + '/');
    await conCifras(pagina, false);
    comprobar(await leer(pagina), { ancho: 390, alto: 844, idioma: 'es', cifras: false });
    await conCifras(pagina, true);
    // Tocar «Tesoro»: sus puntos se quedan y los demás se atenúan.
    const opacidades = () => pagina.evaluate(() => [...document.querySelectorAll('#inicioRadar .rg')].map(g => +getComputedStyle(g).opacity));
    const pildora = pagina.locator('[data-ini-radar-cat="Tesoro y fondos"]');
    const cual = await pagina.evaluate(() => [...document.querySelectorAll('[data-ini-radar-cat]')].findIndex(b => b.dataset.iniRadarCat === 'Tesoro y fondos'));
    await pildora.click();
    await pagina.waitForTimeout(500);
    assert.equal(await pildora.getAttribute('aria-pressed'), 'true');
    const con = await opacidades();
    assert.ok(con[cual] === 1 && con.every((o, i) => i === cual || o < 0.5), JSON.stringify(con));
    await pildora.click();
    await pagina.waitForTimeout(500);
    assert.equal(await pildora.getAttribute('aria-pressed'), 'false');
    assert.ok((await opacidades()).every(o => o === 1));
    // Tocar un punto enseña su oferta debajo, en una fila corta (28/12/2026, vídeo de Víctor) que es un enlace a su ficha, sin botones dentro.
    const punto = await pagina.evaluate(() => { const p = radarInicioPuntos.find(x => x.k === 'Tesoro y fondos' && x.slug !== radarInicioSel), b = document.getElementById('inicioRadar').getBoundingClientRect();
      return { slug: p.slug, x: b.width * p.x / 440, y: b.height * p.y / 440 }; });
    await pagina.click('#inicioRadar', { position: { x: punto.x, y: punto.y } });
    await pagina.waitForFunction(s => document.querySelector('#iniRadarFicha [data-ficha-oferta]')?.dataset.fichaOferta === s, punto.slug, { timeout: 5000 });
    const fila = await pagina.evaluate(() => { const a = document.querySelector('#iniRadarFicha a.x-radar-fila'), b = a.getBoundingClientRect();
      return { href: a.getAttribute('href'), slug: a.dataset.fichaOferta, dentro: document.querySelectorAll('#iniRadarFicha button, #iniRadarFicha a').length,
        alto: b.height, foto: a.querySelector('img').getBoundingClientRect().width, titulo: a.querySelector('b').textContent.length > 0, nombre: a.getAttribute('aria-label') }; });
    assert.equal(fila.href, '/ofertas/' + punto.slug); assert.equal(fila.slug, punto.slug); assert.equal(fila.dentro, 1, 'la fila es el único enlace: nada dentro');
    assert.ok(fila.alto >= 56 && fila.alto <= 140 && fila.foto >= 44 && fila.titulo && /^Ver ficha de /.test(fila.nombre), JSON.stringify(fila));
    assert.deepEqual(errores, [], 'sin errores de página');
    // Y abre la ficha de esa oferta.
    await pagina.click('#iniRadarFicha a.x-radar-fila');
    await pagina.waitForURL(u => u.pathname === '/ofertas/' + punto.slug, { timeout: 10000 });
    await contexto.close();
    // Con «reducir movimiento», nada gira.
    const quieta = await abrir(navegador, 390, 844, 'es');
    await quieta.pagina.emulateMedia({ reducedMotion: 'reduce' });
    await cargar(quieta.pagina, local.url + '/');
    assert.equal((await leer(quieta.pagina)).animacion, 'none');
    await quieta.contexto.close();
  } finally { await navegador.close(); await local.cerrar(); }
});
