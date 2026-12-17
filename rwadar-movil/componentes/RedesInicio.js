import React from 'react';
import { Image, StyleSheet } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Pressable, Text, View } from './Idioma';
import { C, F, R, T } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Nuestras redes (16/12/2026), la misma franja que la web (#iniRedes):
   el último post de la página de RWAdar en LinkedIn (miniatura con la
   cifra, la pregunta y «Opina en LinkedIn ↗») y «Síguenos» con los logos
   oficiales de LinkedIn (#0A66C2 con la «in» blanca) y X (blanco sobre
   negro). Pedida por la dirección el 15/12 («mini sección en primera plana
   con nuestras redes… que vayan a nuestras redes sociales», «los enlaces que
   sean los logos oficiales») y el 16/12, al no verla en la app.
   Se cambia a mano con cada post, igual que en la web: la imagen (se sirve
   desde la web, como el logo de Colaboradoras), el enlace, la fecha y el
   texto, aquí, en rwadar-site/index.html y en lib/idioma-en.js.
   --------------------------------------------------------------------- */
export const REDES = Object.freeze({
  post: Object.freeze({
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7539260784653107201/',
    imagen: 'https://rwadar.pages.dev/assets/redes/biologia-sintetica-2026-640.webp',
    proporcion: 4 / 5,
    alt: 'Gráfico de RWAdar sobre biología sintética: la ciencia ya funciona, el reto es venderla. Mercado estimado de 69.000 millones de dólares en 2033, frente a 18.900 millones en 2025. China aprobó en unos 10 meses un ingrediente alimentario hecho por fermentación. ¿Y Europa? Fuente: Future Trends Forum, Fundación Innovación Bankinter.',
    meta: 'Nuestro último post · 17/12',
    titulo: 'China aprobó en unos 10 meses un ingrediente hecho por fermentación. ¿Cuánto habría tardado Europa? 👇',
  }),
  linkedin: 'https://www.linkedin.com/company/rwadar/',
  x: 'https://x.com/RWAdarES',
});

const PATH_LI = 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';
const PATH_X = 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z';

function LogoLinkedIn({ tamano }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" accessible={false}>
      <Rect x="2.5" y="2.5" width="19" height="19" fill="#fff" />
      <Path fill="#0A66C2" d={PATH_LI} />
    </Svg>
  );
}
function LogoX({ tamano }) {
  return (
    <Svg width={tamano} height={tamano} viewBox="0 0 24 24" accessible={false}>
      <Path fill="#fff" d={PATH_X} />
    </Svg>
  );
}

// La miniatura: 132 px de ancho y 9/10 de proporción. La imagen la cubre entera,
// pegada a la izquierda y centrada en alto, como en la web (object-fit: cover;
// object-position: 0 50%). `proporcion` es ancho/alto de la imagen del post (16/9 si no se dice).
const MINI_ANCHO = 132;
const MINI_ALTO = Math.round(MINI_ANCHO * 10 / 9);
function tamMini(proporcion = 16 / 9) {
  const width = Math.max(MINI_ANCHO, Math.round(MINI_ALTO * proporcion));
  const height = Math.round(width / proporcion);
  return { width, height, top: Math.round((MINI_ALTO - height) / 2) };
}

export default function RedesInicio({ onAbrirEnlace }) {
  const abrir = (url) => { tacto.abrir(); onAbrirEnlace?.(url); };
  const p = REDES.post;
  return (
    <View style={e.caja} testID="redes-inicio">
      <Text style={e.oculto} accessibilityRole="header">Nuestras redes</Text>
      <Pressable testID="redes-post" onPress={() => abrir(p.url)} style={({ pressed }) => [e.post, pressed && e.pulsado]}
        accessibilityRole="link" accessibilityLabel={`${p.titulo} Opina en LinkedIn`}>
        <View style={e.mini}>
          <Image source={{ uri: p.imagen }} style={[e.miniImg, tamMini(p.proporcion)]} resizeMode="cover" accessibilityIgnoresInvertColors alt={p.alt} />
        </View>
        <View style={e.txt}>
          <View style={e.meta}>
            <LogoLinkedIn tamano={16} />
            <Text style={e.metaTxt}>{p.meta}</Text>
          </View>
          <Text style={e.tit}>{p.titulo}</Text>
          <Text style={e.cta}>Opina en LinkedIn<Text style={e.flecha}>{' ↗'}</Text></Text>
        </View>
      </Pressable>
      <View style={e.siguenos}>
        <Text style={e.siguenosTxt}>Síguenos</Text>
        <Pressable testID="redes-linkedin" onPress={() => abrir(REDES.linkedin)} hitSlop={4}
          style={({ pressed }) => [e.red, pressed && e.redPulsada]} accessibilityRole="link" accessibilityLabel="RWAdar en LinkedIn">
          <LogoLinkedIn tamano={32} />
        </Pressable>
        <Pressable testID="redes-x" onPress={() => abrir(REDES.x)} hitSlop={4}
          style={({ pressed }) => [e.red, e.redX, pressed && e.redPulsada]} accessibilityRole="link" accessibilityLabel="@RWAdarES en X">
          <LogoX tamano={18} />
        </Pressable>
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  caja: { marginTop: 8, marginBottom: 4, borderRadius: R.l, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s1, overflow: 'hidden' },
  oculto: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  post: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12 },
  pulsado: { backgroundColor: C.s2 },
  mini: { width: MINI_ANCHO, height: MINI_ALTO, borderRadius: R.m, overflow: 'hidden', backgroundColor: '#10100e' },
  miniImg: { position: 'absolute', left: 0 },
  txt: { flex: 1, minWidth: 0, gap: 6 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaTxt: { fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.tx3 },
  tit: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, letterSpacing: -0.15, color: C.tx },
  cta: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: '#4C9EEB' },
  flecha: { fontFamily: F.semi, color: '#4C9EEB' },
  siguenos: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: C.bd },
  siguenosTxt: { ...T.menor, flex: 1, fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.tx2 },
  red: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  redX: { width: 40, height: 40, margin: 2, backgroundColor: '#000', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)' },
  redPulsada: { opacity: 0.8 },
});
