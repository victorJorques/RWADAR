# Ciclo del catálogo del 02/12/2026 · grupo «japon»: Daiwa (MUFG Kioicho), Nomura (Landport), ALTERNA (bono de Mitsui)
# y el alta de Touchstone D-Square Shin Sapporo (O20) con su intermediario principal, Tokai Tokyo Securities.
# Lecturas: fuentes/lecturas-japon.json (Chromium sin sesión y pdftotext; los PDF de EDINET se leyeron tras instalar
# poppler-data, las tablas de caracteres japoneses que pdftotext necesita; el registro de la FSA, con una copia de leer.mjs
# que solo amplía el búfer, porque su texto pasa de 1 MB). Nombres de personas retirados de las copias de EDINET y la FSA.
#   python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/japon.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

# ------------------------------------------------------------------ lo que dicen hoy las fuentes
# Daiwa · MUFG Realty Token Tokyo Garden Terrace Kioicho: sin cambios (en línea hasta el 03/12 12:00 JST; general hasta el 08/12).
dice('daiwa-st-kioicho', '発行口数 341,000口', '発行価格 1口当たり10万円', '申込単位 1口以上1口単位', '申込期間 2026年12月1日（火）から2026年12月8日（火）まで',
     'オンライン申込期間は、2026年12月1日6:00～2026年12月3日12:00の予定です。', '1,050億円（2026年9月30日時点）', '第1期（2027年7月期）1.5％（年率）',
     '第2期（2028年1月期）3.4％（年率）', '運用期間 約5年2か月（原則）', '払込期日 2026年12月9日（水）', '受渡期日 2026年12月10日（木）', '持分割合約18.6%')
# Nomura · Landport: sigue «en camino», solicitudes del 07/12 al 18/12/2026.
dice('nomura-sto-st12', '申込期間 2026年12月7日（月）～12月18日（金）', '払込期日 2026年12月22日（火）', '受渡期日 2026年12月23日（水）', '発行口数 29,081口',
     '発行価格 100万円/口', '総資産LTV （注2） 59.1%', '鑑定評価額の合計額 707億円', '第1期（2027年6月期）：4.0%', '第2期（2027年12月期）：4.0%',
     '運用期間 約7年（予定償還期：2033年12月期）', '野村證券以外の口座への移管はできず、また野村證券以外を通じた売買もできません。')
dice('nomura-sto-lista', '不動産ST', '販売中商品', '野村證券株式会社 金融商品取引業者 関東財務局長（金商）第142号')
# ALTERNA · bono de Mitsui: la lista app.alterna-z.com/offerings (y la ficha del bono en app.) dan 403 hoy; la web oficial
# alterna-z.com (misma sociedad, n.º 3277) lo muestra «仮申込受付中» y su campaña da el plazo: hasta el 05/01/2027 15:00 JST.
dice('alterna-portada', '現在募集中の案件 三井物産株式会社 第1回個人向け無担保セキュリティトークン社債', '利率 1.80~2.40 %', '仮申込受付中',
     '※利率は税引き前の利率（年率換算）であり、仮条件です。利率及び格付は2027年1月5日に決定及び取得予定です。',
     '18歳未満の方、日本非居住者のお客様は口座開設できません', '金融商品取引業者：関東財務局長（金商）第3277号')
dice('alterna-bono-mitsui-campana', '仮申込期間：2026年11月20日（金）07:00 〜2027年1月5日（火）15:00', '購入申込期間：当選結果発表後 〜 2027年1月8日（金）8:59',
     '発行体：三井物産株式会社', '発行総額：2,000,000,000円（200,000口）程度を想定', '投資金額/申込単位：10万円～（10万円単位）', '期間：1年',
     '利率：年1.80〜2.40%（税引前・仮条件）', '格付：AA（R&I）', 'ブロックチェーン基盤：ibet for Fin', '本商品の購入には、オルタナで口座開設の上、仮申込が必要です。',
     '当選（または補欠当選）となった場合に、購入申込期間に購入申込を行う必要がございます。')
dice('alterna-bono-mitsui-campana-2', '仮申込期間：2026年11月20日（金）07:00〜2027年1月5日（火）15:00')
# Touchstone D-Square Shin Sapporo: registro oficial (有価証券届出書) del 20/11/2026 en EDINET y su rectificación del 26/11/2026.
REG, RECT = 'edinet-dsquare-shinsapporo-registro', 'edinet-dsquare-shinsapporo-rectificacion'
dice(REG, '【提出日】 2026年11月20日', 'タッチストーン・デジタル証券', 'Ｄ−スクエア新さっぽろ（デジタル名義書換方式）', '２【発行数】 31,010口', '４【発行価格】 100,000円',
     '発行価額（発行者が引受人より受け取る1口当たりの払込金額）は、96,000円です。', '８【申込単位】 10口以上10口単位',
     '2026年12月14日（月）から2026年12月23日（水）', '（１）払込期日 2026年12月24日（木）', '払込期日の翌 営業日（2026年12月25日（金））',
     '本受益権は、2027年8月31日に終了する信託計算期間の 終了後最初に到来する決算発表日の翌営業日より売却が可能となります',
     '東海東京証券株式会社 愛知県名古屋市中村区名駅四丁目7番1号 31,010口', '上記引受人は、十六ＴＴ証券株式会社（住所：岐阜県岐阜市神田町七丁目12番地）に本受益権の販売の一部を委託します。',
     '（４）本邦以外の地域での発行 該当事項はありません。', '株式会社BOOSTRY', '「ibet for Fin」', 'GoQuorum',
     '株式会社ＳＭＢＣ信託銀行', 'タッチストーン・キャピタル・マネージメント株式会社', '運用期間は約5年2か月',
     '2年間（2034年2月28日まで）を限度として運用期間の延長を決定する', '物件名称 D-スクエア新さっぽろ', '北海道札幌市厚別区厚別中央一条',
     '鑑定評価額 7,060,000千円', '価格時点 2026年8月31日', '建築時期 2022年5月', '延床面積（登記簿） 9,768.22㎡', '用途 診療所・店舗・事務所・機械室',
     '１．クリニック・調剤薬局店舗（6テナント、賃貸面積の約33％（注1））', 'それぞれ 徒歩約5分の位置に立地', '借入先（レンダー） 株式会社北洋銀行',
     '借入金額 4,000百万円（タームローン）', '351百万円（消費税ローン）', '2027年8月末日を初回とする毎年8月及び2月の各末日',
     '本募集が中止される可能 性があります。', '書面により札幌市の承諾を受ける必要があります。')
dice(RECT, '【提出日】 2026年11月26日', '有価証券届出書の訂正届出書', '「第三部 受託者、委託者及び関係法人の情報 第１ 受託者の状況」の 記載の一部を訂正及び更新するため')
dice('tokai-tokyo-sto', '当社が取扱う不動産ST一覧', '不動産STは当社店舗にてご購入いただけます。', '商号等：東海東京証券株式会社 金融商品取引業者 東海財務局長（金商）第140号',
     '一般社団法人日本STO協会', 'ケネディクス・リアルティ・トークン Ｗ ＯＳＡＫＡ（デジタル名義書換方式）')
dice('tokai-tokyo-fsa-registro', '金融商品取引業者登録一覧', '令和8年10月31日 現在', '東海財務局長（金商）第140号 平成22年4月1日 東海東京証券株式会社 5180001088789',
     '東海財務局長（金商）第188号 平成31年3月27日 十六ＴＴ証券株式会社')

# ------------------------------------------------------------------ ofertas publicadas releídas hoy
AL_CAMP, AL_WEB = U['alterna-bono-mitsui-campana'], U['alterna-portada']
ACTUALIZACIONES = [
  actualizar('mufg-realty-token-kioicho', [], None,
             'Sigue abierta: en línea hasta el 03/12 a las 12:00 de Japón (4:00 en España) y por el canal general hasta el 08/12/2026; cifras iguales.'),
  actualizar('nomura-landport-tokai-obu-yokohama-sugita', [
      ('Estado de la oferta · 01/12/2026', 'Estado de la oferta · 02/12/2026'), ('"fechaDato": "2026-12-01"', '"fechaDato": "2026-12-02"')],
    None, 'Sigue en camino: solicitudes del 07/12 al 18/12/2026; cifras iguales.'),
  actualizar('alterna-bono-digital-mitsui', [
      # La lista de ofertas de la app da 403 hoy: la ficha pasa a la web oficial alterna-z.com (misma sociedad).
      ('https://app.alterna-z.com/offerings', AL_CAMP),
      ('ALTERNA · Lista de ofertas', 'ALTERNA · Campaña del bono de Mitsui'),
      ('Mitsui: su primer bono digital para particulares en Japón, en pre-solicitud',
       'Mitsui: su primer bono digital para particulares en Japón, en pre-solicitud hasta el 5 de enero'),
      ('Está en pre-solicitud en ALTERNA; el tipo se fija el 05/01/2027.',
       'Está en pre-solicitud en ALTERNA hasta el 05/01/2027, desde 100.000 yenes y solo para residentes en Japón; el tipo se fija ese día.'),
      ('Pre-solicitud abierta (quedaban 40 días el 26/11/2026)', 'Pre-solicitud abierta hasta el 05/01/2027 a las 15:00 de Japón (7:00 en España)'),
      ('Es una pre-solicitud: el tipo y la calificación se confirman el 05/01/2027.',
       'Es una pre-solicitud: el tipo y la calificación se confirman el 05/01/2027; después ALTERNA anuncia a quién le corresponde comprar, que lo confirma hasta el 08/01/2027.'),
      ('Producto japonés en yenes y en japonés; no publica si admite inversores de fuera de Japón.',
       'Producto japonés en yenes y en japonés; solo pueden abrir cuenta en ALTERNA los residentes en Japón mayores de 18 años, así que desde España no se puede.'),
      ('El 26/11/2026 estaba en pre-solicitud.',
       'La pre-solicitud está abierta del 20/11/2026 al 05/01/2027 (15:00, hora de Japón), desde 100.000 yenes y en múltiplos de 100.000; después ALTERNA anuncia a quién le corresponde comprar, que lo confirma hasta el 08/01/2027. Importe previsto: unos 2.000 millones de yenes, registrados en la red ibet for Fin. Solo pueden abrir cuenta los residentes en Japón mayores de 18 años.')],
    {'fuentesActuales': [AL_CAMP, AL_WEB],
     'metricas': [{'etiqueta': 'Tipo provisional', 'valor': '1,80 % a 2,40 % anual antes de impuestos (se fija el 05/01/2027)'},
                  {'etiqueta': 'Plazo', 'valor': '1 año'},
                  {'etiqueta': 'Calificación', 'valor': 'AA (R&I)'},
                  {'etiqueta': 'Estado', 'valor': 'Pre-solicitud abierta hasta el 05/01/2027 a las 15:00 de Japón (7:00 en España)'},
                  {'etiqueta': 'Mínimo', 'valor': '100.000 JPY (en múltiplos de 100.000)'},
                  {'etiqueta': 'Importe previsto', 'valor': 'Unos 2.000 millones de yenes (se fija el 05/01/2027)'},
                  {'etiqueta': 'Emisor', 'valor': 'Mitsui & Co., Ltd.'},
                  {'etiqueta': 'Instrumento', 'valor': 'Bono sin garantía en forma de security token, con transmisión restringida'}]},
    'Sigue en pre-solicitud abierta a cualquier cliente de ALTERNA (residentes en Japón) hasta el 05/01/2027 15:00 JST; la lista de la app da 403 y la ficha pasa a la web oficial alterna-z.com. Nuevo: mínimo 100.000 JPY, importe previsto y acceso (no disponible desde España).',
    doc_campos={
      'fuentes': [AL_CAMP, AL_WEB],
      'referencias': [
        ref('Mínimo de inversión', 'Desde 100.000 JPY (en múltiplos de 100.000)', 'alterna-bono-mitsui-campana', None,
            'Campaña del bono en la web de ALTERNA, resumen del producto (投資金額/申込単位：10万円～（10万円単位）).'),
        ref('Acceso desde España', 'No disponible desde España: solo pueden abrir cuenta en ALTERNA los residentes en Japón mayores de 18 años', 'alterna-portada', None,
            'Preguntas frecuentes de la web de ALTERNA (日本非居住者のお客様は口座開設できません).'),
        ref('Salida', 'Al vencimiento (1 año); transmisión restringida', 'alterna-bono-mitsui-campana', None,
            'Campaña del bono: plazo de 1 año y bono con restricciones de transmisión (譲渡制限付).'),
        ref('Estado de la oferta · 02/12/2026', 'Pre-solicitud abierta hasta el 05/01/2027 (15:00, hora de Japón)', 'alterna-bono-mitsui-campana', '2026-12-02',
            'Campaña del bono (仮申込期間) y portada de ALTERNA, que lo muestra «仮申込受付中».')],
      'disponibilidad': disp([], ['*'], [{'paises': ['JP'], 'requisito': 'Residir en Japón, tener 18 años o más y abrir cuenta en ALTERNA',
                                          'requisitoEn': 'Live in Japan, be 18 or older and open an ALTERNA account'}],
                             [lit('alterna-portada', 'ALTERNA · preguntas frecuentes', '18歳未満の方、日本非居住者のお客様は口座開設できません'),
                              lit('alterna-bono-mitsui-campana', 'ALTERNA · campaña del bono de Mitsui', '仮申込期間：2026年11月20日（金）07:00 〜2027年1月5日（火）15:00')],
                             'Bono de Mitsui & Co. para particulares en una plataforma japonesa, solo en japonés y en yenes. ALTERNA solo abre cuenta a residentes en Japón mayores de 18 años: desde España y el resto de países, no se puede.',
                             'Mitsui & Co. bond for individual investors on a Japanese platform, Japanese-only and in yen. ALTERNA only opens accounts for residents of Japan aged 18 or over: it is not available from Spain or any other country.')},
    trans_campos={'minimoCorto': '100.000 JPY'}),
]

# ------------------------------------------------------------------ alta: Touchstone D-Square Shin Sapporo (en camino)
T_REG, T_RECT, T_TT = 'EDINET · registro de la oferta (有価証券届出書, 20/11/2026)', 'EDINET · rectificación del registro (26/11/2026)', 'Tokai Tokyo Securities · valores inmobiliarios tokenizados'
OFERTAS = [
  oferta('touchstone-d-square-shin-sapporo', 'tokai-tokyo-securities', 'Tokai Tokyo Securities',
    'Touchstone D-Square Shin Sapporo: clínicas, tiendas y oficinas en Sapporo, solicitudes del 14 al 23 de diciembre',
    'Inmobiliario', 'JP', 'JPY', 'en_camino', None, None,
    'Valores tokenizados sobre D-Square Shin Sapporo, un edificio de 2022 con clínicas, farmacias, tiendas y oficinas a unos 5 minutos a pie de las estaciones de Shin-Sapporo. Se solicitan del 14/12 al 23/12/2026 en Tokai Tokyo Securities y Juroku TT Securities, desde 1.000.000 de yenes, para unos 5 años y 2 meses.',
    REG, None,
    [{'etiqueta': 'Solicitudes', 'valor': 'Del 14/12 al 23/12/2026; pago el 24/12 y anotación el 25/12'},
     {'etiqueta': 'Mínimo', 'valor': '1.000.000 JPY (10 unidades de 100.000 JPY)'},
     {'etiqueta': 'Unidades', 'valor': '31.010 de 100.000 JPY'},
     {'etiqueta': 'Plazo', 'valor': 'Unos 5 años y 2 meses (hasta febrero de 2032); puede venderse antes o alargarse hasta el 28/02/2034'},
     {'etiqueta': 'Inmueble', 'valor': 'Tasado en 7.060 millones de yenes (31/08/2026); 9.768 m² construidos en 2022'},
     {'etiqueta': 'Deuda', 'valor': 'Préstamo de 4.000 millones de yenes del Hokuyo Bank, más otro de 351 millones para el impuesto sobre el consumo'},
     {'etiqueta': 'Fiduciario', 'valor': 'SMBC Trust Bank'}],
    ['Solicitudes del 14/12 al 23/12/2026: todavía no se pueden pedir.',
     'Se pide en las oficinas de Tokai Tokyo Securities o Juroku TT Securities en Japón, con cuenta en ellas; el folleto está en japonés.',
     'Al principio no se puede vender: la reventa empieza después de las primeras cuentas, que cierran el 31/08/2027, y solo con esos intermediarios.',
     'El registro no da un reparto previsto; los repartos son semestrales, no están garantizados y pueden incluir devolución de capital.',
     'La oferta puede cancelarse si el Ayuntamiento de Sapporo no autoriza la venta del inmueble al fideicomiso.',
     'Producto japonés. ' + FUERA_UE],
    [REG, RECT, 'tokai-tokyo-sto'],
    'Touchstone Digital Securities sobre D-Square Shin Sapporo (Sapporo, Hokkaido), un edificio de 2022 de seis plantas y 9.768 m² con clínicas, farmacias, tiendas, oficinas y una central de energía, a unos 5 minutos a pie de las estaciones de Shin-Sapporo (tren JR y metro); estaba tasado en 7.060 millones de yenes el 31/08/2026. Son derechos de beneficiario de un fideicomiso (fiduciario: SMBC Trust Bank; gestora: Touchstone Capital Management) registrados en la red ibet for Fin de BOOSTRY. Tokai Tokyo Securities suscribe las 31.010 unidades y las vende a 100.000 yenes cada una, con una parte por medio de Juroku TT Securities: solicitudes del 14/12 al 23/12/2026, desde 10 unidades, pago el 24/12 y anotación el 25/12. Plazo de unos 5 años y 2 meses, hasta febrero de 2032, con venta anticipada o prórroga hasta el 28/02/2034 posibles; la reventa empieza tras las primeras cuentas, que cierran el 31/08/2027. Tiene un préstamo de 4.000 millones de yenes.',
    [{'etiqueta': 'Proveedor', 'valor': 'Tokai Tokyo Securities (suscribe toda la emisión y la coloca; Juroku TT Securities vende una parte por su encargo)'},
     {'etiqueta': 'Emisor', 'valor': 'Fideicomiso con SMBC Trust Bank como fiduciario y 合同会社shinsapporo001 como fideicomitente'},
     {'etiqueta': 'Gestora', 'valor': 'Touchstone Capital Management'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Derechos de beneficiario de un fideicomiso inmobiliario, en forma de security token (red ibet for Fin)'},
     {'etiqueta': 'Moneda', 'valor': 'JPY'}],
    [ref('Mínimo de inversión', 'Desde 1.000.000 JPY (10 unidades de 100.000 JPY, en múltiplos de 10)', REG, '2026-11-20',
         'Registro oficial en EDINET: 発行価格 100,000円 y 申込単位 10口以上10口単位.'),
     ref('Acceso desde España', 'No disponible desde España: oferta pública solo en Japón, en las oficinas de Tokai Tokyo Securities y Juroku TT Securities', REG, '2026-11-20',
         'Registro oficial en EDINET: 本邦以外の地域での発行 (fuera de Japón), «該当事項はありません»; lugar de solicitud (申込取扱場所).'),
     ref('Salida', 'Al venderse el inmueble (unos 5 años y 2 meses); antes, reventa solo desde después de las cuentas de agosto de 2027 y con el intermediario', REG, '2026-11-20',
         'Registro oficial en EDINET: plazo, venta anticipada o prórroga y fecha desde la que se puede vender (取引開始日).'),
     ref('Estado de la oferta · 02/12/2026', 'Solicitudes del 14/12 al 23/12/2026', REG, '2026-11-20', 'Registro oficial en EDINET (申込期間).'),
     ref('Rectificación del registro', 'Solo actualiza los datos del fiduciario (SMBC Trust Bank); no cambia las condiciones de la oferta', RECT, '2026-11-26',
         'Rectificación (訂正届出書) en EDINET, con su motivo.')],
    disp([], ['*'], [{'paises': ['JP'], 'requisito': 'Tener cuenta en Tokai Tokyo Securities o Juroku TT Securities y pedirla en sus oficinas',
                      'requisitoEn': 'Hold an account with Tokai Tokyo Securities or Juroku TT Securities and apply at their offices'}],
         [lit(REG, 'EDINET · registro de la oferta · emisión fuera de Japón', '（４）本邦以外の地域での発行 該当事項はありません。'),
          lit(REG, 'EDINET · registro de la oferta · lugar de solicitud', '引受人及び十六ＴＴ証券株式会社の本店並びに全国各支店 及び営業所で申込みの取扱いを行います。'),
          lit('tokai-tokyo-sto', T_TT, '不動産STは当社店舗にてご購入いただけます。')],
         'Oferta pública japonesa con registro oficial en Japón y sin emisión fuera de Japón; se pide en las oficinas de Tokai Tokyo Securities y Juroku TT Securities, con cuenta en ellas, todo en japonés. Desde España y el resto de países, no se puede.',
         'Japanese public offering registered in Japan, with no issuance outside Japan; applications go through the offices of Tokai Tokyo Securities and Juroku TT Securities, with an account there, all in Japanese. It is not available from Spain or any other country.'),
    {'supervisada': crit(False, 'La coloca una casa de valores japonesa con registro oficial en Japón; no la supervisa un supervisor de la UE ni está inscrita en la CNMV.', REG, T_REG),
     'documentoEspana': crit(False, 'El registro oficial está en japonés; no hay folleto ni KID europeos.', REG, T_REG),
     'minimoCorto': '1.000.000 JPY', 'salidaCorta': 'Al venderse el inmueble',
     'puntos': [{'texto': 'Folleto registrado en Japón (EDINET)', 'fuente': tr(REG, T_REG)}]},
    {'escena': 'edificio', 'op': {'pisos': 6, 'mat': 'blanco', 'semilla': 1759}, 'lugar': 'Sapporo · Japón',
     'pasos': ['Lo pides en Tokai Tokyo', 'Reparto semestral, si lo hay', 'Se vende el edificio al final'], 'concepto': 'un edificio de clínicas y oficinas en Sapporo',
     'foto': {'modelo': 'realvisxl', 'semilla': 1759, 'encuadre': '70% 55%',
              'concepto': 'una calle nevada de Sapporo con edificios modernos de pocas plantas, imagen genérica; no el edificio del producto',
              'prompt': 'snowy street in Sapporo in winter with modern low-rise office buildings and an elevated railway in the distance, fresh snow on the pavements, soft morning light, no signs, no logos, no people'}}),
]

# ------------------------------------------------------------------ alta del radar: Tokai Tokyo Securities
PLATAFORMAS = [
  {'slug': 'tokai-tokyo-securities', 'nombre': 'Tokai Tokyo Securities',
   'publica': {'categoria_slug': 'inmobiliario', 'region_slug': 'asia-pacifico', 'actor': 'Marketplace', 'acceso': 'Minorista', 'ticket': 'Medio',
               'cadenas': 'ibet for Fin', 'web': U['tokai-tokyo-sto'],
               'aval': 'Casa de valores japonesa (Tokai Tokyo Securities), inscrita en el registro de la FSA de Japón con el n.º 140 de la Oficina de Finanzas de Tokai desde el 01/04/2010.',
               'nota': 'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens); ha colocado nueve y el próximo, sobre el edificio D-Square Shin Sapporo, se pide del 14 al 23 de diciembre desde 1.000.000 de yenes.'},
   'fuentes': [fuente('tokai-tokyo-sto', 'empresa', T_TT),
               fuente('tokai-tokyo-fsa-registro', 'regulador', 'FSA de Japón · Registro de intermediarios financieros (金融商品取引業者登録一覧, 31/10/2026)'),
               fuente(REG, 'documento_legal', T_REG)],
   'comprobaciones': {'tokai-tokyo-sto': ['当社が取扱う不動産ST一覧', '不動産STは当社店舗にてご購入いただけます', '東海財務局長（金商）第140号', '日本STO協会',
                                          '大和ハウスＬｏｇｉトークン'],
                      'tokai-tokyo-fsa-registro': ['金融商品取引業者登録一覧', '令和8年10月31日 現在', '東海財務局長（金商）第140号 平成22年4月1日 東海東京証券株式会社'],
                      REG: ['東海東京証券株式会社 愛知県名古屋市中村区名駅四丁目7番1号 31,010口', '2026年12月14日（月）から2026年12月23日（水）',
                            '本邦以外の地域での発行 該当事項はありません', 'ibet for Fin']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web lista nueve valores inmobiliarios tokenizados que ha colocado (todos con la venta cerrada) y, según el registro oficial del 20/11/2026, suscribe y coloca el próximo, D-Square Shin Sapporo, con solicitudes del 14/12 al 23/12/2026.',
                              'tokai-tokyo-sto', REG),
     'licenciaRegistro': campo('confirmada_regulador', 'El registro de la FSA de Japón (al 31/10/2026) inscribe a Tokai Tokyo Securities como intermediario financiero con el n.º 140 de la Oficina de Finanzas de Tokai, desde el 01/04/2010.',
                               'tokai-tokyo-fsa-registro', 'tokai-tokyo-sto'),
     'acceso': campo('confirmado_condicionado', 'Los vende en sus oficinas a clientes con cuenta, todo en japonés; el registro de D-Square Shin Sapporo dice que no hay emisión fuera de Japón.',
                     'tokai-tokyo-sto', REG),
     'alertasCriticas': [alerta('fuera_ue', 'Casa de valores japonesa. ' + FUERA_UE, 'tokai-tokyo-sto')]}},
]

TEXTOS_EN = {
  'Casa de valores japonesa (Tokai Tokyo Securities), inscrita en el registro de la FSA de Japón con el n.º 140 de la Oficina de Finanzas de Tokai desde el 01/04/2010.':
    'Japanese securities firm (Tokai Tokyo Securities), listed in the register of Japan\'s FSA under no. 140 of the Tokai Local Finance Bureau since 01/04/2010.',
  'Casa de valores de Nagoya que vende en sus oficinas valores inmobiliarios tokenizados (security tokens); ha colocado nueve y el próximo, sobre el edificio D-Square Shin Sapporo, se pide del 14 al 23 de diciembre desde 1.000.000 de yenes.':
    'Nagoya securities firm that sells tokenised real estate securities (security tokens) at its offices; it has placed nine, and applications for the next one, on the D-Square Shin Sapporo building, run from 14 to 23 December from 1,000,000 yen.',
  'Su web lista nueve valores inmobiliarios tokenizados que ha colocado (todos con la venta cerrada) y, según el registro oficial del 20/11/2026, suscribe y coloca el próximo, D-Square Shin Sapporo, con solicitudes del 14/12 al 23/12/2026.':
    'Its website lists nine tokenised real estate securities it has placed (all with sales closed) and, according to the official filing of 20/11/2026, it underwrites and places the next one, D-Square Shin Sapporo, with applications from 14/12 to 23/12/2026.',
  'El registro de la FSA de Japón (al 31/10/2026) inscribe a Tokai Tokyo Securities como intermediario financiero con el n.º 140 de la Oficina de Finanzas de Tokai, desde el 01/04/2010.':
    'The register of Japan\'s FSA (as of 31/10/2026) lists Tokai Tokyo Securities as a financial instruments business operator under no. 140 of the Tokai Local Finance Bureau, since 01/04/2010.',
  'Los vende en sus oficinas a clientes con cuenta, todo en japonés; el registro de D-Square Shin Sapporo dice que no hay emisión fuera de Japón.':
    'It sells them at its offices to account holders, all in Japanese; the D-Square Shin Sapporo filing says there is no issuance outside Japan.',
}  # La alerta «Casa de valores japonesa. …» ya tiene su traducción en textos-en.json (la usa Nomura).

CAMBIOS_RADAR = {}

DESCARTES = {
  'Juroku TT Securities (radar)': 'Solo vende una parte de D-Square Shin Sapporo por encargo de Tokai Tokyo (registro en EDINET); no tiene web de valores tokenizados propia comprobada hoy: figura en la oferta, no como plataforma.',
  'japan-st.jp (D-Square Shin Sapporo)': 'Índice sectorial secundario (https://japan-st.jp/issues/2026-12-tcm-121-d-square-shin-sapporo/), leído hoy: coincide con el registro (31.010 unidades, 14-23/12, pago 24/12) y dice que el registro no da reparto previsto. No se cita en la ficha: la fuente es EDINET.',
  'ALTERNA · residencias «都内・駅近＆築浅レジ4棟»': 'Su pre-solicitud terminó el 01/12/2026 a las 13:00 y la compra queda para los seleccionados hasta el 09/12 (https://alterna-z.com/news/campaign-db1f1fc90ukjfiu5tpeg): no se da de alta.',
  'app.alterna-z.com/offerings': 'La lista de ofertas y la ficha del bono en la app de ALTERNA dan 403 hoy (no se elude); el bono de Mitsui se comprueba en la web oficial alterna-z.com, de la misma sociedad.',
}

if __name__ == '__main__': comprobar_grupo(globals())
