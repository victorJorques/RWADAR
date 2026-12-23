import React, { useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Pressable, Text, View } from './Idioma';
import { esOrigenRWAdar } from './Explicador';
import Compartir, { VIAS } from './Compartir';
import { C, F, T } from '../lib/tema';

/* ---------------------------------------------------------------------
   Ficha propia de una oferta (01/12/2026, lanzamiento de Cartagena 16)
   ---------------------------------------------------------------------
   La «Ficha clara» de Cartagena 16 se revisó con Hausera tal cual: la app
   enseña exactamente la misma página que la web (/ofertas/<slug>, en su
   versión móvil), dentro de una vista web, sin reescribirla. Cualquier
   enlace que salga de esa página (el botón a Hausera, los documentos) se
   abre fuera con onAbrirEnlace, como el resto de enlaces de la app. Sin
   conexión, un aviso y la ficha normal de la app sigue a mano en Ofertas.
   --------------------------------------------------------------------- */
export default function FichaPropia({ url, titulo, onCerrar, onAbrirEnlace }) {
  const [cargando, setCargando] = useState(true);
  const [fallo, setFallo] = useState(false);
  const visible = Boolean(url);
  const web = useRef(null);
  /* Migración 42: compartir desde esta cabecera se cuenta en la propia Ficha clara, que es la que mide (suma por día
     de «por dónde»). La vía es una de cuatro palabras fijas: nada más entra en la página. */
  const alCompartir = (via) => {
    if (!VIAS.includes(via)) return;
    web.current?.injectJavaScript(`try{window.dispatchEvent(new CustomEvent('rwadar:compartir',{detail:{via:'${via}'}}))}catch(e){};true;`);
  };
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar}>
      <SafeAreaProvider>
        <SafeAreaView style={e.pantalla} edges={['top', 'bottom']}>
          <View style={e.cabecera}>
            <Pressable onPress={onCerrar} hitSlop={12} style={({ pressed }) => [e.volver, pressed && { opacity: 0.6 }]}
              accessibilityRole="button" accessibilityLabel="Volver">
              <Text style={e.volverTxt}>‹ Volver</Text>
            </Pressable>
            <Text noTraducir idiomaOriginal="es-ES" style={e.titulo} numberOfLines={1}>{titulo || ''}</Text>
          </View>
          {/* Compartir la Ficha clara (01/12/2026, petición de Víctor: «en Cartagena… que yo pueda compartirlo»). */}
          {visible ? <Compartir url={String(url).split(/[?#]/)[0]} titulo={titulo} estilo={e.compartir} alCompartir={alCompartir} /> : null}
          {visible && !fallo ? (
            <View style={{ flex: 1 }}>
              <WebView
                ref={web}
                source={{ uri: url }}
                style={e.web}
                originWhitelist={['https://*']}
                onLoadEnd={() => setCargando(false)}
                // La ficha avisa con «rwadar:cerrar» cuando se pulsa su «‹ Ofertas» dentro de la app.
                onMessage={(ev) => { if (ev?.nativeEvent?.data === 'rwadar:cerrar') onCerrar?.(); }}
                onError={() => setFallo(true)}
                onHttpError={() => setFallo(true)}
                setSupportMultipleWindows={false}
                onShouldStartLoadWithRequest={(r) => {
                  const destino = r?.url || '';
                  if (destino === url || destino.startsWith(url + '#') || destino.startsWith(url + '?')) return true;
                  // Lo demás (Hausera, los documentos, otras páginas) fuera de la app, con su navegador.
                  if (/^https:\/\//.test(destino)) onAbrirEnlace?.(destino);
                  return false;
                }}
              />
              {cargando ? (
                <View style={e.cargando} pointerEvents="none">
                  <ActivityIndicator color={C.senal} />
                </View>
              ) : null}
            </View>
          ) : visible ? (
            <View style={e.fallo}>
              <Text style={e.falloTxt}>No se ha podido cargar la ficha. Comprueba la conexión y vuelve a intentarlo.</Text>
              <Pressable onPress={() => { setFallo(false); setCargando(true); }} style={({ pressed }) => [e.reintentar, pressed && { opacity: 0.7 }]}
                accessibilityRole="button">
                <Text style={e.reintentarTxt}>Reintentar</Text>
              </Pressable>
            </View>
          ) : null}
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

export { esOrigenRWAdar };

const e = StyleSheet.create({
  compartir: { marginHorizontal: 16, marginTop: 4, marginBottom: 8 },
  pantalla: { flex: 1, backgroundColor: C.noche },
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  volver: { minHeight: 44, justifyContent: 'center' },
  volverTxt: { color: C.senal, fontSize: 16, fontFamily: F.media },
  titulo: { ...T.dato, color: C.tx2, flex: 1 },
  web: { flex: 1, backgroundColor: C.noche },
  cargando: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
  fallo: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  falloTxt: { ...T.cuerpo, color: C.tx2, textAlign: 'center' },
  reintentar: { minHeight: 44, paddingHorizontal: 18, justifyContent: 'center', borderRadius: 12, backgroundColor: C.sup2 },
  reintentarTxt: { color: C.tx, fontFamily: F.media },
});
