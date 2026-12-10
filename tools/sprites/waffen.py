"""Pixel-Sprites · Waffen in Lebensgröße (claude/modelle-echt.md: schlank, Erkennbarkeit über Form und Haltung).

waffe(name, G, u, w, bild) → Formen. G = Griff (Haupthand), u = Richtung zur Spitze, w = Richtung der Klingenfläche
(Blatt der Hellebarde, Fahnentuch). Maße in Pixeln der Figur (Mensch ≈ 25 hoch).
Neue Waffe: Funktion hier anlegen und in WAFFEN eintragen; Haltung dazu in haltung.py.
"""
import numpy as np
from raster import kapsel, kugel, ell, kasten, rahmen, norm


def _p(G, u, s, w=None, q=0.0):
    p = np.asarray(G, float) + np.asarray(u) * s
    return p + np.asarray(w) * q if w is not None else p


PIKE = 58  # Länge ohne Spitze: gut das 2,5-Fache der Mannshöhe (Florens 10.12.: „viel längere pieke“)


def pike(G, u, w, bild, st):
    return [kapsel(_p(G, u, -9), _p(G, u, PIKE - 9), 0.42, 'holz'),
            kapsel(_p(G, u, PIKE - 9), _p(G, u, PIKE - 6), 0.55, 'metall', 0.05)]


HELLEBARDE = 30  # Schaft über dem Griff: Waffe ≈ 1,5 × Mannshöhe (Florens 10.12.: „hellebarden gerne lang und deutlich“)


def hellebarde(G, u, w, bild, st):
    R = rahmen(u, w)
    L = HELLEBARDE
    return [kapsel(_p(G, u, -8), _p(G, u, L), 0.42, 'holz'),
            kasten(_p(G, u, L - 2.4, w, 1.7), (1.65, 0.24, 2.1), 'metall', R, 0.2),  # breites Beil
            kasten(_p(G, u, L - 2.4, w, 3.2), (0.3, 0.26, 2.4), 'metall', R, 0.15),  # Schneide
            kapsel(_p(G, u, L - 0.5), _p(G, u, L + 4.0), 0.5, 'metall', 0.05),  # Stoßklinge
            kapsel(_p(G, u, L - 2.6), _p(G, u, L - 1.6, w, -2.4), 0.36, 'metall', 0.08),  # Haken
            kapsel(_p(G, u, L - 4.6), _p(G, u, L - 4.2), 0.55, 'gold')]


def schwert(G, u, w, bild, st):
    return [kapsel(_p(G, u, -1.2), _p(G, u, 0.6), 0.34, 'leder'),
            kapsel(_p(G, u, 0.7, w, -1.4), _p(G, u, 0.7, w, 1.4), 0.33, 'gold'),
            kapsel(_p(G, u, 0.9), _p(G, u, 9.0), 0.5, 'metall', 0.1)]


def zweihaender(G, u, w, bild, st):
    return [kapsel(_p(G, u, -2.4), _p(G, u, 0.8), 0.38, 'leder'),
            kapsel(_p(G, u, 0.9, w, -2.0), _p(G, u, 0.9, w, 2.0), 0.36, 'gold'),
            kapsel(_p(G, u, 1.1), _p(G, u, 14.0), 0.58, 'metall', 0.12)]


def degen(G, u, w, bild, st):
    return [kapsel(_p(G, u, -1.0), _p(G, u, 0.4), 0.3, 'leder'),
            kugel(_p(G, u, 0.5), 0.75, 'gold'),
            kapsel(_p(G, u, 0.6), _p(G, u, 10.5), 0.28, 'metall', 0.07)]


def dolch(G, u, w, bild, st):
    return [kapsel(_p(G, u, -0.8), _p(G, u, 0.3), 0.3, 'leder'),
            kapsel(_p(G, u, 0.4, w, -0.8), _p(G, u, 0.4, w, 0.8), 0.25, 'gold'),
            kapsel(_p(G, u, 0.5), _p(G, u, 4.0), 0.36, 'metall', 0.06)]


def buechse(G, u, w, bild, st):
    lauf = st.get('lauf', 'metall')
    F = [kapsel(_p(G, u, -4.2), _p(G, u, 1.2), 0.85, 'holz', 0.55),
         kapsel(_p(G, u, 1.0), _p(G, u, 11.5), 0.4, lauf),
         kugel(_p(G, u, 1.4), 0.55, 'gold')]
    if lauf == 'metall' and st.get('baender'):
        F += [kapsel(_p(G, u, s), _p(G, u, s + 0.3), 0.5, 'gold') for s in (4.5, 8.5)]
    if bild == 5:  # Schuss: Mündungsfeuer und Rauch
        F += [kugel(_p(G, u, 12.6), 0.95, 'feuer'), kugel(_p(G, u, 14.6), 1.5, 'rauch')]
    return F


def stab(G, u, w, bild, st):
    r = 1.5 if bild in (4, 5) else 1.05
    spitze = _p(G, u, 14.2)
    F = [kapsel(_p(G, u, -11), _p(G, u, 12.8), 0.4, st.get('schaft', 'holz')),
         kapsel(_p(G, u, 12.6), _p(G, u, 13.2), 0.55, 'gold'),
         kugel(spitze, r, 'stern')]
    for a in range(4):  # Zacken des Sterns
        v = norm(np.cos(a * np.pi / 2) * np.asarray(w) + np.sin(a * np.pi / 2) * np.asarray(u))
        F.append(kapsel(spitze, spitze + v * (r + 1.0), 0.32, 'stern', 0.05))
    return F


def fahne(G, u, w, bild, st):
    R = rahmen(u, w)
    oben = _p(G, u, 21)
    tuch = oben - np.asarray(u) * 4.0 + np.asarray(w) * 4.3
    F = [kapsel(_p(G, u, -11), oben, 0.42, 'holz'),
         kugel(oben + np.asarray(u) * 0.6, 0.65, 'gold'),
         kasten(tuch, (4.0, 0.24, 3.8), 'stoff', R, 0.1),
         kasten(tuch, (4.4, 0.18, 4.2), 'saum', R, 0.1)]
    if st.get('krone'):
        F.append(ell(tuch, (1.4, 0.45, 1.0), 'gold', R))
    return F


def lanze(G, u, w, bild, st):
    R = rahmen(u, w)
    return [kapsel(_p(G, u, -7), _p(G, u, 24), 0.5, 'weiss', 0.3),
            ell(_p(G, u, 1.3), (1.15, 1.15, 0.55), 'metall', rahmen(u)),
            kapsel(_p(G, u, 24), _p(G, u, 26.5), 0.42, 'metall', 0.05),
            kasten(_p(G, u, 22.2, w, 1.3), (1.2, 0.14, 0.8), st.get('wimpel', 'akzent'), R, 0.05)]


def wurfspeer(G, u, w, bild, st):
    return [kapsel(_p(G, u, -3), _p(G, u, 9), 0.34, 'holz'),
            kapsel(_p(G, u, 9), _p(G, u, 11.2), 0.42, 'metall', 0.05)]


WAFFEN = {
    'pike': pike, 'hellebarde': hellebarde, 'schwert': schwert, 'zweihaender': zweihaender, 'degen': degen,
    'dolch': dolch, 'buechse': buechse, 'stab': stab, 'fahne': fahne, 'lanze': lanze, 'wurfspeer': wurfspeer,
}


def waffe(name, G, u, w, bild, st=None):
    u = norm(u)
    w = np.asarray(w, float)
    w = norm(w - np.dot(w, u) * u)
    return WAFFEN[name](np.asarray(G, float), u, w, bild, st or {})
