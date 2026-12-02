# Grupo «informe» · ciclo del catálogo del 02/12/2026: las ofertas publicadas que cita la investigación de la dirección
# (secciones 2, 7.2 y 9.2). Cada cifra, comprobada en la copia de hoy (fuentes/lecturas-informe.json).
#   · Se re-fechan con sus cifras de hoy: CONDA devolo (366.500 € de 500.000 €, 72 inversores, 8 días), Invesco IROXX
#     (la foto sigue siendo la del 30/11), TOHKN IBER1, MMLTI1 y RNCRrev (siguen «Open»), Raíz MilAires (sigue
#     «Disponible») y Franklin OnChain Euro (comunicado igual).
#   · Se retira Bondea VPH Riga VI: financiada (750.000 € de 750.000 €, «Finansavimas surinktas»).
#   · No se toca Liqi (403 con desafío de Cloudflare: no se elude) y no entra NordSpace Chorzów III (sin prueba de DLT).
#   python3 rwadar-app/data/verificaciones/2026-12-02-v2/grupos/informe.py
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from comun import *

# ------------------------------------------------------------------ lo que dicen hoy las fuentes
dice('conda-campana-devolo', '8 Tage', '73%', '366.500 € investiert', 'Ziel: 500.000 €', '72 Investoren', 'Angeboten in AT, DE',
     'Mindestanlage', 'Fundingschwelle EUR 400.000', 'Emissionsvolumen EUR 2.000.000', 'Laufzeit bis 30.11.2029',
     'DE000A5GS1B8/A5GS1B (Geldzins) DE000A5GS1A0/A5GS1A (Sachzins)', 'die Barverzinsung beträgt 7 % p.a.',
     'Jährlich am 30.11, beginnend am 30.11.2027')
dice('nyala-valores-electronicos', 'DEVOLO solutions - Anleihe 2026 sz', 'DEVOLO solutions - Anleihe 2026 gz')
dice('superstate-ficha-iroxx', '$10,093,016', '7-DAY SEC YIELD 3.63%', '7-DAY UNSUBSIDIZED YIELD 3.43%', '0.36%/0.20%',
     'AS OF NOV 30, 2026', 'NAV PER SHARE $1.00', 'Minimum investment $1,000,000')
dice('tohkn-lista-emisiones', 'IBER1 Iberplastic Recycling Expansion Open', 'MMLTI1 MultiMoney Credit Portfolio Growth Open',
     'RNCRrev Renacer Condominio Open', 'THKN1 TOHKN Pre-Seed Public Offering Closed')
dice('tohkn-ficha-iber1', 'Status Open', 'Minimum investment $100 (1 token)', 'First tranche amount $2,000,000',
     'Maximum authorized issuance $4,000,000', '7.00% for the First Tranche', '24 months for the First Tranche',
     'Payments are made in USDT or USDC through the TOHKN app.')
dice('tohkn-ficha-mmlti1', 'Status Open', 'Minimum investment $100 (1 token)', 'First tranche amount Up to $2,000,000',
     'Maximum authorized programme issuance Up to $10,000,000', '6.20% for the First Tranche', '24 months for the First Tranche')
dice('tohkn-ficha-rncrrev', 'Status Open', 'Minimum investment $100 (1 token)', 'Target amount $7,000,000', 'Target IRR 15-20%',
     '29 months', 'Desarrolladora Orizaba S.A. de C.V.')
assert L['tohkn-lista-restringidos']['http'] == 404 and L['tohkn-lista-restringidos']['horaUtc'].startswith(FECHA)  # sigue sin existir hoy
dice('raiz-lista-proyectos', 'Disponible MilAires', 'Proyectos agotados')
dice('raiz-ficha-milaires', 'Disponible', '7,8% retorno anual estimado', 'Dic 2028', 'Superficie construida 118,68 m²',
     'Inversión mínima USD 50', 'Máximo por inversor 15% de cada propiedad', 'Salida anticipada 2% (bonificado al vencimiento)')
dice('franklin-comunicado-euro', 'The new Fund will be available to retail investors in Austria, France, Germany, Luxembourg, the Netherlands, Portugal and Spain, and to institutional investors in Italy and Switzerland.')
# Bondea VPH Riga VI: financiada (la ficha y el listado coinciden).
dice('bondea-ficha-riga-vi', 'Finansavimas surinktas', 'Surinkta: 750 000 € Tikslas: 750 000 €')
dice('bondea-lista-proyectos', 'Surinkta: 750 000 € Tikslas: 750 000 € Projekto informacija Finansavimas surinktas Laisvės 59')

TOHKN_404 = [('error 404 el 27/11/2026', 'error 404 el 02/12/2026'), ('404 on 27/11/2026', '404 on 02/12/2026')]

ACTUALIZACIONES = [
    actualizar('conda-devolo-bono-2026', [
        ('(consultado el 01/12/2026)', '(consultado el 02/12/2026)'),
        ('el 01/12/2026 llevaba 366.000 € de un objetivo de 500.000 € y quedaban 9 días de campaña.',
         'el 02/12/2026 llevaba 366.500 € de un objetivo de 500.000 €, de 72 inversores, y quedaban 8 días de campaña.')],
        None, '366.000 € → 366.500 € de 500.000 € (72 inversores); quedan 8 días (antes 9). Lo demás, igual.'),
    actualizar('superstate-invesco-iroxx', [('(consultada el 01/12/2026)', '(consultada el 02/12/2026)')],
               None, 'Superstate sigue dando la foto del 30/11: 10.093.016 USD, 3,63 % SEC a 7 días (3,43 % sin subvención).'),
    actualizar('tohkn-iber1', [('(consultado el 01/12/2026)', '(consultado el 02/12/2026)')] + TOHKN_404, None,
               'Sigue «Open», 7,00 %; la lista de países restringidos sigue dando 404.'),
    actualizar('tohkn-mmlti1', [('(consultado el 01/12/2026)', '(consultado el 02/12/2026)')] + TOHKN_404, None,
               'Sigue «Open», 6,20 %; la lista de países restringidos sigue dando 404.'),
    actualizar('tohkn-rncrrev', TOHKN_404, None,
               'Sigue «Open», TIR objetivo 15–20 % (no se muestra como rentabilidad); la lista de países restringidos sigue dando 404.'),
    actualizar('raiz-milaires-devoto', [
        ('Estado de la oferta · 01/12/2026', 'Estado de la oferta · 02/12/2026'), ('"fechaDato": "2026-12-01"', '"fechaDato": "2026-12-02"')],
        None, 'Sigue «Disponible», 7,8 % estimado; los otros tres proyectos de Raíz, agotados (no se usan sus cifras).'),
    actualizar('franklin-onchain-euro-liquidity', [], None,
               'Comunicado igual (minoristas en 7 países, España incluida); sigue en camino.'),
]

RETIRADAS = [
    {'slug': 'bondea-vph-riga-vi', 'url': U['bondea-ficha-riga-vi'],
     'literales': ['Finansavimas surinktas', 'Surinkta: 750 000 € Tikslas: 750 000 €'],
     'motivo': 'Financiada: la ficha de Bondea dice hoy «Finansavimas surinktas» (financiación conseguida) y 750.000 € de 750.000 €; '
               'el listado de proyectos da lo mismo. Aunque el contador aún marca «3 dienos», el objetivo está cubierto y ya no se puede invertir.'},
]

OFERTAS = []
PLATAFORMAS = []
TEXTOS_EN = {}
CAMBIOS_RADAR = {}

DESCARTES = {
    'liqi-creditos-empresas (O01–O03)':
        'No se toca: tokens.liqi.com.br (lista /tokens y fichas de PEDUUNQ09 y RECON1SR01) da hoy HTTP 403 con la «Verificación de '
        'seguridad» de Cloudflare, también con RWADAR_COMPLETO=1; no se elude. No se pueden comprobar los 7 tramos ni el 19,33 % de '
        'RECON1SR01. La ficha conserva su fecha del 26/11/2026 (vigencia 20 días, hasta el 16/12).',
    'NordSpace Chorzów III de Bondea (O07)':
        'No entra: la ficha de Bondea (bondea.lt/lt/projektai/nordspace-chorzow-obligacijos-iii-etapas) se lee hoy (96.000 € de '
        '500.000 €, 15 días, bono de 500 €, 8 %–9,50 %), pero ningún documento leído hoy prueba que ESE tramo esté registrado en DLT: '
        'la lista de Axiology (tss.axiology.xyz/bonds) no tiene ningún bono «Chorzow III» (NSP3 UAB, LT0000139040, y NordSpace '
        'Projektai, LT0000137069, son otras emisiones) y los documentos del proyecto en Bondea piden iniciar sesión.',
}

if __name__ == '__main__': comprobar_grupo(globals())
