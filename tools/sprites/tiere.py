"""Pixel-Sprites · Tiere und Reittiere aller Völker (ergänzt reittiere.py: Pferd, Adler, Phönix).

Jede Funktion f(bild, spec) → (Formen, sitz); sitz = Sattelpunkt für einen Reiter oder None. Blick nach +y.
Bilder: 0 Stehen · 1/2 Lauf (gestreckt/gesammelt) · 3 Ausholen (Kopf hoch) · 4 Zubeißen/Stoßen (nach vorn) · 5 wie 4
· 6 wie 0 (wird hingelegt) · 7 zwischen 4 und 0 · 8 geduckt. Trägt das Tier einen Reiter, bleibt es in 3–8 ruhig.

vierbeiner(bild, P) ist ein Baukasten für Vierbeiner: Hund, Wolf, Bär, Keiler, Hirsch, Stier, Säbelzahnkatze, Echsen …
P = Maße aus VIER (Rumpf, Beine, Hals, Kopf, Schnauze, Ohren, Hörner, Schwanz, Stoffe). Neues Tier: Eintrag in VIER.
Größen im Verhältnis zum Menschen (≈ 25 hoch): Hund Schulter ≈ 8, Bär ≈ 13, Keiler ≈ 11, Stier ≈ 15.
"""
import math
import numpy as np
from raster import ell, kugel, kapsel, kasten, zyl, dreh_x, dreh_y, dreh_z, bewege, skaliere
from reittiere import fluegel, _schlag, pferd

# Maße: L halbe Rumpflänge, H Rumpfmitte über dem Boden, B halbe Breite, T halbe Höhe, bl Beinlänge (Hüfte → Boden
# = H − T·0,6), bd Beindicke, hals (Länge, Neigung in Grad über waagrecht), kopf (rx, ry, rz), sn Schnauze (Länge, Radius)
VIER = {
    'hund': dict(L=3.6, H=6.2, B=1.6, T=1.9, bd=0.62, hals=(2.6, 40), kopf=(1.3, 1.5, 1.3), sn=(2.0, 0.7), ohren='spitz',
                 schwanz='duenn', stoff='fell'),
    'wolf': dict(L=4.0, H=8.2, B=1.9, T=2.1, bd=0.85, hals=(2.8, 40), kopf=(1.6, 1.8, 1.5), sn=(2.2, 0.85), ohren='spitz',
                 schwanz='buschig', stoff='fell', maehne=True),
    'baer': dict(gross=1.2, L=5.6, H=9.0, B=3.3, T=3.4, bd=1.35, hals=(2.4, 20), kopf=(2.0, 2.0, 1.9), sn=(1.8, 1.0), ohren='rund',
                 schwanz='stummel', stoff='fell', buckel=True),
    'keiler': dict(gross=1.45, L=5.0, H=7.6, B=2.7, T=3.0, bd=0.85, hals=(1.4, 5), kopf=(1.8, 2.2, 1.8), sn=(2.2, 0.95), ohren='spitz',
                   schwanz='duenn', stoff='fell', hauer=True, borsten=True),
    'hirsch': dict(gross=1.1, L=5.4, H=11.0, B=2.2, T=2.6, bd=0.62, hals=(5.0, 55), kopf=(1.3, 1.9, 1.3), sn=(1.6, 0.7), ohren='spitz',
                   schwanz='stummel', stoff='fell', hoerner='geweih'),
    'stier': dict(gross=1.5, L=6.0, H=10.0, B=3.0, T=3.5, bd=1.0, hals=(2.0, 10), kopf=(1.9, 2.3, 1.8), sn=(1.4, 1.1), ohren='spitz',
                  schwanz='duenn', stoff='fell', hoerner='stier', buckel=True),
    'katze': dict(gross=1.15, L=4.6, H=7.4, B=2.2, T=2.3, bd=0.95, hals=(2.2, 30), kopf=(1.7, 1.7, 1.5), sn=(1.2, 0.9), ohren='rund',
                  schwanz='duenn', stoff='fell', zaehne=True),
    'salamander': dict(L=5.0, H=3.2, B=2.0, T=1.6, bd=0.8, breit_beine=True, hals=(1.8, 10), kopf=(1.6, 2.2, 1.2), sn=(1.4, 0.9),
                       ohren=None, schwanz='lang', stoff='schuppe'),
    'hornechse': dict(gross=1.35, L=7.4, H=9.0, B=4.0, T=3.8, bd=1.6, hals=(1.4, 10), kopf=(2.6, 3.0, 2.2), sn=(2.0, 1.6), ohren=None,
                      schwanz='lang', stoff='schuppe', hoerner='horn3', kragen=True),
    'molch': dict(L=4.6, H=3.6, B=2.2, T=1.7, bd=0.8, breit_beine=True, hals=(1.4, 5), kopf=(1.9, 2.0, 1.1), sn=(1.0, 1.1),
                  ohren=None, schwanz='lang', stoff='schuppe'),
    'bock': dict(L=4.0, H=8.0, B=2.0, T=2.4, bd=0.7, hals=(2.6, 50), kopf=(1.3, 1.7, 1.3), sn=(1.4, 0.7), ohren='spitz',
                 schwanz='stummel', stoff='fell', hoerner='widder', bart=True),
}


def _bein(oben, huf, stoff, bd, huf_stoff, knick=0.9):
    knie = (oben + huf) / 2 + np.array([0, -knick, 0.3])
    return [kapsel(oben, knie, bd * 1.45, stoff, bd), kapsel(knie, huf, bd, stoff, bd * 0.8), kugel(huf, bd * 0.85, huf_stoff)]


def _flamme(c, stoff, takt, r):
    """Züngelnde Flamme (Leuchtstoff): Kern und nach hinten wehende Zunge, Höhe flackert mit dem Bild."""
    c = np.asarray(c, float)
    h = 2.6 + 0.9 * ((takt * 7) % 3) / 2
    return [kugel(c, r, stoff), kapsel(c, c + np.array([0, -h * 0.6, h]), r * 0.85, stoff, 0.06)]


def vierbeiner(bild, P, reiter=False):
    s = P.get('stoff', 'fell')
    L, H, B, T, bd = P['L'], P['H'], P['B'], P['T'], P['bd']
    kampf = 0 if reiter else bild
    hub = 0.5 if bild == 1 else 0.0
    duck = -0.9 if kampf == 8 else 0.0
    vor = {4: 1.4, 5: 1.4, 7: 0.6}.get(kampf, 0.0)
    z0 = H + hub + duck
    F = [ell((0, vor, z0), (B, L, T), s),
         ell((0, L * 0.62 + vor, z0 + T * 0.1), (B * 1.02, L * 0.42, T * 1.02), s),
         ell((0, -L * 0.6 + vor, z0), (B * 0.98, L * 0.42, T * 0.95), s)]
    if P.get('bauch'):
        F.append(ell((0, vor, z0 - T * 0.45), (B * 0.8, L * 0.8, T * 0.5), P['bauch']))
    if P.get('buckel'):
        F.append(ell((0, L * 0.45 + vor, z0 + T * 0.7), (B * 0.85, L * 0.35, T * 0.55), s))
    if P.get('borsten'):
        F += [kapsel((0, L * (0.6 - i * 0.3) + vor, z0 + T * 0.85), (0, L * (0.5 - i * 0.3) + vor, z0 + T * 1.25), 0.5, 'haar', 0.15)
              for i in range(4)]
    if P.get('maehne'):
        F.append(ell((0, L * 0.75 + vor, z0 + T * 0.35), (B * 1.15, L * 0.35, T * 1.1), 'fellhell'))
    # Beine
    bodenz = 0.5 * bd + 0.1
    hufe = []
    for vorn in (True, False):
        for k in (-1, 1):
            spreiz = B * 1.25 if P.get('breit_beine') else B * 0.55
            oben = np.array([k * B * 0.55, (L * 0.62 if vorn else -L * 0.62) + vor, z0 - T * 0.4])
            if bild == 1:
                huf = np.array([k * spreiz, oben[1] + (L * 0.5 if vorn else -L * 0.5), bodenz + 1.2])
            elif bild == 2:
                huf = np.array([k * spreiz, oben[1] + (-L * 0.25 if vorn else L * 0.3), bodenz + 0.8])
            else:
                huf = np.array([k * spreiz, oben[1] - vor * 0.6 + (0.2 if vorn else -0.2), bodenz])
            hufe.append(huf)
            if P.get('breit_beine'):  # Echsen: Beine seitlich ausgestellt
                mitte = np.array([k * (B + 1.0), (oben[1] + huf[1]) / 2, oben[2] * 0.7])
                F += [kapsel(oben, mitte, bd * 1.3, s, bd), kapsel(mitte, huf, bd, s, bd * 0.8), ell(huf, (bd * 1.2, bd * 1.6, bd * 0.6), s)]
            else:
                F += _bein(oben, huf, s, bd, P.get('huf', 'huf' if P.get('hoerner') in ('geweih', 'stier', 'widder') or P.get('hauer') else s))
    if P.get('flammen'):  # Geisterfeuer (Wilde Jagd, Florens 10.12.): Hufe und Rücken brennen in fahlem Licht
        for i, h in enumerate(hufe):
            F += _flamme(h + np.array([0, 0, 0.5]), P['flammen'], bild + i, 0.85)
        for i in range(4):
            F += _flamme(np.array([0.5 * (i % 2 - 0.5), L * (0.7 - i * 0.5) + vor, z0 + T * 0.9]), P['flammen'], bild + i, 1.0)
    # Hals und Kopf (um den Halsansatz gedreht: Ausholen hebt, Zubeißen senkt und streckt)
    hl, hw = P['hals']
    hw = math.radians(hw)
    ansatz = np.array([0, L * 0.85 + vor, z0 + T * 0.3])
    dreh = {3: 0.45, 4: -0.35, 5: -0.35, 7: -0.1, 8: -0.15}.get(kampf, 0.0)
    K = []
    ende = np.array([0, hl * math.cos(hw), hl * math.sin(hw)])
    rk, ry, rz = P['kopf']
    K.append(kapsel((0, 0, 0), ende, rz * 0.95, s, rz * 0.8))
    kc = ende + np.array([0, ry * 0.5, 0])
    K.append(ell(kc, (rk, ry, rz), s))
    snl, snr = P['sn']
    sp = kc + np.array([0, ry * 0.6 + snl, -rz * 0.25])
    K += [kapsel(kc + np.array([0, ry * 0.4, -rz * 0.15]), sp, snr * 1.1, s, snr),
          kugel(sp + np.array([0, snr * 0.3, snr * 0.2]), snr * 0.55, P.get('nase', 'dunkel')),
          kugel(kc + np.array([-rk * 0.6, ry * 0.55, rz * 0.35]), max(0.32, rk * 0.2), P.get('auge', 'auge')),
          kugel(kc + np.array([rk * 0.6, ry * 0.55, rz * 0.35]), max(0.32, rk * 0.2), P.get('auge', 'auge'))]
    if kampf in (4, 5):  # Maul auf
        K.append(kapsel(kc + np.array([0, ry * 0.3, -rz * 0.6]), sp + np.array([0, -0.4, -snr * 1.4]), snr * 0.7, s, snr * 0.5))
    oh = P.get('ohren')
    for k in (-1, 1):
        if oh == 'spitz':
            K.append(kapsel(kc + np.array([k * rk * 0.55, -ry * 0.2, rz * 0.7]), kc + np.array([k * rk * 0.8, -ry * 0.5, rz * 1.6]), 0.45, s, 0.1))
        elif oh == 'rund':
            K.append(ell(kc + np.array([k * rk * 0.7, -ry * 0.25, rz * 0.85]), (0.55, 0.3, 0.55), s))
    h = P.get('hoerner')
    if h == 'geweih':
        for k in (-1, 1):
            a = kc + np.array([k * rk * 0.5, -ry * 0.1, rz * 0.8])
            b = a + np.array([k * 1.8, -1.0, 3.0])
            c = b + np.array([k * 1.4, -0.6, 2.2])
            if P.get('flammen'):  # Geisterfeuer an den Geweihspitzen
                K += _flamme(c, P['flammen'], bild + k, 0.8)
            K += [kapsel(a, b, 0.4, P.get('geweih', 'horn'), 0.3), kapsel(b, c, 0.3, P.get('geweih', 'horn'), 0.1),
                  kapsel(b, b + np.array([k * 0.3, 1.3, 1.4]), 0.25, P.get('geweih', 'horn'), 0.08),
                  kapsel(a + (b - a) * 0.4, a + (b - a) * 0.4 + np.array([0, 1.2, 0.9]), 0.25, P.get('geweih', 'horn'), 0.08)]
    elif h == 'stier':
        for k in (-1, 1):
            a = kc + np.array([k * rk * 0.7, -ry * 0.2, rz * 0.6])
            K += [kapsel(a, a + np.array([k * 2.0, 0.4, 0.6]), 0.55, 'horn', 0.4),
                  kapsel(a + np.array([k * 2.0, 0.4, 0.6]), a + np.array([k * 2.4, 1.4, 1.8]), 0.4, 'horn', 0.08)]
    elif h == 'widder':
        for k in (-1, 1):
            a = kc + np.array([k * rk * 0.5, -ry * 0.2, rz * 0.7])
            pts = [a + np.array([k * (0.9 + 1.0 * math.sin(t)), -1.4 * math.cos(t) - 0.2, 0.9 * math.cos(t) - 0.4 * t]) for t in np.linspace(0, 3.3, 6)]
            K += [kapsel(p, q, 0.6 - 0.07 * i, 'horn', 0.53 - 0.07 * i) for i, (p, q) in enumerate(zip(pts[:-1], pts[1:]))]
    elif h == 'horn3':  # Hornechse: Nasenhorn und zwei Stirnhörner
        K += [kapsel(sp + np.array([0, -0.6, snr * 0.6]), sp + np.array([0, 0.4, snr + 2.4]), 0.7, 'horn', 0.1)]
        for k in (-1, 1):
            a = kc + np.array([k * rk * 0.5, ry * 0.1, rz * 0.7])
            K.append(kapsel(a, a + np.array([k * 0.4, 3.4, 2.0]), 0.6, 'horn', 0.1))
    if P.get('kragen'):
        K.append(ell(kc + np.array([0, -ry * 0.75, rz * 0.6]), (rk * 1.9, 0.6, rz * 1.7), P.get('kragenfarbe', 'akzent'), dreh_x(-0.5)))
    if P.get('hauer'):
        K += [kapsel(sp + np.array([k * snr * 0.8, -0.8, -0.2]), sp + np.array([k * snr * 1.5, -0.2, 1.3]), 0.36, 'horn', 0.08) for k in (-1, 1)]
    if P.get('zaehne'):  # Säbelzähne
        K += [kapsel(sp + np.array([k * snr * 0.5, -0.6, -snr * 0.4]), sp + np.array([k * snr * 0.5, -0.4, -snr * 0.4 - 2.2]), 0.32, 'knochen', 0.1)
              for k in (-1, 1)]
    if P.get('bart'):
        K.append(kapsel(sp + np.array([0, -0.8, -snr]), sp + np.array([0, -1.0, -snr - 1.6]), 0.4, s, 0.15))
    R = dreh_x(dreh)
    K = [f.bewegt(R, ansatz) for f in K]
    F += K
    # Schwanz
    sw = {1: 0.8, 2: -0.8}.get(bild, 0.0)
    hinten = np.array([0, -L * 0.95 + vor, z0 + T * 0.2])
    st = P.get('schwanz')
    if st == 'buschig':
        F += [kapsel(hinten, hinten + np.array([sw, -2.6, -2.2]), 0.7, s, 1.0), ell(hinten + np.array([sw, -3.3, -3.2]), (0.9, 1.1, 1.3), s)]
    elif st == 'duenn':
        F += [kapsel(hinten, hinten + np.array([sw, -1.6, -3.4]), 0.4, s, 0.25), kugel(hinten + np.array([sw, -1.7, -3.7]), 0.4, 'haar')]
    elif st == 'stummel':
        F.append(ell(hinten + np.array([0, -0.4, 0.2]), (0.6, 0.6, 0.6), s))
    elif st == 'lang':
        m = hinten + np.array([sw * 1.5, -L * 0.6, -T * 0.5])
        F += [kapsel(hinten, m, B * 0.6, s, B * 0.35), kapsel(m, m + np.array([sw * 2.5, -L * 0.7, -(z0 - T * 0.5) + 0.6]), B * 0.35, s, 0.2)]
    if P.get('schabracke'):  # Decke der Ritter über dem ganzen Leib, mit Saum
        F += [ell((0, vor, z0 - 0.1), (B * 1.12, L * 1.08, T * 1.02), 'stoff'), ell((0, vor, z0 - T * 0.75), (B * 1.16, L * 1.1, 0.4), 'saum'),
              ell(ansatz + np.array([0, 0.2, -0.3]), (B * 1.0, 1.4, T * 0.9), 'stoff')]
    if P.get('panzer'):  # Kopfpanzer (Rossstirn)
        F.append(ell(ansatz + R @ (kc + np.array([0, 0.2, rz * 0.3])), (rk * 1.05, ry * 1.0, rz * 0.8), 'metall'))
    if P.get('geschirr'):  # Halsband/Sattelzeug in Seitenfarbe
        F.append(ell(ansatz + np.array([0, -0.2, -T * 0.1]), (B * 0.9, 0.7, T * 0.75), 'stoff'))
    sitz = None
    if reiter:
        F += [ell((0, vor + 0.3, z0 + T * 0.75), (B * 0.9, L * 0.4, 0.6), P.get('decke', 'leder')),
              ell((0, vor + 0.3, z0 + T * 0.5), (B * 1.05, L * 0.45, T * 0.55), 'stoff')]
        sitz = (0, vor + 0.3, z0 + T + 0.5)
    return F, sitz


def kroete(bild, spec=None, reiter=False):
    """Riesenkröte: breit, flach, Hinterbeine gefaltet; Sprung (1), Zunge schnellt vor (4)."""
    s = (spec or {}).get('stoff', 'kroete')
    gr = (spec or {}).get('gross', 1.0)
    kampf = 0 if reiter else bild
    hub = {1: 2.2, 2: 0.6}.get(bild, 0.0)
    F = [ell((0, 0, 4.6 + hub), (4.4, 5.0, 3.2), s), ell((0, 0.6, 3.0 + hub), (4.0, 4.2, 1.9), 'bauch'),
         ell((0, 3.8, 5.6 + hub), (3.6, 2.6, 2.3), s),
         ell((-1.8, 4.2, 7.6 + hub), (1.0, 1.0, 1.0), s), ell((1.8, 4.2, 7.6 + hub), (1.0, 1.0, 1.0), s),
         kugel((-1.9, 4.8, 8.0 + hub), 0.55, 'auge'), kugel((1.9, 4.8, 8.0 + hub), 0.55, 'auge'),
         ell((0, 5.6, 4.9 + hub), (2.8, 0.9, 0.5), 'dunkel')]
    F += [kugel((x, y, 7.2 + hub), 0.55, 'moos') for x, y in ((-2.2, -1.2), (1.5, -2.6), (2.6, 0.4), (-0.6, 1.0))]
    for k in (-1, 1):  # Vorderbeine, Hinterbeine gefaltet
        F += [kapsel((k * 2.6, 3.0, 3.6 + hub), (k * 3.4, 4.6, 0.6 + hub * 0.4), 0.8, s, 0.6),
              ell((k * 3.6, 5.0, 0.4 + hub * 0.4), (1.0, 1.2, 0.4), s)]
        if bild == 1:
            F += [kapsel((k * 3.4, -3.4, 3.8 + hub), (k * 3.8, -7.6, 1.6), 1.2, s, 0.7), ell((k * 3.8, -8.4, 1.2), (1.1, 1.6, 0.4), s)]
        else:
            F += [ell((k * 3.6, -2.6, 2.6 + hub), (1.7, 2.6, 1.9), s), ell((k * 3.9, -0.6, 0.4), (1.2, 1.8, 0.4), s)]
    if kampf in (4, 5):
        F += [kapsel((0, 5.8, 4.8), (0, 13.0, 3.0), 0.45, 'nase', 0.5), kugel((0, 13.2, 3.0), 0.9, 'nase')]
    sitz = None
    if reiter:
        F += [ell((0, -0.4, 7.9 + hub), (2.4, 2.4, 0.5), 'stoff')]
        sitz = (0, -0.4, 8.4 + hub)
    F = skaliere(F, gr) if gr != 1.0 else F
    return F, (None if sitz is None else tuple(np.asarray(sitz) * gr))


def raptor(bild, spec=None, reiter=False):
    """Laufechse auf zwei Beinen (Reittier der Echsen): waagrechter Leib, langer Schwanz, Schnauze mit Zähnen."""
    P = spec or {}
    s = P.get('stoff', 'schuppe')
    pz = P.get('panzer')
    kampf = 0 if reiter else bild
    hub = 0.6 if bild == 1 else 0
    vor = {4: 1.5, 5: 1.5, 7: 0.6}.get(kampf, 0.0)
    z0 = 10.0 + hub
    F = [ell((0, vor, z0), (2.2, 4.2, 2.5), s), ell((0, vor - 0.4, z0 - 1.0), (1.8, 3.4, 1.6), 'bauch'),
         kapsel((0, 3.2 + vor, z0 + 0.8), (0, 5.6 + vor, z0 + 3.6), 1.35, s, 1.0)]
    dreh = {3: 0.35, 4: -0.3, 5: -0.3}.get(kampf, 0.0)
    kopf = [ell((0, 0.6, 0.2), (1.2, 2.0, 1.1), s), kapsel((0, 1.6, -0.2), (0, 3.4, -0.4), 0.85, s, 0.6),
            kugel((-0.8, 0.8, 0.7), 0.36, P.get('auge', 'auge')), kugel((0.8, 0.8, 0.7), 0.36, P.get('auge', 'auge')),
            kasten((0, 2.2, -0.8), (0.7, 1.2, 0.12), 'knochen', rund=0.1),
            kasten((0, -0.6, 1.2), (0.2, 0.9, 0.5), P.get('kamm', 'akzent'), rund=0.1)]
    if kampf in (4, 5):
        kopf.append(kapsel((0, 1.0, -1.0), (0, 3.0, -1.8), 0.55, s, 0.4))
    if pz:
        kopf.append(kapsel((0, 1.2, 0.8), (0, 3.0, 1.4), 0.5, 'horn', 0.1))
    F += [f.bewegt(dreh_x(dreh), np.array([0, 6.0 + vor, z0 + 4.0])) for f in kopf]
    for k in (-1, 1):  # kräftige Hinterbeine, kleine Arme
        oben = np.array([k * 1.6, -0.6 + vor, z0 - 0.6])
        if bild == 1:
            fuss = np.array([k * 1.4, (3.2 if k > 0 else -3.6), 0.8])
        elif bild == 2:
            fuss = np.array([k * 1.4, (-2.4 if k > 0 else 2.4), 1.2])
        else:
            fuss = np.array([k * 1.5, 0.4 * k, 0.4])
        knie = oben + np.array([k * 0.4, 2.2, -3.6])
        ferse = fuss + np.array([0, -1.8, 2.2])
        F += [kapsel(oben, knie, 1.5, s, 0.95), kapsel(knie, ferse, 0.85, s, 0.6), kapsel(ferse, fuss, 0.55, s, 0.45),
              ell(fuss + np.array([0, 0.9, -0.1]), (0.7, 1.3, 0.35), 'horn')]
        F.append(kapsel((k * 1.4, 3.6 + vor, z0 + 0.2), (k * 1.6, 4.8 + vor, z0 - 1.6), 0.4, s, 0.3))
    sw = {1: 0.9, 2: -0.9}.get(bild, 0.0)
    F += [kapsel((0, -3.8 + vor, z0 + 0.2), (sw, -8.0 + vor, z0 - 0.6), 1.5, s, 0.8),
          kapsel((sw, -8.0 + vor, z0 - 0.6), (sw * 2.2, -12.4 + vor, z0 - 1.6), 0.8, s, 0.2)]
    if pz:  # Panzerreiter: Hornplatten auf dem Rücken
        F += [ell((0, vor + 1.5 - i * 1.9, z0 + 2.1), (1.6, 1.0, 0.5), 'horn') for i in range(3)]
    sitz = None
    if reiter:
        F += [ell((0, vor + 0.4, z0 + 2.2), (2.1, 2.4, 0.6), 'stoff')]
        sitz = (0, vor + 0.4, z0 + 2.7)
    gr = P.get('gross', 1.3)
    F = skaliere(F, gr)
    return F, (None if sitz is None else tuple(np.asarray(sitz) * gr))


def schlange(bild, spec=None, reiter=False):
    """Große Schlange / Seeschlange: Leib in Wellen, aufgerichteter Kopf; Zubeißen streckt ihn vor."""
    P = spec or {}
    s = P.get('stoff', 'schuppe')
    r0 = P.get('dicke', 1.6)
    ph = {1: 0.8, 2: -0.8}.get(bild, 0.0)
    kampf = 0 if reiter else bild
    pts = []
    for i in range(10):
        t = i / 9
        pts.append(np.array([math.sin(t * 5.5 + ph) * 2.6 * (1 - t * 0.2), 4.0 - t * 16.0, r0 * (1.0 - 0.5 * t)]))
    F = []
    for i, (a, b) in enumerate(zip(pts[:-1], pts[1:])):
        F.append(kapsel(a, b, r0 * (1.0 - 0.07 * i), s, r0 * (1.0 - 0.07 * (i + 1))))
    hals_oben = {3: (0, 4.6, 10.0), 4: (0, 9.5, 6.0), 5: (0, 9.5, 6.0), 7: (0, 7.0, 7.5)}.get(kampf, (0, 5.6, 8.6))
    hals_oben = np.array(hals_oben)
    F += [kapsel(pts[0], pts[0] + np.array([0, 0.6, 3.6]), r0, s, r0 * 0.9),
          kapsel(pts[0] + np.array([0, 0.6, 3.6]), hals_oben, r0 * 0.9, s, r0 * 0.75),
          ell(hals_oben + np.array([0, 1.2, 0.2]), (r0 * 0.95, r0 * 1.5, r0 * 0.7), s),
          kugel(hals_oben + np.array([-r0 * 0.6, 1.6, 0.8]), 0.38, P.get('auge', 'auge')),
          kugel(hals_oben + np.array([r0 * 0.6, 1.6, 0.8]), 0.38, P.get('auge', 'auge'))]
    if P.get('kamm'):
        F += [kasten(pts[i] + np.array([0, 0, r0 * 0.9]), (0.2, 0.9, 0.7), P['kamm'], rund=0.1) for i in range(0, 8, 2)]
    if kampf in (4, 5):
        F.append(kapsel(hals_oben + np.array([0, 2.4, -0.4]), hals_oben + np.array([0.3, 4.2, -0.8]), 0.18, 'nase', 0.1))
    return F, None


def drache(bild, spec=None, reiter=False):
    """Lindwurm/Drache/Flugechse: Leib, langer Hals, Fledermausflügel aus Fingern und Haut, Schwanz, zwei Beine.
    spec: stoff, haut (Flügelhaut), schnabel (Flugechse statt Drachenkopf), gross."""
    P = spec or {}
    s, hs = P.get('stoff', 'schuppe'), P.get('haut', 'akzent')
    a = _schlag(bild)
    F = [ell((0, 0, 12.5), (2.6, 5.4, 2.8), s), ell((0, 0.4, 11.4), (2.0, 4.2, 1.8), P.get('bauch', 'bauch')),
         kapsel((0, 4.4, 13.4), (0, 8.6, 17.2), 1.6, s, 1.1)]
    dreh = 0.0 if reiter else {3: 0.4, 4: -0.4, 5: -0.4}.get(bild, 0.0)
    if P.get('schnabel'):
        kopf = [ell((0, 0.8, 0), (1.1, 1.8, 1.1), s), kapsel((0, 1.6, -0.2), (0, 6.0, -0.6), 0.7, 'horn', 0.1),
                kapsel((0, -0.6, 0.8), (0, -3.4, 1.4), 0.6, P.get('kamm', 'akzent'), 0.15)]
    else:
        kopf = [ell((0, 1.0, 0), (1.4, 2.2, 1.2), s), kapsel((0, 2.0, -0.2), (0, 4.4, -0.5), 0.95, s, 0.65)]
        kopf += [kapsel((k * 0.9, -0.4, 0.8), (k * 1.4, -2.8, 2.0), 0.4, 'horn', 0.08) for k in (-1, 1)]
    kopf += [kugel((-0.9, 1.6, 0.6), 0.35, P.get('auge', 'auge')), kugel((0.9, 1.6, 0.6), 0.35, P.get('auge', 'auge'))]
    if bild == 5 and P.get('feuer'):
        kopf += [kugel((0, 6.0 + i * 1.6, -0.8 - i * 0.6), 0.9 + i * 0.35, P['feuer']) for i in range(4)]
    F += [f.bewegt(dreh_x(dreh), np.array([0, 9.0, 17.6])) for f in kopf]
    for k in (-1, 1):
        w = np.array([k * 2.2, 1.6, 14.6])
        ell_ = w + np.array([k * 5.0 * math.cos(a), -0.6, 5.0 * math.sin(a)])
        hand = ell_ + np.array([k * 6.0 * math.cos(a * 0.8), -1.2, 6.0 * math.sin(a * 0.8)])
        F += [kapsel(w, ell_, 0.8, s, 0.6), kapsel(ell_, hand, 0.55, s, 0.4)]
        for j, (dy, f) in enumerate(((-3.0, 1.0), (-6.0, 0.8), (-7.5, 0.55))):
            spitze = hand + np.array([-k * 2.0 * j, dy, -0.6 * j])
            F.append(kapsel(hand, spitze, 0.3, s, 0.1))
        # Flughaut: flache Ellipsen zwischen Leib, Ellbogen und Fingern
        R = dreh_y(-k * a * 0.9)
        F += [ell((w + ell_) / 2 + np.array([0, -2.0, 0]), (2.8, 2.6, 0.3), hs, R),
              ell((ell_ + hand) / 2 + np.array([0, -3.4, 0]), (3.2, 3.6, 0.3), hs, R)]
        if not P.get('schnabel'):
            F += [kapsel((k * 1.8, -1.6, 10.8), (k * 2.2, -0.4, 6.4), 1.0, s, 0.7), kapsel((k * 2.2, -0.4, 6.4), (k * 2.2, 0.8, 4.4), 0.6, s, 0.4),
                  ell((k * 2.2, 1.4, 4.2), (0.7, 1.0, 0.4), 'horn')]
    sw = {1: 0.8, 2: -0.8}.get(bild, 0.0)
    F += [kapsel((0, -5.0, 12.4), (sw, -10.0, 11.2), 1.3, s, 0.7), kapsel((sw, -10.0, 11.2), (sw * 2.0, -15.0, 10.0), 0.7, s, 0.15)]
    if not P.get('schnabel'):
        F.append(kasten((sw * 2.0, -15.0, 10.0), (0.8, 1.0, 0.15), hs, rund=0.1))
    sitz = None
    if reiter:
        F.append(ell((0, 0.6, 15.2), (2.2, 2.6, 0.6), 'stoff'))
        sitz = (0, 0.6, 15.8)
    gr = P.get('gross', 1.6)
    if gr != 1.0:
        F = skaliere(F, gr)
        sitz = None if sitz is None else tuple(np.asarray(sitz) * gr)
    return F, sitz


def kranich(bild, spec=None, reiter=False):
    """Riesenkranich (Ratten-Reiter): langer Hals, lange Beine, breite Flügel."""
    a = _schlag(bild)
    s = 'weiss'
    F = [ell((0, 0, 13.0), (2.6, 5.0, 2.6), s), kapsel((0, 3.8, 14.0), (0, 6.6, 19.0), 0.9, s, 0.7),
         ell((0, 7.2, 19.4), (0.9, 1.3, 0.9), s), kugel((0, 7.0, 20.2), 0.55, 'pilz'),
         kapsel((0, 8.2, 19.2), (0, 11.4, 18.0), 0.4, 'schnabel', 0.1),
         kugel((-0.6, 7.6, 19.6), 0.3, 'auge'), kugel((0.6, 7.6, 19.6), 0.3, 'auge'),
         kasten((0, -6.0, 13.0), (1.8, 2.4, 0.3), 'dunkel', dreh_x(0.3), 0.2)]
    for k in (-1, 1):
        F += [kapsel((k * 1.0, -0.6, 10.8), (k * 1.0, -1.6, 5.6), 0.35, 'schnabel', 0.3),
              kapsel((k * 1.0, -1.6, 5.6), (k * 1.0, -3.6, 1.2), 0.3, 'schnabel', 0.25)]
        F += fluegel(k, (k * 2.2, 1.0, 14.6), a, 8.5, 9.5, 4.8, s, 'dunkel')
    sitz = None
    if reiter:
        F.append(ell((0, 0.4, 15.4), (2.0, 2.4, 0.5), 'stoff'))
        sitz = (0, 0.4, 15.9)
    return F, sitz


def greif(bild, spec=None, reiter=False):
    """Greif: Adlerkopf und -flügel, Löwenleib mit vier Beinen und Quastenschwanz."""
    from reittiere import adler
    F, sitz = adler(bild, (spec or {}).get('stoff', 'adler'), 'adlerkopf', 'adler', reiter=reiter)
    for k in (-1, 1):
        F += [kapsel((k * 1.8, -3.6, 11.8), (k * 2.0, -4.6, 8.2), 1.1, 'fell', 0.8), kapsel((k * 2.0, -4.6, 8.2), (k * 1.9, -3.8, 6.6), 0.7, 'fell', 0.6)]
    F += [ell((0, -4.0, 12.4), (3.0, 3.0, 2.8), 'fell'), kapsel((0, -6.0, 12.6), (0.6, -11.0, 10.6), 0.45, 'fell', 0.3),
          ell((0.6, -11.4, 10.4), (0.8, 1.0, 0.8), 'haar')]
    return F, sitz


def schwarm(bild, spec=None, reiter=False):
    """Vogelschwarm (Krähen): sieben kleine Vögel in versetztem Flügelschlag; mit 'gross' ein einzelner großer Vogel."""
    P = spec or {}
    s = P.get('stoff', 'dunkel')
    F = []
    lage = P.get('lage', ((0, 0, 2), (-4.5, -2, 0), (4.0, -3, 3), (-2.0, -6, 4.5), (3.0, 3.5, -0.5), (-5.0, 3.0, 3.5), (1.0, -8.0, 1.0)))
    if P.get('gross'):  # ein einzelner großer Vogel (Krähenfürst, Florens 10.12.: „eine große krähe“)
        lage = ((0, 0, 0),)
    for i, (x, y, z) in enumerate(lage):
        b = (bild + i) % 3 if bild in (0, 1, 2) else (bild + i) % 2 + 1
        a = _schlag(b)
        c = np.array([x, y, z + 8.0])
        F += [ell(c, (0.9, 1.8, 0.9), s), kugel(c + np.array([0, 1.6, 0.4]), 0.75, s),
              kapsel(c + np.array([0, 2.1, 0.4]), c + np.array([0, 3.1, 0.2]), 0.3, 'schnabel', 0.08),
              kasten(c + np.array([0, -1.9, 0]), (0.7, 0.9, 0.12), s, rund=0.1)]
        for k in (-1, 1):
            d = np.array([k * math.cos(a), -0.2, math.sin(a)])
            F.append(ell(c + d * 2.0, (2.0, 0.9, 0.2), s, dreh_y(-k * a)))
        if P.get('augen'):
            F += [kugel(c + np.array([k * 0.4, 2.0, 0.7]), 0.25, P['augen']) for k in ((1,) if not P.get('gross') else (-1, 1))]
    if P.get('krone'):  # kleine Goldkrone auf dem Kopf
        c = np.array([0, 1.6, 9.6])
        F += [zyl(c, 0.55, 0.18, P['krone'])] + [kapsel(c + np.array([math.cos(w) * 0.5, math.sin(w) * 0.5, 0]),
                                                      c + np.array([math.cos(w) * 0.55, math.sin(w) * 0.55, 0.55]), 0.14, P['krone'], 0.06)
                                              for w in np.linspace(0, 2 * math.pi, 5, endpoint=False)]
    if P.get('gross'):
        F = skaliere(F, P['gross'])
    return F, None


def kentaur(bild, spec, reiter=True):
    """Kentaur: Pferdeleib ohne Kopf, vorn der Oberkörper eines Kriegers (Kopf, Arme und Waffe aus koerper.mensch)."""
    from koerper import mensch
    F, _ = pferd(bild, None, False, spec.get('ross', {}).get('stoff', 'pferd'))
    F = [f for f in F if not (f.c[1] > 6.5 and f.art != 'kapsel') and not (f.art == 'kapsel' and min(f.k['a'][1], f.k['b'][1]) > 6.0)]
    F += mensch(dict(spec, art='fuss'), bild, sitz=(0, 6.4, 15.6), ohne_beine=True)
    return F, None


TIERE = {
    'kroete': kroete, 'raptor': raptor, 'schlange': schlange, 'drache': drache, 'kranich': kranich, 'greif': greif,
    'schwarm': schwarm,
}


def tier(name, bild, spec, reiter=False):
    if name in VIER:
        P = dict(VIER[name])
        P.update(spec.get('tier_mass', {}))
        F, sitz = vierbeiner(bild, P, reiter)
        gr = spec.get('tier_gross', P.get('gross', 1.0))
        if gr != 1.0:
            F = skaliere(F, gr)
            sitz = None if sitz is None else tuple(np.asarray(sitz) * gr)
        return F, sitz
    return TIERE[name](bild, spec.get('tier_mass', spec), reiter)
