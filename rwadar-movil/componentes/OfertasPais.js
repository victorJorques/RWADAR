import React from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, ScrollView, Text, View, useIdioma } from './Idioma';
import { estadoOfertaPais } from './TarjetaOferta';
import { fechaTarjeta } from '../lib/recien-anadidas';
import { C, F, R, T, UI } from '../lib/tema';

/* ---------------------------------------------------------------------
   Ofertas (23/12/2026), como la web y el prototipo: agrupadas por lo que
   consta para tu país (disponibles, con requisitos, sin confirmar) y,
   plegadas, las que no se pueden contratar, la reventa y las anunciadas.
   --------------------------------------------------------------------- */
export const VISTAS_PAIS = Object.freeze([
  ['parati', 'Para ti'], ['disponible', 'Disponibles'], ['con_requisitos', 'Con requisitos'], ['sin_confirmar', 'Sin confirmar'], ['todo', 'Todas'],
]);
const GRUPOS = [['disponible', 'Disponibles en', true], ['con_requisitos', 'Con requisitos'], ['sin_confirmar', 'Sin confirmar']];
const NOTAS = {
  no_disponible: 'Están en el radar porque el catálogo es global, pero hoy no puedes contratarlas desde tu país.',
  secundario: 'Ofertas de reventa entre inversores, tal como aparecen en su fuente. No confirman el precio de hoy, que se pueda comprar o vender ni que sigan disponibles.',
  en_camino: 'Ofertas anunciadas en su fuente. No confirman que vayan a abrir, cuándo lo harán ni que puedas invertir.',
};

/* Dentro de cada grupo, lo revisado más recientemente primero. */
export function ordenarParaTi(ofertas = [], { ahora = new Date(), catalogoCaducado = false } = {}) {
  const fecha = (o) => fechaTarjeta(o, { ahora, catalogoCaducado })?.fecha || '';
  return ofertas.map((o, i) => [o, fecha(o), i]).sort((a, b) => b[1].localeCompare(a[1]) || a[2] - b[2]).map(([o]) => o);
}

/* Cuántas hay de cada estado en todo el catálogo: lo que dice el resumen de arriba. */
export function recuentoPais({ principales = [], secundario = [], enCamino = [] }, opciones) {
  const n = { disponible: 0, con_requisitos: 0, sin_confirmar: 0, no_disponible: 0 };
  for (const o of principales) n[estadoOfertaPais(o, opciones)]++;
  return { ...n, total: principales.length + secundario.length + enCamino.length, secundario: secundario.length, en_camino: enCamino.length };
}

/* Las filas de la lista: cabeceras, plegables y ofertas (de `columnas` en `columnas`).
   `abiertos`: los plegables abiertos; con una búsqueda se abren solos. */
export function filasPorPais({ principales = [], secundario = [], enCamino = [], vista = 'parati', abiertos = {}, columnas = 1, buscando = false, catalogoCaducado = false }) {
  const filas = [], opciones = { catalogoCaducado };
  const meter = (clave, lista) => {
    for (let i = 0; i < lista.length; i += columnas) filas.push({ tipo: 'ofertas', slug: `${clave}:${lista[i].slug}`, ofertas: lista.slice(i, i + columnas) });
  };
  const de = new Map([...GRUPOS.map(([x]) => x), 'no_disponible'].map((x) => [x, []]));
  for (const o of principales) de.get(estadoOfertaPais(o, opciones)).push(o);
  if (vista !== 'parati' && vista !== 'todo') { meter(vista, de.get(vista) || []); return filas; }
  for (const [estado, titulo, conPais] of GRUPOS) {
    if (!de.get(estado).length) continue;
    filas.push({ tipo: 'cabecera', slug: `cabecera:${estado}`, titulo, conPais: !!conPais, total: de.get(estado).length });
    meter(estado, de.get(estado));
  }
  const plegable = (clave, titulo, lista, conPais = false) => {
    if (!lista.length) return;
    const abierto = abiertos[clave] ?? (buscando || (vista === 'todo' && clave === 'no_disponible'));
    filas.push({ tipo: 'plegable', slug: `plegable:${clave}`, clave, titulo, conPais, total: lista.length, abierto, nota: NOTAS[clave] });
    if (abierto) meter(clave, lista);
  };
  plegable('no_disponible', 'No disponibles en', de.get('no_disponible'), true);
  plegable('secundario', 'Reventa entre inversores', secundario);
  plegable('en_camino', 'Próximas ofertas', enCamino);
  return filas;
}

/* El título con tu país y el resumen: las cifras salen del mismo catálogo que la lista. */
export function CabeceraOfertasPais({ pais, recuento }) {
  useIdioma();
  const partes = [[recuento.disponible, recuento.disponible === 1 ? 'disponible' : 'disponibles'], [recuento.con_requisitos, 'con requisitos'],
    [recuento.sin_confirmar, 'sin confirmar'], [recuento.no_disponible, recuento.no_disponible === 1 ? 'no disponible' : 'no disponibles'],
    [recuento.secundario, 'en reventa'], [recuento.en_camino, 'anunciadas']].filter(([n]) => n);
  return (
    <View>
      <Text style={e.ante}>Catálogo global · Disponibilidad por país</Text>
      <Text style={e.titulo} accessibilityRole="header"><Text>Ofertas para residentes en</Text> <Text>{pais.nombre}</Text></Text>
      {recuento.total ? (
        <Text style={e.resumen}>
          <Text noTraducir style={e.fuerte}>{recuento.total}</Text> <Text>ofertas en el radar</Text>
          {partes.map(([n, t]) => <Text key={t} noTraducir>{' · '}<Text noTraducir style={e.fuerte}>{n}</Text> <Text>{t}</Text></Text>)}
        </Text>
      ) : null}
    </View>
  );
}

function Pildora({ texto, activa, onPress, desplegable }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [e.pildora, activa && e.pildoraOn, pressed && e.pulsada]} accessibilityRole="button"
      accessibilityState={desplegable ? { expanded: activa } : { selected: activa }}>
      <Text style={[e.pildoraTxt, activa && e.pildoraTxtOn]} numberOfLines={1}>{texto}</Text>
    </Pressable>
  );
}

/* Las píldoras de disponibilidad, «Buscar y ordenar» y el paso a Plataformas. */
export function FiltrosPais({ vista, onVista, masAbierto, onMas, onPlataformas }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={e.pista} contentContainerStyle={e.pistaDentro} keyboardShouldPersistTaps="handled">
      {VISTAS_PAIS.map(([valor, texto]) => <Pildora key={valor} texto={texto} activa={vista === valor} onPress={() => onVista(valor)} />)}
      <Pildora texto="Buscar y ordenar" activa={masAbierto} onPress={onMas} desplegable />
      <Pildora texto="Ver plataformas" activa={false} onPress={onPlataformas} />
    </ScrollView>
  );
}

/* La cabecera de un grupo y la de un bloque plegado. */
export function CabeceraGrupo({ fila, pais, onAlternar }) {
  const titulo = <Text style={e.grupoTit} accessibilityRole="header"><Text>{fila.titulo}</Text>{fila.conPais ? <Text>{' '}{pais.nombre}</Text> : null}</Text>;
  if (fila.tipo === 'cabecera') {
    return <View style={e.grupo}>{titulo}<Text noTraducir style={e.grupoN}>{fila.total}</Text><View style={e.raya} /></View>;
  }
  return (
    <View>
      <Pressable onPress={() => onAlternar(fila.clave, !fila.abierto)} style={({ pressed }) => [e.plegable, pressed && e.pulsada]}
        accessibilityRole="button" accessibilityState={{ expanded: fila.abierto }}>
        {titulo}<Text noTraducir style={e.grupoN}>{`(${fila.total})`}</Text>
        <Text noTraducir style={e.flecha} accessible={false} importantForAccessibility="no">{fila.abierto ? '▴' : '▾'}</Text>
      </Pressable>
      {fila.abierto && fila.nota ? <Text style={e.nota}>{fila.nota}</Text> : null}
    </View>
  );
}

const e = StyleSheet.create({
  ante: { ...T.etiqueta, fontSize: 12, lineHeight: 16, letterSpacing: 0.9, textTransform: 'uppercase', color: C.senal },
  titulo: { fontFamily: F.extra, fontSize: 28, lineHeight: 33, letterSpacing: -0.8, color: C.tx, marginTop: 6 },
  resumen: { ...T.menor, fontSize: 14, lineHeight: 21, color: C.tx2, marginTop: 8 },
  fuerte: { fontFamily: F.semi, color: C.tx },
  pista: { marginHorizontal: -UI.margen, marginTop: 14, marginBottom: 6 },
  pistaDentro: { paddingHorizontal: UI.margen, gap: 8 },
  pildora: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1, justifyContent: 'center' },
  pildoraOn: { borderColor: C.senal, backgroundColor: C.senalT },
  pildoraTxt: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.tx2 },
  pildoraTxtOn: { color: C.senal },
  pulsada: { opacity: 0.7 },
  grupo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, marginBottom: 12 },
  grupoTit: { flexShrink: 1, fontFamily: F.negrita, fontSize: 16, lineHeight: 21, color: C.tx },
  grupoN: { fontFamily: F.media, fontSize: 14, lineHeight: 19, color: C.tx3 },
  raya: { flex: 1, height: 1, backgroundColor: C.linea },
  plegable: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6, marginBottom: 10, paddingHorizontal: 14, borderRadius: R.m,
    borderWidth: 1, borderColor: C.linea, backgroundColor: C.s1 },
  flecha: { marginLeft: 'auto', fontSize: 14, lineHeight: 19, color: C.tx3 },
  nota: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx3, marginBottom: 12 },
});
