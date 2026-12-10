"""Pixel-Sprites · Farben: Stoffe (Materialien) und ihre Farbstufen.

Jeder Stoff hat eine Rampe aus 4 Stufen (dunkel → hell); Metalle eine fünfte für den Glanz, leuchtende Stoffe
(Feuer, Sternenlicht) feste helle Stufen ohne Schatten. Schatten wandern leicht ins Blau, Lichter ins Warme –
das gibt der Pixelgrafik Tiefe statt grauer Schatten.

Farben der Seite wie im Spiel (48-gfx-figures.js, GF_SIDE): Spieler dunkelrot mit Goldsaum, Gegner hell mit rotem Saum.
"""
import colorsys

KONTUR = (22, 16, 24)

SEITE = [
    {'stoff': '#6c2230', 'saum': '#c9a24a'},  # Spieler
    {'stoff': '#e8dcc2', 'saum': '#7a2630'},  # Gegner
]

# Grundstoffe für alle Völker; ein Volk überschreibt einzelne (voelker/<kürzel>.py, FARBEN)
GRUND = {
    'haut': '#e0b896',
    'haar': '#5a4030',
    'auge': '#1a1622',
    'metall': '#b8bec8',
    'gold': '#d8b04a',
    'holz': '#6a4a2c',
    'leder': '#5c3c28',
    'weiss': '#ece4d0',
    'dunkel': '#2e2e3a',
    'akzent': '#34508e',
    'feder': '#f2c64c',
    'pferd': '#7a5a40',
    'maehne': '#3a2a20',
    'huf': '#2a2224',
    'adler': '#6a4a30',
    'adlerkopf': '#f0ece0',
    'schnabel': '#e8b030',
    'fluegel': '#f4f0e8',
    'rauch': '#9a9a9a',
    'phoenix': '#c8361a',
    'phoenixkopf': '#f08a20',
    # weitere Völker, Tiere und Wesen (claude/pixel-sprites.md, „pixel sprites für alle“)
    'bart': '#5a4030',
    'fell': '#7a5a3a',
    'fellhell': '#c8b48a',
    'horn': '#d8ccae',
    'knochen': '#e2d8bc',
    'nase': '#d88a8a',
    'bronze': '#b07a3a',
    'eisen': '#5e6268',
    'stein': '#8a8478',
    'rinde': '#5a4632',
    'moos': '#5f7f34',
    'blatt': '#6a8a3a',
    'pilz': '#b84a3a',
    'schuppe': '#4f8a5a',
    'bauch': '#d8c89a',
    'kroete': '#6a7a3a',
    'geist': '#bfe6d8',
    'wasser': '#3a7ab8',
    'schlamm': '#5a4a32',
    'wolke': '#c8ccd8',
    'schatten': '#3a3048',
    'farbe': '#2a5aa8',
}
METALLE = {'metall', 'gold', 'bronze', 'eisen'}
# leuchtend: feste Stufen (dunkel → hell), kein Licht
LEUCHT = {
    'stern': ['#6aa8e8', '#a8d8ff', '#e0f4ff', '#ffffff'],
    'feuer': ['#a82a12', '#e0601a', '#ffb030', '#fff0a0'],
    'blitz': ['#e0a040', '#ffd060', '#fff0b0', '#ffffff'],
    'glut': ['#2a8a3a', '#5ad06a', '#a8f0a0', '#e8ffe0'],  # grüne Augen und Geisterlicht (Hain)
    'gift': ['#4a7a1a', '#7ab82a', '#b8e050', '#eaffa0'],  # Seuchengas, Giftlichter (Sumpf)
    'rotauge': ['#8a1a1a', '#d02a2a', '#ff7050', '#ffd0b0'],
    'lava': ['#7a1a0a', '#c8401a', '#f08a2a', '#ffd070'],
    'mond': ['#6a5a9a', '#a898d8', '#dcd4ff', '#ffffff'],
    'sonne': ['#c87a1a', '#f0b030', '#ffe070', '#fffbe0'],
    'eis': ['#5a8ab8', '#9ac8e8', '#d8f0ff', '#ffffff'],
}


def _hex(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _rgb8(c):
    return tuple(max(0, min(255, round(v * 255))) for v in c)


def _schieb(hue, ziel, f):
    d = ((ziel - hue + 0.5) % 1.0) - 0.5
    return (hue + d * f) % 1.0


def rampe(hexfarbe, metall=False):
    """4 Stufen (5 bei Metall) als RGB-Tupel."""
    r, g, b = _hex(hexfarbe)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    stufen = []
    for lf, hs, sf in ((0.5, 0.10, 1.05), (0.74, 0.05, 1.0), (1.0, 0.0, 1.0), (1.22, -0.05, 0.92)):
        hh = _schieb(h, 0.66, hs) if hs > 0 else _schieb(h, 0.12, -hs)
        ll = min(0.95, l * lf) if lf <= 1 else min(0.95, l + (1 - l) * (lf - 1) * 1.1)
        stufen.append(_rgb8(colorsys.hls_to_rgb(hh, ll, min(1, s * sf))))
    if metall:
        stufen.append(_rgb8(colorsys.hls_to_rgb(_schieb(h, 0.12, 0.05), min(0.97, l + (1 - l) * 0.75), s * 0.6)))
    return stufen


def palette(volk_farben, seite):
    """Stoffname → Rampe, für ein Volk und eine Seite (0 Spieler, 1 Gegner)."""
    f = dict(GRUND)
    f.update(volk_farben)
    f.update(SEITE[seite])
    P = {k: rampe(v, k in METALLE) for k, v in f.items()}
    for k, v in LEUCHT.items():
        P[k] = [_rgb8(_hex(x)) for x in v]
    return P


def stufe(stoff, hell, glanz):
    """Helligkeit (0..1) → Stufe der Rampe."""
    if stoff in LEUCHT:
        return 3 if hell > 0.75 else 2 if hell > 0.5 else 1
    i = 0 if hell < 0.42 else 1 if hell < 0.62 else 2 if hell < 0.84 else 3
    if stoff in METALLE and glanz > 0.5:
        return 4
    return i
