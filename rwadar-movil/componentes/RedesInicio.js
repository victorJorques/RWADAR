import React, { useMemo } from 'react';
import { Image, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import Svg, { Path, Rect } from 'react-native-svg';
import { Pressable, Text, View } from './Idioma';
import { C, F, R, T } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   «Sigue el radar cada día» (23/12/2026): la misma franja que la web
   (#iniRedes), como en el prototipo de la interfaz: título, una frase y un
   botón redondo por red. Solo las redes que existen: X, LinkedIn e Instagram
   (@rwadares, desde el 28/12/2026). Una red nueva se añade aquí y en
   `rwadar-cabecera.js` de la web.
   Debajo, el Reel de @rwadares con su portada de verdad; el botón de
   Instagram lleva al perfil.
   El vídeo dentro de la app (Víctor, 29/12/2026: «que el vídeo de nuestras
   redes se reproduzca tanto en la app y en la web como te lleve al enlace de
   instagram»): Instagram no deja reproducir sus vídeos fuera, así que hace
   falta el archivo. Cuando la web lo publique (rwadar-cabecera.js, REEL.video),
   se pone aquí su dirección en REDES.reelVideo y sale por OTA: un toque lo
   reproduce o lo para, dos toques o «Ver Reel en Instagram» abren Instagram.
   Va en la WebView que la app ya lleva instalada (como el mapa): sin módulos
   nuevos. Mientras reelVideo sea null, la portada abre el Reel en Instagram.
   --------------------------------------------------------------------- */
export const REDES = Object.freeze({
  instagram: 'https://www.instagram.com/rwadares/',
  reel: 'https://www.instagram.com/reel/DhfnehvAASD/',
  reelVideo: null,
  reelPortadaWeb: 'https://rwadar.pages.dev/assets/inicio/reel-portada-20261228.webp',
  x: 'https://x.com/RWAdarES',
  linkedin: 'https://www.linkedin.com/company/rwadar/',
});

// Simple Icons · Instagram
const IG = 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077';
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
export function BotonesRedes({ onAbrirEnlace, estilo, inicio = false }) {

  const abrir = (url) => { tacto.abrir(); onAbrirEnlace?.(url); };
  return (
    <View style={[e.lista, estilo]}>
      <Pressable testID="redes-x" onPress={() => abrir(REDES.x)} style={({ pressed }) => [e.red, pressed && e.redPulsada]}
        accessibilityRole="link" accessibilityLabel="RWAdar en X"><LogoX /></Pressable>
      <Pressable testID="redes-linkedin" onPress={() => abrir(REDES.linkedin)} style={({ pressed }) => [e.red, pressed && e.redPulsada]}
        accessibilityRole="link" accessibilityLabel="RWAdar en LinkedIn"><LogoLinkedIn /></Pressable>
      {inicio ? <>
        <Pressable testID="redes-instagram" accessibilityRole="link" accessibilityLabel="RWAdar en Instagram" onPress={() => abrir(REDES.instagram)}
          style={({ pressed }) => [e.red, e.redInstagram, pressed && e.redPulsada]}>
          <Svg width={21} height={21} viewBox="0 0 24 24" accessible={false}><Path d={IG} fill="#fff" /></Svg>
        </Pressable>

      </> : null}
    </View>
  );
}

const PORTADA_REEL = require('../assets/inicio/reel-portada.webp');
const ORIGEN_REEL = 'https://rwadar.pages.dev';
const esDeRwadar = (url) => typeof url === 'string' && /^https:\/\/rwadar\.pages\.dev\/assets\/inicio\/[a-z0-9-]+\.(mp4|webp)$/.test(url);

/* La página mínima del reproductor: el vídeo con su portada, sin mandos del sistema. Un toque reproduce o para;
   dos toques seguidos (menos de 350 ms) paran y avisan a la app para abrir Instagram. Nunca empieza solo. */
export function htmlReel(video, portada) {
  if (!esDeRwadar(video) || !esDeRwadar(portada)) return '';
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">'
    + '<style>html,body{margin:0;height:100%;background:#121714;overflow:hidden}#f{position:fixed;inset:0;background:#121714 url(' + portada + ') 50% 50%/cover;filter:blur(22px) brightness(.45);transform:scale(1.15)}'
    + 'video{position:fixed;inset:0;margin:auto;height:100%;max-width:100%;aspect-ratio:9/16;object-fit:cover;background:#000}'
    + '#p{position:fixed;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;pointer-events:none}'
    + '#p:after{content:"";margin-left:4px;border-style:solid;border-width:10px 0 10px 16px;border-color:transparent transparent transparent #161615}body.on #p{display:none}</style></head>'
    + '<body><div id="f"></div><video id="v" src="' + video + '" poster="' + portada + '" playsinline webkit-playsinline preload="metadata"></video><div id="p"></div>'
    + '<script>(function(){var v=document.getElementById("v"),u=0,t=null;function di(m){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(m)}'
    + 'function marca(){document.body.className=v.paused?"":"on"}v.addEventListener("play",marca);v.addEventListener("pause",marca);v.addEventListener("ended",function(){v.currentTime=0;marca()});'
    + 'v.addEventListener("error",function(){di("rwadar:reel-fallo")});'
    + 'document.addEventListener("click",function(){var a=Date.now();if(a-u<350){clearTimeout(t);u=0;v.pause();di("rwadar:reel-instagram");return}u=a;'
    + 't=setTimeout(function(){if(v.paused){var r=v.play();if(r&&r.catch)r.catch(function(){di("rwadar:reel-fallo")})}else v.pause()},360)});'
    + 'document.addEventListener("visibilitychange",function(){if(document.hidden)v.pause()})})();</script></body></html>';
}

/* El Reel reproducido dentro de la app. Si el vídeo falla (sin red, archivo retirado), vuelve la portada que abre Instagram. */
function ReelVideo({ onAbrirEnlace, alFallar }) {
  const html = useMemo(() => htmlReel(REDES.reelVideo, REDES.reelPortadaWeb), []);
  return (
    <View style={e.reel} testID="redes-reel-video">
      <WebView source={{ html, baseUrl: ORIGEN_REEL + '/' }} style={e.reelWeb} originWhitelist={['*']}
        onMessage={(ev) => {
          const m = ev?.nativeEvent?.data;
          if (m === 'rwadar:reel-instagram') { tacto.abrir(); onAbrirEnlace?.(REDES.reel); }
          if (m === 'rwadar:reel-fallo') alFallar?.();
        }}
        onShouldStartLoadWithRequest={(p) => p?.url === 'about:blank' || p?.url === ORIGEN_REEL + '/' || esDeRwadar(p?.url)}
        onError={() => alFallar?.()}
        allowsInlineMediaPlayback mediaPlaybackRequiresUserAction allowsFullscreenVideo={false}
        setSupportMultipleWindows={false} javaScriptEnabled domStorageEnabled={false} thirdPartyCookiesEnabled={false}
        sharedCookiesEnabled={false} incognito allowFileAccess={false} geolocationEnabled={false}
        scrollEnabled={false} bounces={false} overScrollMode="never"
        accessibilityLabel="Vídeo de @rwadares. Un toque lo reproduce o lo para; dos toques lo abren en Instagram." />
      <View style={e.reelArriba} pointerEvents="none"><Text noTraducir style={e.reelTexto}>@rwadares</Text></View>
      <Pressable testID="redes-reel-instagram" accessibilityRole="link" onPress={() => { tacto.abrir(); onAbrirEnlace?.(REDES.reel); }}
        style={({ pressed }) => [e.reelDestino, pressed && e.reelPulsado]}>
        <Text style={e.reelTexto}>Ver Reel en Instagram ↗</Text>
      </Pressable>
    </View>
  );
}

export default function RedesInicio({ onAbrirEnlace }) {
  const [videoFallido, setVideoFallido] = React.useState(false);
  const conVideo = Boolean(REDES.reelVideo) && !videoFallido && Boolean(htmlReel(REDES.reelVideo, REDES.reelPortadaWeb));
  return (
    <View style={e.caja} testID="redes-inicio">
      <Text style={e.titulo} accessibilityRole="header">Sigue el radar cada día</Text>
      <Text style={e.texto}>Novedades, nuevas ofertas y avisos de disponibilidad en tu país, también en redes.</Text>
      <BotonesRedes inicio onAbrirEnlace={onAbrirEnlace} />
      {conVideo ? <ReelVideo onAbrirEnlace={onAbrirEnlace} alFallar={() => setVideoFallido(true)} /> : (
      <Pressable testID="redes-reel" accessibilityRole="link" accessibilityLabel="Ver el nuevo Reel de @rwadares en Instagram"
        onPress={() => { tacto.abrir(); onAbrirEnlace?.(REDES.reel); }} style={({ pressed }) => [e.reel, pressed && e.reelPulsado]}>
        <View style={StyleSheet.absoluteFill}><Image source={PORTADA_REEL} blurRadius={24} resizeMode="cover" style={e.reelFondo} accessible={false} /></View>
        <View style={[StyleSheet.absoluteFill, e.reelVelo]} />
        <Image source={PORTADA_REEL} resizeMode="cover" style={e.reelPortada} accessible={false} />
        <View style={[StyleSheet.absoluteFill, e.reelCapa]} pointerEvents="none">
          <Text noTraducir style={e.reelTexto}>@rwadares</Text>
          <View style={e.reelPlay}><Svg width={24} height={24} viewBox="0 0 24 24" accessible={false}><Path fill="#161615" d="M8 5.2v13.6L19 12z" /></Svg></View>
          <Text style={e.reelTexto}>Ver Reel en Instagram ↗</Text>
        </View>
      </Pressable>
      )}
    </View>
  );
}

const e = StyleSheet.create({
  caja: { marginTop: 20, padding: 16, borderRadius: R.l, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s1 },
  titulo: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, letterSpacing: -0.2, color: C.tx },
  texto: { ...T.menor, fontSize: 14, lineHeight: 20, color: C.tx2, marginTop: 4 },
  lista: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  red: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s2, alignItems: 'center', justifyContent: 'center' },
  redInstagram: { borderColor: '#BC2066', backgroundColor: '#BC2066' },
  redPulsada: { opacity: 0.7 },
  // El Reel: la portada vertical (9:16) centrada sobre ella misma desenfocada. La altura es fija: no depende de la foto.
  reel: { marginTop: 14, height: 440, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#121714' },
  reelPulsado: { opacity: 0.85 },
  reelWeb: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#121714' },
  reelArriba: { position: 'absolute', left: 14, top: 14 },
  reelDestino: { position: 'absolute', left: 6, bottom: 4, minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  reelFondo: { width: '100%', height: '100%' },
  reelVelo: { backgroundColor: 'rgba(0,0,0,0.55)' },
  reelPortada: { height: 440, width: 247.5 },
  reelCapa: { justifyContent: 'space-between', padding: 14 },
  reelTexto: { color: '#fff', fontFamily: F.negrita, fontSize: 14, lineHeight: 20, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  reelPlay: { alignSelf: 'center', width: 58, height: 58, borderRadius: 29, paddingLeft: 3, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
