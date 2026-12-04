# Entrega 2026-12-04 · grupo «ofertas»: ofertas publicadas que cita la investigación del 04/12/2026 (O33 FINEXITY serie B,
# O49 GromaCoin), releídas hoy como visitante (fuentes/lecturas-ofertas.json).
# Ninguna cifra cambia: se re-fechan. Liqi (O01–O08) y mTBILL siguen bloqueadas (Cloudflare, 403): conservan su fecha.
#   python3 rwadar-app/data/verificaciones/2026-12-04-v2/grupos/ofertas.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

dice('finexity-termsheet', 'Public offer in Germany only, 06.11.2026 to 05.11.2027', 'DE000A5GS8B3', '6M Euribor + 600 bp · min. 7.00% p.a.',
     'Up to €4.5', 'currently not profitable')
dice('finexity-bib', 'DE000A5GS8B3', 'Risikoklasse 6', '1,25 % p.a. Bestandsprovision')
dice('finexity-ir', 'Xetra: FXT')
dice('groma-reit', 'CURRENT TRANSACTION PRICE AS OF Q3 2026 $1.07', '1.0625¢ per share, or a 3.97% annualized rate',
     'The official record of shares is held by Colonial Stock Transfer.')
dice('groma-invest', 'Estimated Total Net Asset Value $94,613,063', 'Buildings 160', 'Residential Units 725', 'Occupancy Rate1 97%')
dice('amundi-articulo', 'tokenised share class of a flagship European equity index fund', 'CACEIS')

ANT = ('27/11/2026', FES)
ACTUALIZACIONES = [
    actualizar('finexity-bono-2026-2030-serie-b', [('(consultada el 27/11/2026)', f'(consultada el {FES})')], None,
               'Releída hoy: hoja de términos, documento de datos fundamentales (KID) y web de inversores dicen lo mismo; se re-fecha. '
               'Sin cupón fijado nuevo (el 9 % del 10/11 era un cálculo ilustrativo; no se publica).'),
    actualizar('groma-real-estate-trust', [('(consultado el 27/11/2026)', f'(consultado el {FES})')], None,
               'Releída hoy: precio 1,07 USD, reparto del 3T (3,97 % anualizado) y cifras de la cartera, iguales; se re-fecha. '
               'No se toma el mínimo de 100 USD de Chronicle (no es fuente del emisor).'),
]
RETIRADAS = []
OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}
DESCARTES = {
    'liqi-creditos-empresas (O01–O08)': 'No se toca: tokens.liqi.com.br (lista y ficha de CLFIXUNQ18) da hoy HTTP 403 con la verificación de seguridad '
        'de Cloudflare (fuentes/liqi-lista.txt); no se elude. No se pueden comprobar las 8 series ni sus importes. Ojo: la investigación dice que '
        'CLFIXUNQ17, SCUNQ20 y MTGINCUNQ17, que nombra la tarjeta, ya terminaron; la ficha conserva su fecha del 26/11/2026 y deja de valer el 16/12.',
    'amundi-core-stoxx-europe-600-tokenizada (O45)': 'No se re-fecha: el artículo de Amundi que cita su ficha, leído hoy, habla de «a flagship '
        'European equity index fund» sin nombrar el STOXX Europe 600 (el nombre venía de la nota de prensa del 05/11). Conserva su fecha del '
        '27/11 (vale hasta el 16/12); en el próximo ciclo, citar también la nota de prensa.',
    'mtbill': 'No se re-fecha: midas.app sigue bloqueando a cualquier visitante automático.',
    'securitize-hinc': 'No se re-fecha: securitize.io/hinc se carga hoy sin texto (0 caracteres con Chromium). Conserva su fecha del 27/11.',
    'obligate-otfy (O38)': 'No entra: portada y producto dan condiciones de liquidez distintas y el rendimiento del 8,75 % es indicativo; mínimo de 100.000 USD, solo inversores cualificados.',
}

if __name__ == '__main__':
    comprobar_grupo(globals())
