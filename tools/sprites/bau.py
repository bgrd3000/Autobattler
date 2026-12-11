"""Pixel-Sprites · Bau: erzeugt die Sprite-Blätter eines Volkes.

  python3 tools/sprites/bau.py he [--aus DIR] [--nur hPI,hAK] [--uebersicht BILD.png]

Je Einheit ein Blatt: Zeilen = 8 Blickrichtungen (0 Norden/vom Betrachter weg, im Uhrzeigersinn je 45°),
Spalten = 9 Bilder (0 Stehen, 1/2 Gehen, 3 Ausholen, 4 Schlagen, 5 Schießen, 6 Gefallen, 7 Nachschwung/Nachladen,
8 Deckung/Anlegen); je Seite (Spieler, Gegner)
ein Blatt <kürzel>-<seite>.png. Alle Zellen einer Einheit gleich groß (gemeinsamer Ausschnitt), Fußpunkt in
<volk>.json (Zelle b×h, Fußpunkt fx, fy). Dazu je Einheit die Maske <kürzel>-m.png (bild.MASKE: Waffe, Metall,
Körper), aus der atlas.py die Maskenseiten für den Zauberschein packt.
"""
import argparse
import importlib
import json
import math
import os
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import farben  # noqa: E402
from bild import zeichne  # noqa: E402
from figur import figur, BEZUG  # noqa: E402
import raster  # noqa: E402
from raster import dreh_z, bewege  # noqa: E402

RICHTUNGEN = 8
SKALA_GRUND = raster.SKALA
BILDER = 9  # 0 Stehen, 1/2 Gehen, 3 Ausholen, 4 Schlagen, 5 Schießen, 6 Gefallen, 7 Nachschwung/Nachladen, 8 Deckung/Anlegen
LEIN = (300, 300, 150, 170)  # Malfläche B, H und Fußpunkt ax, ay
# Gefallene liegen quer zum Bild (in Blickrichtung verkürzt wären sie kaum zu erkennen); je Richtung etwas anders gedreht
GEFALLEN_DREH = (0, 20, -20, 160, 180, 200, -160, 10)


def _volk(kuerzel):
    """Beschreibungsdatei eines Volkes; Helden-Gruppe 'held-<volk>' liest dieselbe Datei (Farben, HELDEN)."""
    return importlib.import_module('voelker.' + kuerzel.removeprefix('held-'))


def _liste(gruppe):
    """Beschreibungen der Gruppe: EINHEITEN eines Volkes oder, für 'held-<volk>', seine HELDEN (Charaktere, CHR)."""
    V = _volk(gruppe)
    return V.HELDEN if gruppe.startswith('held-') else V.EINHEITEN


# Waffen, mit denen ein Held die Schussbilder zeigt (Spiel: F.fk, 48-gfx-held.js)
FERN = {'buechse', 'bogen', 'armbrust', 'blasrohr', 'wurfspeer', 'stab'}


def male_einheit(args):
    """Alle Bilder einer Einheit → (kürzel, [Blatt Seite 0, Blatt Seite 1], Zelle, Fußpunkt)."""
    volk, k = args
    V = _volk(volk)
    spec = _liste(volk)[k]
    raster.setze_skala(spec.get('skala', SKALA_GRUND))
    P = [farben.palette({**V.FARBEN, **spec.get('farben', {})}, s) for s in (0, 1)]
    B, H, ax, ay = LEIN
    roh = {}
    for b in range(BILDER):
        F0, sch = figur(spec, b)
        for r in range(RICHTUNGEN):
            dreh = math.radians(GEFALLEN_DREH[r]) if b == 6 else -r * math.pi / 4
            F = bewege(F0, dreh_z(dreh))
            roh[r, b] = zeichne(F, P, B, H, ax, ay, sch, mit_maske=True)  # [Seite 0, Seite 1, Maske]
    # gemeinsamer Ausschnitt aller Bilder
    box = None
    for bilder in roh.values():
        bb = bilder[0].getbbox()
        if bb:
            box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
    x0, y0, x1, y1 = box
    zb, zh = x1 - x0, y1 - y0
    blaetter = []
    for s in (0, 1):
        bl = Image.new('RGBA', (zb * BILDER, zh * RICHTUNGEN))
        for (r, b), bilder in roh.items():
            bl.paste(bilder[s].crop(box), (b * zb, r * zh))
        blaetter.append(bl)
    # Maske (bild.MASKE; gleich für beide Seiten): Waffe, Metall, Körper – für den Zauberschein im Spiel
    mk = Image.new('L', (zb * BILDER, zh * RICHTUNGEN))
    for (r, b), bilder in roh.items():
        mk.paste(bilder[2].crop(box), (b * zb, r * zh))
    blaetter.append(mk)
    return k, blaetter, (zb, zh), (ax - x0, ay - y0)


def baue(volk, aus, nur=None, prozesse=None):
    E = _liste(volk)
    liste = [k for k in E if not nur or k in nur]
    os.makedirs(aus, exist_ok=True)
    meta = {}
    with Pool(prozesse or os.cpu_count()) as pool:
        for k, blaetter, (zb, zh), (fx, fy) in pool.imap_unordered(male_einheit, [(volk, k) for k in liste]):
            for s, bl in enumerate(blaetter[:2]):
                bl.save(os.path.join(aus, f'{k}-{s}.png'), optimize=True)
            blaetter[2].save(os.path.join(aus, f'{k}-m.png'), optimize=True)
            sp = E[k]
            meta[k] = {'b': zb, 'h': zh, 'fx': fx, 'fy': fy, 'bezug': sp.get('bezug', BEZUG[sp['art']]), 'px': sp.get('skala', SKALA_GRUND), 'n': sp['n']}
            if sp.get('waffe') in FERN:
                meta[k]['fk'] = 1
            print(f'{k:4} {zb}×{zh}', flush=True)
    meta = {k: meta[k] for k in liste}
    with open(os.path.join(aus, f'{volk}.json'), 'w', encoding='utf-8') as f:
        json.dump({'richtungen': RICHTUNGEN, 'bilder': BILDER, 'px': SKALA_GRUND, 'einheiten': meta}, f, ensure_ascii=False, indent=1)
    return meta


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('volk')
    a.add_argument('--aus', default=None)
    a.add_argument('--nur', default='')
    a.add_argument('--uebersicht', default='')
    a.add_argument('--atlas', action='store_true', help='danach Atlas und Spielmodul schreiben (atlas.py)')
    o = a.parse_args()
    aus = o.aus or os.path.join(HIER, 'aus', o.volk)
    meta = baue(o.volk, aus, set(filter(None, o.nur.split(','))))
    if o.uebersicht:
        from uebersicht import uebersicht
        uebersicht(o.volk, aus, meta, o.uebersicht)
    if o.atlas:
        from atlas import atlas
        atlas(o.volk, aus)
