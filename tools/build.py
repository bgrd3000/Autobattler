"""Baut aus den Modulen in src/ das Ein-Datei-Paket index.html (das liefert der Server aus).
Aufruf im Repo-Ordner: python3 tools/build.py

Was ins Paket kommt:
  - css/stil/*.css (Grundstile), css/theme.css und jedes weitere Stilblatt aus index.html eingebettet; die Bilder des Themas (css/ui/*.png) als data-URI
  - alle Module aus src/module.json ("module") in Ladereihenfolge – außer denen unter "hold"
  - die Oberfläche „Schiefer & Gold“ (css/skin-mix.css) samt ihren Bildern (seit 0.19 das einzige Schema)
Bilder, die Module zur Laufzeit laden (css/ui/items.png …), liefert server.js aus src/css/ aus."""
import base64, json, os, re


def flat(SRC):
    """index.html des Ein-Datei-Pakets als Text; SRC = Ordner mit index.html, module.json, css/ und den Modul-Ordnern (kern/, inhalt/)"""
    rd = lambda *p: open(os.path.join(SRC, *p), encoding='utf-8').read()
    cfg = json.loads(rd('module.json'))
    order, hold = cfg['module'], cfg.get('hold', [])
    assert all(f in order for f in hold), 'module.json: hold nennt ein Modul, das nicht unter module steht'
    assert len(set(os.path.basename(f) for f in order)) == len(order), 'module.json: zwei Module mit gleichem Dateinamen'
    h = rd('index.html')
    tags = re.findall(r'<script src="((?:kern|inhalt)/[^"]+)"></script>', h)
    assert tags == order, 'Skript-Tags in src/index.html und src/module.json passen nicht zusammen – python3 tools/liste.py'
    # Grundstile: css/stil/*.css (bis 10.12. eine Datei css/style.css), in src/index.html in der Reihenfolge ihrer Namen
    # eingebunden – die Reihenfolge ist die Kaskade. Eingebettet werden sie unten mit den übrigen Stilblättern (emb).
    stil = sorted(f for f in os.listdir(os.path.join(SRC, 'css', 'stil')) if f.endswith('.css'))
    assert re.findall(r'<link[^>]*href="css/stil/([^"]+)"', h) == stil, \
        'src/index.html bindet nicht genau die Dateien aus css/stil/ in der Reihenfolge ihrer Namen ein'
    if os.path.exists(os.path.join(SRC, 'css', 'theme.css')):
        uri = lambda m: 'url(data:image/png;base64,' + base64.b64encode(open(os.path.join(SRC, 'css', m.group(2)), 'rb').read()).decode() + ')'
        th = re.sub(r'url\((["\']?)(ui/[^)"\']+\.png)\1\)', uri, rd('css', 'theme.css'))
        assert not re.search(r'url\(["\']?ui/', th), 'theme.css: Bild nicht eingebettet'
        h, n = re.subn(r'<link[^>]*href="css/theme.css"[^>]*>', lambda m: '<style>\n' + th + '\n</style>', h, count=1)
        assert n == 1, 'theme.css nicht eingebunden'
    # Oberfläche „Schiefer & Gold“ (css/skin-mix.css, seit 0.19 das einzige Schema): mit ihren Bildern einbetten
    def skin(m):
        uri2 = lambda k: 'url(data:image/png;base64,' + base64.b64encode(open(os.path.join(SRC, 'css', k.group(2)), 'rb').read()).decode() + ')'
        css = re.sub(r'url\((["\']?)(ui[-a-z]*/[^)"\']+\.png)\1\)', uri2, rd('css', m.group(1)))
        assert 'url(' not in css.replace('url(data:', ''), m.group(1) + ': Bild nicht eingebettet'
        return '<style>\n' + css + '\n</style>'
    h = re.sub(r'<link[^>]*href="css/(skin-[^"]+\.css)"[^>]*>', skin, h)
    # weitere Stilblätter (z. B. css/start.css) einbetten; Bilder darin gibt es keine
    def emb(m):
        css = rd(*m.group(1).split('/'))
        assert not re.search(r'url\(\s*(?!["\']?data:)', css), m.group(1) + ': verweist auf eine Datei, die das Paket nicht enthält'
        return '<style>\n' + css + '\n</style>'
    h = re.sub(r'<link[^>]*href="(css/[^"]+\.css)"[^>]*>', emb, h)
    assert 'href="css/' not in h, 'index.html verweist noch auf eine CSS-Datei, die das Paket nicht enthält'
    js = '\n'.join(rd(*f.split('/')).replace('</script', '<\\/script') for f in order if f not in hold)
    first = [True]

    def sub(m):
        if first[0]:
            first[0] = False
            return '\n    <script>\n' + js + '\n    </script>'
        return ''

    return re.sub(r'\s*<script src="(?:kern|inhalt)/[^"]+"></script>', sub, h)


if __name__ == '__main__':
    ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    h = flat(os.path.join(ROOT, 'src'))
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(h)
    print('index.html gebaut:', len(h), 'Zeichen')
