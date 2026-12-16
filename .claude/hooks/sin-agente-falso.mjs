#!/usr/bin/env node
// RWAdar · control «sin agente falso» (regla del 01/12/2026, reforzada el 02/12/2026; PowerShell desde el 16/12/2026).
//
// Claude Code lo ejecuta antes de cada orden de Bash o de PowerShell (PreToolUse, en .claude/settings.json). Si la orden
// falsea el agente con el que se lee una web —curl -A o --user-agent, wget -U o --user-agent, una cabecera «User-Agent»
// puesta a mano, el userAgent de Playwright o Puppeteer, setUserAgent, la opción --user-agent de Chromium o, en
// PowerShell, -UserAgent y la cabecera en -Headers—, la bloquea antes de ejecutarla (código 2) y explica por qué. Las
// webs se leen como visitante: Chromium con su propio agente, curl con el suyo por defecto (lector estándar:
// .claude/skills/investigacion-catalogo/acceso/leer.mjs).
//
// No mira el resto: «git add -A», «psql -A» o «sort -u» no son agentes y pasan. Si la entrada no se puede leer, deja
// pasar (no rompe la sesión); el fallo se ve en sus pruebas: node --test .claude/hooks/sin-agente-falso.test.mjs
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

// Cada regla: [nombre, expresión]. Se buscan en la orden completa (también dentro de node -e, python -c o un heredoc).
export const REGLAS = [
  ['curl -A / --user-agent', /\bcurl\b[^\n|;&]*?\s(?:-A\b|--user-agent\b|-[a-zA-Z]*A\s)/],
  ['wget -U / --user-agent', /\bwget\b[^\n|;&]*?\s(?:-U\b|--user-agent\b|-[a-zA-Z]*U\s)/],
  ['cabecera User-Agent a mano', /(?:-H|--header)\s*=?\s*["']?\s*user-agent\s*:/i],
  ['userAgent de Playwright o Puppeteer', /\buserAgent\s*[:=]/],
  ['setUserAgent', /\bsetUserAgent\s*\(/],
  ['--user-agent de Chromium', /--user-agent\s*=/],
  ['cabecera user-agent en un programa', /["']user-agent["']\s*:\s*["'][^"']*(?:Mozilla|Chrome|Safari|Firefox|Edg)/i],
];

// Solo en PowerShell, donde las mayúsculas dan igual: la cabecera en una tabla (@{ 'User-Agent' = … }, $h['User-Agent'] = …
// o $h.Add('User-Agent', …)) y el parámetro, con comillas o sin ellas, en una tabla (@{ UserAgent = … })
// o en la sesión ($s.UserAgent = …).
export const REGLAS_POWERSHELL = [
  ['cabecera User-Agent en PowerShell', /["']user-agent["']\s*\]?\s*=|\.Add\(\s*["']user-agent["']\s*,/i],
  ['UserAgent en una tabla o en la sesión de PowerShell', /\bUserAgent["']?\s*\]?\s*=|\.Add\(\s*["']UserAgent["']\s*,/i],
];

// curl y wget sin «.exe» son, en Windows PowerShell 5.1, otros nombres de Invoke-WebRequest.
const PETICION = /(?<![\w$-])(?:Invoke-WebRequest|Invoke-RestMethod|iwr|irm|curl|wget)(?![\w.-])/gi;
// Desde -User ya no es ambiguo con -UseBasicParsing ni con -UseDefaultCredentials, y PowerShell lo acepta.
const PARAMETRO_AGENTE = /(?<=[\s"')}\]])-User(?:A|Ag|Age|Agen|Agent)?(?![\w-])/i;

// PowerShell acepta guiones y comillas tipográficos, y parte una orden en líneas con un acento grave al final.
function normalizarPowerShell(orden) {
  return orden
    .replace(/`\r?\n/g, ' ')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/[\u201c\u201d\u201e]/g, '"')
    .replace(/\b(?:curl|wget)\b/gi, nombre => nombre.toLowerCase());
}

// Lo que sigue a una petición hasta que acaba esa orden, sin el contenido de comillas, paréntesis, llaves ni corchetes:
// así no la corta un «&» de la dirección ni cuenta la opción de otra orden. `escape` es el signo que anula al siguiente: el
// acento grave en PowerShell y la barra invertida en Bash.
function argumentosDe(texto, escape) {
  let argumentos = '';
  let nivel = 0;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === escape) { i++; continue; }
    if (c === '"' || c === "'") {
      for (i++; i < texto.length && texto[i] !== c; i++) if (c === '"' && texto[i] === escape) i++;
      if (nivel === 0) argumentos += '""';
      continue;
    }
    if ('({['.includes(c)) { nivel++; continue; }
    if (')}]'.includes(c)) {
      if (nivel === 0) break;
      nivel--;
    }
    if (nivel > 0) continue;
    if (c === '&' && texto[i - 1] === '>') continue; // 2>&1 no acaba la orden
    if ('\n;|&'.includes(c)) break;
    argumentos += c;
  }
  return argumentos;
}

const primeraRegla = (reglas, orden) => reglas.find(([, re]) => re.test(orden))?.[0] ?? null;

// Las órdenes de `programas` que hay en el texto, cada una con sus argumentos según argumentosDe.
const ordenesDe = (texto, programas, escape) =>
  [...texto.matchAll(programas)].map(m => m[0] + argumentosDe(texto.slice(m.index + m[0].length), escape));

// Las reglas de siempre, en el texto entero y, además, en cada orden de curl y wget ya sin lo que las cortaba antes de
// tiempo (hasta el 16/12/2026 no veían un -A detrás de una dirección con «&» ni en la línea siguiente).
const reglaEn = (texto, escape) =>
  [texto, ...ordenesDe(texto, /\b(?:curl|wget)\b/g, escape)].reduce((regla, orden) => regla ?? primeraRegla(REGLAS, orden), null);

const revisarBash = original => reglaEn(original.replace(/\\\r?\n/g, ' '), '\\');

function revisarPowerShell(original) {
  const orden = normalizarPowerShell(original);
  if (ordenesDe(orden, PETICION, '`').some(o => PARAMETRO_AGENTE.test(o))) return '-UserAgent de PowerShell';
  return reglaEn(orden, '`') ?? primeraRegla(REGLAS_POWERSHELL, orden);
}

export function revisar(entrada) {
  const herramienta = entrada?.tool_name;
  if (herramienta !== 'Bash' && herramienta !== 'PowerShell') return null;
  const orden = String(entrada.tool_input?.command || '');
  const esPowerShell = herramienta === 'PowerShell' || /\b(?:powershell|pwsh)\b/i.test(orden);
  return primeraRegla(REGLAS, orden)
    ?? (herramienta === 'Bash' ? revisarBash(orden) : null)
    ?? (esPowerShell ? revisarPowerShell(orden) : null);
}

// pathToFileURL: en Windows, `file://C:\\…` no coincidía nunca y el control dejaba pasar todo en silencio (16/12/2026).
// realpathSync: lo mismo si se llega a la carpeta por un enlace, porque import.meta.url lleva siempre la ruta real.
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  let entrada = null;
  try { entrada = JSON.parse(fs.readFileSync(0, 'utf8')); } catch { process.exit(0); }
  const regla = revisar(entrada);
  if (regla) {
    process.stderr.write(`Bloqueado por el control «sin agente falso» de RWAdar (${regla}). Desde el 01/12/2026 las webs se ` +
      'leen como visitante y sin falsear el agente: Chromium con su propio agente o curl con el suyo por defecto ' +
      '(.claude/skills/investigacion-catalogo/acceso/leer.mjs). Si una web bloquea, no se elude: se usa otra fuente ' +
      'primaria o queda «no se pudo leer».\n');
    process.exit(2);
  }
  process.exit(0);
}
