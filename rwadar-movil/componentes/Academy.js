import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { FuenteOriginal, Image, Pressable, ScrollView, Text, View } from './Idioma';
import { C, F, R, T, UI } from '../lib/tema';
import { tacto } from '../lib/tacto';
import { Icono } from './Navegacion';
import { AVISO_COMUN, DESTINOS, LECCIONES, NIVELES } from '../lib/academy-contenido';
import { leerProgresoAcademy, guardarProgresoAcademy } from '../lib/datos';
import { alternarLeida, progresoVacio, registrarTest } from '../lib/academy-progreso';
import Colaboradoras from './Colaboradoras';
import { PASOS } from './ExplicadorNativo';

/* ---------------------------------------------------------------------
   RWAdar Academy, nativa
   ---------------------------------------------------------------------
   Las lecciones NO se escriben aquí: lib/academy-contenido.js lo genera
   rwadar-academy.js a partir de los mismos Markdown que la web. Este
   componente solo sabe pintar sus bloques (párrafos, listas, tablas,
   recuadros, test…), así que una lección nueva no exige tocar código.

   El progreso (leídas y aciertos del test) se queda en el dispositivo.
   Los botones de cada lección llevan al radar de la app o, si el destino
   solo existe en la web (el comparador), abren la web. Un destino que
   todavía no existe se muestra como «Próximamente», nunca como un botón
   que no lleva a ninguna parte.

   07/12/2026 · Víctor, con la web abierta en su iPhone: «usa la versión de
   mi iPhone y pon todas las versiones móviles como está» y «toda la app, no
   dejes ninguna pestaña ni ninguna parte por copiar». La pestaña sigue a la
   de la web del móvil (#movilPanelAcademy de index.html): la cabecera de la
   app, la tarjeta del libro con las lecciones leídas, la fila del tutorial
   3D y la tarjeta de las lecciones por niveles. La lección sigue a su página
   (/academy/<lección>): sobrelínea en verde, datos, «En 30 segundos» con sus
   dos atajos, «En esta lección» y las vecinas una debajo de otra. Donde la
   web habla de «este navegador» o de crear la cuenta, aquí se dice lo que
   es verdad en la app: se entra con cuenta y el progreso vive en el
   dispositivo.

   28/12/2026 · Víctor, con el boceto de la pestaña: «Y esto actualízalo así
   y que funcione todo a la perfección». El índice pasa a ser: «Academy» y
   cuántas lecciones hay, la tarjeta con foto de la primera lección, la fila
   del tutorial 3D, «Tu recorrido» con una pestaña por nivel y «Ver mi
   progreso», que despliega lo leído en este dispositivo. La lección abierta
   no cambia. Todas las cifras salen de las lecciones, nunca del boceto.
   --------------------------------------------------------------------- */

const LETRAS = 'ABCD';
const SLUGS = LECCIONES.map((l) => l.slug);
const PUBLICADAS = LECCIONES.filter((l) => l.publicado);
const nivelDe = (id) => NIVELES.find((n) => n.id === id);
const numeroNivel = (id) => NIVELES.findIndex((n) => n.id === id) + 1;
/* La foto de la tarjeta de arriba: la misma del banner de Academy de Inicio. */
const FOTO_ACADEMY = require('../assets/inicio/academy.webp');
const dosCifras = (n) => String(n).padStart(2, '0');
/* El título de las filas y de la tarjeta: el corto si la lección lo trae; si no, el entero. */
const tituloCorto = (l) => l.tituloCorto || l.titulo;
/* La frase de la app sobre dónde vive el progreso (la web dice «en este
   navegador»): la misma en «Ver mi progreso» y bajo «Marcar como leída». */
const NOTA_PROGRESO = 'Accedes con tu cuenta. Tu progreso se guarda solo en este dispositivo, separado por cuenta; no se sincroniza. «Borrar datos del dispositivo» también lo borra.';
const textoPlano = (tramos) => tramos.map((t) => t.v || '').join('');

/* Un botón puede llevar a otra lección («leccion:slug») o a un destino
   del producto definido en academy.json. */
export function resolverDestino(clave) {
  const leccion = String(clave).match(/^leccion:(.+)$/);
  if (leccion) {
    const l = LECCIONES.find((x) => x.slug === leccion[1]);
    if (!l) return { estado: 'proximamente', etiqueta: 'Lección' };
    return l.publicado
      ? { estado: 'disponible', etiqueta: `Lección ${l.modulo}`, app: 'leccion', slug: l.slug }
      : { estado: 'proximamente', etiqueta: `Lección ${l.modulo}` };
  }
  return DESTINOS[clave] || { estado: 'proximamente', etiqueta: 'Próximamente' };
}

const soloAcciones = (tramos) => tramos.some((t) => t.a) &&
  tramos.every((t) => t.a || t.br || (t.v !== undefined && /^[\s·—–-]*$/.test(t.v)));

export default function Academy({ slug, onAbrirLeccion, onVolver, onCerrar, onAccion, onExplicar }) {
  const [progreso, setProgreso] = useState(progresoVacio);
  const [guardadoFallido, setGuardadoFallido] = useState(false);
  /* El nivel elegido en «Tu recorrido» vive aquí y no en el índice: el índice se
     desmonta al abrir una lección, y al volver tiene que seguir en el nivel que
     se estaba mirando (si no, tras leer la 7 había que volver a tocar «Avanzado»). */
  const [nivel, setNivel] = useState(NIVELES[0].id);
  const desplazamiento = useRef(null);

  useEffect(() => {
    let vivo = true;
    leerProgresoAcademy(SLUGS).then((leido) => { if (vivo) setProgreso(leido); });
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    desplazamiento.current?.scrollTo?.({ y: 0, animated: false });
  }, [slug]);

  const actualizar = async (siguiente) => {
    setProgreso(siguiente);
    try {
      await guardarProgresoAcademy(siguiente);
      setGuardadoFallido(false);
    } catch {
      setGuardadoFallido(true);
    }
  };

  const leccion = slug ? LECCIONES.find((l) => l.slug === slug && l.publicado) : null;

  const accion = (clave) => {
    const destino = resolverDestino(clave);
    if (destino.estado === 'proximamente') return;
    tacto.abrir();
    if (destino.app === 'leccion') onAbrirLeccion(destino.slug);
    else onAccion(destino);
  };

  /* Los atajos de una lección («test de 3 preguntas», «En esta lección») bajan
     hasta su apartado. */
  const bajarA = (y) => desplazamiento.current?.scrollTo?.({ y: Math.max(0, y), animated: true });

  return (
    <View style={e.pantalla}>
      {/* La lista de lecciones va bajo la cabecera de la app (logo, «Academy»,
          campana y ayuda), como en la web del móvil (07/12/2026). Esta, con
          «volver», solo sale dentro de una lección o si la pantalla se abre
          como hoja que se cierra. */}
      {leccion || onCerrar ? (
        <View style={e.cab}>
          {leccion ? (
            <Pressable onPress={onVolver} style={({ pressed }) => [e.boton, pressed && e.pulsado]} hitSlop={8}
              accessibilityRole="button" accessibilityLabel="Volver a las lecciones">
              <Text style={e.botonTxt}>‹</Text>
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={e.cabEtiqueta}>RWAdar Academy</Text>
            <Text style={e.cabTitulo} numberOfLines={1} accessibilityRole="header">
              {leccion ? `Lección ${leccion.modulo} de ${PUBLICADAS.length}` : 'Lecciones'}
            </Text>
          </View>
          {/* Como pestaña no se cierra: se cambia de pestaña. */}
          {onCerrar ? (
            <Pressable onPress={onCerrar} style={({ pressed }) => [e.boton, pressed && e.pulsado]} hitSlop={8}
              accessibilityRole="button" accessibilityLabel="Cerrar RWAdar Academy">
              <Text style={e.cerrarTxt}>✕</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <ScrollView ref={desplazamiento} contentContainerStyle={[e.cuerpo, !leccion && e.cuerpoIndice]}>
        {guardadoFallido ? (
          <Text style={e.aviso} accessibilityRole="alert">
            No se pudo guardar el progreso en este dispositivo. La lección se puede leer igual.
          </Text>
        ) : null}
        {leccion ? (
          <Leccion
            key={leccion.slug}
            l={leccion}
            progreso={progreso}
            onAccion={accion}
            onMarcar={() => { tacto.seguir(); actualizar(alternarLeida(progreso, leccion.slug)); }}
            onTest={(aciertos, total) => actualizar(registrarTest(progreso, leccion.slug, aciertos, total))}
            onAbrirLeccion={onAbrirLeccion}
            onWeb={() => onAccion({ app: 'web', url: leccion.url })}
            onBajar={bajarA}
          />
        ) : (
          <Indice progreso={progreso} nivel={nivel} onNivel={setNivel} onAbrirLeccion={onAbrirLeccion} onExplicar={onExplicar} />
        )}
        {/* Empresas colaboradoras (01/12/2026), al final de cada pestaña. */}
        {!leccion ? <Colaboradoras onAbrirEnlace={(url) => onAccion?.({ app: 'web', url })} /> : null}
      </ScrollView>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Índice                                                               */
/* ------------------------------------------------------------------ */
/* El índice del boceto de Víctor del 28/12/2026, de arriba abajo: «Academy» y
   cuántas lecciones hay; la tarjeta con foto de la primera lección; la fila
   del tutorial 3D; «Tu recorrido», con una pestaña por nivel y sus lecciones;
   y «Ver mi progreso», que se despliega aquí mismo (no abre la web). En la
   app se entra siempre con cuenta (App.js no pinta ninguna pestaña sin ella):
   por eso las filas no dicen «Sin cuenta» ni «Cuenta gratuita». */
function Indice({ progreso, nivel, onNivel, onAbrirLeccion, onExplicar }) {
  const [progresoAbierto, setProgresoAbierto] = useState(false);
  const leidas = PUBLICADAS.filter((l) => progreso.leidas.includes(l.slug)).length;
  const primera = PUBLICADAS[0];
  return (
    <View>
      <View style={e.cabIndice}>
        <Text style={e.cabIndiceTit} accessibilityRole="header">Academy</Text>
        <Text style={e.cabIndiceN}>{`${PUBLICADAS.length} lecciones`}</Text>
      </View>

      {/* La primera lección publicada, con sus datos de verdad. La foto va en un hueco
          absoluto: suelta, en el móvil toma su tamaño original (23/12/2026). */}
      {primera ? (
        <View style={e.portada}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Image source={FOTO_ACADEMY} style={e.portadaFoto} resizeMode="cover" accessible={false} />
          </View>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" accessible={false}>
              <Defs><LinearGradient id="veloIndiceAcademy" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#0B0A0A" stopOpacity="0.9" />
                <Stop offset="0.55" stopColor="#0B0A0A" stopOpacity="0.68" />
                <Stop offset="1" stopColor="#0B0A0A" stopOpacity="0.2" />
              </LinearGradient></Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#veloIndiceAcademy)" />
            </Svg>
          </View>
          <Text style={e.portadaAnte}>{'Lección'}{` ${dosCifras(primera.modulo)} · ${primera.minutos} min`}</Text>
          <Text style={e.portadaTit} accessibilityRole="header" numberOfLines={4}>{tituloCorto(primera)}</Text>
          <Pressable onPress={() => { tacto.abrir(); onAbrirLeccion(primera.slug); }}
            style={({ pressed }) => [e.portadaBoton, pressed && e.verTodasPulsada]}
            accessibilityRole="button"
            accessibilityLabel={`Lección ${primera.modulo}: ${tituloCorto(primera)}. ${primera.minutos} minutos. Empezar gratis.`}>
            <Text style={e.portadaBotonTxt}>Empezar gratis{' →'}</Text>
          </Pressable>
        </View>
      ) : null}

      {/* El tutorial de siempre (onExplicar), ahora en una fila: «Tutorial 3D» y sus pasos. */}
      <Pressable onPress={() => { tacto.abrir(); onExplicar(); }}
        style={({ pressed }) => [e.tutorial, pressed && e.tutorialPulsado]}
        accessibilityRole="button" accessibilityLabel="Empezar tutorial 3D"
        accessibilityHint="Tutorial de Academy en cuatro pasos, también explicados en texto">
        <Svg width={16} height={16} viewBox="0 0 24 24" accessible={false}>
          <Path d="M7 4.5v15l12.5-7.5z" fill="none" stroke={C.senal} strokeWidth={2.2} strokeLinejoin="round" />
        </Svg>
        <Text style={e.tutorialTit}>Tutorial 3D</Text>
        <Text style={e.tutorialPasos}>{PASOS.length} pasos</Text>
        <Icono nombre="flecha" color={C.tx2} tamano={16} />
      </Pressable>

      <Text style={e.recorridoTit} accessibilityRole="header">Tu recorrido</Text>
      {/* Una pestaña por nivel; debajo, solo las lecciones del nivel elegido. */}
      <View style={e.niveles} accessibilityRole="tablist" accessibilityLabel="Tu recorrido">
        {NIVELES.map((n) => {
          const elegido = n.id === nivel;
          return (
            <Pressable key={n.id} onPress={() => { if (!elegido) { tacto.eleccion(); onNivel(n.id); } }}
              style={({ pressed }) => [e.nivelTab, elegido && e.nivelTabOn, pressed && !elegido && e.filaPulsada]}
              accessibilityRole="tab" accessibilityState={{ selected: elegido }}>
              <Text style={[e.nivelTxt, elegido && e.nivelTxtOn]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{n.nombre}</Text>
            </Pressable>
          );
        })}
      </View>
      <LeccionesNivel nivel={nivel} progreso={progreso} onAbrirLeccion={onAbrirLeccion} />

      {/* El progreso de verdad, el de este dispositivo: se despliega aquí, sin salir de la app. */}
      <Pressable onPress={() => { tacto.eleccion(); setProgresoAbierto(!progresoAbierto); }}
        style={({ pressed }) => [e.verProgreso, pressed && e.verProgresoPulsado]}
        accessibilityRole="button" accessibilityState={{ expanded: progresoAbierto }} accessibilityLabel="Ver mi progreso">
        <Text style={e.verProgresoTxt}>Ver mi progreso</Text>
        <Text noTraducir style={e.verProgresoTxt} accessibilityElementsHidden importantForAccessibility="no">{progresoAbierto ? '▴' : '▾'}</Text>
      </Pressable>
      {progresoAbierto ? <ProgresoIndice leidas={leidas} /> : null}

      {/* El aviso legal no está en la pestaña de la web (allí va en /academy/): la app lo conserva, al final. */}
      <View style={e.legalIndice}><AvisoLegal /></View>
    </View>
  );
}

/* Las lecciones de un nivel, en filas. */
export function LeccionesNivel({ nivel, progreso, onAbrirLeccion }) {
  return (
    <View style={e.filas}>
      {LECCIONES.filter((l) => l.nivel === nivel).map((l) => (
        <Fila key={l.slug} l={l} progreso={progreso} onPress={() => { tacto.abrir(); onAbrirLeccion(l.slug); }} />
      ))}
    </View>
  );
}

/* Lo que despliega «Ver mi progreso»: la barra y cuántas llevas leídas en este dispositivo. */
export function ProgresoIndice({ leidas }) {
  const total = PUBLICADAS.length;
  const frase = `${leidas} de ${total} lecciones leídas en este dispositivo`;
  return (
    <View style={e.progreso} accessibilityLiveRegion="polite">
      <View style={e.barra} accessible accessibilityRole="progressbar" accessibilityLabel={frase}
        accessibilityValue={{ min: 0, max: total, now: leidas }}>
        <View style={[e.barraLlena, { width: `${total ? Math.round((leidas / total) * 100) : 0}%` }]} />
      </View>
      {/* La barra ya lo dice a quien usa lector de pantalla: aquí no se repite. */}
      <Text style={e.progresoTxt} accessibilityElementsHidden importantForAccessibility="no">{frase}</Text>
      <Text style={e.progresoNota}>{NOTA_PROGRESO}</Text>
    </View>
  );
}

/* Una lección de la lista: la insignia con su número, el título corto en
   negrita y debajo los minutos; si ya la leíste o hiciste el test, se dice en
   verde. Una lección sin publicar dice «Próximamente» y no se puede pulsar. */
function Fila({ l, progreso, onPress }) {
  const leida = progreso.leidas.includes(l.slug);
  const test = progreso.tests[l.slug];
  const estado = !l.publicado ? 'Próximamente'
    : [leida ? '✓ Leída' : '', test ? `Test ${test.aciertos}/${test.total}` : ''].filter(Boolean).join(' · ');
  const contenido = (
    <>
      <View style={e.filaNum}><Text style={e.filaNumTxt}>{dosCifras(l.modulo)}</Text></View>
      <View style={e.filaCuerpo}>
        <Text style={[e.filaTit, !l.publicado && e.filaTitPronto]}>{tituloCorto(l)}</Text>
        <View style={e.filaDatos}>
          <Text style={e.filaMeta}>{`${l.minutos} min`}</Text>
          {estado ? <Text style={[e.filaEstado, !l.publicado && e.filaEstadoPronto]}>{estado}</Text> : null}
        </View>
      </View>
    </>
  );
  if (!l.publicado) {
    return <View style={e.fila} accessible accessibilityLabel={`Lección ${l.modulo}: ${tituloCorto(l)}. Próximamente`}>{contenido}</View>;
  }
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [e.fila, pressed && e.filaPulsada]}
      accessibilityRole="button"
      accessibilityLabel={`Lección ${l.modulo}: ${tituloCorto(l)}. ${l.minutos} minutos.${estado ? ` ${estado}.` : ''}`}>
      {contenido}
      <Icono nombre="flecha" color={C.tx2} tamano={16} />
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Lección                                                              */
/* ------------------------------------------------------------------ */
function Leccion({ l, progreso, onAccion, onMarcar, onTest, onAbrirLeccion, onWeb, onBajar }) {
  const nivel = nivelDe(l.nivel);
  const leida = progreso.leidas.includes(l.slug);
  const indice = LECCIONES.findIndex((x) => x.slug === l.slug);
  const anterior = LECCIONES[indice - 1];
  const siguiente = LECCIONES[indice + 1];
  /* «En esta lección» nace plegado, como en la web del móvil. */
  const [indiceAbierto, setIndiceAbierto] = useState(false);
  /* Dónde queda cada apartado, para los atajos: lo anota cada uno al colocarse
     (y otra vez si se mueve, p. ej. al desplegar «En esta lección»). */
  const sitios = useRef({});
  const anotar = (clave) => (ev) => { sitios.current[clave] = ev.nativeEvent.layout.y; };
  const bajar = (clave) => {
    const y = sitios.current[clave];
    if (typeof y !== 'number') return;
    tacto.eleccion();
    onBajar?.((sitios.current.raiz || 0) + y - 12);
  };
  /* Los mismos apartados que el índice de la web: los títulos del texto y los
     tres fijos del final. */
  const apartados = [
    ...l.cuerpo.map((b, k) => (b.t === 'h3' ? { clave: `h${k}`, titulo: textoPlano(b.texto) } : null)).filter(Boolean),
    { clave: 'glosario', titulo: 'Glosario' },
    { clave: 'test', titulo: 'Comprueba lo que has aprendido' },
    { clave: 'paso', titulo: 'Da el siguiente paso' },
  ];

  return (
    <View onLayout={anotar('raiz')}>
      {/* Como la página de la lección en la web (07/12/2026): «Lección 1 de 9 · Nivel 1 · Entender», en verde. */}
      <Text style={e.sobrelineaLeccion}>{`Lección ${l.modulo} de ${PUBLICADAS.length} · Nivel ${numeroNivel(l.nivel)} · ${nivel.lema}`}</Text>
      <Text style={e.titular} accessibilityRole="header">{l.titulo}</Text>
      <View style={e.meta}>
        <Dato etiqueta="Nivel" valor={nivel.nombre} />
        <Dato etiqueta="Lectura" valor={`${l.minutos} min`} />
        <Dato etiqueta="Categoría" valor={l.categoria} />
        <Dato etiqueta="Última revisión legal" valor={l.revisionLegalTexto} />
        <Dato etiqueta="Jurisdicción" valor={l.jurisdiccion} />
      </View>
      {leida ? <Text style={e.leidaAviso}>✓ Marcaste esta lección como leída.</Text> : null}

      {/* En inglés, el texto de la lección sigue en castellano y se avisa, como en la web. */}
      <FuenteOriginal idiomaOriginal="es-ES" />
      <Bloques bloques={l.preambulo} onAccion={onAccion} />

      <View style={e.tldr}>
        <Text style={e.tldrTit} accessibilityRole="header">En 30 segundos</Text>
        {l.tldr.map((tramos, k) => (
          <View key={k} style={e.tldrFila}>
            <View style={e.tldrNum}><Text style={e.tldrNumTxt}>{k + 1}</Text></View>
            <Texto tramos={tramos} estilo={e.tldrTxt} onAccion={onAccion} />
          </View>
        ))}
        {/* Los dos atajos del pie, como en la web: al test y al siguiente paso. */}
        <Text style={e.tldrPie}>
          {'¿Con esto te basta? Ve directo al'}
          {' '}
          <Text style={e.tldrEnlace} onPress={() => bajar('test')} accessibilityRole="link">{`test de ${l.quiz.length} preguntas`}</Text>
          {' '}
          {'o al'}
          {' '}
          <Text style={e.tldrEnlace} onPress={() => bajar('paso')} accessibilityRole="link">siguiente paso</Text>
          {'.'}
        </Text>
      </View>

      {/* «En esta lección»: el índice plegable de la página de la web. */}
      <View style={e.indice}>
        <Pressable onPress={() => { tacto.eleccion(); setIndiceAbierto(!indiceAbierto); }}
          style={({ pressed }) => [e.indiceCab, pressed && e.filaPulsada]}
          accessibilityRole="button" accessibilityState={{ expanded: indiceAbierto }}>
          <Text style={e.indiceTit}>En esta lección</Text>
          <Text style={e.indiceSigno} accessibilityElementsHidden importantForAccessibility="no">{indiceAbierto ? '–' : '+'}</Text>
        </Pressable>
        {indiceAbierto ? (
          <View style={e.indiceLista}>
            {apartados.map((a) => (
              <Pressable key={a.clave} onPress={() => bajar(a.clave)}
                style={({ pressed }) => [e.indiceFila, pressed && e.filaPulsada]} accessibilityRole="link">
                <Text style={e.indiceFilaTxt}>{a.titulo}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <Bloques bloques={l.cuerpo} onAccion={onAccion} onSeccion={(k) => anotar(`h${k}`)} />

      <Text style={e.seccion} accessibilityRole="header" onLayout={anotar('glosario')}>Glosario</Text>
      {l.glosario.map((g) => (
        <View key={g.termino} style={e.glosario}>
          <Text style={e.glosarioTermino}>{g.termino}</Text>
          <Texto tramos={g.definicion} estilo={e.parrafoMenor} onAccion={onAccion} />
        </View>
      ))}

      <View onLayout={anotar('test')}>
        <Test key={l.slug} preguntas={l.quiz} onAccion={onAccion} onTerminar={onTest} onSiguientePaso={() => bajar('paso')} />
      </View>

      <View style={e.paso} onLayout={anotar('paso')}>
        <Text style={e.pasoSobrelinea}>Da el siguiente paso</Text>
        <Text style={e.pasoTit}>{l.siguientePaso.titulo}</Text>
        <Bloques bloques={l.siguientePaso.bloques} onAccion={onAccion} />
      </View>

      {/* Como en la web: el botón a su ancho y, debajo, dónde se guarda (aquí, en el dispositivo). */}
      <View style={e.marcarCaja}>
        <Pressable onPress={onMarcar}
          style={({ pressed }) => [e.marcar, leida && e.marcarOn, pressed && e.pulsado]}
          accessibilityRole="button" accessibilityState={{ selected: leida }}>
          <Text style={[e.marcarTxt, leida && e.marcarTxtOn]}>{leida ? '✓ Leída · quitar la marca' : 'Marcar como leída'}</Text>
        </Pressable>
        <Text style={e.marcarNota}>{NOTA_PROGRESO}</Text>
      </View>

      {/* Las vecinas, una debajo de otra y a todo el ancho, como en la web del móvil. */}
      <View style={e.vecinas}>
        {anterior ? <Vecina l={anterior} lado="anterior" onPress={() => onAbrirLeccion(anterior.slug)} /> : null}
        {siguiente ? <Vecina l={siguiente} lado="siguiente" onPress={() => onAbrirLeccion(siguiente.slug)} /> : null}
      </View>

      <AvisoLegal leccion={l} onAccion={onAccion} />
      <Text style={e.revision}>
        Contenido revisado el {l.revisionLegalTexto}. Jurisdicción de referencia: {l.jurisdiccion}.
      </Text>
      <Pressable onPress={onWeb} style={({ pressed }) => [e.web, pressed && e.pulsado]} accessibilityRole="link">
        <Text style={e.webTxt}>Abrir esta lección en la web ↗</Text>
      </Pressable>
    </View>
  );
}

function Dato({ etiqueta, valor }) {
  return (
    <View style={e.dato}>
      <Text style={e.datoEtiqueta}>{etiqueta}</Text>
      <Text style={e.datoValor}>{valor}</Text>
    </View>
  );
}

function Vecina({ l, lado, onPress }) {
  // El mismo rótulo que la web: «← Anterior · Lección 1» y «Siguiente → · Lección 3».
  const etiqueta = lado === 'anterior' ? `← Anterior · Lección ${l.modulo}` : `Siguiente → · Lección ${l.modulo}`;
  if (!l.publicado) {
    return (
      <View style={[e.vecina, e.vecinaPronto]}>
        <Text style={[e.vecinaEtiqueta, e.apagado]}>{etiqueta}</Text>
        <Text style={[e.vecinaEtiqueta, e.vecinaPronta]}>Próximamente</Text>
        <Text style={e.vecinaTit} numberOfLines={3}>{l.titulo}</Text>
      </View>
    );
  }
  return (
    <Pressable onPress={() => { tacto.abrir(); onPress(); }} style={({ pressed }) => [e.vecina, pressed && e.pulsado]}
      accessibilityRole="button" accessibilityLabel={`${lado === 'anterior' ? 'Anterior' : 'Siguiente'}: lección ${l.modulo}, ${l.titulo}`}>
      <Text style={e.vecinaEtiqueta}>{etiqueta}</Text>
      <Text style={e.vecinaTit} numberOfLines={3}>{l.titulo}</Text>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Test                                                                 */
/* ------------------------------------------------------------------ */
function Test({ preguntas, onAccion, onTerminar, onSiguientePaso }) {
  const [respuestas, setRespuestas] = useState({});
  const [abiertas, setAbiertas] = useState({});
  const contestadas = Object.keys(respuestas).length;
  const aciertos = preguntas.filter((p, k) => respuestas[k] === p.correcta).length;

  const responder = (k, opcion) => {
    if (respuestas[k] !== undefined) return;
    const siguiente = { ...respuestas, [k]: opcion };
    setRespuestas(siguiente);
    if (opcion === preguntas[k].correcta) tacto.seguir(); else tacto.soltar();
    if (Object.keys(siguiente).length === preguntas.length) {
      onTerminar(preguntas.filter((p, i) => siguiente[i] === p.correcta).length, preguntas.length);
    }
  };

  return (
    <View>
      <Text style={e.seccion} accessibilityRole="header">Comprueba lo que has aprendido</Text>
      <Text style={e.parrafoMenor}>
        {preguntas.length} preguntas. No hay nota ni se envía nada: al responder verás si has acertado y por qué.
      </Text>
      {preguntas.map((p, k) => {
        const elegida = respuestas[k];
        const respondida = elegida !== undefined;
        const acierto = elegida === p.correcta;
        const mostrar = respondida || abiertas[k];
        return (
          <View key={k} style={e.pregunta}>
            <Text style={e.preguntaNum}>Pregunta {k + 1} de {preguntas.length}</Text>
            <Texto tramos={p.enunciado} estilo={e.preguntaTxt} onAccion={onAccion} />
            {p.opciones.map((o, i) => {
              const esCorrecta = respondida && i === p.correcta;
              const esFallo = respondida && i === elegida && !acierto;
              return (
                <Pressable key={i} onPress={() => responder(k, i)} disabled={respondida}
                  style={({ pressed }) => [e.opcion, esCorrecta && e.opcionBien, esFallo && e.opcionMal, pressed && !respondida && e.pulsado]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: elegida === i, disabled: respondida }}
                  accessibilityLabel={`${LETRAS[i]}. ${o.map((t) => t.v || '').join('')}${esCorrecta ? '. Respuesta correcta' : esFallo ? '. Respuesta incorrecta' : ''}`}>
                  <View style={[e.letra, esCorrecta && e.letraBien, esFallo && e.letraMal]}>
                    <Text style={[e.letraTxt, (esCorrecta || esFallo) && e.letraTxtMarcada]}>{LETRAS[i]}</Text>
                  </View>
                  <Texto tramos={o} estilo={[e.opcionTxt, esCorrecta && e.opcionTxtBien]} onAccion={onAccion} />
                </Pressable>
              );
            })}
            {respondida ? (
              <Text style={[e.veredicto, acierto ? e.veredictoBien : e.veredictoMal]} accessibilityLiveRegion="polite">
                {acierto ? '✓ Correcto. Lee la explicación para fijarlo.' : `✕ No es esa. La correcta es la ${LETRAS[p.correcta]}: aquí tienes por qué.`}
              </Text>
            ) : null}
            {mostrar ? (
              <View style={e.explicacion}>
                <Text style={e.explicacionTit}>Respuesta correcta: {LETRAS[p.correcta]}.</Text>
                <Bloques bloques={p.explicacion} onAccion={onAccion} />
              </View>
            ) : (
              <Pressable onPress={() => setAbiertas({ ...abiertas, [k]: true })} style={e.verRespuesta}
                accessibilityRole="button" hitSlop={6}>
                <Text style={e.verRespuestaTxt}>Ver respuesta</Text>
              </Pressable>
            )}
          </View>
        );
      })}
      {contestadas === preguntas.length ? (
        <View style={e.resumen} accessibilityLiveRegion="polite">
          <Text style={e.resumenTxt}>
            {`Has acertado ${aciertos} de ${preguntas.length}.${aciertos === preguntas.length ? ' Lección dominada.' : ' Repasa las explicaciones de las que fallaste.'}`}
          </Text>
          {/* Como en la web: al acabar el test, el atajo al siguiente paso. */}
          {onSiguientePaso ? (
            <Pressable onPress={onSiguientePaso} style={({ pressed }) => [e.resumenAccion, pressed && e.verTodasPulsada]}
              accessibilityRole="link">
              <Text style={e.accionTxt}>Da el siguiente paso{' ↓'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Aviso legal: el común sale de una sola fuente (aviso-legal.md)        */
/* ------------------------------------------------------------------ */
function AvisoLegal({ leccion, onAccion }) {
  return (
    <View style={e.legal}>
      <Text style={e.legalTit}>Aviso importante</Text>
      {/* El aviso legal es contenido revisado: se queda en castellano también en inglés. */}
      <FuenteOriginal idiomaOriginal="es-ES" />
      {AVISO_COMUN.map((tramos, k) => <Texto key={k} tramos={tramos} estilo={e.legalTxt} onAccion={onAccion} original />)}
      {leccion && leccion.notaLegal.length ? (
        <View style={[e.legalPropio, leccion.avisoReforzado && e.legalReforzado]}>
          <Text style={[e.legalEtiqueta, leccion.avisoReforzado && e.legalEtiquetaReforzada]}>
            {leccion.avisoReforzado ? 'Aviso reforzado para esta lección' : 'Sobre esta lección'}
          </Text>
          {leccion.notaLegal.map((b, k) => (
            <Texto key={k} tramos={b.texto} estilo={[e.legalTxt, leccion.avisoReforzado && e.legalTxtReforzado]} onAccion={onAccion} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Bloques y texto                                                      */
/* ------------------------------------------------------------------ */
/* `onSeccion` solo lo pasa el texto de la lección: cada título anota dónde
   queda para el índice «En esta lección». */
function Bloques({ bloques, onAccion, onSeccion }) {
  return bloques.map((b, k) => (
    <Bloque key={k} b={b} onAccion={onAccion} onColocado={onSeccion && b.t === 'h3' ? onSeccion(k) : undefined} />
  ));
}

function Bloque({ b, onAccion, onColocado }) {
  switch (b.t) {
    case 'p': {
      if (soloAcciones(b.texto)) {
        return <Acciones tramos={b.texto.filter((t) => t.a)} onAccion={onAccion} />;
      }
      const notas = [...new Set(b.texto.filter((t) => t.a).map((t) => resolverDestino(t.a).nota).filter(Boolean))];
      return (
        <View>
          <Texto tramos={b.texto} estilo={e.parrafo} onAccion={onAccion} />
          {notas.map((n) => <Text key={n} style={e.nota}>{n}</Text>)}
        </View>
      );
    }
    case 'h3': return <Text style={e.seccion} accessibilityRole="header" onLayout={onColocado}>{textoPlano(b.texto)}</Text>;
    case 'h4': return <Text style={e.subseccion} accessibilityRole="header">{b.texto.map((t) => t.v || '').join('')}</Text>;
    case 'ul':
    case 'ol':
      return (
        <View style={e.lista}>
          {b.items.map((item, k) => (
            <View key={k} style={e.listaFila}>
              <Text style={e.listaMarca}>{b.t === 'ol' ? `${(b.inicio || 1) + k}.` : '•'}</Text>
              <Texto tramos={item} estilo={[e.parrafo, e.listaTxt]} onAccion={onAccion} />
            </View>
          ))}
        </View>
      );
    case 'tabla': return <Tabla b={b} onAccion={onAccion} />;
    case 'recuadro':
      return (
        <View style={[e.recuadro, b.tipo === 'aviso' ? e.recuadroAviso : e.recuadroIdea]}
          accessible={false}>
          <Text style={[e.recuadroTit, b.tipo === 'aviso' ? e.recuadroTitAviso : e.recuadroTitIdea]}>
            {b.tipo === 'aviso' ? '!  ' : '◆  '}{b.titulo}
          </Text>
          <Bloques bloques={b.bloques} onAccion={onAccion} />
        </View>
      );
    case 'cita': return <View style={e.cita}><Bloques bloques={b.bloques} onAccion={onAccion} /></View>;
    default: return null;
  }
}

function Tabla({ b, onAccion }) {
  const columnas = b.cabecera.length;
  const ancho = columnas <= 2 ? 160 : columnas === 3 ? 170 : 190;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator style={e.tabla} contentContainerStyle={e.tablaContenido}>
      <View>
        <View style={[e.tablaFila, e.tablaCab]}>
          {b.cabecera.map((c, k) => (
            <View key={k} style={[e.tablaCelda, { width: ancho }]}>
              <Text style={e.tablaCabTxt}>{c.map((t) => t.v || '').join('')}</Text>
            </View>
          ))}
        </View>
        {b.filas.map((fila, i) => (
          <View key={i} style={[e.tablaFila, i === b.filas.length - 1 && e.tablaFilaUltima]}>
            {fila.map((c, k) => (
              <View key={k} style={[e.tablaCelda, { width: ancho }]}>
                <Texto tramos={c} estilo={[e.tablaTxt, k === 0 && e.tablaTxtPrimera]} onAccion={onAccion} />
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Acciones({ tramos, onAccion }) {
  return (
    <View style={e.acciones}>
      {tramos.map((t, k) => {
        const destino = resolverDestino(t.a);
        if (destino.estado === 'proximamente') {
          return (
            <View key={k} style={e.accionPronto} accessible accessibilityLabel={`${destino.etiqueta}: próximamente`}>
              <Text style={e.accionProntoTxt}>{destino.etiqueta}</Text>
              <Text style={e.pronto} numberOfLines={1}>Próximamente</Text>
            </View>
          );
        }
        const texto = destino.estado === 'parcial' ? destino.etiqueta : t.v;
        return (
          <View key={k}>
            <Pressable onPress={() => onAccion(t.a)} style={({ pressed }) => [e.accion, pressed && e.pulsado]}
              accessibilityRole={destino.app === 'web' ? 'link' : 'button'}>
              <Text style={e.accionTxt}>{texto}{destino.app === 'web' ? ' ↗' : ' →'}</Text>
            </Pressable>
            {destino.nota ? <Text style={e.nota}>{destino.nota}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

/* Texto con negrita, cursiva, saltos de línea y enlaces de acción. */
function Texto({ tramos, estilo, onAccion, original }) {
  const partes = useMemo(() => tramos.map((t, k) => {
    if (t.br) return '\n';
    if (t.a) {
      const destino = resolverDestino(t.a);
      if (destino.estado === 'proximamente') {
        return <Text key={k} style={e.enlineaPronto}>{destino.etiqueta} (próximamente)</Text>;
      }
      const texto = destino.estado === 'parcial' ? destino.etiqueta : t.v;
      return (
        <Text key={k} style={e.enlinea} onPress={() => onAccion(t.a)} accessibilityRole="link">
          {texto}{destino.app === 'web' ? ' ↗' : ' →'}
        </Text>
      );
    }
    if (!t.b && !t.i) return t.v;
    // Si un tramo es negrita y cursiva a la vez, manda la negrita.
    return <Text key={k} style={[t.i && e.cursiva, t.b && e.negrita]}>{t.v}</Text>;
  }), [tramos, onAccion]);
  return original
    ? <Text style={estilo} noTraducir idiomaOriginal="es-ES">{partes}</Text>
    : <Text style={estilo}>{partes}</Text>;
}

/* ------------------------------------------------------------------ */
const e = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: C.noche },
  pulsado: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  cab: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: UI.margen, paddingVertical: 12,
    backgroundColor: C.noche2, borderBottomWidth: 1, borderBottomColor: C.linea2,
  },
  cabEtiqueta: { ...T.etiqueta, color: C.tx3 },
  cabTitulo: { ...T.ficha, color: C.tx, marginTop: 2 },
  boton: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.sup2, borderWidth: 1, borderColor: C.linea2,
  },
  botonTxt: { fontFamily: F.media, fontSize: 26, lineHeight: 30, color: C.tx, marginTop: -2 },
  cerrarTxt: { fontFamily: F.media, fontSize: 15, color: C.tx2 },
  /* En tabletas el texto no se estira de lado a lado: columna de lectura. */
  cuerpo: { padding: UI.margen, paddingBottom: 48, width: '100%', maxWidth: 720, alignSelf: 'center' },
  /* La lista de lecciones, con las medidas de .movil-panel-cuerpo de la web
     (07/12/2026): 18 arriba, 32 abajo y 560 de ancho como mucho. */
  cuerpoIndice: { paddingTop: 18, paddingBottom: 32, maxWidth: 560 },
  aviso: { ...T.menor, color: C.aviso, backgroundColor: C.avisoT, padding: 10, borderRadius: R.m, marginBottom: 14 },

  /* .ac-sobrelinea de la página de la lección: 13 px, en verde. */
  sobrelineaLeccion: { ...T.etiqueta, fontSize: 13, lineHeight: 21, color: C.senal, marginBottom: 12 },
  titular: { ...T.titular, color: C.tx, marginBottom: 12 },
  negrita: { fontFamily: F.semi, color: C.tx },
  /* Cursiva de verdad (Geist Italic), no la inclinada que fabrica el sistema. */
  cursiva: { fontFamily: F.cursiva },
  apagado: { color: C.tx3 },

  /* ---- El índice del boceto del 28/12/2026 ---- */
  cabIndice: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 14 },
  cabIndiceTit: { fontFamily: F.extra, fontSize: 34, lineHeight: 40, letterSpacing: -1, color: C.tx, flexShrink: 1 },
  cabIndiceN: { fontFamily: F.media, fontSize: 14.5, lineHeight: 20, color: C.tx2, paddingBottom: 6 },
  /* La tarjeta de la primera lección: foto, velo y el texto encima. */
  portada: {
    minHeight: 184, padding: 18, borderRadius: R.l, overflow: 'hidden', justifyContent: 'center',
    borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s2,
  },
  portadaFoto: { width: '100%', height: '100%' },
  portadaAnte: { fontFamily: F.negrita, fontSize: 11.5, lineHeight: 16, letterSpacing: 0.7, textTransform: 'uppercase', color: C.senal },
  portadaTit: { fontFamily: F.extra, fontSize: 22, lineHeight: 26, letterSpacing: -0.5, color: C.tx, marginTop: 8, maxWidth: '76%' },
  portadaBoton: {
    alignSelf: 'flex-start', minHeight: UI.boton, borderRadius: R.p, backgroundColor: C.senal,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, marginTop: 16,
  },
  portadaBotonTxt: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, color: C.enSenal },
  /* La fila del tutorial 3D. */
  tutorial: {
    marginTop: 12, minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 18, paddingVertical: 12,
    borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1,
  },
  tutorialPulsado: { backgroundColor: C.s2 },
  tutorialTit: { flex: 1, minWidth: 0, fontFamily: F.negrita, fontSize: 15.5, lineHeight: 20, color: C.senal },
  tutorialPasos: { fontFamily: F.media, fontSize: 14, lineHeight: 20, color: C.tx2 },
  recorridoTit: { ...T.seccion, color: C.tx, marginTop: 28, marginBottom: 12 },
  /* Las tres pestañas de nivel: caben a 320 px (tres partes iguales, la letra se encoge si hace falta). */
  niveles: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 18, backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd },
  nivelTab: {
    flex: 1, minWidth: 0, minHeight: 44, borderRadius: R.m, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2,
    borderWidth: 1, borderColor: 'transparent',
  },
  nivelTabOn: { backgroundColor: '#13211A', borderColor: '#2C4A3A' },
  nivelTxt: { fontFamily: F.semi, fontSize: 13.5, lineHeight: 18, color: C.tx2, textAlign: 'center' },
  nivelTxtOn: { fontFamily: F.negrita, color: C.senal },
  filaPulsada: { backgroundColor: C.ton },
  /* Las lecciones del nivel: insignia con el número, título y minutos, y la flecha. */
  filas: { marginTop: 4 },
  fila: {
    minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, paddingHorizontal: 2,
    borderBottomWidth: 1, borderBottomColor: C.linea,
  },
  filaNum: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#13211A', alignItems: 'center', justifyContent: 'center' },
  filaNumTxt: { fontFamily: F.negrita, fontSize: 14, lineHeight: 18, fontVariant: ['tabular-nums'], color: C.senal },
  filaCuerpo: { flex: 1, minWidth: 0 },
  filaTit: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, color: C.tx },
  filaTitPronto: { color: C.tx2 },
  filaDatos: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, marginTop: 3 },
  filaMeta: { fontFamily: F.regular, fontSize: 13, lineHeight: 18, color: C.tx3 },
  filaEstado: { fontFamily: F.semi, fontSize: 13, lineHeight: 18, color: C.senal },
  filaEstadoPronto: { color: C.aviso },
  /* «Ver mi progreso»: un enlace centrado que despliega la barra y la cuenta. */
  verProgreso: {
    alignSelf: 'center', minHeight: UI.tactil, flexDirection: 'row', alignItems: 'center', gap: 7,
    paddingHorizontal: 18, marginTop: 10, borderRadius: R.m,
  },
  verProgresoPulsado: { backgroundColor: C.senalT },
  verProgresoTxt: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, color: C.senal },
  progreso: { marginTop: 6, padding: 16, borderRadius: R.l, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.s1 },
  barra: { height: 8, borderRadius: 4, backgroundColor: C.ton2, overflow: 'hidden' },
  barraLlena: { height: 8, borderRadius: 4, backgroundColor: C.senal },
  progresoTxt: { fontFamily: F.semi, fontSize: 14.5, lineHeight: 20, color: C.tx, marginTop: 12 },
  progresoNota: { fontFamily: F.regular, fontSize: 12.5, lineHeight: 18.5, color: C.tx3, marginTop: 6 },
  /* El verde pulsado de los botones verdes (lo usa también el resumen del test). */
  verTodasPulsada: { backgroundColor: C.senalP },

  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  dato: { backgroundColor: C.sup, borderWidth: 1, borderColor: C.linea, borderRadius: R.m, paddingHorizontal: 10, paddingVertical: 7 },
  datoEtiqueta: { ...T.etiqueta, fontSize: 13, color: C.tx3, marginBottom: 3 },
  datoValor: { ...T.menor, fontSize: 13.5, lineHeight: 17.5, color: C.tx },
  leidaAviso: { ...T.menor, color: C.senal, marginBottom: 6 },

  tldr: {
    backgroundColor: '#0F1F18', borderWidth: 1, borderColor: C.senal34, borderRadius: R.l,
    paddingHorizontal: 18, paddingTop: 20, paddingBottom: 16, marginTop: 8, marginBottom: 18,
  },
  /* «En 30 segundos», en verde como en la web. */
  tldrTit: { ...T.etiqueta, fontSize: 13, lineHeight: 21, color: C.senal, marginBottom: 14 },
  tldrFila: { flexDirection: 'row', gap: 11, marginBottom: 12 },
  tldrNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  tldrNumTxt: { fontFamily: F.extra, fontSize: 13, color: C.noche },
  tldrTxt: { ...T.cuerpo, fontSize: 16, lineHeight: 25, color: '#D2CCC2', flex: 1 },
  tldrPie: {
    ...T.menor, lineHeight: 22, color: C.tx3, marginTop: 6, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: C.bd,
  },
  tldrEnlace: { color: C.senal, textDecorationLine: 'underline' },

  /* «En esta lección» (.ac-indice-plegable): tarjeta plegable con los apartados. */
  indice: {
    backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd, borderRadius: R.l, overflow: 'hidden',
  },
  indiceCab: {
    minHeight: UI.tactil, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  indiceTit: { ...T.etiqueta, fontSize: 13, lineHeight: 21, color: C.tx2, flex: 1 },
  indiceSigno: { fontFamily: F.semi, fontSize: 20, lineHeight: 22, color: C.senal },
  indiceLista: { paddingHorizontal: 8, paddingBottom: 12 },
  indiceFila: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: R.s },
  indiceFilaTxt: { fontFamily: F.regular, fontSize: 14, lineHeight: 19, color: C.tx2 },

  seccion: { ...T.seccion, fontSize: 21, lineHeight: 26, color: C.tx, marginTop: 32, marginBottom: 12 },
  subseccion: { ...T.ficha, color: C.tx, marginTop: 14, marginBottom: 6 },
  /* Lectura larga: letra mayor, más interlineado y un gris más claro. */
  parrafo: { ...T.cuerpo, fontSize: 16.5, lineHeight: 27, letterSpacing: -0.05, color: '#D2CCC2', marginBottom: 15 },
  parrafoMenor: { ...T.cuerpo, color: C.tx2, marginBottom: 12 },
  nota: { ...T.menor, fontSize: 12, color: C.tx3, marginTop: -6, marginBottom: 12 },
  lista: { marginBottom: 6 },
  listaFila: { flexDirection: 'row', gap: 8 },
  listaMarca: { ...T.cuerpo, fontSize: 16.5, lineHeight: 27, color: C.senal, minWidth: 18 },
  listaTxt: { flex: 1, marginBottom: 8 },

  recuadro: { borderRadius: R.l, borderWidth: 1, padding: 14, paddingBottom: 2, marginBottom: 16 },
  recuadroIdea: { backgroundColor: C.senal10, borderColor: C.senal34 },
  recuadroAviso: { backgroundColor: 'rgba(255,170,64,0.09)', borderColor: 'rgba(255,170,64,0.34)' },
  recuadroTit: { fontFamily: F.negrita, fontSize: 15, lineHeight: 20, marginBottom: 9 },
  recuadroTitIdea: { color: C.senal },
  recuadroTitAviso: { color: '#FFAA40' },
  cita: { borderLeftWidth: 2, borderLeftColor: C.linea2, paddingLeft: 12, marginBottom: 12 },

  tabla: { marginBottom: 16, borderWidth: 1, borderColor: C.linea, borderRadius: R.m, backgroundColor: C.noche2 },
  tablaContenido: { flexGrow: 1 },
  tablaFila: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.linea2 },
  tablaFilaUltima: { borderBottomWidth: 0 },
  tablaCab: { backgroundColor: C.sup },
  tablaCelda: { padding: 10 },
  tablaCabTxt: { ...T.etiqueta, color: C.tx3 },
  tablaTxt: { ...T.menor, color: C.tx2 },
  tablaTxtPrimera: { fontFamily: F.semi, color: C.tx },

  glosario: { backgroundColor: C.sup, borderWidth: 1, borderColor: C.linea, borderRadius: R.m, padding: 13, marginBottom: 8 },
  glosarioTermino: { ...T.cuerpoFte, fontFamily: F.negrita, color: C.tx, marginBottom: 4 },

  pregunta: { backgroundColor: C.sup, borderWidth: 1, borderColor: C.linea, borderRadius: R.l, padding: 14, marginBottom: 12 },
  preguntaNum: { ...T.etiqueta, color: C.tx3, marginBottom: 6 },
  preguntaTxt: { ...T.cuerpoFte, fontFamily: F.semi, fontSize: 15.5, lineHeight: 22, color: C.tx, marginBottom: 6 },
  opcion: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 11, padding: 11, minHeight: UI.tactil, marginTop: 8,
    borderRadius: R.m, borderWidth: 1, borderColor: C.linea, backgroundColor: C.noche2,
  },
  opcionBien: { borderColor: C.senal, backgroundColor: C.senal10 },
  opcionMal: { borderColor: C.coral, backgroundColor: C.coral10 },
  letra: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: C.linea2, alignItems: 'center', justifyContent: 'center' },
  letraBien: { backgroundColor: C.senal, borderColor: C.senal },
  letraMal: { backgroundColor: C.coral, borderColor: C.coral },
  letraTxt: { fontFamily: F.semi, fontSize: 12, color: C.tx2 },
  letraTxtMarcada: { color: C.noche },
  opcionTxt: { ...T.cuerpo, color: C.tx2, flex: 1 },
  opcionTxtBien: { color: C.tx },
  veredicto: { ...T.cuerpoFte, fontFamily: F.semi, marginTop: 12 },
  veredictoBien: { color: C.senal },
  veredictoMal: { color: C.coral },
  explicacion: { borderTopWidth: 1, borderTopColor: C.linea2, marginTop: 12, paddingTop: 10 },
  explicacionTit: { ...T.cuerpoFte, fontFamily: F.semi, color: C.tx, marginBottom: 6 },
  verRespuesta: { marginTop: 10, paddingVertical: 8, alignSelf: 'flex-start' },
  verRespuestaTxt: { ...T.menor, color: C.tx3, textDecorationLine: 'underline' },
  resumen: { backgroundColor: C.senal10, borderWidth: 1, borderColor: C.senal34, borderRadius: R.l, padding: 14, marginBottom: 6 },
  resumenTxt: { ...T.cuerpoFte, fontFamily: F.semi, color: C.tx },
  resumenAccion: {
    minHeight: UI.tactil, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center',
    alignSelf: 'flex-start', paddingHorizontal: 17, paddingVertical: 11, marginTop: 12,
  },

  paso: {
    backgroundColor: '#0F1F18', borderWidth: 1, borderColor: C.senal34, borderRadius: R.l,
    padding: 16, paddingBottom: 6, marginTop: 22, marginBottom: 16,
  },
  pasoSobrelinea: { ...T.etiqueta, color: C.senal, marginBottom: 10 },
  pasoTit: { ...T.seccion, fontSize: 19, lineHeight: 24, color: C.tx, marginBottom: 12 },
  acciones: { gap: 10, marginBottom: 14 },
  accion: {
    minHeight: UI.boton, borderRadius: R.m, backgroundColor: C.senal, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  accionTxt: { fontFamily: F.negrita, fontSize: 15, color: C.noche, textAlign: 'center' },
  accionPronto: {
    minHeight: UI.tactil, borderRadius: R.m, borderWidth: 1, borderStyle: 'dashed', borderColor: C.linea2,
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  accionProntoTxt: { fontFamily: F.semi, fontSize: 14.5, color: C.tx2, flexShrink: 1, textAlign: 'center' },
  pronto: {
    ...T.etiqueta, color: '#FFAA40', borderWidth: 1, borderColor: 'rgba(255,170,64,0.34)',
    borderRadius: R.p, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden', flexShrink: 0,
  },
  enlinea: { fontFamily: F.negrita, color: C.senal, textDecorationLine: 'underline' },
  enlineaPronto: { fontFamily: F.semi, color: C.tx },

  /* .ac-marcar: el botón a su ancho, a la izquierda, y la nota debajo. */
  marcarCaja: { marginTop: 6, marginBottom: 22, gap: 10 },
  marcar: {
    minHeight: UI.boton, borderRadius: R.m, borderWidth: 1, borderColor: C.linea2, backgroundColor: C.sup,
    alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: 18,
  },
  marcarOn: { borderColor: C.senal, backgroundColor: C.senal10 },
  marcarTxt: { fontFamily: F.semi, fontSize: 15, color: C.tx },
  marcarTxtOn: { color: C.senal },
  marcarNota: { ...T.menor, fontSize: 13, lineHeight: 21, color: C.tx3 },
  /* .ac-paginacion en el móvil: una columna, cada vecina a todo el ancho. */
  vecinas: { gap: 12, marginBottom: 20 },
  vecina: { backgroundColor: C.sup, borderWidth: 1, borderColor: C.linea, borderRadius: R.l, paddingHorizontal: 17, paddingVertical: 15 },
  vecinaPronto: { backgroundColor: 'transparent', borderStyle: 'dashed', borderColor: C.linea2 },
  vecinaEtiqueta: { ...T.etiqueta, fontSize: 13, lineHeight: 21, color: C.senal, marginBottom: 6 },
  vecinaPronta: { color: C.aviso, marginTop: -3 },
  vecinaTit: { fontFamily: F.semi, fontSize: 15, lineHeight: 20.5, color: C.tx },

  legal: { borderTopWidth: 1, borderTopColor: C.linea2, paddingTop: 16, marginTop: 8 },
  legalIndice: { marginTop: 20 },
  legalTit: { ...T.etiqueta, color: C.tx3, marginBottom: 10 },
  legalTxt: { ...T.menor, fontSize: 12.5, lineHeight: 18.5, color: C.tx3, marginBottom: 9 },
  legalPropio: { borderWidth: 1, borderColor: C.linea, borderRadius: R.m, padding: 12, paddingBottom: 3, marginTop: 4, marginBottom: 6 },
  legalReforzado: { borderColor: 'rgba(255,170,64,0.34)', backgroundColor: 'rgba(255,170,64,0.08)' },
  legalEtiqueta: { ...T.etiqueta, color: C.tx2, marginBottom: 8 },
  legalEtiquetaReforzada: { color: '#FFAA40' },
  legalTxtReforzado: { color: '#F2CB94' },
  revision: { ...T.dato, fontSize: 12, lineHeight: 16, color: C.tx3, marginTop: 10, marginBottom: 14 },
  web: {
    minHeight: UI.tactil, borderRadius: R.m, borderWidth: 1, borderColor: C.linea2,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14,
  },
  webTxt: { fontFamily: F.semi, fontSize: 14, color: C.tx2 },
});
