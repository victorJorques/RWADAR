'use strict';
/* Copia el motor de la experiencia (rwadar-movil/lib/experiencia.js: niveles de
   la Academy, «Avísame si cambia», «Tu año en RWAdar», «RWAdar en 60 segundos»,
   el permiso al abrir y «Pregunta a RWAdar») a la web, envuelto como el de la
   calculadora: assets/experiencia-modelo-20261206.js expone window.RWAdarExperiencia.
   Una sola fuente para la web y la app.
     node rwadar-app/experiencia/copiar-modelo-web.cjs              (escribe)
     node rwadar-app/experiencia/copiar-modelo-web.cjs --comprobar  (solo mira) */
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.resolve(__dirname, '../..');
const ORIGEN = path.join(raiz, 'rwadar-movil/lib/experiencia.js');
const DESTINO = path.join(raiz, 'rwadar-site/assets/experiencia-modelo-20261206.js');
function envoltorio(canon) {
  return "(function () { 'use strict'; const module={exports:{}};\n" + canon + '\nwindow.RWAdarExperiencia=module.exports; })();\n';
}
function alDia() {
  return fs.existsSync(DESTINO) && fs.readFileSync(DESTINO, 'utf8') === envoltorio(fs.readFileSync(ORIGEN, 'utf8'));
}
if (require.main === module) {
  if (process.argv.includes('--comprobar')) {
    if (!alDia()) { console.error('Motor web de la experiencia desactualizado: node rwadar-app/experiencia/copiar-modelo-web.cjs'); process.exitCode = 1; }
    else console.log('Motor de la experiencia: web y app idénticos.');
  } else {
    fs.writeFileSync(DESTINO, envoltorio(fs.readFileSync(ORIGEN, 'utf8')));
    console.log('Copiado a rwadar-site/assets/experiencia-modelo-20261206.js.');
  }
}
module.exports = { envoltorio, alDia, ORIGEN, DESTINO };
