# Entrega 2026-12-01 · lanzamiento de Cartagena 16 (Hausera), orden de la dirección del 01/12/2026: «Añádela a RWAdar…
# sube la oferta con su notificación y todo». Alta de 1 plataforma (Hausera) y 1 oferta en camino (Cartagena 16: preventa
# el 16/12/2026), cada dato con la fuente primaria leída como visitante ese día (fuentes/lecturas-2026-12-01.json y sus
# copias, con los nombres de personas, DNI e IBAN retirados). Los textos siguen la «Ficha clara» revisada con Hausera el
# 29/11/2026 (documentación oficial de Hausera: documento de emisión firmado el 19/11/2026, acuerdo de reserva y dossier).
# Las 46 ofertas y las 83 plataformas publicadas no cambian y conservan su fecha.
#   python3 rwadar-app/data/verificaciones/2026-12-01-v2/altas.py
import json, os, re

AQUI = os.path.dirname(os.path.abspath(__file__))
FECHA, FES = '2026-12-01', '01/12/2026'
EDITORIAL = 'Referencia editorial gratuita. El proveedor comprueba admisión, condiciones y riesgos; RWAdar no recibe dinero de inversiones.'
L = json.load(open(os.path.join(AQUI, 'fuentes/lecturas-2026-12-01.json')))
U = {k: v['url'] for k, v in L.items()}

def fuente(fid, tipo, titulo):
    return {'id': fid, 'tipo': tipo, 'titulo': titulo, 'url': U[fid], 'primaria': True, 'consultadaEl': FECHA}
def campo(estado, detalle, *fids): return {'estado': estado, 'detalle': detalle, 'fuentes': list(fids)}
def alerta(codigo, detalle, *fids): return {'codigo': codigo, 'detalle': detalle, 'fuentes': list(fids)}

# ------------------------------------------------------------------ plataforma nueva
PLATAFORMAS = [
  {'slug': 'hausera', 'nombre': 'Hausera',
   'publica': {'categoria_slug': 'inmobiliario', 'region_slug': 'espana', 'actor': 'Emisor', 'acceso': 'Minorista', 'ticket': 'Bajo',
               'cadenas': 'Polygon', 'web': U['hausera-web'],
               'aval': 'HOLDTX SPAIN, S.L. opera hausera.io y dice no ser empresa de servicios de inversión. La CNMV recoge emisiones de sus sociedades de proyecto inscritas por Ursus-3 Capital A.V. como entidad de registro.',
               'nota': 'Promotora inmobiliaria de Cartagena que financia cada proyecto con obligaciones tokenizadas en Polygon, desde 100 €. Su próximo proyecto, Cartagena 16, abre la preventa el 16/12/2026.'},
   'fuentes': [fuente('hausera-web', 'empresa', 'Hausera · portada'),
               fuente('hausera-oportunidades', 'empresa', 'Hausera · Oportunidades'),
               fuente('hausera-terms', 'empresa', 'Hausera · Condiciones generales (HOLDTX SPAIN, S.L.)'),
               fuente('cnmv-ursus3', 'regulador', 'CNMV · Ursus-3 Capital A.V., emisiones inscritas como ERIR'),
               fuente('hausera-c16-emision', 'documento', 'Hausera · documento de emisión de Cartagena 16')],
   'comprobaciones': {'hausera-web': ['NUEVO PROYECTO: CARTAGENA 16', 'Preventa: 16/12/2026'],
                      'hausera-oportunidades': ['Cartagena 16', 'Importe a financiar: 7\\.924\\.000€', 'Inicio de preventa: 16/12/2026'],
                      'hausera-terms': ['HOLDTX SPAIN, S\\.L\\.', 'no actúa como empresa de servicios de inversión'],
                      'cnmv-ursus3': ['URSUS-3 CAPITAL, A\\.V\\., S\\.A\\.', 'HAUSERA PROPERTY MANAGER SPV 8, S\\.A\\.'],
                      'hausera-c16-emision': ['no es considerado un folleto informativo', 'Ursus-3 Capital AV, S\\.A \\(nº Registro 251\\)']},
   'radar': {
     'estadoOperativo': campo('observada', 'Su web publica sus operaciones inmobiliarias; la próxima, Cartagena 16, con preventa el 16/12/2026 y oferta pública el 23/12/2026.', 'hausera-oportunidades', 'hausera-web'),
     'licenciaRegistro': campo('sin_registro_declarado', 'HOLDTX SPAIN, S.L., que opera la web, dice no ser empresa de servicios de inversión. La CNMV recoge emisiones de sus sociedades de proyecto (SPV) inscritas por Ursus-3 Capital A.V. como entidad de registro.', 'hausera-terms', 'cnmv-ursus3'),
     'acceso': campo('confirmado_condicionado', 'Se invierte en hausera.io con la sociedad de cada proyecto. En Cartagena 16, la sociedad emisora solo admite a quien no es inversor profesional si considera que tiene experiencia y conocimientos suficientes.', 'hausera-terms', 'hausera-c16-emision'),
     'alertasCriticas': [alerta('sin_folleto', 'Sus emisiones van sin folleto: el documento de emisión no lo ha revisado la CNMV.', 'hausera-c16-emision'),
                         alerta('liquidez', 'Se cobra al vender cada proyecto y no hay un mercado secundario garantizado.', 'hausera-c16-emision')]}},
]

# ------------------------------------------------------------------ ofertas
def aviso(t, tono='warn'): return {'texto': t, 'tono': tono, 'esAntiguedad': False, 'verificadaEl': FECHA}
def ref(etiqueta, valor, fid, fechaDato, alcance): return {'etiqueta': etiqueta, 'valor': valor, 'fechaDato': fechaDato, 'fechaConsulta': FECHA, 'fuente': U[fid], 'alcance': alcance}
def tr(fid, titulo): return {'titulo': titulo, 'url': U[fid]}
def crit(cumple, motivo, fid, titulo): return {'cumple': cumple, 'motivo': motivo, 'fuente': tr(fid, titulo), 'consultadaEl': FECHA}
def lit(fid, titulo, literal):
    assert literal in open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read(), (fid, literal)
    return {'url': U[fid], 'titulo': titulo, 'literal': literal, 'consultadaEl': FECHA}
def disp(admitidos, excluidos, con, fuentes, nota, nota_en):
    return {'admitidos': admitidos, 'excluidos': excluidos, 'conRequisitos': con, 'fuentes': fuentes, 'nota': nota, 'notaEn': nota_en, 'verificadaEl': FECHA}

TIPO_VALOR = set()
EU = {'ES'}

def oferta(slug, plataforma, nombre_plat, titulo, categoria, pais, moneda, coleccion, disponible, resumen, url_fid, rent, metricas, avisos, fuentes_fids,
           descripcion, caracteristicas, referencias, disponibilidad, transparencia, editorial):
    return {'oferta': {'slug': slug, 'tipo': 'valor' if slug in TIPO_VALOR else 'rendimiento', 'titulo': titulo, 'plataformaSlug': plataforma, 'plataformaNombre': nombre_plat,
                       'categoria': categoria, 'pais': pais, 'resumen': resumen, 'url': U[url_fid], 'cta': 'Ver fuente', 'imagenAlt': titulo,
                       'verificadaEl': FECHA, 'vigenciaDias': 7, 'permanente': False, 'disponibleEs': disponible, 'eu': pais in EU,
                       'fueraLadrillo': categoria != 'Inmobiliario', 'puntuacion': None, 'rentabilidad': rent, 'precio': None,
                       'estadoRevision': 'actual' if coleccion == 'principales' else 'no_verificable',
                       'coleccion': coleccion, 'moneda': moneda, 'patrocinada': False, 'metricas': metricas,
                       'avisos': [aviso(EDITORIAL)] + [a if isinstance(a, dict) else aviso(a) for a in avisos], 'fuentesActuales': [U[f] for f in fuentes_fids]},
            'documentacion': {'revisadaEl': FECHA, 'descripcion': descripcion, 'fuentes': list(dict.fromkeys(U[f] for f in fuentes_fids)),
                              'caracteristicas': caracteristicas, 'referencias': referencias, 'disponibilidad': disponibilidad},
            'transparencia': {'verificadaEl': FECHA, 'anadidaEl': FECHA, **transparencia},
            'editorial': editorial}

OFERTAS = [
  oferta('hausera-cartagena-16', 'hausera', 'Hausera', 'Cartagena 16 · 40 apartamentos turísticos en Playa Honda',
    'Inmobiliario', 'ES', 'EUR', 'en_camino', None,
    'Obligaciones tokenizadas para financiar el proyecto: comprar el solar, construir 40 apartamentos turísticos con piscina en Playa Honda (Cartagena) y venderlos. Preventa el 16/12/2026, desde 100 €.',
    'hausera-oportunidades', None,
    [{'etiqueta': 'Preventa', 'valor': '16/12/2026, con acuerdo de reserva de suscripción; suscripción del 23/12/2026 al 30/09/2027'},
     {'etiqueta': 'Mínimo', 'valor': '100 € (79.240 valores de 100 €)'},
     {'etiqueta': 'Importe total', 'valor': '7.924.000 €; si el 30/12/2026 no se reúne el 70 % (5.546.800 €), se devuelve el dinero sin intereses'},
     {'etiqueta': 'Plazo estimado', 'valor': '20 meses (vencimiento previsto el 23/08/2028); sin fecha cierta: depende de la venta'},
     {'etiqueta': 'Tope para el inversor', 'valor': '22 % en total (13,20 % anual simple si se cumple el plazo), antes de impuestos; es un tope, no una promesa'},
     {'etiqueta': 'Qué compras', 'valor': 'Obligaciones, representadas como tokens en la red Polygon'}],
    ['Preventa el 16/12/2026: todavía no se puede invertir.',
     'Hausera (HOLDTX SPAIN, S.L.) dice no ser empresa de servicios de inversión; la inversión se firma con la sociedad del proyecto, Hausera Property Manager SPV 13, S.A.',
     'El documento de emisión no es un folleto y la CNMV no lo ha revisado.',
     'Si firmas el acuerdo de reserva, el emisor puede usar el dinero para avanzar el proyecto mientras se formaliza la emisión; solo se devuelve, sin intereses, si la emisión no sale adelante.',
     'El 22 % es un tope, no una promesa: si el edificio se vende peor, se cobra menos y se puede perder parte o todo lo invertido.',
     'No se cobra nada hasta la venta y solo se puede transmitir a compradores que Hausera autorice.'],
    ['hausera-oportunidades', 'hausera-c16-emision', 'hausera-c16-reserva', 'hausera-c16-dossier', 'hausera-terms', 'cnmv-ursus3'],
    'Hausera Property Manager SPV 13, S.A., sociedad creada para este proyecto, emite 79.240 obligaciones de 100 € (7.924.000 €), representadas como tokens en Polygon, para comprar un solar en Playa Honda (Cartagena), construir 40 apartamentos turísticos con piscina y venderlos. Con la venta se amortizan las obligaciones: los inversores cobran primero, hasta un tope del 22 % en total (13,20 % anual simple si se cumple el plazo de 20 meses); lo que pase de ahí es para Hausera. Si el 30/12/2026 no se reúne el 70 %, la emisión no se constituye y se devuelve el dinero. Preventa el 16/12/2026 con acuerdo de reserva; suscripción del 23/12/2026 al 30/09/2027; vencimiento previsto el 23/08/2028. Revisó el documento una empresa de asesoramiento financiero inscrita en la CNMV y registra los valores Ursus-3 Capital A.V.',
    [{'etiqueta': 'Proveedor', 'valor': 'Hausera'},
     {'etiqueta': 'Entidad que comercializa', 'valor': 'HOLDTX SPAIN, S.L. (opera hausera.io; no es empresa de servicios de inversión según sus condiciones)'},
     {'etiqueta': 'Emisor', 'valor': 'Hausera Property Manager SPV 13, S.A. (CIF A05820915)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Obligaciones con tecnología DLT, representadas como tokens en Polygon'},
     {'etiqueta': 'Moneda', 'valor': 'EUR'}],
    [ref('Mínimo de inversión', 'Desde 100 € · preventa el 16/12/2026', 'hausera-c16-emision', None, 'Documento de emisión, portada: 79.240 valores de 100 € de nominal; preventa en la lista de oportunidades de Hausera.'),
     ref('Acceso desde España', 'Emisión española en hausera.io; si no eres inversor profesional, el emisor comprueba que encaje contigo', 'hausera-c16-emision', None, 'Documento de emisión §5.7 y §5.8: inversores cualificados y particulares que el emisor considere idóneos; suscripción en www.hausera.io.'),
     ref('Salida', 'Cobras al venderse el edificio (previsto el 23/08/2028, sin fecha cierta); sin mercado secundario garantizado', 'hausera-c16-emision', None, 'Documento de emisión §2.3.5 (plazo y prórrogas), §6 (transmisión a compradores autorizados) y §8.6 (liquidez).'),
     ref('Estado de la oferta · 01/12/2026', 'Próxima oportunidad: preventa el 16/12/2026 y oferta pública el 23/12/2026', 'hausera-oportunidades', '2026-12-01', 'Lista de oportunidades de Hausera: Cartagena 16, «Próxima oportunidad».')],
    disp([], [], [{'paises': ['ES'], 'requisito': 'Si no eres inversor profesional, el emisor comprueba que tienes experiencia y conocimientos suficientes', 'requisitoEn': 'If you are not a professional investor, the issuer checks that you have enough experience and knowledge'}],
         [lit('hausera-c16-emision', 'Hausera · documento de emisión de Cartagena 16, §5.7', 'determinar que el inversor tiene la suficiente experiencia y conocimientos financieros como para'),
          lit('hausera-c16-emision', 'Hausera · documento de emisión de Cartagena 16', 'Es responsabilidad de los inversores potenciales fuera de la jurisdicción española')],
         'Emisión española que se contrata en hausera.io. Si no eres inversor profesional, el emisor comprueba que la inversión encaja con tu experiencia. Fuera de España, cada inversor debe comprobar su normativa: el resto, sin confirmar.',
         'Spanish issue subscribed on hausera.io. If you are not a professional investor, the issuer checks that it fits your experience. Outside Spain, each investor must check local rules: the rest, unconfirmed.'),
    {'supervisada': crit(False, 'Hausera (HOLDTX SPAIN, S.L.) dice no ser empresa de servicios de inversión; la emisión la inscribe Ursus-3 Capital A.V. como entidad de registro, y la CNMV no revisa el documento.', 'hausera-terms', 'Hausera · Condiciones generales'),
     'documentoEspana': crit(False, 'Hay documento de emisión público, pero no es un folleto ni un KID: la emisión está exenta de folleto y la CNMV no lo ha revisado.', 'hausera-c16-emision', 'Hausera · documento de emisión de Cartagena 16'),
     'minimoCorto': 'Desde 100 € · preventa el 16/12', 'salidaCorta': 'Al vender el edificio, sin fecha fija',
     'puntos': [{'texto': 'Los inversores cobran antes que Hausera', 'fuente': tr('hausera-c16-emision', 'Hausera · documento de emisión §3.4')}]},
    {'escena': 'edificio', 'op': {'pisos': 10, 'mat': 'blanco', 'semilla': 1601}, 'lugar': 'Playa Honda · Cartagena', 'pasos': ['Reservas en la preventa', 'Se construye y se vende', 'Cobras al vender el edificio'], 'concepto': 'un edificio de apartamentos turísticos junto al mar',
     'foto': {'semilla': 1601, 'encuadre': '70% 55%', 'concepto': 'un edificio blanco de apartamentos con piscina cerca del mar en la costa de Murcia, imagen genérica; no el del proyecto, que hoy es un solar', 'prompt': 'modern white ten-storey apartment building with stepped terraces and a swimming pool in front, pine trees and palm trees, near the Mediterranean coast in the Region of Murcia, Spain, ordinary daylight, no signs, no people'}}),
]

if __name__ == '__main__':
    plano = lambda t: re.sub(r'\s+', ' ', t)
    fallos = []
    for p in PLATAFORMAS:
        for fid, pats in p['comprobaciones'].items():
            texto = plano(open(os.path.join(AQUI, L[fid]['archivo']), encoding='utf-8').read())
            for pat in pats:
                if not re.search(pat, texto, re.I): fallos.append(f"{p['slug']}/{fid}: /{pat}/")
    if fallos: raise SystemExit('No aparecen en la copia de hoy:\n' + '\n'.join(fallos))
    for o in OFERTAS:
        for r in o['documentacion']['referencias']:
            assert r['fuente'] in o['documentacion']['fuentes'], (o['oferta']['slug'], r['etiqueta'])
            if r['etiqueta'] in ('Mínimo de inversión', 'Acceso desde España', 'Salida', 'Reembolso'):
                assert len(r['valor']) <= 120, (o['oferta']['slug'], r['etiqueta'], len(r['valor']))
        assert len(o['transparencia']['minimoCorto']) <= 40, o['oferta']['slug']
        assert all(len(x) <= 32 for x in o['editorial']['pasos']), (o['oferta']['slug'], [len(x) for x in o['editorial']['pasos']])
    json.dump({'fecha': FECHA, 'regiones': [], 'plataformas': PLATAFORMAS, 'ofertas': OFERTAS}, open(os.path.join(AQUI, 'altas.json'), 'w'), ensure_ascii=False, indent=1)
    print(len(PLATAFORMAS), 'plataformas ·', len(OFERTAS), 'ofertas')
