/* Avisa a los buscadores de IndexNow (Bing, Yandex, Seznam, Naver…) de las
   páginas de https://rwadar.app tras publicar en producción (06/12/2026). Lee
   el mapa del sitio publicado y manda sus direcciones. La llave es pública por
   diseño: rwadar-site/c9417d2d5003bb9a41fee63c7f5ec00f.txt. Si falla, se dice
   y no se para la publicación (el paso del flujo no bloquea). Google no usa
   IndexNow: lee el mapa del sitio desde Search Console. */
import { pathToFileURL } from 'node:url';

export const WEB = 'https://rwadar.app';
export const LLAVE = 'c9417d2d5003bb9a41fee63c7f5ec00f';

export function direccionesDelMapa(xml) {
  const urls = [...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => m[1].replace(/&amp;/g, '&'));
  return [...new Set(urls.filter(u => u === WEB + '/' || u.startsWith(WEB + '/')))].slice(0, 10000);
}

export function cuerpoIndexNow(urls) {
  return { host: 'rwadar.app', key: LLAVE, keyLocation: `${WEB}/${LLAVE}.txt`, urlList: urls };
}

// pathToFileURL: en Windows, `file://C:\\…` no coincidía nunca y el programa acababa sin avisar a nadie (16/12/2026).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mapa = await fetch(`${WEB}/sitemap.xml`, { cache: 'no-store' });
  if (!mapa.ok) { console.log(`No se pudo leer el mapa del sitio (${mapa.status}).`); process.exit(1); }
  const urls = direccionesDelMapa(await mapa.text());
  if (!urls.length) { console.log('El mapa del sitio no tiene direcciones de rwadar.app.'); process.exit(1); }
  const llave = await fetch(`${WEB}/${LLAVE}.txt`, { cache: 'no-store' });
  if (!llave.ok || (await llave.text()).trim() !== LLAVE) { console.log('La llave de IndexNow no se sirve en rwadar.app.'); process.exit(1); }
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(cuerpoIndexNow(urls)),
  });
  // 200 y 202: recibido. 422: alguna dirección no es del host. 429: demasiados avisos.
  console.log(`IndexNow: ${urls.length} direcciones enviadas, respuesta ${r.status}.`);
  process.exit(r.status === 200 || r.status === 202 ? 0 : 1);
}
