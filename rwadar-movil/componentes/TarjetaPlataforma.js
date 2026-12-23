import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View, useIdioma } from './Idioma';
import { traducir } from '../lib/idioma';
import { C, COLOR_CATEGORIA, iniciales, F, R } from '../lib/tema';
import { fechaVerificacionLocalVisible } from '../lib/verificacion-local';

/* Tarjeta visual de una plataforma, como en la web del móvil (07/12/2026,
   Víctor, con la captura de su iPhone: «las plataformas me gustaría que se
   vieran así, tarjetas muy visuales y pequeñas»): la foto arriba con el «+» de
   comparar (el de la web; seguir está en la ficha), y debajo el tipo de
   activo, el nombre, «tipo · región» y la fecha de la revisión. Dos por fila.
   El detalle (actividad, licencia, acceso) sigue en la ficha, que se abre al
   tocar. */

/* Los mismos nombres cortos que la web (catCorta) y que la leyenda de Inicio. */
const CORTO = {
  'Crédito privado': 'Crédito', 'Tesoro y fondos': 'Tesoro', 'Acciones y capital privado': 'Acciones',
};

export const categoriaCorta = (categoria) => CORTO[categoria] || categoria;

/* La portada de cada plataforma es la de la web: /plataformas/<nombre>.webp,
   con el nombre pasado a minúsculas, sin tildes y con guiones (como renderGrid
   de rwadar-20260820.js). Devuelve null si el nombre no da un archivo válido. */
export function portadaPlataforma(nombre) {
  const archivo = String(nombre || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!archivo || archivo.length > 120) return null;
  return `https://rwadar.pages.dev/plataformas/${archivo}.webp`;
}

/* Ancho de cada tarjeta: las que caben en la fila, con su hueco. */
export const HUECO_TARJETAS = 12;
export function anchoTarjetaPlataforma(anchoLista, columnas) {
  return Math.floor((anchoLista - HUECO_TARJETAS * (columnas - 1)) / columnas);
}

export default function TarjetaPlataforma({ p, ancho, comparada, onAbrir, onComparar }) {
  useIdioma();
  const [sinFoto, setSinFoto] = useState(false);
  useEffect(() => { setSinFoto(false); }, [p.slug]);
  const portada = portadaPlataforma(p.nombre);
  const verificacion = p.verificacionLocal;
  const revision = verificacion
    ? `${traducir('Revisión editorial')}: ${fechaVerificacionLocalVisible(verificacion.verificadoEl)}`
    : traducir('Revisión editorial');
  const categoria = traducir(categoriaCorta(p.categoria));
  return (
    <View style={[e.tarjeta, comparada && e.tarjetaOn, { width: ancho }]}>
      <Pressable onPress={onAbrir}
        style={({ pressed }) => [e.abrir, pressed && e.pulsada]}
        accessibilityRole="button" noTraducir
        accessibilityLabel={`${p.nombre}. ${categoria}. ${traducir(p.actor)}. ${revision}. ${traducir('Abrir ficha.')}`}>
        <View style={[e.foto, { backgroundColor: COLOR_CATEGORIA[p.categoria] || C.sup3 }]}>
          {portada && !sinFoto ? (
            <Image source={{ uri: portada }} style={e.fotoImagen} resizeMode="cover"
              onError={() => setSinFoto(true)} accessible={false} importantForAccessibility="no" />
          ) : (
            <Text noTraducir style={e.fotoIniciales}>{iniciales(p.nombre)}</Text>
          )}
        </View>
        <View style={e.texto}>
          <Text noTraducir style={e.categoria} numberOfLines={1}>{categoria}</Text>
          <Text noTraducir idiomaOriginal="es-ES" style={e.nombre} numberOfLines={2}>{p.nombre}</Text>
          <Text noTraducir style={e.actor} numberOfLines={1}>
            {[p.actor, p.region].filter(Boolean).map((t) => traducir(t)).join(' · ')}
          </Text>
          <Text noTraducir style={e.revision} numberOfLines={2}>{revision}</Text>
        </View>
      </Pressable>
      {/* El «+» va encima de la foto, fuera del botón de abrir: son dos acciones. */}
      {onComparar ? <Pressable onPress={onComparar} hitSlop={6}
        style={({ pressed }) => [e.seguir, comparada && e.seguirOn, pressed && e.seguirPulsado]}
        accessibilityRole="button" noTraducir
        accessibilityLabel={traducir(comparada ? `Quitar ${p.nombre} de la comparación` : `Añadir ${p.nombre} a la comparación`)}
        accessibilityState={{ selected: !!comparada }}>
        <Text noTraducir style={[e.seguirTxt, comparada && e.seguirTxtOn]}>{comparada ? '✓' : '+'}</Text>
      </Pressable> : null}
    </View>
  );
}

const e = StyleSheet.create({
  tarjeta: {
    backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd, borderRadius: R.l,
    overflow: 'hidden', marginBottom: HUECO_TARJETAS,
  },
  tarjetaOn: { borderColor: C.senal },
  abrir: { flex: 1 },
  pulsada: { opacity: 0.82 },
  foto: { width: '100%', aspectRatio: 4 / 3, alignItems: 'center', justifyContent: 'center' },
  fotoImagen: { width: '100%', height: '100%' },
  fotoIniciales: { fontFamily: F.negrita, fontSize: 28, color: C.noche },
  texto: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12, gap: 2 },
  categoria: { fontFamily: F.media, fontSize: 12, lineHeight: 17, color: C.tx3 },
  nombre: { fontFamily: F.negrita, fontSize: 16, lineHeight: 21, letterSpacing: -0.1, color: C.tx },
  actor: { fontFamily: F.regular, fontSize: 13, lineHeight: 18, color: C.tx3 },
  revision: { fontFamily: F.regular, fontSize: 12, lineHeight: 17, color: C.tx3, marginTop: 4 },
  seguir: {
    position: 'absolute', top: 8, right: 8, width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(23,22,20,0.82)',
  },
  seguirOn: { backgroundColor: C.senal },
  seguirPulsado: { opacity: 0.7 },
  seguirTxt: { fontFamily: F.media, fontSize: 22, lineHeight: 26, color: C.tx },
  seguirTxtOn: { color: C.enSenal, fontSize: 18 },
});
