/* ---------------------------------------------------------------------
   «Usar mi ubicación» del mapa de Ofertas (1.4.3)
   ---------------------------------------------------------------------
   Lo mismo que la web (solicitarUbicacion de mapa-buscar-20261027.js):

   · el permiso se pide SOLO cuando la persona pulsa el botón, nunca al
     abrir la app ni al cargar el mapa;
   · la posición se pide una vez, aproximada (la app solo declara la
     ubicación aproximada: la exacta está bloqueada en app.json), con un
     tope de 10 segundos;
   · se usa en memoria para ordenar por distancia y poner un punto en el
     mapa. No se guarda en el teléfono, no se envía a RWAdar y no hay
     seguimiento ni ubicación en segundo plano.

   Devuelve siempre un resultado, nunca lanza: { ok, punto } o { ok:false,
   motivo } con 'permiso', 'tiempo', 'invalida' o 'error'.
   --------------------------------------------------------------------- */

export const ESPERA_UBICACION_MS = 10000;

/* Los avisos de la web, palabra por palabra. */
export const TEXTO_UBICACION = Object.freeze({
  esperando: 'Esperando tu permiso para usar la ubicación una vez…',
  usada: 'Ubicación usada una vez. Mostramos las fichas ordenadas por distancia; la posición no se guarda.',
  permiso: 'No has dado permiso para la ubicación. Puedes buscar por zona y mover el mapa.',
  tiempo: 'La ubicación ha tardado demasiado. Puedes reintentar o buscar por zona.',
  error: 'No se ha podido obtener la ubicación. Puedes buscar por zona.',
  invalida: 'El dispositivo no facilitó una posición válida. Prueba la búsqueda por zona.',
  quitada: 'Tu posición se ha quitado de esta vista.',
});

/* El módulo nativo solo existe desde el binario 1.4.3: si falta, no hay ubicación. */
function moduloNativo() {
  try { return require('expo-location'); } catch { return null; }
}

const valida = (lat, lng) => typeof lat === 'number' && typeof lng === 'number' &&
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

export async function pedirUbicacionUnaVez({ modulo = moduloNativo(), espera = ESPERA_UBICACION_MS } = {}) {
  if (!modulo?.requestForegroundPermissionsAsync || !modulo?.getCurrentPositionAsync) return { ok: false, motivo: 'error' };
  let reloj = null;
  try {
    const permiso = await modulo.requestForegroundPermissionsAsync();
    if (!permiso?.granted) return { ok: false, motivo: 'permiso' };
    const tope = new Promise((resolver) => { reloj = setTimeout(() => resolver('tiempo'), espera); });
    // Precisión baja: basta para ordenar por distancia (la web tampoco pide la alta).
    const posicion = await Promise.race([
      modulo.getCurrentPositionAsync({ accuracy: modulo.Accuracy?.Low ?? 2 }), tope,
    ]);
    if (posicion === 'tiempo') return { ok: false, motivo: 'tiempo' };
    const lat = posicion?.coords?.latitude, lng = posicion?.coords?.longitude;
    if (!valida(lat, lng)) return { ok: false, motivo: 'invalida' };
    return { ok: true, punto: { lat, lng } };
  } catch {
    return { ok: false, motivo: 'error' };
  } finally {
    if (reloj) clearTimeout(reloj);
  }
}
