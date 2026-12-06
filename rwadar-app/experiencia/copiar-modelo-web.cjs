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
const ACADEMY = path.join(raiz, 'rwadar-movil/lib/academy-contenido.js');
/* Las lecciones publicadas, en corto (para la tarjeta de la Academy, sus
   niveles y el chat de la web), del mismo archivo que genera rwadar-academy.js. */
function lecciones() {
  const texto = fs.readFileSync(ACADEMY, 'utf8');
  const inicio = texto.indexOf('export const LECCIONES = [');
  if (inicio < 0) throw new Error('No se encuentran las lecciones en rwadar-movil/lib/academy-contenido.js');
  const filas = texto.slice(inicio).split('\n').slice(1).map((l) => l.trim()).filter((l) => l.startsWith('{'));
  return filas.map((l) => JSON.parse(l.replace(/,$/, ''))).filter((l) => l.publicado).map((l) => ({
    slug: l.slug, nivel: l.nivel, modulo: l.modulo, titulo: l.titulo, resumen: l.resumen, categoria: l.categoria,
    minutos: l.minutos, publicado: true, url: `/academy/${l.slug}`,
  }));
}
function envoltorio(canon) {
  return "(function () { 'use strict'; const module={exports:{}};\n" + canon
    + '\nmodule.exports.LECCIONES_WEB=Object.freeze(' + JSON.stringify(lecciones()) + ');'
    + '\nwindow.RWAdarExperiencia=module.exports; })();\n';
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
