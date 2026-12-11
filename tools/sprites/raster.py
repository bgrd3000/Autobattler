"""Pixel-Sprites · Raster: Formen als Abstandsfelder (SDF) und ihr Bild in Pixeln.

Eine Figur ist eine Liste von Formen (Kugel/Ellipsoid, Kapsel, Kasten, Zylinder) mit je einem Stoff (Material).
render() schaut schräg von oben (3/4-Sicht, orthografisch) auf die Figur und liefert je Pixel:
Stoff, Helligkeit (Licht von links oben vorn), Glanz und Tiefe. Farben, Kontur und Schatten macht bild.py.

Koordinaten in Pixeln der Figur: x rechts, y vorn (Blickrichtung der Figur), z oben, Boden z = 0.
Die Kamera schaut aus Süden (−y) mit HOEHE Grad Neigung auf die Szene; Bildschirm oben = Norden.
"""
import math
import numpy as np

HOEHE = 65.0  # Neigung der Kamera in Grad (0 = von der Seite, 90 = senkrecht von oben); Florens 10.12.: „steiler von oben“, „75°“, dann „65°“
_e = math.radians(HOEHE)
BLICK = np.array([0.0, math.cos(_e), -math.sin(_e)])  # Blickrichtung der Kamera
OBEN = np.array([0.0, math.sin(_e), math.cos(_e)])  # Bildschirm-oben in der Welt
RECHTS = np.array([1.0, 0.0, 0.0])
LICHT = np.array([-0.55, -0.4, 0.75])
LICHT = LICHT / np.linalg.norm(LICHT)
_H = LICHT - BLICK
GLANZ_H = _H / np.linalg.norm(_H)
SKALA = 1.25  # Pixel je Einheit der Figur (Mensch 25 Einheiten → gut 30 Pixel); je Einheit änderbar (spec 'skala')
DUENN = 0.56 / SKALA  # kleinster Radius einer Kapsel: gut ein Pixel breit


def setze_skala(s):
    """Feinere Zeichnung für einzelne Einheiten (z. B. Geschütze): mehr Pixel je Einheit der Figur."""
    global SKALA, DUENN
    SKALA, DUENN = s, 0.56 / s


def dreh_x(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], float)


def dreh_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], float)


def dreh_z(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], float)


def norm(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else v


def rahmen(u, hilf=(1.0, 0.0, 0.0)):
    """Drehmatrix, deren dritte Achse u ist (für Formen entlang einer Richtung, z. B. Klingen, Zylinder)."""
    u = norm(u)
    h = np.asarray(hilf, float)
    if abs(np.dot(h, u)) > 0.95:
        h = np.array([0.0, 1.0, 0.0]) if abs(u[1]) < 0.9 else np.array([0.0, 0.0, 1.0])
    a = norm(h - np.dot(h, u) * u)
    b = np.cross(u, a)
    return np.stack([a, b, u], axis=1)


class Form:
    """Eine Form. Punkte p (N,3) → Abstand (N,). Lage über Mittelpunkt c und Drehung R (lokal → Welt).
    teil: Rolle der Form für die Maske (bild.maske): 'waffe' = Teil einer Waffe (Schein verzauberter Waffen im Spiel)."""
    teil = ''

    def __init__(self, art, stoff, c=(0, 0, 0), R=None, **k):
        self.art, self.stoff = art, stoff
        self.c = np.asarray(c, float)
        self.R = np.eye(3) if R is None else np.asarray(R, float)
        self.k = k

    def bewegt(self, R, t):
        """Kopie, um R gedreht (um den Ursprung) und um t verschoben."""
        f = Form(self.art, self.stoff, R @ self.c + t, R @ self.R, **self.k)
        if self.art == 'kapsel':
            f.k = dict(self.k, a=R @ self.k['a'] + t, b=R @ self.k['b'] + t)
        f.teil = self.teil
        return f

    def huelle(self):
        """Mittelpunkt und Radius einer Kugel, die die Form ganz enthält (zum Beschneiden der Strahlen)."""
        if self.art == 'kapsel':
            a, b = self.k['a'], self.k['b']
            return (a + b) / 2, np.linalg.norm(b - a) / 2 + max(self.k['ra'], self.k['rb'])
        if self.art == 'ell':
            return self.c, float(np.max(self.k['r']))
        if self.art == 'kasten':
            return self.c, float(np.linalg.norm(self.k['h'])) + self.k.get('rund', 0)
        if self.art == 'zyl':
            return self.c, math.hypot(self.k['r'], self.k['h'])
        raise ValueError(self.art)

    def abstand(self, p):
        if self.art == 'kapsel':
            a, b = self.k['a'], self.k['b']
            # dünne Schäfte mindestens ein Pixel breit, sonst fallen sie je nach Lage zwischen zwei Pixelmitten
            ra, rb = (r if r < 0.3 else max(r, DUENN) for r in (self.k['ra'], self.k['rb']))  # Spitzen bleiben spitz
            ba = b - a
            pa = p - a
            h = np.clip(pa @ ba / max(ba @ ba, 1e-9), 0, 1)
            return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (ra + (rb - ra) * h)
        q = (p - self.c) @ self.R  # in lokale Achsen
        if self.art == 'ell':
            r = self.k['r']
            k0 = np.linalg.norm(q / r, axis=1)
            k1 = np.linalg.norm(q / (r * r), axis=1)
            return k0 * (k0 - 1.0) / np.maximum(k1, 1e-9)
        if self.art == 'kasten':
            rund = self.k.get('rund', 0.0)
            d = np.abs(q) - (self.k['h'] - rund)
            aussen = np.linalg.norm(np.maximum(d, 0), axis=1)
            innen = np.minimum(np.max(d, axis=1), 0)
            return aussen + innen - rund
        if self.art == 'zyl':
            d = np.stack([np.linalg.norm(q[:, :2], axis=1) - self.k['r'], np.abs(q[:, 2]) - self.k['h']], axis=1)
            return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(np.max(d, axis=1), 0)
        raise ValueError(self.art)


# ---------- Bausteine ----------
def ell(c, r, stoff, R=None):
    return Form('ell', stoff, c, R, r=np.asarray(r, float))


def kugel(c, r, stoff):
    return ell(c, (r, r, r), stoff)


def kapsel(a, b, ra, stoff, rb=None):
    return Form('kapsel', stoff, a=np.asarray(a, float), b=np.asarray(b, float), ra=float(ra), rb=float(ra if rb is None else rb))


def kasten(c, h, stoff, R=None, rund=0.0):
    return Form('kasten', stoff, c, R, h=np.asarray(h, float), rund=float(rund))


def zyl(c, r, h, stoff, achse=(0, 0, 1)):
    return Form('zyl', stoff, c, rahmen(achse), r=float(r), h=float(h))


def skaliere(formen, f):
    """Formen gleichmäßig um den Ursprung vergrößern (z. B. ein Geschütz größer als seine Bedienung)."""
    neu = []
    for x in formen:
        k = dict(x.k)
        for n in ('a', 'b', 'r', 'h'):
            if n in k:
                k[n] = k[n] * f
        for n in ('ra', 'rb', 'rund'):
            if n in k:
                k[n] = k[n] * f
        neu.append(Form(x.art, x.stoff, x.c * f, x.R, **k))
        neu[-1].teil = x.teil
    return neu


def bewege(formen, R=None, t=(0, 0, 0)):
    R = np.eye(3) if R is None else R
    t = np.asarray(t, float)
    return [f.bewegt(R, t) for f in formen]


# ---------- Bild ----------
def projiziere(p):
    """Weltpunkt → Bildschirm (u rechts, v oben, in Einheiten der Figur) relativ zum Fußpunkt (0,0,0)."""
    p = np.asarray(p, float)
    return p @ RECHTS, p @ OBEN


def render(formen, B, H, ax, ay):
    """Strahlen durch jedes Pixel eines Bildes B×H; Fußpunkt (0,0,0) liegt bei Pixel (ax, ay).
    Rückgabe: dict mit je (H,B): form (Index in formen, −1 leer), hell (Licht), glanz, zu (Fläche zur Kamera), tiefe."""
    form = -np.ones((H, B), int)
    hell = np.zeros((H, B))
    glanz = np.zeros((H, B))
    zu = np.zeros((H, B))
    tiefe = np.full((H, B), np.inf)
    leer = dict(form=form, hell=hell, glanz=glanz, zu=zu, tiefe=tiefe)
    if not formen:
        return leer
    # nur Pixel im Umriss der Hüllkugeln
    us, vs = [], []
    for f in formen:
        c, r = f.huelle()
        u, v = projiziere(c)
        u, v, r = u * SKALA, v * SKALA, r * SKALA
        us += [u - r, u + r]
        vs += [v - r, v + r]
    x0 = max(0, int(math.floor(ax + min(us))) - 1)
    x1 = min(B, int(math.ceil(ax + max(us))) + 1)
    y0 = max(0, int(math.floor(ay - max(vs))) - 1)
    y1 = min(H, int(math.ceil(ay - min(vs))) + 1)
    if x0 >= x1 or y0 >= y1:
        return leer
    px, py = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1))
    u = (px.ravel() + 0.5 - ax) / SKALA
    v = (ay - (py.ravel() + 0.5)) / SKALA
    O = u[:, None] * RECHTS + v[:, None] * OBEN - 200.0 * BLICK
    n = len(u)
    t = np.zeros(n)
    # Start: Eintritt in die gemeinsame Hüllkugel
    cs = np.array([f.huelle()[0] for f in formen])
    rs = np.array([f.huelle()[1] for f in formen])
    mitte = cs.mean(axis=0)
    rad = float(np.max(np.linalg.norm(cs - mitte, axis=1) + rs))
    oc = O - mitte
    bb = oc @ BLICK
    cc = np.sum(oc * oc, axis=1) - rad * rad
    disk = bb * bb - cc
    lebt = disk > 0
    t[lebt] = np.maximum(0, -bb[lebt] - np.sqrt(disk[lebt]))
    tmax = np.where(lebt, -bb + np.sqrt(np.maximum(disk, 0)), 0)
    treffer = -np.ones(n, int)
    for _ in range(160):
        idx = np.nonzero(lebt)[0]
        if not len(idx):
            break
        P = O[idx] + t[idx, None] * BLICK
        D = np.stack([f.abstand(P) for f in formen])
        j = np.argmin(D, axis=0)
        d = D[j, np.arange(len(idx))]
        hit = d < 0.01
        treffer[idx[hit]] = j[hit]
        t[idx] += np.maximum(d * 0.7, 0.004)
        lebt[idx[hit]] = False
        lebt[idx[t[idx] > tmax[idx]]] = False
    ok = np.nonzero(treffer >= 0)[0]
    if not len(ok):
        return leer
    P = O[ok] + t[ok, None] * BLICK
    N = np.zeros_like(P)
    e = 0.12
    for j in np.unique(treffer[ok]):
        m = treffer[ok] == j
        f = formen[j]
        q = P[m]
        g = np.stack([f.abstand(q + e * a) - f.abstand(q - e * a) for a in np.eye(3)], axis=1)
        N[m] = g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
    lam = np.clip(N @ LICHT, 0, 1)
    sp = np.clip(N @ GLANZ_H, 0, 1) ** 18
    yy, xx = py.ravel()[ok], px.ravel()[ok]
    form[yy, xx] = treffer[ok]
    hell[yy, xx] = 0.28 + 0.72 * lam
    glanz[yy, xx] = sp
    zu[yy, xx] = np.clip(-(N @ BLICK), 0, 1)
    tiefe[yy, xx] = t[ok]
    return leer
