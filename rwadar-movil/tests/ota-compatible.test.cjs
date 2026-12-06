const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { comprobarCompatibilidad } = require('../scripts/comprobar-ota-compatible.cjs');

test('guard real de Git permite JS y rechaza dependencias, configuración, iconos y plugins nuevos', () => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-ota-guard-'));
  const git = args => {
    const r = spawnSync('git', args, { cwd: raiz, encoding: 'utf8', windowsHide: true });
    assert.equal(r.status, 0, r.stderr); return r.stdout.trim();
  };
  const escribir = (ruta, texto) => { const destino = path.join(raiz, ruta); fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.writeFileSync(destino, texto); };
  const app = { expo: { version: '1.4.1', android: { versionCode: 23 }, runtimeVersion: { policy: 'nativeVersion' },
    icon: './assets/icon.png', extra: { eas: { projectId: 'proyecto' } }, updates: { enabled: true, url: 'https://u.expo.dev/proyecto' } } };
  escribir('rwadar-movil/app.json', JSON.stringify(app));
  escribir('rwadar-movil/eas.json', JSON.stringify({ cli: { appVersionSource: 'local' }, build: { editorial: { channel: 'production', environment: 'production', autoIncrement: false } } }));
  escribir('rwadar-movil/package-lock.json', '{}');
  escribir('rwadar-movil/assets/icon.png', 'icono-original');
  escribir('rwadar-movil/App.js', 'const original = true;');
  git(['init', '--quiet']); git(['add', '.']);
  git(['-c', 'user.name=Prueba local', '-c', 'user.email=local@example.test', 'commit', '--quiet', '-m', 'APK fixture']);
  const base = git(['rev-parse', 'HEAD']);
  const revisar = () => comprobarCompatibilidad({ raiz, base });
  assert.equal(revisar().runtime, '1.4.1(23)');
  escribir('rwadar-movil/App.js', 'const corregido = true;');
  assert.equal(revisar().ok, true, 'un cambio JS es compatible con el runtime');
  for (const [ruta, contenido] of [['rwadar-movil/package-lock.json', '{"cambio":true}'], ['rwadar-movil/assets/icon.png', 'icono-nuevo']]) {
    const original = fs.readFileSync(path.join(raiz, ruta));
    escribir(ruta, contenido);
    assert.throws(revisar, /Requiere revisión nativa y otro APK/);
    fs.writeFileSync(path.join(raiz, ruta), original);
  }
  escribir('rwadar-movil/plugins/nuevo.js', 'module.exports = {};');
  assert.throws(revisar, /plugins\/nuevo.js/);
  git(['add', 'rwadar-movil/plugins/nuevo.js']);
  assert.throws(revisar, /plugins\/nuevo.js/, 'también rechaza el cambio preparado para commit');
  assert.throws(() => comprobarCompatibilidad({ raiz, base: 'HEAD' }), /40 caracteres/);
  assert.throws(() => comprobarCompatibilidad({ raiz, base: 'f'.repeat(40) }), /Git local/);
  console.log(JSON.stringify({ fixture: raiz, runtime: '1.4.1(23)', assertions: 8, remoteCalls: 0 }));
});

// Desde el 06/12/2026 (orden de la dirección: «Actualiza la app»): que una herramienta de Node de la lista suba de versión
// en el lockfile no pide otro APK. Todo lo demás del lockfile sigue pidiéndolo.
const { soloHerramientasNode, HERRAMIENTAS_NODE, GUARD } = require('../scripts/comprobar-ota-compatible.cjs');
const lock = cambios => {
  const base = { name: 'rwadar', lockfileVersion: 3, packages: {
    '': { name: 'rwadar', dependencies: { expo: '1.0.0' } },
    'node_modules/cross-spawn': { version: '7.0.6', resolved: 'https://registry.npmjs.org/cross-spawn/-/cross-spawn-7.0.6.tgz', integrity: 'sha512-a',
      license: 'MIT', dependencies: { 'path-key': '^3.1.0' }, engines: { node: '>= 8' } },
    'node_modules/expo': { version: '1.0.0', resolved: 'https://registry.npmjs.org/expo/-/expo-1.0.0.tgz', integrity: 'sha512-e' } } };
  cambios?.(base);
  return JSON.stringify(base, null, 2);
};
const SUBE = l => Object.assign(l.packages['node_modules/cross-spawn'],
  { version: '7.1.2', resolved: 'https://registry.npmjs.org/cross-spawn/-/cross-spawn-7.1.2.tgz', integrity: 'sha512-b' });

test('lockfile: solo se admite que suba de versión una herramienta de Node de la lista', () => {
  assert.deepEqual(HERRAMIENTAS_NODE, ['node_modules/cross-spawn']);
  assert.equal(soloHerramientasNode(lock(), lock(SUBE)), true, 'cross-spawn 7.0.6 → 7.1.2');
  const NO = {
    'otro paquete cambia también': l => { SUBE(l); l.packages['node_modules/expo'].version = '1.0.1'; },
    'solo cambia otro paquete': l => { l.packages['node_modules/expo'].integrity = 'sha512-x'; },
    'paquete nuevo': l => { SUBE(l); l.packages['node_modules/nuevo'] = { version: '1.0.0' }; },
    'paquete que desaparece': l => { SUBE(l); delete l.packages['node_modules/expo']; },
    'la herramienta cambia sus dependencias': l => { SUBE(l); l.packages['node_modules/cross-spawn'].dependencies.which = '^2.0.1'; },
    'la herramienta gana un guion de instalación': l => { SUBE(l); l.packages['node_modules/cross-spawn'].hasInstallScript = true; },
    'la herramienta pierde la integridad': l => { SUBE(l); delete l.packages['node_modules/cross-spawn'].integrity; },
    'cambian las dependencias de la app': l => { SUBE(l); l.packages[''].dependencies.expo = '2.0.0'; },
    'cambia la cabecera': l => { SUBE(l); l.lockfileVersion = 4; },
    'cambia el orden de los paquetes': l => { SUBE(l); const e = l.packages['node_modules/expo']; delete l.packages['node_modules/expo'];
      l.packages = { '': l.packages[''], 'node_modules/expo': e, 'node_modules/cross-spawn': l.packages['node_modules/cross-spawn'] }; },
  };
  for (const [caso, cambio] of Object.entries(NO)) assert.equal(soloHerramientasNode(lock(), lock(cambio)), false, caso);
  assert.equal(soloHerramientasNode(lock(), lock()), false, 'sin cambios no hay nada que admitir');
  assert.equal(soloHerramientasNode(lock(), '{"cambio":true}'), false);
  assert.equal(soloHerramientasNode(lock(), 'esto no es JSON'), false);
  assert.equal(soloHerramientasNode('{}', lock(SUBE)), false);
});

test('guard real de Git: admite esa subida y su propio cambio; sigue rechazando lo demás del lockfile', () => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar-ota-lock-'));
  const git = args => {
    const r = spawnSync('git', args, { cwd: raiz, encoding: 'utf8', windowsHide: true });
    assert.equal(r.status, 0, r.stderr); return r.stdout.trim();
  };
  const escribir = (ruta, texto) => { const destino = path.join(raiz, ruta); fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.writeFileSync(destino, texto); };
  escribir('rwadar-movil/app.json', JSON.stringify({ expo: { version: '1.4.2', android: { versionCode: 24 }, runtimeVersion: { policy: 'nativeVersion' },
    extra: { eas: { projectId: 'proyecto' } }, updates: { enabled: true, url: 'https://u.expo.dev/proyecto' } } }));
  escribir('rwadar-movil/eas.json', JSON.stringify({ cli: { appVersionSource: 'local' }, build: { editorial: { channel: 'production', environment: 'production', autoIncrement: false } } }));
  escribir('rwadar-movil/package-lock.json', lock());
  escribir(GUARD, '// guard del APK');
  escribir('rwadar-movil/scripts/parchear.cjs', '// corre en la compilación');
  git(['init', '--quiet']); git(['add', '.']);
  git(['-c', 'user.name=Prueba local', '-c', 'user.email=local@example.test', 'commit', '--quiet', '-m', 'APK fixture']);
  const base = git(['rev-parse', 'HEAD']);
  const revisar = () => comprobarCompatibilidad({ raiz, base });
  escribir('rwadar-movil/package-lock.json', lock(SUBE));
  assert.equal(revisar().ok, true, 'cross-spawn sube de versión: compatible');
  escribir(GUARD, '// guard nuevo');
  assert.equal(revisar().ok, true, 'el propio guard puede cambiar');
  escribir('rwadar-movil/package-lock.json', lock(l => { SUBE(l); l.packages['node_modules/expo'].version = '1.0.1'; }));
  assert.throws(revisar, /Requiere revisión nativa y otro APK: rwadar-movil\/package-lock\.json$/, 'otra dependencia: otro APK');
  escribir('rwadar-movil/package-lock.json', lock(SUBE));
  escribir('rwadar-movil/scripts/parchear.cjs', '// otro parche');
  assert.throws(revisar, /Requiere revisión nativa y otro APK: rwadar-movil\/scripts\/parchear\.cjs$/, 'los demás guiones siguen vigilados');
  fs.rmSync(raiz, { recursive: true, force: true });
});

test('la lista de herramientas y el guard, contra el proyecto real: nada de eso entra en la compilación', () => {
  const movil = path.resolve(__dirname, '..');
  const paquete = JSON.parse(fs.readFileSync(path.join(movil, 'package.json'), 'utf8'));
  const real = JSON.parse(fs.readFileSync(path.join(movil, 'package-lock.json'), 'utf8')).packages;
  const directas = new Set([...Object.keys(paquete.dependencies || {}), ...Object.keys(paquete.devDependencies || {})]);
  for (const ruta of HERRAMIENTAS_NODE) {
    const nombre = ruta.replace(/^node_modules\//, ''), p = real[ruta];
    assert.ok(p, `${ruta} está en el lockfile`);
    assert.ok(!directas.has(nombre), `${nombre} no es una dependencia directa de la app`);
    assert.ok(!p.hasInstallScript && !p.os && !p.cpu && !p.bin, `${nombre}: sin guion de instalación, binarios ni plataformas`);
    const instalado = path.join(movil, ruta);
    if (fs.existsSync(instalado)) {
      assert.ok(!['android', 'ios', 'expo-module.config.json', 'react-native.config.js'].some(n => fs.existsSync(path.join(instalado, n))), `${nombre}: sin código nativo`);
      assert.match(fs.readFileSync(path.join(instalado, JSON.parse(fs.readFileSync(path.join(instalado, 'package.json'), 'utf8')).main || 'index.js'), 'utf8'),
        /require\('child_process'\)/, `${nombre}: solo vale en Node (child_process), no en la app`);
    }
  }
  // El guard no lo usa la compilación: ni los guiones de npm ni EAS lo nombran.
  assert.equal(GUARD, 'rwadar-movil/scripts/comprobar-ota-compatible.cjs');
  assert.doesNotMatch(JSON.stringify(paquete.scripts) + fs.readFileSync(path.join(movil, 'eas.json'), 'utf8') + fs.readFileSync(path.join(movil, 'app.json'), 'utf8'),
    /comprobar-ota-compatible/);
});
