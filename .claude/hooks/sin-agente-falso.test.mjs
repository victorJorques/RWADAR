// Pruebas del control «sin agente falso» (.claude/hooks/sin-agente-falso.mjs):
//   node --test .claude/hooks/sin-agente-falso.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { revisar } from './sin-agente-falso.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const HOOK = path.join(AQUI, 'sin-agente-falso.mjs');
const bash = command => ({ tool_name: 'Bash', tool_input: { command } });
const ejecutar = entrada => spawnSync(process.execPath, [HOOK], { input: typeof entrada === 'string' ? entrada : JSON.stringify(entrada), encoding: 'utf8' });

test('bloquea las órdenes que falsean el agente', () => {
  for (const orden of [
    'curl -A "Mozilla/5.0 (Windows NT 10.0)" https://ejemplo.test/',
    'curl -sSL -A x https://ejemplo.test/',
    'curl -sSA "Mozilla/5.0" https://ejemplo.test/',
    'curl --user-agent "Chrome/141" https://ejemplo.test/',
    'curl -H "User-Agent: Mozilla/5.0" https://ejemplo.test/',
    "curl --header 'user-agent: Safari' https://ejemplo.test/",
    'wget -U "Mozilla/5.0" https://ejemplo.test/',
    'wget --user-agent=Firefox https://ejemplo.test/',
    "node -e \"const c = await b.newContext({ userAgent: 'Mozilla/5.0' })\"",
    'python3 - <<EOF\npage.setUserAgent("Mozilla/5.0")\nEOF',
    'chromium --headless --user-agent="Mozilla/5.0" https://ejemplo.test/',
    "node -e \"fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (X11)' } })\"",
  ]) assert.ok(revisar(bash(orden)), orden);
});

test('deja pasar lo que no es un agente falso', () => {
  for (const orden of [
    'git add -A && git commit -m x',
    "psql -X -q -t -A -c 'select 1'",
    'curl -sS -o /dev/null -w "%{http_code}" https://ejemplo.test/',
    'curl -sS https://ejemplo.test/ | grep -A3 "precio"',
    'RWADAR_LECT=x.json node leer.mjs id=https://ejemplo.test/',
    'sort -u lista.txt',
    'grep -n "userAgent" rwadar-app/capturar-fuentes.mjs',
    "node -e \"console.log(navigator.userAgent)\"",
  ]) assert.equal(revisar(bash(orden)), null, orden);
  assert.equal(revisar({ tool_name: 'Read', tool_input: { file_path: 'x' } }), null);
});

test('como hook: código 2 y explicación al bloquear; 0 si no hay nada; 0 si la entrada no se lee', () => {
  const r = ejecutar(bash('curl -A "Mozilla/5.0" https://ejemplo.test/'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /sin agente falso/);
  assert.equal(ejecutar(bash('curl -sS https://ejemplo.test/')).status, 0);
  assert.equal(ejecutar('no es json').status, 0);
});

// El 16/12/2026 se vio que en Windows el control terminaba con código 0 sin mirar nada. Aquí se ejecuta de verdad, como lo
// lanza Claude Code (barras normales y la carpeta del proyecto delante), y también a través de un enlace a la carpeta.
test('ejecutado como proceso bloquea y deja pasar, con la ruta de settings.json y a través de un enlace', () => {
  const raiz = path.join(AQUI, '..', '..');
  const temporal = fs.mkdtempSync(path.join(os.tmpdir(), 'rwadar hook ñ '));
  const enlace = path.join(temporal, 'proyecto');
  // «junction» solo cuenta en Windows, donde no pide permisos de administrador.
  fs.symlinkSync(raiz, enlace, 'junction');
  try {
    for (const proyecto of [raiz, enlace]) {
      const guion = `${proyecto.replaceAll('\\', '/')}/.claude/hooks/sin-agente-falso.mjs`;
      const lanzar = orden => spawnSync(process.execPath, [guion], { input: JSON.stringify(bash(orden)), encoding: 'utf8' });
      for (const orden of ['curl -A "Mozilla/5.0" https://ejemplo.test/', 'wget --user-agent=Firefox https://ejemplo.test/']) {
        const r = lanzar(orden);
        assert.equal(r.status, 2, `${guion}: ${orden}`);
        assert.match(r.stderr, /Bloqueado por el control/);
      }
      for (const orden of ['git add -A', 'curl -sS https://ejemplo.test/']) {
        const r = lanzar(orden);
        assert.equal(r.status, 0, `${guion}: ${orden}`);
        assert.equal(r.stderr, '');
      }
    }
  } finally {
    fs.unlinkSync(enlace);
    fs.rmdirSync(temporal);
  }
});

test('está activo en .claude/settings.json para Bash', () => {
  const s = JSON.parse(fs.readFileSync(path.join(AQUI, '..', 'settings.json'), 'utf8'));
  const pre = s.hooks?.PreToolUse || [];
  assert.ok(pre.some(h => h.matcher === 'Bash' && (h.hooks || []).some(x => x.type === 'command' && /sin-agente-falso\.mjs/.test(x.command))));
});

test('el capturador del radar ya no falsea el agente', () => {
  const t = fs.readFileSync(path.join(AQUI, '..', '..', 'rwadar-app', 'capturar-fuentes.mjs'), 'utf8');
  assert.doesNotMatch(t, /Mozilla\/5\.0|userAgent\s*:|'-A'/);
});
