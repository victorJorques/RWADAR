// Rótulos en frase normal, sin mayúsculas (GUIA-ACABADOS §5, aplicada a la web el 04/11/2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');
const commonjs = require('@babel/plugin-transform-modules-commonjs');
const jsx = require('@babel/plugin-transform-react-jsx');
const {soporteIdioma}=require('./soporte-idioma.cjs');
const idioma = require('../lib/idioma');

const RAIZ = path.resolve(__dirname, '..');
const ARCHIVO = path.join(RAIZ, 'componentes', 'Cuenta.js');
const colores = { tx: '#fff', tx2: '#bbb', tx3: '#888', noche: '#000', noche2: '#111', sup: '#222', sup2: '#333',
  senal: '#25e39a', senalCl: '#6bf0c0', coral: '#ff3b30', linea: '#26241f', linea2: '#3a3833' };
const tema = { C: colores, F: { regular: 'system', negrita: 'system' }, T: { cuerpo: {}, cuerpoFte: {}, menor: {},
  ficha: {}, seccion: {}, etiqueta: {} }, R: { ficha: 18, s: 12 }, UI: { boton: 52, tactil: 48 } };

function cargar(react, nativo) {
  const original = Module._load;
  const extension = Module._extensions['.js'];
  Module._load = function (pedido, padre, principal) {
    if (pedido === './Idioma' && padre.filename === ARCHIVO) return soporteIdioma(react,nativo);
    if (pedido === 'react') return react;
    if (pedido === 'react-native') return nativo;
    if (pedido === '../lib/tema' && padre.filename === ARCHIVO) return tema;
    return original.call(this, pedido, padre, principal);
  };
  Module._extensions['.js'] = function (modulo, archivo) {
    if (archivo !== ARCHIVO) return extension(modulo, archivo);
    const { code } = babel.transformSync(fs.readFileSync(archivo, 'utf8'), {
      filename: archivo, babelrc: false, configFile: false, plugins: [jsx, commonjs],
    });
    modulo._compile(code, archivo);
  };
  delete require.cache[ARCHIVO];
  try { return require(ARCHIVO); } finally {
    Module._load = original; Module._extensions['.js'] = extension;
  }
}

function nodos(arbol) {
  if (arbol == null || typeof arbol === 'boolean') return [];
  if (Array.isArray(arbol)) return arbol.flatMap(nodos);
  return [arbol, ...(arbol.children || []).flatMap(nodos)];
}
function texto(arbol) { return nodos(arbol).filter((n) => typeof n === 'string').join(' '); }

/* Ejecuta los handlers de la pantalla real con hooks aislados. No arranca
   Expo, el SDK de Supabase, almacenamiento, permisos ni ninguna conexión. */
function pantalla(inicial = {}, acciones = {}, seguridad) {
  const slots = []; const efectos = []; const pendientes = [];
  let indice = 0; let cambiado = false; let arbol;
  const llamadas = [];
  let snapshot = { disponible: true, estado: 'sin-sesion', usuario: null, perfil: null,
    vigiladas: [], procesando: false, accion: '', error: '', mensaje: '', ...inicial };
  const react = {
    createElement(tipo, props, ...children) {
      if (typeof tipo === 'function') return tipo({ ...props, children });
      return { type: tipo, props: props || {}, children };
    },
    useState(inicial) {
      const i = indice++;
      if (!Object.hasOwn(slots, i)) slots[i] = typeof inicial === 'function' ? inicial() : inicial;
      return [slots[i], (valor) => {
        const nuevo = typeof valor === 'function' ? valor(slots[i]) : valor;
        if (!Object.is(slots[i], nuevo)) { slots[i] = nuevo; cambiado = true; }
      }];
    },
    useRef(inicial) {
      const i = indice++;
      if (!Object.hasOwn(slots, i)) slots[i] = { current: inicial };
      return slots[i];
    },
    useEffect(fn, deps) {
      const i = indice++;
      if (!efectos[i] || deps.some((v, j) => !Object.is(v, efectos[i].deps[j]))) {
        pendientes.push(() => {
          efectos[i]?.limpiar?.();
          efectos[i] = { deps, limpiar: fn() };
        });
      }
    },
  };
  const nativo = { Keyboard: { dismiss() {} }, Platform: { OS: 'android' }, StyleSheet: { create: (s) => s } };
  for (const tipo of ['Text', 'TextInput', 'View', 'Pressable', 'ActivityIndicator', 'KeyboardAvoidingView']) nativo[tipo] = tipo;
  const cuenta = cargar(react, nativo);
  const controlador = { cancelar() { llamadas.push(['cancelar']); } };
  for (const accion of ['registrar', 'entrar', 'reenviar', 'recuperar', 'guardarPerfil', 'alternarVigilancia',
    'refrescar', 'salir', 'borrarCuenta']) {
    controlador[accion] = async (datos) => {
      llamadas.push([accion, datos]);
      if (acciones[accion]) return acciones[accion](datos);
      if (accion === 'registrar') snapshot = { ...snapshot, estado: 'confirmacion', mensaje: 'Comprueba tu correo.' };
      if (accion === 'salir' || accion === 'borrarCuenta') snapshot = { ...snapshot, estado: 'sin-sesion', usuario: null, perfil: null, vigiladas: [] };
      return { ok: true };
    };
  }
  const plataformas = [{ slug: 'uno', nombre: 'Empresa Uno' }, { slug: 'dos', nombre: 'Empresa Dos' }];
  function pintar() {
    for (let vueltas = 0; vueltas < 6; vueltas++) {
      indice = 0; cambiado = false;
      arbol = cuenta.default({ controlador, estado: snapshot, plataformas, seguridad,
        onAbrirEmpresa: (p) => llamadas.push(['abrir', p.slug]), onAbrirEnlace: (url) => llamadas.push(['enlace', url]) });
      while (pendientes.length) pendientes.shift()();
      if (!cambiado) return arbol;
    }
    throw new Error('El componente no estabiliza sus efectos');
  }
  function buscar(tipo, etiqueta) {
    return nodos(pintar()).find((n) => n.type === tipo && n.props.accessibilityLabel === etiqueta);
  }
  pintar();
  return {
    cuenta, llamadas, pintar,
    cambiar(estado) { snapshot = { ...snapshot, ...estado }; return pintar(); },
    texto: () => texto(pintar()),
    campo(etiqueta, valor) {
      const entrada = buscar('TextInput', etiqueta); assert.ok(entrada, `Falta el campo ${etiqueta}`);
      entrada.props.onChangeText(valor); pintar();
    },
    boton: (etiqueta) => buscar('Pressable', etiqueta),
    async pulsar(etiqueta) {
      const boton = buscar('Pressable', etiqueta); assert.ok(boton, `Falta el botón ${etiqueta}`);
      assert.ok(!boton.props.disabled, `${etiqueta} está deshabilitado`);
      boton.props.onPress();
      await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
      pintar();
    },
    limpiar() { for (const e of efectos) e?.limpiar?.(); },
  };
}

const autenticada = { estado: 'autenticada', usuario: { id: 'usuaria-local', correo: 'ana@ejemplo.test' },
  perfil: { id: 'usuaria-local', nombre: 'Ana' }, vigiladas: [{ id: 'v1', nombre: 'Empresa Uno' }] };

test('la compuerta de cuentas cerrada no pinta campos ni acciones de Auth', () => {
  const p = pantalla({ disponible: false, ...autenticada });
  assert.match(p.texto(), /Cuentas en preparación/);
  assert.equal(nodos(p.pintar()).filter((n) => ['TextInput', 'Pressable'].includes(n.type)).length, 0);
  assert.deepEqual(p.llamadas, []);
  p.limpiar();
});

test('el acceso valida correo y contraseña antes de pedir nada al controlador', async () => {
  const p = pantalla();
  await p.pulsar('Entrar'); assert.match(p.texto(), /correo válido/);
  p.campo('Correo', 'ana@ejemplo.test');
  await p.pulsar('Entrar'); assert.match(p.texto(), /Escribe tu contraseña/);
  assert.equal(p.llamadas.filter(([n]) => n === 'entrar').length, 0);
});

test('alta con aceptación explícita, contraseña oculta y confirmación antes del acceso', async () => {
  const p = pantalla(); await p.pulsar('Crear una cuenta gratis');
  p.campo('Correo', 'ana@ejemplo.test'); p.campo('Contraseña · mínimo 12 caracteres', 'clave de prueba local');
  // Desde el 05/11/2026 la casilla obligatoria incluye la edad (contrato de avisos).
  await p.pulsar('Crear cuenta'); assert.match(p.texto(), /Confirma que tienes 18 años o más, que aceptas las condiciones/);
  await p.pulsar('Tengo 18 años o más, acepto las condiciones y he leído la privacidad');
  await p.pulsar('Crear cuenta');
  assert.deepEqual(p.llamadas.find(([n]) => n === 'registrar')[1], {
    correo: 'ana@ejemplo.test', clave: 'clave de prueba local', nombre: '', aceptaCondiciones: true,
  });
  assert.match(p.texto(), /Confirma tu correo/);
  assert.match(p.texto(), /Después vuelve a la app/);
  assert.equal(p.llamadas.some(([n]) => n === 'entrar'), false);
  await p.pulsar('Ya confirmé: entrar');
  assert.ok(p.boton('Entrar'), 'debe volver a mostrar el acceso, aunque el último estado fuera confirmación');
  const clave = nodos(p.pintar()).find((n) => n.type === 'TextInput' && n.props.accessibilityLabel === 'Contraseña');
  assert.equal(clave.props.value, ''); assert.equal(clave.props.secureTextEntry, true);
});

test('la confirmación fallida se puede reenviar sin contraseña ni acceso automático', async () => {
  const p = pantalla({ estado: 'confirmacion' });
  p.campo('Correo para reenviar la confirmación', 'ana@ejemplo.test');
  await p.pulsar('Reenviar confirmación');
  assert.deepEqual(p.llamadas.find(([n]) => n === 'reenviar')[1], { correo: 'ana@ejemplo.test' });
  assert.equal(nodos(p.pintar()).filter((n) => n.type === 'TextInput' && n.props.secureTextEntry).length, 0);
  assert.equal(p.llamadas.some(([n]) => n === 'entrar'), false);
});

test('recuperación por correo lleva a la web y deja el acceso manual en la app', async () => {
  const p = pantalla(); await p.pulsar('He olvidado la contraseña');
  assert.match(p.texto(), /contraseña nueva en la web/);
  p.campo('Correo', 'ana@ejemplo.test'); await p.pulsar('Enviar enlace de recuperación');
  assert.deepEqual(p.llamadas.find(([n]) => n === 'recuperar')[1], { correo: 'ana@ejemplo.test' });
  await p.pulsar('Volver a entrar'); assert.ok(p.boton('Entrar'));
});

test('entrar no conserva la contraseña escrita mientras se procesa ni al cambiar de vista', async () => {
  const p = pantalla(); p.campo('Correo', 'ana@ejemplo.test'); p.campo('Contraseña', 'clave de prueba local');
  await p.pulsar('Entrar');
  const campo = nodos(p.pintar()).find((n) => n.type === 'TextInput' && n.props.secureTextEntry);
  assert.equal(campo.props.value, '');
  await p.pulsar('Crear una cuenta gratis');
  assert.equal(nodos(p.pintar()).find((n) => n.type === 'TextInput' && n.props.secureTextEntry).props.value, '');
});

test('lista remota, abrir ficha, selector y quitar no confunden los favoritos locales', async () => {
  const p = pantalla(autenticada);
  // Como la hoja «Tu cuenta» de la web del móvil (07/12/2026): la lista vive en
  // el desplegable «Cuenta y plataformas que sigues», cerrado al entrar.
  const DESPLEGABLE = 'Cuenta y plataformas que sigues';
  assert.deepEqual(p.boton(DESPLEGABLE).props.accessibilityState, { expanded: false });
  assert.doesNotMatch(p.texto(), /Estas empresas se sincronizan con tu cuenta|Lista de seguimiento/);
  assert.equal(p.boton('Ver Empresa Uno'), undefined);
  assert.ok(p.boton('Cerrar sesión') && p.boton('Borrar mi cuenta'), 'salir y borrar quedan a la vista, al pie');
  await p.pulsar(DESPLEGABLE);
  assert.deepEqual(p.boton(DESPLEGABLE).props.accessibilityState, { expanded: true });
  assert.match(p.texto(), /Tu cuenta · web y app/);
  assert.match(p.texto(), /Estas empresas se sincronizan con tu cuenta/);
  assert.match(p.texto(), /Lista de seguimiento/);
  assert.doesNotMatch(p.texto(), /token|monedero/);
  await p.pulsar('Ver Empresa Uno'); assert.ok(p.llamadas.some(([n, dato]) => n === 'abrir' && dato === 'uno'));
  await p.pulsar('Añadir una empresa');
  assert.ok(p.boton('Seguir Empresa Dos')); assert.equal(p.boton('Seguir Empresa Uno'), undefined);
  await p.pulsar('Seguir Empresa Dos');
  await p.pulsar('Quitar Empresa Uno');
  assert.deepEqual(p.llamadas.filter(([n]) => n === 'alternarVigilancia').map(([, datos]) => datos), ['Empresa Dos', 'Empresa Uno']);
  assert.equal(p.llamadas.some(([n]) => ['alternarSeguimiento', 'borrarDatosDispositivo', 'registrarParaAvisos'].includes(n)), false);
});

test('editar nombre y actualizar la lista tienen acciones reales y explícitas', async () => {
  const p = pantalla(autenticada); await p.pulsar('Cuenta y plataformas que sigues'); await p.pulsar('Editar nombre');
  p.campo('Nombre (opcional)', 'Ana Local'); await p.pulsar('Guardar nombre');
  assert.deepEqual(p.llamadas.find(([n]) => n === 'guardarPerfil')[1], { nombre: 'Ana Local' });
  await p.pulsar('Actualizar mi lista'); assert.ok(p.llamadas.some(([n]) => n === 'refrescar'));
});

test('un nombre de usuario que coincide con un rótulo y su correo conservan contenido original',()=>{
  const p=pantalla({...autenticada,perfil:{...autenticada.perfil,nombre:'Inicio'},usuario:{...autenticada.usuario,correo:'Inicio@ejemplo.test'}});
  for(const literal of ['Inicio','Inicio@ejemplo.test']) {
    const node=nodos(p.pintar()).find(n=>n.type==='Text'&&texto(n)===literal);
    assert.equal(node?.props.noTraducir,true,literal);
  }
});

test('borrar cuenta exige contraseña nueva en pantalla y BORRAR; cancelar no da la baja', async () => {
  const p = pantalla(autenticada); await p.pulsar('Borrar mi cuenta');
  assert.ok(p.texto().includes('Borrar la cuenta elimina tu perfil, tu lista de seguimiento, tu registro de inversiones y tus avisos (permiso y móviles registrados; el historial del permiso queda bloqueado 3 años solo para atender reclamaciones). No borra los favoritos locales ni el progreso de Academy. No se puede deshacer.'));
  assert.equal(idioma.ingles('Borrar la cuenta elimina tu perfil, tu lista de seguimiento, tu registro de inversiones y tus avisos (permiso y móviles registrados; el historial del permiso queda bloqueado 3 años solo para atender reclamaciones). No borra los favoritos locales ni el progreso de Academy. No se puede deshacer.'),
    'Deleting your account removes your profile, your watchlist, your investment record and your notices (consent and registered phones; the consent history is kept blocked for 3 years only to handle complaints). It does not delete local favourites or Academy progress. It cannot be undone.');
  await p.pulsar('Confirmar borrado de cuenta'); assert.match(p.texto(), /Escribe tu contraseña/);
  p.campo('Contraseña actual', 'clave de prueba local');
  p.campo('Escribe BORRAR', 'borrar'); await p.pulsar('Confirmar borrado de cuenta');
  assert.match(p.texto(), /Escribe BORRAR/); assert.equal(p.llamadas.some(([n]) => n === 'borrarCuenta'), false);
  await p.pulsar('Cancelar borrado'); assert.ok(p.boton('Cerrar sesión'));
  await p.pulsar('Borrar mi cuenta'); p.campo('Contraseña actual', 'clave de prueba local'); p.campo('Escribe BORRAR', 'BORRAR');
  await p.pulsar('Confirmar borrado de cuenta');
  assert.deepEqual(p.llamadas.find(([n]) => n === 'borrarCuenta')[1], { clave: 'clave de prueba local', confirmacion: 'BORRAR' });
  assert.ok(p.boton('Entrar'));
});

test('salir borra el perfil remoto de la pantalla sin pedir borrado de datos locales', async () => {
  const p = pantalla(autenticada); await p.pulsar('Cerrar sesión');
  assert.ok(p.boton('Entrar')); assert.doesNotMatch(p.texto(), /Ana/);
  assert.equal(p.llamadas.filter(([n]) => n === 'salir').length, 1);
  assert.equal(p.llamadas.some(([n]) => n === 'borrarCuenta'), false);
});

test('petición rechazada inesperada no se escapa ni muestra el error privado', async () => {
  const p = pantalla({}, { entrar: async () => { throw new Error('una respuesta privada del SDK'); } });
  p.campo('Correo', 'ana@ejemplo.test'); p.campo('Contraseña', 'clave de prueba local');
  await p.pulsar('Entrar'); assert.match(p.texto(), /No se pudo completar/);
  assert.doesNotMatch(p.texto(), /respuesta privada/);
});

test('estado ocupado deshabilita envíos, conserva una salida y anuncia el error', async () => {
  const p = pantalla({ procesando: true, accion: 'entrar', error: 'Comprueba tu conexión.' });
  assert.equal(p.boton('Entrar').props.disabled, true);
  assert.deepEqual(p.boton('Entrar').props.accessibilityState, { disabled: true, busy: true });
  assert.match(p.texto(), /Comprueba tu conexión/);
  await p.pulsar('Cancelar operación'); assert.ok(p.llamadas.some(([n]) => n === 'cancelar'));
  p.limpiar(); assert.ok(p.llamadas.filter(([n]) => n === 'cancelar').length >= 2);
});

test('los enlaces legales no llevan contraseñas, tokens ni parámetros de sesión', async () => {
  const p = pantalla(); await p.pulsar('Crear una cuenta gratis');
  await p.pulsar('Leer condiciones'); await p.pulsar('Leer privacidad');
  // Las condiciones viven en la sección #condiciones de la privacidad (/condiciones da 404).
  assert.deepEqual(p.llamadas.filter(([n]) => n === 'enlace').map(([, url]) => url), [
    'https://rwadar.pages.dev/privacidad#condiciones', 'https://rwadar.pages.dev/privacidad',
  ]);
  assert.doesNotMatch(fs.readFileSync(ARCHIVO, 'utf8'), /pages\.dev\/condiciones/);
});

test('todos los botones reales tienen diana mínima de 48 y etiquetas accesibles', async () => {
  // Con sesión, también con «Cuenta y plataformas que sigues» abierto (07/12/2026).
  for (const [estado, abrir] of [[{}, false], [autenticada, false], [autenticada, true]]) {
    const p = pantalla(estado);
    if (abrir) await p.pulsar('Cuenta y plataformas que sigues');
    for (const n of nodos(p.pintar()).filter((n) => n.type === 'Pressable')) {
      assert.ok(n.props.accessibilityLabel);
      const estilos = typeof n.props.style === 'function' ? n.props.style({ pressed: false }) : [n.props.style];
      assert.ok(estilos.flat().some((s) => s?.minHeight >= 48), n.props.accessibilityLabel);
    }
  }
});

test('el componente nativo se renderiza también con react-native-web, sin Auth ni red', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const Cuenta = cargar(React, require('react-native-web')).default;
  const controlador = { cancelar() {} };
  for (const estado of [{ disponible: false }, { disponible: true, estado: 'sin-sesion' }, { disponible: true, ...autenticada }]) {
    const html = renderToStaticMarkup(React.createElement(Cuenta, { controlador, estado, plataformas: [],
      onAbrirEmpresa() {}, onAbrirEnlace() {} }));
    assert.match(html, /Cuentas en preparación|Entra en tu cuenta|Cuenta y plataformas que sigues/);
    assert.doesNotMatch(html, /undefined|access_token|refresh_token/);
    if (estado.estado === 'sin-sesion') assert.match(html, /type="password"/);
    // Con sesión: el nombre y el correo arriba, el desplegable cerrado y los dos botones del pie.
    if (estado.estado === 'autenticada') {
      assert.match(html, /Ana/); assert.match(html, /ana@ejemplo\.test/);
      assert.match(html, /Cerrar sesión/); assert.match(html, /Borrar mi cuenta/);
      assert.doesNotMatch(html, /Lista de seguimiento/);
    }
  }
});

test('App integra cuentas aparte de instalaciones, conserva favoritos y no activa otros servicios', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  assert.match(app, /crearControladorCuentas\(\{ modoLocal: false,/);
  assert.match(app, /cuentasRemotas: CUENTAS_REMOTAS, correoVerificado: CORREO_AUTH_E2E/);
  assert.match(app, /controlador\.suscribir\(setEstadoCuenta\)/);
  assert.match(app, /cancelarSuscripcion\(\); controlador\.destruir\(\)/);
  assert.match(app, /CUENTAS_REMOTAS/);
  assert.match(app, /ofertasGuardadas\(\)/);
  assert.match(fs.readFileSync(path.join(RAIZ, 'componentes', 'Guardados.js'), 'utf8'), /Tu lista se queda en este dispositivo/);
  assert.match(app, /keyboardShouldPersistTaps="handled"/);
  assert.doesNotMatch(app, /cuenta\.registrar\(/, 'registrarse no ocurre al arrancar la app');
});

/* Renderiza las secciones y sus estilos reales sin arrancar App/Expo ni el
   controlador. Detecta regresiones de separación que un SSR sin layout no ve. */
function seccionesPerfil() {
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  const ast = babel.parseSync(app, { babelrc: false, configFile: false, parserOpts: { plugins: ['jsx'] } });
  const funciones = ast.program.body.filter((n) => n.type === 'FunctionDeclaration'
    && ['PantallaPerfil', 'Cabecera', 'PreparandoAcceso'].includes(n.id.name));
  const estilos = ast.program.body.flatMap((n) => n.type === 'VariableDeclaration' ? n.declarations : [])
    .find((n) => n.id.type === 'Identifier' && n.id.name === 'e');
  assert.ok(estilos?.init?.arguments?.[0], 'falta StyleSheet.create de App');
  const seleccion = babel.types.cloneNode(estilos, true);
  seleccion.init.arguments[0].properties = seleccion.init.arguments[0].properties.filter((p) =>
    ['grupoSeccion'].includes(p.key?.name));
  ast.program.body = [...funciones, babel.types.variableDeclaration('const', [seleccion])];
  const js = babel.transformFromAstSync(ast, app, { babelrc: false, configFile: false, plugins: [jsx] }).code;
  const entorno = {
    React: { createElement: (type, props, ...children) => ({ type, props: props || {}, children }) },
    useState: inicial => [typeof inicial === 'function' ? inicial() : inicial, () => {}],
    useEffect() {}, useRef: inicial => ({ current: inicial }),
    StyleSheet: { create: (s) => s }, T: tema.T, C: colores, USUARIO_LOCAL: true,
    iniciales: (nombre) => String(nombre).slice(0, 2).toUpperCase(), COLOR_CATEGORIA: {},
    tacto: { abrir() {}, eleccion() {} },
  };
  for (const nombre of ['View', 'Text', 'ScrollView', 'RefreshControl', 'Pressable', 'Marca', 'Icono',
    'Cuenta', 'GrupoMenu', 'FilaMenu', 'SelectorCabecera', 'BotonCampana', 'MisInversiones', 'PanelAvisos', 'SafeAreaView', 'ActivityIndicator', 'Colabora', 'Colaboradoras',
    'CabeceraPerfil', 'PreferenciasPerfil']) entorno[nombre] = nombre;
  return new Function(...Object.keys(entorno), `${js}; return { PantallaPerfil, Cabecera, PreparandoAcceso, e };`)(...Object.values(entorno));
}

/* Los hijos directos del panel de Perfil, en orden. Los fragmentos (<>…</>)
   llegan sin tipo en este entorno de prueba y se abren. */
function hijosPerfil(perfil) {
  const abrir = (lista) => lista.flat(Infinity).filter((n) => n && typeof n === 'object')
    .flatMap((n) => (n.type === undefined ? abrir(n.children || []) : [n]));
  return abrir(perfil.children || []);
}
const sesionPerfil = { disponible: true, estado: 'autenticada',
  usuario: { id: 'usuaria-local', correo: 'ana@ejemplo.test' }, perfil: { nombre: 'Ana' } };

test('Perfil sin sesión: la tarjeta, el formulario de la cuenta y, después, «Preferencias» (28/12/2026)', () => {
  const ui = seccionesPerfil();
  const hijos = hijosPerfil(ui.PantallaPerfil({ cuenta: {}, estadoCuenta: { disponible: true }, seguidas: [], ofertasGuardadas: [] }));
  // Sin sesión no se dice «Tu cuenta» ni se enseña un nombre.
  assert.equal(hijos[0].type, 'CabeceraPerfil');
  assert.equal(hijos[0].props.sobrelinea, 'Tu perfil'); assert.equal(hijos[0].props.nombre, '');
  const posicionCuenta = hijos.findIndex((n) => nodos(n).some((h) => h.type === 'Cuenta'));
  assert.equal(posicionCuenta, 1, 'el formulario de entrar, justo debajo de la tarjeta');
  assert.equal(hijos[posicionCuenta + 1].type, 'PreferenciasPerfil');
  assert.equal(nodos(hijos).some((n) => n.type === 'Pressable' && n.props.accessibilityLabel === 'Ver mis inversiones'), false);
  assert.equal(ui.e.grupoSeccion.marginTop, 26, 'cada grupo se separa por arriba, como .movil-menu-grupo');
});

test('Perfil con sesión: la tarjeta del boceto del 28/12, «Ver mis inversiones», «Preferencias» y, debajo, los grupos de siempre', () => {
  const ui = seccionesPerfil();
  const catalogo = [{ slug: 'o1', coleccion: 'principales' }, { slug: 'o2', coleccion: 'principales' }, { slug: 'r1', coleccion: 'secundario' }];
  let enGuardados = 0;
  const perfil = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: sesionPerfil, ofertas: catalogo, catalogoCaducado: false,
    seguidas: [{ slug: 'uno', nombre: 'Empresa Uno', categoria: 'Inmobiliario', region: 'España' }],
    ofertasGuardadas: [{ slug: 'o1', titulo: 'Oferta Uno', plataformaNombre: 'Empresa Uno', categoria: 'Inmobiliario' },
      { slug: 'o2', titulo: 'Oferta Dos', plataformaNombre: 'Empresa Dos' }], onGuardados: () => { enGuardados++; } });
  const hijos = hijosPerfil(perfil);
  // 1. La tarjeta verde: en la app se entra siempre con cuenta («Tu cuenta», no «Modo visitante»), el nombre
  //    tal cual (es un dato), una frase cierta (lo guardado vive en el dispositivo) y las cifras de verdad.
  const tarjeta = hijos[0];
  assert.equal(tarjeta.type, 'CabeceraPerfil');
  assert.equal(tarjeta.props.sobrelinea, 'Tu cuenta');
  assert.equal(tarjeta.props.nombre, 'Ana');
  assert.equal(tarjeta.props.frase, 'Tus guardados se quedan en este dispositivo.');
  assert.doesNotMatch(tarjeta.props.frase, /navegador/);
  assert.equal(tarjeta.props.ofertas, catalogo); assert.equal(tarjeta.props.catalogoCaducado, false);
  assert.equal(tarjeta.props.guardadas, 2, 'ofertas guardadas'); assert.equal(tarjeta.props.plataformas, 1, 'plataformas guardadas');
  // 2. El botón verde: con sesión, lo que la cuenta ofrece (no «Crear cuenta gratis» ni «Entrar»).
  assert.equal(hijos[1].type, 'Pressable');
  assert.equal(hijos[1].props.accessibilityLabel, 'Ver mis inversiones');
  assert.equal(hijos[1].props.accessibilityRole, 'button');
  // La frase que explicaba el botón en la tarjeta de antes la sigue oyendo quien usa lector de pantalla.
  assert.equal(hijos[1].props.accessibilityHint, 'Tu registro manual de compras, valoraciones y cobros, compartido entre la web y la app con tu cuenta.');
  assert.doesNotMatch(texto(perfil), /Crear cuenta gratis|Modo visitante/);
  // La cuenta (nombre, Mis inversiones, lista, salir, borrar) no se pinta hasta abrirla.
  assert.equal(nodos(perfil).some((n) => n.type === 'Cuenta' || n.type === 'MisInversiones'), false);
  // 3. «Preferencias»: lo guardado tiene su pestaña (23/12/2026); la fila dice cuántos hay y lleva allí.
  const preferencias = hijos[2];
  assert.equal(preferencias.type, 'PreferenciasPerfil');
  assert.equal(preferencias.props.totalGuardados, 3, '1 empresa + 2 ofertas guardadas');
  preferencias.props.onGuardados(); assert.equal(enGuardados, 1);
  assert.equal(preferencias.props.textoAlertas, 'Los avisos llegarán a la app en una próxima actualización.', 'sin el panel de avisos, no se promete elegir nada');
  assert.equal(typeof preferencias.props.onAlertas, 'function');
  // 4. Debajo, lo de siempre y en su orden; Colabora y la nota final cierran.
  const orden = hijos.map((n) => n.type === 'GrupoMenu' ? n.props.titulo
    : n.type === 'Colabora' ? 'Colabora' : n.type === 'Colaboradoras' ? 'Colaboradoras'
      : nodos(n).some((h) => h.type === 'Text' && h.props.accessibilityRole === 'header' && texto(h) === 'Avisos') ? 'Avisos'
        : n.type === 'Text' && /No es asesoramiento financiero/.test(texto(n)) ? 'nota' : null).filter(Boolean);
  assert.deepEqual(orden, ['Ayuda', 'Avisos', 'Novedades',
    'Privacidad y preferencias', 'Datos y contacto', 'Colabora', 'nota', 'Colaboradoras']);
  const grupos = hijos.filter((n) => n.type === 'GrupoMenu');
  // Nada de lo que había se pierde: todas las filas de siempre siguen en algún grupo.
  const filas = nodos(grupos).filter((n) => n.type === 'FilaMenu').map((n) => n.props.titulo);
  // Desde el 07/12/2026, también las dos de la web que faltaban: «Sonido y respuesta táctil» y «Descargar plataformas».
  // «Guardados» ya no es una fila de menú: es la de Preferencias (28/12/2026).
  // «Borrar datos del dispositivo» conserva su nombre: la política de privacidad lo cita así.
  assert.deepEqual(filas, ['Cómo funciona RWAdar', 'Novedades de RWAdar', 'Política de privacidad', 'Datos de una cuenta anterior', 'Sonido y respuesta táctil',
    'Borrar datos del dispositivo', 'Descargar plataformas', 'Contactar']);
  const fila = (titulo) => nodos(grupos).find((n) => n.type === 'FilaMenu' && n.props.titulo === titulo);
  assert.equal(fila('Sonido y respuesta táctil').props.subtitulo, 'Activado');
  assert.equal(fila('Descargar plataformas').props.subtitulo, 'Registro público en formato CSV');
  const apagado = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: sesionPerfil, seguidas: [], ofertasGuardadas: [], conTacto: false });
  assert.equal(nodos(hijosPerfil(apagado)).find((n) => n.type === 'FilaMenu' && n.props.titulo === 'Sonido y respuesta táctil').props.subtitulo, 'Desactivado');
  // Sin nombre guardado, lo de antes de la @; ese texto también es un dato.
  const sinNombre = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: { ...sesionPerfil, perfil: null }, seguidas: [], ofertasGuardadas: [] });
  assert.equal(hijosPerfil(sinNombre)[0].props.nombre, 'ana');
  // Con el panel de avisos de la cuenta (lo que hay en producción), «Alertas» dice qué se hace allí.
  const conPanel = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: sesionPerfil, seguidas: [], ofertasGuardadas: [],
    panelNovedades: { type: 'PanelNovedades', props: {}, children: [] } });
  assert.equal(hijosPerfil(conPanel)[2].props.textoAlertas, 'Elige qué avisos recibes');
});

test('Perfil › Preferencias › «Alertas» baja hasta «Avisos», en la misma pantalla', () => {
  const ui = seccionesPerfil();
  const panel = { type: 'PanelNovedades', props: {}, children: [] };
  for (const props of [{ panelNovedades: panel }, {}]) {
    const perfil = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: sesionPerfil, seguidas: [], ofertasGuardadas: [], ...props });
    const desplazados = [];
    const scroll = perfil;
    assert.equal(scroll.type, 'ScrollView');
    scroll.props.ref.current = { scrollTo: (o) => desplazados.push(o), scrollToEnd: (o) => desplazados.push({ fin: true, ...o }) };
    const alertas = hijosPerfil(perfil).find((n) => n.type === 'PreferenciasPerfil').props.onAlertas;
    // Antes de medir la pantalla, al final (Avisos queda abajo); después, a su altura exacta.
    alertas();
    assert.deepEqual(desplazados, [{ fin: true, animated: true }]);
    const avisos = hijosPerfil(perfil).find((n) => n.type === 'View'
      && nodos(n).some((h) => h.type === 'Text' && h.props.accessibilityRole === 'header' && texto(h) === 'Avisos'));
    assert.equal(typeof avisos.props.onLayout, 'function');
    avisos.props.onLayout({ nativeEvent: { layout: { y: 640 } } });
    assert.equal(desplazados.length, 1, 'medir no desplaza si nadie lo ha pedido');
    alertas();
    assert.deepEqual(desplazados[1], { y: 628, animated: true });
  }
});

test('«Registrar inversión» desde una oferta abre la cuenta: volver, y dentro Mis inversiones', () => {
  const ui = seccionesPerfil();
  const perfil = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: sesionPerfil, seguidas: [], ofertasGuardadas: [],
    inversionInicial: { slug: 'o1', titulo: 'Oferta Uno' } });
  const hijos = hijosPerfil(perfil);
  const volver = nodos(hijos[0]).find((n) => n.type === 'Pressable');
  assert.equal(volver.props.accessibilityLabel, 'Volver'); assert.equal(volver.props.accessibilityRole, 'button');
  assert.match(texto(hijos[0]), /Tu cuenta/);
  assert.equal(hijos[1].type, 'Cuenta');
  assert.equal(hijos.length, 2, 'con la cuenta abierta no se repite el resto de Perfil');
  // Mientras se prepara el registro, el indicador; después, Mis inversiones (dentro de Cuenta).
  const dentro = nodos(hijos[1].children);
  assert.ok(dentro.some((n) => n.type === 'ActivityIndicator' && n.props.accessibilityLabel === 'Preparando mis inversiones'));
  // Sin sesión confirmada no hay cuenta abierta que valga: se ve el formulario de entrar.
  const sinSesion = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: { disponible: true }, seguidas: [], ofertasGuardadas: [],
    inversionInicial: { slug: 'o1' } });
  assert.equal(nodos(sinSesion).some((n) => n.type === 'Pressable' && n.props.accessibilityLabel === 'Volver'), false);
  assert.ok(nodos(hijosPerfil(sinSesion)[1]).some((n) => n.type === 'Cuenta'), 'debajo de la tarjeta, el formulario de entrar');
});

test('la cabecera es la misma en todas las pestañas; los guardados se cuentan en la tarjeta y en Preferencias', () => {
  const ui = seccionesPerfil();
  // La marca, el país y la campana (23/12/2026), como la web y el prototipo.
  for (const pestana of ['inicio', 'buscar', 'guardados', 'academy', 'perfil']) {
    const cabecera = ui.Cabecera({ pestana, campana: { noLeidos: 1, onPress() {} } });
    assert.ok(nodos(cabecera).some((n) => n.type === 'SelectorCabecera'), pestana);
    assert.ok(nodos(cabecera).some((n) => n.type === 'BotonCampana'), pestana);
    assert.doesNotMatch(texto(cabecera), /guardado|sin conexión/);
  }
  assert.match(texto(ui.Cabecera({ pestana: 'buscar', vistaBuscar: 'ofertas', sinConexion: true })), /Copia sin conexión/);
  // Cero, uno y varios siguen distinguiéndose: las ofertas y las plataformas van en la tarjeta, cada una
  // con su cifra (28/12/2026), y el total, en la fila «Guardados» de Preferencias.
  for (const [seguidas, ofertas, esperado] of [[0, 0, 0], [1, 0, 1], [1, 1, 2]]) {
    const perfil = ui.PantallaPerfil({ cuenta: {}, estadoCuenta: sesionPerfil,
      seguidas: Array.from({ length: seguidas }, (_, i) => ({ slug: `p${i}`, nombre: `Empresa ${i}` })),
      ofertasGuardadas: Array.from({ length: ofertas }, (_, i) => ({ slug: `o${i}`, titulo: `Oferta ${i}` })) });
    const [tarjeta, , preferencias] = hijosPerfil(perfil);
    assert.equal(tarjeta.props.guardadas, ofertas); assert.equal(tarjeta.props.plataformas, seguidas);
    assert.equal(preferencias.props.totalGuardados, esperado, `faltan ${esperado} guardados`);
  }
});

test('el efecto de App libera el controlador y vuelve a crear uno sano al repetirse en StrictMode', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  const ast = babel.parseSync(app, { babelrc: false, configFile: false, parserOpts: { plugins: ['jsx'] } });
  let efecto;
  babel.traverse(ast, { CallExpression(ruta) {
    if (ruta.node.callee.type === 'Identifier' && ruta.node.callee.name === 'useEffect'
      && app.slice(ruta.node.start, ruta.node.end).includes('const controlador = crearControladorCuentas')) {
      efecto = ruta.node.arguments[0];
    }
  } });
  assert.ok(efecto, 'App debe poseer creación y liberación en el mismo efecto');
  const js = babel.transformFromAstSync(babel.types.file(babel.types.program([
    babel.types.expressionStatement(efecto),
  ])), null, { babelrc: false, configFile: false }).code;
  const controladores = [], visibles = [], orden = [], controladorActual = { current: null };
  const crear = new Function('crearControladorCuentas', 'setCuenta', 'setEstadoCuenta',
    'CUENTAS_REMOTAS', 'CORREO_AUTH_E2E', 'controladorActual', 'restaurarAcceso', 'CUENTA_REMOTA_ACTIVA',
    'AVISOS_NOVEDADES_REMOTOS', 'CASILLA_ALTA_ACTIVA', `return (${js.replace(/;\s*$/, '')});`);
  const setup = crear((flags) => {
    const c = { flags, destruido: false, desuscrito: false,
      suscribir(fn) { orden.push('suscribir'); fn({ disponible: true }); return () => { c.desuscrito = true; }; },
      destruir() { c.destruido = true; },
    };
    controladores.push(c); return c;
  }, (c) => visibles.push(c), () => {}, true, true, controladorActual, (c) => {
    assert.equal(controladorActual.current, c); orden.push('restaurar');
  }, true, false, false);
  const limpiarPrimero = setup(); limpiarPrimero();
  const limpiarSegundo = setup();
  assert.equal(controladores.length, 2);
  assert.equal(controladores[0].desuscrito, true); assert.equal(controladores[0].destruido, true);
  assert.equal(controladores[1].destruido, false); assert.equal(visibles[1], controladores[1]);
  // Con AVISOS_NOVEDADES_REMOTOS apagado (y sin casilla del alta), el alta no envía la casilla de avisos ni hay tarea previa a salir.
  assert.deepEqual(controladores[1].flags, { modoLocal: false, cuentasRemotas: true, correoVerificado: true,
    avisosNovedades: false, antesDeSalir: null });
  limpiarSegundo(); assert.equal(controladores[1].destruido, true);
  assert.equal(controladorActual.current, null);
  assert.deepEqual(orden, ['suscribir', 'restaurar', 'suscribir', 'restaurar']);
});

test('privacidad con cuentas abiertas describe sesión segura, desbloqueo, baja y favoritos', () => {
  const app = fs.readFileSync(path.join(RAIZ, 'App.js'), 'utf8');
  const ast = babel.parseSync(app, { babelrc: false, configFile: false, parserOpts: { plugins: ['jsx'] } });
  ast.program.body = ast.program.body.filter((n) => n.type === 'FunctionDeclaration' && n.id.name === 'Privacidad');
  const js = babel.transformFromAstSync(ast, app, { babelrc: false, configFile: false, plugins: [jsx] }).code;
  const entorno = { React: { createElement: (type, props, ...children) => ({ type, props: props || {}, children }) },
    USUARIO_LOCAL: true, e: {}, C: {}, URL_PRIVACIDAD: 'https://rwadar.pages.dev/privacidad', abrirEnlace() {} };
  for (const nombre of ['Modal', 'SafeAreaProvider', 'SafeAreaView', 'View', 'Text', 'ScrollView', 'Pressable', 'ActivityIndicator']) entorno[nombre] = nombre;
  const Privacidad = new Function(...Object.keys(entorno), `${js};return Privacidad;`)(...Object.values(entorno));
  const copia = texto(Privacidad({ estadoCuenta: { disponible: true } }));
  assert.match(copia, /Tu cuenta en la app y funciones personales de la web/);
  assert.match(copia, /sesión se guarda en el almacenamiento seguro del móvil/);
  assert.match(copia, /huella, reconocimiento facial o el PIN del sistema/);
  assert.match(copia, /Cerrar sesión elimina el acceso guardado/);
  assert.doesNotMatch(copia, /sesión vive solo en memoria|tendrás que entrar de nuevo/);
  assert.match(copia, /contraseña y escribiendo BORRAR/);
  assert.match(copia, /No se envían los favoritos locales ni el progreso/);
  assert.match(copia, /Instalaciones y avisos desactivados/);
  assert.doesNotMatch(copia, /Catálogo conectado, sin cuenta|Servicios de usuario desactivados|La app solo genera un UUID/);
});


test('perfil ofrece una sola opción de seguridad del móvil, refleja su estado y espera al sistema', async () => {
  const cambios=[];
  const seguridad={activado:false,preparando:false,ocupado:false,mensaje:'',
    activar:async(valor)=>{cambios.push(valor);seguridad.activado=valor;return {ok:true};}};
  const p=pantalla(autenticada,{},seguridad);
  const etiqueta='Desbloquear con la seguridad del móvil';
  // La opción está dentro de «Cuenta y plataformas que sigues» (07/12/2026); cerrado no hay interruptor.
  assert.equal(nodos(p.pintar()).filter(n=>n.props?.accessibilityRole==='switch').length,0);
  await p.pulsar('Cuenta y plataformas que sigues');
  assert.equal(nodos(p.pintar()).filter(n=>n.props?.accessibilityRole==='switch').length,1);
  assert.equal(p.boton(etiqueta).props.accessibilityState.checked,false);
  assert.match(p.texto(),/PIN que ya tengas en el móvil/);
  assert.match(p.texto(),/RWAdar no crea ni guarda un PIN/);
  assert.match(p.texto(),/sesión se guarda de forma segura/);
  assert.equal(nodos(p.pintar()).filter(n=>n.type==='TextInput').length,0);
  await p.pulsar(etiqueta);
  assert.deepEqual(cambios,[true]);
  assert.equal(p.boton(etiqueta).props.accessibilityState.checked,true);
  seguridad.ocupado=true;
  assert.equal(p.boton(etiqueta).props.disabled,true);
  assert.equal(p.boton(etiqueta).props.accessibilityState.busy,true);
  seguridad.ocupado=false;
  await p.pulsar(etiqueta);
  assert.deepEqual(cambios,[true,false]);
  assert.equal(p.boton(etiqueta).props.accessibilityState.checked,false);
  p.limpiar();
});

test('preparación de acceso no muestra login ni datos y permite reintentar sin cerrar la sesión guardada', () => {
  const {PreparandoAcceso}=seccionesPerfil(),acciones=[];
  const props={onReintentar:()=>acciones.push('reintentar'),onSalir:()=>acciones.push('salir')};
  const preparando=PreparandoAcceso({...props,ocupado:true});
  assert.match(texto(preparando),/Preparando tu acceso/);
  assert.equal(nodos(preparando).filter(n=>n.type==='Pressable'||n.type==='TextInput').length,0);
  const error=PreparandoAcceso({...props,ocupado:false,mensaje:'Comprueba la conexión para recuperar tu sesión.'});
  const botones=nodos(error).filter(n=>n.type==='Pressable');
  assert.deepEqual(botones.map(n=>n.props.accessibilityLabel),['Reintentar sesión guardada','Cerrar sesión guardada']);
  botones[0].props.onPress();assert.deepEqual(acciones,['reintentar']);
  botones[1].props.onPress();assert.deepEqual(acciones,['reintentar','salir']);
  assert.equal(nodos(error).filter(n=>n.type==='TextInput').length,0);
});

function restauracionApp(controlador,cuentaRemotaActiva=true) {
  const app=fs.readFileSync(path.join(RAIZ,'App.js'),'utf8');
  const ast=babel.parseSync(app,{babelrc:false,configFile:false,parserOpts:{plugins:['jsx']}});
  let callback;
  babel.traverse(ast,{VariableDeclarator(ruta){if(ruta.node.id.name==='restaurarAcceso')callback=ruta.node.init.arguments[0];}});
  assert.ok(callback,'Debe usarse la restauración real del controlador');
  const js=babel.transformFromAstSync(babel.types.file(babel.types.program([babel.types.expressionStatement(callback)])),null,
    {babelrc:false,configFile:false}).code;
  const referencia={current:controlador},ocupado=[],errores=[];
  const restaurar=new Function('CUENTA_REMOTA_ACTIVA','controladorActual','setRestaurandoAcceso','setErrorRestauracion',
    `return (${js.replace(/;\s*$/,'')});`)(cuentaRemotaActiva,referencia,v=>ocupado.push(v),v=>errores.push(v));
  return {restaurar,referencia,ocupado,errores};
}

test('restauración inicial conserva el guardado ante un fallo y permite reintentar; un resultado viejo no cambia la pantalla', async () => {
  let llamadas=0,resolver;
  const controlador={restaurar:async()=>++llamadas===1?{ok:false,error:'Sin conexión'}:{ok:true,restaurada:true}};
  const p=restauracionApp(controlador);
  await p.restaurar(controlador);
  assert.deepEqual(p.ocupado,[true,false]);assert.deepEqual(p.errores,['','Sin conexión']);
  await p.restaurar(controlador);
  assert.equal(llamadas,2);assert.deepEqual(p.errores,['','Sin conexión','']);
  const antiguo={restaurar:()=>new Promise(resolve=>{resolver=resolve;})},q=restauracionApp(antiguo);
  const pendiente=q.restaurar(antiguo);q.referencia.current={};resolver({ok:false,error:'Resultado anterior'});await pendiente;
  assert.deepEqual(q.ocupado,[true]);assert.deepEqual(q.errores,['']);
  const local=restauracionApp(controlador,false);await local.restaurar(controlador);
  assert.deepEqual(local.ocupado,[]);assert.equal(llamadas,2);
});


test('AppState mantiene la sesión pero suspende renovaciones y consultas fuera de primer plano', () => {
  const app=fs.readFileSync(path.join(RAIZ,'App.js'),'utf8');
  const ast=babel.parseSync(app,{babelrc:false,configFile:false,parserOpts:{plugins:['jsx']}});
  let callback;
  babel.traverse(ast,{CallExpression(ruta){if(ruta.node.callee.name==='useEffect'
    && app.slice(ruta.node.start,ruta.node.end).includes('let activa = AppState.currentState'))callback=ruta.node.arguments[0];}});
  assert.ok(callback);
  const js=babel.transformFromAstSync(babel.types.file(babel.types.program([babel.types.expressionStatement(callback)])),null,
    {babelrc:false,configFile:false}).code;
  const acciones=[];let cambiar,tick;
  const cuenta={reanudar:()=>acciones.push('reanudar'),suspender:()=>acciones.push('suspender'),refrescar:()=>acciones.push('refrescar')};
  const appState={currentState:'background',addEventListener(tipo,fn){assert.equal(tipo,'change');cambiar=fn;return {remove:()=>acciones.push('retirar-listener')};}};
  const setup=new Function('usuarioAdmitido','cuenta','AppState','setInterval','clearInterval',
    `return (${js.replace(/;\s*$/,'')});`)('usuario-verificado',cuenta,appState,
      (fn,ms)=>{assert.equal(ms,60000);tick=fn;return 1;},id=>{assert.equal(id,1);acciones.push('retirar-reloj');});
  const limpiar=setup();tick();assert.deepEqual(acciones,['suspender']);
  cambiar('active');tick();assert.deepEqual(acciones,['suspender','reanudar','refrescar','refrescar']);
  cambiar('background');tick();assert.equal(acciones.at(-1),'suspender');
  assert.equal(acciones.filter(a=>a==='refrescar').length,2);
  limpiar();assert.deepEqual(acciones.slice(-3),['retirar-listener','retirar-reloj','suspender']);
});


test('producción real mantiene restauración, bloqueo y seguridad de Perfil con seguimiento legado apagado', async () => {
  const fuenteModo=fs.readFileSync(path.join(RAIZ,'lib/modo-local.js'),'utf8');
  const moduloModo={exports:{}};
  const codigoModo=babel.transformSync(fuenteModo,{babelrc:false,configFile:false,plugins:[commonjs]}).code;
  new Function('module','exports',codigoModo)(moduloModo,moduloModo.exports);
  const flags=moduloModo.exports;
  assert.deepEqual([flags.SERVICIOS_USUARIO_REMOTOS,flags.CUENTAS_REMOTAS,flags.CORREO_AUTH_E2E],
    [false,true,true],'Este caso debe cubrir la configuración publicada real');
  const app=fs.readFileSync(path.join(RAIZ,'App.js'),'utf8');
  const ast=babel.parseSync(app,{babelrc:false,configFile:false,parserOpts:{plugins:['jsx']}});
  const nombres=new Set(['USUARIO_LOCAL','CUENTA_REMOTA_ACTIVA','AVISOS_NOVEDADES_ACTIVOS','CASILLA_ALTA_ACTIVA']);
  const constantes=ast.program.body.filter(n=>n.type==='VariableDeclaration')
    .flatMap(n=>n.declarations).filter(n=>n.id.type==='Identifier'&&nombres.has(n.id.name));
  assert.ok(constantes.some(n=>n.id.name==='USUARIO_LOCAL'));
  const codigoConstantes=babel.transformFromAstSync(babel.types.file(babel.types.program([
    babel.types.variableDeclaration('const',constantes.map(n=>babel.types.cloneNode(n,true))),
  ])),null,{babelrc:false,configFile:false}).code;
  const valores=new Function(...Object.keys(flags),codigoConstantes+';return {'+constantes.map(n=>n.id.name).join(',')+'};')(...Object.values(flags));
  assert.equal(valores.USUARIO_LOCAL,true,'El seguimiento de instalaciones debe seguir desactivado');
  let setup,restaurar,hook,propPerfil;
  babel.traverse(ast,{
    CallExpression(ruta){if(ruta.node.callee.name==='useEffect'
      && app.slice(ruta.node.start,ruta.node.end).includes('const controlador = crearControladorCuentas'))setup=ruta.node.arguments[0];},
    VariableDeclarator(ruta){
      if(ruta.node.id.name==='restaurarAcceso')restaurar=ruta.node.init.arguments[0];
      if(ruta.node.id.name==='seguridad')hook=ruta.node.init;
    },
    JSXOpeningElement(ruta){if(ruta.node.name.name==='PantallaPerfil')
      propPerfil=ruta.node.attributes.find(n=>n.type==='JSXAttribute'&&n.name.name==='seguridad')?.value?.expression;},
  });
  assert.ok(setup&&restaurar&&hook&&propPerfil,'Falta una conexión real del flujo de cuentas');
  function evaluar(expresion,entorno){
    const js=babel.transformFromAstSync(babel.types.file(babel.types.program([babel.types.expressionStatement(babel.types.cloneNode(expresion,true))])),
      null,{babelrc:false,configFile:false}).code;
    return new Function(...Object.keys(entorno),`return (${js.replace(/;\s*$/,'')});`)(...Object.values(entorno));
  }
  const usuarioId='11111111-2222-3333-4444-555555555555',orden=[],referencia={current:null};
  const controlador={suscribir(fn){orden.push('suscribir');fn({disponible:true});return()=>{};},
    restaurar:async()=>{orden.push('restaurar');return {ok:true,restaurada:true};},destruir(){}};
  const seguridad={activado:true,bloqueado:true,preparando:false};
  let argumentoBloqueo;
  const entorno={...flags,...valores,controladorActual:referencia,setRestaurandoAcceso(){},setErrorRestauracion(){},
    crearControladorCuentas:()=>controlador,setCuenta(){},setEstadoCuenta(){},usuarioAdmitido:usuarioId,
    useBloqueoApp:(argumento)=>{argumentoBloqueo=argumento;return seguridad;},seguridad,
    // Con los avisos encendidos (12/11/2026), al salir se quita el push de este móvil.
    quitarPushAlSalir:async()=>{}};
  entorno.restaurarAcceso=evaluar(restaurar,entorno);
  const limpiar=evaluar(setup,entorno)();
  try {
    await Promise.resolve();await Promise.resolve();
    assert.deepEqual(orden,['suscribir','restaurar'],'La restauración remota se omitió por la bandera del seguimiento legado');
    assert.equal(evaluar(hook,entorno),seguridad);
    assert.equal(argumentoBloqueo.usuarioId,usuarioId,'El bloqueo debe recibir el UUID autenticado');
    assert.equal(evaluar(propPerfil,entorno),seguridad,'Perfil debe recibir la opción de seguridad del móvil');
  } finally {limpiar();}
});
