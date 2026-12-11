"""Tierköpfe der Charakterbilder im 48er-Raster: Ratten (Moorbrut) und Echsen (Sonnenreich) – Florens, 11.12.: Vorlagen
mit Rattenmenschen und Echsenkriegern (nur Anregung, eigene Zeichnung; frontal wie alle Porträts).

Ratte: breiter Schädel, die Schnauze läuft lang und spitz nach unten zur rosa Nase, Nagezähne darunter, Schnurrhaare,
große spitz-runde Ohren schräg nach oben (rosa Innenohr), schmale gelbe Augen unter einem dunklen Brauenwulst.
Echse: flacher, breiter Kopf, Augen weit außen mit Schlitzpupille unter Knochenwülsten, Nasenlöcher vorn, breites Maul
mit Zahnreihe, Schuppen, Kamm aus Stacheln mit Haut dazwischen (F/f, fest rot-orange).

Farbrollen wie im Spiel (cpxCol): S s z Haut/Fell, e Auge, p Rosa (Nase, Innenohr), w Zahn, B b hell (Schnurrhaar,
Kehle), F f Kamm, o Rand. Ausgabe je Volk (ERZEUGT – dort nicht von Hand ändern):
  src/inhalt/voelker/mb/mb-portraet.js   (CPX_ART.headRat.f48)
  src/inhalt/voelker/sr/sr-portraet.js   (CPX_ART.headLizard.f48)
f48.frei = 1: der Kopf darf überall auf freien Grund (Ohren, Kamm), nicht nur im äußeren Drittel; f48.durch = 1: Ohren
ragen durch die Kapuze (cpxKopfFein).
Aufruf:  python3 tools/portraet/tierkoepfe.py [bild.png]"""
import os, sys

N = 24
MITTE = 23.5


def lin(punkte, y):
    """halbe Breite je Zeile aus Stützpunkten (y, hw)"""
    for (y0, w0), (y1, w1) in zip(punkte, punkte[1:]):
        if y0 <= y <= y1:
            return w0 + (w1 - w0) * (y - y0) / (y1 - y0)
    return None


def vieleck(g, pts, ch):
    ys = [p[1] for p in pts]
    for y in range(int(min(ys)), int(max(ys)) + 1):
        xs = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
            if (y0 <= y + 0.5 < y1) or (y1 <= y + 0.5 < y0):
                xs.append(x0 + (y + 0.5 - y0) * (x1 - x0) / (y1 - y0))
        xs.sort()
        for a, b in zip(xs[::2], xs[1::2]):
            for x in range(int(round(a)), int(round(b))):
                if 0 <= x < N:
                    g[(x, y)] = ch


def kopfform(g, umriss):
    for y in range(umriss[0][0], umriss[-1][0] + 1):
        hw = lin(umriss, y)
        for x in range(N):
            dx = MITTE - x
            if dx <= hw:
                g[(x, y)] = 'S' if dx < hw - 2 else 's'


def umriss(g):
    for (x, y) in list(g):
        pass
    neu = {}
    for (x, y), ch in g.items():
        if ch == 'o':
            continue
        for (u, v) in ((-1, 0), (0, -1), (0, 1)):
            q = (x + u, y + v)
            if q not in g and 0 <= q[0] < N:
                neu[q] = 'o'
    g.update(neu)


# ---------- Ratte ----------
def ratte():
    g = {}
    # Ohren zuerst (der Kopf liegt davor): spitz-rund, schräg nach außen oben
    vieleck(g, [(14, 10), (9, 4), (5, 2), (2, 3), (1, 6), (3, 11), (8, 15), (13, 16)], 's')
    vieleck(g, [(12, 10), (8, 5), (5, 4), (3, 5), (3, 7), (5, 11), (9, 14), (12, 14)], 'p')
    vieleck(g, [(12, 11), (9, 8), (7, 9), (8, 12), (11, 14)], 'z')
    for (x, y) in ((4, 4), (6, 3), (2, 5)):
        g[(x, y)] = 'S'
    U = [(8, 4), (9, 6.5), (11, 8.5), (13, 10), (15, 11), (17, 11.5), (19, 11), (21, 9.5), (23, 8), (25, 6.5),
         (27, 5.6), (29, 5), (31, 4.2), (33, 3.2), (34, 2.2)]
    kopfform(g, U)
    # Fell: Striche auf Stirn und Wangen, Wangenbüschel am Rand
    for (x, y) in ((19, 10), (21, 11), (17, 12), (20, 13), (15, 14), (18, 15), (13, 19), (14, 21), (16, 22)):
        g[(x, y)] = 's'
    for y in (17, 19, 21):
        hw = lin(U, y)
        g[(int(MITTE - hw) - 1, y)] = 's'
    # Schnauze: Mittelgrat hell, Flanken dunkler, Falte zur Wange
    for y in range(20, 30):
        hw = lin(U, y)
        for x in range(N):
            dx = MITTE - x
            if dx <= hw and dx > 2.5 and dx < hw - 1:
                g[(x, y)] = 's' if dx > 3.5 else 'S'
    for (x, y) in ((16, 20), (16, 21), (17, 22), (17, 23), (18, 24), (18, 25), (19, 26), (19, 27)):
        g[(x, y)] = 'z'
    # Augen: schmal, gelb, schräg; Brauenwulst darüber
    for (x, y) in ((14, 15), (15, 15), (16, 15), (17, 16), (18, 16)):
        g[(x, y)] = 'z'
    for x in (14, 15, 16, 17):
        g[(x, 16 if x < 17 else 17)] = 'e' if x < 17 else 'o'
    g[(14, 16)] = 'e'
    g[(15, 17)] = 'e'
    g[(16, 17)] = 'e'
    g[(17, 16)] = 'o'
    g[(14, 17)] = 'z'
    for x in (14, 15, 16, 17):
        g[(x, 18)] = 'z' if x < 17 else 's'
    # Nase: rosa, mit Nasenlöchern
    for (y, hw) in ((27, 2.6), (28, 3.4), (29, 3.4), (30, 2.4)):
        for x in range(N):
            if MITTE - x <= hw:
                g[(x, y)] = 'p'
    g[(21, 27)] = 'o'
    g[(21, 30)] = 'o'
    g[(22, 30)] = 'z'
    g[(23, 29)] = 'p'
    # Maul: Spalt unter der Nase, Nagezähne
    for x in (22, 23):
        g[(x, 31)] = 'o'
    for y in (32, 33, 34):
        g[(22, y)] = 'w'
        g[(23, y)] = 'w' if y < 34 else 'B'
    g[(21, 32)] = 'z'
    g[(21, 33)] = 'z'
    umriss(g)
    # Schnurrhaare: dünne helle Striche nach außen (nach dem Umriss, damit sie dünn bleiben)
    for (x, y) in ((15, 24), (14, 24), (13, 23), (12, 23), (11, 23), (10, 22), (15, 26), (14, 26), (13, 26), (12, 27),
                   (11, 27), (10, 28)):
        if g.get((x, y)) in (None, 'o', 's'):
            g[(x, y)] = 'B'
    return g


# ---------- Echse ----------
def echse():
    g = {}
    # Kamm: hohe Haut zwischen Stacheln, mittig am höchsten (F Stachel, f Haut)
    vieleck(g, [(15, 13), (15.5, 7), (17, 10), (18, 4), (19.5, 7.5), (20.5, 2), (22, 5), (22.5, 0), (24, 0), (24, 13)], 'f')
    for (x0, y0) in ((15, 7), (17, 4), (20, 2), (22, 0)):
        for y in range(y0, 13):
            g[(x0 + (1 if y > y0 + 5 else 0), y)] = 'F'
    g[(23, 0)] = 'F'
    # flacher, breiter Schädel; Kiefer am breitesten
    U = [(10, 6), (11, 8.5), (13, 10), (16, 11), (19, 12), (22, 12.6), (25, 12.8), (28, 12.4), (30, 11.5), (32, 9.8),
         (33, 8), (34, 5.5)]
    kopfform(g, U)
    # Augenhöcker ragen über den Schädel
    for y in range(11, 19):
        for x in range(N):
            if (x - 14.5) ** 2 / 12 + (y - 15) ** 2 / 14 <= 1:
                g[(x, y)] = 'S' if y < 14 else g.get((x, y), 'S')
    # Schuppen: versetzte dunkle Punkte
    for y in range(12, 28):
        hw = lin(U, y) or 0
        for x in range(N):
            dx = MITTE - x
            if dx < hw - 1.5 and (x + (y // 2) * 2) % 4 == 0 and y % 2 == 0 and not (13 < y < 19 and 6 < dx < 12):
                g[(x, y)] = 's'
    # Auge mit Schlitzpupille, Wulst darüber, Schatten darunter
    for (x, y) in ((12, 13), (13, 12), (14, 12), (15, 12), (16, 13), (17, 14)):
        g[(x, y)] = 'S'
    for x in range(12, 18):
        g[(x, 14 if x > 12 else 15)] = 'z'
    for y in (15, 16):
        for x in (13, 14, 15, 16):
            g[(x, y)] = 'e'
        g[(15, y)] = 'o'
    g[(12, 16)] = 'z'
    for x in (13, 14, 15, 16):
        g[(x, 17)] = 'z'
    # Schnauze: Grat zur Nase, Nasenlöcher
    for y in range(17, 23):
        g[(22, y)] = 'S'
        g[(20, y)] = 's'
    g[(21, 22)] = 'o'
    g[(20, 22)] = 'z'
    # Maul: breit bis an die Wangen, Enden hochgezogen, Zahnreihe; Unterkiefer und Kehle hell
    for x in range(14, N):
        g[(x, 28)] = 'o'
    for (x, y) in ((13, 27), (12, 27), (11, 26), (10, 26)):
        g[(x, y)] = 'o'
    for x in range(13, N):
        g[(x, 29)] = 'w' if x % 2 == 0 else 'z'
    g[(12, 28)] = 'w'
    for y in range(30, 35):
        hw = lin(U, y)
        for x in range(N):
            dx = MITTE - x
            if dx < hw - 1.5:
                g[(x, y)] = 's' if y == 30 else 'B' if dx < hw - 5 and y > 31 else 'b'
    umriss(g)
    return g


def zeilen(g):
    ys = sorted({y for (_, y) in g})
    return ys[0], [''.join(g.get((x, y), '.') for x in range(N)) for y in range(ys[0], ys[-1] + 1)]


KOEPFE = {
    'headRat': (ratte, 'mb', 'Moorbrut: Rattenkopf', ', frei: 1, durch: 1'),
    'headLizard': (echse, 'sr', 'Sonnenreich: Echsenkopf', ', frei: 1'),
}


def js(name):
    fn, volk, titel, zusatz = KOEPFE[name]
    y0, L = zeilen(fn())
    return (f'/* Autobattler · {titel} der Porträts im 48er-Raster, ERZEUGT von tools/portraet/tierkoepfe.py – nicht von Hand\n'
            '   ändern. Linke Hälfte (24 Zeichen, gespiegelt); setzt cpxKopfFein ein (40-chrpix-fein.js). */\n'
            f'if (CPX_ART.{name}) CPX_ART.{name}.f48 = {{ y: {y0}{zusatz}, L: [\n'
            + ',\n'.join(f"  '{r}'" for r in L) + '\n] };\n')


def vorschau(datei, s=8):
    from PIL import Image
    F = {'S': (154, 138, 120), 's': (120, 106, 92), 'z': (84, 72, 62), 'o': (18, 12, 12), 'e': (232, 208, 64),
         'p': (208, 140, 132), 'w': (232, 224, 208), 'B': (224, 212, 184), 'b': (154, 140, 112), 'F': (216, 96, 44),
         'f': (138, 52, 24)}
    im = Image.new('RGB', (len(KOEPFE) * 50 * s, 40 * s), (60, 66, 80))
    for i, k in enumerate(KOEPFE):
        y0, L = zeilen(KOEPFE[k][0]())
        for j, row in enumerate(L):
            for x, ch in enumerate(row):
                if ch == '.':
                    continue
                for xx in (x, 47 - x):
                    im.paste(F.get(ch, (255, 0, 255)), (i * 50 * s + xx * s, (y0 + j) * s, i * 50 * s + (xx + 1) * s, (y0 + j + 1) * s))
    im.save(datei)


if __name__ == '__main__':
    basis = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'inhalt', 'voelker')
    for name, (_, volk, _, _) in KOEPFE.items():
        open(os.path.join(basis, volk, f'{volk}-portraet.js'), 'w').write(js(name))
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Tierköpfe:', ', '.join(KOEPFE))
