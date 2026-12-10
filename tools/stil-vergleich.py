"""Stil-Vergleich: berechnete Stile aller Elemente in festen Spielständen – zum Aufräumen der Grundstile (css/stil/).

  python3 tools/stil-vergleich.py aufnehmen /tmp/stil/vorher      Stile und Bilder ablegen
  python3 tools/stil-vergleich.py aufnehmen /tmp/stil/nachher
  python3 tools/stil-vergleich.py vergleichen /tmp/stil/vorher /tmp/stil/nachher

Nimmt die Szenen aus tools/bild.py (ohne 'figuren' und lange Schlachten) und dazu einige Tafeln,
je Volk und Breite (VOELKER=zw,or BREITEN=390,768,1400). Der Zufall ist fest (Math.random mit Saat),
CSS-Animationen und Übergänge stehen still. Für jedes sichtbare Element (und ::before/::after)
werden alle berechneten Eigenschaften abgelegt. „vergleichen“ meldet jede Abweichung; Bilder werden
zusätzlich pixelweise verglichen. Gleiche Stile in allen Szenen = das Aufräumen ändert nichts Sichtbares
(Hover- und Fokus-Zustände prüft es nicht).
"""
import os, sys, json, re, pathlib, subprocess, importlib.util

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('bild', ROOT / 'tools' / 'bild.py')
bild = importlib.util.module_from_spec(spec); spec.loader.exec_module(bild)

VOELKER = os.environ.get('VOELKER', 'zw,or,he').split(',')
BREITEN = [int(b) for b in os.environ.get('BREITEN', '390,768,1400').split(',')]
WEG = {'figuren', 'laufband', 'farbe', 'schlacht'}  # laufen in Echtzeit, nicht fest
SZENEN = {k: v for k, v in bild.SZENEN.items() if k not in WEG}
# weitere Tafeln (Menü, Spieloptionen, Heer-Übersicht des Gegners …): fester Spielstand wie in bild.py
SZENEN['setup'] = ("newRun(); setupOpen(''); startRender(); render();", None, 500)

SAAT = """(() => { let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const T0 = 1796900000000; Date.now = () => T0; })();"""
STILL = "*,*::before,*::after{animation-play-state:paused!important;animation-delay:0s!important;transition:none!important;caret-color:transparent!important}"

# Ausgabe: [Stile, Elemente]; Stile einmal je eindeutiger Fassung, Elemente als (Pfad, Stil-Nummer)
DUMP = """() => {
  const stile = [], nr = new Map(), el = [];
  const pfad = e => { const p = []; for (; e && e.nodeType === 1; e = e.parentElement) { let i = 0, s = e; while ((s = s.previousElementSibling)) i++; p.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ':' + i); } return p.join('>'); };
  const merk = s => { let t = ''; for (let i = 0; i < s.length; i++) { const k = s[i]; t += k + ':' + s.getPropertyValue(k) + ';'; }
    let n = nr.get(t); if (n === undefined) { n = stile.length; stile.push(t); nr.set(t, n); } return n; };
  const weg = new Set();
  for (const e of document.querySelectorAll('body *')) {
    if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE') continue;
    if (e.parentElement && weg.has(e.parentElement)) { weg.add(e); continue; }
    const s = getComputedStyle(e); if (s.display === 'none') { weg.add(e); el.push([pfad(e), -1]); continue; }
    el.push([pfad(e), merk(s)]);
    for (const ps of ['::before', '::after']) { const q = getComputedStyle(e, ps); if (q.content && q.content !== 'none') el.push([pfad(e) + ps, merk(q)]); }
  }
  return [stile, el];
}"""

def aufnehmen(ziel):
    from playwright.sync_api import sync_playwright
    ziel = pathlib.Path(ziel); ziel.mkdir(parents=True, exist_ok=True)
    subprocess.run(['python3', 'tools/build.py'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    url = 'file://' + str(ROOT / 'index.html'); fehler = []
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        for b in BREITEN:
            for v in VOELKER:
                for name, (js, sel, warte) in SZENEN.items():
                    pg = br.new_page(viewport={'width': b, 'height': 900}, device_scale_factor=1)
                    pg.add_init_script(SAAT)
                    pg.on('pageerror', lambda e, n=name: fehler.append(f'{n}: {e}'))
                    pg.goto(url); pg.wait_for_timeout(800)
                    pg.add_style_tag(content=STILL)
                    pg.evaluate(bild.HILF + f"window.__VOLK = {v!r}; window.__FIG = '';")
                    try:
                        pg.evaluate(f'() => {{ {js} }}'); pg.wait_for_timeout(min(warte, 900))
                        n = f'{name}-{v}-{b}'
                        (ziel / f'{n}.json').write_text(json.dumps(pg.evaluate(DUMP)))
                        pg.add_style_tag(content='canvas{visibility:hidden!important}')  # Zeichenflächen laufen weiter
                        pg.screenshot(path=str(ziel / f'{n}.png'), full_page=True)
                        print('✓', n)
                    except Exception as e:
                        fehler.append(f'{name}-{v}-{b}: {str(e).splitlines()[0][:160]}')
                    pg.close()
        br.close()
    print(f'Fehler: {len(fehler)}'); [print('  ' + f) for f in fehler]

# Elemente mit id sind eindeutig: ihre Stelle unter den Geschwistern zählt nicht (sonst verschiebt ein entferntes
# Sprite-Symbol alle späteren Pfade). WEGLASSEN = Regex für Pfade, die bewusst entfernt wurden (z. B. 'symbol#u-rune').
WEGLASSEN = re.compile(os.environ['WEGLASSEN']) if os.environ.get('WEGLASSEN') else None

def lies(f):
    stile, el = json.loads(f.read_text())
    st = [dict(p.split(':', 1) for p in t.split(';') if ':' in p) for t in stile]
    return {re.sub(r'(#[^:>]+):\d+', r'\1', k): (st[n] if n >= 0 else {'display': 'none'}) for k, n in el
            if not (WEGLASSEN and WEGLASSEN.search(k))}

def vergleichen(a, b):
    from PIL import Image, ImageChops
    a, b = pathlib.Path(a), pathlib.Path(b); diff = 0
    for fa in sorted(a.glob('*.json')):
        fb = b / fa.name
        if not fb.exists(): print('fehlt nachher:', fa.name); diff += 1; continue
        A, B = lies(fa), lies(fb)
        n = 0
        for k in sorted(set(A) | set(B)):
            if A.get(k) != B.get(k):
                n += 1
                if n <= 5:
                    x, y = A.get(k) or {}, B.get(k) or {}
                    d = {p: (x.get(p), y.get(p)) for p in set(x) | set(y) if x.get(p) != y.get(p)}
                    print(f'  {fa.stem}: {k[-90:]}  {json.dumps(d, ensure_ascii=False)[:300]}')
        pa, pb = a / (fa.stem + '.png'), b / (fa.stem + '.png')
        bild_gleich = pa.exists() and pb.exists() and Image.open(pa).size == Image.open(pb).size and \
            ImageChops.difference(Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')).getbbox() is None
        print(('✓ ' if n == 0 else '✗ ') + fa.stem + f': {len(A)} Elemente, {n} abweichend, Bild ' + ('gleich' if bild_gleich else 'ANDERS'))
        diff += n
    print('Abweichungen gesamt:', diff); sys.exit(1 if diff else 0)

if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'aufnehmen': aufnehmen(sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == 'vergleichen': vergleichen(sys.argv[2], sys.argv[3])
    else: print(__doc__)
