'use strict';

/* Perfil como el boceto de Víctor del 28/12/2026 (componentes/Perfil.js): la
   tarjeta verde con el radar y las tres cifras en una fila, y «Preferencias»
   con sus cinco filas. Aquí se pinta el componente de verdad, con React y
   React Native de mentira. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');
const jsx = require('@babel/plugin-transform-react-jsx');
const idioma = require('../lib/idioma');

const RAIZ = path.resolve(__dirname, '..');
const leer = (...ruta) => fs.readFileSync(path.join(RAIZ, ...ruta), 'utf8');

const crear = (type, props, ...children) => ({ type, props: props || {}, children });
const estado = { ancho: 390, idioma: 'es', error: false, elegidos: [], pais: { codigo: 'ES', nombre: 'España', origen: 'elegido', solo: false, version: 0 },
  abiertos: 0, toques: [] };
const estados = { a: 'disponible', b: 'con_requisitos', c: 'disponible', d: 'no_disponible', r: 'disponible' };

function cargar() {
  const codigo = babel.transformSync(leer('componentes', 'Perfil.js'), { filename: 'Perfil.js', babelrc: false, configFile: false, plugins: [commonjs, jsx] }).code;
  const salida = { exports: {} };
  const comodin = new Proxy({}, { get: (_, k) => (k === '__esModule' ? true : k === 'default' ? 'Comodin' : String(k)) });
  const base = {
    react: { __esModule: true, default: { createElement: crear, Fragment: 'Fragment' } },
    'react-native': { StyleSheet: { create: (s) => s, absoluteFill: { position: 'absolute' } }, useWindowDimensions: () => ({ width: estado.ancho }) },
    'react-native-svg': { __esModule: true, default: 'Svg', Defs: 'Defs', LinearGradient: 'LinearGradient', Rect: 'Rect', Stop: 'Stop' },
    './Idioma': { Pressable: 'Pressable', Text: 'Text', View: 'View',
      useElegirIdioma: () => ({ actual: estado.idioma, error: estado.error, elegir: (v) => estado.elegidos.push(v) }) },
    './Marca': { __esModule: true, default: 'Marca' },
    './Navegacion': { Icono: 'Icono' },
    // El selector de país de la app: pinta el botón que se le pasa y le da cómo abrir la lista.
    './Pais': { usePais: () => estado.pais, SelectorPais: ({ pais, boton }) => crear('SelectorPais', { pais }, boton(() => { estado.abiertos++; })) },
    './TarjetaOferta': { estadoOfertaPais: (o) => estados[o.slug] },
    '../lib/tema': { C: new Proxy({}, { get: (_, k) => `C.${String(k)}` }), F: new Proxy({}, { get: (_, k) => `F.${String(k)}` }), R: { m: 14, l: 22, xl: 28, p: 999 },
      pulsado: (v) => ({ pulsado: v }) },
    '../lib/tacto': { tacto: { abrir: () => estado.toques.push('abrir'), eleccion: () => estado.toques.push('eleccion') } },
  };
  new Function('module', 'exports', 'require', codigo)(salida, salida.exports, (d) => base[d] || comodin);
  return salida.exports;
}
const perfil = cargar();

/* Abre los componentes que son funciones y los fragmentos, hasta dejar solo elementos nativos. */
function pintar(n) {
  if (Array.isArray(n)) return n.flatMap((x) => { const r = pintar(x); return Array.isArray(r) ? r : [r]; });
  if (!n || typeof n !== 'object') return n;
  if (typeof n.type === 'function') {
    const hijos = n.children.length <= 1 ? n.children[0] : n.children;
    return pintar(n.type({ ...n.props, ...(hijos === undefined ? {} : { children: hijos }) }));
  }
  if (n.type === 'Fragment') return pintar(n.children);
  return { ...n, children: pintar(n.children) };
}
const nodos = (n) => (Array.isArray(n) ? n.flatMap(nodos) : n && typeof n === 'object' ? [n, ...nodos(n.children || [])] : []);
const texto = (n) => (Array.isArray(n) ? n.map(texto).join('') : n && typeof n === 'object' ? texto(n.children || []) : typeof n === 'string' || typeof n === 'number' ? String(n) : '');
const estilo = (n, presion = { pressed: false }) => Object.assign({}, ...[typeof n.props.style === 'function' ? n.props.style(presion) : n.props.style].flat(Infinity).filter(Boolean));
const porId = (arbol, id) => nodos(arbol).find((n) => n.props.testID === id);

const catalogo = [{ slug: 'a', coleccion: 'principales' }, { slug: 'b', coleccion: 'principales' }, { slug: 'c', coleccion: 'principales' },
  { slug: 'd', coleccion: 'principales' }, { slug: 'r', coleccion: 'secundario' }];

test('las cifras de la tarjeta son las de verdad: principales disponibles en tu país, ofertas guardadas y plataformas', () => {
  // Como la web (pfDisponibles): solo las principales «disponibles»; la reventa disponible no cuenta.
  assert.deepEqual(perfil.cifrasPerfil({ ofertas: catalogo, guardadas: 3, plataformas: 1 }),
    [['2', 'para tu país'], ['3', 'ofertas guardadas'], ['1', 'plataformas']]);
  // Con el catálogo caducado o sin catálogo no se da nada por disponible: una raya.
  assert.equal(perfil.cifrasPerfil({ ofertas: catalogo, catalogoCaducado: true })[0][0], '–');
  assert.equal(perfil.cifrasPerfil({ ofertas: [] })[0][0], '–');
  assert.deepEqual(perfil.cifrasPerfil().map(([n]) => n), ['–', '0', '0']);
  // Nunca la cifra de ejemplo del boceto.
  assert.doesNotMatch(leer('componentes', 'Perfil.js'), /\b16\b[^\n]*para tu país|>16</);
});

test('la tarjeta: sobrelínea, «Perfil» de título, el nombre como dato, la frase, el radar de la marca y las tres cifras en una fila', () => {
  estado.ancho = 390;
  const arbol = pintar(crear(perfil.CabeceraPerfil, { sobrelinea: 'Tu cuenta', nombre: 'Ana', frase: 'Tus guardados se quedan en este dispositivo.',
    ofertas: catalogo, guardadas: 3, plataformas: 1 }));
  assert.equal(arbol.props.testID, 'perfil-cabecera');
  const textos = nodos(arbol).filter((n) => n.type === 'Text');
  assert.equal(texto(textos[0]), 'Tu cuenta');
  assert.equal(estilo(textos[0]).textTransform, 'uppercase'); assert.equal(estilo(textos[0]).color, 'C.senal');
  const titulo = textos.find((n) => n.props.accessibilityRole === 'header');
  assert.equal(texto(titulo), 'Perfil'); assert.ok(estilo(titulo).fontSize >= 32, 'en grande');
  // El nombre es un dato de la persona: no se traduce.
  const nombre = textos.find((n) => /^Ana/.test(texto(n)) && n.props.noTraducir);
  assert.ok(nombre, 'el nombre va con noTraducir');
  assert.match(texto(arbol), /Ana · Tus guardados se quedan en este dispositivo\./);
  assert.doesNotMatch(texto(arbol), /navegador|Modo visitante|MODO VISITANTE/);
  // El emblema del radar, arriba a la derecha, fuera de la lectura de pantalla.
  const cab = arbol.children.find((n) => estilo(n).flexDirection === 'row' && nodos(n).some((h) => h.type === 'Marca'));
  const marca = nodos(cab).find((n) => n.type === 'Marca');
  assert.equal(marca.props.tamano, 88);
  assert.equal(nodos(cab.children[cab.children.length - 1]).includes(marca), true, 'a la derecha del texto');
  // Las tres cifras: una fila, tras una línea fina, con divisores verticales y sin cajitas.
  const fila = porId(arbol, 'perfil-cifras');
  assert.equal(estilo(fila).flexDirection, 'row'); assert.equal(estilo(fila).borderTopWidth, 1);
  assert.equal(estilo(fila).flexWrap, undefined, 'no se parte en dos filas');
  assert.equal(fila.children.length, 3);
  assert.deepEqual(fila.children.map((c) => texto(c.children[0])), ['2', '3', '1']);
  assert.deepEqual(fila.children.map((c) => texto(c.children[1])), ['para tu país', 'ofertas guardadas', 'plataformas']);
  fila.children.forEach((c, i) => {
    const st = estilo(c);
    assert.equal(st.flex, 1); assert.equal(st.minWidth, 0);
    // El divisor es el borde izquierdo: las tres lo llevan (así miden lo mismo) y el de la primera no se ve.
    assert.equal(st.borderLeftWidth, 1); assert.equal(st.borderLeftColor, i ? 'rgba(255,255,255,0.14)' : 'transparent');
    assert.equal(st.backgroundColor, undefined, 'sin cajita'); assert.equal(st.borderRadius, undefined);
    assert.equal(c.props.accessible, true, 'la cifra y su rótulo se leen juntos');
    assert.equal(estilo(c.children[0]).color, 'C.senal', 'el número, en verde'); assert.equal(c.children[0].props.noTraducir, true);
  });
  // Sin nombre (sin sesión) solo va la frase; en pantallas estrechas el radar encoge para no apretar el título.
  estado.ancho = 320;
  const estrecha = pintar(crear(perfil.CabeceraPerfil, { sobrelinea: 'Tu perfil', frase: 'Lo que guardas se sincroniza con esta instalación.' }));
  assert.equal(nodos(estrecha).find((n) => n.type === 'Marca').props.tamano, 68);
  assert.equal(nodos(estrecha).some((n) => n.type === 'Text' && n.props.noTraducir && /·/.test(texto(n))), false);
  assert.deepEqual(porId(estrecha, 'perfil-cifras').children.map((c) => texto(c.children[0])), ['–', '0', '0']);
  estado.ancho = 390;
});

test('«Preferencias»: cinco filas en su tarjeta, cada una con su icono verde, su título, su línea pequeña y su valor', () => {
  estado.idioma = 'es'; estado.error = false;
  const arbol = pintar(crear(perfil.PreferenciasPerfil, { totalGuardados: 3, textoAlertas: 'Elige qué avisos recibes', onAlertas() {}, onGuardados() {} }));
  const [titulo, lista] = arbol.children;
  assert.equal(texto(titulo), 'Preferencias'); assert.equal(titulo.props.accessibilityRole, 'header');
  assert.equal(estilo(lista).borderWidth, 1); assert.equal(estilo(lista).overflow, 'hidden');
  const ids = ['perfil-pais', 'perfil-idioma', 'perfil-moneda', 'perfil-alertas', 'perfil-guardados'];
  const filas = ids.map((id) => porId(arbol, id));
  assert.ok(filas.every(Boolean));
  assert.deepEqual(nodos(lista).filter((n) => ids.includes(n.props.testID)).map((n) => n.props.testID), ids, 'en el orden del boceto');
  const datos = filas.map((f) => {
    const ts = nodos(f).filter((n) => n.type === 'Text').map(texto);
    return [nodos(f).find((n) => n.type === 'Icono').props.nombre, ts[0], ts[1]];
  });
  assert.deepEqual(datos, [
    ['lugar', 'País de residencia', 'Filtra las ofertas por país'],
    ['idioma', 'Idioma', 'Independiente del país'],
    ['euro', 'Moneda', 'Sin conversión'],
    ['campana', 'Alertas', 'Elige qué avisos recibes'],
    ['marcapaginas', 'Guardados', '3 guardados en este dispositivo'],
  ]);
  for (const f of filas) {
    const st = estilo(f);
    assert.ok(st.minHeight >= 44, 'diana de 44 px o más'); assert.equal(st.flexDirection, 'row'); assert.equal(st.alignItems, 'center');
    const icono = nodos(f).find((n) => n.type === 'Icono');
    assert.equal(icono.props.color, 'C.senal', 'el icono, en verde');
    // El texto ocupa lo que sobra y puede encoger: nunca pisa el valor de la derecha.
    const [, cuerpo, fin] = f.children;
    assert.equal(estilo(cuerpo).flex, 1); assert.equal(estilo(cuerpo).minWidth, 0);
    assert.ok(fin, 'a la derecha, su valor o su control');
  }
  // Los valores de la derecha: el país elegido, la moneda (un dato, sin «›») y el total guardado.
  const fin = (f) => f.children[2];
  assert.equal(texto(fin(filas[0])), 'España'); assert.equal(texto(fin(filas[2])), 'La de cada oferta'); assert.equal(texto(fin(filas[4])), '3');
  assert.equal(estilo(fin(filas[0])).maxWidth, '46%', 'un país de nombre largo no se come el título');
  const flecha = (f) => nodos(fin(f)).some((n) => n.type === 'Icono' && n.props.nombre === 'flecha');
  assert.deepEqual(filas.map(flecha), [true, false, false, true, true]);
  // Las que llevan a algún sitio son botones; Moneda es un dato que se lee de una vez.
  assert.deepEqual(filas.map((f) => [f.type, f.props.accessibilityRole]),
    [['Pressable', 'button'], ['View', undefined], ['View', undefined], ['Pressable', 'button'], ['Pressable', 'button']]);
  assert.equal(filas[2].props.accessible, true); assert.equal(filas[1].props.accessible, false, 'el título y ES/EN se leen por separado');
  // Entre fila y fila, una raya fina; encima de la primera, ninguna.
  assert.equal(nodos(lista).filter((n) => n.type === 'View' && estilo(n).height === 1).length, 4);
  // Los textos de la fila «Guardados»: cero, uno y varios.
  assert.equal(perfil.textoGuardados(0), 'Aún no has guardado ninguna oferta');
  assert.equal(perfil.textoGuardados(1), '1 guardado en este dispositivo');
  assert.equal(perfil.textoGuardados(12), '12 guardados en este dispositivo');
  const vacio = pintar(crear(perfil.PreferenciasPerfil, {}));
  assert.equal(nodos(porId(vacio, 'perfil-guardados')).filter((n) => n.type === 'Text').map(texto).join('|'), 'Guardados|Aún no has guardado ninguna oferta|0');
});

test('cada fila hace algo de verdad: el país abre el selector de la app, ES/EN cambia el idioma, Alertas y Guardados llevan a su sitio', () => {
  estado.abiertos = 0; estado.elegidos = []; estado.toques = []; estado.idioma = 'es'; estado.error = false;
  const pasos = [];
  const arbol = pintar(crear(perfil.PreferenciasPerfil, { totalGuardados: 0, onAlertas: () => pasos.push('alertas'), onGuardados: () => pasos.push('guardados') }));
  // País: el mismo SelectorPais de la cabecera (lib/pais-usuario), con el país de la persona.
  const selector = nodos(arbol).find((n) => n.type === 'SelectorPais');
  assert.equal(selector.props.pais, estado.pais);
  assert.ok(nodos(selector).some((n) => n.props.testID === 'perfil-pais'));
  porId(arbol, 'perfil-pais').props.onPress();
  assert.equal(estado.abiertos, 1); assert.deepEqual(estado.toques, ['abrir']);
  porId(arbol, 'perfil-alertas').props.onPress(); porId(arbol, 'perfil-guardados').props.onPress();
  assert.deepEqual(pasos, ['alertas', 'guardados']);
  // Idioma: un grupo de dos opciones, con su nombre entero para el lector de pantalla y dianas de 44 px.
  const grupo = nodos(porId(arbol, 'perfil-idioma')).find((n) => n.props.accessibilityRole === 'radiogroup');
  assert.equal(grupo.props.accessibilityLabel, 'Elige idioma');
  const [es, en] = grupo.children;
  assert.deepEqual([es, en].map((b) => [b.type, b.props.accessibilityRole, b.props.accessibilityLabel, texto(b), b.props.accessibilityState.checked]),
    [['Pressable', 'radio', 'Español', 'ES', true], ['Pressable', 'radio', 'English', 'EN', false]]);
  for (const b of [es, en]) {
    assert.ok(estilo(b).minHeight >= 44 && estilo(b).minWidth >= 44);
    assert.equal(b.props.noTraducir, true, '«Español» y «English» no se traducen');
    assert.equal(b.children[0].props.noTraducir, true);
  }
  assert.equal(estilo(es).backgroundColor, '#173427', 'el elegido, marcado'); assert.equal(estilo(en).backgroundColor, undefined);
  en.props.onPress(); es.props.onPress();
  assert.deepEqual(estado.elegidos, ['en', 'es']);
  // En inglés, el marcado es EN.
  estado.idioma = 'en';
  const ingles = nodos(porId(pintar(crear(perfil.PreferenciasPerfil, {})), 'perfil-idioma')).find((n) => n.props.accessibilityRole === 'radiogroup');
  assert.deepEqual(ingles.children.map((b) => b.props.accessibilityState.checked), [false, true]);
  // Si no se pudo guardar, se dice (el mismo aviso que tenía la fila de idioma de antes).
  estado.error = true;
  const conError = pintar(crear(perfil.PreferenciasPerfil, {}));
  const aviso = nodos(conError).find((n) => n.props.accessibilityRole === 'alert');
  assert.match(texto(aviso), /No se pudo guardar el idioma/);
  estado.error = false; estado.idioma = 'es';
});

test('lo nuevo tiene inglés, sus iconos existen y el idioma comparte el mismo cambio que la pantalla de acceso', () => {
  for (const t of ['Tu cuenta', 'Tu perfil', 'Perfil', 'Tus guardados se quedan en este dispositivo.', 'para tu país', 'ofertas guardadas', 'plataformas',
    'Ver mis inversiones', 'Preferencias', 'País de residencia', 'Filtra las ofertas por país', 'Idioma', 'Independiente del país', 'Elige idioma',
    'Moneda', 'Sin conversión', 'La de cada oferta', 'Alertas', 'Elige qué avisos recibes', 'Los avisos llegarán a la app en una próxima actualización.',
    'Guardados', 'Aún no has guardado ninguna oferta', '1 guardado en este dispositivo', '7 guardados en este dispositivo',
    'Ayuda', 'Cómo funciona RWAdar', 'La explicación animada', 'No se pudo guardar el idioma. Puedes seguir usándolo durante esta sesión.']) {
    assert.notEqual(idioma.traducir(t, 'en'), t, `falta el inglés de «${t}»`);
  }
  const iconos = leer('componentes', 'Navegacion.js');
  for (const nombre of ['lugar', 'idioma', 'euro', 'campana', 'marcapaginas', 'flecha']) assert.match(iconos, new RegExp(`nombre === '${nombre}' \\?`), nombre);
  const fuente = leer('componentes', 'Idioma.js');
  assert.match(fuente, /export function useElegirIdioma\(\)/);
  assert.match(fuente, /export function SelectorIdioma\(\)\{\s+const \{actual,error,elegir\}=useElegirIdioma\(\);/);
  assert.match(fuente, /await idioma\.cambiarIdioma\(valor\)/);
  // Sale por OTA: nada que exija compilar otra vez la app.
  const importa = [...leer('componentes', 'Perfil.js').matchAll(/from '([^']+)'/g)].map((m) => m[1]).filter((m) => !m.startsWith('.'));
  assert.deepEqual(importa.sort(), ['react', 'react-native', 'react-native-svg']);
});

test('App: Perfil recibe el catálogo y su vigencia para la primera cifra, y la fila de idioma de arriba ya no está', () => {
  const app = leer('App.js');
  assert.match(app, /import \{ CabeceraPerfil, PreferenciasPerfil \} from '\.\/componentes\/Perfil';/);
  assert.match(app, /<PantallaPerfil[^]{0,900}?ofertas=\{todasOfertas\}\s+catalogoCaducado=\{catalogoCaducado\}/);
  assert.match(app, /onGuardados=\{\(\) => cambiarPestana\('guardados'\)\}/);
  assert.doesNotMatch(app, /SelectorIdioma/);
  // En la app se entra siempre con cuenta: sin usuario admitido no se llega a las pestañas.
  assert.match(app, /if \(fuentesListas && !usuarioAdmitido\) \{\s+return <SafeAreaProvider>[^]{0,200}<AccesoObligatorio/);
  const pantalla = app.slice(app.indexOf('function PantallaPerfil('), app.indexOf('function GrupoMenu('));
  assert.match(pantalla, /sobrelinea=\{autenticada \? 'Tu cuenta' : 'Tu perfil'\}/);
  assert.doesNotMatch(pantalla, /Modo visitante|Crear cuenta gratis|se quedan en este navegador/);
  const [tarjeta, boton, preferencias, avisos] = ['<CabeceraPerfil', 'accessibilityLabel="Ver mis inversiones"', '<PreferenciasPerfil', 'accessibilityRole="header">Avisos<']
    .map((x) => pantalla.indexOf(x));
  assert.ok(tarjeta > 0 && boton > tarjeta && preferencias > boton && avisos > preferencias, 'tarjeta → botón → Preferencias → Avisos');
});
