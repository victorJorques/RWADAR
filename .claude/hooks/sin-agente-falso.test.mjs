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
const powershell = command => ({ tool_name: 'PowerShell', tool_input: { command } });
const ejecutar = entrada => spawnSync(process.execPath, [HOOK], { input: typeof entrada === 'string' ? entrada : JSON.stringify(entrada), encoding: 'utf8' });

const FALSEAN = [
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
];

const NO_FALSEAN = [
  'git add -A && git commit -m x',
  "psql -X -q -t -A -c 'select 1'",
  'curl -sS -o /dev/null -w "%{http_code}" https://ejemplo.test/',
  'curl -sS https://ejemplo.test/ | grep -A3 "precio"',
  'RWADAR_LECT=x.json node leer.mjs id=https://ejemplo.test/',
  'sort -u lista.txt',
  'grep -n "userAgent" rwadar-app/capturar-fuentes.mjs',
  "node -e \"console.log(navigator.userAgent)\"",
];

const FALSEAN_EN_POWERSHELL = [
  'Invoke-WebRequest -Uri https://ejemplo.test/ -UserAgent "Mozilla/5.0"',
  "Invoke-RestMethod https://ejemplo.test/ -UserAgent 'Mozilla/5.0'",
  'iwr https://ejemplo.test/ -UserAgent $ua',
  'irm https://ejemplo.test/ -UserAgent:Firefox',
  'INVOKE-WEBREQUEST https://ejemplo.test/ -useragent x',
  // Abreviado: PowerShell acepta el nombre desde que deja de ser ambiguo (-User).
  'iwr https://ejemplo.test/ -UserA x',
  'irm https://ejemplo.test/ -User x',
  // En Windows PowerShell 5.1, curl y wget son otros nombres de Invoke-WebRequest.
  'curl https://ejemplo.test/ -UserAgent x',
  'wget https://ejemplo.test/ -UserAgent x',
  // La orden sigue: salto con acento grave, «&» y «;» entre comillas, paréntesis y tablas con varias claves.
  'Invoke-WebRequest https://ejemplo.test/ `\n  -UseBasicParsing `\r\n  -UserAgent "Mozilla/5.0"',
  'iwr "https://ejemplo.test/?a=1&b=2;c" -UserAgent x',
  'iwr "https://ejemplo.test/`"a" -UserAgent x',
  'iwr (Get-Content url.txt | Select-Object -First 1) -UserAgent x',
  "iwr https://ejemplo.test/ -Headers @{ Accept = 'a'; Cookie = 'b' } -UserAgent x",
  '$r = (iwr https://ejemplo.test/ -UserAgent x).Content',
  'foreach ($u in $l) { irm $u -UserAgent x }',
  // PowerShell entiende como guion y como comillas los signos tipográficos.
  'iwr https://ejemplo.test/ –UserAgent x',
  'iwr https://ejemplo.test/ -Headers @{ ‘User-Agent’ = ‘x’ }',
  // Cabecera en -Headers: en la misma línea, en varias, en una variable o añadida después.
  "iwr https://ejemplo.test/ -Headers @{ 'User-Agent' = 'Mozilla/5.0' }",
  'irm https://ejemplo.test/ -Headers @{"user-agent"="x"}',
  "iwr https://ejemplo.test/ -Headers @{\n  Accept = 'text/html'\n  'User-Agent' = $ua\n}",
  "$h = @{ 'User-Agent' = 'x' }; iwr https://ejemplo.test/ -Headers $h",
  "$h['User-Agent'] = 'x'; iwr https://ejemplo.test/ -Headers $h",
  "$h.Add('User-Agent', 'x'); iwr https://ejemplo.test/ -Headers $h",
  // El mismo parámetro en una tabla (@p) o en la sesión.
  "$p = @{ Uri = 'https://ejemplo.test/'; UserAgent = 'x' }; iwr @p",
  "$p = @{ Uri = 'https://ejemplo.test/'; 'UserAgent' = 'x' }; iwr @p",
  '$p = @{ Uri = "https://ejemplo.test/"; "useragent"="x" }; iwr @p',
  "$p['UserAgent'] = 'x'; iwr @p",
  "$p.Add('UserAgent', 'x'); iwr @p",
  "$s.UserAgent = 'x'; iwr https://ejemplo.test/ -WebSession $s",
  // curl.exe y wget.exe, con las reglas de siempre.
  'curl.exe -A "Mozilla/5.0" https://ejemplo.test/',
  'curl.exe -sSA "Mozilla/5.0" https://ejemplo.test/',
  'curl.exe --user-agent x https://ejemplo.test/',
  'curl.exe -H "User-Agent: x" https://ejemplo.test/',
  'CURL.EXE -A x https://ejemplo.test/',
  'curl.exe https://ejemplo.test/ `\n  -A x',
  'wget.exe -U x https://ejemplo.test/',
];

const NO_FALSEAN_EN_POWERSHELL = [
  'git add -A',
  "git add -A; git commit -m 'x'",
  'Invoke-WebRequest https://ejemplo.test/',
  'Invoke-WebRequest -Uri https://ejemplo.test/ -UseBasicParsing -OutFile x.html',
  'iwr https://ejemplo.test/ -UseDefaultCredentials',
  'wget -Uri https://ejemplo.test/ -OutFile x.html',
  "irm https://ejemplo.test/ -Headers @{ Accept = 'application/json'; 'Accept-Language' = 'es' }",
  '(iwr https://ejemplo.test/).Content | Select-String "User-Agent"',
  'iwr "https://ejemplo.test/?q= -UserAgent x"',
  // El -User de otra orden no es el agente de esta.
  'iwr https://ejemplo.test/; Get-Cosa -User x',
  'iwr https://ejemplo.test/\nGet-Cosa -User x',
  'iwr (Get-Cosa -User x)',
  'curl.exe -sS -o NUL https://ejemplo.test/',
  'curl.exe --user $credencial https://ejemplo.test/',
  "$r.Headers['User-Agent']",
  "if ($s.UserAgent -eq 'x') { 'y' }",
  'Select-String -Path rwadar-app/*.mjs -Pattern "userAgent"',
];

// La orden sigue aunque lleve «&», «;» o «|» entre comillas, un paréntesis o un salto de línea escapado.
const FALSEAN_MAS_ADELANTE = [
  [bash, 'curl "https://ejemplo.test/?a=1&b=2" -A x'],
  [bash, "curl -sS 'https://ejemplo.test/?a=1&b=2;c|d' --user-agent x"],
  [bash, 'curl -d "dice \\"a&b\\"" -sSA x https://ejemplo.test/'],
  [bash, "curl -d '{\n  \"a\": 1\n}' -A x https://ejemplo.test/"],
  [bash, 'curl "$(cat url.txt | head -1)" -A x'],
  [bash, 'curl $(cat url.txt | head -1) -A x'],
  [bash, 'curl -sS https://ejemplo.test/ 2>&1 -A x'],
  [bash, 'curl -sS \\\n  -A x \\\n  https://ejemplo.test/'],
  [bash, 'curl -sS \\\r\n  -A x https://ejemplo.test/'],
  [bash, 'curl -H \\\n  "User-Agent: x" https://ejemplo.test/'],
  [bash, 'wget "https://ejemplo.test/?a=1&b=2" -U x'],
  [bash, 'wget -q \\\n  --user-agent x https://ejemplo.test/'],
  [powershell, 'curl.exe "https://ejemplo.test/?a=1&b=2" -A x'],
  [powershell, "curl.exe 'https://ejemplo.test/?a=1&b=2;c' --user-agent x"],
  [powershell, 'curl.exe "https://ejemplo.test/?a=1&b=2" `\n  -sSA x'],
  [powershell, 'wget.exe "https://ejemplo.test/?a=1&b=2" -U x'],
];

const NO_FALSEAN_MAS_ADELANTE = [
  [bash, 'curl -sS "https://ejemplo.test/?a=1&b=2" | grep -A 3 precio'],
  [bash, 'curl -sS "https://ejemplo.test/?a=1&b=2" && git add -A .'],
  [bash, 'curl -sS \\\n  "https://ejemplo.test/?a=1&b=2"\ngit add -A .'],
  [bash, 'curl -sS https://ejemplo.test/ > x.html 2>&1; git add -A .'],
  [bash, 'x=$(curl -sS "https://ejemplo.test/?a=1&b=2"); psql -A -c "$x"'],
  [bash, 'curl "https://ejemplo.test/?a=1&b=2" -d "opciones -A x"'],
  [bash, 'wget -q "https://ejemplo.test/?a=1&b=2" -O x.html'],
  [powershell, 'curl.exe -sS "https://ejemplo.test/?a=1&b=2" -o x.html; git add -A .'],
  [powershell, 'wget -Uri "https://ejemplo.test/?a=1&b=2" -OutFile x.html'],
];

test('como proceso, ve el agente de curl y wget detrás de una dirección con «&» o en otra línea', () => {
  for (const [herramienta, orden] of FALSEAN_MAS_ADELANTE) assert.equal(ejecutar(herramienta(orden)).status, 2, orden);
  for (const [herramienta, orden] of NO_FALSEAN_MAS_ADELANTE) {
    const r = ejecutar(herramienta(orden));
    assert.equal(r.status, 0, `${orden}: ${r.stderr}`);
  }
});

test('bloquea las órdenes que falsean el agente, en Bash y en PowerShell', () => {
  for (const orden of FALSEAN) {
    assert.ok(revisar(bash(orden)), orden);
    assert.ok(revisar(powershell(orden)), `PowerShell: ${orden}`);
  }
});

test('deja pasar lo que no es un agente falso, en Bash y en PowerShell', () => {
  for (const orden of NO_FALSEAN) {
    assert.equal(revisar(bash(orden)), null, orden);
    assert.equal(revisar(powershell(orden)), null, `PowerShell: ${orden}`);
  }
  assert.equal(revisar({ tool_name: 'Read', tool_input: { file_path: 'x' } }), null);
});

test('como proceso, bloquea las formas propias de PowerShell con código 2', () => {
  for (const orden of FALSEAN_EN_POWERSHELL) {
    const r = ejecutar(powershell(orden));
    assert.equal(r.status, 2, orden);
    assert.match(r.stderr, /Bloqueado por el control/, orden);
  }
});

test('como proceso, deja pasar las órdenes normales de PowerShell', () => {
  for (const orden of NO_FALSEAN_EN_POWERSHELL) {
    const r = ejecutar(powershell(orden));
    assert.equal(r.status, 0, `${orden}: ${r.stderr}`);
    assert.equal(r.stderr, '', orden);
  }
});

test('mira también la orden de PowerShell lanzada desde Bash', () => {
  assert.equal(ejecutar(bash('powershell.exe -NoProfile -Command "iwr https://ejemplo.test/ -UserAgent x"')).status, 2);
  assert.equal(ejecutar(bash("pwsh -c \"irm https://ejemplo.test/ -Headers @{ 'User-Agent' = 'x' }\"")).status, 2);
  assert.equal(ejecutar(bash('powershell.exe -NoProfile -Command "iwr https://ejemplo.test/"')).status, 0);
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

test('está activo en .claude/settings.json para Bash y para PowerShell', () => {
  const s = JSON.parse(fs.readFileSync(path.join(AQUI, '..', 'settings.json'), 'utf8'));
  const pre = s.hooks?.PreToolUse || [];
  const control = pre.filter(h => (h.hooks || []).some(x => x.type === 'command' && /sin-agente-falso\.mjs/.test(x.command)));
  for (const herramienta of ['Bash', 'PowerShell']) {
    assert.ok(control.some(h => h.matcher.split('|').includes(herramienta)), herramienta);
  }
});

test('el capturador del radar ya no falsea el agente', () => {
  const t = fs.readFileSync(path.join(AQUI, '..', '..', 'rwadar-app', 'capturar-fuentes.mjs'), 'utf8');
  assert.doesNotMatch(t, /Mozilla\/5\.0|userAgent\s*:|'-A'/);
});
