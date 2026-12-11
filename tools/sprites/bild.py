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
    """Ein Pixel, dessen Stufe keiner seiner vier Nachbarn gleichen Stoffs teilt, nimmt die häufigste Nachbarstufe
    (bei Gleichstand die dunklere). Rand bleibt, gerechnet wird mit der Stufe vor dem Glätten."""
    H, B = st.shape
    neu = st.copy()
    m = st[1:-1, 1:-1]
    s0 = stoffe[1:-1, 1:-1]
    zahl = np.zeros((5,) + m.shape, int)
    gleich_n = np.zeros(m.shape, int)
    for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        n = st[1 + dy:H - 1 + dy, 1 + dx:B - 1 + dx]
        gl = stoffe[1 + dy:H - 1 + dy, 1 + dx:B - 1 + dx] == s0
        gleich_n += gl
        for v in range(5):
            zahl[v] += gl & (n == v)
    eigen = np.take_along_axis(zahl, np.clip(m, 0, 4)[None], 0)[0]
    tausch = (m >= 0) & (gleich_n >= 3) & (eigen == 0)
    neu[1:-1, 1:-1][tausch] = np.argmax(zahl, 0)[tausch]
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


# Maske (für den Schein verzauberter Waffen und Rüstungen im Spiel, 48-gfx-zauber.js): Wert je Pixel
MASKE = {'leer': 0, 'koerper': 1, 'metall': 2, 'waffe': 3}


def maske(R, formen, stoffe):
    """Graubild (H,B) uint8 nach MASKE: Waffe vor Metall (Rüstung, Helm, Beschläge) vor übrigem Körper."""
    form = R['form']
    m = np.zeros(form.shape, np.uint8)
    voll = form >= 0
    m[voll] = MASKE['koerper']
    m[voll & np.isin(stoffe, list(farben.METALLE))] = MASKE['metall']
    teile = np.array([f.teil == 'waffe' for f in formen] + [False])
    m[voll & teile[form]] = MASKE['waffe']
    return m


def zeichne(formen, paletten, B, H, ax, ay, schatten=(4.0, 3.0), schwebe=0.0, mit_maske=False):
    """Formen → Liste von RGBA-Bildern (eins je Palette/Seite); mit_maske: dazu als letztes die Maske (Graubild 'L')."""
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
    if mit_maske:
        bilder.append(Image.fromarray(maske(R, formen, stoffe), 'L'))
    return bilder
