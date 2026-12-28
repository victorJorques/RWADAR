'use strict';

// Páginas de consulta y RSS derivados del snapshot íntegro leído de Supabase.
// No interpreta la presencia de una ficha como elegibilidad ni oferta abierta.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { parse } = createRequire(path.join(__dirname,'rwadar-app/package.json'))('acorn');
const { validarLotePublicoV2, MANIFIESTO_CATALOGO_V2 } = require('./rwadar-movil/lib/contrato-catalogo');
const permitidas = require('./rwadar-fichas-manifiesto');
const { cargarActivosEditoriales } = require('./rwadar-ofertas-editoriales');
const { paginasAcademy } = require('./rwadar-academy');
const { resumenOferta, sinCifrasEnLaBase, tituloVigente, costeCorto, costePartes, costeEnEuros, rotuloReferencia } = require('./rwadar-movil/lib/ficha-editorial');
const DISPONIBILIDAD = require('./rwadar-movil/lib/disponibilidad-pais');
// Transparencia de cada oferta (validada por rwadar-editorial-source/ofertas/transparencia.mjs).
const TRANSPARENCIA = JSON.parse(fs.readFileSync(path.join(__dirname,'rwadar-editorial-source/ofertas/transparencia.json'),'utf8'));
const PAGINAS_CONTENIDO = require('./rwadar-paginas');
const RAIZ = __dirname;
const SITIO = path.join(RAIZ, 'rwadar-site');
const ORIGEN = 'https://rwadar.app';
const CSS = 'assets/fichas-20261022.css';
const JS = 'assets/ficha-pagina-20261022.js';
const COMPARTIDO = 'assets/ficha-editorial-20261022.js';
const ORIGINAL = ' data-idioma-fuente="es" lang="es" translate="no"';
const esc = valor => String(valor ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = valor => JSON.stringify(valor).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const slug = texto => String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fecha = valor => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(valor))) return null;
  const instante=Date.parse(valor+'T00:00:00Z');
  return Number.isFinite(instante) && new Date(instante).toISOString().slice(0,10)===valor ? valor : null;
};
const corta = valor => fecha(valor) ? valor.split('-').reverse().join('/') : 'Sin fecha publicada';
const enlace = valor => { try {
  const u = new URL(valor);
  return u.protocol === 'https:' && !u.username && !u.password && !/(^|\.)claude\.ai$/i.test(u.hostname) ? u.href : null;
} catch { return null; } };
const rutaOferta = o => '/ofertas/' + o.slug;
const rutaPlataforma = p => '/plataformas/' + p.slug;
// «Marketplace» es un valor fijo del catálogo (rwa_actor); se lee «Mercado de compraventa»
// (LISTA-FINAL fila 19), como en la web. El valor de la base no cambia.
const tipoEmpresaVisible = t => t === 'Marketplace' ? 'Mercado de compraventa' : t;
/* Una consulta técnica (una API o una respuesta en JSON) sirve para comprobar
   un dato, pero no es una página para personas: abrirla da un error o datos en
   bruto. No se enlaza; se lee «Consulta técnica» con su fecha (QA 04/11/2026,
   n.º 12). La misma regla está en la web (rwadar-20260820.js) y en ficha-pagina. */
function consultaTecnica(url) {
  try {
    const u = new URL(String(url));
    return /(?:^|\/)api(?:\/|$)/i.test(u.pathname) || /\.json$/i.test(u.pathname) ||
      /(?:^|&)(?:format|output)=json(?:&|$)/i.test(u.search.slice(1));
  } catch { return false; }
}
const desescapa = t => String(t).replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
function sinEnlacesTecnicos(html, fechaDe = () => null) {
  return String(html).replace(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>(?: <span>· consultada el (\d{2}\/\d{2}\/\d{4})<\/span>)?/g,
    (todo, href, interior, consultada) => {
      const url = desescapa(href);
      if (!consultaTecnica(url)) return todo;
      // El título (ya escapado) se conserva; «Abrir fuente», «Fuente ↗» y la flecha, no.
      const titulo = interior.replace(/<[^>]*>/g, '').replace(/\s*↗\s*$/, '').trim()
        .replace(/^(?:Abrir fuente|Ver fuente|Fuente)(?:\s·\s|$)/, '').trim();
      const f = consultada || (fecha(fechaDe(url)) ? corta(fechaDe(url)) : '');
      return '<span class="consulta-tecnica">' + (titulo ? titulo + ' · ' : '') + '<span>Consulta técnica</span>' + (f ? ' · ' + f : '') + '</span>';
    });
}

function leerBloquesCatalogo(codigo) {
  const ast = parse(codigo, {ecmaVersion:'latest'});
  const nombres = new Set(['P','FUERA','EMI']);
  assert(ast.body.every(n => n.type==='ExpressionStatement' && n.directive==='use strict' ||
    n.type==='VariableDeclaration' && n.kind==='const' && n.declarations.length===1 &&
    n.declarations[0].id.type==='Identifier' && nombres.has(n.declarations[0].id.name)),
    'El snapshot solo admite las tres declaraciones de datos del catálogo');
  const literal = nodo => {
    assert(nodo,'El catálogo no admite huecos en sus literales');
    if (nodo.type==='Literal') {
      assert(nodo.value===null || ['string','boolean','number'].includes(typeof nodo.value),
        'El catálogo solo admite datos literales');
      assert(typeof nodo.value!=='number' || Number.isFinite(nodo.value),'Número de catálogo no válido');
      return nodo.value;
    }
    if (nodo.type==='UnaryExpression' && nodo.operator==='-' && nodo.argument.type==='Literal' &&
      typeof nodo.argument.value==='number') return -nodo.argument.value;
    if (nodo.type==='ArrayExpression') return nodo.elements.map(literal);
    assert(nodo.type==='ObjectExpression','El catálogo no puede ejecutar expresiones');
    const claves = new Set();
    return Object.fromEntries(nodo.properties.map(p=>{
      assert(p.type==='Property' && p.kind==='init' && !p.method && !p.computed && !p.shorthand,
        'El catálogo solo admite propiedades de datos');
      const clave = p.key.type==='Identifier' ? p.key.name : p.key.value;
      assert(typeof clave==='string' && !['__proto__','constructor','prototype'].includes(clave) && !claves.has(clave),
        'Propiedad de catálogo no válida');
      claves.add(clave);
      return [clave,literal(p.value)];
    }));
  };
  const leer = nombre => {
    const nodos = ast.body.filter(n=>n.type==='VariableDeclaration').flatMap(n=>n.declarations)
      .filter(n=>n.id.type==='Identifier' && n.id.name===nombre);
    assert(nodos.length===1 && nodos[0].init?.type==='ArrayExpression','Falta el bloque único ' + nombre);
    return literal(nodos[0].init);
  };
  return {plataformas:leer('P'),ofertas:leer('EMI'),fuera:leer('FUERA')};
}

function validarCatalogoSnapshot({plataformas,ofertas,fuera}, {
  hoy = new Date(), manifiesto = MANIFIESTO_CATALOGO_V2, paginasPermitidas = permitidas,
} = {}) {
  const lote = validarLotePublicoV2(
    plataformas.map(p=>({...p,nombre:p.n,revision_id:p.revisionId,verificacion_local:p.verificacionLocal})),
    ofertas.map(o=>({...o,revision_id:o.revisionId,plataforma_slug:o.plataformaSlug,
      plataforma_nombre:o.plataformaNombre,verificada_el:o.verificadaEl,vigencia_dias:o.vigenciaDias,
      estado_revision:o.estadoRevision,fuentes_actuales:o.fuentesActuales,disponible_es:o.disponibleEs})),
    {hoy,manifiesto,permitirAmpliacion:true,permitirCaducado:true});
  assert(plataformas.every(p=>enlace(p.web)) && ofertas.every(o=>enlace(o.url)),
    'El catálogo contiene enlaces de proveedor no válidos');
  assert(Array.isArray(fuera) && fuera.length===paginasPermitidas.filter(n=>n.startsWith('fuera-del-radar/')).length &&
    new Set(fuera.map(f=>slug(f.n))).size===fuera.length && fuera.every(f=>slug(f.n) &&
      typeof f.badge==='string' && f.badge.trim() && typeof f.why==='string' && f.why.trim() &&
      Array.isArray(f.fuentes) && f.fuentes.length>0 && f.fuentes.every(s=>enlace(s.url))),
    'Los descartes no corresponden al manifiesto cerrado o carecen de fuentes');
  return {plataformas,ofertas,fuera,revision:lote.fecha,manifiesto:lote.manifiesto};
}

function leerCatalogo(raiz = RAIZ, opciones) {
  return validarCatalogoSnapshot(leerBloquesCatalogo(fs.readFileSync(
    path.join(raiz,'rwadar-site/assets/catalogo-publico-20261022.js'),'utf8')),opciones);
}

function validarRutasCatalogo(catalogo, paginasPermitidas = permitidas) {
  assert(Array.isArray(paginasPermitidas) && new Set(paginasPermitidas).size===paginasPermitidas.length &&
    paginasPermitidas.every(n=>/^(?:(?:ofertas|plataformas|fuera-del-radar)\/[a-z0-9]+(?:-[a-z0-9]+)*\.html|(?:metodologia|cambios)\.html|novedades\.xml)$/.test(n)),
    'Manifiesto cerrado de rutas no válido');
  assert(![...catalogo.ofertas,...catalogo.plataformas].some(x=>x.slug==='index'),'«index» está reservado para los índices');
  const rutas = ['cambios.html','metodologia.html','novedades.xml',
    ...catalogo.plataformas.map(p=>'plataformas/'+p.slug+'.html'),
    ...catalogo.ofertas.map(o=>'ofertas/'+o.slug+'.html'),
    ...catalogo.fuera.map(f=>'fuera-del-radar/'+slug(f.n)+'.html')];
  assert.deepEqual(rutas.sort(),[...paginasPermitidas].sort(),
    'Las páginas deben coincidir con el manifiesto cerrado revisado');
  return rutas;
}

function fuentes(lista) {
  const vistas = new Set();
  return '<ul class="fuentes">' + lista.filter(Boolean).map(f => typeof f === 'string' ? {url:f} : f)
    .filter(f => enlace(f.url) && !vistas.has(f.url) && vistas.add(f.url)).map(f =>
      '<li><a href="' + esc(enlace(f.url)) + '" target="_blank" rel="noopener noreferrer">' +
      esc(f.titulo || new URL(f.url).hostname) + ' ↗</a>' + (f.consultadaEl ?
        ' <span>· consultada el ' + esc(corta(f.consultadaEl)) + '</span>' : '') + '</li>').join('') + '</ul>';
}

/* Compartir (01/12/2026, petición de Víctor): el botón «Compartir» al principio de cada ficha de oferta y plataforma,
   que despliega WhatsApp, Correo y Copiar enlace con sus iconos. El mismo HTML que la web principal
   (assets/compartir-20261201.js); se abre sin JavaScript y «Copiar enlace» lo atiende ese mismo archivo. */
const { html: compartirHtmlComun } = require('./rwadar-site/assets/compartir-20261201.js');
const compartirHtml = (url, titulo) => compartirHtmlComun({ url, titulo });

const CABECERA = require('./rwadar-cabecera');
const seccionDeRuta = r => (/^\/ofertas\//.test(r) ? 'ofertas' : /^\/(?:plataformas|fuera-del-radar)\//.test(r) ? 'plataformas' : r === '/comparar/' ? 'comparar' : r === '/guias/' ? 'guias' : r === '/cambios' ? 'cambios' : '');
function pagina({titulo,descripcion,ruta,contenido,revision,imagen='/og.png',organizacion,oferta,seccion,tituloBuscador,esquema,scripts=[],alternaEn,activa}) {
  /* tituloBuscador: el <title> pensado para lo que la gente busca (06/12/2026);
     el h1, og:title y JSON-LD siguen con el título de la ficha. */
  const base = tituloBuscador && tituloBuscador.length <= 55 ? tituloBuscador : titulo;
  const tituloPestana = (base.length > 55 ? base.slice(0,54).trimEnd() + '…' : base) + ' · RWAdar';
  const descripcionMeta = descripcion.replace(/\s+/g,' ').slice(0,159);
  // n.º 12: las consultas técnicas no se enlazan; su fecha es la de la consulta.
  const refsFuente = (oferta && oferta.documentacion && oferta.documentacion.referencias) || [];
  contenido = sinEnlacesTecnicos(contenido, url => refsFuente.filter(r => enlace(r.fuente) === url)
    .map(r => r.fechaConsulta).filter(fecha).sort().at(-1) || oferta?.documentacion?.revisadaEl || revision);
  const datos = { '@context':'https://schema.org','@type':'WebPage',url:ORIGEN+ruta,
    name:titulo,description:descripcionMeta,inLanguage:'es',dateModified:revision,
    isPartOf:{'@type':'WebSite',name:'RWAdar',url:ORIGEN+'/'},...(esquema || {}),
    ...(organizacion ? {about:{'@type':'Organization',name:organizacion.nombre,
      ...(enlace(organizacion.url) ? {url:enlace(organizacion.url)} : {})}} : {}),
    breadcrumb:{'@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:'Inicio',item:ORIGEN+'/'},
      ...(seccion ? [{'@type':'ListItem',position:2,name:seccion.nombre,item:ORIGEN+seccion.ruta}] : []),
      {'@type':'ListItem',position:seccion ? 3 : 2,name:titulo,item:ORIGEN+ruta}]}};
  return '<!doctype html>\n<html lang="es"><head><meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
    '<title>'+esc(tituloPestana)+'</title><meta name="description" content="'+esc(descripcionMeta)+'">\n' +
    '<link rel="canonical" href="'+ORIGEN+ruta+'">'+(alternaEn ? '<link rel="alternate" hreflang="es" href="'+ORIGEN+ruta+'"><link rel="alternate" hreflang="en" href="'+ORIGEN+alternaEn+'"><link rel="alternate" hreflang="x-default" href="'+ORIGEN+ruta+'">' : '')+'<link rel="icon" href="/icono-192.png">\n' +
    '<meta property="og:type" content="article"><meta property="og:title" content="'+esc(titulo)+'">\n' +
    '<meta property="og:description" content="'+esc(descripcionMeta)+'"><meta property="og:url" content="'+ORIGEN+ruta+'">\n' +
    '<meta property="og:image" content="'+ORIGEN+imagen+'"><meta name="theme-color" content="#10100e">\n' +
    // Vista previa grande también en X y apps que solo leen twitter:card (QA 04/11/2026, n.º 29).
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<link rel="alternate" type="application/rss+xml" title="Novedades de RWAdar" href="/novedades.xml">\n' +
    '<script src="/assets/idioma-previo-20261104.js" data-idioma-en="/assets/idioma-en-20261022.js"></script><link rel="stylesheet" href="/'+CSS+'"><link rel="stylesheet" href="/assets/idioma-20261022.css">'+CABECERA.ENLACE_CSS+(organizacion ? '<link rel="stylesheet" href="/assets/compartir-20261201.css">' : '')+'\n<script type="application/ld+json">'+json(datos)+'</script>\n' +
    (oferta ? '<script src="/'+COMPARTIDO+'" defer></script>\n' : '') +
    '<script src="/assets/idioma-20261022.js" defer></script><script src="/assets/idioma-web-20261022.js" defer></script>\n'+
    (organizacion ? '<script src="/assets/compartir-20261201.js" defer></script>\n' : '') +
    (oferta ? '<script src="/'+JS+'" defer></script>\n' : '') +
    scripts.map(x=>'<script src="/'+x+'" defer></script>\n').join('') +
    CABECERA.ENLACE_JS + '\n</head><body><a class="saltar" href="#contenido">Saltar al contenido</a>' + CABECERA.cabecera({abajo: false, activa: activa || (organizacion ? (oferta ? 'ofertas' : 'plataformas') : seccionDeRuta(ruta))}) +
    '<main id="contenido"'+(organizacion ? ' data-ficha-consulta' : ' data-idioma-documental="es"')+(oferta ? ' data-oferta="'+esc(json(oferta))+'"' : '')+'><nav class="x-migas" aria-label="Dónde estás"><a href="/">Inicio</a><span aria-hidden="true">/</span>'+(seccion ? '<a href="'+(seccion.ruta==='/ofertas/' ? '/#emisiones' : seccion.ruta)+'">'+esc(seccion.nombre)+'</a><span aria-hidden="true">/</span>' : '')+'<span'+ORIGINAL+'>'+esc(titulo)+'</span></nav>' +
    (oferta ? '' : '<h1'+(organizacion ? ORIGINAL : '')+'>'+esc(titulo)+'</h1>'+(organizacion ? compartirHtml(ORIGEN+ruta,titulo) : ''))+contenido+'</main>' + CABECERA.pie({ extra: [['Novedades por RSS','/novedades.xml'],['Descargar los datos','/rwadar.csv']] }) + CABECERA.barraAbajo(activa || (organizacion ? 'ofertas' : seccionDeRuta(ruta))) + '</body></html>\n';
}

const riesgos = '<section aria-labelledby="riesgos"><h2 id="riesgos">Antes de invertir</h2><ul class="riesgos">' +
  '<li><strong>Pérdida:</strong> puedes perder el dinero invertido y lo que esperabas ganar.</li>' +
  '<li><strong>Salida:</strong> la reventa depende de compradores; tokenizar no garantiza liquidez.</li>' +
  '<li><strong>Custodia:</strong> comprueba quién guarda el activo y qué derecho te da.</li>' +
  '<li><strong>Supervisión:</strong> que la plataforma esté registrada no cubre todos sus productos ni confirma que tú puedas invertir.</li></ul></section>';

/* «Se contrata hoy desde España» (la primera comprobación de transparencia):
   oferta principal, disponibleEs verdadero y acceso desde España con fuente. */
function accesoContratable(o,r) {
  const acceso = r.accesoEspana.estado==='si' && enlace(r.accesoEspana.fuente) ? {url:r.accesoEspana.fuente,fecha:r.accesoEspana.consultadaEl} : null;
  return {acceso, contratable:o.coleccion==='principales' && o.disponibleEs===true && Boolean(acceso)};
}
const resumenDeLaRevision = (o,catalogo) => resumenOferta(o,catalogo.plataformas,new Date(o.verificadaEl+'T12:00:00Z'));
/* «La entidad que la ofrece está autorizada por un supervisor de la UE e
   inscrita en la CNMV» (comprobación editorial de transparencia.json, de la
   misma revisión). Falla cerrado: sin entrada de esa fecha, no consta. */
const supervisadaCumple = o => { const t = TRANSPARENCIA.ofertas[o.slug];
  return Boolean(t && t.verificadaEl===o.verificadaEl && t.supervisada && t.supervisada.cumple===true); };
/* Revisión legal del 06/11/2026, punto 5.3: «Ver en la plataforma oficial» solo donde «Se
   contrata hoy desde España» es «Sí» Y la entidad que la ofrece está
   supervisada («supervisada» en «Sí»): la revisión nombra las dos condiciones.
   En las demás fichas, el enlace al proveedor dice que se sale de RWAdar.
   ficha-pagina lo cambia también si al abrir la página «Se contrata hoy desde
   España» pasa a «No». */
const SALIR_AL_PROVEEDOR = 'Ir a la web del proveedor (sales de RWAdar)';
const verOfertaEnProveedor = (o,catalogo) => accesoContratable(o,resumenDeLaRevision(o,catalogo)).contratable && supervisadaCumple(o);

/* «Transparencia: lo que hemos comprobado», como en la ficha de la web. Falla
   cerrado: sin entrada con la misma verificadaEl, no hay datos a favor y las
   dos comprobaciones editoriales salen en «No». Lo que depende de «hoy»
   (contratable, mínimo y salida, vigencia) lo vuelve a mirar ficha-pagina al
   abrir la página. Solo el texto de transparencia.json y los datos del
   catálogo van como texto de la fuente; lo que escribe RWAdar se traduce. */
function transparenciaOferta(o,catalogo) {
  const t = TRANSPARENCIA.ofertas[o.slug], e = t && t.verificadaEl === o.verificadaEl ? t : null;
  const r = resumenDeLaRevision(o,catalogo);
  const texto = Object.fromEntries(TRANSPARENCIA.criterios.map(c=>[c.id,c.texto]));
  /* La página fija no sabe desde qué país la miran: el criterio 1 toma España como referencia, y lo dice
     (27/11/2026). La disponibilidad de cada país está en su sección «Disponibilidad por país». */
  texto.contratable = 'Se contrata hoy desde España (referencia)';
  const minimo = Number.isFinite(r.minimo.euros) || Boolean(r.minimo.unidadDocumentada);
  const salida = !['Salida no documentada','Salida por volver a comprobar'].includes(r.salida.texto);
  const fuente = f => f && enlace(f.url) ? '<p><a href="'+esc(enlace(f.url))+'" target="_blank" rel="noopener noreferrer"><span'+ORIGINAL+'>'+esc(f.titulo || new URL(f.url).hostname.replace(/^www\./,''))+'</span> ↗</a>'+
    (fecha(f.fecha) ? ' <span>· consultada el '+esc(corta(f.fecha))+'</span>' : '')+'</p>' : '';
  const fila = (id,cumple,motivo,f,{campo='',original=false}={}) => '<li data-cumple="'+(cumple?'si':'no')+'"><strong><span class="comprobacion-marca">'+(cumple?'✓ Sí':'✗ No')+'</span> '+esc(texto[id])+'</strong>'+
    '<p'+(campo ? ' data-campo="'+campo+'"' : '')+(original ? ORIGINAL : ' class="ui"')+'>'+motivo+'</p>'+fuente(f)+'</li>';
  const editorial = id => e ? fila(id,e[id].cumple===true,esc(e[id].motivo),{...e[id].fuente,fecha:e[id].consultadaEl},{original:true}) :
    fila(id,false,esc('Todavía no hemos comprobado este punto en la revisión actual.'));
  const {acceso, contratable} = accesoContratable(o,r);
  const dato = v => '<span'+ORIGINAL+'>'+esc(v)+'</span>';
  const textoMinimo = r.minimo.texto==='No documentado en euros' && r.minimo.unidadDocumentada ? r.minimo.unidadDocumentada : r.minimo.texto;
  const motivoMinimo = (minimo ? '<span>Mínimo:</span> '+dato(textoMinimo)+'.' : 'Mínimo sin documentar.')+' '+
    (salida ? '<span>Salida:</span> '+dato(r.salida.texto.replace(/^Salida:\s*/,'').replace(/\.$/,''))+'.' : 'Salida sin documentar.');
  const fuenteMinimo = minimo && enlace(r.minimo.fuente) ? {url:r.minimo.fuente,fecha:r.minimo.consultadaEl} :
    enlace(r.salida.fuente) ? {url:r.salida.fuente,fecha:r.salida.consultadaEl} : null;
  const puntos = e ? e.puntos : [];
  return '<section aria-labelledby="transparencia"><h2 id="transparencia">Transparencia: lo que hemos comprobado</h2>'+
    '<p class="ui">Es una comprobación de la documentación, no una recomendación de inversión.</p><ul class="comprobaciones">'+
    fila('contratable',contratable,esc(contratable ? 'Es una oferta principal y la fuente dice que se contrata desde España.' :
      o.coleccion==='secundario' ? 'Está en Reventa: RWAdar no confirma que se pueda contratar hoy; compruébalo en la fuente.' :
      o.coleccion==='en_camino' ? 'Es un anuncio: todavía no se puede contratar.' :
      o.disponibleEs===false ? 'La fuente dice que no se contrata desde España.' : 'No consta en la fuente que se contrate desde España.'),acceso,{campo:'contratable'})+
    editorial('supervisada')+editorial('documentoEspana')+
    fila('minimoSalida',minimo && salida,motivoMinimo,fuenteMinimo,{campo:'minimoSalida'})+
    fila('vigente',false,esc('Se comprueba al abrir la página con la fecha de hoy.'),null,{campo:'vigencia'})+'</ul>'+
    /* «Datos comprobados a favor» (antes «Puntos fuertes»): revisión legal del 06/11/2026, punto 5.3. */
    (puntos.length ? '<h3>Datos comprobados a favor, con su fuente</h3><ul class="fuentes puntos">'+puntos.map(x=>'<li><strong>'+esc(x.texto)+'</strong>'+fuente(x.fuente)+'</li>').join('')+'</ul>' : '')+
    '</section>';
}

/* «Disponibilidad por país» (27/11/2026): todo lo documentado, para cualquier país (la página fija no
   sabe desde dónde la miran). Sin reglas, lo dice. Los nombres de países los traduce el diccionario. */
function disponibilidadSeccion(o) {
  const d = DISPONIBILIDAD.disponibilidadDe(o);
  const lista = (titulo, l, excl = false) => l.length ? '<div><dt>'+titulo+'</dt><dd><ul class="paises">'+DISPONIBILIDAD.nombresLista(l,'es',excl).map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul></dd></div>' : '';
  return '<section aria-labelledby="disponibilidad"><h2 id="disponibilidad">Disponibilidad por país</h2>'+
    (d ? '<p'+ORIGINAL+'>'+esc(d.nota)+'</p><dl>'+lista('Países admitidos',d.admitidos)+lista('Países excluidos',d.excluidos,true)+
      d.conRequisitos.map(r=>lista('Con requisitos',r.paises)+'<div><dt>Requisito</dt><dd'+ORIGINAL+'>'+esc(r.requisito)+'</dd></div>').join('')+'</dl>'+
      '<p class="ui">Lo que no aparece aquí queda sin confirmar: no suponemos que una oferta esté disponible en un país solo porque no esté excluido.</p>'+
      (d.fuentes.length?'<ul class="fuentes">':'')+d.fuentes.map(f=>'<li><a href="'+esc(enlace(f.url))+'" target="_blank" rel="noopener noreferrer"><span'+ORIGINAL+'>'+esc(f.titulo||new URL(f.url).hostname)+'</span> ↗</a>'+
        (fecha(f.consultadaEl)?' <span>· consultada el '+esc(corta(f.consultadaEl))+'</span>':'')+'<blockquote'+ORIGINAL+'>'+esc(f.literal)+'</blockquote></li>').join('')+(d.fuentes.length?'</ul>':'')
      : '<p class="ui">Esta oferta todavía no tiene la comprobación por país.</p>')+
    '<p class="ui">La disponibilidad depende de tu país de residencia, no de dónde te conectes. Compruébala siempre en la fuente antes de decidir.</p></section>';
}

/* «Qué se adquiere: …» va en su fila de «Qué es y quién lo ofrece» y no también
   al final del párrafo inicial (QA 04/11/2026, n.º 17). Solo se separa si es la
   misma frase que la característica; si la descripción cuenta otra cosa, se queda. */
function separarAdquiere(d) {
  const texto = String(d.descripcion || ''), i = texto.lastIndexOf('Qué se adquiere:');
  const c = (d.caracteristicas || []).find(x=>x && x.etiqueta==='Qué se adquiere');
  const norma = v => String(v || '').trim().replace(/\.$/,'').replace(/^./,x=>x.toLowerCase());
  if (!c || i<0 || !norma(c.valor)) return {intro:texto, adquiere:''};
  const valor = String(c.valor).trim(), fila = /[.!?…]$/.test(valor) ? valor : valor+'.';
  const cola = texto.slice(i+16).trim();
  if (norma(cola)===norma(c.valor)) return {intro:texto.slice(0,i).trim(), adquiere:fila};
  // 12/12/2026: si a la frase le sigue más texto («Qué se adquiere: X. Según la plataforma…»), la fila se lleva
  // la frase y el párrafo conserva lo de antes y lo de después. Si la frase no es la de la característica, no se toca.
  const v = norma(c.valor), inicio = norma(cola.slice(0, v.length));
  if (inicio===v && /^\.\s+\S/.test(cola.slice(v.length)))
    return {intro:(texto.slice(0,i).trim()+' '+cola.slice(v.length+1).trim()).trim(), adquiere:fila};
  return {intro:texto, adquiere:''};
}

/* Descripción para buscadores. Si el resumen es el genérico de «pendiente de
   revisión» (20 fichas lo compartían el 06/12/2026), se arma con lo que ya dice
   la ficha: tipo, proveedor y título, y se conserva el aviso. */
const RESUMEN_PENDIENTE = /^Condiciones pendientes de nueva revisión\b/;
function descripcionOferta(o) {
  const resumen = String(o.resumen || '').replace(/\s+/g,' ').trim();
  if (!RESUMEN_PENDIENTE.test(resumen)) return resumen;
  const base = (o.categoria ? o.categoria+' en '+o.plataformaNombre : o.plataformaNombre)+': ';
  for (const aviso of [' Condiciones pendientes de nueva revisión; consulta la fuente oficial.',' Pendiente de nueva revisión.']) {
    const texto = base+String(o.titulo).replace(/[.\s]+$/,'')+'.'+aviso;
    if (texto.length <= 159) return texto;
  }
  const aviso = ' Pendiente de nueva revisión.', cabe = 159-base.length-aviso.length-1;
  return base+String(o.titulo).slice(0,cabe).replace(/\s+\S*$/,'')+'…'+aviso;
}

function paginaOferta(o,catalogo,imagen) {
  const d = o.documentacion || {}, {intro, adquiere} = separarAdquiere(d);
  const refs = (d.referencias || []).filter(r=>enlace(r.fuente) && fecha(r.fechaConsulta));
  const p = catalogo.plataformas.find(p=>p.slug===o.plataformaSlug);
  /* Supervisión: si la comprobación «supervisada» se cumple, su motivo y su fuente
     (transparencia.json); si no, lo que diga la plataforma del radar. */
  const sup = supervisadaCumple(o) ? TRANSPARENCIA.ofertas[o.slug].supervisada : null;
  const supervision = sup ? esc(sup.motivo)+(enlace(sup.fuente && sup.fuente.url) ? ' <a href="'+esc(enlace(sup.fuente.url))+'" target="_blank" rel="noopener noreferrer">Fuente ↗</a>' : '') :
    esc(p?.verificacionLocal?.licenciaRegistro?.detalle || 'Todavía no hemos evaluado esta plataforma. Que publiquemos esta oferta no significa que hayamos revisado al proveedor.');
  /* Los avisos de la oferta, tal cual y arriba; el genérico ya lo dice la línea del botón. */
  const avisos = (o.avisos || []).map(a=>typeof a==='string' ? a : a && a.tono!=='ok' && (!a.esAntiguedad || a.tono==='stop') ? a.texto : '')
    .filter(x=>x && !/^Referencia editorial gratuita\b/.test(x));
  const fichaImagen = imagen ? '<figure class="x-ficha-fig"><img class="x-ficha-img" src="/'+esc(imagen.salida)+'" alt="'+esc(imagen.alt)+'" width="960" height="660"><figcaption>'+(imagen.oficial ? 'Render oficial del proyecto, facilitado por el promotor. No es una fotografía: el edificio aún no está construido.' : 'Ilustración editorial generada con IA. No es una fotografía del activo real.')+'</figcaption></figure>' : '';
  /* Las cuatro cifras de arriba (23/12/2026, prototipo de Víctor): lo corto que ya está comprobado en su fuente; lo que
     no consta, «Sin confirmar». ficha-pagina las retira si la revisión ha vencido. */
  const t = TRANSPARENCIA.ofertas[o.slug], corta4 = t && t.verificadaEl===o.verificadaEl ? t : {}, resumen = resumenDeLaRevision(o,catalogo);
  const custodia = (d.caracteristicas || []).find(x=>x && x.etiqueta==='Custodia');
  const minimo = corta4.minimoCorto || 'Sin confirmar', celda = (rotulo,valor,nota) => '<div><dt>'+rotulo+'</dt><dd data-cifra>'+esc(valor)+'</dd><dd class="x-celda-n">'+nota+'</dd></div>';
  const porComprobar = 'Por volver a comprobar', vencidas = sinCifrasEnLaBase(o), vista = v => vencidas ? porComprobar : v;
  const cifras = '<dl class="x-resumen">'+celda('Inversión mínima',vista(minimo),'Según la plataforma oficial')+celda('Coste principal',vista(costeCorto(o,resumen)),'Detalle en «Costes»')+
    celda('Liquidez',vista(corta4.salidaCorta || 'Sin confirmar'),'Sin garantía de venta inmediata')+celda('Custodia',custodia ? custodia.valor : 'Sin confirmar','RWAdar no custodia tu dinero')+'</dl>';
  /* El coste en euros y las cinco comprobaciones (25/12/2026, versión 22 del prototipo de Víctor). */
  const cuenta = costeEnEuros(costePartes(o,resumen),1000,3), eur = n => n===null ? 'Sin confirmar' : n.toLocaleString('es-ES',{minimumFractionDigits:Number.isInteger(n) ? 0 : 2})+' €';
  const costeEuros = cuenta ? '<section class="x-coste" aria-labelledby="coste-euros"><h2 id="coste-euros">Coste en euros</h2><p>1.000 € durante 3 años, con lo que publica su fuente:</p><p class="x-coste-t">'+(cuenta.completo ? '' : '<span>Al menos</span> ')+'<b data-cifra>'+esc(eur(cuenta.total))+'</b></p>'+
    '<dl>'+[['Al entrar',cuenta.entrada],['En 3 años',cuenta.anual],['Al salir',cuenta.salida]].map(([k,v])=>'<div><dt>'+k+'</dt><dd data-cifra>'+esc(eur(v))+'</dd></div>').join('')+'</dl>'+
    (cuenta.completo ? '' : '<p class="x-nota">Lo que falta por confirmar no cuenta como cero: puede costar más.</p>')+'<p><a href="/calculadora/?o='+esc(o.slug)+'">Cambia el importe y los años</a></p></section>' : '';
  const compruebalo = '<section class="x-compr" aria-labelledby="compruebalo"><h2 id="compruebalo">Compruébalo tú, en 30 segundos</h2><ul>'+['Sé qué compro de verdad y qué no compro','He visto quién responde, quién lo guarda y el documento oficial','Sé cómo salgo y qué pasa si nadie me compra','He mirado el coste en euros, no solo el porcentaje','Es dinero que puedo perder sin que cambie mi vida'].map(x=>'<li><label><input type="checkbox"> <span>'+x+'</span></label></li>').join('')+'</ul></section>';
  /* El estado de cada país viaja en la página; sin JavaScript se lee el de España, que es la referencia. */
  const porPais = {}; for (const {codigo} of DISPONIBILIDAD.listaPaises('es')) { const e = DISPONIBILIDAD.estadoEnPais(o,codigo).estado; if (e!=='sin_confirmar') (porPais[e] = porPais[e] || []).push(codigo); }
  const enEspana = o.coleccion==='secundario' ? 'reventa' : o.coleccion==='en_camino' ? 'anunciada' : DISPONIBILIDAD.estadoEnPais(o,'ES').estado;
  const ROTULOS = {disponible:'Disponible',con_requisitos:'Con requisitos',no_disponible:'No disponible',sin_confirmar:'Sin confirmar',reventa:'En reventa',anunciada:'Anunciada'};
  const parte = (id,titulo,dentro,abierta) => '<details class="x-sec-f"'+(abierta ? ' open' : '')+'><summary><h2 id="'+id+'">'+titulo+'</h2></summary><div class="x-sec-in">'+dentro+'</div></details>';
  const sinTitulo = html => html.replace(/^<section[^>]*><h2[^>]*>[^<]*<\/h2>/,'').replace(/<\/section>$/,'');
  const contenido = '<div class="x-ficha"><div class="x-ficha-cuerpo"><p class="x-estado x-est-'+enEspana+'" data-ficha-estado="'+esc(json({coleccion:o.coleccion,paises:porPais}))+'"><span>'+ROTULOS[enEspana]+'</span>'+
      (/^(?:reventa|anunciada)$/.test(enEspana) ? '' : ' <span>en</span> <span data-pais-nombre>España</span>')+' · <span>revisado el</span> <time datetime="'+esc(o.verificadaEl)+'">'+esc(corta(o.verificadaEl))+'</time></p>'+
    '<h1'+ORIGINAL+'>'+esc(o.titulo)+'</h1><p class="x-ficha-emi"'+ORIGINAL+'>'+(p ? '<a href="'+rutaPlataforma(p)+'">'+esc(o.plataformaNombre)+'</a>' : '<span>'+esc(o.plataformaNombre)+'</span>')+' · <span>'+esc(o.categoria)+'</span></p>'+
    fichaImagen+cifras+
    '<p class="x-nota" role="status" data-campo="estado">Confirma las condiciones actuales en las fuentes.</p>'+
    (avisos.length ? '<section class="x-aviso" aria-labelledby="avisos"><h2 id="avisos">Avisos de esta oferta</h2><ul'+ORIGINAL+'>'+avisos.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>' : '')+
    parte('que','Qué compras realmente','<p'+ORIGINAL+'>'+esc(intro || o.resumen)+'</p><dl>'+(adquiere ? '<div><dt>Qué se adquiere</dt><dd'+ORIGINAL+'>'+esc(adquiere)+'</dd></div>' : '')+
      '<div><dt>Proveedor</dt><dd'+ORIGINAL+'>'+esc(o.plataformaNombre)+'</dd></div><div><dt>Tipo de activo</dt><dd'+ORIGINAL+'>'+esc(o.categoria)+'</dd></div>'+
      '<div><dt>Supervisión de la plataforma</dt><dd'+ORIGINAL+'>'+supervision+'</dd></div></dl>'+(p ? '<p><a href="'+rutaPlataforma(p)+'">Consultar ficha de plataforma</a></p>' : ''),true)+
    parte('acceso','Mínimo y acceso','<dl><div><dt>Mínimo</dt><dd data-campo="minimo"'+ORIGINAL+'>Consulta la fuente; no se presupone un mínimo vigente.</dd></div>'+
      '<div><dt>Acceso desde España</dt><dd data-campo="accesoEspana"'+ORIGINAL+'>Sin comprobar si se puede contratar desde España.</dd></div></dl><p>La admisión depende de tu residencia, categoría de inversor y de las condiciones del proveedor.</p>')+
    parte('costes','Costes','<p data-campo="costes"'+ORIGINAL+'>Confirma los costes actuales con el proveedor.</p>')+
    parte('salida','Cómo se recupera el dinero','<p data-campo="salida"'+ORIGINAL+'>La salida no se da por garantizada; consulta la documentación del proveedor.</p>')+costeEuros+
    parte('riesgos','Riesgos','<div class="x-aviso"><b>Antes de seguir:</b> <span>puedes perder parte o todo lo que inviertas.</span></div>'+sinTitulo(riesgos))+
    parte('disponibilidad','Disponibilidad por país',sinTitulo(disponibilidadSeccion(o)))+
    parte('transparencia','Lo que hemos comprobado',sinTitulo(transparenciaOferta(o,catalogo)))+
    parte('fuentes','Fuentes y fechas','<p>Revisamos esta ficha el <time datetime="'+esc(o.verificadaEl)+'">'+esc(corta(o.verificadaEl))+'</time>. Esa fecha no garantiza que las cifras sigan igual ni que la oferta siga abierta.</p>'+
      '<p>Cada fuente lleva el día en que la consultamos. El dato puede ser más antiguo, y algunas fuentes no dicen de qué fecha es.</p>'+
      (refs.length ? '<details><summary>Ver los '+refs.length+' datos consultados y sus fechas</summary><ul class="referencias"'+ORIGINAL+'>'+refs.map(r=>'<li><strong>'+esc(rotuloReferencia(r.etiqueta))+'</strong><br>Dato fechado: '+esc(corta(r.fechaDato))+' · Consulta: '+esc(corta(r.fechaConsulta))+'<br><a href="'+esc(enlace(r.fuente))+'" target="_blank" rel="noopener noreferrer">Abrir fuente ↗</a><p>'+esc(r.alcance || '')+'</p></li>').join('')+'</ul></details>' : '')+
      fuentes([...(d.fuentes || []),...(o.fuentesActuales || [])]))+
    compruebalo+
    '<div class="x-ficha-fin">'+compartirHtml(ORIGEN+rutaOferta(o),o.titulo)+'<a href="mailto:rwadares@gmail.com?subject='+encodeURIComponent('Corrección de ficha: '+o.titulo)+'">¿Ves un error en esta ficha?</a></div></div>'+
    '<aside class="x-lado" aria-label="Contratar y guardar"><p class="x-lado-min"><span>Inversión mínima</span> <b data-cifra>'+esc(vista(minimo))+'</b></p>'+
      '<a class="x-b" href="'+esc(enlace(o.url))+'" target="_blank" rel="noopener noreferrer" data-campo="botonProveedor">'+(verOfertaEnProveedor(o,catalogo) ? 'Ver en la plataforma oficial' : SALIR_AL_PROVEEDOR)+' ↗</a>'+
      '<div class="x-lado-ac"><button class="x-chip" type="button" data-ficha-guardar aria-pressed="false">♡ Guardar</button><a class="x-chip" href="/#perfil-avisos">Alertas</a><a class="x-chip" href="/comparar/?o='+esc(o.slug)+'">Comparar</a></div>'+
      '<p class="x-lado-nota">El botón te lleva a la web oficial de la plataforma, fuera de RWAdar. Allí se contrata, con sus condiciones. <strong>RWAdar no custodia tu dinero</strong> ni recibe tus fondos. No es una recomendación de inversión.</p></aside></div>';
  return pagina({titulo:o.titulo,descripcion:descripcionOferta(o),ruta:rutaOferta(o),contenido,revision:o.verificadaEl,
    imagen:imagen ? '/'+imagen.salida : '/og.png',organizacion:{nombre:o.plataformaNombre,url:o.url},oferta:o,seccion:SECCION_OFERTAS});
}

function paginaPlataforma(p,catalogo) {
  const v = p.verificacionLocal || {};
  const asociadas = catalogo.ofertas.filter(o=>o.plataformaSlug===p.slug);
  const contenido = '<p class="intro"'+ORIGINAL+'>'+esc(p.nota)+'</p><section><h2>Quién es</h2><p'+ORIGINAL+'>'+esc(tipoEmpresaVisible(p.tipo))+' · '+esc(p.cat)+' · '+esc(p.reg)+'</p><p'+ORIGINAL+'>'+esc(v.estadoOperativo?.detalle || '')+'</p></section>'+
    '<section><h2>Cómo funciona y qué se ha comprobado</h2><p'+ORIGINAL+'>'+esc(p.aval)+'</p><h3>Supervisión y alcance</h3><p'+ORIGINAL+'>'+esc(v.licenciaRegistro?.detalle || 'Consulta el alcance del registro en la fuente.')+'</p>'+fuentes(v.licenciaRegistro?.fuentes || [])+'</section>'+
    '<section><h2>Quién puede acceder</h2><p'+ORIGINAL+'>'+esc(v.acceso?.detalle || p.acceso)+'</p><p>La presencia en el radar no confirma acceso desde España ni aprobación de un producto concreto.</p>'+fuentes(v.acceso?.fuentes || [])+'</section>'+
    /* Los avisos importantes de la plataforma, con su fuente (auditoría del radar del 21/11/2026: se veían en el radar, no en su página). */
    ((v.alertasCriticas || []).some(a=>a && a.detalle) ? '<section aria-labelledby="avisos-plataforma"><h2 id="avisos-plataforma">Avisos importantes</h2><ul class="riesgos"'+ORIGINAL+'>'+
      v.alertasCriticas.filter(a=>a && a.detalle).map(a=>'<li>'+esc(a.detalle)+'</li>').join('')+'</ul>'+fuentes(v.alertasCriticas.flatMap(a=>a.fuentes || []))+'</section>' : '')+riesgos+
    '<section><h2>Fuentes y fechas</h2><p>Revisión editorial: '+esc(corta(v.verificadoEl || p.ver))+'. Cada fuente mantiene su propia fecha de consulta.</p>'+fuentes([...(v.estadoOperativo?.fuentes || []),...(v.alertasCriticas || []).flatMap(a=>a.fuentes || [])])+'</section>'+
    '<section><h2>Ofertas de esta plataforma en RWAdar</h2>'+(asociadas.length ? '<ul'+ORIGINAL+'>'+asociadas.map(o=>'<li><a href="'+rutaOferta(o)+'">'+esc(o.titulo)+'</a></li>').join('')+'</ul>' : '<p>Todavía no tenemos fichas de ofertas concretas de esta plataforma. Eso no quiere decir que no tenga productos.</p>')+'</section>'+
    '<p><a class="boton" href="'+esc(enlace(p.web))+'" target="_blank" rel="noopener noreferrer">Ir a la web de '+esc(p.n)+' ↗</a></p>';
  return pagina({titulo:p.n,descripcion:p.nota,ruta:rutaPlataforma(p),contenido,revision:v.verificadoEl || p.ver,organizacion:{nombre:p.n,url:p.web},seccion:SECCION_PLATAFORMAS,
    tituloBuscador:p.n+': qué es, supervisión y riesgos'});
}

function novedades(catalogo) {
  const noticias = JSON.parse(fs.readFileSync(path.join(RAIZ,'rwadar-noticias/noticias.json'),'utf8')).noticias;
  const ruta = path.join(RAIZ,'rwadar-app/data/verificaciones',catalogo.revision+'-v2','cambios-'+catalogo.revision+'.json');
  const cambio = fs.existsSync(ruta) ? JSON.parse(fs.readFileSync(ruta,'utf8')) : null;
  const entradas = noticias.map(n=>({id:'noticia-'+n.id,fecha:n.fecha,titulo:n.titulo,texto:n.texto,url:ORIGEN+'/cambios#noticia-'+n.id}));
  if (cambio) entradas.push({id:'catalogo-'+catalogo.revision,fecha:catalogo.revision,titulo:'Revisión documental del catálogo del '+corta(catalogo.revision),
    texto:'Revisadas las fuentes de '+catalogo.plataformas.length+' plataformas y '+catalogo.ofertas.length+' ofertas. Haber revisado una ficha no significa que la oferta esté abierta, y las cifras que no hemos vuelto a leer en su fuente no se dan por actuales.',url:ORIGEN+'/cambios#catalogo-'+catalogo.revision});
  return entradas.sort((a,b)=>b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id));
}

/* Índices de fichas (06/12/2026, auditoría SEO con rwadar.app): la portada pinta
   las tarjetas con JavaScript y no enlazaba en su HTML ninguna oferta ni
   plataforma; los buscadores solo las encontraban por el mapa del sitio. Estas
   dos páginas las enlazan todas en HTML, y cada ficha vuelve a su índice por
   las migas. Antes /ofertas/ y /plataformas/ llevaban con un 302 a la portada. */
const INDICES = Object.freeze(['ofertas/index.html','plataformas/index.html']);
const SECCION_OFERTAS = Object.freeze({nombre:'Ofertas',ruta:'/ofertas/'});
const SECCION_PLATAFORMAS = Object.freeze({nombre:'Plataformas',ruta:'/plataformas/'});
const porNombre = (a,b) => a.localeCompare(b,'es',{sensitivity:'base'});
function agrupar(lista, clave) {
  const grupos = new Map();
  for (const x of lista) { const k = clave(x) || 'Otros'; if (!grupos.has(k)) grupos.set(k,[]); grupos.get(k).push(x); }
  return [...grupos].sort((a,b)=>b[1].length-a[1].length || porNombre(a[0],b[0]));
}
function indiceOfertas(c) {
  const grupos = agrupar(c.ofertas,o=>o.categoria);
  const contenido = '<p class="intro">Las '+c.ofertas.length+' ofertas RWA (activos del mundo real tokenizados) del catálogo de RWAdar, por tipo de activo. Cada ficha dice quién la ofrece, qué se adquiere, cómo se recupera el dinero y de dónde sale cada dato.</p>'+
    '<p>Que una oferta esté aquí no significa que siga abierta ni que puedas contratarla desde tu país: compruébalo en su ficha y en la fuente. Para filtrar por país, tipo o estado, usa <a href="/#emisiones">el buscador de ofertas</a>.</p>'+
    grupos.map(([cat,l])=>'<section><h2>'+esc(cat)+' ('+l.length+')</h2><ul>'+l.slice().sort((a,b)=>porNombre(a.titulo,b.titulo))
      .map(o=>'<li><a href="'+rutaOferta(o)+'"'+ORIGINAL+'>'+esc(o.titulo)+'</a> · <span'+ORIGINAL+'>'+esc(o.plataformaNombre)+'</span></li>').join('')+'</ul></section>').join('')+
    '<p>Revisión del catálogo: <time datetime="'+esc(c.revision)+'">'+esc(corta(c.revision))+'</time>. También están <a href="/plataformas/">todas las plataformas</a>.</p>';
  return pagina({titulo:'Ofertas RWA: todas las ofertas tokenizadas',descripcion:'Las '+c.ofertas.length+' ofertas RWA (activos reales tokenizados) que sigue RWAdar, por tipo: inmobiliario, tesoro y fondos, crédito, acciones y más, con su ficha y sus fuentes.',
    ruta:'/ofertas/',contenido,revision:c.revision});
}
function indicePlataformas(c) {
  const grupos = agrupar(c.plataformas,p=>p.cat);
  const contenido = '<p class="intro">Las '+c.plataformas.length+' plataformas de tokenización de RWA (activos del mundo real) que sigue RWAdar, por tipo de activo. Cada ficha dice quién está detrás, qué supervisión consta y quién puede acceder, con sus fuentes.</p>'+
    '<p>Que una plataforma esté en el radar no es una recomendación ni confirma que puedas usarla desde tu país. Para buscar y filtrar, usa <a href="/#tool">el radar de plataformas</a>.</p>'+
    grupos.map(([cat,l])=>'<section><h2>'+esc(cat)+' ('+l.length+')</h2><ul>'+l.slice().sort((a,b)=>porNombre(a.n,b.n))
      .map(p=>'<li><a href="'+rutaPlataforma(p)+'"'+ORIGINAL+'>'+esc(p.n)+'</a>'+(p.tipo ? ' · <span'+ORIGINAL+'>'+esc(p.tipo)+'</span>' : '')+'</li>').join('')+'</ul></section>').join('')+
    (c.fuera.length ? '<section id="descartadas"><h2>Descartadas ('+c.fuera.length+')</h2><p>Plataformas que hemos sacado del radar, con el motivo y su fuente.</p><ul>'+
      c.fuera.slice().sort((a,b)=>porNombre(a.n,b.n)).map(f=>'<li><a href="/fuera-del-radar/'+slug(f.n)+'"'+ORIGINAL+'>'+esc(f.n)+'</a></li>').join('')+'</ul></section>' : '')+
    '<p>Revisión del catálogo: <time datetime="'+esc(c.revision)+'">'+esc(corta(c.revision))+'</time>. También están <a href="/ofertas/">todas las ofertas</a>.</p>';
  return pagina({titulo:'Plataformas RWA de tokenización',descripcion:'Las '+c.plataformas.length+' plataformas RWA de tokenización de activos reales que sigue RWAdar, por tipo de activo, cada una con su supervisión, sus riesgos y sus fuentes.',
    ruta:'/plataformas/',contenido,revision:c.revision});
}

/* Lo que lee una persona: sin etiquetas, guiones ni la fecha del enlace de la hoja de estilos. */
const textoVisible = html => ((/<title>[^<]*/.exec(html) || [''])[0]+' '+(/<main[\s\S]*<\/main>/.exec(html) || [html])[0])
  .replace(/<(script|style)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();

function construirSalidas({catalogo, paginasPermitidas = permitidas, sinIngles = false} = {}) {
  const c = catalogo ? validarCatalogoSnapshot(catalogo,{paginasPermitidas}) : leerCatalogo();
  /* Lo que la base ya da sin cifras tampoco lleva su título comercial (28/12/2026): H1, title, Open Graph, datos
     estructurados, índices, migas y compartir salen de aquí. La página de la ficha hace lo mismo si vence después. */
  c.ofertas = c.ofertas.map(o=>({...o,titulo:tituloVigente(o)}));
  validarRutasCatalogo(c,paginasPermitidas);
  const fotos = new Map(cargarActivosEditoriales(RAIZ).fichas.map(f=>[f.slug,f]));
  const salidas = new Map();
  /* 09/12/2026: una oferta con ficha propia lleva allí desde su página normal en castellano:
     esa es la que mide las visitas y los clics a la empresa. Sin JavaScript (un refresco), y la misma lista que
     FICHAS_PROPIAS de assets/rwadar-20260820.js (vacía desde que se retiró Cartagena 16, 17/12/2026). */
  const FICHAS_PROPIAS = new Map();
  const conFichaPropia = (o,html) => FICHAS_PROPIAS.has(o.slug)
    ? html.replace('<head><meta charset="utf-8">\n','<head><meta charset="utf-8">\n<meta http-equiv="refresh" content="0;url='+FICHAS_PROPIAS.get(o.slug)+'">\n') : html;
  for (const o of c.ofertas) salidas.set('ofertas/'+o.slug+'.html',paginaOferta(o,c,fotos.get(o.slug)));
  for (const p of c.plataformas) salidas.set('plataformas/'+p.slug+'.html',paginaPlataforma(p,c));
  for (const f of c.fuera) {
    const ruta='/fuera-del-radar/'+slug(f.n);
    salidas.set(ruta.slice(1)+'.html',pagina({titulo:f.n+' · Plataforma descartada',descripcion:f.why,ruta,revision:c.revision,seccion:SECCION_PLATAFORMAS,
      contenido:'<p class="estado">'+esc(f.badge)+'</p><section><h2>Por qué la descartamos</h2><p>'+esc(f.why)+'</p></section><section><h2>Fuentes</h2>'+fuentes(f.fuentes || [])+'</section><p>Solo descartamos una plataforma si hay una fuente que lo justifique. Si sabes que algo ha cambiado, escríbenos y lo revisamos.</p>'}));
  }
  salidas.set('metodologia.html',pagina({titulo:'Cómo verificamos',descripcion:'Qué comprueba RWAdar, qué significa cada fecha y cómo se ordena un catálogo editorial independiente.',ruta:'/metodologia',revision:c.revision,
    contenido:'<p class="intro">Cada dato de RWAdar dice de dónde sale. Aparecer es gratis y nadie puede pagar para cambiar lo que decimos de su oferta.</p><section><h2>Qué comprobamos</h2><p>Miramos por separado la plataforma, la empresa que hay detrás, su registro ante el supervisor y cada producto. Así no damos a una oferta un permiso que en realidad tiene otra empresa. Las condiciones salen de los documentos de quien emite la oferta, y lo que está supervisado, del registro oficial.</p></section>'+
    '<section><h2>Tres fechas distintas</h2><dl><div><dt>Revisión editorial</dt><dd>Cuándo revisamos o preparamos ese grupo de fichas, incluidos los intentos que no permitieron comprobar datos.</dd></div><div><dt>Consulta de la fuente</dt><dd>Cuándo se leyó la referencia concreta. No cambia la fecha original del dato.</dd></div><div><dt>Fecha del dato</dt><dd>La indicada expresamente por el proveedor. Si falta, se declara que no fue publicada.</dd></div></dl></section>'+
    '<section><h2>Estado y vigencia</h2><p>«No verificable» significa que no se confirmó el dato o la apertura, por ejemplo porque la web no nos dejó leerla. «Fuentes en conflicto» indica discrepancias. No son pruebas de fraude. Si una cifra lleva demasiado tiempo sin revisarse, la ocultamos; la ficha y el catálogo siguen visibles, con un aviso.</p></section>'+
    '<section><h2>Cómo ordenamos</h2><p>El orden editorial no depende de pagos ni utiliza la rentabilidad como criterio por defecto. Separamos las ofertas principales, la reventa entre inversores y los anuncios que aún no han abierto. Los filtros solo ordenan datos: no te dicen qué te conviene.</p></section>'+
    '<section><h2>Cómo corregimos</h2><p>Escribe a <a href="mailto:rwadares@gmail.com">rwadares@gmail.com</a> indicando la ficha y una fuente primaria. Conservamos los informes con fecha y mostramos las novedades de cada revisión.</p></section>'}));
  const entradas=novedades(c);
  salidas.set('cambios.html',pagina({titulo:'Novedades y revisiones',descripcion:'Historial editorial de RWAdar, con fechas y un canal RSS que no pide registro.',ruta:'/cambios',revision:c.revision,
    contenido:'<p class="intro">Cambios en las fichas y novedades de RWAdar. <a href="/novedades.xml">Suscribirse por RSS</a> permite seguirlos sin cuenta ni correo.</p><ol class="novedades">'+entradas.map(e=>'<li id="'+esc(e.id)+'"><article><time datetime="'+e.fecha+'">'+corta(e.fecha)+'</time><h2>'+esc(e.titulo)+'</h2><p>'+esc(e.texto)+'</p></article></li>').join('')+'</ol>'}));
  salidas.set('novedades.xml','<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>RWAdar · Novedades</title><link>'+ORIGEN+'/cambios</link><description>Revisiones y novedades editoriales, sin registro.</description><language>es</language>'+entradas.map(e=>'<item><title>'+esc(e.titulo)+'</title><link>'+esc(e.url)+'</link><guid isPermaLink="true">'+esc(e.url)+'</guid><pubDate>'+new Date(e.fecha+'T00:00:00Z').toUTCString()+'</pubDate><description>'+esc(e.texto)+'</description></item>').join('')+'</channel></rss>\n');
  assert.deepEqual([...salidas.keys()].sort(),[...paginasPermitidas].sort(),'Las páginas deben coincidir con el manifiesto cerrado');
  // Los índices no son fichas: fuera de la lista cerrada, pero en el mapa del sitio.
  for (const [nombre,html] of [[INDICES[0],indiceOfertas(c)],[INDICES[1],indicePlataformas(c)]]) salidas.set(nombre,html);
  /* Fichas en inglés (/en/, 06/12/2026): solo las que tienen todo su texto
     traducido; ellas y su versión en castellano llevan hreflang. Ver rwadar-fichas-en.js. */
  if (!sinIngles) {
    const en=require('./rwadar-fichas-en').construirIngles(salidas);
    for (const [nombre,html] of en.espanol) salidas.set(nombre,html);
    for (const [nombre,html] of en.paginas) salidas.set(nombre,html);
  }
  /* Guías, España, otros países, comparador… (23/12/2026): ver rwadar-paginas.js. Solo en castellano, menos la tabla de países. */
  for (const [nombre,html] of PAGINAS_CONTENIDO.construirPaginas(c,{pagina,resumenOferta,TRANSPARENCIA,DISPONIBILIDAD}))
    if (!sinIngles || !nombre.startsWith('en/')) salidas.set(nombre,html);
  // Solo la página en castellano: la Ficha clara no está traducida y la versión en inglés se queda como está.
  for (const o of c.ofertas) { const n='ofertas/'+o.slug+'.html'; salidas.set(n,conFichaPropia(o,salidas.get(n))); }
  // Lo que usa el menú de país de la cabecera única.
  salidas.set(CABECERA.DATOS,CABECERA.datosCabecera(c));
  salidas.set(COMPARTIDO,fs.readFileSync(path.join(RAIZ,'rwadar-movil/lib/ficha-editorial.js'),'utf8'));
  /* lastmod (28/12/2026): cambia solo si cambia lo que se lee en la página; si no, se queda con el que tenía. Una página
     nueva o cambiada lleva el día de España en que se genera (o la revisión del catálogo, si es posterior): la revisión sola
     es la fecha del lote del radar y dejaba con fecha vieja las fichas creadas después. */
  const diaCambio=[c.revision,require('./rwadar-movil/lib/dia-espana').hoyEspana()].sort().pop();
  const mapaAnterior=fs.readFileSync(path.join(SITIO,'sitemap.xml'),'utf8');
  const fechaAnterior=new Map([...mapaAnterior.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
  const originales=mapaAnterior.replace(/\s*<!--fichas:ini-->[\s\S]*?<!--fichas:fin-->/,'');
  const urls=[...salidas.keys()].filter(n=>n.endsWith('.html') && n!=='index.html').map(n=>{
    const loc=ORIGEN+'/'+n.slice(0,-5).replace(/(^|\/)index$/,'$1'), antes=fechaAnterior.get(loc), archivo=path.join(SITIO,n);
    const igual=antes && fs.existsSync(archivo) && textoVisible(fs.readFileSync(archivo,'utf8'))===textoVisible(salidas.get(n));
    return '<url><loc>'+loc+'</loc><lastmod>'+(igual || antes>diaCambio ? antes : diaCambio)+'</lastmod></url>';
  }).join('\n');
  salidas.set('sitemap.xml',originales.replace('</urlset>','  <!--fichas:ini-->\n'+urls+'\n  <!--fichas:fin-->\n</urlset>'));
  return salidas;
}

/* Páginas en inglés: la lista va en rwadar-fichas-en-manifiesto.json y no
   puede quedar en rwadar-site/en/ ninguna que ya no se genere. */
const MANIFIESTO_EN=path.join(RAIZ,'rwadar-fichas-en-manifiesto.json');
const listaIngles=salidas=>JSON.stringify([...salidas.keys()].filter(n=>n.startsWith('en/')).sort(),null,1)+'\n';
function sobrantesIngles(salidas) {
  const dir=path.join(SITIO,'en'),sobran=[];
  const recorrer=(d,rel)=>{ if(!fs.existsSync(d))return; for(const e of fs.readdirSync(d,{withFileTypes:true})){
    const r=rel+'/'+e.name; if(e.isDirectory())recorrer(path.join(d,e.name),r); else if(!salidas.has(r.slice(1)))sobran.push(r.slice(1)); } };
  recorrer(dir,'/en');
  return sobran;
}
function comprobar() {
  const salidas=construirSalidas();
  const distintas=[...salidas].filter(([n,c])=>!fs.existsSync(path.join(SITIO,n)) || fs.readFileSync(path.join(SITIO,n),'utf8')!==c).map(([n])=>n);
  const manifiesto=fs.existsSync(MANIFIESTO_EN)?fs.readFileSync(MANIFIESTO_EN,'utf8'):'';
  return [...distintas,...sobrantesIngles(salidas),...(manifiesto===listaIngles(salidas)?[]:['rwadar-fichas-en-manifiesto.json'])];
}
function generar() {
  const cambiados=[];
  const salidas=construirSalidas();
  for (const sobra of sobrantesIngles(salidas)) { fs.unlinkSync(path.join(SITIO,sobra)); cambiados.push(sobra+' (retirada)'); }
  if (!fs.existsSync(MANIFIESTO_EN) || fs.readFileSync(MANIFIESTO_EN,'utf8')!==listaIngles(salidas)) {
    fs.writeFileSync(MANIFIESTO_EN,listaIngles(salidas)); cambiados.push('rwadar-fichas-en-manifiesto.json');
  }
  for (const [nombre,contenido] of salidas) {
    const archivo=path.join(SITIO,nombre);
    if (fs.existsSync(archivo) && fs.readFileSync(archivo,'utf8')===contenido) continue;
    fs.mkdirSync(path.dirname(archivo),{recursive:true}); fs.writeFileSync(archivo,contenido,'utf8'); cambiados.push(nombre);
  }
  return cambiados;
}
module.exports={INDICES,leerBloquesCatalogo,validarCatalogoSnapshot,validarRutasCatalogo,leerCatalogo,
  construirSalidas,comprobar,generar,rutaOferta,rutaPlataforma,esc,enlace,consultaTecnica,sinEnlacesTecnicos};
if (require.main===module) {
  const pendientes=process.argv.includes('--comprobar') ? comprobar() : generar();
  console.log((process.argv.includes('--comprobar') ? 'Diferencias: ' : 'Archivos actualizados: ')+pendientes.length);
  if (process.argv.includes('--comprobar') && pendientes.length) {console.error(pendientes.join('\n'));process.exitCode=1;}
}
