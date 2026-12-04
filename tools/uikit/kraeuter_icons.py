"""Kräuter: ein Bild je Wirkung (Florens, 4.12., Multiple-Choice „Bild je Wirkung").
Zauber bekommen eine Schriftrolle oder ein Buch (Kategorie „Rollen & Bücher"), Tränke ein Fläschchen (Pool „u" der Schmiede).
Wahl nach Farbe der Wirkung aus Florens' Fundus (Atlanten des Bilder-Zuordners), nur Pakete, die auch die Schmiede nutzt,
nur scharfe 32x32-Pixelbilder, kein Bild doppelt.
Aufruf: FUNDUS=/pfad/ python3 tools/uikit/kraeuter_icons.py [Spielordner]
  → Vorschau kraeuter_preview.png im Fundus-Ordner; mit Spielordner zusätzlich src/css/ui/kraeuter.png und das Modul 40-kraeuterspr.js (Pfad aus src/module.json).
Bilder aus dem Zuordner (Gruppen k|<Wirkung>) baut tools/uikit/apply_kraeuter.py ein."""
import json, colorsys, sys, os
from PIL import Image, ImageDraw
D = os.environ.get('FUNDUS', '/tmp/fundus/')
img = json.load(open(D + 'img.json')); pool = json.load(open(D + 'pool.json'))
BAN = set(json.load(open(os.path.join(os.path.dirname(__file__), 'forge_icons_ban.json'))))
A = [Image.open(D + f'atlas{i}.png').convert('RGBA') for i in range(5)]

def tile(n):
    pg, k = divmod(n, 3072); r, c = divmod(k, 64)
    return A[pg].crop((c * 32, r * 32, c * 32 + 32, r * 32 + 32))

# Zauber (z) und Tränke (t): Farbe der Wirkung. Schlüssel wie KZS (17-kraeuter.js) bzw. FORGE.potion (17-forge.js)
WIRK = {
    'z': {'licht': '#ffe27a', 'blitz': '#b8a7ff', 'tod': '#b9b3a6', 'geist': '#a6f0ef', 'tiefe': '#2f5f8f', 'leere': '#4a3f5c',
          'sturmfeuer': '#ff7a2f', 'lava': '#e0502a', 'hoellenfeuer': '#a83060', 'eissturm': '#9fd8ff', 'steinhagel': '#a08a6a', 'fire': '#ffa040'},
    't': {'leben': '#6fdc7a', 'blut': '#c2303e', 'zeit': '#d8b07a', 'regen': '#4fd0a0', 'sturmlauf': '#dff3ff', 'zaeh': '#c08a4f',
          'klingengift': '#7ad04a', 'standhaft': '#8a6bb8', 'heal': '#e04848', 'haste': '#5ab4ff', 'rage': '#ff7a2f', 'ward': '#a0a0a0'}
}
# Zauber: zuerst Bilder, deren Name passt (farbige Rollen von jfranci, Bücher aus Mega), dann nach Farbe
KW = {'licht': ['GoldScroll'], 'blitz': ['ArcaneScroll'], 'tod': ['SteelScroll'], 'geist': ['DiamondScroll'],
      'tiefe': ['azure_tome', 'azure_grimoire'], 'leere': ['violet_tome'], 'sturmfeuer': ['FireScroll'], 'lava': ['BloodScroll'],
      'hoellenfeuer': ['crimson_tome'], 'eissturm': ['IceScroll'], 'steinhagel': ['StoneScroll'], 'fire': ['umber_grimoire_of_fireball']}
NICHT = ['Arrow', 'map', 'chart', 'letter', 'plan', 'inkpot', 'quill']
hx = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))

def scharf(n):
    px = list(tile(n).get_flattened_data()); op = [p for p in px if p[3] > 200]; halb = [p for p in px if 20 < p[3] <= 200]
    return len(op) >= 120 and len(halb) <= 0.08 * len(op)

def col(n):
    px = [p for p in tile(n).get_flattened_data() if p[3] > 200]
    sw = 0; acc = [0, 0, 0]
    for r, g, b, a in px:
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); w = 0.15 + s * v
        acc[0] += r / 255 * w; acc[1] += g / 255 * w; acc[2] += b / 255 * w; sw += w
    return [c / sw for c in acc], len(set(p[:3] for p in px))

def dist(c, t):
    h1, s1, v1 = colorsys.rgb_to_hsv(*c); h2, s2, v2 = colorsys.rgb_to_hsv(*t)
    dh = min(abs(h1 - h2), 1 - abs(h1 - h2))
    return (dh * 4 * min(s1, s2) * 2) ** 2 + ((s1 - s2) * 1.2) ** 2 + ((v1 - v2) * 1.0) ** 2

ok_src = {img[n][9] for f in pool for n in pool[f]}
cand = {
    'z': [n for n, x in enumerate(img) if x[3] == 'Rollen & Bücher' and x[9] in ok_src and n not in BAN and not any(w in x[4] for w in NICHT) and scharf(n)],
    't': [n for n in pool['u'] if n not in BAN and scharf(n)]
}
PICK = {}
for art in 'zt':
    C = {n: col(n) for n in cand[art]}; used = set()
    # Wirkungen mit passenden Namen zuerst, dann die mit kräftigen Farben
    for k in sorted(WIRK[art], key=lambda k: (k not in KW, -colorsys.rgb_to_hsv(*hx(WIRK[art][k]))[1])):
        frei = [n for n in cand[art] if n not in used]
        nam = [n for n in frei if any(w in img[n][4] for w in KW.get(k, []))]
        n = min(nam or frei, key=lambda n: dist(C[n][0], hx(WIRK[art][k])))
        used.add(n); PICK[k] = n
print({a: len(cand[a]) for a in cand}, 'Kandidaten')

order = list(PICK.values())
# Vorschau: Zauber oben, Tränke unten, je Bild 3-fach mit Farbfeld
S = 3; cw = 32 * S + 10
out = Image.new('RGBA', (12 * cw + 10, 2 * (cw + 28) + 10), (30, 27, 25, 255)); d = ImageDraw.Draw(out)
for ri, art in enumerate('zt'):
    for ci, k in enumerate(WIRK[art]):
        x, y = 10 + ci * cw, 10 + ri * (cw + 28)
        d.rectangle((x - 2, y - 2, x + 32 * S + 1, y + 32 * S + 1), outline=WIRK[art][k])
        out.alpha_composite(tile(PICK[k]).resize((32 * S, 32 * S), Image.NEAREST), (x, y))
        d.text((x, y + 32 * S + 6), k, fill=(220, 200, 150))
out.save(D + 'kraeuter_preview.png')

if len(sys.argv) > 1:
    REPO = sys.argv[1]; cols = 8; rows = (len(order) + cols - 1) // cols
    sh = Image.new('RGBA', (cols * 32, rows * 32), (0, 0, 0, 0))
    for i, n in enumerate(order): sh.alpha_composite(tile(n), ((i % cols) * 32, (i // cols) * 32))
    sh.save(REPO + '/src/css/ui/kraeuter.png', optimize=True)
    src = sorted({img[n][9] for n in order})
    m = {k: order.index(n) for k, n in PICK.items()}
    js = ('/* Autobattler · Bild je Wirkung der Kräuter (Zauber: Rolle/Buch, Trank: Fläschchen) = Feld in css/ui/kraeuter.png (32 × 32, '
          + str(cols) + ' Spalten).\n   Erzeugt mit tools/uikit/kraeuter_icons.py, Bilder aus dem Zuordner (Gruppen k|…) mit tools/uikit/apply_kraeuter.py –\n'
          '   nicht von Hand ändern. Quellen: ' + ', '.join(src) + ' */\n'
          'const KZSPR = ' + json.dumps({'cols': cols, 'rows': rows, 'm': m, 'fund': PICK}, separators=(',', ':')) + ';\n')
    open(__import__('modpfad').modpfad(REPO + '/src', '40-kraeuterspr.js'), 'w').write(js)
    print(len(order), 'Bilder; Quellen:', src)
