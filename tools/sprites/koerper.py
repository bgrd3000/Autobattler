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
  gestalt  Körperbau aus GESTALT (gestalt.py): 'elf' (Vorgabe), 'mensch', 'zwerg', 'ork', 'echse', 'ratte', 'holz',
           Riesen und Wesen – Beinlänge, Größe, Breite, Kopfform, Schwanz
  bart     'kurz' | 'lang' | 'zopf' (Zwerge, Barbaren); schild: True | 'rund' | 'drachen' | 'turm'
"""
import math
import numpy as np
from raster import ell, kugel, kapsel, kasten, dreh_x, dreh_y, dreh_z, norm, skaliere
from waffen import waffe
from haltung import haltung
import gestalt as gs
import helme

SCHULTER = 2.75
HUEFTE = 1.35
HUEFT_Z = 11.2  # Hüfthöhe des Elfen; andere Gestalten: × bein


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


def _arm(schulter, ziel, k, stoff_ober, stoff_unter, hand, puff=False, dick=1.0):
    pol = np.asarray(schulter) + np.array([k * 5.0, -3.0, -5.0])
    ell_, h = gelenk(schulter, ziel, 4.4, 4.2, pol)
    F = [kapsel(schulter, ell_, 1.0 * dick, stoff_ober, 0.85 * dick), kapsel(ell_, h, 0.85 * dick, stoff_unter, 0.7 * dick),
         kugel(h, 0.72 * dick, hand)]
    if puff:
        m = (np.asarray(schulter) + ell_) / 2
        F += [ell(m, (1.55, 1.45, 1.7), 'stoff'), ell(m + np.array([k * 0.4, 0, 0]), (1.3, 1.5, 0.35), 'saum')]
    return F


def _bein(huefte, fuss, k, stoff, stiefel, f=1.0, dick=1.0):
    knie, ende = gelenk(huefte, fuss, 5.6 * f, 5.3 * f, np.asarray(huefte) + np.array([k * 0.6, 8.0, -4.0]))
    return [kapsel(huefte, knie, 1.3 * dick, stoff, 1.05 * dick), kapsel(knie, ende, 1.0 * dick, stiefel, 0.78 * dick),
            ell(ende + np.array([0, 0.8, -0.35]), (0.85 * dick, 1.55, 0.6), stiefel)]


def _beine(spec, schritt, sitz, g):
    voll = spec.get('ruestung') == 'voll'
    stoff = 'metall' if voll else spec.get('beine', 'weiss')
    stiefel = 'metall' if voll else spec.get('stiefel', 'leder')
    f, dick = g['bein'], g.get('beindick', 1.0 if g['breit'] <= 1.1 else 1.15)
    hz = HUEFT_Z * f
    F = []
    for k in (-1, 1):
        h = np.array([k * HUEFTE * max(1.0, g['breit'] * 0.9), 0, hz])
        if sitz is not None:  # gespreizt über dem Reittier
            knie = h + np.array([k * 2.3, 1.6, -3.4 * f])
            fuss = knie + np.array([k * 0.2, -1.2, -4.0 * f])
            F += [kapsel(h, knie, 1.3 * dick, stoff, 1.05 * dick), kapsel(knie, fuss, 1.0 * dick, stiefel, 0.8 * dick),
                  ell(fuss + np.array([0, 0.7, -0.2]), (0.8, 1.4, 0.55), stiefel)]
            continue
        if schritt == 'ausfall':
            y = 4.2 if k > 0 else -3.2
            fuss = np.array([k * 1.6, y * f, 0.75])
        else:
            y = 2.6 * schritt * (-k) * f  # +1: linkes Bein vorn
            fuss = np.array([k * 1.5 * max(1.0, g['breit'] * 0.9), y, 0.75 + (0.7 * f if y < -0.5 else 0)])
        F += _bein(h, fuss, k, stoff, stiefel, f, dick)
    return F


def _rumpf(spec, g, dz):
    """Rumpf in Elfenmaßen; dz: so weit rückt er später nach unten (kurze Beine) – Robensäume gleichen das aus."""
    r = spec.get('ruestung', 'stoff')
    br = g['breit']
    F = [ell((0, 0, 11.9), (2.2 * br, 1.5 * br, 1.6), 'metall' if r == 'voll' else spec.get('beine', 'weiss'))]
    if r == 'robe':
        F += [ell((0, 0, 15.6), (2.6, 1.7, 3.9), 'stoff'),
              kapsel((0, 0, 14.0), (0, 0, 2.2 + dz), 2.1, 'stoff', 3.3),
              ell((0, 0, 1.6 + dz), (3.45, 3.45, 0.55), 'saum'),
              kapsel((0, 1.7, 18.0), (0, 1.9, 4.0 + dz), 0.55, 'saum', 0.75)]
        if br > 1.0:
            F.append(ell((0, 0.2, 15.4), (2.75 * br, 1.9 * br, 3.2), 'stoff'))
        return F
    F.append(ell((0, 0, 13.4), (2.75, 1.9, 3.0), 'stoff'))
    if spec.get('robe'):  # lange Robe bis zu den Knöcheln, Saum unten
        F += [kapsel((0, 0, 12.6), (0, 0, 2.0 + dz), 2.35, 'stoff', 3.1),
              ell((0, 0, 1.5 + dz), (3.2, 3.2, 0.5), 'saum'),
              kapsel((0, 1.75, 12.0), (0, 2.4, 2.2 + dz), 0.5, 'saum', 0.7)]
    else:
        F += [kapsel((0, 0, 12.6), (0, 0, 9.6 + dz * 0.4), 2.35 * max(1, br * 0.95), 'stoff', 2.75 * max(1, br * 0.95)),
              ell((0, 0, 10.0 + dz * 0.4), (2.85 * max(1, br * 0.95), 2.85 * max(1, br * 0.95), 0.45), 'saum')]
    torso = 'metall' if r in ('halb', 'voll') else 'stoff'
    if r == 'nackt':
        torso = 'haut'
    if br > 1.0:  # breiter Brustkorb (Zwerge, Orks, Riesen)
        F.append(ell((0, 0.15, 16.0), (2.75 * br, 1.95 * br, 2.9), torso))
    if r in ('halb', 'voll'):
        F += [ell((0, 0.1, 16.5), (2.65, 1.85, 2.5), 'metall'),
              ell((0, 0, 18.1), (3.0 * br, 1.6 * br, 1.0), 'metall')]  # Schulterstücke
        if spec.get('wappen', True):
            F.append(ell((0, 1.85 * max(1, br * 0.98), 16.4), (0.7, 0.25, 0.9), 'gold'))
    if spec.get('zacken'):  # gezackte Schulterstücke mit Goldkante (Dunkelelfen)
        for k in (-1, 1):
            F += [ell((k * 2.7, 0, 18.4), (1.5, 1.4, 0.8), 'metall'), ell((k * 2.7, 0, 18.1), (1.6, 1.5, 0.3), 'gold')]
            F += [kapsel((k * 3.0, -0.2 + d, 18.8), (k * 4.4, -0.4 + d * 1.2, 20.0), 0.35, 'metall', 0.06) for d in (-0.7, 0.7)]
    elif r == 'nackt':
        F.append(ell((0, 0, 16.4), (2.6, 1.7, 2.6), 'haut'))
    else:
        F.append(ell((0, 0, 16.4), (2.6, 1.7, 2.6), 'stoff'))
    if spec.get('wappenrock'):  # Waffenrock über der Rüstung, vorn mit Saum (Orkritter)
        F += [kasten((0, 1.9 * br, 13.0), (1.9 * br, 0.25, 4.2), 'stoff', rund=0.2),
              kasten((0, 2.0 * br, 9.2), (1.95 * br, 0.22, 0.3), 'saum', rund=0.1),
              ell((0, 2.15 * br, 14.6), (0.8, 0.2, 1.0), spec['wappenrock'] if isinstance(spec['wappenrock'], str) else 'saum')]
    if spec.get('fellumhang'):
        F.append(ell((0, -0.6, 18.4), (3.3 * br, 2.3 * br, 1.2), 'fell'))
    if 'bandelier' in spec.get('extra', ()):
        F.append(kapsel((-2.2, 0.9, 18.2), (2.3, 1.0, 12.8), 0.45, 'leder'))
        F += [kugel((-1.2 + i * 0.95, 1.65, 17.0 - i * 1.0), 0.38, 'gold') for i in range(4)]
    if 'koecher' in spec.get('extra', ()):
        F += [kapsel((-1.6, -2.1, 13.5), (1.4, -2.3, 19.8), 0.9, 'leder', 1.0)]
        F += [kapsel((1.4 + i * 0.4, -2.3, 19.6), (1.9 + i * 0.5, -2.5, 21.6), 0.3, 'feder', 0.25) for i in range(3)]
    if 'lumpen' in spec.get('extra', ()):  # abgewrackt (Moorbrut, Florens 10.12.): Fetzen, Flicken, Verband
        for i, (x, y, l) in enumerate(((-1.9, 0.9, 3.4), (-0.7, 1.55, 2.4), (0.6, 1.6, 3.8), (1.8, 1.0, 2.0),
                                       (2.1, -0.8, 3.0), (0.2, -1.6, 2.6), (-1.8, -1.1, 3.6))):
            F.append(kasten((x, y, 11.6 - l / 2 - dz), (0.38, 0.12, l / 2), 'stoff' if i % 3 else 'leder',
                            dreh_z(math.atan2(y, x) + math.pi / 2) @ dreh_x(0.12 * (1 if y > 0 else -1)), 0.05))
        F += [kasten((0.9, 1.55, 15.4), (0.55, 0.15, 0.5), 'leder', dreh_z(0.3), 0.05),  # Flicken
              kasten((-0.2, 1.45, 16.6), (2.6, 0.16, 0.3), 'verband', dreh_y(0.6), 0.1)]  # schräger Verband über der Brust
    if 'bemalt' in spec.get('extra', ()):  # Kriegsbemalung auf nackter Brust
        F += [kasten((k * 0.9, 1.75, 16.6), (0.3, 0.15, 1.6), 'farbe', rund=0.1) for k in (-1, 1)]
    return F


def _kopf(spec, g, bild):
    helm = spec.get('helm')
    F = [kapsel((0, 0, 18.9), (0, 0.1, 20.4), 0.8 * max(1, g['breit'] * 0.9), 'haut')]
    F += gs.KOEPFE[g['kopf']](spec, g)
    ohren = spec.get('ohren', g['ohren'])
    if ohren is True:
        F += [kapsel((k * 1.7, 0, 22.0), (k * 2.9, -0.7, 23.2), 0.42, 'haut', 0.1) for k in (-1, 1)]
    elif ohren == 'ork':
        F += [kapsel((k * 1.9, 0.2, 22.2), (k * 3.0, 0.0, 22.6), 0.45, 'haut', 0.12) for k in (-1, 1)]
    if g['kopf'] in gs.OFFEN and helm not in helme.BEDECKT:
        if spec.get('kahl') is not True:
            F.append(ell((0, -0.4, 22.5), (1.95, 1.8, 2.1), 'haar'))
        if spec.get('haar', g['kopf'] == 'mensch' and g is not None and g.get('bart') is None):
            F.append(kapsel((0, -1.5, 21.6), (0, -1.9, 17.8), 1.35, 'haar', 1.0))
    b = spec.get('bart', g.get('bart'))
    if b:
        F += gs.bart(b)
    H = helme.helm(spec)
    if spec.get('schief') and H:  # schief sitzender, verbeulter Helm
        R = dreh_y(spec['schief'])
        p = np.array([0, 0, 22.0])
        H = [f.bewegt(R, p - R @ p) for f in H]
    F += H
    if g['buckel']:
        F = [f.bewegt(np.eye(3), np.array([0, g['buckel'] * 0.8, -g['buckel'] * 0.55])) for f in F]
    return F


def _schild(art, links):
    if art == 'rund':  # Rundschild mit Buckel (Barbaren, Zwerge)
        c = links + np.array([0.3, 1.2, 0.4])
        R = dreh_z(0.3)
        return [ell(c, (3.1, 0.45, 3.1), 'holz', R), ell(c + R @ np.array([0, 0.22, 0]), (2.75, 0.4, 2.75), 'stoff', R),
                ell(c + R @ np.array([0, 0.5, 0]), (0.85, 0.4, 0.85), 'metall', R)]
    if art == 'drachen':  # Drachenschild der Ritter: oben breit, unten spitz
        c = links + np.array([0.2, 1.1, -0.4])
        R = dreh_z(0.3)
        return [ell(c + R @ np.array([0, 0, 1.2]), (2.6, 0.45, 2.4), 'metall', R),
                kapsel(c + R @ np.array([0, 0, 0.5]), c + R @ np.array([0, 0, -3.8]), 1.9, 'metall', 0.2),
                ell(c + R @ np.array([0, 0.25, 1.2]), (2.25, 0.42, 2.05), 'stoff', R),
                kapsel(c + R @ np.array([0, 0.25, 0.5]), c + R @ np.array([0, 0.25, -3.4]), 1.6, 'stoff', 0.15),
                kasten(c + R @ np.array([0, 0.5, -0.4]), (0.3, 0.2, 2.6), 'saum', R, 0.1)]
    if art == 'turm':  # Pavese / Turmschild: groß und eckig
        c = links + np.array([0.2, 1.3, -1.2])
        R = dreh_z(0.25)
        return [kasten(c, (2.9, 0.4, 5.2), 'holz', R, 0.35), kasten(c + R @ np.array([0, 0.25, 0]), (2.5, 0.35, 4.8), 'stoff', R, 0.3),
                kasten(c + R @ np.array([0, 0.5, 0]), (0.35, 0.25, 4.4), 'saum', R, 0.1)]
    c = links + np.array([0.2, 1.0, 0.6])
    R = dreh_z(0.35)
    return [ell(c, (2.9, 0.45, 3.6), 'metall', R), ell(c + R @ np.array([0, 0.25, 0]), (2.45, 0.42, 3.15), 'stoff', R),
            ell(c + R @ np.array([0, 0.55, 0.2]), (0.75, 0.35, 0.95), 'gold', R)]


def mensch(spec, bild, sitz=None, ohne_beine=False):
    g = gs.gestalt(spec)
    hz = HUEFT_Z * g['bein']
    dz = HUEFT_Z - hz  # Oberkörper rückt um so viel tiefer
    H = haltung(spec.get('waffe', 'keine'), bild, spec.get('schild'))
    voll = spec.get('ruestung') == 'voll'
    hand = 'metall' if voll else 'haut'
    arm_o = 'metall' if voll else ('haut' if spec.get('ruestung') == 'nackt' else spec.get('arm', 'stoff'))
    puff = 'puff' in spec.get('extra', ())
    dick = 1.0 if g['breit'] <= 1.1 else 1.0 + (g['breit'] - 1.0) * 0.6
    F = _rumpf(spec, g, dz) + _kopf(spec, g, bild)
    # rechter Arm und Waffe
    G = np.asarray(H['G'], float)
    sw = SCHULTER * max(1.0, g['breit'] * 0.92)
    sr, sl = np.array([sw, 0, 18.4]), np.array([-sw, 0, 18.4])
    F += _arm(sr, G, 1, arm_o, arm_o, hand, puff, dick)
    if spec.get('waffe'):
        F += waffe(spec['waffe'], G, H['u'], H['w'], bild, spec.get('waffe_st'))
    links = G + norm(H['u']) * H['off'] if H['off'] is not None else np.asarray(H['links'], float)
    F += _arm(sl, links, -1, arm_o, arm_o, hand, puff, dick)
    if spec.get('schild'):
        F += _schild(spec['schild'], links)
    if 'dolch' in spec.get('extra', ()):
        F += waffe('dolch', links, (0, 0.6, 1), (1, 0, 0), bild)
    if 'zweitwaffe' in spec:  # zweite Waffe in der linken Hand (Klingentänzer, Berserker)
        F += waffe(spec['zweitwaffe'], links, (0.3, 0.5, 1) if bild in (0, 1, 2, 6) else (-0.2, 1, 0.3), (-1, 0, 0), bild)
    if spec.get('umhang') and spec.get('umhang_weht'):  # langer, nach hinten wehender Umhang (Dunkelelfen-Reiter, Florens 10.12.)
        wel = (0.0, 0.25, -0.2, 0.1, 0.3, 0.3, 0.0, 0.15, -0.1)[bild % 9]
        p = np.array([0, -2.0 * max(1, g['breit'] * 0.95), 18.6])
        for i, (lang, kipp) in enumerate(((3.0, 0.55), (3.2, 0.95 + wel), (3.2, 1.25 - wel), (2.6, 1.45 + wel))):
            R = dreh_x(kipp)
            breite = 2.6 + i * 0.35
            F.append(kasten(p + R @ np.array([0, 0, -lang / 2]), (breite, 0.22, lang / 2 + 0.15), spec['umhang'], R, 0.15))
            p = p + R @ np.array([0, 0, -lang])
    elif spec.get('umhang'):
        F.append(kasten((0, -2.05 * max(1, g['breit'] * 0.95), 13.6), (2.7 * max(1, g['breit'] * 0.9), 0.25, 5.0), spec['umhang'], dreh_x(-0.14), 0.2))
    if spec.get('fluegel_ruecken'):  # Flügel am Rücken (Harpyien)
        from reittiere import fluegel, _schlag
        a = _schlag(bild)
        for k in (-1, 1):
            F += fluegel(k, (k * 1.6, -1.4, 18.0), a, 5.0, 6.0, 3.4, spec['fluegel_ruecken'], spec['fluegel_ruecken'])
    if spec.get('wuchs'):  # Äste, Laub und Moos (Baumriesen)
        F += gs.wuchs(g, bild)
    if dz:
        F = _verschiebe(F, np.array([0, 0, -dz]))
    if g.get('schwanz'):
        F += gs.schwanz(g['schwanz'], bild)
    beine = [] if ohne_beine else _beine(spec, H['schritt'] if sitz is None else 0, sitz, g)
    if sitz is not None:
        t = np.asarray(sitz, float) - np.array([0, 0, hz * g['gross']])
        F = _verschiebe(skaliere(F + beine, g['gross']), t)
    else:
        F = skaliere(F + beine, g['gross']) if g['gross'] != 1.0 else F + beine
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
