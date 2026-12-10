"""Pixel-Sprites · Bild: aus dem Raster (raster.render) wird ein Pixelbild je Seite.

Schritte: Stufe je Pixel (farben.stufe) → einzelne Ausreißer-Pixel glätten → Innenlinien, wo ein Teil vor einem
anderen liegt → einfärben (je Seite eigene Palette) → dunkle Außenkontur (1 Pixel) → weicher Bodenschatten.
"""
import numpy as np
from PIL import Image
import farben
import raster
from raster import render, OBEN

SCHATTEN_A = 78  # Deckkraft des Bodenschattens (0–255)


def _stufen(R, formen):
    form = R['form']
    st = -np.ones(form.shape, int)
    namen = np.array([f.stoff for f in formen] + [''])
    stoffe = namen[form]  # −1 → ''
    for s in set(namen[:-1]):
        m = (stoffe == s) & (form >= 0)
        if not m.any():
            continue
        hell = R['zu'][m] if s in farben.LEUCHT else R['hell'][m]
        st[m] = [farben.stufe(s, h, g) for h, g in zip(hell, R['glanz'][m])]
    return stoffe, st


def _glaetten(stoffe, st):
    """Ein Pixel, dessen Stufe keiner seiner vier Nachbarn gleichen Stoffs teilt, nimmt die häufigste Nachbarstufe."""
    H, B = st.shape
    neu = st.copy()
    for y in range(1, H - 1):
        for x in range(1, B - 1):
            if st[y, x] < 0:
                continue
            nb = [(y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)]
            gl = [st[a, b] for a, b in nb if stoffe[a, b] == stoffe[y, x]]
            if len(gl) >= 3 and st[y, x] not in gl:
                neu[y, x] = max(set(gl), key=gl.count)
    return neu


def _innenlinien(R, st, sprung=2.2):
    t = R['tiefe']
    voll = R['form'] >= 0
    H, B = st.shape
    neu = st.copy()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        q = np.full_like(t, np.inf)
        ys = slice(max(dy, 0), H + min(dy, 0))
        yd = slice(max(-dy, 0), H + min(-dy, 0))
        xs = slice(max(dx, 0), B + min(dx, 0))
        xd = slice(max(-dx, 0), B + min(-dx, 0))
        q[yd, xd] = t[ys, xs]
        davor = voll & (q < t - sprung)
        neu[davor] = 0
    return neu


def zeichne(formen, paletten, B, H, ax, ay, schatten=(4.0, 3.0), schwebe=0.0):
    """Formen → Liste von RGBA-Bildern (eins je Palette/Seite)."""
    R = render(formen, B, H, ax, ay)
    stoffe, st = _stufen(R, formen)
    st = _glaetten(stoffe, st)
    st = _innenlinien(R, st)
    voll = R['form'] >= 0
    # Außenkontur: leere Pixel neben gefüllten
    nb = np.zeros_like(voll)
    nb[1:, :] |= voll[:-1, :]
    nb[:-1, :] |= voll[1:, :]
    nb[:, 1:] |= voll[:, :-1]
    nb[:, :-1] |= voll[:, 1:]
    kontur = nb & ~voll
    # Bodenschatten: Ellipse um den Fußpunkt (Flieger: Schatten bleibt am Boden)
    yy, xx = np.mgrid[0:H, 0:B]
    rx, ry = schatten[0] * raster.SKALA, schatten[1] * raster.SKALA
    ryb = max(1.0, ry * OBEN[1])
    sch = (((xx + 0.5 - ax) / rx) ** 2 + ((yy + 0.5 - ay) / ryb) ** 2) <= 1.0
    bilder = []
    for P in paletten:
        img = np.zeros((H, B, 4), np.uint8)
        img[sch] = (0, 0, 0, SCHATTEN_A)
        for s in set(stoffe[voll]):
            m = voll & (stoffe == s)
            ramp = np.array(P[s])
            img[m, :3] = ramp[np.clip(st[m], 0, len(ramp) - 1)]
            img[m, 3] = 255
        img[kontur] = (*farben.KONTUR, 255)
        bilder.append(Image.fromarray(img, 'RGBA'))
    return bilder
