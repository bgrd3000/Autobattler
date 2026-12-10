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
         rot='#c8463e', roth='#ff9d8f', eis='#8fb8d8', eish='#cdd8e2', gut='#7fc48c')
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


def knopf(art):
    """Knöpfe 32×18, Rand 6: Stein (aus), Gold (an), Stein gedrückt"""
    w, h = 32, 18
    gold = art == 'gold'
    hell, mitte, dunkel, tief = ('gh', 'gd', 'gd2', 's0') if gold else ('s6', 's4', 's3', 's0')
    im = bild(w, h)
    rechteck(im, 1, 0, w - 2, h - 1, tief); rechteck(im, 0, 1, w - 1, h - 2, tief)
    rechteck(im, 1, 1, w - 2, h - 3, mitte)
    rechteck(im, 1, h - 3, w - 2, h - 2, dunkel)          # Sockel: zwei Reihen dunkel = Tiefe
    for x in range(2, w - 2):
        px(im, x, 1, hell)
    for y in range(2, h - 4):
        px(im, 1, y, hell if y < 6 else ('g' if gold else 's5'))
    for y in range(2, h - 3):
        px(im, w - 2, y, dunkel)
    if gold:  # Glanzlinie und kleine Funkel-Pixel
        for x in range(3, w - 3):
            px(im, x, 2, 'g')
        px(im, 3, 3, 'gw')
    if art == 'druck':
        im = im.transform(im.size, Image.AFFINE, (1, 0, 0, 0, 1, -1))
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


# Symbole 16×16 für die Hauptreiter: . leer, o Umriss (s0), Buchstaben = Farbschlüssel
SYM_K = {'o': 's0', 'g': 'g', 'h': 'gh', 'd': 'gd', 'w': 'gw', 's': 's6', 'm': 's5', 'b': 's3', 'e': 'eis', 'r': 'rot', 'R': 'roth'}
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


def symbol(name):
    rows = SYM[name]
    im = bild(16, 16)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in SYM_K:
                px(im, x, y, SYM_K[ch])
    return im


TEILE = {'tafel.png': tafel, 'karte.png': karte, 'knopf.png': lambda: knopf('stein'),
         'knopf-an.png': lambda: knopf('gold'), 'knopf-druck.png': lambda: knopf('druck'),
         'zier.png': zierleiste, 'kopfborte.png': kopfborte, 'platz.png': platz}
TEILE.update({f'sym-{k}.png': (lambda k=k: symbol(k)) for k in SYM})

if __name__ == '__main__':
    ziel = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'src', 'css', 'ui-px')
    os.makedirs(ziel, exist_ok=True)
    for name, f in TEILE.items():
        f().save(os.path.join(ziel, name))
    print(len(TEILE), 'Bilder nach', os.path.normpath(ziel))
