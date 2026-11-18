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

# Alle mål er i piksler i img/forside-skog.jpg (1672×941) og dekker hele bildet, ikke bare den delen som vises på forsiden:
# når man velger Studio, glir skogbildet bort og hele blåkopien kommer frem.

# fjellsilhuetten mot himmelen: fjellkjeden langt til venstre, ryggen inn mot massivet, de tre toppene og ned bak granene.
# Fra skillet mellom bildene (rundt x 810) stiger kammen jevnt helt opp til hovedtoppen, slik den gjør på Skog-siden
SILHUETT = [(255, 350), (275, 347), (306, 347), (340, 340), (375, 338), (400, 341), (437, 353), (475, 359), (506, 369),
            (525, 366), (550, 350), (560, 344), (598, 343), (635, 341), (648, 338), (669, 325), (694, 313), (716, 300),
            (748, 294), (773, 281), (798, 266), (810, 253), (835, 248), (860, 243), (885, 236), (903, 226),
            (929, 200), (950, 200), (973, 188), (998, 169), (1023, 153), (1038, 149), (1054, 156), (1079, 169),
            (1107, 181), (1126, 184), (1150, 169), (1181, 159), (1197, 153), (1216, 159), (1234, 168), (1259, 164),
            (1278, 156), (1297, 149), (1325, 150), (1362, 150), (1394, 155), (1425, 164), (1456, 175), (1475, 188),
            (1500, 197), (1525, 206), (1550, 219), (1569, 228)]
TOPPER = [(1038, 149), (1197, 153), (1297, 149)]

# graner: (x, topp, bunn, halv bredde ved bunnen)
GRANER = [(45, -20, 760, 150), (203, 197, 650, 75), (345, 281, 640, 60), (425, 347, 630, 45), (459, 406, 625, 35),
          (509, 450, 615, 28), (540, 465, 612, 24), (575, 495, 610, 20), (613, 502, 612, 22),
          (1125, 419, 600, 18), (1150, 413, 600, 20), (1194, 384, 600, 24), (1238, 372, 600, 26), (1297, 356, 605, 28),
          (1347, 319, 610, 32), (1394, 322, 615, 32), (1459, 275, 620, 38), (1516, 216, 625, 45), (1569, 213, 630, 45),
          (1603, 194, 630, 50), (1653, 128, 640, 70),
          (110, 450, 941, 190)]   # den unge granen i forgrunnen nede til venstre

# (granitthellene i lia er tatt ut: de lå foran granene og ga et rotete inntrykk)
HELLER = []

# elva: vannkanten på andre siden, kanten på denne siden fram til steinene, fosseterskelen og fossefoten
ELV_LANGT = [(700, 616), (810, 620), (904, 622), (998, 628), (1100, 641), (1194, 644), (1288, 654), (1381, 660),
             (1475, 668), (1569, 710), (1672, 735)]
ELV_NAER = [(700, 618), (729, 616), (822, 632), (872, 647), (910, 666), (935, 679)]
# vannkanten ved den mosegrodde steinen, like over den store steinen (målt ved skillet)
ELV_STEIN = [(800, 756), (818, 757), (832, 772), (846, 787), (856, 799)]
TERSKEL = [(1048, 684), (1100, 679), (1163, 673), (1225, 676), (1306, 673), (1350, 679)]
FOT = [(1050, 722), (1100, 719), (1225, 723), (1338, 723)]
STROM = [(760, 620), (950, 642), (1150, 662), (1250, 740), (1350, 780), (1550, 880), (1600, 941)]

# steiner, alle som lukkede former (de som går ut av bildet lukkes langs bildekanten)
STEINER = [
    [(370, 668), (406, 650), (463, 655), (513, 665), (550, 684), (565, 702), (540, 712), (470, 700), (400, 690)],
    # den store steinen i forgrunnen: høyre kant følger den mørke sprekken i fotoet (målt med lysstyrke, ved skillet)
    [(533, 815), (545, 760), (590, 745), (622, 754), (680, 765), (712, 774), (740, 784), (764, 793), (772, 800), (784, 811), (796, 821), (808, 831), (820, 841), (830, 851), (838, 862), (846, 873), (852, 885), (856, 900), (854, 915), (850, 941), (532, 941), (528, 880)],
    [(770, 726), (780, 721), (800, 722), (820, 724), (840, 729), (847, 737), (842, 746), (820, 749), (795, 748), (775, 744)],
    [(830, 628), (845, 620), (870, 625), (865, 635)],
    [(930, 700), (966, 676), (1010, 682), (1041, 704), (1057, 729), (1010, 742), (950, 735)],
    [(985, 786), (1010, 760), (1054, 760), (1085, 776), (1092, 801), (1048, 811), (998, 808)],
    # steinen ved vannkanten over den mosegrodde steinen
    [(849, 694), (869, 690), (905, 694), (927, 703), (938, 730), (924, 746), (880, 747), (855, 736)],
    # den mørke, runde steinen ute i vannet til høyre for den store steinen
    [(827, 834), (849, 796), (891, 791), (919, 798), (941, 818), (924, 832), (849, 836)],
    # steinen med lyse striper mellom dem; venstre kant er den samme sprekken som den store steinen
    [(819, 822), (841, 823), (880, 840), (902, 873), (905, 912), (900, 941), (850, 941), (854, 915), (856, 900), (852, 885), (846, 873), (838, 862), (830, 851), (820, 841)],
    [(885, 941), (895, 905), (935, 893), (985, 897), (1010, 920), (1012, 941)],
    [(1100, 835), (1110, 815), (1150, 808), (1195, 815), (1206, 832), (1150, 840)],
    [(1369, 691), (1394, 669), (1438, 666), (1475, 685), (1481, 716), (1425, 723), (1381, 716)],
    [(1490, 672), (1505, 650), (1545, 645), (1575, 660), (1570, 675)],
    [(1194, 941), (1200, 885), (1231, 848), (1275, 823), (1319, 813), (1369, 819), (1425, 841), (1456, 873), (1475, 910), (1481, 941)],
    [(1438, 810), (1463, 798), (1538, 794), (1588, 801), (1625, 819), (1631, 841), (1538, 848), (1475, 841)],
]


def linje(pts, lukk=False):
    return 'M' + ' L'.join(f'{x},{y}' for x, y in pts) + (' Z' if lukk else '')


def gran(x, topp, bunn, bredde):
    """Gran tegnet som en stilisert, trappet trekant, og en stiplet midtlinje."""
    hoyde = bunn - topp
    lag = 5 if hoyde > 400 else 4
    venstre, hoyre = [], []
    for k in range(1, lag + 1):
        y = topp + hoyde * k / lag
        b = bredde * k / lag
        if k < lag:
            y_inn, inn = y - hoyde / lag * 0.25, b * 0.5
            venstre += [(x - b, y), (x - inn, y_inn)]
            hoyre += [(x + b, y), (x + inn, y_inn)]
        else:
            venstre.append((x - b, y))
            hoyre.append((x + b, y))
    pts = [(x, topp)] + hoyre + list(reversed(venstre)) + [(x, topp)]
    return linje([(round(a, 1), round(b, 1)) for a, b in pts]), f'M{x},{topp} L{x},{bunn}'


def kam(pts, avstand=16, hoyde=11):
    """Skogkam: små tretopper med jevne mellomrom langs linja."""
    ut = []
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        lengde = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
        n = max(1, int(lengde // avstand))
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            ax, ay = x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0
            bx, by = x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1
            mx, my = (ax + bx) / 2, (ay + by) / 2 - hoyde
            ut.append(f'M{ax:.1f},{ay:.1f} L{mx:.1f},{my:.1f} L{bx:.1f},{by:.1f}')
    return ' '.join(ut)


def kryss(x, y, r=7):
    """Siktekryss som markerer en topp."""
    return (f'M{x - 2 * r},{y} L{x + 2 * r},{y} M{x},{y - 2 * r} L{x},{y + 2 * r} '
            f'M{x + r},{y} A{r},{r} 0 1 1 {x - r},{y} A{r},{r} 0 1 1 {x + r},{y}')


graner, midtlinjer = [], []
for g in GRANER:
    a, b = gran(*g)
    graner.append(a)
    midtlinjer.append(b)

fall = ' '.join(f'M{x},{682 if x < 1200 else 678} L{x},720' for x in range(1068, 1340, 22))

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1672 941" width="1672" height="941">
<!-- Blåkopi av img/forside-skog.jpg, laget av verktoy/blaakopi.py. Endre der, ikke her. -->
<style>path{{fill:none;stroke:{FARGE};stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}}
.silhuett{{stroke-width:1.6;stroke-opacity:.9}} .hard{{stroke-width:1.1;stroke-opacity:.62}} .tre{{stroke-width:1;stroke-opacity:.5}}
.hjelp{{stroke-width:.8;stroke-opacity:.32;stroke-dasharray:4 5}} .fin{{stroke-width:.8;stroke-opacity:.4}}</style>
<path class="hjelp" d="M0,620 L1672,620 {linje(STROM)} {' '.join(midtlinjer)}"/>
<path class="fin" d="{fall}"/>
<path class="tre" d="{' '.join(graner)}"/>
<path class="hard" d="{' '.join(linje(h, True) for h in HELLER)} {' '.join(linje(st, True) for st in STEINER)} {linje(ELV_LANGT)} {linje(ELV_NAER)} {linje(ELV_STEIN)} {linje(TERSKEL)} {linje(FOT)}"/>
<path class="silhuett" d="{linje(SILHUETT)}"/>
<path class="hard" d="{' '.join(kryss(x, y) for x, y in TOPPER)}"/>
</svg>
'''
her = os.path.dirname(os.path.abspath(__file__))
mal = os.path.join(os.path.dirname(her), 'img', 'forside-studio-blaakopi.svg')
with open(mal, 'w') as fil:
    fil.write(svg)
print(f'skrev {mal}: {len(svg) // 1024} kB')
