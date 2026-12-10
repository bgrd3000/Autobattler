"""Pixel-Sprites · Menschengestalt (Elfen, Menschen …) mit Rüstung, Helm und Waffe.

mensch(spec, bild, sitz=None) → Formen. Gestalt etwa 25 Pixel hoch, Kopf ≈ 1/5,5 – realistischer als Chibi,
aber mit etwas größerem Kopf, damit Helm und Gesicht in Feldgröße lesbar bleiben.
Blick nach +y, rechte Hand bei +x. sitz = Sattelpunkt (x, y, z) eines Reittiers: Oberkörper sitzt dort, Beine gespreizt.

spec (aus voelker/<kürzel>.py):
  waffe    Name aus waffen.WAFFEN; waffe_st: Zusätze (z. B. {'lauf': 'gold'})
  ruestung 'stoff' | 'halb' (Brustharnisch) | 'voll' (Plattenharnisch) | 'robe'
  helm     None | 'elfenhelm' | 'hochhelm' | 'morion' | 'federhut' | 'kapuze' | 'magierhut' | 'krone' | 'barett'
  robe     lange Robe bis zu den Knöcheln unter der Rüstung (Warhammer-Hochelfen)
  busch    Stoff des Helmbuschs/der Feder; umhang: Stoff des Umhangs; schild: True
  extra    Liste: 'puff' (Puffärmel), 'bandelier', 'gabel' (Gabelstütze), 'dolch' (linke Hand), 'kronhut'
  ohren    spitze Ohren (Elfen); haar: langes Haar über den Rücken
"""
import numpy as np
from raster import ell, kugel, kapsel, kasten, dreh_x, dreh_z, norm
from waffen import waffe
from haltung import haltung

SCHULTER = 2.75
HUEFTE = 1.35


def gelenk(a, ziel, l1, l2, pol):
    """Zwei Knochen (z. B. Oberarm, Unterarm): Lage des Gelenks zwischen a und ziel, gebeugt Richtung pol."""
    a, ziel, pol = (np.asarray(x, float) for x in (a, ziel, pol))
    d = ziel - a
    dist = float(np.clip(np.linalg.norm(d), abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3))
    r = norm(d)
    x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = np.sqrt(max(l1 * l1 - x * x, 0))
    pp = pol - a
    senk = norm(pp - np.dot(pp, r) * r)
    ende = a + r * dist
    return a + r * x + senk * h, ende


def _arm(schulter, ziel, k, stoff_ober, stoff_unter, hand, puff=False):
    pol = np.asarray(schulter) + np.array([k * 5.0, -3.0, -5.0])
    ell_, h = gelenk(schulter, ziel, 4.4, 4.2, pol)
    F = [kapsel(schulter, ell_, 1.0, stoff_ober, 0.85), kapsel(ell_, h, 0.85, stoff_unter, 0.7), kugel(h, 0.72, hand)]
    if puff:
        m = (np.asarray(schulter) + ell_) / 2
        F += [ell(m, (1.55, 1.45, 1.7), 'stoff'), ell(m + np.array([k * 0.4, 0, 0]), (1.3, 1.5, 0.35), 'saum')]
    return F


def _bein(huefte, fuss, k, stoff, stiefel):
    knie, ende = gelenk(huefte, fuss, 5.6, 5.3, np.asarray(huefte) + np.array([k * 0.6, 8.0, -4.0]))
    return [kapsel(huefte, knie, 1.3, stoff, 1.05), kapsel(knie, ende, 1.0, stiefel, 0.78),
            ell(ende + np.array([0, 0.8, -0.35]), (0.85, 1.55, 0.6), stiefel)]


def _beine(spec, schritt, sitz):
    voll = spec.get('ruestung') == 'voll'
    stoff = 'metall' if voll else spec.get('beine', 'weiss')
    stiefel = 'metall' if voll else spec.get('stiefel', 'leder')
    F = []
    for k in (-1, 1):
        h = np.array([k * HUEFTE, 0, 11.2])
        if sitz is not None:  # gespreizt über dem Reittier
            knie = h + np.array([k * 2.3, 1.6, -3.4])
            fuss = knie + np.array([k * 0.2, -1.2, -4.0])
            F += [kapsel(h, knie, 1.3, stoff, 1.05), kapsel(knie, fuss, 1.0, stiefel, 0.8),
                  ell(fuss + np.array([0, 0.7, -0.2]), (0.8, 1.4, 0.55), stiefel)]
            continue
        if schritt == 'ausfall':
            y = 4.2 if k > 0 else -3.2
            fuss = np.array([k * 1.6, y, 0.75])
        else:
            y = 2.6 * schritt * (-k)  # +1: linkes Bein vorn
            fuss = np.array([k * 1.5, y, 0.75 + (0.7 if y < -0.5 else 0)])
        F += _bein(h, fuss, k, stoff, stiefel)
    return F


def _rumpf(spec):
    r = spec.get('ruestung', 'stoff')
    F = [ell((0, 0, 11.9), (2.2, 1.5, 1.6), 'metall' if r == 'voll' else spec.get('beine', 'weiss'))]
    if r == 'robe':
        F += [ell((0, 0, 15.6), (2.6, 1.7, 3.9), 'stoff'),
              kapsel((0, 0, 14.0), (0, 0, 2.2), 2.1, 'stoff', 3.3),
              ell((0, 0, 1.6), (3.45, 3.45, 0.55), 'saum'),
              kapsel((0, 1.7, 18.0), (0, 1.9, 4.0), 0.55, 'saum', 0.75)]
        return F
    F.append(ell((0, 0, 13.4), (2.75, 1.9, 3.0), 'stoff'))
    if spec.get('robe'):  # lange Robe bis zu den Knöcheln, Saum unten
        F += [kapsel((0, 0, 12.6), (0, 0, 2.0), 2.35, 'stoff', 3.1),
              ell((0, 0, 1.5), (3.2, 3.2, 0.5), 'saum'),
              kapsel((0, 1.75, 12.0), (0, 2.4, 2.2), 0.5, 'saum', 0.7)]
    else:
        F += [kapsel((0, 0, 12.6), (0, 0, 9.6), 2.35, 'stoff', 2.75),
              ell((0, 0, 10.0), (2.85, 2.85, 0.45), 'saum')]
    if r in ('halb', 'voll'):
        F += [ell((0, 0.1, 16.5), (2.65, 1.85, 2.5), 'metall'),
              ell((0, 0, 18.1), (3.0, 1.6, 1.0), 'metall')]  # Schulterstücke
        if spec.get('wappen', True):
            F.append(ell((0, 1.85, 16.4), (0.7, 0.25, 0.9), 'gold'))
    else:
        F.append(ell((0, 0, 16.4), (2.6, 1.7, 2.6), 'stoff'))
    if 'bandelier' in spec.get('extra', ()):
        F.append(kapsel((-2.2, 0.9, 18.2), (2.3, 1.0, 12.8), 0.45, 'leder'))
        F += [kugel((-1.2 + i * 0.95, 1.65, 17.0 - i * 1.0), 0.38, 'gold') for i in range(4)]
    return F


def _kopf(spec):
    helm = spec.get('helm')
    F = [kapsel((0, 0, 18.9), (0, 0.1, 20.4), 0.8, 'haut'),
         ell((0, 0.15, 21.9), (1.85, 1.95, 2.25), 'haut'),
         kugel((-0.7, 1.88, 22.0), 0.36, 'auge'), kugel((0.7, 1.88, 22.0), 0.36, 'auge')]
    if spec.get('ohren', True):
        F += [kapsel((k * 1.7, 0, 22.0), (k * 2.9, -0.7, 23.2), 0.42, 'haut', 0.1) for k in (-1, 1)]
    offen = helm not in ('kapuze', 'magierhut')
    if offen:
        F.append(ell((0, -0.4, 22.5), (1.95, 1.8, 2.1), 'haar'))
        if spec.get('haar', True):
            F.append(kapsel((0, -1.5, 21.6), (0, -1.9, 17.8), 1.35, 'haar', 1.0))
    busch = spec.get('busch')
    if helm == 'elfenhelm':  # hoher, spitzer Helm mit Kamm und geschwungenen Wangenflügeln
        F += [ell((0, -0.3, 22.7), (2.1, 2.2, 2.3), 'metall'),
              kapsel((0, -0.4, 24.0), (0, -1.0, 28.8), 1.75, 'metall', 0.22),
              kasten((0, -1.3, 26.0), (0.26, 1.3, 2.7), 'gold', dreh_x(0.3), 0.15)]
        for k in (-1, 1):
            F += [kasten((k * 2.0, 0.4, 22.3), (0.25, 0.9, 1.5), 'metall', rund=0.15),
                  kapsel((k * 2.0, 0.0, 23.4), (k * 3.1, -1.4, 26.4), 0.5, 'gold', 0.12)]
        if busch:
            F.append(kapsel((0, -1.0, 28.4), (0, -4.0, 23.6), 0.75, busch, 0.4))
    elif helm == 'hochhelm':
        F += [ell((0, -0.55, 22.7), (2.1, 2.15, 2.3), 'metall'),
              kasten((0, -0.5, 24.7), (0.32, 1.6, 0.8), 'metall', rund=0.3),
              kapsel((-1.95, 0.6, 22.0), (-1.9, 1.3, 20.6), 0.4, 'metall'),
              kapsel((1.95, 0.6, 22.0), (1.9, 1.3, 20.6), 0.4, 'metall')]
        if busch:
            F.append(kapsel((0, -0.6, 25.4), (0, -3.4, 22.6), 0.85, busch, 0.5))
    elif helm == 'morion':
        F += [ell((0, -0.15, 23.2), (2.05, 2.25, 1.6), 'metall'),
              ell((0, 0, 22.7), (2.9, 3.3, 0.42), 'metall'),
              kasten((0, -0.1, 24.5), (0.3, 1.8, 0.65), 'metall', rund=0.25)]
        if busch:
            F.append(kapsel((0, -1.5, 24.6), (0, -3.0, 23.4), 0.6, busch, 0.4))
    elif helm == 'federhut':
        F += [ell((0, 0, 23.4), (3.3, 3.3, 0.42), spec.get('hut', 'dunkel')),
              ell((0, -0.2, 24.1), (1.75, 1.75, 1.1), spec.get('hut', 'dunkel'))]
        F.append(kapsel((1.0, -0.4, 24.4), (3.4, -2.6, 25.8), 0.75, busch or 'weiss', 0.3))
        if 'kronhut' in spec.get('extra', ()):
            F += [ell((0, -0.2, 24.6), (1.8, 1.8, 0.5), 'gold')] + [kugel((x, 1.3, 25.3), 0.42, 'gold') for x in (-0.9, 0, 0.9)]
    elif helm == 'kapuze':
        F += [ell((0, -0.45, 22.2), (2.3, 2.35, 2.55), spec.get('kapuze', 'stoff')),
              kapsel((0, -1.6, 23.6), (0, -3.0, 21.0), 0.9, spec.get('kapuze', 'stoff'), 0.4)]
    elif helm == 'magierhut':
        F += [ell((0, -0.3, 22.3), (2.15, 2.15, 2.3), spec.get('kapuze', 'akzent')),
              ell((0, 0, 23.7), (2.7, 2.7, 0.4), 'gold'),
              kapsel((0, -0.1, 24.0), (0, -1.0, 29.0), 1.75, spec.get('kapuze', 'akzent'), 0.25)]
    elif helm == 'krone':
        F += [ell((0, 0.05, 23.5), (1.95, 2.05, 0.55), 'gold')] + [kugel((x, y, 24.2), 0.45, 'gold') for x, y in ((0, 1.9), (-1.4, 1.2), (1.4, 1.2))]
    elif helm == 'barett':
        F += [ell((0.4, -0.2, 23.9), (2.55, 2.65, 0.8), spec.get('hut', 'dunkel'), dreh_x(0.15))]
        F.append(kapsel((1.2, -0.5, 24.4), (3.0, -2.4, 25.2), 0.65, busch or 'weiss', 0.25))
    return F


def mensch(spec, bild, sitz=None):
    H = haltung(spec['waffe'], bild, spec.get('schild'))
    voll = spec.get('ruestung') == 'voll'
    hand = 'metall' if voll else 'haut'
    arm_o = 'metall' if voll else spec.get('arm', 'stoff')
    puff = 'puff' in spec.get('extra', ())
    F = _rumpf(spec) + _kopf(spec)
    # rechter Arm und Waffe
    G = np.asarray(H['G'], float)
    sr, sl = np.array([SCHULTER, 0, 18.4]), np.array([-SCHULTER, 0, 18.4])
    F += _arm(sr, G, 1, arm_o, arm_o, hand, puff)
    F += waffe(spec['waffe'], G, H['u'], H['w'], bild, spec.get('waffe_st'))
    links = G + norm(H['u']) * H['off'] if H['off'] is not None else np.asarray(H['links'], float)
    F += _arm(sl, links, -1, arm_o, arm_o, hand, puff)
    if spec.get('schild'):
        c = links + np.array([0.2, 1.0, 0.6])
        R = dreh_z(0.35)
        F += [ell(c, (2.9, 0.45, 3.6), 'metall', R), ell(c + R @ np.array([0, 0.25, 0]), (2.45, 0.42, 3.15), 'stoff', R),
              ell(c + R @ np.array([0, 0.55, 0.2]), (0.75, 0.35, 0.95), 'gold', R)]
    if 'dolch' in spec.get('extra', ()):
        F += waffe('dolch', links, (0, 0.6, 1), (1, 0, 0), bild)
    if spec.get('umhang'):
        F.append(kasten((0, -2.05, 13.6), (2.7, 0.25, 5.0), spec['umhang'], dreh_x(-0.14), 0.2))
    if sitz is not None:
        F = _verschiebe(F, np.asarray(sitz, float) - np.array([0, 0, 11.2]))
    F += _beine(spec, H['schritt'], sitz) if sitz is None else _verschiebe(_beine(spec, 0, sitz), np.asarray(sitz, float) - np.array([0, 0, 11.2]))
    if 'gabel' in spec.get('extra', ()):
        F += _gabel(bild)
    return F


def _verschiebe(F, t):
    return [f.bewegt(np.eye(3), t) for f in F]


def _gabel(bild):
    """Gabelstütze der Hakenbüchsen: beim Schießen vor dem Schützen aufgestellt, sonst links getragen."""
    if bild in (5, 8):  # Schießen und Anlegen
        fuss, kopf = np.array([0.4, 8.6, 0]), np.array([0.6, 8.0, 17.4])
    else:
        fuss, kopf = np.array([-3.3, 1.2, 2.0]), np.array([-3.3, 1.6, 19.5])
    u = norm(kopf - fuss)
    return [kapsel(fuss, kopf, 0.36, 'holz'),
            kapsel(kopf, kopf + 1.4 * norm(u + np.array([0.6, 0, 0])), 0.3, 'metall'),
            kapsel(kopf, kopf + 1.4 * norm(u - np.array([0.6, 0, 0])), 0.3, 'metall')]
