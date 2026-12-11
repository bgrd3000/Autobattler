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
    """Kopftuch: Stoff über dem Schädel, Saum über der Stirn, Knoten mit zwei Zipfeln an der Seite"""
    h = Hut()
    h.form([(6, 5), (7, 8), (9, 10.5), (12, 12), (13, 12.3)], 'C')
    for (x, y) in ((15, 8), (16, 9), (19, 7), (20, 8), (13, 10), (12, 11)):
        h.p(x, y, 'c')
    h.zeile(13, 12.3, 'c')
    for (x, y, ch) in ((10, 14, 'C'), (11, 14, 'c'), (9, 15, 'C'), (10, 15, 'c'), (9, 16, 'C'), (8, 17, 'C'),
                       (9, 17, 'c'), (8, 18, 'c'), (11, 15, 'C'), (11, 16, 'C'), (12, 17, 'c')):
        h.p(x, y, ch)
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
    """Stirnband: Stoffband über der Stirn, Knoten an der Seite mit hängenden Enden"""
    h = Hut()
    h.zeile(13, 12, 'C')
    h.zeile(14, 12, 'c')
    for (x, y, ch) in ((11, 15, 'C'), (10, 16, 'C'), (11, 16, 'c'), (9, 17, 'C'), (10, 18, 'c'), (12, 16, 'c')):
        h.p(x, y, ch)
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
    return h


def hs_dornenkrone():
    """Dornenkrone: geflochtene Ranken mit Dornen nach oben und außen"""
    h = Hut()
    for x in range(W):
        if MITTE - x <= 12:
            h.p(x, 12, 'W' if (x // 2) % 2 else 'k')
            h.p(x, 13, 'k' if (x // 2) % 2 else 'W')
    for (x, hoehe) in ((12, 3), (16, 4), (20, 3), (23, 4)):
        h.zacke(x, 11, hoehe, 2, 'W', 'k')
    h.p(10, 11, 'W')
    h.p(9, 10, 'k')
    return h


def hs_demaske():
    """Dunkelelfen-Maskenhelm: spitze Haube, Gesichtsmaske mit schrägen Sehschlitzen, Seitenklingen"""
    h = Hut()
    h.strich([(12, 14), (7, 12), (3, 9), (1, 6)], 2.6, 1.0, 'M', dunkel='m')
    h.form([(0, 1), (3, 4), (6, 8), (9, 11), (12, 12.5)], 'M')
    for y in range(12, 27):
        h.zeile(y, 12.5 - max(0, y - 21) * 1.0, 'M')
    for x in range(13, 22):  # schräger Sehschlitz: außen höher
        y = 17 - (21 - x) // 4
        h.p(x, y, 'q')
        h.p(x, y + 1, 'q')
    h.p(22, 18, 'q')
    for y in range(2, 26):
        h.p(23, y, 'm' if y < 17 else 'n')
    for (x, y) in ((17, 22), (19, 23), (21, 24)):
        h.p(x, y, 'n')
    h.zeile(12, 12.5, 'n')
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
    """Zwergenhelm: Kalotte mit Grat, breiter Wangenschutz bis zum Bart"""
    h = Hut()
    h.kalotte(6, 13, 12.5)
    for y in range(6, 13):
        h.p(23, y, 'n')
    h.rand(13, 14, 12.5, 'n', 5)
    h.nasal(15, 19)
    h.wange(15, 24, 10, 3)
    return h


def hs_zwrune():
    """Runenhelm: Mittelplatte mit goldener Rune, Wangenschutz"""
    h = Hut()
    h.kalotte(5, 13, 12.5)
    for y in range(6, 14):
        for x in range(19, 24):
            h.p(x, y, 'B' if x > 19 else 'b')
    for (x, y) in ((22, 7), (21, 8), (20, 9), (21, 10), (22, 11), (23, 9), (23, 12)):
        h.p(x, y, 'Y')
    h.rand(13, 14, 12.5, 'n', 4)
    h.wange(15, 23, 10, 3)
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
    """Hochelfen-Kammhelm: hoher Grat mit rotem Busch, lange Wangenklappen"""
    h = Hut()
    for y in range(-1, 4):
        h.zeile(y, 2.5 - abs(y - 1.5) * 0.6, 'C')
    h.p(22, 0, 'c')
    for y in range(3, 8):
        h.p(23, y, 'M')
        h.p(22, y, 'M')
    h.kalotte(6, 13, 11.5)
    h.rand(13, 13, 11.5, 'n')
    h.wange(14, 24, 10, 3)
    return h


def hs_see():
    """Seegarde-Helm der Hochelfen: Gold, spitz, Wangenplatten, Wellenzier, Stein"""
    h = Hut()
    h.form([(1, 1), (4, 4.5), (7, 8.5), (10, 11), (13, 12)], 'Y')
    for (x, y) in ((14, 9), (15, 10), (16, 9), (17, 10), (18, 9)):
        h.p(x, y, 'y')
    h.juwel(22, 10, 'X', True)
    h.zeile(13, 12, 'y')
    h.wange(14, 26, 9, 4, 'Y')
    for y in range(2, 9):
        h.p(23, y, 'y')
    return h


def hs_loewe():
    """Löwenhelm: Löwenfell über dem Kopf, Mähne fällt seitlich herab, Löwengesicht über der Stirn"""
    h = Hut()
    aussen = [(2, 7), (4, 11), (7, 13.5), (12, 15), (18, 16), (26, 16)]
    innen = [(13, 0), (14, 8), (16, 10), (26, 10)]
    h.form(aussen, 'B')
    for y in range(13, 27):
        w = lin(innen, y)
        for x in range(W):
            dx = MITTE - x
            if dx < w:
                h.weg(x, y)
            elif dx < w + 1.5:
                h.p(x, y, 'b')
    for (x, y) in ((9, 9), (7, 14), (8, 18), (9, 22), (7, 24), (11, 13)):  # Mähne
        for (xx, yy) in ((x, y), (x, y + 1), (x + 1, y + 2)):
            if (xx, yy) in h.g and h.g[(xx, yy)] == 'B':
                h.p(xx, yy, 'b')
    h.vieleck([(10, 5), (11, 1), (14, 4)], 'B')  # Ohren
    h.p(11, 3, 'b')
    for y in range(7, 13):  # Schnauze
        for x in range(20, 24):
            h.p(x, y, 'B')
    h.p(22, 11, 'o')
    h.p(23, 11, 'o')
    h.p(16, 8, 'e')
    h.p(17, 8, 'o')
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


SELTEN = {
    'helmBa': hs_ba, 'helmBaStier': hs_stier, 'bandana': hs_bandana, 'helmWinged': hs_fluegel,
    'headband': hs_stirnband, 'helmBaMaske': hs_bamaske, 'crownThorn': hs_dornenkrone, 'helmDeMaske': hs_demaske,
    'helmCrest': hs_kamm, 'crownSpiked': hs_zackenkrone, 'helmZwEisen': hs_zweisen, 'helmZwHorn': hs_zwhorn,
    'helmZw': hs_zw, 'helmZwRune': hs_zwrune, 'helmMorion': hs_morion, 'hat': hs_hut, 'helmOrKeiler': hs_keiler,
    'helmHeKamm': hs_hekamm, 'helmHeSee': hs_see, 'helmHeLoewe': hs_loewe, 'helmHeSchwan': hs_schwan,
}
