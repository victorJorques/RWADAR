import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { Pressable, Text, View } from './Idioma';
import { C, F, T } from '../lib/tema';

/* ---------------------------------------------------------------------
   Empresas colaboradoras (01/12/2026, encargo de Víctor: «al final de cada
   pestaña… empresas colaboradoras y el logo, en pequeñito»). Como la franja
   del pie de la web (#colaboradoras): nos facilitan su documentación
   oficial y no pagan a RWAdar. «Qué significa» abre Transparencia
   comercial (#colaboradoras).
   --------------------------------------------------------------------- */
export const COLABORADORAS = Object.freeze([
  // El logo se sirve desde la web (como las fotos de las noticias); sin conexión queda el nombre.
  { nombre: 'Hausera', logo: { uri: 'https://rwadar.pages.dev/assets/hausera-logo-20261228.png' }, ancho: 475, alto: 138,
    web: 'https://hausera.io/?utm_source=rwadar&utm_medium=referral&utm_campaign=colaboradoras' },
]);
export const URL_COLABORADORAS = 'https://rwadar.pages.dev/transparencia-comercial#colaboradoras';

export default function Colaboradoras({ onAbrirEnlace }) {
  return (
    <View style={e.caja} accessibilityRole="summary">
      <Text style={e.tit} accessibilityRole="header">Empresas colaboradoras</Text>
      <View style={e.logos}>
        {COLABORADORAS.map((c) => (
          <Pressable key={c.nombre} onPress={() => onAbrirEnlace?.(c.web)} hitSlop={8}
            style={({ pressed }) => [e.logo, pressed && { opacity: 0.7 }]}
            accessibilityRole="link" accessibilityLabel={`${c.nombre} (abre su web)`}>
            <Image source={c.logo} style={{ height: 28, width: Math.round(28 * c.ancho / c.alto) }} resizeMode="contain"
              accessibilityIgnoresInvertColors alt={c.nombre} />
          </Pressable>
        ))}
      </View>
      <Text style={e.nota}>
        Nos facilitan su documentación oficial para explicarla con su fuente. No pagan a RWAdar: no cobramos por las fichas ni recibimos dinero de las inversiones.{' '}
        <Text style={e.enlace} onPress={() => onAbrirEnlace?.(URL_COLABORADORAS)} accessibilityRole="link">Qué significa</Text>
      </Text>
    </View>
  );
}

const e = StyleSheet.create({
  caja: { marginTop: 28, marginBottom: 12, paddingTop: 18, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.bd, gap: 10 },
  tit: { ...T.etiqueta, color: C.tx3, letterSpacing: 0.8, textTransform: 'uppercase' },
  logos: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 18 },
  // El logo, con su color y sin velar (28/12/2026).
  logo: { minHeight: 44, justifyContent: 'center' },
  nota: { ...T.menor, fontSize: 12.5, lineHeight: 18, color: C.tx3 },
  enlace: { color: C.tx2, textDecorationLine: 'underline', fontFamily: F.media },
});
