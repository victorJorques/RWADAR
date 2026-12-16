#!/usr/bin/env node
// RWAdar · control «sin agente falso» (regla del 01/12/2026, reforzada el 02/12/2026).
//
// Claude Code lo ejecuta antes de cada orden de Bash (PreToolUse, en .claude/settings.json). Si la orden falsea el
// agente con el que se lee una web —curl -A o --user-agent, wget -U o --user-agent, una cabecera «User-Agent» puesta a
// mano, el userAgent de Playwright o Puppeteer, setUserAgent o la opción --user-agent de Chromium—, la bloquea antes de
// ejecutarla (código 2) y explica por qué. Las webs se leen como visitante: Chromium con su propio agente, curl con el
// suyo por defecto (lector estándar: .claude/skills/investigacion-catalogo/acceso/leer.mjs).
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

export function revisar(entrada) {
  if (!entrada || entrada.tool_name !== 'Bash') return null;
  const orden = String(entrada.tool_input?.command || '');
  for (const [nombre, re] of REGLAS) if (re.test(orden)) return nombre;
  return null;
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
