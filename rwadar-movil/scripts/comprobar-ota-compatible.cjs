'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Herramientas de Node que el lockfile de la app puede subir de versión sin
// pedir otro APK (orden de la dirección del 06/12/2026: «Actualiza la app»).
// Solo entra aquí un paquete que se ha comprobado que NO va ni en el APK ni
// en el paquete JS de la OTA: sin código nativo y solo usable desde Node.
//   cross-spawn: lanza procesos con child_process; lo usan @expo/spawn-async
//   y @react-native/debugger-shell (herramientas de desarrollo). Comprobado
//   el 06/12/2026: sin android/ ni ios/, y no aparece en `expo export`.
// Añadir un paquete exige repetir esa comprobación y dejarla escrita aquí.
const HERRAMIENTAS_NODE = Object.freeze(['node_modules/cross-spawn']);
const CAMPOS_DE_VERSION = Object.freeze(['version', 'resolved', 'integrity']);
// El propio guard: lo leen el flujo de la OTA y las pruebas, no la compilación
// (package.json y eas.json no lo nombran; lo vigila tests/ota-compatible.test.cjs).
const GUARD = 'rwadar-movil/scripts/comprobar-ota-compatible.cjs';

// ¿Lo único que cambia entre dos lockfiles es la versión de esas herramientas?
// Mismos paquetes, mismas dependencias de cada uno y nada más distinto.
function soloHerramientasNode(textoBase, textoActual) {
  let a, b;
  try { a = JSON.parse(textoBase); b = JSON.parse(textoActual); } catch { return false; }
  const paquetes = x => (x && typeof x.packages === 'object' && x.packages) || null;
  const pa = paquetes(a), pb = paquetes(b);
  if (!pa || !pb) return false;
  const igual = (x, y) => JSON.stringify(x) === JSON.stringify(y);
  if (!igual({ ...a, packages: null }, { ...b, packages: null })) return false;
  if (!igual(Object.keys(pa), Object.keys(pb))) return false;
  let cambiados = 0;
  for (const nombre of Object.keys(pa)) {
    if (igual(pa[nombre], pb[nombre])) continue;
    if (!HERRAMIENTAS_NODE.includes(nombre)) return false;
    const sinVersion = p => Object.fromEntries(Object.entries(p).filter(([campo]) => !CAMPOS_DE_VERSION.includes(campo)));
    if (!igual(sinVersion(pa[nombre]), sinVersion(pb[nombre]))) return false;
    if (!igual(Object.keys(pa[nombre]), Object.keys(pb[nombre]))) return false;
    if (CAMPOS_DE_VERSION.some(campo => typeof pb[nombre][campo] !== 'string' || !pb[nombre][campo])) return false;
    cambiados += 1;
  }
  return cambiados > 0;
}

// Campos de la configuración que no van en el binario de la otra plataforma
// (iPhone, 14/12/2026). Un cambio solo ahí no pide otro APK de Android ni otra
// compilación de iPhone. eas.json cli.version solo dice qué EAS CLI se usa.
const PLATAFORMAS = Object.freeze(['android', 'ios']);
function configuracionPara(ruta, texto, plataforma) {
  let datos;
  try { datos = JSON.parse(texto); } catch { return null; }
  if (ruta === 'rwadar-movil/eas.json') {
    if (datos?.cli) delete datos.cli.version;
    return JSON.stringify(datos);
  }
  const expo = datos?.expo;
  if (!expo) return null;
  if (plataforma === 'android') {
    delete expo.ios;
    // expo-location: motionUsagePermission solo escribe NSMotionUsageDescription (iOS).
    for (const p of expo.plugins || []) if (Array.isArray(p) && p[0] === 'expo-location' && p[1]) delete p[1].motionUsagePermission;
  } else {
    delete expo.android;
  }
  return JSON.stringify(datos);
}

// Solo lectura local. --base debe ser el gitCommitHash completo del binario
// real (APK o compilación de iPhone), conservado al compilarlo; no se deduce de
// HEAD ni se consulta ningún servidor.
function comprobarCompatibilidad({ raiz, base, plataforma = 'android' }) {
  if (!PLATAFORMAS.includes(plataforma)) throw new Error('La plataforma tiene que ser android o ios.');
  if (!/^[a-f0-9]{40}$/.test(base || '')) throw new Error('Indica el commit completo de 40 caracteres del APK con --base.');
  function git(args) {
    const resultado = spawnSync('git', args, { cwd: raiz, encoding: 'utf8', windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    if (resultado.status !== 0) throw new Error('No se pudo comprobar Git local; no se autoriza la OTA.');
    return resultado.stdout;
  }
  if (git(['rev-parse', '--verify', `${base}^{commit}`]).trim() !== base) throw new Error('El commit del APK no está disponible localmente.');
  const movil = path.join(raiz, 'rwadar-movil');
  const app = JSON.parse(fs.readFileSync(path.join(movil, 'app.json'), 'utf8')).expo;
  const eas = JSON.parse(fs.readFileSync(path.join(movil, 'eas.json'), 'utf8'));
  const anterior = JSON.parse(git(['show', `${base}:rwadar-movil/app.json`])).expo;
  const nativoBien = plataforma === 'android'
    ? Number.isInteger(app.android?.versionCode) && app.android.versionCode >= 1
    : typeof app.ios?.buildNumber === 'string' && /^[1-9][0-9]*$/.test(app.ios.buildNumber);
  if (app.runtimeVersion?.policy !== 'nativeVersion' || app.android?.runtimeVersion || app.ios?.runtimeVersion || !nativoBien ||
    eas.cli?.appVersionSource !== 'local' || app.updates?.enabled !== true ||
    app.updates.url !== `https://u.expo.dev/${app.extra?.eas?.projectId}` ||
    eas.build?.editorial?.channel !== 'production' || eas.build.editorial.environment !== 'production' ||
    eas.build.editorial.autoIncrement !== false) {
    throw new Error(`La configuración no coincide con el circuito de OTA revisado (${plataforma}).`);
  }
  const rutas = new Set([
    '.easignore', '.gitattributes', 'package.json', 'package-lock.json', '.npmrc',
    ...['package.json', 'package-lock.json', 'npm-shrinkwrap.json', 'yarn.lock', 'pnpm-lock.yaml', '.npmrc',
      'app.json', 'app.config.js', 'app.config.ts', 'app.config.mjs', 'app.config.cjs', 'eas.json',
      'react-native.config.js', 'plugins', 'scripts', 'android', 'ios', 'fingerprint.config.js', '.fingerprintignore',
    ].map(ruta => `rwadar-movil/${ruta}`),
  ]);
  // También protege los iconos, fuentes u otros archivos nativos que app.json
  // referencia por ruta, aunque su nombre no cambie al modificar el archivo.
  function referencias(valor) {
    if (typeof valor === 'string' && /^\.\.?\//.test(valor)) {
      const ruta = path.posix.normalize(`rwadar-movil/${valor}`);
      if (ruta.startsWith('../')) throw new Error('Hay una referencia de configuración fuera del repositorio.');
      rutas.add(ruta);
    } else if (Array.isArray(valor)) valor.forEach(referencias);
    else if (valor && typeof valor === 'object') Object.values(valor).forEach(referencias);
  }
  referencias(app); referencias(anterior);
  const cambiadas = git(['diff', '--name-only', '-z', '--no-renames', base, '--', ...rutas]).split('\0').filter(Boolean);
  const nuevas = git(['ls-files', '--others', '--exclude-standard', '-z', '--', ...rutas]).split('\0').filter(Boolean);
  // Dos cambios no piden otro APK: el del propio guard y el del lockfile de la
  // app cuando solo sube de versión una herramienta de Node de la lista.
  const LOCK = 'rwadar-movil/package-lock.json';
  const CONFIG = ['rwadar-movil/app.json', 'rwadar-movil/eas.json'];
  const mismaConfig = ruta => CONFIG.includes(ruta) && !nuevas.includes(ruta) && fs.existsSync(path.join(raiz, ruta)) && (() => {
    const antes = configuracionPara(ruta, git(['show', `${base}:${ruta}`]), plataforma);
    return antes !== null && antes === configuracionPara(ruta, fs.readFileSync(path.join(raiz, ruta), 'utf8'), plataforma);
  })();
  const admitido = ruta => ruta === GUARD || mismaConfig(ruta) ||
    (ruta === LOCK && !nuevas.includes(LOCK) && fs.existsSync(path.join(raiz, LOCK)) &&
      soloHerramientasNode(git(['show', `${base}:${LOCK}`]), fs.readFileSync(path.join(raiz, LOCK), 'utf8')));
  const bloqueo = [...new Set([...cambiadas, ...nuevas])].filter(ruta => !admitido(ruta)).sort();
  if (bloqueo.length) throw new Error(`Requiere revisión nativa y otro ${plataforma === 'ios' ? 'binario de iPhone' : 'APK'}: ${bloqueo.join(', ')}`);
  const runtime = plataforma === 'android' ? `${app.android.version || app.version}(${app.android.versionCode})`
    : `${app.ios.version || app.version}(${app.ios.buildNumber})`;
  return { ok: true, base, plataforma, runtime,
    channel: 'production', scope: 'compatibilidad-local', publicacionAutorizada: false };
}

if (require.main === module) {
  try {
    const args = process.argv.slice(2);
    const ok = (args.length === 2 && args[0] === '--base') || (args.length === 4 && args[0] === '--base' && args[2] === '--plataforma');
    if (!ok) throw new Error('Uso: node scripts/comprobar-ota-compatible.cjs --base COMMIT_COMPLETO_DEL_BINARIO [--plataforma android|ios]');
    console.log(JSON.stringify(comprobarCompatibilidad({ raiz: path.resolve(__dirname, '../..'), base: args[1], plataforma: args[3] || 'android' })));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { comprobarCompatibilidad, soloHerramientasNode, configuracionPara, HERRAMIENTAS_NODE, GUARD, PLATAFORMAS };
