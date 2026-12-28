/* Presentación compartida web/app. Solo lee el catálogo recibido: no red,
   cotizaciones, dependencias de Node ni datos añadidos por slug/proveedor. */
(function publicarFichaEditorial(raiz) {
  'use strict';
  /* «Hoy» es el día de España (Europe/Madrid), como en la base desde la
     migración 45. Este archivo se sirve entero en la web y no puede hacer
     require: lleva una copia exacta del núcleo de lib/dia-espana.js (lo
     comprueba rwadar-movil/tests/dia-espana.test.cjs). No editar la copia. */
  /* dia-espana:nucleo:ini */
  function ultimoDomingoEspanaUTC(anio, mes) {
    const fin = new Date(Date.UTC(anio, mes + 1, 0));
    return Date.UTC(anio, mes, fin.getUTCDate() - fin.getUTCDay(), 1);
  }
  function desfaseEspanaMs(ms) {
    const anio = new Date(ms).getUTCFullYear();
    return (ms >= ultimoDomingoEspanaUTC(anio, 2) && ms < ultimoDomingoEspanaUTC(anio, 9) ? 2 : 1) * 3600000;
  }
  /* El día de España ('AAAA-MM-DD') de un instante (Date, ms o texto ISO; sin
     nada, ahora). null si el instante no es válido. */
  function hoyEspana(ahora) {
    const ms = ahora == null ? Date.now() : new Date(ahora).getTime();
    return Number.isFinite(ms) && Math.abs(ms) < 8.6e15 ? new Date(ms + desfaseEspanaMs(ms)).toISOString().slice(0, 10) : null;
  }
  /* dia-espana:nucleo:fin */
  const texto = valor => typeof valor === 'string' ? valor.trim() : '';
  const normal = valor => texto(valor).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function fecha(valor, limite) {
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
    const n = Date.parse(valor + 'T00:00:00Z');
    return Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === valor &&
      (!limite || valor <= limite) ? valor : null;
  }
  function fuente(valor) {
    try {
      const url = new URL(valor);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  }
  function referenciasDe(oferta, hoy) {
    const fuentes = new Set((Array.isArray(oferta.documentacion?.fuentes) ? oferta.documentacion.fuentes : []).map(fuente).filter(Boolean));
    return (Array.isArray(oferta.documentacion?.referencias) ? oferta.documentacion.referencias : [])
      .filter(r => r && texto(r.etiqueta) && texto(r.valor) && fuentes.has(fuente(r.fuente)) && fecha(r.fechaConsulta, hoy) &&
        (r.fechaDato == null || fecha(r.fechaDato, r.fechaConsulta)))
      .map(r => ({...r, fuente:fuente(r.fuente), fechaConsulta:fecha(r.fechaConsulta,hoy),
        fechaDato:fecha(r.fechaDato, r.fechaConsulta)}))
      .sort((a,b) => b.fechaConsulta.localeCompare(a.fechaConsulta) ||
        (b.fechaDato || '').localeCompare(a.fechaDato || '') ||
        a.etiqueta.localeCompare(b.etiqueta, 'es') || a.fuente.localeCompare(b.fuente));
  }
  // Rótulos legibles para las claves internas que trae el catálogo en las
  // referencias («accesoEspana · consulta 01/11/2026»). Solo cambia lo que se
  // pinta: los datos del catálogo y las búsquedas por etiqueta no se tocan.
  const ROTULOS = {
    precio:'Precio', minimo:'Mínimo de inversión', salida:'Salida', salida_instantanea:'Salida inmediata',
    accesoEspana:'Acceso desde España', accesoEspana_particulares:'Acceso desde España (particulares)',
    derecho:'Qué se adquiere', comisiones:'Comisiones', riesgos:'Riesgos', custodia:'Custodia',
    estado:'Estado de la oferta', entidad:'Entidad que comercializa', rentabilidad:'Rentabilidad', supervision:'Supervisión',
    patrimonio:'Patrimonio', actividad:'Operaciones recientes', umbral:'Umbral de financiación', regimen:'Régimen legal',
    recaudado:'Importe recaudado', kyc:'Verificación de identidad', folleto:'Folleto', fiscalidad:'Fiscalidad',
    divisa:'Moneda y tipo de cambio', documentos:'Documentos',
  };
  // Desde la entrega 2026-11-04 el catálogo ya trae el rótulo legible
  // («Acceso desde España · consulta 01/11/2026», mismos nombres que
  // rwadar-app/rotulos-referencias.js): se quita la fecha, que se pinta aparte.
  function rotuloReferencia(etiqueta) {
    const limpio = texto(etiqueta);
    const m = /^(.+?)\s*·\s*consulta\s+\d{2}\/\d{2}\/\d{4}$/.exec(limpio);
    if (!m) return limpio;
    const base = m[1].trim();
    if (Object.prototype.hasOwnProperty.call(ROTULOS, base)) return ROTULOS[base];
    if (!/^[a-z][A-Za-z0-9_]*$/.test(base)) return base;
    const palabras = base.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
    return palabras.charAt(0).toUpperCase() + palabras.slice(1);
  }
  // El rótulo es de la interfaz (se puede traducir) si viene de una clave
  // interna o coincide con uno de los rótulos de arriba; si no, es texto del catálogo.
  const ROTULOS_VISIBLES = new Set(Object.values(ROTULOS));
  const rotuloTraducible = etiqueta => ROTULOS_VISIBLES.has(rotuloReferencia(etiqueta));
  // Idioma de una cita literal de la fuente, solo si se ve claro (si no, '').
  const PALABRAS = {
    es:['el','los','las','y','que','en','por','con','para','del','una','se','es','su','al','como','más'],
    en:['the','of','and','to','is','are','for','with','you','your','by','on','be','this','that','from','may','will','an','in','all','at','which','it','or','not','has','have','its','as'],
    fr:['le','les','des','du','et','est','pour','une','sur','au','aux','avec','vous','souscripteurs','tous'],
    de:['der','die','das','und','ist','für','mit','von','den','dem','nicht','wird','wurde','auf','zu','gemäß',
      'ein','eine','einer','einem','eines','jeder','jedem','jede','bei','werden','sind','im','sich','auch','als','oder','nach','zum','zur','über'],
  };
  function idiomaCita(valor) {
    // «Investor:in», «Käufer:innen»: la forma de género alemana no cuenta como «in» inglés.
    const palabras = texto(valor).toLowerCase().replace(/([a-zäöüß])[:*_](?:in|innen)\b/g, '$1')
      .match(/[a-záéíóúüñàâçèêëîïôûßäö]+/g) || [];
    const cuenta = Object.fromEntries(Object.keys(PALABRAS).map(id => [id, palabras.filter(p => PALABRAS[id].includes(p)).length]));
    // «an» o «in» también son alemán: ä, ö, ü o ß inclinan hacia el alemán.
    if (/[äöüß]/.test(palabras.join(' '))) cuenta.de += 1;
    const orden = Object.entries(cuenta).sort((a, b) => b[1] - a[1]);
    return (orden[0][1] >= 2 && orden[0][1] >= 2 * orden[1][1]) || (orden[0][1] === 1 && !orden[1][1] && palabras.length >= 6)
      ? orden[0][0] : '';
  }
  const campo = (ref, valor) => ref ? {texto:valor ?? texto(ref.valor),fuente:ref.fuente,
    consultadaEl:ref.fechaConsulta,fechaDato:ref.fechaDato || null} : {texto:valor};
  function importeEuros(valor) {
    const limpio = texto(valor).replace(/\u00a0/g,' ');
    const m = /^(?:desde\s+)?([0-9][0-9., ]*)\s*(?:EUR|€|euros?)$/i.exec(limpio);
    if (!m) return null;
    let numero = m[1].replace(/ /g,'');
    const coma = numero.lastIndexOf(','); const punto = numero.lastIndexOf('.');
    if (coma >= 0 && punto >= 0) numero = coma > punto
      ? numero.replace(/\./g,'').replace(',','.') : numero.replace(/,/g,'');
    else if (coma >= 0) numero = /,\d{1,2}$/.test(numero) ? numero.replace(',','.') : numero.replace(/,/g,'');
    else if (punto >= 0) numero = /\.\d{3}(?:\.|$)/.test(numero) ? numero.replace(/\./g,'') : numero;
    const n = Number(numero);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  function resumenOferta(entrada, plataformas = [], ahora = new Date()) {
    const oferta = entrada && typeof entrada === 'object' ? entrada : {};
    const reloj = ahora === Date ? new Date() : new Date(ahora);
    const hoy = hoyEspana(reloj);
    const referencias = hoy ? referenciasDe(oferta,hoy) : [];
    const revisadaEl = fecha(oferta.documentacion?.revisadaEl, hoy) || fecha(oferta.verificadaEl,hoy);
    const revisionCifras = fecha(oferta.verificadaEl,hoy);
    const dias = Number(oferta.vigenciaDias);
    const vencida = !hoy || !revisionCifras || !Number.isInteger(dias) || dias < 1 ||
      Date.parse(hoy + 'T00:00:00Z') > Date.parse(revisionCifras + 'T00:00:00Z') + dias * 86400000;
    const principal = !oferta.coleccion || oferta.coleccion === 'principales';
    const actual = !vencida && oferta.estadoRevision === 'actual' && !oferta.cifrasPendientes && principal;
    // Reventa y próximas (03/11/2026, Víctor): no llevan rentabilidad ni precio
    // principal, pero sí enseñan el mínimo, el acceso y la salida documentados
    // con fuente y fecha mientras la ficha está vigente.
    const documental = !vencida && !principal && !oferta.cifrasPendientes;
    const conDatos = actual || documental;
    // En reventa y próximas solo cuentan las referencias redactadas para la
    // tarjeta, con etiqueta fija; las citas literales se quedan en la ficha.
    const paraTarjeta = r => principal ||
      /^(?:M[ií]nimo de inversi[oó]n|Acceso desde Espa[ñn]a|Salida|Reembolso)(?: \([^)]{1,60}\))?$/.test(texto(r.etiqueta));
    const ultimo = referencias[0];
    const estado = oferta.estadoRevision === 'fuentes_en_conflicto'
      ? {texto:'Las fuentes no coinciden',tono:'stop'}
      : vencida ? {texto:'Revisión pendiente · cifras ocultas',tono:'warn'}
      : oferta.coleccion === 'secundario' ? {texto:'Referencia de reventa · disponibilidad sin confirmar',tono:'neutro'}
      : oferta.coleccion === 'en_camino' ? {texto:'Anuncio documentado · apertura sin confirmar',tono:'neutro'}
      : oferta.estadoRevision !== 'actual' ? {texto:'No se pudo confirmar la apertura',tono:'warn'}
      : {texto:'Datos con fuente y fecha · consulta las condiciones',tono:'ok'};
    const elegible = referencias.filter(paraTarjeta).filter(r => {
      const etiqueta = normal(r.etiqueta);
      return !/precio|cotizacion|valor liquidativo|por (?:token|participacion|accion)/.test(etiqueta) &&
        /minim|suscripcion inicial/.test(etiqueta) &&
        !/por (?:token|participacion|accion)/.test(normal(r.valor));
    });
    const minimoRef = elegible[0];
    let minimo = {texto:conDatos ? 'No documentado en euros' : 'Sin mínimo vigente en euros'};
    if (conDatos && minimoRef) {
      const euros = importeEuros(minimoRef.valor);
      minimo = euros === null ? {...campo(minimoRef,'No documentado en euros'),unidadDocumentada:texto(minimoRef.valor)}
        : {...campo(minimoRef, new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(euros) + ' €'),euros};
    }
    const accesoRef = referencias.filter(paraTarjeta).find(r => /espana|spain/.test(normal(r.etiqueta)) &&
      /acceso|disponib|elegibil|residen/.test(normal(r.etiqueta)));
    const accesoExplicito = oferta.disponibleEs === true || oferta.disponibleEs === false;
    const accesoValor = normal(accesoRef?.valor);
    const accesoPositivo = /^(?:si|true)$/.test(accesoValor) ||
      (!/no |sin confirmar|no confirm|no acredita|consultar/.test(accesoValor) &&
       /disponible|admit|permit|acceso/.test(accesoValor));
    const accesoNegativo = /^(?:no|false)$/.test(accesoValor) || /no disponible|no admit|no permit|excluid/.test(accesoValor);
    let accesoEspana = {texto:'Sin comprobar si se puede contratar desde España',estado:'sin_comprobar'};
    if (actual && accesoExplicito && accesoRef &&
        (oferta.disponibleEs === true ? accesoPositivo : accesoNegativo)) {
      accesoEspana = {...campo(accesoRef,oferta.disponibleEs ? 'Disponible desde España según la fuente' : 'No disponible desde España según la fuente'),
        estado:oferta.disponibleEs ? 'si' : 'no'};
    } else if (documental && accesoRef && accesoPositivo !== accesoNegativo) {
      // Sin indicador propio (el contrato lo reserva a las principales): manda la referencia.
      accesoEspana = {...campo(accesoRef,accesoPositivo ? 'Disponible desde España según la fuente' : 'No disponible desde España según la fuente'),
        estado:accesoPositivo ? 'si' : 'no'};
    }
    const salidaRef = referencias.filter(paraTarjeta).find(r => /reembols|devolucion|salida|liquidacion|plazo/.test(normal(r.etiqueta)) &&
      !/emision|campana|suscripcion|captacion|cierre/.test(normal(r.etiqueta)));
    let salida = {texto:'Salida no documentada'};
    if (conDatos && salidaRef) salida = campo(salidaRef, rotuloReferencia(salidaRef.etiqueta).replace(/\s*·.*$/,'') + ': ' + texto(salidaRef.valor));
    else if (oferta.coleccion === 'secundario' && referencias.length &&
        Array.isArray(oferta.documentacion?.fuentes) && oferta.documentacion.fuentes.some(fuente)) {
      salida = campo(ultimo,'Reventa entre inversores; depende de que haya compradores');
    } else if (vencida && salidaRef) salida = {texto:'Salida por volver a comprobar'};
    const costesRefs = referencias.filter(r => /comision|coste|tarifa|gastos|fee|expense/.test(normal(r.etiqueta)) ||
      (/^(?:gestion|custodia) publicada(?:\s*·|$)/.test(normal(r.etiqueta)) && /%|tarifa|coste|gratis|gratuit|comision/.test(normal(r.valor))));
    const ultimaPorConcepto = new Map();
    for (const ref of costesRefs) {
      const etiqueta = normal(ref.etiqueta).replace(/\s*·\s*\d{2}\/\d{2}\/\d{4}\s*$/,'');
      // Solo equivalencias de etiquetas simples. Un gasto de gestión del
      // fondo y otro de la plataforma siguen siendo conceptos distintos.
      const simple = /^(?:comision publicada\s*·\s*|comision de |)(gestion|exito|performance|custodia)(?: publicada)?$/.exec(etiqueta);
      const concepto = simple ? (simple[1] === 'performance' ? 'exito' : simple[1]) : etiqueta;
      const clave = ref.fuente + '|' + concepto;
      if (!ultimaPorConcepto.has(clave)) ultimaPorConcepto.set(clave,ref);
    }
    const gastos = [...ultimaPorConcepto.values()];
    let costes = {texto:vencida && gastos.length ? 'Costes por volver a comprobar' : 'Costes no documentados',referencias:[]};
    if (actual && gastos.length) {
      costes = {texto:gastos.map(r => rotuloReferencia(r.etiqueta).replace(/\s*·\s*\d{2}\/\d{2}\/\d{4}\s*$/,'') + ': ' + texto(r.valor)).join('; '),
        referencias:gastos.map(r=>({...r}))};
      const fuentes = new Set(gastos.map(r=>r.fuente)), consultas = new Set(gastos.map(r=>r.fechaConsulta));
      if (fuentes.size === 1) costes.fuente = gastos[0].fuente;
      if (consultas.size === 1) costes.consultadaEl = gastos[0].fechaConsulta;
    }
    // No se usa la localización del activo ni el marco de su plataforma para
    // deducir elegibilidad, ticket o condiciones de salida de una oferta.
    void plataformas;
    return {minimo,accesoEspana,salida,costes,fechas:{revisadaEl:revisadaEl || null,
      comprobadaEl:ultimo?.fechaConsulta || null,fechaDato:ultimo?.fechaDato || null},estado,
      cifrasVigentes:actual,vencida};
  }
  /* El coste en una línea para las tarjetas (23/12/2026). Se escribe a mano, oferta por oferta, y solo sale mientras
     todas sus cifras sigan en el coste que publica la fuente: si cambia, la tarjeta remite a la ficha hasta revisarlo. */
  const COSTES_CORTOS = Object.freeze({
    'aktionariat': '0 % al comprar, 1,9 % al vender', 'dbs-oro-fisico-tokenizado': 'Hasta el 3 % sobre el oro',
    'franklin-fobxx-benji-us': '0,15 % neto al año', 'global-x-hscei-covered-call-m1': '0,75 % al año (estimado)',
    'kraken-xstocks': '1 % por compra, más diferencial', 'prosegur-digital-gold': '4 % al comprar, 6 % al vender',
    'robinhood-classic-stock-tokens': '0,1 % por cambio de divisa',
    'spiko-letras-del-tesoro-dolar': '0,25 % al año', 'spiko-letras-del-tesoro-euro': '0,25 % al año', 'spiko-letras-del-tesoro-libra': '0,25 % al año',
    'spiko-smart-cash-dolar': '0,25 % al año, más hasta 0,10 %', 'spiko-smart-cash-euro': '0,25 % al año, más hasta 0,10 %',
    'spiko-smart-cash-franco-suizo': '0,15 % al año, más hasta 0,10 %', 'spiko-smart-cash-libra': '0,25 % al año, más hasta 0,10 %',
    'monetae-hencorp-opportunity-token': '0,50 % al año', 'monetae-lunker1i-aria-utila': 'Sin comisión de compra; 0,25 % al revender',
    'securitize-arkvx': '2 % al entrar y 3,49 % al año',
    'securitize-stocks-cet': '0,10 % o 2 %, según el documento',
    'securitize-hlscope': '2,00 % al año, más 2,51 % del fondo', 'spiko-cash-carry-eur': '0,10 % y 1,00 % al año, más 25 % del exceso',
    'spiko-cash-carry-usd': '0,10 % y 1,00 % al año, más 25 % del exceso', 'stake-us-healthcare-assets-stk-gfh-hcf5': '1,50 % al entrar y 0,50 % al año, más IVA',
    'superstate-aprime': 'Hasta 0,35 % al año', 'superstate-invesco-iroxx': '0,20 % neto al año',
    'tokinvest-franklin-onchain-usd-sgbenji': '0,10 % al entrar y hasta 0,20 % al año', 'tokinvest-great-hampton-street': '2 % al entrar',
    'tokinvest-lingote-plata-record': '2 % al entrar, más 15 % de prima', 'tokinvest-lynxcap-bono': '2 % al entrar',
  });
  function costeCorto(oferta, resumen) {
    const t = texto(resumen && resumen.costes && resumen.costes.texto);
    if (!t || /no documentados|Confirma/i.test(t)) return 'Sin confirmar';
    const numeros = x => (x.replace(/(\d)\.(\d)/g, '$1,$2').match(/\d+(?:,\d+)?(?=\s?%)/g) || []);
    const corto = COSTES_CORTOS[oferta && oferta.slug], hay = new Set(numeros(t));
    return corto && numeros(corto).every(n => hay.has(n)) ? corto : 'Detallado en la ficha';
  }
  /* El coste en euros (25/12/2026, versión 22 del prototipo de Víctor): [% al entrar, % al año, % al salir, nota]. null es
     «la fuente no lo dice», nunca cero. Vale lo mismo que COSTES_CORTOS: solo mientras sus cifras sigan en la fuente.
     Donde la fuente da un tope, se cuenta el tope. */
  const COSTES_PARTES = Object.freeze({
    'aktionariat': [0, null, 1.9], 'franklin-fobxx-benji-us': [null, 0.15, null], 'global-x-hscei-covered-call-m1': [null, 0.75, null],
    'kraken-xstocks': [1, null, null, 'Aparte, un diferencial que Kraken no publica.'], 'prosegur-digital-gold': [4, null, 6],
    'robinhood-classic-stock-tokens': [0.1, null, 0.1], 'spiko-letras-del-tesoro-dolar': [null, 0.25, null],
    'spiko-letras-del-tesoro-euro': [null, 0.25, null], 'spiko-letras-del-tesoro-libra': [null, 0.25, null],
    'spiko-smart-cash-dolar': [0, 0.35, 0], 'spiko-smart-cash-euro': [0, 0.35, 0], 'spiko-smart-cash-libra': [0, 0.35, 0], 'spiko-smart-cash-franco-suizo': [0, 0.25, 0],
    'monetae-hencorp-opportunity-token': [null, 0.5, null], 'monetae-lunker1i-aria-utila': [0, 0, 0.25],
    'securitize-arkvx': [2, 3.49, null],
    'securitize-hlscope': [null, 4.51, null], 'spiko-cash-carry-eur': [0, 1.1, 0, 'Aparte, el 25 % de lo que supere al €STR.'],
    'spiko-cash-carry-usd': [0, 1.1, 0, 'Aparte, el 25 % de lo que supere al SOFR.'], 'stake-us-healthcare-assets-stk-gfh-hcf5': [1.5, 0.5, null, 'Aparte, el IVA del 5 % y los gastos del fondo.'],
    'superstate-aprime': [null, 0.35, null], 'superstate-invesco-iroxx': [null, 0.2, null],
    'tokinvest-franklin-onchain-usd-sgbenji': [0.1, 0.2, null], 'tokinvest-great-hampton-street': [2, null, null],
    'tokinvest-lingote-plata-record': [2, null, null, 'Aparte, una prima del 15 % sobre el precio.'], 'tokinvest-lynxcap-bono': [2, null, null],
  });
  function costePartes(oferta, resumen) {
    const p = COSTES_PARTES[oferta && oferta.slug];
    return p && costeCorto(oferta, resumen) === COSTES_CORTOS[oferta.slug] ? p : null;
  }
  /* Cuenta sencilla sobre lo que se pone, sin suponer que suba o baje. completo: la fuente publica los tres. */
  function costeEnEuros(partes, importe, anios) {
    if (!Array.isArray(partes) || !(importe > 0) || !(anios > 0)) return null;
    const [entrada, anual, salida] = partes.map((x, i) => i > 2 ? x : Number.isFinite(x) ? Math.round(importe * x * (i === 1 ? anios : 1)) / 100 : null);
    const sabidos = [entrada, anual, salida].filter(x => x !== null);
    return sabidos.length ? {entrada, anual, salida, total: Math.round(sabidos.reduce((a, b) => a + b, 0) * 100) / 100, completo: sabidos.length === 3, nota: partes[3] || ''} : null;
  }
  /* La regla única de vigencia para comparar y calcular (27/12/2026): si la revisión ha vencido (día de España), si las
     fuentes no coinciden o si la base ya no da sus cifras, no hay mínimo, coste, salida, país ni título comercial. Un
     hueco es «Sin confirmar», nunca cero. La usan el comparador y la calculadora de la web y las fichas prepintadas. */
  const SIN_CIFRAS = 'Cifras pendientes de nueva revisión';
  const esPrincipal = o => !o.coleccion || o.coleccion === 'principales';
  const sinCifrasEnLaBase = o => Boolean(o) && esPrincipal(o) && (o.cifrasPendientes === true || o.estadoRevision === 'fuentes_en_conflicto' ||
    (Array.isArray(o.metricas) && o.metricas.some(m => m && m.valor === SIN_CIFRAS)));
  function condicionesVigentes(o, ahora = new Date()) {
    const hoy = hoyEspana(ahora), caduca = o && fecha(o.caduca);
    return Boolean(hoy && caduca && hoy <= caduca) && o.estadoRevision !== 'fuentes_en_conflicto' &&
      (!esPrincipal(o) || o.estadoRevision === 'actual') && !sinCifrasEnLaBase(o);
  }
  /* El título de una oferta principal sin condiciones vigentes (28/12/2026): el comercial llevaba cifras y un «en captación»
     que ya nadie había vuelto a leer. Vencida la revisión se dice solo qué es; no significa que la oferta haya cerrado.
     `forzar` es para cuando ya se sabe que la base no da sus cifras (la caché de la app). */
  const TITULOS_NEUTROS = Object.freeze({
    'liqi-creditos-empresas': 'Liqi · créditos a empresas tokenizados', 'dbs-oro-fisico-tokenizado': 'DBS · oro físico tokenizado',
    'hashkey-jx-sbi-dividendo-japon': 'HashKey · JX, token sobre acciones japonesas', 'mtbill': 'mTBILL',
  });
  const tituloNeutro = o => TITULOS_NEUTROS[o.slug] || texto(o.plataformaNombre || o.plataforma) + ' · ' + texto(o.categoria);
  function tituloVigente(o, forzar = false) {
    return o && esPrincipal(o) && (forzar || sinCifrasEnLaBase(o)) ? tituloNeutro(o) : o && o.titulo;
  }
  function paraComparar(o, ahora = new Date()) {
    if (condicionesVigentes(o, ahora)) return o;
    const {coste, ...resto} = o;
    void coste;
    return {...resto, vigente: false, titulo: tituloNeutro(o) + ' (por volver a comprobar)', minimo: '', salida: '', costes: '',
      documentacion: {disponibilidad: null}};
  }
  const api = {tituloNeutro, tituloVigente, sinCifrasEnLaBase, condicionesVigentes, paraComparar, costeCorto, COSTES_CORTOS, COSTES_PARTES, costePartes, costeEnEuros, resumenOferta, rotuloReferencia, rotuloTraducible, idiomaCita};
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (raiz) raiz.RWAdarFichaEditorial = api;
})(typeof globalThis === 'object' ? globalThis : this);
