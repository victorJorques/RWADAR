import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Pressable, Text, View, useIdioma } from './Idioma';
import { traducir } from '../lib/idioma';
import { ImagenOferta, avisosCriticos, lugarConPais, ofertaParaResumen } from './Ofertas';
import { ofertaConCifrasVigentes } from '../lib/verificacion-local';
import { costeCorto, resumenOferta } from '../lib/ficha-editorial';
import { imagenEditorialOferta } from '../fixtures/imagenes-editoriales';
import { esNueva, fechaTarjeta } from '../lib/recien-anadidas';
import { esDestacada } from '../lib/destacadas';
import { datosCortosOferta, estadoTextoPais, fechaES, noDisponiblePais } from '../lib/transparencia';
import { C, COLOR_CATEGORIA, F, R, T } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   La tarjeta de una oferta (23/12/2026), como en la web y en el prototipo:
   (versión 22, 25/12/2026) la foto a la izquierda y, al lado, el tipo, el
   nombre, la plataforma, «Desde X» y el coste, lo que consta para tu país y
   la revisión; el corazón arriba y «Ver ficha» y «Comparar» abajo. Las mismas funciones que la
   ficha dan los datos: aquí no se escribe ninguna cifra.
   --------------------------------------------------------------------- */
export const ESTADOS_PAIS = Object.freeze({
  disponible: { texto: 'Disponible', color: C.senal, marca: '✓' },
  con_requisitos: { texto: 'Con requisitos', color: C.aviso, marca: '!' },
  sin_confirmar: { texto: 'Sin confirmar', color: C.tx2, marca: '?' },
  no_disponible: { texto: 'No disponible', color: C.alarma, marca: '×' },
});

/* Lo que consta para el país elegido. Con el catálogo caducado no se afirma nada. */
export function estadoOfertaPais(oferta, { catalogoCaducado = false, ahora = new Date() } = {}) {
  if (catalogoCaducado) return 'sin_confirmar';
  const resumen = resumenOferta(ofertaParaResumen(oferta), [], ahora);
  const estado = noDisponiblePais(oferta, resumen) ? 'no_disponible' : estadoTextoPais(oferta, resumen);
  return ESTADOS_PAIS[estado] ? estado : 'sin_confirmar';
}

/* Los datos de la tarjeta y de la comparación, de las mismas funciones que la ficha. */
export function datosOferta(original, { catalogoCaducado = false, ahora = new Date() } = {}) {
  const oferta = ofertaConCifrasVigentes(original, ahora);
  const resumen = resumenOferta(ofertaParaResumen(original), [], ahora);
  const vencida = catalogoCaducado || (oferta?.coleccion === 'principales' && !resumen.cifrasVigentes);
  const [[, minimo], , [, salida]] = datosCortosOferta(original, resumen, { catalogoCaducado });
  const conCifra = /\d/.test(minimo);
  const coste = costeCorto(original, resumen);
  const cuando = fechaTarjeta(original, { ahora, catalogoCaducado });
  return {
    vencida, salida,
    minimo: conCifra && !/^(?:desde|hasta)/i.test(minimo) ? `Desde ${minimo}` : minimo === 'Sin confirmar' ? 'Mínimo sin confirmar' : minimo,
    coste: coste === 'Sin confirmar' ? 'Coste sin confirmar' : coste === 'Detallado en la ficha' ? 'Coste en la ficha' : coste,
    revisada: cuando ? fechaES(cuando.fecha) : '',
  };
}

function Corazon({ lleno }) {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill={lleno ? C.senal : 'none'} stroke={lleno ? C.senal : C.tx} strokeWidth={2} strokeLinejoin="round" accessible={false}>
      <Path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z" />
    </Svg>
  );
}

export default function TarjetaOferta({ oferta, onAbrir, catalogoCaducado = false, guardada = false, onGuardar, comparada = false, onComparar }) {
  const idioma = useIdioma();
  const ahora = new Date();
  const estado = ESTADOS_PAIS[estadoOfertaPais(oferta, { catalogoCaducado, ahora })];
  const d = datosOferta(oferta, { catalogoCaducado, ahora });
  const lugar = lugarConPais(imagenEditorialOferta(oferta)?.lugar);
  const critico = avisosCriticos(oferta)[0];
  const bloqueo = critico?.tono === 'stop' ? critico : null;
  const marcas = [oferta.patrocinada ? 'Patrocinada' : '', esDestacada(oferta) ? 'Destacada' : '',
    esNueva(oferta, { ahora, catalogoCaducado }) ? 'Nueva' : ''].filter(Boolean);
  const datos = d.vencida ? ['Cifras por actualizar'] : [d.minimo, d.coste];
  const revisada = d.revisada ? d.revisada.replace(/\d\d(\d\d)$/, '$1') : '';
  const etiqueta = [`${traducir('Ver ficha de')} ${oferta.titulo}`, [oferta.plataformaNombre, lugar].filter(Boolean).join(', '),
    ...marcas.map((m) => traducir(m)), traducir(estado.texto), ...datos.map((x) => traducir(x)),
    revisada ? `${traducir('rev.')} ${d.revisada}` : null,
    bloqueo ? `${traducir('Aviso bloqueante')}: ${bloqueo.texto}` : null].filter(Boolean).join('. ');
  const abrir = () => { tacto.abrir(); onAbrir?.(oferta); };
  return (
    <View style={e.tarjeta} testID={`oferta-${oferta.slug}`}>
      <Pressable onPress={abrir} style={({ pressed }) => [e.foto, pressed && e.pulsada]} accessible={false} importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden>
        {/* La foto va en un hueco absoluto: así su alto lo manda el texto y nunca estira la tarjeta en el móvil (23/12/2026). */}
        <View style={StyleSheet.absoluteFill}><ImagenOferta oferta={oferta} decorativa estilo={e.imagen} /></View>
      </Pressable>
      <View style={e.cuerpo}>
        <Pressable onPress={abrir} style={({ pressed }) => [e.texto, pressed && e.pulsada]} accessibilityRole="button"
          noTraducir idiomaOriginal={idioma === 'en' ? 'en-US' : 'es-ES'} accessibilityLabel={etiqueta}>
          <Text style={[e.cat, { color: COLOR_CATEGORIA[oferta.categoria] || C.senal }, onGuardar && e.conCorazon]}>{oferta.categoria || ''}</Text>
          <Text noTraducir idiomaOriginal="es-ES" style={[e.titulo, onGuardar && e.conCorazon]} numberOfLines={4}>{oferta.titulo}</Text>
          <Text noTraducir idiomaOriginal="es-ES" style={e.emisor} numberOfLines={2}>
            {marcas.map((m) => <Text key={m} noTraducir style={e.marca}>{`${traducir(m)} · `}</Text>)}
            {[oferta.plataformaNombre, lugar].filter(Boolean).join(' · ')}
          </Text>
          {bloqueo ? <Text noTraducir idiomaOriginal="es-ES" style={e.alerta}><Text style={e.alertaMarca}>Importante</Text>{` · ${bloqueo.texto}`}</Text> : null}
          <View style={e.datos}>
            {datos.map((x) => <Text key={x} style={[e.dato, d.vencida && e.datoVencido]}>{x}</Text>)}
          </View>
          <View style={e.chapas}>
            <View style={[e.estado, { borderColor: estado.color }]}>
              <Text noTraducir style={[e.estadoMarca, { color: estado.color }]}>{estado.marca}</Text>
              <Text style={[e.estadoTxt, { color: estado.color }]}>{estado.texto}</Text>
            </View>
            {revisada ? <Text noTraducir style={[e.estado, e.revision]}>{`${traducir('rev.')} `}<Text noTraducir style={e.dato}>{revisada}</Text></Text> : null}
          </View>
        </Pressable>
        <View style={e.botones}>
          <Pressable onPress={abrir} style={({ pressed }) => [e.boton, e.botonFicha, pressed && e.botonPulsado]} accessible={false} importantForAccessibility="no">
            <Text style={[e.botonTxt, e.botonFichaTxt]} numberOfLines={1}>Ver ficha</Text>
          </Pressable>
          {onComparar ? (
            <Pressable onPress={() => onComparar(oferta)} style={({ pressed }) => [e.boton, comparada && e.botonOn, pressed && e.botonPulsado]}
              accessibilityRole="button" accessibilityState={{ selected: comparada }} noTraducir idiomaOriginal={idioma === 'en' ? 'en-US' : 'es-ES'}
              accessibilityLabel={`${traducir(comparada ? 'Quitar de la comparación' : 'Comparar')}: ${oferta.titulo}`}>
              <Text style={[e.botonTxt, comparada && e.botonOnTxt]} numberOfLines={1}>Comparar</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      {onGuardar ? (
        <Pressable onPress={() => onGuardar(oferta)} style={({ pressed }) => [e.corazon, guardada && e.botonOn, pressed && e.botonPulsado]} hitSlop={4}
          accessibilityRole="button" accessibilityState={{ selected: guardada }} noTraducir idiomaOriginal={idioma === 'en' ? 'en-US' : 'es-ES'}
          accessibilityLabel={`${traducir(guardada ? 'Quitar de guardadas' : 'Guardar')}: ${oferta.titulo}`}>
          <Corazon lleno={guardada} />
        </Pressable>
      ) : null}
    </View>
  );
}

const e = StyleSheet.create({
  tarjeta: { flexDirection: 'row', alignItems: 'flex-start', gap: 13, marginBottom: 12, padding: 12, borderRadius: 24, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1, overflow: 'hidden' },
  foto: { width: 92, height: 112, borderRadius: 18, overflow: 'hidden', backgroundColor: C.s2 },
  imagen: { width: '100%', height: '100%', borderRadius: 0 },
  chapas: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  estado: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s2, overflow: 'hidden' },
  estadoMarca: { fontFamily: F.negrita, fontSize: 12, lineHeight: 16 },
  estadoTxt: { flexShrink: 1, fontFamily: F.semi, fontSize: 12, lineHeight: 16 },
  cat: { fontFamily: F.negrita, fontSize: 11.5, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase' },
  conCorazon: { paddingRight: 44 },
  corazon: { position: 'absolute', right: 10, top: 10, width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s2, alignItems: 'center', justifyContent: 'center' },
  cuerpo: { flex: 1, minWidth: 0, gap: 10 },
  texto: { gap: 3 },
  pulsada: { opacity: 0.8 },
  titulo: { fontFamily: F.negrita, fontSize: 16, lineHeight: 21, letterSpacing: -0.2, color: C.tx },
  emisor: { ...T.menor, fontSize: 12.5, lineHeight: 17, color: C.tx3 },
  marca: { fontFamily: F.semi, color: C.senal },
  alerta: { ...T.menor, fontSize: 12.5, lineHeight: 17, color: C.alarma, marginTop: 4 },
  alertaMarca: { fontFamily: F.semi },
  datos: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 2, marginTop: 4 },
  dato: { fontFamily: F.semi, fontSize: 13.5, lineHeight: 18, color: C.tx },
  datoVencido: { color: C.aviso },
  revision: { ...T.menor, fontSize: 12.5, lineHeight: 17, color: C.tx3 },
  botones: { flexDirection: 'row', gap: 7 },
  boton: { flexShrink: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 15, borderRadius: R.p,
    borderWidth: 1, borderColor: C.linea2 },
  botonFicha: { backgroundColor: C.s0 },
  botonOn: { borderColor: C.senal, backgroundColor: C.senalT },
  botonPulsado: { backgroundColor: C.ton2 },
  botonTxt: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.tx2, flexShrink: 1 },
  botonFichaTxt: { color: C.tx },
  botonOnTxt: { color: C.senal },
});
