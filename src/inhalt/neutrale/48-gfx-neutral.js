/* Autobattler · Figuren der neutralen Heere auf dem Feld (Florens, 3.12.2026, 19:05: „grafiken für die neutralen“ –
   Figuren besser, Anführerfigur je Heer). Draufsicht, Blick nach −y, r = halber Körper eines Mannes.
   · Tiere mit eigener Gestalt: Wolf (Rudel, grau), Höhlenbär (Buckel, Pranken), Säbelzahnkatze (gefleckt, lange Fänge),
     Troll (gebeugt, Keule, Moos), Hügelriese (Fellumhang, Baumstamm).
   · Reiter erkennbar: Raubritter mit schwarz-gold gevierter Schabracke und Wimpel-Lanze, Knappen mit Wimpel,
     Bandenreiter auf zottigem Klepper mit Kapuzenumhang.
   · Anführer: das Regiment des Anführers (u.lead, 42-neutral-bild.js) zeigt vorn eine eigene, größere Figur
     (gfFrames(t, side, 'L')): Umhang in der Farbe des Heeres, Standarte mit dem Wappen; Tiere als Leittier (größer, Narben).
   Eintrag je Einheit in RFIG (48-gfx-rare.js). Ohne DOM-Zugriff beim Laden. */
const NGF = {
  wolf: { col: '#6e6a62', back: '#4a4640', belly: '#a8a296' },
  bear: { col: '#5a4030', back: '#3e2c20', snout: '#8a6a50' },
  cat: { col: '#c89048', spot: '#6a4420', belly: '#e8d0a0' },
  /* Anführer: Größe, Umhangfarbe und Standarte je Heer */
  lead: { sc: 1.22, ...volkTeil('anfuehrerfarbe') }
};
const ngStep = fr => (fr === 1 ? 1 : fr === 2 ? -1 : 0);
/* Vierbeiner von oben: Beine, Schwanz, Leib, Kopf – Maße in r */
function ngBeast(g, r, fr, o) {
  const w = ngStep(fr),
    bl = o.bl * r,
    bw = o.bw * r,
    dk = o.back;
  /* Schwanz */
  g.strokeStyle = o.tailC || dk;
  g.lineCap = 'round';
  g.lineWidth = o.tw * r;
  g.beginPath();
  g.moveTo(0, bl * 0.8);
  g.quadraticCurveTo(-w * 0.4 * r, bl + o.tl * r * 0.6, w * 0.25 * r, bl + o.tl * r);
  g.stroke();
  if (o.tuft) gfEll(g, w * 0.25 * r, bl + o.tl * r, o.tw * 0.9 * r, o.tw * 1.2 * r, o.tuft, 0, 1);
  /* Beine */
  for (const [x, y, k] of [[-1, -0.55, 1], [1, -0.55, -1], [-1, 0.55, -1], [1, 0.55, 1]])
    gfEll(g, x * bw * 0.92, y * bl + k * w * 0.22 * r, o.lw * r, o.ll * r, dk, 0, 1);
  /* Leib, Rücken, Kopf */
  gfEll(g, 0, 0, bw, bl, o.col);
  gfEll(g, 0, -bl * 0.1, bw * 0.55, bl * 0.8, dk, 0, 0);
  if (o.hump) gfEll(g, 0, -bl * 0.55, bw * 0.85, bl * 0.35, dk, 0, 0);
  if (o.spots) for (const [x, y] of o.spots) gfEll(g, x * bw, y * bl, 0.1 * r, 0.08 * r, o.spot, 0, 0);
  const hy = -bl - o.hl * r * 0.55;
  gfEll(g, 0, hy, o.hw * r, o.hl * r, o.col);
  gfEll(g, 0, hy - o.hl * r * 0.75, o.sw * r, o.sl * r, o.snout || o.col, 0, 1);
  gfEll(g, 0, hy - o.hl * r * 0.75 - o.sl * r * 0.8, 0.07 * r, 0.06 * r, '#111', 0, 0);
  for (const k of [-1, 1]) {
    gfPoly(g, [[k * o.hw * 0.5 * r, hy + o.hl * 0.3 * r], [k * o.hw * (o.earX || 1.05) * r, hy + o.hl * (o.earY || 0.9) * r], [k * o.hw * 0.95 * r, hy + o.hl * 0.1 * r]], dk, 1);
    gfEll(g, k * o.hw * 0.45 * r, hy - o.hl * 0.25 * r, 0.06 * r, 0.06 * r, o.eye || '#d8b030', 0, 0);
  }
  if (o.fangs)
    for (const k of [-1, 1]) gfPoly(g, [[k * 0.08 * r, hy - o.hl * r * 1.05], [k * 0.15 * r, hy - o.hl * r * 1.05], [k * 0.1 * r, hy - o.hl * r * 1.05 - o.fangs * r]], '#f4ecd8', 1);
}
const NGB = {
  /* Wolf: schlank, grau, buschiger Schwanz, spitze Ohren */
  wolf: { bl: 0.72, bw: 0.34, col: NGF.wolf.col, back: NGF.wolf.back, tl: 0.7, tw: 0.2, tailC: NGF.wolf.back, lw: 0.1, ll: 0.2, hw: 0.24, hl: 0.26, sw: 0.12, sl: 0.18, earX: 0.95, earY: 1.25, snout: NGF.wolf.belly },
  /* Höhlenbär: massig, Buckel, kurze Schnauze, runde Ohren */
  bear: { bl: 1.0, bw: 0.72, col: NGF.bear.col, back: NGF.bear.back, tl: 0.15, tw: 0.15, lw: 0.2, ll: 0.3, hw: 0.4, hl: 0.36, sw: 0.2, sl: 0.18, earX: 1.15, earY: 0.6, hump: 1, snout: NGF.bear.snout },
  /* Säbelzahnkatze: geflecktes Fell, kurzer Schwanz, lange Fänge */
  cat: { bl: 0.86, bw: 0.44, col: NGF.cat.col, back: '#a8702e', tl: 0.45, tw: 0.13, lw: 0.13, ll: 0.24, hw: 0.32, hl: 0.3, sw: 0.18, sl: 0.13, earX: 1.0, earY: 0.85, fangs: 0.34, spot: NGF.cat.spot, snout: NGF.cat.belly, spots: [[-0.5, -0.3], [0.45, -0.15], [-0.3, 0.3], [0.5, 0.45], [0, 0.6], [-0.55, 0.65], [0.1, -0.55]] }
};
/* Rudel: drei Wölfe versetzt, Leittier vorn */
RF('nWR', (g, r, s, fr) => {
  for (const [x, y, k] of [[-0.75, 0.55, 0.78], [0.75, 0.45, 0.78], [0, -0.35, 0.9]]) {
    g.save();
    g.translate(x * r, y * r);
    g.scale(k, k);
    ngBeast(g, r, (fr + (x > 0 ? 1 : 0)) % 3 === 0 ? 0 : fr, NGB.wolf);
    g.restore();
  }
  return true;
});
RF('nHB', (g, r, s, fr) => {
  g.save();
  g.scale(0.95, 0.95);
  ngBeast(g, r, fr, NGB.bear);
  /* Pranken mit Krallen vorn */
  for (const k of [-1, 1]) for (const d of [-1, 0, 1]) gfStick(g, k * 0.7 * r + d * 0.06 * r, -0.72 * r, k * 0.7 * r + d * 0.08 * r, -0.86 * r, r * 0.04, '#e8dcc0');
  g.restore();
  return true;
});
RF('nSZ', (g, r, s, fr) => {
  ngBeast(g, r, fr, NGB.cat);
  return true;
});
/* Keule in der rechten Hand: Knauf oben, Holz mit Astknoten */
function ngClub(g, r, fr, len = 1.5) {
  const sw = fr === 4 || fr === 5 ? -0.5 : 0.35;
  g.save();
  g.translate(0.52 * r, -0.15 * r);
  g.rotate(sw);
  gfPoly(g, [[-0.07 * r, 0.3 * r], [0.07 * r, 0.3 * r], [0.17 * r, -len * r], [-0.17 * r, -len * r]], '#5a3e24');
  gfEll(g, 0, -len * r, 0.24 * r, 0.3 * r, '#6a4a2c', 0, 1.2);
  for (const [x, y] of [[-0.14, -0.6], [0.13, -0.95], [-0.1, -1.25]]) gfEll(g, x * r, y * r, 0.07 * r, 0.06 * r, '#3a2614', 0, 0.8);
  g.restore();
  gfEll(g, 0.52 * r, -0.15 * r, 0.16 * r, 0.16 * r, '#6a7a4a', 0, 1);
}
/* Troll: gebeugt, Moosbuckel, grün, große Keule (Kopf aus NGFX.nm in 19-neutral.js) */
RF('nTR', (g, r, s, fr) => {
  g.save();
  g.scale(1.28, 1.28);
  gfEll(g, 0, 0.32 * r, 0.7 * r, 0.48 * r, '#5a6a3e');
  for (const [x, y] of [[-0.32, 0.32], [0.28, 0.45], [0, 0.2], [-0.05, 0.6]]) gfEll(g, x * r, y * r, 0.15 * r, 0.1 * r, '#3e5a26', 0.4, 0);
  gfMan(g, r, { ...s, b: 'man', fc: 'nm', w: '', heavy: false, done: 0, noLook: 1 }, fr);
  ngClub(g, r, fr, 1.35);
  g.restore();
  return true;
});
/* Hügelriese: Fellumhang, Baumstamm als Keule */
RF('nRI', (g, r, s, fr) => {
  g.save();
  g.scale(1.34, 1.34);
  RKIT.cloak(g, r, '#6a5034', '#3a2a1a', 0.95, 0.78);
  gfMan(g, r, { ...s, b: 'man', fc: 'ba', w: '', heavy: false, done: 0, noLook: 1 }, fr);
  ngClub(g, r, fr, 1.6);
  g.restore();
  return true;
});
/* Raubritter: Rappe mit schwarz-gold gevierter Schabracke, Lanze mit Wimpel */
RF('nRR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#2a2420',
    onMount: (g, r) => {
      gfEll(g, 0, 0.25 * r, 0.7 * r, 1.05 * r, '#1e1a18', 0, 1.2);
      gfPoly(g, [[0, -0.75 * r], [0.66 * r, -0.2 * r], [0.66 * r, 0.25 * r], [0, 0.25 * r]], '#c9a23a', 0);
      gfPoly(g, [[0, 0.25 * r], [-0.66 * r, 0.25 * r], [-0.6 * r, 0.9 * r], [0, 1.25 * r]], '#c9a23a', 0);
    },
    man: { w: 'lance' },
    post: (g, r) => gfPoly(g, [[0.32 * r, -1.95 * r], [0.85 * r, -1.8 * r], [0.32 * r, -1.62 * r]], '#c9a23a', 1)
  })
);
/* Knappen: leichtes Pferd, Wimpel am Speer */
RF('nKN', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#7a5a3a',
    man: { w: 'spear', heavy: false },
    post: (g, r) => gfPoly(g, [[0.32 * r, -1.5 * r], [0.75 * r, -1.38 * r], [0.32 * r, -1.25 * r]], '#1e1a18', 1)
  })
);
/* Bandenreiter: zottiger Klepper, Kapuzenumhang */
RF('nBR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#7a6448',
    onMount: (g, r) => {
      for (let i = 0; i < 4; i++) gfEll(g, (i % 2 ? 0.1 : -0.1) * r, (-1.05 + i * 0.22) * r, 0.1 * r, 0.16 * r, '#3a2e22', 0, 0.6);
    },
    pre: (g, r) => RKIT.cloak(g, r, '#3c4a2c', '#8a2a22', 1.2, 0.72),
    man: { heavy: false }
  })
);

/* Messerstecher: tiefe Kapuze, kurzer Umhang, in jeder Hand ein Dolch (Florens, 10.12.: bisher Bild der Wegelagerer, claude/figuren-eigen.md) */
RF('nMS', (g, r, s, fr) => {
  RKIT.cloak(g, r, '#2e2a26', '#6a2a22', 0.75, 0.62);
  return RKIT.man(g, r, s, fr, { w: '', heavy: false }, P => {
    const st = fr === 4 || fr === 5 ? -0.25 : 0;
    for (const k of [-1, 1]) {
      const y = (k > 0 ? st : -st * 0.5) * r;
      gfStick(g, k * 0.55 * r, -0.3 * r + y, k * 0.6 * r, -0.85 * r + y, r * 0.07, '#d8dce2');
      gfStick(g, k * 0.45 * r, -0.35 * r + y, k * 0.65 * r, -0.35 * r + y, r * 0.05, '#5a4028');
      gfEll(g, k * 0.55 * r, -0.3 * r + y, 0.14 * r, 0.14 * r, P.sk, 0, 1);
    }
    gfEll(g, 0, -0.02 * r, 0.4 * r, 0.4 * r, '#3a342e', 0, 1.2);
    gfEll(g, 0, -0.22 * r, 0.2 * r, 0.1 * r, '#141210', 0, 0);
  });
});

/* ── Anführerfigur (gfFrames(t, side, 'L')) ── */
/* Umhang hinter dem Rumpf (gfLookBack) */
function gfLeadBack(g, r, s) {
  /* Troll und Riese: kein Umhang – er läge als dunkle Fläche hinter dem ganzen Körper; die Standarte bleibt */
  if (s.b === 'giant' || (U[s.u] && bodyOf(s.u) === 'giant')) return;
  const c = NGF.lead[s.fc] || '#3a3030',
    W = NBILD.wap[s.fc] || { s: '#ddd' };
  RKIT.cloak(g, r, c, W.s, 1.2, 0.78);
}
/* Standarte mit dem Zeichen des Heeres über der Schulter (gfLookHead) */
function gfLeadHead(g, r, s) {
  const W = NBILD.wap[s.fc] || { f: '#333', s: '#ddd' };
  RKIT.banner(g, r, -0.55, 0.3, W.f, W.s, (x, y) => gfEll(g, x, y, 0.2 * r, 0.2 * r, W.s, 0, 0.8), 1.9);
}
/* Leittier und Riesen: Narben über dem Rücken (nach dem Malen, ohne Mannsfigur) */
function gfLeadLate(g, r, s) {
  g.strokeStyle = '#e8d8c0';
  g.lineWidth = r * 0.06;
  g.lineCap = 'round';
  for (const d of [-0.12, 0, 0.12]) {
    g.beginPath();
    g.moveTo(-0.25 * r + d * r, -0.2 * r);
    g.lineTo(0.15 * r + d * r, 0.25 * r);
    g.stroke();
  }
}
