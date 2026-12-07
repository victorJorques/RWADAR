/* ---------------------------------------------------------------------
   Plataformas: «Fichas | Tabla», «Filtros» y la tabla, como la web móvil
   ---------------------------------------------------------------------
   Víctor, 07/12/2026: «toda la app, no dejes ninguna pestaña ni ninguna
   parte por copiar». Lo que la pestaña Plataformas de la web del móvil
   tenía y la app no:

   · el segmentado «Fichas | Tabla» junto al título (web: .vista);
   · el botón «Filtros» a la derecha del buscador, con la cifra de filtros
     puestos (web: #movilFiltrosToggle);
   · el panel con cuatro desplegables y «Limpiar filtros» (web:
     #movilFiltrosAvanzados): región, tipo de inversor, mínimo y orden;
   · y la tabla «tipo de activo × quién puede entrar» (web: #matrix), que se
     mueve hacia los lados y abre la ficha al tocar un nombre.

   Solo dibujan. Qué se filtra y cómo se ordena lo decide
   lib/filtros-plataformas.js, con la misma regla que la web.
   --------------------------------------------------------------------- */
import React, { useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Pressable, ScrollView, Text, View } from './Idioma';
import { C, COLOR_CATEGORIA, F, R, T, UI, iniciales } from '../lib/tema';
import {
  ACCESOS, ORDENES_PLATAFORMAS, TICKETS, etiquetaAcceso, etiquetaTicket, filtrosActivos, matrizPlataformas,
} from '../lib/filtros-plataformas';

/* «Fichas | Tabla»: el segmentado de la web, con la opción elegida en relieve. */
export function VistaPlataformas({ vista = 'fichas', onCambiar }) {
  const opcion = (valor, texto) => (
    <Pressable key={valor} onPress={() => { if (valor !== vista) onCambiar?.(valor); }}
      style={({ pressed }) => [e.vistaBoton, vista === valor && e.vistaBotonOn, pressed && vista !== valor && e.vistaBotonPulsado]}
      accessibilityRole="button" accessibilityState={{ selected: vista === valor }}>
      <Text style={[e.vistaTxt, vista === valor && e.vistaTxtOn]}>{texto}</Text>
    </Pressable>
  );
  return (
    <View style={e.vista} accessibilityLabel="Vista">
      {opcion('fichas', 'Fichas')}
      {opcion('tabla', 'Tabla')}
    </View>
  );
}

/* El botón «Filtros»: en verde cuando el panel está abierto o hay algún filtro. */
export function BotonFiltros({ abierto = false, filtros, onPress }) {
  const activos = filtrosActivos(filtros);
  const encendido = abierto || activos > 0;
  const color = encendido ? C.senal : C.tx2;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [e.filtrosBoton, encendido && e.filtrosBotonOn, pressed && e.pulsado]}
      accessibilityRole="button" accessibilityState={{ expanded: abierto }}
      accessibilityLabel="Filtros" accessibilityValue={activos ? { text: String(activos) } : undefined}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" accessible={false}>
        <Path d="M4 7h10M18 7h2M10 17H4M20 17h-6" stroke={color} strokeWidth={1.75} strokeLinecap="round" />
        <Circle cx={16} cy={7} r={2} stroke={color} strokeWidth={1.75} />
        <Circle cx={12} cy={17} r={2} stroke={color} strokeWidth={1.75} />
      </Svg>
      <Text style={[e.filtrosTxt, encendido && e.filtrosTxtOn]}>Filtros</Text>
      {activos ? <View style={e.filtrosCifra}><Text noTraducir style={e.filtrosCifraTxt}>{activos}</Text></View> : null}
    </Pressable>
  );
}

/* Un desplegable como el <select> de la web: el botón enseña lo elegido y al
   tocarlo sube una hoja con las opciones. */
function Desplegable({ titulo, valor, opciones, onCambiar }) {
  const [abierto, setAbierto] = useState(false);
  const elegida = opciones.find(([v]) => v === valor) || opciones[0];
  const elegir = (v) => { setAbierto(false); if (v !== valor) onCambiar?.(v); };
  return (
    <View style={e.desplegable}>
      <Pressable onPress={() => setAbierto(true)} style={({ pressed }) => [e.selector, pressed && e.pulsado]}
        accessibilityRole="button" accessibilityLabel={titulo} accessibilityValue={{ text: elegida[1] }}>
        <Text style={e.selectorTxt} numberOfLines={1}>{elegida[1]}</Text>
        <Text noTraducir style={e.selectorFlecha} accessible={false} importantForAccessibility="no">▾</Text>
      </Pressable>
      <Modal visible={abierto} animationType="slide" transparent onRequestClose={() => setAbierto(false)}>
        <View style={e.fondo}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAbierto(false)}
            accessible={false} importantForAccessibility="no" />
          <View style={e.hoja} accessibilityViewIsModal>
            <View style={e.hojaCab}>
              <Text style={e.hojaTit} accessibilityRole="header">{titulo}</Text>
              <Pressable onPress={() => setAbierto(false)} style={({ pressed }) => [e.cerrar, pressed && e.pulsado]}
                accessibilityRole="button" accessibilityLabel="Cerrar"><Text noTraducir style={e.cerrarTxt}>×</Text></Pressable>
            </View>
            <ScrollView style={e.hojaLista} accessibilityRole="radiogroup" accessibilityLabel={titulo}>
              {opciones.map(([v, texto]) => (
                <Pressable key={v || 'todas'} onPress={() => elegir(v)}
                  style={({ pressed }) => [e.opcion, v === valor && e.opcionOn, pressed && e.pulsado]}
                  accessibilityRole="radio" accessibilityState={{ checked: v === valor }}>
                  <Text style={[e.opcionTxt, v === valor && e.opcionTxtOn]}>{texto}</Text>
                  {v === valor ? <Text noTraducir style={e.opcionMarca} accessible={false} importantForAccessibility="no">✓</Text> : null}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* El panel de filtros: dos por fila y «Limpiar filtros» debajo, con su raya. */
export function PanelFiltrosPlataformas({ filtros, orden, regiones = [], onFiltros, onOrden, onLimpiar }) {
  const poner = (clave) => (valor) => onFiltros?.({ ...filtros, [clave]: valor });
  return (
    <View style={e.panel}>
      <View style={e.panelFila}>
        <Desplegable titulo="Filtrar por región" valor={filtros.region} onCambiar={poner('region')}
          opciones={[['', 'Región: todas'], ...regiones.map((r) => [r, r])]} />
        <Desplegable titulo="Filtrar por tipo de inversor" valor={filtros.acceso} onCambiar={poner('acceso')}
          opciones={[['', 'Tipo de inversor: todos'], ...ACCESOS.map((a) => [a, etiquetaAcceso(a)])]} />
      </View>
      <View style={e.panelFila}>
        <Desplegable titulo="Filtrar por mínimo de inversión" valor={filtros.ticket} onCambiar={poner('ticket')}
          opciones={[['', 'Mínimo: cualquiera'], ...TICKETS.map((t) => [t, etiquetaTicket(t)])]} />
        <Desplegable titulo="Ordenar plataformas" valor={orden} onCambiar={onOrden} opciones={ORDENES_PLATAFORMAS} />
      </View>
      <Pressable onPress={onLimpiar} style={({ pressed }) => [e.limpiar, pressed && e.limpiarPulsado]} accessibilityRole="button">
        <Text style={e.limpiarTxt}>Limpiar filtros</Text>
      </Pressable>
    </View>
  );
}

/* La tabla. Se mueve hacia los lados entera, como en la web; las filas son
   filas de verdad, así cada celda mide lo que la más alta de su fila. */
export function TablaPlataformas({ plataformas = [], onAbrir }) {
  const { columnas, filas } = matrizPlataformas(plataformas);
  return (
    <ScrollView horizontal style={e.tablaCaja} contentContainerStyle={e.tablaDentro}
      showsHorizontalScrollIndicator accessibilityLabel="Tabla">
      <View style={e.tabla}>
        <View style={e.tablaFila}>
          <View style={[e.celda, e.celdaTitulo, e.celdaCab]}>
            <Text style={e.cabTxt}>Tipo de activo ↓</Text>
            <Text style={e.cabTxt}>/ Quién puede entrar →</Text>
          </View>
          {columnas.map((col, i) => (
            <View key={col.acceso || 'sin'} style={[e.celda, e.celdaCab, i === columnas.length - 1 && e.celdaUltima]}>
              <Text style={e.cabTxt}>{col.titulo}</Text>
            </View>
          ))}
        </View>
        {filas.map((fila, f) => (
          <View key={fila.categoria} style={e.tablaFila}>
            <View style={[e.celda, e.celdaTitulo, f === filas.length - 1 && e.celdaFinal]}>
              <Text style={e.filaTit} accessibilityRole="header">{fila.categoria}</Text>
            </View>
            {fila.celdas.map((lista, i) => (
              <View key={columnas[i].acceso || 'sin'}
                style={[e.celda, e.celdaDatos, i === columnas.length - 1 && e.celdaUltima, f === filas.length - 1 && e.celdaFinal]}>
                {lista.length ? lista.map((p) => (
                  <Pressable key={p.slug} onPress={() => onAbrir?.(p)} style={({ pressed }) => [e.pildora, pressed && e.pulsado]}
                    accessibilityRole="button" accessibilityLabel={p.nombre}>
                    <View style={[e.sigla, { backgroundColor: COLOR_CATEGORIA[p.categoria] || C.tx2 }]}>
                      <Text noTraducir style={e.siglaTxt}>{iniciales(p.nombre)}</Text>
                    </View>
                    <Text noTraducir style={e.pildoraTxt}>{p.nombre}</Text>
                  </Pressable>
                )) : <Text noTraducir style={e.nada}>—</Text>}
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const ANCHO_TITULO = 164;
const ANCHO_COLUMNA = 142;

const e = StyleSheet.create({
  pulsado: { opacity: 0.7 },
  // .vista: caja tonal con 2 px de aire; cada opción, 44 px de alto.
  vista: { flexDirection: 'row', gap: 2, padding: 2, borderRadius: R.m, backgroundColor: C.ton },
  vistaBoton: { minHeight: 44, minWidth: 62, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, borderRadius: 10 },
  vistaBotonOn: { backgroundColor: C.s3 },
  vistaBotonPulsado: { backgroundColor: C.ton2 },
  vistaTxt: { fontFamily: F.media, fontSize: 13, lineHeight: 16, color: C.tx2 },
  vistaTxtOn: { fontFamily: F.semi, color: C.tx },
  // .movil-filtros-toggle: 102 × 48, gris; en verde si está abierto o hay filtros.
  filtrosBoton: {
    minWidth: 102, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingHorizontal: 14, borderRadius: R.m, backgroundColor: C.ton,
  },
  filtrosBotonOn: { backgroundColor: C.senalT },
  filtrosTxt: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.tx2 },
  filtrosTxtOn: { color: C.senal },
  filtrosCifra: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: C.senal },
  filtrosCifraTxt: { fontFamily: F.negrita, fontSize: 11, lineHeight: 14, color: C.s0 },
  // .filtros-avanzados.abiertos: rejilla de dos columnas dentro de una caja con borde.
  panel: { borderRadius: R.m, borderWidth: 1, borderColor: C.bd, backgroundColor: C.s1, padding: 8, gap: 8, marginBottom: 12 },
  panelFila: { flexDirection: 'row', gap: 8 },
  desplegable: { flex: 1, minWidth: 0 },
  selector: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12,
    borderRadius: R.m, backgroundColor: C.ton,
  },
  selectorTxt: { flex: 1, minWidth: 0, fontFamily: F.regular, fontSize: 15, lineHeight: 21, color: C.tx },
  selectorFlecha: { fontSize: 13, lineHeight: 17, color: C.tx2 },
  limpiar: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderTopWidth: 1, borderTopColor: C.bd, borderRadius: R.s },
  limpiarPulsado: { backgroundColor: C.senalT },
  limpiarTxt: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.senal },
  // La hoja de opciones, la misma de «Ordenar por» en Ofertas.
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  hoja: { maxHeight: '80%', backgroundColor: C.s2, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: UI.margen, paddingBottom: 28 },
  hojaCab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  hojaTit: { ...T.seccion, flex: 1, fontSize: 17, lineHeight: 23, color: C.tx },
  hojaLista: { flexGrow: 0 },
  cerrar: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  cerrarTxt: { fontSize: 28, color: C.tx },
  opcion: {
    minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10,
    paddingHorizontal: 12, borderRadius: R.m,
  },
  opcionOn: { backgroundColor: C.senalT },
  opcionTxt: { flex: 1, fontFamily: F.regular, fontSize: 16, lineHeight: 22, color: C.tx },
  opcionTxtOn: { fontFamily: F.semi, color: C.senal },
  opcionMarca: { fontSize: 18, color: C.senal },
  // .matriz / .tabla: se sale hasta los bordes de la pantalla y se mueve de lado.
  tablaCaja: { marginHorizontal: -UI.margen, marginBottom: 24 },
  tablaDentro: { paddingHorizontal: UI.margen },
  tabla: { borderRadius: R.m, borderWidth: 1, borderColor: C.bd, overflow: 'hidden' },
  tablaFila: { flexDirection: 'row' },
  celda: { width: ANCHO_COLUMNA, padding: 13, backgroundColor: C.s1, borderBottomWidth: 1, borderRightWidth: 1, borderColor: C.bd },
  celdaTitulo: { width: ANCHO_TITULO, backgroundColor: C.s0 },
  celdaCab: { backgroundColor: C.s0, justifyContent: 'center' },
  celdaDatos: { gap: 6, alignItems: 'flex-start' },
  celdaUltima: { borderRightWidth: 0 },
  celdaFinal: { borderBottomWidth: 0 },
  cabTxt: { fontFamily: F.media, fontSize: 12, lineHeight: 17, color: C.tx2 },
  filaTit: { fontFamily: F.negrita, fontSize: 14.5, lineHeight: 20, color: C.tx },
  // .mm: pastilla con las iniciales en el color de la categoría y el nombre.
  pildora: {
    maxWidth: '100%', minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingLeft: 6, paddingRight: 11, paddingVertical: 5, borderRadius: R.p, backgroundColor: C.ton,
  },
  sigla: { width: 21, height: 21, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  siglaTxt: { fontFamily: F.negrita, fontSize: 9, lineHeight: 12, color: C.s0 },
  pildoraTxt: { flexShrink: 1, fontFamily: F.media, fontSize: 13, lineHeight: 16, color: C.tx, textAlign: 'center' },
  nada: { fontFamily: F.regular, fontSize: 14, lineHeight: 20, color: C.tx3 },
});
