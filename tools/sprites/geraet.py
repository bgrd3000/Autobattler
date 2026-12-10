"""Pixel-Sprites · Geräte und Geschütze. Blick (Schussrichtung) nach +y.

Jede Funktion bekommt bild und gibt Formen zurück; die Bedienung ist eine Menschengestalt aus koerper.mensch.
"""
import numpy as np
from raster import kasten, kapsel, kugel, zyl, dreh_x, dreh_z, skaliere
from koerper import mensch


GROESSE = 1.35  # Gerät gegenüber der Bedienung (Florens 10.12.: „größeres detailreicheres modell“)


def _rad(c, r, F, stoff='holz'):
    """Großes Speichenrad (Achse x): Felge, Nabe, sechs Speichen."""
    c = np.asarray(c, float)
    F += [zyl(c, r, 0.55, stoff, (1, 0, 0)), zyl(c + np.array([0.05, 0, 0]), r - 0.9, 0.62, 'dunkel', (1, 0, 0)),
          kugel(c, 0.9, 'metall')]
    for a in range(6):
        w = a * np.pi / 3
        F.append(kapsel(c, c + np.array([0, np.cos(w), np.sin(w)]) * (r - 0.6), 0.3, stoff))
    F.append(zyl(c, r + 0.1, 0.35, 'metall', (1, 0, 0)))  # Eisenreif


def bolzenorgel(bild, bedienung):
    """Hochelfen-Bolzenorgel (Warhammer-artiges Repetiergeschütz): Lafette mit großen Speichenrädern, Bogen quer über
    der Front, sieben Bolzenrinnen, Magazin und Kurbel; zwei Mann Bedienung (Kurbel und Laden). Fein gezeichnet (skala)."""
    F = []
    for k in (-1, 1):
        _rad((k * 7.2, -1.0, 5.0), 5.0, F)
    F += [kapsel((-7.2, -1.0, 5.0), (7.2, -1.0, 5.0), 0.5, 'metall'),
          kasten((0, -1.0, 6.4), (5.6, 3.2, 0.9), 'holz', rund=0.25),  # Lafette
          kapsel((0, -3.8, 6.0), (0, -13.0, 0.8), 0.9, 'holz', 0.7),  # Lafettenschwanz
          kasten((0, -12.6, 0.8), (1.6, 0.8, 0.5), 'metall', rund=0.2)]
    R = dreh_x(0.22)  # Rinnenbett leicht nach oben gerichtet
    F.append(kasten((0, 0.4, 9.0), (5.0, 5.5, 0.55), 'holz', R, 0.2))
    for k in (-1, 1):  # Goldbeschlag an den Kanten des Betts
        F.append(kasten((k * 5.0, 0.4, 9.5), (0.25, 5.6, 0.3), 'gold', R, 0.1))
    for i in range(7):  # Rinnen und Bolzen
        x = -4.2 + i * 1.4
        F.append(kasten((x, 0.6, 10.1), (0.28, 5.0, 0.32), 'metall', R, 0.1))
        if bild == 5:
            F.append(kugel(np.array([x, 6.8, 12.0]) + np.array([0, 0.4 * (i % 2), 0]), 0.8, 'blitz'))
        else:
            ziel = R @ np.array([0, 4.6, 0]) + np.array([x, 0.6, 10.5])
            F += [kapsel(np.array([x, -3.0, 9.0]), ziel, 0.26, 'holz'), kapsel(ziel, ziel + R @ np.array([0, 1.4, 0]), 0.36, 'metall', 0.04)]
    # Bogen quer über der Front, gespannt (Sehne hinten) oder abgeschossen (Sehne vorn)
    sehne_y = 2.6 if bild == 5 else -2.0
    for k in (-1, 1):
        F += [kapsel((0, 5.2, 11.0), (k * 4.5, 4.6, 11.6), 0.55, 'holz', 0.45),
              kapsel((k * 4.5, 4.6, 11.6), (k * 8.0, 2.8, 12.2), 0.45, 'holz', 0.3),
              kapsel((k * 8.0, 2.8, 12.2), (0, sehne_y, 11.2), 0.14, 'weiss')]
    F.append(kugel((0, 5.3, 11.0), 0.9, 'gold'))
    # Magazin oben, Kurbel rechts, Wimpel
    F += [kasten((0, -1.4, 12.6), (3.6, 2.0, 1.6), 'holz', R, 0.25), kasten((0, -1.4, 14.2), (3.7, 0.25, 0.2), 'gold', R, 0.1),
          kasten((0, -1.4, 11.0), (3.7, 2.1, 0.2), 'metall', R, 0.1)]
    kw = {3: 0.0, 4: 1.6, 7: 3.1}.get(bild, 0.8)
    kc = np.array([6.0, -2.0, 9.6])
    F += [zyl(kc, 1.6, 0.25, 'metall', (1, 0, 0)), kapsel(kc, kc + np.array([0.9, 0, 0]) + 1.6 * np.array([0, np.cos(kw), np.sin(kw)]), 0.3, 'metall')]
    F += [kapsel((-5.0, -4.6, 9.0), (-5.0, -4.6, 18.0), 0.25, 'holz'), kasten((-3.6, -4.6, 16.8), (1.4, 0.12, 1.0), 'akzent', rund=0.05)]
    F = skaliere(F, GROESSE)
    # Bedienung: Kurbler rechts neben dem Gerät, Lader dahinter
    def mann(t, dreh, b):
        m = mensch(bedienung, b)
        return [f.bewegt(dreh_z(dreh), np.asarray(t, float)) for f in m]
    F += mann((13.5, -4.0, 0), 0.6, {3: 3, 4: 4, 7: 7}.get(bild, 1 if bild == 1 else 2 if bild == 2 else 0))
    F += mann((-3.5, -12.0, 0), 0.0, {5: 8, 7: 7, 8: 8}.get(bild, 1 if bild == 1 else 2 if bild == 2 else 0))
    return F
