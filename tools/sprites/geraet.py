"""Pixel-Sprites · Geräte und Geschütze. Blick (Schussrichtung) nach +y.

Jede Funktion bekommt bild und gibt Formen zurück; die Bedienung ist eine Menschengestalt aus koerper.mensch.
"""
import math
import numpy as np
from raster import ell, kasten, kapsel, kugel, zyl, dreh_x, dreh_z, skaliere
from koerper import mensch


GROESSE = 1.35  # Gerät gegenüber der Bedienung (Florens 10.12.: „größeres detailreicheres modell“)


def _rad(c, r, F, stoff='holz'):
    """Großes Speichenrad (Achse x): Felge, Nabe, sechs Speichen."""
    c = np.asarray(c, float)
    F += [zyl(c, r, 0.55, stoff, (1, 0, 0)), zyl(c + np.array([0.05, 0, 0]), r - 0.9, 0.62, 'dunkel', (1, 0, 0)),
          kugel(c, 0.9, 'metall')]
    for a in range(6):
        w = a * np.pi / 3
        F.append(kapsel(c, c + np.array([0, np.cos(w), np.sin(w)]) * (r - 0.6), 0.3, stoff))
    F.append(zyl(c, r + 0.1, 0.35, 'metall', (1, 0, 0)))  # Eisenreif


def bolzenorgel(bild, bedienung):
    """Hochelfen-Bolzenorgel (Warhammer-artiges Repetiergeschütz): Lafette mit großen Speichenrädern, Bogen quer über
    der Front, sieben Bolzenrinnen, Magazin und Kurbel; zwei Mann Bedienung (Kurbel und Laden). Fein gezeichnet (skala)."""
    F = []
    for k in (-1, 1):
        _rad((k * 7.2, -1.0, 5.0), 5.0, F)
    F += [kapsel((-7.2, -1.0, 5.0), (7.2, -1.0, 5.0), 0.5, 'metall'),
          kasten((0, -1.0, 6.4), (5.6, 3.2, 0.9), 'holz', rund=0.25),  # Lafette
          kapsel((0, -3.8, 6.0), (0, -13.0, 0.8), 0.9, 'holz', 0.7),  # Lafettenschwanz
          kasten((0, -12.6, 0.8), (1.6, 0.8, 0.5), 'metall', rund=0.2)]
    R = dreh_x(0.22)  # Rinnenbett leicht nach oben gerichtet
    F.append(kasten((0, 0.4, 9.0), (5.0, 5.5, 0.55), 'holz', R, 0.2))
    for k in (-1, 1):  # Goldbeschlag an den Kanten des Betts
        F.append(kasten((k * 5.0, 0.4, 9.5), (0.25, 5.6, 0.3), 'gold', R, 0.1))
    for i in range(7):  # Rinnen und Bolzen
        x = -4.2 + i * 1.4
        F.append(kasten((x, 0.6, 10.1), (0.28, 5.0, 0.32), 'metall', R, 0.1))
        if bild == 5:
            F.append(kugel(np.array([x, 6.8, 12.0]) + np.array([0, 0.4 * (i % 2), 0]), 0.8, 'blitz'))
        else:
            ziel = R @ np.array([0, 4.6, 0]) + np.array([x, 0.6, 10.5])
            F += [kapsel(np.array([x, -3.0, 9.0]), ziel, 0.26, 'holz'), kapsel(ziel, ziel + R @ np.array([0, 1.4, 0]), 0.36, 'metall', 0.04)]
    # Bogen quer über der Front, gespannt (Sehne hinten) oder abgeschossen (Sehne vorn)
    sehne_y = 2.6 if bild == 5 else -2.0
    for k in (-1, 1):
        F += [kapsel((0, 5.2, 11.0), (k * 4.5, 4.6, 11.6), 0.55, 'holz', 0.45),
              kapsel((k * 4.5, 4.6, 11.6), (k * 8.0, 2.8, 12.2), 0.45, 'holz', 0.3),
              kapsel((k * 8.0, 2.8, 12.2), (0, sehne_y, 11.2), 0.14, 'weiss')]
    F.append(kugel((0, 5.3, 11.0), 0.9, 'gold'))
    # Magazin oben, Kurbel rechts, Wimpel
    F += [kasten((0, -1.4, 12.6), (3.6, 2.0, 1.6), 'holz', R, 0.25), kasten((0, -1.4, 14.2), (3.7, 0.25, 0.2), 'gold', R, 0.1),
          kasten((0, -1.4, 11.0), (3.7, 2.1, 0.2), 'metall', R, 0.1)]
    kw = {3: 0.0, 4: 1.6, 7: 3.1}.get(bild, 0.8)
    kc = np.array([6.0, -2.0, 9.6])
    F += [zyl(kc, 1.6, 0.25, 'metall', (1, 0, 0)), kapsel(kc, kc + np.array([0.9, 0, 0]) + 1.6 * np.array([0, np.cos(kw), np.sin(kw)]), 0.3, 'metall')]
    F += [kapsel((-5.0, -4.6, 9.0), (-5.0, -4.6, 18.0), 0.25, 'holz'), kasten((-3.6, -4.6, 16.8), (1.4, 0.12, 1.0), 'akzent', rund=0.05)]
    F = skaliere(F, GROESSE)
    # Bedienung: Kurbler rechts neben dem Gerät, Lader dahinter
    def mann(t, dreh, b):
        m = mensch(bedienung, b)
        return [f.bewegt(dreh_z(dreh), np.asarray(t, float)) for f in m]
    F += mann((13.5, -4.0, 0), 0.6, {3: 3, 4: 4, 7: 7}.get(bild, 1 if bild == 1 else 2 if bild == 2 else 0))
    F += mann((-3.5, -12.0, 0), 0.0, {5: 8, 7: 7, 8: 8}.get(bild, 1 if bild == 1 else 2 if bild == 2 else 0))
    return F


# ---------- weitere Geräte (alle Völker) ----------
def _mann(bed, t, dreh, b):
    return [f.bewegt(dreh_z(dreh), np.asarray(t, float)) for f in mensch(bed, b)]


def _gang(bild):
    return 1 if bild == 1 else 2 if bild == 2 else 0


def _lafette(F, breit=6.4, rad=4.4, stoff='holz'):
    for k in (-1, 1):
        _rad((k * breit, -1.0, rad), rad, F, stoff)
    F += [kapsel((-breit, -1.0, rad), (breit, -1.0, rad), 0.5, 'metall'),
          kasten((0, -1.0, rad + 1.0), (breit - 1.4, 2.4, 0.9), stoff, rund=0.25),
          kapsel((0, -3.4, rad + 0.6), (0, -12.0, 0.8), 0.9, stoff, 0.7),
          kasten((0, -11.6, 0.8), (1.6, 0.8, 0.5), 'metall', rund=0.2)]


def kanone(bild, spec):
    """Kanone auf Lafette; mit laeufe > 1 Orgelgeschütz (mehrere Läufe nebeneinander). Schuss: Rückstoß, Feuer, Rauch."""
    lauf = spec.get('lauf', 'bronze')
    n = spec.get('laeufe', 1)
    F = []
    _lafette(F)
    rueck = -1.2 if bild == 5 else 0.0
    R = dreh_x(0.12)
    for i in range(n):
        x = (i - (n - 1) / 2) * (1.5 if n > 1 else 0)
        r = 1.05 if n == 1 else 0.62
        a = np.array([x, -3.4 + rueck, 6.4]); b = a + R @ np.array([0, 11.5 if n == 1 else 10.0, 0])
        ax = R @ np.array([0, 1.0, 0])
        # flache Mündung mit dunklem Loch (Florens 10.12.: „Die Kanone braucht ein Loch vorne“)
        F += [kapsel(a, b - ax * r, r * 1.25, lauf, r), zyl(b - ax * 0.2, r * 1.38, 0.6, lauf, ax),
              zyl(b + ax * 0.35, r * 0.88, 0.1, 'dunkel', ax)]
        if n == 1:
            F += [kapsel(a + R @ np.array([0, s, 0]), a + R @ np.array([0, s + 0.6, 0]), r * 1.45, lauf) for s in (1.0, 5.5)]
            F.append(kugel(a - R @ np.array([0, 1.0, 0]), 1.0, lauf))
        if bild == 5:
            F += [kugel(b + R @ np.array([0, 1.6, 0]), 1.3 if n == 1 else 0.8, 'feuer'), kugel(b + R @ np.array([0, 3.6, 0.6]), 2.2 if n == 1 else 1.2, 'rauch')]
    if n > 1:
        F.append(kasten((0, 2.0 + rueck, 6.9), ((n - 1) * 0.75 + 0.9, 0.5, 0.8), 'metall', R, 0.2))
    F = skaliere(F, GROESSE * spec.get('gross', 1.0))
    bed = spec['bedienung']
    lade = dict(bed, waffe=spec.get('ladestock', 'hammer'))
    F += _mann(lade, (10.5, -2.0, 0), 0.4, {3: 3, 4: 4, 7: 7, 5: 8}.get(bild, _gang(bild)))
    F += _mann(bed, (-9.5, -6.0, 0), -0.3, {5: 8, 7: 7}.get(bild, _gang(bild)))
    return F


def raketen(bild, spec):
    """Raketenwerfer: Gestell auf zwei Rädern, sechs Rohre schräg nach oben; Schuss: Feuerschweif hinten, Rakete fliegt."""
    F = []
    _lafette(F, 5.4, 3.6)
    R = dreh_x(0.65)
    for i in range(6):
        x, z = ((i % 3) - 1) * 1.5, 7.2 + (i // 3) * 1.5
        a = np.array([x, -3.0, z]); b = a + R @ np.array([0, 8.0, 0])
        F += [kapsel(a, b, 0.6, 'metall'), kugel(b, 0.62, 'dunkel')]
        if bild == 5 and i == 1:
            F += [kapsel(b + R @ np.array([0, 3, 0]), b + R @ np.array([0, 6, 0]), 0.5, 'eisen', 0.7), kugel(b + R @ np.array([0, 2.2, 0]), 0.9, 'feuer')]
        if bild == 5:
            F.append(kugel(a - R @ np.array([0, 1.0, 0]), 1.1, 'rauch'))
    F += [kasten((0, -1.0, 6.4), (2.8, 1.0, 0.5), 'holz', R, 0.2)]
    F = skaliere(F, GROESSE)
    bed = spec['bedienung']
    F += _mann(bed, (9.0, -3.0, 0), 0.5, {3: 3, 4: 4, 7: 7}.get(bild, _gang(bild)))
    return F


def katapult(bild, spec):
    """Wurfmaschine: Rahmen auf vier Rädern, Wurfarm mit Schale; Ladung (stein, feuer, gift) in der Schale.
    Arm: hinten gespannt (0, 8), aufgerichtet (3), geworfen (4, 5), zurück (7)."""
    ladung = spec.get('ladung', 'stein')
    holz = spec.get('holz', 'holz')
    F = []
    for k in (-1, 1):
        for y in (-5.0, 4.0):
            _rad((k * 4.6, y, 2.4), 2.4, F, holz)
        F += [kasten((k * 3.8, -0.5, 3.4), (0.55, 6.4, 0.6), holz, rund=0.2),
              kapsel((k * 3.6, 2.6, 3.8), (k * 2.0, 0.8, 10.0), 0.55, holz)]
    F += [kapsel((-2.4, 0.8, 10.0), (2.4, 0.8, 10.0), 0.6, holz), kasten((0, -3.6, 3.6), (3.6, 0.6, 0.5), holz, rund=0.2),
          zyl((0, -2.0, 4.4), 1.6, 3.2, 'leder', (1, 0, 0))]
    w = {3: 1.3, 4: 2.2, 5: 2.2, 7: 1.0}.get(bild, 0.3)  # Winkel des Arms über der Waagrechten, nach hinten
    dreh = np.array([0, -math.cos(w), math.sin(w)])
    a = np.array([0, -2.0, 4.4])
    b = a + dreh * 12.0
    F += [kapsel(a, b, 0.7, holz, 0.5), ell(b, (1.4, 1.4, 0.6), 'leder')]
    if bild not in (4, 5):
        F.append(kugel(b + np.array([0, 0, 0.9]), 1.2, ladung))
    else:
        F.append(kugel((0, 6.0, 16.0), 1.4, ladung))
        if ladung != 'stein':
            F.append(kugel((0, 4.4, 15.0), 0.8, ladung))
    F = skaliere(F, GROESSE * spec.get('gross', 1.5))
    bed = spec['bedienung']
    F += _mann(bed, (11.0, -5.0, 0), 0.5, {3: 3, 4: 4, 7: 7}.get(bild, _gang(bild)))
    F += _mann(bed, (-11.0, -7.0, 0), -0.5, {3: 8, 4: 4, 7: 7}.get(bild, _gang(bild)))
    return F


def balliste(bild, spec):
    """Speer-/Bolzenschleuder: großer Bogen quer auf einem Bock, Bolzen in der Rinne, Winde hinten."""
    holz = spec.get('holz', 'holz')
    F = []
    if spec.get('raeder', True):
        for k in (-1, 1):
            _rad((k * 4.8, -2.0, 3.0), 3.0, F, holz)
        F.append(kapsel((-4.8, -2.0, 3.0), (4.8, -2.0, 3.0), 0.45, 'metall'))
    else:
        F += [kasten((0, -1.0, 1.6), (4.0, 4.0, 1.6), spec.get('sockel', 'stein'), rund=0.6)]
    F += [kasten((0, -1.0, 5.4), (1.4, 6.5, 0.8), holz, dreh_x(0.06), 0.25)]
    sehne = 3.8 if bild == 5 else -4.8
    for k in (-1, 1):
        F += [kapsel((0, 5.0, 6.2), (k * 4.4, 4.0, 6.6), 0.7, holz, 0.6), kapsel((k * 4.4, 4.0, 6.6), (k * 7.6, 1.6, 7.0), 0.6, holz, 0.35),
              kapsel((k * 7.6, 1.6, 7.0), (0, sehne, 6.4), 0.14, 'weiss')]
    F.append(zyl((0, -6.6, 5.6), 1.0, 1.8, 'holz', (1, 0, 0)))
    if bild != 5:
        F += [kapsel((0, -4.6, 6.6), (0, 6.0, 6.8), 0.3, 'holz'), kapsel((0, 6.0, 6.8), (0, 7.6, 6.8), 0.5, 'metall', 0.05),
              kasten((0, -4.2, 6.6), (0.8, 0.9, 0.08), spec.get('feder', 'weiss'), rund=0.05)]
    else:
        F += [kapsel((0, 12.0, 7.4), (0, 21.0, 7.6), 0.3, 'holz'), kapsel((0, 21.0, 7.6), (0, 22.6, 7.6), 0.5, 'metall', 0.05)]
    if spec.get('zier'):
        F.append(ell((0, 5.6, 7.6), (1.4, 0.4, 1.4), spec['zier']))
    F = skaliere(F, GROESSE * spec.get('gross', 1.0))
    bed = spec['bedienung']
    F += _mann(bed, (7.5, -6.0, 0), 0.5, {3: 3, 4: 4, 7: 7}.get(bild, _gang(bild)))
    F += _mann(bed, (-7.5, -7.0, 0), -0.4, {5: 8, 7: 7, 8: 8}.get(bild, _gang(bild)))
    return F


def moerser(bild, spec):
    """Mörser: kurzes, dickes Rohr steil nach oben auf einem Block; Schuss: grüne Giftwolke."""
    F = [kasten((0, 0, 1.6), (3.4, 3.4, 1.6), spec.get('holz', 'holz'), rund=0.4),
         kasten((0, 0, 3.4), (3.6, 3.6, 0.3), 'eisen', rund=0.2)]
    R = dreh_x(0.85)
    a = np.array([0, -0.8, 4.4]); b = a + R @ np.array([0, 5.6, 0])
    F += [kapsel(a, b, 2.0, spec.get('lauf', 'eisen'), 1.7), kapsel(b, b + R @ np.array([0, 0.6, 0]), 2.05, 'eisen'),
          kugel(b + R @ np.array([0, 0.5, 0]), 1.2, 'dunkel')]
    if bild == 5:
        F += [kugel(b + R @ np.array([0, 2.6, 0]), 1.8, spec.get('ladung', 'gift')), kugel(b + R @ np.array([0, 5.2, 0.4]), 2.4, 'rauch')]
    F += [kugel((x, y, 0.9), 0.9, spec.get('ladung', 'gift')) for x, y in ((3.6, -3.6), (4.6, -2.2))]
    F = skaliere(F, GROESSE)
    bed = spec['bedienung']
    F += _mann(bed, (7.5, -3.0, 0), 0.6, {3: 3, 4: 4, 7: 7}.get(bild, _gang(bild)))
    F += _mann(bed, (-6.5, -5.0, 0), -0.5, {5: 8, 7: 7}.get(bild, _gang(bild)))
    return F


def glocke(bild, spec):
    """Seuchenglocke: Glocke in einem Holzgerüst auf Rädern; Läuten (3/4/5/7) schwingt sie, grüne Ringe breiten sich aus."""
    F = []
    for k in (-1, 1):
        _rad((k * 5.4, -1.0, 3.2), 3.2, F)
        F += [kapsel((k * 4.2, -1.0, 4.0), (k * 3.0, -1.0, 17.0), 0.7, 'holz')]
    F += [kapsel((-3.6, -1.0, 17.0), (3.6, -1.0, 17.0), 0.7, 'holz'), kasten((0, -1.0, 4.6), (4.6, 3.0, 0.7), 'holz', rund=0.25),
          kapsel((0, -4.0, 4.4), (0, -11.0, 1.0), 0.7, 'holz')]
    s = {3: -0.5, 4: 0.6, 5: 0.6, 7: -0.25}.get(bild, 0.0)
    R = dreh_x(s)
    c = np.array([0, -1.0, 16.4])
    F += [kapsel(c, c + R @ np.array([0, 0, -2.0]), 1.6, 'bronze', 2.4), ell(c + R @ np.array([0, 0, -5.2]), (3.6, 3.6, 2.6), 'bronze', R),
          ell(c + R @ np.array([0, 0, -7.2]), (3.9, 3.9, 0.6), 'bronze', R), kugel(c + R @ np.array([0, 0, -8.0]), 0.8, 'eisen')]
    if bild in (4, 5):
        F += [ell((0, 0, 10.0), (7.0 + i * 3.0, 7.0 + i * 3.0, 0.25), 'gift') for i in range(1)]
    F = skaliere(F, GROESSE)
    bed = spec['bedienung']
    F += _mann(bed, (0.0, -13.5, 0), 0.0, {3: 3, 4: 4, 7: 7}.get(bild, _gang(bild)))
    F += _mann(bed, (7.5, -6.0, 0), 0.4, {3: 3, 4: 4, 5: 4, 7: 7}.get(bild, _gang(bild)))
    return F


def moorglocke(bild, spec):
    """Seuchenglocke der Moorbrut als großes Einzelmodell (Florens 11.12.: „noch größer … Einzelmodell … mit Moor
    Thema“; Vorlage nur als Anregung): langer Karren aus Moorholz mit drei schlammigen Rädern je Seite und Eisenstacheln,
    zwei bemooste, kettenumwickelte Steinpfeiler mit Bogen, daran eine schiefe Kupferglocke mit Grünspan, aus der
    Sumpfgas quillt; vorn ein Rattenpriester, hinten schiebt eine große Ratte. Läuten (3/4/5/7) schwingt die Glocke."""
    F = []
    for k in (-1, 1):
        for y in (-10.0, 0.0, 10.0):
            _rad((k * 7.0, y, 5.0), 5.0, F)
            F.append(ell((k * 7.2, y, 1.4), (0.9, 3.0, 1.2), 'schlamm'))  # Schlamm an den Rädern
        F += [kasten((k * 5.8, 0.0, 9.6), (0.5, 15.5, 1.3), 'holz', rund=0.2)]  # Längsholme
        F += [kapsel((k * 6.3, y, 9.0), (k * 7.6, y + 0.6, 11.4), 0.35, 'eisen', 0.05) for y in (-13.0, -6.0, 6.0, 13.0)]
    F += [kasten((0, 0.0, 9.0), (5.4, 15.0, 0.8), 'holz', rund=0.2),  # Deck
          kasten((0, 15.6, 9.6), (6.0, 0.6, 1.6), 'eisen', rund=0.2)]
    F += [kapsel((x, 16.2, 9.6), (x * 1.1, 19.4, 9.0), 0.45, 'eisen', 0.06) for x in (-4.5, -1.5, 1.5, 4.5)]  # Rammstacheln
    for y in (-14.0, -7.0, 7.0, 14.0):
        F.append(kasten((0, y, 9.9), (5.6, 0.35, 0.3), 'eisen', rund=0.05))  # Eisenbänder
    # Pfeiler aus Stein, bemoost und mit Ketten umwickelt, oben ein Bogen mit Stacheln
    for k in (-1, 1):
        x = k * 3.4
        F += [kapsel((x, -2.0, 9.6), (x * 0.9, -2.0, 47.0), 2.2, 'stein', 1.6)]
        F += [ell((x * 1.05, -1.4, z), (2.2, 2.2, 1.3), 'moos') for z in (15.0, 33.0)]
        F += [ell((x * 0.95, -2.0, z), (2.25, 2.25, 0.35), 'eisen', dreh_x(0.25 * k)) for z in (20.0, 24.0, 38.0, 41.0)]
        F += [kapsel((x * 1.05, -2.6, 32.0), (x * 1.2, -2.8, 25.5), 0.35, 'moos', 0.12)]  # hängendes Moos
    bogen = [np.array([-3.1, -2.0, 47.0]), np.array([-2.4, -2.0, 51.4]), np.array([0.0, -2.0, 53.2]),
             np.array([2.4, -2.0, 51.4]), np.array([3.1, -2.0, 47.0])]
    for a, b in zip(bogen, bogen[1:]):
        F.append(kapsel(a, b, 1.3, 'holz', 1.3))
    F += [kapsel(p, p + (p - np.array([0, -2.0, 47.0])) * 0.35 + np.array([0, -0.6, 0]), 0.35, 'eisen', 0.05) for p in bogen[1:4]]
    F += [kugel((k * 3.1, -2.0, 47.4), 1.2, 'knochen') for k in (-1, 1)]  # Schädel auf den Pfeilern
    # Glocke: schief nach vorn geneigt, schwingt beim Läuten um den Bogen
    sw = {3: -0.35, 4: 0.45, 5: 0.45, 7: -0.15}.get(bild, 0.0)
    R = dreh_x(0.7 + sw)
    c = np.array([0, -2.0, 51.6])
    F += [kapsel(c, c + R @ np.array([0, 0, -3.2]), 2.0, 'bronze', 3.3),
          ell(c + R @ np.array([0, 0, -8.4]), (6.0, 6.0, 5.2), 'bronze', R),
          ell(c + R @ np.array([0, 0, -12.8]), (7.2, 7.2, 1.0), 'bronze', R),
          ell(c + R @ np.array([0, 0, -12.6]), (6.0, 6.0, 0.7), 'dunkel', R),
          kugel(c + R @ np.array([0, 0, -13.4]), 1.3, 'eisen')]
    F += [ell(c + R @ np.array([k * 4.4, 2.4, -9.0]), (1.2, 0.6, 1.5), 'gruenspan', R) for k in (-1, 1)]
    # Sumpfgas aus der Glocke, beim Läuten in Wellen
    mund = c + R @ np.array([0, 0, -14.0])
    n = 4 if bild in (4, 5) else 2
    F += [kugel(mund + R @ np.array([0.6 * ((i % 2) * 2 - 1), 0, -1.6 - i * 2.0]) + np.array([0, i * 1.2, 0]), 1.5 + i * 0.7, 'gift')
          for i in range(n)]
    # Laternen mit Sumpflicht an den Ecken
    for k in (-1, 1):
        F += [kapsel((k * 5.6, 13.0, 10.0), (k * 5.6, 13.0, 15.0), 0.3, 'holz'), kugel((k * 5.6, 13.0, 15.8), 0.9, 'gift')]
    # Gerät größer als die Ratten (Monstergröße), die Bedienung bleibt in Rattengröße
    g = spec.get('gross', 1.0)
    F = skaliere(F, g)
    # Rattenpriester vorn auf dem Deck, große Ratte schiebt hinten
    F += _mann(spec['priester'], (0.0, 8.0 * g, 9.6 * g), 0.0, {3: 3, 4: 4, 5: 4, 7: 7}.get(bild, 0))
    gang = 1 if bild == 1 else 2 if bild == 2 else 0
    F += [f.bewegt(dreh_x(0.55), np.array([0, -15.0 * g - 1.5, 0])) for f in mensch(spec['schieber'], gang)]
    return F


def spiegel(bild, spec):
    """Sonnenspiegel: große goldene Scheibe in einem Steinrahmen; Schuss: gebündelter Sonnenstrahl nach vorn."""
    F = [kasten((0, -1.0, 1.4), (5.0, 3.6, 1.4), 'stein', rund=0.5)]
    for k in (-1, 1):
        F.append(kapsel((k * 5.0, -1.0, 2.6), (k * 5.0, -1.0, 13.0), 0.9, 'stein', 0.7))
    R = dreh_x(0.35)
    c = np.array([0, -1.0, 11.0])
    F += [kapsel((-5.0, -1.0, 11.0), (5.0, -1.0, 11.0), 0.45, 'gold'), zyl(c, 4.4, 0.45, 'gold', R @ np.array([0, 1, 0])),
          zyl(c + R @ np.array([0, 0.25, 0]), 3.6, 0.35, 'sonne', R @ np.array([0, 1, 0]))]
    if bild in (4, 5):
        F += [kapsel(c + np.array([0, 1.0, 0]), c + np.array([0, 26.0, -5.0]), 1.2, 'sonne', 0.6)]
    F = skaliere(F, GROESSE)
    bed = spec['bedienung']
    F += _mann(bed, (8.5, -3.0, 0), 0.5, {3: 3, 4: 4, 5: 8, 7: 7}.get(bild, _gang(bild)))
    F += _mann(bed, (-8.5, -3.0, 0), -0.5, {3: 3, 4: 4, 5: 8, 7: 7}.get(bild, _gang(bild)))
    return F


def dampfwagen(bild, spec):
    """Dampfwagen der Zwerge: Kessel auf vier Rädern, Schornstein mit Rauch, Rammsporn, Fahrer obenauf."""
    F = []
    for k in (-1, 1):
        for y in (-4.0, 4.2):
            _rad((k * 5.0, y, 3.4), 3.4, F, 'eisen')
    F += [zyl((0, 0.2, 7.6), 4.4, 6.6, 'bronze', (0, 1, 0)), zyl((0, 6.9, 7.6), 4.6, 0.4, 'gold', (0, 1, 0)),
          zyl((0, -6.5, 7.6), 4.6, 0.4, 'gold', (0, 1, 0)), kugel((0, 7.4, 7.6), 2.4, 'eisen'),
          kapsel((0, 7.6, 5.0), (0, 11.0, 3.0), 1.0, 'eisen', 0.2),
          zyl((0, 4.4, 13.0), 1.1, 2.4, 'eisen'), zyl((0, 4.4, 15.6), 1.5, 0.4, 'gold')]
    if bild in (1, 2, 5):
        F += [kugel((0.4 * (bild - 1), 3.8 - i * 1.8, 17.4 + i * 1.8), 1.4 + i * 0.5, 'rauch') for i in range(3)]
    if bild == 5:
        F += [kugel((0, 12.6, 7.4), 1.6, 'weiss'), kugel((0, 14.8, 7.0), 2.0, 'rauch')]
    g = spec.get('gross', 1.0)  # Einzelmodell in Monstergröße: Gerät größer, Fahrer in Zwergengröße
    if g > 1.5:  # bei Monstergröße mehr Einzelheiten: Bänder, Nieten, Rohre, Kolben, Kabine hinten
        F += [zyl((0, y, 7.6), 4.55, 0.22, 'eisen', (0, 1, 0)) for y in (-3.6, -1.2, 1.4, 3.8)]
        F += [kugel((k * 4.35 * math.cos(w), y, 7.6 + 4.35 * math.sin(w)), 0.28, 'gold')
              for k in (-1, 1) for y in (-5.0, -2.4, 0.2, 2.6, 5.2) for w in (0.3, 0.9)]
        for k in (-1, 1):
            F += [kapsel((k * 4.6, -6.0, 9.6), (k * 4.6, 6.0, 9.6), 0.35, 'bronze', 0.35),  # Dampfrohr
                  kapsel((k * 5.4, -1.0, 6.6), (k * 5.6, 3.2, 3.6 + 0.8 * math.sin(bild)), 0.3, 'eisen', 0.3)]  # Kolben
        F += [kasten((0, -7.6, 10.6), (3.8, 1.4, 3.2), 'holz', rund=0.2), kasten((0, -7.6, 14.0), (4.2, 1.8, 0.3), 'eisen', rund=0.1),
              zyl((2.4, 4.4, 12.2), 0.6, 1.6, 'eisen'), kugel((-2.2, 6.2, 9.8), 0.7, 'feuer')]
    F = skaliere(F, GROESSE * g)
    if g > 1.5:  # zwei Heizer in der Kabine
        F += _mann(spec['bedienung'], (-2.0 * GROESSE * g * 0.5, -7.6 * GROESSE * g, 7.0 * GROESSE * g), 3.14, {4: 4, 3: 3}.get(bild, 0))
        F += _mann(spec['bedienung'], (2.0 * GROESSE * g * 0.5, -7.6 * GROESSE * g, 7.0 * GROESSE * g), 3.14, {4: 3, 3: 4}.get(bild, 0))
    F += [f.bewegt(np.eye(3), np.array([0, -5.0 * GROESSE * g * 0.75, 11.4 * GROESSE * g * 0.95])) for f in mensch(spec['bedienung'], {4: 4, 3: 3}.get(bild, 0))]
    return F


def festungswagen(bild, spec):
    """Wandelnde Festung der Zwerge (Florens 10.12.: „ein dampf Wagen voller schützen“): Dampfwagen mit Kessel und
    Schornstein vorn, dahinter eine gepanzerte Kampfplattform mit Zinnenbrüstung, darauf drei Armbrustschützen."""
    gang = bild in (1, 2)
    F = []
    for k in (-1, 1):
        for y in (-5.0, 0.4, 5.6):
            _rad((k * 5.6, y, 2.6), 2.6, F, 'eisen')
    F += [kasten((0, 0.2, 4.4), (5.0, 8.2, 0.9), 'holz', rund=0.25),  # Fahrgestell
          kasten((0, 7.4, 3.6), (4.2, 1.0, 1.2), 'eisen', rund=0.3),  # Rammsporn
          zyl((0, 5.4, 7.6), 3.0, 3.6, 'bronze', (0, 1, 0)), zyl((0, 7.6, 7.6), 3.2, 0.35, 'gold', (0, 1, 0)),
          zyl((0, 3.2, 7.6), 3.2, 0.35, 'gold', (0, 1, 0)),
          zyl((0, 5.0, 12.2), 0.9, 2.4, 'eisen'), zyl((0, 5.0, 14.6), 1.25, 0.35, 'gold')]
    if gang or bild == 5:
        F += [kugel((0.3 * (bild - 1.5), 4.6 - i * 1.5, 16.0 + i * 1.6), 1.2 + i * 0.45, 'rauch') for i in range(3)]
    # Kampfplattform: Boden, Brüstung mit Zinnen ringsum (vorn niedriger, damit die Schützen über den Kessel zielen)
    F += [kasten((0, -2.4, 6.0), (5.2, 4.8, 0.6), 'holz', rund=0.2)]
    for k in (-1, 1):
        F.append(kasten((k * 5.0, -2.4, 8.4), (0.45, 4.8, 1.9), 'eisen', rund=0.15))
    F.append(kasten((0, -7.0, 8.4), (5.2, 0.45, 1.9), 'eisen', rund=0.15))
    for x in (-4.2, -1.4, 1.4, 4.2):
        F.append(kasten((x, -7.0, 10.7), (0.6, 0.5, 0.5), 'eisen', rund=0.1))
    for y in (-5.6, -2.4, 0.8):
        for k in (-1, 1):
            F.append(kasten((k * 5.0, y, 10.7), (0.5, 0.6, 0.5), 'eisen', rund=0.1))
    F += [kasten((k * 5.05, -2.4, 9.2), (0.12, 4.0, 0.25), 'gold', rund=0.05) for k in (-1, 1)]
    F = skaliere(F, spec.get('gross', 1.0))
    # drei Schützen: Stehen beim Fahren, sonst Anlegen/Schuss/Nachladen wie Fußvolk
    b = 0 if gang else bild
    sch = spec['schuetzen']
    g = spec.get('gross', 1.0)
    # Schützen in Zwergengröße dicht an dicht auf der Plattform (bei Monstergröße viele: „voller schützen“)
    # (Rechenzeit wächst mit jeder Figur: höchstens 4 × 3)
    nx = min(4, max(2, int((10.4 * g - 3.0) // 5.0) + 1))
    ny = min(3, max(1, int((9.6 * g - 3.0) // 5.0) + 1))
    for i in range(nx):
        for j in range(ny):
            x = (i - (nx - 1) / 2) * (10.4 * g - 4.0) / max(1, nx - 1)
            y = -2.4 * g + (j - (ny - 1) / 2) * (9.6 * g - 4.0) / max(1, ny - 1)
            F += _mann(sch, (x, y, 6.3 * g), 0, b if (i + j) % 2 == 0 else {5: 8, 8: 5}.get(b, b))
    return F


def festung(bild, spec):
    """Wandelnde Festung: Rundturm auf vier stampfenden Eisenbeinen, Kanone und Banner oben."""
    sw = {1: 1.0, 2: -1.0}.get(bild, 0.0)
    F = []
    for i, (x, y) in enumerate(((-4.0, 3.6), (4.0, 3.6), (-4.0, -3.6), (4.0, -3.6))):
        heb = sw * (1 if (i in (0, 3)) else -1)
        knie = np.array([x * 1.3, y * 1.1 + heb * 0.6, 5.6 + max(heb, 0)])
        F += [kapsel((x * 0.8, y * 0.8, 9.0), knie, 1.2, 'eisen', 1.0), kapsel(knie, (x, y + heb, 0.8 + max(heb, 0) * 0.8), 1.0, 'eisen', 0.9),
              zyl((x, y + heb, 0.6 + max(heb, 0) * 0.8), 1.5, 0.6, 'eisen')]
    F += [zyl((0, 0, 13.0), 5.6, 4.4, 'stein'), zyl((0, 0, 17.8), 6.2, 0.6, 'stein')]
    for a in range(8):
        w = a * math.pi / 4
        F.append(kasten((math.cos(w) * 5.6, math.sin(w) * 5.6, 19.0), (1.1, 1.1, 0.8), 'stein', dreh_z(w), 0.15))
    rueck = -1.0 if bild == 5 else 0
    F += [kapsel((0, 2.0 + rueck, 19.4), (0, 9.0 + rueck, 19.8), 1.2, 'bronze', 1.0), zyl((0, 0, 12.4), 5.7, 0.5, 'gold'),
          kapsel((-3.4, -3.4, 18.6), (-3.4, -3.4, 27.0), 0.3, 'holz'), kasten((-1.8, -3.4, 25.6), (1.6, 0.15, 1.2), 'stoff', rund=0.05)]
    if bild == 5:
        F += [kugel((0, 10.8, 20.0), 1.3, 'feuer'), kugel((0, 13.0, 20.4), 2.0, 'rauch')]
    F = skaliere(F, GROESSE)
    return F


def karren(bild, spec):
    """Salvenkarren: zweirädriger Karren mit Orgelgeschütz obenauf, zwei Mann Bedienung."""
    F = []
    for k in (-1, 1):
        _rad((k * 5.0, -1.0, 4.0), 4.0, F)
    F += [kasten((0, -1.0, 6.0), (4.6, 4.4, 0.6), 'holz', rund=0.2), kapsel((-2.0, 3.4, 5.6), (-2.6, 10.4, 2.6), 0.5, 'holz'),
          kapsel((2.0, 3.4, 5.6), (2.6, 10.4, 2.6), 0.5, 'holz')]
    R = dreh_x(0.08)
    rueck = -0.8 if bild == 5 else 0
    for i in range(5):
        x = (i - 2) * 1.4
        a = np.array([x, -3.0 + rueck, 7.6]); b = a + R @ np.array([0, 8.6, 0])
        F += [kapsel(a, b, 0.6, spec.get('lauf', 'eisen'), 0.55)]
        if bild == 5:
            F.append(kugel(b + R @ np.array([0, 1.2, 0]), 0.7, 'feuer'))
    F += [kasten((0, -0.6, 7.6), (3.6, 0.6, 0.9), 'bronze', R, 0.2)]
    if bild == 5:
        F.append(kugel((0, 8.4, 8.4), 2.2, 'rauch'))
    F = skaliere(F, GROESSE)
    bed = spec['bedienung']
    F += _mann(bed, (9.0, -3.0, 0), 0.5, {3: 3, 4: 4, 7: 7}.get(bild, _gang(bild)))
    F += _mann(bed, (-9.0, -4.0, 0), -0.5, {5: 8, 7: 7}.get(bild, _gang(bild)))
    return F


def kessel(bild, spec):
    """Faulwolke: großer Kessel auf einem Karren, aus dem grünes Gas quillt; Ratten schieben und rühren."""
    F = []
    for k in (-1, 1):
        _rad((k * 5.6, -1.0, 3.4), 3.4, F)
    F += [kasten((0, -1.0, 5.0), (5.0, 4.0, 0.6), 'holz', rund=0.2), ell((0, -1.0, 9.0), (4.4, 4.4, 3.6), 'eisen'),
          ell((0, -1.0, 12.3), (4.0, 4.0, 0.6), spec.get('ladung', 'gift')), kapsel((0, -5.6, 5.0), (0, -12.0, 1.0), 0.6, 'holz')]
    t = bild * 0.8
    F += [kugel((math.cos(t + i) * 1.6, -1.0 + math.sin(t + i) * 1.6, 14.4 + i * 2.2), 1.8 + i * 0.6, spec.get('wolke', 'gift'))
          for i in range(3 if bild not in (4, 5) else 5)]
    F = skaliere(F, GROESSE)
    bed = spec['bedienung']
    F += _mann(bed, (0.0, -15.0, 0), 0.0, _gang(bild))
    F += _mann(dict(bed, waffe='stab', waffe_st={'kopf': 'laterne', 'licht': 'gift'}), (8.5, -2.0, 0), 0.7,
               {3: 3, 4: 4, 5: 4, 7: 7}.get(bild, _gang(bild)))
    return F


GERAETE = {
    'bolzenorgel': lambda bild, spec: bolzenorgel(bild, spec['bedienung']),
    'kanone': kanone, 'raketen': raketen, 'katapult': katapult, 'balliste': balliste, 'moerser': moerser,
    'glocke': glocke, 'moorglocke': moorglocke, 'spiegel': spiegel, 'dampfwagen': dampfwagen, 'festung': festung, 'festungswagen': festungswagen, 'karren': karren, 'kessel': kessel,
}
