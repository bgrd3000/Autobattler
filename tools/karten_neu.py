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

# Dativ der Kartennamen (claude/kartennamen.md): für „vom …“, „bei …“
KARTND = {'Die Furt an der Albrin': 'der Furt an der Albrin', 'Der Pass von Dunhelm': 'dem Pass von Dunhelm', 'Das Hochland von Caern': 'dem Hochland von Caern', 'Die Sümpfe von Morvel': 'den Sümpfen von Morvel', 'Die Grasweite von Ostrel': 'der Grasweite von Ostrel', 'Die Feste Dravenhold': 'der Feste Dravenhold', 'Aldwick am Kreuzweg': 'Aldwick am Kreuzweg', 'Die Ruinen von Varnhal': 'den Ruinen von Varnhal', 'Das Heckenland von Brannoc': 'dem Heckenland von Brannoc', 'Der Geröllhang von Skarth': 'dem Geröllhang von Skarth', 'Die Kornfelder an der Velmar': 'den Kornfeldern an der Velmar', 'Die Trümmer von Burg Orsk': 'den Trümmern von Burg Orsk', 'Der Gratweg von Kelmor': 'dem Gratweg von Kelmor', 'Der Weltenbaum Ysgar': 'dem Weltenbaum Ysgar', 'Die Stufenpyramide von Ankhar': 'der Stufenpyramide von Ankhar', 'Der Mühlenhügel von Thalbrück': 'dem Mühlenhügel von Thalbrück', 'Der Zusammenfluss von Ydra und Senn': 'dem Zusammenfluss von Ydra und Senn', 'Die Seen von Lirwen': 'den Seen von Lirwen', 'Die Insel im Senn': 'der Insel im Senn', 'Die Königsstraße nach Aldhaven': 'der Königsstraße nach Aldhaven', 'Die Grenzfeste Wardholm': 'der Grenzfeste Wardholm', 'Die Schlingen der Ydra': 'den Schlingen der Ydra', 'Die Zwillingspyramiden von Sethra': 'den Zwillingspyramiden von Sethra', 'Die Hohe Mauer von Kastrel': 'der Hohen Mauer von Kastrel', 'Die Kreuzfurt von Brennholm': 'der Kreuzfurt von Brennholm', 'Der Bergsturz von Haldor': 'dem Bergsturz von Haldor', 'Die Marschen am Senn': 'den Marschen am Senn', 'Der Einsame Riese von Thorvik': 'dem Einsamen Riesen von Thorvik', 'Das Fischerdorf Kelpwick': 'dem Fischerdorf Kelpwick', 'Das Delta der Velmar': 'dem Delta der Velmar', 'Der Steinbruch von Granmoor': 'dem Steinbruch von Granmoor', 'Der Burghügel von Eldmark': 'dem Burghügel von Eldmark', 'Die Ruinenstadt Thalassar': 'der Ruinenstadt Thalassar', 'Der Heilige Hain von Ilwen': 'dem Heiligen Hain von Ilwen', 'Das Wrack am Kelmsee': 'dem Wrack am Kelmsee', 'Der Marktbrunnen von Tressel': 'dem Marktbrunnen von Tressel', 'Die Statuenallee von Caeradon': 'der Statuenallee von Caeradon', 'Die Hafenruinen von Saltmere': 'den Hafenruinen von Saltmere', 'Die zwei Furten der Hesk': 'den zwei Furten der Hesk', 'Der Riesenkreis von Gorm': 'dem Riesenkreis von Gorm', 'Der Grenzbach Wendel': 'dem Grenzbach Wendel', 'Die Portalruinen von Ys': 'den Portalruinen von Ys', 'Das Feld von Aranthe': 'dem Feld von Aranthe', 'Der Waldgürtel von Tannwyr': 'dem Waldgürtel von Tannwyr', 'Die Hügelkette von Orrin': 'der Hügelkette von Orrin', 'Das Königsfeld von Corvant': 'dem Königsfeld von Corvant', 'Die Ufer der Morwenna': 'den Ufern der Morwenna', 'Der Schlund des Kharbrak': 'dem Schlund des Kharbrak', 'Die Aschefelder von Surth': 'den Aschefeldern von Surth', 'Die verbrannte Erde von Ignarr': 'der verbrannten Erde von Ignarr', 'Der Krater von Morghast': 'dem Krater von Morghast', 'Der Drachenpass von Vyrm': 'dem Drachenpass von Vyrm', 'Der Lavastrom des Brakhul': 'dem Lavastrom des Brakhul', 'Die Zwillingstore von Azhur': 'den Zwillingstoren von Azhur', 'Die brennenden Felder von Pyrrhak': 'den brennenden Feldern von Pyrrhak', 'Der schwarze Wald von Charnak': 'dem schwarzen Wald von Charnak', 'Die Lavafelder von Thrakul': 'den Lavafeldern von Thrakul', 'Die Blütenwiese von Elyndra': 'der Blütenwiese von Elyndra', 'Der Kirschhain von Saelith': 'dem Kirschhain von Saelith', 'Der Mühlengrund von Amarel': 'dem Mühlengrund von Amarel', 'Die Aue am Lirbach': 'der Aue am Lirbach', 'Die Schreinwiese von Sylvane': 'der Schreinwiese von Sylvane', 'Der Anger am Liriensbrunnen': 'dem Anger am Liriensbrunnen', 'Der Lindenhof zu Ellsweth': 'dem Lindenhof zu Ellsweth', 'Die Apfelgärten von Avalorn': 'den Apfelgärten von Avalorn', 'Das Windmühlendorf Felleren': 'dem Windmühlendorf Felleren', 'Der Blütenbach Ilmara': 'dem Blütenbach Ilmara', 'Die Pilgerrast von Sanctil': 'der Pilgerrast von Sanctil', 'Das Gut Rosmarel': 'dem Gut Rosmarel', 'Die Rosengärten von Aerwyn': 'den Rosengärten von Aerwyn', 'Belthaine im Frühling': 'Belthaine im Frühling', 'Das Blütenmeer von Ithilra': 'dem Blütenmeer von Ithilra', 'Die grüne Hölle von Xochtal': 'der grünen Hölle von Xochtal', 'Der Krokodilfluss Itzala': 'dem Krokodilfluss Itzala', 'Die Tempelstadt Tlacoyan': 'der Tempelstadt Tlacoyan', 'Die Lichtung von Yaxun': 'der Lichtung von Yaxun', 'Die Fälle von Quezal': 'den Fällen von Quezal', 'Die Pyramide von Chaakal': 'der Pyramide von Chaakal', 'Der Lianenwald von Ixmal': 'dem Lianenwald von Ixmal', 'Die Mangroven von Tzolan': 'den Mangroven von Tzolan', 'Die Affenfelsen von Huatli': 'den Affenfelsen von Huatli', 'Der verborgene Tempel von Ochtli': 'dem verborgenen Tempel von Ochtli', 'Die Blütenschlucht von Xilomen': 'der Blütenschlucht von Xilomen', 'Die Sonnenpyramide von Kinich': 'der Sonnenpyramide von Kinich', 'Der Dunkelwald von Ahmuul': 'dem Dunkelwald von Ahmuul', 'Die Ufer des Yaxcal': 'den Ufern des Yaxcal', 'Das Herz von Itzamal': 'dem Herzen von Itzamal', 'Das Heidemoor von Grauvenn': 'dem Heidemoor von Grauvenn', 'Der Steinkreis von Dunmorr': 'dem Steinkreis von Dunmorr', 'Der alte Friedhof von Haskel': 'dem alten Friedhof von Haskel', 'Das Teufelsmoor von Brackwen': 'dem Teufelsmoor von Brackwen', 'Der Nebelhain von Morvain': 'dem Nebelhain von Morvain', 'Das Moordorf Glimmfenn': 'dem Moordorf Glimmfenn', 'Der Klosterberg von Ebberath': 'dem Klosterberg von Ebberath', 'Die Moorinsel von Wychholm': 'der Moorinsel von Wychholm', 'Das Hirtenland von Callowmar': 'dem Hirtenland von Callowmar', 'Das Weltentor von Aethmor': 'dem Weltentor von Aethmor', 'Die Hügelgräber von Barrowdun': 'den Hügelgräbern von Barrowdun', 'Der Statuengarten von Gorsmead': 'dem Statuengarten von Gorsmead', 'Der Herbstwald von Kupferlaub': 'dem Herbstwald von Kupferlaub', 'Der gefallene Koloss von Aurelon': 'dem gefallenen Koloss von Aurelon', 'Der Schreinwald von Falwen': 'dem Schreinwald von Falwen', 'Der Herbstmarkt von Ambrel': 'dem Herbstmarkt von Ambrel', 'Das Riesengrab von Gundmar': 'dem Riesengrab von Gundmar', 'Der Saum des Faellwalds': 'dem Saum des Faellwalds', 'Der Elfenhain Lothaen': 'dem Elfenhain Lothaen', 'Die Biegung der Aurin': 'der Biegung der Aurin', 'Die Heldenstatue von Valdrin': 'der Heldenstatue von Valdrin', 'Das Mühlental von Ruskell': 'dem Mühlental von Ruskell', 'Die Tempelruinen von Oranth': 'den Tempelruinen von Oranth', 'Die Lichtung im Faellwald': 'der Lichtung im Faellwald', 'Die tiefen Wälder von Eschmar': 'den tiefen Wäldern von Eschmar', 'Die Weite von Khurgal': 'der Weite von Khurgal', 'Die sanften Hügel von Ulaan': 'den sanften Hügeln von Ulaan', 'Die Fürstensteppe von Sarkhan': 'der Fürstensteppe von Sarkhan', 'Die Windsteppe von Toghai': 'der Windsteppe von Toghai', 'Die Fürstengräber von Orkhai': 'den Fürstengräbern von Orkhai', 'Die Ufer des Tolgai': 'den Ufern des Tolgai', 'Der Ahnenstein von Ochir': 'dem Ahnenstein von Ochir', 'Das Lager von Jurtai': 'dem Lager von Jurtai', 'Die Goldene Weite': 'der Goldenen Weite', 'Der Wächterhügel von Borjin': 'dem Wächterhügel von Borjin', 'Die Pferdefurt am Tolgai': 'der Pferdefurt am Tolgai', 'Der Ahnenring von Tengrai': 'dem Ahnenring von Tengrai', 'Die Sommerweiden von Altan': 'den Sommerweiden von Altan', 'Die Kuppen von Shirak': 'den Kuppen von Shirak', 'Das Grasmeer von Ulaanor': 'dem Grasmeer von Ulaanor', 'Die Moorfurt von Fennwick': 'der Moorfurt von Fennwick', 'Der Unkengrund von Glummer': 'dem Unkengrund von Glummer', 'Das Schilfmeer von Sloog': 'dem Schilfmeer von Sloog', 'Die Insel im Brackfenn': 'der Insel im Brackfenn', 'Der Erlenbruch von Morwick': 'dem Erlenbruch von Morwick', 'Der Krötenbach von Quarr': 'dem Krötenbach von Quarr', 'Das Nebelmoor von Gloam': 'dem Nebelmoor von Gloam', 'Der Totenteich von Murkwell': 'dem Totenteich von Murkwell', 'Die Weidenfurt am Slurr': 'der Weidenfurt am Slurr', 'Die Moorbirken von Wendmoor': 'den Moorbirken von Wendmoor', 'Das versunkene Dorf Olmswick': 'dem versunkenen Dorf Olmswick', 'Die Egelsenke von Dregg': 'der Egelsenke von Dregg', 'Der Grund des Froschkönigs Brugga': 'dem Grund des Froschkönigs Brugga', 'Der Moorpfad nach Halveth': 'dem Moorpfad nach Halveth', 'Das große Moor von Murrgal': 'dem großen Moor von Murrgal', 'Das Gebeinfeld von Ashkar': 'dem Gebeinfeld von Ashkar', 'Die stillen Gräber von Vhal': 'den stillen Gräbern von Vhal', 'Die zerfallene Feste Drakmor': 'der zerfallenen Feste Drakmor', 'Der Kahlwald von Nekhar': 'dem Kahlwald von Nekhar', 'Das Schwarzwasser von Ombrak': 'dem Schwarzwasser von Ombrak', 'Die Obelisken von Zharuun': 'den Obelisken von Zharuun', 'Der Aschenacker von Grimmhal': 'dem Aschenacker von Grimmhal', 'Die Krähenwacht von Corvhal': 'der Krähenwacht von Corvhal', 'Die verlorene Stadt Ulmaroth': 'der verlorenen Stadt Ulmaroth', 'Die Seelenfurt am Lethys': 'der Seelenfurt am Lethys', 'Die Grabhügel von Drauth': 'den Grabhügeln von Drauth', 'Der Steinwald von Petrak': 'dem Steinwald von Petrak', 'Die Ödnis von Nuul': 'der Ödnis von Nuul', 'Das Leichentuch von Vhaldris': 'dem Leichentuch von Vhaldris', 'Die Trümmerebene von Kaldrith': 'der Trümmerebene von Kaldrith', 'Der Schneepass von Hrimgard': 'dem Schneepass von Hrimgard', 'Die Wachtürme von Isvald': 'den Wachtürmen von Isvald', 'Die Kristallhöhen von Skaldr': 'den Kristallhöhen von Skaldr', 'Die Gletscherzunge des Fimbur': 'der Gletscherzunge des Fimbur', 'Der Bärenwald von Ursgard': 'dem Bärenwald von Ursgard', 'Das Winterlager von Frostholm': 'dem Winterlager von Frostholm', 'Der Mondsee von Silvarn': 'dem Mondsee von Silvarn', 'Das Holzfällerlager von Tannvik': 'dem Holzfällerlager von Tannvik', 'Die Eisfurt der Hrimma': 'der Eisfurt der Hrimma', 'Die Nebelpforte von Skjald': 'der Nebelpforte von Skjald', 'Der Eissee von Kaldvann': 'dem Eissee von Kaldvann', 'Das Bergkloster von Hvitfell': 'dem Bergkloster von Hvitfell', 'Die Schneefelder von Vinterhal': 'den Schneefeldern von Vinterhal', 'Das Eisfeld von Glaccor': 'dem Eisfeld von Glaccor', 'Die Oase von Zahir': 'der Oase von Zahir', 'Der Sonnentempel von Rashan': 'dem Sonnentempel von Rashan', 'Die Schlucht von Qarim': 'der Schlucht von Qarim', 'Das Dünenmeer von Kharun': 'dem Dünenmeer von Kharun', 'Die Feste Sahrim': 'der Feste Sahrim', 'Die Klippen von Ashtar': 'den Klippen von Ashtar', 'Die Karawanenrast von Tamrah': 'der Karawanenrast von Tamrah', 'Die Sturmebene von Haboor': 'der Sturmebene von Haboor', 'Die Wrackbucht von Saphar': 'der Wrackbucht von Saphar', 'Der Brunnenhof von Ilmun': 'dem Brunnenhof von Ilmun', 'Das Labyrinth von Khessar': 'dem Labyrinth von Khessar', 'Die Oasen von Nebira': 'den Oasen von Nebira', 'Die Ebene von Sarun': 'der Ebene von Sarun'}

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
        o = ['regKarte({', f'  n: {s.n!r},'] + ([f'  nd: {KARTND[s.n]!r},'] if s.n in KARTND else [])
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
        ('Die Moorfurt von Fennwick', 'moorfurt', 'Ein träger Moorbach teilt das Feld; nur zwei Furten führen hinüber, an den Ufern saugt der Sumpf an den Stiefeln.'),
        ('Der Unkengrund von Glummer', 'tuempel', 'Tümpel an Tümpel, dazwischen nasse Wiesen. Wer sich verläuft, steht bis zur Hüfte im Wasser.'),
        ('Das Schilfmeer von Sloog', 'schilfmeer', 'Mannshohes Schilf und schwarzer Morast – Reiterei kommt hier kaum voran, Fußvolk nur mühsam.'),
        ('Die Insel im Brackfenn', 'moorinsel', 'Zwei dunkle Seen, dazwischen eine Insel mit den Resten eines Wachturms.'),
        ('Der Erlenbruch von Morwick', 'bruchwald', 'Ein lichter Bruchwald auf nassem Grund. Die Bäume geben Deckung, der Boden nimmt sie wieder.'),
        ('Der Krötenbach von Quarr', 'moorbach', 'Ein schmaler Bach schlängelt sich von Norden durch das Moor; eine seichte Stelle in der Mitte.'),
        ('Das Nebelmoor von Gloam', 'schilfmeer', 'Der Nebel steigt aus dem Moor und verschluckt Banner und Rufe.'),
        ('Der Totenteich von Murkwell', 'tuempel', 'Stille, dunkle Teiche. Man erzählt, sie hätten keinen Grund.'),
        ('Die Weidenfurt am Slurr', 'moorfurt', 'Alte Kopfweiden säumen den Bach. Zwei Furten – und zu wenig Zeit, beide zu halten.'),
        ('Die Moorbirken von Wendmoor', 'bruchwald', 'Weiße Birken im Moor, dazwischen Schlenken voller Wasser.'),
        ('Das versunkene Dorf Olmswick', 'moorinsel', 'Wo einst ein Dorf stand, ragen nur noch Mauerreste aus dem Wasser.'),
        ('Die Egelsenke von Dregg', 'schilfmeer', 'Eine Senke voller Schlamm. Wer stehen bleibt, versinkt – wer läuft, wird müde.'),
        ('Der Grund des Froschkönigs Brugga', 'tuempel', 'Ein Gewirr kleiner Weiher, aus denen abends tausend Frösche rufen.'),
        ('Der Moorpfad nach Halveth', 'moorbach', 'Ein Bach und ein schmaler fester Pfad – sonst nur Morast.', True),
        ('Das große Moor von Murrgal', 'bruchwald', 'Ein weites Moor mit Bruchwald und Schlenken, zu groß, um es zu umgehen.', True),
    ],
    'totes': [
        ('Das Gebeinfeld von Ashkar', 'gebeinfeld', 'Gebleichte Knochen und der Schädel eines Drachen – hier wurde schon einmal eine Schlacht verloren.'),
        ('Die stillen Gräber von Vhal', 'gräberfeld', 'Ein alter Friedhof zwischen kahlen Bäumen. Niemand pflegt die Gräber mehr.'),
        ('Die zerfallene Feste Drakmor', 'trümmerland', 'Trümmer einer Feste, deren Namen niemand mehr kennt; Asche liegt in den Höfen.'),
        ('Der Kahlwald von Nekhar', 'kahlwald', 'Ein Wald aus toten Stämmen. Er bietet Deckung, aber kein Leben.'),
        ('Das Schwarzwasser von Ombrak', 'schwarzwasser', 'Ein schwarzer Fluss, zwei Furten. Was er mitnimmt, gibt er nicht zurück.'),
        ('Die Obelisken von Zharuun', 'obelisken', 'Schwarze Obelisken auf kahlen Hügeln; ihre Inschriften sind abgeschlagen.'),
        ('Der Aschenacker von Grimmhal', 'gebeinfeld', 'Ein Feld aus Asche und Knochen, auf dem nichts mehr wächst.'),
        ('Die Krähenwacht von Corvhal', 'kahlwald', 'Tote Bäume voller Krähen, die jede Bewegung melden.'),
        ('Die verlorene Stadt Ulmaroth', 'trümmerland', 'Die Ruinen einer Stadt, verlassen in einer einzigen Nacht.'),
        ('Die Seelenfurt am Lethys', 'schwarzwasser', 'Ein träger, dunkler Strom. Man sagt, die Toten überqueren ihn an den Furten.'),
        ('Die Grabhügel von Drauth', 'gräberfeld', 'Gräber und kahle Bäume, so weit das Auge reicht.'),
        ('Der Steinwald von Petrak', 'obelisken', 'Obelisken wie versteinerte Bäume, dazwischen graue Hügel.'),
        ('Die Ödnis von Nuul', 'gebeinfeld', 'Graues Land ohne Halm und Laut – nur der Wind.'),
        ('Das Leichentuch von Vhaldris', 'kahlwald', 'Ein weites Land unter grauem Himmel, kahle Wälder an den Rändern.', True),
        ('Die Trümmerebene von Kaldrith', 'trümmerland', 'Trümmer und Asche bis zum Horizont – Überreste eines Reiches.', True),
    ],
    'dschungel': [
        ('Die grüne Hölle von Xochtal', 'urwald', 'Dichter Urwald, nur wenige Pfade. Wer sich verirrt, sieht seine Armee nicht wieder.'),
        ('Der Krokodilfluss Itzala', 'dschungelfluss', 'Ein breiter, brauner Fluss mitten im Dschungel; zwei Furten, und etwas bewegt sich im Wasser.'),
        ('Die Tempelstadt Tlacoyan', 'tempelstadt', 'Ein überwucherter Tempel und die Ruinen einer Stadt, die der Wald zurückgeholt hat.'),
        ('Die Lichtung von Yaxun', 'lichtung', 'Eine Lichtung inmitten von Baumriesen – der einzige Ort, an dem ein Heer Aufstellung nehmen kann.'),
        ('Die Fälle von Quezal', 'wasserfall', 'Ein Fluss stürzt aus den Bergen in einen tiefen Teich und zieht weiter durch den Dschungel.'),
        ('Die Pyramide von Chaakal', 'pyramide', 'Eine Stufenpyramide ragt aus dem Blätterdach; um sie herum zerfallene Mauern.'),
        ('Der Lianenwald von Ixmal', 'urwald', 'Lianen hängen bis zum Boden. Jeder Schritt muss freigeschlagen werden.'),
        ('Die Mangroven von Tzolan', 'dschungelfluss', 'Mangroven säumen einen trägen Fluss; zwischen den Wurzeln ist kein Durchkommen.'),
        ('Die Affenfelsen von Huatli', 'lichtung', 'Felsen und Bäume voller Affen, die jede Bewegung mit Geschrei begleiten.'),
        ('Der verborgene Tempel von Ochtli', 'tempelstadt', 'Ein Tempel, den keine Karte kennt – bis heute.'),
        ('Die Blütenschlucht von Xilomen', 'wasserfall', 'Ein Fluss in einer Schlucht voller Blüten, an seinem Ende ein See.'),
        ('Die Sonnenpyramide von Kinich', 'pyramide', 'Die Pyramide der Sonne, umringt von Dschungel und Trümmern.'),
        ('Der Dunkelwald von Ahmuul', 'urwald', 'Unter dem Blätterdach ist es selbst am Mittag dämmrig.'),
        ('Die Ufer des Yaxcal', 'dschungelfluss', 'Ein Strom so breit wie ein See, gesäumt von Urwald.', True),
        ('Das Herz von Itzamal', 'lichtung', 'Tief im Urwald: Lichtungen, Baumriesen und kein Weg zurück.', True),
    ],
    'steppe': [
        ('Die Windsteppe von Toghai', 'weite', 'Wind, Gras und Himmel. Ein Tümpel, ein paar flache Kuppen.'),
        ('Die Fürstengräber von Orkhai', 'kurgane', 'Zwei hohe Grabhügel alter Fürsten, darauf steinerne Wächter.'),
        ('Die Ufer des Tolgai', 'steppenfluss', 'Ein flacher Fluss durch die Steppe; die Furten sind breit, die Ufer offen.'),
        ('Der Ahnenstein von Ochir', 'steinkreis', 'Ein Kreis aus Steinen auf einer Kuppe, Ort alter Schwüre.'),
        ('Das Lager von Jurtai', 'nomaden', 'Verlassene Jurten zwischen Hügeln; die Nomaden sind weitergezogen.'),
        ('Die Goldene Weite', 'weite', 'Gras bis zum Horizont, golden in der Abendsonne.'),
        ('Der Wächterhügel von Borjin', 'kurgane', 'Grabhügel mit Steinfiguren, die über das Land wachen.'),
        ('Die Pferdefurt am Tolgai', 'steppenfluss', 'Hier tränken die Herden; zwei Furten, zertrampelte Ufer.'),
        ('Der Ahnenring von Tengrai', 'steinkreis', 'Ein Steinring und verstreutes Geröll auf flachen Hügeln.'),
        ('Die Sommerweiden von Altan', 'nomaden', 'Eine Sommerweide mit Lagerplatz und Wasserloch.'),
        ('Die Kuppen von Shirak', 'kurgane', 'Zwei steile Kuppen mit Steinfiguren – die einzigen Anhöhen weit und breit.'),
        ('Das Grasmeer von Ulaanor', 'weite', 'Kein Baum, kein Fels – nur Bodenwellen.', True),
    ],
    'bluete': [
        ('Der Kirschhain von Saelith', 'blütenhain', 'Haine voller blühender Bäume und ein kleiner Teich.'),
        ('Der Mühlengrund von Amarel', 'mühlental', 'Eine Mühle, ein Dorf und Felder; die Hecken teilen das Land.'),
        ('Die Aue am Lirbach', 'bachaue', 'Ein klarer Bach mit zwei Furten, dahinter Dorf und Felder.'),
        ('Die Schreinwiese von Sylvane', 'schreinwiese', 'Ein kleiner Schrein auf einer blühenden Wiese, umgeben von Bäumen.'),
        ('Der Anger am Liriensbrunnen', 'brunnenhof', 'Ein Anger um einen alten Brunnen, Felder und Obstbäume.'),
        ('Der Lindenhof zu Ellsweth', 'brunnenhof', 'Ein Hof unter alten Linden, mit Brunnen und Feldern.'),
        ('Die Apfelgärten von Avalorn', 'blütenhain', 'Weite Obstgärten in voller Blüte.'),
        ('Das Windmühlendorf Felleren', 'mühlental', 'Eine Windmühle am Dorf, Felder ringsum, Hecken an den Wegen.'),
        ('Der Blütenbach Ilmara', 'bachaue', 'Ein Bach zwischen blühenden Ufern; Furten an zwei Stellen.'),
        ('Die Pilgerrast von Sanctil', 'schreinwiese', 'Ein Schrein am Weg, an dem Pilger rasten.'),
        ('Das Gut Rosmarel', 'brunnenhof', 'Ein Gutshof mit Brunnen, Feldern und Hecken.'),
        ('Die Rosengärten von Aerwyn', 'blütenhain', 'Rosenhecken und blühende Bäume, so dicht wie ein Wald.'),
        ('Belthaine im Frühling', 'mühlental', 'Das Dorf feiert den Frühling – bis die Heere kommen.', True),
        ('Das Blütenmeer von Ithilra', 'blütenhain', 'Ein Meer aus Blüten, so weit man sehen kann.', True),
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
