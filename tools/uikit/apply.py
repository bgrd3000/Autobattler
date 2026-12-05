"""Baut die Zuordnungen aus dem Zuordner (Export-JSON) ins Spiel ein.
Aufruf: python3 -I apply.py <export.json> <imgpaths.json> <rel.json> <Spielordner>
- g|<k><q>, e|<K>: Rohstoffe/Element-Steine → css/ui/res.png (jetzt 32 px je Feld) + js/40-resspr.js
- k|<T>, h|<T>: Elementarwesen/Charaktere (nur Menüs) → css/ui/cre.png + js/40-crespr.js
- <slot>|<Name>: Gegenstandsgruppen → Felder in css/ui/items.png (Element-Varianten im Elementton umgefärbt)
- f|<Form><Güte>: geschmiedete Gegenstände (17-forge.js) → css/ui/forge.png, ein Feld je Element-Stein, in dessen Farbe getönt
  (Zuordnung von 40-forgespr.js bleibt; forge_icons.py würde die Bilder wieder aus dem Fundus wählen)
Werte: Bild-Id oder {i, h, s, b} (Farbton °, Sättigung %, Helligkeit % wie CSS-Filter)."""
import sys, os, re, json, math, colorsys
import numpy as np
from PIL import Image

EX, IP, RJ, G = sys.argv[1:5]
A = json.load(open(EX, encoding='utf8'))
P = json.load(open(IP))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modpfad import modpfad
UI = os.path.join(G, 'css/ui')
PX = 32

def css_filter(im, h=0, s=100, b=100):
    """wie CSS hue-rotate · saturate · brightness (gleiche Matrizen)"""
    a = np.asarray(im).astype(np.float32); rgb = a[..., :3] / 255
    t = math.radians(h); c, n = math.cos(t), math.sin(t)
    H = np.array([[0.213 + c * 0.787 - n * 0.213, 0.715 - c * 0.715 - n * 0.715, 0.072 - c * 0.072 + n * 0.928],
                  [0.213 - c * 0.213 + n * 0.143, 0.715 + c * 0.285 + n * 0.140, 0.072 - c * 0.072 - n * 0.283],
                  [0.213 - c * 0.213 - n * 0.787, 0.715 - c * 0.715 + n * 0.715, 0.072 + c * 0.928 + n * 0.072]])
    S = s / 100
    M = np.array([[0.213 + 0.787 * S, 0.715 - 0.715 * S, 0.072 - 0.072 * S],
                  [0.213 - 0.213 * S, 0.715 + 0.285 * S, 0.072 - 0.072 * S],
                  [0.213 - 0.213 * S, 0.715 - 0.715 * S, 0.072 + 0.928 * S]])
    rgb = np.clip(rgb @ H.T, 0, 1); rgb = np.clip(rgb @ M.T, 0, 1); rgb = np.clip(rgb * b / 100, 0, 1)
    a[..., :3] = rgb * 255
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def blocky(a, k):
    h, w = a.shape[0] // k * k, a.shape[1] // k * k
    a = a[:h, :w]; b = a[::k, ::k].repeat(k, 0).repeat(k, 1)
    return np.abs(a - b).max(axis=2).mean() < 1.5

def fit(path, val):
    """Quellbild → 32×32: Pixelkunst ganzzahlig skaliert, große Bilder weich verkleinert; Farbe wie im Zuordner"""
    im = Image.open(path).convert('RGBA')
    bb = im.getbbox() or (0, 0, *im.size)
    a = np.asarray(im).astype(np.int16)
    k = max([k for k in (2, 3, 4, 5, 6, 8) if blocky(a, k)], default=1)
    if k > 1: im = im.resize((im.width // k, im.height // k), Image.NEAREST); bb = im.getbbox() or (0, 0, *im.size)
    im = im.crop(bb)
    m = max(im.size)
    if m <= PX:
        f = max(1, PX // m); im = im.resize((im.width * f, im.height * f), Image.NEAREST)
    else:
        f = PX / m; im = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    out = Image.new('RGBA', (PX, PX)); out.paste(im, ((PX - im.width) // 2, (PX - im.height) // 2), im)
    if isinstance(val, dict): out = css_filter(out, val.get('h', 0), val.get('s', 100), val.get('b', 100))
    return out

iid = lambda v: v if isinstance(v, str) else v['i']

# ---------- Steine ----------
src = open(modpfad(G, '40-resspr.js'), encoding='utf8').read()
old = json.loads(re.search(r'm: (\{.*?\}) \}', src).group(1))
ocols = int(re.search(r'cols: (\d+)', src).group(1)); opx = int((re.search(r'px: (\d+)', src) or [0, 16])[1])
OA = Image.open(os.path.join(UI, 'res.png')).convert('RGBA')
keys = list(old)
for k, v in A.items():
    if k[:2] in ('g|', 'e|') and k[2:] not in keys: keys.append(k[2:])
cells = {}
for k in keys:
    v = A.get('g|' + k) or A.get('e|' + k)
    if v: cells[k] = fit(P[iid(v)], v)
    else:
        i = old[k]; c = OA.crop(((i % ocols) * opx, (i // ocols) * opx, (i % ocols + 1) * opx, (i // ocols + 1) * opx))
        cells[k] = c.resize((PX, PX), Image.NEAREST)
cols = 16; rows = (len(keys) + cols - 1) // cols
R = Image.new('RGBA', (cols * PX, rows * PX))
for n, k in enumerate(keys): R.paste(cells[k], ((n % cols) * PX, (n // cols) * PX))
R.save(os.path.join(UI, 'res.png'), optimize=True)
open(modpfad(G, '40-resspr.js'), 'w', encoding='utf8').write(
    '/* Autobattler · Bilder der Rohstoffe (je Güte 1 · 2 · 3+) und Element-Steine: Feld im Sammelbild css/ui/res.png\n'
    f'   ({PX} × {PX}, {cols} Spalten). Zugeordnet im Zuordner „Bilder zuordnen“, eingebaut mit tools/uikit/apply.py;\n'
    '   Rohstoffe ohne Eintrag behalten das gezeichnete Sechseck. */\n'
    f'const RSPR = {{ cols: {cols}, rows: {rows}, px: {PX}, m: {json.dumps({k: n for n, k in enumerate(keys)})} }};\n')
print('Steine', len(keys), 'davon zugeordnet', sum(1 for k in keys if A.get('g|' + k) or A.get('e|' + k)))

# ---------- Wesen und Charaktere (Menüs) ----------
fk = [k for k in A if k[:2] == 'k|']  # Charaktere (h|) bekommen keine Bilder (Florens, 30.11.)
if fk:
    cols = 16; rows = (len(fk) + cols - 1) // cols
    C = Image.new('RGBA', (cols * PX, rows * PX)); m = {}
    for n, k in enumerate(fk):
        C.paste(fit(P[iid(A[k])], A[k]), ((n % cols) * PX, (n // cols) * PX)); m[k[2:]] = n
    C.save(os.path.join(UI, 'cre.png'), optimize=True)
    open(modpfad(G, '40-crespr.js'), 'w', encoding='utf8').write(
        '/* Autobattler · Bilder der Elementarwesen und Charaktere für die Menüs (nicht auf dem Schlachtfeld):\n'
        f'   Feld im Sammelbild css/ui/cre.png ({PX} × {PX}, {cols} Spalten). Zugeordnet im Zuordner, eingebaut mit tools/uikit/apply.py. */\n'
        f'const CSPR = {{ cols: {cols}, rows: {rows}, px: {PX}, m: {json.dumps(m)} }};\n')
    print('Figuren', len(fk))

# ---------- Gegenstände ----------
items = json.load(open(RJ, encoding='utf8'))
def gk(x):
    n = re.sub(r'\s*\(.*\)$', '', x['n'])
    n = re.sub(r'^(Mithril|Adamant|Orichalkum)', 'Mithril/Adamant/Orichalkum-', n)
    if n.startswith('Talisman'): n = 'Talisman'
    return x['sl'] + '|' + n
isrc = open(modpfad(G, '40-itemspr.js'), encoding='utf8').read()
ISP = json.loads(re.search(r'm: (\{.*\}) \}', isrc).group(1)); icols = int(re.search(r'cols: (\d+)', isrc).group(1))
IA0 = Image.open(os.path.join(UI, 'items.png')).convert('RGBA')
# Das Sammelbild ist verdichtet (gleiche Bilder teilen ein Feld). Zum Schreiben erst jedem Gegenstand ein eigenes Feld geben.
IA = Image.new('RGBA', (icols * PX, ((len(ISP) + icols - 1) // icols) * PX), (0, 0, 0, 0))
for n, (key, k) in enumerate(list(ISP.items())):
    IA.paste(IA0.crop(((k % icols) * PX, (k // icols) * PX, (k % icols) * PX + PX, (k // icols) * PX + PX)), ((n % icols) * PX, (n // icols) * PX))
    ISP[key] = n
ELC = {'f': '#ff7a2f', 'i': '#5ab4ff', 'b': '#dff3ff', 'r': '#c08a4f', 'd': '#8a6bb8'}
def tint(im, col):
    """Element-Variante: Farbton zum Element hin, Helligkeit bleibt"""
    r, g, b = [int(col[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    th, _, ts = colorsys.rgb_to_hls(r, g, b)
    a = np.asarray(im).astype(np.float32) / 255; out = a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y, x, 3] < 0.05: continue
            h, l, s = colorsys.rgb_to_hls(*a[y, x, :3])
            out[y, x, :3] = colorsys.hls_to_rgb(th, l, max(s, 0.35 * ts) if ts > 0.2 else s * 0.3)
    return Image.fromarray((out * 255).astype(np.uint8), 'RGBA')
# Gegenstände mit Zuordnung, aber noch ohne Feld (z. B. Funde im Feldzug x…, seit 4.12. im Zuordner): neue Felder anhängen
neu = [x['id'] for x in items if A.get(gk(x)) and x['id'] not in ISP]
if neu:
    n0 = len(ISP)
    for n, i in enumerate(dict.fromkeys(neu)): ISP[i] = n0 + n
    big = Image.new('RGBA', (icols * PX, ((len(ISP) + icols - 1) // icols) * PX), (0, 0, 0, 0)); big.paste(IA, (0, 0)); IA = big
    print('neue Felder', len(ISP) - n0)
done = 0
for x in items:
    v = A.get(gk(x))
    if not v or x['id'] not in ISP: continue
    im = fit(P[iid(v)], v)
    if x.get('el') and x['el'][0] in ELC: im = tint(im, ELC[x['el'][0]])
    i = ISP[x['id']]; X, Y = (i % icols) * PX, (i // icols) * PX
    IA.paste(Image.new('RGBA', (PX, PX)), (X, Y)); IA.paste(im, (X, Y), im); done += 1
# ohne Farbreduktion: viele neue Bilder würden in 256 Farben sichtbar leiden
IA.save(os.path.join(UI, 'items.png'), optimize=True)
open(modpfad(G, '40-itemspr.js'), 'w', encoding='utf8').write(isrc[:isrc.index('const ISPR')] + f'const ISPR = {{ cols: {icols}, rows: {IA.height // PX}, m: {json.dumps(ISP, ensure_ascii=False, separators=(",", ":"))} }};\n')
print('Gegenstände', done)
# ---------- Geschmiedete Gegenstände (f|<Form><Güte>) ----------
FK = [k for k in A if k.startswith('f|')]
if FK:
    fsrc = open(modpfad(G, '40-forgespr.js'), encoding='utf8').read()
    FGS = json.loads(fsrc[fsrc.index('{', fsrc.index('const FGSPR')):fsrc.rindex('}') + 1])
    rsrc = open(modpfad(G, 'steine-elemente.js'), encoding='utf8').read()
    # Farbe je Element: aus den Stein-Paketen (n, c, v, el in einer Zeile) – dieselbe Farbe wie die Steine im Spiel
    STC = {e: c for c, e in re.findall(r"^\s+n: '[^']+', c: '(#[0-9a-fA-F]{6})', v: \d+, el: '(\w)'", rsrc, re.M)}
    assert len(STC) >= 14, 'Farben der Element-Steine nicht gefunden (steine-elemente.js)'
    FA = Image.open(os.path.join(UI, 'forge.png')).convert('RGBA')
    nf = 0
    for key in FK:
        w, q = key[2], int(key[3:])
        im0 = fit(P[iid(A[key])], A[key])
        for e, L in FGS['m'].get(w, {}).items():
            if q - 1 >= len(L): continue
            im = tint(im0, STC[e]) if e in STC else im0
            k = L[q - 1]; X, Y = (k % FGS['cols']) * PX, (k // FGS['cols']) * PX
            FA.paste(Image.new('RGBA', (PX, PX)), (X, Y)); FA.paste(im, (X, Y), im); nf += 1
    FA.save(os.path.join(UI, 'forge.png'), optimize=True)
    print('Geschmiedet', len(FK), 'Gruppen,', nf, 'Felder')
# Überflüssige Bilder nicht mitliefern: gleiche Felder zusammenlegen, ungenutzte weglassen
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compact_items import compact
compact(os.path.dirname(os.path.dirname(UI)))
