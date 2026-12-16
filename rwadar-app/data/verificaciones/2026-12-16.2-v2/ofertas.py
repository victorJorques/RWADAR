# Entrega 2026-12-16.2 · la oferta nueva del paquete V4: el fondo monetario en dólares de Franklin Templeton (clase A de acumulación,
# SGXZ71843866, Singapur) a través de Tokinvest, en Emiratos. Es un canal abierto desde julio de 2026, no un lanzamiento del 16/12.
# No es ninguna de las otras fichas de Franklin (fondo en euros; grBENJI en Hong Kong): otro ISIN y otro canal.
# Las páginas de Tokinvest dan plazos de pago distintos (T+2 o más, unos 7 días hábiles, T+9): se dice, sin elegir uno.
# La rentabilidad de junio que enseña el portal no se publica. Escribe ofertas-nuevas.json (lo lee montar-altas.py).
#   python3 rwadar-app/data/verificaciones/2026-12-16.2-v2/ofertas.py
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from comun import FECHA, FES, dice, ref, lit, crit, tr, disp, oferta, comprobar_grupo  # noqa: E402

P, C, G = 'tk-franklin', 'tk-franklin-caso', 'franklin-sg-c'
F_ABIERTO = 'The fund went live on Tokinvest in July 2026 and is open for subscriptions on any dealing day.'
F_MIN = 'The minimum investment through Tokinvest is USD 100,000, and we charge a 0.10% subscription fee.'
F_ESPEJO = 'Investors on Tokinvest do not hold sgBenji tokens directly or appear on the fund’s on-chain register.'
F_MUEVE = 'These tokens move only between onboarded Tokinvest investors and are redeemed at NAV.'
F_EAU = 'Franklin Templeton’s tokenised US dollar money market fund is now available to investors in the UAE through our VARA-licensed platform'
F_TOPE = 'If redemptions in a share class pass 10% on one dealing day, the fund can defer the excess to the next dealing day.'
F_US = 'Not available to U.S. persons'
P_SEC, P_MIN, P_CAMBIO = 'Secondary market coming soon', 'Minimum investment from AED 367,250', 'the cost of this conversion is borne by Tokinvest and is not charged to you'
P_7 = 'Redemption proceeds are typically received within ~7 business days of the fund accepting your instruction.'
P_RIESGO = 'this is not a bank deposit, is not insured or guaranteed'
dice(C, F_ABIERTO, F_MIN, F_ESPEJO, F_MUEVE, F_EAU, F_TOPE, F_US, 'settlement T+2 or longer', '0.20% a year, capped', 'Platform positions are held by Hex Trust.')
dice(P, P_SEC, P_MIN, P_CAMBIO, P_7, P_RIESGO, 'T+9 — Credited', 'SGXZ71843866', 'DB International Trust (Singapore) Limited', 'Submit before the 3:00 pm GST cut-off')
dice(G, 'SGXZ71843866', '18/09/2025')
res = ('Fondo monetario en dólares de Franklin Templeton registrado en Singapur, a través de Tokinvest y para inversores elegibles de Emiratos. Desde 100.000 USD, con una comisión de suscripción '
       'del 0,10 %. Compras tokens de Tokinvest respaldados por participaciones del fondo, no las participaciones.')
DESC = ('El Franklin OnChain U.S. Dollar Short-Term Money Market Fund es un fondo monetario de Singapur que gestiona Franklin Templeton: pone el dinero en instrumentos en dólares a corto plazo y acumula lo que gana '
        'en el valor de cada participación, sin reparto. Tokinvest lo distribuye en Emiratos con su licencia de VARA desde julio de 2026 y admite suscripciones cada día de negociación, con órdenes hasta las 15:00 de Dubái. '
        'Se entra desde 100.000 USD, en dírhams (367.250 AED de base), con un 0,10 % de comisión de suscripción; el cambio de moneda lo paga Tokinvest. Los gastos del fondo tienen un tope del 0,20 % al año. '
        'Qué se adquiere: tokens de Tokinvest que siguen, uno a uno, participaciones de la clase A (ISIN SGXZ71843866) que Tokinvest mantiene; no eres titular de los tokens sgBenji ni apareces en el registro del fondo.')
O = oferta(
    'tokinvest-franklin-onchain-usd-sgbenji', 'tokinvest', 'Tokinvest', 'Franklin OnChain USD: fondo monetario en dólares, vía Tokinvest (Emiratos)', 'Tesoro y fondos', 'AE', 'USD',
    'principales', None, False, res, C, None,
    [{'etiqueta': 'Mínimo', 'valor': '100.000 USD (367.250 AED de base); comisión de suscripción del 0,10 %'},
     {'etiqueta': 'Gestora', 'valor': 'Franklin Templeton (Templeton Asset Management Ltd, Singapur)'},
     {'etiqueta': 'Clase', 'valor': 'A de acumulación en USD, ISIN SGXZ71843866; lanzada el 18/09/2025'},
     {'etiqueta': 'Gastos del fondo', 'valor': 'Tope del 0,20 % al año'},
     {'etiqueta': 'Reembolso', 'valor': 'Cada día hábil, a valor liquidativo; Tokinvest da plazos de pago distintos según la página'},
     {'etiqueta': 'Custodia', 'valor': 'Fondo: DB International Trust (Singapur). Tokens de Tokinvest: Hex Trust'}],
    ['Solo para inversores elegibles de Emiratos que pasen el alta de Tokinvest; no para personas de EE. UU. Desde España, sin confirmar.',
     'Compras un token de Tokinvest respaldado por participaciones del fondo, no las participaciones: dependes también de Tokinvest.',
     'Un fondo monetario no es un depósito ni está asegurado: puedes perder dinero, y el cambio entre el dólar y tu moneda también cuenta.',
     'Si en un día se pide retirar más del 10 % de la clase, el fondo puede dejar el resto para el día siguiente, y puede suspender los reembolsos.',
     'Mercado secundario anunciado, todavía no disponible según el portal.',
     'Canal regulado en Dubái (VARA) y fondo de Singapur. No tiene folleto ni KID europeos y la CNMV no lo supervisa: lo que ofrece se rige por la ley de su país.'],
    [C, P, G], DESC,
    [{'etiqueta': 'Proveedor', 'valor': 'Tokinvest (distribuidor con licencia de VARA)'},
     {'etiqueta': 'Emisor', 'valor': 'Franklin Templeton Investments VCC (Singapur)'},
     {'etiqueta': 'Qué se adquiere', 'valor': 'Tokens de Tokinvest respaldados uno a uno por participaciones de la clase A; no los tokens sgBenji ni una inscripción en el registro del fondo'},
     {'etiqueta': 'Moneda', 'valor': 'Fondo en USD; se entra y se sale en AED'},
     {'etiqueta': 'Identificador', 'valor': 'ISIN SGXZ71843866'}],
    [ref(f'Estado de la oferta · consulta {FES}', 'Abierta cada día de negociación desde julio de 2026', C, FECHA, f'Página de Tokinvest sobre el fondo: «{F_ABIERTO}»'),
     ref('Comisiones', '0,10 % de cada suscripción; gastos del fondo con tope del 0,20 % al año', C, None, 'Página de Tokinvest: «Total expense ratio 0.20% a year, capped». El cambio entre AED y USD lo paga Tokinvest, según el portal.'),
     ref('Qué se adquiere', 'Tokens de Tokinvest, no los sgBenji del fondo', C, None, f'Página de Tokinvest: «{F_ESPEJO}»'),
     ref('Fondo y clase', 'Clase A (acc) USD, ISIN SGXZ71843866, desde el 18/09/2025', G, None, 'Ficha del fondo en Franklin Templeton Singapur. Su mínimo y su comisión de entrada son los de otros canales, no los de Tokinvest.'),
     ref('Mínimo de inversión', 'Desde 100.000 USD (367.250 AED de base); comisión del 0,10 %', C, None, f'Página de Tokinvest: «{F_MIN}» El portal añade el equivalente en dírhams: «{P_MIN}».'),
     ref('Acceso desde España', 'Sin confirmar: Tokinvest lo ofrece a inversores elegibles de Emiratos', C, None, f'Página de Tokinvest: «{F_EAU}».'),
     ref('Reembolso', 'Cada día hábil, a valor liquidativo; el pago tarda desde 2 días hábiles hasta unos 9, según la página', P, None,
         'El portal dice unos 7 días hábiles desde que el fondo acepta la orden y hasta T+9 para verlo en la cuenta; la página del fondo en Tokinvest, «settlement T+2 or longer». No hay un plazo único.')],
    disp([], ['US'], [{'paises': ['AE'], 'requisito': 'Ser inversor elegible en Emiratos y superar el alta de Tokinvest', 'requisitoEn': 'Be an eligible investor in the UAE and pass Tokinvest’s onboarding'}],
         [lit(C, 'Tokinvest · Franklin Templeton', F_EAU), lit(C, 'Tokinvest · Franklin Templeton · EE. UU.', F_US)],
         'Tokinvest lo ofrece a inversores elegibles de Emiratos que superen su alta; no a personas de EE. UU. No dice si admite a inversores de España ni de otros países: sin confirmar.',
         'Tokinvest offers it to eligible investors in the UAE who pass its onboarding; not to US persons. It does not say whether investors from Spain or other countries are accepted: unconfirmed.'),
    {'supervisada': crit(False, 'Lo distribuye Tokinvest con su licencia de VARA (Dubái), no un supervisor de la UE; no está inscrita en la CNMV.', C, 'Tokinvest · Franklin Templeton'),
     'documentoEspana': crit(False, 'La documentación es de Singapur y de Emiratos, en inglés; no hay KID europeo para este canal.', C, 'Tokinvest · Franklin Templeton'),
     'minimoCorto': '100.000 USD', 'salidaCorta': 'Reembolso cada día hábil',
     'puntos': [{'texto': 'Gestora conocida: Franklin Templeton', 'fuente': tr(G, 'Franklin Templeton Singapur · ficha del fondo')}]}, {})
OFERTAS = [O]

NO_ENTRAN = {
    'holland-greentech': 'La ficha de Invesdor dice que termina hoy, sin hora, y muestra más captado que su máximo: no se puede dar por abierta.',
    'bstocks-byd-gigadevice-pop-mart': 'Es compraventa entre usuarios en Binance, no una suscripción ni una ronda: va como noticia y en la plataforma, no como oferta.',
    'liqi-tramos-en-captacion': 'tokens.liqi.com.br volvió a responder 403 (comprobación anti-bots de Cloudflare) el 16/12/2026. No se elude: su ficha no se re-fecha y caduca hoy.',
    'mtbill-relectura': 'midas.app y docs.midas.app respondieron 403 el 16/12/2026. No se elude: la ficha de mTBILL no se re-fecha y caduca hoy.',
    'jx-condiciones-hashkey-earn': 'support.hashkey.com respondió 403 (comprobación de seguridad) el 16/12/2026: el mínimo, las comisiones y los plazos de JX del paquete no se han podido leer en su fuente y no entran.',
}
if __name__ == '__main__':
    comprobar_grupo(vars())
    json.dump({'fecha': FECHA, 'ofertas': OFERTAS, 'textosEnOfertas': {}, 'noEntran': NO_ENTRAN}, open(os.path.join(AQUI, 'ofertas-nuevas.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    print('resumen', len(res), 'título', len(O['oferta']['titulo']))
