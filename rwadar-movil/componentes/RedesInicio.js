import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Pressable, Text, View } from './Idioma';
import { C, F, R, T } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   «Sigue el radar cada día» (23/12/2026): la misma franja que la web
   (#iniRedes), como en el prototipo de la interfaz: título, una frase y un
   botón redondo por red. Solo las redes que existen: X y LinkedIn. Una red
   nueva se añade aquí y en `rwadar-cabecera.js` de la web.
   --------------------------------------------------------------------- */
export const REDES = Object.freeze({
  x: 'https://x.com/RWAdarES',
  linkedin: 'https://www.linkedin.com/company/rwadar/',
});

const PATH_X = 'M4 3h3.2l4.3 5.8L16.7 3H20l-6.9 8.2L20.5 21h-3.2l-4.7-6.3L7 21H3.7l7.4-8.8z';
const PATH_LI = 'M8 10.5V17M8 7.4v.1M11.5 17v-3.6c0-1.5 1-2.6 2.4-2.6s2.4 1.1 2.4 2.6V17';

const LogoX = () => <Svg width={19} height={19} viewBox="0 0 24 24" accessible={false}><Path fill={C.tx} d={PATH_X} /></Svg>;
const LogoLinkedIn = () => (
  <Svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={C.tx} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
    <Rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
    <Path d={PATH_LI} />
  </Svg>
);

/* Los botones solos: también en el pie de Inicio. */
export function BotonesRedes({ onAbrirEnlace, estilo }) {
  const abrir = (url) => { tacto.abrir(); onAbrirEnlace?.(url); };
  return (
    <View style={[e.lista, estilo]}>
      <Pressable testID="redes-x" onPress={() => abrir(REDES.x)} style={({ pressed }) => [e.red, pressed && e.redPulsada]}
        accessibilityRole="link" accessibilityLabel="RWAdar en X"><LogoX /></Pressable>
      <Pressable testID="redes-linkedin" onPress={() => abrir(REDES.linkedin)} style={({ pressed }) => [e.red, pressed && e.redPulsada]}
        accessibilityRole="link" accessibilityLabel="RWAdar en LinkedIn"><LogoLinkedIn /></Pressable>
    </View>
  );
}

export default function RedesInicio({ onAbrirEnlace }) {
  return (
    <View style={e.caja} testID="redes-inicio">
      <Text style={e.titulo} accessibilityRole="header">Sigue el radar cada día</Text>
      <Text style={e.texto}>Novedades, nuevas ofertas y avisos de disponibilidad en tu país, también en redes.</Text>
      <BotonesRedes onAbrirEnlace={onAbrirEnlace} />
    </View>
  );
}

const e = StyleSheet.create({
  caja: { marginTop: 20, padding: 16, borderRadius: R.l, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s1 },
  titulo: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, letterSpacing: -0.2, color: C.tx },
  texto: { ...T.menor, fontSize: 14, lineHeight: 20, color: C.tx2, marginTop: 4 },
  lista: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  red: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s2, alignItems: 'center', justifyContent: 'center' },
  redPulsada: { opacity: 0.7 },
});
