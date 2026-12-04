"""Schreibt die Skript-Tags in src/index.html neu aus src/module.json (Ladereihenfolge).
Neues Modul: Datei anlegen, Pfad an der richtigen Stelle in module.json eintragen, dann: python3 tools/liste.py
Prüft dabei: jede Datei der Liste gibt es, kein Dateiname doppelt, keine .js-Datei unter kern/ oder inhalt/ fehlt in der Liste."""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
cfg = json.load(open(os.path.join(SRC, 'module.json'), encoding='utf-8'))
order = cfg['module']
fehl = [f for f in order if not os.path.exists(os.path.join(SRC, *f.split('/')))]
assert not fehl, 'in module.json, aber nicht im Ordner: ' + ', '.join(fehl)
names = [os.path.basename(f) for f in order]
assert len(set(names)) == len(names), 'Dateiname doppelt: ' + ', '.join(sorted(n for n in set(names) if names.count(n) > 1))
da = [os.path.relpath(os.path.join(d, f), SRC).replace(os.sep, '/') for top in ('kern', 'inhalt') for d, _, fs in os.walk(os.path.join(SRC, top)) for f in fs if f.endswith('.js')]
ohne = sorted(set(da) - set(order))
assert not ohne, 'im Ordner, aber nicht in module.json: ' + ', '.join(ohne)
assert all(f in order for f in cfg.get('hold', [])), 'hold nennt ein Modul, das nicht unter module steht'
p = os.path.join(SRC, 'index.html')
h = open(p, encoding='utf-8').read()
rx = re.compile(r'([ \t]*)<script src="(?:kern|inhalt)/[^"]+"></script>\n')
m = list(rx.finditer(h))
assert m, 'keine Skript-Tags in index.html gefunden'
assert all(m[i].end() == m[i + 1].start() for i in range(len(m) - 1)), 'Skript-Tags stehen nicht in einem Block'
ind = m[0].group(1)
neu = h[: m[0].start()] + ''.join(f'{ind}<script src="{f}"></script>\n' for f in order) + h[m[-1].end() :]
if neu != h:
    open(p, 'w', encoding='utf-8').write(neu)
print(f'{len(order)} Module, {len(cfg.get("hold", []))} zurückgehalten;', 'index.html neu geschrieben' if neu != h else 'index.html stimmt')
