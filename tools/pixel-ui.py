"""Pixelart der Menüs in feiner Auflösung (Schiefer & Gold, claude/stil-leitfaden.md, claude/pixel-menues.md).

  python3 tools/pixel-ui.py [ziel]        schreibt alle Bilder nach ziel (Standard src/css/ui-px/)

1 Bildpunkt = 1 CSS-Pixel (bisherige ui-mix/-Rahmen: 3 CSS-Pixel). Alle Bilder entstehen aus Code mit fester Saat –
nichts von Hand malen, sondern hier ändern und neu erzeugen. Farben = Farbsatz aus css/stil/00-grundlagen.css.
Neues Teil: Funktion schreiben, die ein Image liefert, und in TEILE eintragen."""
import os, sys, random
from PIL import Image

# Farbsatz (wie :root in css/stil/00-grundlagen.css, dazu Zwischenstufen nur für die Pixelart)
F = dict(s0='#0f1416', s1='#161d1f', s2='#1d2628', s3='#263133', s4='#33464a', s5='#5d7a7e', s6='#8fa9ab',
         gd2='#3a2c10', gd='#8a6a28', g='#e8c46a', gh='#f6e0a0', gw='#fff6dc',
         h0='#140c07', h1='#24170c', h2='#352212', h3='#4a2f19', h4='#61401f', h5='#7d5530', h6='#9c6e40',
         rotdd='#3a1210', rotd='#7a221e', rot='#c8463e', roth='#ff9d8f', eis='#8fb8d8', eish='#cdd8e2', gut='#7fc48c')
C = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) + (255,) for k, v in F.items()}
LEER = (0, 0, 0, 0)


def bild(w, h, farbe=LEER):
    return Image.new('RGBA', (w, h), farbe)


def px(im, x, y, k):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), C[k] if isinstance(k, str) else k)


def rechteck(im, x0, y0, x1, y1, k):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px(im, x, y, k)


def fase(im, x0, y0, x1, y1, hell, dunkel):
    """Licht oben/links, Schatten unten/rechts (eine Pixelreihe)"""
    for x in range(x0, x1 + 1):
        px(im, x, y0, hell); px(im, x, y1, dunkel)
    for y in range(y0, y1 + 1):
        px(im, x0, y, hell); px(im, x1, y, dunkel)


def koernung(im, x0, y0, x1, y1, ks, dichte, rnd):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if rnd.random() < dichte:
                px(im, x, y, rnd.choice(ks))


def steinband(im, x0, y0, x1, y1, laenge, rnd, senkrecht=False):
    """Band aus behauenen Schieferblöcken: Fugen, Fase je Block, Körnung"""
    rechteck(im, x0, y0, x1, y1, 's4')
    a, b = (y0, y1) if senkrecht else (x0, x1)
    pos = a
    while pos <= b:
        end = min(b, pos + laenge - 1)
        if senkrecht:
            fase(im, x0, pos, x1, end - 1, 's5', 's3'); rechteck(im, x0, end, x1, end, 's2')
            koernung(im, x0 + 1, pos + 1, x1 - 1, end - 2, ['s3', 's5'], .10, rnd)
        else:
            fase(im, pos, y0, end - 1, y1, 's5', 's3'); rechteck(im, end, y0, end, y1, 's2')
            koernung(im, pos + 1, y0 + 1, end - 2, y1 - 1, ['s3', 's5'], .10, rnd)
        pos = end + 1


def niete(im, x, y):
    px(im, x, y, 'gw'); px(im, x + 1, y, 'g'); px(im, x, y + 1, 'g'); px(im, x + 1, y + 1, 'gd')
    px(im, x + 2, y + 1, 's0'); px(im, x + 1, y + 2, 's0'); px(im, x + 2, y + 2, 's0')


def goldecke(im, x0, y0, n, spiegel_x=False, spiegel_y=False):
    """Eckbeschlag: Goldplatte mit Fase, abgeschrägter Innenkante und Niete"""
    eck = bild(n, n)
    for y in range(n):
        for x in range(n):
            if x + y < n + 2:  # Dreieck mit gekappter Spitze
                px(eck, x, y, 'g')
    for i in range(n):
        px(eck, i, 0, 'gh'); px(eck, 0, i, 'gh')
        if i < n + 2 - 0:
            px(eck, min(n - 1, n + 1 - i), i, 'gd') if n + 1 - i < n else None
    for y in range(n):
        for x in range(n):
            if x + y == n + 1 and x < n and y < n:
                px(eck, x, y, 'gd')
            if x + y == n + 2 and x < n and y < n:
                px(eck, x, y, 's0')
    niete(eck, 3, 3)
    if spiegel_x:
        eck = eck.transpose(Image.FLIP_LEFT_RIGHT)
    if spiegel_y:
        eck = eck.transpose(Image.FLIP_TOP_BOTTOM)
    im.alpha_composite(eck, (x0, y0))


def tafel():
    """Rahmen der großen Tafeln (.panel): 64×64, Rand 12"""
    n, r = 64, 12
    rnd = random.Random(7)
    im = bild(n, n, C['s2'])
    koernung(im, r, r, n - r - 1, n - r - 1, ['s1', 's3'], .05, rnd)
    rechteck(im, 0, 0, n - 1, r - 1, 's0'); rechteck(im, 0, n - r, n - 1, n - 1, 's0')
    rechteck(im, 0, 0, r - 1, n - 1, 's0'); rechteck(im, n - r, 0, n - 1, n - 1, 's0')
    steinband(im, 1, 1, n - 2, r - 3, 10, rnd)
    steinband(im, 1, n - r + 2, n - 2, n - 2, 10, rnd)
    steinband(im, 1, 1, r - 3, n - 2, 10, rnd, True)
    steinband(im, n - r + 2, 1, n - 2, n - 2, 10, rnd, True)
    # Goldfaden innen
    for i in range(r - 1, n - r + 1):
        for (x, y) in ((i, r - 2), (i, n - r + 1), (r - 2, i), (n - r + 1, i)):
            px(im, x, y, 'gd')
    for i in range(r - 1, n - r + 1):
        px(im, i, r - 1, 's0'); px(im, r - 1, i, 's0')
    e = 14
    goldecke(im, 0, 0, e); goldecke(im, n - e, 0, e, True); goldecke(im, 0, n - e, e, False, True)
    goldecke(im, n - e, n - e, e, True, True)
    return im


def karte():
    """Innere Kästen (.panel .panel, Listenzeilen): 24×24, Rand 4 – eingelassener Schiefer mit Goldecken"""
    n = 24
    im = bild(n, n, C['s1'])
    fase(im, 0, 0, n - 1, n - 1, 's0', 's0')
    fase(im, 1, 1, n - 2, n - 2, 's0', 's5')
    fase(im, 2, 2, n - 3, n - 3, 's3', 's4')
    for (x, y) in ((1, 1), (n - 2, 1), (1, n - 2), (n - 2, n - 2)):
        px(im, x, y, 'g')
    for (x, y) in ((2, 1), (1, 2)):
        px(im, x, y, 'gd')
    return im


KNOPF = {  # Licht, Fläche, Sockel, Umriss, Glanz (None = keiner)
    'stein': ('s6', 's4', 's3', 's0', None), 'stein-h': ('eish', 's5', 's4', 's0', None),
    'gold': ('gh', 'gd', 'gd2', 's0', 'g'), 'gold-h': ('gw', 'g', 'gd', 's0', 'gh'),
    'rot': ('roth', 'rotd', 'rotdd', 's0', 'rot'), 'rot-h': ('gw', 'rot', 'rotd', 's0', 'roth'),
}


def knopf(art):
    """Knöpfe 32×18, Rand 6/7: Stein (aus), Gold (an/weiter), Rot (Kampf); -h = Maus darüber; druck = gedrückt"""
    w, h = 32, 18
    hell, mitte, dunkel, tief, glanz = KNOPF['stein' if art == 'druck' else art]
    im = bild(w, h)
    rechteck(im, 1, 0, w - 2, h - 1, tief); rechteck(im, 0, 1, w - 1, h - 2, tief)
    rechteck(im, 1, 1, w - 2, h - 3, mitte)
    rechteck(im, 1, h - 3, w - 2, h - 2, dunkel)          # Sockel: zwei Reihen dunkel = Tiefe
    for x in range(2, w - 2):
        px(im, x, 1, hell)
    for y in range(2, h - 4):
        px(im, 1, y, hell if y < 6 else (glanz or 's5'))
    for y in range(2, h - 3):
        px(im, w - 2, y, dunkel)
    if glanz:  # Glanzlinie und Funkel-Pixel
        for x in range(3, w - 3):
            px(im, x, 2, glanz)
        px(im, 3, 3, 'gw')
    if art == 'druck':
        im = im.transform(im.size, Image.AFFINE, (1, 0, 0, 0, 1, -1))
    return im


def karte_gold():
    """Seltene Karten (.pki.rare): wie karte, Rand in Gold mit hellen Ecken"""
    n = 24
    im = bild(n, n, C['s1'])
    fase(im, 0, 0, n - 1, n - 1, 's0', 's0')
    fase(im, 1, 1, n - 2, n - 2, 'gh', 'gd')
    fase(im, 2, 2, n - 3, n - 3, 'g', 'gd2')
    for (x, y) in ((1, 1), (n - 2, 1), (1, n - 2), (n - 2, n - 2)):
        px(im, x, y, 'gw')
    return im


def band(rot=False):
    """Titelband der Fenster (.reph): 32×18, Rand 6 – Stoff mit Goldsaum, Schiefer (rot = Niederlage)"""
    w, h = 32, 18
    f, fd = ('rotd', 'rotdd') if rot else ('s4', 's3')
    im = bild(w, h)
    rechteck(im, 0, 0, w - 1, h - 1, 's0')
    rechteck(im, 1, 1, w - 2, h - 2, f)
    for x in range(1, w - 1):
        px(im, x, 1, 'gh'); px(im, x, 2, 'gd'); px(im, x, h - 3, 'gd'); px(im, x, h - 2, 'g')
    for y in range(3, h - 3):
        if y % 2:
            for x in range(1, w - 1):
                if (x + y) % 4 == 0:
                    px(im, x, y, fd)
    return im


def zierleiste():
    """Trenner unter Überschriften: 160×9 – Goldlinie, die zur Mitte anschwillt, Raute mit Eis-Stein"""
    w, h = 160, 9
    im = bild(w, h)
    m = w // 2
    for x in range(w):
        d = abs(x - m)
        if d > 70:
            continue
        px(im, x, 4, 'gd' if d > 40 else 'g')
        if d < 40:
            px(im, x, 3, 'gd'); px(im, x, 5, 's0')
        if d < 20:
            px(im, x, 3, 'g'); px(im, x, 2, 'gd'); px(im, x, 6, 's0')
    for y in range(h):
        k = 4 - abs(y - 4)
        for x in range(m - k - 1, m + k + 2):
            px(im, x, y, 'gd')
        for x in range(m - k, m + k + 1):
            px(im, x, y, 'g')
    px(im, m, 3, 'eish'); px(im, m - 1, 4, 'eis'); px(im, m, 4, 'eis'); px(im, m + 1, 4, 's5'); px(im, m, 5, 's5')
    px(im, m, 0, 'gw')
    for x in (m - 64, m + 64):
        px(im, x, 3, 'gd'); px(im, x, 4, 'g'); px(im, x, 5, 'gd')
    return im


def kopfborte():
    """Untere Kante der Kopfzeile, wiederholt: 16×6 – Goldborte mit Nieten im Abstand 16"""
    im = bild(16, 6)
    rechteck(im, 0, 0, 15, 0, 's0')
    rechteck(im, 0, 1, 15, 1, 'gh'); rechteck(im, 0, 2, 15, 3, 'g'); rechteck(im, 0, 4, 15, 4, 'gd'); rechteck(im, 0, 5, 15, 5, 's0')
    px(im, 7, 2, 'gw'); px(im, 8, 2, 'gh'); px(im, 7, 3, 'gh'); px(im, 8, 3, 'gd')
    return im


def platz():
    """Steckplatz für Steine/Gegenstände: 20×20, Rand 5 – ausgehöhlter Schiefer, Goldstifte in den Ecken"""
    n = 20
    im = bild(n, n)
    rechteck(im, 0, 0, n - 1, n - 1, 's0')
    rechteck(im, 1, 1, n - 2, n - 2, 's3')
    fase(im, 1, 1, n - 2, n - 2, 's5', 's2')
    rechteck(im, 3, 3, n - 4, n - 4, 's0')
    fase(im, 4, 4, n - 5, n - 5, 's0', 's3')
    rechteck(im, 5, 5, n - 6, n - 6, 's1')
    for (x, y) in ((2, 2), (n - 3, 2), (2, n - 3), (n - 3, n - 3)):
        px(im, x, y, 'g')
    return im


def maserung(im, x0, y0, x1, y1, rnd, senkrecht=False, toene=('h2', 'h3', 'h4')):
    """Holz mit Maserung: Fasern laufen längs, wellen sich leicht, ab und zu ein Ast"""
    lang, quer = (y1 - y0 + 1, x1 - x0 + 1) if senkrecht else (x1 - x0 + 1, y1 - y0 + 1)
    welle = [rnd.uniform(0, 6.28) for _ in range(quer)]
    import math
    for q in range(quer):
        for l in range(lang):
            v = math.sin(l / 7 + welle[q]) * .9 + math.sin(l / 2.3 + q) * .25 + rnd.uniform(-.3, .3)
            k = toene[0] if v < -.6 else toene[2] if v > .75 else toene[1]
            x, y = (x0 + q, y0 + l) if senkrecht else (x0 + l, y0 + q)
            px(im, x, y, k)
    if lang > 14 and rnd.random() < .7:  # Ast
        l = rnd.randrange(4, lang - 4); q = rnd.randrange(1, max(2, quer - 1))
        for dl, dq, k in ((0, 0, 'h1'), (1, 0, 'h2'), (-1, 0, 'h2'), (0, 1, 'h3')):
            x, y = (x0 + q + dq, y0 + l + dl) if senkrecht else (x0 + l + dl, y0 + q + dq)
            px(im, x, y, k)


def nagel(im, x, y):
    px(im, x, y, 's6'); px(im, x + 1, y, 's5'); px(im, x, y + 1, 's5'); px(im, x + 1, y + 1, 's0')


def regalrahmen():
    """Rahmen des Holzregals (Alchemie-Steine, Lager-Gegenstände): 48×48, Rand 8 – Eichenpfosten mit Nägeln, Rückwand"""
    n, r = 48, 8
    rnd = random.Random(11)
    im = rueckwand(n, n)
    rechteck(im, 0, 0, n - 1, r - 1, 'h0'); rechteck(im, 0, n - r, n - 1, n - 1, 'h0')
    rechteck(im, 0, 0, r - 1, n - 1, 'h0'); rechteck(im, n - r, 0, n - 1, n - 1, 'h0')
    maserung(im, 1, 1, n - 2, r - 3, rnd, toene=('h3', 'h4', 'h5'))        # oberes Brett
    maserung(im, 1, n - r + 2, n - 2, n - 2, rnd, toene=('h3', 'h4', 'h5'))  # Boden
    maserung(im, 1, r - 2, r - 3, n - r + 1, rnd, True, ('h3', 'h4', 'h5'))   # Pfosten
    maserung(im, n - r + 2, r - 2, n - 2, n - r + 1, rnd, True, ('h3', 'h4', 'h5'))
    for x in range(1, n - 1):
        px(im, x, 1, 'h6'); px(im, x, r - 2, 'h1'); px(im, x, n - r + 2, 'h6'); px(im, x, n - 2, 'h1')
    for y in range(r - 2, n - r + 2):
        px(im, 1, y, 'h6'); px(im, r - 3, y, 'h2'); px(im, n - r + 2, y, 'h5'); px(im, n - 2, y, 'h1')
    for y in range(r - 1, n - r + 1):  # Schatten der Pfosten auf der Rückwand
        px(im, r - 1, y, 'h0'); px(im, r, y, 'h1')
    for x in range(r - 1, n - r + 1):
        px(im, x, r - 1, 'h0'); px(im, x, r, 'h1')
    for (x, y) in ((2, 2), (n - 4, 2), (2, n - 4), (n - 4, n - 4)):
        nagel(im, x, y)
    return im


def rueckwand(w=32, h=32):
    """Rückwand: senkrechte dunkle Bretter mit Fugen (kachelbar)"""
    rnd = random.Random(5)
    im = bild(w, h)
    for x0 in range(0, w, 8):
        maserung(im, x0, 0, x0 + 6, h - 1, rnd, True, ('h1', 'h2', 'h2'))
        for y in range(h):
            px(im, x0 + 7, y, 'h0')
    return im


def brett():
    """Regalbrett als Kachel (wiederholt in x): 32×9 – Kante mit Licht, Stirnseite mit Maserung, Schlagschatten"""
    rnd = random.Random(9)
    im = bild(32, 9)
    rechteck(im, 0, 0, 31, 0, 'h6')
    maserung(im, 0, 1, 31, 5, rnd, toene=('h3', 'h4', 'h5'))
    rechteck(im, 0, 6, 31, 6, 'h1'); rechteck(im, 0, 7, 31, 7, 'h0')
    for x in range(32):
        if x % 2 == 0:
            px(im, x, 8, 'h0')
    return im


def regalzeile():
    """Lager-Regal: 32×62 – Rückwand mit Brett unten bei 54 px (Reihenhöhe 62 wie .alrb)"""
    im = rueckwand(32, 62)
    b = brett()
    im.alpha_composite(b, (0, 53))
    return im


def muenze():
    """Zähler-Marke (.tbn, Zahlen auf Reitern): 12×12, Rand 3 – Goldplättchen mit Fase und dunklem Umriss"""
    im = bild(12, 12)
    rechteck(im, 1, 0, 10, 11, 's0'); rechteck(im, 0, 1, 11, 10, 's0')
    rechteck(im, 1, 1, 10, 10, 'g')
    fase(im, 1, 1, 10, 10, 'gh', 'gd')
    px(im, 2, 2, 'gw')
    return im


def schliessen():
    """Schließen-Knopf der Fenster: 32×32 – Steinplatte mit Fase, Kreuz aus Eisen mit Licht"""
    n = 32
    im = bild(n, n)
    rechteck(im, 1, 0, n - 2, n - 1, 's0'); rechteck(im, 0, 1, n - 1, n - 2, 's0')
    rechteck(im, 1, 1, n - 2, n - 3, 's4'); rechteck(im, 1, n - 3, n - 2, n - 2, 's3')
    fase(im, 1, 1, n - 2, n - 4, 's6', 's3')
    for i in range(9, n - 9):
        for d in (-1, 0, 1):
            px(im, i + d, i, 's0'); px(im, n - 1 - i + d, i, 's0')
    for i in range(10, n - 10):
        px(im, i, i, 'gh'); px(im, i + 1, i, 'gd'); px(im, n - 1 - i, i, 'gh'); px(im, n - i, i, 'gd')
    return im


# Symbole 16×16 für die Hauptreiter: . leer, o Umriss (s0), Buchstaben = Farbschlüssel
SYM_K = {'D': 'h2', 'H': 'h5', 'o': 's0', 'g': 'g', 'h': 'gh', 'd': 'gd', 'w': 'gw', 's': 's6', 'm': 's5', 'b': 's3', 'e': 'eis', 'r': 'rot', 'R': 'roth'}
SYM = {
  'kaufen': [  # Münzstapel
    '................', '.....oooooo.....', '....ohhhhhgo....', '....oddddddo....', '...ooooooooooo..',
    '..ohhhhhgggggo..', '..oddddddddddo..', '..oooooooooooo..', '.ohhhhhhggggggo.', '.oggwggggggdddo.',
    '.oddddddddddddo.', '.oooooooooooooo.', '.ohhhhggggggggo.', '.oddddddddddddo.', '..oooooooooooo..', '................'],
  'ruesten': [  # Hammer auf Amboss
    '.....oooooo.....', '....ohhhhhgo....', '....ogggggdo....', '....ooodoooo....', '......odo.......',
    '......odo.......', '......odo.......', '.ooooooooooooo..', 'osssssssssssmbo.', '.ommmmmmmmmmbo..',
    '..ooommmmmmbo...', '....ommmmbo.....', '...ommmmmmbo....', '..osssssssmmbo..', '..oooooooooooo..', '................'],
  'aufstellen': [  # Wimpel an Stange
    '..oo............', '..oho...........', '..ohoooooooo....', '..ohoRrrrrrro...', '..ohoRrrrrro....',
    '..ohoRrrrro.....', '..ohoRrrrrro....', '..ohoRrrrrrro...', '..ohoooooooo....', '..ohdo..........',
    '..ohdo..........', '..ohdo..........', '..ohdo..........', '.oohdoo.........', '.odddddo........', '.ooooooo........'],
  'schlacht': [  # gekreuzte Klingen
    'oo............oo', 'oso..........oso', '.oso........oso.', '..oso......oso..', '...oso....oso...',
    '....oso..oso....', '.....osoosoo....', '......osso......', '......osso......', '.....oosoosoo...',
    '...oodooo.oodoo.', '..ogdo......odgo', '.ogdo........odg', 'ooo..........ooo', '................', '................'],
}

# Rollen-Symbole der Einheiten (je feste Rolle aus RL, 18-roles.js; Gruppen aus RTYP nutzen dieselben, 40-rollen-symbole.js)
ROL = {
 'linie': [
  '................','.oooooooooooooo.','.ohhhhhhwgggggo.','.ohmmmmmsbbbbdo.','.ohmmmmmsbbbbdo.','.ohmmmmmsbbbbdo.',
  '.ogmmmmmsbbbbdo.','..ogmmmmsbbbdo..','..ogmmmmsbbbdo..','...ogmmmsbbdo...','...ogmmmsbbdo...','....ogmmsbdo....',
  '.....ogmsdo.....','......oddo......','.......oo.......','................'],
 'schwer': [
  '................','.oooooooooooooo.','.ohhhhhhhhhhhgo.','.ohmmmmmmmmmmdo.','.ohmmmmmmmmmmdo.','.ogggggoogggggo.',
  '.oddddohwoddddo.','.ogggggoogggggo.','.ohmmmmmmmmmmdo.','.ohmmmmmmmmmmdo.','.ohmmmmmmmmmmdo.','..ohmmmmmmmmdo..',
  '...ohmmmmmmdo...','....oggggggo....','.....oooooo.....','................'],
 'horde': [
  '................','.......oo.......','......owso......','..oo..osmo..oo..','.owso.osmo.owso.','.osmo.osmo.osmo.',
  '.osmooosmooosmo.','.oDHo.oDHo.oDHo.','.oDHo.oDHo.oDHo.','.oDHo.oDHo.oDHo.','.oDHo.oDHo.oDHo.','.oDHo.oDHo.oDHo.',
  '.oDHo.oDHo.oDHo.','.oDHo.oDHo.oDHo.','.oooo.oooo.oooo.','................'],
 'speere': [
  '....o......o....','...owo....owo...','...oso....oso...','..osmmo..osmmo..','..osmmo..osmmo..','...ogo....ogo...',
  '...oHo....oHo...','...oHo....oHo...','...oHo....oHo...','...oHo....oHo...','...oHo....oHo...','...oHo....oHo...',
  '...oHo....oHo...','...oHo....oHo...','...oDo....oDo...','...ooo....ooo...'],
 'karree': [
  '.......oo.......','......owso......','.......oo.......','.......oo.......','...oooooooooo...','...ohhhhhhhgo...',
  'oo.ogbbbbbbdo.oo','owsogbbbbbbdoswo','oo.ogbbbbbbdo.oo','...ogbbbbbbdo...','...ogddddddgo...','...oooooooooo...',
  '.......oo.......','.......oo.......','......owso......','.......oo.......'],
 'schuetzen': [
  '....ooo.........','....oHHo........','.....oHHo.......','.....omoHo......','......omoHo.....','..o...omoHo..o..',
  '.owooooomoHoooso','..osssssssssssmo','.owooooomoHoooso','..o...omoHo..o..','......omoHo.....','.....omoHo......',
  '.....oHHo.......','....oHHo........','....ooo.........','................'],
 'plaenkler': [
  '..........ooooo.','..........owsmo.','...........osmo.','..oo......osHoo.','.ohgo....oHHo...','.oddo...oHHo....',
  '..oo...oHHo.....','.......oHo......','......oHo.......','.....oHo........','....oHo...oo....','...oDo...ohgo...',
  '..oDo....oddo...','..oo......oo....','................','................'],
 'leicht': [
  '................','................','.......oooooo...','......ohhhhggo..','.....ohgoooogdo.','.oooooggo..ogdo.',
  '.......ogo..ogo.','.ooooo.ogo..ogo.','.......ogo..ogo.','.oooooogdo..odo.','.......ogo..ogo.','......owgo.owgo.',
  '......oddo.oddo.','......oooo.oooo.','................','................'],
 'reiter': [
  'oo..............','owo.............','oswo............','.osmo...........','..osmo..........','...osmoooooo....',
  '....osmhhhhggo..','.....oHgoooogdo.','.....oHoo..ogdo.','......oDo...ogo.','......ogo...ogo.','......odo...odo.',
  '.....owgo..owgo.','.....oddo..oddo.','.....oooo..oooo.','................'],
 'flieger': [
  '................','oo............oo','owoo........oowo','oswwoo....oowwso','.osswwo..owwsso.','.ommsswooowssmmo',
  '..ommssohossmmo.','..oommsodsmmoo..','...ommsoosmmo...','....oommoommoo..','......oooooo....','.......oddo.....',
  '........oo......','................','................','................'],
 'artillerie': [
  '................','................','..........ooo...','........oommso..','......oommmsmo..','....oommmmsmo...',
  '...ommmmmsmo....','..ommmmmsmoo....','..ommmmsmoHHo...','...oooooHHHHHo..','....oHHoHoDoHo..','...oHoDHooHHHo..',
  '...oHDoHo.oHo...','....oHHo...o....','.....oo.........','................'],
 'monster': [
  '................','..o....o....o...','..oRo..oRo..oRo.','..oRro.oRro.oRro','...oRro.oRro.oRo','...oRro.oRro.oRo',
  '....oRo..oRo.oRo','....oRo..oRo.oRo','....oRo..oRo.oRo','...oRro.oRro.oRo','...oRro.oRro.oRo','..oRro.oRro.oRro',
  '..oRo..oRo..oRo.','..oo...oo...oo..','................','................'],
 'magier': [
  '...........oo...','..........ohgo..','.......ooohwhooo','.......ohwwwwgho','........oowhgoo.','.........ohgoo..',
  '........oHoo....','.......oHo......','......oHo.......','.....oHo........','....oHo.........','...oHo..........',
  '..oDo...........','..oo............','................','................'],
}


def symbol(name, tafel=SYM):
    rows = tafel[name]
    im = bild(16, 16)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in SYM_K:
                px(im, x, y, SYM_K[ch])
    return im


TEILE = {'tafel.png': tafel, 'karte.png': karte, 'knopf.png': lambda: knopf('stein'),
         'knopf-an.png': lambda: knopf('gold'), 'knopf-druck.png': lambda: knopf('druck'),
         'knopf-h.png': lambda: knopf('stein-h'), 'knopf-an-h.png': lambda: knopf('gold-h'),
         'knopf-rot.png': lambda: knopf('rot'), 'knopf-rot-h.png': lambda: knopf('rot-h'),
         'karte-gold.png': karte_gold, 'band.png': band, 'band-rot.png': lambda: band(True),
         'zier.png': zierleiste, 'kopfborte.png': kopfborte, 'platz.png': platz,
         'regal.png': regalrahmen, 'rueckwand.png': rueckwand, 'brett.png': brett, 'regalzeile.png': regalzeile, 'muenze.png': muenze, 'schliessen.png': schliessen}
TEILE.update({f'sym-{k}.png': (lambda k=k: symbol(k)) for k in SYM})
TEILE.update({f'rol-{k}.png': (lambda k=k: symbol(k, ROL)) for k in ROL})

if __name__ == '__main__':
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'src', 'css', 'ui-px')
    os.makedirs(ziel, exist_ok=True)
    for name, f in TEILE.items():
        f().save(os.path.join(ziel, name))
    print(len(TEILE), 'Bilder nach', os.path.normpath(ziel))
