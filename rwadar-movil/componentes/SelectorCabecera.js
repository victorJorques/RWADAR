import React from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from './Idioma';
import { SelectorPais, usePais } from './Pais';
import { C, F } from '../lib/tema';

/* El país de residencia en la cabecera de todas las pestañas (23/12/2026),
   como en la web: la píldora «● España ▾» abre la lista de países. */
export default function SelectorCabecera() {
  const pais = usePais();
  return (
    <SelectorPais pais={pais} boton={(abrir) => (
      <Pressable onPress={abrir} style={({ pressed }) => [e.pildora, pressed && e.pulsada]} testID="cabecera-pais"
        accessibilityRole="button" accessibilityLabel={`Tu país de residencia: ${pais.nombre}`}
        accessibilityHint="Cambia el país para ver la disponibilidad de cada oferta">
        <View style={e.punto} />
        <Text style={e.nombre} numberOfLines={1}>{pais.nombre}</Text>
        <Text noTraducir style={e.flecha} accessible={false} importantForAccessibility="no">▾</Text>
      </Pressable>
    )} />
  );
}

const e = StyleSheet.create({
  pildora: { minHeight: 44, maxWidth: 176, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: 22,
    borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1 },
  pulsada: { backgroundColor: C.s2 },
  punto: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.senal },
  nombre: { flexShrink: 1, fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.tx },
  flecha: { fontSize: 12, lineHeight: 17, color: C.tx3 },
});
