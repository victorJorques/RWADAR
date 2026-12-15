import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet } from 'react-native';
import { Pressable, Text, View } from './Idioma';
import { C, F, R, T, UI } from '../lib/tema';
import {
  INFO_BASICA_ES, TEXTO_AVISOS_ES, crearAvisosCuenta, crearBandejaAvisos, crearGestorAvisosNovedades, quitarPushConCliente,
} from '../lib/avisos-cuenta';
import {
  AVISOS_IPHONE_WEB, capacidadPushNovedades, consultarPushNovedades, obtenerTokenNovedades, retirarNotificacionesAvisos,
} from '../lib/avisos';
import { obtenerIdioma } from '../lib/idioma';
import {
  avisosLeidos, marcarAvisosLeidos, tokenPushNovedades, guardarTokenPushNovedades, borrarTokenPushNovedades,
  renovacionPushNovedades, marcarRenovacionPushNovedades,
} from '../lib/datos';

/* ---------------------------------------------------------------------
   Avisos de novedades de la cuenta (contrato del 05/11/2026)
   ---------------------------------------------------------------------
   Solo se usa con AVISOS_NOVEDADES_REMOTOS encendido: App no llama al hook
   con una cuenta ni pinta estas piezas si está apagado. La excepción es la
   campana con AVISOS_BANDEJA_REMOTA (useBandejaAvisos, más abajo): solo la
   lista de avisos recibidos, sin el enlace a Perfil › Avisos.
   - Perfil › Avisos: «Avisos de novedades (correo y móvil)», que es el
     permiso, y «Notificaciones en este móvil», que pide permiso al sistema y
     registra este móvil. En binarios por debajo del código 24 (la 1.4.1) el
     segundo explica que llega con la 1.4.2 y no toca el SDK.
   - Campana de la cabecera (21/11/2026, componentes/CampanaAvisos.js): los
     últimos, con un punto de no leído guardado en este dispositivo y por
     cuenta. Abrirla es verlos (se guardan como leídos). Debajo, «¿No quieres
     estos avisos?…» lleva a Perfil › Avisos. Sustituye a la tarjeta
     «Avisos» de Inicio y a su «Marcar como leídos».
   - Al cargar, si este móvil está activo, renueva su registro en la base
     como mucho una vez al día, sin pedir permiso (la base borra los que no
     se renuevan en 180 días).
   --------------------------------------------------------------------- */

const ALMACEN = {
  leidos: avisosLeidos, marcarLeidos: marcarAvisosLeidos, token: tokenPushNovedades,
  guardarToken: guardarTokenPushNovedades, borrarToken: borrarTokenPushNovedades,
  renovadoEl: renovacionPushNovedades, marcarRenovado: marcarRenovacionPushNovedades,
};

const MENSAJES = {
  novedadesOn: 'Avisos de novedades activados. Puedes darte de baja aquí o con el enlace de cada correo.',
  // Con el correo apagado no hay «enlace de cada correo»: no se promete (como la web).
  novedadesOnSinCorreo: 'Avisos de novedades activados. Puedes darte de baja aquí cuando quieras.',
  novedadesOff: 'Avisos de novedades desactivados. Ya no recibirás correos ni notificaciones de novedades.',
  desfasado: 'Para activarlos, actualiza la app: el texto del permiso ha cambiado.',
  error: 'No se pudo guardar el cambio. Comprueba la conexión e inténtalo de nuevo.',
  carga: 'No se pudieron cargar tus avisos. Desliza hacia abajo para reintentar.',
  movilOn: 'Notificaciones activadas en este móvil.',
  movilOff: 'Notificaciones desactivadas en este móvil.',
  denegado: 'El sistema no permite notificaciones de RWAdar. Actívalas en los ajustes del móvil.',
  movilError: 'No se pudieron activar las notificaciones en este móvil. Inténtalo más tarde.',
  noRegistrado: 'Este móvil ha dejado de recibir las notificaciones de RWAdar. Vuelve a activarlas para recibirlas.',
  // 12/11/2026, como la web: sin sesión se dice, y sin red al pedir el token
  // (lib/avisos.js, con plazo) también; el interruptor no se queda ocupado.
  sesion: 'Tu sesión ha caducado: vuelve a entrar.',
  sinRed: 'No hemos podido conectar para activarlas. Revisa la conexión y vuelve a intentarlo.',
};
// «Sin sesión» (lib/avisos-cuenta.js lo llama sin_sesion): lo dice en vez del fallo genérico.
const sinSesion = (error) => error?.code === 'sin_sesion' || error?.status === 401;

// Qué se guarda al activar «Notificaciones en este móvil», quién lo recibe y
// cuándo se borra (revisión legal del 06/11/2026).
const TEXTO_MOVIL = 'Al activarlas, el sistema te pedirá permiso. Guardamos en tu cuenta un identificador de este móvil para entregarte las notificaciones (lo reciben Expo y Google). Se borra al desactivarlas, al cerrar sesión con conexión, al borrar la cuenta o tras 180 días sin usar la app.';
// En el iPhone no interviene Google: entrega Apple (como dice Privacidad, apartado 6).
const TEXTO_MOVIL_IOS = 'Al activarlas, el sistema te pedirá permiso. Guardamos en tu cuenta un identificador de este móvil para entregarte las notificaciones (lo reciben Expo y Apple). Se borra al desactivarlas, al cerrar sesión con conexión, al borrar la cuenta o tras 180 días sin usar la app.';
const textoMovilPermiso = () => (Platform.OS === 'ios' ? TEXTO_MOVIL_IOS : TEXTO_MOVIL);
// Primera capa junto a «Notificaciones en este móvil»: el «latido» de
// Firebase que sale hacia Google al activarlas. Texto exacto del anexo legal
// (docs/legal/ANEXO-NOTIFICACIONES-2026-11-12.md, 2.4): sin él no vale el
// consentimiento de la LSSI, art. 22.2 (condición C5).
const TEXTO_MOVIL_QUIEN = 'Con ellas activadas, el componente de notificaciones de Google (Firebase) envía también a Google las fechas en que abres la app (hasta 30) y datos técnicos del móvil, que usa para sus estadísticas. Si no las activas, no le llega nada y seguirás viendo los avisos en Inicio.';
// Enlace de baja de las notificaciones que llevan fuera de Inicio (y de la campana).
const TEXTO_DESACTIVAR = '¿No quieres estos avisos? Desactívalos en Perfil o en los ajustes del móvil.';

const INICIAL = Object.freeze({ servidor: null, movil: null, avisos: [], leidos: [], cargando: false,
  errorCarga: '', procesando: '', mensaje: '', error: '', sinCuenta: false });
// Notificaciones sin cuenta en este móvil, con la sesión abierta (14/11/2026).
const TEXTO_SIN_CUENTA_CON_SESION = 'Este móvil también tiene activadas las notificaciones sin cuenta: te llegan aunque cierres sesión.';

/* Quita este móvil de los avisos al cerrar sesión, con la sesión que se
   cierra. La llama el controlador de cuentas con plazo; si falla (sin
   conexión, plazo vencido), la salida sigue y el token se conserva bajo la
   clave de esa cuenta: se vuelve a intentar en la próxima salida de esa
   misma cuenta, al desactivarlas o al «Borrar datos del dispositivo» con ella
   dentro. Mientras tanto la base lo sigue teniendo a nombre de esa cuenta.
   Si entra otra, no puede quitarlo (quitar_aviso_push solo quita tokens
   propios) y la clave ajena no se toca: queda en la base hasta que la otra
   cuenta registre este mismo móvil (el último que lo registra se lo queda),
   hasta la limpieza de 180 días sin renovar o hasta que la primera vuelva,
   vea el móvil activo, como lo está en la base, y salga con conexión. */
export async function quitarPushAlSalir({ cliente, usuarioId }) {
  const token = await tokenPushNovedades(usuarioId);
  if (!token) return false;
  await quitarPushConCliente(cliente, token);
  await borrarTokenPushNovedades(usuarioId);
  return true;
}

/* `sinCuenta` (14/11/2026, opcional): el gestor de las notificaciones sin
   cuenta (componentes/AvisosSinCuenta.js). Con él, el panel dice si este
   móvil también las tiene así, «Desactivar» del móvil las quita también y
   hay un botón para quitar solo esas. Cerrar sesión no las toca. */
export function useAvisosNovedades({ cuenta, usuarioId, sinCuenta = null }) {
  const [vista, setVista] = useState(INICIAL);
  const gestor = useRef(null);
  const turno = useRef(0);
  function actualizar(vuelta, cambios) {
    if (vuelta !== turno.current) return;
    setVista((antes) => ({ ...antes, ...(typeof cambios === 'function' ? cambios(antes) : cambios) }));
  }
  async function cargar(g, vuelta) {
    actualizar(vuelta, { cargando: true, errorCarga: '' });
    const [perfil, recientes, conSinCuenta] = await Promise.allSettled([g.cargarPerfil(), g.cargarRecientes(10),
      sinCuenta ? sinCuenta.activo() : Promise.resolve(false)]);
    // Renovación en segundo plano, sin tocar la pantalla. Si falla, ya se
    // intentará en otra carga u otro día.
    if (perfil.status === 'fulfilled' && perfil.value.movil?.estado === 'activo' && vuelta === turno.current) {
      g.renovarMovil(perfil.value.servidor, perfil.value.movil).catch(() => {});
    }
    actualizar(vuelta, {
      cargando: false,
      ...(perfil.status === 'fulfilled' ? perfil.value : {}),
      ...(recientes.status === 'fulfilled' ? recientes.value : {}),
      sinCuenta: conSinCuenta.status === 'fulfilled' && conSinCuenta.value === true,
      errorCarga: [perfil, recientes].some((r) => r.status === 'rejected' && sinSesion(r.reason)) ? MENSAJES.sesion
        : perfil.status === 'rejected' || recientes.status === 'rejected' ? MENSAJES.carga : '',
    });
  }

  useEffect(() => {
    const vuelta = ++turno.current;
    setVista(INICIAL);
    gestor.current = null;
    if (!cuenta || !usuarioId) return undefined;
    let avisosCuenta;
    try {
      avisosCuenta = crearAvisosCuenta({ cuenta, usuarioId });
      gestor.current = crearGestorAvisosNovedades({ avisosCuenta, usuarioId, almacen: ALMACEN,
        push: { capacidad: capacidadPushNovedades(), consultar: consultarPushNovedades, obtenerToken: obtenerTokenNovedades } });
    } catch {
      avisosCuenta?.destruir();
      return undefined;
    }
    const g = gestor.current;
    cargar(g, vuelta);
    return () => {
      turno.current += 1;
      if (gestor.current === g) gestor.current = null;
      avisosCuenta.destruir();
    };
  }, [cuenta, usuarioId]);

  async function alternarNovedades() {
    const g = gestor.current, vuelta = turno.current, servidor = vista.servidor;
    if (!g || vista.procesando || !servidor) return;
    const activar = !servidor.novedades;
    actualizar(vuelta, { procesando: 'novedades', mensaje: '', error: '' });
    try {
      // Con el permiso se guarda el idioma en que se ha visto su texto.
      const nuevo = await g.alternarNovedades(activar, servidor, obtenerIdioma());
      const activado = nuevo?.correoActivo === true ? MENSAJES.novedadesOn : MENSAJES.novedadesOnSinCorreo;
      actualizar(vuelta, { servidor: nuevo, procesando: '', mensaje: activar ? activado : MENSAJES.novedadesOff });
    } catch (error) {
      actualizar(vuelta, { procesando: '', error: error?.code === 'avisos_texto_desfasado' ? MENSAJES.desfasado
        : sinSesion(error) ? MENSAJES.sesion : MENSAJES.error });
    }
  }

  async function alternarMovil() {
    const g = gestor.current, vuelta = turno.current, { servidor, movil } = vista;
    if (!g || vista.procesando || !servidor || !movil) return;
    actualizar(vuelta, { procesando: 'movil', mensaje: '', error: '' });
    let mensaje = '', error = '';
    try {
      if (movil.activo) {
        await g.desactivarMovil();
        // «Desactivar» quita todas las de este móvil: también las de sin cuenta.
        if (sinCuenta && vista.sinCuenta) { try { await sinCuenta.desactivar(); } catch { /* Lo limpia la base. */ } }
        mensaje = MENSAJES.movilOff;
      } else {
        const resultado = await g.activarMovil(servidor);
        if (resultado.ok) mensaje = MENSAJES.movilOn;
        else error = resultado.estado === 'denegado' ? MENSAJES.denegado
          : resultado.estado === 'sin-red' ? MENSAJES.sinRed : MENSAJES.movilError;
      }
    } catch (fallo) {
      error = sinSesion(fallo) ? MENSAJES.sesion : MENSAJES.error;
    }
    let nuevo = movil, conSinCuenta = vista.sinCuenta;
    try { nuevo = await g.estadoMovil(servidor); } catch { /* Se conserva el último estado conocido. */ }
    if (sinCuenta) { try { conSinCuenta = (await sinCuenta.activo()) === true; } catch { /* el último */ } }
    actualizar(vuelta, { movil: nuevo, procesando: '', mensaje, error, sinCuenta: conSinCuenta });
  }

  /* Solo las de sin cuenta (el botón del panel, con la sesión abierta). */
  async function desactivarSinCuenta() {
    const vuelta = turno.current;
    if (!sinCuenta || vista.procesando) return;
    actualizar(vuelta, { procesando: 'sin-cuenta', mensaje: '', error: '' });
    let r;
    try { r = await sinCuenta.desactivar(); } catch { r = { ok: false }; }
    let conSinCuenta = !r?.ok;
    try { conSinCuenta = (await sinCuenta.activo()) === true; } catch { /* el último */ }
    actualizar(vuelta, { procesando: '', sinCuenta: conSinCuenta,
      mensaje: r?.ok ? 'Notificaciones sin cuenta desactivadas en este móvil.' : '',
      error: r?.ok ? '' : 'No hemos podido confirmar la baja. Revisa la conexión y vuelve a intentarlo.' });
  }

  async function marcarLeidos(ids) {
    const g = gestor.current, vuelta = turno.current;
    if (!g || !Array.isArray(ids) || !ids.length) return;
    // Se marca en pantalla aunque no se pueda guardar en el dispositivo.
    actualizar(vuelta, (antes) => ({ leidos: [...new Set([...ids, ...antes.leidos])] }));
    // Sin avisos pendientes, fuera también sus notificaciones del sistema.
    if (idsNoLeidos.every((id) => ids.includes(id))) void retirarNotificacionesAvisos();
    try {
      const leidos = await g.marcarLeidos(ids);
      actualizar(vuelta, { leidos });
    } catch { /* El punto volverá a salir la próxima vez. */ }
  }

  function recargar() {
    const g = gestor.current;
    if (g) cargar(g, turno.current);
  }

  /* Los avisos cargados (hasta 10) cuentan para el globo de la campana, que
     los enseña todos: abrirla los marca como leídos (useCampanaAvisos). */
  const idsNoLeidos = vista.avisos.filter((aviso) => !vista.leidos.includes(aviso.id)).map((aviso) => aviso.id);
  function marcarTodosLeidos() {
    return marcarLeidos(idsNoLeidos);
  }
  return { ...vista, activo: Boolean(cuenta && usuarioId), idsNoLeidos, noLeidos: idsNoLeidos.length,
    alternarNovedades, alternarMovil, marcarLeidos, marcarTodosLeidos, recargar, desactivarSinCuenta };
}

/* Bandeja de avisos sin correo ni push (AVISOS_BANDEJA_REMOTA, 07/11/2026):
   lo mismo que useAvisosNovedades para la campana de la cabecera (los
   avisos recibidos y cuáles has leído), pero sin el permiso de avisos, sin el
   móvil y sin renovar nada. App solo le pasa la cuenta con su interruptor
   encendido; sin cuenta no llama a nada. */
export function useBandejaAvisos({ cuenta, usuarioId }) {
  const [vista, setVista] = useState(INICIAL);
  const gestor = useRef(null);
  const turno = useRef(0);
  function actualizar(vuelta, cambios) {
    if (vuelta !== turno.current) return;
    setVista((antes) => ({ ...antes, ...(typeof cambios === 'function' ? cambios(antes) : cambios) }));
  }
  async function cargar(g, vuelta) {
    actualizar(vuelta, { cargando: true, errorCarga: '' });
    try {
      actualizar(vuelta, { cargando: false, ...(await g.cargarRecientes(10)) });
    } catch (error) {
      actualizar(vuelta, { cargando: false, errorCarga: sinSesion(error) ? MENSAJES.sesion : MENSAJES.carga });
    }
  }
  useEffect(() => {
    const vuelta = ++turno.current;
    setVista(INICIAL);
    gestor.current = null;
    if (!cuenta || !usuarioId) return undefined;
    let avisosCuenta;
    try {
      avisosCuenta = crearAvisosCuenta({ cuenta, usuarioId });
      gestor.current = crearBandejaAvisos({ avisosCuenta, usuarioId, almacen: ALMACEN });
    } catch {
      avisosCuenta?.destruir();
      return undefined;
    }
    const g = gestor.current;
    cargar(g, vuelta);
    return () => {
      turno.current += 1;
      if (gestor.current === g) gestor.current = null;
      avisosCuenta.destruir();
    };
  }, [cuenta, usuarioId]);
  async function marcarLeidos(ids) {
    const g = gestor.current, vuelta = turno.current;
    if (!g || !Array.isArray(ids) || !ids.length) return;
    actualizar(vuelta, (antes) => ({ leidos: [...new Set([...ids, ...antes.leidos])] }));
    try {
      const leidos = await g.marcarLeidos(ids);
      actualizar(vuelta, { leidos });
    } catch { /* El punto volverá a salir la próxima vez. */ }
  }
  function recargar() {
    const g = gestor.current;
    if (g) cargar(g, turno.current);
  }
  const idsNoLeidos = vista.avisos.filter((aviso) => !vista.leidos.includes(aviso.id)).map((aviso) => aviso.id);
  return { avisos: vista.avisos, leidos: vista.leidos, cargando: vista.cargando, errorCarga: vista.errorCarga,
    activo: Boolean(cuenta && usuarioId), idsNoLeidos, noLeidos: idsNoLeidos.length,
    marcarLeidos, marcarTodosLeidos: () => marcarLeidos(idsNoLeidos), recargar };
}

function textoMovil(movil, servidor) {
  switch (movil?.estado) {
    case 'requiere-version':
      return Platform.OS === 'ios'
        ? AVISOS_IPHONE_WEB.texto
        : 'Llegan con la versión 1.4.2 de la app. Mientras tanto, verás los avisos en Inicio.';
    case 'servicio-pendiente':
      return movil.activo
        ? 'Las notificaciones en el móvil están en pausa. Puedes desactivarlas aquí.'
        : 'Las notificaciones en el móvil todavía no están activas. Mientras tanto, verás los avisos en Inicio.';
    case 'no-disponible':
      return 'Este dispositivo no puede recibir notificaciones de RWAdar.';
    case 'no-registrado':
      return MENSAJES.noRegistrado;
    case 'disponible':
      return textoMovilPermiso();
    case 'activo':
      return servidor?.novedades
        ? 'Este móvil recibe las notificaciones de RWAdar.'
        : 'Este móvil solo recibe avisos de servicio, como la bienvenida. Activa «Avisos de novedades» para recibir también las novedades.';
    case 'sin-permiso':
    case 'denegado':
      return MENSAJES.denegado;
    default:
      return '';
  }
}

function Interruptor({ etiqueta, activo, deshabilitado, ocupado, onPress }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={etiqueta}
      accessibilityState={{ checked: activo === true, disabled: deshabilitado === true, busy: ocupado === true }}
      disabled={deshabilitado === true} onPress={onPress}
      style={({ pressed }) => [s.interruptor, deshabilitado && s.deshabilitado, pressed && s.pulsado]}>
      <View style={[s.casilla, activo && s.casillaMarcada]}>
        {activo ? <Text style={s.marca}>✓</Text> : null}
      </View>
      <Text style={s.interruptorTexto}>{etiqueta}</Text>
      {ocupado ? <ActivityIndicator size="small" color={C.senal} /> : null}
    </Pressable>
  );
}

function Boton({ texto, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={texto}
      style={({ pressed }) => [s.boton, pressed && s.pulsado]}>
      <Text style={s.botonTexto}>{texto}</Text>
    </Pressable>
  );
}

/* La cabecera de la tarjeta, como la de la web del móvil (.movil-estado-cab,
   07/12/2026: «pon todas las versiones móviles como está»): el icono en su
   cuadro verde tenue, el rótulo «Correo y móvil» y el título «Avisos de
   novedades». `icono` lo pone quien pinta el panel (App: la campana). */
function CabeceraPanel({ icono }) {
  return (
    <View style={s.panelCab}>
      {icono ? <View style={s.panelIcono}>{icono}</View> : null}
      <View style={s.panelCabTexto}>
        <Text style={s.panelEtiqueta}>Correo y móvil</Text>
        <Text style={s.panelTitulo} accessibilityRole="header">Avisos de novedades</Text>
      </View>
    </View>
  );
}

/* Perfil › Avisos. `estado` es lo que devuelve useAvisosNovedades.
   `onPrivacidad`, si llega, abre la privacidad (segunda capa de la
   información básica). */
export function PanelAvisosNovedades({ estado, onAlternarNovedades, onAlternarMovil, onAjustes, onReintentar, onPrivacidad, onDesactivarSinCuenta, icono = null }) {
  const servidor = estado?.servidor, movil = estado?.movil;
  const procesando = estado?.procesando || '';
  if (!servidor) {
    return (
      <View style={s.panel} accessibilityLiveRegion="polite">
        <CabeceraPanel icono={icono} />
        {estado?.errorCarga ? <>
          <Text style={s.error} accessibilityRole="alert">{estado.errorCarga}</Text>
          {onReintentar ? <Boton texto="Reintentar" onPress={onReintentar} /> : null}
        </> : <ActivityIndicator color={C.senal} accessibilityLabel="Cargando tus avisos" />}
      </View>
    );
  }
  const puedeMovil = movil ? (movil.activo ? movil.puedeDesactivar : movil.puedeActivar) : false;
  const notaMovil = textoMovil(movil, servidor);
  return (
    <View style={s.panel} accessibilityLiveRegion="polite">
      <CabeceraPanel icono={icono} />
      <Interruptor etiqueta="Avisos de novedades (correo y móvil)" activo={servidor.novedades}
        deshabilitado={!!procesando || (!servidor.novedades && !servidor.textoVigente)}
        ocupado={procesando === 'novedades'} onPress={onAlternarNovedades} />
      <Text style={s.permiso}>{TEXTO_AVISOS_ES}</Text>
      {!servidor.novedades && !servidor.textoVigente ? <Text style={s.nota}>{MENSAJES.desfasado}</Text> : null}
      {/* Primera capa de información, fuera del texto versionado del permiso. */}
      <Text style={s.nota}>{INFO_BASICA_ES}</Text>
      {onPrivacidad ? <Boton texto="Leer privacidad" onPress={onPrivacidad} /> : null}
      {!servidor.correoActivo && !servidor.pushActivo
        ? <Text style={s.nota}>El envío por correo y al móvil todavía no está activo. Mientras tanto, los avisos se ven en Inicio.</Text>
        : !servidor.correoActivo ? <Text style={s.nota}>El envío por correo todavía no está activo.</Text> : null}
      <View style={s.divisor} />
      <Interruptor etiqueta="Notificaciones en este móvil" activo={movil?.activo === true}
        deshabilitado={!!procesando || !puedeMovil} ocupado={procesando === 'movil'} onPress={onAlternarMovil} />
      {notaMovil ? <Text style={s.nota}>{notaMovil}</Text> : null}
      {Platform.OS === 'ios' && movil?.estado === 'requiere-version'
        ? <Boton texto={AVISOS_IPHONE_WEB.boton} onPress={() => { Linking.openURL(AVISOS_IPHONE_WEB.enlace).catch(() => {}); }} />
        : null}
      {/* Volver a activarlas vuelve a guardar el identificador: se explica igual. */}
      {movil?.estado === 'no-registrado' ? <Text style={s.nota}>{textoMovilPermiso()}</Text> : null}
      {/* El latido de Firebase, junto al interruptor y tras el identificador
          («envía también»). También con ellas activadas. No en la 1.4.1 ni en
          un dispositivo que no puede recibirlas: ahí no se activan. Solo en
          Android (la app que se publica): en un iPhone no hay Firebase. */}
      {Platform.OS === 'android' && movil && !['requiere-version', 'no-disponible'].includes(movil.estado)
        ? <Text style={s.nota}>{TEXTO_MOVIL_QUIEN}</Text> : null}
      {(movil?.estado === 'denegado' || movil?.estado === 'sin-permiso') && onAjustes
        ? <Boton texto="Abrir ajustes" onPress={onAjustes} /> : null}
      {/* Sin cuenta (14/11/2026): con la sesión abierta, se dice y se pueden quitar solas. */}
      {estado.sinCuenta === true ? <Text style={s.nota}>{TEXTO_SIN_CUENTA_CON_SESION}</Text> : null}
      {estado.sinCuenta === true && typeof onDesactivarSinCuenta === 'function'
        ? <Boton texto="Desactivar las notificaciones sin cuenta" onPress={onDesactivarSinCuenta} /> : null}
      {estado.mensaje ? <Text style={s.mensaje}>{estado.mensaje}</Text> : null}
      {estado.error ? <Text style={s.error} accessibilityRole="alert">{estado.error}</Text> : null}
    </View>
  );
}

/* Baja a la vista al abrir una notificación de novedades que lleva a Buscar
   o a la Academy, donde no se abre la lista de la campana. Como en la web
   (?avisos=1), cada aviso enseña cómo dejar de recibirlos (LSSI, art. 21.2,
   párr. 2; condición C7 del anexo legal). `onDesactivar` lleva a Perfil ›
   Avisos y `onOcultar` lo quita. */
export function AvisoBajaNotificacion({ onDesactivar, onOcultar }) {
  return (
    <View style={s.bajaAviso} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Pressable onPress={onDesactivar} accessibilityRole="link" accessibilityLabel={TEXTO_DESACTIVAR}
        accessibilityHint="Abre Perfil › Avisos" style={({ pressed }) => [s.bajaAvisoEnlace, pressed && s.pulsado]}>
        <Text style={s.enlace}>{TEXTO_DESACTIVAR}</Text>
      </Pressable>
      <Pressable onPress={onOcultar} accessibilityRole="button" accessibilityLabel="Ocultar aviso" hitSlop={10}
        style={({ pressed }) => [s.bajaAvisoCerrar, pressed && s.pulsado]}>
        <Text noTraducir style={s.bajaAvisoCerrarTexto}>×</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  panel: { borderRadius: R.l, backgroundColor: C.s1, borderWidth: 1, borderColor: C.bd, padding: 18, gap: 10 },
  // Como .movil-estado-cab de la web: icono de 48 en verde tenue, rótulo y título.
  panelCab: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  panelIcono: { width: 48, height: 48, borderRadius: R.m, alignItems: 'center', justifyContent: 'center', backgroundColor: C.senal10 },
  panelCabTexto: { flex: 1, minWidth: 0 },
  panelEtiqueta: { ...T.etiqueta, color: C.tx3, marginBottom: 3 },
  panelTitulo: { fontFamily: F.negrita, fontSize: 17, lineHeight: 22, color: C.tx },
  interruptor: { minHeight: UI.tactil, flexDirection: 'row', alignItems: 'center', gap: 12 },
  interruptorTexto: { ...T.cuerpoFte, color: C.tx, flex: 1 },
  casilla: { width: 25, height: 25, borderRadius: R.s, borderWidth: 1, borderColor: C.tx3, alignItems: 'center', justifyContent: 'center' },
  casillaMarcada: { backgroundColor: C.senal, borderColor: C.senal },
  marca: { color: C.enSenal, fontSize: 18, fontFamily: F.negrita },
  permiso: { ...T.menor, color: C.tx2 },
  nota: { ...T.menor, color: C.tx2 },
  mensaje: { ...T.menor, color: C.senalCl, backgroundColor: C.senal10, borderRadius: R.m, padding: 12 },
  error: { ...T.menor, color: C.alarma, backgroundColor: C.alarmaT, borderRadius: R.m, padding: 12 },
  divisor: { height: 1, backgroundColor: C.bd, marginVertical: 4 },
  boton: { minHeight: UI.tactil, borderRadius: R.m, backgroundColor: C.ton, paddingHorizontal: 16,
    alignItems: 'center', justifyContent: 'center' },
  botonTexto: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.tx },
  deshabilitado: { opacity: 0.6 },
  pulsado: { opacity: 0.8 },
  enlace: { ...T.menor, color: C.senal, textDecorationLine: 'underline' },
  bajaAviso: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 8,
    backgroundColor: C.s1, borderBottomWidth: 1, borderBottomColor: C.bd },
  bajaAvisoEnlace: { flex: 1, minWidth: 0, minHeight: UI.tactil, justifyContent: 'center', paddingVertical: 6 },
  bajaAvisoCerrar: { width: 40, minHeight: UI.tactil, alignItems: 'center', justifyContent: 'center' },
  bajaAvisoCerrarTexto: { fontSize: 22, lineHeight: 24, color: C.tx2 },
});
