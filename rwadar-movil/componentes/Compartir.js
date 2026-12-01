import React from 'react';
import { Linking, Share, StyleSheet } from 'react-native';
import { Pressable, Text, View } from './Idioma';
import { C, F } from '../lib/tema';

/* ---------------------------------------------------------------------
   Compartir una ficha (01/12/2026, petición de Víctor: «dentro de las
   ofertas y las plataformas haya como un botón para compartir… por
   WhatsApp, por correo, como por enlace… por ejemplo, en Cartagena»).
   Como la web (assets/compartir-20261201.js): WhatsApp, Correo y «Copiar
   o más», que abre el menú del sistema (allí está «Copiar»). El enlace es
   la ficha pública de la web; sin datos de nadie.
   --------------------------------------------------------------------- */
export const ORIGEN_WEB = 'https://rwadar.pages.dev';

export function urlCompartible(url) {
  return typeof url === 'string' && url.startsWith(`${ORIGEN_WEB}/`) && !/[\s"'<>]/.test(url) && url.length < 400;
}

export function textoCompartir(titulo) {
  return `${String(titulo || 'RWAdar').replace(/\s+/g, ' ').trim().slice(0, 160)} · en RWAdar`;
}

export function enlacesCompartir(url, titulo) {
  const t = textoCompartir(titulo);
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${t}\n${url}`)}`,
    correo: `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(`${t}\n\n${url}`)}`,
  };
}

async function abrir(url) {
  try { await Linking.openURL(url); } catch { /* sin app de correo o de WhatsApp: no es un error que haya que enseñar */ }
}

export async function compartirSistema(url, titulo) {
  try {
    await Share.share({ title: textoCompartir(titulo), message: `${textoCompartir(titulo)}\n${url}`, url });
  } catch { /* cerrar el menú no es un error */ }
}

export default function Compartir({ url, titulo, compacto = false }) {
  if (!urlCompartible(url)) return null;
  const e = enlacesCompartir(url, titulo);
  const boton = (clave, texto, onPress, etiqueta, extra) => (
    <Pressable key={clave} onPress={onPress} accessibilityRole="button" accessibilityLabel={etiqueta}
      style={({ pressed }) => [s.boton, extra, pressed && s.pulsado]} hitSlop={4}>
      <Text style={[s.botonTxt, clave === 'whatsapp' && s.whatsappTxt]}>{texto}</Text>
    </Pressable>
  );
  return (
    <View style={[s.caja, compacto && s.compacta]} accessibilityLabel="Compartir esta ficha">
      {compacto ? null : <Text style={s.tit} accessibilityRole="header">Compartir esta ficha</Text>}
      <View style={s.fila}>
        {boton('whatsapp', 'WhatsApp', () => abrir(e.whatsapp), `Compartir por WhatsApp: ${titulo || ''}`, s.whatsapp)}
        {boton('correo', 'Correo', () => abrir(e.correo), `Compartir por correo: ${titulo || ''}`)}
        {boton('mas', 'Copiar o más', () => compartirSistema(url, titulo), 'Copiar el enlace o compartir con otra app')}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  caja: { marginTop: 16, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: C.linea, backgroundColor: 'rgba(255,255,255,0.03)' },
  compacta: { marginTop: 0, paddingVertical: 8, paddingHorizontal: 12, borderWidth: 0, borderRadius: 0, backgroundColor: 'transparent' },
  tit: { fontFamily: F.semi, fontSize: 15, color: C.tx, marginBottom: 10 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boton: { minHeight: 44, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(37,227,154,0.45)',
    backgroundColor: 'rgba(37,227,154,0.10)', alignItems: 'center', justifyContent: 'center' },
  whatsapp: { borderColor: 'rgba(37,211,102,0.55)', backgroundColor: 'rgba(37,211,102,0.14)' },
  botonTxt: { fontFamily: F.semi, fontSize: 14, color: C.senal },
  whatsappTxt: { color: '#4ae583' },
  pulsado: { opacity: 0.7 },
});
