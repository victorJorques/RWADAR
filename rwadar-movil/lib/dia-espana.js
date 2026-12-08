'use strict';

/* «Hoy» en RWAdar es el día de España (Europe/Madrid).
   Orden de Víctor del 08/12/2026: «el día del catálogo se queda en hora
   universal, no en la de España… cámbialo, que sea a la misma hora y así
   evitaremos problemas futuros». Hasta ese día la base, la web y la app
   contaban el día en UTC y el catálogo cambiaba de día a la 01:00 de España
   en invierno y a las 02:00 en verano. Desde la migración 45 el día cambia a
   las 00:00 de España en los tres sitios: una ficha «válida hasta el 10/12
   incluido» deja de enseñar cifras a las 00:00 de España del 11/12.

   Este módulo es el único sitio de la app y de las herramientas que sabe
   qué día es. Sin Intl (Hermes no lo trae entero): UTC+1 en invierno y UTC+2
   en verano, del último domingo de marzo al último de octubre, a la 01:00
   UTC (la regla de la UE, la misma de horaEspana en tokenizacion.js).

   El núcleo (entre las dos marcas) va copiado tal cual en los archivos que
   no pueden hacer require porque se sirven enteros en la web:
   lib/ficha-editorial.js, lib/calculadora.js,
   rwadar-site/assets/rwadar-20260820.js y rwadar-site/assets/aprende-20261110.js.
   tests/dia-espana.test.cjs comprueba que las copias son idénticas y que
   todas dan el mismo día que Intl (Europe/Madrid) hora a hora de 2026 a 2030. */

/* dia-espana:nucleo:ini */
function ultimoDomingoEspanaUTC(anio, mes) {
  const fin = new Date(Date.UTC(anio, mes + 1, 0));
  return Date.UTC(anio, mes, fin.getUTCDate() - fin.getUTCDay(), 1);
}
function desfaseEspanaMs(ms) {
  const anio = new Date(ms).getUTCFullYear();
  return (ms >= ultimoDomingoEspanaUTC(anio, 2) && ms < ultimoDomingoEspanaUTC(anio, 9) ? 2 : 1) * 3600000;
}
/* El día de España ('AAAA-MM-DD') de un instante (Date, ms o texto ISO; sin
   nada, ahora). null si el instante no es válido. */
function hoyEspana(ahora) {
  const ms = ahora == null ? Date.now() : new Date(ahora).getTime();
  return Number.isFinite(ms) && Math.abs(ms) < 8.6e15 ? new Date(ms + desfaseEspanaMs(ms)).toISOString().slice(0, 10) : null;
}
/* dia-espana:nucleo:fin */

const DIA_MS = 86400000;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
function medianocheUTC(fecha) {
  if (typeof fecha !== 'string' || !FECHA.test(fecha)) return NaN;
  const ms = Date.parse(fecha + 'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === fecha ? ms : NaN;
}

/* El día de España como número, para restar fechas del catálogo: los ms de
   las 00:00 UTC de esa fecha de calendario (no es un instante real; solo
   sirve para contar días enteros). NaN si el instante no es válido. */
function diaEspanaMs(ahora) {
  const hoy = hoyEspana(ahora);
  return hoy ? Date.parse(hoy + 'T00:00:00Z') : NaN;
}

/* El instante en que empieza en España el día 'AAAA-MM-DD' (sus 00:00): las
   23:00 UTC de la víspera en invierno y las 22:00 UTC en verano. El cambio
   de hora es a la 01:00 UTC, así que las 00:00 de España nunca se repiten ni
   se saltan. Devuelve una fecha no válida si el texto no es una fecha. */
function inicioDelDiaEspana(fecha) {
  const utc = medianocheUTC(fecha);
  if (!Number.isFinite(utc)) return new Date(NaN);
  return new Date(utc - desfaseEspanaMs(utc - 3600000));
}

/* La fecha de calendario que va `dias` días después (o antes) de otra. */
function sumarDias(fecha, dias) {
  const utc = medianocheUTC(fecha);
  return Number.isFinite(utc) && Number.isInteger(dias) ? new Date(utc + dias * DIA_MS).toISOString().slice(0, 10) : null;
}

/* Milisegundos que faltan para que en España cambie el día (siempre más de
   0 y como mucho 25 horas: hay un día de 23 h en marzo y uno de 25 h en
   octubre). NaN si el instante no es válido. */
function msHastaCambioDeDia(ahora) {
  const ms = ahora == null ? Date.now() : new Date(ahora).getTime();
  const hoy = hoyEspana(ms);
  return hoy ? inicioDelDiaEspana(sumarDias(hoy, 1)).getTime() - ms : NaN;
}

module.exports = { hoyEspana, diaEspanaMs, inicioDelDiaEspana, msHastaCambioDeDia, sumarDias, desfaseEspanaMs };
