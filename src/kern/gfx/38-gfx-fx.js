/* Autobattler · Effekte auf der Grafik-Engine (PixiJS): Geschosse, Treffer, Staub, Rauch, Feuer, Gefallene.
   Ersetzt die SVG-Effekte in #fx (volley, shot, fxRing aus 41-board.js geben hierher ab, solange gfxFxOn() gilt).
   Zahlen über den Regimentern und das Aufblitzen der Feldzeichen bleiben DOM (num, pulse).
   Zusätzliche Effekte hängen sich über den Hook 'fx' (jedes Kampfbild) an.
   Wird vor 39-gfx geladen; nutzt GFX erst zur Laufzeit. */
const GX = { P: [], dec: [], tex: {}, max: 900, decMax: 320 };
const gfxFxOn = () => typeof GFX !== 'undefined' && GFX.ok && !GFX.calm;

/* ---------- Texturen (einmal gebaut, weiß – Farbe über tint) ---------- */
function gxCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return PIXI.Texture.from(c);
}
function gxTextures() {
  if (GX.tex.puff) return;
  const T = GX.tex;
  T.puff = gfxBlob(64, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]);
  T.spark = gfxBlob(32, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  T.ring = gxCanvas(128, 128, (g, w) => {
    g.strokeStyle = '#fff';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(w / 2, w / 2, w / 2 - 5, 0, 7);
    g.stroke();
  });
  /* Pfeil: Schaft hell, Spitze und Federn dunkel, zeigt nach rechts */
  T.arrow = gxCanvas(64, 12, g => {
    g.strokeStyle = '#000';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(6, 6);
    g.lineTo(56, 6);
    g.stroke();
    g.strokeStyle = '#fff';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(8, 6);
    g.lineTo(52, 6);
    g.stroke();
    g.fillStyle = '#222';
    g.beginPath();
    g.moveTo(62, 6);
    g.lineTo(50, 1);
    g.lineTo(50, 11);
    g.fill();
  });
  T.ball = gxCanvas(32, 32, g => {
    const r = g.createRadialGradient(12, 11, 2, 16, 16, 15);
    r.addColorStop(0, '#8a8078');
    r.addColorStop(1, '#1c1816');
    g.fillStyle = r;
    g.beginPath();
    g.arc(16, 16, 14, 0, 7);
    g.fill();
  });
  T.shadow = gfxBlob(32, [[0, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]);
  T.mark = gfxBlob(32, [[0, 'rgba(0,0,0,.8)'], [0.6, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
}
const gxCol = c => {
  try {
    return new PIXI.Color(c).toNumber();
  } catch (e) {
    return 0xffffff;
  }
};

/* ---------- Teilchen ---------- */
/* o: x,y (Boden), z (Höhe), vx,vy,vz (Schritte/s), g (Fallbeschleunigung), life (s), s0→s1 (Größe), a0→a1 (Deckkraft),
   tex, tint, add (leuchtend), vr (Drehung/s), drag (Abbremsen/s) */
function gxSpawn(o) {
  if (GX.P.length >= GX.max) return null;
  gxTextures();
  const sp = new PIXI.Sprite(GX.tex[o.tex || 'puff']);
  sp.anchor.set(0.5);
  if (o.tint != null) sp.tint = o.tint;
  if (o.add) sp.blendMode = 'add';
  sp.rotation = o.rot || Math.random() * 6.3;
  GFX.L.fx.addChild(sp);
  const p = Object.assign({ z: 0, vx: 0, vy: 0, vz: 0, g: 0, t: 0, s1: o.s0, a1: 0, vr: 0, drag: 0 }, o, { sp });
  GX.P.push(p);
  gxDraw(p);
  return p;
}
function gxDraw(p) {
  const k = Math.min(1, p.t / p.life),
    sp = p.sp;
  sp.x = p.x;
  sp.y = p.y - p.z;
  sp.width = sp.height = p.s0 + (p.s1 - p.s0) * k;
  if (p.asp) sp.height = sp.width * p.asp; /* länglich (Striche, Splitter) */
  sp.alpha = p.a0 + (p.a1 - p.a0) * k;
}
/* Bodenmarke eines Gefallenen: bleibt die Schlacht über liegen und verblasst langsam */
function gxMark(x, y, s, col) {
  gxTextures();
  if (!GFX.L.decals) return;
  if (GX.dec.length >= GX.decMax) GX.dec.shift().sp.destroy();
  const sp = new PIXI.Sprite(GX.tex.mark);
  sp.anchor.set(0.5);
  sp.x = x;
  sp.y = y;
  sp.width = s * 1.3;
  sp.height = s * 0.8;
  sp.rotation = Math.random() * 6.3;
  sp.tint = col;
  sp.alpha = 0.32;
  GFX.L.decals.addChild(sp);
  GX.dec.push({ sp, t: 0 });
}
function gxClearMarks() {
  GX.dec.forEach(d => d.sp.destroy());
  GX.dec = [];
}

/* ---------- Bausteine ---------- */
const gxR = (a, b) => a + Math.random() * (b - a);
function gxDust(x, y, n, s, col = 0xb8a888, a = 0.45) {
  for (let i = 0; i < n; i++)
    gxSpawn({ x: x + gxR(-s, s) * 0.4, y: y + gxR(-s, s) * 0.3, vx: gxR(-2, 2), vy: gxR(-2.5, 0.5), vz: gxR(0.5, 2.5), life: gxR(0.7, 1.4), s0: s * 0.5, s1: s * gxR(1.3, 2), a0: a, a1: 0, tint: col, drag: 1.5, vr: gxR(-1, 1) });
}
function gxSmoke(x, y, n, s, col = 0x8a8580) {
  for (let i = 0; i < n; i++)
    gxSpawn({ x: x + gxR(-0.6, 0.6), y: y + gxR(-0.6, 0.6), z: gxR(0, 1), vx: gxR(-0.8, 0.8) + 0.6, vy: gxR(-1.5, -0.3), vz: gxR(1, 3), life: gxR(1.4, 2.4), s0: s * 0.6, s1: s * gxR(2, 3), a0: 0.5, a1: 0, tint: col, drag: 0.6, vr: gxR(-0.6, 0.6) });
}
function gxSparks(x, y, n, col = 0xfff0b0) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.3,
      v = gxR(6, 16);
    gxSpawn({ tex: 'spark', add: true, x, y, z: gxR(0.3, 1), vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: gxR(3, 8), g: 30, life: gxR(0.18, 0.4), s0: gxR(0.6, 1), s1: 0.2, a0: 1, a1: 0, tint: col, drag: 4 });
  }
}
function gxFlash(x, y, s, col = 0xfff0b0) {
  gxSpawn({ tex: 'spark', add: true, x, y, z: 0.5, life: 0.16, s0: s, s1: s * 1.6, a0: 0.95, a1: 0, tint: col });
}
function gxFire(x, y, n, s = 2.4) {
  for (let i = 0; i < n; i++)
    gxSpawn({ tex: 'spark', add: true, x: x + gxR(-1.5, 1.5), y: y + gxR(-1.5, 1.5), vy: gxR(-2, -0.5), vz: gxR(2, 6), life: gxR(0.35, 0.8), s0: s * gxR(0.6, 1.1), s1: 0.3, a0: 0.9, a1: 0, tint: Math.random() < 0.5 ? 0xffa040 : 0xff6a20, drag: 1 });
  gxSmoke(x, y, Math.ceil(n / 3), s * 0.9, 0x4a4440);
}
function gxMotes(x, y, n, col) {
  for (let i = 0; i < n; i++)
    gxSpawn({ tex: 'spark', add: true, x: x + gxR(-2.5, 2.5), y: y + gxR(-2, 2), vz: gxR(2, 4), life: gxR(0.6, 1.1), s0: gxR(0.6, 1.1), s1: 0.2, a0: 0.9, a1: 0, tint: col });
}

/* ---------- Ersatz für fxRing(): sich ausbreitender Ring ---------- */
function gfxRing(x, y, r, col) {
  gxSpawn({ tex: 'ring', x, y, life: 0.5, s0: r * 0.6, s1: r * 2, a0: 0.9, a1: 0, tint: gxCol(col), rot: 0 });
}

/* ---------- Geschosse ---------- */
/* Pfeilartige Geschosse (Textur „arrow“): Länge und Dicke in Schritt; Bolzen kurz und dick, Wurfspeer lang
   (Zuordnung Waffe → Geschoss: 41-geschosse.js) */
const GXARROW = { arrow: [2.6, 0.5], quarrel: [1.9, 0.62], jav: [3.6, 0.55] };
/* Flug: Boden linear von a nach b, Höhe als Bogen 4h·t(1−t); Schatten am Boden. Bei Ankunft Einschlag je Art.
   ms: Stil eines magischen Geschosses (MSFX in 41-gfx-magic.js) – eigenes Aussehen, Bahn, Spur und Einschlag */
function gxShot(a, b, kind, col, delay, ms) {
  gxTextures();
  const M = kind === 'magic' && ms && typeof MSFX !== 'undefined' ? MSFX[ms] : null;
  if (M) mxTex();
  if (M && M.beam) return void setTimeout(() => gfxFxOn() && M.beam(a, b, col), delay * 1000);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    glow = M ? M.add !== false : kind === 'bullet' || kind === 'bolt' || kind === 'magic' || kind === 'rocket',
    arc = M && M.arc != null ? M.arc : { arrow: 0.22, quarrel: 0.08, jav: 0.3, rock: 0.35, bullet: 0.015, ball: 0.05, bolt: 0, magic: 0.12, rocket: 0.16 }[kind],
    dur = (M && M.spd ? M.spd[0] + L * M.spd[1] : { arrow: 380, quarrel: 260, jav: 480, rock: 620, bullet: 140, ball: 260, bolt: 180, magic: 420, rocket: 560 }[kind] + L * (kind === 'bullet' || kind === 'bolt' ? 1 : kind === 'magic' ? 2 : 3)) / 1000,
    tex = M && M.tex ? M.tex : GXARROW[kind] ? 'arrow' : glow ? 'spark' : 'ball',
    p = gxSpawn({ tex, x: a[0], y: a[1], life: dur + delay + 0.05, s0: 1, a0: 0, a1: 0, rot: 1e-6, add: glow });
  if (!p) return;
  const sh = new PIXI.Sprite(GX.tex.shadow);
  sh.anchor.set(0.5);
  sh.alpha = 0;
  GFX.L.fx.addChildAt(sh, 0);
  Object.assign(p, { kind, a, b, h: L * arc, dur, delay, sh, proj: 1, col: col != null ? col : 0xffffff, M });
  if (GXARROW[kind]) p.sp.tint = p.col;
  if (kind === 'bolt' || kind === 'magic') p.sp.tint = M && M.tint != null ? M.tint : p.col;
  /* Rakete: glühender Kopf, eigene Schlingerbahn (p.wob) */
  if (kind === 'rocket') (p.sp.tint = 0xffb050), (p.wob = (Math.random() - 0.5) * 3), (p.wf = 2 + Math.random() * 2);
}
function gxProj(p) {
  const t = Math.max(0, Math.min(1, (p.t - p.delay) / p.dur)),
    sp = p.sp;
  if (t <= 0) {
    sp.alpha = 0;
    return;
  }
  const M = p.M,
    wob = M && M.wob ? Math.sin(t * Math.PI * 3) * M.wob : p.wob ? Math.sin(t * Math.PI * p.wf) * p.wob * (1 - t * 0.6) : 0,
    nl = wob ? Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]) || 1 : 1,
    x = p.a[0] + (p.b[0] - p.a[0]) * t - (wob * (p.b[1] - p.a[1])) / nl,
    y = p.a[1] + (p.b[1] - p.a[1]) * t + (wob * (p.b[0] - p.a[0])) / nl,
    z = 4 * p.h * t * (1 - t) + (M && M.z0 ? M.z0 * (1 - t) : 0),
    k = 1 + z / 25;
  sp.x = x;
  sp.y = y - z;
  sp.alpha = t >= 1 ? 0 : 1;
  p.sh.x = x;
  p.sh.y = y;
  p.sh.alpha = t >= 1 ? 0 : 0.35 / k;
  if (GXARROW[p.kind]) {
    const dx = p.b[0] - p.a[0],
      dy = p.b[1] - p.a[1] - 4 * p.h * (1 - 2 * t),
      [lw, lh] = GXARROW[p.kind];
    sp.rotation = Math.atan2(dy, dx);
    sp.width = lw * k;
    sp.height = lh * k;
    p.sh.width = 2.2;
    p.sh.height = 0.5;
    p.sh.rotation = Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0]);
  } else if (M) {
    /* magisches Geschoss mit Stil: Größe, Ausrichtung oder Drehung, eigene Spur */
    const r = M.r || 2;
    sp.width = r * k;
    sp.height = r * k * (M.asp || 1);
    if (M.orient) sp.rotation = Math.atan2(p.b[1] - p.a[1] - 4 * p.h * (1 - 2 * t) + (M.z0 || 0), p.b[0] - p.a[0]);
    else if (M.spin) sp.rotation = p.t * M.spin;
    if (M.trail && t < 1) M.trail(p, x, y, z, t);
    p.sh.width = r * 0.9;
    p.sh.height = r * 0.45;
  } else {
    const r = { rock: 1.7, ball: 1, bullet: 0.9, bolt: 1.4, magic: 1.9 + 0.3 * Math.sin(p.t * 40), rocket: 1.5 + 0.4 * Math.sin(p.t * 60) }[p.kind];
    /* Rakete: Funkenschweif und grauer Rauch hinter dem Kopf */
    if (p.kind === 'rocket' && t < 1) {
      gxSpawn({ tex: 'spark', add: true, x, y: y - z, life: 0.22, s0: 1.2, s1: 0.2, a0: 0.9, a1: 0, tint: 0xff7a20 });
      if (Math.random() < 0.7) gxSmoke(x, y - z, 1, 0.9, 0xbcb8b0);
    }
    /* magische Geschosse ziehen eine leuchtende Spur */
    if (p.kind === 'magic' && t < 1 && Math.random() < 0.6)
      gxSpawn({ tex: 'spark', add: true, x, y: y - z, life: 0.3, s0: 0.9, s1: 0.1, a0: 0.8, a1: 0, tint: p.col });
    sp.width = sp.height = r * k;
    p.sh.width = r * 1.2;
    p.sh.height = r * 0.6;
  }
  if (t >= 1 && !p.hit) {
    p.hit = 1;
    if (M && M.hit) M.hit(p.b[0], p.b[1], p.col);
    else gxImpact(p.kind, p.b[0], p.b[1], p.col);
  }
}
function gxImpact(kind, x, y, col) {
  if (GXARROW[kind]) {
    if (Math.random() < 0.35) gxDust(x, y, 1, 1.2, 0xb8a888, 0.35);
  } else if (kind === 'bullet') gxDust(x, y, 1, 1.2, 0xc8c0b0, 0.4);
  else if (kind === 'rocket') {
    /* Explosion: Feuerblitz, Funken, Rauch, Brandfleck */
    gxFlash(x, y, 6, 0xffa040);
    gxSparks(x, y, 8, 0xffc060);
    gxSmoke(x, y, 3, 2.6, 0x8a8478);
    gfxRing(x, y, 3, '#ffd08a');
    gxMark(x, y, 2.5, 0x1a1410);
  }
  else if (kind === 'bolt' || kind === 'magic') {
    gxFlash(x, y, kind === 'magic' ? 5 : 4, col);
    gxSparks(x, y, kind === 'magic' ? 6 : 4, col);
    if (kind === 'magic') gxMotes(x, y, 4, col);
  } else {
    /* Kugel oder Stein: Erdfontäne, Brocken, Ring */
    gxDust(x, y, kind === 'rock' ? 7 : 4, kind === 'rock' ? 3 : 2.2, 0x9a8468, 0.55);
    gxSparks(x, y, 3, 0xd8c8a8);
    gfxRing(x, y, kind === 'rock' ? 3.5 : 2.2, '#e8d8b8');
    gxMark(x, y, kind === 'rock' ? 3 : 2, 0x2a2018);
  }
}

/* ---------- Ersatz für volley() und shot() ---------- */
function gfxVolley(ev, fr, col) {
  const { src, dst, mc, kind, cnt } = volleyPlan(ev, fr),
    pt = blockPt;
  const c = gxCol(mc || col);
  for (let i = 0; i < cnt; i++) {
    const a = pt(src, ev.a),
      d = Math.random() * (kind === 'bullet' ? 0.06 : 0.16);
    gxShot(a, pt(dst, ev.b), kind, c, d, kind === 'magic' && typeof magSty !== 'undefined' ? magSty(ev.n) : '');
    /* Mündungsfeuer und Pulverdampf bei Musketen und Kanonen */
    if (kind === 'rocket') gxSmoke(a[0], a[1], 2, 2.2, 0xd8d4cc);
    if (kind === 'bullet' || kind === 'ball') {
      gxFlash(a[0], a[1], kind === 'ball' ? 4 : 2);
      if (i % 2 === 0 || kind === 'ball') gxSmoke(a[0], a[1], kind === 'ball' ? 3 : 1, kind === 'ball' ? 3 : 1.6, 0xd8d4cc);
    }
  }
  return null;
}
function gfxShot(a, b, col) {
  gxShot(a, b, 'bolt', gxCol(col), 0);
  return null;
}

/* ---------- Zusätzliche Effekte je Kampfbild ---------- */
hookOn('fx', f => {
  if (!gfxFxOn()) return;
  (f.ev || []).slice(0, 14).forEach(ev => {
    const [tx, ty] = ev.b || [0, 0];
    if (ev.k === 'hit') {
      /* Waffen klirren: Funken am Treffpunkt, Staub bei Sturmangriff */
      const mx = (tx + ev.a[0]) / 2,
        my = (ty + ev.a[1]) / 2;
      gxSparks(mx, my, ev.charge ? 6 : 2);
      if (ev.charge) {
        gxDust(tx, ty, 10, 3.2, 0xb8a888, 0.5);
        gxFlash(mx, my, 6);
      }
      if (ev.kill) gxDust(tx, ty, 4, 2.4, 0x9a8a70, 0.45);
    }
    if (ev.k === 'burn' || ev.k === 'blaze') gxFire(tx, ty, ev.lava ? 3 : 5);
    if (ev.k === 'boom') {
      gxFire(ev.a[0], ev.a[1], 14, 3.4);
      gxFlash(ev.a[0], ev.a[1], 12, 0xffb070);
      gxDust(ev.a[0], ev.a[1], 6, 4, 0x6a5a48, 0.5);
    } else if (ev.area) gxFire(ev.a[0], ev.a[1], 6, 2.6);
    if (ev.k === 'heal') gxMotes(tx, ty, 6, 0x9be38f);
    if (ev.k === 'rally') gxMotes(ev.a[0], ev.a[1], 6, 0xf2c64c);
    if (ev.k === 'terra') gxDust(tx, ty, 6, 3, 0x7a6a48, 0.5);
    if (ev.k === 'flee') gxDust(ev.a[0], ev.a[1], 4, 2.4);
    if (ev.freeze) gxMotes(tx, ty, 5, 0xc9ecff);
  });
});

/* Staub unter laufenden Reitern und Tieren, Staub (und ohne Figur: Bodenmarke) bei Gefallenen (aufgerufen aus 48-gfx-units) */
function gfxStepDust(x, y, s) {
  if (gfxFxOn() && Math.random() < 0.025) gxDust(x, y, 1, s, 0xb8a888, 0.3);
}
function gfxFallen(x, y, s, side, body) {
  if (!gfxFxOn() || typeof S === 'undefined' || S.phase !== 'battle') return;
  /* body: die liegende Figur zeichnet 48-gfx-units, hier nur Staub */
  if (!body) gxMark(x, y, s, side ? 0x3a2a20 : 0x2a1416);
  if (Math.random() < 0.5) gxDust(x, y, 1, s * 1.2, 0x9a8a70, 0.35);
}

/* ---------- Jedes Bild ---------- */
function gxTick(tk) {
  const dt = Math.min(0.1, tk.deltaMS / 1000);
  for (let i = GX.P.length - 1; i >= 0; i--) {
    const p = GX.P[i];
    p.t += dt;
    if (p.t >= p.life) {
      p.sp.destroy();
      if (p.sh) p.sh.destroy();
      GX.P.splice(i, 1);
      continue;
    }
    if (p.proj) {
      gxProj(p);
      continue;
    }
    const dr = Math.max(0, 1 - p.drag * dt);
    p.vx *= dr;
    p.vy *= dr;
    p.vz = p.vz * dr - p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z = Math.max(0, p.z + p.vz * dt);
    p.sp.rotation += p.vr * dt;
    gxDraw(p);
  }
}

hookOn('gfxReady', () => {
  GFX.L.decals = GFX.L.units.addChildAt(new PIXI.Container(), 0);
  GFX.app.ticker.add(gxTick);
});
/* neue Schlacht oder neues Feld: Bodenmarken weg */
hookOn('paint', (cv, R, part) => part || gxClearMarks());
