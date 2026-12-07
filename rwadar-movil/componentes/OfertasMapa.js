/* ---------------------------------------------------------------------
   Ofertas · «Mapa», como la web del móvil (07/12/2026)
   ---------------------------------------------------------------------
   Víctor, 07/12/2026: «toda la app, no dejes ninguna pestaña ni ninguna
   parte por copiar». Es el panel #buscarMapa de la web:

   · primero, la tarjeta «Dónde están los activos» con «Cargar mapa». Hasta
     que la persona lo pulsa no se pide nada a OpenStreetMap (es el mismo
     permiso de la web y lo dice con sus mismas palabras);
   · después, el buscador por zona, «Todas / Principales / Reventa /
     Próximas», «Ver todo» y «Buscar aquí»; el mapa; la leyenda; y la lista
     «N ofertas en el mapa» con su fuente y «Ver ficha».

   El mapa es una página dentro de la app (lib/mapa-ofertas.js) que no puede
   salir a ningún otro sitio: los enlaces se abren fuera, en el navegador.
   «Usar mi ubicación» (1.4.3) hace lo mismo que en la web: pide el permiso
   solo al pulsarlo, usa la posición una vez para ordenar por distancia y no
   la guarda (lib/ubicacion.js). «Quitar mi ubicación» la retira.
   --------------------------------------------------------------------- */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import Svg, { Circle, Path } from 'react-native-svg';
import { Pressable, Text, TextInput, View, useIdioma } from './Idioma';
import { traducir } from '../lib/idioma';
import { C, COLOR_CATEGORIA, F, R, T, UI } from '../lib/tema';
import { ImagenOferta } from './Ofertas';
import { nombreCortoCategoria } from './OfertasMandos';
import {
  COLECCIONES_MAPA, NOMBRE_COLECCION, ORIGEN_MAPA, PRECISION_MAPA, URL_PRIVACIDAD_MAPA, URL_PRIVACIDAD_OSM, URL_UBICACIONES,
  buscarEnZona, centroDe, dentroDeLimites, fechaMapa, htmlMapa, jsonSeguro, ordenarPorDistancia, puntosParaMapa, textoKm,
  unirOfertas, validarUbicaciones,
} from '../lib/mapa-ofertas';
import { TEXTO_UBICACION, pedirUbicacionUnaVez } from '../lib/ubicacion';

const NOMBRE_CORTO_COLECCION = { principales: 'Principal', secundario: 'Reventa', en_camino: 'Próxima' };
const cuantas = (n) => `${n} ${traducir(n === 1 ? 'oferta' : 'ofertas')}`;

function IconoLugar({ color = C.tx2, tamano = 20 }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" accessible={false}>
      <Path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" stroke={color} strokeWidth={1.75} strokeLinejoin="round" />
      <Circle cx={12} cy={10.5} r={2.3} stroke={color} strokeWidth={1.75} />
    </Svg>
  );
}

export default function OfertasMapa({ colecciones = {}, onAbrirOferta, onAbrirEnlace, onVolverLista, onTocarMapa }) {
  useIdioma();
  const [ubicaciones, setUbicaciones] = useState(null);   // null: pidiéndolas · 'error' · lista
  const [html, setHtml] = useState('');                    // '' hasta «Cargar mapa»
  const [masInfo, setMasInfo] = useState(false);
  const [coleccion, setColeccion] = useState('todas');
  const [selector, setSelector] = useState(false);
  const [zona, setZona] = useState('');
  const [limites, setLimites] = useState(null);            // «Buscar aquí»
  const [elegidos, setElegidos] = useState(null);          // lo tocado en el mapa
  const [sinTeselas, setSinTeselas] = useState(false);
  const [origen, setOrigen] = useState(null);              // { lat, lng, tipo: 'ubicacion' | 'zona' }: solo en memoria
  const [pidiendo, setPidiendo] = useState(false);
  const [estado, setEstado] = useState('');                // el aviso de la web (role=status)
  const peticion = useRef(0);
  const web = useRef(null);
  const vista = useRef(null);
  const encuadrar = useRef(true);

  // El fichero de ubicaciones es de RWAdar: pedirlo no contacta con OpenStreetMap.
  useEffect(() => {
    let vivo = true;
    fetch(URL_UBICACIONES, { credentials: 'omit' })
      .then((r) => { if (!r.ok) throw new Error('sin ubicaciones'); return r.json(); })
      .then((doc) => { if (vivo) setUbicaciones(validarUbicaciones(doc)); })
      .catch(() => { if (vivo) setUbicaciones('error'); });
    return () => { vivo = false; };
  }, []);

  const elegibles = useMemo(() => COLECCIONES_MAPA
    .filter(([valor]) => valor !== 'todas' && (coleccion === 'todas' || coleccion === valor))
    .flatMap(([valor]) => (colecciones[valor] || []).map((oferta) => ({ ...oferta, coleccionMapa: valor }))),
  [colecciones, coleccion]);
  const conPunto = useMemo(() => (Array.isArray(ubicaciones) ? unirOfertas(elegibles, ubicaciones) : []), [elegibles, ubicaciones]);
  const filas = useMemo(() => {
    const visibles = dentroDeLimites(buscarEnZona(conPunto, zona), limites);
    return origen ? ordenarPorDistancia(visibles, origen)
      : visibles.slice().sort((a, b) => String(a.oferta.titulo).localeCompare(String(b.oferta.titulo), 'es'));
  }, [conPunto, zona, limites, origen]);
  const enLista = elegidos ? filas.filter((f) => elegidos.includes(f.oferta.slug)) : filas;
  const huella = filas.map((f) => f.oferta.slug).join(',');

  // Cada cambio de filtros repinta los puntos; solo se reencuadra si no viene de «Buscar aquí».
  useEffect(() => {
    if (!html) return;
    web.current?.injectJavaScript?.(`window.pintar&&window.pintar(${jsonSeguro(puntosParaMapa(filas))},${encuadrar.current ? 'true' : 'false'});true;`);
    encuadrar.current = true;
  }, [huella]); // eslint-disable-line react-hooks/exhaustive-deps

  const alMensaje = (evento) => {
    let m = null;
    try { m = JSON.parse(evento?.nativeEvent?.data || ''); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.tipo === 'puntos' && Array.isArray(m.slugs)) setElegidos(m.slugs.filter((s) => typeof s === 'string'));
    else if (m.tipo === 'limites') vista.current = { sur: Number(m.sur), norte: Number(m.norte), oeste: Number(m.oeste), este: Number(m.este) };
    else if (m.tipo === 'teselas') setSinTeselas(m.ok === false);
    else if (m.tipo === 'error') setSinTeselas(true);
  };
  // La página del mapa no navega: lo que no sea ella misma se abre fuera.
  const alNavegar = (peticion) => {
    const url = String(peticion?.url || '');
    if (url === 'about:blank' || url === `${ORIGEN_MAPA}/` || url.startsWith('data:')) return true;
    if (/^https:\/\//.test(url)) onAbrirEnlace?.(url);
    return false;
  };

  const verTodo = () => {
    setZona(''); setLimites(null); setElegidos(null); setColeccion('todas');
    setOrigen((o) => (o?.tipo === 'zona' ? null : o));
  };
  /* «Usar mi ubicación»: el permiso se pide aquí, al pulsar, y en ningún otro sitio. */
  const usarUbicacion = async () => {
    if (pidiendo) return;
    const solicitud = ++peticion.current;
    setPidiendo(true); setEstado(TEXTO_UBICACION.esperando);
    const r = await pedirUbicacionUnaVez();
    if (solicitud !== peticion.current) return;
    setPidiendo(false);
    if (!r.ok) { setEstado(TEXTO_UBICACION[r.motivo] || TEXTO_UBICACION.error); return; }
    const punto = { ...r.punto, tipo: 'ubicacion' };
    // La vista incluye tu punto y las tres ofertas más cercanas, como en la web.
    const cerca = ordenarPorDistancia(buscarEnZona(conPunto, ''), punto).slice(0, 3).map((f) => [f.ubicacion.lat, f.ubicacion.lng]);
    encuadrar.current = false;
    setZona(''); setLimites(null); setElegidos(null); setOrigen(punto);
    web.current?.injectJavaScript?.(`window.ubicar&&window.ubicar(${Number(punto.lat)},${Number(punto.lng)},${jsonSeguro(cerca)});true;`);
    setEstado(TEXTO_UBICACION.usada);
  };
  const quitarUbicacion = () => {
    ++peticion.current; setPidiendo(false); setOrigen(null);
    web.current?.injectJavaScript?.('window.quitarUbicacion&&window.quitarUbicacion();true;');
    setEstado(TEXTO_UBICACION.quitada);
  };
  /* Buscar una zona y pulsar «ir»: las distancias parten de su centro (como la web). */
  const irAZona = () => {
    const centro = zona.trim() ? centroDe(buscarEnZona(conPunto, zona)) : null;
    if (!centro) return;
    setOrigen((o) => (o?.tipo === 'ubicacion' ? o : { ...centro, tipo: 'zona' }));
    setEstado('Zona encontrada en las ubicaciones documentadas. Las distancias parten de su centro.');
  };
  const buscarAqui = () => { if (!vista.current) return; encuadrar.current = false; setElegidos(null); setLimites({ ...vista.current }); };
  const categorias = Object.keys(COLOR_CATEGORIA).filter((c) => filas.some((f) => f.oferta.categoria === c));
  const sinPunto = elegibles.length - conPunto.length;
  const nombreColeccion = (COLECCIONES_MAPA.find(([v]) => v === coleccion) || COLECCIONES_MAPA[0])[1];

  if (!html) {
    const n = conPunto.length;
    return (
      <View style={e.permiso}>
        <View style={e.permisoIcono}><IconoLugar /></View>
        <Text style={e.permisoTit} accessibilityRole="header">Dónde están los activos</Text>
        {ubicaciones === 'error' ? <Text style={e.permisoCuenta} accessibilityRole="alert">No se pudieron cargar las ubicaciones documentadas.</Text>
          : Array.isArray(ubicaciones) ? (
            <Text noTraducir style={e.permisoCuenta}>
              {n ? `${n} ${traducir('de')} ${cuantas(elegibles.length)} ${traducir(n === 1 ? 'tiene punto en el mapa.' : 'tienen punto en el mapa.')}`
                : traducir('Ninguna oferta de esta selección tiene punto en el mapa todavía.')}
            </Text>
          ) : null}
        <Text style={e.permisoNota}>Al cargarlo, OpenStreetMap recibe tu IP. RWAdar no guarda tu ubicación.</Text>
        <Pressable onPress={() => { encuadrar.current = true; setHtml(htmlMapa(puntosParaMapa(filas))); }}
          disabled={!Array.isArray(ubicaciones)}
          style={({ pressed }) => [e.cargar, !Array.isArray(ubicaciones) && e.cargarOff, pressed && e.pulsado]} accessibilityRole="button">
          <Text style={e.cargarTxt}>Cargar mapa</Text>
        </Pressable>
        <Pressable onPress={() => setMasInfo((v) => !v)} style={e.mas} accessibilityRole="button" accessibilityState={{ expanded: masInfo }}>
          <Text style={e.masTxt}>Más información</Text>
          <Text noTraducir style={e.masFlecha} accessible={false} importantForAccessibility="no">{masInfo ? '⌃' : '⌄'}</Text>
        </Pressable>
        {masInfo ? (
          <View style={e.masCaja}>
            <Text style={e.masParrafo}>OpenStreetMap recibe tu IP y la zona del mapa que miras para servir la cartografía. La búsqueda por zona se hace en tu navegador. RWAdar no recibe ni guarda tu ubicación.</Text>
            <Text style={e.masParrafo}>«Usar mi ubicación» pide permiso por separado, la usa una sola vez y no la guarda.</Text>
            <Text style={e.masParrafo}>Solo situamos activos con ubicación documentada. Distinguimos la ciudad aproximada del punto indicado por el proveedor.</Text>
            <View style={e.masEnlaces}>
              <Text style={e.enlace} accessibilityRole="link" onPress={() => onAbrirEnlace?.(URL_PRIVACIDAD_MAPA)}>Privacidad del mapa</Text>
              <Text style={e.enlace} accessibilityRole="link" onPress={() => onAbrirEnlace?.(URL_PRIVACIDAD_OSM)}>Privacidad de OpenStreetMap ↗</Text>
            </View>
          </View>
        ) : null}
      </View>
    );
  }

  const notas = [...new Set(filas.map((f) => f.ubicacion.nota).filter(Boolean))];
  return (
    <View>
      <View style={e.zona}>
        <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" accessible={false}>
          <Circle cx={11} cy={11} r={7} stroke={C.tx2} strokeWidth={1.75} />
          <Path d="M20 20l-3.5-3.5" stroke={C.tx2} strokeWidth={1.75} strokeLinecap="round" />
        </Svg>
        <TextInput style={e.zonaCampo} value={zona} placeholder="Ciudad, país o dirección" placeholderTextColor={C.tx3}
          onChangeText={(t) => { setElegidos(null); setLimites(null); setZona(t); }} returnKeyType="search"
          onSubmitEditing={irAZona}
          accessibilityLabel="Localidad, país o dirección documentada" />
        <Pressable onPress={usarUbicacion} disabled={pidiendo} hitSlop={4}
          style={({ pressed }) => [e.ubicacion, origen?.tipo === 'ubicacion' && e.ubicacionOn, pidiendo && e.cargarOff, pressed && e.pulsado]}
          accessibilityRole="button" accessibilityLabel="Usar mi ubicación"
          accessibilityState={{ disabled: pidiendo, selected: origen?.tipo === 'ubicacion' }}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}>
            <Circle cx={12} cy={12} r={3.2} stroke={origen?.tipo === 'ubicacion' ? C.s0 : C.tx} strokeWidth={1.75} />
            <Path d="M12 2.5v3.3M12 18.2v3.3M2.5 12h3.3M18.2 12h3.3" stroke={origen?.tipo === 'ubicacion' ? C.s0 : C.tx} strokeWidth={1.75} strokeLinecap="round" />
            <Circle cx={12} cy={12} r={7} stroke={origen?.tipo === 'ubicacion' ? C.s0 : C.tx} strokeWidth={1.75} />
          </Svg>
        </Pressable>
      </View>
      {estado ? <Text style={e.estado} accessibilityRole="alert" accessibilityLiveRegion="polite">{estado}</Text> : null}
      <View style={e.chips}>
        <Pressable onPress={() => setSelector(true)} style={({ pressed }) => [e.chip, pressed && e.pulsado]}
          accessibilityRole="button" accessibilityLabel="Qué ofertas ver" accessibilityValue={{ text: nombreColeccion }}>
          <Text style={e.chipTxt}>{nombreColeccion}</Text>
          <Text noTraducir style={e.chipFlecha} accessible={false} importantForAccessibility="no">⌄</Text>
        </Pressable>
        <Pressable onPress={verTodo} style={({ pressed }) => [e.chip, pressed && e.pulsado]} accessibilityRole="button">
          <Text style={e.chipTxt}>Ver todo</Text>
        </Pressable>
        <Pressable onPress={buscarAqui} style={({ pressed }) => [e.chip, pressed && e.pulsado]} accessibilityRole="button"
          accessibilityHint="Buscar en la zona visible del mapa">
          <Text style={e.chipTxt}>Buscar aquí</Text>
        </Pressable>
      </View>

      {/* Mientras el dedo está en el mapa, la lista de fuera no se mueve: así se
          puede arrastrar el mapa hacia arriba y hacia abajo. */}
      <View style={e.marco} onTouchStart={() => onTocarMapa?.(true)}
        onTouchEnd={() => onTocarMapa?.(false)} onTouchCancel={() => onTocarMapa?.(false)}>
        <WebView ref={web} source={{ html, baseUrl: `${ORIGEN_MAPA}/` }} style={e.lienzo}
          originWhitelist={['*']} onMessage={alMensaje} onShouldStartLoadWithRequest={alNavegar}
          setSupportMultipleWindows={false} javaScriptEnabled domStorageEnabled={false} thirdPartyCookiesEnabled={false}
          sharedCookiesEnabled={false} incognito allowFileAccess={false} geolocationEnabled={false}
          nestedScrollEnabled overScrollMode="never" bounces={false}
          accessibilityLabel="Mapa de activos. Las mismas ofertas están en la lista." />
        {sinTeselas ? (
          <View style={e.sinTeselas}>
            <Text style={e.sinTeselasTxt}>No se ha podido cargar el mapa base.</Text>
            <Text style={e.sinTeselasTxt}>Los puntos y las fichas siguen disponibles.</Text>
            <Pressable onPress={() => { setSinTeselas(false); web.current?.injectJavaScript?.('window.reintentar&&window.reintentar();true;'); }}
              style={({ pressed }) => [e.reintentar, pressed && e.pulsado]} accessibilityRole="button">
              <Text style={e.reintentarTxt}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={e.leyenda} accessibilityLabel="Leyenda del mapa">
        {categorias.map((c) => (
          <View key={c} style={e.leyendaItem}>
            <View style={[e.punto, { backgroundColor: COLOR_CATEGORIA[c] }]} />
            <Text style={e.leyendaTxt}>{nombreCortoCategoria(c)}</Text>
          </View>
        ))}
        <View style={e.leyendaItem}>
          <View style={e.puntoVarias}><Text noTraducir style={e.puntoVariasTxt}>2</Text></View>
          <Text style={e.leyendaTxt}>Varias ofertas juntas</Text>
        </View>
      </View>

      <Text noTraducir style={e.resultadosTit} accessibilityRole="header" accessibilityLiveRegion="polite">
        {origen?.tipo === 'ubicacion' ? `${cuantas(enLista.length)}${traducir(', por distancia a tu ubicación')}`
          : `${cuantas(enLista.length)} ${traducir(limites || zona.trim() ? 'en esta zona' : 'en el mapa')}`}
      </Text>
      {origen ? (
        <Text style={e.origen}>
          {origen.tipo === 'ubicacion' ? 'Distancias en línea recta desde tu ubicación, que no se guarda.'
            : 'Distancias en línea recta desde el centro de la zona.'}
        </Text>
      ) : null}
      {origen?.tipo === 'ubicacion' ? (
        <Pressable onPress={quitarUbicacion} style={({ pressed }) => [e.chip, e.chipSuelto, pressed && e.pulsado]} accessibilityRole="button">
          <Text style={e.chipTxt}>Quitar mi ubicación</Text>
        </Pressable>
      ) : null}
      {elegidos ? (
        <Pressable onPress={() => setElegidos(null)} style={({ pressed }) => [e.chip, e.chipSuelto, pressed && e.pulsado]} accessibilityRole="button">
          <Text style={e.chipTxt}>Ver todo</Text>
        </Pressable>
      ) : null}
      {enLista.map(({ oferta, ubicacion, distanciaKm }) => (
        <View key={oferta.slug} style={e.fila}>
          <View style={e.filaCab}>
            <ImagenOferta oferta={oferta} decorativa estilo={e.filaImg} />
            <View style={e.filaTexto}>
              <Text noTraducir style={e.filaTit} accessibilityRole="header">{oferta.titulo}</Text>
              <View style={e.filaLinea}>
                <View style={[e.punto, { backgroundColor: COLOR_CATEGORIA[oferta.categoria] || C.tx2 }]} />
                <Text style={e.filaTipo}>{oferta.categoria}</Text>
                <Text noTraducir style={e.filaTipo}> · </Text>
                <Text style={e.filaTipo}>{NOMBRE_CORTO_COLECCION[oferta.coleccionMapa] || NOMBRE_COLECCION[oferta.coleccionMapa]}</Text>
                {Number.isFinite(distanciaKm) ? <Text noTraducir style={e.filaTipo}>{` · ≈ ${textoKm(distanciaKm)}`}</Text> : null}
              </View>
              <View style={e.filaLinea}>
                <IconoLugar color={C.tx3} tamano={13} />
                <Text noTraducir style={e.filaLugar}>{ubicacion.lugar}</Text>
              </View>
              <Text style={e.filaPrecision}>{PRECISION_MAPA[ubicacion.precision]}</Text>
            </View>
          </View>
          <View style={e.filaPie}>
            <Pressable onPress={() => onAbrirEnlace?.(ubicacion.fuente)} hitSlop={8} accessibilityRole="link"
              accessibilityLabel={`${traducir('Fuente')} · ${fechaMapa(ubicacion.fechaConsulta)}`}>
              <Text noTraducir style={e.fuente}>{`${traducir('Fuente')} · ${fechaMapa(ubicacion.fechaConsulta)} ↗`}</Text>
            </Pressable>
            <Pressable onPress={() => onAbrirOferta?.(oferta)} hitSlop={8} accessibilityRole="button"
              accessibilityLabel={`${traducir('Ver ficha de ')}${oferta.titulo}`}>
              <Text style={e.verFicha}>Ver ficha →</Text>
            </Pressable>
          </View>
        </View>
      ))}
      {!enLista.length ? <Text style={e.vacio}>No hay ofertas con ubicación en esta zona. Prueba otra búsqueda o pulsa «Ver todo».</Text> : null}
      {sinPunto > 0 ? (
        <Text noTraducir style={e.cuenta}>
          {`${sinPunto} ${traducir('de')} ${cuantas(elegibles.length)} ${traducir(sinPunto === 1
            ? 'aún no tiene punto en el mapa (su ubicación, si la hay, está en su ficha); sigue en Lista.'
            : 'aún no tienen punto en el mapa (su ubicación, si la hay, está en su ficha); siguen en Lista.')}`}
        </Text>
      ) : null}
      <Pressable onPress={onVolverLista} style={({ pressed }) => [e.volver, pressed && e.volverPulsado]} accessibilityRole="button">
        <Text style={e.volverTxt}>Volver a Lista</Text>
      </Pressable>
      <View style={e.pie}>
        {notas.map((nota) => <Text key={nota} style={e.pieTxt}>{nota}</Text>)}
        <Text style={e.pieTxt}>La cercanía no confirma que puedas invertir. Estar en el mapa no confirma que la oferta esté abierta ni que tenga liquidez. Consulta el acceso desde España, la revisión y los riesgos en cada ficha.</Text>
        <Text style={e.pieTxt}>La fecha de cada fuente de ubicación no actualiza las condiciones de las ofertas.</Text>
      </View>

      <Modal visible={selector} animationType="slide" transparent onRequestClose={() => setSelector(false)}>
        <View style={e.fondo}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setSelector(false)} accessible={false} importantForAccessibility="no" />
          <View style={e.hoja} accessibilityViewIsModal>
            <Text style={e.hojaTit} accessibilityRole="header">Qué ofertas ver</Text>
            <View accessibilityRole="radiogroup" accessibilityLabel="Qué ofertas ver">
              {COLECCIONES_MAPA.map(([valor, texto]) => (
                <Pressable key={valor} onPress={() => { setSelector(false); setElegidos(null); setLimites(null); setColeccion(valor); }}
                  style={({ pressed }) => [e.opcion, valor === coleccion && e.opcionOn, pressed && e.pulsado]}
                  accessibilityRole="radio" accessibilityState={{ checked: valor === coleccion }}>
                  <Text style={[e.opcionTxt, valor === coleccion && e.opcionTxtOn]}>{texto}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* «Lista | Mapa»: el segmentado de la web (.buscar-vistas). */
export function VistaOfertas({ vista = 'lista', onCambiar }) {
  const opcion = (valor, texto) => (
    <Pressable key={valor} onPress={() => { if (valor !== vista) onCambiar?.(valor); }}
      style={({ pressed }) => [e.vistaBoton, vista === valor && e.vistaBotonOn, pressed && vista !== valor && e.vistaBotonPulsado]}
      accessibilityRole="button" accessibilityState={{ selected: vista === valor }}>
      <Text style={[e.vistaTxt, vista === valor && e.vistaTxtOn]}>{texto}</Text>
    </Pressable>
  );
  return (
    <View style={e.vista} accessibilityLabel="Vista de las ofertas">
      {opcion('lista', 'Lista')}
      {opcion('mapa', 'Mapa')}
    </View>
  );
}

const e = StyleSheet.create({
  pulsado: { opacity: 0.7 },
  // .buscar-vistas: el mismo segmentado de «Fichas | Tabla».
  vista: { flexDirection: 'row', gap: 2, padding: 2, borderRadius: R.m, backgroundColor: C.ton },
  vistaBoton: { minHeight: 44, minWidth: 58, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  vistaBotonOn: { backgroundColor: C.s3 },
  vistaBotonPulsado: { backgroundColor: C.ton2 },
  vistaTxt: { fontFamily: F.media, fontSize: 13, lineHeight: 16, color: C.tx2 },
  vistaTxtOn: { fontFamily: F.semi, color: C.tx },
  // .mapa-permiso: la tarjeta de antes de cargar.
  permiso: { borderRadius: R.l, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s1, padding: 20, marginTop: 4, marginBottom: 16 },
  permisoIcono: { width: 40, height: 40, borderRadius: R.m, backgroundColor: C.ton, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  permisoTit: { fontFamily: F.negrita, fontSize: 20, lineHeight: 25, letterSpacing: -0.2, color: C.tx },
  permisoCuenta: { ...T.cuerpo, fontSize: 15.5, lineHeight: 22, color: C.tx, marginTop: 8 },
  permisoNota: { ...T.menor, fontSize: 14.5, lineHeight: 21, color: C.tx2, marginTop: 10 },
  cargar: { minHeight: 48, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  cargarOff: { opacity: 0.5 },
  cargarTxt: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.s0 },
  mas: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, alignSelf: 'flex-start' },
  masTxt: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.senal },
  masFlecha: { fontSize: 14, lineHeight: 18, color: C.senal },
  masCaja: { gap: 8 },
  masParrafo: { ...T.menor, fontSize: 13.5, lineHeight: 20, color: C.tx2 },
  masEnlaces: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4, marginTop: 2 },
  enlace: { fontFamily: F.media, fontSize: 13.5, lineHeight: 20, color: C.tx, textDecorationLine: 'underline', paddingVertical: 8 },
  // .mapa-mandos: buscador por zona y las tres pastillas.
  zona: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: R.m, backgroundColor: C.ton, marginTop: 4 },
  zonaCampo: { ...T.cuerpo, flex: 1, color: C.tx, paddingVertical: 10 },
  // .mapa-ubicacion: el botón redondo de «Usar mi ubicación», dentro del buscador.
  ubicacion: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: -6, backgroundColor: C.s3 },
  ubicacionOn: { backgroundColor: C.senal },
  estado: { ...T.menor, fontSize: 13.5, lineHeight: 19, color: C.tx2, marginTop: 8 },
  origen: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx2, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 12 },
  chip: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: R.p, backgroundColor: C.ton },
  chipSuelto: { alignSelf: 'flex-start', marginBottom: 8 },
  chipTxt: { fontFamily: F.media, fontSize: 13.5, lineHeight: 18, color: C.tx },
  chipFlecha: { fontSize: 13, lineHeight: 16, color: C.tx2 },
  // .mapa-marco: el mapa, con las esquinas redondas.
  marco: { height: 440, borderRadius: R.l, overflow: 'hidden', backgroundColor: C.s1 },
  lienzo: { flex: 1, backgroundColor: C.s1 },
  sinTeselas: { position: 'absolute', left: 12, right: 12, top: 12, borderRadius: R.m, backgroundColor: C.s2, padding: 14, gap: 2 },
  sinTeselasTxt: { ...T.menor, fontSize: 13.5, lineHeight: 19, color: C.tx },
  reintentar: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  reintentarTxt: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.senal },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 6, marginTop: 12 },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leyendaTxt: { fontFamily: F.regular, fontSize: 12.5, lineHeight: 17, color: C.tx2 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  puntoVarias: { width: 16, height: 16, borderRadius: 8, backgroundColor: C.s3, borderWidth: 1.5, borderColor: C.tx3, alignItems: 'center', justifyContent: 'center' },
  puntoVariasTxt: { fontFamily: F.negrita, fontSize: 9, lineHeight: 11, color: C.tx },
  // .mapa-lateral: la lista de ofertas situadas.
  resultadosTit: { fontFamily: F.negrita, fontSize: 19, lineHeight: 24, letterSpacing: -0.2, color: C.tx, marginTop: 20, marginBottom: 8 },
  fila: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bd },
  filaCab: { flexDirection: 'row', gap: 12 },
  filaImg: { width: 64, height: 64, borderRadius: R.s, marginBottom: 0 },
  filaTexto: { flex: 1, minWidth: 0, gap: 3 },
  filaTit: { fontFamily: F.negrita, fontSize: 15.5, lineHeight: 21, color: C.tx },
  filaLinea: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
  filaTipo: { fontFamily: F.regular, fontSize: 13, lineHeight: 18, color: C.tx2 },
  filaLugar: { flex: 1, minWidth: 0, fontFamily: F.regular, fontSize: 13, lineHeight: 18, color: C.tx2 },
  filaPrecision: { fontFamily: F.regular, fontSize: 12, lineHeight: 17, color: C.tx3 },
  filaPie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 10 },
  fuente: { fontFamily: F.regular, fontSize: 12.5, lineHeight: 17, color: C.tx2, textDecorationLine: 'underline' },
  verFicha: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.senal },
  vacio: { ...T.menor, color: C.tx2, marginTop: 8 },
  cuenta: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx3, marginTop: 14 },
  volver: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: 4, borderRadius: R.m, marginTop: 6 },
  volverPulsado: { backgroundColor: C.senalT },
  volverTxt: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.senal },
  pie: { gap: 8, marginTop: 8, marginBottom: 16 },
  pieTxt: { ...T.menor, fontSize: 12.5, lineHeight: 18, color: C.tx3 },
  // La hoja de «Qué ofertas ver».
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  hoja: { backgroundColor: C.s2, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: UI.margen, paddingBottom: 28 },
  hojaTit: { ...T.seccion, fontSize: 17, lineHeight: 23, color: C.tx, marginBottom: 8 },
  opcion: { minHeight: 52, justifyContent: 'center', paddingHorizontal: 12, borderRadius: R.m },
  opcionOn: { backgroundColor: C.senalT },
  opcionTxt: { fontFamily: F.regular, fontSize: 16, lineHeight: 22, color: C.tx },
  opcionTxtOn: { fontFamily: F.semi, color: C.senal },
});
