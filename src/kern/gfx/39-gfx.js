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

/* Wolken: weiße Haufenwolken ziehen hoch über das Feld, ihr Schatten fällt versetzt nach unten rechts (Licht von
   oben links) auf Gelände und Truppen. Zahl, Farbe und Tempo nach Landschaft und Wetter (GFX_SKY); Asche: Rauchschwaden.
   Die Wolke selbst ist halb durchsichtig, damit die Schlacht darunter lesbar bleibt. */
const GFX_SKY = {
  /* n Zahl, a Deckkraft der Wolke, sh Deckkraft des Schattens, c Farbe (Tönung), v Tempo */
  klar: { n: 3, a: 0.55, sh: 0.22, c: 0xffffff, v: 1 },
  regen: { n: 6, a: 0.6, sh: 0.3, c: 0xb8c0cc, v: 1.3 },
  sturm: { n: 6, a: 0.6, sh: 0.3, c: 0xa8b0bc, v: 2.6 },
  nebel: { n: 2, a: 0.35, sh: 0.12, c: 0xe8ecf0, v: 0.6 },
  frost: { n: 3, a: 0.5, sh: 0.18, c: 0xf0f6ff, v: 0.8 }
};
/* eine Haufenwolke als Bild (von oben): Kette großer Ballen, kleinere Quellungen am Rand, grauer Unterbauch nach unten
   rechts, helle Kuppen oben links – Ballen mit recht festem Rand, damit sie wie Wolken und nicht wie Nebel wirken */
function gfxCloudTex(sd) {
  const W = 256,
    H = 168,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'),
    puff = (x, y, r, col, soft = 0.7) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col + '1)');
      gr.addColorStop(soft, col + '.92)');
      gr.addColorStop(1, col + '0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    },
    J = k => hsh(sd * 13 + k, sd + k * 7),
    P = [];
  /* Kern: 6 große Ballen schräg hintereinander */
  for (let k = 0; k < 6; k++) P.push([W * (0.22 + k * 0.11) + (J(k) - 0.5) * 16, H * (0.56 - k * 0.03) + (J(k + 9) - 0.5) * 22, 28 + J(k + 20) * 16]);
  /* Quellungen am Rand */
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 6.283,
      [bx, by] = P[(k * 5) % 6];
    P.push([bx + Math.cos(a) * 30, by + Math.sin(a) * 22, 12 + J(k + 40) * 12]);
  }
  P.forEach(([x, y, r]) => puff(x + 7, y + 9, r, 'rgba(150,160,178,', 0.6));
  P.forEach(([x, y, r]) => puff(x, y, r * 0.94, 'rgba(244,246,250,'));
  P.forEach(([x, y, r]) => puff(x - r * 0.22, y - r * 0.28, r * 0.55, 'rgba(255,255,255,', 0.5));
  return PIXI.Texture.from(c);
}
function gfxSky(R) {
  const L = GFX.L.clouds;
  L.removeChildren().forEach(s => s.destroy());
  GFX.sky = [];
  const bio = R.bio || 'gras',
    wx = (typeof S !== 'undefined' && S && S.wx) || 'klar',
    K = GFX_SKY[wx] || GFX_SKY.klar,
    ash = bio === 'asche',
    n = bio === 'wueste' && wx === 'klar' ? 1 : ash ? 5 : K.n,
    sd = Math.floor(Math.random() * 1000);
  GFX.cloudTex = GFX.cloudTex || [0, 1, 2].map(k => gfxCloudTex(k * 7 + 3));
  for (let i = 0; i < n; i++) {
    const tex = GFX.cloudTex[i % GFX.cloudTex.length],
      w = 38 + hsh(i + sd, 3) * 26,
      h = w * 0.66,
      sh = new PIXI.Sprite(tex),
      cl = new PIXI.Sprite(tex);
    for (const s of [sh, cl]) {
      s.anchor.set(0.5);
      s.width = w;
      s.height = h;
    }
    sh.tint = 0x000000;
    sh.alpha = K.sh * (ash ? 1.4 : 1);
    cl.tint = ash ? 0x8a8078 : K.c;
    cl.alpha = K.a;
    L.addChild(sh);
    GFX.sky.push({
      sh,
      cl,
      w,
      /* über das ganze Feld verteilt, damit gleich zu Beginn Wolken zu sehen sind */
      x: -w / 2 + hsh(i + sd, 11) * (GW + w),
      y: hsh(i + sd, 13) * GH,
      v: (1.6 + hsh(i + sd, 17) * 1.4) * K.v
    });
  }
  /* Wolken über ihren Schatten (eigene Schleife: alle Schatten liegen unter allen Wolken) */
  GFX.sky.forEach(c => L.addChild(c.cl));
  gfxSkyPos();
}
/* Schatten 9 Schritte nach rechts, 13 nach unten versetzt: die Wolke steht hoch, die Sonne oben links */
function gfxSkyPos() {
  GFX.sky.forEach(c => {
    c.cl.x = c.x;
    c.cl.y = c.y;
    c.sh.x = c.x + 9;
    c.sh.y = c.y + 13;
  });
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
    c.x += c.v * dt;
    c.y += c.v * 0.3 * dt;
    /* ganz hinaus (samt Schatten), dann links neu herein */
    if (c.x - c.w / 2 > GW + 10) {
      c.x = -c.w / 2 - 10;
      c.y = Math.random() * GH * 0.9 - 10;
    }
    if (c.y - c.w / 2 > GH + 14) c.y = -c.w / 2;
  });
  gfxSkyPos();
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
        /* das Feld ist beim Anlegen meist noch verborgen: klein anfangen statt mit 800 × 600 (gfxFit stellt die Größe ein) */
        width: 16,
        height: 16,
        preference: 'webgl'
      });
      app.canvas.id = 'gfx';
      bd.insertBefore(app.canvas, $('ovl'));
      app.ticker.maxFPS = 60;
      GFX.world = app.stage.addChild(new PIXI.Container());
      GFX.hud = app.stage.addChild(new PIXI.Container());
      /* finds: kleine Fundstücke im Gelände (41-terrain-finds) */
      ['ground', 'finds', 'units', 'sky', 'fx'].forEach(k => GFX.world.addChild((GFX.L[k] = new PIXI.Container())));
      GFX.L.clouds = GFX.L.sky.addChild(new PIXI.Container());
      GFX.hud.addChild((GFX.light = gfxLight()));
      GFX.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      app.ticker.add(gfxTick);
      /* Das Spielfeld ändert seine Größe auch ohne Fenster-Resize (Phasenwechsel, Seitenleisten) */
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => app.resize()).observe(bd);
      GFX.app = app;
      GFX.ok = true;
      gfxFit();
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
function gfxTerrain(cv, R, part) {
  if (!GFX.ok) {
    GFX.todo = [cv, R];
    gfxInit().then(ok => ok && GFX.todo && gfxTerrain(...GFX.todo));
    return;
  }
  GFX.todo = null;
  /* nur ein Ausschnitt neu gemalt: dieselbe Textur behalten und neu hochladen, statt Leinwand und Textur jedes Mal neu
     anzulegen (Leistung, 3.12.: Totholz und Krater mitten in der Schlacht) */
  const T = GFX.tex,
    tc = GFX.texCv;
  if (part && T && !T.destroyed && tc && tc.width === cv.width && tc.height === cv.height && T.source && T.source.update) {
    const g = tc.getContext('2d'),
      b = typeof PAINT !== 'undefined' && PAINT.done;
    if (b) {
      g.clearRect(b[0], b[1], b[2], b[3]);
      g.drawImage(cv, b[0], b[1], b[2], b[3], b[0], b[1], b[2], b[3]);
    } else {
      g.clearRect(0, 0, tc.width, tc.height);
      g.drawImage(cv, 0, 0);
    }
    T.source.update();
    return;
  }
  const c = (GFX.texCv = document.createElement('canvas'));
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
  /* andere Kartengröße (große Karten): Licht und Rand passend neu */
  if (GFX.light && GFX.lightW !== GW) {
    GFX.light.destroy(true);
    GFX.hud.addChild((GFX.light = gfxLight()));
  }
  GFX.lightW = GW;
  /* nur ein Ausschnitt neu gemalt (Krater, Brand mitten in der Schlacht): Wolken und Fundstücke bleiben, wie sie sind */
  if (!part) {
    gfxSky(R);
    if (typeof gfxFinds === 'function') gfxFinds(R);
  }
  $('board').classList.add('gfx-on');
}

hookOn('paint', gfxTerrain);
/* Zeichenfläche an das Spielfeld anpassen, sobald es sichtbar ist. Die Bühne entsteht, während das Feld noch verborgen
   ist (Größe 0), und behält dann die Vorgabe von PixiJS (800 × 600, bei doppelter Auflösung 1600 × 1200). Der
   ResizeObserver meldet das sichtbare Feld teils erst Sekunden später – so lange wurde mit mehr als dreimal so vielen
   Bildpunkten gezeichnet, und das Umstellen mitten in der ersten Schlacht ließ sie stocken. Aufruf nach jedem vollen
   Neuzeichnen der Seite (render0); stimmt die Größe schon, kostet das nichts. */
function gfxFit() {
  const a = GFX.ok && GFX.app,
    bd = $('board');
  if (!a || !bd) return;
  const w = bd.clientWidth,
    h = bd.clientHeight,
    r = a.renderer;
  if (w > 0 && h > 0 && (Math.abs(r.width - w) > 1 || Math.abs(r.height - h) > 1)) a.resize();
}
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
