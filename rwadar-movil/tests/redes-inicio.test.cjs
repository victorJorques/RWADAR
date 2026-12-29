'use strict';

/* «Sigue el radar cada día» (23/12/2026): la app lleva la misma franja que la web (#iniRedes), con los mismos enlaces y textos.
   Desde el 28/12/2026 también Instagram (@rwadares, la dirección la dio Víctor) y su Reel, solo en Inicio. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const RAIZ = path.resolve(__dirname, '..');
const leer = (...r) => fs.readFileSync(path.join(...r), 'utf8');
const componente = leer(RAIZ, 'componentes', 'RedesInicio.js');
const inicio = leer(RAIZ, 'componentes', 'Inicio.js');
const web = leer(RAIZ, '..', 'rwadar-site', 'index.html');
const en = require('../lib/idioma-en');
const dic = en.default || en.EN || en;

const cadena = (clave) => {
  const m = componente.match(new RegExp(`${clave}: '([^']+)'`));
  assert.ok(m, `falta ${clave}`);
  return m[1];
};
const bloqueWeb = web.slice(web.indexOf('id="iniRedes"'), web.indexOf('</section>', web.indexOf('id="iniRedes"')));

const TEXTOS = ['Sigue el radar cada día', 'Novedades, nuevas ofertas y avisos de disponibilidad en tu país, también en redes.'];

const pie = web.slice(web.indexOf('<!--pie:ini-->'), web.indexOf('<!--pie:fin-->'));

test('los enlaces y los textos son los de la franja de la web, y no hay ninguna red que no exista', () => {
  assert.ok(bloqueWeb.length > 100, 'la web no tiene la franja #iniRedes');
  for (const clave of ['linkedin', 'x', 'instagram', 'reel']) assert.ok(bloqueWeb.includes(`href="${cadena(clave)}"`), clave);
  for (const t of TEXTOS) { assert.ok(bloqueWeb.includes(t), t); assert.ok(componente.includes(t), t); }
  assert.equal((bloqueWeb.match(/class="x-red"/g) || []).length, 2);
  assert.equal((bloqueWeb.match(/class="x-red ig-perfil"/g) || []).length, 1);
  assert.doesNotMatch(componente + bloqueWeb, /youtube\.com|t\.me\/|tiktok\.com|facebook\.com/i);
  // Las únicas direcciones de Instagram son el perfil y el Reel; el pie sigue con X y LinkedIn.
  for (const u of (componente + bloqueWeb).match(/https:\/\/www\.instagram\.com\/[^"' ]*/g)) assert.ok([cadena('instagram'), cadena('reel')].includes(u), u);
  assert.ok(pie.length > 100); assert.doesNotMatch(pie, /instagram\.com/);
});

test('va tras el radar y antes de las noticias, como en la web (28/12/2026), y abre los enlaces con onAbrirEnlace', () => {
  const i = inicio.indexOf('<RedesInicio onAbrirEnlace={onAbrirEnlace} />');
  const radar = inicio.indexOf('<RadarOfertas ofertas'), nt = inicio.indexOf('<NoticiasSector modo="compacta"');
  assert.ok(radar > 0 && i > radar && nt > i, 'tras el radar y antes de las noticias');
  assert.match(componente, /onAbrirEnlace\?\.\(url\)/);
  for (const clave of ['linkedin', 'x', 'instagram', 'reel']) assert.match(cadena(clave), /^https:\/\//);
  // El Reel abre Instagram con el mismo camino que los demás enlaces; el botón de Instagram, el perfil.
  assert.match(componente, /testID="redes-reel"[\s\S]{0,220}onAbrirEnlace\?\.\(REDES\.reel\)/);
  assert.match(componente, /testID="redes-instagram"[\s\S]{0,160}abrir\(REDES\.instagram\)/);
});

test('todos sus textos tienen inglés', () => {
  const fuente = leer(RAIZ, 'lib', 'idioma-en.js');
  for (const t of [...TEXTOS, 'RWAdar en LinkedIn', 'RWAdar en X', 'RWAdar en Instagram', 'Ver Reel en Instagram ↗', 'Ver el nuevo Reel de @rwadares en Instagram',
    'Vídeo de @rwadares. Un toque lo reproduce o lo para; dos toques lo abren en Instagram.']) assert.ok(fuente.includes(JSON.stringify(t)), `sin inglés: ${t}`);
  assert.ok(dic);
});

/* El vídeo dentro de la app (Víctor, 29/12/2026: «que el vídeo de nuestras redes se reproduzca tanto en la app y en la
   web como te lleve al enlace de instagram»). Instagram no deja reproducir sus vídeos fuera: hace falta el archivo,
   publicado en la web de RWAdar. Mientras no exista, la portada abre el Reel en Instagram y no hay reproductor. */
test('el reproductor del Reel solo admite un vídeo publicado por RWAdar y nunca empieza solo', () => {
  const m = componente.match(/export function htmlReel\(video, portada\) \{[\s\S]*?\n\}\n/);
  assert.ok(m, 'falta htmlReel');
  const regla = componente.match(/const esDeRwadar = [^\n]+/)[0];
  const htmlReel = new Function(regla + '\n' + m[0].replace('export function', 'return function'))();
  const portada = 'https://rwadar.pages.dev/assets/inicio/reel-portada-20261228.webp';
  const video = 'https://rwadar.pages.dev/assets/inicio/reel-rwadares-20261228.mp4';
  // Nada de fuera: ni Instagram, ni otra web, ni una dirección que cierre la comilla.
  for (const malo of [null, '', 'https://www.instagram.com/reel/DhfnehvAASD/', 'https://rwadar.pages.dev.ejemplo.com/assets/inicio/a.mp4',
    'http://rwadar.pages.dev/assets/inicio/a.mp4', video + '"><script>', 'https://rwadar.pages.dev/assets/inicio/../a.mp4']) {
    assert.equal(htmlReel(malo, portada), '', String(malo));
    assert.equal(htmlReel(video, malo), '', String(malo));
  }
  const html = htmlReel(video, portada);
  assert.ok(html.includes('src="' + video + '"') && html.includes('poster="' + portada + '"'));
  assert.ok(html.includes('playsinline') && !/autoplay/i.test(html) && !/<video[^>]*controls/.test(html), 'en la página, sin empezar solo');
  // Un toque reproduce o para; dos seguidos avisan a la app, que abre Instagram.
  assert.ok(html.includes('rwadar:reel-instagram') && html.includes('rwadar:reel-fallo') && html.includes('v.pause()') && html.includes('v.play()'));
  assert.equal((html.match(/https?:\/\/[^"')\s]+/g) || []).filter(u => !u.startsWith('https://rwadar.pages.dev/')).length, 0, 'ninguna dirección ajena');
  assert.match(componente, /m === 'rwadar:reel-instagram'\) \{ tacto\.abrir\(\); onAbrirEnlace\?\.\(REDES\.reel\); \}/);
  assert.match(componente, /testID="redes-reel-instagram"[\s\S]{0,120}onAbrirEnlace\?\.\(REDES\.reel\)/);
  // La WebView, cerrada como la del mapa: sin cookies, sin almacenamiento, sin archivos y sin salir de RWAdar.
  const web = componente.slice(componente.indexOf('<WebView source={{ html'), componente.indexOf('accessibilityLabel="Vídeo de @rwadares'));
  for (const p of ['incognito', 'domStorageEnabled={false}', 'thirdPartyCookiesEnabled={false}', 'sharedCookiesEnabled={false}', 'allowFileAccess={false}',
    'geolocationEnabled={false}', 'setSupportMultipleWindows={false}', 'mediaPlaybackRequiresUserAction', 'allowsInlineMediaPlayback', 'onShouldStartLoadWithRequest'])
    assert.ok(web.includes(p), p);
});

test('sin el archivo del vídeo, la portada abre el Reel en Instagram; con él, sale el reproductor', () => {
  const valor = componente.match(/reelVideo: ([^,\n]+),/)[1];
  assert.ok(valor === 'null' || /^'https:\/\/rwadar\.pages\.dev\/assets\/inicio\/[a-z0-9-]+\.mp4'$/.test(valor), valor);
  assert.match(componente, /const conVideo = Boolean\(REDES\.reelVideo\) && !videoFallido/);
  assert.match(componente, /\{conVideo \? <ReelVideo onAbrirEnlace=\{onAbrirEnlace\} alFallar=\{\(\) => setVideoFallido\(true\)\} \/> : \(\s+<Pressable testID="redes-reel"/);
  // Si está puesto en la app, tiene que estar publicado en la web: el mismo archivo que REEL.video de rwadar-cabecera.js.
  if (valor !== 'null') {
    const nombre = valor.slice(1, -1).split('/').pop();
    assert.ok(fs.existsSync(path.join(RAIZ, '..', 'rwadar-site', 'assets', 'inicio', nombre)), 'el vídeo no está en la web: ' + nombre);
  }
});
