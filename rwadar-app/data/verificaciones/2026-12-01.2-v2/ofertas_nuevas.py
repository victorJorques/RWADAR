# Ofertas nuevas de la entrega 2026-12-01.2 (las importa altas.py, que da los ayudantes oferta/ref/crit/lit/disp/tr).
# Spiko UK T-Bills (UKTBL): fondo monetario francés en libras; la tabla de países de Spiko solo lo marca en Francia.

def construir_ofertas(g):
    oferta, ref, crit, lit, disp, tr, dice = (g[k] for k in ('oferta', 'ref', 'crit', 'lit', 'disp', 'tr', 'dice'))
    dice('spiko-uktbl-data', 'ISIN FR0014012MN7', 'Spiko UK T-Bills Money Market Fund', 'GBP short-term variable net asset value money market fund',
         '£9,474,788', '30D YIELD 3.59% Annualised', 'LATEST NAV 1.0377 2026-11-30')
    dice('spiko-tbills-docs', 'Spiko UK T-Bills Money Market Fund', 'Invests exclusively in UK Treasury Bills with maturities under 6 months',
         'Sterling Overnight Index Average (SONIA)', 'Daily access on business days', '11.30am Paris time')
    dice('spiko-prospectus', 'FR0014012MN7 1 GBP GBP 1 GBP 1 GBP 1 GBP All investors')
    dice('spiko-kid-uktbl-es', 'ACTION GBP ISIN: FR0014012MN7', 'Hemos clasiﬁcado este Producto en el indicador de riesgo 1 sobre 7',
         'Depositario: CACEIS Bank', '0,25 % del valor de su inversión al año', 'Fecha de la úlFma revisión del documento de datos fundamentales: 01/09/2026',
         'umbral del 10 % del patrimonio')
    dice('cnmv-spiko-finance', 'SPIKO FINANCE SASU', '5325')
    dice('cnmv-spiko-sicav', 'SPIKO SICAV', '2380 30/01/2026 SICAV FRANCIA')
    KID = 'Spiko UK T-Bills Money Market Fund · Documento de datos fundamentales en español (01/09/2026)'
    CNMV_ESI = 'CNMV · Spiko Finance SASU, ESI del EEE en libre prestación n.º 5325'
    return [
      oferta('spiko-letras-del-tesoro-libra', 'spiko', 'Spiko', 'Spiko Letras del Tesoro Libra: el monetario en libras que solo se vende en Francia',
        'Tesoro y fondos', 'FR', 'GBP', 'principales', False, None,
        'Fondo monetario UCITS en libras de Spiko que invierte solo en letras del Tesoro británico a menos de seis meses, con acciones registradas en blockchain. Desde 1 £. La tabla de países de Spiko solo lo marca en Francia: en España no se vende.',
        'spiko-uktbl-data',
        {'mostrada': '3,59 %', 'literal': 'Rendimiento anualizado de los últimos 30 días que publica Spiko, con el valor liquidativo del 30/11/2026 (1,0377 £); consultado el 01/12/2026. En libras: para quien invierte en euros cuenta también el tipo de cambio. Variable y no garantizado.'},
        [{'etiqueta': 'Mínimo', 'valor': '1 GBP'},
         {'etiqueta': 'Moneda', 'valor': 'GBP (libra esterlina)'},
         {'etiqueta': 'Dónde se vende', 'valor': 'Solo en Francia, según la tabla de países de Spiko (España, no)'},
         {'etiqueta': 'Supervisor', 'valor': 'AMF (fondo, Francia); Spiko SICAV inscrita en la CNMV (n.º 2380)'},
         {'etiqueta': 'Gastos corrientes (KID)', 'valor': '0,25 % anual'},
         {'etiqueta': 'Reembolso', 'valor': 'Diario en días hábiles, corte 11:30 París'},
         {'etiqueta': 'Riesgo KID', 'valor': '1 de 7, más riesgo de cambio, sin contar los riesgos del registro en blockchain'},
         {'etiqueta': 'Patrimonio', 'valor': '9.474.788 GBP (30/11/2026)'}],
        ['Solo se vende en Francia: desde España no se puede contratar.',
         'Riesgo de cambio: si inviertes en euros, una bajada de la libra puede producir pérdidas aunque el fondo suba.',
         'Capital no garantizado; el reembolso puede limitarse si las solicitudes superan el 10 % del patrimonio.',
         'No se vende a personas de EE. UU.'],
        ['spiko-uktbl-data', 'spiko-tbills-docs', 'spiko-kid-uktbl-es', 'spiko-availability', 'spiko-onboarding', 'spiko-prospectus', 'cnmv-spiko-sicav'],
        'Fondo monetario UCITS en libras de Spiko (Spiko UK T-Bills Money Market Fund, UKTBL) que invierte solo en letras del Tesoro del Reino Unido a menos de seis meses y busca el SONIA; reinvierte los intereses. Qué se adquiere: acciones de capitalización de la clase GBP (FR0014012MN7) del compartimento de Spiko SICAV (Francia), inscritas a nombre del titular en blockchain. Desde 1 £, con reembolso diario en días hábiles. La tabla de países de Spiko (actualizada el 26/11/2026) solo lo marca en Francia; en el resto, también en España, no se distribuye.',
        [{'etiqueta': 'Proveedor', 'valor': 'Spiko'},
         {'etiqueta': 'Entidad que comercializa', 'valor': 'Spiko Finance SAS (empresa de servicios de inversión autorizada en Francia; en la CNMV, ESI del EEE en libre prestación n.º 5325)'},
         {'etiqueta': 'Emisor', 'valor': 'SPIKO SICAV, compartimento SPIKO UK T-BILLS MONEY MARKET FUND; sociedad gestora TWENTY FIRST CAPITAL'},
         {'etiqueta': 'Qué se adquiere', 'valor': 'Acciones de capitalización de la clase GBP (FR0014012MN7), inscritas a nombre del titular en blockchain'},
         {'etiqueta': 'Moneda', 'valor': 'GBP'},
         {'etiqueta': 'Identificador', 'valor': 'ISIN FR0014012MN7 · símbolo UKTBL'}],
        [ref('Mínimo de inversión', '1 GBP', 'spiko-prospectus', None, 'Folleto de Spiko SICAV: clase GBP FR0014012MN7, suscripción inicial mínima de 1 GBP, para todos los inversores.'),
         ref('Acceso desde España', 'No: la tabla de países de Spiko no marca España para este fondo', 'spiko-availability', '2026-11-26', 'Fund Availability de Spiko (actualizada el 26/11/2026): columna T-Bills Pound marcada solo en Francia.'),
         ref('Reembolso', 'Diario en días hábiles, con corte a las 11:30 (hora de París)', 'spiko-kid-uktbl-es', '2026-09-01', 'KID en español del fondo, ¿Cuánto tiempo debo mantenerlo…?; puede limitarse por encima del 10 % del patrimonio.'),
         ref('Rentabilidad publicada · 30 días', '3,59 %', 'spiko-uktbl-data', '2026-11-30', 'Rendimiento anualizado a 30 días que publica Spiko (valor liquidativo del 30/11/2026: 1,0377 £). Variable y no garantizado.'),
         ref('Comisiones', 'Gastos de gestión y otros gastos: 0,25 % del valor de la inversión al año', 'spiko-kid-uktbl-es', '2026-09-01', 'KID en español del 01/09/2026; sin gastos de entrada ni de salida.'),
         ref('Riesgos', 'Indicador de riesgo 1 sobre 7', 'spiko-kid-uktbl-es', '2026-09-01', 'No confundir un riesgo bajo con una garantía: el capital no está garantizado.'),
         ref('Registro de la SICAV en España', 'Spiko SICAV · CNMV n.º 2380 (30/01/2026)', 'cnmv-spiko-sicav', '2026-01-30', 'Registro de IIC extranjeras de la CNMV; la CNMV no detalla los fondos de la SICAV uno a uno y este no está en la tabla de España.')],
        disp(['FR'], ['*'], [],
             [lit('spiko-availability', 'Spiko · Fund Availability', 'They can be distributed in France and, through the UCITS marketing passport, in every other country of the European Economic Area (EEA) where the share class has been registered.'),
              lit('spiko-availability', 'Spiko · Fund Availability · tabla por país', '🇫🇷 France ✅ ✅ ✅ ✅'),
              lit('spiko-availability', 'Spiko · Fund Availability · tabla por país', '🇪🇸 Spain ✅ ✅ ✅ ❌'),
              lit('spiko-onboarding', 'Spiko · Onboarding Restrictions', 'For regulatory reasons, we can onboard clients from all countries except the following ones:')],
             'La tabla de países de Spiko solo marca este fondo (T-Bills Pound) en Francia; en los demás países de la tabla, también España y el Reino Unido, no se distribuye, y fuera de ella tampoco. No se vende a personas de EE. UU.',
             'Spiko\'s country table only marks this fund (T-Bills Pound) for France; in the other listed countries, including Spain and the United Kingdom, it is not distributed, nor outside the table. Not sold to US persons.'),
        {'supervisada': crit(True, 'Spiko Finance está autorizada en Francia (ACPR) y figura en la CNMV (n.º 5325) para tramitar órdenes sobre fondos.', 'cnmv-spiko-finance', CNMV_ESI),
         'documentoEspana': crit(False, 'Hay KID en español, pero la tabla de países de Spiko no marca España para este fondo: no se vende en España.', 'spiko-kid-uktbl-es', KID),
         'minimoCorto': '1 GBP', 'salidaCorta': 'Reembolso diario',
         'puntos': [{'texto': 'Inscrita en la CNMV (UE)', 'fuente': tr('cnmv-spiko-finance', CNMV_ESI)},
                    {'texto': 'KID en español', 'fuente': tr('spiko-kid-uktbl-es', KID)}]},
        {'escena': 'tesoro', 'op': {}, 'lugar': 'Reino Unido', 'pasos': ['Abres cuenta con KYC', 'Compras participaciones', 'Pides el reembolso'],
         'concepto': 'un fondo monetario genérico que compra letras del Tesoro británico',
         'foto': {'modelo': 'realvisxl', 'semilla': 1307, 'encuadre': '70% 50%',
                  'concepto': 'el Támesis y la City de Londres desde la orilla sur, imagen genérica del Reino Unido',
                  'prompt': 'the river Thames in London seen from an empty South Bank embankment, old stone buildings and towers of the City on the far bank, overcast morning, nobody around'}}),
    ]
