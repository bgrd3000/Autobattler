"""Frisuren der Charakterbilder im 48er-Raster neu zeichnen – Florens, 10.12., 23:03: „Jetzt Haare überarbeiten.“

Wie die Köpfe (koepfe.py) werden die Frisuren nicht mehr aus dem 32er-Raster gehoben, sondern für 48 Punkte gezeichnet,
und zwar passend zum Kopf: jede Frisur wird aus dem Umriss eines Kopfes abgeleitet (Kappe = Schädel plus Haarfülle,
Haaransatz als Kurve, Strähnen, Zöpfe, Knoten). Köpfe ähnlicher Breite teilen sich eine Fassung (GRUPPEN).
Haar besteht aus Strähnen: Grundton H, Strähnenlinien h, tiefe Spalten j, Rand o. Licht und Wölbung gibt danach die
Feinstufe (40-chrpix-fein.js, cpxModell), Einsetzen und Verdecken regelt cpxHaarFein.

Ausgabe: linke Bildhälfte (24 Zeichen je Zeile, gespiegelt ohne Abdunkeln) nach src/kern/ui/40-chrpix-haare.js
(ERZEUGT – dort nicht von Hand ändern).
Aufruf:  python3 tools/portraet/haare.py            schreibt die JS-Datei
         python3 tools/portraet/haare.py bild.png   dazu eine Vorschau (alle Frisuren je Kopfgruppe)
Neue Frisur: Eintrag in FRISUREN (Name = Haar-Baustein aus CPX_ART)."""
import math, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from koepfe import KOEPFE, lin, N, W, MITTE  # noqa: E402

# Kopfgruppen: eine Fassung je Gruppe; im Spiel ordnet CPX_HAAR_GRUPPE jeden Kopf einer Gruppe zu
GRUPPEN = {'mensch': 'headMan', 'elf': 'headElf', 'zw': 'headDwarf', 'or': 'headOrc'}


def zufall(saat):
    """fester Zufall je Frisur (gleiches Bild bei jedem Lauf)"""
    s = [saat * 2654435761 % 4294967296 or 1]

    def r():
        s[0] = (s[0] * 1103515245 + 12345) % 2147483648
        return s[0] / 2147483648
    return r


class Kopf:
    def __init__(self, name):
        m = KOEPFE[name]
        self.name = name
        self.u = m['umriss']
        self.top = self.u[0][0]
        self.hmax = max(w for _, w in self.u)

    def hw(self, y):
        w = lin(self.u, y)
        return w

    def drin(self, x, y):
        w = self.hw(y)
        return w is not None and abs(x - MITTE) <= w

    def abstand(self, x, y):
        """grober Abstand eines Punktes außerhalb zum Kopf (0 = auf/in dem Kopf)"""
        best = 99
        for yy in range(self.top, self.u[-1][0] + 1):
            w = self.hw(yy)
            d = max(0, abs(x - MITTE) - w)
            best = min(best, math.hypot(d, yy - y) if d or yy != y else 0)
        return best


def zacke(x, periode):
    """Dreieckswelle 0…1: Strähnenbündel, die in Spitzen enden"""
    f = (x / periode) % 1.0
    return 1 - abs(2 * f - 1)


def kappe(k, g, fuelle, mitte, seite, unten=None, rnd=None, rand=0.0, kurve=2.0, pony=None, schraeg=0.0, zahn=4):
    """Haarkappe: Schädel plus Fülle; im Gesicht nur oberhalb des Haaransatzes (mitte über der Stirn, seite an der
    Schläfe), außen bis Zeile unten. rand > 0: unruhiger Außenrand (Locken, wilde Mähne).
    pony = Zeile: Pony über die ganze Stirn (Florens, 10.12.), gerade bis an die Schläfen, unten Strähnenspitzen."""
    unten = seite if unten is None else unten
    for y in range(0, N):
        for x in range(N):
            dx = abs(x - MITTE)
            if k.drin(x, y):
                ansatz = mitte + (seite - mitte) * min(1, dx / k.hmax) ** kurve
                if pony is not None:
                    # Bündel mit Spitzen (Vorlagen 23:34); schraeg > 0: Pony fällt von links oben nach rechts unten
                    # an den Schläfen weich zum seitlichen Haaransatz hinab, ohne Stufe (Florens, 11.12.: „Ecken neben
                    # dem Pony“): Übergang ab 55 % der Kopfbreite, Strähnenspitzen laufen dort aus
                    t = min(1.0, max(0.0, (dx / k.hmax - 0.55) / 0.45))
                    t = t * t * (3 - 2 * t)
                    p = pony + schraeg * (x - MITTE)
                    ansatz = max(ansatz, p + (max(seite, unten) - p) * t + 2 * (1 - t) * zacke(x + schraeg * 3, zahn))
                if y < ansatz:
                    g[(x, y)] = 'H'
            elif y < unten:
                d = k.abstand(x, y)
                f = fuelle + (rand * (rnd() - 0.5) * 2 if rnd else 0)
                if 0 < d <= f:
                    g[(x, y)] = 'H'


def vorhang(k, g, von, bis, breite, rnd, innen=0.0, zipfel=2):
    """Strähnen seitlich des Gesichts: von Zeile von bis bis, außen am Kopf; sie fallen von der breitesten Stelle gerade
    herab (Florens, 10.12.: nach unten nicht breiter, aber auch nicht dem Kinn nach innen folgend); unten ungleich
    lange Spitzen. Gesicht und Hals bleiben frei."""
    hals = KOEPFE[k.name]['hals']
    ende = {x: bis + int(rnd() * (zipfel + 1)) - zipfel // 2 for x in range(N)}
    w = 0
    for y in range(von, max(ende.values()) + 1):
        hw = k.hw(y)
        w = max(w, hw or 0)
        for x in range(N):
            dx = abs(x - MITTE)
            if y > ende[x] or k.drin(x, y) or (hals[0] <= y and dx <= hals[2] + 0.5):
                continue
            if w - innen - (0 if hw else 1.5) < dx <= w + breite:
                g[(x, y)] = 'H'


HINTEN = {}  # Haar hinter Kopf, Hals und Schultern (eigene Ebene, liegt im Spiel unter Kopf und Rumpf)


def nacken(k, von, bis, breite, rnd, zipfel=3):
    """Haarmasse hinter dem Kopf (Florens, 10.12.: „Die Haare müssen auch hinterm Kopf weiter gehen“): von der breitesten
    Stelle des Kopfes gerade herab, im Schatten (h mit dunklen Spalten j, oben ein paar Lichter H)."""
    ende = {x: bis - 2 * zipfel + int(round(zipfel * 2.4 * zacke(abs(x - MITTE) + 2, 6))) for x in range(N)}
    w = 0
    for y in range(von, max(ende.values()) + 1):
        w = max(w, k.hw(y) or 0)
        # oben gerundet aus dem Kopf heraus statt mit voller Breite (Florens, 11.12.: „Ecken neben dem Pony“)
        b = breite * math.sqrt(min(1.0, (y - von + 1) / 6))
        for x in range(N):
            if y > ende[x] or abs(x - MITTE) > w + b:
                continue
            s_ = (x + 0.5 * math.sin(y / 6.0)) / 2.4
            f = s_ - math.floor(s_)
            HINTEN[(x, y)] = 'j' if f < 0.25 else 'H' if f > 0.8 and y < von + 6 else 'h'


def locke(k, g, von, bis, breite, aussen=0.0, schwung=1.0):
    """Strähnen, die das Gesicht rahmen: oben breite Punkte neben dem Gesicht, nach unten spitz zulaufend und leicht nach
    außen schwingend; Gesicht bleibt frei"""
    for y in range(von, bis + 1):
        t = (y - von) / max(1, bis - von)
        b = breite * (1 - t) ** 0.8 + 0.4
        hw = k.hw(min(y, k.u[-1][0])) or 0
        rand_ = max(hw, k.hw(von) or 0 if t < 0.3 else hw) + aussen + schwung * math.sin(t * math.pi) * 1.2
        for x in range(N):
            d = abs(x + 0.5 - MITTE) - rand_
            if 0 <= d <= b and not k.drin(x, y):
                g[(x, y)] = 'H'


def kreis(g, cx, cy, r, ch='H'):
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r and 0 <= x < N and 0 <= y < N:
                g[(x, y)] = ch


def straehnen(g, k, rnd, px=None, py=None, dichte=1.0, senkrecht_ab=None):
    """Strähnenlinien: auf dem Kopf strahlenförmig vom Scheitel, darunter senkrecht; ab und zu tiefe Spalten"""
    px = MITTE if px is None else px
    py = k.top + 1 if py is None else py
    senk = k.top + 9 if senkrecht_ab is None else senkrecht_ab
    zit = [rnd() for _ in range(64)]
    for (x, y), ch in list(g.items()):
        if ch != 'H':
            continue
        if y < senk:
            a = math.atan2(y + 0.5 - py, x + 0.5 - px)
            s = a * 6 * dichte + zit[int(math.hypot(x - px, y - py)) // 4 % 64] * 0.12
        else:
            s = (x + 0.6 * math.sin(y / 5.0)) / 3.0 * dichte
        f = s - math.floor(s)
        if f < 0.2:
            g[(x, y)] = 'h'
        elif 0.5 < f < 0.58 and zit[(x // 2 * 7 + y // 6) % 64] < 0.3:
            g[(x, y)] = 'j'


def rand(g, k):
    """Umriss: Rand zum Grund o, Rand zum Gesicht j (weicher Übergang zur Haut)"""
    for (x, y), ch in list(g.items()):
        if ch not in 'HhjW':
            continue
        nb = [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)]
        if any(p not in g for p in nb):
            haut = any(p not in g and k.drin(*p) for p in nb)
            # unterhalb der Kappe weiche dunkle Kante statt Umriss (den Umriss zum Grund zieht cpxFinish)
            g[(x, y)] = 'j' if (haut and y > k.top + 3) or y > k.top + 10 else 'o'


# ---------- die Frisuren (Maße für den Menschenkopf, Scheitel bei 7, Augen bei 19, Kinn bei 32) ----------
def kurz(k, g, r):
    kappe(k, g, 1.2, k.top + 6, 17, unten=17, pony=14)
    straehnen(g, k, r)


def seite(k, g, r):
    """Seitenscheitel (links), Tolle: auf der rechten Seite mehr Fülle, Pony schräg über die Stirn gestrichen"""
    kappe(k, g, 1.4, k.top + 5.5, 17, unten=17, pony=12.5, schraeg=0.22, zahn=5)
    for x in range(N):  # Tolle: zusätzliche Fülle rechts vom Scheitel
        dx = x - (MITTE - 5)
        if 0 < dx < 16:
            hoch = 2.2 * math.sin(dx / 16 * math.pi)
            for y in range(int(k.top - hoch), k.top + 2):
                if k.abstand(x, y) <= 1.4 + hoch:
                    g[(x, y)] = 'H'
    for y in range(k.top, k.top + 4):  # Scheitellinie
        g[(int(MITTE) - 5, y)] = 'j'
    straehnen(g, k, r, px=MITTE - 5)


def topf(k, g, r):  # Topfschnitt: gerader Pony, gerade Seiten
    kappe(k, g, 1.6, k.top + 6.5, k.top + 6.5, unten=19, kurve=1)
    for (x, y) in list(g):
        if y > k.top + 6 and abs(x - MITTE) < k.hw(y) - 1.5 and k.drin(x, y):
            del g[(x, y)]
    straehnen(g, k, r, senkrecht_ab=k.top + 3)


def zurueck(k, g, r):  # Geheimratsecken / Halbglatze: Haar nur seitlich und hinten
    kappe(k, g, 1.4, k.top + 6, 18, unten=19)
    for (x, y) in list(g):
        if abs(x - MITTE) < k.hmax * 0.55 and y < k.top + 9:
            del g[(x, y)]
    straehnen(g, k, r, senkrecht_ab=k.top)


def geschoren(k, g, r):  # Stoppeln: dünne Kappe, viel Haut scheint durch
    kappe(k, g, 0.6, k.top + 6, 17, unten=16)
    for (x, y) in list(g):
        if (x + y * 2) % 3 and k.drin(x, y):
            del g[(x, y)]
        elif (x, y) in g:
            g[(x, y)] = 'h'


def lang(k, g, r, bis=37, breite=4):
    """lang: schlanke Kappe mit Pony, schmal zulaufende Strähnen rahmen das Gesicht, die Masse fällt hinter Kopf,
    Hals und Schultern und endet in Spitzen"""
    kappe(k, g, 1.4, k.top + 6, 17, unten=19, pony=15)
    locke(k, g, 15, bis - 6, 5.0, aussen=0.0)
    nacken(k, 12, bis, breite, r)
    straehnen(g, k, r)


def elf(k, g, r, bis=34):
    kappe(k, g, 1.2, k.top + 5.5, 15, unten=17, pony=14)
    locke(k, g, 14, bis - 4, 4.2, aussen=0.0, schwung=0.6)
    nacken(k, 11, bis, 4.2, r, zipfel=2)
    straehnen(g, k, r, dichte=1.2)


def locken(k, g, r):
    kappe(k, g, 2.4, k.top + 5.5, 17, unten=19, rnd=r, rand=1.0, pony=14)
    for (x, y) in list(g):  # Locken: kleine Ringe
        if g[(x, y)] == 'H' and ((x // 3) + (y // 3)) % 2 == 0 and (x % 3, y % 3) in ((0, 0), (1, 0), (0, 1)):
            g[(x, y)] = 'h'


def wild(k, g, r):
    kappe(k, g, 2.0, k.top + 5.5, 18, unten=20, rnd=r, rand=0.8, pony=14)
    for i in range(7):  # abstehende Büschel als Keile
        a = math.pi * (0.08 + 0.84 * i / 6)
        lang_ = 4 + int(r() * 3)
        for t in range(0, lang_):
            b = 1.6 * (1 - t / lang_)
            cx = MITTE - math.cos(a) * (k.hmax + 1 + t)
            cy = k.top + 9 - math.sin(a) * (10 + t)
            for x in range(int(cx - 2), int(cx + 3)):
                for y in range(int(cy - 2), int(cy + 3)):
                    if 0 <= x < N and 0 <= y < N and math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= b + 0.4:
                        g[(x, y)] = 'H'
    straehnen(g, k, r)


def irokese(k, g, r):
    """Streifen in der Mitte des Schädels, oben als Büschel aus Zacken aufgestellt; seitlich kahl"""
    for y in range(k.top, k.top + 9):
        for x in range(N):
            if abs(x + 0.5 - (MITTE + 0.5)) <= 2.4 and (y < k.top + 2 or k.drin(x, y)):
                g[(x, y)] = 'H'
    for i, (ox, lang_) in enumerate(((-3, 5), (-1.2, 7), (1.2, 7), (3, 5))):
        for t in range(lang_ + 1):
            cx = MITTE + 0.5 + ox * (1 + t / 6)
            b = 1.9 * (1 - t / (lang_ + 1)) + 0.6
            y = k.top + 1 - t
            for x in range(N):
                if abs(x + 0.5 - cx) <= b and y >= 1:
                    g[(x, y)] = 'H'
    straehnen(g, k, r, py=k.top + 10, senkrecht_ab=0)


def knoten(k, g, r, gross=False):
    kappe(k, g, 1.2, k.top + 6, 16, unten=16)
    if gross:
        kreis(g, MITTE + 0.5, k.top - 3, 3.8)
    else:
        kreis(g, MITTE + 0.5, k.top - 2, 3.0)
        for y in range(k.top - 7, k.top - 3):  # Schopf
            g[(int(MITTE), y)] = 'H'
            g[(int(MITTE) + 1, y)] = 'H'
    straehnen(g, k, r, px=MITTE, py=k.top - 1)


def zoepfe(k, g, r, bis=40):
    """zwei geflochtene Zöpfe hinter den Ohren nach vorn über die Schultern: Glieder wechselnd links/rechts versetzt,
    nach unten schmaler, mit Lederband und kleinem Pinsel am Ende"""
    kappe(k, g, 1.2, k.top + 6, 15, unten=16, pony=15)
    w = k.hw(19) or k.hmax
    for s_ in (-1, 1):
        cx0 = MITTE + s_ * (w + 2.2)
        y = 16
        i = 0
        while y < bis - 3:
            t = (y - 16) / (bis - 16)
            rad = 2.8 - 0.8 * t
            cx = cx0 + (0.6 if i % 2 else -0.6) * s_
            for yy in range(y - 1, y + 4):
                for x in range(int(cx - 4), int(cx + 5)):
                    e = ((x + 0.5 - cx) / rad) ** 2 + ((yy + 0.5 - (y + 1.5)) / 2.3) ** 2
                    if e <= 1:
                        g[(x, yy)] = 'h' if yy >= y + 3 or (x + 0.5 - cx) * s_ * (1 if i % 2 else -1) > rad * 0.45 else 'H'
            y += 3
            i += 1
        for x in range(int(cx0 - 2), int(cx0 + 3)):  # Lederband, darunter Pinsel
            if abs(x + 0.5 - cx0) <= 1.8:
                g[(x, y + 1)] = 'W'
                g[(x, y + 2)] = 'W'
        for yy, b in ((y + 3, 1.8), (y + 4, 2.2), (y + 5, 2.0), (y + 6, 1.2)):
            for x in range(int(cx0 - 3), int(cx0 + 4)):
                if abs(x + 0.5 - cx0) <= b:
                    g[(x, yy)] = 'h' if (x + yy) % 2 else 'H'
    nacken(k, 12, 22, 1.5, r)
    straehnen(g, k, r, senkrecht_ab=15)


def dreads(k, g, r):
    kappe(k, g, 1.4, k.top + 6, 16, unten=16, pony=15)
    w = k.hmax
    for i in range(-4, 5):  # Filzlocken rundum, je 2 breit, mit Lücken
        if i in (-1, 0, 1):
            continue
        x0 = int(MITTE + i * 3.2 * (1 if abs(i) < 3 else 1.05)) if abs(i) >= 2 else None
        if x0 is None:
            continue
        for y in range(14, 30 + int(r() * 6)):
            for x in (x0 - 1, x0, x0 + 1):
                if not k.drin(x, y) and abs(x - MITTE) <= w + 5:
                    g[(x, y)] = 'h' if y % 3 == 0 else 'H'
    straehnen(g, k, r)


FRISUREN = {
    'hairShort': kurz,
    'hairSide': seite,
    'hairBowl': topf,
    'hairReceding': zurueck,
    'hairShaved': geschoren,
    'hairLong': lambda k, g, r: lang(k, g, r, bis=36, breite=4),
    'hairLongW': lambda k, g, r: lang(k, g, r, bis=42, breite=4.6),
    'hairElf': elf,
    'hairElfW': lambda k, g, r: elf(k, g, r, bis=41),
    'hairCurly': locken,
    'hairWild': wild,
    'hairMohawk': irokese,
    'hairTopknot': knoten,
    'hairBun': lambda k, g, r: knoten(k, g, r, gross=True),
    'hairBraids': zoepfe,
    'hairDread': dreads,
}


def halb(g, k, rand_=True, voll=False):
    """Zeilen ab der ersten belegten: symmetrisch die linke Hälfte (24 Zeichen, gespiegelt), voll = 48 Zeichen"""
    sym = {}
    for (x, y), ch in g.items():
        if voll:
            sym[(x, y)] = ch
        elif x < W:
            sym[(x, y)] = ch
            sym[(N - 1 - x, y)] = ch
    if rand_:
        rand(sym, k)
    if not sym:
        return None
    ys = sorted({y for (_, y) in sym})
    b = N if voll else W
    return ys[0], [''.join(sym.get((x, y), '.') for x in range(b)) for y in range(ys[0], ys[-1] + 1)]


UNSYM = {'hairSide'}  # in voller Breite gezeichnet
# Bündel (Florens' Vorlage Pixel-Portraits, 11.12. – nur das Prinzip): Haar fällt in Strähnenbündeln, jedes Bündel auf der
# Lichtseite hell, dazwischen dunkle Spalten, unten in Spitzen auslaufend; über dem Scheitel ein Glanzband.
# Nicht für Frisuren mit eigener Struktur (Locken, Zöpfe, Dreads, Stoppeln).
OHNE_BUENDEL = {'hairShaved', 'hairCurly', 'hairBraids', 'hairDread'}


def buendel(g, k, breite=4.6):
    px, py = MITTE, k.top + 1
    senk = k.top + 9
    for (x, y), ch in list(g.items()):
        if ch not in ('H', 'h'):
            continue
        if y < senk:
            a = math.atan2(y + 0.5 - py, x + 0.5 - px)
            s = a * 22 / breite
        else:
            s = (x + 0.6 * math.sin(y / 5.0)) / breite
        f = s - math.floor(s)
        r = math.hypot(x + 0.5 - px, (y + 0.5 - py) * 1.3)
        if f < 0.16:
            g[(x, y)] = 'j'
        elif f < 0.42 or 5.5 < r < 7.5:
            g[(x, y)] = 'H'
        else:
            g[(x, y)] = 'h'
    # Spitzen: unten an den Spalten eine Kerbe
    for (x, y), ch in list(g.items()):
        if ch == 'j' and y > k.top + 8 and (x, y + 1) not in g:
            g.pop((x, y), None)
            if (x, y - 1) in g and g[(x, y - 1)] == 'j':
                g.pop((x, y - 1), None)


def ohren(k):
    """Punkte der Ohren des Kopfes (koepfe.py: ohr, ohrspitze, ohr_hoch), linke Hälfte – dort bleibt das Haar frei,
    damit Ohren sichtbar bleiben, ohne dass der Kopf über das Haar malt (sonst Hautecken neben dem Pony, 11.12.)"""
    m = KOEPFE[k.name]
    P = set()
    for (x0, y0, x1, y1) in m.get('ohr', []):
        P |= {(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)}
    for (xs, y) in m.get('ohrspitze', []):
        P |= {(x, y) for x in range(xs, int(MITTE)) if not k.drin(x, y)}
    for (y, x0, x1) in m.get('ohr_hoch', []):
        P |= {(x, y) for x in range(x0, int(MITTE) if x1 is None else x1 + 1) if not k.drin(x, y)}
    return P | {(N - 1 - x, y) for (x, y) in P}


def male(frisur, kopf):
    """(vorn, hinten): vorn = (y, Zeilen) über dem Kopf; hinten = (y, Zeilen) hinter Kopf und Rumpf oder None"""
    k = Kopf(kopf)
    g = {}
    HINTEN.clear()
    r = zufall(sum(map(ord, frisur + kopf)))
    FRISUREN[frisur](k, g, r)
    if frisur not in OHNE_BUENDEL:
        buendel(g, k)
        buendel(HINTEN, k)
    frei = ohren(k)  # Ohren liegen vor dem Haar (der Kopf malt nicht mehr über das feine Haar)
    g = {p: ch for p, ch in g.items() if p not in frei}
    hinten = {p: ch for p, ch in HINTEN.items() if p not in g and p not in frei}
    v = frisur in UNSYM
    return halb(g, k, voll=v), halb(hinten, k)


def js():
    out = ['/* Autobattler · Frisuren der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/haare.py – nicht von Hand',
           '   ändern. Je Frisur und Kopfgruppe die linke Hälfte (24 Zeichen, gespiegelt); ersetzt im feinen Bild das grobe',
           '   Haar (40-chrpix-fein.js, cpxHaarFein). */']
    for f in FRISUREN:
        out.append(f'if (CPX_ART.{f}) CPX_ART.{f}.f48 = {{')
        teile = []
        for gname, kopf in GRUPPEN.items():
            (y0, L), hinten = male(f, kopf)
            zeilen = lambda L, e: ',\n'.join(f"{e}'{r}'" for r in L)
            h = f",\n    hinten: {{ y: {hinten[0]}, L: [\n{zeilen(hinten[1], '      ')}\n    ] }}" if hinten else ''
            teile.append(f"  {gname}: {{ y: {y0}, L: [\n{zeilen(L, '    ')}\n  ]{h} }}")
        out.append(',\n'.join(teile))
        out.append('};')
    return '\n'.join(out) + '\n'


def vorschau(datei, s=6):
    from PIL import Image
    import koepfe
    F = {'W': (106, 74, 44), 'H': (176, 120, 60), 'h': (130, 84, 40), 'j': (70, 44, 24), 'o': (18, 12, 12),
         'S': (214, 170, 136), 's': (170, 128, 100), 'z': (120, 84, 66), 'e': (80, 140, 220), 'r': (120, 40, 40), 'w': (232, 224, 208)}
    im = Image.new('RGB', (len(FRISUREN) * (N + 2) * s, len(GRUPPEN) * (N + 2) * s), (60, 66, 80))
    for gi, kopf in enumerate(GRUPPEN.values()):
        ky0, KL = koepfe.male(KOEPFE[kopf])
        for fi, f in enumerate(FRISUREN):
            (y0, L), hinten = male(f, kopf)
            ox, oy = fi * (N + 2) * s, gi * (N + 2) * s
            for lay, (yy0, LL) in enumerate(([hinten] if hinten else []) + [(ky0, KL), (y0, L)]):
                for j, row in enumerate(LL):
                    for x, ch in enumerate(row):
                        if ch == '.':
                            continue
                        for xx in ((x,) if len(row) == N else (x, N - 1 - x)):
                            im.paste(F.get(ch, (255, 0, 255)), (ox + xx * s, oy + (yy0 + j) * s, ox + xx * s + s, oy + (yy0 + j) * s + s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-haare.js')
    open(ziel, 'w').write(js())
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Frisuren:', ', '.join(FRISUREN), '· Gruppen:', ', '.join(GRUPPEN))
