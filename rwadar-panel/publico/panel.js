/* RWAdar · panel · arranque y navegación entre secciones.
   La sección vive en la dirección (#cuentas…) para que «Actualizar» y
   volver atrás del navegador funcionen como se espera. */
import { api, h, poner, bloqueError, haceCuanto, sesion, icono, tostada } from './util.js';
import * as control from './vistas.js';
import * as datos from './vistas-datos.js';
import { contenido } from './vistas-catalogo.js';
import { limites } from './vistas-limites.js';

const REFRESCO_MS = 2 * 60 * 1000;
/* Palabras con las que el buscador de arriba encuentra cada sección. */
const PISTAS = {
  resumen: 'inicio portada general vistazo',
  interruptores: 'encender apagar retirar catalogo web',
  salud: 'fallos avisos errores comprobaciones tareas corregir',
  trafico: 'visitas paginas velocidad analitica paises',
  app: 'android iphone apk descargas movil cargas',
  cuentas: 'usuarios correos registrados altas bloquear confirmar',
  contenido: 'ofertas plataformas lecciones fichas academy',
  limites: 'planes caduca fechas gratis cuota',
  registro: 'historial cambios quien',
  ajustes: 'claves socios enlace sesion salir compartir whatsapp',
};
const VISTAS = {
  resumen: ['Resumen', 'Esto es lo que pasa hoy en RWAdar.', control.resumen],
  interruptores: ['Interruptores', 'Si la web está encendida y si el catálogo se ve.', control.interruptores],
  salud: ['Salud', 'Qué funciona, qué no y qué hacer.', control.salud],
  trafico: ['Tráfico web', 'Visitas de rwadar.pages.dev según Cloudflare Web Analytics.', datos.trafico],
  app: ['App', 'Descargas de la app Android y lo que se puede saber de ella.', datos.app],
  cuentas: ['Cuentas', 'Las cuentas creadas en la web y en la app, sus correos y qué hacer con ellas.', datos.cuentas],
  contenido: ['Catálogo y Academy', 'Qué hay publicado, qué lleva tiempo sin revisar y qué lee la gente.', contenido],
  limites: ['Límites y fechas', 'Lo que caduca y lo que queda de cada plan gratis.', limites],
  registro: ['Registro', 'Todo lo que se ha cambiado desde este panel.', control.registro],
  ajustes: ['Ajustes', 'Las claves que necesita el panel y cómo conseguirlas.', control.ajustes],
};

const vista = document.getElementById('vista');
const titulo = document.getElementById('titulo');
const subtitulo = document.getElementById('subtitulo');
const actualizado = document.getElementById('actualizado');
const puntoSalud = document.getElementById('punto-salud');
let ultimaCarga = null;
let cargando = 0;

function actual() {
  const nombre = location.hash.slice(1);
  return VISTAS[nombre] ? nombre : 'resumen';
}

async function pintar(opciones = {}) {
  const nombre = actual();
  const [t, sub, fn] = VISTAS[nombre];
  const turno = ++cargando;
  titulo.textContent = nombre === 'resumen' ? saludo() : t;
  subtitulo.textContent = sub;
  document.title = `${t} · RWAdar`;
  for (const a of document.querySelectorAll('#menu a')) {
    if (a.dataset.vista !== nombre) { a.removeAttribute('aria-current'); continue; }
    a.setAttribute('aria-current', 'page');
    if (window.innerWidth <= 860) a.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  if (!opciones.silencioso) vista.replaceChildren(h('p', { class: 'cargando' }, 'Cargando…'));
  const destino = h('div', { class: 'vista' });
  try {
    const global = await fn(destino, otras => pintar(otras || {}), opciones);
    if (turno !== cargando) return; // el usuario ya cambió de sección
    if (global) { puntoSalud.className = `punto ${global}`; if (['resumen', 'salud'].includes(nombre)) cargarCampana(); }
    vista.replaceChildren(...destino.childNodes);
  } catch (e) {
    if (turno !== cargando) return;
    vista.replaceChildren(bloqueError(e));
  }
  ultimaCarga = new Date();
  actualizado.textContent = 'Actualizado ahora mismo';
}

const sinTildes = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/* «ordenador de Víctor» → «Víctor»; un correo → lo de antes de la arroba. */
function nombreDeQuien() {
  const q = String(sesion.ajustes?.quien || '').replace(/^ordenador de /i, '').split('@')[0].trim();
  return q ? q[0].toUpperCase() + q.slice(1) : '';
}
function saludo() {
  const n = nombreDeQuien();
  return n ? `Hola de nuevo, ${n} 👋` : 'Hola de nuevo 👋';
}

/* La campana lleva el número de cosas que corregir y abre Salud. */
function cargarCampana() {
  api('/api/salud').then(s => {
    puntoSalud.className = `punto ${s.global}`;
    const globito = document.getElementById('campana-n');
    const n = s.problemas.length;
    globito.hidden = !n;
    globito.textContent = n;
    globito.className = `globito${s.problemas.some(p => p.estado === 'fallo') ? '' : ' aviso'}`;
    const texto = n ? `${n} cosa${n === 1 ? '' : 's'} que corregir` : 'Nada que corregir';
    document.getElementById('campana').setAttribute('aria-label', texto);
    document.getElementById('campana').title = texto;
  }).catch(() => {});
}

/* El buscador lleva a la sección que se escribe: «cuentas», «visitas»… */
function buscarSeccion(texto) {
  const q = sinTildes(texto);
  if (!q) return;
  const entradas = Object.entries(VISTAS).map(([clave, [t]]) => [clave, sinTildes(t), sinTildes(PISTAS[clave] || '')]);
  const hallada = entradas.find(([, t]) => t === q) || entradas.find(([, t]) => t.startsWith(q)) || entradas.find(([, t, pistas]) => t.includes(q) || pistas.split(' ').some(p => p.startsWith(q) || q.startsWith(p)));
  const caja = document.getElementById('buscar');
  if (!hallada) { tostada(`No hay ninguna sección con «${texto.trim()}». Prueba con: cuentas, visitas, app, ofertas…`, { error: true }); return; }
  caja.value = '';
  caja.blur();
  if (actual() === hallada[0]) pintar(); else location.hash = hallada[0];
}

function vestir() {
  for (const a of document.querySelectorAll('#menu a')) a.prepend(icono(a.dataset.vista));
  document.querySelector('.busca').prepend(icono('buscar'));
  document.getElementById('recargar').append(icono('recargar'));
  document.getElementById('campana').prepend(icono('campana'));
  poner(document.getElementById('secciones'), Object.values(VISTAS).map(([t]) => h('option', { value: t })));
  const caja = document.getElementById('buscar');
  caja.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); buscarSeccion(caja.value); } });
  /* Elegir una sugerencia de la lista también lleva a la sección. */
  caja.addEventListener('input', () => { if (Object.values(VISTAS).some(([t]) => t === caja.value)) buscarSeccion(caja.value); });
}

async function arrancar() {
  vestir();
  try {
    const a = await api('/api/ajustes');
    sesion.ajustes = a;
    document.getElementById('avatar').textContent = (nombreDeQuien() || 'R')[0];
    document.getElementById('aviso-demo').hidden = !a.modoDemo;
    const faltan = [!a.credenciales.cloudflare && 'Cloudflare', !a.credenciales.supabase && 'Supabase'].filter(Boolean);
    poner(document.getElementById('lateral-pie'), 
      h('span', {}, a.modoDemo ? 'Modo demostración' : a.modo === 'nube' ? 'Panel compartido' : 'Panel de este ordenador'),
      a.modo === 'nube' ? h('span', { class: 'correo' }, a.quien) : null,
      h('span', {}, faltan.length ? `Falta la clave de ${faltan.join(' y ')}` : 'Todas las claves configuradas'));
  } catch (e) {
    vista.replaceChildren(bloqueError(e));
    return;
  }
  /* El punto de salud del menú se rellena aunque no se abra esa sección. */
  cargarCampana();
  pintar();
}

window.addEventListener('hashchange', () => { window.scrollTo(0, 0); pintar(); });
document.getElementById('recargar').addEventListener('click', async ev => {
  const boton = ev.currentTarget;
  boton.setAttribute('aria-busy', 'true');
  await pintar({ fresco: true });
  boton.removeAttribute('aria-busy');
});
setInterval(() => {
  if (ultimaCarga) actualizado.textContent = `Actualizado ${haceCuanto(ultimaCarga.toISOString())}`;
}, 30000);
setInterval(() => {
  if (document.hidden || document.getElementById('dialogo').open) return;
  /* Todas las secciones se refrescan solas, salvo mientras se escribe. */
  if (document.activeElement?.matches('input, textarea')) return;
  pintar({ silencioso: true });
}, REFRESCO_MS);

arrancar();
