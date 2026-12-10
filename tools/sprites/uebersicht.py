"""Pixel-Sprites · Übersichtsbild eines Volkes (zum Ansehen und Abstimmen, nicht fürs Spiel).

Je Einheit eine Zeile: Name · 8 Blickrichtungen im Stehen (Spieler) · Gehen, Ausholen, Schlagen, Schießen, Gefallen
(Blick nach Südost) · Gegnerfarben (Süd, Südost). Vergrößert mit harten Kanten (Pixel bleiben Pixel).
"""
from PIL import Image, ImageDraw, ImageFont

GRUND = (74, 86, 62, 255)
TEXT = (236, 228, 208)
RAND = (40, 44, 50, 255)
REIHE_RICHTUNG = (4, 5, 6, 7, 0, 1, 2, 3)  # S, SW, W, NW, N, NO, O, SO
SO = 3
BILDFOLGE = (1, 2, 8, 3, 4, 7, 5, 6)  # Gehen, Gehen, Deckung, Ausholen, Schlag, Nachschwung, Schuss, Gefallen
TITEL = {'he': 'Hochelfen'}


def _schrift(g):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(p, g)
        except OSError:
            pass
    return ImageFont.load_default()


def uebersicht(volk, ordner, meta, ziel, mass=3):
    zellen = []
    for k, m in meta.items():
        b, h = m['b'], m['h']
        bl = [Image.open(f'{ordner}/{k}-{s}.png') for s in (0, 1)]
        teile = [bl[0].crop((0, r * h, b, (r + 1) * h)) for r in REIHE_RICHTUNG]
        teile += [bl[0].crop((f * b, SO * h, (f + 1) * b, (SO + 1) * h)) for f in BILDFOLGE]
        teile += [bl[1].crop((0, r * h, b, (r + 1) * h)) for r in (4, SO)]
        zellen.append((k, m['n'], teile, b, h))
    name_b, luecke, gruppe = 220, 4, 28
    def lage(i, b):  # x je Teil: Gruppen Richtungen | Bilder | Gegner
        return name_b + i * (b * mass + luecke) + (gruppe if i >= 8 else 0) + (gruppe if i >= 8 + len(BILDFOLGE) else 0)
    breite = max(lage(10 + len(BILDFOLGE), z[3]) for z in zellen) + 20
    hoehen = [z[4] * mass + 12 for z in zellen]
    kopf = 76
    img = Image.new('RGBA', (breite, kopf + sum(hoehen)), RAND)
    d = ImageDraw.Draw(img)
    f1, f2 = _schrift(24), _schrift(16)
    d.text((16, 12), f'{TITEL.get(volk, volk)} · Pixel-Sprites (Entwurf)', font=f1, fill=TEXT)
    d.text((16, 46), 'Stehen in 8 Richtungen (S, SW, W, NW, N, NO, O, SO)  ·  Gehen, Gehen, Deckung, Ausholen, Schlag, Nachschwung, Schuss, Gefallen  ·  Gegner', font=f2, fill=(200, 190, 160))
    y = kopf
    for (k, n, teile, b, h), hz in zip(zellen, hoehen):
        d.rectangle((0, y, breite, y + hz - 4), fill=GRUND)
        d.text((14, y + hz // 2 - 20), n, font=f2, fill=TEXT)
        d.text((14, y + hz // 2 + 2), k, font=f2, fill=(200, 190, 160))
        for i, t in enumerate(teile):
            img.alpha_composite(t.resize((b * mass, h * mass), Image.NEAREST), (lage(i, b), y + 4))
        y += hz
    img.convert('RGB').save(ziel, optimize=True)
    return ziel
