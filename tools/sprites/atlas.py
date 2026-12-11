"""Pixel-Sprites · Atlas fürs Spiel: packt die Blätter eines Volkes (bau.py) in wenige Bildseiten und schreibt die Lage
jedes Bildes als Spielmodul.

  python3 tools/sprites/atlas.py he [--ein tools/sprites/aus/he]
  → src/css/ui-sprites/<volk>-<n>.png    (liefert server.js zur Laufzeit aus, wie css/ui/items.png)
  → src/inhalt/voelker/<volk>/<volk>-sprites.js   (regPixelSprites, 48-gfx-pixel.js; ne/we: neutrale/, wesen/)

Jedes Bild wird auf seinen Inhalt beschnitten (leere Ränder kosten keinen Platz); im Spiel stellt PixiJS es über
orig/trim wieder in die gemeinsame Zelle der Einheit, damit der Fußpunkt für alle Bilder gleich bleibt.
ERZEUGT – die Ausgaben nie von Hand ändern.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HIER))
SEITE_B = 2048  # Breite einer Bildseite (WebGL-sicher auch auf alten Handys)


def _bilder(ein, meta):
    """(Einheit, Seite, Richtung, Bild, beschnittenes Bild, Versatz x, y)"""
    R, N = meta['richtungen'], meta['bilder']
    for k, m in meta['einheiten'].items():
        for s in (0, 1):
            bl = Image.open(os.path.join(ein, f'{k}-{s}.png'))
            for r in range(R):
                for b in range(N):
                    z = bl.crop((b * m['b'], r * m['h'], (b + 1) * m['b'], (r + 1) * m['h']))
                    bb = z.getbbox() or (0, 0, 1, 1)
                    yield k, s, r, b, z.crop(bb), bb[0], bb[1]


def packe(teile):
    """Regalpacken: nach Höhe sortiert in Reihen; neue Seite, wenn eine voll ist. → Liste von Seiten, Lage je Teil."""
    ordnung = sorted(range(len(teile)), key=lambda i: (-teile[i][4].height, -teile[i][4].width))
    seiten, lage = [[]], {}
    x = y = reihe_h = 0
    for i in ordnung:
        im = teile[i][4]
        w, h = im.width + 1, im.height + 1  # 1 Pixel Abstand gegen Ausbluten
        if x + w > SEITE_B:
            x, y, reihe_h = 0, y + reihe_h, 0
        if y + h > SEITE_B:
            seiten.append([])
            x = y = reihe_h = 0
        lage[i] = (len(seiten) - 1, x, y)
        seiten[-1].append(i)
        x += w
        reihe_h = max(reihe_h, h)
    return seiten, lage


def _speichere(img, pfad):
    """Als Palettenbild (verlustfrei, bis 256 Farben samt Deckkraft – Pixelgrafik hat meist gut 100): etwa halb so groß
    wie RGBA, wichtig für die Ladezeit am Handy. Mehr Farben: RGBA."""
    a = np.asarray(img)
    farben, idx = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    if len(farben) > 256:
        img.save(pfad, optimize=True)
        return
    p = Image.fromarray(idx.reshape(a.shape[:2]).astype(np.uint8), 'P')
    p.putpalette(farben[:, :3].astype(np.uint8).flatten().tolist())
    p.save(pfad, optimize=True, transparency=bytes(farben[:, 3].astype(np.uint8).tolist()))


# Gruppen ohne Volksordner: Neutrale und Elementarwesen; Helden 'held-<volk>' zum Volk, Wanderer (wa) nach helden/
ORDNER = {'ne': ('neutrale',), 'we': ('wesen',), 'held-wa': ('helden',)}


def _ordner(gruppe):
    if gruppe in ORDNER:
        return ORDNER[gruppe]
    return ('voelker', gruppe.removeprefix('held-'))


def atlas(volk, ein):
    meta = json.load(open(os.path.join(ein, f'{volk}.json'), encoding='utf-8'))
    teile = list(_bilder(ein, meta))
    seiten, lage = packe(teile)
    aus_bild = os.path.join(REPO, 'src', 'css', 'ui-sprites')
    os.makedirs(aus_bild, exist_ok=True)
    for alt in os.listdir(aus_bild):
        if alt.startswith(volk + '-') and alt.endswith('.png'):
            os.remove(os.path.join(aus_bild, alt))
    dateien = []
    for n, liste in enumerate(seiten):
        hoehe = max(lage[i][2] + teile[i][4].height for i in liste)
        img = Image.new('RGBA', (SEITE_B, hoehe))
        for i in liste:
            img.paste(teile[i][4], lage[i][1:])
        name = f'{volk}-{n}.png'
        _speichere(img, os.path.join(aus_bild, name))
        dateien.append(f'css/ui-sprites/{name}')
    # Bilder je Einheit und Seite: [Richtung][Bild] = [Seite, x, y, b, h, Versatz x, Versatz y]
    E = {}
    for i, (k, s, r, b, im, ox, oy) in enumerate(teile):
        e = E.setdefault(k, {'zelle': None, 'f': [[[None] * meta['bilder'] for _ in range(meta['richtungen'])] for _ in (0, 1)]})
        m = meta['einheiten'][k]
        e['zelle'] = [m['b'], m['h'], m['fx'], m['fy'], m['bezug'], m.get('px', meta['px'])]
        if m.get('fk'):
            e['fk'] = 1
        p, x, y = lage[i]
        e['f'][s][r][b] = [p, x, y, im.width, im.height, ox, oy]
    js = os.path.join(REPO, 'src', 'inhalt', *_ordner(volk), f'{volk}-sprites.js')
    os.makedirs(os.path.dirname(js), exist_ok=True)
    anmeldung = 'regPixelHelden' if volk.startswith('held-') else 'regPixelSprites'
    with open(js, 'w', encoding='utf-8') as f:
        f.write(f'/* Autobattler · {volk}: Pixel-Sprites (ERZEUGT von tools/sprites/atlas.py – nicht von Hand ändern).\n'
                '   zelle = [Breite, Höhe, Fußpunkt x, Fußpunkt y, Bezug (Einheiten der Figur je Modellgröße sz), Pixel je Einheit];\n'
                '   f[Seite][Richtung][Bild] = [Bildseite, x, y, Breite, Höhe, Versatz x, Versatz y] (48-gfx-pixel.js). */\n')
        f.write(f'{anmeldung}({json.dumps(volk)}, {{ px: {meta["px"]}, seiten: {json.dumps(dateien)}, einheiten: {{\n')
        for k, e in E.items():
            f.write(f'  {k}: {json.dumps(e, separators=(",", ":"))},\n')
        f.write('} });\n')
    flaeche = sum(t[4].width * t[4].height for t in teile)
    print(f'{volk}: {len(teile)} Bilder, {len(dateien)} Seite(n), {flaeche / 1e6:.2f} Mio. Pixel belegt')
    return dateien, js


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('volk')
    a.add_argument('--ein', default=None)
    o = a.parse_args()
    sys.exit(0 if atlas(o.volk, o.ein or os.path.join(HIER, 'aus', o.volk)) else 1)
