import React from 'react';
import { RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { Pressable, Text, View } from './Idioma';
import TarjetaOferta from './TarjetaOferta';
import TarjetaPlataforma from './TarjetaPlataforma';
import Colaboradoras from './Colaboradoras';
import { usePais } from './Pais';
import { C, F, R, T, UI, pulsado } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Guardados (23/12/2026), la pestaña de la web y del prototipo: las ofertas
   guardadas con su disponibilidad de hoy en tu país y, debajo, las
   plataformas. Antes estaban en Perfil. Se guardan en este dispositivo.
   --------------------------------------------------------------------- */
export default function Guardados({ ofertas = [], plataformas = [], retiradas = 0, catalogoCaducado = false, refrescando = false, onActualizar,
  onAbrirOferta, onQuitarOferta, onAbrirPlataforma, onExplorar, onPlataformas, anchoTarjeta, onAbrirEnlace, sugeridas = [] }) {
  const pais = usePais();
  const vacio = !ofertas.length && !plataformas.length;
  return (
    <ScrollView contentContainerStyle={e.cuerpo} refreshControl={<RefreshControl refreshing={refrescando} onRefresh={onActualizar} tintColor={C.senal} />}>
      <Text style={e.ante}>Tu lista</Text>
      <Text style={e.titulo} accessibilityRole="header">Guardados</Text>
      {vacio ? (
        <View style={e.vacio} testID="guardados-vacio">
          <Text style={e.vacioTit} accessibilityRole="header">Aún no has guardado ninguna oferta</Text>
          <Text style={e.vacioTxt}>Toca el corazón de cualquier oferta y aparecerá aquí, con su disponibilidad en tu país siempre actualizada.</Text>
          <Pressable onPress={() => { tacto.abrir(); onExplorar?.(); }} style={({ pressed }) => [e.b1, pressed && pulsado('b1')]} accessibilityRole="button">
            <Text style={e.b1Txt}>Explorar ofertas</Text>
          </Pressable>
        </View>
      ) : null}
      {!ofertas.length && sugeridas.length ? (
        <View style={e.bloque} testID="guardados-empezar">
          <Text style={e.bloqueTit} accessibilityRole="header">Para empezar hoy</Text>
          {sugeridas.map((o) => <TarjetaOferta key={o.slug} oferta={o} catalogoCaducado={catalogoCaducado} onAbrir={onAbrirOferta} onGuardar={onQuitarOferta} />)}
        </View>
      ) : null}
      {ofertas.length ? (
        <View style={e.bloque} key={pais.version}>
          <Text style={e.bloqueTit} accessibilityRole="header">{'Ofertas guardadas'} <Text noTraducir style={e.cuenta}>{String(ofertas.length)}</Text></Text>
          {ofertas.map((o) => (
            <TarjetaOferta key={o.slug} oferta={o} catalogoCaducado={catalogoCaducado} guardada onAbrir={onAbrirOferta} onGuardar={onQuitarOferta} />
          ))}
        </View>
      ) : null}
      {retiradas > 0 ? (
        <Text style={e.nota}>
          {retiradas === 1 ? 'Una oferta guardada ya no está' : `${retiradas} ofertas guardadas ya no están`} en
          el catálogo actual. Se conserva en el dispositivo por si vuelve.
        </Text>
      ) : null}
      {vacio ? null : (
        <View style={e.bloque}>
          <Text style={e.bloqueTit} accessibilityRole="header">{'Plataformas guardadas'} <Text noTraducir style={e.cuenta}>{String(plataformas.length)}</Text></Text>
          {plataformas.length ? (
            <View style={e.rejilla}>
              {plataformas.map((p) => <TarjetaPlataforma key={p.slug} p={p} ancho={anchoTarjeta} onAbrir={() => onAbrirPlataforma?.(p)} />)}
            </View>
          ) : <Text style={e.nota}>Abre la ficha de una plataforma y pulsa «Guardar en favoritos».</Text>}
          <Pressable onPress={() => { tacto.eleccion(); onPlataformas?.(); }} style={({ pressed }) => [e.b2, pressed && pulsado('b3')]} accessibilityRole="button">
            <Text style={e.b2Txt}>Ver plataformas</Text>
          </Pressable>
        </View>
      )}
      <Text style={e.nota}>Guardar no es invertir. Tu lista se queda en este dispositivo.</Text>
      <Colaboradoras onAbrirEnlace={onAbrirEnlace} />
    </ScrollView>
  );
}

const e = StyleSheet.create({
  cuerpo: { paddingHorizontal: UI.margen, paddingTop: 18, paddingBottom: 38 },
  ante: { ...T.etiqueta, fontSize: 12, lineHeight: 16, letterSpacing: 1, textTransform: 'uppercase', color: C.senal },
  titulo: { fontFamily: F.extra, fontSize: 30, lineHeight: 35, letterSpacing: -0.8, color: C.tx, marginTop: 4 },
  vacio: { marginTop: 24, paddingHorizontal: 20, paddingVertical: 32, borderRadius: R.xl, borderWidth: 1, borderStyle: 'dashed', borderColor: C.linea2, alignItems: 'center' },
  vacioTit: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, color: C.tx, textAlign: 'center' },
  vacioTxt: { ...T.menor, fontSize: 15, lineHeight: 22, color: C.tx2, textAlign: 'center', marginTop: 8, marginBottom: 18 },
  b1: { minHeight: 48, paddingHorizontal: 22, borderRadius: R.p, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  b1Txt: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.enSenal },
  b2: { minHeight: 48, marginTop: 12, paddingHorizontal: 18, borderRadius: R.p, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1, alignItems: 'center', justifyContent: 'center' },
  b2Txt: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.tx },
  bloque: { marginTop: 24 },
  bloqueTit: { fontFamily: F.negrita, fontSize: 18, lineHeight: 23, color: C.tx, marginBottom: 12 },
  cuenta: { color: C.tx3, fontFamily: F.media },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  nota: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx3, marginTop: 10 },
});
