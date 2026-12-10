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
CX = 38.0  # Schaftmitte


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


def schaft(g, y0, y1, breite=2, ch='W'):
    x0 = int(CX - breite / 2)
    rechteck(g, x0, y0, x0 + breite - 1, y1, ch)
    for y in range(y0, y1 + 1, 7):  # Maserung/Wicklung
        g[(x0, y)] = 'k'


def grat(g, wahl=None):
    """Metallflächen schattieren: links hell, rechts dunkel, rechte Kante Schneide"""
    for (x, y), ch in list(g.items()):
        if ch != 'M' or (wahl and (x, y) not in wahl):
            continue
        reihe = sorted(xx for (xx, yy), c in g.items() if yy == y and c in 'Mmn' and abs(xx - x) < 8)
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


def schwert(g, oben=8, unten=31, b=3):
    x0 = int(CX - b / 2)
    vieleck(g, [(CX, oben - 2), (x0 + b, oben + 1), (x0 + b, unten + 1), (x0, unten + 1), (x0, oben + 1)])
    grat(g)
    rechteck(g, int(CX) - 4, unten + 1, int(CX) + 3, unten + 2, 'Y')
    for x in (int(CX) - 4, int(CX) + 3):
        g[(x, unten + 2)] = 'y'
    rechteck(g, int(CX) - 1, unten + 3, int(CX), unten + 7, 'k')
    kreis(g, CX, unten + 9, 1.6, 'Y')


def w_schwert(g):
    schwert(g)


def w_zweihaender(g):
    schwert(g, oben=3, unten=31, b=4)
    rechteck(g, int(CX) - 1, 34, int(CX), 41, 'k')
    kreis(g, CX, 42.5, 1.8, 'Y')


def w_dolch(g):
    schwert(g, oben=19, unten=30, b=3)


def w_axt(g):
    schaft(g, 8, 46)
    vieleck(g, [(39, 9), (43, 6), (46, 9), (46.5, 15), (44, 20), (39, 16)])
    vieleck(g, [(37, 10), (34, 12), (37, 14)], 'm')
    grat(g)


def w_grossaxt(g):
    schaft(g, 6, 46)
    vieleck(g, [(39, 7), (43, 3), (46.5, 8), (46.5, 16), (43, 21), (39, 17)])
    vieleck(g, [(37, 7), (33, 3), (29.5, 8), (29.5, 16), (33, 21), (37, 17)])
    grat(g)


def w_hammer(g):
    schaft(g, 12, 46)
    rechteck(g, 32, 6, 44, 12, 'M')
    rechteck(g, 32, 8, 44, 8, 'Y')
    rechteck(g, 32, 11, 44, 11, 'm')
    grat(g)


def w_kriegshammer(g):
    schaft(g, 8, 46)
    rechteck(g, 34, 9, 41, 13, 'M')
    vieleck(g, [(34, 10), (29, 11.5), (34, 13)], 'm')
    vieleck(g, [(CX - 1, 9), (CX, 3), (CX + 1, 9)], 'M')
    grat(g)


def w_streitkolben(g):
    schaft(g, 15, 44)
    kreis(g, CX, 11, 4, 'M')
    for (x, y) in ((CX - 5, 11), (CX + 4, 11), (CX, 6), (CX - 3.5, 7.5), (CX + 3, 7.5)):
        g[(int(x), int(y))] = 'm'
    grat(g)
    rechteck(g, int(CX) - 2, 15, int(CX) + 1, 16, 'Y')


def w_morgenstern(g):
    schaft(g, 15, 44)
    kreis(g, CX, 10, 4, 'M')
    for a in range(8):
        w = a * math.pi / 4
        g[(int(CX + math.cos(w) * 5.6), int(10 + math.sin(w) * 5.6))] = 'n'
    grat(g)


def w_speer(g):
    schaft(g, 10, 47)
    vieleck(g, [(CX, 0), (CX + 2.8, 5), (CX + 1.6, 10), (CX - 1.6, 10), (CX - 2.8, 5)])
    grat(g)
    rechteck(g, int(CX) - 1, 10, int(CX), 11, 'Y')


def w_hellebarde(g):
    schaft(g, 6, 47)
    vieleck(g, [(CX, 0), (CX + 1.6, 4), (CX + 1, 8), (CX - 1, 8), (CX - 1.6, 4)])
    vieleck(g, [(37, 7), (32, 5), (30, 9), (31, 15), (37, 13)])
    vieleck(g, [(39, 9), (43, 10), (39, 12)], 'm')
    grat(g)


def w_dreizack(g):
    schaft(g, 10, 47)
    rechteck(g, 33, 9, 43, 10, 'M')
    for x in (33, int(CX) - 1, 42):
        rechteck(g, x, 2 if x == int(CX) - 1 else 4, x + 1, 9, 'M')
        vieleck(g, [(x - 0.5, 4 if x != int(CX) - 1 else 2), (x + 1, 0 if x == int(CX) - 1 else 2), (x + 2.5, 4 if x != int(CX) - 1 else 2)])
    grat(g)


def w_stab(g):
    schaft(g, 8, 47)
    for y in (16, 27):  # Knoten
        rechteck(g, int(CX) - 2, y, int(CX) + 1, y, 'W')
    kreis(g, CX, 5, 3.4, 'G')
    kreis(g, CX - 1, 4, 1.2, 'w')
    for (x, y) in ((CX - 2.5, 8), (CX + 1.5, 8)):  # Fassung
        g[(int(x), int(y))] = 'Y'


def w_bogen(g):
    for y in range(4, 45):
        t = (y - 24) / 20
        x = CX + 4.5 * (1 - t * t) - 1
        for xx in (int(x), int(x) + 1):
            g[(xx, y)] = 'W'
    for y in range(5, 44):  # Sehne
        g[(int(CX) - 2, y)] = 'w'
    rechteck(g, int(CX) + 2, 21, int(CX) + 4, 27, 'k')


def w_gewehr(g):
    rechteck(g, int(CX) - 1, 4, int(CX), 30, 'M')
    rechteck(g, int(CX) - 1, 4, int(CX) - 1, 4, 'n')
    vieleck(g, [(CX - 2, 28), (CX + 2, 28), (CX + 3.5, 46), (CX - 2.5, 46)], 'W')
    rechteck(g, int(CX) - 2, 30, int(CX) + 1, 31, 'Y')
    grat(g)


def w_hackbeil(g):
    rechteck(g, int(CX) - 1, 26, int(CX), 40, 'k')
    vieleck(g, [(CX - 2, 26), (CX - 2, 8), (CX + 6, 6), (CX + 7, 22), (CX + 2, 26)])
    g[(int(CX) + 3, 10)] = 'o'
    grat(g)


def w_spitzhacke(g):
    schaft(g, 9, 46)
    vieleck(g, [(29, 13), (34, 8), (CX, 7), (42, 8), (47, 13), (42, 11), (CX, 11), (34, 11)])
    grat(g)


def w_zauberstab(g):
    rechteck(g, int(CX) - 1, 24, int(CX), 38, 'W')
    kreis(g, CX, 22, 1.8, 'G')
    for (u, v) in ((0, -3), (0, 3), (-3, 0), (3, 0)):
        g[(int(CX + u), int(22 + v))] = 'G'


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
