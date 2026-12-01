# Catálogo 2026-12-01 · lanzamiento de Cartagena 16 (Hausera)

Orden de Víctor del 01/12/2026: «Hoy es el lanzamiento de Hausera… Añádela a RWAdar, ponla en inicio en la portada en
primera plana de ofertas y Hausera en primera plana de plataformas, y sube la oferta con su notificación y todo».
Hecho por la sesión principal, sin agentes (orden de Víctor a mitad de ciclo: «No uses agentes, usa tu uso solo»).

## Qué entra

- **Entrega `2026-12-01`** (revisión `7b90eb12`, sobre la `6d2d5a66`): 84 plataformas y 47 ofertas (29/13/5).
  - **Hausera** (plataforma, España): aval, nota y radar con sus fuentes leídas hoy (web, oportunidades, condiciones de
    HOLDTX SPAIN, CNMV · Ursus-3 Capital como ERIR de emisiones de sus SPV y el documento de emisión de Cartagena 16).
  - **Cartagena 16** (en camino; preventa el 16/12/2026): obligaciones de Hausera Property Manager SPV 13, S.A.,
    79.240 valores de 100 € (7.924.000 €), tope del 22 % (13,20 % anual simple), 70 % mínimo el 30/12/2026, vencimiento
    previsto el 23/08/2028. Fuentes: oportunidades de Hausera y los PDF públicos de Drive (documento de emisión
    firmado el 19/11/2026, acuerdo de reserva y dossier). Copias en `rwadar-app/data/verificaciones/2026-12-01-v2/fuentes/`,
    sin nombres de personas, DNI ni IBAN.
  - Radar comprobado entero hoy: 158/158. Cuatro a mano (REGAFI, OCC, Colb, Bondea). **Pruv**: pruv.finance da 503 →
    sustituida por su página «Regulatory Framework» (gitbook), que dice lo mismo. **Axiology** rehízo su portada →
    comprobaciones nuevas (MiFID2, DLT TSS, Banco de Lituania); el texto del radar no cambia.
  - Las 46 ofertas publicadas no cambian y conservan su fecha (el catálogo sigue venciendo el 03/12/2026 por las del 26/11).
- Revisión única (sesión principal): tres frases que generalizaban más que la fuente (aval, acceso y transparencia de
  Hausera) corregidas antes de aplicar.

## Ficha clara

La «Versión 1 · Ficha clara» que se revisó con Hausera (sesión «Pruebas piloto con métricas Rwadar», 27-29/11) no se
llegó a subir. Se reconstruyó reproduciendo su historial y se comparó palabra por palabra con el PDF aprobado (web y
móvil: mismos textos). Se publica con su propio `lanzamiento/construir.mjs` en `/campanas/cartagena-16/`, con tres
ajustes sin tocar textos ni diseño: siempre la versión 1 (la que eligió Hausera), la app se reconoce por su visor y el
botón a Hausera pasa por `/ir/…`. La medición propia del piloto (migración 40 y `/api/medir`) **no** se ha activado:
necesita orden expresa de Víctor; mientras, sus envíos a `/api/medir` no hacen nada.

## Portada, colaboradoras y medición

- Destacada (hasta el 23/12/2026): Cartagena 16 la primera en Inicio y en Ofertas, web y app; abre la Ficha clara.
- Hausera, la primera en Plataformas («Más nuevas primero»).
- «Empresas colaboradoras»: franja con el logo de Hausera al final de cada pestaña (web y app) y apartado 5 de
  Transparencia comercial (colabora facilitando su documentación; no paga; no compra nada).
- Medición en Cloudflare Web Analytics (sin cookies): `/campanas/cartagena-16/` (visitas de la ficha, web y app) y
  `/ir/cartagena-16/` y `/ir/cartagena-16-app/` (clics a Hausera, con `utm_content=web-a` / `app-a`).
