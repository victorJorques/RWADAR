'use strict';
/* Páginas de contenido de RWAdar (23/12/2026, plan «Escalón 2»): guías, España por tipo de activo, otros países,
   preguntas frecuentes, quiénes somos, cómo gana dinero y el comparador.

   - Las guías salen de rwadar-editorial-source/paginas/*.md (texto revisado, con sus fuentes en GUIAS).
   - Las de país se calculan con el catálogo publicado y sus reglas de disponibilidad: nunca se da un país por
     disponible si no hay una fuente que lo diga, y lo anunciado sin canal va aparte.
   - rwadar-fichas.js las genera en la misma pasada que las fichas (y las mete en el mapa del sitio);
     rwadar-publicacion-segura.js solo necesita la lista PAGINAS. */
const fs = require('node:fs');
const path = require('node:path');
const RAIZ = __dirname;
const FUENTES = path.join(RAIZ, 'rwadar-editorial-source', 'paginas');
const REVISION = '2026-12-23';
const ORIGEN = 'https://rwadar.app';

const F = Object.freeze({
  cnmvTrd: ['CNMV · Preguntas y respuestas sobre los instrumentos financieros basados en tecnología de registros distribuidos', 'https://api.cnmv.es/DocPortal/Fintech/FAQ_IFbasadosTRD.pdf'],
  cnmvInforme: ['CNMV · Informe anual 2025, recuadros: régimen piloto e infraestructuras autorizadas', 'https://www.cnmv.es/DocPortal/Publicaciones/Informes/Informe_Anual_2025_ES_Recuadros.pdf'],
  dasLiquidez: ['Digital Atelier Solutions · Liquidez de los activos tokenizados (datos del 2 de noviembre de 2026)', 'https://www.digitalateliersolutions.agency/es/blog/liquidez-activos-tokenizados'],
  dasFondos: ['Digital Atelier Solutions · Fondos monetarios tokenizados en Europa (datos del 2 de noviembre de 2026)', 'https://www.digitalateliersolutions.agency/es/blog/fondos-monetarios-tokenizados-europa'],
  kid: ['Spiko EU T-Bills Money Market Fund · Documento de datos fundamentales en español (1 de septiembre de 2026)', 'https://cdn.spiko.finance/legal_docs/ES/KID_EUTBL_ES.pdf'],
  spikoDeposito: ['Spiko · Comisiones y retiradas', 'https://www.spiko.io/es/lp/alternativa-deposito-a-plazo'],
  spikoMonetarios: ['Spiko · Fondos monetarios y depósito inicial', 'https://www.spiko.io/es/lp/mejores-fondos-monetarios'],
  bit2me: ['Bit2Me News · Spiko y la tabla de países del 26 de noviembre de 2026', 'https://news.bit2me.com/spiko-arbitrum-fondos-tokenizados/'],
  finect: ['Finect · Entrevista a Franklin Templeton (7 de diciembre de 2026)', 'https://www.finect.com/usuario/avillanuevae/articulos/fondos-monetarios-tokenizados-une-lo-mejor-de-los-dos-mundos-el-mundo-regulado-y-el-mundo-onchain'],
  fgd: ['Fondo de Garantía de Depósitos', 'https://www.fgd.es/'],
  lmv: ['BOE · Ley 6/2023, de los Mercados de Valores y de los Servicios de Inversión', 'https://www.boe.es/buscar/act.php?id=BOE-A-2023-7053'],
  mica: ['BOE · Reglamento (UE) 2023/1114, de mercados de criptoactivos (MiCA)', 'https://www.boe.es/buscar/doc.php?id=DOUE-L-2023-80808'],
  ecsp: ['BOE · Reglamento (UE) 2020/1503, de proveedores europeos de financiación participativa', 'https://www.boe.es/doue/2020/347/L00001-00049.pdf'],
  irpf: ['BOE · Ley 35/2006, del IRPF', 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764'],
  psfp: ['AhorraInversión · Comparativa de plataformas de crowdfunding inmobiliario con su número de registro en la CNMV (1 de diciembre de 2026)', 'https://www.ahorrainversion.com/comparativa-crowdfunding-inmobiliario'],
  dltCircular: ['BOE · Circular 3/2026 de la CNMV, normas contables de las infraestructuras de mercado (21 de diciembre de 2026)', 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-26659'],
  econ: ['TokenPiso · La UE quiere subir el techo del régimen piloto DLT (19 de diciembre de 2026)', 'https://www.tokenpiso.com/articulos/ue-dlt-pilot-umbral-300000-millones-comision-econ/'],
  cnmvAvisos: ['CNMV · Listado de entidades advertidas', 'https://www.cnmv.es/portal/ResultadoBusqueda?tipo=1&lang=es'],
  ugCrowd: ['Unknown Gravity · Crowdfunding inmobiliario en Latinoamérica (normas a 13 de octubre de 2026)', 'https://www.unknowngravity.com/articulos/crowdfunding-inmobiliario-latinoamerica'],
  ugMexico: ['Unknown Gravity · Tokenización de activos en México (normas a 2 de octubre de 2026)', 'https://www.unknowngravity.com/articulos/tokenizacion-de-activos-en-mexico'],
  ugStable: ['Unknown Gravity · Stablecoins en Latinoamérica', 'https://www.unknowngravity.com/articulos/stablecoins-en-latinoamerica'],
  metlabsAr: ['Metlabs · Regulación blockchain en Argentina', 'https://metlabs.io/regulacion-blockchain/argentina/'],
  navirdo: ['NAVIRDO · Radar regulatorio de Latinoamérica (21 de diciembre de 2026)', 'https://navirdo.com/radar-regulatorio-latam-6/'],
  m721: ['BOE · Orden HFP/886/2023, que aprueba el modelo 721', 'https://www.boe.es/buscar/act.php?id=BOE-A-2023-17429'],
});

const GUIAS = Object.freeze([
  { ruta: '/aprende/activos-tokenizados-que-son/', archivo: 'activos-tokenizados-que-son', titulo: 'Activos tokenizados: qué son y qué compras realmente',
    seo: 'Activos tokenizados: qué son y qué riesgos tienen', corto: 'Qué derecho te da cada tipo, quién lo guarda y cómo se sale.',
    descripcion: 'Un activo tokenizado no siempre es propiedad directa. Qué derecho da cada estructura, quién lo guarda, cómo se sale, qué cuesta y qué preguntar antes.', fuentes: ['cnmvTrd', 'cnmvInforme', 'dasLiquidez', 'dasFondos'] },
  { ruta: '/aprende/disponible-en-espana/', archivo: 'disponible-en-espana', titulo: 'Qué significa «disponible en España» y qué no significa',
    seo: 'Qué significa «disponible en España» en tokenización', corto: 'Los cuatro estados que verás y qué no garantiza ninguno.',
    descripcion: 'Disponible en España no significa seguro, recomendado ni contratable por cualquiera. Así marca RWAdar la disponibilidad según tu país de residencia.', fuentes: ['cnmvTrd', 'cnmvInforme', 'kid'] },
  { ruta: '/guias/como-leer-una-ficha-rwa/', archivo: 'leer-una-ficha', titulo: 'Cómo leer una ficha de RWAdar paso a paso',
    seo: 'Cómo leer una oferta tokenizada paso a paso', corto: 'Siete preguntas en orden. La rentabilidad, al final.',
    descripcion: 'Siete preguntas en orden para entender una oferta tokenizada: si puedes entrar, qué compras, cuánto pide, cómo sales, qué cuesta y quién responde.', fuentes: [] },
  { ruta: '/guias/fondos-monetarios-tokenizados-euros-espana/', archivo: 'fondos-monetarios-euros', titulo: 'Fondos monetarios tokenizados en euros desde España',
    seo: 'Fondos monetarios tokenizados en euros en España', corto: 'Spiko y Franklin Templeton, sin ranking pagado: costes, salida y lo que falta por saber.',
    descripcion: 'Comparativa sin ranking pagado de fondos monetarios tokenizados en euros desde España: qué son, cuánto cuestan, cómo se sale y qué falta por confirmar.', fuentes: ['kid', 'spikoDeposito', 'spikoMonetarios', 'bit2me', 'finect', 'dasFondos', 'fgd'] },
  { ruta: '/guias/acciones-tokenizadas-no-eres-accionista/', archivo: 'acciones-tokenizadas', titulo: 'Acciones tokenizadas: cuándo no eres accionista',
    seo: 'Acciones tokenizadas: cuándo no eres accionista', corto: 'La acción de verdad y el producto que solo sigue su precio.',
    descripcion: 'Un token de una empresa famosa puede no darte ni acciones, ni voto, ni dividendos. Cómo distinguir la acción del producto que solo sigue su precio.', fuentes: ['cnmvTrd', 'lmv'] },
  { ruta: '/guias/regulacion-rwa-espana-cnmv-mica/', archivo: 'regulacion-espana', titulo: 'Regulación de los activos tokenizados en España, sin jerga',
    seo: 'Regulación de activos tokenizados: CNMV y MiCA', corto: 'Qué norma se aplica según lo que represente el token.',
    descripcion: 'Qué norma se aplica a un activo tokenizado en España: CNMV, Ley de los Mercados de Valores, MiCA, régimen piloto y crowdfunding, explicado en llano.', fuentes: ['cnmvTrd', 'cnmvInforme', 'lmv', 'mica', 'ecsp', 'dltCircular', 'econ', 'cnmvAvisos'], revisado: '2026-12-24' },
  { ruta: '/guias/fiscalidad-activos-tokenizados-espana/', archivo: 'fiscalidad-espana', titulo: 'Impuestos y activos tokenizados en España: qué preguntar',
    seo: 'Fiscalidad de activos tokenizados en España', corto: 'Diez preguntas para tu asesor y los papeles que debes guardar.',
    descripcion: 'No te decimos cuánto vas a pagar: te ayudamos a llegar al asesor fiscal con las preguntas claras y los papeles guardados desde el primer día.', fuentes: ['irpf', 'm721'],
    aviso: 'Información general, no asesoramiento fiscal. Tu caso puede ser distinto.' },
  { ruta: '/comparativas/crowdfunding-inmobiliario-vs-tokenizacion/', archivo: 'crowdfunding-vs-tokenizacion', titulo: 'Crowdfunding inmobiliario o tokenización: en qué se diferencian',
    seo: 'Crowdfunding inmobiliario o tokenización: diferencias', corto: 'La foto del edificio es la misma. Lo que compras, no.',
    descripcion: 'Crowdfunding inmobiliario y tokenización no son lo mismo: qué compras en cada caso, qué norma se aplica, cómo se sale y qué mirar antes de decidir.', fuentes: ['ecsp', 'cnmvTrd', 'psfp'], revisado: '2026-12-24' },
]);
const INSTITUCIONALES = Object.freeze([
  { ruta: '/quienes-somos/', archivo: 'quienes-somos', titulo: 'Quiénes somos', seo: 'Quiénes somos y qué hacemos',
    descripcion: 'RWAdar nace de tres amigos que querían un sitio para encontrar y comparar activos tokenizados con la letra pequeña a la vista. Qué hacemos y qué no.' },
  { ruta: '/como-gana-dinero/', archivo: 'como-gana-dinero', titulo: 'Cómo gana dinero RWAdar', seo: 'Cómo ganamos dinero y quién paga',
    descripcion: 'Hoy nadie paga por aparecer en RWAdar ni por salir mejor. Qué es gratis, qué no cobramos y qué haríamos antes de aceptar publicidad o acuerdos.' },
]);
/* España por tipo de activo: `cat` es la categoría del catálogo y `filtro`, si hace falta, afina. */
const ESPANA = Object.freeze([
  { ruta: '/espana/fondos-monetarios-tokenizados/', cat: 'Tesoro y fondos', titulo: 'Fondos y letras del Tesoro tokenizados desde España', seo: 'Fondos monetarios tokenizados desde España', nombre: 'Fondos y letras del Tesoro',
    intro: 'Fondos y certificados que invierten en deuda a corto plazo o siguen un tipo de interés. Ninguno es un depósito: pueden perder valor.',
    mirar: ['Si es un fondo, un certificado o un préstamo al emisor: no protegen igual.', 'En qué moneda está. Si es en dólares, el cambio puede comerse lo que rinda.', 'La hora de corte y los límites del reembolso.', 'El depósito inicial que pide cada canal.'],
    guia: ['/guias/fondos-monetarios-tokenizados-euros-espana/', 'Comparativa de fondos monetarios en euros'] },
  { ruta: '/espana/inmuebles-tokenizados/', cat: 'Inmobiliario', titulo: 'Inmuebles tokenizados desde España', seo: 'Inmuebles tokenizados desde España', nombre: 'Inmuebles',
    intro: 'Con un token inmobiliario casi nunca compras el piso: compras un bono, un préstamo, una parte de la sociedad que lo tiene o un derecho sobre lo que renta.',
    mirar: ['Qué se adquiere, con esa palabra exacta: propiedad, participación, préstamo o bono.', 'Quién debe el dinero y si hay un banco que cobra antes que tú.', 'Si la salida es una venta a otra persona: puede no haber comprador.', 'En la reventa, el precio es el del día que lo consultamos, no el de hoy.'],
    guia: ['/comparativas/crowdfunding-inmobiliario-vs-tokenizacion/', 'Crowdfunding inmobiliario o tokenización'] },
  { ruta: '/espana/acciones-tokenizadas/', cat: 'Acciones y capital privado', titulo: 'Acciones tokenizadas desde España', seo: 'Acciones tokenizadas desde España', nombre: 'Acciones',
    intro: 'Aquí hay dos cosas muy distintas: acciones de empresas anotadas en cadena y productos que solo siguen el precio de una acción famosa.',
    mirar: ['Si pone «derivado» o «certificado», no eres accionista ni votas.', 'Quién emite el producto y dónde está.', 'En qué horario puedes vender y a quién.', 'Qué pasa con los dividendos.'],
    guia: ['/guias/acciones-tokenizadas-no-eres-accionista/', 'Cuándo no eres accionista'] },
  { ruta: '/espana/oro-tokenizado/', cat: 'Materias primas', titulo: 'Oro tokenizado desde España', seo: 'Oro tokenizado desde España', nombre: 'Oro',
    intro: 'Un token de oro te da un derecho sobre una cantidad de metal que guarda otro. No es lo mismo un lingote con tu nombre que una promesa de recompra.',
    mirar: ['La diferencia entre el precio de compra y el de venta: es un coste, aunque no lo llamen comisión.', 'Dónde está guardado y quién lo comprueba.', 'Si puedes pedir el oro físico y desde qué cantidad.', 'A quién se lo puedes vender: a veces, solo a quien te lo vendió.'] },
  { ruta: '/espana/credito-privado-tokenizado/', cat: 'Crédito privado', titulo: 'Crédito privado tokenizado desde España', seo: 'Crédito privado tokenizado desde España', nombre: 'Crédito privado',
    intro: 'Prestas dinero a empresas, casi siempre a través de un fondo o una sociedad. Si no devuelven el préstamo, la pérdida te puede llegar a ti.',
    mirar: ['Quién concede los préstamos y si arriesga su propio dinero.', 'Si está pensado para particulares: casi todo este mercado es para profesionales.', 'Cada cuánto puedes salir y con cuánto aviso.', 'Qué ha pasado antes con los impagos.'] },
]);
/* `norma` (24/12/2026): lo que cuentan de la norma local fuentes públicas fechadas. No es una comprobación nuestra en el
   texto oficial ni en los registros, y la página lo dice. */
const PAISES = Object.freeze([
  { ruta: '/mexico/', codigo: 'MX', nombre: 'México', gentilicio: 'desde México', regulador: 'la CNBV', fuentes: ['ugMexico', 'ugCrowd'], norma: [
    'No hay una figura propia de «valor tokenizado». Un token inmobiliario se rige como valor o como operación de una institución de financiamiento colectivo, no por las reglas de criptoactivos.',
    'La CNBV supervisa a las instituciones de tecnología financiera: el 2 de octubre de 2026 operaban 26 de financiamiento colectivo y 51 de pagos electrónicos.',
    'En esa fecha, el registro de «modelos novedosos» de la CNBV, su entorno de pruebas, no recogía ninguna autorización.'] },
  { ruta: '/argentina/', codigo: 'AR', nombre: 'Argentina', gentilicio: 'desde Argentina', regulador: 'la CNV', fuentes: ['metlabsAr', 'ugCrowd'], norma: [
    'La CNV tiene un régimen de prueba para representar valores en token. La Resolución General 1150/2026, vigente desde el 12 de junio, lo amplía y lo prorroga hasta el 31 de diciembre de 2027.',
    'Cada emisión puede usar como mucho cinco proveedores de activos virtuales registrados, y no se puede transferir fuera de ellos ni en protocolos descentralizados.',
    'Los proveedores se inscriben en la CNV por la Ley 27.739. Estar inscrito no es un aval de lo que ofrecen.'] },
  { ruta: '/colombia/', codigo: 'CO', nombre: 'Colombia', gentilicio: 'desde Colombia', regulador: 'la Superintendencia Financiera', fuentes: ['navirdo', 'ugStable'], norma: [
    'No hay ley de criptoactivos ni una licencia propia para estos proveedores: solo obligaciones de información a la UIAF y a la DIAN.',
    'El 15 de diciembre de 2026 se presentó un nuevo proyecto, «Ley Cripto Ya», que crearía un registro a cargo de la Superintendencia Financiera. Es un proyecto, no una ley. El anterior se archivó en junio.'] },
  { ruta: '/chile/', codigo: 'CL', nombre: 'Chile', gentilicio: 'desde Chile', regulador: 'la CMF', fuentes: ['ugCrowd'], norma: [
    'La Ley 21.521 (Ley Fintec) regula las plataformas de financiamiento colectivo y los sistemas alternativos de transacción, que deben registrarse en la CMF.',
    'La CMF dijo en abril de 2026 (Oficio 76656) que un proyecto que reparta rentas de inmuebles y deje negociar sus tokens presta al menos dos de esos servicios.',
    'El 13 de octubre de 2026 su registro no listaba ninguna entidad autorizada como plataforma de financiamiento colectivo.'] },
]);
/* Países de la tabla de /paises/ y /en/tokenised-assets-by-country/. */
const TABLA_PAISES = Object.freeze(['ES', 'PT', 'FR', 'IT', 'DE', 'AT', 'NL', 'BE', 'IE', 'CH', 'GB', 'US', 'CA', 'MX', 'AR', 'CO', 'CL', 'PE', 'BR', 'AE', 'SG', 'HK', 'JP', 'AU']);

/* Textos del plan de producto; la portada (index.html, entre faq:ini y faq:fin) lleva estas mismas. */
const PREGUNTAS = Object.freeze([
  ['¿RWAdar es gratis?', 'Sí. Explorar el catálogo, comparar ofertas y usar la calculadora es gratuito y no requiere registro.'],
  ['¿Puedo invertir directamente en RWAdar?', 'No. RWAdar informa y compara. La inversión se hace siempre en la web oficial de cada oferta.'],
  ['¿Cómo gana dinero RWAdar?', 'Hoy no cobramos nada: ni a ti ni a las plataformas por aparecer mejor. Se sostiene de forma independiente. Si en el futuro hay publicidad o acuerdos comerciales, estarán etiquetados y no alterarán el orden ni la valoración editorial.'],
  ['¿Está regulado lo que aparece aquí?', 'Cada ficha indica la regulación declarada por la plataforma y su fuente. Que una oferta aparezca en RWAdar no significa que sea segura ni adecuada para ti.'],
  ['¿RWAdar me recomienda en qué invertir?', 'No. RWAdar no ofrece asesoramiento financiero personalizado. Te da datos verificados para que decidas con criterio o con tu asesor.'],
]);
const PREGUNTAS_MAS = Object.freeze([
  ['¿Qué significa «Sin confirmar»?', 'Que no hemos encontrado una fuente que lo diga. No significa que no se pueda: significa que no lo sabemos y no lo damos por bueno.'],
  ['¿Cambia lo que puedo contratar si cambio el idioma?', 'No. Manda tu país de residencia. Puedes leer RWAdar en español o en inglés desde cualquier país.'],
  ['¿Para qué sirve la cuenta?', 'Para guardar ofertas y plataformas, estudiar Academy con tu progreso y recibir los avisos que actives. Es gratis y la puedes borrar.'],
  ['¿Cada cuánto se revisan las ofertas?', 'Cada ficha lleva su fecha de revisión. Si caduca, lo avisamos en la propia ficha y dejamos de dar sus cifras por actuales.'],
  ['¿Y si veo un error?', 'Escríbenos a rwadares@gmail.com con la página y la fuente correcta. Lo revisamos y lo corregimos.'],
]);

const archivoDe = ruta => ruta.slice(1) + 'index.html';
const RUTAS = Object.freeze([
  ...GUIAS.map(g => g.ruta), ...INSTITUCIONALES.map(g => g.ruta), '/guias/', '/preguntas/', '/comparar/', '/calculadora/',
  '/espana/', ...ESPANA.map(e => e.ruta), ...PAISES.map(p => p.ruta), '/paises/',
]);
const PAGINA_EN = 'en/tokenised-assets-by-country/index.html';
const DATOS_COMPARAR = 'datos/comparar.json';
const importeYAnios = id => '<label class="comparar-campo coste-campo"><span>Importe <output id="' + id + 'ImporteTxt" for="' + id + 'Importe">1.000 €</output></span><input type="range" id="' + id + 'Importe" min="0" max="8" step="1" value="3"></label>' +
  '<label class="comparar-campo coste-campo"><span>Años <output id="' + id + 'AniosTxt" for="' + id + 'Anios">3</output></span><input type="range" id="' + id + 'Anios" min="1" max="10" step="1" value="3"></label>';
const PAGINAS = Object.freeze(RUTAS.map(archivoDe));

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const corta = d => d.split('-').reverse().join('/');

/* Un subconjunto corto de Markdown: títulos, listas, tablas, negrita, enlaces y <br>. Lo demás se escapa. */
function enLinea(t) {
  return esc(t).replace(/&lt;br&gt;/g, '<br>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((\/[^)\s]*|https:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, (m, txt, url) =>
      url.startsWith('https:') ? '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + txt + ' ↗</a>' : '<a href="' + url + '">' + txt + '</a>');
}
const claveTitulo = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
function markdown(texto) {
  const salida = [];
  for (const bloque of texto.replace(/\r/g, '').trim().split(/\n{2,}/)) {
    const lineas = bloque.split('\n');
    const titulo = /^(#{2,3}) (.+)$/.exec(lineas[0]);
    if (titulo && lineas.length === 1) { const n = titulo[1].length; salida.push('<h' + n + ' id="' + claveTitulo(titulo[2]) + '">' + enLinea(titulo[2]) + '</h' + n + '>'); continue; }
    if (lineas.every(l => /^- /.test(l))) { salida.push('<ul>' + lineas.map(l => '<li>' + enLinea(l.slice(2)) + '</li>').join('') + '</ul>'); continue; }
    if (lineas.every(l => /^\d+\. /.test(l))) { salida.push('<ol>' + lineas.map(l => '<li>' + enLinea(l.replace(/^\d+\. /, '')) + '</li>').join('') + '</ol>'); continue; }
    if (lineas.length > 2 && lineas.every(l => /^\|.*\|$/.test(l))) {
      const celdas = l => l.slice(1, -1).split('|').map(c => c.trim());
      const cab = celdas(lineas[0]);
      salida.push(tabla(cab.map(enLinea), lineas.slice(2).map(l => celdas(l).map(enLinea)))); continue;
    }
    salida.push('<p>' + lineas.map(enLinea).join(' ') + '</p>');
  }
  return salida.join('\n');
}
/* En el móvil cada fila es una tarjeta con el nombre de la columna delante (data-col). */
function tabla(cab, filas, clase = '') {
  const limpio = t => t.replace(/<[^>]+>/g, '');
  return '<div class="tabla-caja"><table class="' + (clase || 'tabla') + '"><thead><tr>' + cab.map(c => '<th scope="col">' + c + '</th>').join('') + '</tr></thead><tbody>' +
    filas.map(f => '<tr>' + f.map((c, i) => i ? '<td data-col="' + limpio(cab[i]) + '">' + c + '</td>' : '<th scope="row">' + c + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
const listaFuentes = (claves, leidas = REVISION) => claves.length ? '<section aria-labelledby="fuentes"><h2 id="fuentes">Fuentes</h2><p>Leídas el ' + corta(leidas) + '.</p><ul class="referencias">' +
  claves.map(k => '<li><a href="' + esc(F[k][1]) + '" target="_blank" rel="noopener noreferrer">' + esc(F[k][0]) + ' ↗</a></li>').join('') + '</ul></section>' : '';
const AVISO = '<p class="aviso">Información general. RWAdar no vende, no recibe tu dinero y no te recomienda en qué invertir. Puedes perder lo que inviertas.</p>';
const SECCION_GUIAS = Object.freeze({ nombre: 'Guías', ruta: '/guias/' });
const SECCION_ESPANA = Object.freeze({ nombre: 'España', ruta: '/espana/' });
const autor = Object.freeze({ '@type': 'Organization', name: 'RWAdar', url: ORIGEN + '/quienes-somos/' });

function construirPaginas(catalogo, { pagina, resumenOferta, TRANSPARENCIA, DISPONIBILIDAD }) {
  const salidas = new Map();
  const poner = (ruta, datos) => salidas.set(archivoDe(ruta), pagina({ ruta, revision: REVISION, tituloBuscador: datos.seo, ...datos }));
  const { sinCifrasEnLaBase, paraComparar } = require('./rwadar-movil/lib/ficha-editorial');
  /* Si la base ya no da las cifras de una oferta (revisión vencida o fuentes que no coinciden), tampoco su mínimo ni su salida. */
  const deTransparencia = o => { const t = TRANSPARENCIA.ofertas[o.slug]; return !t || t.verificadaEl !== o.verificadaEl ? {} : sinCifrasEnLaBase(o) ? { ...t, minimoCorto: '', salidaCorta: '' } : t; };
  const nombreCategoria = c => ({ 'Acciones y capital privado': 'Acciones y capital privado' }[c] || c);

  for (const g of GUIAS) {
    const otras = GUIAS.filter(x => x !== g).slice(0, 4), revisado = g.revisado || REVISION;
    poner(g.ruta, { revision: revisado, titulo: g.titulo, seo: g.seo, descripcion: g.descripcion, seccion: SECCION_GUIAS,
      esquema: { '@type': 'Article', headline: g.titulo, datePublished: REVISION, dateModified: revisado, author: autor, publisher: autor, mainEntityOfPage: ORIGEN + g.ruta },
      contenido: '<p class="fecha-guia">Revisado el <time datetime="' + revisado + '">' + corta(revisado) + '</time></p>' + (g.aviso ? '<p class="aviso">' + esc(g.aviso) + '</p>' : '') +
        '<article class="guia">' + markdown(fs.readFileSync(path.join(FUENTES, g.archivo + '.md'), 'utf8')) + '</article>' + AVISO + listaFuentes(g.fuentes, revisado) +
        '<nav class="mas-guias" aria-label="Más guías"><h2>Sigue por aquí</h2><ul>' + otras.map(x => '<li><a href="' + x.ruta + '">' + esc(x.titulo) + '</a></li>').join('') + '</ul></nav>' });
  }
  for (const g of INSTITUCIONALES) poner(g.ruta, { titulo: g.titulo, seo: g.seo, descripcion: g.descripcion,
    contenido: '<article class="guia">' + markdown(fs.readFileSync(path.join(FUENTES, g.archivo + '.md'), 'utf8')) + '</article>' });

  const tarjetas = lista => '<ul class="guias-lista">' + lista.map(g => '<li><a href="' + g.ruta + '"><strong>' + esc(g.titulo) + '</strong><span>' + esc(g.corto) + '</span></a></li>').join('') + '</ul>';
  poner('/guias/', { titulo: 'Guías para entender la tokenización', seo: 'Guías de tokenización en español', descripcion: 'Guías cortas y en llano para entender los activos tokenizados: qué compras, cómo se sale, qué norma se aplica y qué mirar antes de poner dinero.',
    esquema: { '@type': 'CollectionPage', mainEntity: { '@type': 'ItemList', itemListElement: GUIAS.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.titulo, url: ORIGEN + g.ruta })) } },
    contenido: '<p class="intro">Cortas, en llano y con sus fuentes. Si empiezas de cero, ve en este orden.</p>' + tarjetas(GUIAS) +
      '<section><h2>¿Prefieres un curso?</h2><p><a href="/academy/">RWAdar Academy</a> son 9 lecciones gratis con cuenta. Y en <a href="/aprende/">Aprende</a> tienes la historia en 6 pasos.</p></section>' });

  const dl = lista => '<div class="faq">' + lista.map(([p, r]) => '<details><summary>' + esc(p) + '</summary><p>' + esc(r) + '</p></details>').join('') + '</div>';
  const todas = [...PREGUNTAS, ...PREGUNTAS_MAS];
  poner('/preguntas/', { titulo: 'Preguntas frecuentes', seo: 'Preguntas frecuentes', descripcion: 'Si RWAdar es gratis, cómo gana dinero, si se puede invertir aquí, qué significa «Sin confirmar» y para qué sirve la cuenta.',
    esquema: { '@type': 'FAQPage', mainEntity: todas.map(([p, r]) => ({ '@type': 'Question', name: p, acceptedAnswer: { '@type': 'Answer', text: r } })) },
    contenido: dl(todas) + '<p>¿Quieres más detalle? Lee <a href="/como-gana-dinero/">cómo gana dinero RWAdar</a>, <a href="/metodologia">cómo verificamos</a> o <a href="/guias/">las guías</a>.</p>' });

  /* ---- Ofertas por país ---- */
  const estado = (o, pais) => DISPONIBILIDAD.estadoEnPais(o, pais);
  const filaOferta = (o, pais) => {
    const e = estado(o, pais), t = deTransparencia(o);
    return '<li class="oferta-pais" data-estado="' + e.estado + '"><a href="/ofertas/' + o.slug + '">' + esc(o.titulo) + '</a>' +
      '<span class="oferta-pais-datos">' + esc(o.plataformaNombre) + ' · Mínimo: ' + esc(t.minimoCorto || 'sin confirmar') + ' · Salida: ' + esc(t.salidaCorta || 'sin confirmar') + '</span>' +
      (e.estado === 'con_requisitos' && e.requisito ? '<span class="oferta-pais-req"><strong>Requisito:</strong> ' + esc(e.requisito) + '</span>' : '') +
      '<span class="oferta-pais-fecha">Revisada el ' + corta(o.verificadaEl) + '</span></li>';
  };
  const porTitulo = (a, b) => a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' });
  function gruposPais(lista, pais) {
    const de = (f) => lista.filter(f).sort(porTitulo);
    return {
      disponibles: de(o => o.coleccion === 'principales' && estado(o, pais).estado === 'disponible'),
      requisitos: de(o => o.coleccion === 'principales' && estado(o, pais).estado === 'con_requisitos'),
      reventa: de(o => o.coleccion === 'secundario' && ['disponible', 'con_requisitos'].includes(estado(o, pais).estado)),
      camino: de(o => o.coleccion === 'en_camino' && ['disponible', 'con_requisitos'].includes(estado(o, pais).estado)),
      sinConfirmar: de(o => estado(o, pais).estado === 'sin_confirmar'),
      no: de(o => estado(o, pais).estado === 'no_disponible'),
    };
  }
  const bloque = (tit, sub, lista, pais) => lista.length ? '<section><h2>' + esc(tit) + ' (' + lista.length + ')</h2><p>' + esc(sub) + '</p><ul class="ofertas-pais">' + lista.map(o => filaOferta(o, pais)).join('') + '</ul></section>' : '';
  /* La reventa, junta por plataforma: el requisito y la salida se dicen una vez, no en cada piso. */
  function reventa(lista, pais) {
    if (!lista.length) return '';
    const grupos = new Map();
    for (const o of lista) { const k = o.plataformaNombre.split(' · ')[0]; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(o); }
    return '<section><h2>En reventa entre particulares (' + lista.length + ')</h2><p>Se las compras a otra persona, si vende. El precio es el del día que lo consultamos, y para salir hace falta que alguien te compre.</p>' +
      [...grupos].sort((a, b) => b[1].length - a[1].length).map(([nombre, l]) => {
        const requisitos = [...new Set(l.map(o => estado(o, pais).requisito).filter(Boolean))];
        return '<h3>' + esc(nombre) + ' (' + l.length + ')</h3>' + requisitos.map(q => '<p class="oferta-pais-req"><strong>Requisito:</strong> ' + esc(q) + (requisitos.length === 1 && l.every(o => estado(o, pais).requisito) ? '' : ' (en algunas)') + '</p>').join('') +
          '<ul class="ofertas-pais ofertas-pais--corta">' + l.map(o => '<li><a href="/ofertas/' + o.slug + '">' + esc(o.titulo) + '</a><span>' + esc(deTransparencia(o).minimoCorto || 'Mínimo sin confirmar') + '</span></li>').join('') + '</ul>';
      }).join('') + '</section>';
  }
  const bloques = (g, pais) => bloque('Disponibles', 'Una fuente dice que se pueden contratar. La plataforma siempre comprueba quién eres antes de dejarte entrar.', g.disponibles, pais) +
    bloque('Con requisitos', 'Se puede, si cumples lo que pone en cada una.', g.requisitos, pais) +
    reventa(g.reventa, pais) +
    bloque('Anunciadas, todavía sin canal', 'La empresa ha dicho que llegarán, pero no hemos encontrado dónde se contratan.', g.camino, pais);
  const resto = (g, donde) => '<p class="resto">Además, ' + (g.sinConfirmar.length === 1 ? 'hay 1 oferta' : 'hay ' + g.sinConfirmar.length + ' ofertas') + ' sin confirmar ' + donde + ' y ' + g.no.length + ' que no ' + (g.no.length === 1 ? 'está' : 'están') + ' disponible' + (g.no.length === 1 ? '' : 's') + '. Las tienes en <a href="/ofertas/">todas las ofertas</a>.</p>';
  const listaEsquema = g => [...g.disponibles, ...g.requisitos, ...g.reventa].map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.titulo, url: ORIGEN + '/ofertas/' + o.slug }));
  const esquemaLista = g => ({ '@type': 'CollectionPage', mainEntity: { '@type': 'ItemList', itemListElement: listaEsquema(g) } });
  const accesibles = g => g.disponibles.length + g.requisitos.length + g.reventa.length;
  const pie = '<p class="aviso">Estar en la lista no es una recomendación. Confirma las condiciones en la web oficial antes de poner dinero.</p>';

  const es = gruposPais(catalogo.ofertas, 'ES');
  poner('/espana/', { titulo: 'Activos tokenizados que puedes contratar desde España', seo: 'Activos tokenizados que contratar desde España', revision: catalogo.revision,
    descripcion: accesibles(es) + ' ofertas de activos tokenizados a las que se puede acceder desde España, con su mínimo, su salida y sus requisitos. Cada una con su fuente y su fecha.',
    esquema: esquemaLista(es),
    contenido: '<p class="intro">' + accesibles(es) + ' ofertas a las que un residente en España puede acceder según sus fuentes: ' + es.disponibles.length + ' disponibles, ' + es.requisitos.length + ' con requisitos y ' + es.reventa.length + ' en reventa entre particulares.</p>' +
      '<nav class="por-tipo" aria-label="Por tipo de activo"><h2>Por tipo de activo</h2><ul>' + ESPANA.map(e => { const n = accesibles(gruposPais(catalogo.ofertas.filter(o => o.categoria === e.cat), 'ES'));
        return '<li><a href="' + e.ruta + '">' + esc(e.nombre) + ' <span>' + n + '</span></a></li>'; }).join('') + '</ul></nav>' +
      bloques(es, 'ES') + resto(es, 'para España') + pie +
      '<section><h2>Antes de elegir</h2><ul><li><a href="/aprende/disponible-en-espana/">Qué significa «disponible en España»</a></li><li><a href="/guias/como-leer-una-ficha-rwa/">Cómo leer una ficha paso a paso</a></li><li><a href="/comparar/">Compara hasta tres ofertas</a></li></ul></section>' });
  for (const e of ESPANA) {
    const g = gruposPais(catalogo.ofertas.filter(o => o.categoria === e.cat), 'ES'), n = accesibles(g);
    poner(e.ruta, { titulo: e.titulo, seo: e.seo, revision: catalogo.revision, seccion: SECCION_ESPANA,
      descripcion: e.intro.length > 150 ? e.intro.slice(0, 150).replace(/\s+\S*$/, '') + '…' : e.intro, esquema: esquemaLista(g),
      contenido: '<p class="intro">' + esc(e.intro) + '</p><p>' + (n === 1 ? 'Hoy hay 1 oferta' : 'Hoy hay ' + n + ' ofertas') + ' de este tipo a las que se puede acceder desde España según sus fuentes.</p>' + bloques(g, 'ES') + resto(g, 'para España') +
        '<section><h2>Qué mirar antes</h2><ul>' + e.mirar.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + (e.guia ? '<p>Lee también: <a href="' + e.guia[0] + '">' + esc(e.guia[1]) + '</a>.</p>' : '') + '</section>' + pie });
  }
  for (const p of PAISES) {
    const g = gruposPais(catalogo.ofertas, p.codigo), n = accesibles(g);
    poner(p.ruta, { titulo: 'Activos tokenizados ' + p.gentilicio, seo: 'Activos tokenizados ' + p.gentilicio, revision: catalogo.revision, seccion: { nombre: 'Por país', ruta: '/paises/' },
      descripcion: 'Radar de activos tokenizados para residentes en ' + p.nombre + ': qué ofertas admiten tu país según sus fuentes, con qué requisitos y qué falta por comprobar.', esquema: esquemaLista(g),
      contenido: '<p class="intro">' + (n === 1 ? 'Hay 1 oferta' : 'Hay ' + n + ' ofertas') + ' en RWAdar cuyas fuentes admiten a residentes en ' + p.nombre + ', casi siempre con requisitos.</p>' +
        '<p class="aviso">Esta página es informativa. Sabemos lo que dicen las plataformas sobre los países que admiten; <strong>no hemos comprobado la normativa de ' + p.nombre + ' en sus textos oficiales ni los registros de ' + esc(p.regulador) + '</strong>. Que una plataforma acepte tu país no significa que esté autorizada allí.</p>' +
        bloques(g, p.codigo) + resto(g, 'para ' + p.nombre) +
        '<section aria-labelledby="norma"><h2 id="norma">Qué se sabe de la norma en ' + esc(p.nombre) + '</h2><p>Lo cuentan las fuentes de abajo, con su fecha. No es asesoramiento legal.</p><ul>' + p.norma.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></section>' +
        '<section><h2>Qué puedes hacer ahora</h2><ul><li>Elige ' + p.nombre + ' como tu país en <a href="/">la portada</a> y verás el catálogo con tu estado.</li><li>Lee <a href="/aprende/activos-tokenizados-que-son/">qué compras de verdad con un token</a>.</li><li>Pregunta a la plataforma qué entidad firmaría contigo y quién la supervisa.</li></ul></section>' + listaFuentes(p.fuentes, '2026-12-24') + pie });
  }

  /* ---- Tabla de países, en español y en inglés ---- */
  const cuenta = codigo => { const n = { disponible: 0, con_requisitos: 0, sin_confirmar: 0, no_disponible: 0 }; for (const o of catalogo.ofertas) if (o.coleccion !== 'en_camino') n[estado(o, codigo).estado]++; return n; };
  const total = catalogo.ofertas.filter(o => o.coleccion !== 'en_camino').length;
  const propia = codigo => codigo === 'ES' ? '/espana/' : (PAISES.find(p => p.codigo === codigo) || {}).ruta;
  const tablaPaises = lengua => tabla(lengua === 'en' ? ['Country of residence', 'Available', 'With requirements', 'Unconfirmed', 'Not available'] : ['País de residencia', 'Disponibles', 'Con requisitos', 'Sin confirmar', 'No disponibles'],
    TABLA_PAISES.map(c => { const n = cuenta(c), nombre = esc(DISPONIBILIDAD.nombrePais(c, lengua)); return [lengua === 'es' && propia(c) ? '<a href="' + propia(c) + '">' + nombre + '</a>' : nombre, n.disponible, n.con_requisitos, n.sin_confirmar, n.no_disponible].map(String); }), 'tabla-numeros');
  poner('/paises/', { titulo: 'Activos tokenizados por país de residencia', seo: 'Activos tokenizados por país', revision: catalogo.revision,
    descripcion: 'Cuántas ofertas tokenizadas admiten a residentes en cada país según sus fuentes: disponibles, con requisitos, sin confirmar y no disponibles.', alternaEn: '/en/tokenised-assets-by-country/',
    contenido: '<p class="intro">Lo que puedes contratar depende de dónde vives, no del idioma en que lees. De las ' + total + ' ofertas del catálogo que están en marcha, esto es lo que dicen sus fuentes en cada país.</p>' + tablaPaises('es') +
      '<p>«Sin confirmar» significa que no hemos encontrado una fuente que lo diga. ¿No está tu país? Elígelo en <a href="/">la portada</a>: el catálogo tiene todos.</p>' + pie });
  const cuerpoEn = '<p class="intro">What you can buy depends on where you live, not on the language you read. Of the ' + total + ' live offers in the RWAdar catalogue, this is what their own sources say for each country of residence.</p>' + tablaPaises('en') +
    '<section><h2>How to read this table</h2><ul><li><strong>Available:</strong> a source says residents of that country can apply. The platform still checks who you are.</li><li><strong>With requirements:</strong> you can apply if you meet extra conditions, such as being a professional investor.</li><li><strong>Unconfirmed:</strong> we have not found a source that says so. It does not mean yes and it does not mean no.</li><li><strong>Not available:</strong> the source excludes that country.</li></ul></section>' +
    '<section><h2>See the offers</h2><p>Choose your country on <a href="/">the home page</a>, or browse <a href="/en/ofertas/">all offers</a> and <a href="/en/plataformas/">all platforms</a> in English.</p></section>' +
    '<p class="aviso">General information. RWAdar does not sell, does not hold your money and does not tell you what to invest in. You can lose what you invest. Check the terms on the official site first.</p>';
  const EN = { titulo: 'Tokenised assets by country of residence', descripcion: 'How many tokenised real-world asset offers accept residents of each country, according to their own sources, and how many are still unconfirmed.' };
  const { paginaIngles, crearTraductor } = require('./rwadar-fichas-en');
  const base = JSON.parse(fs.readFileSync(path.join(RAIZ, 'rwadar-fichas-en.json'), 'utf8'));
  const enBruto = pagina({ ruta: '/paises/', revision: catalogo.revision, titulo: EN.titulo, tituloBuscador: EN.titulo, descripcion: EN.descripcion, alternaEn: '/en/tokenised-assets-by-country/', contenido: '@@CUERPO@@' });
  const traductor = crearTraductor({ ...base, [EN.titulo]: EN.titulo, [EN.titulo + ' · RWAdar']: EN.titulo + ' · RWAdar', [EN.descripcion]: EN.descripcion, [EN.descripcion.slice(0, 159)]: EN.descripcion.slice(0, 159), '@@CUERPO@@': '@@CUERPO@@' });
  const traducida = paginaIngles('paises/index.html', enBruto, new Set(), traductor);
  if (!traducida) throw new Error('A /en/tokenised-assets-by-country/ le falta alguna traducción de la cabecera o el pie (rwadar-fichas-en.json): ' + [...traductor.faltan].slice(0, 12).join(' | '));
  salidas.set(PAGINA_EN, traducida.split(ORIGEN + '/en/paises/').join(ORIGEN + '/en/tokenised-assets-by-country/').split('"url":"' + ORIGEN + '/paises/"').join('"url":"' + ORIGEN + '/en/tokenised-assets-by-country/"').replace('@@CUERPO@@', () => cuerpoEn));

  /* ---- Comparador ---- */
  const primera = (o, re) => { const r = (o.documentacion.referencias || []).filter(x => re.test(x.etiqueta) && !/rentab|rendim/i.test(x.etiqueta)); return r.length ? r[r.length - 1].valor : ''; };
  /* Texto corto para una celda: hasta el final de la primera frase o, si es larga, cortado en palabra con «…». */
  const breve = (t, max = 170) => { let x = String(t || '').trim(); if (!x) return ''; x = x[0].toUpperCase() + x.slice(1); const punto = x.search(/\.\s+[A-ZÁÉÍÓÚ¿]/); if (punto > 40 && punto < max) return x.slice(0, punto + 1);
    return x.length <= max ? x : x.slice(0, max).replace(/[\s,;:(]+\S*$/, '') + '… Sigue en la ficha.'; };
  const datos = catalogo.ofertas.slice().sort(porTitulo).map(o => {
    const t = deTransparencia(o), d = o.documentacion || {}, r = resumenOferta(o, catalogo.plataformas, new Date(o.verificadaEl + 'T12:00:00Z'));
    const adquiere = /Qué se adquiere: ([\s\S]+)$/.exec(d.descripcion || '');
    const dato = { slug: o.slug, titulo: o.titulo, plataforma: o.plataformaNombre, estadoRevision: o.estadoRevision, categoria: nombreCategoria(o.categoria), coleccion: o.coleccion, url: o.url, revisada: o.verificadaEl,
      caduca: new Date(Date.parse(o.verificadaEl + 'T00:00:00Z') + (o.vigenciaDias || 15) * 864e5).toISOString().slice(0, 10),
      adquiere: breve(adquiere && adquiere[1]), minimo: t.minimoCorto || '', salida: t.salidaCorta || '',
      costes: r.costes && !/no documentados|Confirma/i.test(r.costes.texto) ? breve(r.costes.texto.replace(/^(?:Comisi(?:ones|ón)|Costes)[^:]{0,40}: /, ''), 190) : '', coste: require('./rwadar-movil/lib/ficha-editorial').costePartes(o, r) || undefined, custodia: breve(primera(o, /^(custodia|depositario)/i)),
      supervision: t.supervisada ? breve(t.supervisada.motivo, 200) : '',
      documentacion: { disponibilidad: d.disponibilidad || null } };
    return sinCifrasEnLaBase(o) ? paraComparar({ ...dato, cifrasPendientes: true }) : dato;
  });
  salidas.set(DATOS_COMPARAR, JSON.stringify({ revision: catalogo.revision, ofertas: datos }) + '\n');
  poner('/comparar/', { titulo: 'Compara hasta tres ofertas', seo: 'Comparador de ofertas tokenizadas', revision: catalogo.revision, descripcion: 'Pon hasta tres ofertas tokenizadas lado a lado: si puedes contratarlas desde tu país, mínimo, costes, salida, custodia y supervisión. Sin registro.',
    scripts: ['assets/disponibilidad-pais-20261127.js', 'assets/ficha-editorial-20261022.js', 'assets/comparar-20261223.js'],
    contenido: '<p class="intro">Elige dos o tres ofertas y tu país de residencia. Se ve lo mismo de cada una, y lo que no hemos podido comprobar pone «Sin confirmar».</p>' +
      '<div id="comparar" class="comparar" data-datos="/' + DATOS_COMPARAR + '"><form class="comparar-form" id="compararForm"><label class="comparar-campo">Tu país de residencia<select id="compararPais"></select></label>' +
      [1, 2, 3].map(n => '<label class="comparar-campo">Oferta ' + n + (n === 3 ? ' (opcional)' : '') + '<select id="compararO' + n + '"><option value="">Elige una oferta</option></select></label>').join('') + importeYAnios('comparar') + '</form>' +
      '<p class="comparar-estado" id="compararEstado" role="status">Cargando las ofertas…</p><div id="compararTabla"></div>' +
      '<p class="comparar-acciones" id="compararAcciones" hidden><button type="button" class="boton" id="compararCopiar">Copiar el enlace de esta comparación</button></p></div>' +
      '<noscript><p>El comparador necesita JavaScript. Sin él, puedes abrir <a href="/ofertas/">las fichas de las ofertas</a> una a una.</p></noscript>' + pie });
  /* La calculadora de coste (25/12/2026, versión 22 del prototipo de Víctor): los mismos datos que el comparador. */
  poner('/calculadora/', { titulo: 'Lo que te cuesta, en euros', seo: 'Calculadora de costes de ofertas tokenizadas', revision: catalogo.revision, descripcion: 'Pon tu importe y tus años y mira cuánto cuesta cada oferta tokenizada que publica sus comisiones: al entrar, cada año y al salir. Sin registro.',
    scripts: ['assets/disponibilidad-pais-20261127.js', 'assets/ficha-editorial-20261022.js', 'assets/coste-20261225.js'],
    contenido: '<p class="intro">Pon tu importe y tus años. Sumamos lo que publica la fuente de cada oferta: al entrar, cada año y al salir. Lo que no publica pone «Sin confirmar» y no cuenta como cero.</p>' +
      '<div id="coste" class="comparar coste" data-datos="/' + DATOS_COMPARAR + '"><form class="comparar-form coste-form" id="costeForm">' + importeYAnios('coste') +
      '<label class="comparar-campo">Tu país de residencia<select id="costePais"></select></label></form>' +
      '<p class="comparar-estado" id="costeEstado" role="status">Cargando las ofertas…</p><div id="costeLista"></div></div>' +
      '<p class="nota">Es una cuenta sencilla sobre lo que pones: no supone que tu inversión suba o baje, ni incluye impuestos o el coste de la red. Donde la fuente da un tope, contamos el tope. No es una recomendación.</p>' +
      '<p><a href="/comparar/">Compara hasta tres ofertas</a> · <a href="/#calculadora">Calcula lo que cobrarías</a></p>' +
      '<noscript><p>La calculadora necesita JavaScript. Sin él, el coste de cada oferta está en <a href="/ofertas/">su ficha</a>.</p></noscript>' + pie });
  return salidas;
}

module.exports = { PAGINAS, PAGINA_EN, DATOS_COMPARAR, RUTAS, GUIAS, ESPANA, PAISES, PREGUNTAS, construirPaginas, markdown };
