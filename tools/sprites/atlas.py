"""Pixel-Sprites · Atlas fürs Spiel: packt die Blätter eines Volkes (bau.py) in wenige Bildseiten und schreibt die Lage
jedes Bildes als Spielmodul.

  python3 tools/sprites/atlas.py he [--ein tools/sprites/aus/he]
  → src/css/ui-sprites/<volk>-<n>.png    (liefert server.js zur Laufzeit aus, wie css/ui/items.png)
  → src/css/ui-sprites/<volk>-m<n>.png   Maskenseiten in gleicher Lage (Waffe, Metall, Körper; Zauberschein)
  → src/inhalt/voelker/<volk>/<volk>-sprites.js   (regPixelSprites, 48-gfx-pixel.js; ne/we: neutrale/, wesen/)

Jedes Bild wird auf seinen Inhalt beschnitten (leere Ränder kosten keinen Platz); im Spiel stellt PixiJS es über
orig/trim wieder in die gemeinsame Zelle der Einheit, damit der Fußpunkt für alle Bilder gleich bleibt.
ERZEUGT – die Ausgaben nie von Hand ändern.
"""
import argparse
import json
import os
import re
import sys

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HIER))
SEITE_B = 2048  # Breite einer Bildseite (WebGL-sicher auch auf alten Handys)


def _bilder(ein, meta):
    """(Einheit, Seite, Richtung, Bild, beschnittenes Bild, Versatz x, y, beschnittene Maske oder None)"""
    R, N = meta['richtungen'], meta['bilder']
    for k, m in meta['einheiten'].items():
        mp = os.path.join(ein, f'{k}-m.png')
        mk = Image.open(mp) if os.path.exists(mp) else None
        for s in (0, 1):
            bl = Image.open(os.path.join(ein, f'{k}-{s}.png'))
            for r in range(R):
                for b in range(N):
                    zelle = (b * m['b'], r * m['h'], (b + 1) * m['b'], (r + 1) * m['h'])
                    z = bl.crop(zelle)
                    bb = z.getbbox() or (0, 0, 1, 1)
                    yield k, s, r, b, z.crop(bb), bb[0], bb[1], mk.crop(zelle).crop(bb) if mk else None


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
        img.save(pfad, 'PNG', optimize=True)
        return
    p = Image.fromarray(idx.reshape(a.shape[:2]).astype(np.uint8), 'P')
    p.putpalette(farben[:, :3].astype(np.uint8).flatten().tolist())
    p.save(pfad, 'PNG', optimize=True, transparency=bytes(farben[:, 3].astype(np.uint8).tolist()))


# Gruppen ohne Volksordner: Neutrale und Elementarwesen; Helden 'held-<volk>' zum Volk, Wanderer (wa) nach helden/
ORDNER = {'ne': ('neutrale',), 'we': ('wesen',), 'held-wa': ('helden',)}


def _ordner(gruppe):
    if gruppe in ORDNER:
        return ORDNER[gruppe]
    return ('voelker', gruppe.removeprefix('held-'))


# Farben der Maskenseiten (bild.MASKE 0–3): leer durchsichtig, Körper blau, Metall grün, Waffe rot (48-gfx-zauber.js)
MASKE_RGBA = np.array([[0, 0, 0, 0], [0, 0, 255, 255], [0, 255, 0, 255], [255, 0, 0, 255]], np.uint8)


def _alt_gleich(pfad, img):
    """Liegt dort schon eine Bildseite mit genau diesen Pixeln? Dann bleibt die Datei (kein unnötiger Unterschied im Repo)."""
    if not os.path.exists(pfad):
        return False
    try:
        alt = Image.open(pfad).convert('RGBA')
    except OSError:
        return False
    if alt.size != img.size:
        return False
    a, b = np.asarray(alt), np.asarray(img)
    # durchsichtige Pixel zählen als gleich, egal welche Farbe sie tragen
    return bool(np.array_equal(a[..., 3], b[..., 3]) and np.array_equal(a[a[..., 3] > 0], b[b[..., 3] > 0]))


def atlas(volk, ein):
    meta = json.load(open(os.path.join(ein, f'{volk}.json'), encoding='utf-8'))
    teile = list(_bilder(ein, meta))
    seiten, lage = packe(teile)
    aus_bild = os.path.join(REPO, 'src', 'css', 'ui-sprites')
    os.makedirs(aus_bild, exist_ok=True)
    mit_maske = all(t[7] is not None for t in teile)
    dateien, masken, bleibt = [], [], set()
    for n, liste in enumerate(seiten):
        hoehe = max(lage[i][2] + teile[i][4].height for i in liste)
        img = Image.new('RGBA', (SEITE_B, hoehe))
        for i in liste:
            img.paste(teile[i][4], lage[i][1:])
        name = f'{volk}-{n}.png'
        if _alt_gleich(os.path.join(aus_bild, name), img):
            bleibt.add(name)
        else:
            _speichere(img, os.path.join(aus_bild, name + '.neu'))
        dateien.append(f'css/ui-sprites/{name}')
        if mit_maske:  # Maskenseite: gleiche Lage wie die Bildseite
            mk = np.zeros((hoehe, SEITE_B), np.uint8)
            for i in liste:
                x, y = lage[i][1:]
                q = np.asarray(teile[i][7])
                mk[y:y + q.shape[0], x:x + q.shape[1]] = q
            mname = f'{volk}-m{n}.png'
            _speichere(Image.fromarray(MASKE_RGBA[np.clip(mk, 0, 3)], 'RGBA'), os.path.join(aus_bild, mname + '.neu'))
            masken.append(f'css/ui-sprites/{mname}')
    for alt in os.listdir(aus_bild):
        if alt.startswith(volk + '-') and alt.endswith('.png') and alt not in bleibt:
            os.remove(os.path.join(aus_bild, alt))
    for neu in os.listdir(aus_bild):
        if neu.startswith(volk + '-') and neu.endswith('.png.neu'):
            os.replace(os.path.join(aus_bild, neu), os.path.join(aus_bild, neu[:-4]))
    # Bilder je Einheit und Seite: [Richtung][Bild] = [Seite, x, y, b, h, Versatz x, Versatz y]
    E = {}
    for i, (k, s, r, b, im, ox, oy, _) in enumerate(teile):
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
                '   f[Seite][Richtung][Bild] = [Bildseite, x, y, Breite, Höhe, Versatz x, Versatz y] (48-gfx-pixel.js);\n'
                '   masken: Maskenseiten in gleicher Lage (Waffe rot, Metall grün, Körper blau) für den Zauberschein (48-gfx-zauber.js). */\n')
        mz = f'masken: {json.dumps(masken)}, ' if masken else ''
        f.write(f'{anmeldung}({json.dumps(volk)}, {{ px: {meta["px"]}, seiten: {json.dumps(dateien)}, {mz}einheiten: {{\n')
        for k, e in E.items():
            f.write(f'  {k}: {json.dumps(e, separators=(",", ":"))},\n')
        f.write('} });\n')
    flaeche = sum(t[4].width * t[4].height for t in teile)
    print(f'{volk}: {len(teile)} Bilder, {len(dateien)} Seite(n), {flaeche / 1e6:.2f} Mio. Pixel belegt')
    return dateien, js


def nur_masken(volk, ein):
    """Maskenseiten zu einem schon gebauten Atlas, ohne Bildseiten und Lage anzufassen (Werkzeug-Stand kann leicht
    abweichen: ein paar Pixel Unterschied würden sonst alle Bildseiten neu schreiben). Liest die Lage aus
    <volk>-sprites.js, nimmt die Masken aus dem neuen Bau (bau.py, <kürzel>-m.png) und richtet sie am Fußpunkt aus."""
    js = os.path.join(REPO, 'src', 'inhalt', *_ordner(volk), f'{volk}-sprites.js')
    text = open(js, encoding='utf-8').read()
    meta = json.load(open(os.path.join(ein, f'{volk}.json'), encoding='utf-8'))
    kopf = re.search(r'seiten: (\[[^\]]*\])', text)
    dateien = json.loads(kopf.group(1))
    aus_bild = os.path.join(REPO, 'src', 'css', 'ui-sprites')
    groesse = [Image.open(os.path.join(REPO, 'src', d)).size for d in dateien]
    mk = [np.zeros((h, b), np.uint8) for b, h in groesse]
    for zeile in text.splitlines():
        z = re.match(r'\s+(\w+): (\{.*\}),$', zeile)
        if not z:
            continue
        k, e = z.group(1), json.loads(z.group(2))
        if k not in meta['einheiten']:
            raise SystemExit(f'{volk}: {k} fehlt im neuen Bau')
        m = meta['einheiten'][k]
        blatt = np.asarray(Image.open(os.path.join(ein, f'{k}-m.png')))
        B, H, fx, fy = e['zelle'][:4]
        dx, dy = m['fx'] - fx, m['fy'] - fy  # alte Zelle → neue Zelle
        for seite in e['f']:
            for r, reihe in enumerate(seite):
                for b, (p, x, y, w, h, ox, oy) in enumerate(reihe):
                    zelle = blatt[r * m['h']:(r + 1) * m['h'], b * m['b']:(b + 1) * m['b']]
                    for j in range(h):
                        sy = oy + j + dy
                        if not 0 <= sy < m['h']:
                            continue
                        x0, x1 = max(0, ox + dx), min(m['b'], ox + dx + w)
                        if x0 >= x1:
                            continue
                        mk[p][y + j, x + (x0 - ox - dx):x + (x1 - ox - dx)] = zelle[sy, x0:x1]
    masken = []
    for n, q in enumerate(mk):
        name = f'{volk}-m{n}.png'
        _speichere(Image.fromarray(MASKE_RGBA[np.clip(q, 0, 3)], 'RGBA'), os.path.join(aus_bild, name))
        masken.append(f'css/ui-sprites/{name}')
    text = re.sub(r'masken: \[[^\]]*\], ', '', text)
    text = text.replace(kopf.group(0), kopf.group(0) + f', masken: {json.dumps(masken)}', 1)
    if 'masken: Maskenseiten' not in text:
        text = text.replace(' (48-gfx-pixel.js). */', ' (48-gfx-pixel.js);\n   masken: Maskenseiten in gleicher Lage '
                            '(Waffe rot, Metall grün, Körper blau) für den Zauberschein (48-gfx-zauber.js). */', 1)
    open(js, 'w', encoding='utf-8').write(text)
    print(f'{volk}: {len(masken)} Maskenseite(n)')
    return masken


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('volk')
    a.add_argument('--ein', default=None)
    a.add_argument('--masken', action='store_true', help='nur Maskenseiten zum bestehenden Atlas (nur_masken)')
    o = a.parse_args()
    ein = o.ein or os.path.join(HIER, 'aus', o.volk)
    sys.exit(0 if (nur_masken if o.masken else atlas)(o.volk, ein) else 1)
