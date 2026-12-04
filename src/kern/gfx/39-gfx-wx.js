/* Autobattler · Wetter auf der Grafik-Engine (PixiJS): Regen, Sturm mit Blitzen, Nebelschwaden, Schneefall.
   Liest das Wetter der Schlacht (S.wx, siehe WX in 20-world.js) und zeichnet es über den Einheiten,
   unter den Effekten. Ändert sich das Wetter (neue Schlacht, Wetterkunde), wird neu aufgebaut.
   Bei „Bewegung reduzieren“ nur die ruhige Tönung, keine fallenden Teilchen. */
const WXG = { L: null, kind: null, P: [], fog: [], sp: [], ov: null, fl: null, tex: {}, nextF: 0, flash: 0 };

/* Teilchen-Texturen (weiß, Farbe über tint) */
function wxTex() {
  if (WXG.tex.streak) return;
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 64;
  const g = c.getContext('2d'),
    gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 64);
  WXG.tex.streak = PIXI.Texture.from(c);
  WXG.tex.flake = gfxBlob(32, [[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]);
  WXG.tex.fog = gfxBlob(128, [[0, 'rgba(255,255,255,.9)'], [0.5, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);
  const r = document.createElement('canvas');
  r.width = r.height = 32;
  const q = r.getContext('2d');
  q.strokeStyle = '#fff';
  q.lineWidth = 2;
  q.beginPath();
  q.ellipse(16, 16, 13, 8, 0, 0, 7);
  q.stroke();
  WXG.tex.splash = PIXI.Texture.from(r);
}

/* Einstellungen je Wetter: Tönung, Teilchen */
const WXK = {
  klar: { ov: null },
  regen: { ov: [0x1e2a3a, 0.16], rain: { n: 170, ang: 0.12, v: [95, 125], len: [5, 8], a: 0.32 } },
  sturm: { ov: [0x0e1422, 0.28], rain: { n: 260, ang: 0.55, v: [140, 175], len: [7, 11], a: 0.38 }, bolt: 1 },
  nebel: { ov: [0xdde3ea, 0.2], fog: 10 },
  frost: { ov: [0xcfe4ff, 0.1], snow: 150 }
};

function wxClear() {
  if (!WXG.L) return;
  WXG.L.removeChildren().forEach(s => s.destroy());
  WXG.P = [];
  WXG.fog = [];
  WXG.sp = [];
  WXG.ov = WXG.fl = null;
}
const wxR = (a, b) => a + Math.random() * (b - a);

function wxSetup(kind) {
  wxClear();
  WXG.kind = kind;
  const K = WXK[kind];
  if (!K) return;
  wxTex();
  const L = WXG.L,
    calm = GFX.calm;
  if (K.ov) {
    WXG.ov = new PIXI.Graphics().rect(0, 0, GW, GH).fill({ color: K.ov[0], alpha: K.ov[1] });
    L.addChild(WXG.ov);
  }
  if (K.fog)
    for (let i = 0; i < K.fog; i++) {
      const s = new PIXI.Sprite(WXG.tex.fog),
        w = wxR(55, 95);
      s.anchor.set(0.5);
      s.width = w;
      s.height = w * wxR(0.45, 0.7);
      s.alpha = wxR(0.22, 0.4);
      s.tint = 0xeef2f6;
      s.x = wxR(-20, GW + 20);
      s.y = wxR(0, GH);
      L.addChild(s);
      WXG.fog.push({ s, v: wxR(1, 3) * (Math.random() < 0.5 ? -1 : 1), w });
    }
  if (calm) return;
  if (K.rain) {
    const R = K.rain;
    for (let i = 0; i < R.n; i++) {
      const s = new PIXI.Sprite(WXG.tex.streak);
      s.anchor.set(0.5, 1);
      s.rotation = -R.ang;
      s.tint = 0xcfe0ff;
      L.addChild(s);
      const p = { s, v: wxR(...R.v), a: R.a * wxR(0.6, 1), ang: R.ang, gy: 0 };
      wxDrop(p, R, true);
      WXG.P.push(p);
    }
    for (let i = 0; i < 26; i++) {
      const s = new PIXI.Sprite(WXG.tex.splash);
      s.anchor.set(0.5);
      s.tint = 0xdbe8ff;
      s.alpha = 0;
      L.addChild(s);
      WXG.sp.push({ s, t: 0 });
    }
  }
  if (K.snow)
    for (let i = 0; i < K.snow; i++) {
      const s = new PIXI.Sprite(WXG.tex.flake),
        z = wxR(0.8, 1.8);
      s.anchor.set(0.5);
      s.width = s.height = z;
      s.alpha = wxR(0.55, 0.95);
      s.x = wxR(0, GW);
      s.y = wxR(0, GH);
      L.addChild(s);
      WXG.P.push({ s, v: wxR(5, 11) * z, ph: wxR(0, 6), sw: wxR(0.6, 1.6), snow: 1 });
    }
  if (K.bolt) {
    WXG.fl = new PIXI.Graphics().rect(0, 0, GW, GH).fill({ color: 0xf4f6ff, alpha: 1 });
    WXG.fl.alpha = 0;
    L.addChild(WXG.fl);
    WXG.nextF = performance.now() + wxR(3000, 7000);
  }
}
/* Regentropfen neu oben ansetzen; gy: Höhe, auf der er „aufschlägt“ */
function wxDrop(p, R, any) {
  const l = wxR(...R.len);
  p.s.height = l;
  p.s.width = 0.22;
  p.s.alpha = p.a;
  p.s.x = wxR(-10, GW + 30);
  p.s.y = any ? wxR(0, GH) : wxR(-20, 0);
  p.gy = p.s.y + wxR(20, GH);
}
function wxSplash(x, y) {
  const f = WXG.sp.find(q => q.t <= 0);
  if (!f) return;
  f.t = 1;
  f.s.x = x;
  f.s.y = y;
}

function wxTick(t) {
  const kind = typeof S !== 'undefined' && S && S.map ? S.wx || 'klar' : '';
  /* neu aufbauen bei anderem Wetter oder anderer Kartengröße (große Karten) */
  if (kind !== WXG.kind || WXG.w !== GW) {
    WXG.w = GW;
    wxSetup(kind);
  }
  if (!WXG.kind || GFX.calm) return;
  const dt = Math.min(0.1, t.deltaMS / 1000),
    K = WXK[WXG.kind] || {},
    now = performance.now();
  for (const p of WXG.P) {
    const s = p.s;
    if (p.snow) {
      p.ph += dt * p.sw;
      s.y += p.v * dt;
      s.x += Math.sin(p.ph) * 2.2 * dt + 0.6 * dt;
      if (s.y > GH + 2) {
        s.y = -2;
        s.x = wxR(0, GW);
      }
      if (s.x > GW + 2) s.x = -2;
      continue;
    }
    s.y += p.v * dt;
    s.x += p.v * Math.tan(p.ang) * dt;
    if (s.y >= p.gy) {
      if (Math.random() < 0.35) wxSplash(s.x, s.y);
      wxDrop(p, K.rain);
    }
  }
  for (const q of WXG.sp)
    if (q.t > 0) {
      q.t -= dt * 3;
      q.s.alpha = Math.max(0, q.t) * 0.5;
      const z = 0.4 + (1 - q.t) * 1.4;
      q.s.width = z;
      q.s.height = z * 0.6;
    }
  for (const f of WXG.fog) {
    f.s.x += f.v * dt;
    if (f.s.x - f.w / 2 > GW) f.s.x = -f.w / 2;
    if (f.s.x + f.w / 2 < 0) f.s.x = GW + f.w / 2;
  }
  /* Sturm: Blitze – zweimal kurz aufhellen, dann ein paar Sekunden Ruhe */
  if (WXG.fl) {
    if (now >= WXG.nextF) {
      WXG.flash = 1;
      WXG.nextF = now + wxR(4000, 9000);
      WXG.re = now + wxR(90, 160);
    }
    if (WXG.re && now >= WXG.re) {
      WXG.flash = Math.max(WXG.flash, 0.7);
      WXG.re = 0;
    }
    WXG.flash = Math.max(0, WXG.flash - dt * 4.5);
    WXG.fl.alpha = WXG.flash * 0.45;
  }
}

hookOn('gfxReady', () => {
  try {
    /* in dieselbe Ebene wie die Effekte (folgt der Kamera), direkt darunter */
    const par = GFX.L.fx.parent || GFX.app.stage,
      i = par.getChildIndex(GFX.L.fx);
    WXG.L = new PIXI.Container();
    if (i >= 0) par.addChildAt(WXG.L, i);
    else par.addChild(WXG.L);
    GFX.L.wx = WXG.L;
    GFX.app.ticker.add(t => {
      if (WXG.off) return;
      try {
        wxTick(t);
      } catch (e) {
        WXG.off = true;
        console.warn('Wetter-Grafik aus', e);
      }
    });
  } catch (e) {
    console.warn('Wetter-Grafik aus', e);
  }
});
