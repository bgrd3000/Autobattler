"""Seltene Helme und Hüte der Charakterbilder im 48er-Raster – Florens, 11.12.: „Seltene helme“.

Ergänzt huete.py (die 25 häufigen): gleiche Zeichenhilfen (Hut: Kalotte, Rand, Krempe, Nasal, Wangenschutz, Zacke,
Juwel, Striche für Hörner, Federn und Flügel), gleiche Farbrollen (Stoff C/c wie im groben Vorbild). Die Form folgt dem groben Vorbild (× 1,5),
die Zeichnung ist neu: Nieten, Grate, Hornringe, Federn einzeln, Sehschlitze mit Tiefe.
huete.py nimmt SELTEN beim Schreiben der JS-Datei dazu (40-chrpix-huete.js)."""
import os, sys

sys.path.insert(0, os.path.dirname(__file__))
from huete import Hut, lin, W, MITTE  # noqa: E402


def visier(h, top, unten, breite=12.5, schlitz=(17, 18), x0=13):
    """geschlossener Helm: Kalotte bis 11, darunter Gesichtsplatte bis unten; Sehschlitz (q, Tiefe ohne Umriss)"""
    h.kalotte(top, 11, breite)
    for y in range(11, unten + 1):
        h.zeile(y, breite - max(0, y - unten + 4) * 0.8, 'M')
    for y in range(*schlitz):
        for x in range(x0, 24):
            h.p(x, y, 'q')
    h.zeile(schlitz[0] - 1, breite - 1.5, 'n')
    h.zeile(unten, breite - 3.2, 'n')


def hs_ba():
    """Barbarenhelm: Eisenkappe mit kurzen, nach oben gebogenen Hörnern und Nasal"""
    h = Hut()
    h.strich([(12, 9), (8, 7), (6, 4), (6, 0)], 3.2, 1.0, 'B', ringe=4, dunkel='b')
    h.kalotte(5, 13, 12)
    h.rand(13, 14, 12, 'n', 5)
    h.nasal(15, 21)
    return h


def hs_stier():
    """Stierhelm: breite, ausladende Hörner, Lederband mit Nieten"""
    h = Hut()
    h.strich([(12, 9), (6, 9), (2, 7), (0, 3), (1, -1)], 4.0, 1.2, 'B', ringe=5, dunkel='b')
    h.kalotte(5, 13, 12.5)
    h.rand(12, 14, 12.5, 'L', 4, 'l')
    h.zeile(14, 12.5, 'k')
    h.nasal(15, 21)
    h.wange(15, 18, 11, 2)
    return h


def hs_bandana():
    """Kopftuch: liegt eng am Schädel, Saum knapp über den Brauen, Stoff zieht schräg zum Knoten an der linken Seite;
    zwei Zipfel hängen hinter dem Ohr herab (nur links)"""
    h = Hut()
    h.form([(6, 5), (7, 8), (9, 10.5), (11, 11.8), (14, 12.3)], 'C')
    for (x0, y0) in ((20, 7), (16, 8), (13, 10)):  # Zugfalten zum Knoten
        for i in range(4):
            h.p(x0 - i, y0 + i // 2, 'c')
    h.zeile(14, 12.3, 'c')
    for (x, y, ch) in ((10, 13, 'C'), (11, 13, 'C'), (10, 14, 'c'), (9, 14, 'C'), (11, 14, 'C')):
        h.links(x, y, ch)  # Knoten
    for i in range(6):  # Zipfel
        h.links(9 - i // 3, 15 + i, 'C' if i < 4 else 'c')
        h.links(10 - i // 2, 15 + i, 'c')
        h.links(11 - i // 3, 15 + i // 2, 'C')
    return h


def hs_fluegel():
    """Flügelhelm: Kalotte, seitlich ausgebreitete Flügel aus einzelnen Federn"""
    h = Hut()
    for pts, d in (([(12, 9), (7, 6), (3, 2), (1, -1)], 3.0), ([(12, 10), (6, 9), (2, 6)], 2.6),
                   ([(12, 11), (7, 11), (3, 10)], 2.2)):
        h.strich(pts, d, 1.0, 'w', dunkel='B')
    h.kalotte(5, 13, 12)
    h.rand(13, 14, 12, 'n', 4)
    h.nasal(15, 19)
    return h


def hs_stirnband():
    """Stirnband: schmales Stoffband um die Stirn, links verknotet, zwei kurze Enden hinter dem Ohr"""
    h = Hut()
    h.zeile(13, 12.2, 'C')
    h.zeile(14, 12.2, 'c')
    for (x, y, ch) in ((11, 13, 'C'), (10, 13, 'C'), (10, 14, 'c'), (9, 15, 'C'), (9, 16, 'c'), (10, 16, 'C'),
                       (10, 17, 'c'), (8, 17, 'c')):
        h.links(x, y, ch)
    return h


def hs_bamaske():
    """Barbaren-Topfhelm: geschlossene Maske mit Sehschlitzen, Atemlöchern, kurzen Hörnern"""
    h = Hut()
    h.strich([(11, 7), (7, 5), (6, 1)], 2.8, 1.0, 'B', dunkel='b')
    visier(h, 4, 27, 13)
    for y in range(17, 27):  # Mittelgrat
        h.p(23, y, 'm')
    for (x, y) in ((15, 22), (18, 22), (16, 24), (19, 24), (21, 23)):
        h.p(x, y, 'q')
    for x in range(12, 24, 4):
        h.p(x, 13, 'w')
        h.p(x, 25, 'n')
    h.kragen(28, 6, 9.5, 14.5)
    return h


def hs_dornenkrone():
    """Dornenkrone: ein unregelmäßig gewundener Zweig, locker um den Kopf gelegt, Dornen einzeln nach außen"""
    h = Hut()
    for x in range(W):
        if MITTE - x > 12.5:
            continue
        y = 11 + (1 if (x // 3) % 3 == 1 else 0) - (1 if x in (14, 15) else 0)
        h.p(x, y, 'W')
        if x % 4 == 1:
            h.p(x, y + 1, 'k')  # zweite, dünnere Ranke kreuzt
    for (x, y) in ((12, 10), (16, 9), (19, 10), (22, 9), (13, 13), (18, 13), (11, 11)):
        h.p(x, y, 'k')
    return h


def hs_demaske():
    """Dunkelelfen-Maskenhelm wie ein geschlossener Visierhelm: runde Glocke mit Grat, Visier mit schmalem Sehschlitz
    und Luftlöchern, Kinnreff, darunter die Halsberge"""
    h = Hut()
    h.kragen(27, 6, 9.5, 14.5)
    h.kalotte(4, 12, 12.5)
    for y in range(3, 12):
        h.p(23, y, 'm')
    for y in range(12, 33):  # Kinnreff spitz auslaufend (Florens, 11.12., 7:56)
        hw = max(0.6, 12.5 * (1 - max(0.0, (y - 21) / 12) ** 1.5))
        h.zeile(y, hw, 'M')
        if y >= 25:
            h.p(int(round(MITTE - hw)), y, 'o')
    for y in range(24, 32):
        h.p(23, y, 'm')
    h.zeile(12, 12.5, 'n')
    for y in (16, 17):
        for x in range(13, 24):
            h.p(x, y, 'q')
    h.zeile(18, 11.5, 'n')
    for (x, y) in ((16, 20), (18, 20), (16, 22), (18, 22)):
        h.p(x, y, 'q')
    h.zeile(23, 10.5, 'n')
    return h


def hs_kamm():
    """Kammhelm: roter Rosshaarkamm über der Mitte, Wangenklappen"""
    h = Hut()
    for y in range(0, 9):
        for x in range(20, 24):
            h.p(x, y, 'C' if (x + y) % 3 else 'c')
    h.zacke(21, 1, 2, 3, 'C')
    h.kalotte(6, 13, 12)
    for y in range(6, 13):
        h.p(23, y, 'n')
    h.rand(13, 14, 12, 'n', 5)
    h.wange(15, 22, 10, 3)
    return h


def hs_zackenkrone():
    """Zackenkrone: hoher Goldreif mit langen Spitzen und Steinen"""
    h = Hut()
    for y in range(11, 15):
        h.zeile(y, 12, 'Y' if y < 13 else 'y')
    for (x, hoehe) in ((11, 4), (15, 6), (19, 5), (23, 7)):
        h.zacke(x, 10, hoehe, 2, 'Y', 'y')
    h.juwel(22, 12, 'X', True)
    h.juwel(15, 12, 'G')
    return h


def hs_zweisen():
    """Zwergen-Eisenhelm: geschlossen, waagrechte Bänder, Sehschlitz, Atemschlitze, Nieten"""
    h = Hut()
    visier(h, 5, 27, 12.5)
    h.zeile(13, 12, 'n')
    h.zeile(21, 11.5, 'n')
    for x in (15, 17, 19, 21):
        for y in range(23, 26):
            h.p(x, y, 'q')
    for x in range(12, 24, 3):
        h.p(x, 14, 'w')
        h.p(x, 20, 'w')
    h.kragen(28, 6, 10, 15)
    return h


def hs_zwhorn():
    """Zwergen-Hornhelm: lange Hörner zur Seite, Stirnband mit Goldnieten, Nasal"""
    h = Hut()
    h.strich([(11, 10), (5, 9), (1, 6), (0, 2)], 3.6, 1.2, 'B', ringe=4, dunkel='b')
    h.kalotte(5, 13, 12.5)
    h.rand(13, 14, 12.5, 'w', None, 'w')
    for x in range(13, 24, 3):
        h.p(x, 13, 'Y')
    h.nasal(15, 20)
    h.wange(15, 19, 10, 3)
    return h


def hs_zw():
    """Zwergen-Spangenhelm: Glocke aus Spangen mit Nieten, Stirnreif, Nasal, Kettenbrünne über Ohren und Nacken"""
    h = Hut()
    h.kalotte(6, 13, 12.5)
    for x in (23, 17):
        for y in range(6, 13):
            h.p(x, y, 'n')
            if y % 2 == 0:
                h.p(x, y, 'w')
    h.rand(13, 14, 12.5, 'n', 4)
    h.nasal(15, 20)
    for y in range(15, 27):  # Kettenbrünne seitlich
        for x in range(9, 13):
            h.p(x, y, 'm' if (x + y) % 2 else 'n')
    return h


def hs_zwrune():
    """Runenhelm: Spangenhelm mit goldenem Stirnreif und eingeschlagener Rune über der Nase, kurze Wangenklappen"""
    h = Hut()
    h.kalotte(5, 13, 12.5)
    for y in range(5, 12):
        h.p(23, y, 'n')
    h.zeile(12, 12.5, 'Y')
    h.zeile(13, 12.5, 'y')
    for (x, y) in ((22, 8), (21, 9), (22, 10), (23, 8), (23, 10)):  # Rune
        h.p(x, y, 'Y')
    h.nasal(14, 20)
    h.wange(14, 19, 10, 3)
    return h


def hs_morion():
    """Morion: hoher Kamm, Krempe vorn und hinten hochgezogen"""
    h = Hut()
    for y in range(1, 8):
        for x in range(21, 24):
            h.p(x, y, 'M' if x < 23 else 'm')
    h.kalotte(5, 12, 10.5)
    h.zeile(12, 14, 'M')
    h.zeile(13, 14, 'n')
    for (x, y) in ((9, 11), (10, 11), (8, 10), (9, 10)):
        h.p(x, y, 'M')
    h.p(8, 11, 'n')
    return h


def hs_hut():
    """einfacher Filzhut: runde Kappe, Hutband, breite Krempe"""
    h = Hut()
    h.form([(4, 6), (5, 8.5), (7, 9.5), (11, 10)], 'L')
    h.falten([20], 5, 9, 'l', 'l')
    h.zeile(10, 10, 'A')
    h.zeile(11, 10, 'a')
    h.zeile(12, 16, 'L')
    h.zeile(13, 15, 'l')
    return h


def hs_keiler():
    """Keilerhelm: Keilerkopf über dem Schädel, Hauer, Borsten, Glutaugen"""
    h = Hut()
    h.form([(2, 7), (4, 10), (7, 12.5), (13, 13.5), (15, 13)], 'L')
    for (x0, y0) in ((10, 4),):  # Ohren
        h.vieleck([(x0, y0 + 2), (x0 + 1, -1), (x0 + 5, y0)], 'L')
        h.p(x0 + 1, y0, 'k')
    for y in range(1, 8):  # Borstenkamm
        h.p(23, y, 'k')
        h.p(22, y + 1, 'k')
    for y in range(10, 16):  # Schnauze
        for x in range(18, 24):
            h.p(x, y, 'l')
    h.p(21, 13, 'o')
    h.p(21, 14, 'o')
    h.p(15, 8, 'e')
    h.p(16, 8, 'e')
    h.strich([(17, 16), (15, 14), (15, 11)], 2.2, 1.0, 'B', dunkel='b')
    h.zeile(16, 13, 'k')
    for (x, y) in ((12, 7), (14, 11), (10, 12), (17, 5)):
        h.p(x, y, 'k')
    return h


def hs_hekamm():
    """Hochelfen-Kammhelm (attisch): hoher Rosshaarbusch auf einem Halter, Stirnschirm, Wangenklappen"""
    h = Hut()
    for y in range(0, 8):  # Busch: breit und voll, Strähnen
        hw = 2.5 + 2.5 * (1 - abs(y - 2.5) / 5)
        h.zeile(y, hw, 'C')
    for (x, y0) in ((22, 1), (20, 2), (23, 0)):
        for y in range(y0, 7):
            h.p(x, y, 'c')
    h.zeile(7, 1.2, 'Y')
    h.kalotte(7, 13, 11.5)
    h.zeile(12, 12, 'Y')
    h.zeile(13, 12, 'y')
    h.wange(14, 23, 10, 3)
    return h


def hs_see():
    """Seegarde-Helm der Hochelfen: runde Silberglocke mit Goldkamm in Wellenform, Stirnschirm, Wangenklappen mit Goldrand,
    Stein über der Stirn"""
    h = Hut()
    for y in range(2, 9):  # flacher Kamm (Flosse)
        for x in range(21, 24):
            h.p(x, y, 'Y' if x < 23 else 'y')
    h.kalotte(6, 13, 12)
    h.zeile(12, 12.5, 'Y')
    h.zeile(13, 12.5, 'y')
    for x in range(12, 24):  # Welle auf der Glocke
        h.p(x, 10 - (1 if (x // 2) % 2 else 0), 'Y')
    h.juwel(22, 11, 'X')
    h.wange(14, 24, 10, 3)
    for y in range(14, 24):
        h.p(10 + round((y - 14) / 10 * 1.5), y, 'Y')
    return h


def hs_loewe():
    """Löwenfell (wie die Weißen Löwen): Oberkopf des Löwen mit Fang über der Stirn, Ohren, Mähne fällt neben dem
    Gesicht herab, die Vorderbeine liegen über den Schultern und enden in Pranken mit Krallen"""
    h = Hut()
    aussen = [(3, 8), (5, 11.5), (8, 13.5), (12, 14.5), (18, 15), (24, 14.5), (28, 13)]
    innen = [(13, 0), (14, 8.5), (16, 10), (26, 10), (28, 11)]
    h.form(aussen, 'B')
    for y in range(13, 29):
        w = lin(innen, y)
        for x in range(W):
            dx = MITTE - x
            if dx < w:
                h.weg(x, y)
            elif dx < w + 1.2:
                h.p(x, y, 'b')
    for (x, y) in ((8, 12), (6, 16), (7, 20), (8, 24), (6, 27), (10, 15), (9, 19)):  # Mähnenzotteln
        for (xx, yy) in ((x, y), (x, y + 1), (x + 1, y + 2)):
            if h.g.get((xx, yy)) == 'B':
                h.p(xx, yy, 'b')
    h.vieleck([(9, 6), (10, 2), (14, 5)], 'B')  # Ohren
    h.p(11, 4, 'b')
    for y in range(6, 13):  # Nasenrücken und Oberkiefer über der Stirn
        for x in range(19, 24):
            h.p(x, y, 'B' if x > 19 else 'b')
    h.p(22, 10, 'o')
    h.p(23, 10, 'o')
    h.zeile(13, 4.5, 'b')
    for x in (19, 21):  # Fangzähne
        h.p(x, 14, 'w')
    h.p(15, 8, 'o')
    h.p(16, 8, 'e')
    # Vorderbeine (Florens, 11.12.: „Pranken an den Enden, die über die Schulter fallen“): vom Hals schräg über die
    # Schulter nach außen, am Ende die Pranke mit Krallen
    h.strich([(12, 27), (8, 31), (4, 35)], 4.6, 4.0, 'B', dunkel='b')
    for (x, y) in ((2, 36), (3, 37), (4, 37), (5, 37), (2, 37), (3, 38), (5, 38)):
        h.p(x, y, 'B')
    for x in (2, 4, 6):  # Krallen
        h.p(x, 39, 'k')
    h.p(1, 38, 'k')
    return h


def hs_schwan():
    """Schwanenhelm: hohe weiße Schwingen steil nach oben, Kalotte, Wangenklappen"""
    h = Hut()
    for pts, d in (([(13, 8), (10, 3), (9, -2)], 2.8), ([(12, 9), (8, 4), (6, -1)], 2.6),
                   ([(12, 10), (7, 6), (4, 2)], 2.2)):
        h.strich(pts, d, 1.0, 'w', dunkel='B')
    h.kalotte(6, 13, 12)
    h.rand(13, 14, 12, 'y', None, 'Y')
    h.wange(15, 21, 10, 3)
    return h

def kegel(h, spitze=0, ch='M'):
    """konischer Elfenhelm nach Florens' Vorlage (Lothern-Seegarde, 11.12.: „sehen aus wie Pyramiden … vergleiche mit
    dem Referenzbild“): schmaler, hoher Silberkegel – an der Basis schmaler als der Kopf, fast gerade Flanken bis zur
    Nadelspitze –, darunter ein goldener Stirnschutz, der vorn in einer Spitze mit rotem Stein zwischen die Brauen
    reicht, und eng anliegende goldene Wangenklappen bis zum Kiefer"""
    for y in range(spitze, 11):  # Spitzbogen: Flanken nach außen gerundet, Spitze stumpf (Florens, 11.12., 7:15)
        t = (y - spitze + 1) / (11 - spitze)
        h.zeile(y, 1.3 + 7.6 * (1 - (1 - t) ** 1.9), ch)
    for y in range(spitze + 2, 11):
        h.p(23, y, 'm')
        t = (y - spitze + 1) / (11 - spitze)
        h.p(int(MITTE - (1.3 + 7.6 * (1 - (1 - t) ** 1.9)) * 0.5), y, 'w')
    for y in range(10, 15):  # goldener Stirnschutz um den Fuß des Kegels, oben gerundet
        hw = 10.8 * (1 - ((14 - y) / 5.2) ** 2) ** 0.5
        h.zeile(y, hw, 'Y' if y < 14 else 'y')
    for y in range(14, 17):  # Spitze zwischen den Brauen
        h.zeile(y, 2.6 - (y - 14) * 0.9, 'Y')
    h.juwel(22, 13, 'X', True)
    for (x, y) in ((17, 12), (18, 13), (16, 11)):  # geschwungene Zier
        h.p(x, y, 'y')
    h.wange(15, 27, 11, 3, 'Y')
    for y in range(15, 27):
        h.p(11 + round((y - 15) / 12 * 1.5), y, 'y')


def hs_kegel():
    """der typische hohe Kegelhelm der Hochelfen-Speerträger"""
    h = Hut()
    kegel(h)
    return h


def hs_kegelbusch():
    """Kegelhelm mit Rosshaarbusch aus der Spitze, der über die linke Seite bis auf die Schulter fällt"""
    h = Hut()
    kegel(h, 0)
    for i in range(20):
        x = 22 - i * 0.7
        y = 0 + i * 1.3
        for d in range(4 if i < 14 else 3):
            ch = 'C' if d < 2 else 'c'
            h.links(round(x - d * 0.6), round(y) + d // 2, ch)
    return h


def hs_kegelfluegel():
    """Kegelhelm mit weißen Schwingen an den Seiten (Hauptmann)"""
    h = Hut()
    for pts, d in (([(13, 11), (9, 7), (7, 2)], 3.0), ([(13, 12), (8, 9), (5, 5)], 2.6), ([(13, 13), (7, 12), (4, 9)], 2.2)):
        h.strich(pts, d, 1.0, 'w', dunkel='B')
    kegel(h)
    return h


def hs_mandel():
    """geschlossener Mandelhelm der Elfen nach Florens' Vorlage (11.12., Foto): eine Silberschale in Spitzbogenform,
    die Seiten gewölbt bis zur runden Spitze, Wangen bis zum Kinn geschlossen; Gesichtsöffnung als T – gewölbte
    Augenöffnungen mit Nasensteg, darunter ein Schlitz vor dem Mund; Halsberge darunter"""
    h = Hut()
    h.kragen(28, 5, 9.5, 14)  # zuerst: das spitze Kinn liegt davor
    for y in range(0, 33):  # unten länger, spitz auslaufendes Kinn (Florens, 11.12., 7:56)
        if y < 14:
            t = (y + 1) / 14
            hw = 1.3 + 10.9 * (1 - (1 - t) ** 1.9)
        else:
            hw = 12.2 * (1 - max(0.0, (y - 21) / 13) ** 1.5)
        h.zeile(y, max(0.6, hw), 'M')
        if y >= 26:  # Kante des Kinns vor der Halsberge
            h.p(int(round(MITTE - max(0.6, hw))), y, 'o')
    for y in range(2, 15):  # Grat; Glanz nur auf der Lichtseite
        h.p(23, y, 'm')
        hw = 1.3 + 10.9 * (1 - max(0.0, 1 - (y + 1) / 14) ** 1.9)
        h.links(int(MITTE - hw * 0.55), y, 'w')
    for y in range(15, 20):  # Augenöffnungen, oben gewölbt, innen im Schatten
        for x in range(14, 22):
            if y > 15 or 15 < x < 21:
                h.p(x, y, 'q')
    for (x, y) in ((17, 17), (18, 17)):  # Augen im Dunkel
        h.p(x, y, 'e')
    for y in range(21, 28):  # Schlitz vor dem Mund
        h.p(23, y, 'q')
    for y in range(24, 33):  # Kinngrat
        h.p(23, y, 'q' if y < 28 else 'm')
    for y in range(15, 20):  # Nasensteg
        h.p(23, y, 'M')
    h.p(23, 20, 'Y')  # kleiner Goldring am Steg
    h.p(22, 20, 'Y')
    return h


# NEU: Hüte, die es im groben Raster noch nicht gab – js() schreibt dafür einen groben Baustein aus dem feinen
NEU = {'helmHeKegel': '', 'helmHeKegelBusch': '', 'helmHeKegelFluegel': '', 'helmHeMandel': 'kap: 1, '}  # Zusatz im groben Baustein (kap: deckt Ohren und Haar)

SELTEN = {
    'helmBa': hs_ba, 'helmBaStier': hs_stier, 'bandana': hs_bandana, 'helmWinged': hs_fluegel,
    'headband': hs_stirnband, 'helmBaMaske': hs_bamaske, 'crownThorn': hs_dornenkrone, 'helmDeMaske': hs_demaske,
    'helmCrest': hs_kamm, 'crownSpiked': hs_zackenkrone, 'helmZwEisen': hs_zweisen, 'helmZwHorn': hs_zwhorn,
    'helmZw': hs_zw, 'helmZwRune': hs_zwrune, 'helmMorion': hs_morion, 'hat': hs_hut, 'helmOrKeiler': hs_keiler,
    'helmHeKamm': hs_hekamm, 'helmHeSee': hs_see, 'helmHeLoewe': hs_loewe, 'helmHeSchwan': hs_schwan,
    'helmHeKegel': hs_kegel, 'helmHeKegelBusch': hs_kegelbusch, 'helmHeKegelFluegel': hs_kegelfluegel,
    'helmHeMandel': hs_mandel,
}
