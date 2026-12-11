"""Schmuck der Charakterbilder im 48er-Raster neu zeichnen – Florens, 11.12.: „Und dann Schmuck“.

Halsketten (Gold, Eisen), Amulett, Ohrringe, goldene Schulterstücke, Schädel auf der Schulter und der hohe Kragen der
Dunkelelfen – bisher aus dem 32er-Raster vergrößert, hier für 48 Punkte gezeichnet: Kettenglieder einzeln, Perlen mit
Glanzpunkt, Fassungen um Edelsteine, Schädel mit Augenhöhlen und Zähnen. Lage wie im groben Vorbild (× 1,5).
Ausgabe: volle Zeilen (48 Zeichen) nach src/kern/ui/40-chrpix-schmuck.js (ERZEUGT – dort nicht von Hand ändern);
eingesetzt von cpxZierFein (40-chrpix-fein.js) für Zier (p.x) und Aufsatz (p.top) – Teile mit f48 aus anderen Dateien
(z. B. die Krone aus huete.py) nimmt cpxZierFein ebenso.
Aufruf:  python3 tools/portraet/schmuck.py [bild.png]"""
import math, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from huete import Hut, N, W, MITTE  # noqa: E402


def bogen(y_rand, y_mitte, x_rand):
    """Kettenbogen: y je x von außen (x_rand) zur Mitte, durchhängend"""
    def y(x):
        t = (MITTE - x) / (MITTE - x_rand)
        return y_mitte - (y_mitte - y_rand) * t * t
    return y


def s_halskette():
    h = Hut()
    y = bogen(30, 34, 14)
    for x in range(14, W):
        yy = int(round(y(x)))
        h.p(x, yy, 'Y' if x % 2 == 0 else 'y')
        if x % 2 == 0:
            h.p(x, yy - 1, 'w' if x % 4 == 0 else 'Y')
    h.juwel(23, 35, 'A')
    h.p(23, 36, 'a')
    return h


def s_eisenkette():
    h = Hut()
    y = bogen(30, 35, 13)
    for x in range(13, W):
        yy = int(round(y(x)))
        glied = (x // 2) % 2
        h.p(x, yy, 'M' if glied else 'n')
        h.p(x, yy - 1, 'M' if glied and x % 2 == 0 else 'm' if glied else '.')
        if not glied:
            h.weg(x, yy - 1)
    return h


def s_amulett():
    h = Hut()
    for i, x in enumerate(range(15, 23)):  # Band
        h.p(x, 31 + i * 0.75, 'W')
    for (x, y) in ((22, 36), (23, 36), (21, 37), (21, 38), (22, 39), (23, 39)):  # Fassung
        h.p(x, y, 'Y')
    for (x, y) in ((22, 37), (23, 37), (22, 38), (23, 38)):
        h.p(x, y, 'G')
    h.p(22, 37, 'w')
    h.p(23, 40, 'y')
    return h


def s_ohrring():
    h = Hut()
    for (x, y) in ((10, 23), (9, 24), (11, 24), (9, 25), (11, 25), (10, 26)):
        h.p(x, y, 'Y')
    h.p(10, 27, 'A')
    h.p(9, 24, 'w')
    return h


def s_schultergold():
    h = Hut()
    for y in range(29, 37):
        for x in range(0, 13):
            d = ((x - 6) / 6.5) ** 2 + ((y - 32.5) / 4) ** 2
            if d <= 1:
                h.p(x, y, 'Y' if (y < 32 and x < 9) else 'y')
    for x in range(1, 12, 2):  # Fransen
        for y in (37, 38):
            h.p(x, y, 'Y' if y == 37 else 'y')
    for (x, y) in ((3, 31), (6, 30), (9, 31)):
        h.p(x, y, 'w')
    h.juwel(5, 33, 'X', True)
    return h


def s_schaedelschulter():
    """nur links: kleiner Schädel auf der Schulter"""
    h = Hut()
    for y in range(28, 36):
        for x in range(1, 10):
            d = ((x - 5) / 4.2) ** 2 + ((y - 31) / 3.6) ** 2
            if d <= 1:
                h.p(x, y, 'B' if x < 6 else 'b')
    for (x, y) in ((3, 31), (4, 31), (6, 31), (7, 31), (3, 32), (7, 32)):  # Augenhöhlen
        h.p(x, y, 'o')
    h.p(5, 33, 'o')
    for x in range(3, 8):  # Zähne
        h.p(x, 35, 'w' if x % 2 else 'o')
    h.p(2, 29, 'w')
    h.einseitig = True
    return h


def s_kragen_de():
    h = Hut()
    h.strich([(9, 34), (5, 27), (2, 21), (1, 19)], 3.4, 1, 'Q', dunkel='q')
    h.strich([(12, 34), (8, 29), (5, 23)], 2.4, 1, 'Q', dunkel='q')
    h.strich([(10, 34), (6, 28), (3, 22)], 1, 1, 'Y')
    for y in (34, 35):
        for x in range(1, 13):
            h.p(x, y, 'Y' if y == 34 else 'y')
    return h


def s_brille():
    """Schutzbrille auf die Stirn geschoben (Florens, 11.12.: Bild 12 und 13 „merkwürdige Augen“ – die grobe Brille lag
    als Band mit Glasstreifen über den Augen): zwei runde Gläser mit Metallfassung und Glanz, Steg, Lederriemen um den
    Kopf; die Augen bleiben frei."""
    h = Hut()
    for x in range(10, 16):  # Riemen (nicht über den Kopf hinaus)
        h.p(x, 12, 'W')
        h.p(x, 13, 'k')
    cx, cy = 18.5, 12.5
    for y in range(9, 17):
        for x in range(14, 24):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d <= 3.6:
                h.p(x, y, ('M' if y < cy else 'n') if d > 2.4 else 'G')
    h.p(17, 11, 'w')  # Glanz
    h.p(18, 11, 'w')
    for x in range(22, 24):  # Steg
        h.p(x, 12, 'M')
        h.p(x, 13, 'n')
    return h


SCHMUCK = {
    'necklace': s_halskette, 'chainNeck': s_eisenkette, 'amulet': s_amulett, 'earring': s_ohrring,
    'schulterGold': s_schultergold, 'skullPauldron': s_schaedelschulter, 'kragenDe': s_kragen_de,
    'goggles': s_brille,
}


def fertig(h):
    if getattr(h, 'einseitig', False):
        g = dict(h.g)
        rand = {}
        for (x, y), ch in g.items():
            for (u, v) in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                q = (x + u, y + v)
                if q not in g and 0 <= q[0] < N:
                    rand[q] = 'o'
        g.update(rand)
        ys = sorted({y for (_, y) in g})
        return ys[0], [''.join(g.get((x, y), '.') for x in range(N)) for y in range(ys[0], ys[-1] + 1)]
    return h.fertig()


def js():
    out = ['/* Autobattler · Schmuck der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/schmuck.py – nicht von',
           '   Hand ändern. Volle Zeilen (48 Zeichen); ersetzt im feinen Bild den groben Schmuck (40-chrpix-fein.js, cpxZierFein). */']
    for k, fn in SCHMUCK.items():
        y0, L = fertig(fn())
        out.append(f'if (CPX_ART.{k}) CPX_ART.{k}.f48 = {{ y: {y0}, L: [\n' + ',\n'.join(f"  '{r}'" for r in L) + '\n] };')
    return '\n'.join(out) + '\n'


def vorschau(datei, s=6):
    from PIL import Image
    F = {'M': (200, 204, 214), 'm': (150, 156, 170), 'n': (96, 100, 114), 'o': (18, 12, 12), 'W': (106, 74, 44),
         'A': (200, 60, 50), 'a': (140, 42, 36), 'Y': (232, 192, 80), 'y': (160, 122, 40), 'B': (224, 212, 184),
         'b': (154, 140, 112), 'w': (240, 236, 226), 'X': (200, 40, 60), 'G': (120, 220, 120), 'Q': (60, 52, 72),
         'q': (38, 34, 44)}
    im = Image.new('RGB', (len(SCHMUCK) * 50 * s, 30 * s), (60, 66, 80))
    for i, k in enumerate(SCHMUCK):
        y0, L = fertig(SCHMUCK[k]())
        for j, row in enumerate(L):
            for x, ch in enumerate(row):
                if ch != '.':
                    yy = y0 + j - 18
                    im.paste(F.get(ch, (255, 0, 255)), (i * 50 * s + x * s, yy * s, i * 50 * s + (x + 1) * s, (yy + 1) * s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-schmuck.js')
    open(ziel, 'w').write(js())
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Schmuck:', ', '.join(SCHMUCK))
