'use strict';
// Traducción local de presentación. Sin innerHTML, servicios ni envío de textos.
(() => {
  const idioma=globalThis.RWAdarIdioma;
  if(!idioma||globalThis.RWAdarIdiomaWebActivo)return;
  globalThis.RWAdarIdiomaWebActivo=true;
  const textos=new WeakMap(),atributos=new WeakMap();
  // Etiquetas propias de las páginas de consulta, separadas del catálogo y
  // del motor compartido ya congelado para el APK.
  const uiConsulta={
    'Cerrar detalle':'Close offer details','Oferta principal':'Primary offer',
    'Documentación de producto consultada':'Product documentation reviewed',
    'Plataforma registrada ante su supervisor':'Platform registered with its supervisor',
    'Registro de la plataforma por confirmar':'Platform registration unconfirmed',
    'Plataforma aún no evaluada en el radar':'Platform not yet assessed on the radar',
    'Qué es y quién lo ofrece':'What it is and who provides it','Proveedor':'Provider',
    'Tipo de activo':'Asset type','Supervisión de la plataforma':'Platform supervision',
    'Consultar ficha de plataforma':'View platform details','Cómo se recupera el dinero':'How you can exit',
    'Fuentes y fechas':'Sources and dates','Quién es':'Who they are',
    'Cómo funciona y qué se ha comprobado':'How it works and what has been checked',
    'Supervisión y alcance':'Supervision and scope','Quién puede acceder':'Who can access it',
    'Ofertas de esta plataforma en RWAdar':'Offers from this platform on RWAdar',
    'Antes de invertir':'Before you invest','¿Ves un error en esta ficha?':'See an error in these details?',
    'Saltar al contenido':'Skip to content','Principal':'Main navigation','Información':'Information',
    'Comunicar un error':'Report an error','Cómo verificamos':'How we check sources',
    'Transparencia comercial':'Commercial transparency','Privacidad y aviso legal':'Privacy and legal notice'
  };
  const traducibles=['aria-label','aria-description','title','placeholder','alt'];
  const selectorProtegido='script,style,code,pre,textarea,[contenteditable],[translate="no"],[data-idioma-control],[data-idioma-fuente]';
  // Solo cambia la interfaz. Datos, citas, nombres y texto documental no
  // pasan por el diccionario aunque coincidan con una etiqueta como Inicio.
  const originales=[
    '#emiLista .emi-tit','#emiLista .emi-donde','#emiLista .emi-lugar [lang="es"]',
    '#movilPanelInicio .inicio-oferta-tit','#movilPanelInicio .inicio-oferta-prov','#movilPanelInicio .inicio-oferta-aviso','.escaparate-comprobacion-motivo-fuente','.escaparate-comprobacion-dato','.escaparate-fuente-titulo',
    '#emiLista .escaparate-dato-principal b','#emiLista .escaparate-referencia','#emiLista .escaparate-aviso-compacto>[lang="es"]',
    '.escaparate-datos-clave dd:has(a)>.dato-fuente','.escaparate-datos-clave dd:has(a)>.escaparate-cita-original','#emiLista time','.escaparate-dialogo-cab h2','.escaparate-dialogo-imagen img',
    '.escaparate-dialogo-identidad','.escaparate-dialogo-resumen','.escaparate-documentacion-caracteristicas',
    // De las referencias fechadas solo son de la fuente el rótulo original, el valor y el alcance.
    '.escaparate-referencias-fechadas .ref-etiqueta-original','.escaparate-referencias-fechadas .ref-valor','.escaparate-referencias-fechadas .ref-alcance','.escaparate-dialogo-metricas','.escaparate-dialogo-avisos',
    '#grid .empresa-visual__texto strong','#grid .empresa-visual__imagen','#grid .ficha-nom h3','#grid .nota','#grid .aval',
    '#matrix .mm','#rlNom','#rlMeta','#dwId h3','#dwBody .pn-resumen>p','#dwBody .pn-claves','#dwBody .pn-origen-visual>span',
    '#dwBody .pn-verificacion-local-campo>p','#dwBody .pn-verificacion-local-alertas ul','#dwBody .pn-datos-grid dd','#dwBody .pn-fuentes',
    '#modal thead strong','#modal tbody td','#outlist .fn','#outlist .por','#outlist .fuentes',
    '#perfilCuerpo .quien','#perfilCuerpo .correo','#perfilCuerpo .perfil-ini','#perfilCuerpo input[name="name"]',
    '#perfilOfertas .perfil-oferta h3','#perfilOfertas .perfil-oferta p','#perfilEmpresas .movil-seguida h3','#cuentaIdentidad','#cuentaEstadoCorreo',
    '.comunidad-autor','.comunidad-texto','.ac-articulo','.ac-tldr ol','.ac-glosario dl','.ac-leccion-cab h1',
    '.ac-pregunta legend','.ac-opcion-texto','.ac-explicacion','.ac-aviso-legal',
    // Contenido de las lecciones que sigue en castellano: índice de secciones, «Da el siguiente paso» y aviso legal.
    '.ac-indice ol','#siguiente-paso>:not(.ac-sobrelinea)','.ac-legal>p','.ac-legal-propio','main[data-idioma-documental]',
    'main[data-ficha-consulta] p:not(.migas):not(.ui):not(:has(a))','main[data-ficha-consulta] .riesgos','main[data-ficha-consulta] .fuentes:not(.puntos)','main[data-ficha-consulta] figure'
  ].join(',');
  // El rótulo «Original source text» va sobre lo que cita la fuente, no sobre
  // textos de la interfaz: en el radar, sobre el punto leído (no sobre «26
  // platforms on the radar»); en Ofertas, sobre las tarjetas (no sobre el título
  // de la colección). Remates 04/11/2026.
  const superficies='.ac-legal,#emiLista .catalogo-principales,#emiLista .emis-rejilla,#emiLista,#grid,#matrix,#radarLee .rl-dato,#dwBody,#modalBody,.escaparate-dialogo-cuerpo,#outlist,#perfilCuerpo,.ac-texto,main[data-idioma-documental],main[data-ficha-consulta]';
  function traducir(origen){
    if(idioma.obtenerIdioma()==='en'){
      const limpio=origen.trim(),m=limpio.match(/^Ver las referencias documentales y sus fechas \((\d+)\)$/);
      if(limpio==='Todas')return origen.replace(limpio,idioma.traducir('Todos'));
      if(Object.hasOwn(uiConsulta,limpio))return origen.replace(limpio,uiConsulta[limpio]);
      if(m)return origen.replace(limpio,'View documentary references and dates ('+m[1]+')');
      // Frases con cifra o fecha de LISTA-FINAL.md (04/11/2026), solo de la web.
      for(const [re,en] of [[/^Ver sus (\d+) ofertas$/,'View its $1 offers'],[/^Fuente revisada el (.+)$/,'Source checked on $1'],
        [/^Fuentes consultadas · (.+)$/,'Sources checked · $1'],[/^Ver oferta en (.+) ↗$/,'See the offer on $1 ↗'],[/^Ir a la web de (.+) ↗$/,"Go to $1's website ↗"],
        [/^Ver los (\d+) datos consultados y sus fechas$/,'View the $1 data points checked and their dates'],
        [/^Revisadas el (.+)$/,'Reviewed $1'],[/^válidas 1 día más$/,'valid for 1 more day'],[/^válidas (\d+) días más$/,'valid for $1 more days'],
        [/^válidas hasta hoy$/,'valid until today'],[/^1 lección gratis en Academy$/,'1 free lesson on Academy'],[/^Dato del (.+)$/,'Data from $1'],[/^Consultamos la fuente por última vez el (.+?); el dato es del (.+?)\. Cada dato lleva su propia fecha\.$/,'We last checked the source on $1; the data is from $2. Each data point has its own date.'],[/^Consultamos la fuente por última vez el (.+?)\. Cada dato lleva su propia fecha\.$/,'We last checked the source on $1. Each data point has its own date.'],[/^(\d+) lecciones gratis en Academy$/,'$1 free lessons on Academy'],[/^Revisión editorial: (.+)$/,'Editorial review: $1'],[/^Última revisión del registro: (.+)$/,'Latest register review: $1']])
        if(re.test(limpio))return origen.replace(limpio,limpio.replace(re,en));
    }
    return idioma.traducir(origen);
  }
  function proteger(raiz){
    if(raiz.nodeType!==Node.ELEMENT_NODE&&raiz.nodeType!==Node.DOCUMENT_NODE)return;
    const nodos=[...(raiz.nodeType===Node.ELEMENT_NODE&&raiz.matches(originales)?[raiz]:[]),...raiz.querySelectorAll(originales)];
    for(const n of nodos){if(n.hasAttribute('data-idioma-fuente'))continue;n.setAttribute('data-idioma-fuente','es');n.lang='es';n.setAttribute('translate','no');}
  }
  const excluido=n=>n.parentElement?.closest(selectorProtegido);
  function texto(n){
    if(excluido(n)||!n.nodeValue?.trim())return;
    let dato=textos.get(n);
    if(!dato||n.nodeValue!==dato.ultimo)dato={original:n.nodeValue,ultimo:n.nodeValue};
    const nuevo=traducir(dato.original);
    if(n.nodeValue!==nuevo)n.nodeValue=nuevo;
    dato.ultimo=nuevo;textos.set(n,dato);
  }
  function atributo(n,nombre){
    if(!n.hasAttribute(nombre)||n.closest('[translate="no"],[contenteditable],[data-idioma-control],[data-idioma-fuente]'))return;
    let registro=atributos.get(n);if(!registro){registro={};atributos.set(n,registro);}
    const actual=n.getAttribute(nombre);
    let dato=registro[nombre];if(!dato||actual!==dato.ultimo)dato={original:actual,ultimo:actual};
    let origen=dato.original;
    const oferta=typeof EMI!=='undefined'&&EMI.find(o=>o.slug===(n.dataset.ofertaDetalle||n.dataset.guardarOferta||n.dataset.perfilOferta));
    const indice=n.dataset.abrir??n.dataset.comparar??(n.classList.contains('blip')?n.dataset.i:undefined);
    const plataforma=typeof P!=='undefined'&&indice!==undefined?P[Number(indice)]:null;
    const nombres=[...new Set([oferta&&oferta.titulo,oferta&&oferta.plataformaNombre,plataforma&&plataforma.n].filter(Boolean))].sort((a,b)=>b.length-a.length);
    const tokens=nombres.map((valor,i)=>({valor,token:'⟦RWADAR_DATO_'+i+'⟧'}));
    for(const {valor,token}of tokens)origen=origen.split(valor).join(token);
    let nuevo=traducir(origen);
    for(const {valor,token}of tokens)nuevo=nuevo.split(token).join(valor);
    if(actual!==nuevo)n.setAttribute(nombre,nuevo);
    dato.ultimo=nuevo;registro[nombre]=dato;
  }
  function recorrer(raiz,preparar=true){
    if(!raiz)return;
    if(raiz.nodeType===Node.TEXT_NODE){texto(raiz);return;}
    if(raiz.nodeType!==Node.ELEMENT_NODE&&raiz.nodeType!==Node.DOCUMENT_NODE)return;
    if(preparar)proteger(raiz);
    if(raiz.nodeType===Node.ELEMENT_NODE){
      if(raiz.hasAttribute('data-idioma-fuente')){marcarFuente(raiz);return;}
      if(raiz.matches(selectorProtegido))return;for(const a of traducibles)atributo(raiz,a);
    }
    for(const n of raiz.childNodes)recorrer(n,false);
  }
  function marcarFuente(fuente){
    if(!fuente.lang)fuente.lang=fuente.dataset.idiomaFuente||'es';
    fuente.setAttribute('translate','no');
    // Títulos y proveedores de los carruseles de Inicio: nombres propios, sin rótulo.
    if(fuente.closest('.inicio-carrusel'))return;
    const dialogo=fuente.closest('.escaparate-dialogo');
    const superficie=(dialogo&&dialogo.querySelector('.escaparate-dialogo-cuerpo'))||fuente.closest(superficies)||fuente;
    if(superficie!==fuente)fuente.removeAttribute('data-idioma-fuente-etiqueta');
    if(idioma.obtenerIdioma()==='en'){
      const etiqueta='Original source text ('+(fuente.lang.startsWith('es')?'Spanish':fuente.lang.startsWith('en')?'English':fuente.lang)+')';
      superficie.setAttribute('data-idioma-fuente-etiqueta',etiqueta);
    }else superficie.removeAttribute('data-idioma-fuente-etiqueta');
  }
  function controles(){
    const actual=idioma.obtenerIdioma();
    document.documentElement.lang=actual;
    for(const b of document.querySelectorAll('[data-elegir-idioma]'))b.setAttribute('aria-pressed',String(b.dataset.elegirIdioma===actual));
    for(const s of document.querySelectorAll('[data-idioma-estado]'))s.textContent=actual==='en'?'Language':'Idioma';
    for(const fuente of document.querySelectorAll('[data-idioma-fuente]'))marcarFuente(fuente);
  }
  function actualizar(){recorrer(document.body);recorrer(document.head.querySelector('title'));controles();}
  async function cambiar(valor){
    const x=window.scrollX,y=window.scrollY,foco=document.activeElement;
    const desplazamientos=[...document.querySelectorAll('.pn-body,.escaparate-dialogo-cuerpo,#modal')].map(n=>[n,n.scrollTop,n.scrollLeft]);
    try{await idioma.cambiarIdioma(valor);}catch{
      const aviso=document.querySelector('[data-idioma-aviso]');if(aviso){aviso.hidden=false;aviso.textContent=idioma.traducir('No se pudo guardar el idioma. Puedes seguir usándolo durante esta sesión.');}
    }
    requestAnimationFrame(()=>{window.scrollTo({left:x,top:y,behavior:'instant'});for(const [n,top,left]of desplazamientos){n.scrollTop=top;n.scrollLeft=left;}if(foco&&document.contains(foco))foco.focus({preventScroll:true});});
  }
  function iniciar(){
    const barra=document.createElement('nav');barra.className='idioma-selector';barra.dataset.idiomaControl='';
    barra.setAttribute('aria-label','Español / English');
    const etiqueta=document.createElement('span');etiqueta.dataset.idiomaEstado='';barra.appendChild(etiqueta);
    for(const [id,nombre]of [['es','Español'],['en','English']]){
      const boton=document.createElement('button');boton.type='button';boton.dataset.elegirIdioma=id;
      boton.lang=id;boton.textContent=nombre;boton.addEventListener('click',()=>cambiar(id));barra.appendChild(boton);
    }
    const aviso=document.createElement('span');aviso.dataset.idiomaAviso='';aviso.hidden=true;aviso.setAttribute('role','status');barra.appendChild(aviso);
    const lugar=document.querySelector('[data-selector-idioma]');
    // Con la interfaz del 23/12/2026 el idioma está en el pie y en Perfil: la barra solo sale donde no haya botones.
    if(lugar)lugar.appendChild(barra);else if(document.querySelector('[data-elegir-idioma]')){aviso.className='x-idioma-aviso';document.body.appendChild(aviso);}else document.body.insertBefore(barra,document.body.firstChild);
    idioma.suscribirIdioma(actualizar);
    // Botones de idioma de la página (cabecera e Inicio, 27/11/2026): los de la barra ya llevan el suyo.
    document.addEventListener('click',ev=>{
      const b=ev.target&&ev.target.closest&&ev.target.closest('[data-elegir-idioma]');
      if(b&&!b.closest('[data-idioma-control]'))cambiar(b.dataset.elegirIdioma);
    });
    const observado=new MutationObserver(cambios=>{
      for(const c of cambios){
        if(c.type==='characterData')texto(c.target);
        else if(c.type==='attributes'){
          if(c.attributeName==='data-idioma-fuente')marcarFuente(c.target);else atributo(c.target,c.attributeName);
        }
        else for(const n of c.addedNodes)recorrer(n);
      }
    });
    observado.observe(document.documentElement,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:[...traducibles,'data-idioma-fuente']});
    let almacenamiento;
    try{almacenamiento={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};}catch{almacenamiento={getItem:()=>null,setItem:()=>{throw Error('storage unavailable');}};}
    // Avisa a idioma-previo (en <head>) de que ya está traducida y se puede enseñar.
    idioma.cargarIdioma(almacenamiento).then(()=>{actualizar();if(typeof globalThis.RWAdarIdiomaListo==='function')globalThis.RWAdarIdiomaListo();});
    actualizar();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar,{once:true});else iniciar();
})();
