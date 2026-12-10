"""Pixel-Sprites · Wesen ohne festen Körper: Geister, Wirbel, Wolken (Elementarwesen der Alchemie, Hain-Geister).

Jede Funktion f(bild, spec) → Formen; Blick nach +y. Feste Gestalten (Golems, Feuerelementar, Riesen) baut
koerper.mensch mit einer Gestalt aus gestalt.py; hier nur, was keine Beine hat.
"""
import math
import numpy as np
from raster import ell, kugel, kapsel, dreh_z
from koerper import mensch


def geist(bild, spec):
    """Oberkörper eines Kriegers (mit Waffe oder Klauen), darunter ein Schleier, der zum Boden hin ausweht."""
    s = spec.get('stoff_geist', 'geist')
    hoehe = spec.get('hoehe', 4.0)
    F = mensch(dict(spec, waffe=spec.get('waffe', 'klauen')), bild, sitz=(0, 0, 11.2 + hoehe), ohne_beine=True)
    w = {1: 0.8, 2: -0.8}.get(bild, 0.0)
    oben = np.array([0, 0, 11.0 + hoehe])
    F += [kapsel(oben, oben + np.array([w * 0.5, -1.4, -4.5]), 2.6, s, 1.9),
          kapsel(oben + np.array([w * 0.5, -1.4, -4.5]), np.array([w * 1.6, -4.8, 2.2]), 1.9, s, 0.9),
          kapsel(np.array([w * 1.6, -4.8, 2.2]), np.array([w * 2.4, -7.6, 1.0]), 0.9, s, 0.2)]
    if spec.get('fetzen'):
        F += [kapsel(oben + np.array([k * 2.0, 0.2, -1.0]), oben + np.array([k * 3.2 + w, -2.4, -5.0]), 0.8, s, 0.2) for k in (-1, 1)]
    if spec.get('funken'):
        F += [kugel((math.cos(a) * 3.4, math.sin(a) * 3.4, 14.0 + hoehe + math.sin(a * 3) * 2), 0.5, spec['funken'])
              for a in np.linspace(0, 2 * math.pi, 5, endpoint=False) + bild * 0.4]
    return F


def wirbel(bild, spec):
    """Wirbelsäule aus Ringen, unten schmal, oben breit; dreht sich von Bild zu Bild. spec: stoff, kern, hoehe."""
    s = spec.get('stoff', 'wolke')
    H = spec.get('hoehe', 22.0)
    F = []
    n = 8
    for i in range(n):
        t = i / (n - 1)
        r = 1.2 + t * spec.get('breite', 6.0)
        a = bild * 0.7 + i * 0.9
        c = np.array([math.cos(a) * t * 1.2, math.sin(a) * t * 1.2, 1.0 + t * H])
        F.append(ell(c, (r, r * 0.8, 1.6 + t * 1.2), s, dreh_z(a)))
        F.append(kugel(c + np.array([math.cos(a) * r, math.sin(a) * r, 0.4]), 0.6 + t * 0.6, spec.get('kern', s)))
    if spec.get('kern'):
        F.append(kapsel((0, 0, 1.0), (0, 0, H * 0.8), 0.9, spec['kern'], 2.0))
    return F


def wolke(bild, spec):
    """Gewitterwolke: Ballen aus Kugeln, darunter Regen; beim Angriff fährt ein Blitz zu Boden."""
    s = spec.get('stoff', 'wolke')
    F = []
    for x, y, z, r in ((0, 0, 16.0, 4.2), (-4.2, -1.0, 15.0, 3.2), (4.0, 0.8, 15.2, 3.4), (-1.6, 3.0, 15.6, 3.0),
                       (1.8, -3.2, 15.8, 3.2), (0.8, 0.6, 19.0, 3.0)):
        F.append(kugel((x + 0.4 * math.sin(bild + x), y, z + 0.3 * math.cos(bild + y)), r, s))
    F += [ell((0, 0, 12.6), (6.2, 4.8, 1.4), 'dunkel')]
    if bild in (3, 4, 5, 7):
        p = [np.array([0.0, 0.5, 12.0]), np.array([1.4, 1.2, 8.6]), np.array([-0.8, 1.8, 5.4]), np.array([0.8, 2.6, 1.0])]
        F += [kapsel(a, b, 0.45, 'blitz', 0.35) for a, b in zip(p[:-1], p[1:])]
    else:
        F += [kapsel((x, y, 11.0), (x + 0.3, y + 0.6, 7.0), 0.18, 'wasser', 0.12) for x, y in ((-3, -1), (-1, 2), (1.5, -2), (3, 1))]
    return F


WESEN = {'geist': geist, 'wirbel': wirbel, 'wolke': wolke}
