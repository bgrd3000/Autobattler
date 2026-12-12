"""Pixel-Sprites · Figur: setzt aus einer Beschreibung (voelker/<kürzel>.py) die Formen eines Bildes zusammen.

figur(spec, bild) → (Formen, Schatten (rx, ry)). Arten:
  fuss     Menschengestalt (koerper.mensch)
  reiter   Pferd + Reiter (spec['ross']: decke, rossstirn, stoff)
  flieger  geflügeltes Ross, Adler oder Phönix, mit oder ohne Reiter; schwebt über seinem Schatten
  geraet   Geschütz mit Bedienung (geraet.GERAETE)
  tier     Tier allein (tiere.py, reittiere.py: spec['tier'])
  riese    große Gestalt auf zwei Beinen (koerper.mensch mit Riesen-Gestalt: Minotaurus, Troll, Golem, Baumschrat)
  kentaur  Pferdeleib mit Oberkörper (tiere.kentaur)
  wesen    Geist, Wirbel, Wolke (wesen.WESEN: spec['wesen'])
Felder für alle: bezug (Figur-Einheiten je Modellgröße im Spiel, sonst BEZUG der Art), schwebe (Höhe über dem
Schatten), stoffe (Stoffe umbenennen, z. B. {'haut': 'stein'} für Golems), schatten (rx, ry).
Bild 6 (gefallen): die Figur liegt – Fußvolk auf dem Rücken, Tiere auf der Seite.
Neue Art: Funktion hier und Eintrag in ARTEN.
"""
import math
import numpy as np
from raster import skaliere, dreh_x, dreh_y, dreh_z, bewege
from koerper import mensch
import reittiere
import geraet
import tiere
import wesen

SCHWEBE = 7.0  # Flughöhe über dem Schatten
# Bezug zum Spiel: so viele Einheiten der Figur entsprechen der Modellgröße sz (48-gfx-units.js; dort ist sz etwa die
# Breite eines Mannes bzw. die halbe Länge eines Pferdes). Größer = Figur im Spiel kleiner.
BEZUG = {'fuss': 6.5, 'reiter': 10.0, 'flieger': 17.0, 'geraet': 18.0, 'tier': 9.0, 'riese': 17.5, 'kentaur': 10.0, 'schwebend': 10.0,
         'wesen': 9.0}
# Geschütze: im Spiel ist sz dort fast dreimal so groß wie beim Fußvolk (Abstand 3,6 statt 1,4), mit 18 hat die
# Bedienung Menschengröße (Florens 10.12.: „bolzenorgeln sind viel zu groß“).


def _fuss(spec, bild):
    return mensch(spec, bild), (3.6, 2.8)


def _reittier(spec, bild):
    t = spec.get('tier', 'pferd')
    o = spec.get('ross', {})
    if t == 'pferd':
        return reittiere.pferd(bild, o.get('decke'), o.get('rossstirn'), o.get('stoff', 'pferd'), o.get('schwingen'), o.get('horn', False), o.get('sattel', True))
    if t == 'adler':
        return reittiere.adler(bild, reiter='waffe' in spec)
    if t == 'phoenix':
        return reittiere.adler(bild, 'phoenix', 'phoenixkopf', 'feuer', reiter='waffe' in spec, schweif_feuer=True)
    if t == 'vogel':  # Adlergestalt in anderen Farben (Sturmvogel)
        v = spec.get('vogel', {})
        return reittiere.adler(bild, v.get('stoff', 'adler'), v.get('kopf', 'adlerkopf'), v.get('spitze', 'adler'), reiter='waffe' in spec)
    return tiere.tier(t, bild, spec, reiter='waffe' in spec)


def _reiter(spec, bild):
    F, sitz = _reittier(spec, bild)
    if sitz is not None and 'waffe' in spec:
        F += mensch(spec, bild, sitz)
    return F, (4.0, 8.0)


def _flieger(spec, bild):
    F, sch = _reiter(spec, bild)
    if bild != 6:
        F = bewege(F, t=(0, 0, SCHWEBE))
    return F, (5.0, 7.5)


def _geraet(spec, bild):
    return geraet.GERAETE[spec['geraet']](bild, spec), (9.0, 9.0)


def _tier(spec, bild):
    F, _ = _reittier(spec, bild)
    return F, (3.0, 5.0)


def _riese(spec, bild):
    from gestalt import gestalt
    g = gestalt(spec)['gross']
    return mensch(spec, bild), (3.6 * g, 2.8 * g)


def _kentaur(spec, bild):
    return tiere.kentaur(bild, spec)[0], (4.0, 8.0)


def _wesen(spec, bild):
    return wesen.WESEN[spec['wesen']](bild, spec), (4.0, 3.2)


def _schwebend(spec, bild):  # Gestalt mit Flügeln am Rücken (Harpyien): Fußvolk, das fliegt
    return bewege(mensch(spec, bild), t=(0, 0, spec.get('schwebe', SCHWEBE))), (3.6, 2.8)


ARTEN = {'schwebend': _schwebend, 'fuss': _fuss, 'reiter': _reiter, 'flieger': _flieger, 'geraet': _geraet, 'tier': _tier, 'riese': _riese,
         'kentaur': _kentaur, 'wesen': _wesen}


def figur(spec, bild):
    art = spec['art']
    F, sch = ARTEN[art](spec, bild)
    if spec.get('skal'):  # ganze Figur größer (Wesen der Magie, 12.12.: „etwas imposanter“)
        k = spec['skal']
        F, sch = skaliere(F, k), (sch[0] * k, sch[1] * k)
    sch = spec.get('schatten', sch)
    if art in ('tier', 'wesen') and spec.get('schwebe') and bild != 6:
        F = bewege(F, t=(0, 0, spec['schwebe']))
    if bild == 6:
        if art in ('fuss', 'riese'):  # auf dem Rücken, quer (Kopf nach links)
            from gestalt import gestalt
            g = gestalt(spec)['gross'] if art == 'riese' else 1.0
            F = bewege(bewege(F, dreh_x(math.pi / 2), (0, 11.0 * g, 1.9 * g)), dreh_z(-math.pi / 2))
        elif art in ('reiter', 'flieger', 'tier', 'kentaur'):
            if art == 'tier' and spec.get('liegt') == 'flach':  # Schlangen, Schwärme, Kröten: flach am Boden
                F = bewege(F, dreh_y(0.35), (0, 0, -0.5))
            else:
                F = bewege(bewege(F, dreh_y(math.pi / 2), (2.0, 0, 3.4)), dreh_z(-math.pi / 2))
        elif art == 'wesen':  # sinkt zusammen
            F = bewege(F, dreh_y(1.2), (0, 0, 1.0))
        else:
            F = bewege(F, dreh_y(0.25), (0, 0, 0.6))
    if spec.get('stoffe'):
        um = spec['stoffe']
        for f in F:
            f.stoff = um.get(f.stoff, f.stoff)
    return F, sch
