"""Helme und Hüte der Charakterbilder im 48er-Raster neu zeichnen – Florens, 11.12.: „Helme und Hüte, dann Körper“.

Bisher wurden Kopfbedeckungen aus dem 32er-Raster vergrößert. Hier wird jede (die häufigsten zuerst) für 48 Punkte
gezeichnet: aus Grundformen, die zum Kopf passen (Kalotte etwas größer als der Schädel, Scheitel bei Zeile 7, Augen bei
19) – Kalotte, Rand mit Nieten, Krempe, Nasal, Wangenschutz, Hörner, Klingen, Zacken, Juwelen, Federn, Kapuze mit
Gesichtsöffnung und Falten. Lage und Umriss folgen dem groben Vorbild (× 1,5), damit Haar, Ohren und Schatten passen.

Gezeichnet wird die linke Hälfte (x 0–23, Mitte zwischen 23 und 24) und gespiegelt; rechts werden Farben ohne
Feinstufen-Licht (Gold, Knochen, Wappenfarbe) dunkler. Metall, Stoff und Fell schattiert danach cpxModell.
Ausgabe: volle Zeilen (48 Zeichen) nach src/kern/ui/40-chrpix-huete.js (ERZEUGT – dort nicht von Hand ändern);
eingesetzt von cpxHutFein (40-chrpix-fein.js), als Erstes nach dem Verkleinern.
Aufruf:  python3 tools/portraet/huete.py [bild.png]
Neuer Hut: Funktion h_… und Eintrag in HUETE (Name = Baustein aus CPX_ART); seltene Hüte in huete_selten.py (SELTEN)."""
import math, os, sys

N, W = 48, 24
MITTE = 23.5
RECHTS = {'Y': 'y', 'B': 'b', 'A': 'a', 'w': 'B'}  # rechts dunkler (Farben ohne Feinstufen-Licht)


class Hut:
    def __init__(self):
        self.g = {}

    # --- setzen (linke Hälfte, wird gespiegelt) ---
    def p(self, x, y, ch):
        if 0 <= x < W and 0 <= y < N:
            self.g[(int(x), int(y))] = ch

    def weg(self, x, y):
        self.g.pop((int(x), int(y)), None)

    def zeile(self, y, hw, ch, innen=None):
        """Zeile y von der Mitte bis hw; innen: ab dort frei (Gesichtsöffnung)"""
        for x in range(W):
            dx = MITTE - x
            if dx <= hw and (innen is None or dx > innen):
                self.p(x, y, ch)

    def form(self, pts, ch, innen=None):
        """Fläche aus Halbbreiten je Zeile [(y, hw), …] (linear dazwischen)"""
        for y in range(pts[0][0], pts[-1][0] + 1):
            self.zeile(y, lin(pts, y), ch, innen and lin(innen, y))

    def vieleck(self, pts, ch):
        ys = [q[1] for q in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            xs = []
            for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                if (y0 <= y + 0.5 < y1) or (y1 <= y + 0.5 < y0):
                    xs.append(x0 + (y + 0.5 - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(round(a)), int(round(b))):
                    self.p(x, y, ch)

    def strich(self, pts, d0, d1, ch, ringe=None, dunkel=None):
        """dicker Strich entlang einer Linie, von Dicke d0 auf d1 (Horn, Klinge, Feder); ringe: alle n Schritte dunkel"""
        teile = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) * 2))
            teile += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
        teile.append(pts[-1])
        for i, (x, y) in enumerate(teile):
            t = i / max(1, len(teile) - 1)
            r = (d0 + (d1 - d0) * t) / 2
            for yy in range(int(y - r - 1), int(y + r + 2)):
                for xx in range(int(x - r - 1), int(x + r + 2)):
                    if (xx + 0.5 - x) ** 2 + (yy + 0.5 - y) ** 2 <= r * r + 0.15:
                        c = ch
                        if dunkel and (xx + 0.5 - x) > r * 0.3:
                            c = dunkel
                        if ringe and i % ringe == 0 and t < 0.85:
                            c = dunkel or c
                        self.p(xx, yy, c)

    # --- Grundformen ---
    def kalotte(self, top, unten, breite=12.5, ch='M'):
        """Helmkalotte: rund von top bis unten, unten breite (Halbbreite)"""
        h = unten - top
        for y in range(top, unten + 1):
            t = (y - top + 0.8) / (h + 0.8)
            self.zeile(y, breite * math.sqrt(max(0, 1 - (1 - t) ** 2)), ch)
        # Glanz oben links
        for (dx, dy) in ((-5, 2), (-6, 3), (-4, 2), (-7, 4)):
            self.p(23 + dx, top + dy, 'w')

    def rand(self, y0, y1, hw, ch='n', niet=None, hell='M'):
        for y in range(y0, y1 + 1):
            self.zeile(y, hw, ch if y == y1 else hell if y == y0 else ch)
        if niet:
            for x in range(23 - niet // 2, -1, -niet):
                if MITTE - x <= hw - 1:
                    self.p(x, y0 + (y1 - y0) // 2, 'w')

    def krempe(self, y, hw, dicke=2, ch='M', unter='n'):
        for i in range(dicke + 1):
            self.zeile(y + i, hw - (1.5 if i == 0 else 0) - (2 if i == dicke else 0), ch if i < dicke else unter)

    def nasal(self, y0, y1):
        for y in range(y0, y1 + 1):
            self.p(23, y, 'M')
            self.p(22, y, 'o' if y > y0 + 1 else 'M')
        self.p(23, y1 + 1, 'n')

    def wange(self, y0, y1, x_aussen, breite, ch='M'):
        """Wangenschutz: Platte von y0 bis y1, außen bei x_aussen, unten schmaler"""
        for y in range(y0, y1 + 1):
            t = (y - y0) / max(1, y1 - y0)
            b = max(1, round(breite * (1 - 0.45 * t)))
            for x in range(x_aussen + round(t * 1.5), x_aussen + round(t * 1.5) + b):
                self.p(x, y, 'n' if x == x_aussen + round(t * 1.5) + b - 1 else ch)

    def zacke(self, x, y_fuss, hoehe, breite, ch, spitze=None):
        for i in range(hoehe):
            w = breite * (1 - i / hoehe)
            for xx in range(int(round(x - w / 2)), int(round(x + w / 2)) + 1):
                if xx <= 23 or x > 23:
                    self.p(xx, y_fuss - i, ch)
        if spitze:
            self.p(x, y_fuss - hoehe, spitze)

    def juwel(self, x, y, ch='X', gross=False):
        for (dx, dy) in ((0, 0), (1, 0), (0, 1), (1, 1)) if gross else ((0, 0),):
            self.p(x + dx, y + dy, ch)
        self.p(x, y, 'w')

    def falten(self, xs, y0, y1, ch='c', tief='d'):
        for x in xs:
            for y in range(y0, y1 + 1):
                if (int(x), y) in self.g and self.g[(int(x), y)] not in ('o',):
                    self.p(x + ((y // 6) % 2 if x % 2 else 0), y, tief if y > (y0 + y1) / 2 else ch)

    def kragen(self, y0, hoehe=6, oben=9.5, unten=14.5, ch='M'):
        """Halsberge unter geschlossenen Helmen (Florens, 11.12.: „Die Helme, die den ganzen Kopf bedecken brauchen eine
        Rüstung mit Kragen unten“): überlappende Metallschienen vom Hals auf die Schultern, Nieten an den Kanten"""
        for i in range(hoehe):
            hw = oben + (unten - oben) * i / max(1, hoehe - 1)
            self.zeile(y0 + i, hw, 'n' if i % 2 == 1 else ch)
        for i in range(0, hoehe, 2):
            hw = oben + (unten - oben) * i / max(1, hoehe - 1)
            self.p(int(MITTE - hw) + 1, y0 + i, 'w')

    def links(self, x, y, ch):
        """nur auf der linken Seite (nicht gespiegelt): Knoten, Bandenden"""
        self.nur_links = getattr(self, 'nur_links', {})
        self.nur_links[(int(x), int(y))] = ch

    # --- Ausgabe ---
    def fertig(self):
        g = {}
        for (x, y), ch in self.g.items():
            g[(x, y)] = ch
            g[(N - 1 - x, y)] = RECHTS.get(ch, ch)
        g.update(getattr(self, 'nur_links', {}))
        # Umriss außen (einen Punkt), Löcher (z. B. Gesichtsöffnung) bekommen eine dunkle Kante
        rand = {}
        for (x, y), ch in g.items():
            if ch == 'o':
                continue
            for (u, v) in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                q = (x + u, y + v)
                if q not in g and 0 <= q[0] < N and 0 <= q[1] < N:
                    rand[q] = 'o'
        g.update(rand)
        ys = sorted({y for (_, y) in g})
        return ys[0], [''.join(g.get((x, y), '.') for x in range(N)) for y in range(ys[0], ys[-1] + 1)]


def lin(pts, y):
    for (y0, w0), (y1, w1) in zip(pts, pts[1:]):
        if y0 <= y <= y1:
            return w0 + (w1 - w0) * (y - y0) / max(1, y1 - y0)
    return None


# ---------- Hüte ----------
def h_kapuze(stoff='C', mittel='c', tief='d'):
    """Kapuze: spitz zulaufend, Gesichtsöffnung mit tiefem Schatten am Saum, Falten, fällt auf die Schultern"""
    def f():
        h = Hut()
        aussen = [(4, 2), (5, 6), (6, 9), (8, 11.5), (11, 13), (16, 14), (22, 14.5), (28, 15.5), (32, 17), (35, 19), (37, 20)]
        innen = [(11, 0), (12, 6), (14, 8.5), (18, 9.5), (24, 9.2), (28, 8.5), (31, 8), (34, 9), (37, 11)]
        h.form(aussen, stoff)
        for y in range(11, 38):  # Öffnung, Saum im Schatten
            w = lin(innen, y)
            for x in range(W):
                dx = MITTE - x
                if dx < w:
                    h.weg(x, y)
                elif dx < w + 2.2:
                    h.p(x, y, tief if dx < w + 1.2 else mittel)
        h.falten([3, 7], 14, 37, mittel, tief)
        h.falten([16, 19], 5, 10, mittel, mittel)
        h.p(23, 3, stoff)
        h.p(22, 3, stoff)
        return h
    return f


def h_krone():
    h = Hut()
    for y in range(11, 15):
        h.zeile(y, 12, 'Y' if y < 13 else 'y')
    for (x, hoehe) in ((12, 4), (17, 5), (23, 6)):
        h.zacke(x, 10, hoehe, 3, 'Y', 'Y')
        h.p(x, 10 - hoehe - 1, 'Y')
    h.juwel(22, 12, 'X', True)
    h.juwel(16, 12, 'A')
    h.juwel(12, 12, 'G')
    return h


def h_rostkappe():
    h = Hut()
    h.kalotte(6, 14, 12)
    for (x, y) in ((14, 9), (15, 9), (18, 12), (13, 13), (20, 7), (21, 8), (11, 11)):
        h.p(x, y, 'W')
    h.p(17, 8, 'n')
    h.p(16, 10, 'n')
    h.rand(14, 15, 12.5, 'n', 4, 'm')
    h.p(13, 15, 'W')
    return h


def h_stoffkappe():
    h = Hut()
    h.form([(5, 3), (6, 7), (7, 9), (9, 11), (12, 12.5), (13, 12.5)], 'C')
    h.falten([14, 18], 6, 12, 'c', 'c')
    h.zeile(13, 12.5, 'd')
    h.zeile(14, 12, 'd')
    h.p(23, 4, 'c')
    return h


def h_breithut():
    h = Hut()
    h.form([(3, 4), (4, 7), (5, 8.5), (9, 9.5), (13, 10)], 'L')
    h.p(19, 7, 'l')
    h.p(20, 8, 'l')
    h.zeile(4, 3, 'l')
    for y in (11, 12):
        h.zeile(y, 10, 'A' if y == 11 else 'a')
    for (y, hw, ch) in ((13, 20, 'L'), (14, 23, 'L'), (15, 23.5, 'l'), (16, 22, 'k')):
        h.zeile(y, hw, ch)
    return h


def h_federkrone():
    h = Hut()
    for (x, top, ch) in ((9, 3, 'C'), (15, 1, 'A'), (21, 0, 'C')):
        h.strich([(x + 1, 8), (x, top + 3), (x + 0.5, top)], 3.2, 1.2, ch, dunkel='c' if ch == 'C' else 'a')
        h.p(x, top + 3, 'w' if ch == 'A' else 'c')
    for y in range(8, 11):
        h.zeile(y, 13, 'Y' if y < 10 else 'y')
    h.juwel(22, 8, 'X', True)
    return h


def h_nasal():
    h = Hut()
    h.kalotte(4, 12, 12.5)
    for x in (15, 16):
        for y in range(7, 12):
            h.p(x, y, 'A')
    h.rand(12, 13, 12.5, 'n', 5)
    h.nasal(14, 21)
    h.wange(14, 17, 11, 2)
    return h


def h_reif():
    h = Hut()
    h.zeile(13, 12, 'Y')
    h.zeile(14, 12, 'y')
    h.juwel(22, 12, 'X', True)
    h.p(22, 11, 'Y')
    h.p(23, 11, 'Y')
    h.juwel(15, 13, 'A')
    return h


def h_federhelm():
    h = Hut()
    for (x, top) in ((15, 2), (19, 0), (23, 1)):  # Federbusch
        h.strich([(x + 1, 9), (x - 1, top + 3), (x, top)], 4, 2, 'w', dunkel='B')
    for (x, y) in ((16, 5), (20, 3), (22, 6)):
        h.p(x, y, 'C')
    h.kalotte(8, 14, 12)
    h.krempe(14, 20, 2)
    for y in range(17, 25):  # Kinnriemen
        h.p(10 + (y - 17) // 3, y, 'W')
    return h


def h_diadem():
    h = Hut()
    for y in range(3, 12):
        h.p(23, y, 'Y')
        if y > 6:
            h.p(22, y, 'Y')
    h.zacke(16, 11, 4, 3, 'Y', 'Y')
    h.zacke(11, 12, 2, 2, 'Y')
    h.zeile(12, 12, 'Y')
    h.zeile(13, 12, 'y')
    h.juwel(22, 10, 'A', True)
    return h


def h_kesselhut():
    h = Hut()
    h.kalotte(4, 12, 12)
    h.rand(11, 11, 12, 'n')
    h.krempe(12, 21, 2)
    return h


def h_ork_hauer():
    h = Hut()
    for x in (14, 23):
        h.zacke(x, 6, 4, 3, 'M', 'w')
    h.kalotte(4, 13, 13.5)
    for (x, y) in ((13, 9), (17, 11), (21, 9), (11, 12)):
        h.p(x, y, 'n')
    h.rand(13, 14, 13.5, 'n', 4)
    h.wange(15, 23, 10, 3)
    h.strich([(10, 21), (6, 19), (4, 15), (5, 13)], 2.8, 1.2, 'B', dunkel='b')
    return h


def h_hornhelm():
    h = Hut()
    h.strich([(12, 9), (6, 8), (2, 5), (2, 1), (4, -1)], 3.6, 1.2, 'B', ringe=5, dunkel='b')
    h.kalotte(4, 13, 12.5)
    h.rand(13, 14, 12.5, 'A', None, 'A')
    h.nasal(15, 20)
    h.wange(15, 19, 11, 2)
    return h


def h_schaedel():
    h = Hut()
    h.form([(3, 4), (4, 7), (5, 9), (7, 11), (10, 12), (14, 12), (16, 11)], 'B')
    for (x, y) in ((19, 5), (20, 6), (18, 8)):
        h.p(x, y, 'b')
    for y in range(10, 14):  # Augenhöhlen mit Glut
        for x in range(14, 19):
            h.p(x, y, 'o')
    h.p(16, 11, 'G')
    h.p(17, 12, 'G')
    h.p(23, 13, 'o')
    h.p(22, 14, 'o')
    for x in range(13, 24):
        h.p(x, 16, 'w' if x % 2 else 'b')
        h.p(x, 17, 'o' if x % 2 == 0 else 'b')
    return h


def h_orkhelm():
    h = Hut()
    h.form([(0, 2), (2, 4), (4, 5)], 'C')
    h.p(23, 2, 'd')
    h.p(22, 3, 'd')
    h.form([(5, 9), (6, 11), (8, 12.5), (28, 12.5), (30, 11), (31, 9)], 'M')
    for y in range(17, 19):  # Sehschlitz mit Glut (q: dunkel, aber kein Umriss, den die Feinstufe ausdünnt)
        for x in range(13, 23):
            h.p(x, y, 'q')
    h.p(16, 17, 'e')
    h.p(17, 17, 'e')
    h.zeile(16, 10.5, 'n')
    h.zeile(19, 10.5, 'n')
    for y in range(19, 31):
        h.p(22, y, 'n')
        h.p(23, y, 'o' if y > 20 else 'n')
    for (x, y) in ((16, 23), (14, 25), (17, 26), (15, 28), (18, 24), (13, 27)):
        h.p(x, y, 'q')
    h.zeile(30, 11, 'n')
    h.kragen(31, 5, 10.5, 14.5)
    return h


def h_arkan():
    h = Hut()
    for y in range(0, 10):
        h.p(23, y, 'Y')
        if y > 4:
            h.p(22, y, 'Y')
    h.kalotte(7, 14, 12.5, 'Y')
    for (dx, dy) in ((-5, 2), (-6, 3), (-4, 2), (-7, 4)):
        h.p(23 + dx, 7 + dy, 'Y')
    h.zeile(14, 12.5, 'y')
    h.juwel(22, 12, 'X', True)
    h.wange(15, 26, 10, 3, 'Y')
    return h


def h_fellkapuze():
    h = Hut()
    aussen = [(3, 6), (4, 10), (6, 13), (10, 14.5), (16, 15.5), (24, 16), (28, 17)]
    innen = [(12, 0), (13, 7), (15, 9), (22, 9.5), (28, 9)]
    h.form(aussen, 'L')
    for y in range(12, 29):
        w = lin(innen, y)
        for x in range(W):
            dx = MITTE - x
            if dx < w:
                h.weg(x, y)
            elif dx < w + 1.5:
                h.p(x, y, 'k')
    for (x, y) in ((12, 6), (8, 9), (5, 14), (4, 20), (6, 24), (16, 5), (10, 12), (3, 26)):
        for (xx, yy, ch) in ((x, y, 'l'), (x + 1, y + 1, 'k')):
            if (xx, yy) in h.g:
                h.p(xx, yy, ch)
    for (x0, y0) in ((9, 4),):  # Ohren
        h.vieleck([(x0, y0), (x0 + 2, -1), (x0 + 5, y0)], 'L')
        h.p(x0 + 2, y0 - 1, 'k')
    return h


def h_dunkelhelm():
    h = Hut()
    h.strich([(17, 7), (13, 4), (10, 1)], 2.6, 1, 'M', dunkel='m')
    for y in range(0, 8):
        h.p(23, y, 'M')
        if y > 2:
            h.p(22, y, 'M')
    h.kalotte(6, 13, 12)
    h.rand(13, 13, 12, 'n')
    h.wange(14, 23, 8, 3)
    return h


def h_hexer():
    h = Hut()
    h.strich([(15, 11), (9, 7), (5, 2), (3, -1)], 3.4, 1, 'Q', dunkel='q')
    h.strich([(16, 10), (10, 6), (6, 2)], 1.2, 1, 'Y')
    h.form([(1, 2), (4, 4), (7, 7), (10, 10.5), (13, 12)], 'Q')
    for y in range(0, 4):
        h.p(23, y, 'Y')
    h.zeile(13, 12, 'Y')
    h.zeile(14, 12, 'q')
    h.juwel(22, 12, 'X', True)
    h.wange(15, 23, 7, 3, 'Q')
    return h


def h_drache():
    h = Hut()
    h.strich([(13, 9), (7, 6), (3, 2), (2, -1)], 3, 1, 'M', dunkel='m')
    for (x, hoehe) in ((19, 3), (21, 4)):
        h.zacke(x, 5, hoehe, 2, 'M')
    h.kalotte(5, 13, 12)
    h.juwel(22, 12, 'X', True)
    h.rand(13, 14, 12, 'n')
    h.wange(15, 23, 8, 3)
    return h


def h_lederkappe():
    h = Hut()
    h.form([(6, 4), (7, 7), (8, 9), (10, 11), (13, 12)], 'L')
    for (x, y) in ((14, 10), (18, 10), (12, 11)):
        h.p(x, y, 'M')
    h.falten([17], 7, 12, 'l', 'l')
    h.zeile(14, 12.5, 'k')
    h.zeile(15, 12.5, 'k')
    for y in range(16, 19):
        h.p(11, y, 'k')
        h.p(12, y, 'l')
    return h


def h_dreispitz():
    h = Hut()
    h.form([(4, 4), (5, 8), (6, 10), (10, 11)], 'L')
    h.vieleck([(1, 4), (6, 7), (14, 8), (14, 12), (4, 10)], 'L')
    h.vieleck([(1, 4), (3, 4), (6, 9), (4, 10)], 'l')
    h.zeile(11, 11, 'A')
    h.zeile(12, 11, 'a')
    h.zeile(13, 10, 'k')
    return h


def h_spitzhelm():
    h = Hut()
    for y in range(0, 6):
        h.p(23, y, 'M')
        if y > 2:
            h.p(22, y, 'M')
    h.zacke(11, 7, 3, 2, 'M')
    h.kalotte(5, 13, 12.5)
    for (x, y) in ((14, 10), (19, 10)):
        h.p(x, y, 'n')
    h.rand(13, 14, 12.5, 'n', 4)
    h.wange(15, 17, 10, 2)
    return h


def h_zwergenkrone():
    h = Hut()
    h.strich([(12, 8), (6, 6), (3, 3), (2, 0)], 3.2, 1.2, 'Y', ringe=4, dunkel='y')
    h.kalotte(6, 14, 12.5)
    for y in range(5, 8):  # Krone auf der Kalotte
        h.zeile(y, 9.5, 'Y' if y < 7 else 'y')
    for x in (16, 20):
        h.zacke(x, 4, 3, 2, 'Y', 'Y')
    h.juwel(17, 5, 'X')
    h.rand(14, 15, 12.5, 'A', None, 'A')
    h.nasal(16, 20)
    h.wange(16, 20, 10, 3)
    return h


HUETE = {
    'hood': h_kapuze(), 'hoodSamt': h_kapuze('V', 'v', 'v'), 'crown': h_krone, 'helmMbRost': h_rostkappe,
    'capSoft': h_stoffkappe, 'hatWide': h_breithut, 'helmSrFeder': h_federkrone, 'helmNasal': h_nasal,
    'circlet': h_reif, 'helmFeder': h_federhelm, 'helmHeDiadem': h_diadem, 'helmKettle': h_kesselhut,
    'helmOrHauer': h_ork_hauer, 'helmHorned': h_hornhelm, 'helmSkull': h_schaedel, 'helmOr': h_orkhelm,
    'helmHeArkan': h_arkan, 'furHood': h_fellkapuze, 'helmDe': h_dunkelhelm, 'helmDeHexer': h_hexer,
    'helmDeDrache': h_drache, 'capLeather': h_lederkappe, 'hatTricorn': h_dreispitz, 'helmSpiked': h_spitzhelm,
    'helmZwKrone': h_zwergenkrone,
}


def alle():
    """häufige Hüte (hier) und seltene (huete_selten.py) – erst beim Schreiben laden, kein Kreisimport"""
    from huete_selten import SELTEN
    return {**HUETE, **SELTEN}


def grob(k, y0, L, zusatz=''):
    """grober Baustein (32er-Raster, linke Hälfte, gespiegelt) aus dem feinen Bild für Hüte, die es grob noch nicht gab:
    je grober Punkt der feine Punkt an seiner Mitte, Umriss bleibt Umriss"""
    zeilen = {}
    for y in range(32):
        fy = int(y * 1.5 + 0.75) - y0
        if 0 <= fy < len(L):
            zeilen[y] = ''.join(L[fy][int(x * 1.5 + 0.75)] for x in range(16))
    ys = [y for y, r in zeilen.items() if r.strip('.')]
    rows = ',\n'.join(f"    '{zeilen[y]}'" for y in range(ys[0], ys[-1] + 1))
    return f'CPX_ART.{k} = CPX_ART.{k} || {{ {zusatz}sym: 1, sh: 1, y: {ys[0]}, L: [\n{rows}\n] }};'


def js():
    out = ['/* Autobattler · Helme und Hüte der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/huete.py – nicht',
           '   von Hand ändern. Volle Zeilen (48 Zeichen); ersetzt im feinen Bild die grobe Kopfbedeckung (40-chrpix-fein.js,',
           '   cpxHutFein). */']
    from huete_selten import NEU
    for k, fn in alle().items():
        y0, L = fn().fertig()
        if k in NEU:
            out.append(grob(k, y0, L, NEU[k]))
        out.append(f'if (CPX_ART.{k}) CPX_ART.{k}.f48 = {{ y: {y0}, L: [\n' + ',\n'.join(f"  '{r}'" for r in L) + '\n] };')
    return '\n'.join(out) + '\n'


def vorschau(datei, s=5):
    from PIL import Image
    F = {'M': (200, 204, 214), 'm': (150, 156, 170), 'n': (96, 100, 114), 'o': (18, 12, 12), 'W': (140, 80, 40),
         'C': (70, 96, 170), 'c': (54, 74, 136), 'd': (36, 50, 96), 'A': (200, 60, 50), 'a': (140, 42, 36),
         'L': (150, 110, 70), 'l': (122, 88, 56), 'k': (84, 60, 38), 'Y': (232, 192, 80), 'y': (160, 122, 40),
         'B': (224, 212, 184), 'b': (154, 140, 112), 'w': (240, 236, 226), 'V': (46, 42, 51), 'v': (26, 23, 30),
         'X': (200, 40, 60), 'G': (120, 220, 120), 'e': (240, 200, 60), 'Q': (60, 52, 72), 'q': (38, 34, 44)}
    A = alle()
    cols = 9
    rows = (len(A) + cols - 1) // cols
    im = Image.new('RGB', (cols * 50 * s, rows * 50 * s), (60, 66, 80))
    for i, k in enumerate(A):
        ox, oy = (i % cols) * 50 * s, (i // cols) * 50 * s
        # Kopf als Bezug (Umriss des Menschenkopfs, Augen bei 19)
        for y in range(7, 33):
            for x in range(N):
                if abs(x + 0.5 - 24) < 11:
                    im.paste((214, 170, 136), (ox + x * s, oy + y * s, ox + (x + 1) * s, oy + (y + 1) * s))
        y0, L = A[k]().fertig()
        for j, row in enumerate(L):
            for x, ch in enumerate(row):
                if ch != '.' and 0 <= y0 + j < N:
                    im.paste(F.get(ch, (255, 0, 255)), (ox + x * s, oy + (y0 + j) * s, ox + (x + 1) * s, oy + (y0 + j + 1) * s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-huete.js')
    open(ziel, 'w').write(js())
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Hüte:', len(alle()))
