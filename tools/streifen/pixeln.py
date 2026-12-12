"""Midjourney-Bildstreifen -> Pixelbilder für die Streifen beim Rüsten, im Draft und den Startbildschirm
(Florens, 12.12.: „hochwertigere Grafiken … die Bildstreifen“, Karte: „Midjourney je Ort und Volk“; Doc claude/bilder-schrift.md).

Quelle (nicht im Repo): /mnt/project-files/midjourney/bilder/streifen/<volk>-<ort>.png, Varianten <volk>-<ort>-2.png …,
  ort = platz | werk | magie | lager | markt; dazu start.png (Startbildschirm, 16:9).
Ziel: src/css/ui-streifen/<name>.png (eigene Farbtafel je Bild, 48 Farben plus Glut, keine Streuung) und die Liste
  src/inhalt/voelker/alle/streifen-bilder.js (ERZEUGT – nicht von Hand ändern).
Höhe in Bildpunkten = Streifenhöhe am PC / 2 (zwei Bildschirmpunkte je Pixel): Reiter 150 px -> 75, Draft 120 px -> 60.
Von den breiten Bildern (--ar 4:1) bleibt das untere Stück (UNTEN, Anteil der Höhe): dort steht das Wichtige, und der
  Streifen wird breiter, wiederholt sich also seltener.
Aufruf im Repo-Ordner: python3 -I tools/streifen/pixeln.py [Quellordner]"""
import random
import sys, os, re, json, colorsys
from PIL import Image

Q = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/midjourney/bilder/streifen/'
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AUS = os.path.join(ROOT, 'src/css/ui-streifen')
LISTE = os.path.join(ROOT, 'src/inhalt/voelker/alle/streifen-bilder.js')
HOEHE = {'platz': 75, 'werk': 75, 'magie': 75, 'lager': 75, 'markt': 60}
UNTEN = 0.7
START = (320, 180)
# Midjourney --tile kachelt auch senkrecht: der Boden liegt oft mitten im Bild. Dann wird gerollt, bis er unten liegt:
# die Naht (Zeile mit dem größten Sprung zur nächsten, zwischen 18 und 87 % der Höhe) wird die oberste Zeile.
# Wo die Suche danebenliegt, steht der Anteil hier fest (Zeile y = OBEN*h wird die oberste; None = nicht rollen).
OBEN = {'ba-platz': 224 / 544, 'ba-magie': 47 / 544, 'ba-markt-2': 218 / 544, 'ba-lager-6': 240 / 544,
        'he-platz': 236 / 544, 'he-markt': 210 / 544, 'he-markt-2': 262 / 544, 'or-markt': 188 / 544}
# Wind nur draußen: drinnen würden Vorhänge und Wände wackeln
WIND_ORTE = ('platz', 'lager', 'markt')
FEUER_MAX = 10
N = 48
NAME = re.compile(r'^(?:([a-z]{2})-(platz|werk|magie|lager|markt)|start)(?:-(\d+))?\.(png|jpe?g|webp)$')

def glut(c):
    """heller, satter Ton zwischen Rot und Gelb: Flamme, Fackel, Glut"""
    h, sa, v = colorsys.rgb_to_hsv(*[x / 255 for x in c])
    return sa > 0.8 and v > 0.55 and 0.02 < h < 0.16  # Stoff und Holz liegen bei Sättigung 0,6–0,66

def feuer(im):
    """Fackeln und Feuer im verkleinerten Bild (vor der Farbtafel, sonst gehen die kleinen Flammen in den Mischfarben
    unter): Glut-Bildpunkte, zu Stellen in 6er-Zellen zusammengefasst -> [[x, y], …]. Das Spiel lässt dort flackern
    und glühen (42-streifen-bild.js)."""
    w, h = im.size
    d = im.load()
    zellen = {}
    for y in range(h):
        for x in range(w):
            if glut(d[x, y]):
                zellen.setdefault((x // 6, y // 6), []).append((x, y))
    # die hellsten Stellen zuerst, höchstens FEUER_MAX, mit Abstand – sonst glüht in warmen Innenräumen alles
    kand = sorted(zellen.values(), key=lambda pts: -len(pts))
    st = []
    for pts in kand:
        x, y = round(sum(p[0] for p in pts) / len(pts)), min(p[1] for p in pts)
        if all(abs(x - a) + abs(y - b) > 14 for a, b in st):
            st.append([x, y])
        if len(st) >= FEUER_MAX:
            break
    return sorted(st)

def start_lichter(im):
    """Startbild (Abend): Fackeln und Fenster = warme helle Punkte in dunkler Umgebung (der Abendhimmel ist ringsum hell
    und fällt so heraus); Sterne = feste Zufallsorte im oberen Himmel, wo das Bild dunkel und ruhig ist (keine Wolke,
    kein Mond). -> (feuer, sterne), je [[x, y], …]"""
    w, h = im.size
    g = im.convert('L').load()
    d = im.load()
    def umg(x, y, r):
        v = [g[x + a, y + b] for a in range(-r, r + 1) for b in range(-r, r + 1) if 0 <= x + a < w and 0 <= y + b < h]
        return sum(v) / len(v), max(v) - min(v)
    kand = []
    for y in range(round(h * 0.4), h):
        for x in range(w):
            hh, sa, v = colorsys.rgb_to_hsv(*[c / 255 for c in d[x, y]])
            if sa > 0.4 and v > 0.55 and 0.02 < hh < 0.18:
                m, _ = umg(x, y, 3)
                if m < 75:
                    kand.append((v, x, y))
    kand.sort(reverse=True)
    fs = []
    for _, x, y in kand:
        if all(abs(x - a) + abs(y - b) > 5 for a, b in fs):
            fs.append([x, y])
        if len(fs) >= FEUER_MAX:
            break
    rnd = random.Random(7)
    st = []
    for _ in range(4000):
        x, y = rnd.randrange(2, w - 2), rnd.randrange(1, round(h * 0.55))
        m, sp = umg(x, y, 2)
        if m < 70 and sp < 14 and all(abs(x - a) + abs(y - b) > 6 for a, b in st):
            st.append([x, y])
        if len(st) >= 70:
            break
    return sorted(fs), sorted(st)

def naht(im):
    """Zeile, an der das senkrecht gekachelte Bild aneinanderstößt (Boden über Himmel): größter mittlerer Sprung"""
    w, h = im.size
    g = im.convert('L').resize((min(w, 512), h))
    d = g.load()
    W = g.size[0]
    best, by = -1, None
    for y in range(int(h * 0.18), int(h * 0.87)):
        s = sum(abs(d[x, y] - d[x, y + 1]) for x in range(W)) / W
        if s > best:
            best, by = s, y + 1
    return by

def baum(c):
    """Laub und Nadeln: Grün (auch hell) oder dunkles Blaugrün der Tannen; Fels und Himmel nicht"""
    h, sa, v = colorsys.rgb_to_hsv(*[x / 255 for x in c])
    return (0.2 < h < 0.45 and sa > 0.2 and v < 0.8) or (0.45 <= h < 0.62 and sa > 0.2 and v < 0.3)

def wind(px):
    """Ebene „Wind“: nur die Baum-Bildpunkte im oberen Teil (bis 80 % der Höhe, darunter Boden und Hütten) – das Spiel
    lässt sie in Böen um einen Bildpunkt schwingen. None, wenn kaum Bäume im Bild sind."""
    w, h = px.size
    d = px.load()
    m = Image.new('RGBA', (w, h))
    md = m.load()
    n = 0
    for y in range(int(h * 0.8)):
        for x in range(w):
            if baum(d[x, y]):
                md[x, y] = d[x, y] + (255,)
                n += 1
    return m if n > w * h * 0.05 else None

def pixeln(im, w, h):
    """verkleinern, eigene Farbtafel; Glut-Bildpunkte behalten ihre Farbe (auf 16er-Stufen), sonst schluckt die
    Farbtafel die kleinen Flammen. Ergebnis: (Pixelbild, verkleinertes Bild vor der Farbtafel)"""
    klein = im.resize((w, h), Image.BOX)
    px = klein.quantize(colors=N, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    a, b = klein.load(), px.load()
    for y in range(h):
        for x in range(w):
            if glut(a[x, y]):
                b[x, y] = tuple(min(255, (c // 16) * 16 + 8) for c in a[x, y])
    return px, klein

os.makedirs(AUS, exist_ok=True)
liste = {}
for f in sorted(os.listdir(Q)) if os.path.isdir(Q) else []:
    m = NAME.match(f)
    if not m:
        print('übersprungen (Name passt nicht):', f)
        continue
    volk, ort, nr = m.group(1), m.group(2), m.group(3)
    schluessel = f'{volk}-{ort}' if volk else 'start'
    name = schluessel + (f'-{nr}' if nr else '')
    im = Image.open(os.path.join(Q, f)).convert('RGB')
    w, h = im.size
    if volk:
        y = naht(im) if name not in OBEN else (None if OBEN[name] is None else round(h * OBEN[name]))
    else:
        y = None
    if y:
        r = Image.new('RGB', (w, h))
        r.paste(im.crop((0, y, w, h)), (0, 0))
        r.paste(im.crop((0, 0, w, y)), (0, h - y))
        im = r
    if volk:
        im = im.crop((0, round(h * (1 - UNTEN)), w, h))
        H = HOEHE[ort]
        W = round(im.width * H / im.height)
    else:
        W, H = START
        # mittig auf 16:9 zuschneiden
        z = min(w / 16, h / 9)
        bw, bh = round(16 * z), round(9 * z)
        im = im.crop(((w - bw) // 2, (h - bh) // 2, (w - bw) // 2 + bw, (h - bh) // 2 + bh))
    px, klein = pixeln(im, W, H)
    px.save(os.path.join(AUS, name + '.png'), optimize=True)
    fs, sterne = (feuer(klein), []) if volk else start_lichter(klein)
    wd = wind(px) if volk and ort in WIND_ORTE else None
    if wd:
        wd.save(os.path.join(AUS, name + '-wind.png'), optimize=True)
    liste.setdefault(schluessel, []).append([name, W, H, fs, 1 if wd else 0] + ([sterne] if sterne else []))
    print(name, W, 'x', H, len(fs), 'Feuerstellen', 'Wind' if wd else '', f'{len(sterne)} Sterne' if sterne else '')

with open(LISTE, 'w') as o:
    o.write('/* ERZEUGT von tools/streifen/pixeln.py – nicht von Hand ändern. Midjourney-Bilder der Bildstreifen:\n'
            '   Schlüssel <volk>-<ort> oder start -> Varianten [Datei unter css/ui-streifen/, Breite, Höhe, Feuerstellen [[x, y] …], Wind 0/1 (<Datei>-wind.png), beim Startbild noch Sterne [[x, y] …]]. */\n')
    o.write('const STREIFEN_BILDER = ' + json.dumps(liste, ensure_ascii=False) + ';\n')
print(len(liste), 'Schlüssel ->', LISTE)
