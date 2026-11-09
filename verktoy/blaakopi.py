"""Lager blåkopien av skogbildet som brukes på Studio-halvdelen av forsiden.

Kjør fra mappen Jotax:  python3 verktoy/blaakopi.py
Skriver  img/forside-studio-blaakopi.svg  i samme mål som img/forside-skog.jpg (1672×941), så den kan legges
med nøyaktig samme beskjæring som fotoet (object-fit: cover, object-position: 30% 50%).

Formene er målt for hånd i fotoet (koordinater i piksler i forside-skog.jpg) og tegnes som en teknisk tegning:
silhuetten av fjellet, granene, granitthellene i lia, elvebreddene, fosseterskelen og steinene i elva.
Skyer og tåke er utelatt med vilje: bare hardt landskap. For å flytte eller legge til noe, endre listene under.
"""
import os

FARGE = '#8DB5C8'

# fjellsilhuetten mot himmelen, fra fjellkjeden langt til venstre, over de tre toppene og ned bak granene til høyre
SILHUETT = [(250, 350), (300, 342), (330, 338), (380, 338), (420, 342), (460, 352), (500, 362), (530, 352), (560, 345),
            (600, 350), (640, 342), (680, 330), (720, 305), (740, 290), (780, 275), (810, 252), (850, 258), (875, 245),
            (905, 240), (950, 185), (1000, 160), (1040, 150), (1080, 165), (1125, 180), (1160, 165), (1195, 153),
            (1230, 165), (1260, 170), (1300, 150), (1350, 160), (1400, 165), (1440, 180), (1490, 200), (1540, 225),
            (1580, 245)]
TOPPER = [(1040, 150), (1195, 153), (1300, 150)]

# rygger og skar i fjellsiden
RYGGER = [
    [(1040, 150), (980, 230), (930, 300), (880, 360)],
    [(1040, 150), (1080, 230), (1120, 300)],
    [(1195, 153), (1180, 230), (1150, 290)],
    [(1300, 150), (1280, 220), (1250, 280)],
    [(1300, 150), (1380, 230), (1420, 290)],
    [(560, 495), (620, 440), (680, 385), (740, 335), (800, 300)],   # skogkledd flanke til venstre for fjellet
]

# graner: (x, topp, bunn)
GRANER = [(1640, 130, 600), (1605, 200, 600), (1570, 215, 610), (1520, 210, 620), (1458, 275, 620), (1395, 325, 610),
          (1345, 320, 600), (1290, 355, 600), (1240, 370, 600), (1195, 385, 600), (1150, 420, 600), (1100, 430, 600),
          (1050, 440, 600), (1000, 450, 600), (950, 470, 600),
          (345, 295, 640), (425, 345, 640), (460, 410, 620), (510, 450, 610), (540, 465, 610), (575, 495, 610),
          (610, 500, 610), (635, 520, 610)]

# granittheller i lia over elva (lukkede former)
HELLER = [
    [(1120, 600), (1140, 550), (1190, 535), (1220, 560), (1215, 600)],
    [(1260, 600), (1270, 545), (1320, 510), (1390, 505), (1420, 530), (1400, 580)],
    [(1400, 595), (1420, 545), (1470, 510), (1510, 520), (1500, 580)],
    [(1600, 640), (1620, 580), (1660, 560), (1672, 570), (1672, 640)],
]

# elva: bredden på andre siden, bredden på denne siden, fosseterskelen og fossefoten, og en stiplet strømlinje
ELV_LANGT = [(700, 620), (760, 612), (900, 615), (1050, 620), (1150, 630), (1260, 640), (1350, 650), (1460, 665),
             (1580, 690), (1672, 710)]
ELV_NAER = [(700, 630), (820, 650), (940, 668), (1040, 686)]
TERSKEL = [(1045, 685), (1120, 675), (1200, 682), (1280, 678), (1350, 690)]
FOT = [(1060, 722), (1200, 725), (1350, 722)]
STROM = [(760, 618), (950, 640), (1100, 700), (1250, 745), (1400, 770), (1550, 800), (1672, 820)]

# steiner i og ved elva (lukkede former), og de store steinene nederst (åpne linjer mot bildekanten)
STEINER = [
    [(1380, 715), (1400, 682), (1445, 672), (1480, 695), (1485, 720)],
    [(980, 805), (1000, 765), (1040, 758), (1085, 780), (1090, 805)],
    [(1100, 840), (1130, 815), (1180, 812), (1210, 830), (1200, 845)],
    [(1500, 838), (1520, 805), (1580, 795), (1640, 810), (1655, 840)],
    [(410, 670), (450, 655), (510, 660), (548, 680), (560, 700), (420, 700)],
]
STEINER_APNE = [
    [(1190, 941), (1200, 870), (1240, 825), (1300, 810), (1380, 815), (1440, 840), (1485, 890), (1500, 941)],
    [(545, 760), (590, 742), (680, 745), (750, 780), (810, 830), (855, 890), (870, 941)],
    [(700, 780), (760, 790), (810, 830), (840, 880), (850, 941)],
]


def linje(pts, lukk=False):
    return 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + (' Z' if lukk else '')


def gran(x, topp, bunn):
    """Gran tegnet som en stilisert, trappet trekant, og en stiplet midtlinje."""
    hoyde = bunn - topp
    lag = 4
    venstre, hoyre = [], []
    for k in range(1, lag + 1):
        y = topp + hoyde * k / lag
        b = hoyde * 0.13 * k / lag
        if k < lag:
            y_inn, inn = y - hoyde / lag * 0.25, b * 0.45
            venstre += [(x - b, y), (x - inn, y_inn)]
            hoyre += [(x + b, y), (x + inn, y_inn)]
        else:
            venstre.append((x - b, y))
            hoyre.append((x + b, y))
    pts = [(x, topp)] + hoyre + list(reversed(venstre)) + [(x, topp)]
    return linje([(round(a, 1), round(b, 1)) for a, b in pts]), f'M{x},{topp} L{x},{bunn}'


def kryss(x, y, r=7):
    """Siktekryss som markerer en topp."""
    return (f'M{x - 2 * r},{y} L{x + 2 * r},{y} M{x},{y - 2 * r} L{x},{y + 2 * r} '
            f'M{x + r},{y} A{r},{r} 0 1 1 {x - r},{y} A{r},{r} 0 1 1 {x + r},{y}')


graner, midtlinjer = [], []
for g in GRANER:
    a, b = gran(*g)
    graner.append(a)
    midtlinjer.append(b)

fall = ' '.join(f'M{x},{688 if x < 1200 else 684} L{x},722' for x in range(1075, 1340, 24))

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1672 941" width="1672" height="941">
<!-- Blåkopi av img/forside-skog.jpg, laget av verktoy/blaakopi.py. Endre der, ikke her. -->
<style>path{{fill:none;stroke:{FARGE};stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}}
.silhuett{{stroke-width:1.6;stroke-opacity:.9}} .hard{{stroke-width:1.1;stroke-opacity:.62}} .tre{{stroke-width:1;stroke-opacity:.5}}
.hjelp{{stroke-width:.8;stroke-opacity:.35;stroke-dasharray:4 5}} .fin{{stroke-width:.8;stroke-opacity:.4}}</style>
<path class="hjelp" d="M0,620 L1672,620"/>
<path class="hjelp" d="{linje(STROM)} {' '.join(midtlinjer)}"/>
<path class="fin" d="{' '.join(linje(r) for r in RYGGER)} {fall}"/>
<path class="tre" d="{' '.join(graner)}"/>
<path class="hard" d="{' '.join(linje(h, True) for h in HELLER)} {' '.join(linje(s, True) for s in STEINER)} {' '.join(linje(s) for s in STEINER_APNE)} {linje(ELV_LANGT)} {linje(ELV_NAER)} {linje(TERSKEL)} {linje(FOT)}"/>
<path class="silhuett" d="{linje(SILHUETT)}"/>
<path class="hard" d="{' '.join(kryss(x, y) for x, y in TOPPER)}"/>
</svg>
'''
her = os.path.dirname(os.path.abspath(__file__))
mal = os.path.join(os.path.dirname(her), 'img', 'forside-studio-blaakopi.svg')
with open(mal, 'w') as fil:
    fil.write(svg)
print(f'skrev {mal}: {len(svg) // 1024} kB')
