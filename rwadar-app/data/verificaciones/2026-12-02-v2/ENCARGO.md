# Ciclo del catálogo del 02/12/2026 · encargo común de los grupos

Orden de la dirección (02/12/2026): «Actualiza RWAdar y mantén a Hausera y Cartagena 16 los primeros… y actualiza las
ofertas, plataformas, noticias y gráfico», con su investigación del día (tres barridos, 168 pistas N/O/P/G; ruta en el
encargo de tu grupo). **Las pistas no son altas**: cada dato entra solo si lo lees hoy en su fuente primaria.

## Partida

- Lo publicado: entrega `2026-12-01.4` (revisión `8d237e98`): 92 plataformas y 48 ofertas (31/13/4).
  Datos en `rwadar-app/data/verificaciones/2026-12-01.4-v2/` (`escaparate-publicacion.json`,
  `documentacion-ofertas.json`, `radar-canonico-26.json`) y `rwadar-editorial-source/ofertas/transparencia.json`.
- El vigía de esta mañana: `rwadar-app/data/verificaciones/2026-12-02-v2/vigia.json` (`fichas.<slug>.cifras`): detecta,
  no decide; lo que dé «cambia» lo confirmas tú en la fuente.
- Modelo de cómo se hizo ayer (mismo formato): `rwadar-app/data/verificaciones/2026-12-01.2-v2/altas.py`,
  `ofertas_nuevas.py` y `plataformas_borrador.py`.

## Lo que no se toca nunca

La oferta `hausera-cartagena-16` y la plataforma `hausera` (ni textos, ni fotos, ni estado, ni posición). Nada fuera de
tu módulo y tus lecturas: no edites archivos compartidos (`comun.py`, `comprobaciones-fuentes.json`, `fotos.json`,
`fichas.json`, `transparencia.json`…), no hagas commits ni ramas, no lances flujos ni toques Supabase.

## Cómo leer las fuentes (obligatorio)

```bash
cd /home/user/RWADAR
RWADAR_LECT=rwadar-app/data/verificaciones/2026-12-02-v2/fuentes/lecturas-<grupo>.json \
  node rwadar-app/data/verificaciones/2026-12-02-v2/leer.mjs <id>=<URL> [<id>=<URL> ...]
```

- Chromium con su agente propio, sin sesión; los PDF, con pdftotext. Copia en `fuentes/<id>.txt`, con hora UTC, HTTP y
  SHA-256. `RWADAR_COMPLETO=1` delante si hace falta el texto plegado (`textContent`).
- **Prohibido**: falsear el agente (`-A`, `--user-agent`, cabecera `User-Agent`, `userAgent` de Playwright), cuentas o
  sesiones, CAPTCHA o controles anti-bots, VPN, API internas con token, la Wayback para documentos reservados. Un 403 o
  un desafío es «no se pudo leer»: no se elude. Las API públicas sin clave (la de Brickwise, `public-api.spiko.io`, un
  RPC público de Ethereum, la de Aktionariat) sí valen: léelas con `leer.mjs` igual que una página.
- `id`: en minúsculas con guiones, con sentido (`<entidad>-<página>`), sin repetir uno del radar
  (`2026-12-01.4-v2/radar-canonico-26.json` → `fuentes[].id`) ni de otro grupo. Las de plataformas nuevas se publican.
- **Nombres de personas físicas** (directivos, promotores, inversores, autores): quítalos de la copia antes de terminar,
  recalcula su SHA-256 en tu `lecturas-<grupo>.json` y añade a su `nota` «nombres de personas retirados». No los
  escribas en ningún texto.
- Rutas legítimas para webs difíciles: `.claude/skills/investigacion-catalogo/acceso/ACCESO-FUENTES.md`.

## Qué entregas: `rwadar-app/data/verificaciones/2026-12-02-v2/grupos/<grupo>.py`

```python
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *
dice('<id>', 'literal 1', 'literal 2')        # cada cifra nueva, comprobada en la copia de hoy
ACTUALIZACIONES = [actualizar('<slug>', [('texto publicado exacto', 'texto nuevo'), ...], None, 'nota corta'), ...]
RETIRADAS = [{'slug': '<slug>', 'url': '<URL leída hoy>', 'literales': ['…'], 'motivo': '…'}]
OFERTAS = [oferta(...)]            # altas (mismo formato que ofertas_nuevas.py de la 2026-12-01.2, con su `editorial`)
PLATAFORMAS = [{...}]              # altas del radar (formato de plataformas_borrador.py de la 2026-12-01.2)
TEXTOS_EN = {'texto castellano exacto': 'English text', ...}   # aval, nota y detalles de tus plataformas nuevas
CAMBIOS_RADAR = {}                 # solo si tu encargo lo pide; forma:
# {'<slug del radar>': {'fuentesNuevas': [fuente('<id>', '<tipo>', '<título>')],
#                       'comprobaciones': {'<id>': ['regex', ...]},
#                       'alertasNuevas': [alerta('<codigo>', '<texto>', '<id>')],
#                       'campos': {'acceso': campo('<estado>', '<detalle>', '<id>', ...)},   # opcional: sustituye ese campo
#                       'motivo': '…'}}
DESCARTES = {'<pista o slug>': 'motivo en una línea, con la fuente'}
if __name__ == '__main__': comprobar_grupo(globals())
```

Y lo compruebas: `python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/<grupo>.py` hasta que diga `OK`.
Mira cada `AVISO`: sobre todo las fechas en texto que siguen siendo de otro día (si son de la consulta, cámbialas a
`02/12/2026`; si son la fecha del dato, déjalas).

### Ofertas publicadas que se releen (`actualizar`)

- `actualizar` re-fecha la ficha entera a hoy (vigencia 15 días). Por eso **cada URL que aparece en la ficha** (oferta,
  documentación, disponibilidad y transparencia) tiene que estar leída hoy con HTTP 200: léelas todas (`comprobar_grupo`
  dice cuáles faltan). Si una no se puede leer hoy, esa oferta no se re-fecha: déjala fuera y dilo en `DESCARTES`.
- Los cambios son reemplazos exactos del texto publicado (tienen que estar en él). Cambia cada cifra que se movió, su
  fecha del dato (`"fechaDato": "AAAA-MM-DD"`) y las fechas de consulta escritas en el texto («consulta 27/11/2026»,
  «(consultada el 01/12/2026)», «Estado de la oferta · 01/12/2026», «Visto en la fuente oficial el …»).
- Si una oferta ya no admite inversores (financiada al 100 %, cerrada, plazo vencido): `RETIRADAS` con la prueba leída
  hoy (URL y literal). No se re-fecha.
- Si su web da una fecha de cierre (fin de solicitudes, de campaña, «quedan N días») antes de los 15 días, pásala:
  `actualizar(..., cierre='AAAA-MM-DD')` (u `oferta(..., cierre=...)`): la ficha vale hasta ese día (orden de Víctor del
  02/12/2026: «que cada oferta caduque cuando ponga su web»).
- Cada cita de disponibilidad por país (`documentacion.disponibilidad.fuentes[].literal`) tiene que estar en la copia de
  hoy de su URL.

### Altas de ofertas (`oferta`)

Solo si hoy se puede leer todo lo que la tarjeta y la ficha dicen, con fuente primaria. Mínimo, acceso desde España
(empieza por «Disponible…» o «No disponible…») y salida o reembolso, con su referencia. Disponibilidad por país con citas
literales (`disp`, `lit`). «En camino» y reventa: sin rentabilidad ni precio. Nada de «%» en `salidaCorta`. Solo para
acreditados, profesionales o institucionales, o solo registro de interés: no entra (va a `DESCARTES`). Con su
`editorial` (escena, lugar, pasos, concepto y `foto` con `modelo: 'realvisxl'`, `semilla` sin repetir, `encuadre`,
`concepto` y un `prompt` en inglés sin gente, sin rótulos ni logos, que no finja ser el inmueble real).

### Altas del radar (`PLATAFORMAS`)

Cada plataforma, leída hoy en su web y, si dice tener licencia, en el registro del supervisor (si el registro no se puede
leer, `licenciaRegistro` = `no_verificable` y se dice «no lo hemos comprobado»). `comprobaciones`: expresiones regulares
que la copia de hoy cumple. Textos en castellano llano, sin promesas, sin «oportunidad», «rentabilidad garantizada»,
«garantiz…». Estados válidos y forma: los de `plataformas_borrador.py` de ayer. `categoria_slug`: `infraestructura`,
`inmobiliario`, `tesoro-y-fondos`, `acciones-y-capital-privado`, `credito-privado` o `materias-primas`. `region_slug`:
`espana`, `union-europea`, `suiza`, `reino-unido`, `liechtenstein`, `ee-uu`, `latinoamerica`, `asia-pacifico`,
`oriente-medio`, `africa` o `global`. `actor`: `Marketplace`, `Emisor` o `Infraestructura`. `acceso`: `Minorista`,
`Acreditado`, `Institucional` o `Empresas`. `ticket`: `Bajo`, `Medio`, `Alto` o `No aplica`. Una plataforma que no vende a
particulares entra igual si es del sector y está comprobada (como DTCC o Progmat ayer), con su alerta.

## Normas de las tarjetas

`docs/tareas/CICLO-DIARIO-CATALOGO.md`, sección «Normas de las tarjetas». Mínimo de reventa: «Desde X € la participación
en reventa (DD/MM)». Citas literales en otro idioma, solo en la ficha.

## Qué devuelves

El resumen estructurado que te pide el flujo: qué cambias (slug y cifras antes → después), qué das de alta, qué retiras,
qué no entra y por qué (con la URL), y lo que no pudiste leer.
