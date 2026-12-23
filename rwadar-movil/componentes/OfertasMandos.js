/* ---------------------------------------------------------------------
   Los mandos de la pestaña Ofertas, como en la web móvil (07/12/2026)
   ---------------------------------------------------------------------
   Víctor, 07/12/2026: «Usa la versión de mi iPhone y pon todas las versiones
   móviles como está» y «toda la app, no dejes ninguna pestaña ni ninguna
   parte por copiar». Aquí están las piezas que la pestaña Ofertas de la app
   no tenía con el dibujo de la web (#emisiones en rwadar-site):

   · la línea de entrada «Ofertas específicas · Cada una con su fuente…»;
   · «Ordenar por» como un desplegable, con «¿Cómo ordenamos?» al lado;
   · las categorías en pastillas que saltan de línea («Todas», Inmobiliario…);
   · los títulos de bloque («Destacada · …», «Selección RWAdar · …», «Otras
     ofertas principales») y la nota de la destacada con «Qué significa»;
   · el encabezado de Reventa y Próximas («N de M ofertas»);
   · y el aviso de «Ninguna oferta coincide» con «Borrar búsqueda».

   Las medidas salen del CSS móvil de la web, pasadas a las fichas del tema.
   Solo dibujan: qué ofertas se ven y en qué orden lo sigue decidiendo App.js.
   --------------------------------------------------------------------- */
import React, { useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { Pressable, Text, View, useIdioma } from './Idioma';
import { C, COLOR_CATEGORIA, F, R, T, UI } from '../lib/tema';
import { OFERTA_DESTACADA } from '../lib/destacadas';
import { textosInicio } from '../lib/inicio-contenido';
import { URL_COLABORADORAS } from './Colaboradoras';

/* Los órdenes del selector de la web, con su mismo texto. */
export const ORDENES_OFERTAS = Object.freeze([
  ['parati', 'Recomendado para ti'],
  ['nuevas', 'Más nuevas primero'],
  ['aldia', 'Las más al día primero'],
  ['rent', 'Rentabilidad publicada (mayor primero)'],
  ['min', 'Mínimo en euros (menor primero)'],
  ['az', 'Empresa (A-Z)'],
]);

/* «¿Cómo ordenamos?», tal cual lo dice la web. */
export const COMO_ORDENAMOS = 'El orden inicial prioriza las referencias con condiciones actuales documentadas; después, las fuentes en conflicto, las que no se pudieron confirmar y las pendientes de revisión. Dentro de cada grupo usamos la fecha de consulta de la fuente y el nombre. Los pagos no influyen en el orden. Un precio por token no equivale al mínimo para entrar.';

/* Nombres cortos de las pastillas, los mismos de la web y de Plataformas. */
const CATEGORIA_CORTA = Object.freeze({
  'Crédito privado': 'Crédito', 'Tesoro y fondos': 'Tesoro', 'Acciones y capital privado': 'Acciones',
});
export const nombreCortoCategoria = (categoria) => CATEGORIA_CORTA[categoria] || categoria;

/* Las categorías que tienen alguna oferta en todo el catálogo, en el orden
   de siempre (el de los colores). No cambian al pasar de Principales a
   Reventa, como en la web. */
export function categoriasDeOfertas(ofertas = []) {
  const presentes = new Set((Array.isArray(ofertas) ? ofertas : []).map((o) => o && o.categoria).filter(Boolean));
  return Object.keys(COLOR_CATEGORIA).filter((categoria) => presentes.has(categoria));
}

/* «Ofertas específicas · Cada una con su fuente, su fecha y lo que no hemos podido comprobar.» */
export function IntroOfertas() {
  return (
    <Text style={e.intro}>
      <Text style={e.introMarca}>Ofertas específicas</Text>
      {' · '}
      <Text>Cada una con su fuente, su fecha y lo que no hemos podido comprobar.</Text>
    </Text>
  );
}

/* «Ordenar por»: un desplegable como el <select> de la web y, a su derecha,
   «¿Cómo ordenamos?», que enseña debajo la explicación del orden elegido. */
export function OrdenOfertas({ orden, onCambiar, criteriosAbiertos = false, onAlternarCriterios, explicacion = '' }) {
  const [abierto, setAbierto] = useState(false);
  const elegido = (ORDENES_OFERTAS.find(([valor]) => valor === orden) || ORDENES_OFERTAS[0])[1];
  const elegir = (valor) => { setAbierto(false); if (valor !== orden) onCambiar?.(valor); };
  return (
    <View style={e.orden}>
      <Text style={e.ordenEtiqueta}>Ordenar por</Text>
      <View style={e.ordenFila}>
        <Pressable onPress={() => setAbierto(true)} style={({ pressed }) => [e.ordenBoton, pressed && e.pulsado]}
          accessibilityRole="button" accessibilityLabel="Ordenar por" accessibilityValue={{ text: elegido }}>
          <Text style={e.ordenBotonTxt} numberOfLines={1}>{elegido}</Text>
          <Text noTraducir style={e.ordenFlecha} accessible={false} importantForAccessibility="no">▾</Text>
        </Pressable>
        <Pressable onPress={onAlternarCriterios} style={({ pressed }) => [e.criterios, pressed && e.criteriosPulsado]}
          accessibilityRole="button" accessibilityLabel="¿Cómo ordenamos?" accessibilityState={{ expanded: criteriosAbiertos }}>
          <Text style={e.criteriosTxt}>¿Cómo ordenamos?</Text>
        </Pressable>
      </View>
      {criteriosAbiertos && explicacion ? <Text style={e.criteriosCaja}>{explicacion}</Text> : null}
      <Modal visible={abierto} animationType="slide" transparent onRequestClose={() => setAbierto(false)}>
        <View style={e.fondo}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setAbierto(false)}
            accessible={false} importantForAccessibility="no" />
          <View style={e.hoja} accessibilityViewIsModal>
            <View style={e.hojaCab}>
              <Text style={e.hojaTit} accessibilityRole="header">Ordenar por</Text>
              <Pressable onPress={() => setAbierto(false)} style={({ pressed }) => [e.cerrar, pressed && e.pulsado]}
                accessibilityRole="button" accessibilityLabel="Cerrar"><Text noTraducir style={e.cerrarTxt}>×</Text></Pressable>
            </View>
            <View accessibilityRole="radiogroup" accessibilityLabel="Ordenar por">
              {ORDENES_OFERTAS.map(([valor, texto]) => (
                <Pressable key={valor} onPress={() => elegir(valor)}
                  style={({ pressed }) => [e.opcion, valor === orden && e.opcionOn, pressed && e.pulsado]}
                  accessibilityRole="radio" accessibilityState={{ checked: valor === orden }} accessibilityLabel={texto}>
                  <Text style={[e.opcionTxt, valor === orden && e.opcionTxtOn]}>{texto}</Text>
                  {valor === orden ? <Text noTraducir style={e.opcionMarca} accessible={false} importantForAccessibility="no">✓</Text> : null}
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* Las categorías, en pastillas que saltan de línea (web: #emiFiltros). La cara
   mide 36 px, como en la web; la zona que se pulsa, 46. */
export function CategoriasOferta({ categorias = [], elegida = '', onElegir }) {
  if (!categorias.length) return null;
  const pastilla = (valor, texto, color) => {
    const activo = elegida === valor;
    return (
      <Pressable key={valor || 'todas'} onPress={() => onElegir?.(activo ? '' : valor)} style={e.catDiana} hitSlop={{ top: 1, bottom: 1 }}
        accessibilityRole="button" accessibilityState={{ selected: activo }} accessibilityLabel={`Filtrar por ${texto}`}>
        {({ pressed }) => (
          <View style={[e.cat, activo && e.catOn, pressed && e.pulsado]}>
            {color ? <View style={[e.catPunto, { backgroundColor: color }]} /> : null}
            <Text style={[e.catTxt, activo && e.catTxtOn]} numberOfLines={1}>{texto}</Text>
          </View>
        )}
      </Pressable>
    );
  };
  return (
    <View style={e.cats} accessibilityLabel="Categoría">
      {pastilla('', 'Todas')}
      {categorias.map((categoria) => pastilla(categoria, nombreCortoCategoria(categoria), COLOR_CATEGORIA[categoria]))}
    </View>
  );
}

/* Los títulos de bloque de la lista (web: .catalogo-bloque-cab h3). */
export function TituloBloqueOfertas({ tipo }) {
  const idioma = useIdioma();
  return (
    <View style={[e.bloque, tipo === 'destacada' && e.bloqueDestacada]} accessibilityRole="header">
      {tipo === 'destacada' ? (
        <Text style={e.bloqueTit}>
          {/* «Destacada» sale del texto de Inicio en cada idioma, como en su carrusel. */}
          <Text noTraducir idiomaOriginal={idioma === 'en' ? 'en-US' : 'es-ES'}>{textosInicio(idioma).bloques.ofertas.destacada}</Text>
          <Text style={e.bloqueSub}> · nueva en RWAdar; no es una recomendación</Text>
        </Text>
      ) : tipo === 'seleccion' ? (
        <Text style={e.bloqueTit}>
          <Text style={e.bloqueMarca}>Selección RWAdar</Text>
          <Text style={e.bloqueSub}> · pasan nuestras 5 comprobaciones</Text>
        </Text>
      ) : <Text style={e.bloqueTit}>Otras ofertas principales</Text>}
    </View>
  );
}

/* Debajo de la destacada: quién colabora y que no hay pago, con «Qué significa»
   (el mismo enlace que «Empresas colaboradoras»). */
export function NotaDestacada({ onAbrirEnlace }) {
  return (
    <Text style={e.notaDestacada}>
      {OFERTA_DESTACADA.colabora}{' '}
      <Text style={e.notaDestacadaEnlace} onPress={() => onAbrirEnlace?.(URL_COLABORADORAS)} accessibilityRole="link">Qué significa</Text>
    </Text>
  );
}

/* Reventa y Próximas: el nombre de la colección y «N de M ofertas» a la derecha. */
export function CabeceraColeccionOfertas({ titulo, visibles = 0, total = 0 }) {
  return (
    <View style={e.coleccion}>
      <Text style={e.coleccionTit} accessibilityRole="header">{titulo}</Text>
      <Text style={e.coleccionCuenta} accessibilityLiveRegion="polite">{`${visibles} de ${total} ofertas`}</Text>
    </View>
  );
}

/* Sin resultados (web: .emis-vacio): lo dice y, si hay búsqueda, ofrece borrarla. */
export function SinOfertas({ busqueda = '', texto = '', onBorrarBusqueda }) {
  const q = String(busqueda || '').trim();
  return (
    <View style={e.vacio}>
      <View style={e.vacioMarca} accessible={false} importantForAccessibility="no-hide-descendants">
        <Text noTraducir style={e.vacioMarcaTxt}>0</Text>
      </View>
      {texto ? <Text style={e.vacioTxt}>{texto}</Text> : <>
        <Text style={e.vacioTit} accessibilityRole="header">{q ? `Ninguna oferta coincide con «${q}»` : 'Ninguna oferta coincide'}</Text>
        <Text style={e.vacioTxt}>{q ? 'Prueba con otra palabra o borra la búsqueda.' : 'Cambia los filtros para volver a ver todas las ofertas.'}</Text>
      </>}
      {q && !texto ? (
        <Pressable onPress={onBorrarBusqueda} style={({ pressed }) => [e.vacioBoton, pressed && e.criteriosPulsado]}
          accessibilityRole="button">
          <Text style={e.vacioBotonTxt}>Borrar búsqueda</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  pulsado: { opacity: 0.7 },
  // .movil-ofertas-intro: 12 px en gris claro y el resto en gris, 6 px de aire debajo.
  intro: { ...T.menor, fontFamily: F.regular, fontSize: 12, lineHeight: 17, color: C.tx3, marginBottom: 6 },
  introMarca: { fontFamily: F.semi, color: C.tx2 },
  // .emis-orden: rótulo de 12 px, desplegable de 48 px y «¿Cómo ordenamos?» a su derecha.
  orden: { marginTop: 2 },
  ordenEtiqueta: { ...T.etiqueta, fontFamily: F.media, fontSize: 12, lineHeight: 17, color: C.tx3, marginBottom: 4 },
  ordenFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ordenBoton: {
    flex: 1, minWidth: 0, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 12,
    borderRadius: R.m, backgroundColor: C.ton, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  ordenBotonTxt: { flex: 1, minWidth: 0, fontFamily: F.regular, fontSize: 16, lineHeight: 22, color: C.tx },
  ordenFlecha: { fontSize: 14, lineHeight: 18, color: C.senal },
  criterios: { minHeight: UI.tactil, justifyContent: 'center', paddingHorizontal: 6, borderRadius: R.m },
  criteriosPulsado: { backgroundColor: C.senalT },
  criteriosTxt: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.senal },
  // La explicación del orden (web: el desplegable de .emis-criterio-orden).
  criteriosCaja: {
    ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx2, backgroundColor: C.s2, borderRadius: R.m,
    paddingHorizontal: 14, paddingVertical: 12, marginTop: 6, overflow: 'hidden',
  },
  // La hoja con las opciones de orden, como la del país.
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  hoja: { backgroundColor: C.s2, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: UI.margen, paddingBottom: 28 },
  hojaCab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  hojaTit: { ...T.seccion, fontSize: 17, lineHeight: 23, color: C.tx },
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
  // #emiFiltros: pastillas de 36 px, punto de 8, 13 px; la elegida, en claro.
  cats: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, marginTop: 4 },
  catDiana: { minHeight: 46, justifyContent: 'center' },
  cat: {
    minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10,
    borderRadius: R.p, backgroundColor: C.ton,
  },
  catOn: { backgroundColor: C.tx },
  catPunto: { width: 8, height: 8, borderRadius: 4 },
  catTxt: { fontFamily: F.media, fontSize: 13, lineHeight: 18, color: C.tx2 },
  catTxtOn: { fontFamily: F.semi, color: C.s0 },
  // .catalogo-bloque-cab h3: 15 px en negrita y la coletilla de 13 px.
  bloque: { paddingTop: 14, paddingBottom: 2 },
  bloqueDestacada: { paddingTop: 4 },
  bloqueTit: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, letterSpacing: -0.15, color: C.tx },
  bloqueMarca: { color: C.senal },
  bloqueSub: { fontFamily: F.semi, fontSize: 13, letterSpacing: 0, color: C.tx2 },
  notaDestacada: { ...T.menor, fontSize: 13, lineHeight: 19.5, color: C.tx3, marginTop: 10, marginBottom: 18 },
  notaDestacadaEnlace: { color: C.tx2, textDecorationLine: 'underline' },
  // Reventa y Próximas: título de 16 px y el recuento a la derecha.
  coleccion: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 6 },
  coleccionTit: { flexShrink: 1, fontFamily: F.negrita, fontSize: 16, lineHeight: 21, color: C.tx },
  coleccionCuenta: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx2 },
  // .emis-vacio: tarjeta centrada con el «0», el título y «Borrar búsqueda».
  vacio: {
    minHeight: 210, alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12,
    paddingHorizontal: 20, paddingVertical: 30, borderRadius: R.l, backgroundColor: C.s1,
  },
  vacioMarca: { width: 48, height: 48, borderRadius: R.m, backgroundColor: C.senalT, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  vacioMarcaTxt: { fontFamily: F.negrita, fontSize: 20, lineHeight: 26, color: C.senal },
  vacioTit: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, color: C.tx, textAlign: 'center' },
  vacioTxt: { ...T.menor, fontSize: 14.5, lineHeight: 21, color: C.tx2, textAlign: 'center' },
  vacioBoton: { minHeight: UI.tactil, justifyContent: 'center', paddingHorizontal: 12, borderRadius: R.m },
  vacioBotonTxt: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.senal },
});
