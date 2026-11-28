"""Baut aus den Modulen in src/ das Ein-Datei-Paket index.html (das liefert der Server aus).
Aufruf im Repo-Ordner: python3 tools/build.py"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
order = json.load(open(os.path.join(SRC, 'order.json')))
h = open(os.path.join(SRC, 'index.html')).read()
css = open(os.path.join(SRC, 'css', 'style.css')).read()
h = re.sub(r'<link[^>]*href="css/style.css"[^>]*>', lambda m: '<style>\n' + css + '\n</style>', h, count=1)
tags = re.findall(r'<script src="js/([^"]+)"></script>', h)
assert tags == order, 'Skript-Tags in src/index.html und src/order.json passen nicht zusammen'
js = '\n'.join(open(os.path.join(SRC, 'js', f)).read().replace('</script', '<\\/script') for f in order)
first = [True]


def sub(m):
    if first[0]:
        first[0] = False
        return '\n    <script>\n' + js + '\n    </script>'
    return ''


h = re.sub(r'\s*<script src="js/[^"]+"></script>', sub, h)
open(os.path.join(ROOT, 'index.html'), 'w').write(h)
print('index.html gebaut:', len(h), 'Zeichen')
