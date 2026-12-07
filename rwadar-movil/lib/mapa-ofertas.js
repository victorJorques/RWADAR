/* ---------------------------------------------------------------------
   El mapa de Ofertas, como la web del móvil (07/12/2026)
   ---------------------------------------------------------------------
   Víctor, 07/12/2026: «toda la app, no dejes ninguna pestaña ni ninguna
   parte por copiar». La web tiene «Lista | Mapa» en Ofertas: sitúa las
   ofertas que tienen una ubicación documentada. Aquí está lo que no pinta:

   · de dónde salen los puntos: el mismo fichero público de la web
     (assets/mapa-ubicaciones-20261027.json), separado del catálogo;
   · qué ofertas tienen punto, la búsqueda por zona y el recorte a la zona
     visible, con las reglas de assets/mapa-buscar-util-20261027.js;
   · y la página del mapa (Leaflet, que viaja dentro de la app, y teselas
     de OpenStreetMap), que solo se abre cuando la persona pulsa «Cargar
     mapa»: hasta entonces no se pide nada a OpenStreetMap.

   «Usar mi ubicación» (desde la 1.4.3, lib/ubicacion.js) pide el permiso
   solo al pulsarlo, usa la posición una vez para ordenar por distancia y
   no la guarda: aquí están la distancia y el orden, los de la web.
   --------------------------------------------------------------------- */
import { COLOR_CATEGORIA } from './tema';
import { LEAFLET_CSS, LEAFLET_JS } from './leaflet-incrustado';

/* La página del mapa se presenta como RWAdar (es el origen que ve OpenStreetMap). */
export const ORIGEN_MAPA = 'https://rwadar.app';
export const URL_UBICACIONES = 'https://rwadar.pages.dev/assets/mapa-ubicaciones-20261027.json';
export const URL_PRIVACIDAD_MAPA = 'https://rwadar.app/privacidad#mapa-ubicacion';
export const URL_PRIVACIDAD_OSM = 'https://osmfoundation.org/wiki/Privacy_Policy';

export const COLECCIONES_MAPA = Object.freeze([
  ['todas', 'Todas'], ['principales', 'Principales'], ['secundario', 'Reventa'], ['en_camino', 'Próximas'],
]);
export const NOMBRE_COLECCION = Object.freeze({ principales: 'Oferta principal', secundario: 'Reventa', en_camino: 'Próxima' });
export const PRECISION_MAPA = Object.freeze({ activo: 'Punto indicado por el proveedor', ciudad: 'Ciudad aproximada' });

const normalizar = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
  .replace(/\b(viena|vienna)\b/g, 'wien').replace(/\babu dhabi\b/g, 'abu dabi');

const conCoordenadas = (p) => p && typeof p.lat === 'number' && typeof p.lng === 'number' &&
  Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;

function fuenteSegura(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
  } catch { return ''; }
}

/* El contrato del fichero, el de la web: si algo no cuadra, no hay mapa. */
export function validarUbicaciones(documento) {
  if (documento?.version !== 1 || !Array.isArray(documento.ubicaciones)) throw new Error('Formato de ubicaciones no reconocido');
  const slugs = new Set();
  return documento.ubicaciones.map((p) => {
    const fuente = fuenteSegura(p?.fuente);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p?.slug || '') || slugs.has(p.slug) || !conCoordenadas(p) ||
      !['activo', 'ciudad'].includes(p.precision) || !fuente ||
      ![p.lugar, p.localidad, p.pais].every((v) => typeof v === 'string' && v.trim()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(p.fechaConsulta || '')) {
      throw new Error('Una ubicación no supera el contrato documental');
    }
    slugs.add(p.slug);
    return Object.freeze({
      slug: p.slug, lat: p.lat, lng: p.lng, precision: p.precision, lugar: p.lugar.trim(),
      localidad: p.localidad.trim(), pais: p.pais.trim(), fuente, fechaConsulta: p.fechaConsulta, nota: String(p.nota || ''),
    });
  });
}

/* Las ofertas que tienen punto, cada una con su ubicación. */
export function unirOfertas(ofertas = [], ubicaciones = []) {
  const porSlug = new Map(ubicaciones.map((p) => [p.slug, p]));
  return (Array.isArray(ofertas) ? ofertas : []).filter((o) => o && porSlug.has(o.slug))
    .map((oferta) => ({ oferta, ubicacion: porSlug.get(oferta.slug) }));
}

/* «Ciudad, país o dirección»: todas las palabras tienen que estar. */
export function buscarEnZona(filas = [], consulta = '') {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (!palabras.length) return filas;
  return filas.filter(({ oferta, ubicacion }) => {
    const texto = normalizar([oferta.titulo, oferta.plataformaNombre, ubicacion.lugar, ubicacion.localidad, ubicacion.pais].join(' '));
    return palabras.every((palabra) => texto.includes(palabra));
  });
}

/* «Buscar aquí»: solo lo que cae dentro de la zona que se ve. */
export function dentroDeLimites(filas = [], limites = null) {
  if (!limites) return filas;
  const { sur, norte, oeste, este } = limites;
  if (![sur, norte, oeste, este].every(Number.isFinite)) return filas;
  return filas.filter(({ ubicacion: p }) => p.lat >= sur && p.lat <= norte && p.lng >= oeste && p.lng <= este);
}

/* Distancia en línea recta, en km (la misma fórmula de la web). */
export function distanciaKm(a, b) {
  if (!conCoordenadas(a) || !conCoordenadas(b)) return null;
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(Math.min(1, h)), Math.sqrt(Math.max(0, 1 - h)));
}

/* Con un origen (tu ubicación o el centro de la zona), lo más cercano primero. */
export function ordenarPorDistancia(filas = [], origen = null) {
  return filas.map((f) => ({ ...f, distanciaKm: distanciaKm(origen, f.ubicacion) })).sort((a, b) =>
    (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity) ||
    String(a.oferta.titulo).localeCompare(String(b.oferta.titulo), 'es'));
}

export const textoKm = (d) => (d < 1 ? '< 1 km' : `${new Intl.NumberFormat('es-ES').format(Math.round(d))} km`);

/* El centro de la zona buscada: el de la caja que contiene sus puntos. */
export function centroDe(filas = []) {
  const puntos = filas.map((f) => f.ubicacion).filter(conCoordenadas);
  if (!puntos.length) return null;
  const lats = puntos.map((p) => p.lat), lngs = puntos.map((p) => p.lng);
  return { lat: (Math.min(...lats) + Math.max(...lats)) / 2, lng: (Math.min(...lngs) + Math.max(...lngs)) / 2 };
}

export const fechaMapa = (iso) => String(iso || '').split('-').reverse().join('/');

/* Lo mínimo que la página del mapa necesita de cada punto. */
export function puntosParaMapa(filas = []) {
  return filas.map(({ oferta, ubicacion }) => ({
    slug: oferta.slug, lat: ubicacion.lat, lng: ubicacion.lng,
    color: COLOR_CATEGORIA[oferta.categoria] || '#9AA6BF', titulo: String(oferta.titulo || ''),
    aprox: ubicacion.precision === 'ciudad',
  }));
}

/* Texto dentro de un <script>: ni «<» ni saltos raros pueden cerrarlo. */
export const jsonSeguro = (valor) => JSON.stringify(valor)
  .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
  .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/* La página del mapa. Leaflet va dentro; las teselas salen de OpenStreetMap.
   Habla con la app por mensajes: «puntos» al tocar un marcador, «limites» al
   mover el mapa y «teselas» si el mapa base no carga. La app le pasa tu
   posición con `ubicar` (un punto azul) y la retira con `quitarUbicacion`:
   la página no la pide ni la envía a ningún sitio. */
export function htmlMapa(puntos = [], { js = LEAFLET_JS, css = LEAFLET_CSS } = {}) {
  const sinCierre = (codigo) => String(codigo).replace(/<\/(script|style)/gi, '<\\/$1');
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>${sinCierre(css)}</style>
<style>
html,body,#m{height:100%;margin:0;background:#171614}
.mk{display:grid;place-items:center;background:none;border:0}
.pin{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;box-sizing:border-box;border:3px solid #161A18;
 box-shadow:0 0 0 1.5px rgba(255,255,255,.85),0 3px 8px rgba(16,24,20,.35);color:#161A18;font:700 13px/1 -apple-system,Roboto,sans-serif}
.pin.varias{background:#2A2927;color:#fff}
.pin.aprox{width:20px;height:20px;border-width:2px;opacity:.9}
.pin i{width:8px;height:8px;border-radius:50%;background:#161A18}
.leaflet-control-zoom a{width:44px!important;height:44px!important;line-height:44px!important;font-size:22px!important}
</style></head><body><div id="m"></div>
<script>${sinCierre(js)}</script>
<script>
(function(){
 var puntos=${jsonSeguro(puntos)},RADIO=40,TOPE=18;
 function enviar(o){try{window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(o));}catch(e){}}
 if(typeof L==='undefined'){enviar({tipo:'error'});return;}
 var mapa=L.map('m',{zoomControl:false,worldCopyJump:true,maxZoom:TOPE}).setView([47.5,14.5],5);
 L.control.zoom({position:'bottomright'}).addTo(mapa);
 var capa=L.layerGroup().addTo(mapa),mal=0,bien=0,yo=null;
 function agrupar(){
  var grupos=[];
  puntos.forEach(function(p){
   var px=mapa.latLngToLayerPoint([p.lat,p.lng]),mejor=null,d=RADIO;
   grupos.forEach(function(g){var h=Math.hypot(g.x-px.x,g.y-px.y);if(h<d){d=h;mejor=g;}});
   if(mejor){mejor.x=(mejor.x*mejor.ps.length+px.x)/(mejor.ps.length+1);mejor.y=(mejor.y*mejor.ps.length+px.y)/(mejor.ps.length+1);mejor.ps.push(p);}
   else grupos.push({x:px.x,y:px.y,ps:[p]});
  });
  return grupos;
 }
 function dibujar(){
  capa.clearLayers();
  agrupar().forEach(function(g){
   var uno=g.ps.length===1,p=g.ps[0],mismo=g.ps.every(function(q){return q.color===p.color;});
   var lat=g.ps.reduce(function(s,q){return s+q.lat;},0)/g.ps.length,lng=g.ps.reduce(function(s,q){return s+q.lng;},0)/g.ps.length;
   var span=document.createElement('span');
   span.className='pin'+(uno?(p.aprox?' aprox':''):(mismo?'':' varias'));
   if(uno||mismo)span.style.background=p.color;
   if(uno)span.appendChild(document.createElement('i'));else span.textContent=String(g.ps.length);
   var marca=L.marker([lat,lng],{icon:L.divIcon({className:'mk',html:span.outerHTML,iconSize:[44,44],iconAnchor:[22,22]}),
    title:uno?p.titulo:'',keyboard:false}).addTo(capa);
   marca.on('click',function(){
    var juntos=g.ps.every(function(q){return q.lat===p.lat&&q.lng===p.lng;});
    if(!uno&&!juntos&&mapa.getZoom()<TOPE){mapa.fitBounds(L.latLngBounds(g.ps.map(function(q){return [q.lat,q.lng];})),{padding:[60,60],maxZoom:TOPE});return;}
    enviar({tipo:'puntos',slugs:g.ps.map(function(q){return q.slug;})});
   });
  });
 }
 function limites(){var b=mapa.getBounds();enviar({tipo:'limites',sur:b.getSouth(),norte:b.getNorth(),oeste:b.getWest(),este:b.getEast()});}
 window.pintar=function(nuevos,encuadrar){
  puntos=Array.isArray(nuevos)?nuevos:[];
  if(encuadrar&&puntos.length)mapa.fitBounds(L.latLngBounds(puntos.map(function(p){return [p.lat,p.lng];})),{padding:[44,44],maxZoom:12});
  dibujar();
 };
 window.reintentar=function(){mal=0;bien=0;teselas.redraw();};
 window.ubicar=function(lat,lng,cerca){
  if(typeof lat!=='number'||typeof lng!=='number'||!isFinite(lat)||!isFinite(lng))return;
  if(yo)mapa.removeLayer(yo);
  yo=L.circleMarker([lat,lng],{radius:8,color:'#fff',weight:3,fillColor:'#2463cf',fillOpacity:1,interactive:false}).addTo(mapa);
  var c=Array.isArray(cerca)?cerca.filter(function(p){return Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1]);}):[];
  if(c.length)mapa.fitBounds(L.latLngBounds([[lat,lng]].concat(c)),{padding:[48,48],maxZoom:13,animate:false});
  else mapa.setView([lat,lng],10,{animate:false});
 };
 window.quitarUbicacion=function(){if(yo){mapa.removeLayer(yo);yo=null;}};
 mapa.on('zoomend',dibujar);mapa.on('moveend',limites);
 window.pintar(puntos,true);
 var teselas=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,
  attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(mapa);
 teselas.on('tileload',function(){bien++;}).on('tileerror',function(){mal++;}).on('load',function(){enviar({tipo:'teselas',ok:!(mal&&!bien)});});
 enviar({tipo:'listo'});limites();
})();
</script></body></html>`;
}
