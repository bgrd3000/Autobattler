/* Autobattler · Spuren im Gelände (PixiJS): Fuß-, Stiefel-, Huf-, Tatzen-, Riesen-, Rad- und Schlangenspuren.
   48-gfx-units meldet je Bild den Weg jedes laufenden Modells (gfxTrack); alle paar Schritte entsteht ein Abdruck,
   abwechselnd links und rechts. Nur ein Teil der Modelle hinterlässt Spuren (rund TRK.per je Regiment), Abdrucke
   werden wiederverwendet (Obergrenze TRK.max) und verblassen nach TRK.life Sekunden.
   Keine Spuren: Flieger, Geister und schwebende Wesen, Armeelager, Windhose, tiefes Wasser, Lava, Dörfer und Ruinen. Feuerwesen hinterlassen Brandspuren;
   bei Regen und im Sumpf sind Spuren dunkler, bei Frost heller (Raureif).
   Neue Spurart: Bild in trkTex ergänzen, Schrittmaß in TRK_STEP, Zuordnung in trkKind. */
/* off: vom Leistungswächter (39-gfx-perf.js) abgeschaltet */
const TRK = { L: null, tex: null, P: [], i: 0, max: 3000, life: 18, per: 7, off: false };
/* Schrittlänge, Abdruckgröße (beides × Modellgröße), seitlicher Versatz, Abdrucke je Schritt (Hufe: Paar),
   a = Deckkraft-Faktor (Räder: Abdrucke liegen Stoß an Stoß statt übereinander, und blasser – Florens, 2.12.:
   „Die Belagerungswaffen lassen zu viel Spuren") */
const TRK_STEP = {
  foot: { d: 0.85, s: 0.51, o: 0.13 },
  boot: { d: 0.85, s: 0.57, o: 0.14 },
  hoof: { d: 0.75, s: 0.36, o: 0.13, n: 2 },
  paw: { d: 0.7, s: 0.45, o: 0.12, n: 2 },
  giant: { d: 0.6, s: 0.66, o: 0.17 },
  wheel: { d: 1.2, s: 1.2, o: 0, a: 0.5 },
  snake: { d: 0.45, s: 1.05, o: 0 }
};
/* Sonderfälle nach Einheit: null = keine Spur */
const TRK_UNIT = { MGO: null, WYR: 'snake' };
/* Sonderfälle nach Name (Florens, 12.12.: „Fußspuren von z.b. Dampfwagen klären. (Flieger? Monster?)“):
   Fahrzeuge mit Rüstungs-Körper (Dampfwagen, Kanonade) rollen statt zu laufen; Schlangen und Würmer kriechen;
   Stiere treten Hufe. Erste passende Zeile gilt. Flieger hinterlassen weiter nichts, schwebende Wesen auch nicht. */
const TRK_NAME = [
  [/wagen|karren|kanonade/i, 'wheel'],
  [/schlange|wurm|wyrm/i, 'snake'],
  [/stier|bulle/i, 'hoof'],
  [/festung/i, 'giant']
];

/* Spurart eines Einheitentyps (einmal je Modell beim Aufstellen, aus 48-gfx-units) */
function trkKind(t, ghost) {
  const u = U[t];
  if (!u || ghost || u.fly || u.cls === 'camp' || u.cls === 'fly') return null;
  if (t in TRK_UNIT) return TRK_UNIT[t];
  /* Wesen mit eigener Gestalt (48-gfx-mon-art.js): schwebende lassen keine Spur, kriechende eine Schlangenspur */
  const D = typeof GMD !== 'undefined' && GMD[t];
  if (D && D.mo === 'float') return null;
  if (D && D.mo === 'slither') return 'snake';
  /* Geister unter den Beschwörungen ohne eigene Gestalt (Rolle wie Fußvolk, Symbol Irrlicht) schweben ebenso */
  if (u.cre && u.ic === 'wisp') return null;
  const nm = TRK_NAME.find(([re]) => re.test(u.n));
  if (nm) return nm[1];
  const b = bodyOf(t);
  if (b === 'cannon' || b === 'balli' || b === 'cata') return 'wheel';
  if (b === 'cav') return /wagen/i.test(u.n) ? 'chariot' : 'hoof';
  if (b === 'beast') return 'paw';
  if (b === 'giant') return 'giant';
  return b === 'hvy' ? 'boot' : 'foot';
}

/* ---------- Bilder (weiß, Spitze nach oben – Farbe über tint) ---------- */
function trkTex() {
  if (TRK.tex) return TRK.tex;
  const oval = (g, x, y, rx, ry) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 7);
    g.fill();
  };
  const T = {};
  T.foot = gxCanvas(16, 32, g => {
    g.fillStyle = '#fff';
    oval(g, 8, 11, 5.5, 9);
    oval(g, 8, 25, 4.2, 5);
  });
  T.boot = gxCanvas(16, 32, g => {
    g.fillStyle = '#fff';
    oval(g, 8, 11, 6.5, 9.5);
    g.fillRect(3.5, 21, 9, 9);
  });
  T.hoof = gxCanvas(32, 32, g => {
    g.strokeStyle = '#fff';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(16, 15, 10, Math.PI * 0.82, Math.PI * 2.18, false);
    g.stroke();
  });
  T.paw = gxCanvas(32, 32, g => {
    g.fillStyle = '#fff';
    oval(g, 16, 21, 8, 7);
    [[6, 10], [12, 5.5], [20, 5.5], [26, 10]].forEach(([x, y]) => oval(g, x, y, 3.4, 4.2));
  });
  T.giant = gxCanvas(32, 48, g => {
    g.fillStyle = '#fff';
    oval(g, 16, 26, 11, 16);
    [[6, 8], [12, 5], [18, 4.5], [24, 6]].forEach(([x, y]) => oval(g, x, y, 3, 3.6));
  });
  T.wheel = gxCanvas(32, 16, g => {
    g.fillStyle = '#fff';
    g.fillRect(3, 0, 3, 16);
    g.fillRect(26, 0, 3, 16);
  });
  T.snake = gxCanvas(32, 32, g => {
    g.strokeStyle = '#fff';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(16, 0);
    g.bezierCurveTo(28, 10, 4, 22, 16, 32);
    g.stroke();
  });
  return (TRK.tex = T);
}

/* Farbe und Deckkraft aus Boden und Wetter; null = keine Spur */
function trkGround(x, y, fire) {
  const R = typeof LIFE !== 'undefined' && LIFE.R;
  let tint = fire ? 0x120a06 : 0x2e2216,
    a = fire ? 0.45 : 0.32;
  if (R && x >= 0 && y >= 0 && x < GW && y < GH) {
    const i = ci(x, y);
    /* Wasser, Lava, Häuser und Ruinen (Pflaster, Dächer) zeigen keine Spuren */
    if (R.dep[i] > 0.12 || R.ter[i] === TC.lava || R.ter[i] === TC.village || R.ter[i] === TC.ruins) return null;
    if (R.ter[i] === TC.swamp) (tint = 0x1c1a10), (a += 0.12);
    else if (R.ter[i] === TC.ash || R.ter[i] === TC.rubble) tint = 0x161616;
  }
  const wx = typeof S !== 'undefined' && S.wx;
  if (wx === 'regen') a += 0.1;
  if (wx === 'frost' && !fire) (tint = 0x5a6670), (a += 0.08);
  return { tint, a };
}

/* Einen Abdruck setzen (Sprite aus dem Vorrat, älteste zuerst wiederverwendet) */
function trkStamp(tex, x, y, rot, w, h, gr) {
  if (!TRK.L) TRK.L = GFX.L.decals.addChildAt(new PIXI.Container(), 0);
  let p = TRK.P[TRK.i];
  if (!p) {
    const sp = new PIXI.Sprite(tex);
    sp.anchor.set(0.5);
    TRK.L.addChild(sp);
    p = TRK.P[TRK.i] = { sp, t: 0, a: 0 };
  }
  TRK.i = (TRK.i + 1) % TRK.max;
  const sp = p.sp;
  sp.texture = tex;
  sp.x = x;
  sp.y = y;
  sp.rotation = rot;
  sp.width = w;
  sp.height = h;
  sp.tint = gr.tint;
  sp.alpha = p.a = gr.a;
  sp.visible = true;
  p.t = 0;
}

/* Je Bild aus guTick: Weg des Modells sammeln, nach jeder Schrittlänge Abdruck(e) setzen */
function gfxTrack(m, dx, dy, step) {
  if (!m.tk || TRK.off || !gfxFxOn() || typeof S === 'undefined' || S.phase !== 'battle' || !GFX.L.decals) return;
  m.tq = (m.tq || 0) + step;
  const kind = m.tk === 'chariot' ? 'hoof' : m.tk,
    K = TRK_STEP[kind];
  if (m.tq < K.d * m.sz) return;
  m.tq = 0;
  const gr = trkGround(m.x, m.y, m.tf);
  if (!gr) return;
  if (K.a) gr.a *= K.a;
  const T = trkTex(),
    rot = Math.atan2(dy, dx) + Math.PI / 2,
    nx = -dy / step,
    ny = dx / step,
    s = m.sz;
  m.ts = -(m.ts || 1);
  const put = (k, off, fw) => {
    const P = TRK_STEP[k],
      tex = T[k],
      h = P.s * s,
      w = (h * tex.width) / tex.height;
    trkStamp(tex, m.x + nx * off + (dx / step) * fw, m.y + ny * off + (dy / step) * fw, rot, w, h, gr);
  };
  if (K.n === 2) {
    /* Hufe und Tatzen: zwei Abdrucke versetzt hintereinander */
    put(kind, K.o * s * m.ts, 0);
    put(kind, -K.o * s * m.ts, -K.s * s * 0.9);
  } else put(kind, K.o * s * m.ts, 0);
  if (m.tk === 'chariot') {
    gr.a *= TRK_STEP.wheel.a;
    put('wheel', 0, -s * 0.5);
  }
}

/* Verblassen: im letzten Drittel der Lebenszeit auf null */
function trkTick(tk) {
  const dt = Math.min(0.1, tk.deltaMS / 1000),
    L = TRK.life;
  for (const p of TRK.P) {
    if (!p.sp.visible) continue;
    p.t += dt;
    if (p.t >= L) p.sp.visible = false;
    else if (p.t > L * 0.66) p.sp.alpha = p.a * (1 - (p.t - L * 0.66) / (L * 0.34));
  }
}
function trkClear() {
  TRK.P.forEach(p => (p.sp.visible = false));
}

hookOn('gfxReady', () => GFX.app.ticker.add(trkTick));
/* neue Schlacht oder neues Feld: Spuren weg */
hookOn('paint', (cv, R, part) => part || trkClear());
