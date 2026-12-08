import React, { useEffect, useState } from 'react';
import { Animated, AppState, Modal, StyleSheet } from 'react-native';
import Compartir from './Compartir';
import { Image, Pressable, ScrollView, Text, View, FuenteOriginal, useIdioma } from './Idioma';
import { traducir } from '../lib/idioma';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ETIQUETA_EDITORIAL, PIE_EDITORIAL, imagenEditorial, imagenEditorialOferta } from '../fixtures/imagenes-editoriales';
import { proveedoresDeOfertas } from '../lib/datos';
import { documentacionOferta, etiquetaEstadoVerificacionLocal, fechaVerificacionLocalVisible, ofertaConCifrasVigentes } from '../lib/verificacion-local';
import { idiomaCita, resumenOferta, rotuloReferencia, rotuloTraducible } from '../lib/ficha-editorial';
import {
  comprobacionesOferta, datosCortosOferta, datosTarjetaOferta, detallePaisOferta, estadoVigencia, fechaES, nombrePaisUsuario, noDisponiblePais, puntosFuertesOferta,
} from '../lib/transparencia';
import { C, COLOR_CATEGORIA, F, R, T, UI, iniciales } from '../lib/tema';
import { Icono } from './Navegacion';
import useTransicionFicha from './useTransicionFicha';
import { hoyEspana, msHastaCambioDeDia } from '../lib/dia-espana';

const IDIOMA_CITA = { en: 'en-US', fr: 'fr-FR', de: 'de-DE' };
const NOTA_CITA = {
  en: 'Cita literal de la fuente, en inglés.',
  fr: 'Cita literal de la fuente, en francés.',
  de: 'Cita literal de la fuente, en alemán.',
};

/* La hora con que se pintan las ofertas. Se renueva al cambiar el día en
   España (00:00 de Europe/Madrid, como en la base) y al volver a la app. */
function useFechaOferta() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    let temporizador;
    const actualizar = () => {
      const fecha = new Date();
      setAhora(fecha);
      clearTimeout(temporizador);
      temporizador = setTimeout(actualizar, msHastaCambioDeDia(fecha) + 100);
    };
    actualizar();
    const escucha = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') actualizar();
    });
    return () => { clearTimeout(temporizador); escucha.remove(); };
  }, []);
  return ahora;
}

function datoDestacado(oferta) {
  if (oferta.coleccion === 'secundario' || oferta.coleccion === 'en_camino') {
    return { etiqueta: 'Precio y condiciones', valor: 'Consúltalos en su web' };
  }
  if (oferta.cifrasPendientes) {
    return { etiqueta: 'Condiciones actuales', valor: 'Consultar emisor' };
  }
  if (oferta.tipo === 'rendimiento') {
    return {
      etiqueta: 'Rentabilidad publicada',
      valor: oferta.rentabilidad?.mostrada || oferta.rentabilidad?.literal || 'No publicada',
      original: Boolean(oferta.rentabilidad?.mostrada || oferta.rentabilidad?.literal),
      referencia: oferta.rentabilidad?.literal || '',
    };
  }
  if (oferta.tipo === 'valor') {
    return { etiqueta: 'Precio de referencia', valor: oferta.precio?.mostrado || 'Consúltalo en su web', original: Boolean(oferta.precio?.mostrado),
      referencia: oferta.precio?.unidad || '' };
  }
  // Reventa: «Precio observado», como clavesOfertaLocal de la web; la unidad va debajo.
  return { etiqueta: 'Precio observado', valor: oferta.precio?.mostrado || 'Consultar mercado',
    original: Boolean(oferta.precio?.mostrado), referencia: oferta.precio?.unidad || '' };
}

/* La web no marca «cifras pendientes» en reventa ni en próximas: su mínimo, su
   acceso y su salida documentados salen mientras la ficha está vigente
   (ficha-editorial.js ya mira la fecha y la colección; 03/11/2026, Víctor). */
export function ofertaParaResumen(oferta) {
  return oferta && oferta.coleccion != null && oferta.coleccion !== 'principales'
    ? { ...oferta, cifrasPendientes: false } : oferta;
}

function rentabilidadSecundaria(oferta) {
  if (oferta?.tipo !== 'secundario') return '';
  return [...new Set([
    oferta.rentabilidad?.mostrada,
    oferta.rentabilidad?.literal,
  ].filter(Boolean))].join(' · ');
}

// El aviso general (igual en todas las fichas) no ocupa la tarjeta: va una vez
// encima de la lista y entero en el detalle.
const AVISO_GENERAL = /^Referencia editorial gratuita\b/;
export function avisosCriticos(oferta) {
  return (oferta?.avisos || [])
    .filter((aviso) => !AVISO_GENERAL.test(String(aviso?.texto || '')))
    .filter((aviso) => (aviso.tono === 'warn' || aviso.tono === 'stop')
      && (!aviso.esAntiguedad || aviso.tono === 'stop'))
    .sort((a, b) => Number(b.tono === 'stop') - Number(a.tono === 'stop'));
}

function dominioFuente(url) {
  try {
    const fuente = new URL(url);
    if (fuente.protocol !== 'https:' || fuente.username || fuente.password) return 'fuente oficial';
    return fuente.hostname.replace(/^www\./, '');
  } catch { return 'fuente oficial'; }
}

// El orden nunca usa importe, rentabilidad, patrocinio ni un perfil personal.
// Conserva el orden editorial de origen entre referencias del mismo estado.
export function ordenarOfertasLectura(ofertas, ahora = new Date()) {
  const prioridad = oferta => {
    const resumen = resumenOferta(oferta, [], ahora);
    if (resumen.cifrasVigentes) return 0;
    if (oferta.estadoRevision === 'fuentes_en_conflicto') return 3;
    return resumen.vencida ? 2 : 1;
  };
  return ofertas.map((oferta, indice) => ({oferta, indice, prioridad: prioridad(oferta)}))
    .sort((a, b) => a.prioridad - b.prioridad || a.indice - b.indice).map(fila => fila.oferta);
}

/* Los otros tres órdenes del selector de la web (07/12/2026; Víctor: «toda la
   app, no dejes ninguna parte por copiar»). Es `ordenarOfertasLocales` de
   rwadar-site/assets/rwadar-20260820.js: la rentabilidad que publica la
   fuente (mayor primero), el mínimo en euros (menor primero) o la empresa de
   la A a la Z. Una oferta sin cifras vigentes no compite por rentabilidad y
   va detrás a igual mínimo. Parte del orden de lectura, que desempata. */
function numeroPublicado(valor) {
  let literal = valor;
  if (valor && typeof valor === 'object') {
    literal = ['mostrado', 'mostrada', 'display', 'valor', 'texto', 'literal', 'importe']
      .map((clave) => valor[clave]).find((v) => v != null && String(v).trim());
  }
  if (literal == null) return null;
  const cifra = String(literal).replace(/\./g, '').replace(',', '.').match(/-?\d+(?:\.\d+)?/);
  const numero = cifra ? Number(cifra[0]) : NaN;
  return Number.isFinite(numero) ? numero : null;
}
const comparar = (a, b) => (a === b ? 0 : a < b ? -1 : 1);

export function ordenarOfertasPor(ofertas, orden, ahora = new Date()) {
  const lista = ordenarOfertasLectura(Array.isArray(ofertas) ? ofertas : [], ahora);
  if (!['rent', 'min', 'az'].includes(orden)) return lista;
  const filas = lista.map((oferta, indice) => {
    const resumen = resumenOferta(oferta, [], ahora);
    const sinCifras = resumen.cifrasVigentes ? 0 : 1;
    return {
      oferta, indice, sinCifras,
      rentabilidad: sinCifras ? -Infinity : (numeroPublicado(oferta.rentabilidad) ?? -Infinity),
      minimo: resumen.minimo?.euros ?? Infinity,
      empresa: String(oferta.plataformaNombre || ''), titulo: String(oferta.titulo || ''),
    };
  });
  const regla = {
    rent: (a, b) => comparar(b.rentabilidad, a.rentabilidad),
    min: (a, b) => comparar(a.minimo, b.minimo) || a.sinCifras - b.sinCifras,
    az: (a, b) => a.empresa.localeCompare(b.empresa, 'es') || a.titulo.localeCompare(b.titulo, 'es'),
  }[orden];
  return filas.sort((a, b) => regla(a, b) || a.indice - b.indice).map((fila) => fila.oferta);
}

export function agruparOfertasLectura(ofertas, agrupar = true) {
  const nombres = new Map(proveedoresDeOfertas(ofertas).map(p => [p.slug,p.nombre]));
  const porProveedor = new Map();
  for (const oferta of ofertas) {
    if (!oferta.plataformaSlug) continue;
    if (!porProveedor.has(oferta.plataformaSlug)) porProveedor.set(oferta.plataformaSlug, []);
    porProveedor.get(oferta.plataformaSlug).push(oferta);
  }
  const emitidos = new Set();
  return ofertas.flatMap(oferta => {
    const grupo = porProveedor.get(oferta.plataformaSlug);
    if (!agrupar || !grupo || grupo.length < 2) return [{tipo:'oferta', slug:`${oferta.tipo}:${oferta.slug}`, oferta}];
    if (emitidos.has(oferta.plataformaSlug)) return [];
    emitidos.add(oferta.plataformaSlug);
    return [{tipo:'grupo',slug:`grupo:${oferta.plataformaSlug}`,proveedorSlug:oferta.plataformaSlug,
      proveedorNombre:nombres.get(oferta.plataformaSlug) || oferta.plataformaNombre,ofertas:grupo}];
  });
}

export function FichaGrupoOfertas({grupo, onAbrir}) {
  useIdioma();
  const n = grupo.ofertas.length;
  return (
    <Pressable onPress={onAbrir} style={({pressed}) => [e.ficha, pressed && e.pulsado]}
      accessibilityRole="button" accessibilityLabel={`${grupo.proveedorNombre}: ver sus ${n} ofertas`}
      accessibilityHint="Abre todas las fichas del proveedor dentro de esta colección">
      <View style={e.cuerpoGrupo}>
        <Text style={e.datoEtiqueta}>Ofertas de la misma empresa</Text>
        <Text noTraducir idiomaOriginal="es-ES" style={e.titulo}>{grupo.proveedorNombre}</Text>
        <Text style={e.grupoNumero}>{`${n} ofertas`}</Text>
        <Text style={e.referencia}>Cada ficha conserva su fuente, fecha, mínimo publicado, acceso desde España y condiciones de salida. No se ha confirmado que puedas contratar todas.</Text>
        <Text style={e.abrirGrupo}>{`Ver sus ${n} ofertas →`}</Text>
      </View>
    </Pressable>
  );
}

function registroProveedor(plataforma, ahora) {
  const verificacion = plataforma?.verificacionLocal;
  const registro = verificacion?.licenciaRegistro;
  const fecha = verificacion?.verificadoEl;
  const dia = /^\d{4}-\d{2}-\d{2}$/.test(fecha || '') ? new Date(`${fecha}T00:00:00Z`) : null;
  // Una fecha posterior al día de España de hoy no vale (lib/dia-espana.js).
  const hoy = hoyEspana(ahora);
  if (!dia || !Number.isFinite(dia.getTime()) || dia.toISOString().slice(0, 10) !== fecha || !hoy || fecha > hoy ||
      !registro?.estado || !Array.isArray(registro.fuentes) || !registro.fuentes.length ||
      !registro.fuentes.every(f => {
        try { const u = new URL(f.url); return u.protocol === 'https:' && !u.username && !u.password && f.primaria === true && f.consultadaEl === fecha; }
        catch { return false; }
      })) return null;
  return {texto:etiquetaEstadoVerificacionLocal(registro.estado),detalle:registro.detalle,
    fecha,fuentes:registro.fuentes.map(f => f.url)};
}

export function imagenesParaOferta(oferta) {
  const local = imagenEditorialOferta(oferta);
  const propia = local?.archivo === `oferta-${oferta?.slug}.webp`;
  const categoria = imagenEditorial(oferta?.categoria);
  const fallback = categoria || {...imagenEditorial('Acciones y capital privado'),
    alt:'Ilustración editorial financiera; no representa un activo concreto'};
  if (propia) return {principal:local, fallback};
  const slug = oferta?.slug;
  if (oferta?.catalogo !== true || typeof slug !== 'string' || slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {principal:local || fallback, fallback:null};
  }
  const literal = oferta.documentacion?.imagenEditorialAlt;
  const descripcion = typeof literal === 'string' && literal.trim().length >= 20 && literal.trim().length <= 400 &&
    !/[\u0000-\u001f\u007f]/.test(literal) ? literal.trim() : String(oferta.titulo || 'esta referencia');
  return {principal:{fuente:{uri:`https://rwadar.pages.dev/ofertas-editoriales/oferta-${slug}.webp`},
    archivo:`oferta-${slug}.webp`,remota:true,
    etiqueta:'Ilustración editorial · IA',
    alt:`Ilustración editorial generada con IA; no es fotografía del activo. ${descripcion}`},fallback:local || fallback};
}

export function ImagenOferta({ oferta, grande = false, decorativa = false, estilo }) {
  const [fallo, setFallo] = useState(0);
  useEffect(() => { setFallo(0); }, [oferta.slug, oferta.revisionId]);
  const opciones = imagenesParaOferta(oferta);
  const editorial = fallo === 0 ? opciones.principal : fallo === 1 ? opciones.fallback : null;
  if (!editorial?.fuente) {
    return (
      <View
        style={[e.imagen, grande && e.imagenGrande, estilo, e.imagenFallback, e.imagenEditorialMarco,
          { backgroundColor: COLOR_CATEGORIA[oferta.categoria] || C.sup3 }]}
        accessible={!decorativa}
        importantForAccessibility={decorativa ? 'no-hide-descendants' : 'auto'}
        accessibilityRole={decorativa ? undefined : 'image'}
        noTraducir idiomaOriginal="es-ES"
        accessibilityLabel={decorativa ? undefined : `Sin ${ETIQUETA_EDITORIAL.toLocaleLowerCase('es')} disponible para ${oferta.titulo}`}
      >
        <Text style={[e.imagenFallbackTxt, !grande && e.imagenFallbackTxtPeq]}>{iniciales(oferta.plataformaNombre || oferta.titulo)}</Text>
      </View>
    );
  }
  return (
    <View
      style={[e.imagen, grande && e.imagenGrande, estilo, e.imagenEditorialMarco]}
      accessible={!decorativa}
      importantForAccessibility={decorativa ? 'no-hide-descendants' : 'auto'}
      accessibilityRole={decorativa ? undefined : 'image'}
      noTraducir idiomaOriginal="es-ES"
      accessibilityLabel={decorativa ? undefined : editorial.alt}
    >
      <Image
        source={editorial.fuente}
        style={e.imagenEditorial}
        resizeMode="cover"
        onError={() => setFallo(fallo === 0 && opciones.fallback ? 1 : 2)}
        accessible={false}
        importantForAccessibility="no"
      />
      {/* Ninguna etiqueta encima de la foto, como en la web: el pie «Imágenes
          ilustrativas, no fotos del activo» va debajo (lista, carrusel y ficha). */}
    </View>
  );
}

/* Un problema de la revisión (caducada, no verificable o con fuentes en
   conflicto), como problemaRevisionOferta de la web. En Reventa y Próximas
   «no verificable» es su estado de siempre (liquidez o apertura sin
   confirmar): lo explican el encabezado de la sección y la ficha, y no se
   repite en cada fila. Con el catálogo caducado, «Cifras por actualizar». */
function problemaRevisionOferta(oferta, ahora, catalogoCaducado) {
  const principal = oferta?.coleccion == null || oferta.coleccion === 'principales';
  const estado = estadoVigencia(principal ? oferta : { ...oferta, coleccion: 'principales',
    estadoRevision: oferta.estadoRevision === 'no_verificable' ? 'actual' : oferta.estadoRevision }, ahora);
  return estado.caducado ? mayuscula(estado.texto) : catalogoCaducado ? 'Cifras por actualizar' : '';
}

// «Cifras por actualizar» empieza en mayúscula; el diccionario lo tiene en minúscula.
function traducirEstado(texto) {
  const directo = traducir(texto);
  return directo !== texto ? directo : mayuscula(traducir(texto.charAt(0).toLowerCase() + texto.slice(1)));
}

/* El lugar de la tarjeta, como en la web (lugarTarjetaHtml): la ciudad tal
   cual y el país en el idioma elegido («Limasol · Cyprus»). */
export function lugarConPais(lugar) {
  const partes = String(lugar || '').split(' · ').filter(Boolean);
  if (!partes.length) return '';
  const pais = partes.pop();
  return [...partes, traducir(pais)].join(' · ');
}

/* La tarjeta de la lista, igual que la web (tarjetaOfertaLocal), por decisión
   de Víctor del 05/11/2026: «veo demasiada información así de primeras, me
   marea; hazlo simple y fácil de leer». Enseña la miniatura, «Patrocinada» y
   «Nueva» si lo son, el título en dos líneas como mucho, proveedor · lugar y
   una línea con el mínimo y el acceso desde España. Por seguridad, solo si
   existen: un problema de la revisión, «No disponible en España» y el aviso
   crítico (tono stop) entero. Los puntos fuertes, la vigencia, la salida, los
   avisos ordinarios y las fechas siguen en la ficha. Toda la tarjeta es un
   único botón, «Ver ficha de <título> en <plataforma>», que abre la ficha; el
   «›» lo indica y el lector de pantalla no lo repite. */
/* La estrella de guardar encima de la foto, como en la web móvil
   (.oferta-guardar): círculo oscuro de 30 px arriba a la derecha de la
   miniatura, verde y rellena si ya está guardada. Va aparte de la fila (un
   botón dentro de otro no se puede pulsar ni leer bien) y su zona táctil
   llega a 48 px. Guardar no es invertir: solo la deja a mano en Perfil. */
function BotonGuardarOferta({ titulo, guardada, onGuardar }) {
  return (
    <Pressable onPress={onGuardar} hitSlop={9}
      style={({ pressed }) => [e.guardarFicha, pressed && e.guardarFichaPulsada]}
      accessibilityRole="button" accessibilityState={{ selected: guardada }}
      accessibilityLabel={guardada ? `Quitar de guardadas: ${titulo}` : `Guardar: ${titulo}`}>
      <Icono nombre={guardada ? 'guardada' : 'guardar'} color={guardada ? C.senal : C.tx} tamano={16} />
    </Pressable>
  );
}

/* 07/12/2026 · Víctor: «usa la versión de mi iPhone y pon todas las versiones
   móviles como está». La fila ya seguía a la web; se le suman la estrella de
   guardar sobre la foto (solo si llega onGuardar), las medidas de la web para
   las marcas, los rótulos y las alertas, el lugar en su propia línea cuando no
   cabe junto al proveedor y el aviso bloqueante con raya a la izquierda. */
export function FichaOferta({ oferta: ofertaOriginal, onAbrir, catalogoCaducado = false, nueva = false, guardada = false, onGuardar }) {
  const idiomaActual = useIdioma();
  const ahora = useFechaOferta();
  const oferta = ofertaConCifrasVigentes(ofertaOriginal, ahora);
  const primerCritico = avisosCriticos(oferta)[0];
  const bloqueo = primerCritico?.tono === 'stop' ? primerCritico : null;
  const resumen = resumenOferta(ofertaParaResumen(ofertaOriginal), [], ahora);
  const noEspana = !catalogoCaducado && resumen.cifrasVigentes && noDisponiblePais(ofertaOriginal, resumen);
  const datos = datosTarjetaOferta(ofertaOriginal, resumen, { catalogoCaducado, noEspana });
  const revision = problemaRevisionOferta(ofertaOriginal, ahora, catalogoCaducado);
  const marcaNueva = nueva && !catalogoCaducado;
  // Como en los buscadores de viajes: dónde está el activo, bajo el nombre.
  const lugar = lugarConPais(imagenEditorialOferta(oferta)?.lugar);
  // El patrón «Ver ficha de A en B» del diccionario parte mal los títulos con «en»: se compone aquí.
  const nombre = `${traducir('Ver ficha de')} ${oferta.titulo}${oferta.plataformaNombre
    ? ` ${idiomaActual === 'en' ? 'from' : 'en'} ${oferta.plataformaNombre}` : ''}`;
  // El lector de pantalla oye lo que se ve (y que la foto es una ilustración); nada que solo esté en la ficha.
  const etiquetaAccesible = [
    nombre, lugar, traducir(ETIQUETA_EDITORIAL),
    oferta.patrocinada ? traducir('Contenido patrocinado; no cambia el orden editorial') : null,
    marcaNueva ? traducir('Nueva') : null,
    ...datos.map(([etiqueta, valor]) => `${traducir(etiqueta)}: ${traducir(valor)}`),
    revision ? traducirEstado(revision) : null,
    bloqueo ? `${traducir('Aviso bloqueante')}: ${bloqueo.texto}` : null,
  ].filter(Boolean).join('. ');
  const fila = (
    <Pressable
      onPress={onAbrir}
      style={({ pressed }) => [e.ficha, pressed && e.fichaPulsada]}
      accessibilityRole="button"
      noTraducir idiomaOriginal={idiomaActual==='en'?'en-US':'es-ES'}
      accessibilityLabel={etiquetaAccesible}
      accessibilityHint={traducir('Abre la ficha completa de la oferta')}
    >
      <View style={e.filaSuperior}>
        <View style={e.imagenFicha}>
          <ImagenOferta oferta={oferta} decorativa estilo={e.imagenEnFicha} />
        </View>
        <View style={e.cuerpoFicha}>
          {oferta.patrocinada || marcaNueva ? (
            <View style={e.marcas}>
              {oferta.patrocinada ? <Text style={e.patrocinada}>Patrocinada</Text> : null}
              {/* «Nueva»: añadida al radar hace menos de 14 días (lib/recien-anadidas.js, desde App.js). */}
              {marcaNueva ? <Text style={e.etiquetaNueva}>Nueva</Text> : null}
            </View>
          ) : null}
          <Text noTraducir idiomaOriginal="es-ES" style={e.titulo} numberOfLines={2}>{oferta.titulo}</Text>
          {/* Proveedor · lugar. Si el lugar no cabe, baja entero a su línea y
              el marco recorta su «·», igual que en la línea de datos. */}
          <View style={e.procedenciaMarco}>
            <View style={e.procedencia}>
              <View style={e.procedenciaDato}>
                <Text style={e.procedenciaPunto} accessible={false} importantForAccessibility="no">·</Text>
                <Text noTraducir idiomaOriginal="es-ES" style={[e.plataforma, e.plataformaNombre]} numberOfLines={1}>{oferta.plataformaNombre}</Text>
              </View>
              {lugar ? (
                <View style={e.procedenciaDato}>
                  <Text style={e.procedenciaPunto} accessible={false} importantForAccessibility="no">·</Text>
                  <Text noTraducir idiomaOriginal="es-ES" style={[e.plataforma, e.lugarTxt]} numberOfLines={1}>{lugar}</Text>
                </View>
              ) : null}
            </View>
          </View>
          {/* Mínimo · España en una línea. Cada dato lleva delante su «·» y el
              marco recorta la franja de la izquierda, como la web: si el
              segundo baja de línea, no empieza por «·». */}
          <View style={e.datosMarco}>
            <View style={e.datosLinea}>
              {datos.map(([etiqueta, valor]) => (
                <View key={etiqueta} style={e.datoTarjeta}>
                  <Text style={e.datoPunto} accessible={false} importantForAccessibility="no">·</Text>
                  <Text style={e.datoTarjetaEtiqueta}>{etiqueta}</Text>
                  <Text style={e.datoTarjetaValor}>{valor}</Text>
                </View>
              ))}
            </View>
          </View>
          {revision || noEspana ? (
            <View style={e.alertas}>
              {revision ? <Text noTraducir idiomaOriginal={idiomaActual === 'en' ? 'en-US' : 'es-ES'}
                style={e.alertaRevision}>{traducirEstado(revision)}</Text> : null}
              {/* Se ven todas; si no se ofrece en el país elegido, lo dice (27/11/2026). */}
              {noEspana ? <Text style={e.noDisponible}>{`No disponible desde ${nombrePaisUsuario()}`}</Text> : null}
            </View>
          ) : null}
        </View>
        <Text style={e.flechaFicha} accessible={false} importantForAccessibility="no">›</Text>
      </View>
      {bloqueo ? (
        <View style={[e.avisoFicha, e.avisoFichaStop]}>
          <Text style={e.avisoFichaTxt}>
            <Text style={e.avisoFichaMarca}>Importante</Text> · <Text noTraducir idiomaOriginal="es-ES">{bloqueo.texto}</Text>
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
  // Sin onGuardar la tarjeta sigue siendo un único botón (carruseles y pruebas de siempre).
  if (!onGuardar) return fila;
  return (
    <View style={e.fichaMarco}>
      {fila}
      <BotonGuardarOferta titulo={oferta.titulo} guardada={guardada} onGuardar={onGuardar} />
    </View>
  );
}

function FilaMetrica({ etiqueta, valor, original=false, etiquetaOriginal=false }) {
  return (
    <View style={e.metrica}>
      <Text noTraducir={original} idiomaOriginal="es-ES" style={e.metricaDato}>{valor}</Text>
      <Text noTraducir={etiquetaOriginal} idiomaOriginal="es-ES" style={e.metricaRotulo}>{etiqueta}</Text>
    </View>
  );
}

/* Lo que no es esencial va plegado, como los <details> de la web (ficha
   final del 04/11/2026). Cada bloque guarda su propio estado. */
function Plegable({ titulo, detalle = '', children }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <View style={e.plegable}>
      <Pressable onPress={() => setAbierto((valor) => !valor)}
        style={({ pressed }) => [e.plegableBoton, pressed && e.pulsado]}
        accessibilityRole="button" accessibilityState={{ expanded: abierto }}>
        <Text style={e.plegableTit}>
          {titulo}
          {detalle ? <Text noTraducir style={e.plegableDetalle}>{` ${detalle}`}</Text> : null}
        </Text>
        <Text style={e.plegableSigno} accessible={false} importantForAccessibility="no">{abierto ? '−' : '+'}</Text>
      </Pressable>
      {abierto ? <View style={e.plegableCuerpo}>{children}</View> : null}
    </View>
  );
}

/* Frases que escribe la app a partir de la fuente (lib/ficha-editorial.js), no
   citas literales: se traducen aunque el dato tenga fuente. En inglés salía
   «Disponible desde España según la fuente» (prueba en móvil, 04/11/2026). */
const FRASES_PROPIAS = new Set([
  'Disponible desde España según la fuente', 'No disponible desde España según la fuente',
  'No documentado en euros', 'Reventa entre inversores; depende de que haya compradores',
]);

const mayuscula = (texto) => (texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : texto);

/* Los riesgos de siempre, en cuatro frases (como «Antes de invertir» de la web). */
const ANTES_DE_INVERTIR = [
  'Puedes perder parte o todo lo que inviertas.',
  'La salida depende del contrato y puede requerir compradores.',
  'Comprueba quién custodia el activo y quién responde.',
  'El registro de una empresa no cubre todos sus productos.',
];

/* Revisión legal del 06/11/2026, punto 5.3: el botón de una oferta que no
   consta que se contrate hoy desde España, o cuya entidad no consta
   supervisada, dice que se sale de RWAdar, igual que la web
   (SALIR_AL_PROVEEDOR de rwadar-20260820.js) y las fichas fijas. */
export const SALIR_AL_PROVEEDOR = 'Ir a la web del proveedor (sales de RWAdar)';

/* La ficha de la web final (abrirDetalleOfertaLocal, 04/11/2026): arriba «Lo
   esencial» y los avisos de la oferta; luego la imagen, «Antes de invertir»,
   «No es una recomendación de inversión…» y «Ver oferta en <proveedor> ↗»
   (o, si no se contrata hoy desde España o no consta supervisada, SALIR_AL_PROVEEDOR);
   lo demás, plegado. Sin «Consultar fuente» en grande donde va el precio: una
   cifra solo sale si es publicable y, si no, una línea dice dónde mirar. */
/* «Ficha completa» y «Compartir», como la web: la página fija /ofertas/<slug>
   existe para cada oferta del catálogo publicado, así que solo se ofrece para
   ofertas del catálogo con un slug válido. */
const ORIGEN_WEB = 'https://rwadar.pages.dev';
export function urlFichaPublica(oferta) {
  const slug = oferta?.slug;
  return oferta?.catalogo === true && typeof slug === 'string' && slug.length <= 160
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? `${ORIGEN_WEB}/ofertas/${slug}` : '';
}

export function DetalleOferta({
  oferta: ofertaOriginal, onCerrar, onAbrirEnlace, plataforma, guardada = false, onGuardar,
  onRegistrarInversion, catalogoCaducado = false,
}) {
  const idiomaActual=useIdioma();
  const ahora = useFechaOferta();
  const transicion = useTransicionFicha(Boolean(ofertaOriginal), onCerrar);
  if (!ofertaOriginal) return null;
  const oferta = ofertaConCifrasVigentes(ofertaOriginal, ahora);
  const fichaPublica = urlFichaPublica(ofertaOriginal);
  const documentacion = documentacionOferta(ofertaOriginal, ahora);
  const resumen = resumenOferta(ofertaParaResumen(ofertaOriginal), [], ahora);
  const registro = registroProveedor(plataforma, ahora);
  const estadoCifras = estadoVigencia(ofertaOriginal, ahora);
  const vigente = !catalogoCaducado && !estadoCifras.caducado && !oferta.cifrasPendientes;
  const documental = oferta.coleccion === 'secundario' || oferta.coleccion === 'en_camino';
  const destacado = datoDestacado(oferta);
  const cifra = vigente && !documental && !/^(?:Consultar|Consúlta|No publicada)/.test(destacado.valor) ? destacado : null;
  const sinCifra = cifra ? null : documental ? ['Precio y condiciones', 'Consúltalos en su web']
    : !vigente ? ['Condiciones actuales', 'Consultar emisor']
      : oferta.tipo === 'secundario' ? ['Precio y condiciones', 'Consúltalos en su web']
        : oferta.tipo === 'valor' ? ['Precio', 'En la web del proveedor'] : null;
  const rentabilidadSec = rentabilidadSecundaria(oferta);
  const comprobaciones = comprobacionesOferta(ofertaOriginal, resumen, { ahora, catalogoCaducado });
  const supervisada = comprobaciones.find((c) => c.id === 'supervisada');
  /* Revisión legal 06/11/2026, punto 5.3: «Ver oferta en X» solo si «Se contrata
     hoy desde España» es «Sí» y la entidad que la ofrece está supervisada
     («supervisada» en «Sí»); si no, el botón dice que sales de RWAdar (como la web). */
  const verOferta = comprobaciones.some((c) => c.id === 'contratable' && c.cumple === true) && supervisada?.cumple === true;
  const cortos = Object.fromEntries(datosCortosOferta(ofertaOriginal, resumen, { catalogoCaducado }));
  const paisNombre = nombrePaisUsuario();
  // «válidas 6 días más» tras «Revisadas el …», como la web; en inglés, el patrón común.
  const validez = idiomaActual === 'en'
    ? traducir(estadoCifras.texto).replace(/^figures /, '') : estadoCifras.texto.replace(/^cifras /, '');
  // Sin cifras vigentes, la fila «Cifras» dice solo el estado, como la web.
  const estadoCaducado = mayuscula(traducir(catalogoCaducado && !estadoCifras.caducado
    ? 'cifras por actualizar' : estadoCifras.texto));
  // Todos los avisos del catálogo, tal cual; el genérico ya lo dice la línea del botón.
  const avisos = (oferta.avisos || []).filter((aviso) => aviso && String(aviso.texto || '').trim() &&
    aviso.tono !== 'ok' && (!aviso.esAntiguedad || aviso.tono === 'stop') && !AVISO_GENERAL.test(String(aviso.texto)));
  const datosConFuente = [
    ['Mínimo en euros', resumen.minimo],
    ['Desde España', resumen.accesoEspana],
    ['Salida', resumen.salida],
    ['Costes', resumen.costes],
  ];
  /* Como la web (datosClaveOfertaHtml): «Salida» no repite «Salida:», y los
     costes van con la métrica en castellano del catálogo y la cita debajo. */
  const sinTildes = (valor) => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const metricaCoste = (oferta.metricas || []).find((m) => /comisi|coste|gasto|tarifa/.test(sinTildes(m?.etiqueta)));
  /* Costes: el rótulo («Comisiones») es interfaz y se traduce; la cita va
     aparte, con su idioma y la misma nota que en «Datos con su fecha». */
  const citasCostes = (referencias, estilo = e.referencia) => {
    const citas = referencias.filter((ref) => String(ref?.valor || '').trim())
      .map((ref) => ({ ref, idioma: idiomaCita(ref.valor) }));
    const notas = [...new Set(citas.map((c) => c.idioma).filter((i) => NOTA_CITA[i]))];
    return <>
      <Text style={estilo}>{citas.map(({ ref, idioma }, indice) => (
        <React.Fragment key={`coste-${indice}`}>{indice ? '; ' : ''}
          <Text noTraducir={!rotuloTraducible(ref.etiqueta)} idiomaOriginal="es-ES">{rotuloReferencia(ref.etiqueta).replace(/\s*·\s*\d{2}\/\d{2}\/\d{4}\s*$/, '')}</Text>
          {': '}<Text noTraducir idiomaOriginal={IDIOMA_CITA[idioma] || 'es-ES'}>{String(ref.valor).trim()}</Text>
        </React.Fragment>
      ))}</Text>
      {notas.map((idioma) => <Text key={`nota-${idioma}`} style={e.referencia}>{NOTA_CITA[idioma]}</Text>)}
    </>;
  };
  // Reventa con mercado propio: «Abrir mercado» y la ficha oficial, como la web.
  const urlMercado = oferta.tipo === 'secundario' && oferta.urlMercado ? oferta.urlMercado : '';
  const enlacePrincipal = urlMercado || oferta.url;
  const fichaOficial = urlMercado && oferta.url && oferta.url !== urlMercado ? oferta.url : '';
  const textoEnlace = urlMercado ? traducir('Abrir mercado')
    : verOferta ? `${traducir('Ver oferta en')} ${oferta.plataformaNombre}` : traducir(SALIR_AL_PROVEEDOR);
  const fuentesAdicionales = (documentacion
    ? [...new Set([...documentacion.fuentes, ...documentacion.referencias.map(r => r.fuente),
      ...(registro?.fuentes || []), oferta.url].filter(Boolean))]
    : registro?.fuentes || []).filter(url => url !== enlacePrincipal && url !== fichaOficial);
  const fechaFuentes = fechaES(documentacion?.fecha) || fechaES(resumen.fechas.revisadaEl);
  const descripcion = (() => {
    const texto = documentacion?.descripcion || '';
    const corto = vigente ? String(oferta.resumen || '').trim() : '';
    const resto = corto && texto.startsWith(corto) ? texto.slice(corto.length).trim() : texto;
    // «Qué se adquiere: …» ya sale en Características: no se repite arriba (como la web).
    return (documentacion?.caracteristicas || []).some((c) =>
      resto === `${String(c.etiqueta || '').trim()}: ${String(c.valor || '').trim()}`) ? '' : resto;
  })();
  const fila = (etiqueta, contenido) => (
    <View key={etiqueta} style={e.esencialFila}>
      <Text style={e.esencialEtiqueta}>{etiqueta}</Text>
      <View style={e.esencialDato}>{contenido}</View>
    </View>
  );
  return (
    <Modal visible animationType="none" presentationStyle="fullScreen"
      statusBarTranslucent={false} navigationBarTranslucent={false} onRequestClose={transicion.cerrar}>
      <SafeAreaProvider style={e.modal}>
        <Animated.View style={[e.modal, transicion.estilo]}>
        <SafeAreaView style={e.modal} edges={['top', 'right', 'bottom', 'left']} accessibilityViewIsModal>
          <View style={e.cabeceraModal}>
            {/* 07/12/2026 · como la ficha de la web móvil: la cabecera dice qué tipo
                de oferta es («Oferta principal», «Reventa entre inversores»,
                «Próxima»). El título sigue entero dentro del desplazamiento. */}
            <Text style={e.cabeceraEtiqueta}>{oferta.coleccion === 'en_camino' ? 'Próxima'
              : oferta.coleccion === 'secundario' || oferta.tipo === 'secundario' ? 'Reventa entre inversores' : 'Oferta principal'}</Text>
            {/* Guardar no es invertir: solo la deja a mano en Perfil, en este dispositivo. */}
            {onGuardar ? (
              <Pressable onPress={onGuardar} style={({ pressed }) => [e.cerrar, guardada && e.guardarOn, pressed && e.pulsado]}
                accessibilityRole="button" accessibilityState={{ selected: guardada }}
                noTraducir idiomaOriginal={idiomaActual==='en'?'en-US':'es-ES'}
                accessibilityLabel={guardada ? `${traducir('Quitar')} ${oferta.titulo} ${traducir('de guardadas')}` : `${traducir('Guardar')} ${oferta.titulo} ${traducir('en Perfil')}`}
                hitSlop={10}>
                <Icono nombre={guardada ? 'guardada' : 'guardar'} color={C.senal} tamano={22} />
              </Pressable>
            ) : null}
            <Pressable onPress={transicion.cerrar} style={({ pressed }) => [e.cerrar, pressed && e.pulsado]}
              accessibilityRole="button" noTraducir idiomaOriginal={idiomaActual==='en'?'en-US':'es-ES'} accessibilityLabel={`${traducir('Cerrar')} ${oferta.titulo}`} hitSlop={10}>
              <Text style={e.cerrarTxt}>✕</Text>
            </Pressable>
          </View>
          <ScrollView key={oferta.slug} style={e.modalDesplazamiento}
            contentContainerStyle={e.modalCuerpo} contentInsetAdjustmentBehavior="never">
            <FuenteOriginal idiomaOriginal="es-ES" />
            <Text noTraducir idiomaOriginal="es-ES" style={e.modalTitulo} accessibilityRole="header">{oferta.titulo}</Text>
            {/* Compartir, lo primero al abrir la ficha (01/12/2026, petición de Víctor). */}
            {fichaPublica ? <Compartir url={fichaPublica} titulo={oferta.titulo} /> : null}
            {oferta.patrocinada ? (
              <Text style={e.patrocinioAviso}>
                Patrocinada. Consulta la relación comercial en la ficha; no cambia el orden editorial ni implica recomendación.
              </Text>
            ) : null}

            <Text style={e.seccionFicha} accessibilityRole="header">Lo esencial</Text>
            <View style={e.esencial}>
              {oferta.resumen && vigente ? fila('Qué es',
                <FuenteOriginal aviso={false} idiomaOriginal="es-ES" style={e.esencialValor}>{oferta.resumen}</FuenteOriginal>) : null}
              {fila('Quién la vende', <View>
                <Text noTraducir idiomaOriginal="es-ES" style={e.esencialValor}>{oferta.plataformaNombre}</Text>
                {supervisada?.cumple && supervisada.motivo
                  ? <Text noTraducir idiomaOriginal="es-ES" style={e.esencialNota}>{supervisada.motivo}</Text> : null}
              </View>)}
              {cifra ? fila(cifra.etiqueta, <View>
                <Text noTraducir={Boolean(cifra.original)} idiomaOriginal="es-ES" style={[e.esencialValor, e.esencialCifra]}>{cifra.valor}</Text>
                {cifra.referencia ? <Text noTraducir idiomaOriginal="es-ES" style={e.esencialNota}>{cifra.referencia}</Text> : null}
              </View>) : sinCifra ? fila(sinCifra[0], <Text style={e.esencialValor}>{sinCifra[1]}</Text>) : null}
              {fila('Mínimo', <Text style={e.esencialValor}>{cortos['Mínimo']}</Text>)}
              {fila(paisNombre, <Text style={e.esencialValor}>{cortos[paisNombre]}</Text>)}
              {fila('Salida', <Text style={e.esencialValor}>{cortos['Salida']}</Text>)}
              {fila('Cifras', vigente ? (
                <Text style={e.esencialValor}>
                  Revisadas el <Text noTraducir>{fechaES(oferta.verificadaEl)}</Text> · <Text noTraducir>{validez}</Text>
                </Text>
              ) : <Text noTraducir style={[e.esencialValor, e.estadoCaducado]}>{estadoCaducado}</Text>)}
            </View>

            {avisos.length ? (
              <View>
                <Text style={e.seccionFicha} accessibilityRole="header">Avisos de esta oferta</Text>
                {avisos.map((aviso, indice) => (
                  <View key={`${aviso.texto}-${indice}`} style={[
                    e.avisoFila,
                    aviso.tono === 'stop' && e.avisoFilaStop,
                    aviso.tono === 'warn' && e.avisoFilaWarn,
                  ]}>
                    <FuenteOriginal aviso={false} idiomaOriginal="es-ES" style={[
                      e.aviso,
                      aviso.tono === 'stop' && e.avisoTxtStop,
                    ]}>{aviso.texto}</FuenteOriginal>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={e.imagenDetalle}><ImagenOferta oferta={oferta} grande /></View>
            <Text style={e.notaImagen}>{PIE_EDITORIAL}</Text>

            <View style={e.antesCaja}>
              <Text style={e.antesTitulo} accessibilityRole="header">Antes de invertir</Text>
              {ANTES_DE_INVERTIR.map((frase) => (
                <View key={frase} style={e.antesFila}>
                  <Text style={e.antesMarca} accessible={false} importantForAccessibility="no">•</Text>
                  <Text style={e.antesTxt}>{frase}</Text>
                </View>
              ))}
            </View>

            <View style={e.pieDetalle}>
              <Text style={e.pieDetalleTxt}>
                No es una recomendación de inversión. RWAdar no vende ni recibe tu dinero: confirma las condiciones con el proveedor.
              </Text>
              <Pressable
                onPress={() => enlacePrincipal && onAbrirEnlace(enlacePrincipal)}
                disabled={!enlacePrincipal}
                style={({ pressed }) => [e.enlace, !enlacePrincipal && e.deshabilitado, pressed && e.pulsado]}
                accessibilityRole="link"
                noTraducir idiomaOriginal={idiomaActual==='en'?'en-US':'es-ES'}
                accessibilityLabel={`${textoEnlace}: ${enlacePrincipal || traducir('enlace no documentado')}`}
                accessibilityState={{ disabled: !enlacePrincipal }}
              >
                {urlMercado ? <Text style={e.enlaceTxt}>{'Abrir mercado'} ↗</Text> : verOferta ? (
                  <Text style={e.enlaceTxt}>
                    Ver oferta en <Text noTraducir idiomaOriginal="es-ES">{oferta.plataformaNombre}</Text> ↗
                  </Text>
                ) : <Text style={e.enlaceTxt}>{SALIR_AL_PROVEEDOR} ↗</Text>}
              </Pressable>
              {fichaPublica ? (
                <View style={e.fichaPermanente}>
                  <Pressable onPress={() => onAbrirEnlace(fichaPublica)}
                    style={({ pressed }) => [e.enlaceSecundario, pressed && e.pulsado]}
                    accessibilityRole="link" noTraducir accessibilityLabel={`${traducir('Ficha completa')}: ${fichaPublica}`}>
                    <Text style={e.enlaceSecundarioTxt}>{'Ficha completa'} ↗</Text>
                  </Pressable>
                </View>
              ) : null}
              {fichaOficial ? (
                <Pressable onPress={() => onAbrirEnlace(fichaOficial)}
                  style={({ pressed }) => [e.enlaceSecundario, pressed && e.pulsado]}
                  accessibilityRole="link" noTraducir accessibilityLabel={`${traducir('Ficha oficial')}: ${fichaOficial}`}>
                  <Text style={e.enlaceSecundarioTxt}>{'Ficha oficial'} ↗</Text>
                </Pressable>
              ) : null}
              {onRegistrarInversion ? <Pressable onPress={onRegistrarInversion}
                style={({ pressed }) => [e.registrarInversion, pressed && e.pulsado]}
                accessibilityRole="button" accessibilityLabel={`Registrar inversión en ${oferta.titulo}`}>
                <Text style={e.enlaceSecundarioTxt}>Registrar inversión</Text>
              </Pressable> : null}
            </View>

            {/* 07/12/2026 · «Disponibilidad por país» va abierta, como en la web
                móvil: la tarjeta de tu país, los países en pastillas y las
                fuentes plegadas. Lo demás sigue plegado debajo. */}
            <DisponibilidadPais oferta={ofertaOriginal} idioma={idiomaActual} onAbrirEnlace={onAbrirEnlace} />

            <View style={e.plegables}>
              <Plegable titulo="Lo que hemos comprobado">
                <Transparencia oferta={ofertaOriginal} resumen={resumen} ahora={ahora}
                  catalogoCaducado={catalogoCaducado} onAbrirEnlace={onAbrirEnlace} />
                {registro ? <View style={e.documentacion}>
                  <Text style={e.avisosTitulo}>Registro del proveedor · {registro.texto} · revisión {fechaVerificacionLocalVisible(registro.fecha)}</Text>
                  <FuenteOriginal aviso={false} idiomaOriginal="es-ES" style={e.estadoTexto}>{registro.detalle}</FuenteOriginal>
                  <Text style={e.referencia}>Este registro no acredita la supervisión ni la apertura de esta oferta. Fuentes al final de la ficha.</Text>
                </View> : null}
              </Plegable>

              <Plegable titulo="Acceso, salida y costes, con su fuente">
                <View style={e.tabla}>
                  {datosConFuente.map(([etiqueta, dato]) => (
                    <View key={etiqueta} style={e.filaMetrica}>
                      <Text style={e.metricaEtiqueta}>{etiqueta}</Text>
                      {etiqueta === 'Costes' && metricaCoste ? <>
                        <Text noTraducir idiomaOriginal="es-ES" style={e.metricaValor}>{metricaCoste.valor}</Text>
                        {dato.referencias?.length ? citasCostes(dato.referencias)
                          : <Text noTraducir idiomaOriginal="es-ES" style={e.referencia}>{dato.texto}</Text>}
                      </> : etiqueta === 'Costes' && dato.referencias?.length ? citasCostes(dato.referencias, e.metricaValor) : (
                        <Text noTraducir={Boolean(dato.fuente || dato.referencias?.length) && !FRASES_PROPIAS.has(dato.texto)} idiomaOriginal="es-ES" style={e.metricaValor}>
                          {etiqueta === 'Salida' ? String(dato.texto || '').replace(/^Salida:\s*/i, '') : dato.texto}
                        </Text>
                      )}
                      {dato.unidadDocumentada ? <Text style={e.referencia}>Unidad publicada: <Text noTraducir idiomaOriginal="es-ES">{dato.unidadDocumentada}</Text>; no se ha convertido a euros.</Text> : null}
                      {dato.referencias?.length ? dato.referencias.map((ref, indice) => (
                        <Text key={`${ref.fuente}-${indice}`} style={e.referencia}>{rotuloReferencia(ref.etiqueta)}: fuente consultada el {fechaVerificacionLocalVisible(ref.fechaConsulta)} · {dominioFuente(ref.fuente)}{ref.fechaDato ? ` · dato del ${fechaVerificacionLocalVisible(ref.fechaDato)}` : ''}</Text>
                      )) : dato.consultadaEl ? <Text style={e.referencia}>Fuente consultada el {fechaVerificacionLocalVisible(dato.consultadaEl)} · {dominioFuente(dato.fuente)}</Text> : null}
                    </View>
                  ))}
                </View>
              </Plegable>

              {documentacion?.descripcion ? (
                <Plegable titulo="Sobre esta oferta">
                  {descripcion ? <FuenteOriginal aviso={false} idiomaOriginal="es-ES" style={e.estadoTexto}>{descripcion}</FuenteOriginal> : null}
                  {documentacion.caracteristicas.length ? (
                    <View>
                      <Text style={e.subtituloPlegable}>Características</Text>
                      <View style={e.metricas}>
                        {documentacion.caracteristicas.map((caracteristica, indice) => (
                          <FilaMetrica key={`documentacion-${indice}`} {...caracteristica} original etiquetaOriginal />
                        ))}
                      </View>
                    </View>
                  ) : null}
                </Plegable>
              ) : null}

              {documentacion?.referencias.length ? (
                <Plegable titulo="Datos con su fecha" detalle={String(documentacion.referencias.length)}>
                  <Text style={e.estadoTexto}>
                    Datos publicados en las fechas indicadas. No son precios actuales ni garantizan rentabilidad, apertura o disponibilidad para contratar.
                  </Text>
                  {documentacion.referencias.map((referencia, indice) => {
                    // Rótulo legible en vez de la clave interna; la cita, en su idioma (QA móvil 04/11/2026).
                    const rotulo = rotuloReferencia(referencia.etiqueta);
                    const cita = idiomaCita(referencia.valor);
                    return (
                    <View style={e.referenciaDocumental} key={`referencia-${indice}`}>
                      <Text noTraducir={!rotuloTraducible(referencia.etiqueta)} idiomaOriginal="es-ES" style={e.datoEtiqueta}>{rotulo}</Text>
                      <Text noTraducir idiomaOriginal={IDIOMA_CITA[cita] || 'es-ES'} style={e.datoValor}>{referencia.valor}</Text>
                      {NOTA_CITA[cita] ? <Text style={e.referencia}>{NOTA_CITA[cita]}</Text> : null}
                      <Text style={e.referencia}>
                        Fecha del dato: {referencia.fechaDato ? fechaVerificacionLocalVisible(referencia.fechaDato) : 'no indicada en la fuente'}
                      </Text>
                      <Text style={e.referencia}>Consultado el {fechaVerificacionLocalVisible(referencia.fechaConsulta)}</Text>
                      <FuenteOriginal aviso={false} idiomaOriginal="es-ES" style={e.referencia}>{referencia.alcance}</FuenteOriginal>
                      <Text style={e.referencia}>Fuente: {dominioFuente(referencia.fuente)} · enlace al final de la ficha</Text>
                    </View>
                    );
                  })}
                </Plegable>
              ) : null}

              {oferta.metricas.length || rentabilidadSec ? (
                <Plegable titulo="Datos publicados" detalle={String(oferta.metricas.length + (rentabilidadSec ? 1 : 0))}>
                  <View style={e.metricas}>
                    {rentabilidadSec ? <FilaMetrica etiqueta="Rentabilidad ajustada / publicada" valor={rentabilidadSec} original /> : null}
                    {oferta.metricas.map((metrica, indice) => (
                      <FilaMetrica key={`${metrica.etiqueta}-${indice}`} {...metrica} original etiquetaOriginal />
                    ))}
                  </View>
                </Plegable>
              ) : null}

              <Plegable titulo="Fuentes consultadas" detalle={fechaFuentes ? `· ${fechaFuentes}` : ''}>
                <Text style={e.referencia}>Revisión del catálogo: {resumen.fechas.revisadaEl ? fechaVerificacionLocalVisible(resumen.fechas.revisadaEl) : 'sin fecha válida'}</Text>
                <Text style={e.referencia}>{resumen.fechas.comprobadaEl ? `Consultamos la fuente por última vez el ${fechaVerificacionLocalVisible(resumen.fechas.comprobadaEl)}` : 'No consta cuándo consultamos la fuente'}</Text>
                <Text style={e.referencia}>{resumen.fechas.fechaDato ? `El dato es del ${fechaVerificacionLocalVisible(resumen.fechas.fechaDato)}` : 'La fuente no dice de qué fecha es el dato'}</Text>
                <Text style={e.referencia}>Revisar el catálogo no vuelve a comprobar las cifras antiguas. Cada dato lleva su propia fecha.</Text>
                {fuentesAdicionales.map((url, indice) => (
                  <Pressable key={url} onPress={() => onAbrirEnlace(url)}
                    style={({ pressed }) => [e.enlaceSecundario, pressed && e.pulsado]}
                    accessibilityRole="link" accessibilityLabel={`Ver fuente ${indice + 1} · ${dominioFuente(url)}: ${url}`}>
                    <Text style={e.enlaceSecundarioTxt}>Ver fuente {indice + 1} · {dominioFuente(url)} ↗</Text>
                  </Pressable>
                ))}
              </Plegable>
            </View>

            <Text style={e.notaLegal}>
              RWAdar no cobra comisión al inversor. La contratación y el pago se realizan directamente con el proveedor; RWAdar no recibe ni custodia tu inversión. Información editorial, no asesoramiento financiero. Una cifra publicada no es una rentabilidad garantizada ni una recomendación de inversión.
            </Text>
          </ScrollView>
        </SafeAreaView>
        </Animated.View>
      </SafeAreaProvider>
    </Modal>
  );
}

/* «Disponibilidad por país» (27/11/2026), como la ficha de la web: el estado en el país elegido y
   lo que documentan las fuentes para todos los países. Lo que no consta, sin confirmar.
   07/12/2026 · con el dibujo de la web móvil (.disp-pais): tarjeta de tu país con su raya de color y
   su pastilla de estado, los países de cada grupo en pastillas y «Ver fuentes N» plegado. */
function PastillasPaises({ titulo, nombres, tono }) {
  if (!nombres.length) return null;
  return (
    <View>
      <Text style={e.dispGrupoTit}>{titulo}</Text>
      <View style={e.dispChips}>
        {nombres.map((n) => (
          <View key={n} style={[e.dispChip, tono === 'si' && e.dispChipSi, tono === 'req' && e.dispChipReq]}>
            <Text style={[e.dispChipTxt, tono === 'no' && e.dispChipTxtNo]}>{n}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function DisponibilidadPais({ oferta, idioma, onAbrirEnlace }) {
  const [fuentesAbiertas, setFuentesAbiertas] = useState(false);
  const d = detallePaisOferta(oferta, idioma);
  return (
    <View style={e.dispPais}>
      <Text style={e.seccionFicha} accessibilityRole="header">Disponibilidad por país</Text>
      <View style={[e.dispTarjeta, e[`dispBorde_${d.estado}`]]}>
        <View style={e.dispEstado}>
          <Text style={e.dispTarjetaPais}>{d.nombre}</Text>
          <Text style={[e.dispEtiqueta, e[`disp_${d.estado}`]]}>{d.texto}</Text>
        </View>
        {d.requisito ? <Text style={e.dispTarjetaTxt}>Requisito: <Text noTraducir>{d.requisito}</Text></Text> : null}
        {d.estado === 'sin_confirmar' ? <Text style={e.dispTarjetaTxt}>No hay información oficial suficiente para tu país. No suponemos que esté disponible solo porque no aparezca excluido.</Text> : null}
      </View>
      {d.conReglas ? (
        <View>
          {d.nota ? <Text noTraducir style={e.dispNota}>{d.nota}</Text> : null}
          <View style={e.dispGrupos}>
            <PastillasPaises titulo="Países admitidos" nombres={d.admitidos} tono="si" />
            {d.conRequisitos.map((r, i) => (
              <View key={i}>
                <PastillasPaises titulo="Con requisitos" nombres={r.paises} tono="req" />
                {r.requisito && r.requisito !== d.requisito ? <Text noTraducir style={e.dispGrupoTxt}>{r.requisito}</Text> : null}
              </View>
            ))}
            <PastillasPaises titulo="Países excluidos" nombres={d.excluidos} tono="no" />
          </View>
          {d.fuentes.length ? (
            <View style={e.dispFuentes}>
              <Pressable onPress={() => setFuentesAbiertas((valor) => !valor)}
                style={({ pressed }) => [e.dispFuentesBoton, pressed && e.enlaceFuentePulsado]}
                accessibilityRole="button" accessibilityState={{ expanded: fuentesAbiertas }}>
                <Text style={e.dispFuentesTit}>Ver fuentes</Text>
                <Text noTraducir style={e.dispNum}>{d.fuentes.length}</Text>
              </Pressable>
              {fuentesAbiertas ? d.fuentes.map((f, i) => (
                <View key={`${f.url}-${i}`} style={e.dispFuente}>
                  <Pressable onPress={() => onAbrirEnlace(f.url)} style={({ pressed }) => [e.enlaceFuente, pressed && e.enlaceFuentePulsado]}
                    accessibilityRole="link" noTraducir accessibilityLabel={`${f.titulo} · ${traducir('Fuentes de la disponibilidad')}`}>
                    <Text noTraducir idiomaOriginal="es-ES" style={e.dispFuenteTit}>{f.titulo} ↗</Text>
                  </Pressable>
                  {f.consultadaEl ? <Text style={e.dispFecha}>Consultada el {fechaES(f.consultadaEl)}</Text> : null}
                  <Text noTraducir style={e.dispCita} numberOfLines={4}>{f.literal}</Text>
                </View>
              )) : null}
            </View>
          ) : null}
        </View>
      ) : <Text style={e.dispNota}>Esta oferta todavía no tiene la comprobación por país.</Text>}
      <Text style={e.dispAviso}>La disponibilidad depende de tu país de residencia, no de dónde te conectes. Compruébala siempre en la fuente antes de decidir.</Text>
    </View>
  );
}

/* «Transparencia: lo que hemos comprobado» (como transparenciaDetalleHtml de
   la web): las cinco comprobaciones con ✓/✗, su motivo y la fuente con su
   fecha, y todos los puntos fuertes con su fuente. Solo el texto de
   transparencia.json y el nombre de cada fuente quedan como texto original;
   lo que escribe RWAdar se traduce. */
function Transparencia({ oferta, resumen, ahora, catalogoCaducado, onAbrirEnlace }) {
  const lista = comprobacionesOferta(oferta, resumen, { ahora, catalogoCaducado });
  const puntos = puntosFuertesOferta(oferta);
  const Fuente = ({ fuente, de }) => {
    if (!fuente?.url) return null;
    const titulo = fuente.titulo || fuente.url;
    return (
      <View style={e.comprobacionFuente}>
        <Pressable onPress={() => onAbrirEnlace(fuente.url)} style={({ pressed }) => [e.enlaceFuente, pressed && e.enlaceFuentePulsado]}
          accessibilityRole="link" noTraducir accessibilityLabel={`${titulo} · ${traducir('fuente de:')} ${traducir(de)}`}>
          <Text noTraducir idiomaOriginal="es-ES" style={e.enlaceFuenteTxt}>{titulo} ↗</Text>
        </Pressable>
        {fuente.fecha ? <Text style={[e.referencia, e.referenciaFila]}>Consultada el {fechaES(fuente.fecha)}</Text> : null}
      </View>
    );
  };
  return (
    <View style={e.transparencia}>
      <Text style={e.referencia}>Es una comprobación de la documentación, no una recomendación de inversión.</Text>
      {lista.map((c) => (
        <View key={c.id} style={e.comprobacion}>
          <Text style={[e.comprobacionMarca, c.cumple ? e.comprobacionSi : e.comprobacionNo]}
            accessible={false} importantForAccessibility="no">{c.cumple ? '✓' : '✗'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={e.comprobacionTit} accessibilityLabel={`${traducir(c.texto)}: ${traducir(c.cumple ? 'sí' : 'no')}`}>{c.texto}</Text>
            {c.partes ? (
              <Text style={e.comprobacionMotivo}>
                {c.partes.map((x, i) => x.length > 1
                  ? <Text key={i}>{i ? ' ' : ''}{x[0]} <Text noTraducir idiomaOriginal="es-ES" style={e.comprobacionDato}>{x[1]}</Text>.</Text>
                  : <Text key={i}>{i ? ' ' : ''}{x[0]}</Text>)}
              </Text>
            ) : (
              <Text noTraducir={Boolean(c.deFuente)} idiomaOriginal="es-ES" style={e.comprobacionMotivo}>{c.motivo}</Text>
            )}
            <Fuente fuente={c.fuente} de={c.texto} />
          </View>
        </View>
      ))}
      {puntos.length ? (
        <View style={e.puntosDetalle}>
          {/* «Datos comprobados a favor» (antes «Puntos fuertes»): revisión legal del 06/11/2026, punto 5.3. */}
          <Text style={e.comprobacionTit}>Datos comprobados a favor, con su fuente</Text>
          {puntos.map((punto) => (
            <View key={punto.texto} style={e.puntoDetalle}>
              <Text style={e.punto}><Text style={e.puntoMarca}>✓ </Text>{punto.texto}</Text>
              <Fuente fuente={punto.fuente?.url ? { url: punto.fuente.url, titulo: punto.fuente.titulo } : null} de={punto.texto} />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function ExclusionesOfertas({ datos, onAbrirEnlace }) {
  const [abiertas, setAbiertas] = useState(false);
  if (!datos?.length) return null;
  return (
    <View style={e.exclusiones}>
      <Pressable
        onPress={() => setAbiertas((valor) => !valor)}
        style={({ pressed }) => [e.exclusionesBoton, pressed && e.pulsado]}
        accessibilityRole="button"
        accessibilityState={{ expanded: abiertas }}
        accessibilityLabel={`${abiertas ? 'Ocultar' : 'Ver'} ${datos.length} exclusiones editoriales`}
        accessibilityHint="Muestra u oculta el anexo de ofertas excluidas"
      >
        <View style={{ flex: 1 }}>
          <Text style={e.exclusionesTitulo}>{abiertas ? 'Ocultar exclusiones' : `Ver ${datos.length} exclusiones`}</Text>
          <Text style={e.exclusionesResumen}>Anexo editorial · no son descartes del radar</Text>
        </View>
        <Text style={e.exclusionesFlecha}>{abiertas ? '↑' : '↓'}</Text>
      </Pressable>
      {abiertas ? (
        <View style={e.exclusionesContenido}>
          <Text style={e.exclusionesIntro}>
            Estas exclusiones acotan la selección de ofertas; no significan que una plataforma esté descartada del radar.
          </Text>
          {datos.map((item, indice) => (
            <View key={`${item.nombre}-${indice}`} style={e.exclusionFila}>
              <Text style={e.exclusionNombre}>{item.nombre}</Text>
              {item.alcance ? <Text style={e.exclusionAlcance}>{item.alcance}</Text> : null}
              <Text style={e.exclusionMotivo}>{item.motivo}</Text>
              {item.urlFuente ? (
                <Pressable onPress={() => onAbrirEnlace?.(item.urlFuente)}
                  accessibilityRole="link" style={({ pressed }) => [e.exclusionFuente, pressed && e.pulsado]}>
                  <Text style={e.exclusionFuenteTxt}>Abrir fuente de la exclusión ↗</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  // Aire entre filas (05/11/2026): 14 px arriba y abajo, como la web.
  ficha: {
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bd,
  },
  fichaPulsada: { backgroundColor: C.ton },
  /* La estrella de guardar (web: .oferta-guardar, top 7 · right 7 sobre la
     foto de 80 px; la fila tiene 14 px de aire arriba). */
  fichaMarco: { position: 'relative' },
  guardarFicha: {
    position: 'absolute', top: 21, left: 43, width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(11,10,10,0.66)',
  },
  guardarFichaPulsada: { backgroundColor: 'rgba(11,10,10,0.9)' },
  filaSuperior: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  // «›»: la fila entera es el botón; la flecha solo lo indica.
  flechaFicha: { fontFamily: F.regular, fontSize: 22, lineHeight: 26, color: C.tx3, alignSelf: 'center' },
  pulsado: { backgroundColor: C.ton2 },
  imagen: { width: '100%', backgroundColor: C.sup3 },
  imagenEditorialMarco: { position: 'relative', overflow: 'hidden' },
  imagenEditorial: { width: '100%', height: '100%' },
  imagenFicha: { width: 80, aspectRatio: 1, borderRadius: R.m, overflow: 'hidden', backgroundColor: C.sup3 },
  imagenEnFicha: { height: '100%' },
  imagenGrande: { aspectRatio: 960 / 660, borderRadius: R.m },
  imagenFallback: { alignItems: 'center', justifyContent: 'center' },
  imagenFallbackTxt: { fontFamily: F.negrita, fontSize: 34, color: C.noche },
  imagenFallbackTxtPeq: { fontSize: 20 },
  marcas: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginBottom: 4 },
  // Marcas con 1 × 7 de relleno y esquina de 8, como .emi-nueva de la web (allí 11 px; aquí 12, el mínimo legible de la app).
  etiquetaNueva: { ...T.etiqueta, fontSize: 12, lineHeight: 16, color: C.senal, backgroundColor: C.senalT, borderRadius: R.s, paddingHorizontal: 7, paddingVertical: 1, overflow: 'hidden' },
  noDisponible: { ...T.menor, fontSize: 12, lineHeight: 17, color: C.aviso },
  /* «Disponibilidad por país», con las medidas de .disp-* de la web (07/12/2026). */
  dispPais: { marginTop: 0 },
  dispTarjeta: {
    paddingVertical: 14, paddingHorizontal: 16, borderRadius: R.m, backgroundColor: C.s2,
    borderWidth: 1, borderColor: C.bd, borderLeftWidth: 3, borderLeftColor: C.tx3,
  },
  dispBorde_disponible: { borderLeftColor: C.senal },
  dispBorde_con_requisitos: { borderLeftColor: C.aviso },
  dispBorde_no_disponible: { borderLeftColor: C.aviso },
  dispBorde_sin_confirmar: {},
  dispEstado: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  dispTarjetaPais: { ...T.menor, fontFamily: F.negrita, fontSize: 17, lineHeight: 23, color: C.tx, flexShrink: 1 },
  dispEtiqueta: { ...T.menor, fontFamily: F.semi, fontSize: 12.5, lineHeight: 18, paddingHorizontal: 12, paddingVertical: 3, borderRadius: R.p, overflow: 'hidden', borderWidth: 1, borderColor: C.tx3, color: C.tx2 },
  disp_disponible: { backgroundColor: C.senalT, borderColor: 'transparent', color: C.senal },
  disp_con_requisitos: { backgroundColor: C.avisoT, borderColor: 'transparent', color: C.aviso },
  disp_no_disponible: { backgroundColor: C.avisoT, borderColor: 'transparent', color: C.aviso },
  disp_sin_confirmar: {},
  dispTarjetaTxt: { ...T.menor, fontSize: 14, lineHeight: 21, color: C.tx2, marginTop: 8 },
  dispNota: { ...T.menor, fontSize: 14, lineHeight: 22, color: C.tx2, marginTop: 12 },
  dispGrupos: { gap: 14, marginTop: 16 },
  dispGrupoTit: { ...T.etiqueta, fontFamily: F.semi, fontSize: 12, lineHeight: 18, letterSpacing: 0.46, textTransform: 'uppercase', color: C.tx3, marginBottom: 6 },
  dispChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dispChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: R.p, backgroundColor: C.s2, borderWidth: 1, borderColor: 'transparent' },
  dispChipSi: { borderColor: 'rgba(37,227,154,0.4)' },
  dispChipReq: { borderColor: 'rgba(255,180,84,0.4)' },
  dispChipTxt: { ...T.menor, fontSize: 13, lineHeight: 20, color: C.tx },
  dispChipTxtNo: { color: C.tx2 },
  dispGrupoTxt: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx2, marginTop: 6 },
  dispFuentes: { marginTop: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.bd },
  dispFuentesBoton: { minHeight: UI.tactil, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, borderRadius: R.m },
  dispFuentesTit: { ...T.menor, fontFamily: F.semi, fontSize: 13.5, lineHeight: 20, color: C.senal },
  dispNum: { ...T.menor, fontFamily: F.semi, fontSize: 12, lineHeight: 20, minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, overflow: 'hidden', textAlign: 'center', backgroundColor: C.senalT, color: C.senal },
  dispFuente: { marginTop: 4 },
  dispFuenteTit: { ...T.menor, fontFamily: F.semi, fontSize: 13, lineHeight: 19, color: C.tx },
  dispFecha: { ...T.menor, fontSize: 12, lineHeight: 17, color: C.tx3 },
  dispCita: { ...T.menor, fontSize: 12.5, lineHeight: 19, color: C.tx3, marginTop: 6, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: C.tx3 },
  dispAviso: { ...T.menor, fontSize: 12, lineHeight: 18, color: C.tx3, marginTop: 14 },
  // Solo si la revisión tiene un problema; en ámbar, como la web (.caducado).
  alertas: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 2, marginTop: 6 },
  alertaRevision: { ...T.menor, fontFamily: F.semi, fontSize: 12, lineHeight: 17, color: C.aviso },
  // Sin cifras vigentes, en ámbar en la fila y en la ficha, como la web (.caducado).
  estadoCaducado: { color: C.aviso },
  cuerpoFicha: { flex: 1, minWidth: 0 },
  cuerpoGrupo: { padding: 18, gap: 10 },
  grupoNumero: { ...T.dato, fontSize: 20, lineHeight: 27, color: C.tx },
  abrirGrupo: { ...T.menor, fontFamily: F.semi, color: C.senal, fontSize: 14, lineHeight: 20, marginTop: 8 },
  patrocinada: {
    ...T.etiqueta, fontSize: 12, lineHeight: 16, alignSelf: 'flex-start', color: C.tx2, backgroundColor: C.ton2,
    borderRadius: R.s, paddingHorizontal: 7, paddingVertical: 1, overflow: 'hidden',
  },
  procedenciaMarco: { overflow: 'hidden', marginTop: 3 },
  procedencia: { flexDirection: 'row', flexWrap: 'wrap', marginLeft: -14 },
  procedenciaDato: { flexDirection: 'row', alignItems: 'baseline', flexShrink: 1, maxWidth: '100%' },
  procedenciaPunto: { ...T.menor, width: 14, fontSize: 13, lineHeight: 18, color: C.tx3, textAlign: 'center' },
  plataforma: { ...T.menor, fontFamily: F.regular, color: C.tx3, fontSize: 13, lineHeight: 18, flexShrink: 1 },
  plataformaNombre: { fontFamily: F.semi, color: C.tx2 },
  lugarTxt: { color: C.tx3 },
  titulo: { ...T.ficha, color: C.tx, fontSize: 16, lineHeight: 20, letterSpacing: -0.16 },
  /* Mínimo · España: el marco recorta los 16 px de la izquierda, donde cae
     el «·» del dato que empieza cada línea. */
  datosMarco: { overflow: 'hidden', marginTop: 6 },
  datosLinea: { flexDirection: 'row', flexWrap: 'wrap', marginLeft: -16 },
  datoTarjeta: { flexDirection: 'row', alignItems: 'baseline', flexShrink: 1, maxWidth: '100%' },
  datoPunto: { ...T.menor, width: 16, fontSize: 13, lineHeight: 18, color: C.tx3, textAlign: 'center' },
  datoTarjetaEtiqueta: { ...T.menor, fontFamily: F.media, fontSize: 12, lineHeight: 18, color: C.tx3, marginRight: 3 },
  datoTarjetaValor: { ...T.menor, fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.tx, flexShrink: 1 },
  punto: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx2 },
  puntoMarca: { fontFamily: F.semi, color: C.senal },
  // Sin caja: raya roja a la izquierda, como el aviso de la lista en la web móvil.
  avisoFicha: {
    borderLeftWidth: 2, paddingLeft: 9, paddingVertical: 2, marginTop: 10,
  },
  avisoFichaStop: { borderLeftColor: C.alarma },
  avisoFichaTxt: { ...T.menor, fontFamily: F.regular, fontSize: 13, lineHeight: 19, color: C.tx2 },
  avisoFichaMarca: { fontFamily: F.negrita, color: C.alarma },
  avisoTxtStop: { color: C.alarma },
  avisoTxtWarn: { color: C.aviso },
  datoEtiqueta: { ...T.etiqueta, color: C.tx2, lineHeight: 16, marginBottom: 4 },
  datoValor: { ...T.dato, color: C.tx, fontSize: 20, lineHeight: 27 },
  modal: { flex: 1, backgroundColor: C.noche },
  registrarInversion: { minHeight: UI.tactil, justifyContent: 'center', alignItems: 'center', marginTop: 10, paddingHorizontal: 20, backgroundColor: C.ton, borderRadius: R.m },
  cabeceraModal: {
    flexDirection: 'row', alignItems: 'center', flexShrink: 0, gap: 12, paddingHorizontal: 16,
    paddingVertical: 10, backgroundColor: C.s1, borderBottomWidth: 1, borderBottomColor: C.bd,
  },
  /* Ficha con las medidas de la web móvil (07/12/2026): rótulo de 12 px,
     título de 19,5/22,4 y secciones de 15 px en negrita. */
  cabeceraEtiqueta: { ...T.etiqueta, fontFamily: F.semi, fontSize: 12, lineHeight: 17, color: C.tx3, flex: 1, minWidth: 0 },
  modalTitulo: { ...T.ficha, fontFamily: F.negrita, color: C.tx, fontSize: 19.5, lineHeight: 23, letterSpacing: -0.39, marginBottom: 12 },
  guardarOn: { backgroundColor: C.senalT },
  cerrar: {
    width: UI.tactil, height: UI.tactil, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
    borderRadius: R.p, backgroundColor: C.ton,
  },
  cerrarTxt: { color: C.tx, fontSize: 18 },
  modalDesplazamiento: { flex: 1, minHeight: 0 },
  modalCuerpo: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 34 },
  proveedorNombre: { ...T.ficha, color: C.tx },
  patrocinioAviso: { ...T.menor, color: C.tx2, marginTop: 7 },
  estadoTexto: { ...T.menor, color: C.tx2 },
  documentacion: { marginVertical: 14 },
  referenciaDocumental: { backgroundColor: C.ton, borderRadius: R.m, padding: 13, marginTop: 12 },
  referencia: { ...T.menor, color: C.tx2, fontSize: 14, lineHeight: 21, marginTop: 5 },
  tabla: { borderWidth: 1, borderColor: C.bd, borderRadius: R.l, overflow: 'hidden' },
  filaMetrica: {
    gap: 5, paddingHorizontal: 13, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: C.linea2,
  },
  metricaEtiqueta: { ...T.menor, fontFamily: F.media, color: C.tx2 },
  metricaValor: { ...T.cuerpo, color: C.tx, lineHeight: 21 },
  // «Datos publicados» y «Características»: una caja por dato (web: .escaparate-dialogo-metricas).
  metricas: { gap: 7, marginTop: 5 },
  metrica: { borderWidth: 1, borderColor: C.bd, borderRadius: R.m, paddingHorizontal: 11, paddingVertical: 10 },
  metricaDato: { ...T.menor, fontFamily: F.semi, fontSize: 14, lineHeight: 21, color: C.tx },
  metricaRotulo: { ...T.menor, fontFamily: F.media, fontSize: 13, lineHeight: 18, color: C.tx3, marginTop: 5 },
  avisos: { backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd, borderRadius: R.l, padding: 14, marginTop: 14 },
  avisosTitulo: { ...T.etiqueta, color: C.tx3, marginBottom: 8 },
  // Web: .escaparate-dialogo-avisos li (fondo ámbar suave, 9 × 11, esquina de 12, texto gris claro).
  avisoFila: {
    borderRadius: R.m, backgroundColor: C.avisoT, paddingHorizontal: 11, paddingVertical: 9, marginTop: 7,
  },
  avisoFilaStop: { backgroundColor: C.alarmaT },
  avisoFilaWarn: { backgroundColor: C.avisoT },
  aviso: { ...T.menor, fontSize: 13.5, lineHeight: 21.5, color: C.tx2 },
  enlace: {
    minHeight: 48, backgroundColor: C.ton, borderRadius: R.m, marginTop: 16,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
  },
  enlaceTxt: { fontFamily: F.semi, color: C.tx, fontSize: 15, lineHeight: 20 },
  enlaceSecundario: {
    minHeight: 44, borderRadius: R.m,
    marginTop: 6, paddingHorizontal: 8, paddingVertical: 10, alignItems: 'flex-start', justifyContent: 'center',
  },
  enlaceSecundarioTxt: { fontFamily: F.semi, color: C.senal, fontSize: 14 },
  deshabilitado: { opacity: 0.45 },
  notaLegal: { ...T.menor, color: C.tx3, textAlign: 'center', marginTop: 16 },
  /* La ficha de la web final (04/11/2026): «Lo esencial» como tabla de dos
     columnas, avisos, «Antes de invertir», el pie con el botón y los plegables. */
  seccionFicha: { ...T.seccion, fontFamily: F.negrita, fontSize: 15, lineHeight: 20, letterSpacing: 0, color: C.tx, marginTop: 18, marginBottom: 10 },
  esencial: { borderBottomWidth: 1, borderBottomColor: C.bd },
  esencialFila: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.bd },
  esencialEtiqueta: { ...T.menor, fontFamily: F.media, fontSize: 13, lineHeight: 19, color: C.tx3, width: '32%', flexShrink: 0 },
  esencialDato: { flex: 1, minWidth: 0 },
  esencialValor: { ...T.menor, fontSize: 15, lineHeight: 22, color: C.tx },
  esencialCifra: { fontFamily: F.semi, fontSize: 17, lineHeight: 23 },
  esencialNota: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx2, marginTop: 4 },
  imagenDetalle: { marginTop: 18 },
  notaImagen: { ...T.menor, fontSize: 12, lineHeight: 17, color: C.tx3, marginTop: 6 },
  fichaPermanente: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  antesCaja: { backgroundColor: C.ton, borderRadius: R.m, paddingVertical: 12, paddingHorizontal: 16, marginTop: 18, gap: 2 },
  antesTitulo: { ...T.ficha, fontFamily: F.negrita, fontSize: 15, lineHeight: 20, color: C.tx, marginBottom: 6 },
  antesFila: { flexDirection: 'row', gap: 8 },
  antesMarca: { ...T.menor, fontSize: 13.5, lineHeight: 21.5, color: C.tx3 },
  antesTxt: { ...T.menor, fontSize: 13.5, lineHeight: 21.5, color: C.tx2, flex: 1 },
  pieDetalle: { marginTop: 20, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.bd },
  pieDetalleTxt: { ...T.menor, fontSize: 14, lineHeight: 21, color: C.tx2 },
  // Plegables de la web: borde fino, esquina de 12, título de 14 px en gris claro y «+» verde.
  plegables: { marginTop: 14, gap: 14 },
  plegable: { borderWidth: 1, borderColor: C.bd, borderRadius: R.m, overflow: 'hidden' },
  plegableBoton: { minHeight: UI.tactil, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13, paddingVertical: 10 },
  plegableTit: { ...T.cuerpoFte, fontFamily: F.semi, fontSize: 14, lineHeight: 20, color: C.tx2, flex: 1 },
  plegableDetalle: { fontFamily: F.regular, fontSize: 12, color: C.tx3 },
  plegableSigno: { fontFamily: F.semi, fontSize: 20, lineHeight: 22, color: C.senal },
  plegableCuerpo: { paddingHorizontal: 13, paddingBottom: 13 },
  subtituloPlegable: { ...T.etiqueta, color: C.tx3, marginTop: 14, marginBottom: 8 },
  transparencia: { marginTop: 2 },
  // Cada comprobación en su caja, con la marca en un círculo (web: .escaparate-comprobaciones li).
  comprobacion: { flexDirection: 'row', gap: 8, paddingHorizontal: 11, paddingVertical: 10, marginTop: 8, borderWidth: 1, borderColor: C.bd, borderRadius: R.m },
  comprobacionMarca: { width: 24, height: 24, borderRadius: 12, overflow: 'hidden', fontFamily: F.negrita, fontSize: 14, lineHeight: 24, textAlign: 'center' },
  comprobacionSi: { color: C.senal, backgroundColor: C.senalT },
  comprobacionNo: { color: C.aviso, backgroundColor: C.avisoT },
  comprobacionTit: { ...T.cuerpoFte, fontFamily: F.negrita, fontSize: 14, lineHeight: 19, color: C.tx },
  comprobacionMotivo: { ...T.menor, fontSize: 13, lineHeight: 19.5, color: C.tx2, marginTop: 3 },
  comprobacionDato: { fontFamily: F.semi, color: C.tx },
  /* Enlace y fecha en la misma fila si caben: sin huecos de 44 px apilados. */
  comprobacionFuente: { marginTop: 2, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10 },
  referenciaFila: { marginTop: 0 },
  enlaceFuente: { minHeight: UI.tactil, justifyContent: 'center', alignSelf: 'flex-start', borderRadius: R.m, maxWidth: '100%', flexShrink: 1 },
  enlaceFuentePulsado: { backgroundColor: C.senalT },
  enlaceFuenteTxt: { ...T.menor, fontFamily: F.semi, color: C.senal },
  puntosDetalle: { marginTop: 14, gap: 6 },
  puntoDetalle: { gap: 0 },
  exclusiones: {
    backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd,
    borderRadius: R.l, padding: 10, marginTop: 6, marginBottom: 16,
  },
  exclusionesBoton: {
    minHeight: UI.tactil, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 5,
  },
  exclusionesTitulo: { ...T.ficha, color: C.tx },
  exclusionesResumen: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx3, marginTop: 2 },
  exclusionesFlecha: { ...T.ficha, color: C.tx3, paddingHorizontal: 6 },
  exclusionesContenido: {
    borderTopWidth: 1, borderTopColor: C.linea2, marginTop: 7, paddingHorizontal: 5,
  },
  exclusionesIntro: { ...T.menor, color: C.tx2, marginTop: 12, marginBottom: 12 },
  exclusionFila: { borderTopWidth: 1, borderTopColor: C.linea2, paddingVertical: 10 },
  exclusionNombre: { ...T.cuerpoFte, color: C.tx },
  exclusionAlcance: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx3, marginTop: 3 },
  exclusionMotivo: { ...T.menor, color: C.tx2, marginTop: 3 },
  exclusionFuente: { minHeight: 38, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 5 },
  exclusionFuenteTxt: { ...T.menor, fontFamily: F.semi, color: C.senal },
});
