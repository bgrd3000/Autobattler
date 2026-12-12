"""Midjourney-Armeebilder -> 480x270, 48 eigene Farben (Florens' Wahl aus der Vorschau, 12.12.).
Ausschnitt je Volk (Anteile des Bildes, 16:9): x0, y0, Breite.
Aufruf im Repo-Ordner: python3 -I tools/armeebild/pixeln.py src/css/ui-armee
Quellbilder (nicht im Repo): /mnt/project-files/midjourney/bilder/ – Pfad in Q."""
import sys
from PIL import Image
Q = '/mnt/project-files/midjourney/bilder/'
BILD = {
  'ba': ('armee-1-barbaren.png', 0, 0, 1),
  'or': ('armee-2-orks.png', 0, 0, 1),
  'gr': ('armee-3-hain.png', 0, 0, 1),
  'de': ('armee-4-dunkelelfen.png', 0, 0, 1),
  'mb': ('armee-5b-moorbrut-glocke.png', 0, 0, 1),
  'he': ('armee-6-hochelfen.jpg', 0, 0.36, 0.64),   # Fußvolk mit Musketen vorn, Reiter weniger (NOTIZEN.md)
  'zw': ('armee-7-zwerge.png', 0, 0, 1),
  'sr': ('armee-8-sonnenreich.png', 0, 0, 1),
}
W, H, N = 480, 270, 48
aus = sys.argv[1]
for k, (f, x0, y0, b) in BILD.items():
    im = Image.open(Q + f).convert('RGB')
    w, h = im.size
    box = (round(x0 * w), round(y0 * h), round((x0 + b) * w), min(h, round(y0 * h + b * w * 9 / 16)))
    assert box[3] - box[1] > 0.98 * b * w * 9 / 16, k
    im = im.crop(box).resize((W, H), Image.BOX)
    px = im.quantize(colors=N, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    px.save(f'{aus}/{k}.png', optimize=True)
    print(k, box)
