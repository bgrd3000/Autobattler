# Bilder der Kollision (claude/kollision.md): eine feste Schlacht im Browser mit echtem PixiJS, angehalten in dem
# Kampfbild, in dem das Gewünschte passiert; Ausschnitt um die Stelle, vergrößert.
# Aufruf: python3 tools/browser/kollision_bild.py <src> <ausgabe.png> <szene> [KOLL=0]
#   Szenen: reiter (Lanzenreiter in Axtkrieger), piken (Langpikeniere gegen Axtkrieger), misch (Axtknechte gegen
#   Klingenschar), kugel (Bronzekanone gegen drei Blöcke hintereinander)
#   Viertes Argument „aus“: alle Teile von KOLL aus (Vorher-Bild mit gleichem Ablauf bis zum Kontakt).
# Braucht PixiJS 8.20.1 unter /home/user/perf (github.com/pixijs/pixijs/releases) und Playwright mit Chrome.
# Kein Server: page.route liefert src/ unter http://spiel.test/ (Pixel-Sprites brauchen dieselbe Herkunft).
import asyncio, os, sys, mimetypes, json
from playwright.async_api import async_playwright

SRC, OUT, SZ = sys.argv[1], sys.argv[2], sys.argv[3]
AUS = len(sys.argv) > 4 and sys.argv[4] == 'aus'
SZENEN = {
  'reiter': ([('oHR', 60, 108)], [('bAX', 60, 42)], 'einb', 1),
  'piken': ([('hPI', 60, 108)], [('bAX', 60, 42)], 'nah', 10),
  'misch': ([('bSH', 60, 108)], [('rMR', 60, 42)], 'nah', 16),
  'kugel': ([('zKA', 60, 135), ('zTK', 40, 110)], [('bAX', 60, 50), ('bSP', 60, 40), ('bAX', 60, 30)], 'kug', 0),
}
A, B, WAS, NACH = SZENEN[SZ]

async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = await b.new_context(viewport={'width': 700, 'height': 900}, device_scale_factor=1)
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))

    async def liefern(route):
      u = route.request.url
      if 'pixi.min.js' in u or 'unsafe-eval.min.js' in u:
        return await route.fulfill(path='/home/user/perf/' + u.split('/')[-1], content_type='text/javascript')
      if u.startswith('http://spiel.test/'):
        f = os.path.join(SRC, u[len('http://spiel.test/'):].split('?')[0] or 'index.html')
        if os.path.isfile(f):
          return await route.fulfill(path=f, content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
        return await route.fulfill(status=404, body='')
      return await route.abort()
    await pg.route('**/*', liefern)
    await pg.add_init_script("try{localStorage.setItem('tutDone','1')}catch(e){}")
    await pg.add_init_script("(()=>{let a=7;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()")
    await pg.goto('http://spiel.test/index.html')
    await pg.wait_for_timeout(3000)
    await pg.evaluate("()=>{window.EV=s=>(0,eval)(s)}")
    await pg.evaluate("()=>{const d=document.querySelector('[data-a=\"fac\"][data-v=\"he\"]');d&&d.click()}")
    await pg.wait_for_timeout(800)
    await pg.evaluate("()=>EV(`START.v='';startRender();autoDraft();render()`)")
    await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{const d=document.querySelector('[data-a=\"go\"][data-v=\"deploy\"]');d&&d.click()}")
    await pg.wait_for_timeout(500)
    await pg.evaluate("()=>EV(`autoPlace();render()`)")
    await pg.wait_for_timeout(800)
    if AUS:
      await pg.evaluate("()=>EV(`KOLL.reiter=KOLL.misch=KOLL.piken=KOLL.kugel=0`)")
    # feste Heere auf offener Karte statt der gezogenen
    js = """
      (() => { const mk = (t, x, y) => ({ uid: 900 + Math.round(x * 7 + y), t, s: 1, b: zero(), f: 0, pos: { x, y }, el: '', q: 0 });
        const A0 = %s, B0 = %s;
        /* offenes Grasland (Die Grasweite von Ostrel), klares Wetter */
        S.map = mkMap(Math.max(0, MAPS.findIndex(m => /Grasweite/.test(m.n))));
        S.wx = 'klar';
        render();
        const b0 = battle;
        battle = (A, B, m, wx) => b0({ ...A, us: A0.map(a => mk(...a)), form: '' }, { ...B, abs: 1, us: B0.map(a => mk(...a)), form: '' }, m, 'klar');
        fight(); return 1; })()
    """ % (json.dumps(A), json.dumps(B))
    await pg.evaluate("()=>EV(%s)" % json.dumps(js))
    # Auftakt (42-auftakt.js) abwarten, dann die Wiedergabe anhalten
    for _ in range(40):
      if await pg.evaluate("()=>EV('S.phase')") == 'battle': break
      await pg.wait_for_timeout(250)
    n = await pg.evaluate("()=>EV('clearInterval(timer);S.frames.forEach(f=>f.v0=f.us.map(u=>u.id));fogRun=()=>{};const fc=document.getElementById(\"fogc\");if(fc)fc.style.display=\"none\";S.frames.length')")
    # gesuchtes Bild: erster Einbruch / erster Nahkampf / erste Kugel mit Bahn; dann NACH Bilder weiter
    such = {
      'einb': "(S.frames.findIndex(f=>f.ev.some(e=>e.einb))+1||S.frames.findIndex(f=>f.ev.some(e=>e.charge))+1)-1",
      'nah': "S.frames.findIndex(f=>f.us.some(u=>u.ac==='m'))",
      'kug': "(S.frames.findIndex(f=>f.ev.some(e=>e.lid&&e.lid.length>1))+1||S.frames.findIndex(f=>f.ev.some(e=>e.k==='shot'&&/zKA/.test(e.n)&&e.extra))+1||S.frames.findIndex(f=>f.ev.some(e=>e.k==='shot'&&/zKA/.test(e.n)))+1)-1",
    }[WAS]
    fi = await pg.evaluate("()=>EV(%s)" % json.dumps(such))
    if os.environ.get('DBG'): print(await pg.evaluate("()=>EV(`S.map.n+' '+S.wx+' '+JSON.stringify(S.frames.slice(0,30).map(f=>f.us.filter(u=>!U[u.t].king).map(u=>u.t+':'+u.y.toFixed(0)+u.ac+(u.cg?'C':'')).join(',')))`)"))
    fi = max(0, min(n - 1, fi + NACH))
    bilder = []
    for k in range(max(0, fi - 6), max(0, fi - 2)):
      await pg.evaluate("(k)=>EV(`S.fi=${k};renderTick&&renderTick()`)", k)
      await pg.wait_for_timeout(450)
    # Kamera auf die Mitte der beteiligten Regimenter, dreifach
    await pg.evaluate("""()=>EV(`(()=>{const us=S.frames[S.fi].us.filter(u=>!U[u.t].king&&u.side===1||u.t===S.frames[S.fi].us.find(o=>!U[o.t].king&&o.side===0).t);
      const cx=us.reduce((s,u)=>s+u.x,0)/us.length,cy=us.reduce((s,u)=>s+u.y,0)/us.length;
      CAM.ts=3.2;CAM.tx=cx-GW/3.2/2;CAM.ty=cy-GH/3.2/2;camClamp()})()`)""")
    zuletzt = max(0, fi - 3)
    for k in (fi - 2, fi, fi + 3):
      k = max(0, min(n - 1, k))
      # Bild für Bild bis k (wie die Wiedergabe), damit Verluste und Bahnen jedes Bilds ankommen
      for j in range(min(zuletzt + 1, k), k + 1):
        await pg.evaluate("(k)=>EV(`S.fi=${k};renderTick&&renderTick()`)", j)
        await pg.wait_for_timeout(300)
      zuletzt = k
      await pg.wait_for_timeout(1400)
      f = '/tmp/_kb_%d.png' % len(bilder)
      await pg.locator('#board').screenshot(path=f)
      bilder.append((k, f))
    info = await pg.evaluate("()=>EV(`S.frames[S.fi].us.map(u=>u.t+'@'+u.x+','+u.y+' n'+u.n).join(' ')`)")
    print(SZ, 'aus' if AUS else 'an', 'Bilder', [k for k, _ in bilder], 'von', n, info)
    from PIL import Image
    ims = [Image.open(f) for _, f in bilder]
    w = sum(i.width for i in ims) + 8 * (len(ims) - 1)
    out = Image.new('RGB', (w, max(i.height for i in ims)), (20, 20, 24))
    x = 0
    for im in ims:
      out.paste(im, (x, 0))
      x += im.width + 8
    out.save(OUT)
    if errs: print('FEHLER', errs)
    await b.close()

asyncio.run(main())
