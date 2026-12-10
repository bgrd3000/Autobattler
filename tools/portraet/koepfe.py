"""Köpfe der Charakterbilder im feinen Raster (64 × 64) erzeugen – Florens, 10.12.: „die gesichter an den von mir
hochgeladenen paketen orientieren und neu zeichnen“ (Vorbild: Wyrmsun-Porträts, eigene Zeichnung).

Jeder Kopf entsteht aus wenigen Maßen (Umriss als Halbbreite je Zeile, Augen, Nase, Mund, Ohren, Zeichen des Volkes)
und wird als linke Bildhälfte (32 Zeichen je Zeile, Farbrollen wie in 40-chrpix-art.js) nach
src/kern/ui/40-chrpix-koepfe.js geschrieben (ERZEUGT – dort nicht von Hand ändern). Die Feinstufe (40-chrpix-fein.js)
schattiert Haut und Haar danach in vielen Tonstufen und malt Augenweiß, Iris und Lippen.

Aufruf:  python3 tools/portraet/koepfe.py            schreibt die JS-Datei
         python3 tools/portraet/koepfe.py bild.png   dazu eine Vorschau aller Köpfe (8-fach)
Neuer Kopf: Eintrag in KOEPFE (Name = Kopf-Baustein aus CPX_ART, der fein ersetzt wird)."""
import sys, os

W = 32  # halbe Breite
MITTE = 31.5


def lin(knoten, y):
    """Halbbreite in Zeile y aus Stützstellen [(y, w), …] (linear)."""
    if y < knoten[0][0] or y > knoten[-1][0]:
        return None
    for (y0, w0), (y1, w1) in zip(knoten, knoten[1:]):
        if y0 <= y <= y1:
            return w0 + (w1 - w0) * (y - y0) / max(1, y1 - y0)
    return None


class Kopf:
    def __init__(s):
        s.g = {}

    def setze(s, x, y, ch, nur_innen=False):
        if 0 <= x < W and 0 <= y < 64:
            if nur_innen and s.g.get((x, y)) not in ('S', 's', 'z'):
                return
            s.g[(x, y)] = ch

    def innen(s, x, y):
        return s.g.get((x, y)) is not None

    def zeilen(s):
        ys = sorted({y for (_, y) in s.g})
        y0, y1 = ys[0], ys[-1]
        return y0, [''.join(s.g.get((x, y), '.') for x in range(W)) for y in range(y0, y1 + 1)]


def male(m):
    k = Kopf()
    # Umriss
    for y in range(64):
        w = lin(m['umriss'], y)
        if w is None:
            continue
        for x in range(W):
            if MITTE - x <= w:
                k.g[(x, y)] = 'S'
    # Hals
    for y in range(m['hals'][0], m['hals'][1] + 1):
        for x in range(W):
            if MITTE - x <= m['hals'][2] and (x, y) not in k.g:
                k.g[(x, y)] = 'z' if y < m['hals'][0] + 3 else 's'
    # Ohren: Liste von Punkten (Spalte, Zeile) als gefüllte Form
    for (x0, y0, x1, y1) in m.get('ohr', []):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if (x, y) not in k.g:
                    k.g[(x, y)] = 's'
    for (xs, y) in m.get('ohrspitze', []):  # Elfen-/Goblinohren: Zeile y von Spalte xs bis an den Kopf
        for x in range(xs, W):
            if (x, y) in k.g and k.g[(x, y)] == 'S':
                break
            k.g[(x, y)] = 'S' if (x, y - 1) in k.g else 's'
    ex, ey = m['auge']
    # Schläfe und Kiefer im Schatten (Rand der Fläche)
    rand = lambda x, y: any((x + u, y + v) not in k.g and x + u < W for u, v in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    for (x, y), ch in list(k.g.items()):
        if ch == 'S' and y > m['kiefer'] and rand(x, y):
            k.g[(x, y)] = 's'
    # Augenhöhle
    rx, ry = m.get('hoehle', (3.6, 2.4))
    for y in range(ey - 4, ey + 4):
        for x in range(ex - 5, ex + 6):
            d = ((x - ex - 0.5) / rx) ** 2 + ((y - ey - 0.3) / ry) ** 2
            if d <= 1 and k.g.get((x, y)) == 'S':
                k.g[(x, y)] = 'z' if y < ey else 's'
    # Braue: Liste (dx, dy) relativ zum Auge
    for (dx, dy) in m['braue']:
        k.setze(ex + dx, ey + dy, m.get('braue_farbe', 'j'))
    # Auge (2 × 2; Weiß, Lid, Iris malt die Feinstufe)
    for u in (0, 1):
        for v in (0, 1):
            k.setze(ex + u, ey + v, 'e')
    # Tränensack / Falten unter dem Auge
    for (dx, dy, ch) in m.get('zeichen', []):
        k.setze(ex + dx if dx is not None else 0, ey + dy, ch, nur_innen=True)
    # Nase: Rücken hell, Flanke im Schatten, Spitze, Nasenloch, Schatten darunter
    ny, nb = m['nase']  # Zeile der Spitze, halbe Breite
    for y in range(ey + 1, ny):
        k.setze(31 - nb, y, 's', True)
    for x in range(31 - nb - 1, 32):
        k.setze(x, ny, 'S', True)
    k.setze(31 - nb - 1, ny, 's', True)
    k.setze(31 - nb, ny + 1, 'z', True)
    k.setze(31 - nb + 1, ny + 1, 'o')
    for x in range(31 - nb + 2, 32):
        k.setze(x, ny + 1, 's', True)
    for x in range(31 - nb, 32):
        k.setze(x, ny + 2, 's', True)
    # Falte Nase–Mund
    my, mb = m['mund']
    for i, y in enumerate(range(ny + 1, my)):
        k.setze(31 - nb - 2 - (1 if i > 1 else 0), y, 's', True)
    # Mund: Lippenlinie und Unterlippe (die Feinstufe färbt)
    for x in range(31 - mb, 32):
        k.setze(x, my, 'r')
    for x in range(31 - mb + 2, 32):
        k.setze(x, my + 1, 'r')
    if m.get('lippen'):
        for x in range(31 - mb + 1, 32):
            k.setze(x, my - 1, 'r')
    # Kinn
    for x in range(28, 32):
        k.setze(x, my + 3, 's', True)
    # Eigenes des Volkes: Hauer, Zähne …
    for (x, y, ch) in m.get('extra', []):
        k.setze(x, y, ch)
    # Umrisslinie (innen am Rand; zur Mitte hin nicht)
    for (x, y) in list(k.g):
        if any((x + u, y + v) not in k.g for u, v in ((-1, 0), (0, 1), (0, -1))) or (x + 1 < W and (x + 1, y) not in k.g):
            if k.g[(x, y)] in ('S', 's', 'z'):
                k.g[(x, y)] = 'o'
    return k


# Maße der Köpfe. umriss: (Zeile, Halbbreite) – Scheitel oben bei 10, Kinn bei 41–43 (wie die groben Köpfe ×2)
MANN = dict(
    umriss=[(10, 5), (11, 9), (12, 12), (14, 14.5), (17, 16), (22, 16.5), (26, 16.5), (30, 16), (34, 14.5), (37, 12.5), (40, 9.5), (42, 6)],
    hals=(40, 47, 7.5), kiefer=33, auge=(23, 25), hoehle=(3.8, 2.4),
    braue=[(-3, -3), (-2, -3), (-1, -3), (0, -3), (1, -3), (2, -3), (-1, -4), (0, -4), (1, -4)],
    nase=(31, 2), mund=(35, 5),
    ohr=[(13, 23, 15, 31)],
    zeichen=[(-1, 3, 's'), (0, 3, 's'), (1, 3, 's')])
KOEPFE = {
    'headMan': MANN,
    'headWoman': dict(MANN,
        umriss=[(10, 5), (11, 9), (12, 12), (14, 14), (17, 15.5), (22, 15.5), (26, 15.5), (30, 14.5), (34, 12.5), (37, 10), (40, 7), (41, 5)],
        hals=(39, 47, 6.5), kiefer=34, braue=[(-3, -3), (-2, -4), (-1, -4), (0, -4), (1, -4), (2, -3)],
        nase=(31, 1), mund=(35, 4), lippen=True, zeichen=[(-2, -1, 'o'), (2, -1, 'o')]),
    'headElf': dict(MANN,
        umriss=[(10, 5), (11, 8), (12, 11), (14, 13.5), (17, 14.5), (22, 15), (26, 15), (30, 14), (34, 12), (37, 9.5), (40, 7), (42, 5)],
        hals=(40, 47, 6.5), kiefer=32, auge=(24, 25), hoehle=(3.6, 2),
        braue=[(-3, -2), (-2, -3), (-1, -3), (0, -3), (1, -4), (2, -4)],
        nase=(31, 1), mund=(35, 4), ohr=[],
        ohrspitze=[(4, 16), (5, 17), (6, 18), (7, 19), (8, 20), (9, 21), (10, 22), (11, 23), (12, 24), (13, 25), (14, 26), (15, 27)]),
    'headElfW': None,  # unten aus headElf
    'headDwarf': dict(MANN,
        umriss=[(10, 5), (11, 10), (12, 13), (14, 15.5), (17, 17), (22, 18), (26, 18), (30, 17.5), (34, 16), (37, 14), (40, 10), (42, 7)],
        hals=(40, 47, 9), kiefer=31, auge=(22, 26), hoehle=(3.6, 2.2),
        braue=[(-4, -3), (-3, -4), (-2, -4), (-1, -4), (0, -4), (1, -4), (2, -3), (3, -3), (-3, -3), (-2, -3), (-1, -3), (0, -3), (1, -3)],
        braue_farbe='H', nase=(32, 3), mund=(36, 5), ohr=[(11, 23, 13, 31)]),
    'headOrc': dict(MANN,
        umriss=[(10, 5), (11, 10), (12, 13), (14, 16), (17, 17.5), (22, 18.5), (26, 19), (30, 19), (34, 18.5), (37, 17), (40, 14), (42, 10)],
        hals=(40, 47, 11), kiefer=30, auge=(22, 26), hoehle=(3.4, 2),
        braue=[(-4, -2), (-3, -2), (-2, -2), (-1, -2), (0, -2), (1, -2), (2, -2), (-3, -3), (-2, -3), (-1, -3), (0, -3), (1, -3), (2, -3)],
        braue_farbe='z', nase=(31, 3), mund=(37, 8), ohr=[(9, 21, 12, 27)],
        extra=[(25, 34, 'w'), (25, 35, 'w'), (26, 35, 'w'), (25, 36, 'w'), (26, 36, 'w'), (28, 36, 'w'), (30, 36, 'w')]),
    'headGoblin': dict(MANN,
        umriss=[(12, 5), (13, 9), (14, 12), (16, 14), (20, 15), (25, 15), (29, 14), (33, 12), (36, 10), (39, 7), (41, 5)],
        hals=(39, 47, 6), kiefer=31, auge=(24, 26), hoehle=(3.4, 2),
        braue=[(-3, -3), (-2, -3), (-1, -2), (0, -2), (1, -1)], braue_farbe='z',
        nase=(32, 2), mund=(35, 7), ohr=[],
        ohrspitze=[(1, 20), (2, 21), (3, 22), (5, 23), (7, 24), (9, 25), (11, 26), (13, 27)],
        extra=[(26, 35, 'w'), (28, 35, 'w'), (30, 35, 'w')]),
}
KOEPFE['headElfW'] = dict(KOEPFE['headElf'],
    umriss=[(10, 5), (11, 8), (12, 11), (14, 13.5), (17, 14.5), (22, 14.5), (26, 14.5), (30, 13.5), (34, 11.5), (37, 9), (40, 6.5), (41, 5)],
    braue=[(-3, -3), (-2, -4), (-1, -4), (0, -4), (1, -4), (2, -3)], lippen=True, zeichen=[(-2, -1, 'o'), (2, -1, 'o')])
# Abwandlungen der Menschen: alt (Falten, hohle Wangen), jung (glatt), hager, breit
KOEPFE['headOld'] = dict(MANN, zeichen=MANN['zeichen'] + [(-2, 4, 's'), (-1, 4, 's'), (None, -8, 's'), (None, -10, 's')] +
    [(x, -9, 's') for x in range(-3, 6)] + [(-4, 7, 's'), (-4, 8, 's'), (-3, 9, 's')])
KOEPFE['headYoung'] = dict(MANN, umriss=[(10, 5), (11, 9), (12, 12), (14, 14.5), (17, 15.5), (22, 16), (26, 16), (30, 15), (34, 13), (37, 11), (40, 8), (41, 5)],
    zeichen=[], mund=(35, 4), braue=MANN['braue'][:6])
KOEPFE['headGaunt'] = dict(MANN, umriss=[(10, 5), (11, 8), (12, 11), (14, 13.5), (17, 15), (22, 15), (26, 14.5), (30, 13.5), (34, 12), (37, 10.5), (40, 8), (42, 5)],
    zeichen=MANN['zeichen'] + [(-4, 6, 'z'), (-4, 7, 'z'), (-3, 8, 'z'), (-3, 9, 's')])
KOEPFE['headBroad'] = dict(MANN, umriss=[(10, 6), (11, 10), (12, 13), (14, 15.5), (17, 17), (22, 18), (26, 18), (30, 18), (34, 17), (37, 15), (40, 12), (42, 8)],
    hals=(40, 47, 10), nase=(31, 3), mund=(35, 6), auge=(22, 25))


def js(koepfe):
    out = ['/* Autobattler · Köpfe der Charakterbilder im feinen Raster (64 × 64), ERZEUGT von tools/portraet/koepfe.py –',
           '   nicht von Hand ändern. Vorbild: Wyrmsun-Porträts (Florens, 10.12.), eigene Zeichnung. Je Kopf die linke Hälfte',
           '   (32 Zeichen, gespiegelt); ersetzt im feinen Raster den groben Baustein gleichen Namens (40-chrpix-fein.js, f64). */']
    for name, m in koepfe.items():
        y0, L = male(m).zeilen()
        out.append(f"if (CPX_ART.{name}) CPX_ART.{name}.f64 = {{ y: {y0}, L: [")
        out.append(',\n'.join(f"  '{r}'" for r in L))
        out.append('] };')
    return '\n'.join(out) + '\n'


def vorschau(koepfe, datei):
    from PIL import Image
    F = {'S': (214, 170, 136), 's': (170, 128, 100), 'z': (120, 84, 66), 'o': (18, 12, 12), 'e': (80, 140, 220), 'r': (120, 40, 40),
         'j': (60, 40, 30), 'H': (150, 90, 40), 'w': (232, 224, 208)}
    n = len(koepfe)
    im = Image.new('RGB', (n * 66 * 8, 64 * 8), (30, 34, 40))
    for i, (name, m) in enumerate(koepfe.items()):
        k = male(m)
        for (x, y), ch in k.g.items():
            for xx in (x, 63 - x):
                c = F.get(ch, (255, 0, 255))
                for u in range(8):
                    for v in range(8):
                        im.putpixel((i * 66 * 8 + xx * 8 + u, y * 8 + v), c)
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-koepfe.js')
    open(ziel, 'w').write(js(KOEPFE))
    if len(sys.argv) > 1:
        vorschau(KOEPFE, sys.argv[1])
    print('Köpfe:', ', '.join(KOEPFE))
