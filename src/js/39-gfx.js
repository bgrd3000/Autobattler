/* Autobattler · Grafik-Engine (PixiJS 8 per CDN): WebGL-Bühne im Spielfeld.
   Die Bühne rechnet in Spielkoordinaten (GW × GH Schritte) – Module zeichnen in Schritten, nicht in Pixeln.
   GFX.world folgt der Kamera (37-gfx-cam), GFX.hud (Licht, Rand) bleibt fest.
   Ebenen (GFX.L, in GFX.world): ground (Gelände), sky (Wolkenschatten), units (Einzelmodelle, 48-gfx-units), fx (folgt).
   Ohne PixiJS (kein Netz, kein WebGL, Server-VM) bleibt die bisherige Zeichenfläche #terr sichtbar.
   Angebunden über das Ereignis 'paint' (aus paint() in 41-board.js); meldet 'gfxReady', sobald die Bühne steht. */
const GFX = { ok: false, app: null, L: {}, tex: null, wait: null, todo: null, sky: [] };

/* PixiJS wird mit defer geladen: notfalls auf das Ende des Ladens warten */
const gfxLib = () =>
  typeof PIXI !== 'undefined'
    ? Promise.resolve(true)
    : document.readyState === 'complete'
      ? Promise.resolve(false)
      : new Promise(ok => addEventListener('load', () => ok(typeof PIXI !== 'undefined'), { once: true }));

/* Zustand der Grafik-Engine in der Konsole (die Statusanzeige im Spielfeld ist nach dem Umbau entfallen) */
function gfxNote(txt, bad) {
  if (typeof console !== 'undefined') console[bad ? 'warn' : 'info'](txt);
}
/* Weiche runde Fläche als Textur (für Wolkenschatten und Licht) */
function gfxBlob(size, stops) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d'),
    r = size / 2,
    gr = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([t, col]) => gr.addColorStop(t, col));
  g.fillStyle = gr;
  g.fillRect(0, 0, size, size);
  return PIXI.Texture.from(c);
}

/* Licht von oben links und dunkler Rand, passend zur Schattierung des Geländes */
function gfxLight() {
  const W = GW * 4,
    H = GH * 4,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  let gr = g.createRadialGradient(W * 0.22, H * 0.15, 0, W * 0.22, H * 0.15, H * 0.75);
  gr.addColorStop(0, 'rgba(255,236,190,.16)');
  gr.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.72);
  gr.addColorStop(0, 'rgba(20,12,6,0)');
  gr.addColorStop(1, 'rgba(20,12,6,.42)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const s = new PIXI.Sprite(PIXI.Texture.from(c));
  s.width = GW;
  s.height = GH;
  return s;
}

/* Wolkenschatten ziehen langsam über das Feld; Asche: Rauchschwaden, Wüste: kaum Wolken */
function gfxSky(R) {
  const L = GFX.L.clouds;
  L.removeChildren().forEach(s => s.destroy());
  GFX.sky = [];
  const bio = R.bio || 'gras',
    n = bio === 'wueste' ? 2 : bio === 'asche' ? 6 : 4,
    a = bio === 'asche' ? 0.4 : bio === 'winter' ? 0.24 : 0.32,
    sd = Math.floor(Math.random() * 1000);
  GFX.blob = GFX.blob || gfxBlob(128, [[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
  for (let i = 0; i < n; i++) {
    const s = new PIXI.Sprite(GFX.blob),
      w = 40 + hsh(i + sd, 3) * 50;
    s.anchor.set(0.5);
    s.width = w;
    s.height = w * (0.5 + hsh(i + sd, 7) * 0.3);
    s.alpha = a * (0.7 + hsh(i + sd, 5) * 0.6);
    s.x = hsh(i + sd, 11) * (GW + 60) - 30;
    s.y = hsh(i + sd, 13) * GH;
    L.addChild(s);
    GFX.sky.push({ s, v: 1.5 + hsh(i + sd, 17) * 1.5, w });
  }
}

function gfxTick(t) {
  const app = GFX.app,
    bx = app.screen.width / GW,
    by = app.screen.height / GH,
    c = CAM;
  /* Welt: Spielfeldgröße × Kamera (37-gfx-cam); Licht und Rand bleiben fest am Bildschirm */
  GFX.world.scale.set(bx * c.s, by * c.s);
  GFX.world.position.set(-c.x * bx * c.s, -c.y * by * c.s);
  GFX.hud.scale.set(bx, by);
  if (GFX.calm) return;
  const dt = Math.min(0.1, t.deltaMS / 1000);
  GFX.sky.forEach(c => {
    c.s.x += c.v * dt;
    c.s.y += c.v * 0.35 * dt;
    if (c.s.x - c.w / 2 > GW) c.s.x = -c.w / 2;
    if (c.s.y - c.w / 2 > GH) c.s.y = -c.w / 2;
  });
}

/* Bühne einmal anlegen; danach liefert gfxInit() dieselbe Zusage */
function gfxInit() {
  if (GFX.wait) return GFX.wait;
  GFX.wait = (async () => {
    if (typeof document === 'undefined') return false;
    if (!(await gfxLib())) {
      gfxNote('Grafik: alt – PixiJS nicht geladen', true);
      return false;
    }
    const bd = $('board');
    if (!bd) return false;
    try {
      const app = new PIXI.Application();
      await app.init({
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(2, devicePixelRatio || 1),
        resizeTo: bd,
        preference: 'webgl'
      });
      app.canvas.id = 'gfx';
      bd.insertBefore(app.canvas, $('ovl'));
      app.ticker.maxFPS = 60;
      GFX.world = app.stage.addChild(new PIXI.Container());
      GFX.hud = app.stage.addChild(new PIXI.Container());
      ['ground', 'units', 'sky', 'fx'].forEach(k => GFX.world.addChild((GFX.L[k] = new PIXI.Container())));
      GFX.L.clouds = GFX.L.sky.addChild(new PIXI.Container());
      GFX.hud.addChild(gfxLight());
      GFX.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      app.ticker.add(gfxTick);
      /* Das Spielfeld ändert seine Größe auch ohne Fenster-Resize (Phasenwechsel, Seitenleisten) */
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => app.resize()).observe(bd);
      GFX.app = app;
      GFX.ok = true;
      gfxNote('Grafik: PixiJS ' + PIXI.VERSION + ' · ' + (app.renderer.name || 'WebGL'));
      hookEmit('gfxReady');
    } catch (e) {
      console.warn('Grafik-Engine nicht verfügbar, alte Darstellung bleibt', e);
      gfxNote('Grafik: alt – ' + ((e && e.message) || e), true);
      return false;
    }
    return true;
  })();
  return GFX.wait;
}

/* Gemaltes Gelände als Textur übernehmen. Kopie der Zeichenfläche, damit eine neue Karte die alte Textur nicht überschreibt. */
function gfxTerrain(cv, R) {
  if (!GFX.ok) {
    GFX.todo = [cv, R];
    gfxInit().then(ok => ok && GFX.todo && gfxTerrain(...GFX.todo));
    return;
  }
  GFX.todo = null;
  const c = document.createElement('canvas');
  c.width = cv.width;
  c.height = cv.height;
  c.getContext('2d').drawImage(cv, 0, 0);
  const old = GFX.tex,
    L = GFX.L.ground;
  GFX.tex = PIXI.Texture.from(c);
  L.removeChildren().forEach(s => s.destroy());
  const s = new PIXI.Sprite(GFX.tex);
  s.width = GW;
  s.height = GH;
  L.addChild(s);
  if (old) old.destroy(true);
  gfxSky(R);
  $('board').classList.add('gfx-on');
}

hookOn('paint', gfxTerrain);
/* Weiche Bewegung eines Bühnen-Objekts: Start = aktuelle Lage, Ziel = (x, y) mit Drehung a auf dem kürzesten Weg.
   Beim ersten Mal (m.fresh) steht es sofort am Ziel – dann true. Takt (t0, du) setzt der Aufrufer. */
function gfxGlide(m, x, y, a) {
  if (m.fresh) {
    m.x = m.fx = m.tx = x;
    m.y = m.fy = m.ty = y;
    m.r = m.fr = m.tr = a;
    m.fresh = false;
    return true;
  }
  m.fx = m.x;
  m.fy = m.y;
  m.fr = m.r;
  m.tx = x;
  m.ty = y;
  let d = a - m.r;
  d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
  m.tr = m.r + d;
  return false;
}
