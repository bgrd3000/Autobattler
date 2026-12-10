"""Pixel-Sprites · Helme und Kopfbedeckungen (für koerper.mensch). Kopf: Mitte (0, 0,15, 21,9), Blick nach +y.

helm(spec) → Formen. Felder: helm (Name aus HELME), busch (Stoff des Helmbuschs/der Feder), hut, kapuze, hoerner.
Je Volk eigene Formen nach Warhammer-Vorbild, aber eigene Zeichnung:
  Hochelfen elfenhelm (hoch, ohne Kamm und Flügel) · Dunkelelfen dunkelhelm (Klingenkamm, nach hinten gezogen) · Zwerge zwergenhelm (Nasenschutz,
  Wangenklappen, wahlweise Hörner) · Barbaren hoernerhelm, fell · Orks topfhelm (Kübelhelm mit Kamm/Hörnern) ·
  Echsen federkrone · Ratten spitzhelm · Hain geweih, dornenkrone · Menschen morion, eisenhut, hochhelm, kappe.
Neuer Helm: Funktion f(spec) → Formen und Eintrag in HELME.
"""
import numpy as np
from raster import ell, kugel, kapsel, kasten, dreh_x, dreh_y


def _busch(spec, a, b, r=0.75, r2=0.4):
    if not spec.get('busch'):
        return []
    if spec.get('wehend'):  # langer, nach hinten wehender Helmbusch (Ork-Ritter Stufe 3, Florens 10.12.)
        a = np.asarray(a, float)
        P = [a, a + np.array([0, -1.6, 1.6]), a + np.array([0.3, -4.2, 1.2]), a + np.array([0.8, -6.8, -0.6]),
             a + np.array([1.4, -8.8, -2.8])]
        rs = (r * 1.1, r * 1.15, r * 0.95, r * 0.7, 0.2)
        return [kapsel(P[i], P[i + 1], rs[i], spec['busch'], rs[i + 1]) for i in range(4)]
    return [kapsel(a, b, r, spec['busch'], r2)]


def elfenhelm(spec):
    """Hochelfen nach Florens' Vorlage (10.12., 22:24, Hochelfen-Erzmagier): eng anliegender Helm mit Stirnreif und
    Edelstein, vorn eine hohe, schmale Spitze, lange Wangenschirme; das lange Haar fällt hinten heraus.
    Ohne Kamm und ohne Flügel (22:21)."""
    F = [ell((0, -0.25, 22.8), (2.05, 2.15, 2.2), 'metall'),
         ell((0, 0.05, 23.1), (2.12, 2.22, 0.38), 'gold'),  # Stirnreif
         kugel((0, 2.1, 23.4), 0.4, 'akzent'),
         kapsel((0, 1.55, 23.5), (0, 1.1, 27.6), 0.75, 'gold', 0.08)]  # hohe Spitze über der Stirn
    F += [kasten((k * 1.95, 0.75, 21.4), (0.26, 0.85, 1.7), 'metall', dreh_x(-0.12), 0.15) for k in (-1, 1)]
    return F + _busch(spec, (0, -1.2, 24.6), (0, -3.8, 21.0))


def hochhelm(spec):
    F = [ell((0, -0.55, 22.7), (2.1, 2.15, 2.3), 'metall'),
         kasten((0, -0.5, 24.7), (0.32, 1.6, 0.8), 'metall', rund=0.3),
         kapsel((-1.95, 0.6, 22.0), (-1.9, 1.3, 20.6), 0.4, 'metall'),
         kapsel((1.95, 0.6, 22.0), (1.9, 1.3, 20.6), 0.4, 'metall')]
    return F + _busch(spec, (0, -0.6, 25.4), (0, -3.4, 22.6), 0.85, 0.5)


def morion(spec):
    F = [ell((0, -0.15, 23.2), (2.05, 2.25, 1.6), 'metall'),
         ell((0, 0, 22.7), (2.9, 3.3, 0.42), 'metall'),
         kasten((0, -0.1, 24.5), (0.3, 1.8, 0.65), 'metall', rund=0.25)]
    return F + _busch(spec, (0, -1.5, 24.6), (0, -3.0, 23.4), 0.6, 0.4)


def federhut(spec):
    F = [ell((0, 0, 23.4), (3.3, 3.3, 0.42), spec.get('hut', 'dunkel')),
         ell((0, -0.2, 24.1), (1.75, 1.75, 1.1), spec.get('hut', 'dunkel'))]
    F.append(kapsel((1.0, -0.4, 24.4), (3.4, -2.6, 25.8), 0.75, spec.get('busch') or 'weiss', 0.3))
    if 'kronhut' in spec.get('extra', ()):
        F += [ell((0, -0.2, 24.6), (1.8, 1.8, 0.5), 'gold')] + [kugel((x, 1.3, 25.3), 0.42, 'gold') for x in (-0.9, 0, 0.9)]
    return F


def kapuze(spec):
    return [ell((0, -0.45, 22.2), (2.3, 2.35, 2.55), spec.get('kapuze', 'stoff')),
            kapsel((0, -1.6, 23.6), (0, -3.0, 21.0), 0.9, spec.get('kapuze', 'stoff'), 0.4)]


def magierhut(spec):
    return [ell((0, -0.3, 22.3), (2.15, 2.15, 2.3), spec.get('kapuze', 'akzent')),
            ell((0, 0, 23.7), (2.7, 2.7, 0.4), 'gold'),
            kapsel((0, -0.1, 24.0), (0, -1.0, 29.0), 1.75, spec.get('kapuze', 'akzent'), 0.25)]


def krone(spec):
    return [ell((0, 0.05, 23.5), (1.95, 2.05, 0.55), 'gold')] + [kugel((x, y, 24.2), 0.45, 'gold') for x, y in ((0, 1.9), (-1.4, 1.2), (1.4, 1.2))]


def barett(spec):
    return [ell((0.4, -0.2, 23.9), (2.55, 2.65, 0.8), spec.get('hut', 'dunkel'), dreh_x(0.15)),
            kapsel((1.2, -0.5, 24.4), (3.0, -2.4, 25.2), 0.65, spec.get('busch') or 'weiss', 0.25)]


# ---------- weitere Völker ----------
def dunkelhelm(spec):
    """Dunkelelfen nach Florens' Vorlage (10.12., 22:27): schwarzer Helm mit Goldkante, darüber eine Krone aus Zacken
    und zwei große, nach außen und oben geschwungene Klingen; spitze Wangenstücke."""
    F = [ell((0, -0.25, 22.8), (2.05, 2.2, 2.25), 'metall'),
         ell((0, 0.05, 23.2), (2.12, 2.25, 0.35), 'gold'),
         kugel((0, 2.1, 23.5), 0.38, 'akzent')]
    for x in (-0.9, 0.0, 0.9):  # Zackenkrone
        F.append(kapsel((x, 0.3 - abs(x) * 0.3, 24.4), (x * 1.3, 0.0 - abs(x) * 0.3, 26.6 - abs(x) * 0.6), 0.42, 'gold', 0.06))
    for k in (-1, 1):
        a = np.array([k * 1.6, -0.2, 24.0])
        b = a + np.array([k * 2.0, -0.6, 1.6])
        c = b + np.array([k * 0.6, -0.5, 2.6])
        F += [kapsel(a, b, 0.5, 'metall', 0.4), kapsel(b, c, 0.4, 'gold', 0.06),
              kapsel((k * 2.0, 0.6, 22.8), (k * 1.7, 1.6, 20.2), 0.42, 'metall', 0.1)]
    return F + _busch(spec, (0, -1.4, 24.6), (0, -4.2, 20.6), 0.6, 0.3)


def zwergenhelm(spec):
    """Zwerge: runder Helm mit Stirnband, Nasenschutz und Wangenklappen; wahlweise Hörner oder Kamm."""
    F = [ell((0, -0.1, 23.0), (2.2, 2.3, 1.9), 'metall'),
         ell((0, 0, 22.4), (2.3, 2.4, 0.45), spec.get('band', 'gold')),
         kasten((0, 2.15, 21.6), (0.3, 0.25, 1.0), 'metall', rund=0.1)]
    F += [kasten((k * 2.0, 0.6, 21.2), (0.3, 0.9, 1.2), 'metall', rund=0.2) for k in (-1, 1)]
    if spec.get('hoerner'):
        for k in (-1, 1):
            F += [kapsel((k * 2.0, -0.2, 23.3), (k * 3.5, 0.2, 24.6), 0.55, 'horn', 0.4),
                  kapsel((k * 3.5, 0.2, 24.6), (k * 3.7, 0.9, 26.2), 0.4, 'horn', 0.08)]
    if spec.get('kamm'):
        F.append(kasten((0, -0.2, 25.0), (0.3, 1.8, 0.7), 'gold', rund=0.25))
    return F + _busch(spec, (0, -0.4, 24.8), (0, -3.0, 22.8), 0.8, 0.5)


def hoernerhelm(spec):
    """Barbaren: spitzer Eisenhelm mit Nasenschutz und großen, nach vorn gebogenen Hörnern."""
    F = [ell((0, -0.1, 23.0), (2.15, 2.25, 1.9), 'metall'),
         kapsel((0, -0.1, 24.2), (0, -0.3, 25.4), 1.2, 'metall', 0.2),
         kasten((0, 2.15, 21.8), (0.28, 0.22, 0.9), 'metall', rund=0.1)]
    for k in (-1, 1):
        F += [kapsel((k * 1.9, -0.2, 23.4), (k * 3.6, -0.6, 24.6), 0.6, 'horn', 0.45),
              kapsel((k * 3.6, -0.6, 24.6), (k * 3.9, 0.6, 26.4), 0.45, 'horn', 0.08)]
    return F


def fell(spec):
    """Barbaren: Tierfell über Kopf und Schultern, mit Ohren und Schnauze des Tieres über der Stirn."""
    F = [ell((0, -0.4, 22.9), (2.3, 2.4, 2.0), 'fell'),
         ell((0, 1.4, 23.4), (1.3, 1.1, 0.7), 'fell'),
         kapsel((0, -1.2, 22.5), (0, -2.0, 17.5), 2.2, 'fell', 1.6)]
    F += [ell((k * 1.4, -0.5, 24.7), (0.5, 0.35, 0.6), 'fell') for k in (-1, 1)]
    return F


def schaedel(spec):
    """Schamanen: Tierschädel als Helm, mit gebogenen Hörnern."""
    F = [ell((0, 0.3, 23.2), (2.0, 2.4, 1.6), 'knochen'),
         ell((0, 2.0, 22.8), (1.0, 1.3, 0.7), 'knochen'),
         kugel((-0.8, 1.9, 23.4), 0.35, 'dunkel'), kugel((0.8, 1.9, 23.4), 0.35, 'dunkel')]
    for k in (-1, 1):
        F += [kapsel((k * 1.6, -0.2, 24.0), (k * 3.4, -1.6, 25.0), 0.5, 'horn', 0.35),
              kapsel((k * 3.4, -1.6, 25.0), (k * 3.0, -0.6, 27.0), 0.35, 'horn', 0.06)]
    return F


def topfhelm(spec):
    """Orkritter: Kübelhelm mit flachem Deckel, Sehschlitz und Atemlöchern; Kamm aus Hörnern, Krone oder Busch."""
    F = [kasten((0, 0.2, 22.6), (2.15, 2.2, 2.4), 'metall', rund=0.9),
         ell((0, 0.2, 24.95), (1.95, 2.0, 0.35), 'metall'),
         kasten((0, 2.35, 22.9), (1.5, 0.12, 0.22), 'dunkel'),  # Sehschlitz
         kasten((0, 2.35, 22.9), (0.22, 0.14, 1.6), 'metall', rund=0.1)]  # Mittelgrat
    if spec.get('hoerner'):
        for k in (-1, 1):
            F += [kapsel((k * 1.9, 0, 24.0), (k * 3.6, 0.2, 25.0), 0.55, 'horn', 0.4),
                  kapsel((k * 3.6, 0.2, 25.0), (k * 3.9, 0.4, 27.0), 0.4, 'horn', 0.08)]
    if spec.get('helmzier') == 'krone':
        F += [ell((0, 0.2, 25.4), (1.7, 1.75, 0.4), 'gold')] + [kugel((x, y, 25.9), 0.42, 'gold') for x, y in ((0, 1.6), (-1.2, 1.0), (1.2, 1.0))]
    elif spec.get('helmzier') == 'fluegel':
        F += [kasten((k * 1.6, -0.4, 26.4), (0.2, 1.0, 1.6), 'gold', dreh_y(-k * 0.4), 0.2) for k in (-1, 1)]
    return F + _busch(spec, (0, 0.2, 25.4), (0, -2.6, 27.2), 0.9, 0.5)


def eisenhut(spec):
    """Eisenhut: runde Kappe mit breiter, abfallender Krempe (Bogenschützen, Knechte)."""
    return [ell((0, 0, 23.3), (2.0, 2.1, 1.5), 'metall'),
            ell((0, 0, 22.9), (3.1, 3.2, 0.38), 'metall', dreh_x(0.05))] + _busch(spec, (0, -0.5, 24.6), (0, -2.4, 23.4), 0.5, 0.3)


def kappe(spec):
    return [ell((0, -0.2, 23.1), (2.05, 2.15, 1.5), spec.get('hut', 'leder'))] + _busch(spec, (0.8, -0.6, 24.2), (2.2, -2.2, 24.8), 0.5, 0.25)


def spitzhelm(spec):
    """Ratten: verbeulte Spitzhaube mit Nasal."""
    return [ell((0, 0.1, 23.1), (1.85, 2.0, 1.6), 'eisen'),
            kapsel((0, 0, 24.0), (0.3, -0.6, 26.0), 1.2, 'eisen', 0.15),
            kasten((0, 1.85, 22.2), (0.22, 0.2, 0.9), 'eisen', rund=0.1)]


def federkrone(spec):
    """Echsen: Stirnreif aus Gold mit einem Fächer langer Federn."""
    F = [ell((0, 0.3, 23.2), (1.8, 2.0, 0.45), 'gold'), kugel((0, 2.1, 23.3), 0.45, 'sonne')]
    for i in range(-2, 3):
        a = np.array([i * 0.7, -0.4, 23.6])
        F.append(kapsel(a, a + np.array([i * 0.9, -1.4, 3.6 - abs(i) * 0.5]), 0.45, spec.get('busch') or 'feder', 0.2))
    return F


def geweih(spec):
    """Hain: Geweih aus Totholz, mit Moos."""
    F = []
    for k in (-1, 1):
        a = np.array([k * 1.1, -0.2, 23.6])
        b = a + np.array([k * 2.0, -0.6, 2.6])
        c = b + np.array([k * 1.2, -0.4, 2.0])
        F += [kapsel(a, b, 0.42, 'horn', 0.32), kapsel(b, c, 0.32, 'horn', 0.1),
              kapsel(b, b + np.array([k * 0.2, 1.0, 1.4]), 0.28, 'horn', 0.08)]
    F.append(ell((0, -0.4, 23.8), (1.3, 1.2, 0.5), 'moos'))
    return F


def dornenkrone(spec):
    F = [ell((0, 0.1, 23.6), (1.95, 2.05, 0.45), 'rinde')]
    for a in range(7):
        w = a * 2 * np.pi / 7
        p = np.array([1.9 * np.cos(w), 0.1 + 2.0 * np.sin(w), 23.7])
        F.append(kapsel(p, p + np.array([0.4 * np.cos(w), 0.4 * np.sin(w), 1.3]), 0.25, 'rinde', 0.05))
    return F


HELME = {
    'elfenhelm': elfenhelm, 'hochhelm': hochhelm, 'morion': morion, 'federhut': federhut, 'kapuze': kapuze,
    'magierhut': magierhut, 'krone': krone, 'barett': barett,
    'dunkelhelm': dunkelhelm, 'zwergenhelm': zwergenhelm, 'hoernerhelm': hoernerhelm, 'fell': fell, 'schaedel': schaedel,
    'topfhelm': topfhelm, 'eisenhut': eisenhut, 'kappe': kappe, 'spitzhelm': spitzhelm, 'federkrone': federkrone,
    'geweih': geweih, 'dornenkrone': dornenkrone,
}
BEDECKT = {'kapuze', 'magierhut', 'fell', 'topfhelm', 'schaedel'}  # ohne sichtbares Haar


def helm(spec):
    h = spec.get('helm')
    return HELME[h](spec) if h else []
