import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, G, Line, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { Pressable, Text, View, useIdioma } from './Idioma';
import { traducir } from '../lib/idioma';
import { ImagenOferta } from './Ofertas';
import { ESTADOS_PAIS, datosOferta, estadoOfertaPais } from './TarjetaOferta';
import { C, COLOR_CATEGORIA, F, R, T, UI } from '../lib/tema';
import { usePais } from './Pais';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   «Radar de mercado» de Inicio (23/12/2026), el de la web y el prototipo: un
   punto por oferta, en el sector de su tipo de activo, con el nombre y la
   cuenta dentro. Desde el 25/12/2026 (versión 22), la distancia al centro dice
   lo que consta para tu país: dentro, disponible; en medio, con requisitos;
   fuera, el resto. Dentro de su anillo, el sitio sale del nombre de la oferta
   para que no salte de un día a otro. Tocar un punto enseña esa oferta debajo;
   las píldoras resaltan un tipo.
   --------------------------------------------------------------------- */
const LADO = 440, CX = 220, RADIO = 198, VUELTA = 8000;
const CORTO = { 'Inmobiliario': 'Inmuebles', 'Crédito privado': 'Crédito', 'Tesoro y fondos': 'Tesoro',
  'Acciones y capital privado': 'Acciones', 'Materias primas': 'Materias', 'Infraestructura': 'Infraestructura' };
const ANILLOS = { disponible: [42, 78], con_requisitos: [88, 116], sin_confirmar: [128, 186], no_disponible: [128, 186] };
const HEXAGONO = 'M220 206l12.1 7v14L220 234l-12.1-7v-14z';
const pol = (g, r) => { const a = ((g - 90) * Math.PI) / 180; return [CX + Math.cos(a) * r, CX + Math.sin(a) * r]; };

/* Números repetibles a partir del slug: el mismo punto cada día. */
function semilla(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Los tipos con ofertas, en el orden de siempre, con sus puntos y su rótulo. */
export function puntosRadarOfertas(ofertas = [], estadoDe = () => 'sin_confirmar') {
  const grupos = Object.keys(COLOR_CATEGORIA)
    .map((k) => ({ k, lista: ofertas.filter((o) => o && o.categoria === k).sort((a, b) => (a.slug < b.slug ? -1 : 1)) }))
    .filter((g) => g.lista.length);
  const paso = 360 / (grupos.length || 1), puestos = [];
  return grupos.map(({ k, lista }, c) => {
    const texto = `${CORTO[k] || k} ${lista.length}`, ancho = texto.length * 8 + 14;
    const [rx, ry] = pol((c + 0.5) * paso, grupos.length > 4 ? 160 : 120);
    const caja = { x: Math.min(LADO - 30 - ancho / 2, Math.max(30 + ancho / 2, rx)), y: ry, w: ancho, h: 24 };
    const puntos = lista.map((o) => {
      const azar = semilla(String(o.slug));
      const [dentro, fuera] = ANILLOS[estadoDe(o)] || ANILLOS.sin_confirmar;
      let mejor = null;
      for (let v = 0; v < 90; v++) {
        const [x, y] = pol(c * paso + 4 + azar() * (paso - 8), Math.sqrt(dentro * dentro + azar() * (fuera * fuera - dentro * dentro)));
        if (Math.abs(x - caja.x) < caja.w / 2 + 6 && Math.abs(y - caja.y) < caja.h / 2 + 5) continue;
        let hueco = Infinity;
        for (const q of puestos) hueco = Math.min(hueco, Math.hypot(q.x - x, q.y - y));
        if (!mejor || hueco > mejor.hueco) mejor = { x, y, hueco };
        if (hueco > 20) break;
      }
      const punto = { o, x: mejor ? mejor.x : rx, y: mejor ? mejor.y : ry };
      puestos.push(punto);
      return punto;
    });
    return { categoria: k, corto: CORTO[k] || k, color: COLOR_CATEGORIA[k], total: lista.length, caja, puntos };
  });
}

export default function RadarOfertas({ ofertas = [], fecha = '', sinCifras = false, onAbrirOferta }) {
  const idioma = useIdioma();
  const { width } = useWindowDimensions();
  const lado = Math.round(Math.min(380, width - UI.margen * 2 - 34));
  const k = lado / LADO;
  const [cat, setCat] = useState('');
  const [quieto, setQuieto] = useState(false);
  const giro = useRef(new Animated.Value(0.31)).current;
  const pais = usePais();
  const [elegida, setElegida] = useState('');
  const grupos = useMemo(() => puntosRadarOfertas(ofertas, (o) => estadoOfertaPais(o)), [ofertas, pais.version]); // eslint-disable-line react-hooks/exhaustive-deps
  // De entrada, la disponible más cercana al centro; sin ninguna, nada.
  const puntos = grupos.flatMap((g) => g.puntos);
  const sel = sinCifras ? null : puntos.find((p) => p.o.slug === elegida)
    || puntos.filter((p) => estadoOfertaPais(p.o) === 'disponible').sort((a, b) => (a.o.slug < b.o.slug ? -1 : 1))[0] || null;
  useEffect(() => {
    let vivo = true;
    AccessibilityInfo?.isReduceMotionEnabled?.()?.then?.((v) => { if (vivo) setQuieto(Boolean(v)); })?.catch?.(() => {});
    const escucha = AccessibilityInfo?.addEventListener?.('reduceMotionChanged', (v) => setQuieto(Boolean(v)));
    return () => { vivo = false; escucha?.remove?.(); };
  }, []);
  // «Reducir movimiento» del sistema: el barrido se queda quieto.
  useEffect(() => {
    if (quieto) { giro.setValue(0.31); return undefined; }
    giro.setValue(0);
    const bucle = Animated.loop(Animated.timing(giro, { toValue: 1, duration: VUELTA, easing: Easing.linear, useNativeDriver: true }));
    bucle.start();
    return () => bucle.stop();
  }, [giro, quieto]);
  const tocar = (ev) => {
    const { locationX, locationY } = ev?.nativeEvent || {};
    if (!Number.isFinite(locationX) || !Number.isFinite(locationY)) return;
    let mejor = null, d = 26; // el dedo no acierta en el punto exacto: vale el más cercano
    for (const g of grupos) for (const p of g.puntos) {
      const lejos = Math.hypot(p.x * k - locationX, p.y * k - locationY);
      if (lejos < d && (!cat || cat === g.categoria)) { mejor = p.o; d = lejos; }
    }
    if (mejor) { tacto.eleccion(); setElegida(mejor.slug); }
  };
  const resumen = grupos.map((g) => (sinCifras ? traducir(g.categoria) : `${traducir(g.categoria)}, ${g.total}`)).join('; ');
  return (
    <View style={e.caja} testID="radar-ofertas">
      <View style={e.cab}>
        <Text style={e.titulo} accessibilityRole="header">Tu radar, en vivo</Text>
        {fecha ? <Text noTraducir style={e.fecha}>{`${traducir('revisado')} ${fecha}`}</Text> : null}
      </View>
      <Text style={e.sub}>Un punto por oferta. Cuanto más cerca del centro, más cerca de ti.</Text>
      <View style={e.anillos}>
        {['Dentro: disponible', 'En medio: con requisitos', 'Fuera: sin confirmar'].map((x, i) => <View key={x} style={[e.anillo, !i && e.anilloOn]}><Text style={[e.anilloTxt, !i && e.anilloTxtOn]}>{x}</Text></View>)}
      </View>
      <Pressable onPress={tocar} style={{ width: lado, height: lado, alignSelf: 'center' }} accessibilityRole="image" noTraducir
        idiomaOriginal={idioma === 'en' ? 'en-US' : 'es-ES'} accessibilityLabel={`${traducir('Ofertas por tipo de activo')}: ${resumen}`}>
        <Svg width={lado} height={lado} viewBox={`0 0 ${LADO} ${LADO}`} pointerEvents="none">
          <Defs>
            <RadialGradient id="roFondo" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#10241B" /><Stop offset="0.72" stopColor="#0C1511" /><Stop offset="1" stopColor="#0B0F0D" />
            </RadialGradient>
          </Defs>
          <Circle cx={CX} cy={CX} r={RADIO} fill="url(#roFondo)" stroke={C.senal} strokeOpacity={0.8} strokeWidth={1.6} />
          {Array.from({ length: 24 }, (_, i) => {
            const [a, b] = pol(i * 15, 26), [c, d] = pol(i * 15, RADIO);
            return <Line key={`r${i}`} x1={a} y1={b} x2={c} y2={d} stroke={C.senal} strokeOpacity={i % 6 ? 0.06 : 0.12} />;
          })}
          {[82, 122].map((r) => <Circle key={r} cx={CX} cy={CX} r={r} fill="none" stroke={C.senal} strokeOpacity={0.14} />)}
          {Array.from({ length: 72 }, (_, i) => {
            const largo = i % 6 ? 5 : 12, [a, b] = pol(i * 5, RADIO), [c, d] = pol(i * 5, RADIO - largo);
            return <Line key={`m${i}`} x1={a} y1={b} x2={c} y2={d} stroke={C.tx3} strokeOpacity={i % 6 ? 0.35 : 0.75} />;
          })}
          {grupos.map((g) => (
            <G key={g.categoria} opacity={cat && cat !== g.categoria ? 0.16 : 1}>
              {g.puntos.map(({ o, x, y }) => (
                <G key={o.slug}>
                  <Circle cx={x} cy={y} r={11} fill={g.color} fillOpacity={0.18} />
                  <Circle cx={x} cy={y} r={5} fill={g.color} />
                </G>
              ))}
              <SvgText x={g.caja.x} y={g.caja.y + 5} fill={g.color} fontSize={15} fontFamily={F.semi} textAnchor="middle">
                {sinCifras ? traducir(g.corto) : `${traducir(g.corto)} ${g.total}`}
              </SvgText>
            </G>
          ))}
          {sel ? <Circle cx={sel.x} cy={sel.y} r={13} fill="none" stroke={C.tx} strokeWidth={2} /> : null}
          <Path d={HEXAGONO} fill={C.senal} />
        </Svg>
        <Animated.View pointerEvents="none" renderToHardwareTextureAndroid shouldRasterizeIOS
          style={[StyleSheet.absoluteFill, { transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
          <Svg width={lado} height={lado} viewBox={`0 0 ${LADO} ${LADO}`}>
            {/* La estela: cuatro cuñas que se apagan detrás de la línea. */}
            {[12, 24, 36, 48].map((g) => {
              const [x, y] = pol(90 - g, RADIO);
              return <Path key={g} d={`M${CX} ${CX}L${CX + RADIO} ${CX}A${RADIO} ${RADIO} 0 0 0 ${x} ${y}Z`} fill={C.senal} fillOpacity={0.06} />;
            })}
            <Line x1={CX + 16} y1={CX} x2={CX + RADIO} y2={CX} stroke={C.senal} strokeWidth={2} strokeOpacity={0.9} strokeLinecap="round" />
          </Svg>
        </Animated.View>
      </Pressable>
      <View style={e.leyenda}>
        {grupos.map((g) => (
          <Pressable key={g.categoria} onPress={() => { tacto.eleccion(); setCat(cat === g.categoria ? '' : g.categoria); }}
            style={({ pressed }) => [e.pildora, cat === g.categoria && { borderColor: g.color, backgroundColor: C.s2 }, pressed && e.pulsada]}
            accessibilityRole="button" accessibilityState={{ selected: cat === g.categoria }} noTraducir
            accessibilityLabel={sinCifras ? traducir(g.categoria) : `${traducir(g.categoria)}: ${g.total}`}>
            <View style={[e.punto, { backgroundColor: g.color }]} />
            <Text style={e.nombre}>{g.corto}</Text>
            {sinCifras ? null : <Text noTraducir style={e.cifra}>{String(g.total)}</Text>}
          </Pressable>
        ))}
      </View>
      {sel ? <FichaRadar oferta={sel.o} onAbrir={onAbrirOferta} /> : null}
      <Text style={e.nota}>Toca un punto para ver su oferta. Nadie paga por salir más cerca.</Text>
    </View>
  );
}

/* La oferta elegida: lo mismo que su tarjeta, con su ficha a un toque. */
function FichaRadar({ oferta, onAbrir }) {
  const d = datosOferta(oferta), estado = ESTADOS_PAIS[estadoOfertaPais(oferta)];
  return (
    <View style={e.ficha} testID="radar-elegida">
      <View style={e.fichaFila}>
        <View style={e.fichaFoto}><View style={StyleSheet.absoluteFill}><ImagenOferta oferta={oferta} decorativa estilo={e.fichaImagen} /></View></View>
        <View style={e.fichaTxt}>
          <Text style={[e.fichaAnte, { color: COLOR_CATEGORIA[oferta.categoria] || C.senal }]}><Text>{oferta.categoria || ''}</Text><Text noTraducir>{' · '}</Text><Text style={{ color: estado.color }}>{estado.texto}</Text></Text>
          <Text noTraducir idiomaOriginal="es-ES" style={e.fichaTit}>{oferta.titulo}</Text>
          <Text noTraducir style={e.fichaDato}>{(d.vencida ? ['Cifras por actualizar'] : [d.minimo, d.coste]).map((x) => traducir(x)).join(' · ')}</Text>
          <Text noTraducir style={e.fecha}>{[oferta.plataformaNombre, d.revisada].filter(Boolean).join(' · ')}</Text>
        </View>
      </View>
      <Pressable onPress={() => { tacto.abrir(); onAbrir?.(oferta); }} style={({ pressed }) => [e.fichaB, pressed && e.pulsada]} accessibilityRole="button"
        noTraducir accessibilityLabel={`${traducir('Ver ficha de')} ${oferta.titulo}`}><Text style={e.fichaBTxt}>Ver ficha</Text></Pressable>
    </View>
  );
}

const e = StyleSheet.create({
  caja: { marginTop: 18, paddingVertical: 16, paddingHorizontal: 12, borderRadius: R.xl, borderWidth: 1, borderColor: C.linea, backgroundColor: C.s1 },
  cab: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, paddingHorizontal: 4, marginBottom: 10 },
  titulo: { flexShrink: 1, fontFamily: F.extra, fontSize: 24, lineHeight: 29, letterSpacing: -0.7, color: C.tx },
  sub: { ...T.menor, fontSize: 14.5, lineHeight: 21, color: C.tx2, paddingHorizontal: 4, marginBottom: 12 },
  anillos: { flexDirection: 'row', gap: 5, marginBottom: 12 },
  anillo: { flex: 1, paddingHorizontal: 6, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: C.linea2, alignItems: 'center', justifyContent: 'center' },
  anilloOn: { borderColor: C.senal },
  anilloTxt: { fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.tx2, textAlign: 'center' },
  anilloTxtOn: { color: C.senal },
  ficha: { marginTop: 14, padding: 13, gap: 12, borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: 'rgba(11,10,10,0.42)' },
  fichaFila: { flexDirection: 'row', gap: 13 },
  fichaFoto: { width: 78, height: 86, borderRadius: 16, overflow: 'hidden', backgroundColor: C.s2 },
  fichaImagen: { width: '100%', height: '100%', borderRadius: 0 },
  fichaTxt: { flex: 1, minWidth: 0, gap: 3 },
  fichaAnte: { fontFamily: F.negrita, fontSize: 11.5, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase' },
  fichaTit: { fontFamily: F.extra, fontSize: 17, lineHeight: 22, letterSpacing: -0.3, color: C.tx },
  fichaDato: { fontFamily: F.semi, fontSize: 13.5, lineHeight: 19, color: C.tx },
  fichaB: { minHeight: 48, borderRadius: R.p, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  fichaBTxt: { fontFamily: F.negrita, fontSize: 15.5, lineHeight: 21, color: C.enSenal },
  nota: { ...T.menor, fontSize: 12.5, lineHeight: 18, color: C.tx3, marginTop: 12, paddingHorizontal: 4 },
  fecha: { ...T.menor, fontSize: 12.5, lineHeight: 17, color: C.tx3 },
  leyenda: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 14 },
  pildora: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 13, borderRadius: 22, borderWidth: 1, borderColor: C.linea2 },
  pulsada: { opacity: 0.7 },
  punto: { width: 8, height: 8, borderRadius: 4 },
  nombre: { fontFamily: F.media, fontSize: 13, lineHeight: 18, color: C.tx2 },
  cifra: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.tx },
});
