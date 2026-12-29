import React from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Pressable, Text, View, useElegirIdioma } from './Idioma';
import Marca from './Marca';
import { Icono } from './Navegacion';
import { SelectorPais, usePais } from './Pais';
import { estadoOfertaPais } from './TarjetaOferta';
import { C, F, R, pulsado } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Perfil como el boceto de Víctor del 28/12/2026 («Y esto actualízalo así y
   que funcione todo a la perfección»): arriba, la tarjeta verde con el radar
   de la marca y las tres cifras en una fila con divisores; debajo,
   «Preferencias», con un icono por fila. Lo que va después (Avisos,
   Novedades, privacidad, datos y contacto) no cambia.

   En la app se entra siempre con cuenta: la sobrelínea es «Tu cuenta», no
   «Modo visitante», y lo guardado se queda en el dispositivo, no en «este
   navegador». Las cifras son las de verdad, las mismas que la web:
   las ofertas principales disponibles en tu país, las ofertas guardadas y
   las plataformas guardadas.
   --------------------------------------------------------------------- */

/* Las tres cifras de la tarjeta. Con el catálogo caducado no se da por
   disponible ninguna oferta: una raya, como en Inicio y en la web. */
export function cifrasPerfil({ ofertas = [], catalogoCaducado = false, guardadas = 0, plataformas = 0 } = {}, estado = estadoOfertaPais) {
  const vigente = !catalogoCaducado && ofertas.length > 0;
  const disponibles = vigente
    ? ofertas.filter((o) => o && o.coleccion === 'principales' && estado(o) === 'disponible').length : null;
  return [
    [disponibles == null ? '–' : String(disponibles), 'para tu país'],
    [String(guardadas), 'ofertas guardadas'],
    [String(plataformas), 'plataformas'],
  ];
}

/* La línea pequeña de la fila «Guardados»: la misma frase que tenía Perfil. */
export function textoGuardados(total) {
  return total ? `${total} ${total === 1 ? 'guardado' : 'guardados'} en este dispositivo` : 'Aún no has guardado ninguna oferta';
}

/* Dos anchos de corte, medidos con la letra de verdad (Geist): por debajo de 375 px la tarjeta
   aprieta el margen y el radar; por debajo de 390, las filas van en su medida compacta (la de
   los demás menús de Perfil) para que «País de residencia» y su valor quepan en una línea. A
   partir de 414, el rótulo de las cifras sube a 13 px; antes, «ofertas guardadas» no cabría. */
const ESTRECHA = 375;
const COMPACTA = 390;
const AMPLIA = 414;

export function CabeceraPerfil({ sobrelinea = 'Tu cuenta', nombre = '', frase = '', ofertas = [], catalogoCaducado = false, guardadas = 0, plataformas = 0 }) {
  usePais(); // la primera cifra se repinta al cambiar de país
  const ancho = useWindowDimensions().width;
  const estrecha = ancho < ESTRECHA;
  const cifras = cifrasPerfil({ ofertas, catalogoCaducado, guardadas, plataformas });
  return (
    <View style={[e.hero, estrecha && e.heroEstrecha]} testID="perfil-cabecera">
      {/* El verde de la tarjeta de la web (.x-pf-hero), de más claro arriba a más oscuro abajo. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" accessible={false}>
          <Defs><LinearGradient id="pfFondo" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#1B3F2E" />
            <Stop offset="0.62" stopColor="#11241B" />
            <Stop offset="1" stopColor="#0F1F18" />
          </LinearGradient></Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#pfFondo)" />
        </Svg>
      </View>
      <View style={e.heroCab}>
        <View style={e.heroTexto}>
          <Text style={e.sobre}>{sobrelinea}</Text>
          <Text style={e.heroTitulo} accessibilityRole="header">Perfil</Text>
          <Text style={e.heroFrase}>
            {nombre ? <Text noTraducir idiomaOriginal="es-ES" style={e.heroNombre}>{`${nombre} · `}</Text> : null}
            <Text>{frase}</Text>
          </Text>
        </View>
        <View accessible={false} importantForAccessibility="no-hide-descendants"><Marca tamano={estrecha ? 68 : 88} /></View>
      </View>
      <View style={e.cifras} testID="perfil-cifras">
        {cifras.map(([n, rotulo], i) => (
          <View key={rotulo} style={[e.cifra, i > 0 && e.cifraDivisor]} accessible>
            <Text noTraducir style={e.cifraN}>{n}</Text>
            <Text style={[e.cifraTxt, ancho >= AMPLIA && e.cifraTxtAmplia]}>{rotulo}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/* Una fila de «Preferencias»: el icono en verde, el título en negrita, una
   línea pequeña y, a la derecha, el valor y «›». Con `onPress` es un botón;
   sin él, un dato (Moneda) o una fila con su propio control (Idioma). */
function Fila({ icono, titulo, subtitulo, valor = '', onPress, estrecha = false, primera = false, children = null, testID }) {
  const contenido = (
    <>
      <View style={e.filaIcono}><Icono nombre={icono} color={C.senal} tamano={24} /></View>
      <View style={e.filaTexto}>
        <Text style={[e.filaTitulo, estrecha && e.filaTituloEstrecha]}>{titulo}</Text>
        <Text style={[e.filaSub, estrecha && e.filaSubEstrecha]}>{subtitulo}</Text>
      </View>
      {children || (
        <View style={e.filaFin}>
          {valor ? <Text style={[e.filaValor, estrecha && e.filaValorEstrecha]}>{valor}</Text> : null}
          {onPress ? <View style={e.filaFlecha}><Icono nombre="flecha" color={C.tx2} tamano={15} /></View> : null}
        </View>
      )}
    </>
  );
  const estilo = [e.fila, estrecha && e.filaEstrecha];
  return (
    <>
      {primera ? null : <View style={[e.raya, estrecha && e.rayaEstrecha]} />}
      {onPress ? (
        <Pressable onPress={onPress} accessibilityRole="button" testID={testID}
          style={({ pressed }) => [...estilo, pressed && pulsado('fila')]}>
          {contenido}
        </Pressable>
      ) : <View style={estilo} accessible={!children} testID={testID}>{contenido}</View>}
    </>
  );
}

export function PreferenciasPerfil({ totalGuardados = 0, textoAlertas = 'Elige qué avisos recibes', onAlertas, onGuardados }) {
  const pais = usePais();
  const idioma = useElegirIdioma();
  const estrecha = useWindowDimensions().width < COMPACTA;
  return (
    <View style={e.seccion} testID="perfil-preferencias">
      <Text style={e.seccionTitulo} accessibilityRole="header">Preferencias</Text>
      <View style={e.lista}>
        {/* El mismo selector de país que la píldora de la cabecera. */}
        <SelectorPais pais={pais} boton={(abrir) => (
          <Fila icono="lugar" titulo="País de residencia" subtitulo="Filtra las ofertas por país" valor={pais.nombre}
            onPress={() => { tacto.abrir(); abrir(); }} estrecha={estrecha} primera testID="perfil-pais" />
        )} />
        <Fila icono="idioma" titulo="Idioma" subtitulo="Independiente del país" estrecha={estrecha} testID="perfil-idioma">
          <View style={e.idiomas} accessibilityRole="radiogroup" accessibilityLabel="Elige idioma">
            {[['es', 'ES', 'Español', 'es-ES'], ['en', 'EN', 'English', 'en-US']].map(([valor, corto, largo, habla]) => (
              <Pressable key={valor} onPress={() => { tacto.eleccion(); idioma.elegir(valor); }} noTraducir idiomaOriginal={habla}
                accessibilityRole="radio" accessibilityState={{ checked: idioma.actual === valor }} accessibilityLabel={largo}
                style={({ pressed }) => [e.idioma, idioma.actual === valor && e.idiomaOn, pressed && e.idiomaPulsado]}>
                <Text noTraducir idiomaOriginal={habla} style={[e.idiomaTxt, idioma.actual === valor && e.idiomaTxtOn]}>{corto}</Text>
              </Pressable>
            ))}
          </View>
        </Fila>
        {idioma.error ? (
          <Text accessibilityRole="alert" style={[e.error, estrecha && e.errorEstrecha]}>No se pudo guardar el idioma. Puedes seguir usándolo durante esta sesión.</Text>
        ) : null}
        <Fila icono="euro" titulo="Moneda" subtitulo="Sin conversión" valor="La de cada oferta" estrecha={estrecha} testID="perfil-moneda" />
        <Fila icono="campana" titulo="Alertas" subtitulo={textoAlertas} onPress={onAlertas} estrecha={estrecha} testID="perfil-alertas" />
        <Fila icono="marcapaginas" titulo="Guardados" subtitulo={textoGuardados(totalGuardados)} valor={String(totalGuardados)}
          onPress={onGuardados} estrecha={estrecha} testID="perfil-guardados" />
      </View>
    </View>
  );
}

const e = StyleSheet.create({
  /* La tarjeta: las medidas de .x-pf-hero de la web (28/12/2026). */
  hero: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20, borderRadius: 30, overflow: 'hidden', borderWidth: 1, borderColor: '#2C4A3A', backgroundColor: '#11241B' },
  heroEstrecha: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16 },
  heroCab: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  heroTexto: { flex: 1, minWidth: 0 },
  sobre: { fontFamily: F.extra, fontSize: 13, lineHeight: 17, letterSpacing: 0.8, textTransform: 'uppercase', color: C.senal, marginTop: 2 },
  heroTitulo: { fontFamily: F.extra, fontSize: 36, lineHeight: 40, letterSpacing: -1.3, color: C.tx, marginTop: 6 },
  heroFrase: { fontFamily: F.regular, fontSize: 15, lineHeight: 22, color: C.tx2, marginTop: 6 },
  heroNombre: { fontFamily: F.semi, color: C.tx },
  cifras: { flexDirection: 'row', marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.14)' },
  // Las tres llevan borde a la izquierda (el de la primera, invisible): así miden exactamente lo mismo.
  cifra: { flex: 1, minWidth: 0, alignItems: 'center', paddingHorizontal: 2, paddingVertical: 2, borderLeftWidth: 1, borderLeftColor: 'transparent' },
  cifraDivisor: { borderLeftColor: 'rgba(255,255,255,0.14)' },
  cifraN: { fontFamily: F.extra, fontSize: 28, lineHeight: 32, letterSpacing: -0.5, color: C.senal },
  cifraTxt: { fontFamily: F.regular, fontSize: 12, lineHeight: 16, letterSpacing: -0.1, color: C.tx2, textAlign: 'center', marginTop: 5 },
  cifraTxtAmplia: { fontSize: 13, lineHeight: 17, letterSpacing: 0 },

  seccion: { marginTop: 26 },
  seccionTitulo: { fontFamily: F.extra, fontSize: 22, lineHeight: 27, letterSpacing: -0.5, color: C.tx, marginLeft: 2, marginBottom: 12 },
  lista: { backgroundColor: C.s1, borderWidth: 1, borderColor: C.linea2, borderRadius: R.xl, overflow: 'hidden' },
  fila: { minHeight: 74, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 14 },
  filaEstrecha: { gap: 11, paddingHorizontal: 14 },
  raya: { height: 1, marginHorizontal: 18, backgroundColor: C.linea },
  rayaEstrecha: { marginHorizontal: 14 },
  filaIcono: { width: 24, alignItems: 'center' },
  filaTexto: { flex: 1, minWidth: 0 },
  filaTitulo: { fontFamily: F.negrita, fontSize: 16, lineHeight: 21, letterSpacing: -0.1, color: C.tx },
  filaTituloEstrecha: { fontSize: 15, lineHeight: 20 },
  filaSub: { fontFamily: F.regular, fontSize: 13, lineHeight: 18, color: C.tx3, marginTop: 2 },
  filaSubEstrecha: { fontSize: 12, lineHeight: 17 },
  filaFin: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, maxWidth: '46%' },
  filaValor: { flexShrink: 1, fontFamily: F.media, fontSize: 15, lineHeight: 20, color: C.tx, textAlign: 'right' },
  filaValorEstrecha: { fontSize: 14, lineHeight: 19 },
  filaFlecha: { width: 15, height: 15, flexShrink: 0 },
  /* ES / EN: dianas de 48 × 44; el elegido, en el verde de la tarjeta. */
  idiomas: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  idioma: { minWidth: 48, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderRadius: R.m, borderWidth: 1, borderColor: 'transparent' },
  idiomaOn: { backgroundColor: '#173427', borderColor: '#2C4A3A' },
  idiomaPulsado: { backgroundColor: C.ton },
  idiomaTxt: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.tx2 },
  idiomaTxtOn: { fontFamily: F.negrita, color: C.senal },
  error: { fontFamily: F.regular, fontSize: 13, lineHeight: 19, color: C.tx2, paddingHorizontal: 18, paddingBottom: 12 },
  errorEstrecha: { paddingHorizontal: 14 },
});
