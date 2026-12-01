# Verificación del 01/12/2026 (pase 1)

Pase de verificación separado del de redacción, hecho al final: volví a abrir cada fuente (curl normal, sin falsear el
agente; horas de abajo), saqué su texto y busqué en él, literal, cada cifra y cada fecha de la noticia (titular, resumen,
«por qué importa» y título informativo, en castellano y en inglés). Sin personas en ningún texto ni en las citas.

| Noticia | Veredicto | Fuente | HTTP | Hora UTC | SHA-256 | Cita |
|---|---|---|---|---|---|---|
| daiwa-mufg-realty-token-kioicho | confirmada | https://www.daiwa.jp/products/securitytoken/info/mufg_kioicho/ | 200 | 2026-12-01T12:39:01.971Z | a9b306b6f1d9602f… | «申込期間 2026年12月1日（火）から2026年12月8日（火）まで ※オンライン申込期間は、2026年12月1日6:00～2026年12月3日12:00の予定です。 発行口数 341,000口 発行価格 1口当たり10万円» |
| progmat-informe-mensual-noviembre-2026 | confirmada | https://speakerdeck.com/progmat/progmat-monthly-st-market-report-2026-nov | 200 | 2026-12-01T12:39:04.006Z | 2d58dcba87dd6914… | «ST市場規模｜ST案件残高:約9,804億、ST発行累計額:約5,027億、案件累計数:106案件 · 11月の新規公開：組成額814.6億円/4件（不動産ST794.6億円/3件、債券ST20億円/1件）» |
| securitize-indice-msci-usa-small-cap | confirmada | https://www.prnewswire.com/news-releases/securitize-joins-msci-usa-small-cap-index-302952165.html | 200 | 2026-12-01T12:39:05.366Z | e733e3c8be520d1b… | «today announced its inclusion in the MSCI USA Small Cap Index, as part of MSCI's November 2026 Index Review, effective as of market close today, November 30, 2026.» |
| emiratos-bonos-soberanos-digitales-dirhams | confirmada | https://mof.gov.ae/en/news/ministry-of-finance-issues-first-aed-denominated-digital-sovereign-treasury-bonds/ | 200 | 2026-12-01T12:39:06.485Z | 1abe4f5fa895afec… | «AED 180 million (approximately USD 50 million), with a two-year tenor» |
| amf-euroclear-france-liquidacion-tokenizada | confirmada | https://www.amf-france.org/fr/reglementation/regles-professionnelles-approuvees/decision-dapprobation-des-modifications-de-regles-de-fonctionnement-du-depositaire-central-euroclear | 200 | 2026-12-01T12:39:09.474Z | 9666aaf221f4ef24… | «D-FMI+ au sein du système ESES France» |
| cnmv-inscribe-emision-tokenizada-tokenkey | confirmada | https://www.cnmv.es/portal/consultas/esi/erir_esi?lang=es&nif=A86796182 | 200 | 2026-12-01T12:39:11.475Z | 17dc102267a17e4b… | «emisión de obligaciones simples no convertibles, representada mediante sistemas basados en tecnología de registros distribuidos, con ISIN ES0306102007 e importe de 2.500.000 euros» |
| bce-valores-tokenizados-garantia-2027 | confirmada | https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr261123~76b6f57b74.en.html | 200 | 2026-12-01T12:39:13.407Z | 75575a4ce983b31a… | «with implementation planned to take effect in June 2027» |
| dtcc-tokenizacion-solana-2027 | confirmada | https://www.dtcc.com/press-releases/2026/dtcc-tokenization-service-to-connect-with-solana | 200 | 2026-12-01T12:39:15.247Z | ca67df3339eacf8f… | «The integration with Solana, which is expected to support rapid conversion of eligible traditional assets into tokenized form and related token lifecycle functionality, is planned for the second half of 2027.» |

## Lo comprobado, noticia a noticia

- **Daiwa / Kioicho** («Hoy», 01/12): solicitudes del 01/12 al 08/12; en línea del 01/12 a las 6:00 al 03/12 a las 12:00
  (hora de Japón); 341.000 unidades de 100.000 yenes (34.100 millones es 341.000 × 100.000); plantas 10 a 16 de oficinas y
  parte del suelo; unos 5 años y 2 meses; los dos primeros repartos incluyen una parte de devolución de capital; liquidez
  limitada. La fecha es el primer día de solicitudes que da la fuente. Titular: Daiwa Securities es quien lo ofrece
  (entidad que lo coloca, según la propia página). Foto de IA de edificios de ciudad: tema inmobiliario, no se presenta
  como el edificio.
- **Progmat** («Hoy», 30/11): publicado en Speaker Deck el 30/11; 106 emisiones acumuladas; más de 502.700 millones de
  yenes emitidos (5.027 億超); en noviembre, 4 nuevas por 81.460 millones (3 inmobiliarias, 794,6 億; 1 de bonos, 20 億);
  110 es la previsión de 2026 y así se dice; Progmat tiene la mayor cuota (トップシェア).
- **Securitize** («Hoy», 30/11): entra en el MSCI USA Small Cap con efecto al cierre del 30/11, en la revisión de
  noviembre de MSCI; cotiza en la Bolsa de Nueva York desde el 02/07/2026; unos 5.000 millones de dólares en activos
  tokenizados en su plataforma en septiembre de 2026; espera visibilidad entre institucionales y fondos que siguen índices.
- **DTCC** (12/11): conectar su servicio de tokenización con Solana; DTS en marcha desde el 28/10; integración prevista para
  la segunda mitad de 2027 (el titular dice «prevé», no lo da por hecho); mismas protecciones según DTCC.
- **Emiratos, AMF, CNMV y BCE**: iguales letra a letra que el 29/11 salvo `consultadaEl`; sus fuentes dicen hoy lo mismo
  (AMF y CNMV con los mismos bytes que el 29/11; Emiratos: 180 millones de dírhams, unos 50 millones de dólares, dos años,
  a partes iguales entre los seis creadores de mercado, Nasdaq Dubai; BCE: junio de 2027 y TARGET2-Securities).

## Fotos, fechas y «Hoy»

- Fotos: ocho distintas; las reales (pantalla de cotizaciones, Bolsa de Nueva York, sala de servidores, cables de
  servidores, sede de la CNMV, torre del BCE) ilustran el tema y ninguna se presenta como foto del hecho.
- «Hoy» solo lleva noticias del 01/12 y del 30/11; «Lo más importante», del 12/11 en adelante (dentro de los 30 días).
- Lo que falta: las advertencias de la CNMV del 30/11 sobre 4 entidades no registradas (en el barrido) podrían ir en
  «Hoy»; no cambia el veredicto.

Veredicto: **conforme**, sin correcciones.
