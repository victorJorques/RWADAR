/* RWAdar · campaña Cartagena 16 (Hausera). Generado por lanzamiento/construir.mjs del paquete del piloto (27-29/11/2026),
   con tres ajustes de publicación el 01/12/2026 (marcados «Lanzamiento 01/12»): la versión 1 «Ficha clara», que eligió
   Hausera, siempre; la app se reconoce por su visor; y el botón a Hausera pasa por /ir/… para contar el clic. Los textos y
   el diseño de la ficha no cambian. */
/* =====================================================================
   RWAdar · Piloto Hausera «Cartagena 16» — datos y medición compartidos
   ---------------------------------------------------------------------
   BORRADOR CONFIDENCIAL. No publicar hasta la conformidad de Hausera.

   Todos los datos salen SOLO de la documentación oficial que Hausera
   envió el 26/11/2026. Cada cifra lleva su fuente (doc + apartado).
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Documentos oficiales (enlaces que envió Hausera) ---------- */
  const DOCS = {
    dossier:    { id: 'dossier',    nombre: 'Dossier del proyecto',            detalle: 'Hausera · PDF', url: 'https://drive.google.com/file/d/1kStAuK5GGopR3bUeT99oukk6gc68F3G6' },
    emision:    { id: 'emision',    nombre: 'Documento de emisión (whitepaper)', detalle: 'Firmado el 19/11/2026 · PDF', url: 'https://drive.google.com/file/d/1yVtK2PBgo59NpJj_EHAZoO5mrx6VCEFj' },
    valoracion: { id: 'valoracion', nombre: 'Informe de valoración de mercado', detalle: 'Arquitecto colegiado · firmado 18/11/2026 · PDF', url: 'https://drive.google.com/file/d/1c06va8He6tqPH-z1cruw-ufcCq3Ztf2o/' },
    contrato:   { id: 'contrato',   nombre: 'Acuerdo de reserva de suscripción', detalle: 'Modelo para particulares · PDF', url: 'https://drive.google.com/file/d/1IJZ064CkjGnRcbRLYuWcWai2mINsf6HK' },
    renders:    { id: 'renders',    nombre: 'Renders del proyecto', detalle: '18 imágenes · carpeta de Hausera', url: 'https://drive.google.com/drive/folders/1Mkw4pMj4VweI9fxWSxdX59tNPlEr03Fd' },
  };

  /* ---------- El proyecto, según los documentos ---------- */
  const P = {
    nombre: 'Cartagena 16',
    titulo: 'Cartagena 16 · 40 apartamentos turísticos en Playa Honda',
    resumen: 'Obligaciones tokenizadas para financiar el proyecto: comprar el solar, construir 40 apartamentos turísticos con piscina en Playa Honda (Cartagena) y venderlos. Con la venta se amortizan las obligaciones, según el resultado del proyecto.',
    lugar: 'Playa Honda · Cartagena (Murcia)',
    emisor: 'Hausera Property Manager SPV 13, S.A.',
    cif: 'A05820915',
    plataforma: 'Hausera',
    tipo: 'Obligaciones representadas con tecnología DLT (red Polygon)',
    contrato: '0xc3e3f25fbba68f360c33b9DFB9C08effc6079a95',
    minimo: 100,
    valores: 79240,
    importe: 7924000,
    duracionMeses: 20,
    prorrogaMeses: 4,
    prorrogaExtra: 1.1,
    vencimiento: '2028-08-23',
    preventa: '2026-12-16',
    inicio: '2026-12-23',
    fin: '2027-09-30',
    softcapFecha: '2026-12-30',
    softcapPct: 70,
    topeInversor: 22,
    topeAnual: 13.2,
    precioMinimoVenta: 9274580,
    ivaRecuperable: 392700,
    uso: [
      { k: 'Compra del solar (incluye proyecto)', v: 1870000 },
      { k: 'Obra',                                 v: 5100000 },
      { k: 'Impuestos',                            v: 624750 },
      { k: 'Costes operativos',                    v: 329250 },
      { k: 'Honorarios de Hausera por adelantado', v: 0 },
    ],
    escenarios: [
      { id: 'desfavorable', nombre: 'Desfavorable', m2: 2000, venta: 7800600,  total: 3.40,  inversor: 3.40, hausera: 0 },
      { id: 'base',         nombre: 'Base',         m2: 2378, venta: 9274580,  total: 22.00, inversor: 22,   hausera: 0 },
      { id: 'conservador',  nombre: 'Conservador',  m2: 2600, venta: 10140780, total: 32.93, inversor: 22,   hausera: 10.93 },
      { id: 'favorable',    nombre: 'Favorable',    m2: 2907, venta: 11337400, total: 48.03, inversor: 22,   hausera: 26.03 },
    ],
    edificio: {
      parcela: 1692, construida: 3900.30, vivienda: 2686.94, garaje: 1213.36,
      alturas: 'Planta baja + 9 y un sótano', apartamentos: 40, unDorm: 2, dosDorm: 38,
      plazas: 40, piscina: 'Piscina comunitaria en la cubierta',
      calle: 'Calle Río Alfambra y Avenida Playa Honda',
    },
    valoracion: { total: 11337400, m2: 4219, medio: 283400, firmada: '18/11/2026', metodo: 'Comparación con obra nueva y segunda mano de la zona' },
  };

  /* Apartamentos por planta, copiados del «Cuadro por finca» del informe de
     valoración (superficie del dossier en m²c, dormitorios, terraza y precio
     estimado con garaje). */
  const PLANTAS = (function () {
    const filas = {
      PB: [[72.48, 2, 26.18, 314400], [42.64, 1, 17.22, 170400], [42.64, 1, 17.22, 170400], [72.48, 2, 26.18, 314400]],
      1: [[72.48, 2, 17.24, 294500], [64.01, 2, 13.15, 264200], [64.01, 2, 13.15, 264200], [72.48, 2, 17.24, 294500]],
      2: [[72.48, 2, 27.82, 289500], [64.00, 2, 11.59, 267800], [64.00, 2, 11.59, 267800], [72.48, 2, 27.82, 289500]],
      3: [[72.48, 2, 17.24, 299800], [64.01, 2, 13.15, 269100], [64.01, 2, 13.15, 269100], [72.48, 2, 17.24, 299800]],
      4: [[72.48, 2, 27.82, 294500], [64.00, 2, 11.59, 272700], [64.00, 2, 11.59, 272700], [72.48, 2, 27.82, 294500]],
      5: [[72.48, 2, 17.24, 305200], [64.01, 2, 13.15, 273900], [64.01, 2, 13.15, 273900], [72.48, 2, 17.24, 305200]],
      6: [[72.48, 2, 27.82, 299400], [64.00, 2, 11.59, 277600], [64.00, 2, 11.59, 277600], [72.48, 2, 27.82, 299400]],
      7: [[72.48, 2, 17.24, 310500], [64.01, 2, 13.15, 278800], [64.01, 2, 13.15, 278800], [72.48, 2, 17.24, 310500]],
      8: [[72.48, 2, 27.82, 304300], [64.00, 2, 11.59, 282500], [64.00, 2, 11.59, 282500], [72.48, 2, 27.82, 304300]],
      9: [[72.48, 2, 17.24, 315900], [64.01, 2, 13.15, 283700], [64.01, 2, 13.15, 283700], [72.48, 2, 17.24, 315900]],
    };
    return ['9', '8', '7', '6', '5', '4', '3', '2', '1', 'PB'].map(k => ({
      id: k, nombre: k === 'PB' ? 'Planta baja' : `Planta ${k}`,
      pisos: filas[k].map(([m2, d, t, pvp]) => ({ m2, d, t, pvp })),
    }));
  })();

  const CALENDARIO = [
    /* RWA-03: Hausera dice que la preventa suele agotar los tickets, pero no lo asegura. Solo lo que dijo Hausera (Víctor, 09/12). Desde el día 17, en pasado. */
    { fecha: '2026-12-16', clave: true, t: 'Preventa', get d() { return etapa().fase === 'antes' || etapa().fase === 'preventa'
      ? 'Desde las 09:00 (hora de España) se puede hacer la reserva. Hausera dice que es el día en que normalmente se agotan los tickets.'
      : 'La preventa abrió el 16/12 a las 09:00.'; }, f: 'Hausera, 29/11/2026 · acuerdo de reserva de suscripción · hausera.io (preventa 16/12/2026 09:00h), leído el 09/12/2026' },
    { fecha: '2026-12-23', t: 'Se inicia el proyecto y la suscripción', d: 'En hausera.io, desde 100 €.', f: 'Documento de emisión §5.9' },
    { fecha: '2026-12-30', t: 'O se junta el 70 %, o se devuelve todo', d: 'Si a esta fecha no se han reunido 5.546.800 €, la emisión no se constituye y se devuelve el dinero, sin intereses.', f: 'Documento de emisión §5.9 · acuerdo de reserva, cláusula 3' },
    { fecha: '2027-09-30', t: 'Fin de la suscripción', d: 'Salvo que se complete antes.', f: 'Documento de emisión §5.9' },
    { fecha: '2028-08-23', t: 'Cobras, de una vez', d: 'Vencimiento previsto de la emisión. Con la venta del edificio se amortizan las obligaciones y recibes lo que corresponda: tu inversión y la ganancia.', f: 'Documento de emisión, portada y §2.3.5' },
  ];
  const RIESGOS = [
    { t: 'Puedes perder dinero', d: 'Ni el capital ni lo que se gane están garantizados: dependen de que el edificio se construya y se venda.', f: 'Documento de emisión §1 y §8' },
    { t: 'Si la venta sale peor, cobras menos', d: 'En el escenario desfavorable del propio documento, la ganancia sería del 3,40 % en total.', f: 'Documento de emisión §3.4' },
    { t: 'Licencias y obra', d: 'Retrasos en permisos o en la obra pueden alargar el plazo. La obra se contrata a precio cerrado: si sube su coste, no afecta a los inversores ni a su rentabilidad.', f: 'Documento de emisión §8.3 y §8.4 · Hausera, contrato de obra a precio cerrado' },
    { t: 'El plazo puede alargarse', d: 'Si la venta se retrasa, también se retrasa el cobro, porque hay prórrogas hasta vender.', f: 'Documento de emisión §2.3.5 y §2.3.7' },
    { t: 'Difícil de vender antes', d: 'Solo se puede transmitir a compradores que Hausera autorice.', f: 'Documento de emisión §6 y §8.6' },
    { t: 'Uso del dinero de la reserva', d: 'Hausera puede usarlo para avanzar el proyecto mientras se formaliza la emisión.', f: 'Acuerdo de reserva, cláusula 3' },
  ];

  const QUIEN = [
    { k: 'Emite las obligaciones', v: 'Hausera Property Manager SPV 13, S.A.', n: 'CIF A05820915' },
    { k: 'Revisó el documento', v: 'José María Manzanares EAFN', n: 'Asesor financiero inscrito en la CNMV (nº 21)' },
    { k: 'Registra los valores', v: 'Ursus-3 Capital AV, S.A.', n: 'Agencia de valores inscrita en la CNMV (nº 251) · entidad de inscripción y registro (ERIR)' },
    { k: 'Representa a los inversores', v: 'Sindicato de obligacionistas', n: 'Comisario: Fernando Mª Ramos Suárez (documento de emisión §5.4)' },
    { k: 'Valoró el edificio', v: 'Carlos Perona Lázaro, arquitecto', n: 'Informe de valoración de mercado · COAMU nº 2218, por encargo del emisor' },
  ];

  const IMG = {
    fachada: 'img/principal-horizontal.webp', fachadaV: 'img/principal-vertical.webp',
    galeria: [
      ['terraza-1', 'Piscina en la cubierta'], ['terraza-4', 'Terraza de la cubierta'], ['salon-1', 'Salón'],
      ['cocina-1', 'Cocina'], ['dormitorio-1', 'Dormitorio principal'], ['dormitorio-5', 'Dormitorio con terraza'],
      ['dormitorio-2', 'Segundo dormitorio'], ['bano', 'Baño'], ['terraza-6', 'Vistas desde la cubierta'],
    ],
  };

  /* ---------- Enlace medido (el que pidió Hausera + la variante) ----------
     Fernando, 26/11/2026: hausera.io?utm_medium=cpc&utm_source=rwadar&utm_campaign=cartagena16
     Se respeta tal cual y solo se añade utm_content para separar canal y piloto
     (web-a, web-b, app-a, app-b). Pendiente de que Hausera lo confirme. */
  const ENLACE_BASE = 'https://hausera.io/?utm_medium=cpc&utm_source=rwadar&utm_campaign=cartagena16';
  // Lanzamiento 01/12: el botón pasa por la página puente de RWAdar, que cuenta el clic y lleva a ENLACE_BASE con
  // utm_content=web-a o app-a (rwadar-site/ir/). Mismo destino que antes.
  const enlaceHausera = (canal, piloto) => (canal === 'app' ? '/ir/cartagena-16-app/' : '/ir/cartagena-16/');

  /* ---------- Formato ---------- */
  // useGrouping 'always': «1.000 €» y no «1000 €», también con cuatro cifras.
  const eur = (n, dec = 0) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: dec, minimumFractionDigits: dec, useGrouping: 'always' }).format(n);
  const num = (n, dec = 0) => new Intl.NumberFormat('es-ES', { maximumFractionDigits: dec, minimumFractionDigits: dec, useGrouping: 'always' }).format(n);
  const pct = (n) => `${num(n, n % 1 ? 2 : 0)} %`;
  const fecha = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
  /* Qué toca decir hoy: antes de la preventa (16/12), ese día, hasta la suscripción (23/12) y después. */
  const etapa = (ahora = Date.now()) => {
    const dia = 86400000, pre = new Date(P.preventa + 'T00:00:00+01:00').getTime(), ini = new Date(P.inicio + 'T00:00:00+01:00').getTime();
    const dias = Math.ceil((pre - ahora) / dia), f = (iso) => fecha(iso).slice(0, 5);
    if (ahora < pre) return { fase: 'antes', dias, sello: `Preventa el ${f(P.preventa)}`, cuenta: dias === 1 ? 'Preventa mañana' : `Preventa en ${dias} días`, barra: `preventa el ${f(P.preventa)}` };
    if (ahora < pre + dia) return { fase: 'preventa', dias: 0, sello: 'Preventa hoy', cuenta: 'Preventa hoy', barra: 'preventa hoy' };
    if (ahora < ini) return { fase: 'espera', dias: 0, sello: `Suscripción el ${f(P.inicio)}`, cuenta: `Suscripción el ${f(P.inicio)}`, barra: `suscripción el ${f(P.inicio)}` };
    return { fase: 'abierta', dias: 0, sello: 'Suscripción abierta', cuenta: 'Suscripción abierta', barra: 'suscripción abierta' };
  };
  const diasHasta = (iso) => {
    const objetivo = new Date(iso + 'T00:00:00+01:00').getTime();
    return Math.max(0, Math.ceil((objetivo - Date.now()) / 86400000));
  };

  /* ---------- Asignación A/B ----------
     Se sortea en cada visita (50/50) y NO se guarda nada en el dispositivo:
     así no hace falta pedir consentimiento (LSSI art. 22.2) y se cuenta por
     visita, no por persona. ?piloto=a|b lo fuerza para revisar. */
  function pilotoAsignado() {
    const q = new URLSearchParams(location.search).get('piloto');
    if (q === 'a' || q === 'b') return q;
    return Math.random() < 0.5 ? 'a' : 'b';
  }

  /* ---------- Medición ----------
     SOLO EN ESTA VISTA PREVIA el registro se guarda en este navegador para
     que el panel interno tenga algo que enseñar. En producción no se guarda
     nada en el dispositivo: cada acción se envía con sendBeacon a
     /api/medir (contador agregado por día, sin IP ni identificadores) y el
     clic a Hausera sale por /ir/cartagena16, que lo cuenta y redirige.
     Respeta «No rastrear» y Global Privacy Control. */
  const CLAVE = 'rwadar-c16-eventos';
  const CAMPANA = 'cartagena16';
  const oyentes = new Set();
  const privado = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  /* «real» en la web publicada (o con ?medir=real para probar contra un
     despliegue de revisión); en local, «vista previa». */
  const MODO = (location.hostname === 'rwadar.app' || location.hostname === 'rwadar.pages.dev' || /\.rwadar\.pages\.dev$/.test(location.hostname)
    || new URLSearchParams(location.search).get('medir') === 'real') ? 'real' : 'vista previa';
  const slug = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
  /* Del evento de la página a lo que guarda la base (lista cerrada de la 40). */
  function aServidor(e) {
    const m = {
      tarjeta_vista: ['tarjeta_vista', ''], tarjeta_abierta: ['tarjeta_abierta', ''], ficha_vista: ['ficha_vista', slug(e.origen)],
      lectura: ['lectura', String(parseInt(e.hasta, 10) || '')], tiempo: ['tiempo', String(e.seg || '')],
      simulador: ['simulador', slug(e.escenario)], planta: ['planta', slug(e.planta)], foto: ['foto', slug(e.foto)],
      documento: ['documento', slug(e.doc)], guardar: ['guardar', slug(e.valor)], clic_hausera: ['clic_salida', slug(e.lugar)],
      compartir: ['compartir', VIAS.includes(e.via) ? e.via : ''],
    }[e.evento];
    if (!m || !/^(web|app)$/.test(e.canal || '') || !/^[a-z]$/.test(e.piloto || '')) return null;
    return { campana: CAMPANA, variante: `${e.canal}-${e.piloto}`, accion: m[0], detalle: m[1] };
  }
  /* Cómo se llegó a la oferta, sin guardar la dirección de origen:
     catálogo (desde RWAdar), directo (enlace pegado o compartido, sin página
     de origen), buscador, redes u otra web; en la app, «app».
     Migración 42 (01/12/2026): con un enlace del botón Compartir de la ficha
     (?via=whatsapp|correo|enlace|otro), «compartido-…» y por dónde salió. */
  const VIAS = ['whatsapp', 'correo', 'enlace', 'otro'];
  function viaCompartida() { const v = new URLSearchParams(location.search).get('via'); return VIAS.includes(v) ? v : null; }
  function origenVisita(canal) {
    if (canal === 'app') return 'app';
    const via = viaCompartida();
    if (via) return 'compartido-' + via;
    // 09/12/2026: el sitio manda «Referrer-Policy: no-referrer», así que la llegada desde el catálogo no se veía
    // (salía «directo»). El catálogo abre la ficha con ?desde=catalogo y aquí se lee; no se guarda nada.
    if (new URLSearchParams(location.search).get('desde') === 'catalogo') return 'catalogo';
    let r = null; try { r = document.referrer ? new URL(document.referrer) : null; } catch (_) { r = null; }
    if (!r) return 'directo';
    if (r.origin === location.origin) return 'catalogo';
    const h = r.hostname.replace(/^www\./, '');
    if (/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|qwant|search\.brave)\./.test(h) || /^search\./.test(h)) return 'buscador';
    if (/(^|\.)(instagram|facebook|fb|t|x|twitter|linkedin|tiktok|whatsapp|wa|telegram|youtube|reddit|pinterest)\.(com|me|co|org)$/.test(h) || /^l\.(instagram|facebook)\.com$/.test(h) || h === 'lnkd.in') return 'redes';
    return 'otra-web';
  }
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '[]'); } catch (_) { return []; } }
  function medir(evento, datos = {}) {
    const e = { evento, ...datos, t: Date.now() };
    if (!privado) {
      if (MODO === 'real') {
        const cuerpo = aServidor(e);
        // sendBeacon manda text/plain y llega aunque la página se cierre (el clic a la empresa).
        if (cuerpo) try { navigator.sendBeacon('/api/medir', JSON.stringify(cuerpo)); } catch (_) {}
      } else {
        const todo = leer(); todo.push(e);
        try { localStorage.setItem(CLAVE, JSON.stringify(todo.slice(-800))); } catch (_) {}
      }
    }
    oyentes.forEach(f => { try { f(e, privado); } catch (_) {} });
    return e;
  }
  function borrar() { try { localStorage.removeItem(CLAVE); } catch (_) {} oyentes.forEach(f => f(null)); }
  const alMedir = (f) => { oyentes.add(f); return () => oyentes.delete(f); };

  /* Profundidad de lectura y tiempo en la ficha: 25/50/75/100 % y 15/30/60/120 s. */
  function medirLectura(contenedor, base) {
    const hechos = new Set();
    const el = contenedor || document.scrollingElement;
    const mirar = () => {
      const max = (el.scrollHeight - el.clientHeight) || 1;
      const p = (el.scrollTop / max) * 100;
      [25, 50, 75, 100].forEach(u => { if (p >= u - 1 && !hechos.has(u)) { hechos.add(u); medir('lectura', { ...base, hasta: u + ' %' }); } });
    };
    const blanco = contenedor || window;
    blanco.addEventListener('scroll', mirar, { passive: true });
    const inicio = Date.now(); const tiempos = new Set();
    const reloj = setInterval(() => {
      if (document.hidden) return;
      const s = (Date.now() - inicio) / 1000;
      [15, 30, 60, 120].forEach(u => { if (s >= u && !tiempos.has(u)) { tiempos.add(u); medir('tiempo', { ...base, seg: u }); } });
      if (tiempos.size === 4) clearInterval(reloj);
    }, 1000);
    return () => { clearInterval(reloj); blanco.removeEventListener('scroll', mirar); };
  }

  /* La tarjeta cuenta como «vista» cuando se ve al menos la mitad durante 1 s. */
  function medirVista(el, base) {
    if (!('IntersectionObserver' in window)) return;
    let temporizador = null, hecho = false;
    const io = new IntersectionObserver(([en]) => {
      if (hecho) return;
      if (en.isIntersecting && en.intersectionRatio >= 0.5) {
        temporizador = setTimeout(() => { hecho = true; medir('tarjeta_vista', base); io.disconnect(); }, 1000);
      } else clearTimeout(temporizador);
    }, { threshold: [0, 0.5, 1] });
    io.observe(el);
  }

  /* ---------- Resumen para el panel ---------- */
  const NOMBRES = {
    tarjeta_vista: 'Tarjeta vista', tarjeta_abierta: 'Tarjeta abierta', ficha_vista: 'Ficha abierta',
    lectura: 'Lectura', tiempo: 'Tiempo en la ficha', simulador: 'Simulador usado', planta: 'Planta consultada',
    foto: 'Foto ampliada', documento: 'Documento oficial abierto', clic_hausera: 'Clic a Hausera', guardar: 'Guardada',
    compartir: 'Compartida',
  };
  function resumen(eventos) {
    const grupos = {};
    for (const e of eventos) {
      const v = `${e.canal || '?'}-${e.piloto || '?'}`;
      grupos[v] = grupos[v] || { vistas: 0, aperturas: 0, fichas: 0, docs: 0, clics: 0, lect75: 0, seg60: 0, interacciones: 0, compartidas: 0, llegadasCompartidas: 0 };
      const g = grupos[v];
      if (e.evento === 'tarjeta_vista') g.vistas++;
      if (e.evento === 'tarjeta_abierta') g.aperturas++;
      if (e.evento === 'ficha_vista') g.fichas++;
      if (e.evento === 'documento') g.docs++;
      if (e.evento === 'clic_hausera') g.clics++;
      if (e.evento === 'compartir') g.compartidas++;
      if (e.evento === 'ficha_vista' && /^compartido-/.test(e.origen || '')) g.llegadasCompartidas++;
      if (e.evento === 'lectura' && e.hasta === '75 %') g.lect75++;
      if (e.evento === 'tiempo' && e.seg === 60) g.seg60++;
      if (['simulador', 'planta', 'foto'].includes(e.evento)) g.interacciones++;
    }
    return grupos;
  }

  /* La política de seguridad de la web (style-src 'self') no deja usar
     style="…" en el HTML: los valores van en data-css y se aplican aquí. */
  function estilos(raiz) {
    (raiz || document).querySelectorAll('[data-css]').forEach(el => {
      el.getAttribute('data-css').split(';').forEach(par => { const i = par.indexOf(':'); if (i > 0) el.style.setProperty(par.slice(0, i).trim(), par.slice(i + 1).trim()); });
      el.removeAttribute('data-css');
    });
  }


  /* ---------- Cálculos de RWAdar con la fórmula del emisor ----------
     Documento de emisión §3.4: plusvalía = venta + IVA recuperado − coste.
     El inversor cobra hasta el 22 % y el resto es de Hausera; por debajo de
     cero pierde en proporción. Simplificado: supone que el IVA se recupera. */
  const CALC = { coste: 7924000, iva: 392700, tope: 9274580, equilibrio: 7531300, desfavorable: 7800600, tasacion: 11337400, minimo70: 5546800 };
  function reparto(venta) {
    const plus = venta + CALC.iva - CALC.coste;
    const pct = plus / CALC.coste * 100;
    const inversor = Math.min(pct, 22);
    return { porCada100: Math.max(0, 100 + inversor), ganancia: inversor, hausera: Math.max(0, plus - 0.22 * CALC.coste), plus };
  }

  /* De cada 100 € (documento de emisión §3.3): obra, solar, impuestos, otros. */
  const CIEN = [
    { k: 'Construir el edificio', v: 64.36, c: '#25E39A' }, { k: 'Comprar el solar', v: 23.60, c: '#5B8CFF' },
    { k: 'Impuestos', v: 7.88, c: '#B583FF' }, { k: 'Otros costes', v: 4.16, c: '#958E83' },
  ];

  /* Lo que miraríamos antes de poner dinero (cálculos de RWAdar). */
  const TRES = [
    { cifra: '64 %', t: 'Es sobre todo obra', d: 'De cada 100 €, 64,36 € van a construir el edificio.', f: 'Documento de emisión §3.3' },
    { cifra: '7,53 M€', t: 'El precio a partir del cual no se pierde', d: 'Con la fórmula del documento, vendiendo por encima de 7.531.300 € se recupera lo invertido; a partir de 9.274.580 € se cobra el 22 % entero. El informe de valoración estima 11.337.400 €.', f: 'Documento de emisión §3.4 · informe de valoración · cálculo de RWAdar' },
    { cifra: '7 días', t: 'El 70 %, en la primera semana', d: 'La suscripción empieza el 23/12 y el 30/12 tiene que haber al menos 5.546.800 €. Si no, la emisión no se constituye y se devuelve el dinero, sin intereses.', f: 'Documento de emisión §5.9 · acuerdo de reserva, cláusula 5' },
  ];
  const JUSTOS = [
    { t: 'Los inversores cobran primero', d: 'Con la venta, los inversores tienen preferencia hasta el 22 %. Hausera solo cobra lo que pase de ahí: si no se llega, los inversores se llevan toda la plusvalía.', f: 'Dossier, «Modelo de remuneración a éxito» · documento de emisión §3.4' },
    { t: 'Hausera no cobra por adelantado', d: 'Sus honorarios en el presupuesto del proyecto son 0 €.', f: 'Dossier, «Datos financieros del proyecto»' },
    { t: 'Una sociedad solo para este edificio', d: 'La emisión la hace una sociedad creada para este proyecto, así que el resultado no depende de otras operaciones de Hausera.', f: 'Documento de emisión §1' },
    { t: 'Hay quien representa a los inversores', d: 'Los inversores forman un sindicato de obligacionistas, con un comisario que los representa ante el emisor.', f: 'Documento de emisión §5.4 y anexo I' },
    { t: 'El registro en CNMV lo lleva otra entidad', d: 'Se encarga una agencia de valores, y un asesor financiero ha revisado el documento.', f: 'Documento de emisión, portada y §5.2-5.3' },
  ];
  const COMPROBADO = [
    { ok: true, t: '¿Se puede contratar desde España?', d: 'Sí, en hausera.io, con la preventa y después la suscripción.', f: 'Documento de emisión §5.8 y §5.9 · acuerdo de reserva' },
    { ok: true, t: '¿Está bajo el paraguas de CNMV?', d: 'Sí. Hausera no está registrada en CNMV de manera directa porque no es posible al ser un promotor (no es una plataforma de financiación participativa, PFP), pero la emisión se supervisa y se registra a través de entidades registradas en CNMV, como son la EAFN, la ERIR y el Sindicato de Obligacionistas.', f: 'Hausera · documento de emisión, portada y §5.2-5.4' },
    { ok: true, t: '¿Cumple las reglas para ofrecerse sin folleto?', d: 'Sí. Está exenta de folleto por no superar 12 M€ en doce meses, como prevé la Ley de los Mercados de Valores.', f: 'Documento de emisión, información sobre la inversión' },
    { ok: true, t: '¿Están claros el mínimo y la salida?', d: 'Sí: desde 100 €, y se cobra con la venta del edificio.', f: 'Documento de emisión §5.11 y §6' },
    { ok: true, t: '¿Está disponible la documentación oficial?', d: 'Sí. El documento de emisión, el dossier, el informe de valoración y el acuerdo de reserva están enlazados en esta ficha, tal como los ha facilitado Hausera.', f: 'Documentación de Hausera, recibida el 26/11/2026' },
  ];

  const FUENTES = [
    ['Documento de emisión de obligaciones (whitepaper)', 'Firmado el 19/11/2026', 'Correo de Hausera, 26/11/2026'],
    ['Dossier del proyecto', 'Sin fecha', 'Correo de Hausera, 26/11/2026'],
    ['Informe de valoración de mercado', 'Firmado el 18/11/2026', 'Correo de Hausera, 26/11/2026'],
    ['Acuerdo de reserva de suscripción', 'Modelo para particulares', 'Correo de Hausera, 26/11/2026'],
    ['Renders del proyecto', 'Carpeta compartida', 'Correo de Hausera, 26/11/2026'],
    ['Indicaciones de Hausera: preventa del 16/12, obra a precio cerrado y supervisión', '29/11/2026', 'Correo de Hausera, 29/11/2026'],
  ];

  window.C16 = { etapa, origenVisita, VIAS, CALC, reparto, CIEN, TRES, JUSTOS, COMPROBADO, FUENTES, MODO, CAMPANA, aServidor, estilos, DOCS, P, PLANTAS, CALENDARIO, RIESGOS, QUIEN, IMG, ENLACE_BASE, enlaceHausera, eur, num, pct, fecha, diasHasta, pilotoAsignado, medir, alMedir, leer, borrar, medirLectura, medirVista, NOMBRES, resumen, privado };
})();

/* RWAdar · Piloto «Cartagena 16» · piezas de interfaz compartidas:
   la tarjeta viva, el panel de medición y el visor de fotos. */
(function () {
  'use strict';
  const { P, num, etapa, fecha, medir, medirVista } = window.C16;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  const FOTOS_TARJETA = [
    ['img/principal-horizontal.webp', 'Fachada del proyecto'],
    ['img/terraza-1.webp', 'Piscina en la cubierta'],
    ['img/salon-1.webp', 'Salón con vistas'],
    ['img/terraza-4.webp', 'Terraza de la cubierta'],
    ['img/dormitorio-5.webp', 'Dormitorio con terraza'],
  ];

  function torreSVG() {
    let v = '';
    for (let f = 0; f < 10; f++) for (let c = 0; c < 4; c++) {
      v += `<rect class="v" data-f="${f}" x="${6 + c * 9}" y="${66 - f * 6.2}" width="6" height="4" rx="1"/>`;
    }
    return `<svg class="tv-torre" viewBox="0 0 46 74" aria-hidden="true">
      <rect x="3" y="5" width="40" height="67" rx="3" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.14)"/>
      <rect class="agua" x="10" y="1.5" width="26" height="2.4" rx="1.2"/>${v}</svg>`;
  }

  /* La tarjeta viva. opciones: { canal, piloto, alAbrir, compacta } */
  function tarjeta(host, o) {
    const base = { canal: o.canal, piloto: o.piloto };
    const e = etapa(), dias = e.dias;
    host.innerHTML = `
      <article class="tv" tabindex="0" role="button" aria-label="Ver la ficha de ${P.titulo}">
        <div class="tv-imagen">
          ${FOTOS_TARJETA.map(([src, alt], i) => `<img class="tv-foto${i === 0 ? ' activa' : ''}" src="${src}" alt="${alt}. Render del proyecto facilitado por Hausera." ${i ? 'loading="lazy"' : ''} decoding="async">`).join('')}
          <div class="tv-barrido"></div>
          <div class="tv-historias">${FOTOS_TARJETA.map((_, i) => `<span class="${i === 0 ? 'viva' : ''}"><i></i></span>`).join('')}</div>
          <span class="tv-sello"><span class="ping"></span>${e.sello}</span>
          <button class="tv-guardar" type="button" aria-pressed="false">☆ Guardar</button>
          <div class="tv-pie-foto"><span class="tv-leyenda">${FOTOS_TARJETA[0][1]}</span><span class="tv-render">Render · Hausera</span></div>
        </div>
        <div class="tv-cuerpo">
          <p class="tv-marcas"><span class="etq etq-inmo">Inmobiliario</span><span class="etq etq-ok">España</span><span class="etq">Obra nueva</span></p>
          <h3 class="tv-tit">${P.titulo}</h3>
          <p class="tv-proc"><b>Hausera</b> · ${P.lugar}</p>
          ${torreSVG()}
          <dl class="tv-datos">
            <div><dt>Mínimo</dt><dd><span data-cuenta="100">0</span> €</dd></div>
            <div><dt>Plazo estimado</dt><dd><span data-cuenta="20">0</span> meses</dd></div>
            ${e.fase === 'antes' ? `<div><dt>Preventa en</dt><dd><span class="tv-cuenta" aria-label="${dias} días">${String(dias).split('').map(d => `<span class="dig">${d}</span>`).join('')}</span> ${dias === 1 ? 'día' : 'días'}</dd></div>` : `<div><dt>${e.fase === 'preventa' ? 'Preventa' : 'Suscripción'}</dt><dd>${e.fase === 'preventa' ? 'Hoy' : e.fase === 'espera' ? fecha(P.inicio).slice(0, 5) : 'Abierta'}</dd></div>`}
          </dl>
          <div class="tv-accion"><span class="txt">Hasta 22 % en total, antes de impuestos, si se vende al precio previsto. No garantizado.</span><span class="tv-ir" aria-hidden="true">›</span></div>
        </div>
      </article>`;
    const tv = $('.tv', host);

    /* Fotos que se funden con zoom lento y barra de «historias». */
    const fotos = [...tv.querySelectorAll('.tv-foto')];
    const barras = [...tv.querySelectorAll('.tv-historias span')];
    const leyenda = $('.tv-leyenda', tv);
    let i = 0, pausa = false;
    const siguiente = () => {
      if (pausa || document.hidden) return;
      fotos[i].classList.remove('activa'); barras[i].classList.remove('viva'); barras[i].classList.add('hecha');
      i = (i + 1) % fotos.length;
      if (i === 0) barras.forEach(b => b.classList.remove('hecha'));
      fotos[i].classList.add('activa'); barras[i].classList.add('viva');
      leyenda.style.opacity = 0; setTimeout(() => { leyenda.textContent = FOTOS_TARJETA[i][1]; leyenda.style.opacity = 1; }, 250);
    };
    if (!reducido) setInterval(siguiente, 4600);

    /* Ventanas del edificio que se encienden planta a planta. */
    const ventanas = [...tv.querySelectorAll('.tv-torre rect.v')];
    if (!reducido) {
      let paso = 0;
      setInterval(() => {
        if (document.hidden) return;
        if (paso < 10) ventanas.filter(v => +v.dataset.f === paso).forEach((v, k) => setTimeout(() => v.classList.add('on'), k * 60));
        else if (paso < 16) { const v = ventanas[Math.floor(Math.random() * ventanas.length)]; v.classList.toggle('on'); }
        else { ventanas.forEach(v => v.classList.remove('on')); paso = -1; }
        paso++;
      }, 380);
    } else ventanas.forEach(v => v.classList.add('on'));

    /* Números que suben al aparecer. */
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      tv.querySelectorAll('[data-cuenta]').forEach(el => {
        const fin = +el.dataset.cuenta, t0 = performance.now();
        const tic = (t) => { const k = Math.min(1, (t - t0) / 1100); el.textContent = num(Math.round(fin * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tic); };
        reducido ? (el.textContent = fin) : requestAnimationFrame(tic);
      });
    }, { threshold: .4 });
    io.observe(tv);

    /* Inclinación 3D y brillo que sigue al puntero (solo con ratón). */
    if (!reducido && matchMedia('(hover: hover)').matches) {
      tv.addEventListener('pointermove', (e) => {
        const r = tv.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        tv.style.setProperty('--mx', `${x * 100}%`); tv.style.setProperty('--my', `${y * 100}%`);
        tv.style.setProperty('--ry', `${(x - .5) * 7}deg`); tv.style.setProperty('--rx', `${(.5 - y) * 6}deg`);
      });
      tv.addEventListener('pointerleave', () => { tv.style.setProperty('--rx', '0deg'); tv.style.setProperty('--ry', '0deg'); });
    }
    tv.addEventListener('pointerenter', () => { pausa = false; });

    /* Guardar (en este navegador) */
    const g = $('.tv-guardar', tv);
    g.addEventListener('click', (e) => {
      e.stopPropagation();
      const on = g.getAttribute('aria-pressed') !== 'true';
      g.setAttribute('aria-pressed', on); g.textContent = on ? '★ Guardada' : '☆ Guardar';
      g.classList.remove('late'); void g.offsetWidth; g.classList.add('late');
      medir('guardar', { ...base, valor: on ? 'sí' : 'no' });
    });

    const abrir = () => { medir('tarjeta_abierta', base); o.alAbrir && o.alAbrir(); };
    tv.addEventListener('click', abrir);
    tv.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); } });
    medirVista(tv, base);
    return tv;
  }

  /* Visor de fotos a pantalla completa. */
  function visor() {
    let v = $('.visor');
    if (!v) {
      v = document.createElement('div'); v.className = 'visor'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
      v.innerHTML = `<button class="btn btn-tonal" type="button" aria-label="Cerrar">✕</button><img alt=""><p></p>`;
      document.body.append(v);
      const cerrar = () => v.classList.remove('abierto');
      v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('button')) cerrar(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
    }
    return (src, txt) => { $('img', v).src = src; $('img', v).alt = txt; $('p', v).textContent = `${txt} · render del proyecto facilitado por Hausera`; v.classList.add('abierto'); };
  }

  window.C16UI = { tarjeta, visor, FOTOS_TARJETA };
})();

/* RWAdar · Piloto «Cartagena 16» · la ficha, por secciones.
   La usan la web y la app. Piloto A = «Ficha clara»; Piloto B = «Recorrido». */
(function () {
  'use strict';
  const { P, PLANTAS, CALENDARIO, RIESGOS, QUIEN, DOCS, IMG, CALC, reparto, CIEN, TRES, JUSTOS, COMPROBADO, FUENTES, enlaceHausera, eur, num, pct, fecha, diasHasta, etapa, medir } = window.C16;
  const $ = (s, r = document) => r.querySelector(s);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const F = {
    portada: 'Dossier del proyecto', emision: 'Documento de emisión', valoracion: 'Informe de valoración',
  };

  const cta = (b, lugar, txt = 'Ir a Hausera') =>
    `<a class="btn btn-senal" data-hausera="${lugar}" href="${enlaceHausera(b.canal, b.piloto)}" target="_blank" rel="noopener">${txt} <span class="btn-flecha" aria-hidden="true">↗</span></a>`;

  /* ---------------- Secciones ---------------- */
  const S = {};

  S.cabecera = (b) => `
    <nav class="fi-migas"><a href="#" data-volver>Ofertas</a> / Cartagena 16</nav>
    <p class="fi-marcas"><span class="etq etq-inmo">Inmobiliario</span><span class="etq etq-aviso"><span class="ping"></span>${etapa().fase === 'antes' ? `Preventa el ${fecha(P.preventa)}` : etapa().sello}</span><span class="etq etq-ok">Se puede invertir desde España</span></p>
    <h1 class="fi-h1">Cartagena 16 · 40 apartamentos turísticos en Playa Honda</h1>
    <p class="fi-entradilla">${P.resumen}</p>
    <p class="fi-quien">Lo ofrece <b>Hausera</b> · emite ${P.emisor} · ${P.lugar}</p>`;

  S.heroSimple = () => `
    <figure class="fi-hero fi-video" data-video>
      <img src="${IMG.fachada}" alt="Render de la fachada del edificio Cartagena 16" decoding="async">
      <button type="button" class="fi-video-play" data-video-play aria-label="Ver el vídeo de Cartagena 16 (30 segundos, con sonido)"><span class="fi-video-icono" aria-hidden="true"></span><span class="fi-video-txt">Ver el vídeo <small>· 30 s</small></span></button>
      <figcaption>Render del proyecto · Hausera</figcaption>
    </figure>
    <div class="fi-tira">${IMG.galeria.slice(0, 6).map(([f, t]) => `<button type="button" data-foto="img/${f}.webp" data-txt="${t}"><img src="img/${f}-mini.webp" alt="${t}" loading="lazy"></button>`).join('')}</div>`;

  S.heroInmersivo = () => `
    <section class="fi-inm" data-parallax>
      <img class="fi-inm-img" src="${IMG.fachada}" alt="Render de la fachada del edificio Cartagena 16">
      <div class="fi-inm-velo"></div>
      <div class="fi-inm-txt">
        <p class="fi-marcas"><span class="etq etq-inmo">Inmobiliario</span><span class="etq etq-aviso"><span class="ping"></span>${etapa().fase === 'antes' ? `${etapa().cuenta} · ${fecha(P.preventa).slice(0, 5)}` : etapa().sello}</span></p>
        <h1 class="fi-h1 grande">Diez plantas<br>entre dos mares.</h1>
        <p class="fi-entradilla">Cartagena 16, de Hausera: un proyecto de 40 apartamentos turísticos en Playa Honda, entre el Mar Menor y el Mediterráneo, que puedes financiar desde 100 €.</p>
        <p class="fi-baja"><span></span>Desliza para recorrerlo</p>
      </div>
    </section>`;

  S.esencial = () => {
    const d = [
      ['Mínimo para entrar', eur(P.minimo), `${num(P.valores)} valores de 100 €`, F.emision + ', portada'],
      ['Importe total', eur(P.importe), 'Compra, obra, impuestos y costes', F.emision + ' §3.3'],
      ['Plazo estimado', `${P.duracionMeses} meses`, 'Sin fecha cierta: depende de la venta', F.emision + ' §2.3.5'],
      ['Tope para el inversor', '22 % en total', '13,20 % anual simple si se cumple el plazo; en caso de retraso, un 1,1 % extra por cada mes de prórroga, si hay plusvalía. Antes de impuestos. Es un tope, no una promesa', F.emision + ' §1 y §2.3.5'],
      ['Preventa', `${fecha(P.preventa).slice(0, 5)}`, 'El día para entrar, con el acuerdo de reserva de suscripción', 'Hausera · acuerdo de reserva'],
      ['Mínimo para seguir', `70 % a ${fecha(P.softcapFecha).slice(0, 5)}`, 'Si no, la emisión no sigue adelante', F.emision + ' §5.9'],
    ];
    return `<section class="fi-sec"><h2>Lo esencial</h2>
      <div class="fi-esencial">${d.map(([k, v, n, f]) => `<div><dt>${k}</dt><dd>${v}</dd><p>${n}</p><span class="fuente">${f}</span></div>`).join('')}</div>
      <p class="fi-nota">Qué compras: <b>obligaciones</b>, representadas como tokens en la red Polygon.</p></section>`;
  };

  S.fases = () => {
    const f = [
      ['Hausera busca y valida el proyecto', 'Solar en Playa Honda con proyecto de 40 apartamentos.'],
      ['Preventa y suscripción', `Preventa el ${fecha(P.preventa)}, con acuerdo de reserva; suscripción desde el ${fecha(P.inicio)}, desde 100 €.`],
      ['Compra y construcción', 'Con el dinero reunido se compra el solar y se levanta el edificio.'],
      ['Venta', 'Los apartamentos se venden una vez terminados.'],
      ['Amortización y reparto', 'Con la venta se amortizan las obligaciones: recibes tu inversión y, si hay plusvalía, hasta un 22 % (antes de impuestos).'],
    ];
    return `<section class="fi-sec"><h2>Cómo funciona</h2><ol class="fi-fases">${f.map(([t, d], i) => `<li data-css="--i:${i}"><span class="mono">0${i}</span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol><span class="fuente">${F.portada}, «Fases de la oportunidad»</span></section>`;
  };

  S.sitio = () => `
    <section class="fi-sec fi-sitio">
      <div class="fi-sitio-img" data-revela><img src="img/terraza-5.webp" alt="Terraza de la cubierta con vistas. Render del proyecto facilitado por Hausera"></div>
      <div>
        <p class="fi-ante">El sitio</p>
        <h2>Entre el Mar Menor y el Mediterráneo</h2>
        <p>A pocos minutos de Cabo de Palos, La Manga, el Parque Regional de Calblanque y Cartagena. En la ${P.edificio.calle}.</p>
        <dl class="fi-cifras">
          <div><dt>Parcela</dt><dd data-cuenta="${P.edificio.parcela}">0</dd><p>m² según catastro</p></div>
          <div><dt>Construidos</dt><dd data-cuenta="3900">0</dd><p>m² en total</p></div>
          <div><dt>Días de sol</dt><dd>+<span data-cuenta="300">0</span></dd><p>al año</p></div>
        </dl>
        <span class="fuente">${F.portada}, «Descripción del mercado» · ${F.valoracion} §2</span>
      </div>
    </section>`;

  S.edificio = () => `
    <section class="fi-sec">
      <p class="fi-ante">El edificio, planta a planta</p>
      <h2>40 apartamentos, 40 plazas de garaje y piscina arriba</h2>
      <p class="fi-sub">Toca una planta. Los precios son la estimación de venta del informe de valoración (con garaje), no precios de compra para ti.</p>
      <div class="fi-edif">
        <svg class="fi-torre" viewBox="0 0 220 380" role="group" aria-label="Plantas del edificio">
          <rect x="40" y="16" width="140" height="16" rx="4" class="cub" data-planta="cub"/>
          <rect x="62" y="20" width="96" height="7" rx="3.5" class="pisc"/>
          <text x="110" y="12" class="rot">Cubierta · piscina</text>
          ${PLANTAS.map((pl, i) => `<g class="pl" data-planta="${pl.id}" tabindex="0" role="button" aria-label="${pl.nombre}">
            <rect x="40" y="${36 + i * 28}" width="140" height="25" rx="3"/>
            ${[0, 1, 2, 3].map(c => `<rect class="vent" x="${50 + c * 32}" y="${43 + i * 28}" width="24" height="11" rx="2"/>`).join('')}
            <text x="25" y="${53 + i * 28}" class="num">${pl.id}</text></g>`).join('')}
          <g class="pl sot" data-planta="S" tabindex="0" role="button" aria-label="Sótano"><rect x="34" y="320" width="152" height="26" rx="3"/><text x="110" y="337" class="rot2">Sótano · 40 plazas</text></g>
          <line x1="10" x2="210" y1="316" y2="316" class="suelo"/>
        </svg>
        <div class="fi-planta" aria-live="polite"></div>
      </div>
      <span class="fuente">${F.valoracion}, «Cuadro por finca» y §2</span>
    </section>`;

  S.simulador = () => `
    <section class="fi-sec fi-sim" id="simulador">
      <p class="fi-ante">De dónde sale lo que se gana</p>
      <h2>Prueba los cuatro escenarios del documento</h2>
      <p class="fi-sub">Lo que se gana sale de vender el edificio por encima de lo que costó. Los inversores cobran primero, hasta el 22 %; lo que pase de ahí es para Hausera. Si se vende peor, cobras menos.</p>
      <div class="fi-sim-caja">
        <label class="fi-sim-imp"><span>Si pusieras</span><output class="mono" data-imp>1.000 €</output>
          <input type="range" min="100" max="20000" step="100" value="1000" aria-label="Importe"></label>
        <div class="fi-seg" role="radiogroup" aria-label="Escenario">${P.escenarios.map(e => `<button type="button" role="radio" aria-checked="${e.id === 'base'}" data-esc="${e.id}">${e.nombre}</button>`).join('')}</div>
        <div class="fi-sim-res">
          <div><span>Recibirías al final</span><b class="mono" data-total>1.220 €</b><small data-gan>220 € más que lo invertido</small></div>
          <div><span>Al año, si dura 20 meses</span><b class="mono" data-anual>13,20 %</b><small>rentabilidad simple</small></div>
        </div>
        <div class="fi-barra" aria-hidden="true"><div class="fi-barra-inv"></div><div class="fi-barra-hau"></div><span class="fi-tope" data-css="left:${22 / 50 * 100}%">tope 22 %</span></div>
        <div class="fi-leyenda"><span><i class="inv"></i>Inversores</span><span><i class="hau"></i>Hausera</span><span data-venta class="mono"></span></div>
        <p class="fi-cuenta-venta" data-cuenta-venta></p>
      </div>
      <span class="fuente">${F.emision} §3.4, «Escenarios económicos». Son estimaciones del emisor, no una previsión de RWAdar ni un indicador fiable de resultados.</span>
    </section>`;

  S.fondos = () => {
    const tot = P.importe;
    const col = ['#F2B23C', '#5B8CFF', '#B583FF', '#958E83'];
    const u = P.uso.filter(x => x.v > 0);
    return `<section class="fi-sec"><p class="fi-ante">Adónde va el dinero</p><h2>${eur(tot)}, partida a partida</h2>
      <div class="fi-fondos" data-revela>${u.map((x, i) => `<span data-css="--w:${x.v / tot * 100}%;--c:${col[i]}" title="${x.k}"></span>`).join('')}</div>
      <ul class="fi-fondos-l">${u.map((x, i) => `<li><i data-css="background:${col[i]}"></i>${x.k}<b class="mono">${eur(x.v)}</b><small class="mono">${num(x.v / tot * 100, 1)} %</small></li>`).join('')}
        <li><i data-css="background:transparent;border:1px solid var(--bd)"></i>Honorarios de Hausera por adelantado<b class="mono">0 €</b><small>cobra solo de la plusvalía, por encima del 22 %</small></li></ul>
      <span class="fuente">${F.emision} §3.3 · ${F.portada}, «Datos financieros del proyecto»</span></section>`;
  };

  S.galeria = () => `
    <section class="fi-sec"><p class="fi-ante">Por dentro</p><h2>Así lo ha diseñado Hausera</h2>
      <div class="fi-gal">${IMG.galeria.map(([f, t], i) => `<button type="button" class="g${i}" data-foto="img/${f}.webp" data-txt="${t}" data-revela><img src="img/${f}.webp" alt="${t}" loading="lazy"><span>${t}</span></button>`).join('')}</div>
      <span class="fuente">Renders facilitados por Hausera. No son fotos del edificio, que aún no existe.</span></section>`;

  S.calendario = () => {
    const hoy = Date.now();
    return `<section class="fi-sec"><p class="fi-ante">Calendario</p><h2>Las fechas que importan</h2>
      <ol class="fi-cal">${CALENDARIO.map(c => { const pas = c.fecha && new Date(c.fecha).getTime() < hoy; return `<li class="${[pas ? 'pasada' : '', c.clave ? 'clave' : ''].join(' ').trim()}" data-revela><time class="mono">${fecha(c.fecha)}${c.clave ? '<em>La fecha clave</em>' : ''}</time><b>${c.t}</b><p>${c.d}</p><span class="fuente">${c.f}</span></li>`; }).join('')}</ol>
      <p class="fi-nota">Si a los 20 meses no se ha vendido, Hausera puede alargar hasta 4 meses y, después, seguir alargando hasta vender, revisando el precio cada trimestre (ajustes orientativos del 5 %).</p></section>`;
  };

  S.riesgos = () => `
    <section class="fi-sec"><p class="fi-ante">Antes de decidir</p><h2>Riesgos, según la documentación</h2>
      <div class="fi-riesgos">${RIESGOS.map((r, i) => `<article data-revela data-css="--i:${i}"><b>${r.t}</b><p>${r.d}</p><span class="fuente">${r.f}</span></article>`).join('')}</div>
      <p class="fi-nota">Hausera pide un test a quien no es inversor profesional para ver si la inversión encaja con su experiencia. Fiscalidad: lo que se gane tributa como rendimiento del capital mobiliario, con una retención vigente del 19 %.</p></section>`;

  S.quien = () => `
    <section class="fi-sec"><p class="fi-ante">Quién es quién</p><h2>Las entidades del documento</h2>
      <dl class="fi-quienes">${QUIEN.map(q => `<div><dt>${q.k}</dt><dd>${q.v}</dd><p>${q.n}</p></div>`).join('')}
        <div><dt>Registro de los tokens</dt><dd class="mono fi-hash">${P.contrato.slice(0, 10)}…${P.contrato.slice(-6)}</dd><p>Contrato inteligente en Polygon <button type="button" class="fi-copiar" data-copiar="${P.contrato}">Copiar</button></p></div></dl>
      <span class="fuente">${F.emision}, portada y §5</span></section>`;

  S.documentos = () => `
    <section class="fi-sec" id="documentos"><p class="fi-ante">Documentación oficial</p><h2>Los documentos de Hausera, a un clic</h2>
      <p class="fi-sub">Los originales de Hausera, para quien quiera leerlos enteros. Se abren directamente.</p>
      <div class="fi-docs">${Object.values(DOCS).map(d => `<a href="${d.url}" target="_blank" rel="noopener" data-doc="${d.id}"><span class="fi-doc-ic${d.id === 'renders' ? ' img' : ''}" aria-hidden="true">${d.id === 'renders' ? 'IMG' : 'PDF'}</span><span><b>${d.nombre}</b><small>${d.detalle}</small></span><span class="fi-doc-ir" aria-hidden="true">↗</span></a>`).join('')}</div></section>`;

  S.cierre = (b) => `
    <section class="fi-sec fi-cierre">
      <h2>¿Quieres seguir?</h2>
      <p>La reserva, el test de idoneidad y la inversión se hacen en Hausera. RWAdar no cobra por esta ficha ni recibe dinero de las inversiones.</p>
      ${cta(b, 'cierre', 'Ver Cartagena 16 en Hausera')}
      <p class="fi-legal">Información de la documentación oficial de Hausera, leída el 27/11/2026 y revisada con Hausera el 29/11/2026. RWAdar informa; no asesora ni recomienda invertir. Invertir tiene riesgos: puedes perder parte o todo lo que inviertas.</p>
    </section>`;


  /* ---------- Secciones nuevas (28/11/2026) ---------- */
  const M = (n) => `${num(n / 1e6, 2)} M€`;

  S.frase = () => `
    <section class="fi-sec fi-frase">
      <p class="fi-frase-1">Inviertes desde <b>100 €</b>. Si todo sale según el plan, en agosto de 2028 recibes tu inversión más un <b class="si">22 % de rentabilidad</b>.</p>
      <p class="fi-frase-2">Si sale mal, recibes menos de lo invertido. Y si sale muy mal, puedes no recibir nada. Esta ficha está para que entiendas las dos mitades de esa frase antes de decidir. Sobre los beneficios obtenidos, Hausera practicará la retención fiscal correspondiente.</p>
    </section>`;

  S.queEs = () => `
    <section class="fi-sec"><p class="fi-ante">Qué es, sin tecnicismos</p><h2>Aportas financiación para que una empresa construya un edificio y lo venda</h2>
      <ul class="fi-quees">
        <li class="si"><i>1</i><span>La empresa compra un solar en Playa Honda, levanta <b>40 apartamentos turísticos</b> y los vende.</span></li>
        <li class="si"><i>2</i><span>Cuando venda, recibes lo que corresponda según el resultado: tu inversión más una parte del beneficio, <b>con un tope del 22 %</b>.</span></li>
        <li class="no"><i>✕</i><span><b>No compras un apartamento</b> ni un trozo del edificio: no eres propietario de nada.</span></li>
        <li class="no"><i>✕</i><span><b>No cobras nada por el camino.</b> Ni alquileres ni intereses mensuales: se cobra todo de una vez, al final.</span></li>
        <li class="no"><i>✕</i><span><b>No puedes sacar el dinero cuando quieras.</b> Puede no haber un mercado donde revenderlo.</span></li>
      </ul>
      <p class="fi-nota">En los papeles se llama «obligaciones con tecnología DLT»: las obligaciones son un instrumento de deuda en el que, a diferencia de un préstamo, lo que se recupera depende del resultado del proyecto; y DLT quiere decir que el registro de quién tiene qué se lleva en una cadena de bloques.</p>
      <span class="fuente">Documento de emisión §1, §2.3 y §6</span></section>`;

  S.curva = () => {
    const X0 = 56, X1 = 620, Y0 = 268, Y1 = 26, VMAX = 12e6, RMAX = 130;
    const x = v => X0 + (v / VMAX) * (X1 - X0), y = r => Y0 - (r / RMAX) * (Y0 - Y1);
    const r0 = reparto(0).porCada100;
    const linea = `M${x(0)},${y(r0)} L${x(CALC.tope)},${y(122)} L${x(VMAX)},${y(122)}`;
    const marca = (v, t1, t2, alto, clase, fin) => { const tx = fin ? x(v) - 6 : x(v) + 6, an = fin ? ' text-anchor="end"' : ''; return `<g class="fi-curva-m ${clase}"><line x1="${x(v)}" x2="${x(v)}" y1="${Y0}" y2="${Y1}"/><text x="${tx}" y="${alto}"${an}>${t1}</text><text x="${tx}" y="${alto}" dy="1.25em" class="s"${an}>${t2}</text></g>`; };
    return `<section class="fi-sec fi-curva" id="curva"><p class="fi-ante">Cuánto puedes ganar, y cuánto puedes perder</p>
      <h2>Todo depende de por cuánto se venda el edificio</h2>
      <p class="fi-sub">Mueve el precio de venta y mira qué te llega por cada 100 € que inviertas. Si el edificio se vende por debajo de lo que costó, se pierde.</p>
      <div class="fi-curva-caja">
        <svg viewBox="0 0 640 300" class="fi-curva-svg" role="img" aria-label="Lo que recibes por cada 100 € según el precio de venta del edificio">
          <rect x="${X0}" y="${y(100)}" width="${x(CALC.equilibrio) - X0}" height="${Y0 - y(100)}" class="zona-mal"/>
          ${[0, 50, 100, 122].map(r => `<g class="eje"><line x1="${X0}" x2="${X1}" y1="${y(r)}" y2="${y(r)}"/><text x="${X0 - 8}" y="${y(r) + 4}" text-anchor="end">${r} €</text></g>`).join('')}
          ${[0, 2, 4, 6, 8, 10, 12].map(m => `<text class="ejex" x="${x(m * 1e6)}" y="${Y0 + 18}" text-anchor="middle">${m}</text>`).join('')}
          <text class="ejex t" x="${(X0 + X1) / 2}" y="${Y0 + 32}" text-anchor="middle">Precio de venta del edificio, en millones de euros</text>
          ${marca(CALC.equilibrio, 'Ni ganas ni pierdes', M(CALC.equilibrio), 212, 'eq')}
          ${marca(CALC.tope, 'Ya no ganas más', M(CALC.tope), 146, 'tope', true)}
          ${marca(CALC.tasacion, 'Valoración', M(CALC.tasacion), 106, 'tas', true)}
          <path d="${linea}" class="fi-curva-l"/>
          <line class="fi-curva-cruz" x1="0" x2="0" y1="${Y0}" y2="${Y1}"/>
          <circle class="fi-curva-p" r="7" cx="0" cy="0"/>
        </svg>
        <label class="fi-curva-rango"><span>Precio de venta</span><output class="mono" data-venta>11,34 M€</output>
          <input type="range" min="0" max="12000000" step="100" value="${CALC.tasacion}" aria-label="Precio de venta del edificio"></label>
        <div class="fi-curva-chips" role="group" aria-label="Escenarios">
          <button type="button" data-v="${CALC.equilibrio}">Equilibrio</button>
          <button type="button" data-v="${CALC.desfavorable}">Desfavorable del emisor</button>
          <button type="button" data-v="${CALC.tope}">Base</button>
          <button type="button" data-v="10140780">Conservador</button>
          <button type="button" data-v="${CALC.tasacion}">Valoración</button>
        </div>
        <div class="fi-curva-res">
          <div><span>Por cada 100 € recibes, antes de impuestos</span><b class="mono" data-r100>122,00 €</b><small data-estado>Ganas el máximo</small></div>
          <div><span>Tu ganancia, antes de impuestos</span><b class="mono" data-gan>+22,00 €</b><small>por cada 100 €</small></div>
          <div><span>Honorarios de éxito de Hausera</span><b class="mono hau" data-hau>2.062.820 €</b><small>lo que pase del 22 % para los inversores</small></div>
        </div>
      </div>
      <span class="fuente">Fórmula del documento de emisión §3.4 (venta + 392.700 € de IVA recuperado − 7.924.000 € de coste). El punto de equilibrio y la curva son cálculo de RWAdar a partir de esa fórmula.</span>
    </section>`;
  };

  S.solar = () => `
    <section class="fi-sec"><p class="fi-ante">Así está hoy</p><h2>Hoy es un solar; el edificio está por construir</h2>
      <p class="fi-sub">Fotos reales de la parcela, del dossier de Hausera. Las demás imágenes de esta ficha son renders del proyecto.</p>
      <div class="fi-solar">
        <button type="button" class="aereo" data-foto="img/solar-aereo.webp" data-txt="Vista aérea: la parcela, marcada en rojo"><img src="img/solar-aereo.webp" alt="Vista aérea de Playa Honda con la parcela del proyecto marcada en rojo" loading="lazy"><span>La parcela, marcada en rojo</span></button>
        <button type="button" data-foto="img/solar-1.webp" data-txt="El solar hoy"><img src="img/solar-1.webp" alt="El solar hoy, con hierba y pinos" loading="lazy"><span>El solar hoy</span></button>
        <button type="button" data-foto="img/solar-2.webp" data-txt="Dentro del solar"><img src="img/solar-2.webp" alt="Pinos dentro del solar" loading="lazy"><span>Dentro del solar</span></button>
        <button type="button" data-foto="img/solar-3.webp" data-txt="El acceso a la parcela"><img src="img/solar-3.webp" alt="Calle arbolada junto a la parcela" loading="lazy"><span>El acceso</span></button>
      </div>
      <span class="fuente">Dossier del proyecto, «Imágenes del inmueble (actual)»</span></section>`;

  S.cien = () => `
    <section class="fi-sec"><p class="fi-ante">A dónde va tu dinero</p><h2>De cada 100 € que inviertes</h2>
      <div class="fi-cien" data-revela>${CIEN.map(c => `<span data-css="--w:${c.v}%;--c:${c.c}"><b>${num(c.v, 2)} €</b></span>`).join('')}</div>
      <ul class="fi-cien-l">${CIEN.map(c => `<li><i data-css="background:${c.c}"></i>${c.k}<b class="mono">${num(c.v, 2)} €</b></li>`).join('')}</ul>
      <span class="fuente">Documento de emisión §3.3 · reparto por cada 100 €: cálculo de RWAdar</span></section>`;

  S.tres = () => `
    <section class="fi-sec"><p class="fi-ante">Tres cifras para entenderla</p><h2>Lo que conviene tener presente</h2>
      <div class="fi-tres">${TRES.map((x, i) => `<article data-revela data-css="--i:${i}"><b class="cifra mono">${x.cifra}</b><h3>${x.t}</h3><p>${x.d}</p><span class="fuente">${x.f}</span></article>`).join('')}</div></section>`;

  S.justos = () => `
    <section class="fi-sec"><p class="fi-ante">Cómo está planteada</p><h2>A favor del inversor, según la documentación</h2>
      <ul class="fi-justos">${JUSTOS.map(x => `<li><i>✓</i><span><b>${x.t}.</b> ${x.d}<span class="fuente">${x.f}</span></span></li>`).join('')}</ul></section>`;

  S.comprobado = () => `
    <section class="fi-sec"><p class="fi-ante">Lo que hemos comprobado</p><h2>Cinco preguntas antes de decidir</h2>
      <p class="fi-sub">Respondidas con la documentación de Hausera en la mano. No son una nota: son lo que conviene saber antes de invertir.</p>
      <ul class="fi-comp">${COMPROBADO.map(x => `<li class="${x.ok ? 'ok' : 'no'}"><i>${x.ok ? '✓' : '✕'}</i><div><b>${x.t}</b><p>${x.d}</p><span class="fuente">${x.f}</span></div></li>`).join('')}</ul></section>`;

  S.detalle = () => `
    <section class="fi-sec fi-detalle"><p class="fi-ante">Si quieres el detalle</p><h2>Los números sin resumir</h2>
      <details><summary>Los cuatro escenarios del emisor y el punto de equilibrio</summary>
        <div class="fi-tabla"><table><thead><tr><th>Escenario</th><th>€/m²</th><th>Precio de venta</th><th>Gana el proyecto</th><th>Ganas tú, antes de impuestos</th></tr></thead><tbody>
          <tr class="eq"><td>Punto de equilibrio <small>cálculo de RWAdar</small></td><td>1.931 €</td><td>7.531.300 €</td><td>0,00 %</td><td>0,00 %</td></tr>
          ${P.escenarios.map(e => `<tr><td>${e.nombre}${e.id === 'favorable' ? ' <small>informe de valoración</small>' : ''}</td><td>${num(e.m2)} €</td><td>${eur(e.venta)}</td><td>${pct(e.total)}</td><td>${pct(e.inversor)}</td></tr>`).join('')}
        </tbody></table></div>
        <p>El punto de equilibrio sale de la fórmula del documento de emisión (venta + 392.700 € de IVA recuperado − 7.924.000 € de coste): 188.283 € por apartamento de media.</p></details>
      <details><summary>La documentación de la que sale todo</summary><div class="fi-tabla"><table><thead><tr><th>Documento</th><th>Fecha</th><th>Cómo nos llegó</th></tr></thead><tbody>
        ${FUENTES.map(f => `<tr><td>${f[0]}</td><td>${f[1]}</td><td>${f[2]}</td></tr>`).join('')}</tbody></table></div></details>
    </section>`;

  /* Barra fija con la acción principal */
  const barra = (b) => `<div class="fi-barra-fija"><div><b>Cartagena 16</b><small>Desde 100 € · ${etapa().barra}</small></div>${cta(b, 'barra')}</div>`;

  /* ---------------- Montaje ---------------- */
  function montar(host, b) {
    const A = [S.cabecera, S.heroSimple, S.frase, S.esencial, S.solar, S.queEs, S.curva, S.cien, S.calendario, S.justos, S.comprobado, S.riesgos, S.quien, S.documentos, S.detalle, S.cierre];
    const B = [S.heroInmersivo, S.frase, S.sitio, S.solar, S.edificio, S.curva, S.cien, S.galeria, S.justos, S.calendario, S.comprobado, S.riesgos, S.quien, S.documentos, S.detalle, S.cierre];
    host.innerHTML = `<div class="fi fi-${b.piloto}">${(b.piloto === 'a' ? A : B).map(f => f(b)).join('')}</div>`;
    if (b.soloMedir) return;  // la propuesta solo la mide (secciones, palabras): sin activar nada
    const sitioBarra = b.barraHost || host;
    sitioBarra.querySelectorAll('.fi-barra-fija').forEach(x => x.remove());
    sitioBarra.insertAdjacentHTML('beforeend', barra(b));
    enlazarFuentes(host);
    window.C16.estilos(host);
    activar(host, b, sitioBarra.querySelector('.fi-barra-fija'));
  }

  /* Cada fuente que nombra un documento oficial lleva a ese documento. */
  const DOC_FUENTE = [[/Documento de emisión|documento de emisión/, 'emision'], [/Dossier|dossier/, 'dossier'],
    [/Informe de valoración|informe de valoración/, 'valoracion'], [/Acuerdo de reserva|acuerdo de reserva/, 'contrato']];
  function enlazarFuentes(raiz) {
    raiz.querySelectorAll('.fuente').forEach(el => {
      if (el.querySelector('a')) return;
      let html = el.innerHTML;
      for (const [re, id] of DOC_FUENTE) html = html.replace(re, m => `<a href="${DOCS[id].url}" target="_blank" rel="noopener" data-doc="${id}">${m}</a>`);
      el.innerHTML = html;
    });
  }

  function activar(host, b, barraFija) {
    const base = { canal: b.canal, piloto: b.piloto };
    barraFija.querySelectorAll('[data-hausera]').forEach(a => a.addEventListener('click', () => medir('clic_hausera', { ...base, lugar: 'barra', destino: a.href.replace('https://', '') })));
    const sc0 = b.scroller || window;
    const verBarra = () => { const y = b.scroller ? b.scroller.scrollTop : scrollY; barraFija.classList.toggle('ver', y > 420); };
    sc0.addEventListener('scroll', verBarra, { passive: true }); verBarra();
    const abrirFoto = window.C16UI.visor();
    host.querySelectorAll('[data-hausera]').forEach(a => a.addEventListener('click', () => medir('clic_hausera', { ...base, lugar: a.dataset.hausera, destino: a.href.replace('https://', '') })));
    host.querySelectorAll('[data-doc]').forEach(a => a.addEventListener('click', () => medir('documento', { ...base, doc: a.dataset.doc })));
    host.querySelectorAll('[data-foto]').forEach(x => x.addEventListener('click', () => { abrirFoto(x.dataset.foto, x.dataset.txt); medir('foto', { ...base, foto: x.dataset.txt }); }));
    // Lanzamiento 01/12 (orden de Víctor): el vídeo del proyecto (1080p, 60 fps, 30 s) en el sitio del render principal.
    // Solo se descarga al pulsar; cada reproducción y cada vídeo visto entero se cuentan como «foto» (video, video-completo).
    host.querySelectorAll('[data-video]').forEach(fig => {
      const boton = fig.querySelector('[data-video-play]');
      if (!boton) return;
      boton.addEventListener('click', () => {
        const v = document.createElement('video');
        v.className = 'fi-video-v'; v.src = 'video/cartagena-16.mp4'; v.poster = IMG.fachada;
        v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
        v.setAttribute('aria-label', 'Vídeo del proyecto Cartagena 16');
        fig.classList.add('reproduciendo'); fig.querySelector('img').replaceWith(v); boton.remove();
        let entero = false;
        v.addEventListener('ended', () => { if (!entero) { entero = true; medir('foto', { ...base, foto: 'video-completo' }); } });
        const p = v.play(); if (p && p.catch) p.catch(() => {});
        medir('foto', { ...base, foto: 'video' });
      });
    });
    host.querySelectorAll('[data-copiar]').forEach(x => x.addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText(x.dataset.copiar); x.textContent = 'Copiado ✓'; }));
    host.querySelectorAll('[data-volver]').forEach(x => x.addEventListener('click', (e) => { e.preventDefault(); b.volver && b.volver(); }));

    /* Aparición al hacer scroll y cifras que suben */
    const io = new IntersectionObserver((es) => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('visto');
      e.target.querySelectorAll && e.target.querySelectorAll('[data-cuenta]').forEach(el => {
        const fin = +el.dataset.cuenta, t0 = performance.now();
        const tic = (t) => { const k = Math.min(1, (t - t0) / 1300); el.textContent = num(Math.round(fin * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tic); };
        reducido ? (el.textContent = num(fin)) : requestAnimationFrame(tic);
      });
    }), { root: b.scroller || null, threshold: .18 });
    host.querySelectorAll('[data-revela], .fi-sec, .fi-sitio dl').forEach(el => io.observe(el));

    /* Parallax del héroe */
    const par = host.querySelector('[data-parallax] .fi-inm-img');
    if (par && host.clientWidth < 620) { par.src = IMG.fachadaV; par.style.objectPosition = '50% 20%'; }
    if (par && !reducido) {
      const sc = b.scroller || window;
      const alto = par.parentElement.offsetHeight || 800;
      sc.addEventListener('scroll', () => { const y = Math.min(b.scroller ? b.scroller.scrollTop : scrollY, alto); par.style.transform = `translateY(${y * .3}px) scale(${1.08 + y * .00015})`; par.parentElement.style.setProperty('--osc', Math.min(1, y / alto)); }, { passive: true });
    }

    /* Edificio interactivo */
    const caja = host.querySelector('.fi-planta');
    if (caja) {
      const pinta = (id, medirlo) => {
        host.querySelectorAll('.fi-torre .pl').forEach(g => g.classList.toggle('sel', g.dataset.planta === id));
        if (id === 'S') caja.innerHTML = `<h3>Sótano</h3><p>${num(P.edificio.garaje, 2)} m² de garaje con 40 plazas, una por apartamento. Se venden como anejo de cada apartamento.</p>`;
        else {
          const pl = window.C16.PLANTAS.find(x => x.id === id);
          caja.innerHTML = `<h3>${pl.nombre}</h3><ul>${pl.pisos.map((p, i) => `<li data-css="--i:${i}"><span class="fi-piso">${String.fromCharCode(65 + i)}</span><span>${p.d} dorm. · ${num(p.m2, 2)} m²<small>terraza ${num(p.t, 2)} m²</small></span><b class="mono">${eur(p.pvp)}</b></li>`).join('')}</ul>
            <p class="fi-planta-n">Precio estimado de venta con garaje, según el informe de valoración. ${id === 'PB' ? 'En planta baja están los 2 únicos apartamentos de 1 dormitorio.' : 'Cuanto más alta la planta, algo más alto el precio estimado.'}</p>`;
        }
        window.C16.estilos(caja);
        if (medirlo) medir('planta', { ...base, planta: id });
      };
      host.querySelectorAll('.fi-torre .pl').forEach(g => {
        g.addEventListener('click', () => pinta(g.dataset.planta, true));
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinta(g.dataset.planta, true); } });
      });
      pinta('9', false);
    }


    /* Curva: lo que recibes según el precio de venta */
    const cv = host.querySelector('.fi-curva-caja');
    if (cv) {
      const X0 = 56, X1 = 620, Y0 = 268, Y1 = 26, VMAX = 12e6, RMAX = 130;
      const x = v => X0 + (v / VMAX) * (X1 - X0), y = r => Y0 - (r / RMAX) * (Y0 - Y1);
      const rng = cv.querySelector('input'), punto = cv.querySelector('.fi-curva-p'), cruz = cv.querySelector('.fi-curva-cruz');
      const fmt = (n) => new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }).format(n);
      const pinta = () => {
        const v = +rng.value, r = reparto(v);
        punto.setAttribute('cx', x(v)); punto.setAttribute('cy', y(r.porCada100));
        cruz.setAttribute('x1', x(v)); cruz.setAttribute('x2', x(v));
        punto.classList.toggle('mal', r.porCada100 < 100);
        cv.querySelector('[data-venta]').textContent = `${num(v / 1e6, 2)} M€`;
        cv.querySelector('[data-r100]').textContent = `${fmt(r.porCada100)} €`;
        const g = cv.querySelector('[data-gan]'); g.textContent = `${r.ganancia >= 0 ? '+' : '−'}${fmt(Math.abs(Math.max(r.ganancia, -100)))} €`;
        g.classList.toggle('mal', r.ganancia < 0);
        cv.querySelector('[data-hau]').textContent = eur(r.hausera);
        cv.querySelector('[data-estado]').textContent = r.ganancia >= 22 ? 'Ganas el máximo' : r.ganancia >= 0 ? 'Ganas, pero menos del tope' : 'Recibes menos de lo invertido';
        cv.querySelectorAll('[data-v]').forEach(c => c.setAttribute('aria-pressed', Math.abs(+c.dataset.v - v) < 5000));
      };
      rng.addEventListener('input', pinta);
      rng.addEventListener('change', () => medir('simulador', { ...base, escenario: 'precio' }));
      cv.querySelectorAll('[data-v]').forEach(c => c.addEventListener('click', () => {
        const ini = +rng.value, fin = +c.dataset.v, t0 = performance.now();
        const paso = (t) => { const k = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - k, 3); rng.value = Math.round(ini + (fin - ini) * e); pinta(); if (k < 1) requestAnimationFrame(paso); };
        reducido ? (rng.value = fin, pinta()) : requestAnimationFrame(paso);
        medir('simulador', { ...base, escenario: c.textContent.split(' ')[0] });
      }));
      pinta();
    }

    /* Simulador */
    const sim = host.querySelector('.fi-sim-caja');
    if (sim) {
      let esc = P.escenarios[1], usado = false;
      const r = $('input', sim);
      const calcula = () => {
        const imp = +r.value; const gan = imp * esc.inversor / 100;
        $('[data-imp]', sim).textContent = eur(imp);
        $('[data-total]', sim).textContent = eur(imp + gan);
        $('[data-gan]', sim).textContent = `${eur(gan)} más que lo invertido`;
        $('[data-anual]', sim).textContent = pct(+(esc.inversor / (P.duracionMeses / 12)).toFixed(2));
        $('.fi-barra-inv', sim).style.width = `${esc.inversor / 50 * 100}%`;
        $('.fi-barra-hau', sim).style.width = `${esc.hausera / 50 * 100}%`;
        $('[data-venta]', sim).textContent = `Venta: ${eur(esc.venta)} (${num(esc.m2)} €/m²)`;
        $('[data-cuenta-venta]', sim).innerHTML = `Venta ${eur(esc.venta)} + IVA recuperado ${eur(P.ivaRecuperable)} − coste ${eur(P.importe)} = <b>${eur(esc.venta + P.ivaRecuperable - P.importe)}</b> de plusvalía (${pct(esc.total)}).`;
      };
      const usar = (que) => { medir('simulador', { ...base, escenario: esc.nombre, importe: eur(+r.value), cambio: que }); usado = true; };
      r.addEventListener('input', calcula);
      r.addEventListener('change', () => usar('importe'));
      sim.querySelectorAll('[data-esc]').forEach(x => x.addEventListener('click', () => {
        esc = P.escenarios.find(e => e.id === x.dataset.esc);
        sim.querySelectorAll('[data-esc]').forEach(y => y.setAttribute('aria-checked', y === x));
        calcula(); usar('escenario');
      }));
      calcula();
    }
  }

  window.C16Ficha = { montar };
})();

/* Página de campaña · arranque en producción.
   ?v=a|b  el piloto que sorteó la tarjeta del catálogo (si falta, se sortea aquí).
   ?canal=app  la abre la app de RWAdar en su visor (sin cabecera de la web).
   No se guarda nada en el dispositivo. */
(function () {
  'use strict';
  function arrancar() {
    const q = new URLSearchParams(location.search);
    // Lanzamiento 01/12: la app abre esta página en su visor (react-native-webview).
    const canal = q.get('canal') === 'app' || !!window.ReactNativeWebView ? 'app' : 'web';
    const v = q.get('v');
    // Lanzamiento 01/12: Hausera eligió el piloto A, «Ficha clara» (29/11/2026); es el que se publica.
    const piloto = 'a';
    if (canal === 'app') document.body.classList.add('en-app');
    const host = document.getElementById('contenido');
    const volver = () => {
      if (canal === 'app' && window.ReactNativeWebView) window.ReactNativeWebView.postMessage('rwadar:cerrar');
      else if (document.referrer && new URL(document.referrer).origin === location.origin) history.back();
      else location.href = '/#emisiones';
    };
    window.C16Ficha.montar(host, { canal, piloto, volver });
    window.C16.medir('ficha_vista', { canal, piloto, origen: window.C16.origenVisita(canal) });
    window.C16.medirLectura(null, { canal, piloto });
    // La marca ?via= ya se contó: se quita de la barra de direcciones para que recargar o copiar la dirección no
    // vuelva a contar la visita como llegada por enlace compartido.
    if (new URLSearchParams(location.search).has('via') || new URLSearchParams(location.search).has('desde')) {
      try { const u = new URL(location.href); u.searchParams.delete('via'); u.searchParams.delete('desde'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (_) { /* sin history */ }
    }
    // Migración 42: el botón Compartir (assets/compartir-20261201.js en la web; la cabecera de la app en su visor)
    // avisa con «rwadar:compartir» de por dónde se compartió. Solo esa suma.
    window.addEventListener('rwadar:compartir', (ev) => {
      const via = ev && ev.detail && ev.detail.via;
      if (window.C16.VIAS.includes(via)) window.C16.medir('compartir', { canal, piloto, via });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
