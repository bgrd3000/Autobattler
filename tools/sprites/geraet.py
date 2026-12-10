"""Pixel-Sprites · Geräte und Geschütze. Blick (Schussrichtung) nach +y.

Jede Funktion bekommt bild und gibt Formen zurück; die Bedienung ist eine Menschengestalt aus koerper.mensch.
"""
import numpy as np
from raster import kasten, kapsel, kugel, zyl, dreh_x
from koerper import mensch


def bolzenorgel(bild, bedienung):
    F = [kasten((0, 0, 4.6), (3.4, 4.2, 0.9), 'holz', rund=0.2),
         kapsel((0, -4.0, 4.4), (0, -9.0, 2.2), 0.45, 'holz'),
         zyl((-3.9, 0.2, 3.0), 2.9, 0.45, 'holz', (1, 0, 0)), zyl((3.9, 0.2, 3.0), 2.9, 0.45, 'holz', (1, 0, 0)),
         kugel((-4.4, 0.2, 3.0), 0.7, 'metall'), kugel((4.4, 0.2, 3.0), 0.7, 'metall')]
    # Gestell und fünf Bolzenrinnen, schräg nach vorn oben
    R = dreh_x(0.32)
    F.append(kasten((0, 1.0, 7.4), (3.6, 3.8, 0.5), 'holz', R, 0.15))
    for i in range(5):
        x = -2.8 + i * 1.4
        F.append(kapsel((x, -1.8, 7.0), (x, 4.4, 9.3), 0.42, 'metall' if i % 2 else 'holz'))
        spitze = np.array([x, 5.0, 9.6])
        if bild == 5:  # Salve: die Bolzen sind los, an den Rinnen blitzt es
            F.append(kugel(spitze + np.array([0, 0.6, 0.2]), 0.7, 'blitz'))
        else:
            F.append(kapsel((x, 3.6, 9.0), spitze, 0.3, 'metall', 0.05))
    F.append(kasten((0, -2.6, 8.4), (3.7, 0.4, 0.9), 'gold', R, 0.1))
    # Bedienung hinter dem Gerät, kurbelt beim Laden (Bild 3/4)
    m = mensch(bedienung, {3: 0, 4: 0, 5: 0}.get(bild, bild))
    t = np.array([2.2, -7.5, 0])
    F += [f.bewegt(np.eye(3), t) for f in m]
    return F
