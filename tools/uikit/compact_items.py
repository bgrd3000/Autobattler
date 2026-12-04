"""Gegenstandsbilder verdichten: nur Felder behalten, die ein Gegenstand wirklich nutzt,
und gleiche Bilder nur einmal speichern. Schreibt css/ui/items.png und js/40-itemspr.js neu.

Aufruf: python3 -I compact_items.py <spielordner>
"""
import hashlib
import json
import os
import re
import sys

from PIL import Image

def compact(G):
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from modpfad import modpfad
    JS = modpfad(G, '40-itemspr.js')
    PNG = os.path.join(G, 'css', 'ui', 'items.png')
    PX = 32

    src = open(JS, encoding='utf8').read()
    head = src[:src.index('const ISPR')]
    cols = int(re.search(r'cols:\s*(\d+)', src).group(1))
    M = json.loads(re.search(r'm:\s*(\{.*\})\s*\}', src, re.S).group(1))
    im = Image.open(PNG).convert('RGBA')

    cells, seen, newm = [], {}, {}
    for key, k in M.items():
        c = im.crop(((k % cols) * PX, (k // cols) * PX, (k % cols) * PX + PX, (k // cols) * PX + PX))
        h = hashlib.md5(c.tobytes()).hexdigest()
        if h not in seen:
            seen[h] = len(cells)
            cells.append(c)
        newm[key] = seen[h]

    rows = (len(cells) + cols - 1) // cols
    out = Image.new('RGBA', (cols * PX, rows * PX), (0, 0, 0, 0))
    for n, c in enumerate(cells):
        out.paste(c, ((n % cols) * PX, (n // cols) * PX))
    out.save(PNG, optimize=True)

    head = re.sub(r'Jeder Gegenstand hat ein eigenes Bild\.', 'Gleiche Bilder liegen nur einmal im Sammelbild (compact_items.py).', head)
    open(JS, 'w', encoding='utf8').write(head + f'const ISPR = {{ cols: {cols}, rows: {rows}, m: {json.dumps(newm, ensure_ascii=False, separators=(",", ":"))} }};\n')
    print(f'Gegenstände {len(M)} · Felder vorher {im.width // PX * (im.height // PX)} · nachher {len(cells)} ({rows} Zeilen)')


if __name__ == '__main__':
    compact(sys.argv[1])
