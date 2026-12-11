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
    """Zauberstab; Kopf je Volk (st['kopf']): stern (Hochelfen), schaedel, rune, kelch, pilz, mond, sonne, laterne."""
    kopf = st.get('kopf', 'stern')
    r = 1.5 if bild in (4, 5) else 1.05
    spitze = _p(G, u, 14.2)
    F = [kapsel(_p(G, u, -11), _p(G, u, 12.8), 0.4, st.get('schaft', 'holz')),
         kapsel(_p(G, u, 12.6), _p(G, u, 13.2), 0.55, 'gold')]
    licht = st.get('licht', 'stern')
    if kopf == 'stern':
        F.append(kugel(spitze, r, licht))
        for a in range(4):  # Zacken des Sterns
            v = norm(np.cos(a * np.pi / 2) * np.asarray(w) + np.sin(a * np.pi / 2) * np.asarray(u))
            F.append(kapsel(spitze, spitze + v * (r + 1.0), 0.32, licht, 0.05))
    elif kopf == 'schaedel':
        F += [ell(spitze, (1.2, 1.3, 1.1), 'knochen', rahmen(u, w)), kugel(_p(G, u, 14.4, w, 0.9), 0.35 * r / 1.05, licht)]
        F += [kapsel(_p(G, u, 14.6), _p(G, u, 16.6, w, k * 1.6), 0.35, 'horn', 0.08) for k in (-1, 1)]
        F += [kapsel(_p(G, u, 11.5), _p(G, u, 9.0, w, 1.2), 0.25, 'feder', 0.15)]
    elif kopf == 'rune':  # Zwerge: Hammerkopf mit leuchtender Rune
        F += [kasten(spitze, (1.6, 0.9, 0.9), 'metall', rahmen(w, u), 0.2), kugel(_p(G, u, 14.2, w, 0.95), 0.5 * r, licht)]
    elif kopf == 'kelch':  # Orks: Kelch über dem Stab
        F += [kapsel(_p(G, u, 13.2), _p(G, u, 14.6), 0.35, 'gold'), ell(_p(G, u, 15.4), (1.2, 1.2, 0.8), 'gold', rahmen(u)),
              kugel(_p(G, u, 16.0), 0.6 * r, licht)]
    elif kopf == 'pilz':  # Hain: Pilzhut
        F += [ell(_p(G, u, 14.4), (1.9, 1.9, 0.9), 'pilz', rahmen(u)), kugel(_p(G, u, 14.9, w, 1.0), 0.32, 'knochen'),
              kugel(_p(G, u, 13.4), 0.5 * r, licht)]
    elif kopf == 'mond':  # Dunkelelfen: Sichelmond
        for i in range(5):
            a = -1.2 + i * 0.6
            p = spitze + (np.cos(a) * np.asarray(u) + np.sin(a) * np.asarray(w)) * 1.6
            F.append(kugel(p, 0.45, licht))
    elif kopf == 'sonne':  # Echsen: goldene Sonnenscheibe
        F += [ell(spitze, (1.5, 1.5, 0.35), 'gold', rahmen(np.cross(u, w), u)), kugel(spitze, 0.6 * r, licht)]
    elif kopf == 'laterne':  # Ratten: Giftlaterne am Haken
        h = _p(G, u, 13.6, w, 1.8)
        F += [kapsel(_p(G, u, 13.2), h, 0.25, 'eisen'), kapsel(h, h - np.array([0, 0, 1.2]), 0.15, 'eisen'),
              kasten(h - np.array([0, 0, 2.2]), (0.7, 0.7, 0.9), licht, None, 0.2)]
    return F


def fahne(G, u, w, bild, st):
    R = rahmen(u, w)
    if st.get('totem'):  # Totem: geschnitzter Pfahl mit Tierschädel, Hörnern und Bändern in Seitenfarbe
        oben = _p(G, u, 19)
        q = norm(np.cross(u, w))
        F = [kapsel(_p(G, u, -11), oben, 0.55, 'holz', 0.45), ell(oben, (1.5, 1.2, 1.3), 'knochen', R),
             kugel(oben + np.asarray(w) * 0.9 + np.asarray(u) * 0.2, 0.3, 'dunkel')]
        F += [kapsel(oben + q * k * 1.0, oben + q * k * 3.2 + np.asarray(u) * 2.0, 0.45, 'horn', 0.1) for k in (-1, 1)]
        F += [kasten(_p(G, u, 15.5) + q * k * 1.2, (0.5, 0.15, 2.2), 'stoff', R, 0.05) for k in (-1, 1)]
        F += [kugel(_p(G, u, s), 0.8, 'fell') for s in (11.5, 13.0)]
        return F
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


# ---------- weitere Völker ----------
def axt(G, u, w, bild, st):
    """Einhändige Axt: kurzer Stiel, Blatt zur Klingenfläche w hin."""
    R = rahmen(u, w)
    return [kapsel(_p(G, u, -1.2), _p(G, u, 8.0), 0.36, 'holz'),
            kasten(_p(G, u, 6.6, w, 1.2), (1.2, 0.22, 1.25), 'metall', R, 0.2),
            kasten(_p(G, u, 6.6, w, 2.2), (0.28, 0.24, 1.6), 'metall', R, 0.12)]


def streitaxt(G, u, w, bild, st):
    """Zweihändige Axt der Berserker und Zwerge: langer Stiel, Doppelblatt."""
    R = rahmen(u, w)
    F = [kapsel(_p(G, u, -3.0), _p(G, u, 14.0), 0.42, 'holz')]
    for k in ((1, -1) if st.get('doppelt', True) else (1,)):
        F += [kasten(_p(G, u, 12.2, w, k * 1.5), (1.4, 0.24, 1.6), 'metall', R, 0.2),
              kasten(_p(G, u, 12.2, w, k * 2.8), (0.3, 0.26, 2.2), 'metall', R, 0.12)]
    return F


SPEER = 26  # Speer über dem Griff: gut eine Mannshöhe (Schildspeere, Reiterei ohne Lanze)


def speer(G, u, w, bild, st):
    return [kapsel(_p(G, u, -6), _p(G, u, SPEER), 0.38, 'holz'),
            kapsel(_p(G, u, SPEER - 0.5), _p(G, u, SPEER + 3.0), 0.55, st.get('spitze', 'metall'), 0.05)]


def hammer(G, u, w, bild, st):
    """Kriegshammer: Stiel mit schwerem Kopf, auf der Rückseite ein Dorn."""
    L = st.get('lang', 12.0)
    R = rahmen(w, u)
    return [kapsel(_p(G, u, -2.5), _p(G, u, L), 0.4, 'holz'),
            kasten(_p(G, u, L), (1.4, 0.95, 0.95), st.get('kopf', 'metall'), R, 0.25),
            kapsel(_p(G, u, L, w, -1.2), _p(G, u, L, w, -2.6), 0.4, 'metall', 0.08)]


def keule(G, u, w, bild, st):
    """Keule aus Holz oder Knochen, mit Dornen (Trolle, Riesen, Seuchenmönche)."""
    F = [kapsel(_p(G, u, -1.0), _p(G, u, 10.0), 0.55, st.get('stoff', 'holz'), 1.3)]
    for a in range(4):
        v = norm(np.cos(a * np.pi / 2) * np.asarray(w) + np.sin(a * np.pi / 2) * np.cross(u, w))
        F.append(kapsel(_p(G, u, 8.0) + v * 1.0, _p(G, u, 8.4) + v * 2.0, 0.25, 'metall', 0.05))
    return F


def flegel(G, u, w, bild, st):
    """Dreschflegel/Rauchfass der Seuchenmönche: Stiel mit Kette und Kugel; bei Schlag ausgeschwungen."""
    ende = _p(G, u, 5.0)
    k = _p(G, u, 8.5, w, 1.5) if bild in (4, 7) else ende + np.array([0, 0, -3.0])
    F = [kapsel(_p(G, u, -1.0), ende, 0.38, 'holz'), kapsel(ende, k, 0.18, 'eisen'), kugel(k, 1.1, st.get('kugel', 'eisen'))]
    if st.get('rauch'):
        F.append(kugel(k + np.array([0, 0, 1.6]), 1.0, st['rauch']))
    return F


def sense(G, u, w, bild, st):
    """Sense: langer Stiel, gebogenes Blatt quer an der Spitze (Erntesichel-Schwestern)."""
    F = [kapsel(_p(G, u, -6.0), _p(G, u, 20.0), 0.38, 'holz')]
    for i in range(5):
        a, b = _p(G, u, 20.0 - i * 0.5, w, i * 1.3), _p(G, u, 20.0 - (i + 1) * 0.5 - 0.2 * i, w, (i + 1) * 1.3)
        F.append(kapsel(a, b, 0.42 - i * 0.06, 'metall', 0.36 - i * 0.06))
    return F


def sichel(G, u, w, bild, st):
    F = [kapsel(_p(G, u, -0.8), _p(G, u, 1.5), 0.32, 'holz')]
    for i in range(4):
        a = 0.3 + i * 0.55
        p0 = _p(G, u, 1.5) + (np.sin(a) * np.asarray(w) + np.cos(a) * np.asarray(u)) * 2.6 - np.asarray(w) * 0.0
        p1 = _p(G, u, 1.5) + (np.sin(a + 0.55) * np.asarray(w) + np.cos(a + 0.55) * np.asarray(u)) * 2.6
        F.append(kapsel(p0, p1, 0.32, 'metall', 0.26))
    return F


def bogen(G, u, w, bild, st):
    """Langbogen: G = Griff, u = entlang des Bogens (nach oben), w = zum Ziel. Gespannt (Bild 8, 3) zieht die Sehne
    bis zur Wange, sonst liegt sie gerade; im Bild 8 liegt ein Pfeil auf."""
    L = st.get('lang', 9.5)
    uu, ww = np.asarray(u), np.asarray(w)
    zug = bild in (3, 8)
    F = []
    pts = [np.asarray(G) + uu * s + ww * (-(abs(s) / L) ** 2 * (2.8 if zug else 2.0)) for s in np.linspace(-L, L, 9)]
    for a, b in zip(pts[:-1], pts[1:]):
        F.append(kapsel(a, b, 0.4, st.get('holz', 'holz'), 0.4))
    F.append(kapsel(np.asarray(G) - uu * 0.8, np.asarray(G) + uu * 0.8, 0.5, 'leder'))
    hinten = np.asarray(G) - ww * (7.0 if zug else 2.0)
    F += [kapsel(pts[0], hinten, 0.14, 'weiss'), kapsel(hinten, pts[-1], 0.14, 'weiss')]
    if zug:
        F += [kapsel(hinten, np.asarray(G) + ww * 1.8, 0.2, 'holz'), kapsel(np.asarray(G) + ww * 1.8, np.asarray(G) + ww * 2.8, 0.3, 'metall', 0.05)]
    return F


def armbrust(G, u, w, bild, st):
    """Armbrust: Schaft entlang u, Bogen quer vorn; Repetierarmbrust mit Kasten oben (st['magazin'])."""
    q = norm(np.cross(u, w))
    vorn = _p(G, u, 6.5)
    F = [kapsel(_p(G, u, -3.6), _p(G, u, 7.0), 0.6, 'holz', 0.45)]
    for k in (-1, 1):
        F.append(kapsel(vorn, vorn + q * k * 3.6 - np.asarray(u) * 1.2, 0.36, st.get('bogen', 'metall'), 0.22))
    sehne = 4.0 if bild == 5 else 1.2
    F += [kapsel(vorn + q * 3.6 - np.asarray(u) * 1.2, _p(G, u, sehne), 0.12, 'weiss'),
          kapsel(vorn - q * 3.6 - np.asarray(u) * 1.2, _p(G, u, sehne), 0.12, 'weiss')]
    if st.get('magazin'):
        F.append(kasten(_p(G, u, 3.0, w, 0.9), (0.6, 1.7, 0.7), 'holz', rahmen(w, u), 0.15))
    if bild != 5:
        F.append(kapsel(_p(G, u, 1.4, w, 0.5), _p(G, u, 7.6, w, 0.5), 0.2, 'metall', 0.05))
    return F


def blasrohr(G, u, w, bild, st):
    return [kapsel(_p(G, u, -3.5), _p(G, u, 9.5), 0.36, 'holz', 0.3), kapsel(_p(G, u, 2.0), _p(G, u, 2.6), 0.45, 'leder')] + \
        ([kugel(_p(G, u, 11.0), 0.6, 'gift')] if bild == 5 else [])


def klauen(G, u, w, bild, st):
    return []


WAFFEN.update({
    'axt': axt, 'streitaxt': streitaxt, 'speer': speer, 'hammer': hammer, 'keule': keule, 'flegel': flegel,
    'sense': sense, 'sichel': sichel, 'bogen': bogen, 'armbrust': armbrust, 'blasrohr': blasrohr, 'klauen': klauen,
    'keine': klauen,
})


def waffe(name, G, u, w, bild, st=None):
    u = norm(u)
    w = np.asarray(w, float)
    w = norm(w - np.dot(w, u) * u)
    F = WAFFEN[name](np.asarray(G, float), u, w, bild, st or {})
    for f in F:  # Maske: Waffe leuchtet, wenn sie im Spiel verzaubert ist (bild.maske)
        f.teil = 'waffe'
    return F
