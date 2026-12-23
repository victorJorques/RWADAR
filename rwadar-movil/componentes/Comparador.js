/* ---------------------------------------------------------------------
   El comparador de plataformas, como la web (07/12/2026)
   ---------------------------------------------------------------------
   Víctor, 07/12/2026: «te he pedido que sean exactamente iguales todas…
   apáñate». En la web el «+» de cada tarjeta de plataforma añade a la
   comparación (hasta tres), abajo sale una barra con las elegidas y
   «Comparar» abre la tabla «Comparativa». La app lo abría en el navegador:
   ahora lo tiene dentro. Es `renderCmpBar`, `minimoPlataformaTexto` y
   `openCompare` de rwadar-site/assets/rwadar-20260820.js.

   Seguir una plataforma no se pierde: está en su ficha, como en la web.
   --------------------------------------------------------------------- */
import React from 'react';
import { Modal, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, View, useIdioma } from './Idioma';
import { traducir } from '../lib/idioma';
import { C, COLOR_CATEGORIA, F, R, T, UI, iniciales } from '../lib/tema';
import { AVISO_TOPE_COMPARAR, TOPE_COMPARAR, alternarComparada, minimoPlataformaTexto } from '../lib/comparar-plataformas';
import { etiquetaEstadoVerificacionLocal, fechaVerificacionLocalVisible } from '../lib/verificacion-local';
import { etiquetaAcceso } from '../lib/filtros-plataformas';
import { ESTADOS_PAIS, datosOferta, estadoOfertaPais } from './TarjetaOferta';

export { AVISO_TOPE_COMPARAR, TOPE_COMPARAR, alternarComparada, minimoPlataformaTexto };

const ROTULO = 96;

function Sigla({ p, lado = 28 }) {
  return (
    <View style={[e.sigla, { width: lado, height: lado, backgroundColor: COLOR_CATEGORIA[p.categoria] || C.tx2 }]}>
      <Text noTraducir style={e.siglaTxt}>{iniciales(p.nombre)}</Text>
    </View>
  );
}

/* La barra de abajo: las elegidas, cuántas van, «Comparar» y la ✕ que la vacía. */
export function BarraComparar({ plataformas = [], onComparar, onVaciar }) {
  useIdioma();
  if (!plataformas.length) return null;
  const listo = plataformas.length >= 2;
  return (
    <View style={e.barra} accessibilityLiveRegion="polite">
      <View style={e.barraSiglas}>{plataformas.filter((p) => p.nombre).map((p) => <Sigla key={p.slug} p={p} />)}</View>
      <Text noTraducir style={e.barraTxt} numberOfLines={1}>
        {traducir(plataformas.length === 1 ? '1 seleccionada · elige otra' : `${plataformas.length} seleccionadas`)}
      </Text>
      <Pressable onPress={onComparar} disabled={!listo} style={({ pressed }) => [e.barraIr, !listo && e.barraIrOff, pressed && e.pulsado]}
        accessibilityRole="button" accessibilityState={{ disabled: !listo }}>
        <Text style={e.barraIrTxt}>Comparar</Text>
      </Pressable>
      <Pressable onPress={onVaciar} hitSlop={6} style={({ pressed }) => [e.barraX, pressed && e.pulsado]}
        accessibilityRole="button" accessibilityLabel="Vaciar la comparación">
        <Text noTraducir style={e.barraXTxt}>✕</Text>
      </Pressable>
    </View>
  );
}

/* La tabla «Comparativa»: una columna por plataforma y las mismas filas de la web. */
export function Comparativa({ visible, plataformas = [], ofertas = [], onCerrar, onAbrirEnlace }) {
  useIdioma();
  /* Con dos caben las dos columnas en la pantalla; con tres se desliza de lado. */
  const { width: anchoPantalla } = useWindowDimensions();
  const columna = { width: Math.max(128, Math.floor((anchoPantalla - 2 * UI.margen - ROTULO - 2) / Math.max(1, plataformas.length))) };
  const estado = (p, campo, respaldo) => (p.verificacionLocal?.[campo] ? (
    <View>
      <Text style={e.estado}>{etiquetaEstadoVerificacionLocal(p.verificacionLocal[campo].estado)}</Text>
      {p.verificacionLocal[campo].detalle ? <Text noTraducir idiomaOriginal="es-ES" style={e.nota}>{p.verificacionLocal[campo].detalle}</Text> : null}
    </View>
  ) : respaldo);
  const minimo = (p) => {
    const m = minimoPlataformaTexto(p, ofertas);
    return typeof m === 'string' ? <Text style={e.dato}>{m}</Text>
      : <Text noTraducir style={e.dato}>{traducir(`${m.desde ? 'Desde ' : ''}${m.texto}`)}</Text>;
  };
  const filas = [
    ['Tipo de activo', (p) => <Text style={e.dato}>{p.categoria}</Text>],
    ['Tipo de empresa', (p) => <Text style={e.dato}>{p.actor}</Text>],
    ['Región y normativa', (p) => <Text style={e.dato}>{p.region}</Text>],
    ['Estado de acceso', (p) => estado(p, 'acceso', <Text style={e.dato}>{etiquetaAcceso(p.acceso)}</Text>)],
    ['Mínimo', minimo],
    ['Blockchains', (p) => <Text noTraducir style={e.dato}>{p.cadenas || '—'}</Text>],
    ['Licencia o registro', (p) => estado(p, 'licenciaRegistro', <Text noTraducir idiomaOriginal="es-ES" style={e.nota}>{p.aval}</Text>)],
    ['Actividad', (p) => estado(p, 'estadoOperativo', <Text noTraducir idiomaOriginal="es-ES" style={e.nota}>{p.nota}</Text>)],
    ['Avisos importantes', (p) => (p.verificacionLocal?.alertasCriticas?.length
      ? p.verificacionLocal.alertasCriticas.map((a, i) => <Text key={i} noTraducir idiomaOriginal="es-ES" style={e.alerta}>{a.detalle}</Text>)
      : <Text noTraducir style={e.dato}>—</Text>)],
    ['Revisión', (p) => <Text noTraducir style={e.dato}>{p.verificacionLocal ? fechaVerificacionLocalVisible(p.verificacionLocal.verificadoEl) : '—'}</Text>],
    ['', (p) => (/^https:\/\//.test(p.web || '') ? (
      <Pressable onPress={() => onAbrirEnlace?.(p.web)} hitSlop={8} accessibilityRole="link"
        accessibilityLabel={`${traducir('Abrir')} ${p.nombre}`}>
        <Text noTraducir style={e.enlace}>{`${traducir('Abrir')} ↗`}</Text>
      </Pressable>
    ) : <Text noTraducir style={e.dato}>—</Text>)],
  ];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar}>
      <SafeAreaProvider>
        <SafeAreaView style={e.hoja} edges={['top', 'bottom']}>
          <View style={e.cab}>
            <Text style={e.cabTit} accessibilityRole="header">Comparativa</Text>
            <Pressable onPress={onCerrar} style={({ pressed }) => [e.cerrar, pressed && e.pulsado]}
              accessibilityRole="button" accessibilityLabel="Cerrar"><Text noTraducir style={e.cerrarTxt}>✕</Text></Pressable>
          </View>
          <ScrollView contentContainerStyle={e.cuerpo}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View style={e.tabla}>
                <View style={e.fila}>
                  <View style={[e.celda, e.celdaRotulo, e.celdaCab]} />
                  {plataformas.map((p) => (
                    <View key={p.slug} style={[e.celda, columna, e.celdaCab, e.celdaNombre]}>
                      <Sigla p={p} lado={26} />
                      <Text noTraducir idiomaOriginal="es-ES" style={e.nombre}>{p.nombre}</Text>
                    </View>
                  ))}
                </View>
                {filas.map(([rotulo, pintar], f) => (
                  <View key={rotulo || 'enlace'} style={e.fila}>
                    <View style={[e.celda, e.celdaRotulo, f === filas.length - 1 && e.celdaFinal]}>
                      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
                    </View>
                    {plataformas.map((p) => (
                      <View key={p.slug} style={[e.celda, columna, f === filas.length - 1 && e.celdaFinal]}>{pintar(p)}</View>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

/* Comparar ofertas (23/12/2026), como /comparar/ de la web: hasta tres, con lo que
   dice la fuente de cada una. Los datos, de las mismas funciones que la tarjeta. */
export function ComparativaOfertas({ visible, ofertas = [], catalogoCaducado = false, onCerrar, onAbrirOferta }) {
  useIdioma();
  const { width: anchoPantalla } = useWindowDimensions();
  const columna = { width: Math.max(128, Math.floor((anchoPantalla - 2 * UI.margen - ROTULO - 2) / Math.max(1, ofertas.length))) };
  const datos = new Map(ofertas.map((o) => [o.slug, datosOferta(o, { catalogoCaducado })]));
  const dato = (o, campo) => (datos.get(o.slug).vencida ? 'Cifras por actualizar' : datos.get(o.slug)[campo]);
  const filas = [
    ['Tu país', (o) => { const s = ESTADOS_PAIS[estadoOfertaPais(o, { catalogoCaducado })]; return <Text style={[e.estado, { color: s.color }]}>{s.texto}</Text>; }],
    ['Tipo de activo', (o) => <Text style={e.dato}>{o.categoria}</Text>],
    ['Mínimo', (o) => <Text style={e.dato}>{dato(o, 'minimo')}</Text>],
    ['Coste', (o) => <Text style={e.dato}>{dato(o, 'coste')}</Text>],
    ['Cómo recuperar el dinero', (o) => <Text style={e.dato}>{dato(o, 'salida')}</Text>],
    ['Revisión', (o) => <Text noTraducir style={e.dato}>{datos.get(o.slug).revisada || '—'}</Text>],
    ['', (o) => (
      <Pressable onPress={() => onAbrirOferta?.(o)} hitSlop={8} accessibilityRole="button" noTraducir accessibilityLabel={`${traducir('Ver ficha de')} ${o.titulo}`}>
        <Text style={e.enlace}>Ver ficha</Text>
      </Pressable>
    )],
  ];
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar}>
      <SafeAreaProvider>
        <SafeAreaView style={e.hoja} edges={['top', 'bottom']}>
          <View style={e.cab}>
            <Text style={e.cabTit} accessibilityRole="header">Comparar ofertas</Text>
            <Pressable onPress={onCerrar} style={({ pressed }) => [e.cerrar, pressed && e.pulsado]}
              accessibilityRole="button" accessibilityLabel="Cerrar"><Text noTraducir style={e.cerrarTxt}>✕</Text></Pressable>
          </View>
          <ScrollView contentContainerStyle={e.cuerpo}>
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View style={e.tabla}>
                <View style={e.fila}>
                  <View style={[e.celda, e.celdaRotulo, e.celdaCab]} />
                  {ofertas.map((o) => (
                    <View key={o.slug} style={[e.celda, columna, e.celdaCab]}>
                      <Text noTraducir idiomaOriginal="es-ES" style={e.nombre}>{o.titulo}</Text>
                      <Text noTraducir idiomaOriginal="es-ES" style={e.nota}>{o.plataformaNombre}</Text>
                    </View>
                  ))}
                </View>
                {filas.map(([rotulo, pintar], f) => (
                  <View key={rotulo || 'ficha'} style={e.fila}>
                    <View style={[e.celda, e.celdaRotulo, f === filas.length - 1 && e.celdaFinal]}>
                      {rotulo ? <Text style={e.rotulo}>{rotulo}</Text> : null}
                    </View>
                    {ofertas.map((o) => <View key={o.slug} style={[e.celda, columna, f === filas.length - 1 && e.celdaFinal]}>{pintar(o)}</View>)}
                  </View>
                ))}
              </View>
            </ScrollView>
            <Text style={e.nota}>No es una recomendación de inversión · RWAdar no recibe dinero de las inversiones.</Text>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const e = StyleSheet.create({
  pulsado: { opacity: 0.7 },
  sigla: { borderRadius: R.s, alignItems: 'center', justifyContent: 'center' },
  siglaTxt: { fontFamily: F.negrita, fontSize: 10, lineHeight: 13, color: C.s0 },
  // .cmpbar: flota sobre la lista, encima de la barra de pestañas.
  barra: {
    position: 'absolute', left: 12, right: 12, bottom: 10, minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingLeft: 12, paddingRight: 6, borderRadius: R.l, backgroundColor: C.s3, borderWidth: 1, borderColor: C.bd,
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
  barraSiglas: { flexDirection: 'row', gap: 4 },
  barraTxt: { flex: 1, minWidth: 0, fontFamily: F.media, fontSize: 13, lineHeight: 18, color: C.tx },
  barraIr: { minHeight: 44, paddingHorizontal: 16, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  barraIrOff: { opacity: 0.45 },
  barraIrTxt: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.s0 },
  barraX: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  barraXTxt: { fontSize: 15, color: C.tx2 },
  // .modal «Comparativa» y su tabla .comp.
  hoja: { flex: 1, backgroundColor: C.s0 },
  cab: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: UI.margen, paddingRight: 6, borderBottomWidth: 1, borderBottomColor: C.bd },
  cabTit: { ...T.seccion, color: C.tx },
  cerrar: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  cerrarTxt: { fontSize: 18, color: C.tx },
  cuerpo: { padding: UI.margen, paddingBottom: 32 },
  tabla: { borderRadius: R.m, borderWidth: 1, borderColor: C.bd, overflow: 'hidden' },
  fila: { flexDirection: 'row' },
  celda: { padding: 10, backgroundColor: C.s1, borderBottomWidth: 1, borderRightWidth: 1, borderColor: C.bd, gap: 4 },
  celdaRotulo: { width: ROTULO, backgroundColor: C.s0 },
  celdaCab: { backgroundColor: C.s0 },
  celdaNombre: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  celdaFinal: { borderBottomWidth: 0 },
  nombre: { flex: 1, minWidth: 0, fontFamily: F.negrita, fontSize: 14.5, lineHeight: 19, color: C.tx },
  rotulo: { fontFamily: F.media, fontSize: 12, lineHeight: 17, color: C.tx2 },
  dato: { fontFamily: F.regular, fontSize: 14, lineHeight: 20, color: C.tx },
  estado: { fontFamily: F.semi, fontSize: 14, lineHeight: 20, color: C.tx },
  nota: { fontFamily: F.regular, fontSize: 12.5, lineHeight: 18, color: C.tx2 },
  alerta: { fontFamily: F.regular, fontSize: 12.5, lineHeight: 18, color: C.coral },
  enlace: { fontFamily: F.semi, fontSize: 14, lineHeight: 20, color: C.senal },
});
