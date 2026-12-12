"""Midjourney-Bildstreifen -> Pixelbilder für die Streifen beim Rüsten, im Draft und den Startbildschirm
(Florens, 12.12.: „hochwertigere Grafiken … die Bildstreifen“, Karte: „Midjourney je Ort und Volk“; Doc claude/bilder-schrift.md).

Quelle (nicht im Repo): /mnt/project-files/midjourney/bilder/streifen/<volk>-<ort>.png, Varianten <volk>-<ort>-2.png …,
  ort = platz | werk | magie | lager | markt; dazu start.png (Startbildschirm, 16:9).
Ziel: src/css/ui-streifen/<name>.png (eigene Farbtafel je Bild, 48 Farben, keine Streuung) und die Liste
  src/inhalt/voelker/alle/streifen-bilder.js (ERZEUGT – nicht von Hand ändern).
Höhe in Bildpunkten = Streifenhöhe am PC / 2 (zwei Bildschirmpunkte je Pixel): Reiter 150 px -> 75, Draft 120 px -> 60.
Von den breiten Bildern (--ar 4:1) bleibt das untere Stück (UNTEN, Anteil der Höhe): dort steht das Wichtige, und der
  Streifen wird breiter, wiederholt sich also seltener.
Aufruf im Repo-Ordner: python3 -I tools/streifen/pixeln.py [Quellordner]"""
import sys, os, re, json
from PIL import Image

Q = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/midjourney/bilder/streifen/'
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AUS = os.path.join(ROOT, 'src/css/ui-streifen')
LISTE = os.path.join(ROOT, 'src/inhalt/voelker/alle/streifen-bilder.js')
HOEHE = {'platz': 75, 'werk': 75, 'magie': 75, 'lager': 75, 'markt': 60}
UNTEN = 0.7
START = (320, 180)
# Midjourney --tile kachelt auch senkrecht: liegt der Boden nicht unten, Bild hier um einen Anteil der Höhe nach oben
# rollen (Zeile y = OBEN*h wird die oberste). Gemessen an der Naht zwischen Boden und Himmel.
OBEN = {'ba-platz': 224 / 544}
N = 48
NAME = re.compile(r'^(?:([a-z]{2})-(platz|werk|magie|lager|markt)|start)(?:-(\d+))?\.(png|jpe?g|webp)$')

def pixeln(im, w, h):
    return im.resize((w, h), Image.BOX).quantize(colors=N, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)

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
    if name in OBEN or schluessel in OBEN:
        y = round(h * OBEN.get(name, OBEN.get(schluessel)))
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
    pixeln(im, W, H).save(os.path.join(AUS, name + '.png'), optimize=True)
    liste.setdefault(schluessel, []).append([name, W, H])
    print(name, W, 'x', H)

with open(LISTE, 'w') as o:
    o.write('/* ERZEUGT von tools/streifen/pixeln.py – nicht von Hand ändern. Midjourney-Bilder der Bildstreifen:\n'
            '   Schlüssel <volk>-<ort> oder start -> Varianten [Datei unter css/ui-streifen/, Breite, Höhe]. */\n')
    o.write('const STREIFEN_BILDER = ' + json.dumps(liste, ensure_ascii=False) + ';\n')
print(len(liste), 'Schlüssel ->', LISTE)
