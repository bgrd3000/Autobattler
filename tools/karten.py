"""Alle Karten als Bilder (Karten-Review, Ideenliste Punkt 4): je Karte das Spielfeld beim Aufstellen, dazu Kontaktbögen.

  python3 tools/karten.py                 alle Karten → AUS/karten/NNN.png und AUS/karten-bogen-K.png (je 20 Karten)
  NUR=0-19 python3 tools/karten.py        nur diese Nummern (MAPS-Index), auch Liste: NUR=38,120-122
  AUS=/tmp/bilder (Standard)

Bild = die gemalte Geländefläche #terr (ganze Karte, Spieler unten), unabhängig von PixiJS.
"""
import os, subprocess, pathlib, base64

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUS = pathlib.Path(os.environ.get('AUS', '/tmp/bilder'))
HILF = """
window.__k = (a, v) => { const b = document.createElement('button'); b.dataset.a = a; if (v != null) b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); };
window.__zu = () => { ['evtM','foeM','heroM'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none'; }); if (typeof S !== 'undefined' && S) { S.evt = null; S.evRes = null; } };
newRun(); START.v = ''; startRender(); render(); __k('fac', 'zw'); render(); autoDraft(); __k('go', 'deploy'); render(); __zu();
"""


def main():
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageDraw
    subprocess.run(['python3', 'tools/build.py'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    D = AUS / 'karten'
    D.mkdir(parents=True, exist_ok=True)
    url = 'file://' + str(ROOT / 'index.html')
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        pg = br.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
        pg.goto(url)
        pg.wait_for_timeout(1200)
        pg.evaluate(HILF)
        n = pg.evaluate('MAPS.length')
        nur = os.environ.get('NUR')
        idx = range(n)
        if nur:
            idx = []
            for t in nur.split(','):
                a, _, b = t.partition('-')
                idx += range(int(a), min(n, int(b or a) + 1))
        info = []
        for i in idx:
            name = pg.evaluate(f"() => {{ S.map = mkMap({i}); render(); __zu(); return [MAPS[{i}].n, (typeof bioOf === 'function' ? bioOf({i}) : '') || 'gras']; }}")
            pg.wait_for_timeout(250)
            # die gemalte Geländefläche (#terr, ganze Karte) statt des sichtbaren Ausschnitts
            d = pg.evaluate("() => { const c = document.getElementById('terr'); return c ? c.toDataURL('image/png') : ''; }")
            (D / f'{i:03d}.png').write_bytes(base64.b64decode(d.split(',')[1]))
            info.append((i, name[0], name[1]))
        br.close()
    # Kontaktbögen: 5 × 4 Karten mit Nummer, Name und Landschaft
    per = 20
    for k in range(0, len(info), per):
        part = info[k:k + per]
        ims = [Image.open(D / f'{i:03d}.png') for i, _, _ in part]
        w = 200
        h = 250
        bog = Image.new('RGB', (5 * w, 4 * (h + 16)), '#1b2128')
        g = ImageDraw.Draw(bog)
        for j, ((i, nm, bio), im) in enumerate(zip(part, ims)):
            x, y = (j % 5) * w, (j // 5) * (h + 16)
            bog.paste(im.resize((w, h)), (x, y + 16))
            g.text((x + 3, y + 2), f'{i} {nm[:24]} · {bio}', fill='#f0e6d0')
        bog.save(AUS / f'karten-bogen-{k // per + 1}.png')
        print(f'✓ Bogen {k // per + 1}: Karten {part[0][0]}–{part[-1][0]}')


if __name__ == '__main__':
    main()
