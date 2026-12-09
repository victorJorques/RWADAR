# Edición de las noticias del sector · 09/12/2026 (ciclo manual con documento de la dirección)

## Qué miré
- El barrido de esta mañana (`barrido.json`): CNMV (solo una consulta sobre el modelo de notificación de autocartera de las cotizadas, fuera del sector), ESMA, BOE (contratos sin relación), Consejo, BCE, EBA y Comisión sin nada nuevo del sector. Las 8 fuentes de la edición publicada respondían.
- El documento de investigación de la dirección, leído como pistas. Abrí yo cada fuente primaria de las candidatas que prioriza (lista completa en `inventario-consultas.txt`).
- Volví a abrir las fuentes de las cinco noticias que se quedan: dicen lo mismo, así que solo cambia `consultadaEl` a hoy.

## Qué entra (8: 3 en «Hoy» y 5 en «Lo más importante»)
**Hoy (08/12):**
1. **Qivalis (37 bancos) empieza a emitir su euro en token EURqi, solo para socios** — comunicado de Qivalis en castellano (8 de diciembre de 2026). Portada: es de la UE y lo que más afecta a quien lee desde España. Se deja claro que el acceso general y la cotización llegan a principios de 2027 y que la fase actual se limita a emitir y reembolsar con socios. Foto: monedas de euro sobre la bandera de la UE.
2. **DBS lanza oro en token desde un gramo** — comunicado de DBS (08/12). Se dice que es solo para clientes de DBS en Singapur, que el canje por lingotes de un kilo está en preparación y que el banco pide valorar riesgo y plazo. Foto: lingotes de oro de 400 onzas.
3. **USDC y EURC admitidas caso a caso en el entorno de pruebas británico** — blog de Circle (datePublished 2026-12-08). Atribuido a Circle; se aclara que es solo para participantes del sandbox y no una autorización general. Foto: escena de IA `moneda-digital` (el datáfono, la única foto real del tema libre, sugiere pagos con tarjeta de particulares y podría confundir; la de monedas de euro ya la usa Qivalis).

**Lo más importante (se quedan, texto letra a letra, solo pasan de «Hoy» a «Lo más importante» las de 07/12 y `consultadaEl` a hoy):** hoja de ruta británica 2028 (FCA), Clearstream–Euroclear, DTCC–Broadridge, Broadridge repos de noviembre, Comité de Basilea. Titulares heredados del 08/12.

## Qué quedó fuera y por qué
- **Cboe–Ondo (09/12)**: ir.cboe.com respondió 403. Sin fuente abierta, fuera.
- **SEC, propuesta broker-dealer (08/12)**: sec.gov respondió 403. Fuera.
- **BayernLB / dwpbank / Cashlink (08/12)**: bakermckenzie.com respondió 403. Fuera.
- **Paxos PATH (07/12)**: fuente abierta, pero cabe poco (máximo 8) y es una herramienta técnica de transferencias entre redes con menos interés para el lector que las elegidas.
- **Coutts–Franklin Templeton (03/12)**: NatWest abrió (Franklin Templeton devolvió una página corta); es una prueba de concepto institucional y no cabía.
- **Salen de la edición** por espacio y antigüedad: el diseño de firmas para Bitcoin (fuente de un foro, la más débil), Wintermute–Alpaca (03/12) y el piloto de HKEX (02/12, la más antigua).
- El resto de pistas del documento (ARACORE, Real Finance, TownSquare, Reality, Japón, Allfunds, etc.) tienen solo fuentes secundarias o son vigilancia: no se usan.

## Comprobaciones
- `comprobar-fuentes`: 8/8 responden.
- `validar --fase editor`: 13 reglas bien (al primer intento una propuesta de titular pasaba de 60 caracteres; se acortó).
- Sin personas en los textos.
