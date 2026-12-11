"""Waffen und Geräte der Charakterbilder im 48er-Raster neu zeichnen – Florens, 10.12., 23:45: „Kleidung, Rüstung und
Waffen überarbeiten“.

Die groben Waffen (32er-Raster, ein Punkt breit) werden beim Verkleinern auf 48 unscharf. Hier werden die häufigen Waffen
aus Grundformen gezeichnet: Schaft (Holz W), Klinge als Vieleck mit Grat (links hell M, rechts m, Schneide n),
Parierstange und Knauf in Gold (Y/y), Griff in Leder (k), Kugel (G). Gehalten rechts im Bild, Schaftmitte bei x 38
wie die groben Teile. Umriss o außen.

Ausgabe: volle Zeilen (48 Zeichen) nach src/kern/ui/40-chrpix-waffen.js (ERZEUGT – nicht von Hand ändern).
Aufruf:  python3 tools/portraet/waffen.py [bild.png]"""
import math, os, sys

N = 48
CX = 37.5  # Schaftmitte


def vieleck(g, pts, ch='M'):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    for y in range(int(min(ys)), int(max(ys)) + 1):
        for x in range(int(min(xs)), int(max(xs)) + 1):
            px, py = x + 0.5, y + 0.5
            drin = False
            for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                if (y0 > py) != (y1 > py) and px < x0 + (py - y0) * (x1 - x0) / (y1 - y0):
                    drin = not drin
            if drin and 0 <= x < N and 0 <= y < N:
                g[(x, y)] = ch


def rechteck(g, x0, y0, x1, y1, ch):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= x < N and 0 <= y < N:
                g[(x, y)] = ch


def kreis(g, cx, cy, r, ch):
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r and 0 <= x < N and 0 <= y < N:
                g[(x, y)] = ch


def schaft(g, y0, y1, breite=3, ch='W'):
    x0 = int(round(CX - breite / 2))
    rechteck(g, x0, y0, x0 + breite - 1, y1, ch)
    for y in range(y0 + 3, y1 + 1, 6):  # Maserung/Wicklung
        g[(x0, y)] = 'k'
        g[(x0 + breite - 1, y + 1)] = 'k'


def grat(g, wahl=None):
    """Metallflächen schattieren: links hell, rechts dunkel, rechte Kante Schneide"""
    for (x, y), ch in list(g.items()):
        if ch != 'M' or (wahl and (x, y) not in wahl):
            continue
        reihe = sorted(xx for (xx, yy), c in g.items() if yy == y and c in 'Mmn' and abs(xx - x) < 10)
        if not reihe:
            continue
        mitte = (reihe[0] + reihe[-1]) / 2
        if x == reihe[-1] and len(reihe) > 1:
            g[(x, y)] = 'n'
        elif x > mitte:
            g[(x, y)] = 'm'


def umriss(g):
    for (x, y) in list(g):
        for (u, v) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p = (x + u, y + v)
            if p not in g and 0 <= p[0] < N and 0 <= p[1] < N:
                g[p] = 'o'


# Größen (Florens, 11.12.: „nochmal Waffen (alle zu klein)“): Klingen 5–6 breit, Köpfe bis an den Bildrand, Schaft 3
def schwert(g, oben=6, unten=30, b=5):
    x0 = CX - b / 2
    vieleck(g, [(CX, oben - 3), (x0 + b, oben + 1), (x0 + b, unten + 1), (x0, unten + 1), (x0, oben + 1)])
    grat(g)
    for y in range(oben + 2, unten - 1):  # Hohlkehle
        g[(int(CX), y)] = 'm'
    rechteck(g, int(CX) - 6, unten + 1, int(CX) + 6, unten + 2, 'Y')
    for x in (int(CX) - 6, int(CX) + 6):
        g[(x, unten + 2)] = 'y'
        g[(x, unten)] = 'Y'
    rechteck(g, int(CX) - 1, unten + 3, int(CX) + 1, unten + 8, 'k')
    for y in range(unten + 4, unten + 9, 2):
        g[(int(CX) + 1, y)] = 'W'
    kreis(g, CX + 0.5, unten + 10.5, 2.2, 'Y')


def w_schwert(g):
    schwert(g)


def w_zweihaender(g):
    schwert(g, oben=2, unten=30, b=6)
    rechteck(g, int(CX) - 1, 33, int(CX) + 1, 42, 'k')
    kreis(g, CX + 0.5, 44, 2.4, 'Y')


def w_dolch(g):
    schwert(g, oben=15, unten=30, b=4)


def w_axt(g):
    schaft(g, 6, 47)
    vieleck(g, [(39, 7), (44, 2), (47.9, 6), (47.9, 19), (44, 24), (39, 18)])
    vieleck(g, [(36, 9), (31, 12), (36, 15)], 'm')
    grat(g)


def w_grossaxt(g):
    schaft(g, 4, 47)
    vieleck(g, [(39, 6), (44, 1), (47.9, 6), (47.9, 19), (44, 24), (39, 18)])
    vieleck(g, [(36, 6), (31, 1), (27.5, 6), (27.5, 19), (31, 24), (36, 18)])
    grat(g)


def w_hammer(g):
    schaft(g, 13, 47)
    rechteck(g, 29, 4, 46, 13, 'M')
    rechteck(g, 29, 7, 46, 7, 'Y')
    rechteck(g, 29, 12, 46, 13, 'm')
    grat(g)


def w_kriegshammer(g):
    schaft(g, 6, 47)
    rechteck(g, 33, 8, 43, 15, 'M')
    vieleck(g, [(33, 9), (26, 11.5), (33, 14)], 'm')
    vieleck(g, [(CX - 1.5, 8), (CX, 0), (CX + 1.5, 8)], 'M')
    grat(g)


def w_streitkolben(g):
    schaft(g, 16, 46)
    kreis(g, CX, 10, 5.6, 'M')
    for w in range(8):
        a = w * math.pi / 4
        for r in (5.6, 6.6):
            g[(int(CX + math.cos(a) * r), int(10 + math.sin(a) * r))] = 'n'
    grat(g)
    rechteck(g, int(CX) - 2, 16, int(CX) + 2, 17, 'Y')


def w_morgenstern(g):
    schaft(g, 16, 46)
    kreis(g, CX, 9.5, 5, 'M')
    for a in range(10):
        w = a * math.pi / 5
        for r in (6, 7.2):
            g[(int(CX + math.cos(w) * r), int(9.5 + math.sin(w) * r))] = 'n' if r < 7 else 'M'
    grat(g)


def w_speer(g):
    schaft(g, 13, 47)
    vieleck(g, [(CX, 0), (CX + 4, 7), (CX + 2, 13), (CX - 2, 13), (CX - 4, 7)])
    grat(g)
    rechteck(g, int(CX) - 2, 13, int(CX) + 1, 14, 'Y')


def w_hellebarde(g):
    schaft(g, 7, 47)
    vieleck(g, [(CX, 0), (CX + 2, 4), (CX + 1.5, 9), (CX - 1.5, 9), (CX - 2, 4)])
    vieleck(g, [(36, 8), (29, 5), (26.5, 11), (28, 19), (36, 16)])
    vieleck(g, [(39, 10), (45, 11.5), (39, 14)], 'm')
    grat(g)


def w_dreizack(g):
    schaft(g, 12, 47)
    rechteck(g, 30, 11, 45, 12, 'M')
    for x in (30, int(CX) - 1, 44):
        top = 3 if x == int(CX) - 1 else 5
        rechteck(g, x, top, x + 1, 11, 'M')
        vieleck(g, [(x - 1, top + 1), (x + 1, top - 3), (x + 3, top + 1)])
    grat(g)


def w_stab(g):
    schaft(g, 9, 47)
    for y in (18, 30):  # Knoten
        rechteck(g, int(CX) - 2, y, int(CX) + 2, y, 'W')
    kreis(g, CX, 5, 4.6, 'G')
    kreis(g, CX - 1.5, 3.5, 1.5, 'w')
    for (x, y) in ((CX - 3.5, 9), (CX + 2.5, 9), (CX - 4.5, 7), (CX + 3.5, 7)):  # Fassung
        g[(int(x), int(y))] = 'Y'


def w_bogen(g):
    for y in range(2, 47):
        t = (y - 24.5) / 22.5
        x = CX + 6.5 * (1 - t * t) - 1.5
        for xx in (int(x), int(x) + 1, int(x) + 2):
            g[(xx, y)] = 'W' if xx < int(x) + 2 else 'k'
    for y in range(3, 46):  # Sehne
        g[(int(CX) - 3, y)] = 'w'
    rechteck(g, int(CX) + 3, 20, int(CX) + 6, 28, 'k')


def w_gewehr(g):
    rechteck(g, int(CX) - 1, 2, int(CX) + 1, 29, 'M')
    rechteck(g, int(CX) - 1, 2, int(CX) + 1, 2, 'n')
    vieleck(g, [(CX - 3, 27), (CX + 3, 27), (CX + 5.5, 47), (CX - 3.5, 47)], 'W')
    rechteck(g, int(CX) - 3, 29, int(CX) + 2, 30, 'Y')
    rechteck(g, int(CX) + 2, 31, int(CX) + 3, 33, 'n')
    grat(g)


def w_hackbeil(g):
    rechteck(g, int(CX) - 1, 25, int(CX) + 1, 42, 'k')
    vieleck(g, [(CX - 3, 25), (CX - 3, 5), (CX + 9, 3), (CX + 10, 21), (CX + 3, 25)])
    g[(int(CX) + 5, 8)] = 'o'
    grat(g)


def w_spitzhacke(g):
    schaft(g, 9, 47)
    vieleck(g, [(25, 15), (32, 8), (CX, 6), (43, 8), (47.9, 15), (43, 11.5), (CX, 11), (32, 11.5)])
    grat(g)


def w_zauberstab(g):
    rechteck(g, int(CX) - 1, 20, int(CX) + 1, 40, 'W')
    kreis(g, CX, 17, 2.8, 'G')
    for (u, v) in ((0, -4.5), (0, 4.5), (-4.5, 0), (4.5, 0)):
        g[(int(CX + u), int(17 + v))] = 'G'
    g[(int(CX) - 1, 16)] = 'w'


WAFFEN = {
    'sword': w_schwert, 'greatsword': w_zweihaender, 'dagger': w_dolch, 'axe': w_axt, 'greataxe': w_grossaxt,
    'hammer': w_hammer, 'warhammer': w_kriegshammer, 'mace': w_streitkolben, 'morningstar': w_morgenstern,
    'spear': w_speer, 'halberd': w_hellebarde, 'trident': w_dreizack, 'staff': w_stab, 'bow': w_bogen,
    'gun': w_gewehr, 'cleaver': w_hackbeil, 'pick': w_spitzhacke, 'wand': w_zauberstab,
}


def male(name):
    g = {}
    WAFFEN[name](g)
    umriss(g)
    ys = sorted({y for (_, y) in g})
    return ys[0], [''.join(g.get((x, y), '.') for x in range(N)) for y in range(ys[0], ys[-1] + 1)]


def js():
    out = ['/* Autobattler · Waffen der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/waffen.py – nicht von Hand',
           '   ändern. Volle Zeilen (48 Zeichen); ersetzt im feinen Bild die grobe Waffe (40-chrpix-fein.js, cpxWaffeFein). */']
    for w in WAFFEN:
        y0, L = male(w)
        out.append(f'if (CPX_ART.{w}) CPX_ART.{w}.f48 = {{ y: {y0}, L: [\n' + ',\n'.join(f"  '{r}'" for r in L) + '\n] };')
    return '\n'.join(out) + '\n'


def vorschau(datei, s=6):
    from PIL import Image
    F = {'M': (200, 204, 214), 'm': (140, 146, 160), 'n': (90, 94, 108), 'o': (18, 12, 12), 'W': (106, 74, 44),
         'k': (70, 46, 30), 'Y': (232, 192, 80), 'y': (160, 122, 40), 'G': (120, 200, 255), 'w': (232, 224, 208)}
    im = Image.new('RGB', (len(WAFFEN) * 20 * s, N * s), (60, 66, 80))
    for i, w in enumerate(WAFFEN):
        y0, L = male(w)
        for j, row in enumerate(L):
            for x, ch in enumerate(row):
                if ch != '.' and x >= 26:
                    im.paste(F.get(ch, (255, 0, 255)), (i * 20 * s + (x - 26) * s, (y0 + j) * s, i * 20 * s + (x - 25) * s, (y0 + j + 1) * s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-waffen.js')
    open(ziel, 'w').write(js())
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Waffen:', ', '.join(WAFFEN))
