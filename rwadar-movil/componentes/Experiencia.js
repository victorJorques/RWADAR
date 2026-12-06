import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, TextInput, View, useIdioma } from './Idioma';
import { Icono } from './Navegacion';
import { IconoNovedad } from './NovedadesRwadar';
import { AVISO_CHAT, MAX_PREGUNTA, SUGERENCIAS, responder } from '../lib/experiencia';
import { C, E, F, R, T, UI, pulsado } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Experiencia de RWAdar en la app (06/12/2026)
   ---------------------------------------------------------------------
   Las piezas de pantalla del encargo de Víctor; la lógica está en
   lib/experiencia.js (la misma que la web):
   - BotonAvisame: «Avísame si cambia», en la ficha de cada oferta (las
     plataformas ya tenían «Seguir esta plataforma»).
   - BloqueCambios: «Ha cambiado en las ofertas que sigues», en Inicio,
     con lo de antes y lo de ahora.
   - CartelHistoria y ParaTi: la portada de Inicio (las novedades en 60/90
     segundos, «Pregunta a RWAdar», «Tu año en RWAdar» y la Academy).
   - BotonChat y PantallaChat: «Pregunta a RWAdar». Responde aquí mismo con
     lo publicado; nada sale del móvil.
   - Celebracion: un hito de la Academy (un nivel superado y su insignia).
   --------------------------------------------------------------------- */

const tx = (idioma, es, en) => (idioma === 'en' ? en : es);

/* «Avísame si cambia» */
export function BotonAvisame({ activo = false, onPress, nombre = '' }) {
  const idioma = useIdioma();
  return (
    <Pressable testID="botonAvisame" onPress={() => { activo ? tacto.soltar() : tacto.seguir(); onPress?.(); }}
      accessibilityRole="button" accessibilityState={{ selected: activo }} noTraducir
      accessibilityLabel={activo ? tx(idioma, `Dejar de seguir ${nombre}`, `Unfollow ${nombre}`)
        : tx(idioma, `Avísame si cambia: ${nombre}`, `Tell me if it changes: ${nombre}`)}
      style={({ pressed, focused }) => [s.avisame, activo && s.avisameOn, focused && s.foco, pressed && pulsado(activo ? 'b2' : 'b3')]}>
      <IconoNovedad nombre="seguir" color={activo ? C.enSenal : C.senal} tamano={20} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[s.avisameTit, activo && { color: C.enSenal }]}>{activo ? '✓ Te avisamos si cambia' : 'Avísame si cambia'}</Text>
        <Text style={[s.avisameTxt, activo && { color: C.enSenal }]}>
          {activo ? 'Lo que cambie saldrá arriba en Inicio. Toca para dejar de seguirla.' : 'Guardamos lo publicado hoy y te decimos qué cambia.'}
        </Text>
      </View>
    </Pressable>
  );
}

/* «Ha cambiado en las ofertas que sigues» */
export function BloqueCambios({ cambios = [], onAbrir, onEntendido }) {
  const idioma = useIdioma();
  if (!cambios.length) return null;
  return (
    <View style={s.cambios} testID="bloqueCambios" accessibilityRole="summary">
      <View style={s.cambiosCab}>
        <View style={s.cambiosIco}><IconoNovedad nombre="seguir" color={C.enSenal} tamano={20} /></View>
        <View style={{ flex: 1 }}>
          <Text style={s.cambiosTit} accessibilityRole="header">Ha cambiado en las ofertas que sigues</Text>
          <Text noTraducir style={s.cambiosSub}>{cambios.length === 1 ? tx(idioma, '1 cambio desde la última vez', '1 change since last time')
            : tx(idioma, `${cambios.length} cambios desde la última vez`, `${cambios.length} changes since last time`)}</Text>
        </View>
      </View>
      {cambios.slice(0, 6).map((c) => (
        <Pressable key={`${c.tipo}:${c.slug}`} testID={`cambio-${c.slug}`} onPress={() => { tacto.abrir(); onAbrir?.(c); }}
          disabled={c.desaparecida} accessibilityRole={c.desaparecida ? 'text' : 'button'} noTraducir
          accessibilityLabel={`${c.nombre}. ${c.resumen}`}
          style={({ pressed }) => [s.cambio, pressed && pulsado('fila')]}>
          <Text noTraducir idiomaOriginal="es-ES" style={s.cambioNombre}>{c.nombre}</Text>
          <Text noTraducir style={s.cambioResumen}>{c.resumen}</Text>
          {c.diferencias.slice(0, 3).map((d) => (
            <View key={d.campo} style={s.diferencia}>
              <Text style={s.difCampo}>{d.campo}</Text>
              <Text noTraducir idiomaOriginal="es-ES" style={s.difAntes} numberOfLines={2}>{tx(idioma, 'Antes', 'Before')}: {d.antes}</Text>
              <Text noTraducir idiomaOriginal="es-ES" style={s.difAhora} numberOfLines={3}>{tx(idioma, 'Ahora', 'Now')}: {d.ahora}</Text>
            </View>
          ))}
        </Pressable>
      ))}
      <Pressable testID="cambiosEntendido" onPress={() => { tacto.eleccion(); onEntendido?.(); }} accessibilityRole="button"
        accessibilityLabel="Entendido" style={({ pressed, focused }) => [s.botonTonal, focused && s.foco, pressed && pulsado('b2')]}>
        <Text style={s.botonTonalTxt}>Entendido</Text>
      </Pressable>
    </View>
  );
}

/* El cartel grande de las novedades, lo primero de Inicio. */
export function CartelHistoria({ encabezado, titulo, onPress }) {
  return (
    <Pressable testID="cartelHistoria" onPress={() => { tacto.abrir(); onPress?.(); }} accessibilityRole="button" noTraducir
      accessibilityLabel={`${encabezado}. ${titulo || ''}`}
      style={({ pressed }) => [s.cartel, pressed && { opacity: 0.9 }]}>
      <View style={s.cartelBrillo} pointerEvents="none" />
      <View style={s.cartelPlay}><IconoNovedad nombre="reproducir" color={C.enSenal} tamano={34} /></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.cartelSobre}>Nuevo en RWAdar</Text>
        <Text noTraducir style={s.cartelTit}>{encabezado}</Text>
        {titulo ? <Text noTraducir style={s.cartelTxt} numberOfLines={2}>{titulo}</Text> : null}
      </View>
    </Pressable>
  );
}

function Tarjeta({ testID, icono, sobre, titulo, texto, onPress }) {
  return (
    <Pressable testID={testID} onPress={() => { tacto.abrir(); onPress?.(); }} accessibilityRole="button"
      accessibilityLabel={`${titulo}. ${texto || ''}`}
      style={({ pressed }) => [s.tarjeta, pressed && pulsado('fila')]}>
      <View style={s.tarjetaIco}><IconoNovedad nombre={icono} color={C.senal} tamano={22} /></View>
      <Text style={s.tarjetaSobre}>{sobre}</Text>
      <Text style={s.tarjetaTit} numberOfLines={2}>{titulo}</Text>
      {texto ? <Text style={s.tarjetaTxt} numberOfLines={3}>{texto}</Text> : null}
    </Pressable>
  );
}

/* «Para ti»: tres tarjetas en una fila que se desliza. */
export function ParaTi({ anio = null, academy = null, onChat, onAnio, onAcademy }) {
  const idioma = useIdioma();
  return (
    <View style={s.paraTi} testID="paraTi">
      <Text style={s.paraTiTit} accessibilityRole="header">Para ti</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.paraTiFila}>
        <Tarjeta testID="tarjetaChat" icono="chat" sobre="Nuevo" titulo="Pregunta a RWAdar"
          texto="Escribe tu duda y te respondemos con las fichas al lado." onPress={onChat} />
        {anio ? (
          <Tarjeta testID="tarjetaAnio" icono="resumen" sobre="Hasta el 31 de enero" titulo={tx(idioma, `Tu ${anio} en RWAdar`, `Your ${anio} on RWAdar`)}
            texto="El año del radar en cifras y lo que has hecho tú." onPress={onAnio} />
        ) : null}
        {academy ? (
          <Tarjeta testID="tarjetaAcademy" icono="nivel" sobre={academy.insignia ? tx(idioma, `Tu insignia: ${academy.insignia}`, `Your badge: ${academy.insignia}`) : 'RWAdar Academy'}
            titulo={academy.completada ? tx(idioma, 'Academy completada', 'Academy complete') : tx(idioma, `Nivel ${academy.nivelActual}`, `Level ${academy.nivelActual}`)}
            texto={academy.siguiente} onPress={onAcademy} />
        ) : null}
      </ScrollView>
    </View>
  );
}

/* El botón redondo de «Pregunta a RWAdar», abajo a la derecha. */
export function BotonChat({ onPress, abajo = 16 }) {
  return (
    <Pressable testID="botonChat" onPress={() => { tacto.abrir(); onPress?.(); }} accessibilityRole="button"
      accessibilityLabel="Pregunta a RWAdar" accessibilityHint="Abre el chat: responde con lo publicado en RWAdar"
      style={({ pressed }) => [s.fab, { bottom: abajo }, pressed && { backgroundColor: C.senalP }]}>
      <IconoNovedad nombre="chat" color={C.enSenal} tamano={26} />
    </Pressable>
  );
}

/* «Pregunta a RWAdar»: el chat. contexto = { plataformas, descartadas,
   ofertas, lecciones, niveles }. onTarjeta(tarjeta) abre la ficha, la
   oferta o la lección; onAccion(accion, respuesta) hace lo demás. */
export function PantallaChat({ visible, onCerrar, contexto = {}, onTarjeta, onAccion }) {
  const idioma = useIdioma();
  const [mensajes, setMensajes] = useState([]);
  const [texto, setTexto] = useState('');
  const lista = useRef(null);
  useEffect(() => {
    if (!visible || mensajes.length) return;
    setMensajes([{ id: 'hola', de: 'rwadar', r: responder('hola', { ...contexto, idioma }) }]);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps
  const preguntar = (pregunta) => {
    const q = String(pregunta || '').slice(0, MAX_PREGUNTA).trim();
    if (!q) return;
    tacto.eleccion();
    const r = responder(q, { ...contexto, idioma });
    setMensajes((m) => [...m, { id: `p${m.length}`, de: 'yo', texto: q }, { id: `r${m.length}`, de: 'rwadar', r }].slice(-40));
    setTexto('');
    setTimeout(() => lista.current?.scrollToEnd?.({ animated: true }), 60);
  };
  const ultima = [...mensajes].reverse().find((m) => m.de === 'rwadar');
  const sugerencias = ultima?.r?.sugerencias?.length ? ultima.r.sugerencias : SUGERENCIAS[idioma === 'en' ? 'en' : 'es'];
  return (
    <Modal visible={!!visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onCerrar}
      statusBarTranslucent={false} navigationBarTranslucent={false}>
      {visible ? (
        <SafeAreaProvider style={s.pantalla}>
          <SafeAreaView style={s.pantalla} edges={['top', 'right', 'bottom', 'left']} accessibilityViewIsModal testID="pantallaChat">
            <View style={s.chatCab}>
              <Pressable onPress={() => { tacto.eleccion(); onCerrar?.(); }} style={({ pressed }) => [s.volver, pressed && pulsado('icono')]}
                hitSlop={6} accessibilityRole="button" accessibilityLabel="Volver" testID="chatVolver">
                <View style={{ transform: [{ rotate: '180deg' }] }}><Icono nombre="flecha" color={C.tx} tamano={20} /></View>
              </Pressable>
              <View style={s.chatAvatar}><IconoNovedad nombre="chat" color={C.enSenal} tamano={20} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.chatTit} accessibilityRole="header">Pregunta a RWAdar</Text>
                <Text style={s.chatSub}>Responde con lo publicado, sin inventar</Text>
              </View>
            </View>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
              <ScrollView ref={lista} contentContainerStyle={s.chatCuerpo} keyboardShouldPersistTaps="handled"
                onContentSizeChange={() => lista.current?.scrollToEnd?.({ animated: true })}>
                <Text noTraducir style={s.chatAviso} testID="chatAviso">{AVISO_CHAT[idioma === 'en' ? 'en' : 'es']}</Text>
                {mensajes.map((m) => (m.de === 'yo' ? (
                  <View key={m.id} style={s.burbujaYo}><Text noTraducir style={s.burbujaYoTxt}>{m.texto}</Text></View>
                ) : (
                  <Respuesta key={m.id} r={m.r} onTarjeta={onTarjeta} onAccion={(a) => onAccion?.(a, m.r)} />
                )))}
              </ScrollView>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
                contentContainerStyle={s.chips} style={{ flexGrow: 0 }}>
                {sugerencias.map((q) => (
                  <Pressable key={q} testID={`sugerencia-${q}`} onPress={() => preguntar(q)} accessibilityRole="button" accessibilityLabel={q}
                    style={({ pressed }) => [s.chip, pressed && pulsado('chip')]}>
                    <Text noTraducir style={s.chipTxt}>{q}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <View style={s.entrada}>
                <TextInput testID="chatEntrada" value={texto} onChangeText={(t) => setTexto(t.slice(0, MAX_PREGUNTA))}
                  placeholder="Escribe tu pregunta" placeholderTextColor={C.tx3} style={s.campo}
                  returnKeyType="send" onSubmitEditing={() => preguntar(texto)} maxLength={MAX_PREGUNTA}
                  accessibilityLabel="Tu pregunta" autoCorrect />
                <Pressable testID="chatEnviar" onPress={() => preguntar(texto)} disabled={!texto.trim()}
                  accessibilityRole="button" accessibilityLabel="Enviar"
                  style={({ pressed }) => [s.enviar, !texto.trim() && { opacity: 0.4 }, pressed && { backgroundColor: C.senalP }]}>
                  <View style={{ transform: [{ rotate: '-90deg' }] }}><Icono nombre="flecha" color={C.enSenal} tamano={20} /></View>
                </Pressable>
              </View>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </SafeAreaProvider>
      ) : null}
    </Modal>
  );
}

function Respuesta({ r, onTarjeta, onAccion }) {
  if (!r) return null;
  return (
    <View style={s.burbujaRw} testID={`respuesta-${r.tema}`} accessible={false}>
      <Text noTraducir style={s.burbujaRwTxt}>{r.texto}</Text>
      {r.lineas.length ? (
        <View style={s.lineas}>
          {r.lineas.map((l, i) => <Text key={i} noTraducir idiomaOriginal="es-ES" style={s.linea}>• {l}</Text>)}
        </View>
      ) : null}
      {r.tarjetas.map((t) => (
        <Pressable key={`${t.tipo}:${t.slug || t.url}`} testID={`chatTarjeta-${t.tipo}-${t.slug || 'enlace'}`}
          onPress={() => { tacto.abrir(); onTarjeta?.(t); }} accessibilityRole={t.tipo === 'enlace' ? 'link' : 'button'} noTraducir
          accessibilityLabel={`${t.titulo}. ${t.subtitulo || ''}`}
          style={({ pressed }) => [s.ficha, t.descartada && s.fichaDescartada, pressed && pulsado('fila')]}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={s.fichaTipo}>{t.tipo === 'plataforma' ? 'Plataforma' : t.tipo === 'oferta' ? 'Oferta' : t.tipo === 'leccion' ? 'Lección' : 'Enlace'}</Text>
            <Text noTraducir idiomaOriginal="es-ES" style={s.fichaTit} numberOfLines={2}>{t.titulo}</Text>
            {t.subtitulo ? <Text noTraducir idiomaOriginal="es-ES" style={s.fichaSub} numberOfLines={2}>{t.subtitulo}</Text> : null}
          </View>
          <Icono nombre="flecha" color={C.tx3} tamano={18} />
        </Pressable>
      ))}
      {r.acciones.map((a) => (
        <Pressable key={a.tipo} testID={`chatAccion-${a.tipo}`} onPress={() => { tacto.abrir(); onAccion?.(a); }}
          accessibilityRole="button" accessibilityLabel={a.etiqueta}
          style={({ pressed }) => [s.accion, pressed && pulsado('b1')]}>
          <Text noTraducir style={s.accionTxt}>{a.etiqueta}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/* Un hito de la Academy: a pantalla completa si es un nivel. */
export function Celebracion({ hito, onCerrar }) {
  if (!hito) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onCerrar} statusBarTranslucent navigationBarTranslucent>
      <View style={s.celFondo}>
        <View style={s.celTarjeta} testID="celebracion" role="dialog" aria-modal accessibilityViewIsModal noTraducir accessibilityLabel={hito.titulo}>
          <View style={s.celInsignia}><IconoNovedad nombre={hito.nivel ? 'nivel' : 'resumen'} color={C.enSenal} tamano={44} /></View>
          <Text style={s.celSobre}>{hito.nivel ? 'Nivel superado' : 'Hito conseguido'}</Text>
          <Text noTraducir style={s.celTit} accessibilityRole="header">{hito.titulo}</Text>
          <Text noTraducir style={s.celTxt}>{hito.texto}</Text>
          <Pressable testID="celebracionSeguir" onPress={() => { tacto.eleccion(); onCerrar?.(); }} accessibilityRole="button" accessibilityLabel="Continuar"
            style={({ pressed, focused }) => [s.celBoton, focused && s.foco, pressed && pulsado('b1')]}>
            <Text style={s.celBotonTxt}>Continuar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  foco: { borderWidth: 2, borderColor: C.tx },
  avisame: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.l, backgroundColor: C.senalT,
    borderWidth: 1, borderColor: C.bd, marginTop: 14 },
  avisameOn: { backgroundColor: C.senal },
  avisameTit: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.tx },
  avisameTxt: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx2, marginTop: 2 },

  // Dentro de Inicio, que ya tiene su margen a los lados.
  cambios: { marginTop: 16, padding: 16, borderRadius: R.xl, backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd, gap: 10 },
  cambiosCab: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cambiosIco: { width: 40, height: 40, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  cambiosTit: { fontFamily: F.negrita, fontSize: 18, lineHeight: 23, color: C.tx },
  cambiosSub: { ...T.menor, color: C.tx2 },
  cambio: { padding: 12, borderRadius: R.m, backgroundColor: C.ton, gap: 4 },
  cambioNombre: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.tx },
  cambioResumen: { ...T.menor, color: C.tx2 },
  diferencia: { marginTop: 6, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: C.senal },
  difCampo: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.tx },
  difAntes: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx3, textDecorationLine: 'line-through' },
  difAhora: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx },
  botonTonal: { minHeight: UI.boton, borderRadius: R.m, backgroundColor: C.ton2, alignItems: 'center', justifyContent: 'center' },
  botonTonalTxt: { fontFamily: F.semi, fontSize: 16, lineHeight: 21, color: C.tx },

  cartel: { marginTop: 6, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, minHeight: 112,
    borderRadius: R.xl, backgroundColor: C.s2, borderWidth: 1, borderColor: C.bd, overflow: 'hidden', ...E.e2 },
  cartelBrillo: { position: 'absolute', width: 260, height: 260, borderRadius: 130, right: -90, top: -120, backgroundColor: C.senal20 },
  cartelPlay: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  cartelSobre: { fontFamily: F.semi, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase', color: C.senal },
  cartelTit: { fontFamily: F.negrita, fontSize: 21, lineHeight: 26, letterSpacing: -0.3, color: C.tx, marginTop: 2 },
  cartelTxt: { ...T.menor, color: C.tx2, marginTop: 4 },

  // La fila llega a los bordes de la pantalla (Inicio tiene margen a los lados).
  paraTi: { marginTop: 20, marginHorizontal: -UI.margen },
  paraTiTit: { ...T.seccion, color: C.tx, paddingHorizontal: UI.margen },
  paraTiFila: { gap: 10, paddingHorizontal: UI.margen, paddingTop: 10 },
  tarjeta: { width: 200, padding: 14, borderRadius: R.l, backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd },
  tarjetaIco: { width: 40, height: 40, borderRadius: R.m, backgroundColor: C.senalT, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  tarjetaSobre: { fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.senal },
  tarjetaTit: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, color: C.tx, marginTop: 2 },
  tarjetaTxt: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx2, marginTop: 4 },

  fab: { position: 'absolute', right: 16, width: 58, height: 58, borderRadius: 29, backgroundColor: C.senal,
    alignItems: 'center', justifyContent: 'center', ...E.e2, elevation: 6 },

  pantalla: { flex: 1, backgroundColor: C.noche },
  chatCab: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.bd },
  volver: { width: 44, height: 44, borderRadius: R.p, alignItems: 'center', justifyContent: 'center' },
  chatAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  chatTit: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, color: C.tx },
  chatSub: { ...T.menor, fontSize: 12, lineHeight: 16, color: C.tx3 },
  chatCuerpo: { padding: UI.margen, gap: 12, paddingBottom: 24 },
  chatAviso: { ...T.menor, fontSize: 12, lineHeight: 17, color: C.tx3, textAlign: 'center', paddingHorizontal: 8 },
  burbujaYo: { alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: C.senal, borderRadius: 18, borderBottomRightRadius: 6, paddingVertical: 10, paddingHorizontal: 14 },
  burbujaYoTxt: { fontFamily: F.media, fontSize: 16, lineHeight: 22, color: C.enSenal },
  burbujaRw: { alignSelf: 'flex-start', maxWidth: '92%', backgroundColor: C.s1, borderRadius: 18, borderBottomLeftRadius: 6, padding: 14, gap: 8,
    borderWidth: 1, borderColor: C.bd },
  burbujaRwTxt: { fontFamily: F.regular, fontSize: 16, lineHeight: 23, color: C.tx },
  lineas: { gap: 4 },
  linea: { ...T.menor, fontSize: 14, lineHeight: 20, color: C.tx2 },
  ficha: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: R.m, backgroundColor: C.ton },
  fichaDescartada: { borderLeftWidth: 3, borderLeftColor: C.coral || '#FF7A6B' },
  fichaTipo: { fontFamily: F.semi, fontSize: 11, lineHeight: 14, letterSpacing: 0.5, textTransform: 'uppercase', color: C.tx3 },
  fichaTit: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.tx },
  fichaSub: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx2 },
  accion: { minHeight: 44, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  accionTxt: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.enSenal },
  chips: { gap: 8, paddingHorizontal: UI.margen, paddingVertical: 8 },
  chip: { minHeight: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: C.ton2, justifyContent: 'center' },
  chipTxt: { fontFamily: F.media, fontSize: 14, lineHeight: 18, color: C.tx },
  entrada: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: UI.margen, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.bd },
  campo: { flex: 1, minHeight: 46, borderRadius: 23, backgroundColor: C.ton2, paddingHorizontal: 16, color: C.tx, fontFamily: F.regular, fontSize: 16 },
  enviar: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },

  celFondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  celTarjeta: { width: '100%', maxWidth: 360, backgroundColor: C.s2, borderRadius: 24, padding: 26, alignItems: 'center', borderWidth: 1, borderColor: C.bd, ...E.e2 },
  celInsignia: { width: 96, height: 96, borderRadius: 48, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  celSobre: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, letterSpacing: 0.6, textTransform: 'uppercase', color: C.senal, marginTop: 18 },
  celTit: { fontFamily: F.negrita, fontSize: 24, lineHeight: 30, color: C.tx, textAlign: 'center', marginTop: 6 },
  celTxt: { ...T.cuerpo, color: C.tx2, textAlign: 'center', marginTop: 8 },
  celBoton: { alignSelf: 'stretch', minHeight: 50, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  celBotonTxt: { fontFamily: F.semi, fontSize: 17, lineHeight: 22, color: C.enSenal },

  vacio: { ...T.menor, color: C.tx2 },
  seguido: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.bd },
  quitar: { minHeight: 36, paddingHorizontal: 12, borderRadius: R.m, backgroundColor: C.ton2, justifyContent: 'center' },
  quitarTxt: { fontFamily: F.semi, fontSize: 14, color: C.tx },
});
