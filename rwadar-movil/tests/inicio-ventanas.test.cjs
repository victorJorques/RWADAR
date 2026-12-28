const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const web = fs.readFileSync(path.join(__dirname,'..','..','rwadar-site','assets','rwadar-20260820.js'),'utf8');
const movil = fs.readFileSync(path.join(__dirname,'..','componentes','BloquesInicio.js'),'utf8');
const logic = web.slice(web.indexOf('function ventanasInicio('),web.indexOf('function pintarVentanasInicio(')).trim();
assert.ok(logic.length && movil.includes(logic));
const ventanas = require('node:vm').runInNewContext(logic+';ventanasInicio');
const ficha = (slug, fin, cambios={}) => ({slug,coleccion:'principales',estadoRevision:'actual',alta:'2026-12-27',
 metricas:[{etiqueta:'Suscripción',valor:'Abierta hasta el '+fin}], ...cambios});
const normal = ficha('a','29/12/2026');
const lista = [normal, normal, ficha('b','11/01/2027'), ficha('c','12/01/2027'), ficha('d','27/12/2026'),
 ficha('e','31/02/2027'), ficha('f','30/12/2026',{coleccion:'secundario'}), ficha('g','31/12/2026',{estadoRevision:'no_verificable'}),
 ficha('h','30/12/2026',{avisos:[{tono:'stop'}]}), ficha('i','30/12/2026',{pais:'no_disponible'}),
 ficha('j','30/12/2026',{vencida:true}),ficha('k','',{metricas:[{etiqueta:'Reembolso',valor:'Hasta el 31/12/2026'}]}),
 ficha('l','',{alta:'2026-12-14',metricas:[{etiqueta:'Suscripción',valor:'Del 24/12/2026 al 28/12/2026, o antes si llega al límite'}]})];
const [altas,cierres] = ventanas(lista,'2026-12-28',o=>o.alta,o=>o.pais||'sin_confirmar',o=>!o.vencida,false);
assert.equal(altas.map(x=>x.o.slug).join(','),'a,b,c,k');
assert.equal(cierres.map(x=>x.o.slug).join(','),'l,a,b');
assert.equal(cierres[0].sello,'Hasta 28 dic');
assert.equal(cierres[1].acceso,'Acceso sin confirmar');
console.log('OK · fechas, orden, acceso, vigencia y paridad web/app');
