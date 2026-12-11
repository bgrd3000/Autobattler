"""Rümpfe der Charakterbilder (Rüstung, Kleidung) im 48er-Raster neu zeichnen – Florens, 10.12., 22:45: „Danach Kleidung,
Rüstung und Waffen überarbeiten“, 11.12.: „Weiter“.

Bisher wurden die Rümpfe aus dem 32er-Raster vergrößert (1,5 Punkte je grobem Punkt) und danach nur gemustert. Hier wird
jeder Rumpf für 48 Punkte gezeichnet: gemeinsamer Umriss (Schultern, Arme, Brust, Hals), darauf Werkstoffe mit eigener
Zeichnung – Kettenringe, Schuppenreihen, Plattenlagen mit Nieten, Stofffalten, Fellsträhnen, Leder mit Naht – und die
Teile, die einen Rumpf erkennbar machen (Schulterstücke, Kragen, Gürtel mit Schnalle, Wappenrock, Knöpfe, Saum).
Licht und Wölbung gibt danach die Feinstufe (40-chrpix-fein.js, cpxModell), Einsetzen und Verdecken regelt cpxRumpfFein.

Farbrollen wie im Spiel (cpxCol): M m n Metall, C c d Stoff, L l k Fell/Leder, A a Wappenfarbe, Y y Gold, W Holz/Riemen,
B b Knochen, w Weiß, V v Samt, z Halsschatten, o Rand.
Ausgabe: linke Bildhälfte (24 Zeichen je Zeile, gespiegelt ohne Abdunkeln) ab Zeile 28 nach
src/kern/ui/40-chrpix-ruempfe.js (ERZEUGT – dort nicht von Hand ändern).
Aufruf:  python3 tools/portraet/ruempfe.py            schreibt die JS-Datei
         python3 tools/portraet/ruempfe.py bild.png   dazu eine Vorschau
Neuer Rumpf: Funktion r_… und Eintrag in RUEMPFE (Name = Rumpf-Baustein aus CPX_ART)."""
import os, sys

N, H, Y0 = 24, 20, 28  # halbe Breite, Höhe, erste Zeile im 48er-Bild
HALS = 18              # ab hier Halsmitte (x 18–23)
MITTE = 23.5           # Bildmitte (zwischen Spalte 23 und 24)


# ---------- Umriss ----------
def top_breit(x):
    """oberste Zeile je Spalte bei breiten Schultern (Rüstung, Wams)"""
    if x >= HALS:
        return 3
    if x >= 14:
        return 2
    if x >= 6:
        return 3
    return {0: 9, 1: 6, 2: 5, 3: 4, 4: 4, 5: 3}[x]


def top_robe(x):
    """Roben und Kutten: weiche, etwas hängende Schultern – gerundet, nicht als Schräge (Florens, 11.12.: schmale Robe
    „ist nur ein Dreieck“)"""
    if x >= HALS:
        return 3
    if x >= 14:
        return 2
    if x >= 8:  # fast waagrechte Schulterlinie, erst außen über den Oberarm gerundet
        return 3
    return {7: 4, 6: 4, 5: 4, 4: 5, 3: 6, 2: 7, 1: 9, 0: 12}[x]


def aermel(r, x0=13):
    """Ärmelnaht und Faltenwurf am Oberarm (Roben haben keine Armtrennung)"""
    for y in range(5, H):
        x = x0 + (y - 5) // 6
        if r.innen(x, y):
            r.g[(x, y)] = 'd'
            if r.innen(x + 1, y):
                r.g[(x + 1, y)] = 'C'
    for y in range(7, H, 4):  # Falten am Arm
        for x in range(2, x0 - 2):
            if r.innen(x, y) and (x + y) % 5 == 0:
                r.g[(x, y)] = 'c'


def trennung(y):
    """Spalte der Linie zwischen Arm und Brust"""
    return 14 if y < 8 else 15 if y < 15 else 16


class Rumpf:
    def __init__(self, top=top_breit, arm=True):
        self.g = {}
        self.top = top
        self.arm = arm
        # Hals: Schatten unter dem Kinn
        for y in range(0, 3):
            for x in range(HALS, N):
                self.g[(x, y)] = 'z'
            self.g[(HALS - 1, y)] = 'o'

    def innen(self, x, y):
        return 0 <= x < N and 0 <= y < H and y > self.top(x) - (1 if x >= HALS else 0)

    def setze(self, x, y, ch):
        if self.innen(x, y):
            self.g[(x, y)] = ch

    def ist_arm(self, x, y):
        return self.arm and x < trennung(y)

    def ist_brust(self, x, y):
        return not self.arm or x > trennung(y)

    def fuelle(self, fn, wo=None):
        """fn(x, y) -> Zeichen oder None, für alle Punkte im Rumpf (wo: arm | brust | None)"""
        for y in range(H):
            for x in range(N):
                if not self.innen(x, y):
                    continue
                if wo == 'arm' and not self.ist_arm(x, y):
                    continue
                if wo == 'brust' and not self.ist_brust(x, y):
                    continue
                ch = fn(x, y)
                if ch:
                    self.g[(x, y)] = ch

    def zeile(self, y, ch, x0=0, x1=N - 1):
        for x in range(x0, x1 + 1):
            self.setze(x, y, ch)

    def rand(self):
        """Außenrand und Trennlinie Arm/Brust"""
        for y in range(H):
            for x in range(N):
                if not self.innen(x, y):
                    continue
                if not self.innen(x - 1, y) or (not self.innen(x, y - 1) and x < HALS):
                    self.g[(x, y)] = 'o'
                elif self.arm and x == trennung(y) and y > self.top(x):
                    self.g[(x, y)] = 'o'

    def zeilen(self):
        return [''.join(self.g.get((x, y), '.') for x in range(N)) for y in range(H)]


# ---------- Werkstoffe ----------
def kette(x, y):
    """Kettenringe: versetzte Ringe 3 × 2, oben hell, unten dunkel"""
    r = (x + (y // 2) % 2 * 1 + (0 if y % 2 == 0 else 1)) % 3
    return ('M', 'm', 'n')[r] if y % 2 == 0 else ('m', 'n', 'n')[r]


def schuppe(x, y, hell='M', mittel='m', dunkel='n'):
    """Schuppenreihen: je Reihe 3 Zeilen, versetzt; Schuppe oben hell, Unterkante dunkel"""
    reihe, z = y // 3, y % 3
    u = (x + (reihe % 2) * 2) % 4
    if z == 0:
        return hell if u in (1, 2) else mittel
    if z == 1:
        return mittel if u != 3 else dunkel
    return dunkel if u != 1 else mittel


def lagen(y0, hoehe, x, y, niet=None):
    """Plattenlagen ab y0, je hoehe Zeilen: Oberkante hell, Unterkante dunkel, Niete (x-Liste) in der Mitte"""
    z = (y - y0) % hoehe
    if z == 0:
        return 'M'
    if z == hoehe - 1:
        return 'n'
    if niet and z == 1 and x in niet:
        return 'n'
    return 'M' if z == 1 else 'm'


def stoff(falten, tief_ab=99):
    """Stoff mit senkrechten Falten (x je Falte, leicht wellig); unter tief_ab tiefe Falten"""
    def f(x, y):
        for fx in falten:
            fx2 = fx + (1 if (y // 5) % 2 and fx % 2 else 0)
            if x == fx2:
                return 'd' if y >= tief_ab else 'c'
            if x == fx2 - 1:
                return 'C'
        return 'C' if (x + y) % 11 else 'c'
    return f


def fell(x, y):
    """Fell: Grundton, schräge Strähnen, dunkle Spitzen"""
    if (x * 2 + y * 3) % 7 == 0:
        return 'k'
    if (x * 3 + y) % 5 == 0:
        return 'l'
    return 'L'


# ---------- Bauteile ----------
def guertel(r, y, ch='a', schnalle='Y', x0=0):
    r.zeile(y, ch, x0)
    r.zeile(y + 1, ch, x0)
    for x in (21, 22):
        r.setze(x, y, schnalle)
        r.setze(x, y + 1, 'y' if schnalle == 'Y' else schnalle)
    r.setze(20, y, 'o')
    r.setze(20, y + 1, 'o')


def schulterplatte(r, y0, y1, x1=14, niet=(4, 9)):
    """Schulterstück aus Lagen über dem Arm, unten mit dunkler Kante"""
    for y in range(y0, y1 + 1):
        for x in range(0, x1 + 1):
            if r.innen(x, y) and r.ist_arm(x, y):
                r.g[(x, y)] = lagen(y0, 3, x, y, niet)
    r.zeile(y1 + 1, 'o', 0, trennung(y1 + 1) - 1)


def knoepfe(r, ys, ch='Y'):
    for y in ys:
        r.setze(22, y, ch)


# ---------- Rümpfe ----------
def r_ruestung():
    """Brustpanzer mit Schulterplatten aus Lagen, Ärmel aus Stoff, Gürtel, Beintaschen"""
    r = Rumpf()
    r.fuelle(stoff([6, 11], 14), 'arm')
    schulterplatte(r, 3, 11)
    # Brust: gewölbte Platte, Mittelgrat, unten Bauchreifen
    r.fuelle(lambda x, y: 'M' if x >= 21 and y < 11 else 'm' if y < 11 else None, 'brust')
    r.fuelle(lambda x, y: 'n' if x == 17 and y < 11 else None, 'brust')
    for y in range(11, 14):
        r.fuelle(lambda x, yy, y=y: lagen(11, 3, x, yy) if yy == y else None, 'brust')
    guertel(r, 14)
    r.fuelle(lambda x, y: lagen(16, 4, x, y, (19,)) if y >= 16 else None, 'brust')
    r.rand()
    return r


def r_kette():
    """Kettenhemd über Arme und Brust, Gürtel, unten der Waffenrock"""
    r = Rumpf()
    r.fuelle(kette)
    r.fuelle(stoff([5, 10], 99), 'arm')
    r.fuelle(lambda x, y: kette(x, y) if y < 13 else None, 'arm')
    guertel(r, 13)
    r.fuelle(lambda x, y: ('C' if x % 5 else 'c') if y >= 15 else None, 'brust')
    r.zeile(15, 'n', 17)
    r.rand()
    return r


def r_schuppe():
    """Schuppenpanzer bis zum Gürtel, darunter Stoff"""
    r = Rumpf()
    r.fuelle(schuppe)
    guertel(r, 12)
    r.fuelle(lambda x, y: stoff([5, 11, 19], 17)(x, y) if y >= 14 else None)
    r.rand()
    return r


def r_leder():
    """Lederwams: Nähte, Schnürung vorn, Schulterkappe, Gürtel"""
    r = Rumpf()
    r.fuelle(lambda x, y: 'l' if x in (8, 18) or (x + y) % 13 == 0 else 'L')
    r.fuelle(lambda x, y: ('k' if y == 7 else 'L' if y < 7 else None), 'arm')
    for y in range(4, 12, 2):  # Schnürung
        r.setze(22, y, 'k')
        r.setze(23, y + 1, 'k')
        r.setze(21, y + 1, 'l')
    guertel(r, 13, 'k')
    r.fuelle(lambda x, y: ('L' if x % 4 else 'l') if y >= 15 else None)
    r.rand()
    return r


def r_wappenrock():
    """Kettenärmel, darüber ein Wappenrock mit Wappenstreifen"""
    r = Rumpf()
    r.fuelle(kette, 'arm')
    r.fuelle(stoff([18], 99), 'brust')
    r.fuelle(lambda x, y: 'A' if x in (22, 23) and 4 <= y < 12 else 'a' if x == 21 and 4 <= y < 12 else None, 'brust')
    r.zeile(3, 'a', 16)  # Halssaum
    guertel(r, 13)
    r.fuelle(lambda x, y: ('C' if x != 19 else 'c') if y >= 15 else None, 'brust')
    r.rand()
    return r


def r_platte():
    """Vollharnisch: runde Schulterglocken mit Wulst, Halsberge, Brustplatte, Beintaschen"""
    r = Rumpf()
    r.fuelle(stoff([6, 11], 14), 'arm')
    # Schulterglocke: Kreisbogen
    for y in range(1, 14):
        for x in range(0, 16):
            d = ((x - 8) ** 2) / 64 + ((y - 6) ** 2) / 49
            if d <= 1 and y >= 2:
                r.g[(x, y)] = 'o' if d > 0.86 else 'M' if d > 0.7 and y < 7 else 'n' if d > 0.7 else 'M' if y < 5 else 'm'
    for (x, y) in ((5, 4), (11, 4), (3, 8), (13, 8)):
        r.g[(x, y)] = 'Y'
    r.fuelle(lambda x, y: 'M' if x >= 21 else 'm', 'brust')
    for y in (3, 5):  # Halsberge
        r.zeile(y, 'n', 17)
    r.zeile(4, 'M', 17)
    r.fuelle(lambda x, y: 'n' if x == 22 and 6 <= y < 12 else None, 'brust')
    guertel(r, 13, 'A', 'Y')
    r.fuelle(lambda x, y: lagen(15, 3, x, y, (19,)) if y >= 15 else None, 'brust')
    r.rand()
    # Glocke liegt über der Trennlinie
    for y in range(2, 14):
        for x in range(13, 16):
            d = ((x - 8) ** 2) / 64 + ((y - 6) ** 2) / 49
            if 0.86 < d <= 1:
                r.g[(x, y)] = 'o'
    return r


def r_fellkragen():
    """Fellkragen über den Schultern, darunter Stoffärmel und Brustplatte"""
    r = Rumpf()
    r.fuelle(stoff([5, 10], 99), 'arm')
    r.fuelle(lambda x, y: 'M' if x >= 21 else 'm', 'brust')
    guertel(r, 14)
    r.rand()
    for y in range(1, 10):
        for x in range(0, N):
            if r.innen(x, y) or (y >= 1 and x >= 12):
                kante = y == 9 - (x % 3 == 0) or (y == 8 and x % 3 == 1)
                if y <= 9 - (x % 3 == 0):
                    r.g[(x, y)] = 'k' if kante else fell(x, y)
    for y in range(1, 3):
        for x in range(HALS, N):
            r.g[(x, y)] = fell(x, y)
    for x in range(12, N):
        if (x, 0) in r.g:
            r.g[(x, 0)] = 'o' if x < 16 else 'z'
    return r


def r_lumpen():
    """Zerrissene Kleider: Flicken, Risse, ausgefranster Saum"""
    r = Rumpf()
    r.fuelle(stoff([5, 12, 19], 12))
    for (x0, y0) in ((3, 9), (17, 6)):
        for y in range(y0, y0 + 3):
            for x in range(x0, x0 + 3):
                r.setze(x, y, 'd' if (x + y) % 2 else 'c')
    r.setze(9, 7, 'o')
    r.setze(10, 8, 'o')
    r.setze(21, 11, 'o')
    r.zeile(12, 'W', 15)  # Strick
    r.rand()
    for x in range(N):  # Fransen
        if x % 3 == 1:
            r.g.pop((x, 19), None)
            if x % 6 == 1:
                r.g.pop((x, 18), None)
    return r


def r_edel():
    """Wams eines Edlen: Stehkragen in Wappenfarbe, Puffärmel mit Schlitzen, Goldknöpfe, Gürtel"""
    r = Rumpf()
    r.fuelle(lambda x, y: ('A' if (x + y // 3) % 4 == 0 else 'C') if y < 10 else stoff([6, 11], 99)(x, y), 'arm')
    r.zeile(10, 'c', 0, 14)
    r.fuelle(stoff([18], 99), 'brust')
    for y in range(0, 4):  # Stehkragen
        for x in range(15, 18):
            r.g[(x, y)] = 'A' if x == 16 else 'a'
    knoepfe(r, (5, 7, 9, 11))
    guertel(r, 13)
    r.rand()
    return r


def r_knochen():
    """Knochenpanzer: Rippen über der Brust, Wirbel als Schulterstück, Leder darunter"""
    r = Rumpf()
    r.fuelle(lambda x, y: 'L' if (x + y) % 6 else 'l')
    for y in range(4, 13, 2):  # Rippen
        r.fuelle(lambda x, yy, y=y: ('B' if x > 16 else 'b') if yy == y and x > 15 else None, 'brust')
    r.fuelle(lambda x, y: 'B' if x == 23 and 3 <= y < 13 and y % 2 else None, 'brust')
    for i, (x, y) in enumerate(((3, 5), (6, 4), (9, 4), (12, 5))):  # Wirbel auf der Schulter
        for dx in range(-1, 2):
            r.setze(x + dx, y, 'B')
            r.setze(x + dx, y + 1, 'b')
    r.zeile(13, 'o')
    r.fuelle(lambda x, y: stoff([5, 11, 19], 99)(x, y) if y >= 14 else None)
    r.rand()
    return r


def r_kutte():
    """Mönchskutte: weiter Kragen in Falten, Strick als Gürtel mit Knoten"""
    r = Rumpf(top_robe, arm=False)
    r.fuelle(stoff([4, 9, 15], 15))
    aermel(r)
    # Kapuzenkragen: Falten um den Hals
    for y in range(2, 8):
        for x in range(12, N):
            if r.innen(x, y) and (x - 12) + (y - 2) * 2 < 14 + (y - 2):
                r.g[(x, y)] = 'd' if (x + y) % 4 == 0 else 'c'
    r.zeile(8, 'd', 12)
    r.zeile(12, 'W')
    r.setze(21, 13, 'W')
    r.setze(21, 14, 'W')
    r.setze(21, 15, 'k')
    r.rand()
    return r


def r_brigantine():
    """Brigantine: Stoff mit Nietenreihen, Gürtel, darunter Plattenschurz"""
    r = Rumpf()
    r.fuelle(stoff([7, 19], 99))
    r.fuelle(lambda x, y: 'Y' if y < 12 and y % 3 == 1 and x % 3 == 1 else 'c' if y < 12 and y % 3 == 2 else None)
    guertel(r, 12)
    r.fuelle(lambda x, y: lagen(14, 3, x, y) if y >= 14 else None)
    r.rand()
    return r


def r_mantel():
    """Mantel über den Schultern, vorn offen über der Brustplatte, Goldspange"""
    r = Rumpf()
    # Brustplatte nur im schmalen Spalt vorn (wie im groben Bild), der Mantel deckt den Rest
    r.fuelle(lambda x, y: 'M' if x >= 22 else 'm' if x >= 20 else None)
    r.fuelle(lambda x, y: lagen(12, 3, x, y) if x >= 20 and y >= 12 else None)
    kante = lambda y: 19 - max(0, 5 - y) // 2  # noqa: E731
    mantel = lambda x, y: x < kante(y) and r.innen(x, y)  # noqa: E731
    r.fuelle(lambda x, y: ('d' if x < 3 else 'c' if x in (7, 13) else 'C') if mantel(x, y) else None)
    r.fuelle(lambda x, y: 'd' if x == kante(y) else None)
    for (x, y) in ((19, 3), (20, 3), (19, 4), (20, 4)):
        r.g[(x, y)] = 'Y'
    r.g[(20, 4)] = 'y'
    r.rand()
    return r


def r_robe():
    """Robe: hängende Schultern, lange Falten, vorn eine Borte in Wappenfarbe"""
    r = Rumpf(top_robe, arm=False)
    r.fuelle(stoff([5, 10, 17], 13))
    aermel(r)
    # Kragen: Schalkragen um den Hals, darunter Schatten
    for y in range(3, 7):
        for x in range(15, 21):
            if r.innen(x, y) and x - 15 >= y - 4:
                r.g[(x, y)] = 'C' if y < 5 else 'c'
    r.zeile(7, 'd', 16, 20)
    r.fuelle(lambda x, y: 'A' if x == 23 else 'a' if x == 22 else 'd' if x == 21 else None)
    r.zeile(12, 'W', 0, 20)  # Gürtel(schnur)
    r.setze(20, 13, 'W')
    r.setze(20, 14, 'k')
    r.rand()
    return r


def r_fell():
    """Fellumhang schräg über Schulter und Brust, darunter Stoff und Gürtel"""
    r = Rumpf()
    r.fuelle(stoff([18], 99))
    guertel(r, 15)
    kante = lambda y: 7 + y  # noqa: E731
    r.fuelle(lambda x, y: ('k' if x >= kante(y) - 1 else fell(x, y)) if x < kante(y) else None)
    r.rand()
    for y in range(4, H):
        x = kante(y)
        if 0 <= x < N:
            r.g[(x, y)] = 'o'
    return r


def r_landsknecht():
    """Landsknecht: geschlitzte Puffärmel (Futter weiß), halber Brustharnisch, Wappenstreifen"""
    r = Rumpf()
    def puff(x, y):
        if y % 5 == 4:
            return 'd'
        return 'w' if (x + (y // 5)) % 4 == 1 else 'C'
    r.fuelle(puff, 'arm')
    r.fuelle(lambda x, y: 'M' if x >= 20 else 'm' if x >= 18 else 'n', 'brust')
    r.fuelle(lambda x, y: 'n' if x == 22 and y < 11 else None, 'brust')
    r.zeile(11, 'n', 16)
    r.fuelle(lambda x, y: puff(x, y) if y >= 12 else None, 'brust')
    r.fuelle(lambda x, y: 'A' if x == 16 else None, 'brust')
    guertel(r, 12, 'a', 'Y', 16)
    r.rand()
    return r


def r_seegarde():
    """Seegarde: goldene Schuppen-Schulterstücke, weißer Waffenrock mit farbigem Saumband, Brust in Schuppen"""
    r = Rumpf()
    r.fuelle(lambda x, y: 'w' if (x + y) % 9 else 'b')
    r.fuelle(lambda x, y: schuppe(x, y, 'Y', 'y', 'n') if y < 9 else None, 'arm')
    r.zeile(9, 'o', 0, 14)
    r.fuelle(lambda x, y: schuppe(x, y) if y < 8 else None, 'brust')
    r.zeile(8, 'y', 16)
    r.zeile(13, 'C')
    r.zeile(14, 'c')
    r.fuelle(lambda x, y: 'C' if x >= 22 and y >= 9 else None, 'brust')
    r.rand()
    return r


def r_magier():
    """Magierrobe aus schwarzem Samt: Goldborten am V-Ausschnitt, farbiges Untergewand, Gürtel mit Schnalle"""
    r = Rumpf(top_robe, arm=False)
    r.fuelle(lambda x, y: 'v' if x in (4, 9) else 'V')
    ausschnitt = lambda y: 15 - y // 3  # noqa: E731
    r.fuelle(lambda x, y: ('Y' if x == ausschnitt(y) else 'C' if x > ausschnitt(y) + 3 else 'c' if x > ausschnitt(y) else None))
    r.fuelle(lambda x, y: 'c' if x == 21 and y > 6 else None)
    for y in range(0, 4):
        r.g[(15, y)] = 'Y'
        r.g[(14, y)] = 'V' if y > 1 else 'o'
    r.zeile(10, 'y', 0, ausschnitt(10) - 1)
    r.zeile(14, 'W', ausschnitt(14))
    r.zeile(15, 'W', ausschnitt(15))
    for x in (22, 23):
        r.setze(x, 14, 'Y')
        r.setze(x, 15, 'y')
    r.rand()
    return r


# ---------- Statur je Volk (Florens, 11.12.: „Pro Volk 4-5 Körper, passend zur Gesichtsform. Elfen schmal, Zwerge
# breit, orks muskulös. Menschen normal“) ----------
# f: Breite (von der Mitte aus), hub: Schultern höher (+) oder tiefer (−) am Nacken, hals: erste Spalte des Halses
STATUR = {
    'schmal': dict(f=0.84, hub=1, hals=20),
    'breit': dict(f=1.12, hub=-2, hals=16),
    'musk': dict(f=1.16, hub=4, hals=15),
}


def statur(L, f, hub, hals):
    """Rumpf umformen: von der Mitte aus breiter/schmaler, Schultern zum Nacken hin anheben (Trapez), Hals neu"""
    G = {(x, y): ch for y, row in enumerate(L) for x, ch in enumerate(row) if ch != '.'}
    out = []
    for y in range(H):
        row = ''
        for x in range(N):
            if y < 3:  # Hals
                row += 'z' if x >= hals else 'o' if x == hals - 1 else '.'
                continue
            sx = int(round(MITTE - (MITTE - x) / f))
            # Anheben: am stärksten zwischen Schulter und Nacken, außen und am Hals nicht
            w = max(0.0, 1 - abs(x - (hals - 5)) / 7) * max(0.0, 1 - (y - 3) / 9)  # nur oben (Gürtel bleibt gerade)
            sy = y + int(round(hub * w))
            ch = G.get((sx, min(H - 1, max(0, sy))), '.') if sx >= 0 else '.'
            if ch == 'z':
                ch = 'o' if x == hals - 1 else '.' if x < hals else ch
            row += ch
        out.append(row)
    # Oberkante: eine Randlinie, wo der Hals in die Schultern geht
    for y in range(3, H):
        r = list(out[y])
        for x in range(N):
            if r[x] != '.' and r[x] != 'o' and (y == 3 or out[y - 1][x] == '.'):
                r[x] = 'o'
        out[y] = ''.join(r)
    return out


RUEMPFE = {
    'bodyArmor': r_ruestung, 'bodyChain': r_kette, 'bodyScale': r_schuppe, 'bodyLeather': r_leder,
    'bodyTabard': r_wappenrock, 'bodyPlate': r_platte, 'bodyFurCollar': r_fellkragen, 'bodyRags': r_lumpen,
    'bodyNoble': r_edel, 'bodyBones': r_knochen, 'bodyMonk': r_kutte, 'bodyBrigandine': r_brigantine,
    'bodyMantle': r_mantel, 'bodyRobe': r_robe, 'bodyFur': r_fell, 'bodyLands': r_landsknecht,
    'bodySee': r_seegarde, 'bodyMagier': r_magier,
}


def js():
    out = ['/* Autobattler · Rümpfe der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/ruempfe.py – nicht von Hand',
           '   ändern. Linke Hälfte (24 Zeichen, gespiegelt); ersetzt im feinen Bild den groben Rumpf (40-chrpix-fein.js, cpxRumpfFein). */']
    zeilen = lambda L: '[\n' + ',\n'.join(f"  '{r}'" for r in L) + '\n]'  # noqa: E731
    for k, fn in RUEMPFE.items():
        L = fn().zeilen()
        st = ', '.join(f'{n}: {zeilen(statur(L, **P))}' for n, P in STATUR.items())
        out.append(f'if (CPX_ART.{k}) CPX_ART.{k}.f48 = {{ y: {Y0}, L: {zeilen(L)}, statur: {{ {st} }} }};')
    return '\n'.join(out) + '\n'


def vorschau(datei, s=6):
    from PIL import Image
    F = {'M': (200, 204, 214), 'm': (150, 156, 170), 'n': (96, 100, 114), 'o': (18, 12, 12), 'W': (106, 74, 44),
         'C': (70, 96, 170), 'c': (54, 74, 136), 'd': (36, 50, 96), 'A': (200, 60, 50), 'a': (140, 42, 36),
         'L': (150, 110, 70), 'l': (122, 88, 56), 'k': (84, 60, 38), 'Y': (232, 192, 80), 'y': (160, 122, 40),
         'B': (224, 212, 184), 'b': (154, 140, 112), 'w': (232, 224, 208), 'V': (46, 42, 51), 'v': (26, 23, 30),
         'z': (160, 110, 90)}
    im = Image.new('RGB', (len(RUEMPFE) * 52 * s, 4 * (H + 2) * s), (60, 66, 80))
    for i, k in enumerate(RUEMPFE):
      L0 = RUEMPFE[k]().zeilen()
      for zi, L in enumerate([L0] + [statur(L0, **P) for P in STATUR.values()]):
        oy = zi * (H + 2)
        for y, row in enumerate(L):
            for x, ch in enumerate(row):
                if ch == '.':
                    continue
                for xx in (x, 2 * N - 1 - x):
                    im.paste(F.get(ch, (255, 0, 255)), (i * 52 * s + (xx + 2) * s, (oy + y + 1) * s, i * 52 * s + (xx + 3) * s, (oy + y + 2) * s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-ruempfe.js')
    open(ziel, 'w').write(js())
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Rümpfe:', ', '.join(RUEMPFE))
