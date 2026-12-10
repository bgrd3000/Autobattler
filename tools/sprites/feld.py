"""Pixel-Sprites · Feldprobe: Regimenter in Feldgröße, wie sie in der Schlacht stehen (zum Ansehen, nicht fürs Spiel).

Abstände wie im Spiel (11-units.js, SPC: Fußvolk 1,4 × 1,2 Feldeinheiten je Mann, Reiter 1,9 × 3,4). Ein Mann ist im
Spiel etwa 1 Feldeinheit breit; unsere Figur ist an den Schultern ≈ 7 Einheiten der Figur breit → 1 Feldeinheit ≈ 7 × SKALA Pixel.
Gezeichnet wird von hinten nach vorn (größeres y zuletzt), damit vordere Glieder die hinteren überdecken.
"""
import json
from PIL import Image

from raster import SKALA

FELD = 7.0 * SKALA  # Pixel je Feldeinheit bei nativer Spritegröße
GRAS = (86, 104, 62, 255)


def _zelle(ordner, meta, k, seite, richtung, bild=0):
    m = meta[k]
    bl = Image.open(f'{ordner}/{k}-{seite}.png')
    return bl.crop((bild * m['b'], richtung * m['h'], (bild + 1) * m['b'], (richtung + 1) * m['h'])), m['fx'], m['fy']


def feldprobe(ordner, ziel, mass=2):
    meta = json.load(open(f'{ordner}/he.json', encoding='utf-8'))['einheiten']
    B, H = 760, 430
    img = Image.new('RGBA', (B, H), GRAS)
    figuren = []  # (y, x, Bild)

    def block(k, seite, richtung, x0, y0, f, rk, sx, sy, bilder=(0,)):
        for r in range(rk):
            for i in range(f):
                b = bilder[(i + r) % len(bilder)]
                z, fx, fy = _zelle(ordner, meta, k, seite, richtung, b)
                x = x0 + i * sx * FELD + (r % 2) * 1.5
                y = y0 + r * sy * FELD
                figuren.append((y, x, z, fx, fy))

    # Gegner oben (Blick nach Süden), eigenes Heer unten (Blick nach Norden)
    block('hPI', 1, 4, 40, 70, 9, 3, 1.45, 1.3)
    block('hHG', 1, 4, 300, 70, 8, 3, 1.45, 1.3, (3, 4))
    block('hAK', 1, 4, 540, 60, 8, 2, 1.4, 1.2, (5, 0))
    block('hGK', 0, 0, 40, 330, 7, 4, 1.45, 1.3, (4,))  # Piken gefällt
    block('hLA', 0, 1, 250, 270, 5, 2, 1.9, 3.4, (1, 2))
    block('hSS', 0, 0, 470, 250, 4, 2, 3.0, 3.0, (1, 2))
    block('hMA', 0, 0, 640, 300, 3, 2, 1.4, 1.2)
    for y, x, z, fx, fy in sorted(figuren, key=lambda t: t[0]):
        img.alpha_composite(z, (int(round(x - fx)), int(round(y - fy))))
    img = img.convert('RGB')
    gross = img.resize((B * mass, H * mass), Image.NEAREST)
    gross.save(ziel, optimize=True)
    return ziel
