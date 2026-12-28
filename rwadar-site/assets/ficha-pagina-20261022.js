'use strict';
// Texto, fuentes y vigencia del mismo contrato que la app. Sin peticiones remotas.
(() => {
  const pagina=document.querySelector('main[data-oferta]');
  if (!pagina || !globalThis.RWAdarFichaEditorial) return;
  let oferta;
  try {oferta=JSON.parse(pagina.dataset.oferta);} catch {return;}
  // En las páginas de /en/, las frases que se repintan aquí llegan ya traducidas (rwadar-fichas-en.js).
  let EN={}; try {EN=JSON.parse(pagina.dataset.textosEn || '{}');} catch { /* en castellano */ }
  const T=s=>Object.prototype.hasOwnProperty.call(EN,s) ? EN[s] : s;
  // La misma regla que rwadar-fichas.js y la web: /api/ o JSON = consulta técnica.
  const consultaTecnica=url=>{
    try {const u=new URL(String(url)); return /(?:^|\/)api(?:\/|$)/i.test(u.pathname) || /\.json$/i.test(u.pathname) ||
      /(?:^|&)(?:format|output)=json(?:&|$)/i.test(u.search.slice(1));} catch {return false;}
  };
  /* Arriba, el estado en el país de quien mira (el de la cabecera). Con la revisión vencida no se afirma nada. */
  const ROTULOS={disponible:'Disponible',con_requisitos:'Con requisitos',no_disponible:'No disponible',sin_confirmar:'Sin confirmar'};
  function pintarEstado(vencida) {
    const caja=pagina.querySelector('[data-ficha-estado]'); if (!caja) return;
    let datos; try {datos=JSON.parse(caja.dataset.fichaEstado);} catch {return;}
    if (datos.coleccion!=='principales') return;
    let pais='ES'; try {pais=localStorage.getItem('rwadar-pais-residencia') || 'ES';} catch { /* España */ }
    const estado=vencida ? 'sin_confirmar' : Object.keys(datos.paises).find(e=>datos.paises[e].includes(pais)) || 'sin_confirmar';
    caja.className='x-estado x-est-'+estado;
    if (caja.firstElementChild.textContent!==T(ROTULOS[estado])) caja.firstElementChild.textContent=T(ROTULOS[estado]);
    if (vencida) for (const n of document.querySelectorAll('[data-cifra]')) n.textContent=T('Por volver a comprobar');
  }
  /* Guardar desde la ficha: en la lista de este navegador, la misma de Guardados. Con la cuenta abierta, lo de invitado
     pasa a ella al volver a Inicio; para quitarla se mira también la lista de esa cuenta si solo hay una. */
  const PREFIJO='rwadar.favoritos.v1:', INVITADO=PREFIJO+'invitado';
  function listasFavoritos() {
    try {
      const cuentas=localStorage.getItem('rwadar-con-cuenta')==='1' ? Object.keys(localStorage).filter(k=>k.startsWith(PREFIJO) && k!==INVITADO) : [];
      return [INVITADO,...(cuentas.length===1 ? cuentas : [])];
    } catch {return [];}
  }
  function leerFavoritos(clave) {
    try {const x=JSON.parse(localStorage.getItem(clave) || '{}'); return {empresas:Array.isArray(x.empresas) ? x.empresas : [],ofertas:Array.isArray(x.ofertas) ? x.ofertas : []};}
    catch {return {empresas:[],ofertas:[]};}
  }
  const guardar=pagina.querySelector('[data-ficha-guardar]');
  const guardada=()=>listasFavoritos().some(k=>leerFavoritos(k).ofertas.includes(oferta.slug));
  function pintarGuardar() {
    if (!guardar) return;
    const si=guardada();
    guardar.setAttribute('aria-pressed',String(si)); guardar.classList.toggle('on',si); guardar.textContent=(si ? '♥ ' : '♡ ')+T(si ? 'Guardada' : 'Guardar');
  }
  if (guardar) guardar.addEventListener('click',()=>{
    try {
      const quitar=guardada();
      for (const clave of quitar ? listasFavoritos() : [INVITADO]) {
        const f=leerFavoritos(clave); f.ofertas=quitar ? f.ofertas.filter(x=>x!==oferta.slug) : [oferta.slug,...f.ofertas].slice(0,200);
        localStorage.setItem(clave,JSON.stringify(f));
      }
    } catch { /* sin sitio en el navegador: no se guarda */ }
    pintarGuardar();
  });
  pintarGuardar();
  /* Si la revisión vence con la página ya publicada, el título comercial se cambia por el neutro (28/12/2026). */
  function pintarTitulo() {
    const f=globalThis.RWAdarFichaEditorial, h1=pagina.querySelector('h1');
    if (!h1 || !f.tituloNeutro || f.tituloVigente(oferta,true)===oferta.titulo) return;
    const neutro=f.tituloNeutro(oferta), categoria=String(oferta.categoria || '');
    h1.textContent=T(neutro)!==neutro || !neutro.endsWith(' · '+categoria) ? T(neutro) : neutro.slice(0,-categoria.length)+T(categoria);
    document.title=h1.textContent+' · RWAdar';
  }
  document.addEventListener('rwadar:pais',()=>pintar());
  function pintar() {
    const resumen=globalThis.RWAdarFichaEditorial.resumenOferta(oferta);
    pintarEstado(resumen.vencida===true);
    if (resumen.vencida===true) pintarTitulo();
    for (const nombre of ['minimo','accesoEspana','salida','costes','estado']) {
      const nodo=pagina.querySelector('[data-campo="'+nombre+'"]');
      const campo=resumen[nombre];
      if (!nodo || !campo) continue;
      /* El mínimo en su unidad («500 CHF», «Desde 71,90 € la participación en reventa (21/11)»), como la
         web y la transparencia de la ficha (auditoría del 21/11/2026): nunca «No documentado en euros» si está. */
      nodo.textContent=T(nombre==='minimo'&&campo.texto==='No documentado en euros'&&campo.unidadDocumentada?campo.unidadDocumentada:campo.texto);
      const referencias=Array.isArray(campo.referencias) && campo.referencias.length
        ? campo.referencias.map(r=>({fuente:r.fuente,consultadaEl:r.fechaConsulta,etiqueta:r.etiqueta}))
        : campo.fuente ? [campo] : [];
      for (const referencia of referencias) {
        const fecha=referencia.consultadaEl ? referencia.consultadaEl.split('-').reverse().join('/') : '';
        const rotular=globalThis.RWAdarFichaEditorial.rotuloReferencia;
        const rotulo=typeof rotular==='function' ? rotular(referencia.etiqueta) : String(referencia.etiqueta || '');
        // Una API o una respuesta JSON no es una página para personas: no se enlaza (QA 04/11/2026, n.º 12).
        if (consultaTecnica(referencia.fuente)) {
          const tecnica=document.createElement('span'); tecnica.className='consulta-tecnica';
          tecnica.textContent=' · '+(rotulo ? T(rotulo)+' · ' : '')+T('Consulta técnica')+(fecha ? ' · '+fecha : '');
          nodo.appendChild(tecnica); continue;
        }
        const fuente=document.createElement('a'); fuente.href=referencia.fuente;
        fuente.target='_blank'; fuente.rel='noopener noreferrer';
        fuente.textContent=' · '+T(rotulo || 'Fuente')+(fecha ? ' · '+T('consultada el')+' '+fecha : '')+' ↗';
        nodo.appendChild(fuente);
      }
    }
    // Contratable y mínimo/salida: con la revisión vencida no se afirma nada sobre «hoy» (falla cerrado).
    for (const [campo,motivo] of [['contratable','Pendiente de volver a comprobar: la revisión semanal ha caducado.'],
      ['minimoSalida','Mínimo y salida por volver a comprobar: la revisión semanal ha caducado.']]) {
      const nodo=pagina.querySelector('[data-campo="'+campo+'"]'), fila=nodo && nodo.parentElement;
      const caduca=resumen.vencida===true || campo==='contratable' && !(resumen.accesoEspana && resumen.accesoEspana.estado==='si');
      if (!nodo || !fila || !fila.dataset || fila.dataset.cumple!=='si' || !caduca) continue;
      fila.dataset.cumple='no'; nodo.textContent=T(motivo);
      const marca=fila.querySelector && fila.querySelector('.comprobacion-marca');
      if (marca) marca.textContent='✗ No';
      // Revisión legal 06/11/2026, 5.3: si ya no consta que se contrate hoy desde España, el botón dice que sales de RWAdar.
      const boton=campo==='contratable' && pagina.querySelector('[data-campo="botonProveedor"]');
      if (boton) boton.textContent=T('Ir a la web del proveedor (sales de RWAdar) ↗');
    }
    // Quinta comprobación de transparencia: revisada esta semana y sin fuentes en conflicto.
    const vigencia=pagina.querySelector('[data-campo="vigencia"]');
    if (vigencia) {
      const vigente=!resumen.vencida && oferta.estadoRevision==='actual';
      vigencia.textContent=T(vigente ? 'Sí: la revisión está vigente y las fuentes coinciden.' :
        'No: la revisión semanal ha caducado o no se pudo confirmar; consulta las condiciones en la fuente.');
      const fila=vigencia.parentElement, marca=fila && fila.querySelector('.comprobacion-marca');
      if (fila && fila.dataset) fila.dataset.cumple=vigente ? 'si' : 'no';
      if (marca) marca.textContent=vigente ? '✓ '+T('Sí') : '✗ No';
    }
  }
  pintar();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) pintar();});
  window.setInterval(pintar,60000);
})();
