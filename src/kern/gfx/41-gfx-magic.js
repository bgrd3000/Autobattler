/* Autobattler · Darstellung der Schlachtfeldzauber (Ereignis 'spell' aus 16-magic.js)
   Mit Grafik-Engine hat jeder Zauber ein eigenes, weithin sichtbares Bild (MGX): leuchtende Fläche im Wirkradius,
   Strahl vom Zaubernden zum Ziel und eine Figur je Zauber – Lichtsäule, Zickzack-Blitze vom Himmel, Ranken, Risse,
   Geisterschwarm, Sog, Zeitringe, Blutregen. Ohne Grafik-Engine: SVG-Ringe.
   Immer: Name des Zaubers über dem Ziel und Schaden über den Getroffenen.
   Neuer Zauber: Eintrag in MGX mit dem Schlüssel aus SPL (sonst gilt MGX.def). */
const MG = { S: [] };
const mgR = (a, b) => a + Math.random() * (b - a);

/* Vektorform (Blitz, Riss, Ranke) in der Effekt-Ebene, verblasst über life Sekunden */
function mgShape(pts, col, life, a0, add) {
  if (!GFX.L.fx || MG.S.length > 120) return;
  const g = new PIXI.Graphics().poly(pts).fill({ color: col, alpha: 1 });
  if (add) g.blendMode = 'add';
  g.alpha = a0;
  GFX.L.fx.addChild(g);
  MG.S.push({ g, t: 0, life, a0 });
}
/* Zickzack-Band von a nach b: Mittellinie mit seitlichem Versatz jit, Breite w */
function mgZig(a, b, w, jit, n) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    L = Math.hypot(dx, dy) || 1,
    nx = -dy / L,
    ny = dx / L,
    up = [],
    dn = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      o = i && i < n ? mgR(-jit, jit) : 0,
      x = a[0] + dx * k + nx * o,
      y = a[1] + dy * k + ny * o,
      h = (w / 2) * (i === n ? 0.2 : 1);
    up.push(x + nx * h, y + ny * h);
    dn.unshift(x - nx * h, y - ny * h);
  }
  return [...up, ...dn];
}
/* Blitz: breiter Schein, heller Kern */
function mgBolt(a, b, c, w) {
  const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)),
    p = mgZig(a, b, w, w * 1.6, n);
  mgShape(p, c, 0.45, 0.55, true);
  mgShape(mgZig(a, b, w * 0.35, w * 0.4, n), 0xffffff, 0.3, 0.95, true);
}
/* leuchtende Fläche im Wirkradius, dazu zwei Ringe */
function mgArea(x, y, r, c, life) {
  gxSpawn({ tex: 'puff', add: true, x, y, life, s0: r * 2.6, s1: r * 3, a0: 0.55, a1: 0, tint: c, rot: 0 });
  gxSpawn({ tex: 'ring', x, y, life: life * 0.8, s0: r * 0.4, s1: r * 2.1, a0: 1, a1: 0, tint: c, rot: 0 });
  gxSpawn({ tex: 'ring', x, y, life, s0: r * 2, s1: r * 2.2, a0: 0.8, a1: 0, tint: c, rot: 0 });
}
const mgUp = (x, y, n, c, r, v) => {
  for (let i = 0; i < n; i++)
    gxSpawn({ tex: 'spark', add: true, x: x + mgR(-r, r), y: y + mgR(-r, r) * 0.8, vz: mgR(v * 0.5, v), life: mgR(0.7, 1.3), s0: mgR(0.8, 1.6), s1: 0.2, a0: 1, a1: 0, tint: c });
};

/* Bild je Zauber: (ev, c = Farbe, r = Radius, [x, y] = Ziel) */
const MGX = {
  /* Sonnenlanze: gleißende Säule vom Himmel */
  sun(ev, c, r, x, y) {
    for (let i = 0; i < 9; i++)
      gxSpawn({ tex: 'puff', add: true, x, y, z: i * r * 0.55, life: 0.9, s0: r * (1.5 - i * 0.08), s1: r * 0.5, a0: 0.9, a1: 0, tint: i % 2 ? 0xffffff : c, rot: 0 });
    mgShape([x - r * 0.35, y, x + r * 0.35, y, x + r * 0.15, y - r * 6, x - r * 0.15, y - r * 6], 0xffffff, 0.6, 0.8, true);
    mgUp(x, y, 26, c, r, 14);
  },
  /* Kettengewitter: Blitze vom Himmel in jeden Getroffenen, dazu die Kette */
  storm(ev, c, r, x, y) {
    const H = ev.hits && ev.hits.length ? ev.hits : [[x, y]];
    H.slice(0, 6).forEach(([hx, hy], i) => {
      mgBolt([hx + mgR(-6, 6), hy - 38], [hx, hy], c, 1.1);
      if (i) mgBolt([H[i - 1][0], H[i - 1][1]], [hx, hy], c, 0.6);
      gxFlash(hx, hy, 12, 0xffffff);
      gxSparks(hx, hy, 10, c);
    });
  },
  /* Wildwuchs: Ranken schießen aus dem Boden */
  grow(ev, c, r, x, y) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 6.283 + mgR(-0.2, 0.2),
        d = mgR(r * 0.25, r);
      mgShape(mgZig([x, y], [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8], 0.7, 0.9, 5), 0x2f7a35, 2.2, 0.9, false);
    }
    mgUp(x, y, 22, c, r, 6);
  },
  /* Seelenernte: Sense aus Schatten, Seelen steigen auf */
  reap(ev, c, r, x, y) {
    gxSpawn({ tex: 'puff', x, y, life: 1.1, s0: r * 2.4, s1: r * 2.8, a0: 0.6, a1: 0, tint: 0x120818, rot: 0 });
    (ev.hits || []).slice(0, 8).forEach(([hx, hy]) => mgUp(hx, hy, 6, 0xe8f0ff, 1.5, 12));
    mgShape(mgZig([x - r, y - r * 0.3], [x + r, y + r * 0.3], 0.9, 0.3, 6), 0xffffff, 0.35, 0.9, true);
  },
  /* Geisterflut: bleicher Schwarm fegt über das Feld */
  haunt(ev, c, r, x, y) {
    const dx = x - ev.a[0],
      dy = y - ev.a[1],
      L = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < 22; i++)
      gxSpawn({ tex: 'puff', add: true, x: x + mgR(-r, r), y: y + mgR(-r, r) * 0.8, vx: (dx / L) * mgR(6, 14), vy: (dy / L) * mgR(6, 14), z: mgR(0, 3), life: mgR(0.8, 1.5), s0: mgR(2.5, 4.5), s1: 1, a0: 0.75, a1: 0, tint: c });
  },
  /* Erdriss: Risse laufen sternförmig, Brocken fliegen */
  quake(ev, c, r, x, y) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + mgR(-0.3, 0.3);
      mgShape(mgZig([x, y], [x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 0.9], 0.8, 1, 5), 0x1a120c, 3, 0.85, false);
    }
    gxDust(x, y, 14, r * 0.9, 0x8a7458, 0.6);
    for (let i = 0; i < 12; i++)
      gxSpawn({ tex: 'ball', x: x + mgR(-r, r) * 0.6, y: y + mgR(-r, r) * 0.5, vx: mgR(-6, 6), vy: mgR(-5, 5), vz: mgR(8, 16), g: 30, life: 0.9, s0: mgR(0.7, 1.3), s1: 0.6, a0: 1, a1: 0.6, tint: 0x6a5a48 });
  },
  /* Leerenriss: dunkle Scheibe, alles wird hineingesogen */
  rift(ev, c, r, x, y) {
    const R = Math.max(r, 5);
    gxSpawn({ tex: 'puff', x, y, life: 1.2, s0: R * 2.2, s1: R * 0.3, a0: 0.9, a1: 0.2, tint: 0x08040e, rot: 0 });
    gxSpawn({ tex: 'ring', x, y, life: 0.9, s0: R * 3, s1: R * 0.3, a0: 0.2, a1: 1, tint: c, rot: 0 });
    for (let i = 0; i < 20; i++) {
      const a = mgR(0, 6.283),
        d = mgR(R, R * 2);
      gxSpawn({ tex: 'spark', add: true, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * 1.3, vy: -Math.sin(a) * d * 1.3, life: 0.75, s0: 1.2, s1: 0.2, a0: 1, a1: 0, tint: c });
    }
  },
  /* Zeitstillstand: stehende Ringe, die Fläche erstarrt bläulich */
  stop(ev, c, r, x, y) {
    gxSpawn({ tex: 'puff', add: true, x, y, life: 2.2, s0: r * 2.6, s1: r * 2.6, a0: 0.45, a1: 0, tint: c, rot: 0 });
    for (let i = 1; i <= 3; i++)
      gxSpawn({ tex: 'ring', x, y, life: 2, s0: (r * 2 * i) / 3, s1: (r * 2 * i) / 3, a0: 0.9, a1: 0, tint: 0xffffff, rot: 0 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      mgShape(mgZig([x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r, y + Math.sin(a) * r], 0.35, 0, 1), 0xffffff, 2, 0.9, true);
    }
  },
  /* Blutregen: rote Tropfen fallen, Lebenskraft strömt zurück */
  blood(ev, c, r, x, y) {
    for (let i = 0; i < 40; i++)
      gxSpawn({ tex: 'spark', x: x + mgR(-r, r), y: y + mgR(-r, r) * 0.8, z: mgR(10, 24), vz: -mgR(22, 34), life: mgR(0.5, 0.8), s0: 0.9, s1: 0.7, a0: 1, a1: 0.5, tint: 0xc2101e });
    gxSpawn({ tex: 'puff', x, y, life: 1.6, s0: r * 2, s1: r * 2.4, a0: 0.45, a1: 0, tint: 0x7a0a14, rot: 0 });
    gxShot([x, y], ev.a, 'magic', 0xff5a6a, 0.25);
  },
  def(ev, c, r, x, y) {
    mgUp(x, y, 18, c, r, 8);
  }
};

hookOn('fx', f => {
  (f.ev || [])
    .filter(ev => ev.k === 'spell' && SPL[ev.s])
    .slice(0, 4)
    .forEach(ev => {
      const P = SPL[ev.s],
        col = P.col,
        [x, y] = ev.b,
        r = Math.max(4, ev.r || 4),
        on = gfxFxOn();
      num(x, y - 6, P.n + '!', 'spl');
      if (on) {
        const c = gxCol(col);
        /* der Zaubernde leuchtet auf, ein Strahl läuft zum Ziel, die Wirkfläche glüht */
        gxFlash(ev.a[0], ev.a[1], 9, c);
        mgUp(ev.a[0], ev.a[1], 12, c, 2, 9);
        gxShot(ev.a, ev.b, 'magic', c, 0);
        mgArea(x, y, r, c, 1.1);
        (MGX[ev.s] || MGX.def)(ev, c, r, x, y);
        (ev.hits || []).slice(0, 10).forEach(([hx, hy]) => gxSparks(hx, hy, 6, c));
      } else {
        fxRing(ev.a[0], ev.a[1], 3, col);
        fxRing(x, y, r, col);
        fxRing(x, y, r * 0.6, col);
        (ev.hits || []).slice(0, 10).forEach(([hx, hy]) => fxRing(hx, hy, 1.5, col));
      }
      (ev.hits || [])
        .filter(h => h[2] > 0)
        .slice(0, 6)
        .forEach(([hx, hy, v]) => num(hx, hy, '−' + v));
    });
});
/* Vektorformen verblassen und werden entfernt; neues Feld räumt sie */
hookOn('gfxReady', () =>
  GFX.app.ticker.add(tk => {
    const dt = Math.min(0.1, tk.deltaMS / 1000);
    for (let i = MG.S.length - 1; i >= 0; i--) {
      const s = MG.S[i];
      s.t += dt;
      if (s.t >= s.life) {
        s.g.destroy();
        MG.S.splice(i, 1);
      } else s.g.alpha = s.a0 * (1 - (s.t / s.life) ** 2);
    }
  })
);
hookOn('paint', () => {
  MG.S.forEach(s => s.g.destroy());
  MG.S = [];
});

/* ════════ Magische Geschosse je Magier-Regiment ════════
   MSFX: eigenes Geschoss je Magier (Aussehen, Flugbahn, Spur, Einschlag); gxShot (38-gfx-fx.js) nimmt den Stil aus
   magSty(Einheit), Stile mit beam treffen sofort (Strahl, Blitz). Neuer Magier → Eintrag in MSTYU. */
/* ---------- Texturen (weiß, Farbe über tint) ---------- */
function mxTex() {
  gxTextures();
  const T = GX.tex;
  if (T.streak) return;
  /* Strich: hell in der Mitte, weich zu Rändern und Enden – für Blitze, Strahlen, Risse, Sensenschwung */
  T.streak = gxCanvas(64, 16, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, 'rgba(255,255,255,0)');
    v.addColorStop(0.5, '#fff');
    v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const u = g.createLinearGradient(0, 0, w, 0);
    u.addColorStop(0, 'rgba(0,0,0,0)');
    u.addColorStop(0.12, '#000');
    u.addColorStop(0.88, '#000');
    u.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = u;
    g.fillRect(0, 0, w, h);
  });
  /* Splitter: spitze Raute nach rechts – Dornen, Tropfen, Sternbolzen */
  T.shard = gxCanvas(64, 16, g => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(1, 8);
    g.lineTo(22, 2);
    g.lineTo(63, 8);
    g.lineTo(22, 14);
    g.fill();
  });
  T.leaf = gxCanvas(32, 32, g => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(3, 16);
    g.quadraticCurveTo(16, 2, 29, 16);
    g.quadraticCurveTo(16, 30, 3, 16);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(4, 16);
    g.lineTo(28, 16);
    g.stroke();
  });
  T.crescent = gxCanvas(32, 32, g => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(16, 16, 13, 0, 7);
    g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(22, 12, 11, 0, 7);
    g.fill();
  });
  T.rune = gxCanvas(48, 48, g => {
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(24, 24, 20, 0, 7);
    g.stroke();
    g.lineWidth = 3.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(24, 10);
    g.lineTo(24, 38);
    g.moveTo(24, 16);
    g.lineTo(33, 23);
    g.moveTo(24, 24);
    g.lineTo(15, 31);
    g.moveTo(17, 14);
    g.lineTo(24, 20);
    g.stroke();
  });
  T.skull = gxCanvas(32, 32, g => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(16, 13, 11, 0, 7);
    g.fill();
    g.fillRect(10, 18, 12, 9);
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(11.5, 13.5, 3.4, 0, 7);
    g.arc(20.5, 13.5, 3.4, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(16, 17);
    g.lineTo(14, 21);
    g.lineTo(18, 21);
    g.fill();
    g.fillRect(13, 24, 1.6, 3);
    g.fillRect(18, 24, 1.6, 3);
  });
  T.star = gxCanvas(32, 32, g => {
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        r = i % 2 ? 4 : 15;
      g.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r);
    }
    g.fill();
  });
}

/* ---------- Bausteine ---------- */
const mxLater = (ms, f) => setTimeout(() => gfxFxOn() && f(), ms);
const mx = o => (mxTex(), gxSpawn(Object.assign({ tex: 'spark', add: true, a1: 0 }, o)));
const mxIn = (x, y, r) => {
  const a = Math.random() * 6.3,
    d = Math.sqrt(Math.random()) * r;
  return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8];
};
/* Strich zwischen zwei Punkten [x, y, Höhe] */
function mxSeg(p1, p2, th, col, life, o = {}) {
  const dx = p2[0] - p1[0],
    dy = p2[1] - (p2[2] || 0) - (p1[1] - (p1[2] || 0)),
    L = Math.hypot(dx, dy) || 0.01;
  return mx(Object.assign({ tex: 'streak', x: (p1[0] + p2[0]) / 2, y: (p1[1] + p2[1]) / 2, z: ((p1[2] || 0) + (p2[2] || 0)) / 2, rot: Math.atan2(dy, dx) || 1e-6, s0: L, s1: L, asp: th / L, life, a0: 1, tint: col }, o));
}
/* Zickzack-Blitz von a nach b (Bodenpunkte), optional mit Seitenästen */
function mxZap(a, b, col, o = {}) {
  const n = o.n || 6,
    j = o.jit || 1.6,
    za = o.za ?? 1.5,
    zb = o.zb ?? 0.8,
    life = o.life || 0.28,
    th = o.th || 0.9,
    nx = -(b[1] - a[1]),
    ny = b[0] - a[0],
    nl = Math.hypot(nx, ny) || 1;
  let prev = [a[0], a[1], za];
  for (let i = 1; i <= n; i++) {
    const t = i / n,
      off = i < n ? gxR(-j, j) : 0,
      p = [a[0] + (b[0] - a[0]) * t + (nx / nl) * off, a[1] + (b[1] - a[1]) * t + (ny / nl) * off, za + (zb - za) * t + (i < n ? gxR(-0.4, 0.4) : 0)];
    mxSeg(prev, p, th, col, life, o.add === false ? { add: false, a0: o.a0 || 0.85 } : {});
    if (o.add !== false) mxSeg(prev, p, th * 0.35, 0xffffff, life * 0.8);
    if (o.fork && i < n && Math.random() < 0.4) mxSeg(p, [p[0] + gxR(-3, 3), p[1] + gxR(-3, 3), p[2] + gxR(-0.6, 0.6)], th * 0.5, col, life * 0.7);
    prev = p;
  }
}
/* Teilchen, das von p zu q fliegt (Seelen, Lebensraub) */
const mxFly = (p, q, col, t, o = {}) => mx(Object.assign({ x: p[0], y: p[1], z: 1.5, vx: (q[0] - p[0]) / t, vy: (q[1] - p[1]) / t, life: t, s0: 1.4, s1: 0.6, a0: 0.9, tint: col }, o));
const mxRing = (x, y, s0, s1, life, col, o = {}) => mx(Object.assign({ tex: 'ring', add: false, x, y, rot: 1e-6, s0, s1, life, a0: 0.85, tint: col }, o));

/* ---------- Magische Geschosse je Magier ----------
   tex/r/asp: Aussehen · tint/add: eigene Farbe, leuchtend oder deckend · arc: Bogenhöhe je Strecke · spd: [ms, ms je Schritt]
   z0: Start in der Höhe (fällt herab) · wob: Schlingern · spin: Drehung/s · orient: zeigt in Flugrichtung
   trail(p, x, y, z, t): Spur je Bild · hit(x, y, col): Einschlag · beam(a, b, col): trifft sofort */
const MSFX = {
  /* Geisterrufer: schlingernder Geisterschwaden, Schädel beim Einschlag */
  ghost: {
    tex: 'puff', r: 2.4, arc: 0.18, spd: [560, 2.6], wob: 1.4,
    trail: (p, x, y, z) => Math.random() < 0.7 && mx({ tex: 'puff', x, y, z, vz: 0.6, life: 0.5, s0: 1.2, s1: 2.6, a0: 0.35, tint: p.col }),
    hit: (x, y, c) => {
      gxFlash(x, y, 4, c);
      mx({ tex: 'skull', x, y, z: 1, vz: 3, life: 0.9, s0: 1.4, s1: 2.6, a0: 0.9, tint: c });
      for (let i = 0; i < 3; i++) mx({ tex: 'puff', x, y, z: 1, vx: gxR(-3, 3), vy: gxR(-2, 2), life: 0.6, s0: 1.5, s1: 3, a0: 0.4, tint: c });
    }
  },
  /* Ahnenrufer: schwerer, langsamer Ahnenschädel mit kalter Spur */
  ancestor: {
    tex: 'skull', r: 2.2, arc: 0.22, spd: [700, 2.8], add: true,
    trail: (p, x, y, z) => Math.random() < 0.6 && mx({ x: x + gxR(-0.5, 0.5), y, z, vz: 0.8, life: 0.5, s0: 1, s1: 0.2, a0: 0.8, tint: p.col }),
    hit: (x, y, c) => {
      mxRing(x, y, 1, 6, 0.5, c, { add: true });
      gxMotes(x, y, 6, c);
      gxFlash(x, y, 5, c);
    }
  },
  /* Ahnengeist: schneller weißer Geisterstreif */
  spirit: {
    tex: 'streak', r: 4, asp: 0.3, arc: 0.08, spd: [300, 1.4], orient: 1,
    trail: (p, x, y, z) => mx({ tex: 'puff', x, y, z, life: 0.35, s0: 1, s1: 2, a0: 0.3, tint: p.col }),
    hit: (x, y, c) => {
      gxFlash(x, y, 5, 0xffffff);
      gxMotes(x, y, 5, c);
    }
  },
  /* Arkanisten: violette Kugel, von zwei Funken umkreist; Ring beim Einschlag */
  arcane: {
    tex: 'spark', r: 2.2, arc: 0.12, spd: [420, 2],
    trail: (p, x, y, z) => {
      for (const s of [0, Math.PI]) {
        const a = p.t * 22 + s;
        mx({ x: x + Math.cos(a) * 1.1, y: y + Math.sin(a) * 0.5, z: z + Math.sin(a) * 0.6, life: 0.25, s0: 0.7, s1: 0.1, a0: 1, tint: 0xf0d8ff });
      }
    },
    hit: (x, y, c) => {
      gfxRing(x, y, 2.6, '#d8b0ff');
      gxFlash(x, y, 5, c);
      gxSparks(x, y, 8, c);
    }
  },
  /* Wassertropfen im hohen Bogen, Spritzer beim Einschlag (früher Sirenen, derzeit ungenutzt) */
  wave: {
    tex: 'shard', r: 1.8, asp: 0.45, arc: 0.3, spd: [480, 2.4], orient: 1, tint: 0x6ac0ff,
    trail: (p, x, y, z) => Math.random() < 0.5 && mx({ x, y, z, vz: -1, g: 10, life: 0.35, s0: 0.5, s1: 0.3, a0: 0.8, tint: 0xbfe6ff }),
    hit: (x, y, c) => {
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * 6.3;
        mx({ x, y, z: 0.3, vx: Math.cos(a) * 4, vy: Math.sin(a) * 3, vz: gxR(5, 9), g: 30, life: 0.5, s0: 0.7, s1: 0.4, a0: 0.9, tint: i % 2 ? 0xffffff : c });
      }
      mxRing(x, y, 1, 5, 0.45, 0xbfe6ff, { add: true });
    }
  },
  /* Sternschnuppe fällt vom Himmel (früher Sternfeuer, derzeit ungenutzt) */
  star: {
    tex: 'star', r: 2.4, arc: 0, z0: 18, spd: [520, 1.2], spin: 6,
    trail: (p, x, y, z) => mx({ x: x + gxR(-0.3, 0.3), y, z, life: 0.45, s0: 1.2, s1: 0.2, a0: 1, tint: Math.random() < 0.3 ? 0xffffff : p.col }),
    hit: (x, y, c) => {
      gxFlash(x, y, 8, c);
      mxRing(x, y, 1, 7, 0.5, c, { add: true });
      gxSparks(x, y, 10, 0xfff4c0);
    }
  },
  /* Mondpriesterin: silberne Mondsichel, sanft und ruhig */
  moon: {
    tex: 'crescent', r: 2.4, arc: 0.14, spd: [520, 2.2], spin: 2.5,
    trail: (p, x, y, z) => Math.random() < 0.5 && mx({ x, y, z, life: 0.7, s0: 0.8, s1: 0.2, a0: 0.8, tint: 0xeef2ff }),
    hit: (x, y, c) => {
      mxRing(x, y, 1, 5, 0.7, 0xdfe8ff, { add: true });
      for (let i = 0; i < 6; i++) mx({ x: x + gxR(-1.5, 1.5), y: y + gxR(-1, 1), vz: gxR(2, 4), life: 0.9, s0: 0.8, s1: 0.2, a0: 0.9, tint: c });
    }
  },
  /* Schattenkonvent: dunkle Kugel, zieht schwarzen Rauch */
  shadow: {
    tex: 'puff', r: 2.2, arc: 0.12, spd: [460, 2.2], add: false, tint: 0x2a1838,
    trail: (p, x, y, z) => mx({ tex: 'puff', add: false, x, y, z, vz: 0.5, life: 0.6, s0: 1.2, s1: 2.6, a0: 0.45, tint: 0x1a1020 }),
    hit: (x, y, c) => {
      for (let i = 0; i < 4; i++) mx({ tex: 'puff', add: false, x, y, z: 1, vx: gxR(-3, 3), vy: gxR(-2, 2), vz: 1, life: 0.8, s0: 1.5, s1: 3.5, a0: 0.6, tint: 0x1a1020 });
      gxSparks(x, y, 6, c);
    }
  },
  /* Gorgonengarde: versteinernder Blick als grüner Strahl, Steinstaub beim Ziel */
  gaze: {
    beam: (a, b, c) => {
      mxSeg([a[0], a[1], 1.4], [b[0], b[1], 0.8], 1.1, c, 0.35);
      mxSeg([a[0], a[1], 1.4], [b[0], b[1], 0.8], 0.35, 0xffffff, 0.3);
      gxDust(b[0], b[1], 2, 1.8, 0x9a9a92, 0.6);
      gxFlash(b[0], b[1], 3, c);
    }
  },
  /* Schattenrufer: schwerer Felsbrocken im hohen Bogen */
  boulder: {
    tex: 'ball', r: 2.2, arc: 0.35, spd: [700, 3], add: false, tint: 0x8a6a48, spin: 4,
    trail: (p, x, y) => Math.random() < 0.3 && gxDust(x, y, 1, 1, 0xa08868, 0.25),
    hit: (x, y) => {
      gxDust(x, y, 6, 3, 0x9a8468, 0.6);
      gfxRing(x, y, 3.5, '#d8c0a0');
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * 6.3;
        mx({ tex: 'ball', add: false, x, y, z: 0.5, vx: Math.cos(a) * 5, vy: Math.sin(a) * 3.5, vz: gxR(5, 8), g: 28, life: 0.6, s0: 0.7, s1: 0.5, a0: 1, a1: 1, tint: 0x7a5a38 });
      }
      gxMark(x, y, 3, 0x2a2018);
    }
  },
  /* Geisterbeschwörer (Zwerge): kreisende Rune, Runenring beim Einschlag */
  rune: {
    tex: 'rune', r: 2.4, arc: 0.06, spd: [460, 1.8], spin: 7,
    trail: (p, x, y, z) => Math.random() < 0.6 && mx({ x, y, z, life: 0.4, s0: 0.8, s1: 0.2, a0: 0.9, tint: p.col }),
    hit: (x, y, c) => {
      mx({ tex: 'rune', x, y, z: 0.5, rot: 1e-6, vr: 3, life: 0.7, s0: 2, s1: 6, a0: 1, tint: c });
      gxFlash(x, y, 4, c);
    }
  },
  /* Totenbeschwörer (Orks): grüne Grabflamme mit schwarzem Rauch */
  necro: {
    tex: 'spark', r: 2.6, arc: 0.14, spd: [480, 2.2], tint: 0x7ae070,
    trail: (p, x, y, z) => {
      mx({ x: x + gxR(-0.4, 0.4), y, z, vz: 2, life: gxR(0.3, 0.5), s0: 1.4, s1: 0.2, a0: 0.9, tint: Math.random() < 0.5 ? 0x7ae070 : 0x3a9a40 });
      if (Math.random() < 0.3) mx({ tex: 'puff', add: false, x, y, z, vz: 1, life: 0.7, s0: 0.8, s1: 2, a0: 0.4, tint: 0x1a2418 });
    },
    hit: (x, y) => {
      for (let i = 0; i < 8; i++) mx({ x: x + gxR(-1.5, 1.5), y: y + gxR(-1, 1), vz: gxR(2, 5), life: gxR(0.4, 0.8), s0: 1.5, s1: 0.2, a0: 0.9, tint: i % 2 ? 0x7ae070 : 0x3a9a40 });
      mx({ tex: 'skull', x, y, z: 1, vz: 2.5, life: 0.8, s0: 1.4, s1: 2.4, a0: 0.9, tint: 0x9be38f });
    }
  },
  /* Sternmagier: schneller goldener Sternbolzen, funkelnde Spur */
  starbolt: {
    tex: 'shard', r: 3, asp: 0.33, arc: 0.04, spd: [240, 1.1], orient: 1,
    trail: (p, x, y, z) => Math.random() < 0.5 && mx({ tex: 'star', x, y, z, vr: 4, life: 0.5, s0: 1.1, s1: 0.2, a0: 1, tint: p.col }),
    hit: (x, y, c) => {
      mx({ tex: 'star', x, y, z: 0.6, vr: 3, life: 0.4, s0: 2, s1: 6, a0: 1, tint: c });
      gxSparks(x, y, 6, 0xfff4c0);
    }
  },
  /* Hochmagier: gleißender Lichtstrahl, Funken in allen Farben */
  prism: {
    beam: (a, b, c) => {
      mxSeg([a[0], a[1], 1.6], [b[0], b[1], 0.8], 1.8, c, 0.4, { a0: 0.6 });
      mxSeg([a[0], a[1], 1.6], [b[0], b[1], 0.8], 0.6, 0xffffff, 0.35);
      gxFlash(b[0], b[1], 6, 0xffffff);
      [0xff8080, 0xffd070, 0x90ff90, 0x80c0ff, 0xd090ff].forEach(t => gxSparks(b[0], b[1], 2, t));
    }
  },
  /* Sturmgeist: Blitz aus der Luft */
  lightning: {
    beam: (a, b, c) => {
      mxZap(a, b, c, { fork: 1, za: 4, zb: 0.5 });
      gxFlash(b[0], b[1], 5, c);
      gxSparks(b[0], b[1], 4, 0xe8f4ff);
    }
  },
  /* Klagegeist: Schallwellen als Ringe entlang der Bahn */
  wail: {
    beam: (a, b, c) => {
      for (let i = 0; i < 5; i++)
        mxLater(i * 60, () => {
          const t = (i + 1) / 5;
          mxRing(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1.5, 4.5 + i, 0.5, c, { add: true, a0: 1, z: 1 });
        });
      mxLater(320, () => mx({ tex: 'puff', x: b[0], y: b[1], z: 1, life: 0.6, s0: 2, s1: 4, a0: 0.4, tint: c }));
    }
  }
};
/* Einheit → Geschoss-Stil */
const MSTYU = {
  bGR: 'ghost', bAR: 'ancestor', bAG: 'spirit',
  eAK: 'arcane', eHK: 'moon', eSV: 'shadow', eGG: 'gaze', eTR: 'boulder',
  zGB: 'rune', oTB: 'necro', hMA: 'starbolt', hHM: 'prism',
  SGE: 'lightning', BSH: 'wail'
};
const magSty = t => MSTYU[t] || '';
