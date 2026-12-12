"""Pixel-Sprites · Reittiere und Tiere: Pferd (mit Decke, Rossstirn, Schwingen), Riesenadler, Phönix.

Jede Funktion → (Formen, sitz): sitz = Sattelpunkt für den Reiter (koerper.mensch(…, sitz=…)) oder None.
Blick nach +y. Bilder: 0 Stehen, 1/2 Galopp bzw. Flügelschlag, 3–5 wie 0 (Reiter kämpft), 6 wie 0 (wird hingelegt).
Größen im Verhältnis zum Menschen (≈ 25): Pferd Widerrist ≈ 16, Adler Spannweite ≈ 40.
"""
import math
import numpy as np
from raster import ell, kugel, kapsel, kasten, dreh_x, dreh_y


def fluegel(k, wurzel, winkel, l1, l2, breite, stoff, spitze):
    """Ein Flügel (k = −1 links, +1 rechts), um die Längsachse um winkel (Bogenmaß, + = hoch) geschlagen."""
    w = np.asarray(wurzel, float)
    d1 = np.array([k * math.cos(winkel), -0.12, math.sin(winkel)])
    b = winkel + (0.35 if winkel > 0.3 else -0.25 if winkel < -0.1 else 0.1)
    d2 = np.array([k * math.cos(b), -0.35, math.sin(b)])
    d2 /= np.linalg.norm(d2)
    R1 = dreh_y(-k * winkel)
    R2 = dreh_y(-k * b)
    m1 = w + d1 * l1 / 2
    knick = w + d1 * l1
    m2 = knick + d2 * l2 / 2
    F = [ell(m1, (l1 / 2 + 0.6, breite / 2, 0.55), stoff, R1),
         ell(m2 + np.array([0, -0.6, 0]), (l2 / 2 + 0.4, breite * 0.42, 0.45), stoff, R2)]
    for i, s in enumerate((0.35, 0.65, 0.95)):  # Schwungfedern, nach hinten gefächert
        p = knick + d2 * l2 * s + np.array([0, -breite * 0.45 - 0.4 * i, 0])
        F.append(ell(p, (1.5, 1.6 + 0.3 * i, 0.32), spitze, R2))
    return F


def _schlag(bild):
    return {1: 1.05, 2: -0.4}.get(bild, 0.25)


def pferd(bild, decke=None, rossstirn=False, stoff='pferd', schwingen=None, horn=False, sattel=True):
    hub = 0.6 if bild == 1 else 0.0
    z = lambda v: v + hub
    F = [ell((0, 0, z(12.5)), (3.0, 7.0, 3.5), stoff),
         ell((0, 5.5, z(12.8)), (2.9, 3.0, 3.4), stoff),
         ell((0, -5.2, z(13.0)), (3.2, 3.4, 3.6), stoff),
         kapsel((0, 6.8, z(14.8)), (0, 9.8, z(19.2)), 2.1, stoff, 1.4),
         kapsel((0, 10.2, z(19.6)), (0, 13.2, z(17.0)), 1.45, stoff, 0.95),
         kugel((-0.75, 11.6, z(19.6)), 0.35, 'auge'), kugel((0.75, 11.6, z(19.6)), 0.35, 'auge'),
         kapsel((0, 6.4, z(16.6)), (0, 9.0, z(21.0)), 0.85, 'maehne', 0.6)]
    F += [kapsel((k * 0.6, 9.8, z(20.6)), (k * 0.7, 9.5, z(22.0)), 0.38, stoff, 0.12) for k in (-1, 1)]
    if horn:  # Einhorn (Wesen der Magie, 12.12.): gedrehtes Horn auf der Stirn
        F.append(kapsel((0, 11.4, z(20.6)), (0, 14.2, z(24.4)), 0.42, 'horn', 0.1))
    schweif = {1: (0, -11.5, z(10.5)), 2: (0, -10.6, z(8.0))}.get(bild, (0, -10.0, z(7.0)))
    F.append(kapsel((0, -8.2, z(14.5)), schweif, 1.1, 'maehne', 0.5))
    # Beine: oben am Rumpf, Huf am Boden; Galopp streckt bzw. sammelt
    for vorn in (True, False):
        for k in (-1, 1):
            oben = np.array([k * 1.55, 5.6 if vorn else -5.4, z(10.5)])
            if bild == 1:
                huf = oben + np.array([0, 3.2 if vorn else -3.4, -8.0])
            elif bild == 2:
                huf = oben + np.array([0, -1.2 if vorn else 1.8, -7.0])
            else:
                huf = np.array([oben[0], oben[1] + (0.3 if vorn else -0.2), 0.6])
            knie = (oben + huf) / 2 + np.array([0, -0.9, 0.3])
            F += [kapsel(oben, knie, 1.05, stoff, 0.72), kapsel(knie, huf, 0.62, stoff, 0.5), kugel(huf, 0.62, 'huf')]
    if decke:
        F += [ell((0, 0.2, z(11.3)), (3.45, 7.6, 3.0), decke),
              ell((0, 0.2, z(9.4)), (3.55, 7.7, 0.5), 'saum'),
              ell((0, 6.2, z(13.2)), (3.1, 2.3, 2.6), decke)]
    if rossstirn:
        F += [kapsel((0, 11.0, z(19.6)), (0, 13.4, z(17.1)), 1.25, 'metall', 1.05),
              kapsel((0, 11.6, z(20.3)), (0, 12.6, z(21.8)), 0.45, 'metall', 0.08)]
    if sattel:
        F.append(ell((0, 0.6, z(16.0)), (2.3, 2.6, 0.8), 'leder'))
    if schwingen:
        a = _schlag(bild)
        for k in (-1, 1):
            F += fluegel(k, (k * 2.2, 3.4, z(15.0)), a, 7.0, 8.5, 4.2, 'fluegel', schwingen)
    return F, (0, 0.3, z(17.0))


def adler(bild, stoff='adler', kopf='adlerkopf', spitze='adler', reiter=False, schweif_feuer=False):
    a = _schlag(bild)
    F = [ell((0, 0, 13.0), (3.4, 6.0, 3.6), stoff),
         ell((0, 3.6, 14.2), (3.2, 3.0, 3.4), stoff),
         kapsel((0, 4.5, 15.5), (0, 6.4, 16.6), 1.9, kopf, 1.6),
         ell((0, 6.8, 16.9), (2.0, 2.3, 2.1), kopf),
         kapsel((0, 8.6, 17.0), (0, 9.9, 15.8), 0.75, 'schnabel', 0.2),
         kugel((-1.2, 7.7, 17.4), 0.38, 'auge'), kugel((1.2, 7.7, 17.4), 0.38, 'auge'),
         kasten((0, -7.6, 13.4), (2.4, 3.0, 0.35), stoff, dreh_x(0.22), 0.3)]
    F += [kapsel((k * 1.3, 1.5, 10.3), (k * 1.4, 2.8, 7.6), 0.6, 'schnabel', 0.45) for k in (-1, 1)]
    for k in (-1, 1):
        F += fluegel(k, (k * 2.6, 1.0, 15.2), a, 8.0, 9.5, 5.0, stoff, spitze)
    if schweif_feuer:
        for i in range(-2, 3):
            L = 6.5 + (2 - abs(i)) * 2.0
            F.append(kapsel((i * 0.5, -6.5, 13.2), (i * 1.6, -6.5 - L, 11.0 + abs(i) * 0.5), 0.75, 'feuer', 0.15))
    sitz = (0, 0.6, 17.4) if reiter else None
    if reiter:
        F.append(ell((0, 0.8, 16.5), (2.4, 2.8, 0.8), 'leder'))
    return F, sitz
