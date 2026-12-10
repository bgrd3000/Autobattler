"""Pixel-Sprites · Figur: setzt aus einer Beschreibung (voelker/<kürzel>.py) die Formen eines Bildes zusammen.

figur(spec, bild) → (Formen, Schatten (rx, ry)). Arten:
  fuss     Menschengestalt (koerper.mensch)
  reiter   Pferd + Reiter (spec['ross']: decke, rossstirn, stoff)
  flieger  geflügeltes Ross, Adler oder Phönix, mit oder ohne Reiter; schwebt über seinem Schatten
  geraet   Geschütz mit Bedienung (geraet.py)
Bild 6 (gefallen): die Figur liegt – Fußvolk auf dem Rücken, Tiere auf der Seite.
Neue Art: Funktion hier und Eintrag in ARTEN.
"""
import math
import numpy as np
from raster import dreh_x, dreh_y, dreh_z, bewege
from koerper import mensch
import reittiere
import geraet

SCHWEBE = 7.0  # Flughöhe über dem Schatten
# Bezug zum Spiel: so viele Einheiten der Figur entsprechen der Modellgröße sz (48-gfx-units.js; dort ist sz etwa die
# Breite eines Mannes bzw. die halbe Länge eines Pferdes). Größer = Figur im Spiel kleiner.
BEZUG = {'fuss': 6.5, 'reiter': 10.0, 'flieger': 17.0, 'geraet': 18.0}
# Geschütze: im Spiel ist sz dort fast dreimal so groß wie beim Fußvolk (Abstand 3,6 statt 1,4), mit 18 hat die
# Bedienung Menschengröße (Florens 10.12.: „bolzenorgeln sind viel zu groß“).


def _fuss(spec, bild):
    return mensch(spec, bild), (3.6, 2.8)


def _reittier(spec, bild):
    t = spec.get('tier', 'pferd')
    o = spec.get('ross', {})
    if t == 'pferd':
        return reittiere.pferd(bild, o.get('decke'), o.get('rossstirn'), o.get('stoff', 'pferd'), o.get('schwingen'))
    if t == 'adler':
        return reittiere.adler(bild, reiter='waffe' in spec)
    if t == 'phoenix':
        return reittiere.adler(bild, 'phoenix', 'phoenixkopf', 'feuer', reiter='waffe' in spec, schweif_feuer=True)
    raise ValueError(t)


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
    return getattr(geraet, spec['geraet'])(bild, spec['bedienung']), (9.0, 9.0)


ARTEN = {'fuss': _fuss, 'reiter': _reiter, 'flieger': _flieger, 'geraet': _geraet}


def figur(spec, bild):
    F, sch = ARTEN[spec['art']](spec, bild)
    if bild == 6:
        if spec['art'] == 'fuss':  # auf dem Rücken, quer (Kopf nach links)
            F = bewege(bewege(F, dreh_x(math.pi / 2), (0, 11.0, 1.9)), dreh_z(-math.pi / 2))
        elif spec['art'] in ('reiter', 'flieger'):
            F = bewege(bewege(F, dreh_y(math.pi / 2), (2.0, 0, 3.4)), dreh_z(-math.pi / 2))
        else:
            F = bewege(F, dreh_y(0.25), (0, 0, 0.6))
    return F, sch
