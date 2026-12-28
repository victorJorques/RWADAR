import React, { useEffect, useRef, useState } from 'react';
import { Modal, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, View, useIdioma } from './Idioma';

import { Icono } from './Navegacion';
import { BannerAcademy, Briefing, Categorias, Fondo, Herramientas, LoUltimo, VentanasInicio, Semana, Velo, useRutinaInicio } from './BloquesInicio';
import CalculadoraCoste from './CalculadoraCoste';
import RadarOfertas from './RadarOfertas';
import TarjetaOferta, { estadoOfertaPais } from './TarjetaOferta';
import { avisosCriticos } from './Ofertas';
import { usePais } from './Pais';
import { MercadoCotizacion, MercadoPantalla } from './MercadoBolsa';
import NoticiasSector from './NoticiasSector';
import AprendeInicio, { enlaceCorto } from './AprendeInicio';
import CalculadoraInicio, { ResultadoFlotante } from './CalculadoraInicio';
import Colabora from './Colabora';
import Colaboradoras from './Colaboradoras';
import RedesInicio from './RedesInicio';
import { useVistoEnPantalla } from './CampanaAvisos';
import { ofertasParaInicio } from '../lib/recien-anadidas';
import { cargarNoticias } from '../lib/noticias-sector-remota';
import { fechaLocal, textos as textosNoticia } from '../lib/noticias-sector';
import { textosInicio } from '../lib/inicio-contenido';
import { cifrasInicio } from '../lib/inicio-cifras';
import { C, F, R, T, UI, pulsado } from '../lib/tema';
import { tacto } from '../lib/tacto';
import { traducir } from '../lib/idioma';

const FOTO_PORTADA = require('../assets/inicio/portada-movil.webp');

export { enlaceCorto };

/* ---------------------------------------------------------------------
   Inicio (23/12/2026), el de la web y el prototipo navegable de Víctor
   ---------------------------------------------------------------------
   Desde el 25/12/2026, el orden de la versión 22 del prototipo: portada con
   foto, lo último en tu país, categorías, briefing, tu semana, el radar por
   anillos (RadarOfertas), las herramientas, el mercado, ofertas para ti,
   noticias, Academy y redes. Detrás, lo que ya estaba: «Calcula tus
   números», Aprende, colaborar y el pie legal.
   Las pantallas se abren encima de Inicio, como las fichas (un Modal a
   pantalla completa; el botón atrás de Android vuelve a Inicio). El país se
   elige en la cabecera; las novedades de RWAdar están en Perfil.
   --------------------------------------------------------------------- */

/* Una pantalla de Inicio («Mercado y noticias» o «Aprende»), encima de Inicio. */
function PantallaInicio({ visible, titulo, volver, onCerrar, children }) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onCerrar}
      statusBarTranslucent={false} navigationBarTranslucent={false}>
      <SafeAreaProvider style={e.pantalla}>
        <SafeAreaView style={e.pantalla} edges={['top', 'right', 'bottom', 'left']} accessibilityViewIsModal>
          <View style={e.pantallaCab}>
            <Pressable onPress={() => { tacto.eleccion(); onCerrar(); }} style={({ pressed }) => [e.volver, pressed && pulsado('icono')]}
              hitSlop={6} accessibilityRole="button" noTraducir accessibilityLabel={volver}>
              <View style={{ transform: [{ rotate: '180deg' }] }}><Icono nombre="flecha" color={C.tx} tamano={20} /></View>
            </Pressable>
            <Text noTraducir style={e.pantallaTit} accessibilityRole="header" numberOfLines={1}>{titulo}</Text>
          </View>
          {children}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

/* El primer titular del día. «Novedades de hoy» solo si alguno lleva fecha de hoy. */
function useTitulares() {
  const [estado, setEstado] = useState({ primera: null, deHoy: false });
  useEffect(() => {
    let vivo = true;
    Promise.resolve().then(() => cargarNoticias()).then((d) => {
      if (vivo && d?.noticias?.length) setEstado({ primera: d.noticias[0], deHoy: d.noticias.some((n) => n.fecha === fechaLocal(new Date())) });
    }, () => {});
    return () => { vivo = false; };
  }, []);
  return estado;
}

export default function Inicio({
  refrescando, onActualizar, onDestino, onExplicar, fuera = [], cambios = [], renderCambio,
  plataformas = [], ofertas = [], fechaCatalogo = null, onAbrirPlataforma, onAbrirOferta, onAbrirEnlace,
  onCambiosVistos, irCalculadora = 0, onCalculadoraVista, onPantalla, cubierta = false,
  guardadas = [], onGuardar, comparadas = [], onComparar,
}) {
  const idioma = useIdioma();
  const [mostrarSeleccion, cambiarSeleccion] = useState(false);
  const t = textosInicio(idioma);
  const b = t.bloques;
  const pais = usePais();
  const titulares = useTitulares();
  const rutina = useRutinaInicio();
  const titular = titulares.primera ? textosNoticia(titulares.primera, idioma).titulo : '';
  const rotuloNoticias = titulares.deHoy ? 'Novedades de hoy' : 'Noticias que importan';
  const cifras = cifrasInicio({ ofertas, plataformas, descartadas: fuera, fechaCatalogo,
    orden: Object.keys(t.seleccion.letraPequena) });
  // El estado en tu país: lo mismo que dicen las tarjetas (pais.version repinta al cambiarlo).
  const disponibles = cifras.vigente
    ? ofertas.filter((o) => o.coleccion === 'principales' && estadoOfertaPais(o) === 'disponible').length : 0;
  const elegidas = cifras.vigente ? ofertasParaInicio(ofertas, (o) => estadoOfertaPais(o),
    { max: 4, bloqueada: (o) => avisosCriticos(o)[0]?.tono === 'stop' }) : [];
  const hayDisponibles = elegidas.some((o) => estadoOfertaPais(o) === 'disponible');
  // La pantalla abierta encima de Inicio: 'mercado' (con las noticias) o 'aprende'.
  const [seccion, setSeccion] = useState(null);
  const [noticiaId, setNoticiaId] = useState(null);
  const [irALegal, setIrALegal] = useState(false);
  const abrir = (cual, extra = {}) => { setNoticiaId(extra.noticia || null); setIrALegal(!!extra.legal); setSeccion(cual); };
  const cerrar = () => setSeccion(null);
  // Desde una pantalla a otra parte de la app: primero se cierra la pantalla.
  const ir = (destino, url) => { setSeccion(null); onDestino?.(destino, url); };
  // App sabe qué pantalla hay encima de Inicio (la ventana de novedades
  // espera a que se cierre). Al salir de Inicio, ya no hay ninguna.
  const avisarPantalla = useRef(onPantalla);
  avisarPantalla.current = onPantalla;
  useEffect(() => { avisarPantalla.current?.(seccion); }, [seccion]);
  useEffect(() => () => { avisarPantalla.current?.(null); }, []);
  // «Cambios en lo que sigues»: vistos al estar 1,5 s en pantalla (la insignia
  // de la pestaña Inicio solo cuenta los no vistos). Sin pantalla encima: ni
  // una sección de Inicio ni nada que App ponga delante (cubierta: la lista de
  // la campana, una ficha, la ventana de novedades… o la app en segundo plano).
  const refCambios = useVistoEnPantalla({ activo: cambios.length > 0 && !seccion && !cubierta,
    clave: cambios.map((c) => String(c.id)).join(','), onVisto: onCambiosVistos });

  // Los tres pasos del briefing y las herramientas: cada una abre su sitio.
  const ultimoY = useRef(0);
  const verUltimo = () => lista.current?.scrollTo?.({ y: Math.max(0, ultimoY.current - 8), animated: true });
  const paso = (n) => { rutina.hacer(n); if (n === 1) verUltimo(); else onDestino(n === 2 ? 'guardados' : 'academy'); };
  const herramienta = (id) => { if (id === 'calculadora') abrir('coste'); else if (id === 'noticias') abrir('mercado'); else onDestino(id === 'comparador' ? 'ofertas' : id); };

  // «Calcula tus números»: Inicio sube hasta el resultado al escribir y, en
  // «Afinar», lo enseña arriba en pequeño (que el teclado no lo tape).
  const lista = useRef(null);
  const calculadoraY = useRef(0);
  const [calculoFlotante, setCalculoFlotante] = useState(null);
  const subir = (y) => lista.current?.scrollTo?.({ y: Math.max(0, calculadoraY.current + y), animated: true });
  // «Calcula con tus números →» del explicador trae hasta la calculadora (una vez).
  useEffect(() => {
    if (!irCalculadora) return undefined;
    const reloj = setTimeout(() => { subir(-8); onCalculadoraVista?.(); }, 350);
    return () => clearTimeout(reloj);
  }, [irCalculadora]); // eslint-disable-line react-hooks/exhaustive-deps

  const cifra = (valor, rotulo, donde = '') => (
    <View style={e.cifra} accessible noTraducir accessibilityLabel={`${valor} ${traducir(rotulo)}${donde ? ' ' + traducir(donde) : ''}`}>
      <Text noTraducir style={e.cifraValor}>{valor}</Text>
      <Text style={e.cifraRotulo}><Text>{rotulo}</Text>{donde ? <Text>{' '}{donde}</Text> : null}</Text>
    </View>
  );

  return (
    <>
    <ScrollView
      ref={lista} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets
      contentContainerStyle={e.cuerpo}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={onActualizar} tintColor={C.senal} />}
    >
      {/* La portada: la foto, qué es esto y las cifras del catálogo. */}
      <View style={e.portada}>
        <Fondo foto={FOTO_PORTADA} />
        <Velo id="veloPortada" alto="92%" />
        <View style={e.chapa}><View style={e.chapaPunto} /><Text style={e.chapaTxt}><Text>{pais.nombre}</Text>{disponibles ? <Text noTraducir>{` · ${disponibles} ${traducir('para ti')}`}</Text> : null}</Text></View>
        <Text style={e.titularPortada} accessibilityRole="header">
          <Text>Lo último,</Text>{'\n'}<Text style={e.verde}>en tu radar.</Text>
        </Text>
        <Text style={e.subPortada}>
          <Text>{disponibles ? 'Activos reales tokenizados que puedes contratar desde' : 'Activos reales tokenizados y su disponibilidad en'}</Text> <Text>{pais.nombre}</Text><Text>, con su coste, sus riesgos y su fuente. En 90 segundos.</Text>
        </Text>
        <Pressable onPress={() => { tacto.eleccion(); verUltimo(); }} style={({ pressed }) => [e.b1, pressed && pulsado('b1')]} accessibilityRole="button" accessibilityLabel="Ver lo último">
          <Text style={e.b1Txt}><Text>Ver lo último</Text><Text noTraducir>{'  ↓'}</Text></Text>
        </Pressable>
        <Pressable onPress={() => { tacto.abrir(); onDestino('ofertas'); }} style={({ pressed }) => [e.b2, pressed && pulsado('b2')]} accessibilityRole="button">
          <Text style={e.b2Txt}>Explorar ofertas</Text>
        </Pressable>
        <View style={e.cifras}>
          {cifras.vigente ? <>
            {cifra(String(cifras.ofertas), 'ofertas en el radar')}
            {cifra(String(cifras.plataformas), 'plataformas revisadas')}
          </> : cifra(traducir('Revisión pendiente'), 'Sin cifras hasta renovarla')}
        </View>
        <Text style={e.avisoPortada}>Invertir tiene riesgos. RWAdar no asesora, no vende ni custodia tu dinero.</Text>
      </View>
      <Text style={e.gratis}><Text style={e.gratisF}>Gratuito.</Text> <Text>Hoy no cobramos nada: ni a ti ni a las plataformas por aparecer mejor.</Text></Text>

      <View onLayout={(ev) => { ultimoY.current = ev.nativeEvent.layout.y; }}>
        <LoUltimo ofertas={ofertas} plataformas={plataformas} pais={pais} vigente={cifras.vigente} titular={titular} deHoy={titulares.deHoy}
          onNoticia={() => abrir('mercado', { noticia: titulares.primera?.id || null })} onAbrirOferta={onAbrirOferta} onPlataformas={() => onDestino('plataformas')}
          alDia={rutina.alDia} onAlDia={rutina.alternarAlDia} />
      </View>
      <Categorias ofertas={ofertas} vigente={cifras.vigente} onCategoria={(cat) => onDestino('ofertas', cat)} />
      <Briefing pasos={rutina.pasos} onPaso={paso} />
      <Semana semana={rutina.semana} dias={rutina.dias} hoy={rutina.hoy} />

      {ofertas.length ? <RadarOfertas ofertas={ofertas} fecha={cifras.vigente ? cifras.revisado : ''} sinCifras={!cifras.vigente} onAbrirOferta={onAbrirOferta} /> : null}

      {/* Cambios en lo que sigues: solo si los hay. Los avisos de la cuenta
          están en la campana de la cabecera (21/11/2026). */}
      {cambios.length ? (
        <View style={e.seccion} ref={refCambios} collapsable={false}>
          <Text style={e.seccionTit}>Cambios en lo que sigues</Text>
          {cambios.map((c) => <View key={String(c.id)}>{renderCambio(c)}</View>)}
        </View>
      ) : null}

      <Herramientas onAbrir={herramienta} />

      {/* El mercado: la cotización; el gráfico entero, en su pantalla. */}
      <View style={e.bloque}>
        <Text style={e.bloqueTit} accessibilityRole="header">Mercado de activos tokenizados</Text>
        <MercadoCotizacion onAbrir={() => abrir('mercado')} onAbrirEnlace={onAbrirEnlace} />
        <Pressable onPress={() => { tacto.abrir(); abrir('mercado'); }} style={({ pressed }) => [e.ver, pressed && pulsado('b3')]}
          accessibilityRole="button" noTraducir accessibilityLabel={b.mercado.ver}>
          <Text noTraducir style={e.verTxt}>{b.mercado.ver}{' →'}</Text>
        </Pressable>
      </View>

      {cifras.vigente ? <VentanasInicio ofertas={ofertas} idioma={idioma} onAbrirOferta={onAbrirOferta} /> : null}
      {/* Cuatro ofertas de tu país, primero lo que sí se puede contratar. */}
      {elegidas.length ? (
        <View style={e.bloque} testID="inicio-ofertas">
          <Text style={e.bloqueTit} accessibilityRole="header">
            <Text>{hayDisponibles ? 'Para ti en' : 'Ofertas para residentes en'}</Text> <Text>{pais.nombre}</Text>
          </Text>
          {mostrarSeleccion ? <Text style={e.bloqueSub}>{hayDisponibles ? 'Lo que sí puedes contratar desde tu país, primero.'
            : 'Aún no hay ninguna confirmada para tu país: cada tarjeta dice su estado real.'}</Text> : null}
          <Pressable onPress={() => { tacto.abrir(); onDestino('ofertas'); }} style={({ pressed }) => [e.ver, pressed && pulsado('b3')]} accessibilityRole="button"
            accessibilityLabel="Ver todas las ofertas">
            <Text style={e.verTxt}><Text>Ver todas las ofertas</Text><Text noTraducir>{' →'}</Text></Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{expanded:mostrarSeleccion}} onPress={() => cambiarSeleccion(v => !v)} style={{minHeight:44,justifyContent:'center'}}>
            <Text noTraducir style={e.verTxt}>{idioma === 'en' ? (mostrarSeleccion ? 'Hide my selection ↑' : 'View my selection ↓') : (mostrarSeleccion ? 'Ocultar mi selección ↑' : 'Ver mi selección ↓')}</Text>
          </Pressable>
          {mostrarSeleccion && elegidas.map((o) => (
            <TarjetaOferta key={o.slug} oferta={o} onAbrir={onAbrirOferta} guardada={guardadas.includes(o.slug)} onGuardar={onGuardar}
              comparada={comparadas.includes(o.slug)} onComparar={onComparar} />
          ))}
        </View>
      ) : null}

      {/* Noticias: las cuatro primeras, con su foto. */}
      <View style={e.bloque}>
        <View style={e.bloqueCab}>
          <Text style={[e.bloqueTit, e.titCorto]} accessibilityRole="header">{rotuloNoticias}</Text>
          <Pressable onPress={() => { tacto.abrir(); abrir('mercado'); }} style={({ pressed }) => [e.verCab, pressed && pulsado('b3')]} accessibilityRole="button"
            accessibilityLabel="Todas las noticias">
            <Text style={e.verTxt}><Text>Todas las noticias</Text><Text noTraducir>{' →'}</Text></Text>
          </Pressable>
        </View>
        <NoticiasSector modo="compacta" onAbrirEnlace={onAbrirEnlace}
          onAbrir={(noticia) => abrir('mercado', { noticia: noticia?.id || null })} />
      </View>

      <BannerAcademy onAbrir={() => onDestino('academy')} />

      {/* «Sigue el radar cada día» (23/12/2026): Instagram, X y LinkedIn, tras las ofertas, como en la web (#iniRedes). */}
      <RedesInicio onAbrirEnlace={onAbrirEnlace} />

      {/* Calcula tus números: que cada cual ponga sus números. */}
      <View style={e.bloque} onLayout={(ev) => { calculadoraY.current = ev.nativeEvent.layout.y; }}>
        <CalculadoraInicio ofertas={ofertas} catalogoVigente={cifras.vigente} onAbrirOferta={onAbrirOferta}
          onDesplazar={(y) => subir(32 + y)} onFlotante={setCalculoFlotante} />
      </View>

      {/* Aprende: una sola tarjeta. */}
      <View style={e.bloque}>
        <Text noTraducir style={e.bloqueTit} accessibilityRole="header">{b.aprende.titulo}</Text>
        <Pressable onPress={() => { tacto.abrir(); abrir('aprende'); }} style={({ pressed }) => [e.aprende, pressed && e.aprendePulsada]}
          accessibilityRole="button" noTraducir accessibilityLabel={`${b.aprende.tarjeta}. ${b.aprende.sub}`}>
          <View style={e.pasos} accessible={false}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <View key={i} style={[e.paso, i === 1 && e.pasoOn]}>
                <Text noTraducir style={[e.pasoTxt, i === 1 && e.pasoTxtOn]}>{`0${i}`}</Text>
              </View>
            ))}
          </View>
          <Text noTraducir style={e.aprendeTit}>{b.aprende.tarjeta}</Text>
          <Text noTraducir style={e.aprendeSub}>{b.aprende.sub}</Text>
          <Text noTraducir style={e.verTxt}>{b.aprende.empezar}{' →'}</Text>
        </Pressable>
      </View>

      {/* ¿Quieres colaborar con nosotros? (12/11/2026): el mismo bloque que al final de Perfil. */}
      <Colabora />

      {/* Pie: una línea legal y la nota completa (en «Aprende»). */}
      <View style={e.pie}>
        <Text noTraducir style={e.pieTxt}>{b.pie}</Text>
        <Pressable onPress={() => { tacto.eleccion(); abrir('aprende', { legal: true }); }} style={({ pressed }) => [e.ver, pressed && pulsado('b3')]}
          accessibilityRole="link" noTraducir accessibilityLabel={b.notaLegal}>
          <Text noTraducir style={e.verTxtPie}>{b.notaLegal}{' →'}</Text>
        </Pressable>
      </View>

      {/* Empresas colaboradoras (01/12/2026): la franja pequeña del final, como en la web. */}
      <Colaboradoras onAbrirEnlace={onAbrirEnlace} />
    </ScrollView>
    <ResultadoFlotante estado={calculoFlotante} />

    <PantallaInicio visible={seccion === 'mercado'} titulo={b.mercado.titulo} volver={b.volver} onCerrar={cerrar}>
      <ScrollView contentContainerStyle={e.pantallaCuerpo}>
        <MercadoPantalla onAbrirEnlace={onAbrirEnlace}>
          <NoticiasSector modo="lista" abrirId={noticiaId} onAbrirEnlace={onAbrirEnlace} />
        </MercadoPantalla>
      </ScrollView>
    </PantallaInicio>
    <PantallaInicio visible={seccion === 'coste'} titulo={traducir('Lo que te cuesta, en euros')} volver={b.volver} onCerrar={cerrar}>
      <ScrollView contentContainerStyle={e.pantallaCuerpo}>
        <CalculadoraCoste ofertas={ofertas} vigente={cifras.vigente} onAbrirOferta={(o) => { cerrar(); onAbrirOferta?.(o); }} />
      </ScrollView>
    </PantallaInicio>
    <PantallaInicio visible={seccion === 'aprende'} titulo={b.aprende.titulo} volver={b.volver} onCerrar={cerrar}>
      <AprendeInicio onDestino={ir} onExplicar={() => { setSeccion(null); onExplicar?.(); }} onAbrirEnlace={onAbrirEnlace}
        onMercado={() => abrir('mercado')} fuera={fuera} plataformas={plataformas} ofertas={ofertas} fechaCatalogo={fechaCatalogo}
        irALegal={irALegal} />
    </PantallaInicio>
    </>
  );
}

const e = StyleSheet.create({
  cuerpo: { paddingHorizontal: UI.margen, paddingTop: 8, paddingBottom: 40 },

  /* Botones en píldora (versión 22). */
  b1: { minHeight: 50, borderRadius: R.p, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, marginTop: 14 },
  b1Txt: { fontFamily: F.negrita, fontSize: 16, lineHeight: 21, color: C.enSenal, textAlign: 'center' },
  b2: { minHeight: 50, borderRadius: R.p, borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', backgroundColor: 'rgba(20,19,17,0.72)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, marginTop: 9 },
  b2Txt: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.tx, textAlign: 'center' },

  /* La portada */
  portada: { minHeight: 520, marginTop: 4, padding: 18, justifyContent: 'flex-end', borderRadius: 30, overflow: 'hidden', borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1 },
  chapa: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8, paddingHorizontal: 13, paddingVertical: 7, borderRadius: R.p, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(11,10,10,0.72)' },
  chapaPunto: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.senal },
  chapaTxt: { fontFamily: F.negrita, fontSize: 12, lineHeight: 16, letterSpacing: 0.7, textTransform: 'uppercase', color: C.tx },
  titularPortada: { fontFamily: F.extra, fontSize: 38, lineHeight: 41, letterSpacing: -1.5, color: C.tx, marginTop: 12 },
  verde: { color: C.senal },
  subPortada: { ...T.menor, fontSize: 15.5, lineHeight: 22, color: C.tx, marginTop: 9 },
  cifras: { flexDirection: 'row', gap: 8, marginTop: 14 },
  cifra: { flex: 1, minWidth: 0, paddingHorizontal: 13, paddingVertical: 11, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.17)', backgroundColor: 'rgba(17,17,15,0.72)' },
  cifraRotulo: { ...T.menor, fontSize: 12.5, lineHeight: 17, color: C.tx2 },
  cifraValor: { fontFamily: F.extra, fontSize: 20, lineHeight: 25, letterSpacing: -0.5, color: C.tx },
  avisoPortada: { ...T.menor, fontSize: 12.5, lineHeight: 18, color: C.tx2, marginTop: 11 },
  gratis: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx2, textAlign: 'center', marginTop: 12 },
  gratisF: { fontFamily: F.negrita, color: C.senal },

  /* Bloques: el mismo título y el mismo espacio en todos. */
  bloque: { marginTop: 32 },
  bloqueCab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  verCab: { minHeight: UI.tactil, justifyContent: 'center', paddingHorizontal: 4 },
  titCorto: { flexShrink: 1, fontSize: 20, lineHeight: 25 },
  bloqueTit: { fontFamily: F.negrita, fontSize: 24, lineHeight: 29, letterSpacing: -0.4, color: C.tx },
  bloqueSub: { ...T.menor, fontSize: 16, lineHeight: 23, color: C.tx2, marginTop: 4 },
  ver: { minHeight: UI.tactil, justifyContent: 'center', alignSelf: 'flex-start', marginLeft: -8, marginTop: 4, paddingHorizontal: 8, borderRadius: R.m },
  verTxt: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.senal, marginTop: 4 },
  verTxtPie: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.senal },
  aprende: { marginTop: 16, padding: 18, borderRadius: R.l, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s1, gap: 8 },
  aprendePulsada: { backgroundColor: C.s2 },
  pasos: { flexDirection: 'row', gap: 6 },
  paso: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: C.bd, alignItems: 'center', justifyContent: 'center' },
  pasoOn: { backgroundColor: C.senal, borderColor: C.senal },
  pasoTxt: { ...T.instrumento, fontSize: 11, lineHeight: 14, color: C.tx3 },
  pasoTxtOn: { color: C.enSenal },
  aprendeTit: { fontFamily: F.negrita, fontSize: 20, lineHeight: 25, letterSpacing: -0.3, color: C.tx },
  aprendeSub: { ...T.menor, fontSize: 16, lineHeight: 23, color: C.tx2 },
  pie: { marginTop: 36, paddingTop: 20, borderTopWidth: 1, borderTopColor: C.bd },
  pieTxt: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx3 },
  seccion: { marginTop: 26 },
  seccionTit: { ...T.seccion, color: C.tx, marginBottom: 10 },

  /* Pantallas de Inicio */
  pantalla: { flex: 1, backgroundColor: C.noche },
  pantallaCab: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.bd },
  volver: { width: 44, height: 44, borderRadius: R.p, alignItems: 'center', justifyContent: 'center' },
  pantallaTit: { ...T.seccion, color: C.tx, flex: 1 },
  pantallaCuerpo: { paddingHorizontal: UI.margen, paddingTop: 8, paddingBottom: 48 },
});
