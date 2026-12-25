import React, { useEffect, useState } from 'react';
import { Image, Share, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, Text, View } from './Idioma';
import { Icono } from './Navegacion';
import { ImagenOferta } from './Ofertas';
import { datosOferta, estadoOfertaPais, ESTADOS_PAIS } from './TarjetaOferta';
import { fechaAlta } from '../lib/recien-anadidas';
import { ALTA_PLATAFORMA_POR_SLUG } from '../lib/altas-plataformas-contenido';
import { hoyEspana } from '../lib/dia-espana';
import { fechaES } from '../lib/transparencia';
import { traducir } from '../lib/idioma';
import { C, COLOR_CATEGORIA, F, R, T, UI, pulsado } from '../lib/tema';
import { tacto } from '../lib/tacto';

/* ---------------------------------------------------------------------
   Los bloques nuevos de Inicio (25/12/2026), los de la web y la versión 22
   del prototipo de Víctor: lo último en tu país, las categorías con foto,
   el briefing, tu semana, las herramientas y la Academy. Las cifras salen
   del catálogo; las fotos ilustran el tipo de activo, no una oferta.
   --------------------------------------------------------------------- */
const FOTOS = {
  'Tesoro y fondos': require('../assets/inicio/tesoro.webp'),
  'Acciones y capital privado': require('../assets/inicio/acciones.webp'),
  'Inmobiliario': require('../assets/inicio/inmueble.webp'),
  'Crédito privado': require('../assets/inicio/credito.webp'),
  'Materias primas': require('../assets/inicio/materias.webp'),
  'Infraestructura': require('../assets/inicio/infraestructura.webp'),
};
const FOTO_ACADEMY = require('../assets/inicio/academy.webp');
const NOMBRE = { 'Acciones y capital privado': 'Acciones' };

/* La foto de fondo, siempre dentro de un hueco absoluto: suelta, en el móvil puede tomar su tamaño original. */
export function Fondo({ foto }) {
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}><Image source={foto} style={e.fondo} resizeMode="cover" accessible={false} /></View>;
}

/* El oscurecido de abajo, para que el texto se lea sobre cualquier foto. */
export function Velo({ id, alto = '70%', fuerza = 0.94 }) {
  return (
    <View pointerEvents="none" style={[e.velo, { height: alto }]}>
      <Svg width="100%" height="100%" accessible={false}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0B0A0A" stopOpacity="0" />
          <Stop offset="0.55" stopColor="#0B0A0A" stopOpacity={fuerza * 0.8} />
          <Stop offset="1" stopColor="#0B0A0A" stopOpacity={fuerza} />
        </LinearGradient></Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/* La oferta y las plataformas que entraron más tarde, con su fecha: lo mismo que la web. */
export function ultimosCambios(ofertas = [], plataformas = [], estadoDe = () => 'sin_confirmar') {
  const conAlta = ofertas.filter((o) => o?.coleccion === 'principales' && fechaAlta(o) && estadoDe(o) !== 'no_disponible');
  const puesto = { disponible: 0, con_requisitos: 1, sin_confirmar: 2 };
  const oferta = conAlta.sort((a, b) => fechaAlta(b).localeCompare(fechaAlta(a)) || puesto[estadoDe(a)] - puesto[estadoDe(b)] || a.slug.localeCompare(b.slug))[0] || null;
  const altas = plataformas.map((p) => ({ p, f: ALTA_PLATAFORMA_POR_SLUG[p?.slug] || '' })).filter((x) => x.f);
  const ultima = altas.reduce((m, x) => (x.f > m ? x.f : m), '');
  return { oferta, plataformas: altas.filter((x) => x.f === ultima).map((x) => x.p), fechaPlataformas: ultima };
}

function Fila({ foto, ante, colorAnte = C.senal, titulo, texto, onPress }) {
  return (
    <Pressable onPress={() => { tacto.abrir(); onPress?.(); }} style={({ pressed }) => [e.fila, pressed && e.pulsada]} accessibilityRole="button"
      noTraducir accessibilityLabel={[ante, titulo, texto].filter(Boolean).join('. ')}>
      {foto ? <View style={e.filaFoto}>{foto}</View> : null}
      <View style={e.filaTxt}>
        <Text noTraducir style={[e.ante, { color: colorAnte }]}>{ante}</Text>
        <Text noTraducir style={e.filaTit}>{titulo}</Text>
        {texto ? <Text noTraducir style={e.menor}>{texto}</Text> : null}
      </View>
      <Icono nombre="flecha" color={C.tx3} tamano={18} />
    </Pressable>
  );
}

export function LoUltimo({ ofertas, plataformas, pais, vigente, titular = '', deHoy = false, onNoticia, onAbrirOferta, onPlataformas, alDia, onAlDia }) {
  const { oferta, plataformas: nuevas, fechaPlataformas } = vigente ? ultimosCambios(ofertas, plataformas, (o) => estadoOfertaPais(o)) : { oferta: null, plataformas: [], fechaPlataformas: '' };
  const d = oferta ? datosOferta(oferta) : null, estado = oferta ? estadoOfertaPais(oferta) : '';
  const hoy = hoyEspana(new Date()), algoHoy = deHoy || (oferta && fechaAlta(oferta) === hoy) || (fechaPlataformas && fechaPlataformas === hoy);
  const nombres = nuevas.map((p) => p.nombre);
  if (!titular && !oferta && !nuevas.length) return null;
  return (
    <View style={e.caja} testID="inicio-ultimo">
      <Text style={e.tit} accessibilityRole="header"><Text>{algoHoy ? 'Hoy en' : 'Lo último en'}</Text> <Text>{pais.nombre}</Text></Text>
      <Text style={e.sub}>Tres cambios reales, con su fecha. Léelos y estás al día.</Text>
      {oferta ? <Fila foto={<ImagenOferta oferta={oferta} decorativa estilo={e.fotoLlena} />} titulo={oferta.titulo} onPress={() => onAbrirOferta?.(oferta)}
        ante={`${traducir(estado === 'disponible' ? 'Nueva para ti' : estado === 'con_requisitos' ? 'Nueva, con requisitos' : 'Nueva en el radar')} · ${fechaES(fechaAlta(oferta))}`}
        texto={[oferta.plataformaNombre, traducir(ESTADOS_PAIS[estado].texto), traducir(d.minimo)].join(' · ')} /> : null}
      {titular ? <Fila ante={traducir(deHoy ? 'Noticia de hoy' : 'Última noticia')} colorAnte={C.aviso} titulo={titular} onPress={onNoticia} /> : null}
      {nuevas.length ? <Fila ante={`${traducir(nuevas.length === 1 ? 'Plataforma nueva' : 'Plataformas nuevas')} · ${fechaES(fechaPlataformas)}`}
        titulo={nombres.length > 4 ? `${nombres.slice(0, 3).join(', ')} ${traducir('y')} ${nombres.length - 3} ${traducir('más')}` : nombres.join(', ')}
        texto={traducir('Ya están en el radar, con su registro y lo que declaran.')} onPress={onPlataformas} /> : null}
      <Pressable onPress={() => { tacto.eleccion(); onAlDia?.(); }} style={({ pressed }) => [e.b1, alDia && e.b1Hecho, pressed && pulsado(alDia ? 'b3' : 'b1')]} accessibilityRole="button" accessibilityState={{ selected: alDia }}>
        <Text style={[e.b1Txt, alDia && e.verde]}>{alDia ? 'Estás al día ✓' : 'Ya estoy al día'}</Text>
      </Pressable>
    </View>
  );
}

export function Categorias({ ofertas = [], vigente, onCategoria }) {
  const lista = Object.keys(FOTOS).map((k) => [k, ofertas.filter((o) => o?.categoria === k).length]).filter(([, n]) => n);
  if (!lista.length) return null;
  return (
    <View style={e.bloque} testID="inicio-categorias">
      <Text style={e.tit} accessibilityRole="header">Explora por categoría</Text>
      <Text style={e.sub}>Toca una y entra directo a lo tuyo.</Text>
      <View style={e.rejilla}>
        {lista.map(([k, n]) => (
          <Pressable key={k} onPress={() => { tacto.abrir(); onCategoria?.(k); }} style={({ pressed }) => [e.cat, pressed && e.pulsada]} accessibilityRole="button"
            noTraducir accessibilityLabel={`${traducir(NOMBRE[k] || k)}${vigente ? `: ${n} ${traducir('en el radar')}` : ''}`}>
            <Fondo foto={FOTOS[k]} />
            <Velo id="veloCat" alto="75%" fuerza={0.86} />
            <View style={[e.punto, { backgroundColor: COLOR_CATEGORIA[k] }]} />
            <Text style={e.catTit}>{NOMBRE[k] || k}</Text>
            {vigente ? <Text style={e.catN}><Text noTraducir>{String(n)}</Text> <Text>en el radar</Text></Text> : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/* Qué has abierto hoy y los días de la última semana: solo en este dispositivo. */
const CLAVE_DIA = 'rwadar-inicio-dia', CLAVE_DIAS = 'rwadar-inicio-dias';
const diasHasta = (hoy) => Array.from({ length: 7 }, (_, i) => new Date(Date.parse(`${hoy}T00:00:00Z`) - (6 - i) * 86400000).toISOString().slice(0, 10));
export function useRutinaInicio() {
  const hoy = hoyEspana(new Date()), semana = diasHasta(hoy);
  const [pasos, setPasos] = useState([]);
  const [dias, setDias] = useState([hoy]);
  useEffect(() => {
    let vivo = true;
    (async () => {
      const lee = async (clave) => { try { return JSON.parse(await AsyncStorage.getItem(clave)); } catch { return null; } };
      const dia = await lee(CLAVE_DIA), antes = await lee(CLAVE_DIAS);
      if (vivo && dia?.dia === hoy && Array.isArray(dia.pasos)) setPasos(dia.pasos.filter((x) => [0, 1, 2, 3].includes(x)));
      const lista = [...new Set([...(Array.isArray(antes) ? antes : []).filter((x) => semana.includes(x)), hoy])];
      if (vivo) setDias(lista);
      try { await AsyncStorage.setItem(CLAVE_DIAS, JSON.stringify(lista)); } catch { /* sin memoria, no se apunta */ }
    })();
    return () => { vivo = false; };
  }, [hoy]); // eslint-disable-line react-hooks/exhaustive-deps
  const guardar = (nuevos) => { setPasos(nuevos); AsyncStorage.setItem(CLAVE_DIA, JSON.stringify({ dia: hoy, pasos: nuevos })).catch(() => {}); };
  return { hoy, semana, dias, pasos, hacer: (n) => { if (!pasos.includes(n)) guardar([...pasos, n]); }, alDia: pasos.includes(0),
    alternarAlDia: () => guardar(pasos.includes(0) ? pasos.filter((x) => x !== 0) : [...pasos, 0]) };
}

const PASOS = [[1, 'Qué ha cambiado', 'Lo último en tu país, con su fecha y su fuente.'], [2, 'Lo que vigilas', 'Revisa tus guardados y su estado.'],
  [3, 'Una lección corta', 'Aprende una idea y aplícala a una oferta real.']];
export function Briefing({ pasos = [], onPaso }) {
  const hechos = PASOS.filter(([n]) => pasos.includes(n)).length;
  return (
    <View style={[e.caja, e.cajaVerde]} testID="inicio-briefing">
      <Text style={e.ante}>90 segundos · Sin humo</Text>
      <Text style={e.tit} accessibilityRole="header">Tu briefing, y ya estás al día.</Text>
      <Text style={e.sub}>Tres pasos cortos para volver cada día. Sin promesas: disponibilidad, coste, riesgos y fuente.</Text>
      {PASOS.map(([n, titulo, texto]) => {
        const hecho = pasos.includes(n);
        return (
          <Pressable key={n} onPress={() => { tacto.abrir(); onPaso?.(n); }} style={({ pressed }) => [e.paso, pressed && e.pulsada]} accessibilityRole="button">
            <View style={[e.num, hecho && e.numOn]}><Text noTraducir style={[e.numTxt, hecho && e.numTxtOn]}>{hecho ? '✓' : String(n)}</Text></View>
            <View style={e.filaTxt}><Text style={e.filaTit}>{titulo}</Text><Text style={e.menor}>{texto}</Text></View>
          </Pressable>
        );
      })}
      <View style={e.fin}><Text style={e.finTxt}><Text noTraducir style={e.verde}>{`${hechos}/3  `}</Text><Text>{hechos === 3 ? 'Ya estás al día. Hasta la próxima.' : 'Sin prisa: esto se acaba, no es una lista infinita.'}</Text></Text></View>
    </View>
  );
}

const LETRA = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
export function Semana({ semana, dias, hoy }) {
  const compartir = () => { tacto.abrir(); Share.share({ message: 'RWAdar · https://rwadar.app' }).catch(() => {}); };
  return (
    <View style={e.caja} testID="inicio-semana">
      <Text style={e.tit} accessibilityRole="header">Tu semana en el radar</Text>
      <Text style={e.sub}>Volver un minuto vale más que mirar una hora. Se apunta solo en este dispositivo.</Text>
      <View style={e.dias} accessible noTraducir accessibilityLabel={`${traducir('Los últimos siete días')}: ${dias.length}/7`}>
        {semana.map((d) => {
          const si = dias.includes(d);
          return (
            <View key={d} style={e.dia}>
              <View style={[e.diaN, si && e.numOn]}><Text noTraducir style={[e.diaTxt, si && e.numTxtOn]}>{si ? '✓' : String(Number(d.slice(8)))}</Text></View>
              <Text noTraducir style={[e.diaL, d === hoy && e.verde]}>{LETRA[new Date(`${d}T00:00:00Z`).getUTCDay()]}</Text>
            </View>
          );
        })}
      </View>
      <Pressable onPress={compartir} style={({ pressed }) => [e.b1, pressed && pulsado('b1')]} accessibilityRole="button"><Text style={e.b1Txt}>Compartir RWAdar</Text></Pressable>
    </View>
  );
}

export function Herramientas({ onAbrir }) {
  const lista = [['comparador', 'Comparador', 'Hasta tres ofertas, lado a lado', '⇄'], ['calculadora', 'Calculadora', 'Lo que cuesta, en euros', '€'],
    ['guardados', 'Mi radar', 'Lo que guardas, vigilado', 'diana'], ['plataformas', 'Plataformas', 'Quién responde, por escrito', 'etiqueta'],
    ['noticias', 'Noticias', 'Lo que cambia y por qué te importa', 'comunidad'], ['academy', 'Academy', 'Lecciones cortas, sin jerga', 'birrete']];
  return (
    <View style={[e.caja, e.cajaVerde]} testID="inicio-herramientas">
      <Text style={e.ante}>Herramientas · Decide en minutos</Text>
      <Text style={e.tit} accessibilityRole="header">Todo lo que ofrecemos, a un toque</Text>
      <Text style={e.sub}>Compara, calcula tu escenario y vigila cambios. Con fuente y fecha.</Text>
      <View style={e.rejilla}>
        {lista.map(([id, titulo, texto, icono]) => (
          <Pressable key={id} onPress={() => { tacto.abrir(); onAbrir?.(id); }} style={({ pressed }) => [e.herr, pressed && e.pulsada]} accessibilityRole="button" testID={`herr-${id}`}>
            <View style={e.herrIco}>{icono.length > 1 ? <Icono nombre={icono} color={C.senal} tamano={20} /> : <Text noTraducir style={e.herrSigno}>{icono}</Text>}</View>
            <Text style={e.filaTit}>{titulo}</Text>
            <Text style={e.menor}>{texto}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function BannerAcademy({ onAbrir }) {
  return (
    <View style={e.banner} testID="inicio-academy">
      <Fondo foto={FOTO_ACADEMY} />
      <Velo id="veloAcademy" alto="78%" />
      <Text style={e.ante}>Academy · Gratis</Text>
      <Text style={e.bannerTit} accessibilityRole="header">Aprende antes de contratar.</Text>
      <Text style={e.bannerSub}>Qué compras de verdad cuando tokenizas, en lecciones cortas. La primera, sin cuenta.</Text>
      <Pressable onPress={() => { tacto.abrir(); onAbrir?.(); }} style={({ pressed }) => [e.b1, pressed && pulsado('b1')]} accessibilityRole="button"><Text style={e.b1Txt}>Empezar la primera lección</Text></Pressable>
    </View>
  );
}

const e = StyleSheet.create({
  velo: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  caja: { marginTop: 20, padding: 16, borderRadius: R.xl, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1 },
  cajaVerde: { borderColor: '#2C4A3A', backgroundColor: '#13211A' },
  bloque: { marginTop: 30 },
  ante: { fontFamily: F.negrita, fontSize: 11.5, lineHeight: 16, letterSpacing: 0.7, textTransform: 'uppercase', color: C.senal },
  tit: { fontFamily: F.extra, fontSize: 24, lineHeight: 29, letterSpacing: -0.7, color: C.tx },
  sub: { ...T.menor, fontSize: 14.5, lineHeight: 21, color: C.tx2, marginTop: 5, marginBottom: 14 },
  menor: { ...T.menor, fontSize: 13.5, lineHeight: 19, color: C.tx2 },
  verde: { color: C.senal },
  pulsada: { opacity: 0.8 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, padding: 12, borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: 'rgba(255,255,255,0.03)' },
  filaFoto: { width: 70, height: 70, borderRadius: 14, overflow: 'hidden', backgroundColor: C.s2 },
  fotoLlena: { width: '100%', height: '100%', borderRadius: 0 },
  filaTxt: { flex: 1, minWidth: 0, gap: 2 },
  filaTit: { fontFamily: F.negrita, fontSize: 16, lineHeight: 21, letterSpacing: -0.2, color: C.tx },
  b1: { minHeight: 50, marginTop: 4, paddingHorizontal: 20, borderRadius: R.p, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center' },
  b1Hecho: { backgroundColor: C.senalT, borderWidth: 1, borderColor: C.senal },
  b1Txt: { fontFamily: F.negrita, fontSize: 16, lineHeight: 21, color: C.enSenal, textAlign: 'center' },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  cat: { width: '48.5%', height: 138, borderRadius: 22, overflow: 'hidden', borderWidth: 1, borderColor: C.linea2, justifyContent: 'flex-end', padding: 14, backgroundColor: C.s2 },
  fondo: { width: '100%', height: '100%' },
  punto: { position: 'absolute', left: 14, top: 14, width: 11, height: 11, borderRadius: 6, borderWidth: 2, borderColor: 'rgba(0,0,0,0.45)' },
  catTit: { fontFamily: F.extra, fontSize: 17, lineHeight: 22, letterSpacing: -0.3, color: C.tx },
  catN: { ...T.menor, fontSize: 13, lineHeight: 18, color: C.tx },
  paso: { flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 10, padding: 14, borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: 'rgba(11,10,10,0.34)' },
  num: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: 'rgba(37,227,154,0.45)', backgroundColor: C.senalT, alignItems: 'center', justifyContent: 'center' },
  numOn: { backgroundColor: C.senal, borderColor: C.senal },
  numTxt: { fontFamily: F.extra, fontSize: 15, lineHeight: 20, color: C.senal },
  numTxtOn: { color: C.enSenal },
  fin: { padding: 13, borderRadius: 16, backgroundColor: C.senalT },
  finTxt: { fontFamily: F.media, fontSize: 14.5, lineHeight: 21, color: C.tx },
  dias: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  dia: { alignItems: 'center', gap: 5 },
  diaN: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s2, alignItems: 'center', justifyContent: 'center' },
  diaTxt: { fontFamily: F.semi, fontSize: 13, lineHeight: 17, color: C.tx2 },
  diaL: { fontFamily: F.media, fontSize: 12, lineHeight: 16, color: C.tx2 },
  herr: { width: '48.5%', padding: 14, gap: 4, borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: 'rgba(11,10,10,0.36)' },
  herrIco: { width: 40, height: 40, marginBottom: 8, borderRadius: 13, backgroundColor: C.senalT, alignItems: 'center', justifyContent: 'center' },
  herrSigno: { fontFamily: F.negrita, fontSize: 19, lineHeight: 24, color: C.senal },
  banner: { marginTop: 30, minHeight: 400, padding: 18, borderRadius: R.xl, overflow: 'hidden', borderWidth: 1, borderColor: C.linea2, justifyContent: 'flex-end', backgroundColor: C.s2 },
  bannerTit: { fontFamily: F.extra, fontSize: 28, lineHeight: 32, letterSpacing: -0.9, color: C.tx, marginTop: 4 },
  bannerSub: { ...T.menor, fontSize: 15, lineHeight: 22, color: C.tx, marginTop: 6, marginBottom: 14 },
});
