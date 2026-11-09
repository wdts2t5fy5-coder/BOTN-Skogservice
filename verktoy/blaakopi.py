"""Lager blåkopien av skogbildet som brukes på Studio-halvdelen av forsiden.

Kjør fra mappen Jotax:  python3 verktoy/blaakopi.py
Leser  img/forside-skog.jpg  og skriver  img/forside-studio-blaakopi.svg  (samme mål som fotoet, 1672×941).

Fremgangsmåte (bare PIL, ingen andre pakker):
  1. Himmel eller landskap: skyer og tåke er glatte, fjell, trær, steiner og vann er ru.
     Himmelen er den glatte flaten som henger sammen med toppkanten. Grensen er silhuetten.
  2. Inne i landskapet: lyse flater (elva, snø, fosser) og mørke masser (skog, steiner) får omriss.
  3. Små flekker og hull fjernes, omrissene følges som sammenhengende linjer og forenkles til rette strekk
     (Douglas–Peucker), så det ser ut som en teknisk tegning og ikke en skisse.

Justerbare verdier står rett under.
"""
import math
import sys
import os
from collections import deque
from PIL import Image, ImageFilter, ImageChops

sys.setrecursionlimit(100000)

SKALA = 0.5          # arbeidsoppløsning i forhold til fotoet. Lavere = enklere former
RU = 0.85            # hvor ru noe må være for å regnes som landskap (høyere = mer blir himmel)
LYS = 0.55           # nivå for lyse flater i landskapet (elva, snø), 0–1 mellom skillet og de lyseste
MORK = 0.45          # nivå for mørke masser (skog, steiner), 0–1 mellom skillet og de mørkeste
MINSTE_FLATE = 260   # minste flate som får omriss, i arbeidspiksler
MINSTE_LINJE = 18    # korteste linje som tegnes, i arbeidspiksler
FORENKLE = 1.4       # hvor rette strekkene blir (Douglas–Peucker-toleranse i arbeidspiksler). Høyere = mer kantet
FARGE = '#8DB5C8'
STYRKE_SILHUETT = 0.85
STYRKE_DETALJ = 0.5

her = os.path.dirname(os.path.abspath(__file__))
rot = os.path.dirname(her)
foto = Image.open(os.path.join(rot, 'img', 'forside-skog.jpg')).convert('L')
FB, FH = foto.size
w, h = round(FB * SKALA), round(FH * SKALA)
g = foto.resize((w, h), Image.LANCZOS)

# --- 1. hvor ru er hvert punkt (lokalt standardavvik) -------------------------------------------------
r = 6
E = g.filter(ImageFilter.BoxBlur(r))
E2 = ImageChops.multiply(g, g).filter(ImageFilter.BoxBlur(r))   # g*g/255
Ed, E2d = list(E.getdata()), list(E2.getdata())
SD = [math.sqrt(max(0.0, b * 255 - a * a)) for a, b in zip(Ed, E2d)]


def otsu(verdier, skala=1.0):
    hist = [0] * 256
    for v in verdier:
        hist[max(0, min(255, int(v * skala)))] += 1
    n = len(verdier)
    total = sum(t * hist[t] for t in range(256))
    sB = wB = 0
    best, terskel = -1, 128
    for t in range(256):
        wB += hist[t]
        if not wB:
            continue
        wF = n - wB
        if not wF:
            break
        sB += t * hist[t]
        mB, mF = sB / wB, (total - sB) / wF
        d = wB * wF * (mB - mF) ** 2
        if d > best:
            best, terskel = d, t
    return terskel / skala


tRu = otsu(SD, 4) * RU

himmel = [0] * (w * h)
ko = deque(x for x in range(w) if SD[x] < tRu)
for x in ko:
    himmel[x] = 1
while ko:
    i = ko.popleft()
    x = i % w
    for j in (i - 1 if x > 0 else -1, i + 1 if x < w - 1 else -1, i - w, i + w):
        if 0 <= j < w * h and not himmel[j] and SD[j] < tRu:
            himmel[j] = 1
            ko.append(j)


def fjern_smaa(m, minste):
    """Snur flekker og hull mindre enn «minste» til omgivelsenes verdi."""
    sett = bytearray(w * h)
    for start in range(w * h):
        if sett[start]:
            continue
        v = m[start]
        del_ = [start]
        sett[start] = 1
        k = [start]
        while k:
            i = k.pop()
            x = i % w
            for j in (i - 1 if x > 0 else -1, i + 1 if x < w - 1 else -1, i - w, i + w):
                if 0 <= j < w * h and not sett[j] and m[j] == v:
                    sett[j] = 1
                    k.append(j)
                    del_.append(j)
        if len(del_) < minste:
            for i in del_:
                m[i] = 1 - v


fjern_smaa(himmel, MINSTE_FLATE * 6)

# --- 2. lyse og mørke flater inne i landskapet ----------------------------------------------------------
L = list(g.filter(ImageFilter.GaussianBlur(1.6)).getdata())
land = [L[i] for i in range(w * h) if not himmel[i]]
skille = otsu(land)
lyse = [v for v in land if v >= skille]
morke = [v for v in land if v < skille]
snitt_lys = sum(lyse) / len(lyse) if lyse else skille * 1.4
snitt_mork = sum(morke) / len(morke) if morke else skille * 0.6
t_lys = skille + LYS * (snitt_lys - skille) * 2
t_mork = skille - MORK * (skille - snitt_mork) * 2

lys_maske = [0 if himmel[i] else (1 if L[i] >= t_lys else 0) for i in range(w * h)]
mork_maske = [0 if himmel[i] else (1 if L[i] < t_mork else 0) for i in range(w * h)]
fjern_smaa(lys_maske, MINSTE_FLATE)
fjern_smaa(mork_maske, MINSTE_FLATE)


# --- 3. omriss som sammenhengende, forenklede linjer -----------------------------------------------------
def myk(m):
    im = Image.new('L', (w, h))
    im.putdata([v * 255 for v in m])
    return [v / 255 for v in im.filter(ImageFilter.GaussianBlur(1.2)).getdata()]


def linjer(m):
    """Marching squares på nivå 0.5, satt sammen til polylinjer."""
    v = myk(m)
    punkt = {}

    def kant(tag, i, j):
        nokkel = (tag, i, j)
        if nokkel not in punkt:
            if tag == 'h':   # mellom (i,j) og (i+1,j)
                a, b = v[j * w + i], v[j * w + i + 1]
                t = (0.5 - a) / (b - a) if b != a else 0.5
                punkt[nokkel] = (i + t, j)
            else:            # mellom (i,j) og (i,j+1)
                a, b = v[j * w + i], v[(j + 1) * w + i]
                t = (0.5 - a) / (b - a) if b != a else 0.5
                punkt[nokkel] = (i, j + t)
        return nokkel

    nabo = {}

    def koble(p, q):
        nabo.setdefault(p, []).append(q)
        nabo.setdefault(q, []).append(p)

    for j in range(h - 1):
        for i in range(w - 1):
            a, b, d, e = v[j * w + i], v[j * w + i + 1], v[(j + 1) * w + i + 1], v[(j + 1) * w + i]
            k = (8 if a > .5 else 0) | (4 if b > .5 else 0) | (2 if d > .5 else 0) | (1 if e > .5 else 0)
            if k in (0, 15):
                continue
            T, Hh, Bn, V = kant('h', i, j), kant('v', i + 1, j), kant('h', i, j + 1), kant('v', i, j)
            par = {1: [(V, Bn)], 14: [(V, Bn)], 2: [(Bn, Hh)], 13: [(Bn, Hh)], 3: [(V, Hh)], 12: [(V, Hh)],
                   4: [(T, Hh)], 11: [(T, Hh)], 5: [(V, T), (Bn, Hh)], 6: [(T, Bn)], 9: [(T, Bn)],
                   7: [(V, T)], 8: [(V, T)], 10: [(T, Hh), (V, Bn)]}[k]
            for p, q in par:
                koble(p, q)

    brukt = set()
    ut = []
    for start in nabo:
        if start in brukt:
            continue
        # start helst i en ende
        kjede = deque([start])
        brukt.add(start)
        for retning in (0, 1):
            cur = start
            while True:
                neste = [n for n in nabo[cur] if n not in brukt]
                if not neste:
                    break
                cur = neste[0]
                brukt.add(cur)
                (kjede.append if retning == 0 else kjede.appendleft)(cur)
        ut.append([punkt[p] for p in kjede])
    return ut


def dp(pts, eps):
    """Douglas–Peucker-forenkling."""
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    lengde = math.hypot(dx, dy) or 1e-9
    maks, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / lengde
        if d > maks:
            maks, idx = d, i
    if maks > eps:
        return dp(pts[:idx + 1], eps)[:-1] + dp(pts[idx:], eps)
    return [pts[0], pts[-1]]


def lengde(pts):
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))


def sti(alle):
    deler = []
    f = 1 / SKALA
    for pts in alle:
        if lengde(pts) < MINSTE_LINJE:
            continue
        p = dp(pts, FORENKLE)
        deler.append('M' + ' '.join(f'{x * f:.1f},{y * f:.1f}' for x, y in p))
    return ''.join(deler)


silhuett = sti(linjer(himmel))
detaljer = sti(linjer(lys_maske)) + sti(linjer(mork_maske))

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {FB} {FH}" width="{FB}" height="{FH}">
<!-- Blåkopi av img/forside-skog.jpg, laget av verktoy/blaakopi.py. Ikke rediger for hånd. -->
<g fill="none" stroke="{FARGE}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke">
<path d="{detaljer}" stroke-opacity="{STYRKE_DETALJ}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
<path d="{silhuett}" stroke-opacity="{STYRKE_SILHUETT}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
</g>
</svg>
'''
mal = os.path.join(rot, 'img', 'forside-studio-blaakopi.svg')
with open(mal, 'w') as fil:
    fil.write(svg)
print(f'skrev {mal}: {len(svg) // 1024} kB, terskel ru {tRu:.1f}, skille {skille:.0f}, lys {t_lys:.0f}, mørk {t_mork:.0f}')
