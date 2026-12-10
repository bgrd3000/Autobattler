"""Bärte der Charakterbilder im 48er-Raster neu zeichnen – Florens, 10.12., 23:39: Vorlagen mit dichten, strukturierten
Bärten (nur als Anregung, eigene Zeichnung).

Wie die Frisuren (haare.py) wird jeder Bart aus dem Kopf abgeleitet: Wangenlinie (an den Seiten hoch bis zu den Ohren, in
der Mitte unter der Nase), Schnurrbart über der Oberlippe, Mund frei, Kinnbart in einer Form (rund, spitz, eckig,
gegabelt) mit Strähnen und spitzen Enden. Farbrollen wie das Haar (H, h, j; A = Perle/Ring, z = Stoppeln auf der Haut);
Licht und Wölbung gibt die Feinstufe. Gruppen: Menschen und Zwerge (Elfen und Orks tragen keine Bärte).

Ausgabe: linke Bildhälfte (24 Zeichen, gespiegelt) nach src/kern/ui/40-chrpix-baerte.js (ERZEUGT – nicht von Hand ändern).
Aufruf:  python3 tools/portraet/baerte.py [bild.png]"""
import math, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from koepfe import KOEPFE, N, W, MITTE  # noqa: E402
from haare import Kopf, zacke, halb  # noqa: E402

GRUPPEN = {'mensch': 'headMan', 'zw': 'headDwarf'}


class Gesicht(Kopf):
    def __init__(self, name):
        super().__init__(name)
        m = KOEPFE[name]
        self.nase = m['nase'][0]
        self.mund, self.mb = m['mund']
        self.kinn = self.u[-1][0]


def bart(k, g, wange=19.0, mitte=None, fuelle=1.5, laenge=4, form='rund', kinn_frei=False, schnurr=True, wangen=True,
         breite_unten=None):
    """Vollbart und seine Abwandlungen.
    wange: Zeile, ab der die Wangen an den Seiten bewachsen sind; mitte: Zeile unter der Nase (Schnurrbart-Oberkante);
    fuelle: wie weit der Bart über Kiefer und Wangen hinaussteht; laenge: Punkte unter dem Kinn;
    form: rund | spitz | eckig | gabel; kinn_frei: Koteletten (Kinn rasiert)."""
    mitte = k.nase + 1 if mitte is None else mitte
    unten = k.kinn + laenge
    b0 = (k.hw(k.kinn - 6) or 6) + fuelle if breite_unten is None else breite_unten
    for y in range(int(min(wange, mitte)), unten + 1):
        for x in range(N):
            dx = abs(x + 0.5 - (MITTE + 0.5))
            hw = k.hw(y)
            if hw is not None and dx <= hw:  # im Gesicht
                rand_t = min(1, dx / max(1, hw))
                ansatz = mitte + (wange - mitte) * rand_t ** 1.2
                if not wangen and dx > k.mb + 2.5:
                    continue
                if y < ansatz:
                    continue
                if kinn_frei and dx < k.mb + 2 and y > k.mund - 1:
                    continue
                if not schnurr and y < k.mund:
                    continue
                g[(x, y)] = 'H'
            else:  # außerhalb: fällt von der breitesten Stelle gerade herab und läuft unten in seiner Form zu
                if y < wange + 2 or kinn_frei or not wangen and y < k.kinn - 2:
                    continue
                wmax = max((k.hw(yy) or 0) for yy in range(int(wange), min(y, k.kinn) + 1)) + fuelle * min(1, (y - wange) / 4)
                if breite_unten is not None and not wangen:
                    wmax = breite_unten
                ys = k.kinn - 5
                t = max(0.0, (y - ys) / max(1, unten - ys))
                if form == 'spitz':
                    w = wmax * (1 - t) ** 0.8
                elif form == 'eckig':
                    w = wmax * (1 if t < 0.7 else 1 - (t - 0.7) * 2.2)
                elif form == 'gabel':
                    w = wmax * (1 - t * 0.55)
                    if dx < 0.8 + 3.4 * max(0, t - 0.4) * 2 and t > 0.4:
                        continue
                else:
                    w = wmax * math.sqrt(max(0, 1 - t ** 2.2))
                if dx <= w:
                    g[(x, y)] = 'H'
    # Mund frei: Ober- und Unterlippe bleiben sichtbar
    for y in (k.mund, k.mund + 1):
        for x in range(N):
            if abs(x + 0.5 - (MITTE + 0.5)) <= k.mb + 0.6:
                g.pop((x, y), None)
    # Enden in Spitzen
    for x in range(N):
        tief = int(round(2 * zacke(abs(x - MITTE) + 1, 4)))
        for y in range(unten - 1, unten + 1):
            if (x, y) in g and y > unten - tief:
                del g[(x, y)]


def schnurrbart(k, g, haengen=3, zwirbel=False, dicke=3):
    """Schnurrbart über der Oberlippe; die Enden hängen um haengen Punkte oder sind nach oben gezwirbelt"""
    y0 = k.nase + 1
    for x in range(N):
        dx = abs(x + 0.5 - (MITTE + 0.5))
        if dx > k.mb + 4:
            continue
        if dx <= k.mb + 1.5:
            for y in range(y0, y0 + dicke + (1 if dx > k.mb - 1 else 0)):
                g[(x, y)] = 'H'
        else:  # Enden
            t = (dx - k.mb - 1) / 3
            yy = y0 + (-int(t * 3) if zwirbel else int(t * haengen))
            for y in range(yy, yy + max(2, dicke - int(t))):
                g[(x, y)] = 'H'


def strukturieren(g, k, dicht=1.0):
    """Strähnen: an den Wangen schräg nach unten-innen, unter dem Mund senkrecht, im Schnurrbart waagrecht;
    dunkle Spalten j, helle Spitzen bleiben H"""
    for (x, y), ch in list(g.items()):
        if ch != 'H':
            continue
        dx = x + 0.5 - (MITTE + 0.5)
        if y < k.mund and abs(dx) <= k.mb + 4 and y >= k.nase + 1:
            s = (y * 2 + abs(dx) * 0.4) / 2.0
        elif y < k.mund:
            s = (abs(dx) * 0.8 + y * 0.6) / 2.2
        else:
            s = (dx + 0.8 * math.sin(y / 3.0)) / 2.2 * dicht
        f = s - math.floor(s)
        if f < 0.22:
            g[(x, y)] = 'j' if (x * 3 + y) % 5 == 0 else 'h'


def stoppeln(k, g):
    tmp = {}
    bart(k, tmp, wange=21, fuelle=0, laenge=0)
    for (x, y) in tmp:
        if (x + 2 * y) % 3 == 0 and (x + y) % 2 == 0:
            g[(x, y)] = 'z'


def perlen(k, g, y, abst=3):
    """Ringe/Perlen im Bart (Zwerge)"""
    for x in (int(MITTE) - abst, int(MITTE) - abst + 1):
        if (x, y) in g:
            g[(x, y)] = 'A'
            if (x, y + 1) in g:
                g[(x, y + 1)] = 'A'


def zopf(k, g, von, bis):
    y = von
    i = 0
    while y < bis:
        cx = MITTE + 0.5 + (0.6 if i % 2 else -0.6)
        rad = 2.2 - 0.8 * (y - von) / max(1, bis - von)
        for yy in range(y - 1, y + 3):
            for x in range(int(cx - 3), int(cx + 4)):
                e = ((x + 0.5 - cx) / rad) ** 2 + ((yy + 0.5 - (y + 1)) / 1.9) ** 2
                if e <= 1:
                    g[(x, yy)] = 'h' if yy >= y + 2 else 'H'
        y += 3
        i += 1
    for x in range(int(MITTE) - 1, int(MITTE) + 3):
        g[(x, y)] = 'A'


def b_kurz(k, g):
    bart(k, g, wange=21, fuelle=0.8, laenge=2)


def b_zwerg(k, g):
    bart(k, g, wange=18, fuelle=2.6, laenge=12, form='eckig')
    schnurrbart(k, g, haengen=4, dicke=2)
    perlen(k, g, k.kinn + 6)


def b_barbar(k, g):
    bart(k, g, wange=19, fuelle=1.8, laenge=8, form='spitz')
    schnurrbart(k, g, haengen=3)


def b_gabel(k, g):
    bart(k, g, wange=20, fuelle=1.4, laenge=10, form='gabel')
    schnurrbart(k, g, haengen=2)


def b_ziege(k, g):
    bart(k, g, wange=99, fuelle=0, laenge=4, form='spitz', wangen=False, breite_unten=2.6)
    schnurrbart(k, g, haengen=2, dicke=1)


def b_schnurr(k, g):
    schnurrbart(k, g, haengen=4, dicke=2)


def b_zwirbel(k, g):
    schnurrbart(k, g, zwirbel=True, dicke=2)


def b_koteletten(k, g):
    bart(k, g, wange=17, fuelle=1.2, laenge=0, kinn_frei=True, schnurr=False)
    schnurrbart(k, g, haengen=3)


def b_geflochten(k, g):
    bart(k, g, wange=19, fuelle=1.6, laenge=5, form='rund')
    schnurrbart(k, g, haengen=3)
    zopf(k, g, k.kinn + 3, k.kinn + 13)


def b_zauberer(k, g):
    bart(k, g, wange=20, fuelle=1.2, laenge=15, form='spitz')
    schnurrbart(k, g, haengen=4)


def b_riesig(k, g):
    bart(k, g, wange=17, fuelle=3.6, laenge=14, form='rund')
    schnurrbart(k, g, haengen=5, dicke=3)
    perlen(k, g, k.kinn + 4, abst=5)


BAERTE = {
    'beardShort': b_kurz, 'beardDwarf': b_zwerg, 'beardBarb': b_barbar, 'beardForked': b_gabel,
    'beardGoatee': b_ziege, 'beardMustache': b_schnurr, 'beardHandlebar': b_zwirbel, 'beardChops': b_koteletten,
    'beardBraided': b_geflochten, 'beardStubble': stoppeln, 'beardWizard': b_zauberer, 'beardHuge': b_riesig,
}


def rand_bart(g):
    """Unterkanten und Spitzen dunkel (j), damit der Bart vor Haut und Kleidung absteht; schmale Teile bleiben hell"""
    for (x, y), ch in list(g.items()):
        if ch not in 'Hh':
            continue
        if (x, y + 1) not in g and (x, y - 1) in g:
            g[(x, y)] = 'j'


def male(name, kopf):
    k = Gesicht(kopf)
    g = {}
    BAERTE[name](k, g)
    if name != 'beardStubble':
        strukturieren(g, k)
        rand_bart(g)
    links = {p: ch for p, ch in g.items() if p[0] < W}
    return halb(links, k, rand_=False)


def js():
    out = ['/* Autobattler · Bärte der Charakterbilder im 48er-Raster, ERZEUGT von tools/portraet/baerte.py – nicht von Hand',
           '   ändern. Je Bart und Kopfgruppe die linke Hälfte (24 Zeichen, gespiegelt); ersetzt im feinen Bild den groben',
           '   Bart (40-chrpix-fein.js, cpxBartFein). */']
    for b in BAERTE:
        teile = []
        for gname, kopf in GRUPPEN.items():
            y0, L = male(b, kopf)
            teile.append(f"  {gname}: {{ y: {y0}, L: [\n" + ',\n'.join(f"    '{r}'" for r in L) + '\n  ] }')
        out.append(f'if (CPX_ART.{b}) CPX_ART.{b}.f48 = {{\n' + ',\n'.join(teile) + '\n};')
    return '\n'.join(out) + '\n'


def vorschau(datei, s=6):
    from PIL import Image
    import koepfe
    F = {'H': (150, 96, 56), 'h': (110, 70, 40), 'j': (60, 38, 22), 'o': (18, 12, 12), 'A': (230, 190, 80),
         'S': (214, 170, 136), 's': (170, 128, 100), 'z': (120, 84, 66), 'e': (80, 140, 220), 'r': (120, 40, 40), 'w': (232, 224, 208)}
    im = Image.new('RGB', (len(BAERTE) * (N + 2) * s, len(GRUPPEN) * (N + 2) * s), (60, 66, 80))
    for gi, kopf in enumerate(GRUPPEN.values()):
        ky0, KL = koepfe.male(KOEPFE[kopf])
        for bi, b in enumerate(BAERTE):
            y0, L = male(b, kopf)
            ox, oy = bi * (N + 2) * s, gi * (N + 2) * s
            for (yy0, LL) in ((ky0, KL), (y0, L)):
                for j, row in enumerate(LL):
                    for x, ch in enumerate(row):
                        if ch == '.':
                            continue
                        for xx in (x, N - 1 - x):
                            im.paste(F.get(ch, (255, 0, 255)), (ox + xx * s, oy + (yy0 + j) * s, ox + xx * s + s, oy + (yy0 + j) * s + s))
    im.save(datei)


if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'kern', 'ui', '40-chrpix-baerte.js')
    open(ziel, 'w').write(js())
    if len(sys.argv) > 1:
        vorschau(sys.argv[1])
    print('Bärte:', ', '.join(BAERTE))
