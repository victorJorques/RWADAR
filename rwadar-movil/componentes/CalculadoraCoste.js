import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from './Idioma';
import { ESTADOS_PAIS, estadoOfertaPais } from './TarjetaOferta';
import { ofertaParaResumen } from './Ofertas';
import { costeEnEuros, costePartes, resumenOferta } from '../lib/ficha-editorial';
import { traducir } from '../lib/idioma';
import { C, F, R, T } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Lo que te cuesta, en euros (25/12/2026): la calculadora de la web
   (/calculadora/) con la misma cuenta (lib/ficha-editorial.js). Lo que una
   fuente no publica pone «Sin confirmar» y nunca cuenta como cero.
   --------------------------------------------------------------------- */
const IMPORTES = [100, 1000, 5000, 20000], ANIOS = [1, 3, 5, 10];
export const euros = (n) => {
  const [entero, decimales] = (Math.round(n * 100) / 100).toFixed(2).split('.');
  return `${entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${decimales === '00' ? '' : `,${decimales}`} €`;
};

/* Las ofertas con algún coste publicado: primero las que lo publican todo y, dentro, de menos a más. */
export function costesDe(ofertas = [], importe = 1000, anios = 3, ahora = new Date()) {
  return ofertas.map((o) => ({ o, c: costeEnEuros(costePartes(o, resumenOferta(ofertaParaResumen(o), [], ahora)), importe, anios), estado: estadoOfertaPais(o, { ahora }) }))
    .filter((x) => x.c && x.estado !== 'no_disponible')
    .sort((a, b) => Number(b.c.completo) - Number(a.c.completo) || a.c.total - b.c.total || a.o.slug.localeCompare(b.o.slug));
}

function Opciones({ rotulo, valores, valor, onValor, texto }) {
  return (
    <View style={e.grupo}>
      <Text style={e.rotulo}>{rotulo}</Text>
      <View style={e.opciones}>
        {valores.map((v) => (
          <Pressable key={v} onPress={() => { tacto.eleccion(); onValor(v); }} style={[e.opcion, valor === v && e.opcionOn]} accessibilityRole="button" accessibilityState={{ selected: valor === v }}
            noTraducir accessibilityLabel={texto(v)}><Text noTraducir style={[e.opcionTxt, valor === v && e.opcionTxtOn]}>{texto(v)}</Text></Pressable>
        ))}
      </View>
    </View>
  );
}

export default function CalculadoraCoste({ ofertas = [], vigente = true, onAbrirOferta }) {
  const [importe, setImporte] = useState(1000);
  const [anios, setAnios] = useState(3);
  const lista = vigente ? costesDe(ofertas, importe, anios) : [];
  const parte = (rotulo, valor) => (
    <View style={e.parte}><Text style={e.parteRot}>{rotulo}</Text><Text noTraducir style={[e.parteValor, valor === null && e.sin]}>{valor === null ? traducir('Sin confirmar') : euros(valor)}</Text></View>
  );
  return (
    <View testID="calculadora-coste">
      <Text style={e.sub}>Elige importe y años. Sumamos lo que publica la fuente de cada oferta; lo que no publica no cuenta como cero.</Text>
      <View style={e.mandos}>
        <Opciones rotulo="Importe" valores={IMPORTES} valor={importe} onValor={setImporte} texto={euros} />
        <Opciones rotulo="Años" valores={ANIOS} valor={anios} onValor={setAnios} texto={String} />
      </View>
      {lista.length ? null : <Text style={e.sub}>Revisión pendiente</Text>}
      {lista.map(({ o, c, estado }) => (
        <Pressable key={o.slug} onPress={() => { tacto.abrir(); onAbrirOferta?.(o); }} style={({ pressed }) => [e.tarjeta, pressed && e.pulsada]} accessibilityRole="button"
          noTraducir accessibilityLabel={`${o.titulo}. ${c.completo ? '' : `${traducir('Al menos')} `}${euros(c.total)}`}>
          <View style={e.cab}>
            <Text noTraducir idiomaOriginal="es-ES" style={e.titulo}>{o.titulo}</Text>
            <View style={e.totalCaja}>{c.completo ? null : <Text style={e.menos}>Al menos</Text>}<Text noTraducir style={e.total}>{euros(c.total)}</Text></View>
          </View>
          <Text noTraducir style={e.menor}>{`${o.plataformaNombre} · ${traducir(ESTADOS_PAIS[estado].texto)}`}</Text>
          <View style={e.partes}>{parte('Al entrar', c.entrada)}{parte('Todos los años', c.anual)}{parte('Al salir', c.salida)}</View>
          {c.nota ? <Text style={e.menor}>{c.nota}</Text> : null}
        </Pressable>
      ))}
      <Text style={e.menor}>Es una cuenta sencilla sobre lo que pones: no supone que tu inversión suba o baje, ni incluye impuestos o el coste de la red. Donde la fuente da un tope, contamos el tope. No es una recomendación.</Text>
    </View>
  );
}

const e = StyleSheet.create({
  sub: { ...T.menor, fontSize: 15, lineHeight: 22, color: C.tx2, marginBottom: 14 },
  mandos: { padding: 16, gap: 16, marginBottom: 14, borderRadius: R.xl, borderWidth: 1, borderColor: '#2C4A3A', backgroundColor: '#13211A' },
  grupo: { gap: 8 },
  rotulo: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, color: C.tx },
  opciones: { flexDirection: 'row', gap: 7 },
  opcion: { flex: 1, minHeight: 48, paddingHorizontal: 4, borderRadius: 16, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1, alignItems: 'center', justifyContent: 'center' },
  opcionOn: { backgroundColor: C.senal, borderColor: C.senal },
  opcionTxt: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.tx, textAlign: 'center' },
  opcionTxtOn: { color: C.enSenal },
  tarjeta: { padding: 16, gap: 8, marginBottom: 12, borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1 },
  pulsada: { opacity: 0.8 },
  cab: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  titulo: { flex: 1, minWidth: 0, fontFamily: F.negrita, fontSize: 16, lineHeight: 21, color: C.tx },
  totalCaja: { alignItems: 'flex-end' },
  menos: { ...T.menor, fontSize: 12, lineHeight: 16, color: C.aviso },
  total: { fontFamily: F.extra, fontSize: 20, lineHeight: 25, letterSpacing: -0.5, color: C.tx },
  menor: { ...T.menor, fontSize: 13, lineHeight: 19, color: C.tx2 },
  partes: { flexDirection: 'row', gap: 8 },
  parte: { flex: 1, minWidth: 0 },
  parteRot: { ...T.menor, fontSize: 12.5, lineHeight: 17, color: C.tx3 },
  parteValor: { fontFamily: F.semi, fontSize: 14, lineHeight: 19, color: C.tx },
  sin: { color: C.aviso },
});
