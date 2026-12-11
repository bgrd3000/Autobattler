"""Köpfe der Charakterbilder im 48er-Raster neu zeichnen – Florens, 10.12.: „die gesichter an den von mir hochgeladenen
paketen orientieren und neu zeichnen“ (Vorbild: Wyrmsun-Porträts, eigene Zeichnung), 22:05: „48, aber neu zeichnen.“

Die Bilder sind 48 × 48 (40-chrpix-fein.js, CPX_FEIN.n). Alle anderen Teile werden aus dem 32er-Raster gehoben; die
Köpfe dagegen werden hier für 48 Punkte gezeichnet – aus wenigen Maßen (Umriss als Halbbreite je Zeile, Augen, Brauen,
Nase, Mund, Ohren, Zeichen des Volkes). Ausgabe: linke Bildhälfte (24 Zeichen je Zeile, Farbrollen wie in
40-chrpix-art.js) nach src/kern/ui/40-chrpix-koepfe.js (ERZEUGT – dort nicht von Hand ändern). Die Feinstufe schattiert
Haut und Haar danach in Tonstufen und malt Augenweiß, Iris und Lippen.

Aufruf:  python3 tools/portraet/koepfe.py            schreibt die JS-Datei
         python3 tools/portraet/koepfe.py bild.png   dazu eine Vorschau aller Köpfe (10-fach)
Neuer Kopf: Eintrag in KOEPFE (Name = Kopf-Baustein aus CPX_ART, der im feinen Bild ersetzt wird)."""
import sys, os

N = 48
W = N // 2  # halbe Breite
C = W - 1   # letzte Spalte vor der Mitte
MITTE = W - 0.5
HAUT = ('S', 's', 'z', 'I', 'u')  # I Glanzlicht, u warme Wange (Feinstufe: Hautgruppe)


def lin(knoten, y):
    """Halbbreite in Zeile y aus Stützstellen [(y, w), …] (linear)."""
    if y < knoten[0][0] or y > knoten[-1][0]:
        return None
    for (y0, w0), (y1, w1) in zip(knoten, knoten[1:]):
        if y0 <= y <= y1:
            return w0 + (w1 - w0) * (y - y0) / max(1, y1 - y0)


def plastik(g, m, setze):
    """Flächen des Gesichts (Florens' Vorlagen 11.12., Pixel-Portraits – nur das Prinzip): Licht von vorn oben, die
    Seitenflächen (Schläfen, Wangen, Kiefer) als breites Schattenband, die Schläfe eingezogen; Stirnmitte, Nasenrücken und
    Wangenknochen im Glanzlicht (I), darunter warme Wangen (u); Falte von der Nase zum Mundwinkel, Schatten unter der
    Unterlippe."""
    ex, ey = m['auge']
    ny, nb = m['nase']
    my, mb = m['mund']
    for y in range(ey - 6, m['kiefer'] + 8):
        rand = next((x for x in range(W) if g.get((x, y)) in HAUT), None)
        if rand is None:
            continue
        for x in range(rand, min(W, rand + 3)):
            if g.get((x, y)) == 'S':
                g[(x, y)] = 'z' if (x == rand + 1 and ey - 3 <= y <= ey + 1) or (x == rand and y > ey) else 's'
    for y in range(ey - 9, ey - 3):  # Stirn
        for x in range(C - 2 + (1 if y in (ey - 9, ey - 4) else 0), W):
            setze(x, y, 'I', True)
    for y in range(ey + 1, ny):  # Nasenrücken
        setze(C, y, 'I', True)
    for (dx, dy, ch) in ((-1, 2, 'I'), (0, 2, 'I'), (1, 3, 'I'), (-1, 3, 'u'), (0, 3, 'u'), (0, 4, 'u'), (1, 4, 'u'),
                         (2, 4, 'u')):  # Wangenknochen, Wange
        if ch == 'u' and not m.get('roete', True):
            continue
        setze(ex + dx, ey + dy, ch, True)
    if m.get('falte', True):  # Nase–Mund
        x0, x1 = C - nb - 1, C - mb - 1
        for i, y in enumerate(range(ny + 1, my)):
            setze(round(x0 + (x1 - x0) * (i + 1) / max(1, my - ny - 1)), y, 's', True)
    for x in range(C - mb + 2, W):  # unter der Unterlippe
        setze(x, my + 2, 's', True)


def male(m):
    g = {}

    def setze(x, y, ch, nur_haut=False):
        if 0 <= x < W and 0 <= y < N and (not nur_haut or g.get((x, y)) in HAUT):
            g[(x, y)] = ch

    for y in range(N):
        w = lin(m['umriss'], y)
        if w is not None:
            for x in range(W):
                if MITTE - x <= w:
                    g[(x, y)] = 'S'
    h0, h1, hw = m['hals']
    for y in range(h0, h1 + 1):
        for x in range(W):
            if MITTE - x <= hw and (x, y) not in g:
                g[(x, y)] = 'z' if y < h0 + 2 else 's'
    for (x0, y0, x1, y1) in m.get('ohr', []):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                g.setdefault((x, y), 's')
    for (xs, y) in m.get('ohrspitze', []):  # spitze Ohren: Zeile y ab Spalte xs bis an den Kopf
        for x in range(xs, W):
            if g.get((x, y)) == 'S':
                break
            g[(x, y)] = 'S' if (x, y - 1) in g else 's'
    # Kiefer und Schläfen am Rand im Schatten
    def am_rand(x, y):
        return any((x + u, y + v) not in g for u, v in ((-1, 0), (0, 1)))
    for (x, y), ch in list(g.items()):
        if ch == 'S' and y > m['kiefer'] and am_rand(x, y):
            g[(x, y)] = 's'
    ex, ey = m['auge']
    if m.get('plastik', True):
        plastik(g, m, setze)
    # Augenhöhle: Schatten unter der Braue und um das Auge
    for (dx, dy) in m.get('hoehle', [(-1, -1), (0, -1), (1, -1), (2, -1), (-1, 1), (0, 1), (1, 1), (2, 1)]):
        setze(ex + dx, ey + dy, 'z' if dy < 0 else 's', True)
    # Braue: (dx, dy) in braue_farbe, oder (dx, dy, Zeichen) mit eigener Farbe (buschige Zwergenbrauen mit Schattenkante)
    for b in m['braue']:
        setze(ex + b[0], ey + b[1], b[2] if len(b) > 2 else m.get('braue_farbe', 'j'))
    # Auge: Iris 2 × 1 (Weiß, Lid und Pupille malt die Feinstufe)
    setze(ex, ey, 'e')
    setze(ex + 1, ey, 'e')
    for (dx, dy, ch) in m.get('zeichen', []):
        setze(ex + dx, ey + dy, ch, True)
    # Nase: Flanke im Schatten, Spitze hell, Nasenflügel, Nasenloch, Schatten darunter
    ny, nb = m['nase']
    for y in range(ey + 1, ny):
        setze(C - nb, y, 's', True)
    setze(C - nb - 1, ny, 's', True)
    for x in range(C - nb, W):
        setze(x, ny, 'S', True)
    setze(C - nb, ny + 1, 'o')
    for x in range(C - nb + 1, W):
        setze(x, ny + 1, 'z', True)
    # Falte Nase–Mund
    my, mb = m['mund']
    if m.get('falte', True):
        setze(C - nb - 1, ny + 1, 's', True)
    # Mund: Lippenlinie, darunter die Unterlippe (die Feinstufe färbt beides)
    for x in range(C - mb, W):
        setze(x, my, 'r')
    for x in range(C - mb + 2, W):
        setze(x, my + 1, 'r')
    if m.get('lippen'):
        for x in range(C - mb + 2, W):
            setze(x, my - 1, 'r')
    if m.get('kinn'):
        for x in range(C - 1, W):
            setze(x, my + 3, 's', True)
    for (x, y, ch) in m.get('extra', []):
        setze(x, y, ch)
    # Umrisslinie innen am Rand (zur Bildmitte hin nicht)
    for (x, y) in list(g):
        if g[(x, y)] in HAUT and any((x + u, y + v) not in g for u, v in ((-1, 0), (0, 1), (0, -1))):
            g[(x, y)] = 'o'
    # hohe Elfenohren (Florens, 10.12.: „die elfenohren sollten nach oben gehen“): Zeile y von x0 bis x1, x1=None bis an den Kopf;
    # nach der Umrisslinie gemalt, damit das schmale Ohr Haut bleibt (den Umriss außen zieht cpxFinish); außen Schatten, innen Falte
    for (y, x0, x1) in m.get('ohr_hoch', []):
        x = x0
        while x < W and (x1 is None or x <= x1) and (x, y) not in g:
            g[(x, y)] = 's' if x == x0 else 'z' if x == x0 + 1 and 13 <= y <= 20 else 'S'
            x += 1
    ys = sorted({y for (_, y) in g})
    return ys[0], [''.join(g.get((x, y), '.') for x in range(W)) for y in range(ys[0], ys[-1] + 1)]


# Maße: Scheitel bei 7–8, Augen bei 19, Mund bei 26, Kinn bei 31–32 (wie die groben Köpfe × 1,5)
MANN = dict(
    umriss=[(7, 3), (8, 6), (9, 8), (11, 10), (14, 11.5), (19, 12), (23, 11.5), (25, 11), (27, 10), (29, 8), (31, 5.5), (32, 4)],
    hals=(30, 35, 5.5), kiefer=24, auge=(18, 19),
    braue=[(-2, -3), (-1, -3), (0, -3), (1, -3), (-1, -2), (0, -2), (1, -2), (2, -2), (3, -2)], braue_farbe='h',
    nase=(23, 1), mund=(26, 3), ohr=[(10, 17, 11, 23)],
    zeichen=[(0, 2, 's'), (1, 2, 's')])
KOEPFE = {
    'headMan': MANN,
    'headWoman': dict(MANN,
        umriss=[(7, 3), (8, 6), (9, 8), (11, 9.5), (14, 11), (19, 11.5), (23, 10.5), (25, 9.5), (27, 8), (29, 6), (31, 3.5)],
        hals=(29, 35, 4.5), kiefer=25, braue=[(-2, -2), (-1, -3), (0, -3), (1, -3), (2, -3), (3, -2)], braue_farbe='h',
        nase=(23, 0), mund=(26, 2), lippen=True, zeichen=[(-1, 0, 'o')]),
    'headElf': dict(MANN,
        umriss=[(7, 3), (8, 5), (9, 6), (11, 7), (14, 7.5), (18, 8), (21, 7.5), (23, 6.5), (25, 5.5), (27, 4), (29, 2.5), (31, 1), (32, 0.5)],
        hals=(32, 35, 2.5), kiefer=21, auge=(19, 19),
        braue=[(-1, -1), (0, -2), (1, -2), (2, -3)],
        nase=(22, 0), mund=(25, 2), ohr=[], ohrspitze=[],
        ohr_hoch=[(7, 11, 11), (8, 11, 12), (9, 11, 12), (10, 11, 13), (11, 11, 13), (12, 11, 14), (13, 12, 14), (14, 12, 15),
                  (15, 12, 15), (16, 13, None), (17, 13, None), (18, 13, None), (19, 14, None), (20, 14, None), (21, 15, None)]),
    'headDwarf': dict(MANN,
        umriss=[(7, 3), (8, 7), (9, 10), (11, 12), (14, 13), (19, 13.5), (23, 13.5), (26, 12), (28, 10.5), (30, 8), (32, 5)],
        hals=(30, 35, 7), kiefer=23, auge=(16, 20),
        # buschige, überhängende Brauen (Florens 10.12.: Zwerg mit großem Bart brauchte sichtbare Brauen)
        braue=[(-4, -4), (-3, -4), (-4, -3), (-3, -3), (-2, -3), (-1, -3), (0, -3), (1, -3), (2, -3),
               (-3, -2), (-2, -2), (-1, -2), (0, -2), (1, -2), (2, -2), (3, -2),
               (-2, -1, 'h'), (-1, -1, 'h'), (0, -1, 'h'), (1, -1, 'h'), (2, -1, 'h'), (3, -1, 'h')],
        braue_farbe='H', nase=(24, 2), mund=(27, 3), ohr=[(8, 17, 10, 23)]),
    # Ork (Florens' Vorlagen 23:43, nur Anregung): schmale Stirn, breiter, vorspringender Unterkiefer, schwerer Brauenwulst mit
    # tief liegenden Augen, breite flache Nase, Hauer aus dem Unterkiefer, spitze Ohren schräg nach oben
    'headOrc': dict(MANN, roete=False,
        umriss=[(7, 3), (8, 6), (9, 8.5), (11, 10.5), (14, 12), (17, 13), (20, 13.5), (23, 14.5), (26, 15), (28, 14.5),
                (30, 12.5), (32, 9), (33, 6)],
        hals=(31, 36, 9), kiefer=22, auge=(17, 20),
        hoehle=[(-2, 0), (-1, 1), (0, 1), (1, 1), (2, 1), (3, 0)],
        braue=[(-3, -1), (-2, -1), (-1, -1), (0, -1), (1, -1), (2, -1), (3, -1), (4, -1),
               (-2, -2), (-1, -2), (0, -2), (1, -2), (2, -2), (3, -2)],
        braue_farbe='z', nase=(24, 3), mund=(28, 7), falte=True, ohr=[], ohrspitze=[],
        ohr_hoch=[(12, 6, 6), (13, 6, 7), (14, 6, 8), (15, 7, 9), (16, 7, 10), (17, 8, None), (18, 8, None), (19, 9, None),
                  (20, 9, None), (21, 10, None), (22, 11, None)],
        extra=[(16, 25, 'w'), (16, 26, 'w'), (16, 27, 'w'), (17, 24, 'w'), (17, 25, 'w'), (17, 26, 'w'), (17, 27, 'w'),
               (20, 27, 'w'), (22, 27, 'w')]),
    'headGoblin': dict(MANN, roete=False,
        umriss=[(9, 3), (10, 7), (11, 9), (13, 10.5), (16, 11.5), (20, 11.5), (23, 10.5), (26, 9), (28, 7), (30, 4)],
        hals=(29, 35, 4.5), kiefer=23, auge=(18, 20),
        braue=[(-1, -2), (0, -2), (1, -1), (2, -1)], braue_farbe='z',
        nase=(24, 1), mund=(26, 5), ohr=[],
        ohrspitze=[(2, 14), (3, 15), (3, 16), (4, 17), (5, 18), (6, 19), (7, 20), (9, 21)],
        extra=[(19, 26, 'w'), (21, 26, 'w')]),
}
KOEPFE['headElfW'] = dict(KOEPFE['headElf'],
    umriss=[(7, 3), (8, 5), (9, 6), (11, 7), (14, 7.5), (18, 7.5), (21, 7), (23, 6), (25, 5), (27, 3.5), (29, 2), (31, 0.5)],
    braue=[(-1, -2), (0, -3), (1, -3), (2, -2)], lippen=True, zeichen=[(-1, 0, 'o')])
# Abwandlungen der Menschen: alt (Falten, Tränensäcke), jung (glatt), hager (hohle Wangen), breit
KOEPFE['headOld'] = dict(MANN, kinn=True, zeichen=MANN['zeichen'] + [(-1, 2, 's'), (-1, -6, 's'), (0, -6, 's'), (1, -6, 's'), (2, -6, 's'),
    (0, -8, 's'), (1, -8, 's'), (-2, 5, 's'), (-2, 6, 's')])
KOEPFE['headYoung'] = dict(MANN, umriss=[(7, 3), (8, 6), (9, 8), (11, 10), (14, 11.5), (19, 11.5), (23, 11), (25, 10.5), (27, 9), (29, 7), (31, 4)],
    zeichen=[], mund=(26, 2), braue=MANN['braue'][:4])
KOEPFE['headGaunt'] = dict(MANN, umriss=[(7, 3), (8, 6), (9, 8), (11, 10), (14, 11), (19, 11.5), (23, 10.5), (26, 9.5), (28, 8.5), (30, 6.5), (32, 4)],
    zeichen=MANN['zeichen'] + [(-3, 4, 'z'), (-3, 5, 'z'), (-2, 6, 's')])
KOEPFE['headBroad'] = dict(MANN, umriss=[(7, 4), (8, 8), (9, 10), (11, 12), (14, 13), (19, 13.5), (23, 13.5), (26, 13), (28, 11.5), (30, 9), (32, 6)],
    hals=(30, 35, 7.5), nase=(23, 2), mund=(26, 4), auge=(18, 19))


def js(koepfe):
    out = ['/* Autobattler · Köpfe der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/koepfe.py – nicht von Hand',
           '   ändern. Vorbild: Wyrmsun-Porträts (Florens, 10.12.), eigene Zeichnung. Je Kopf die linke Hälfte (24 Zeichen,',
           '   gespiegelt); ersetzt im feinen Bild den groben Baustein gleichen Namens (40-chrpix-fein.js, cpxKopfFein). */']
    for name, m in koepfe.items():
        y0, L = male(m)
        out.append(f"if (CPX_ART.{name}) CPX_ART.{name}.f48 = {{ y: {y0}, L: [")
        out.append(',\n'.join(f"  '{r}'" for r in L))
        out.append('] };')
    return '\n'.join(out) + '\n'


def vorschau(koepfe, datei, s=10):
    from PIL import Image
    F = {'S': (214, 170, 136), 's': (170, 128, 100), 'z': (120, 84, 66), 'o': (18, 12, 12), 'e': (80, 140, 220), 'r': (120, 40, 40),
         'j': (60, 40, 30), 'H': (150, 90, 40), 'w': (232, 224, 208)}
    im = Image.new('RGB', (len(koepfe) * (N + 2) * s, N * s), (30, 34, 40))
    for i, m in enumerate(koepfe.values()):
        y0, L = male(m)
        for j, row in enumerate(L):
            for x, ch in enumerate(row):
                if ch == '.':
                    continue
                for xx in (x, N - 1 - x):
                    im.paste(F.get(ch, (255, 0, 255)), (i * (N + 2) * s + xx * s, (y0 + j) * s, i * (N + 2) * s + xx * s + s, (y0 + j) * s + s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-koepfe.js')
    open(ziel, 'w').write(js(KOEPFE))
    if len(sys.argv) > 1:
        vorschau(KOEPFE, sys.argv[1])
    print('Köpfe:', ', '.join(KOEPFE))
