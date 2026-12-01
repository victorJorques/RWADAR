import React, { useState } from 'react';
import * as RN from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Pressable, Text, View } from './Idioma';
import { C, F } from '../lib/tema';

const { Linking, Share, StyleSheet } = RN;

/* ---------------------------------------------------------------------
   Compartir una ficha (01/12/2026, peticiones de Víctor: «un botón
   compartir… se pulse y salga WhatsApp con el icono de WhatsApp, correo
   con el icono de gmail y copiar enlace con el icono de copiar enlace…
   y que esté al principio, cuando abres la ficha» y «los iconos reales»).
   Como la web (assets/compartir-20261201.js): el botón despliega
   WhatsApp, Correo y Copiar enlace, cada uno con su logo y su nombre.
   Logos: WhatsApp, trazado oficial de Simple Icons 16.39.0 (CC0); Gmail,
   icono de 2020 de Wikimedia Commons (rwadar-editorial-source/compartir).
   El enlace es la ficha pública de la web; sin datos de nadie.
   Medición (migración 42): el enlace lleva por dónde salió (?via=whatsapp,
   correo, enlace u otro) y alCompartir(via) avisa a quien lo use (la Ficha
   clara lo cuenta como suma por día). Ni quién comparte ni con quién.
   --------------------------------------------------------------------- */
export const ORIGEN_WEB = 'https://rwadar.pages.dev';

export function urlCompartible(url) {
  return typeof url === 'string' && url.startsWith(`${ORIGEN_WEB}/`) && !/[\s"'<>]/.test(url) && url.length < 400;
}

export const VIAS = ['whatsapp', 'correo', 'enlace', 'otro'];
export function sinVia(url) { return String(url).replace(/([?&])via=[^&#]*&?/, '$1').replace(/[?&](#|$)/, '$1'); }
export function conVia(url, via) {
  let u = sinVia(url); const i = u.indexOf('#'); const h = i < 0 ? '' : u.slice(i); u = i < 0 ? u : u.slice(0, i);
  return `${u}${u.includes('?') ? '&' : '?'}via=${via}${h}`;
}

export function textoCompartir(titulo) {
  return `${String(titulo || 'RWAdar').replace(/\s+/g, ' ').trim().slice(0, 160)} · en RWAdar`;
}

export function enlacesCompartir(url, titulo) {
  const t = textoCompartir(titulo);
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${t}\n${conVia(url, 'whatsapp')}`)}`,
    correo: `mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(`${t}\n\n${conVia(url, 'correo')}`)}`,
    enlace: conVia(url, 'enlace'),
    otro: conVia(url, 'otro'),
  };
}

async function abrir(url) {
  try { await Linking.openURL(url); } catch { /* sin app de correo o de WhatsApp: no es un error que haya que enseñar */ }
}

export async function compartirSistema(url, titulo) {
  url = conVia(url, 'otro');
  try {
    await Share.share({ title: textoCompartir(titulo), message: `${textoCompartir(titulo)}\n${url}`, url });
  } catch { /* cerrar el menú no es un error */ }
}

/* Copia el enlace con el portapapeles de React Native si lo hay; si no, el menú del sistema (allí está «Copiar»). */
export function copiarEnlace(url, titulo, portapapeles) {
  try {
    const p = portapapeles === undefined ? RN.Clipboard : portapapeles;
    if (p && typeof p.setString === 'function') { p.setString(conVia(url, 'enlace')); return true; }
  } catch { /* sin portapapeles: menú del sistema */ }
  compartirSistema(url, titulo);
  return false;
}

export function IconoWhatsApp({ tamano = 22 }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" accessible={false}>
      <Path fill="#25D366" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </Svg>
  );
}

export function IconoGmail({ tamano = 22 }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="52 42 88 66" accessible={false}>
      <Path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6" />
      <Path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15" />
      <Path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2" />
      <Path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92" />
      <Path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2" />
    </Svg>
  );
}

function IconoEnlace({ tamano = 22, color = C.senal }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" accessible={false}>
      <Path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.8 5.8" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <Path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.4-1.4" stroke={color} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

function IconoCompartir({ tamano = 18, color = C.senal }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" accessible={false}>
      <Circle cx="18" cy="5" r="3" fill={color} />
      <Circle cx="6" cy="12" r="3" fill={color} />
      <Circle cx="18" cy="19" r="3" fill={color} />
      <Path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4" stroke={color} strokeWidth={2} fill="none" />
    </Svg>
  );
}

export default function Compartir({ url, titulo, estilo, alCompartir }) {
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState('');
  if (!urlCompartible(url)) return null;
  const e = enlacesCompartir(url, titulo);
  const avisar = (via) => { try { alCompartir?.(via); } catch { /* medir nunca estorba */ } };
  const opcion = (clave, icono, texto, onPress, etiqueta) => (
    <Pressable key={clave} onPress={onPress} accessibilityRole="button" accessibilityLabel={etiqueta}
      style={({ pressed }) => [s.opcion, pressed && s.pulsado]}>
      {icono}
      <Text style={s.opcionTxt}>{texto}</Text>
    </Pressable>
  );
  return (
    <View style={[s.caja, estilo]}>
      <Pressable onPress={() => { setAbierto(!abierto); setEstado(''); }} accessibilityRole="button"
        accessibilityLabel="Compartir esta ficha" accessibilityState={{ expanded: abierto }}
        style={({ pressed }) => [s.boton, (abierto || pressed) && s.botonActivo]} hitSlop={4}>
        <IconoCompartir />
        <Text style={s.botonTxt}>Compartir</Text>
      </Pressable>
      {abierto ? (
        <View style={s.menu}>
          {opcion('whatsapp', <IconoWhatsApp />, 'WhatsApp', () => { avisar('whatsapp'); abrir(e.whatsapp); }, `Compartir por WhatsApp: ${titulo || ''}`)}
          {opcion('correo', <IconoGmail />, 'Correo', () => { avisar('correo'); abrir(e.correo); }, `Compartir por correo: ${titulo || ''}`)}
          {opcion('copiar', <IconoEnlace />, 'Copiar enlace', () => { const copiado = copiarEnlace(url, titulo); avisar(copiado ? 'enlace' : 'otro'); if (copiado) setEstado('Enlace copiado'); }, 'Copiar el enlace de esta ficha')}
          {estado ? <Text style={s.estado} accessibilityLiveRegion="polite">{estado}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  caja: { alignSelf: 'flex-start', marginTop: 10, marginBottom: 6 },
  boton: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingLeft: 14, paddingRight: 16, borderRadius: 999,
    borderWidth: 1, borderColor: 'rgba(37,227,154,0.45)', backgroundColor: 'rgba(37,227,154,0.10)', alignSelf: 'flex-start' },
  botonActivo: { backgroundColor: 'rgba(37,227,154,0.20)' },
  botonTxt: { fontFamily: F.semi, fontSize: 15, color: C.senal },
  menu: { marginTop: 6, minWidth: 230, padding: 6, borderRadius: 14, borderWidth: 1, borderColor: C.linea, backgroundColor: C.sup2 || '#1b1b18' },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 12, borderRadius: 10 },
  opcionTxt: { fontFamily: F.semi, fontSize: 16, color: C.tx },
  estado: { fontFamily: F.semi, fontSize: 13, color: C.tx2, marginHorizontal: 12, marginVertical: 6 },
  pulsado: { backgroundColor: 'rgba(255,255,255,0.07)' },
});
