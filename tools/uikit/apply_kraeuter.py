"""Baut die Bilder der Kräuter-Wirkungen aus dem Zuordner (Gruppen z|<Wirkung>, z. B. z|blitz) ins Spiel ein:
css/ui/kraeuter.png (Feld je Wirkung laut 40-kraeuterspr.js; neue Wirkungen bekommen ein neues Feld).
Aufruf: python3 -I apply_kraeuter.py <export.json> <imgpaths.json> <Spielordner/src>
Werte im Export: Bild-Id oder {i, h, s, b} (Farbton °, Sättigung %, Helligkeit %) – wie apply.py, dessen Bild-Anpassung hier
(fit, css_filter) übernommen ist. Die übrigen Gruppen baut apply.py ein; beide lassen sich nacheinander aufrufen."""
import sys, os, re, json, math
import numpy as np
from PIL import Image

EX, IP, G = sys.argv[1:4]
A = json.load(open(EX, encoding='utf8'))
P = json.load(open(IP))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modpfad import modpfad
PNG = os.path.join(G, 'css/ui/kraeuter.png'); JSF = modpfad(G, '40-kraeuterspr.js')
PX = 32

def css_filter(im, h=0, s=100, b=100):
    """wie CSS hue-rotate · saturate · brightness (wie apply.py)"""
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
    """Quellbild → 32×32: Pixelkunst ganzzahlig skaliert, große Bilder weich verkleinert (wie apply.py)"""
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im).astype(np.int16)
    k = max([k for k in (2, 3, 4, 5, 6, 8) if blocky(a, k)], default=1)
    if k > 1: im = im.resize((im.width // k, im.height // k), Image.NEAREST)
    im = im.crop(im.getbbox() or (0, 0, *im.size))
    m = max(im.size)
    if m <= PX:
        f = max(1, PX // m); im = im.resize((im.width * f, im.height * f), Image.NEAREST)
    else:
        f = PX / m; im = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    out = Image.new('RGBA', (PX, PX)); out.paste(im, ((PX - im.width) // 2, (PX - im.height) // 2), im)
    if isinstance(val, dict): out = css_filter(out, val.get('h', 0), val.get('s', 100), val.get('b', 100))
    return out

iid = lambda v: v if isinstance(v, str) else v['i']

src = open(JSF, encoding='utf8').read()
D = json.loads(re.search(r'const KZSPR = (\{.*\});', src).group(1))
OA = Image.open(PNG).convert('RGBA')
cells = {k: OA.crop(((i % D['cols']) * PX, (i // D['cols']) * PX, (i % D['cols'] + 1) * PX, (i // D['cols'] + 1) * PX)) for k, i in D['m'].items()}
neu = 0
for g, v in A.items():
    if g.startswith('z|') and v:
        cells[g[2:]] = fit(P[iid(v)], v); neu += 1
keys = list(D['m']) + [k for k in cells if k not in D['m']]
cols = D['cols']; rows = (len(keys) + cols - 1) // cols
R = Image.new('RGBA', (cols * PX, rows * PX))
for n, k in enumerate(keys): R.paste(cells[k], ((n % cols) * PX, (n // cols) * PX))
R.save(PNG, optimize=True)
D.update(rows=rows, m={k: n for n, k in enumerate(keys)})
open(JSF, 'w', encoding='utf8').write(re.sub(r'const KZSPR = \{.*\};', lambda _: 'const KZSPR = ' + json.dumps(D, separators=(',', ':')) + ';', src))
print(neu, 'Kräuter-Bilder eingebaut,', len(keys), 'Felder')
