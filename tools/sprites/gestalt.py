"""Pixel-Sprites · Gestalt: Körperbau und Kopfform der Völker (für koerper.mensch).

GESTALT[name] → Maße:
  bein   Beinlänge gegenüber dem Elfen (Zwerg 0,62) – der Oberkörper rückt entsprechend tiefer
  gross  ganze Figur größer/kleiner (Ork 1,14, Riese 2+)
  breit  Schultern und Rumpf breiter (> 1: zusätzlicher Brustkorb)
  buckel Kopf nach vorn und unten (Ratten, Orks, Trolle)
  kopf   Kopfform (KOEPFE), ohren: True (spitz) | False | 'ork' | 'gross'
  schwanz None | 'echse' | 'ratte'
Neue Gestalt: Eintrag in GESTALT, bei eigener Kopfform eine Funktion in KOEPFE.
Kopf: Mitte (0, 0,15, 21,9), Blick nach +y; Helme (helme.py) sitzen darüber.
"""
import numpy as np
from raster import ell, kugel, kapsel, kasten, dreh_x

GESTALT = {
    'elf': dict(bein=1.0, gross=1.0, breit=1.0, buckel=0.0, kopf='mensch', ohren=True),
    'mensch': dict(bein=1.0, gross=1.02, breit=1.08, buckel=0.0, kopf='mensch', ohren=False),
    'zwerg': dict(bein=0.6, gross=0.98, breit=1.3, buckel=0.0, kopf='mensch', ohren=False, bart='lang', nase=True),
    'ork': dict(bein=0.95, gross=1.14, breit=1.25, buckel=0.7, kopf='ork', ohren='ork'),
    'echse': dict(bein=0.9, gross=1.1, breit=1.15, buckel=0.4, kopf='echse', ohren=False, schwanz='echse'),
    'skink': dict(bein=0.9, gross=0.86, breit=0.95, buckel=0.3, kopf='echse', ohren=False, schwanz='echse'),
    'ratte': dict(bein=0.82, gross=0.92, breit=1.0, buckel=1.4, kopf='ratte', ohren=False, schwanz='ratte'),
    'holz': dict(bein=1.0, gross=1.04, breit=0.95, buckel=0.3, kopf='holz', ohren=False),
    'stier': dict(bein=1.0, gross=1.55, breit=1.45, buckel=0.6, kopf='stier', ohren=False),
    'troll': dict(bein=0.95, gross=1.7, breit=1.5, buckel=1.6, kopf='troll', ohren='gross'),
    'riese': dict(bein=1.0, gross=2.3, breit=1.45, buckel=0.5, kopf='mensch', ohren=False, bart='kurz', nase=True),
    'baum': dict(bein=0.9, gross=1.9, breit=1.5, buckel=0.4, kopf='baum', ohren=False),
    'golem': dict(bein=0.85, gross=1.9, breit=1.7, buckel=0.6, kopf='golem', ohren=False),
    'flamme': dict(bein=1.0, gross=1.5, breit=1.1, buckel=0.0, kopf='flamme', ohren=False),
    'zwergling': dict(bein=0.7, gross=0.75, breit=1.1, buckel=0.3, kopf='golem', ohren=False),
}


def gestalt(spec):
    g = dict(GESTALT[spec.get('gestalt', 'elf')])
    g.update(spec.get('mass', {}))
    return g


def _mensch(spec, g):
    F = [ell((0, 0.15, 21.9), (1.85, 1.95, 2.25), 'haut'),
         kugel((-0.7, 1.88, 22.0), 0.36, spec.get('augen', 'auge')), kugel((0.7, 1.88, 22.0), 0.36, spec.get('augen', 'auge'))]
    if g.get('nase'):
        F.append(kapsel((0, 1.9, 21.9), (0, 2.45, 21.2), 0.42, 'haut', 0.5))
    return F


def _ork(spec, g):
    F = [ell((0, 0.3, 21.9), (2.15, 2.1, 2.2), 'haut'),
         ell((0, 1.25, 20.7), (1.85, 1.35, 1.05), 'haut'),  # schwerer Unterkiefer
         ell((0, 1.6, 22.7), (1.7, 0.6, 0.45), 'haut'),  # Brauenwulst
         kugel((-0.75, 2.0, 22.2), 0.36, 'rotauge'), kugel((0.75, 2.0, 22.2), 0.36, 'rotauge')]
    F += [kapsel((k * 0.85, 2.15, 20.3), (k * 1.05, 2.45, 21.6), 0.38, 'horn', 0.12) for k in (-1, 1)]  # Hauer
    return F


def _echse(spec, g):
    F = [ell((0, 0.4, 22.1), (1.65, 1.9, 1.75), 'haut'),
         ell((0, 2.2, 21.6), (1.3, 2.2, 1.15), 'haut'),  # Schnauze
         ell((0, 2.0, 20.9), (1.15, 1.9, 0.55), 'bauch'),  # Kehle und Unterkiefer
         kugel((-1.2, 1.3, 22.7), 0.4, spec.get('augen', 'auge')), kugel((1.2, 1.3, 22.7), 0.4, spec.get('augen', 'auge'))]
    if spec.get('kamm', True):  # Kamm über Kopf und Nacken
        F += [kasten((0, -0.6 + i * 0.9, 23.6 - i * 0.05), (0.22, 0.42, 0.75 - 0.15 * abs(i)), spec.get('kammfarbe', 'akzent'), dreh_x(0.3), 0.1)
              for i in (-1, 0, 1)]
    return F


def _ratte(spec, g):
    F = [ell((0, 0.6, 21.8), (1.6, 2.0, 1.75), 'haut'),
         kapsel((0, 1.8, 21.6), (0, 4.0, 20.9), 1.05, 'haut', 0.4),  # Schnauze
         kugel((0, 4.25, 20.9), 0.42, 'nase'),
         kugel((-0.85, 1.9, 22.5), 0.34, 'rotauge'), kugel((0.85, 1.9, 22.5), 0.34, 'rotauge'),
         kapsel((-0.3, 3.6, 20.5), (-0.25, 3.9, 20.0), 0.25, 'knochen'), kapsel((0.3, 3.6, 20.5), (0.25, 3.9, 20.0), 0.25, 'knochen')]
    F += [ell((k * 1.4, -0.2, 23.4), (0.85, 0.3, 0.95), 'nase', dreh_x(-0.2)) for k in (-1, 1)]  # runde Ohren
    return F


def _holz(spec, g):
    """Hain-Untote: langer Schädel aus Totholz, leuchtende Augen, Moos."""
    F = [ell((0, 0.3, 22.3), (1.55, 1.75, 2.55), 'haut'),
         ell((0, 1.3, 20.8), (1.2, 1.0, 1.0), 'haut'),
         kugel((-0.65, 1.65, 22.4), 0.42, 'glut'), kugel((0.65, 1.65, 22.4), 0.42, 'glut'),
         kasten((0, 1.95, 20.9), (0.7, 0.2, 0.25), 'dunkel', rund=0.1),
         ell((0.6, -0.5, 23.9), (1.0, 1.0, 0.5), 'moos')]
    return F


def _stier(spec, g):
    F = [ell((0, 0.8, 22.0), (1.9, 2.3, 2.0), 'haut'),
         ell((0, 2.7, 21.1), (1.35, 1.1, 1.05), 'nase'),
         kugel((-1.1, 2.0, 22.6), 0.38, 'rotauge'), kugel((1.1, 2.0, 22.6), 0.38, 'rotauge'),
         ell((0, -0.2, 23.6), (1.6, 1.2, 0.6), 'fell')]
    for k in (-1, 1):
        F += [kapsel((k * 1.5, 0.3, 23.2), (k * 3.6, 0.9, 24.0), 0.6, 'horn', 0.45),
              kapsel((k * 3.6, 0.9, 24.0), (k * 4.1, 2.0, 25.6), 0.45, 'horn', 0.1)]
    return F


def _troll(spec, g):
    F = [ell((0, 0.6, 21.8), (2.0, 2.0, 2.0), 'haut'),
         kapsel((0, 2.2, 22.2), (0, 3.6, 20.8), 0.65, 'haut', 0.45),  # lange Nase
         ell((0, 1.6, 20.4), (1.7, 1.2, 0.8), 'haut'),
         kugel((-0.7, 2.1, 22.6), 0.3, 'auge'), kugel((0.7, 2.1, 22.6), 0.3, 'auge'),
         ell((0, -0.2, 23.4), (1.4, 1.4, 0.6), 'haar')]
    F += [kapsel((k * 1.8, 0.2, 22.2), (k * 3.2, -0.4, 22.8), 0.45, 'haut', 0.15) for k in (-1, 1)]
    return F


def _baum(spec, g):
    """Baumschrat: Kopf aus Rinde mit Astkrone."""
    F = [ell((0, 0.3, 22.0), (1.9, 1.8, 2.4), 'haut'),
         kugel((-0.7, 1.75, 22.2), 0.4, 'glut'), kugel((0.7, 1.75, 22.2), 0.4, 'glut'),
         kasten((0, 1.9, 20.8), (0.8, 0.2, 0.3), 'dunkel', rund=0.1)]
    for k, h in ((-1, 0.6), (1, 0.9), (0, 1.2)):
        a = np.array([k * 1.0, -0.3, 23.8])
        b = a + np.array([k * 1.6, -0.6, 2.2 + h])
        F += [kapsel(a, b, 0.4, 'haut', 0.2), ell(b + np.array([0, 0, 0.6]), (1.3, 1.1, 0.9), 'blatt')]
    return F


def _golem(spec, g):
    return [kasten((0, 0.4, 21.6), (1.7, 1.6, 1.6), 'haut', rund=0.5),
            kugel((-0.65, 1.9, 21.9), 0.38, spec.get('augen', 'glut')), kugel((0.65, 1.9, 21.9), 0.38, spec.get('augen', 'glut'))]


def _flamme(spec, g):
    F = [ell((0, 0.2, 22.0), (1.7, 1.8, 2.1), 'haut'),
         kugel((-0.65, 1.7, 22.2), 0.36, 'auge'), kugel((0.65, 1.7, 22.2), 0.36, 'auge')]
    F += [kapsel((x, -0.3, 23.0), (x * 1.6, -1.2, 26.5 - abs(x)), 0.7, 'haut', 0.1) for x in (-0.9, 0, 0.9)]
    return F


KOEPFE = {'mensch': _mensch, 'ork': _ork, 'echse': _echse, 'ratte': _ratte, 'holz': _holz, 'stier': _stier,
          'troll': _troll, 'baum': _baum, 'golem': _golem, 'flamme': _flamme}

OFFEN = {'mensch', 'ork', 'troll'}  # Köpfe mit Haar


def bart(art):
    """Bart unter dem Kinn: kurz (Barbaren), lang bis zum Gürtel (Zwerge), mit Zöpfen."""
    F = [ell((0, 1.55, 20.4), (1.55, 0.95, 1.3), 'bart')]
    if art == 'kurz':
        F.append(kapsel((0, 1.9, 20.0), (0, 2.0, 18.6), 1.2, 'bart', 0.7))
    else:
        F.append(kapsel((0, 2.0, 20.0), (0, 2.6, 14.2), 1.55, 'bart', 0.75))
        if art == 'zopf':
            F += [kapsel((k * 1.0, 2.2, 17.0), (k * 1.1, 2.6, 13.0), 0.45, 'bart', 0.35) for k in (-1, 1)]
            F += [kugel((k * 1.1, 2.6, 13.0), 0.45, 'gold') for k in (-1, 1)]
    return F


def schwanz(art, bild):
    """Schwanz hinten am Becken; schwingt beim Gehen."""
    s = {1: 1.4, 2: -1.4}.get(bild, 0.0)
    if art == 'echse':
        return [kapsel((0, -1.6, 10.6), (s * 0.5, -5.2, 5.0), 1.7, 'haut', 1.0),
                kapsel((s * 0.5, -5.2, 5.0), (s * 1.6, -9.0, 1.2), 1.0, 'haut', 0.3)]
    if art == 'ratte':
        return [kapsel((0, -1.4, 10.4), (s * 0.4, -4.2, 4.0), 0.5, 'nase', 0.4),
                kapsel((s * 0.4, -4.2, 4.0), (2.0 + s, -8.0, 0.8), 0.4, 'nase', 0.2)]
    return []
