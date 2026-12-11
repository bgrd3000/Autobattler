"""Bildschirmfotos in festen Spielständen (Ideenliste Punkt 18d) – statt dass jede Sitzung ihr eigenes Skript baut.

  python3 tools/bild.py                         alle Szenen, 390 × 844, doppelte Pixeldichte
  python3 tools/bild.py aufstellen ruesten       nur diese Szenen
  python3 tools/bild.py figuren                  Figuren-Galerie (ohne Grafik-Engine, über gfFrames)
  BREITE=360 HOEHE=640 DPR=3 VOLK=zw AUS=/tmp/bilder python3 tools/bild.py …

Szenen: start, draft, ruesten, aufstellen, schlacht, bericht, kartenwahl, regeln, figuren;
  streifen, streifen_alchemie, streifen_lager (nur der Bildstreifen beim Rüsten).
Gescrollt (Fehlerrunde 10.12., claude/reiter-leiste.md): python3 tools/bild.py gescrollt ruesten aufstellen …
  scrollt jede Szene zur Mitte und ans Ende, macht dort je ein Bild (<szene>_mitte.png, <szene>_ende.png) und prüft,
  dass die stehenden Leisten (STEHEND) sichtbar und nicht verdeckt bleiben. Ohne Szenen: ruesten, alchemie,
  armeelager, aufstellen. Verdeckte Leisten zählen als Fehler.
Ausgabe: je Szene eine PNG unter AUS (Standard /tmp/bilder) und uebersicht.png (alle nebeneinander).
Skriptfehler der Seite stehen am Ende. Gebaut wird vorher (tools/build.py), geöffnet wird das fertige index.html.

Grenzen: Die Grafik-Engine (PixiJS) lädt aus dem Netz; ohne Netz zeigt das Spielfeld die einfache Darstellung.
Die Figuren-Galerie zeichnet die Figuren direkt (gfFrames mit PIXI-Ersatz) und braucht die Engine nicht.
Neue Szene: Eintrag in SZENEN – JavaScript, das den Spielstand herstellt, und ein CSS-Wähler für den Ausschnitt.
"""
import os, sys, subprocess, pathlib, base64

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUS = pathlib.Path(os.environ.get('AUS', '/tmp/bilder'))
B, H, DPR = int(os.environ.get('BREITE', 390)), int(os.environ.get('HOEHE', 844)), float(os.environ.get('DPR', 2))
VOLK = os.environ.get('VOLK', 'zw')

# Hilfen im Browser: Knopf-Klick wie im Spiel (data-a/data-v), Feldzug starten, Fenster schließen
HILF = """
window.__k = (a, v) => { const b = document.createElement('button'); b.dataset.a = a; if (v != null) b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); };
window.__start = (f) => { if (typeof kompAllesFrei === 'function') kompAllesFrei(); newRun(); START.v = ''; startRender(); render(); __k('fac', f); render(); };
window.__zu = () => { ['evtM','foeM','heroM'].forEach(i => { const e = document.getElementById(i); if (e) e.style.display = 'none'; }); const bw = document.getElementById('bewM'); if (bw) bw.remove(); try { localStorage.setItem(BEW.key, '1'); } catch (e) {} if (typeof S !== 'undefined' && S) { S.evt = null; S.evRes = null; } };
"""
# Szene: (JavaScript für den Spielstand, CSS-Wähler für den Ausschnitt oder None für den ganzen Bildschirm, Wartezeit ms)
SZENEN = {
  'start':      ("newRun(); START.v = 'menu'; startRender(); render();", None, 600),
  # Aufstellen: Heerliste mit Rollen-Symbolen und Legende (ganze Seite, ohne Ausschnitt)
  'heerliste':  ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); render(); __zu();", None, 1500),
  # Armee-Farbe (40-armeefarbe.js): Spieloptionen und Schlacht in Königsblau
  'farbwahl':   ("newRun(); setupOpen(''); SETUP.c.col = 'blau'; startRender(); render();", None, 600),
  'farbe':      ("__start(window.__VOLK); S.cfg.col = 'blau'; autoDraft(); __k('go', 'deploy'); autoPlace(); render(); __k('fight');", None, 3500),
  'draft':      ("__start(window.__VOLK);", None, 600),
  'ruesten':    ("__start(window.__VOLK); autoDraft(); render(); __zu();", None, 800),
  'aufstellen': ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); autoPlace(); render(); __zu();", '#board', 1500),
  'schlacht':   ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); autoPlace(); render(); __k('fight');", '#board', 2500),
  # ganze Seite mitten in der Schlacht: Moral-Leiste und Laufband des Kampfberichts (42-kampfbericht.js)
  'laufband':   ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); autoPlace(); render(); __k('fight');", None, 9000),
  'bericht':    ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); autoPlace(); render(); __k('fight'); __k('skip'); render(); __zu();", None, 1200),
  'kartenwahl': ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); autoPlace(); render(); __k('fight'); __k('skip'); __k('next'); __zu();", None, 1500),
  # Regeln stehen im Menü – hier als eigene Tafel über der Seite (gleicher Text und Stil wie im Spiel)
  'regeln':     ("__start(window.__VOLK); const d = document.createElement('div'); d.id = '__regeln'; d.className = 'rules'; d.innerHTML = rulesHTML(); d.style.cssText = 'position:absolute;left:0;top:0;width:100%;min-height:100%;background:#1b2128;color:#ddd;padding:10px;box-sizing:border-box;z-index:9999'; document.body.appendChild(d); scrollTo(0, 0);", None, 600),
}
# Alchemie und Armeelager als eigene Szenen (lange Seiten, für die gescrollte Prüfung)
SZENEN['strategie'] = ("__start(window.__VOLK); autoDraft(); __k('go', 'deploy'); autoPlace(); S.stratM = true; render(); __zu();", None, 1200)
SZENEN['alchemie'] = ("__start(window.__VOLK); autoDraft(); S.btab = 'ench'; render(); __zu();", None, 800)
SZENEN['armeelager'] = ("__start(window.__VOLK); autoDraft(); S.btab = 'gear'; render(); __zu();", None, 800)
# Reiter Magie (42-magie.js, 12.12.): Lager mit Arkan und Element-Steinen; leer, gefüllter Kreis, Ergebnis und Fehlschlag
MAGIE_LAGER = "S.stash.push({type:'st',k:'a',q:4},{type:'st',k:'a',q:2},...['F','F','Z','L','D','I'].map(k => ({type:'st',k,q:2})));"
SZENEN['magie'] = ("__start(window.__VOLK); autoDraft(); " + MAGIE_LAGER + " S.btab = 'magie'; render(); __zu();", None, 800)
SZENEN['magie_kreis'] = ("__start(window.__VOLK); autoDraft(); " + MAGIE_LAGER + " S.btab = 'magie'; render(); const L = S.stash.length; [L-8, L-6, L-5, L-4].forEach(i => __k('mgPick', i)); render(); __zu();", None, 800)
SZENEN['magie_ergebnis'] = ("__start(window.__VOLK); autoDraft(); " + MAGIE_LAGER + " S.btab = 'magie'; render(); const L = S.stash.length; [L-8, L-6, L-5, L-4].forEach(i => __k('mgPick', i)); __k('mgGo'); render(); __zu();", None, 800)
SZENEN['magie_fehl'] = ("__start(window.__VOLK); autoDraft(); " + MAGIE_LAGER + " S.btab = 'magie'; render(); const L = S.stash.length; [L-7, L-3, L-2].forEach(i => __k('mgPick', i)); __k('mgGo'); render(); __zu();", None, 800)
# nur der Bildstreifen beim Rüsten (Kulisse des Volkes, claude/kulissen-detail.md) – am PC mit BREITE=1920 DPR=1
for _n, _t in (('streifen', 'units'), ('streifen_alchemie', 'ench'), ('streifen_lager', 'gear'), ('streifen_magie', 'magie')):
    SZENEN[_n] = (f"__start(window.__VOLK); autoDraft(); S.btab = '{_t}'; render(); __zu(); scrollTo(0, 0);", '#tabScene', 900)
# Leisten, die beim Scrollen stehen bleiben müssen (sticky/fest), wenn sie oben sichtbar sind
STEHEND = ['#steps', '#btabs', '#navb']
STEH_JS = """(sel) => sel.map(q => { const e = document.querySelector(q); if (!e) return [q, 'fehlt'];
  const r = e.getBoundingClientRect(), s = getComputedStyle(e);
  if (e.hidden || s.display === 'none' || r.height < 2) return [q, 'aus'];
  if (r.bottom < 1 || r.top > innerHeight - 1) return [q, 'weggescrollt'];
  const p = document.elementFromPoint(r.x + Math.min(r.width, innerWidth) / 2, Math.max(1, r.y + r.height / 2));
  return [q, p && (p === e || e.contains(p)) ? 'ok' : 'verdeckt von ' + (p ? (p.id || p.className || p.tagName) : '–')]; })"""

def gescrollt(pg, name, fehler, bilder):
    oben = dict(pg.evaluate(STEH_JS, STEHEND))
    for wo, f in (('mitte', 0.5), ('ende', 1.0)):
        pg.evaluate(f"() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * {f})")
        pg.wait_for_timeout(250)
        jetzt = dict(pg.evaluate(STEH_JS, STEHEND))
        ziel = AUS / f'{name}_{wo}.png'
        pg.screenshot(path=str(ziel)); bilder.append(ziel)
        for q, z in oben.items():
            if z == 'ok' and jetzt.get(q) != 'ok':
                fehler.append(f'{name} gescrollt ({wo}): {q} {jetzt.get(q)}')
        print(f'  {name} {wo}: ' + ', '.join(f'{q} {z}' for q, z in jetzt.items()))

FIGUREN_JS = """(() => {
  window.PIXI = window.PIXI || { Texture: class { constructor(o) { Object.assign(this, o) } static from(c) { return { source: c } } }, Rectangle: class { constructor(...a) { this.a = a } } };
  const T = Object.keys(U).filter(t => !U[t].king && (window.__FIG || '').split(',').some(x => !x || t.startsWith(x) || U[t].fac === x));
  const px = 96, n = Math.min(T.length, 160), sp = 8, rows = Math.ceil(n / sp);
  const out = document.createElement('canvas'); out.width = px * sp; out.height = (px + 14) * rows;
  const g = out.getContext('2d'); g.fillStyle = '#6f7d55'; g.fillRect(0, 0, out.width, out.height); g.font = '10px sans-serif'; g.fillStyle = '#fff';
  T.slice(0, n).forEach((t, i) => { try { const F = gfFrames(t, 0, ''), c = F.canvas, h = c.height; g.drawImage(c, 0, 0, h, h, (i % sp) * px, Math.floor(i / sp) * (px + 14), px, px); } catch (e) { g.fillText('!', (i % sp) * px + 4, Math.floor(i / sp) * (px + 14) + 12); } g.fillText(t + ' ' + (U[t].n || '').slice(0, 14), (i % sp) * px + 2, Math.floor(i / sp) * (px + 14) + px + 11); });
  return out.toDataURL();
})()"""

def main():
    from playwright.sync_api import sync_playwright
    wahl = [a for a in sys.argv[1:]] or list(SZENEN) + ['figuren']
    scroll = 'gescrollt' in wahl
    if scroll:
        wahl = [a for a in wahl if a != 'gescrollt'] or ['ruesten', 'alchemie', 'armeelager', 'aufstellen']
    AUS.mkdir(parents=True, exist_ok=True)
    subprocess.run(['python3', 'tools/build.py'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    url = 'file://' + str(ROOT / 'index.html')
    fehler, bilder = [], []
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        for name in wahl:
            pg = br.new_page(viewport={'width': B, 'height': H}, device_scale_factor=DPR)
            pg.on('pageerror', lambda e, n=name: fehler.append(f'{n}: {e}'))
            pg.goto(url); pg.wait_for_timeout(1200)
            pg.evaluate(HILF + f"window.__VOLK = {VOLK!r}; window.__FIG = {os.environ.get('FIG', '')!r};")
            ziel = AUS / f'{name}.png'
            try:
                if name == 'figuren':
                    d = pg.evaluate(FIGUREN_JS)
                    ziel.write_bytes(base64.b64decode(d.split(',')[1]))
                else:
                    js, sel, warte = SZENEN[name]
                    pg.evaluate(f'() => {{ {js} }}')
                    pg.wait_for_timeout(warte)
                    if sel and pg.query_selector(sel):
                        pg.evaluate(f"() => document.querySelector({sel!r}).scrollIntoView({{block: 'start'}})")
                        pg.wait_for_timeout(200)
                        r = pg.evaluate(f"() => {{ const r = document.querySelector({sel!r}).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }}")
                        pg.screenshot(path=str(ziel), clip={'x': max(0, r[0]), 'y': max(0, r[1]), 'width': min(B, r[2]), 'height': min(H, r[3])})
                    else:
                        pg.screenshot(path=str(ziel))
                    if scroll:
                        gescrollt(pg, name, fehler, bilder)
                bilder.append(ziel)
                print(f'✓ {name}: {ziel}')
            except Exception as e:
                fehler.append(f'{name}: Szene nicht herstellbar – {str(e).splitlines()[0][:200]}')
                print(f'✗ {name}')
            pg.close()
        br.close()
    if bilder:
        from PIL import Image
        ims = [Image.open(b) for b in bilder if b.name != 'figuren.png']
        if ims:
            h = max(i.height for i in ims); w = sum(i.width for i in ims) + 10 * (len(ims) - 1)
            o = Image.new('RGB', (w, h), 'white'); x = 0
            for i in ims:
                o.paste(i, (x, 0)); x += i.width + 10
            o.save(AUS / 'uebersicht.png'); print(f'✓ Übersicht: {AUS / "uebersicht.png"}')
    print(f'Skriptfehler: {len(fehler)}')
    for f in fehler: print('  ' + f)
    sys.exit(1 if fehler else 0)

if __name__ == '__main__':
    main()
