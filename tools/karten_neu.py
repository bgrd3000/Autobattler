"""Neue Karten für Landschaften erzeugen (Florens 5.12., Ideenliste Prio 11: Sumpf, Totes Land, Dschungel je 15 Karten,
Steppe und Blütenland auf je 15 aufgestockt).

  python3 tools/karten_neu.py            schreibt src/inhalt/biome/karten-{sumpf,totes,dschungel}.js neu und hängt an
                                         karten-steppe.js / karten-bluete.js den Block „Ergänzung 5.12.“ an (ersetzt ihn,
                                         wenn er schon da ist)

Jede Karte hat einen Bautyp (BAU) und einen fest gesäten Zufall (Name): gleiche Eingabe, gleiche Karte. Alle Merkmale
werden mit mir/riv/mirM gespiegelt (fair); natürlicher wird es danach beim Laden (20-karten-natur.js).
Raster 80 × 100, Spieler unten. Die Lager stehen bei (40|5) und (40|95): dort bleiben Seen, Sumpf, Asche und große Wälder weg.
"""
import pathlib, random, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
B = ROOT / 'src' / 'inhalt' / 'biome'


def f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.') if isinstance(v, float) else str(v)


def arr(v):
    return '[' + ', '.join(f(x) if not isinstance(x, str) else repr(x) for x in v) + ']'


class Karte:
    def __init__(s, name, bio, rnd):
        s.n, s.bio, s.r = name, bio, rnd
        s.L = {}  # Feld → Liste (obere Hälfte, wird gespiegelt)
        s.riv = []
        s.marks = []
        s.big = False

    def frei(s, x, y, r):
        """nicht auf den Lagern und ihrem Vorplatz, nicht über den Rand"""
        for cx, cy in ((40, 5), (40, 95)):
            if (x - cx) ** 2 + (y - cy) ** 2 < (r + 9) ** 2:
                return False
        return 2 <= x <= 78 and 2 <= y <= 98

    def add(s, k, *v):
        s.L.setdefault(k, []).append([round(c, 1) if isinstance(c, float) else c for c in v])

    def u(s, a, b):
        return s.r.uniform(a, b)

    def punkt(s, r, y0=10, y1=46, x0=4, x1=76, tries=40):
        for _ in range(tries):
            x, y = s.u(x0, x1), s.u(y0, y1)
            if s.frei(x, y, r):
                return x, y
        return None

    def flecken(s, k, n, rmin, rmax, y0=12, y1=46, extra=()):
        for _ in range(n):
            r = s.u(rmin, rmax)
            p = s.punkt(r, y0, y1)
            if p:
                s.add(k, p[0], p[1], r, *extra)

    def js(s, d):
        o = ['regKarte({', f'  n: {s.n!r},']
        if s.big:
            o.append('  big: 1,')
        o += [f'  bio: {s.bio!r},', f'  d: {d!r},']
        for k in ('hills', 'forest', 'swamp', 'ash', 'rubble', 'ruins', 'village', 'lakes', 'fields'):
            if s.L.get(k):
                o.append(f'  {k}: mir({", ".join(arr(v) for v in s.L[k])}),')
        if s.L.get('hedges'):
            o.append(f'  hedges: mirL({", ".join(arr(v) for v in s.L["hedges"])}),')
        if s.riv:
            o.append('  rivers: [' + ', '.join(f'riv({w}, {", ".join(arr(p) for p in P)})' for w, P in s.riv) + '],')
        if s.marks:
            o.append(f'  marks: mirM({", ".join(arr(m) for m in s.marks)}),')
        o[-1] = o[-1].rstrip(',')
        o.append('});')
        return '\n'.join(o)


# ---------- Bautypen: füllen die obere Hälfte (y < 50), gespiegelt wird beim Schreiben ----------
def fluss_quer(K, furten=2, w=7):
    """Fluss quer durch die Mitte, Furten links und rechts"""
    y = K.u(46, 50)
    P = [[-2, y - K.u(0, 4), 2], [K.u(8, 12), y - K.u(0, 2), 2]]
    fx = K.u(14, 22)
    P += [[fx - 3, y, 0.55], [fx, y + 0.5, 0.3], [fx + 3, y + 0.5, 0.55]] if furten else []
    P += [[K.u(28, 32), y + K.u(0, 2), 2], [40, 50, 2]]
    K.riv.append((w, P))


def fluss_laengs(K, w=6):
    """Fluss von oben nach unten, seitlich der Mitte, eine Furt"""
    x = K.u(14, 24)
    P = [[x, -2, 2], [x + K.u(-3, 3), 14, 2], [x + K.u(0, 4), 26, 0.55], [x + K.u(2, 6), 30, 0.3], [x + K.u(4, 8), 34, 0.55], [x + K.u(8, 14), 44, 2], [40, 50, 2]]
    K.riv.append((w, P))


def seen(K, n, rx=(3, 6), d=(1, 1.5)):
    for _ in range(n):
        a = K.u(*rx)
        p = K.punkt(a + 2, 14, 46)
        if p:
            K.add('lakes', p[0], p[1], a, a * K.u(0.6, 1), round(K.u(*d), 2))


def huegel(K, n, r=(6, 10), h=(0.15, 0.6)):
    for _ in range(n):
        rr = K.u(*r)
        p = K.punkt(rr * 0.6, 12, 46)
        if p:
            K.add('hills', p[0], p[1], rr, round(K.u(*h), 2), round(K.u(1, 2.4), 1), int(K.u(-60, 60)))


def mark(K, k, z, y0=18, y1=44):
    p = K.punkt(z, y0, y1, 8, 72)
    if p:
        K.marks.append([k, round(p[0], 1), round(p[1], 1), z, int(K.u(0, 90))])


def ruinen(K, n=3):
    K.flecken('ruins', n, 2.5, 4.5, 18, 46)
    K.flecken('rubble', n, 2, 3.5, 16, 46)


def dorf(K):
    p = K.punkt(6, 24, 42, 12, 68)
    if not p:
        return
    x, y = p
    K.add('village', x, y, K.u(3.5, 4.5))
    for dx in (-11, 11):
        if 4 < x + dx < 76:
            K.add('fields', x + dx, y + K.u(-3, 3), K.u(7, 9), K.u(5, 7))
    K.add('hedges', x - 16, y - 5, x - 6, y - 5)


BAU = {
    # Sumpf
    'moorfurt': lambda K: (fluss_quer(K), K.flecken('swamp', 4, 4, 7), K.flecken('forest', 3, 3, 5)),
    'tuempel': lambda K: (seen(K, 4, (2.5, 4.5)), K.flecken('swamp', 3, 4, 6), K.flecken('forest', 2, 3, 4)),
    'schilfmeer': lambda K: (K.flecken('swamp', 6, 5, 8), K.flecken('forest', 2, 2.5, 4)),
    'moorinsel': lambda K: (seen(K, 2, (5, 7)), K.flecken('swamp', 3, 4, 6), ruinen(K, 1)),
    'bruchwald': lambda K: (K.flecken('forest', 5, 4, 7), K.flecken('swamp', 3, 3, 5)),
    'moorbach': lambda K: (fluss_laengs(K, 5), K.flecken('swamp', 4, 4, 6), K.flecken('forest', 2, 3, 5)),
    # Totes Land
    'gebeinfeld': lambda K: (K.flecken('ash', 4, 4, 7), K.flecken('rubble', 4, 2, 3.5), mark(K, 'drachenschaedel', 3)),
    'gräberfeld': lambda K: (mark(K, 'friedhof', 4), K.flecken('forest', 3, 3, 5), K.flecken('ash', 2, 3, 5)),
    'trümmerland': lambda K: (ruinen(K, 3), K.flecken('ash', 3, 3, 5)),
    'kahlwald': lambda K: (K.flecken('forest', 5, 4, 7), K.flecken('rubble', 2, 2, 3)),
    'schwarzwasser': lambda K: (fluss_quer(K, 2, 6), K.flecken('ash', 3, 3, 6), K.flecken('forest', 2, 3, 5)),
    'obelisken': lambda K: (mark(K, 'obelisk', 2.5), mark(K, 'obelisk', 2.5, 30, 46), huegel(K, 2, (6, 9), (0.2, 0.5)), K.flecken('ash', 2, 3, 5)),
    # Dschungel
    'urwald': lambda K: (K.flecken('forest', 6, 5, 9), seen(K, 1, (2.5, 4))),
    'dschungelfluss': lambda K: (fluss_quer(K, 2, 8), K.flecken('forest', 5, 4, 7)),
    'tempelstadt': lambda K: (mark(K, 'tempel', 4), ruinen(K, 2), K.flecken('forest', 4, 4, 7)),
    'lichtung': lambda K: (K.flecken('forest', 7, 4, 8, 10, 34), K.flecken('swamp', 1, 3, 4)),
    'wasserfall': lambda K: (fluss_laengs(K, 6), seen(K, 1, (4, 6)), K.flecken('forest', 4, 4, 7)),
    'pyramide': lambda K: (mark(K, 'pyramide', 5, 22, 40), K.flecken('forest', 4, 4, 7), K.flecken('rubble', 2, 2, 3)),
    # Steppe
    'weite': lambda K: (huegel(K, 3, (8, 12), (0.12, 0.3)), seen(K, 1, (2, 3))),
    'kurgane': lambda K: (huegel(K, 2, (4, 6), (0.8, 1.1)), mark(K, 'statue', 2), K.flecken('forest', 2, 2, 3)),
    'steppenfluss': lambda K: (fluss_quer(K, 2, 6), huegel(K, 2, (8, 11), (0.12, 0.25))),
    'steinkreis': lambda K: (mark(K, 'steinkreis', 4), huegel(K, 2, (7, 10), (0.15, 0.3)), K.flecken('rubble', 2, 2, 3)),
    'nomaden': lambda K: (K.flecken('village', 1, 3, 4), huegel(K, 2, (8, 11), (0.12, 0.3)), seen(K, 1, (2, 3))),
    # Blütenland
    'blütenhain': lambda K: (K.flecken('forest', 5, 3, 6), seen(K, 1, (2.5, 4))),
    'mühlental': lambda K: (dorf(K), mark(K, 'muehle', 3), K.flecken('forest', 3, 3, 5)),
    'bachaue': lambda K: (fluss_quer(K, 2, 5), K.flecken('forest', 3, 3, 5), dorf(K)),
    'schreinwiese': lambda K: (mark(K, 'schrein', 3), K.flecken('forest', 4, 3, 5), seen(K, 1, (2, 3))),
    'brunnenhof': lambda K: (mark(K, 'brunnen', 2.5), dorf(K), K.flecken('forest', 2, 3, 5)),
}

# ---------- Karten je Landschaft: Name, Bautyp, Beschreibung (passend zum Bautyp) ----------
KARTEN = {
    'sumpf': [
        ('Moorfurt', 'moorfurt', 'Ein träger Moorbach teilt das Feld; nur zwei Furten führen hinüber, an den Ufern saugt der Sumpf an den Stiefeln.'),
        ('Unkengrund', 'tuempel', 'Tümpel an Tümpel, dazwischen nasse Wiesen. Wer sich verläuft, steht bis zur Hüfte im Wasser.'),
        ('Schilfmeer', 'schilfmeer', 'Mannshohes Schilf und schwarzer Morast – Reiterei kommt hier kaum voran, Fußvolk nur mühsam.'),
        ('Die Moorinsel', 'moorinsel', 'Zwei dunkle Seen, dazwischen eine Insel mit den Resten eines Wachturms.'),
        ('Erlenbruch', 'bruchwald', 'Ein lichter Bruchwald auf nassem Grund. Die Bäume geben Deckung, der Boden nimmt sie wieder.'),
        ('Krötenbach', 'moorbach', 'Ein schmaler Bach schlängelt sich von Norden durch das Moor; eine seichte Stelle in der Mitte.'),
        ('Nebelmoor', 'schilfmeer', 'Der Nebel steigt aus dem Moor und verschluckt Banner und Rufe.'),
        ('Totenteich', 'tuempel', 'Stille, dunkle Teiche. Man erzählt, sie hätten keinen Grund.'),
        ('Weidenfurt', 'moorfurt', 'Alte Kopfweiden säumen den Bach. Zwei Furten – und zu wenig Zeit, beide zu halten.'),
        ('Moorbirken', 'bruchwald', 'Weiße Birken im Moor, dazwischen Schlenken voller Wasser.'),
        ('Das versunkene Dorf', 'moorinsel', 'Wo einst ein Dorf stand, ragen nur noch Mauerreste aus dem Wasser.'),
        ('Blutegelsenke', 'schilfmeer', 'Eine Senke voller Schlamm. Wer stehen bleibt, versinkt – wer läuft, wird müde.'),
        ('Froschkönigs Grund', 'tuempel', 'Ein Gewirr kleiner Weiher, aus denen abends tausend Frösche rufen.'),
        ('Der Moorpfad', 'moorbach', 'Ein Bach und ein schmaler fester Pfad – sonst nur Morast.', True),
        ('Großes Moor', 'bruchwald', 'Ein weites Moor mit Bruchwald und Schlenken, zu groß, um es zu umgehen.', True),
    ],
    'totes': [
        ('Gebeinfeld', 'gebeinfeld', 'Gebleichte Knochen und der Schädel eines Drachen – hier wurde schon einmal eine Schlacht verloren.'),
        ('Stilles Gräberfeld', 'gräberfeld', 'Ein alter Friedhof zwischen kahlen Bäumen. Niemand pflegt die Gräber mehr.'),
        ('Zerfallene Feste', 'trümmerland', 'Trümmer einer Feste, deren Namen niemand mehr kennt; Asche liegt in den Höfen.'),
        ('Kahlwald', 'kahlwald', 'Ein Wald aus toten Stämmen. Er bietet Deckung, aber kein Leben.'),
        ('Schwarzwasser', 'schwarzwasser', 'Ein schwarzer Fluss, zwei Furten. Was er mitnimmt, gibt er nicht zurück.'),
        ('Die Obelisken', 'obelisken', 'Schwarze Obelisken auf kahlen Hügeln; ihre Inschriften sind abgeschlagen.'),
        ('Aschenacker', 'gebeinfeld', 'Ein Feld aus Asche und Knochen, auf dem nichts mehr wächst.'),
        ('Krähenwacht', 'kahlwald', 'Tote Bäume voller Krähen, die jede Bewegung melden.'),
        ('Verlorene Stadt', 'trümmerland', 'Die Ruinen einer Stadt, verlassen in einer einzigen Nacht.'),
        ('Seelenfurt', 'schwarzwasser', 'Ein träger, dunkler Strom. Man sagt, die Toten überqueren ihn an den Furten.'),
        ('Grabhügelfeld', 'gräberfeld', 'Gräber und kahle Bäume, so weit das Auge reicht.'),
        ('Der Steinwald', 'obelisken', 'Obelisken wie versteinerte Bäume, dazwischen graue Hügel.'),
        ('Ödnis', 'gebeinfeld', 'Graues Land ohne Halm und Laut – nur der Wind.'),
        ('Das Leichentuch', 'kahlwald', 'Ein weites Land unter grauem Himmel, kahle Wälder an den Rändern.', True),
        ('Trümmerebene', 'trümmerland', 'Trümmer und Asche bis zum Horizont – Überreste eines Reiches.', True),
    ],
    'dschungel': [
        ('Grüne Hölle', 'urwald', 'Dichter Urwald, nur wenige Pfade. Wer sich verirrt, sieht seine Armee nicht wieder.'),
        ('Krokodilfluss', 'dschungelfluss', 'Ein breiter, brauner Fluss mitten im Dschungel; zwei Furten, und etwas bewegt sich im Wasser.'),
        ('Die Tempelstadt', 'tempelstadt', 'Ein überwucherter Tempel und die Ruinen einer Stadt, die der Wald zurückgeholt hat.'),
        ('Die Lichtung', 'lichtung', 'Eine Lichtung inmitten von Baumriesen – der einzige Ort, an dem ein Heer Aufstellung nehmen kann.'),
        ('Wasserfall', 'wasserfall', 'Ein Fluss stürzt aus den Bergen in einen tiefen Teich und zieht weiter durch den Dschungel.'),
        ('Pyramide im Grün', 'pyramide', 'Eine Stufenpyramide ragt aus dem Blätterdach; um sie herum zerfallene Mauern.'),
        ('Lianenwald', 'urwald', 'Lianen hängen bis zum Boden. Jeder Schritt muss freigeschlagen werden.'),
        ('Mangrovenufer', 'dschungelfluss', 'Mangroven säumen einen trägen Fluss; zwischen den Wurzeln ist kein Durchkommen.'),
        ('Affenfelsen', 'lichtung', 'Felsen und Bäume voller Affen, die jede Bewegung mit Geschrei begleiten.'),
        ('Verborgener Tempel', 'tempelstadt', 'Ein Tempel, den keine Karte kennt – bis heute.'),
        ('Blütenschlucht', 'wasserfall', 'Ein Fluss in einer Schlucht voller Blüten, an seinem Ende ein See.'),
        ('Sonnenpyramide', 'pyramide', 'Die Pyramide der Sonne, umringt von Dschungel und Trümmern.'),
        ('Dunkelwald', 'urwald', 'Unter dem Blätterdach ist es selbst am Mittag dämmrig.'),
        ('Der große Strom', 'dschungelfluss', 'Ein Strom so breit wie ein See, gesäumt von Urwald.', True),
        ('Das Herz des Dschungels', 'lichtung', 'Tief im Urwald: Lichtungen, Baumriesen und kein Weg zurück.', True),
    ],
    'steppe': [
        ('Windsteppe', 'weite', 'Wind, Gras und Himmel. Ein Tümpel, ein paar flache Kuppen.'),
        ('Fürstengräber', 'kurgane', 'Zwei hohe Grabhügel alter Fürsten, darauf steinerne Wächter.'),
        ('Steppenfluss', 'steppenfluss', 'Ein flacher Fluss durch die Steppe; die Furten sind breit, die Ufer offen.'),
        ('Steinkreis der Ahnen', 'steinkreis', 'Ein Kreis aus Steinen auf einer Kuppe, Ort alter Schwüre.'),
        ('Nomadenlager', 'nomaden', 'Verlassene Jurten zwischen Hügeln; die Nomaden sind weitergezogen.'),
        ('Goldene Weite', 'weite', 'Gras bis zum Horizont, golden in der Abendsonne.'),
        ('Wächterhügel', 'kurgane', 'Grabhügel mit Steinfiguren, die über das Land wachen.'),
        ('Pferdefurt', 'steppenfluss', 'Hier tränken die Herden; zwei Furten, zertrampelte Ufer.'),
        ('Ahnenring', 'steinkreis', 'Ein Steinring und verstreutes Geröll auf flachen Hügeln.'),
        ('Sommerweide', 'nomaden', 'Eine Sommerweide mit Lagerplatz und Wasserloch.'),
        ('Hohe Kuppen', 'kurgane', 'Zwei steile Kuppen mit Steinfiguren – die einzigen Anhöhen weit und breit.'),
        ('Endlose Steppe', 'weite', 'Kein Baum, kein Fels – nur Bodenwellen.', True),
    ],
    'bluete': [
        ('Kirschblütenhain', 'blütenhain', 'Haine voller blühender Bäume und ein kleiner Teich.'),
        ('Mühlengrund', 'mühlental', 'Eine Mühle, ein Dorf und Felder; die Hecken teilen das Land.'),
        ('Bachaue', 'bachaue', 'Ein klarer Bach mit zwei Furten, dahinter Dorf und Felder.'),
        ('Schreinwiese', 'schreinwiese', 'Ein kleiner Schrein auf einer blühenden Wiese, umgeben von Bäumen.'),
        ('Brunnenanger', 'brunnenhof', 'Ein Anger um einen alten Brunnen, Felder und Obstbäume.'),
        ('Lindenhof', 'brunnenhof', 'Ein Hof unter alten Linden, mit Brunnen und Feldern.'),
        ('Apfelgarten', 'blütenhain', 'Weite Obstgärten in voller Blüte.'),
        ('Windmühlendorf', 'mühlental', 'Eine Windmühle am Dorf, Felder ringsum, Hecken an den Wegen.'),
        ('Blütenbach', 'bachaue', 'Ein Bach zwischen blühenden Ufern; Furten an zwei Stellen.'),
        ('Pilgerrast', 'schreinwiese', 'Ein Schrein am Weg, an dem Pilger rasten.'),
        ('Gutshof', 'brunnenhof', 'Ein Gutshof mit Brunnen, Feldern und Hecken.'),
        ('Rosengarten', 'blütenhain', 'Rosenhecken und blühende Bäume, so dicht wie ein Wald.'),
        ('Das Frühlingsfest', 'mühlental', 'Das Dorf feiert den Frühling – bis die Heere kommen.', True),
        ('Blütenmeer', 'blütenhain', 'Ein Meer aus Blüten, so weit man sehen kann.', True),
    ],
}


def bau(bio, name, typ, big):
    K = Karte(name, bio, random.Random(name))
    K.big = big
    BAU[typ](K)
    return K


MARKE = '/* ── Ergänzung 5.12. (tools/karten_neu.py) ── */'
KOPF = """/* Autobattler · Karten der Landschaft {n} (Florens 5.12., Ideenliste Prio 11; erzeugt mit tools/karten_neu.py).
   Jede Karte meldet sich mit regKarte({{ … }}) an (20-world.js). Raster 80 × 100, Spieler unten; mir/riv/mirM spiegeln
   punktsymmetrisch (fair), natürlicher wird es beim Laden (20-karten-natur.js). */
"""


def main():
    namen = {'sumpf': 'Sumpf', 'totes': 'Totes Land', 'dschungel': 'Dschungel'}
    for bio, L in KARTEN.items():
        blocks = []
        for e in L:
            name, typ, d = e[:3]
            blocks.append(bau(bio, name, typ, len(e) > 3 and e[3]).js(d))
        txt = '\n'.join(blocks) + '\n'
        if bio in namen:
            (B / f'karten-{bio}.js').write_text(KOPF.format(n=namen[bio]) + txt)
        else:
            p = B / f'karten-{bio}.js'
            alt = p.read_text()
            if MARKE in alt:
                alt = alt[: alt.index(MARKE)]
            p.write_text(alt.rstrip('\n') + '\n' + MARKE + '\n' + txt)
        print(f'{bio}: {len(L)} Karten')


if __name__ == '__main__':
    main()
