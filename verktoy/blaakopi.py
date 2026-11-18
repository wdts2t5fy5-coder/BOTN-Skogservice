"""Lager blåkopien av skogbildet som brukes på Studio-halvdelen av forsiden.

Kjør fra mappen Jotax:  python3 verktoy/blaakopi.py
Skriver  img/forside-studio-blaakopi.svg  i samme mål som img/forside-skog.jpg (1672×941), så den kan legges
med nøyaktig samme beskjæring som fotoet (object-fit: cover, object-position: 30% 50%).

KISS: bare det aller viktigste i bildet er med, og alt som er med er målt i fotoet (koordinater i piksler i
forside-skog.jpg). Skal noe legges til, mål det først; en strek som ikke stemmer med fotoet er verre enn ingen strek.
"""
import os

FARGE = '#8DB5C8'

# fjellsilhuetten mot himmelen: fjellkjeden langt til venstre, ryggen inn mot massivet, de tre toppene og ned bak granene.
# Målt automatisk: for hver fjerde kolonne er overgangen fra lys himmel til mørkt fjell funnet i fotoet, så forenklet
SILHUETT = [(255, 350), (272, 352), (276, 349), (288, 347), (316, 351), (340, 338), (360, 338), (408, 339), (448, 355), (516, 368),
            (532, 365), (556, 345), (580, 347), (592, 344), (600, 348), (628, 346), (644, 350), (684, 316),
            (692, 313), (712, 313), (716, 300), (768, 289), (772, 282), (780, 281), (816, 253), (844, 255),
            (852, 249), (864, 249), (868, 241), (880, 241), (884, 251), (892, 251), (928, 207), (972, 192),
            (1036, 150), (1060, 155), (1072, 165), (1092, 175), (1124, 184), (1132, 184), (1152, 169), (1172, 168),
            (1192, 155), (1200, 155), (1236, 170), (1260, 168), (1264, 168),
            (1268, 175), (1272, 170), (1280, 170), (1288, 158), (1300, 149), (1308, 149),
            (1324, 150), (1364, 150), (1408, 159), (1424, 164), (1432, 171), (1460, 178), (1468, 182), (1476, 192),
            (1492, 195), (1508, 203), (1532, 222), (1564, 228), (1569, 228)]
TOPPER = [(1038, 149), (1197, 153), (1297, 149)]

# elva: vannkanten på andre siden, og fosseterskelen
ELV = [(700, 616), (810, 620), (904, 622), (998, 628), (1100, 641), (1194, 644), (1288, 654), (1381, 660),
       (1475, 668), (1569, 710), (1672, 735)]
TERSKEL = [(1048, 684), (1100, 679), (1163, 673), (1225, 676), (1306, 673), (1350, 679)]

# de tre steinene ved skjøten mellom bildene, målt mot fotoet
STEINER = [
    # den store steinen i forgrunnen; høyre kant følger den mørke sprekken
    [(533, 815), (545, 760), (590, 745), (622, 754), (680, 765), (712, 774), (740, 784), (764, 793), (772, 800),
     (784, 811), (796, 821), (808, 831), (820, 841), (830, 851), (838, 862), (846, 873), (852, 885), (856, 900),
     (854, 915), (850, 941), (532, 941), (528, 880)],
    # steinen med lyse striper; venstre kant er den samme sprekken
    [(819, 822), (841, 823), (880, 840), (902, 873), (905, 912), (900, 941), (850, 941), (854, 915), (856, 900),
     (852, 885), (846, 873), (838, 862), (830, 851), (820, 841)],
    # den mørke, runde steinen ute i vannet
    [(827, 834), (849, 796), (891, 791), (919, 798), (941, 818), (924, 832), (849, 836)],
]


def linje(pts, lukk=False):
    return 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + (' Z' if lukk else '')


def kryss(x, y, r=7):
    """Siktekryss som markerer en topp."""
    return (f'M{x - 2 * r},{y} L{x + 2 * r},{y} M{x},{y - 2 * r} L{x},{y + 2 * r} '
            f'M{x + r},{y} A{r},{r} 0 1 1 {x - r},{y} A{r},{r} 0 1 1 {x + r},{y}')


svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1672 941" width="1672" height="941">
<!-- Blåkopi av img/forside-skog.jpg, laget av verktoy/blaakopi.py. Endre der, ikke her. -->
<style>path{{fill:none;stroke:{FARGE};stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}}
.silhuett{{stroke-width:1.6;stroke-opacity:.9}} .hard{{stroke-width:1.1;stroke-opacity:.62}}</style>
<path class="hard" d="{' '.join(linje(st, True) for st in STEINER)} {linje(ELV)} {linje(TERSKEL)}"/>
<path class="silhuett" d="{linje(SILHUETT)}"/>
<path class="hard" d="{' '.join(kryss(x, y) for x, y in TOPPER)}"/>
</svg>
'''
her = os.path.dirname(os.path.abspath(__file__))
mal = os.path.join(os.path.dirname(her), 'img', 'forside-studio-blaakopi.svg')
with open(mal, 'w') as fil:
    fil.write(svg)
print(f'skrev {mal}: {len(svg) // 1024} kB')
