import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Modal, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, Text, View } from './Idioma';
import { IconoNovedad } from './NovedadesRwadar';
import { C, F, R, pulsado } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Historia a pantalla completa (06/12/2026)
   ---------------------------------------------------------------------
   Víctor: «que se anuncie bien en grande en RWAdar, las novedades de RWAdar
   en 60/90 segundos». Un reproductor como las historias de las redes: una
   pantalla por diapositiva, con sus barras arriba, que pasa sola según los
   segundos de cada una (lib/experiencia.js los calcula por lo que hay que
   leer). Toca a la derecha para pasar y a la izquierda para volver; mantén
   el dedo para pararla; la × la cierra. Con «Reducir movimiento» del móvil
   no pasa sola. Lo usan «Novedades de RWAdar» y «Tu año en RWAdar».

   diapositivas: [{ id, tipo: 'portada'|'novedad'|'cifra'|'personal'|'cierre',
   icono?, titulo, texto, paso?, cifra?, segundos }]. La última lleva los
   botones (acciones: [{ etiqueta, onPress, principal }]).
   --------------------------------------------------------------------- */

const PASO_MS = 100;

export default function Historia({ visible, diapositivas = [], etiqueta = '', acciones = [], onCerrar, lengua = 'es', testID = 'historia' }) {
  const [indice, setIndice] = useState(0);
  const [transcurrido, setTranscurrido] = useState(0);
  const [pausada, setPausada] = useState(false);
  const [sinMovimiento, setSinMovimiento] = useState(false);
  const total = diapositivas.length;
  const actual = diapositivas[Math.min(indice, Math.max(0, total - 1))];
  const ultima = indice >= total - 1;
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;

  useEffect(() => {
    if (!visible) return undefined;
    setIndice(0); setTranscurrido(0); setPausada(false);
    let vivo = true;
    Promise.resolve(AccessibilityInfo?.isReduceMotionEnabled?.()).then((v) => { if (vivo) setSinMovimiento(v === true); }).catch(() => {});
    return () => { vivo = false; };
  }, [visible]);

  // El reloj: avanza mientras se ve, no está parada y no es la última.
  useEffect(() => {
    if (!visible || pausada || sinMovimiento || !actual || ultima) return undefined;
    const reloj = setInterval(() => setTranscurrido((t) => t + PASO_MS), PASO_MS);
    return () => clearInterval(reloj);
  }, [visible, pausada, sinMovimiento, indice, ultima, Boolean(actual)]); // eslint-disable-line react-hooks/exhaustive-deps

  const duracion = Math.max(3, Number(actual?.segundos) || 6) * 1000;
  useEffect(() => {
    if (transcurrido >= duracion && !ultima) { setIndice((i) => Math.min(i + 1, total - 1)); setTranscurrido(0); }
  }, [transcurrido, duracion, ultima, total]);

  const ir = (paso) => {
    tacto.eleccion();
    setTranscurrido(0);
    setIndice((i) => Math.max(0, Math.min(total - 1, i + paso)));
  };
  if (!visible || !actual) return null;
  const progreso = (i) => (i < indice ? 1 : i > indice ? 0 : ultima ? 1 : Math.min(1, transcurrido / duracion));
  const grande = actual.tipo === 'cifra' || actual.tipo === 'personal';

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={() => cerrar.current?.()}
      statusBarTranslucent={false} navigationBarTranslucent={false}>
      <SafeAreaProvider style={s.pantalla}>
        <SafeAreaView style={s.pantalla} edges={['top', 'right', 'bottom', 'left']} accessibilityViewIsModal testID={testID}>
          <View style={s.brillo} pointerEvents="none" />
          <View style={s.barras} accessible accessibilityLabel={`${indice + 1} / ${total}`} testID={`${testID}Barras`}>
            {diapositivas.map((d, i) => (
              <View key={d.id || i} style={s.barra}><View style={[s.barraLlena, { width: `${Math.round(progreso(i) * 100)}%` }]} /></View>
            ))}
          </View>
          <View style={s.cab}>
            <Text noTraducir style={s.etiqueta} numberOfLines={1}>{etiqueta}</Text>
            <Pressable testID={`${testID}Pausa`} onPress={() => setPausada((p) => !p)} hitSlop={8}
              accessibilityRole="button" accessibilityLabel={pausada ? 'Reanudar' : 'Pausar'}
              style={({ pressed }) => [s.icono, pressed && pulsado('icono')]}>
              <Text noTraducir style={s.iconoTxt}>{pausada || sinMovimiento ? '▶' : 'II'}</Text>
            </Pressable>
            <Pressable testID={`${testID}Cerrar`} onPress={() => { tacto.eleccion(); cerrar.current?.(); }} hitSlop={8}
              accessibilityRole="button" accessibilityLabel="Cerrar"
              style={({ pressed }) => [s.icono, pressed && pulsado('icono')]}>
              <Text noTraducir style={[s.iconoTxt, { fontSize: 22 }]}>×</Text>
            </Pressable>
          </View>

          <View style={s.cuerpo}>
            {/* Las dos mitades: atrás y adelante. Mantener el dedo la para. */}
            <View style={s.zonas}>
              <Pressable testID={`${testID}Atras`} style={s.zonaAtras} onPress={() => ir(-1)}
                onLongPress={() => setPausada(true)} onPressOut={() => setPausada(false)} delayLongPress={250}
                accessibilityRole="button" accessibilityLabel="Anterior" />
              <Pressable testID={`${testID}Adelante`} style={s.zonaAdelante} onPress={() => (ultima ? null : ir(1))}
                onLongPress={() => setPausada(true)} onPressOut={() => setPausada(false)} delayLongPress={250}
                accessibilityRole="button" accessibilityLabel="Siguiente" />
            </View>
            <View style={s.contenido} pointerEvents="box-none" testID={`${testID}Diapositiva-${actual.id}`}>
              {grande ? (
                <Text noTraducir idiomaOriginal={lengua} style={s.cifra} adjustsFontSizeToFit numberOfLines={1}>{actual.cifra}</Text>
              ) : (
                <View style={s.icoGrande}><IconoNovedad nombre={actual.icono || (actual.tipo === 'cierre' ? 'resumen' : 'reproducir')} color={C.enSenal} tamano={44} /></View>
              )}
              <Text noTraducir idiomaOriginal={lengua} style={[s.titulo, grande && s.tituloCifra]} accessibilityRole="header">{actual.titulo}</Text>
              {actual.texto ? <Text noTraducir idiomaOriginal={lengua} style={s.texto}>{actual.texto}</Text> : null}
              {actual.paso ? (
                <View style={s.paso}><Text noTraducir idiomaOriginal={lengua} style={s.pasoTxt}>{actual.paso}</Text></View>
              ) : null}
            </View>
          </View>

          <View style={s.pie}>
            {ultima ? acciones.map((a) => (
              <Pressable key={a.etiqueta} testID={a.testID} onPress={() => { tacto.abrir(); a.onPress?.(); }}
                accessibilityRole="button" accessibilityLabel={a.etiqueta}
                style={({ pressed, focused }) => [s.boton, a.principal ? s.botonVerde : s.botonTonal, focused && s.foco, pressed && pulsado(a.principal ? 'b1' : 'b2')]}>
                <Text style={a.principal ? s.botonVerdeTxt : s.botonTonalTxt}>{a.etiqueta}</Text>
              </Pressable>
            )) : (
              <Text style={s.ayuda}>Toca a la derecha para pasar · mantén para parar</Text>
            )}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const s = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: C.noche },
  brillo: { position: 'absolute', width: 520, height: 520, borderRadius: 260, top: -260, right: -200, backgroundColor: C.senal10 },
  barras: { flexDirection: 'row', gap: 4, paddingHorizontal: 12, paddingTop: 10 },
  barra: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.22)', overflow: 'hidden' },
  barraLlena: { height: 3, backgroundColor: C.tx },
  cab: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8, gap: 4 },
  etiqueta: { flex: 1, fontFamily: F.semi, fontSize: 14, lineHeight: 18, color: C.tx2 },
  icono: { width: 44, height: 44, borderRadius: R.p, alignItems: 'center', justifyContent: 'center' },
  iconoTxt: { fontFamily: F.negrita, fontSize: 16, color: C.tx },
  cuerpo: { flex: 1 },
  zonas: { ...StyleSheet.absoluteFillObject, flexDirection: 'row' },
  zonaAtras: { flex: 1 },
  zonaAdelante: { flex: 2 },
  contenido: { flex: 1, justifyContent: 'center', paddingHorizontal: 28, maxWidth: 640, width: '100%', alignSelf: 'center' },
  icoGrande: { width: 84, height: 84, borderRadius: 24, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  cifra: { fontFamily: F.negrita, fontSize: 88, lineHeight: 96, letterSpacing: -2, color: C.senal },
  titulo: { fontFamily: F.negrita, fontSize: 32, lineHeight: 38, letterSpacing: -0.6, color: C.tx },
  tituloCifra: { fontSize: 26, lineHeight: 32, marginTop: 4 },
  texto: { fontFamily: F.regular, fontSize: 19, lineHeight: 28, color: C.tx2, marginTop: 16 },
  paso: { alignSelf: 'flex-start', marginTop: 22, paddingVertical: 10, paddingHorizontal: 14, borderRadius: R.m, backgroundColor: C.ton2 },
  pasoTxt: { fontFamily: F.semi, fontSize: 16, lineHeight: 22, color: C.tx },
  pie: { paddingHorizontal: 20, paddingBottom: 18, paddingTop: 8, gap: 10, minHeight: 64, justifyContent: 'center' },
  ayuda: { fontFamily: F.media, fontSize: 13, lineHeight: 18, color: C.tx3, textAlign: 'center' },
  boton: { minHeight: 52, borderRadius: R.m, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  botonVerde: { backgroundColor: C.senal },
  botonVerdeTxt: { fontFamily: F.semi, fontSize: 17, lineHeight: 22, color: C.enSenal },
  botonTonal: { backgroundColor: C.ton2 },
  botonTonalTxt: { fontFamily: F.semi, fontSize: 17, lineHeight: 22, color: C.tx },
  foco: { borderWidth: 2, borderColor: C.tx },
});
