/* Autobattler · Eigene Figuren der seltenen Einheiten und der Greif (Florens, 2.12., 23:08: „Greifen sahen komisch aus.
   Außerdem sollten seltene Einheiten besondere Modelle haben“ – Multiple-Choice: alle seltenen Einheiten eigene Figuren).

   Aufbau
     RKIT      – Malbaukasten für Wesen von oben: Schwinge, Löwenleib, Adlerkopf, Reiter, Prachtschmuck.
     RFIG[t] – eine Malfunktion je seltener Einheit (g, r, s, fr) → true, wenn gemalt. Gerufen von gfPaint
               (48-gfx-figures) vor allen anderen Figuren; gfFrames malt seltene Einheiten je Einheit einzeln.
     RMOUNT  – Reittiere, die auch gewöhnliche Einheiten nutzen (Greif).
   Neue seltene Einheit: eine Zeile in RFIG ergänzen. Fehlt sie, malt gfPaint die Grundform.
   Draufsicht, Blick nach oben (−y), r = halber Körper eines Mannes. Ohne DOM-Zugriff beim Laden. */

/* ---------- Malbaukasten ---------- */
const RKIT = {
  /* Flügelschlag je Bild: 1/2 = Schlag, sonst ausgebreitet */
  up: fr => (fr === 1 ? 0.74 : fr === 2 ? 1.12 : 1),
  still: fr => (fr === 1 || fr === 2 ? 0 : fr),
  /* gefiederte Schwinge (k = −1 links, 1 rechts) an der Schulter (x0, y0); span in r; Federn hell an den Spitzen */
  wing(g, r, k, x0, y0, span, col, tip, opt = {}) {
    const W = span * r,
      X = x0 * r,
      Y = y0 * r,
      n = opt.n || 5;
    /* Schwungfedern: Fächer nach außen und hinten, überlappend, Spitzen etwas heller */
    for (let q = n - 1; q >= 0; q--) {
      const f = q / (n - 1),
        ex = k * (X + W * (0.55 + f * 0.45)),
        ey = Y + (0.55 - f * 0.65) * r,
        mx = k * (X + W * (0.3 + f * 0.3)),
        my = Y - 0.05 * r;
      gfPoly(g, [[mx - k * 0.3 * r, my - 0.3 * r], [ex - k * 0.05 * r, ey - 0.32 * r], [ex + k * 0.12 * r, ey + 0.05 * r], [ex - k * 0.1 * r, ey + 0.3 * r], [mx - k * 0.2 * r, my + 0.45 * r]],
        q % 2 ? gfMix(col, 0.86) : col, 1);
      gfPoly(g, [[ex - k * 0.35 * r, ey - 0.25 * r], [ex - k * 0.05 * r, ey - 0.32 * r], [ex + k * 0.12 * r, ey + 0.05 * r], [ex - k * 0.1 * r, ey + 0.3 * r], [ex - k * 0.35 * r, ey + 0.2 * r]], tip, 0.6);
    }
    /* Armschwinge mit Deckfedern */
    gfPoly(g, [[k * X, Y - 0.3 * r], [k * (X + W * 0.45), Y - 0.5 * r], [k * (X + W * 0.62), Y - 0.25 * r], [k * (X + W * 0.5), Y + 0.25 * r], [k * X, Y + 0.4 * r]], gfMix(col, 1.08));
    for (const f of [0.18, 0.34, 0.5]) gfEll(g, k * (X + W * f), Y - 0.05 * r, 0.14 * r, 0.22 * r, gfMix(col, 0.95), k * 0.5, 0.8);
  },
  /* Ledrige Schwinge (Wyvern, Fledermaus): Finger, Haut dazwischen */
  bat(g, r, k, x0, y0, span, col, bone) {
    const W = span * r,
      P = [[k * x0 * r, y0 * r - 0.2 * r], [k * (x0 * r + W * 0.55), y0 * r - 0.75 * r], [k * (x0 * r + W), y0 * r - 0.35 * r],
        [k * (x0 * r + W * 0.85), y0 * r + 0.25 * r], [k * (x0 * r + W * 0.62), y0 * r + 0.05 * r], [k * (x0 * r + W * 0.5), y0 * r + 0.55 * r],
        [k * (x0 * r + W * 0.3), y0 * r + 0.3 * r], [k * x0 * r, y0 * r + 0.6 * r]];
    gfPoly(g, P, col);
    for (const i of [2, 3, 5]) gfStick(g, P[1][0], P[1][1], P[i][0], P[i][1], r * 0.06, bone);
    gfStick(g, P[0][0], P[0][1], P[1][0], P[1][1], r * 0.1, bone);
  },
  /* Löwenleib mit Pranken (vorn Adlerkrallen bei talon), Schwanz mit Quaste */
  lion(g, r, fr, col, opt = {}) {
    const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
      bw = (opt.bw || 0.7) * r,
      bl = (opt.bl || 1.25) * r,
      dk = gfMix(col, 0.62);
    /* Schwanz mit Quaste */
    g.strokeStyle = dk;
    g.lineWidth = r * 0.12;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, bl * 0.85);
    g.quadraticCurveTo(walk * 0.5 * r + 0.35 * r, bl + 0.35 * r, 0.15 * r, bl + 0.75 * r);
    g.stroke();
    gfEll(g, 0.15 * r, bl + 0.82 * r, 0.16 * r, 0.2 * r, gfMix(col, 0.45), 0, 1);
    /* Hinterbeine: kräftige Keulen mit Pfoten */
    for (const k of [-1, 1]) {
      gfEll(g, k * bw * 0.9, bl * 0.55 - k * walk * 0.12 * r, 0.26 * r, 0.42 * r, gfMix(col, 0.82), 0, 1.2);
      gfEll(g, k * bw * 1.02, bl * 0.9 - k * walk * 0.18 * r, 0.17 * r, 0.15 * r, dk, 0, 1);
    }
    /* Vorderbeine: Krallen (Greif) oder Pfoten */
    for (const k of [-1, 1]) {
      const fy = -bl * 0.62 + k * walk * 0.2 * r;
      gfEll(g, k * bw * 0.82, fy, 0.18 * r, 0.36 * r, gfMix(col, 0.85), 0, 1.2);
      if (opt.talon) {
        gfEll(g, k * bw * 0.86, fy - 0.36 * r, 0.15 * r, 0.12 * r, '#d8a83a', 0, 1);
        for (const d of [-1, 0, 1]) gfStick(g, k * bw * 0.86 + d * 0.08 * r, fy - 0.42 * r, k * bw * 0.86 + d * 0.13 * r, fy - 0.6 * r, r * 0.05, '#1e1814');
      } else gfEll(g, k * bw * 0.86, fy - 0.36 * r, 0.16 * r, 0.14 * r, dk, 0, 1);
    }
    /* Leib: Brust breiter als die Hüfte */
    gfEll(g, 0, 0.12 * r, bw, bl, col);
    gfEll(g, 0, -bl * 0.42, bw * 1.04, bl * 0.48, gfMix(col, 1.06), 0, 0);
    /* Rückenlinie */
    gfStick(g, 0, -bl * 0.3, 0, bl * 0.75, r * 0.1, gfMix(col, 0.86));
  },
  /* Adlerkopf mit Federkragen und Hakenschnabel; y = Kopfmitte */
  eagleHead(g, r, y, col, ruff, beak = '#e0b030', sc = 1) {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.05 + (i / 8) * 0.9);
      gfEll(g, Math.cos(a) * 0.36 * r * sc, y + 0.2 * r * sc + Math.sin(a) * 0.16 * r * sc, 0.15 * r * sc, 0.24 * r * sc, ruff, -Math.cos(a) * 0.6, 1);
    }
    gfEll(g, 0, y, 0.3 * r * sc, 0.36 * r * sc, col);
    gfPoly(g, [[-0.15 * r * sc, y - 0.26 * r * sc], [0.15 * r * sc, y - 0.26 * r * sc], [0.06 * r * sc, y - 0.62 * r * sc], [0, y - 0.68 * r * sc]], beak, 1.2);
    gfStick(g, -0.12 * r * sc, y - 0.28 * r * sc, 0.12 * r * sc, y - 0.28 * r * sc, r * 0.04 * sc, gfMix(beak, 0.6));
    for (const k of [-1, 1]) {
      gfEll(g, k * 0.17 * r * sc, y - 0.08 * r * sc, 0.07 * r * sc, 0.06 * r * sc, '#f4d040', 0, 0);
      gfEll(g, k * 0.18 * r * sc, y - 0.08 * r * sc, 0.035 * r * sc, 0.035 * r * sc, '#111', 0, 0);
    }
  },
  /* Reiter auf dem Rücken: y in r, sc Größe; Waffe und Rüstung aus s, Änderungen in o */
  rider(g, r, s, fr, y, sc, o = {}) {
    g.save();
    g.translate(0, y * r);
    g.scale(sc, sc);
    gfMan(g, r, { ...s, ...o }, RKIT.still(fr));
    g.restore();
  },
  /* Sattel- bzw. Geschirrdecke in Seitenfarbe */
  saddle(g, r, s, y, w, h) {
    const S = GF_SIDE[s.side];
    gfEll(g, 0, y * r, w * r, h * r, S.cl);
    gfStick(g, -w * 0.9 * r, y * r, w * 0.9 * r, y * r, r * 0.07, S.tr);
  },
  /* Mann mit eigener Ausstattung: s überschreibt Waffe/Rüstung (o), post malt Zusätze in Rumpfmaß (k = Volksgröße) */
  man(g, r, s, fr, o = {}, post) {
    gfMan(g, r, { ...s, noLook: 1, ...o }, fr);
    if (!post) return true;
    const k = ((GF_FOLK[o.fc || s.fc] || GF_FOLK['']).sc || 1) * (o.sc || 1);
    g.save();
    g.scale(k, k);
    post(GF_FAC[o.fc || s.fc] || GF_FAC[''], GF_SIDE[s.side]);
    g.restore();
    return true;
  },
  /* Umhang hinter dem Rumpf (vor gfMan malen) */
  cloak(g, r, col, trim, len = 1, wd = 0.72) {
    gfPoly(g, [[-wd * r, 0], [wd * r, 0], [wd * 0.85 * r, 0.95 * len * r], [0, 1.12 * len * r], [-wd * 0.85 * r, 0.95 * len * r]], col);
    if (!trim) return;
    g.strokeStyle = trim;
    g.lineWidth = r * 0.09;
    g.beginPath();
    g.moveTo(-wd * 0.85 * r, 0.9 * len * r);
    g.lineTo(0, 1.07 * len * r);
    g.lineTo(wd * 0.85 * r, 0.9 * len * r);
    g.stroke();
  },
  /* Helmbusch/Feder: vom Kopf nach hinten (dir 1) oder zur Seite */
  plume(g, r, col, len = 0.8, wd = 0.26, x = 0, ang = 0) {
    g.save();
    g.translate(x * r, -0.15 * r);
    g.rotate(ang);
    gfEll(g, 0, len * 0.5 * r, wd * r, len * 0.55 * r, col, 0, 1.2);
    gfStick(g, 0, 0.05 * r, 0, len * r, r * 0.05, gfMix(col, 0.7));
    g.restore();
  },
  /* Fahne an der Stange auf dem Rücken oder in der Hand */
  banner(g, r, x, y, col, trim, emb, h = 2.1) {
    gfStick(g, x * r, (y + 0.4) * r, x * r, (y - h) * r, r * 0.1, '#5a4028');
    gfPoly(g, [[x * r, (y - h + 0.05) * r], [(x + 0.95) * r, (y - h + 0.05) * r], [(x + 0.85) * r, (y - h + 0.5) * r], [(x + 0.95) * r, (y - h + 0.95) * r], [x * r, (y - h + 0.95) * r]], col);
    gfStick(g, x * r, (y - h + 0.1) * r, (x + 0.9) * r, (y - h + 0.1) * r, r * 0.07, trim);
    if (emb) emb((x + 0.45) * r, (y - h + 0.5) * r);
  },
  /* Waffe in der linken Hand (gespiegelt) */
  left(g, r, w, P, fr, fc, side, rot = -0.5) {
    g.save();
    g.translate(-0.55 * r, -0.3 * r);
    g.scale(-1, 1);
    g.rotate(-rot);
    gfWeapon(g, w, r, P, fr, fc, side);
    g.restore();
    gfEll(g, -0.55 * r, -0.3 * r, 0.15 * r, 0.15 * r, P.sk, 0, 1.2);
  },
  /* Brustpanzer in einer Farbe (Gold, Bronze, Schwarz) */
  plate(g, r, col, wd = 0.62, dp = 0.36) {
    gfEll(g, 0, 0.04 * r, wd * r, dp * r, col, 0, 1.2);
    gfStick(g, 0, -0.2 * r, 0, 0.3 * r, r * 0.06, gfMix(col, 0.7));
  },
  /* Krone auf dem Kopf */
  crown(g, r, y = -0.05, sc = 1, col = '#e8c04a') {
    const R = 0.3 * r * sc;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.55;
      gfPoly(g, [[Math.cos(a - 0.2) * R, y * r + Math.sin(a - 0.2) * R], [Math.cos(a) * R * 1.55, y * r + Math.sin(a) * R * 1.55], [Math.cos(a + 0.2) * R, y * r + Math.sin(a + 0.2) * R]], col, 1);
    }
    g.strokeStyle = col;
    g.lineWidth = r * 0.1 * sc;
    g.beginPath();
    g.arc(0, y * r, R, 0, Math.PI * 2);
    g.stroke();
  },
  /* kleiner leuchtender Stein (ohne Halo, damit die Kontur sauber bleibt) */
  gem(g, r, x, y, col, rad = 0.14) {
    gfEll(g, x * r, y * r, rad * r, rad * r, col, 0, 1);
    gfEll(g, (x - rad * 0.35) * r, (y - rad * 0.35) * r, rad * 0.35 * r, rad * 0.35 * r, '#fff', 0, 0);
  },
  /* Reittier (gfQuad-Art oder eigene Malfunktion) mit Reiter wie bei der Reiterei */
  mounted(g, r, s, fr, beast, o = {}) {
    g.save();
    g.scale(GF_RIDE.m * (o.m || 1), GF_RIDE.m * (o.m || 1));
    g.translate(0, (o.dy ?? GF_RIDE.dy) * r);
    if (typeof beast === 'function') beast(g, r, fr);
    else gfQuad(g, r, { ...s, ride: true, hc: o.hc }, fr, beast);
    if (o.onMount) o.onMount(g, r);
    g.translate(0, (o.ry ?? 0.28) * r);
    g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
    if (o.pre) o.pre(g, r);
    RKIT.man(g, r, s, RKIT.still(fr), { heavy: true, ...(o.man || {}) }, o.post && ((P, S) => o.post(g, r, P, S)));
    g.restore();
    return true;
  },
  /* Flieger-Leib (Vogel von oben): Rumpf, Schwanzfächer, Kopf; Schwingen vorher mit wing() */
  bird(g, r, col, tail, opt = {}) {
    const tl = opt.tl || 0.9;
    for (let i = -2; i <= 2; i++) gfEll(g, i * 0.14 * r, (0.85 + tl * 0.5) * r, 0.14 * r, tl * 0.5 * r, i % 2 ? gfMix(tail, 0.85) : tail, i * 0.18, 1);
    gfEll(g, 0, 0.1 * r, (opt.bw || 0.5) * r, (opt.bl || 0.95) * r, col);
  }
};

/* ---------- Greif: Löwenleib, Adlerkopf mit Federkragen, große Schwingen, Reiter obenauf ---------- */
const RGRIF = { m: 0.6, col: '#c08a48', fea: '#8a5a30', tip: '#5a3a20', head: '#f2ede2', ruff: '#d8cdb4', span: 2.5, rider: 0.62 };
function rkGriffin(g, r, s, fr, o = {}) {
  const C = { ...RGRIF, ...o },
    up = RKIT.up(fr);
  g.save();
  g.scale(C.m, C.m);
  g.translate(0, 0.2 * r);
  /* Schwingen hinter dem Leib, an den Schultern */
  for (const k of [-1, 1]) RKIT.wing(g, r, k, 0.45, -0.6, C.span * up, C.fea, C.tip);
  RKIT.lion(g, r, fr, C.col, { talon: 1, bw: 0.72, bl: 1.3 });
  /* Hals mit Federn, Kopf */
  gfEll(g, 0, -1.45 * r, 0.42 * r, 0.42 * r, C.ruff);
  RKIT.eagleHead(g, r, -1.85 * r, C.head, C.ruff);
  RKIT.saddle(g, r, s, -0.25, 0.58, 0.4);
  if (s.w || o.rider) RKIT.rider(g, r, s, fr, 0.05, C.rider, { heavy: true, ...(o.man || {}) });
  g.restore();
  return true;
}
const RMOUNT = { griffin: rkGriffin };

/* ---------- Figuren der seltenen Einheiten ---------- */
const RFIG = {};
const RF = (ids, fn) => ids.split(' ').forEach(t => (RFIG[t] = fn));
const RFEL = { fire: '#f07a20', blood: '#9a1a1a', gold: '#e8c04a', bronze: '#c0803a', rune: '#6ad0ff', moon: '#cfd8ff', bone: '#ece4cc', ghost: '#e8f4ff', toxic: '#9ae04a' };

/* ── Barbaren ── */
/* Blutschwur-Berserker: zwei Äxte, nackter Oberkörper mit Blutstreifen, Schädel am Gürtel */
RF('bBZ', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'axe', heavy: false }, (P) => {
    RKIT.left(g, r, 'axe', P, fr, s.fc, s.side, -0.6);
    for (const x of [-0.3, 0, 0.3]) gfStick(g, x * r, -0.15 * r, (x + 0.08) * r, 0.3 * r, r * 0.09, RFEL.blood);
    gfEll(g, 0.45 * r, 0.42 * r, 0.16 * r, 0.18 * r, RFEL.bone, 0, 1);
  })
);
/* Hornreiter des Khans: Steppenpferd mit Schweifstandarte, großes Kriegshorn auf dem Rücken, Pelzmütze */
RF('bKC', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#8a6a40',
    man: { heavy: false },
    onMount: (g, r) => {
      for (const k of [-1, 0, 1]) gfStick(g, k * 0.12 * r, 0.9 * r, k * 0.25 * r, 1.9 * r, r * 0.08, '#2a2018');
    },
    post: (g, r) => {
      g.strokeStyle = '#111';
      g.lineWidth = r * 0.24;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(-0.1 * r, 0.45 * r, 0.55 * r, Math.PI * 0.1, Math.PI * 0.95);
      g.stroke();
      g.strokeStyle = RFEL.bone;
      g.lineWidth = r * 0.15;
      g.stroke();
      gfEll(g, 0, -0.02 * r, 0.42 * r, 0.42 * r, '#6a4a2a', 0, 1.2);
    }
  })
);
/* Eichenschildwall: riesiger runder Eichenschild mit Baum, schwer */
RF('bES', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'axe', heavy: true }, () => {
    gfEll(g, -0.45 * r, -0.55 * r, 0.78 * r, 0.7 * r, '#6a4628', 0, 1.6);
    g.strokeStyle = '#3e2814';
    g.lineWidth = r * 0.06;
    for (const k of [0.45, 0.62]) {
      g.beginPath();
      g.ellipse(-0.45 * r, -0.55 * r, k * r, k * 0.9 * r, 0, 0, 7);
      g.stroke();
    }
    gfStick(g, -0.45 * r, -0.2 * r, -0.45 * r, -0.75 * r, r * 0.1, '#2e5a24');
    gfEll(g, -0.45 * r, -0.85 * r, 0.26 * r, 0.2 * r, '#3e7a2c', 0, 1);
  })
);
/* Totemträger: Totempfahl mit Tierschädel, Federmantel */
RF('bTT', (g, r, s, fr) => {
  RKIT.cloak(g, r, '#6a4a2a', '#c8a060', 1.05);
  return RKIT.man(g, r, s, fr, { w: '', heavy: false }, () => {
    gfStick(g, 0.45 * r, 0.4 * r, 0.45 * r, -1.55 * r, r * 0.16, '#5a3a20');
    for (const [y, c] of [[-0.75, '#c04020'], [-1.05, '#e0b040'], [-1.35, '#2a6a8a']]) gfEll(g, 0.45 * r, y * r, 0.2 * r, 0.14 * r, c, 0, 1);
    gfEll(g, 0.45 * r, -1.65 * r, 0.24 * r, 0.2 * r, RFEL.bone, 0, 1.2);
    for (const k of [-1, 1]) gfStick(g, 0.45 * r, -1.7 * r, (0.45 + k * 0.32) * r, -1.95 * r, r * 0.07, RFEL.bone);
    for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) gfEll(g, x * r, 0.75 * r, 0.1 * r, 0.22 * r, x < 0 ? '#c8a060' : '#8a5a30', 0, 0.8);
  });
});
/* Adlerreiter: Riesenadler mit weißem Kopf, Barbar mit Wurfspeer */
function rkEagle(g, r, s, fr, C) {
  const up = RKIT.up(fr);
  g.save();
  g.scale(C.m || 0.7, C.m || 0.7);
  for (const k of [-1, 1]) RKIT.wing(g, r, k, 0.35, -0.35, (C.span || 2.6) * up, C.col, C.tip);
  RKIT.bird(g, r, C.col, C.tail || C.col, { bl: 0.95, bw: 0.55 });
  RKIT.eagleHead(g, r, -1.2 * r, C.head, C.ruff || C.head, C.beak || '#e0b030', 0.9);
  RKIT.saddle(g, r, s, 0.05, 0.5, 0.36);
  if (C.rider !== 0) RKIT.rider(g, r, s, fr, 0.15, C.rider || 0.6, { heavy: false, noLook: 1, ...(C.man || {}) });
  g.restore();
  return true;
}
RF('bAD', (g, r, s, fr) => rkEagle(g, r, s, fr, { col: '#5a3a22', tip: '#2a1c12', head: '#f4f0e6', tail: '#f4f0e6' }));
/* Jarlsreiter: schweres Ross, Flügelhelm, Fellumhang, Lanze */
RF('bJR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#3a2a20',
    onMount: (g, r) => gfEll(g, 0, 0.25 * r, 0.62 * r, 0.9 * r, '#7a5634', 0, 1),
    pre: (g, r) => RKIT.cloak(g, r, '#7a5634', '#c8b48a', 1),
    post: (g, r) => {
      for (const k of [-1, 1]) gfPoly(g, [[k * 0.28 * r, -0.1 * r], [k * 0.8 * r, -0.4 * r], [k * 0.7 * r, 0.05 * r], [k * 0.3 * r, 0.12 * r]], '#f0ece0', 1);
    }
  })
);

/* ── Dunkelelfen ── */
/* Nachtklingen: zwei Krummschwerter, Kapuze, Mondsichel */
RF('eNM', (g, r, s, fr) => {
  RKIT.cloak(g, r, '#1c1424', '#6a5a8a', 1.15, 0.62);
  return RKIT.man(g, r, s, fr, { w: 'sword', heavy: false }, (P) => {
    RKIT.left(g, r, 'sword', P, fr, s.fc, s.side, -0.55);
    g.strokeStyle = RFEL.moon;
    g.lineWidth = r * 0.1;
    g.beginPath();
    g.arc(0, 0.55 * r, 0.26 * r, Math.PI * 0.2, Math.PI * 1.3);
    g.stroke();
  });
});
/* Albtraum-Ross: schwarz, rote Augen, Flammenmähne */
function rkNightmare(g, r, fr) {
  gfQuad(g, r, { fc: 'de', side: 0, ride: true, hc: '#16121a' }, fr, 'horse');
  for (let i = 0; i < 5; i++) gfEll(g, (i % 2 ? 0.1 : -0.1) * r, (-1.1 + i * 0.25) * r, 0.12 * r, 0.2 * r, i % 2 ? '#c02060' : '#7a1aa0', 0, 0.8);
  for (const k of [-1, 1]) gfEll(g, k * 0.15 * r, -2.15 * r, 0.06 * r, 0.06 * r, '#ff3030', 0, 0);
}
RF('eHR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, rkNightmare, {
    man: { heavy: false },
    pre: (g, r) => RKIT.cloak(g, r, '#2a0e2a', '#c02060', 1.05, 0.6),
    post: (g, r) => RKIT.plume(g, r, '#c02060', 0.85, 0.16)
  })
);
/* Rabenschützinnen: Bogen, Rabenfedermantel, Rabe auf der Schulter */
RF('eAT', (g, r, s, fr) => {
  for (let i = -3; i <= 3; i++) gfEll(g, i * 0.2 * r, (0.55 + Math.abs(i) * -0.04) * r, 0.14 * r, 0.42 * r, i % 2 ? '#141018' : '#241c2c', i * 0.12, 1);
  return RKIT.man(g, r, s, fr, { w: 'bow', heavy: false }, () => {
    gfEll(g, 0.55 * r, -0.05 * r, 0.2 * r, 0.3 * r, '#141018', 0.3, 1.2);
    gfEll(g, 0.62 * r, -0.3 * r, 0.12 * r, 0.12 * r, '#141018', 0, 1);
    gfPoly(g, [[0.6 * r, -0.4 * r], [0.7 * r, -0.4 * r], [0.66 * r, -0.55 * r]], '#c8a040', 0.6);
  });
});
/* Schwarze Garde: schwarzer Plattenpanzer, hoher Turmschild mit Dornen, Speer */
RF('eSA', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'spear', heavy: true }, () => {
    RKIT.plate(g, r, '#1a161e');
    gfPoly(g, [[-1.0 * r, -1.05 * r], [-0.35 * r, -1.05 * r], [-0.3 * r, 0.05 * r], [-0.65 * r, 0.3 * r], [-1.0 * r, 0.05 * r]], '#221a28', 1.6);
    for (const y of [-0.85, -0.45, -0.05]) gfPoly(g, [[-1.0 * r, y * r], [-1.25 * r, (y + 0.08) * r], [-1.0 * r, (y + 0.16) * r]], '#b8903f', 1);
    RKIT.gem(g, r, -0.66, -0.5, '#c02060', 0.13);
    RKIT.plume(g, r, '#3a1840', 0.7, 0.18);
  })
);
/* Feuerkatapult: Wurfarm mit brennendem Korb */
RF('eKE', (g, r, s, fr) => {
  g.save();
  g.scale(0.8, 0.8);
  gfEngine(g, r, { ...s, b: 'cata' }, fr);
  const ay = fr === 5 ? -1.2 * r : 0.95 * r;
  gfEll(g, 0, ay, 0.36 * r, 0.36 * r, '#3a2a20', 0, 1.2);
  for (const [x, y, c] of [[0, -0.1, RFEL.fire], [-0.12, 0.05, '#ffd040'], [0.12, 0.08, '#ffd040']]) gfEll(g, x * r, ay + y * r, 0.16 * r, 0.2 * r, c, 0, 0);
  g.restore();
  return true;
});
/* Bronzestiere: Bronzeleib mit glühenden Nähten, Hörner, Feuer aus den Nüstern */
function rkBull(g, r, fr, col, glow) {
  const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    dk = gfMix(col, 0.6);
  for (const [x, y, k] of [[-1, -0.6, 1], [1, -0.6, -1], [-1, 0.65, -1], [1, 0.65, 1]]) gfEll(g, x * 0.62 * r, (y + k * walk * 0.18) * r, 0.2 * r, 0.3 * r, dk, 0, 1.2);
  gfStick(g, 0, 1.0 * r, walk * 0.15 * r, 1.55 * r, r * 0.1, dk);
  gfEll(g, 0, 0.05 * r, 0.86 * r, 1.0 * r, col);
  gfEll(g, 0, -0.55 * r, 0.9 * r, 0.55 * r, gfMix(col, 1.1), 0, 0);
  g.strokeStyle = glow;
  g.lineWidth = r * 0.08;
  for (const y of [-0.1, 0.55]) {
    g.beginPath();
    g.moveTo(-0.6 * r, y * r);
    g.quadraticCurveTo(0, (y + 0.15) * r, 0.6 * r, y * r);
    g.stroke();
  }
  /* Nackenbuckel, breiter Schädel mit Maul und Nasenring */
  gfEll(g, 0, -0.85 * r, 0.7 * r, 0.42 * r, gfMix(col, 0.9), 0, 0);
  gfPoly(g, [[-0.45 * r, -1.0 * r], [0.45 * r, -1.0 * r], [0.38 * r, -1.55 * r], [0.25 * r, -1.8 * r], [-0.25 * r, -1.8 * r], [-0.38 * r, -1.55 * r]], gfMix(col, 1.05));
  gfEll(g, 0, -1.78 * r, 0.3 * r, 0.16 * r, gfMix(col, 0.8), 0, 1);
  g.strokeStyle = RFEL.gold;
  g.lineWidth = r * 0.06;
  g.beginPath();
  g.arc(0, -1.86 * r, 0.12 * r, 0, 7);
  g.stroke();
  for (const k of [-1, 1]) {
    g.strokeStyle = '#111';
    g.lineWidth = r * 0.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(k * 0.35 * r, -1.15 * r);
    g.quadraticCurveTo(k * 1.0 * r, -1.15 * r, k * 0.85 * r, -1.75 * r);
    g.stroke();
    g.strokeStyle = RFEL.bone;
    g.lineWidth = r * 0.11;
    g.stroke();
    gfEll(g, k * 0.22 * r, -1.35 * r, 0.08 * r, 0.08 * r, glow, 0, 0);
  }
  if (fr === 4 || fr === 5) for (const k of [-1, 1]) gfEll(g, k * 0.15 * r, -1.95 * r, 0.12 * r, 0.24 * r, RFEL.fire, 0, 0);
}
RF('eBS', (g, r, s, fr) => {
  g.save();
  g.scale(0.95, 0.95);
  rkBull(g, r, fr, RFEL.bronze, '#ff8a20');
  g.restore();
  return true;
});

/* ── Zwerge ── */
/* Runenhellebarden: schwer, Hellebarde mit leuchtenden Runen, Runen auf der Brust */
RF('zKH', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'halb', heavy: true }, () => {
    for (const [x, y] of [[-0.25, 0.05], [0, 0.15], [0.25, 0.05]]) RKIT.gem(g, r, x, y, RFEL.rune, 0.1);
    RKIT.gem(g, r, 0.32, -1.6, RFEL.rune, 0.14);
  })
);
/* Salvenkarren: Wagen mit vielen Raketenrohren */
RF('zPW', (g, r, s, fr) => {
  const P = GF_FAC.zw,
    S = GF_SIDE[s.side];
  g.save();
  g.scale(0.85, 0.85);
  for (const k of [-1, 1]) gfPoly(g, [[k * 0.8 * r, -0.4 * r], [k * 1.05 * r, -0.4 * r], [k * 1.05 * r, 0.9 * r], [k * 0.8 * r, 0.9 * r]], '#2a221e');
  gfPoly(g, [[-0.8 * r, -0.7 * r], [0.8 * r, -0.7 * r], [0.75 * r, 1.1 * r], [-0.75 * r, 1.1 * r]], P.wood);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 0.45 * r,
        y = (-0.4 + i * 0.4) * r;
      gfEll(g, x, y, 0.17 * r, 0.17 * r, '#6a6a70', 0, 1);
      gfEll(g, x, y, 0.08 * r, 0.08 * r, fr === 5 && (i + j) % 2 ? RFEL.fire : '#111', 0, 0);
    }
  gfPoly(g, [[-0.6 * r, 0.75 * r], [0.6 * r, 0.75 * r], [0.6 * r, 1.05 * r], [-0.6 * r, 1.05 * r]], S.cl);
  g.restore();
  return true;
});
/* Ewige Wacht: Steinrüstung, großer viereckiger Schild mit Amboss */
RF('zTA', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'spear', heavy: true }, () => {
    RKIT.plate(g, r, '#8a8e94', 0.7, 0.4);
    gfPoly(g, [[-1.15 * r, -1.0 * r], [-0.2 * r, -1.0 * r], [-0.2 * r, 0.1 * r], [-1.15 * r, 0.1 * r]], '#6a6e74', 1.6);
    gfPoly(g, [[-0.95 * r, -0.6 * r], [-0.4 * r, -0.6 * r], [-0.5 * r, -0.4 * r], [-0.85 * r, -0.4 * r]], '#2a2a2e', 1);
    gfPoly(g, [[-0.8 * r, -0.4 * r], [-0.55 * r, -0.4 * r], [-0.5 * r, -0.2 * r], [-0.85 * r, -0.2 * r]], '#2a2a2e', 1);
    gfStick(g, -1.1 * r, -0.95 * r, -0.25 * r, -0.95 * r, r * 0.08, RFEL.gold);
  })
);
/* Ahnenschwertgarde: Zweihänder, goldene Ahnenkrone am Helm */
RF('zAG', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'pike', heavy: true }, () => {
    RKIT.plate(g, r, '#b8893e', 0.66, 0.38);
    RKIT.crown(g, r, -0.05, 1.05);
  })
);
/* Greifenreiter: Greif (oben) mit Zwerg in Gold */
RF('zKC', (g, r, s, fr) => rkGriffin(g, r, { ...s, w: 'spear' }, fr, { man: { noLook: 1 } }));
/* Bolzenkarren: Skorpion auf Rädern mit Messingbeschlägen */
RF('zBK', (g, r, s, fr) => {
  g.save();
  g.scale(0.82, 0.82);
  for (const k of [-1, 1]) {
    gfEll(g, k * 0.95 * r, 0.3 * r, 0.22 * r, 0.5 * r, '#2a221e', 0, 1.2);
    gfEll(g, k * 0.95 * r, 0.3 * r, 0.1 * r, 0.1 * r, RFEL.gold, 0, 0);
  }
  gfPoly(g, [[-0.75 * r, -0.2 * r], [0.75 * r, -0.2 * r], [0.7 * r, 1.0 * r], [-0.7 * r, 1.0 * r]], GF_FAC.zw.wood);
  gfEngine(g, r, { ...s, b: 'balli' }, fr);
  gfStick(g, -0.7 * r, 0.1 * r, 0.7 * r, 0.1 * r, r * 0.1, RFEL.gold);
  g.restore();
  return true;
});

/* ── Ork-Ritter ── */
/* Gralsritter: Schimmel mit weißer Schabracke und Sonne, goldene Lanze, Sonnenhelmzier */
RF('oGR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#ece8e0',
    onMount: (g, r) => {
      gfEll(g, 0, 0.2 * r, 0.66 * r, 1.05 * r, '#f4f0e6', 0, 1.2);
      RKIT.gem(g, r, 0, 0.75, RFEL.gold, 0.22);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        gfStick(g, Math.cos(a) * 0.28 * r, 0.75 * r + Math.sin(a) * 0.28 * r, Math.cos(a) * 0.42 * r, 0.75 * r + Math.sin(a) * 0.42 * r, r * 0.06, RFEL.gold);
      }
    },
    man: { w: 'lance' },
    post: (g, r) => {
      RKIT.plate(g, r, '#e8e4dc', 0.6, 0.36);
      RKIT.crown(g, r, -0.05, 0.9, RFEL.gold);
    }
  })
);
/* Questritter: Zweihänder über der Schulter, grüner Pilgermantel, Rabenschwingen am Helm */
RF('oQR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#5a4a3a',
    man: { w: 'sword' },
    pre: (g, r) => RKIT.cloak(g, r, '#2e5a2a', '#c8b060', 1.05),
    post: (g, r) => {
      gfStick(g, -0.55 * r, 0.5 * r, 0.55 * r, -1.0 * r, r * 0.16, '#d8dce2');
      gfStick(g, -0.4 * r, 0.25 * r, -0.6 * r, 0.05 * r, r * 0.12, RFEL.gold);
      for (const k of [-1, 1]) gfPoly(g, [[k * 0.25 * r, -0.05 * r], [k * 0.75 * r, -0.35 * r], [k * 0.55 * r, 0.1 * r]], '#1a1a1e', 1);
    }
  })
);
/* Sturmkeiler: gepanzerter Keiler mit Stoßzähnen, Ork mit Turmschild */
RF('oSK', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'boar', {
    m: 1.05,
    onMount: (g, r) => gfBarding(g, r, s, { bw: 0.84, bl: 1.05 }, '#5a4434'),
    man: { w: 'spear' },
    post: (g, r) => {
      gfPoly(g, [[-1.05 * r, -0.85 * r], [-0.3 * r, -0.85 * r], [-0.3 * r, 0.15 * r], [-1.05 * r, 0.15 * r]], '#7a5a2a', 1.6);
      gfStick(g, -1.0 * r, -0.35 * r, -0.35 * r, -0.35 * r, r * 0.12, '#c04020');
    }
  })
);
/* Reliquienträger: vergoldeter Schrein auf dem Rücken mit Kerzen */
RF('oRT', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'hammer', heavy: false }, () => {
    gfPoly(g, [[-0.55 * r, 0.15 * r], [0.55 * r, 0.15 * r], [0.55 * r, 0.95 * r], [-0.55 * r, 0.95 * r]], RFEL.gold, 1.4);
    gfPoly(g, [[-0.4 * r, 0.3 * r], [0.4 * r, 0.3 * r], [0.4 * r, 0.8 * r], [-0.4 * r, 0.8 * r]], '#8a2a2a', 1);
    RKIT.gem(g, r, 0, 0.55, '#7ad0ff', 0.12);
    for (const x of [-0.42, 0.42]) {
      gfEll(g, x * r, 0.2 * r, 0.07 * r, 0.12 * r, '#f4ecd0', 0, 0.8);
      gfEll(g, x * r, 0.08 * r, 0.06 * r, 0.08 * r, '#ffd040', 0, 0);
    }
  })
);
/* Wyvern: grün, ledrige Schwingen, langer Hals mit Hörnern, Stachelschwanz */
function rkWyvern(g, r, s, fr) {
  const up = RKIT.up(fr),
    col = '#4a6a3a',
    belly = '#a8a060';
  g.save();
  g.scale(0.66, 0.66);
  for (const k of [-1, 1]) RKIT.bat(g, r, k, 0.4, -0.4, 2.7 * up, gfMix(col, 0.85), '#2a3a22');
  /* Schwanz mit Stachel */
  g.strokeStyle = col;
  g.lineWidth = r * 0.3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 0.8 * r);
  g.quadraticCurveTo(0.6 * r, 1.6 * r, -0.1 * r, 2.3 * r);
  g.stroke();
  gfPoly(g, [[-0.35 * r, 2.2 * r], [0.15 * r, 2.25 * r], [-0.15 * r, 2.7 * r]], '#d8d0b0', 1.2);
  gfEll(g, 0, 0.1 * r, 0.55 * r, 1.0 * r, col);
  gfEll(g, 0, 0.1 * r, 0.3 * r, 0.75 * r, belly, 0, 0);
  for (let i = 0; i < 4; i++) gfPoly(g, [[-0.1 * r, (-0.5 + i * 0.4) * r], [0.1 * r, (-0.5 + i * 0.4) * r], [0, (-0.75 + i * 0.4) * r]], '#2a3a22', 0.8);
  gfStick(g, 0, -0.7 * r, 0, -1.55 * r, r * 0.36, col);
  gfEll(g, 0, -1.75 * r, 0.3 * r, 0.42 * r, gfMix(col, 1.1));
  for (const k of [-1, 1]) {
    gfStick(g, k * 0.18 * r, -1.85 * r, k * 0.42 * r, -1.55 * r, r * 0.08, '#e8e0c8');
    gfEll(g, k * 0.13 * r, -1.9 * r, 0.06 * r, 0.06 * r, '#ffd030', 0, 0);
  }
  RKIT.saddle(g, r, s, -0.1, 0.45, 0.32);
  RKIT.rider(g, r, s, fr, -0.05, 0.62, { heavy: true, noLook: 1, w: 'lance' });
  g.restore();
  return true;
}
RF('oWR', rkWyvern);
/* Speerschleuder: Skorpion mit riesigem Speer und Kronenwimpel */
RF('oSS', (g, r, s, fr) => {
  g.save();
  g.scale(0.82, 0.82);
  gfEngine(g, r, { ...s, b: 'balli' }, fr);
  if (fr !== 5) {
    gfStick(g, 0, 0.9 * r, 0, -1.7 * r, r * 0.14, '#5a4028');
    gfPoly(g, [[0, -2.15 * r], [0.2 * r, -1.65 * r], [-0.2 * r, -1.65 * r]], '#c8ccd2', 1.2);
  }
  RKIT.banner(g, r, 0.9, 1.0, '#c04020', RFEL.gold, (x, y) => RKIT.gem(g, r, x / r, y / r, RFEL.gold, 0.12), 1.4);
  g.restore();
  return true;
});

/* ── Hochelfen ── */
/* Doppelsöldner: Zweihänder über der Schulter, riesige Puffärmel, breiter Federhut */
RF('hDS', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: '', heavy: false }, (P, S) => {
    for (const k of [-1, 1]) {
      gfEll(g, k * 0.72 * r, -0.05 * r, 0.32 * r, 0.3 * r, S.cl, 0, 1.2);
      for (const d of [-0.12, 0.12]) gfStick(g, (k * 0.72 + d) * r, -0.25 * r, (k * 0.72 + d) * r, 0.15 * r, r * 0.06, '#f2c64c');
    }
    gfStick(g, -0.7 * r, 0.75 * r, 0.75 * r, -1.45 * r, r * 0.17, '#d8dce2');
    gfStick(g, -0.25 * r, 0.12 * r, 0.05 * r, 0.35 * r, r * 0.12, RFEL.gold);
    gfEll(g, 0, -0.02 * r, 0.52 * r, 0.46 * r, '#3a2a2a', 0, 1.2);
    RKIT.plume(g, r, '#f2c64c', 0.75, 0.22, 0.3, -0.5);
    RKIT.plume(g, r, '#c03030', 0.6, 0.18, 0.1, -0.2);
  })
);
/* Kronschützen: Büchse, Patronengurt, Krone am Hut */
RF('hKX', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'gun', heavy: false }, () => {
    gfStick(g, -0.55 * r, -0.2 * r, 0.5 * r, 0.35 * r, r * 0.12, '#4a3a2a');
    for (let i = 0; i < 5; i++) gfEll(g, (-0.4 + i * 0.2) * r, (-0.12 + i * 0.1) * r, 0.05 * r, 0.07 * r, RFEL.gold, 0, 0);
    gfEll(g, 0, -0.02 * r, 0.48 * r, 0.42 * r, '#2a3a5a', 0, 1.2);
    RKIT.crown(g, r, -0.05, 0.8);
  })
);
/* Duellanten: Degen und Parierdolch, Halbmantel über einer Schulter */
RF('hDU', (g, r, s, fr) => {
  gfPoly(g, [[-0.75 * r, -0.1 * r], [0.1 * r, -0.1 * r], [0.0 * r, 0.85 * r], [-0.7 * r, 0.7 * r]], '#1e2a4a');
  return RKIT.man(g, r, s, fr, { w: 'sword', heavy: false }, (P) => {
    RKIT.left(g, r, 'dagger', P, fr, s.fc, s.side, -0.35);
    RKIT.plume(g, r, '#f4f0e6', 0.7, 0.18, -0.25, 0.4);
  });
});
/* Kronstandarte: große Fahne mit Krone, Fahnenträger in Gold */
RF('hKO', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: '', heavy: true }, (P, S) => {
    RKIT.plate(g, r, RFEL.gold, 0.58, 0.34);
    RKIT.banner(g, r, 0.35, 0.0, S.cl, RFEL.gold, (x, y) => {
      g.save();
      g.translate(x, y);
      RKIT.crown(g, r, 0, 0.75);
      g.restore();
    }, 1.95);
  })
);
/* Phönix: Flammenschwingen in Rot, Orange und Gold, lange Feuerschleppe, kleiner Kopf mit Kamm */
function rkPhoenix(g, r, s, fr) {
  const up = RKIT.up(fr);
  g.save();
  g.scale(0.62, 0.62);
  for (const k of [-1, 1]) {
    RKIT.wing(g, r, k, 0.35, -0.4, 2.6 * up, '#d84a1a', '#ffd040');
    gfEll(g, k * 1.0 * r, -0.55 * r, 0.5 * r, 0.22 * r, '#f08a20', k * 0.2, 0);
  }
  for (let i = -2; i <= 2; i++) {
    const L = 1.1 + (2 - Math.abs(i)) * 0.35;
    gfPoly(g, [[i * 0.12 * r, 0.6 * r], [(i * 0.35 - 0.12) * r, (0.6 + L) * r], [i * 0.38 * r, (0.85 + L) * r], [(i * 0.35 + 0.12) * r, (0.6 + L) * r]], i % 2 ? '#ffd040' : '#e85a1a', 1);
  }
  gfEll(g, 0, 0.05 * r, 0.45 * r, 0.9 * r, '#c83a1a');
  gfEll(g, 0, -1.05 * r, 0.26 * r, 0.3 * r, '#e85a1a');
  for (const k of [-1, 0, 1]) gfEll(g, k * 0.12 * r, -1.38 * r, 0.07 * r, 0.2 * r, '#ffd040', k * 0.3, 0);
  gfPoly(g, [[-0.08 * r, -1.3 * r], [0.08 * r, -1.3 * r], [0, -1.5 * r]], '#ffe080', 1);
  RKIT.saddle(g, r, s, 0.0, 0.42, 0.3);
  RKIT.rider(g, r, s, fr, 0.1, 0.62, { heavy: true, noLook: 1, w: 'spear' });
  g.restore();
  return true;
}
RF('hPX', rkPhoenix);
/* Bolzenorgel: Reihe aus fünf Bolzenrinnen auf Rädern */
RF('hBO', (g, r, s, fr) => {
  const P = GF_FAC.he,
    S = GF_SIDE[s.side];
  g.save();
  g.scale(0.82, 0.82);
  for (const k of [-1, 1]) gfEll(g, k * 1.05 * r, 0.4 * r, 0.2 * r, 0.48 * r, '#2a221e', 0, 1.2);
  gfPoly(g, [[-0.95 * r, -0.3 * r], [0.95 * r, -0.3 * r], [0.85 * r, 1.0 * r], [-0.85 * r, 1.0 * r]], P.wood);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.36 * r;
    gfStick(g, x, 0.6 * r, x, -1.0 * r + (fr === 5 && i % 2 ? -0.4 * r : 0), r * 0.14, '#8a8e96');
    gfPoly(g, [[x, -1.25 * r + (fr === 5 && i % 2 ? -0.4 * r : 0)], [x + 0.08 * r, -1.0 * r], [x - 0.08 * r, -1.0 * r]], '#d8dce2', 0.8);
  }
  gfStick(g, -0.9 * r, -0.1 * r, 0.9 * r, -0.1 * r, r * 0.12, RFEL.gold);
  gfPoly(g, [[-0.6 * r, 0.75 * r], [0.6 * r, 0.75 * r], [0.6 * r, 1.0 * r], [-0.6 * r, 1.0 * r]], S.cl);
  g.restore();
  return true;
});

/* ── Welkender Hain ── */
/* Pilzkönigin: großer gefleckter Pilzhut statt Kopf, Sporenstab */
RF('gPK', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'staff', heavy: false }, () => {
    gfEll(g, 0, -0.05 * r, 0.82 * r, 0.72 * r, '#a8322a', 0, 1.6);
    for (const [x, y, d] of [[-0.35, -0.3, 0.14], [0.3, -0.25, 0.12], [0, 0.25, 0.15], [-0.45, 0.2, 0.1], [0.45, 0.2, 0.1], [0.05, -0.45, 0.1]]) gfEll(g, x * r, y * r, d * r, d * r, '#f4ead4', 0, 0);
    RKIT.crown(g, r, -0.05, 0.55, '#c8d870');
  })
);
/* Krähenfürst: Riesenkrähe mit Krone und Federbart */
RF('gKF', (g, r, s, fr) => {
  const up = RKIT.up(fr);
  g.save();
  g.scale(0.68, 0.68);
  for (const k of [-1, 1]) RKIT.wing(g, r, k, 0.35, -0.35, 2.5 * up, '#1a1820', '#3a3644');
  RKIT.bird(g, r, '#22202a', '#16141c', { bl: 0.95, bw: 0.55 });
  gfEll(g, 0, -1.05 * r, 0.34 * r, 0.36 * r, '#22202a');
  gfPoly(g, [[-0.14 * r, -1.3 * r], [0.14 * r, -1.3 * r], [0, -1.8 * r]], '#3a3a3e', 1.2);
  for (const k of [-1, 1]) gfEll(g, k * 0.16 * r, -1.15 * r, 0.06 * r, 0.06 * r, '#e8e040', 0, 0);
  RKIT.crown(g, r, -0.95, 0.85);
  g.restore();
  return true;
});
/* Weißer Geisterhirsch: leuchtend weiß, riesiges Geweih, Sternenfleck */
function rkStag(g, r, fr, col, ant, sc = 1) {
  gfQuad(g, r, { fc: 'gr', side: 0, ride: false, hc: col }, fr, 'horse');
  const hy = -2.0 * r;
  g.strokeStyle = '#111';
  g.lineCap = 'round';
  for (const pass of [0, 1]) {
    g.strokeStyle = pass ? ant : '#111';
    g.lineWidth = r * (pass ? 0.1 : 0.18);
    for (const k of [-1, 1]) {
      g.beginPath();
      g.moveTo(k * 0.15 * r, hy);
      g.quadraticCurveTo(k * 0.8 * sc * r, hy - 0.1 * r, k * 1.05 * sc * r, hy - 0.75 * sc * r);
      for (const t of [0.35, 0.65]) {
        g.moveTo(k * (0.15 + t * 0.85) * sc * r, hy - t * 0.45 * sc * r);
        g.lineTo(k * (0.1 + t * 0.85) * sc * r, hy - (t * 0.45 + 0.4) * sc * r);
      }
      g.stroke();
    }
  }
}
RF('gWH', (g, r, s, fr) => {
  g.save();
  g.scale(0.74, 0.74);
  g.translate(0, 0.5 * r);
  rkStag(g, r, fr, '#f2f6fa', '#dfe8f0', 1.2);
  RKIT.gem(g, r, 0, -0.1, '#9ad8ff', 0.2);
  g.restore();
  return true;
});
/* Moorleichen-Ritter: Toter Ritter mit Rostrüstung auf einem Hirsch, Schild mit Ast */
RF('gMR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, (g, r, fr) => rkStag(g, r, fr, '#6a5a44', '#c8b896', 0.8), {
    m: 0.85,
    dy: 0.55,
    man: { w: 'spear' },
    post: (g, r) => {
      RKIT.plate(g, r, '#6a4a32', 0.62, 0.36);
      gfEll(g, -0.65 * r, -0.45 * r, 0.42 * r, 0.48 * r, '#4a3a2a', 0, 1.4);
      gfStick(g, -0.65 * r, -0.8 * r, -0.65 * r, -0.1 * r, r * 0.08, '#8aa060');
      gfEll(g, 0, -0.02 * r, 0.36 * r, 0.36 * r, '#d8d0b8', 0, 1);
      for (const k of [-1, 1]) gfEll(g, k * 0.13 * r, -0.08 * r, 0.07 * r, 0.07 * r, '#7ae04a', 0, 0);
    }
  })
);
/* Erntesichel-Schwestern: zwei Sicheln, tiefe Kapuze, Ährenkranz */
RF('gES', (g, r, s, fr) => {
  RKIT.cloak(g, r, '#4a3a2a', '#c8b060', 1.1, 0.6);
  return RKIT.man(g, r, s, fr, { w: '', heavy: false }, () => {
    for (const k of [-1, 1]) {
      g.strokeStyle = '#111';
      g.lineWidth = r * 0.18;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(k * 0.75 * r, -0.85 * r, 0.42 * r, k > 0 ? Math.PI * 0.9 : Math.PI * 1.6, k > 0 ? Math.PI * 1.4 : Math.PI * 2.1);
      g.stroke();
      g.strokeStyle = '#d8dce2';
      g.lineWidth = r * 0.1;
      g.stroke();
      gfStick(g, k * 0.5 * r, -0.3 * r, k * 0.38 * r, -0.65 * r, r * 0.1, '#5a4028');
    }
    gfEll(g, 0, -0.02 * r, 0.46 * r, 0.44 * r, '#2a2018', 0, 1.2);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.05 + i * 0.15);
      gfEll(g, Math.cos(a) * 0.42 * r, Math.sin(a) * 0.42 * r, 0.07 * r, 0.12 * r, '#e0c060', a, 0);
    }
  });
});
/* Dornenkarree: Piken mit Dornenranken, Borkenpanzer */
RF('gDK', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'pike', heavy: true }, () => {
    RKIT.plate(g, r, '#5a4030', 0.7, 0.4);
    for (const [x, y] of [[-0.4, -0.15], [0.35, -0.1], [-0.1, 0.25], [0.3, 0.3], [-0.45, 0.3]]) gfPoly(g, [[x * r, y * r], [(x + 0.08) * r, (y - 0.08) * r], [(x + 0.16) * r, y * r]], '#2a1a10', 0.6);
    for (let i = 0; i < 4; i++) gfPoly(g, [[0.32 * r, (-0.6 - i * 0.35) * r], [0.5 * r, (-0.7 - i * 0.35) * r], [0.35 * r, (-0.75 - i * 0.35) * r]], '#3a5a24', 0.6);
  })
);

/* ── Moorbrut ── */
/* Schilfschleicher: Schilftarnung, zwei Wurfspeere */
RF('rSL', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'jav', heavy: false }, () => {
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.9 + i * 0.15),
        R = 0.55;
      gfStick(g, Math.cos(a) * 0.25 * r, Math.sin(a) * 0.25 * r + 0.15 * r, Math.cos(a) * (R + 0.45) * r, Math.sin(a) * (R + 0.45) * r + 0.15 * r, r * 0.08, i % 2 ? '#8a9a4a' : '#6a7a34');
    }
    gfStick(g, -0.5 * r, 0.5 * r, -0.2 * r, -1.0 * r, r * 0.06, '#7a6040');
  })
);
/* Riesenmolch: flacher Leib, gespreizte Beine, Flecken, Ruderschwanz */
function rkNewt(g, r, fr) {
  const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    col = '#4a6a5a';
  g.strokeStyle = col;
  g.lineCap = 'round';
  g.lineWidth = r * 0.35;
  g.beginPath();
  g.moveTo(0, 0.9 * r);
  g.quadraticCurveTo(-walk * 0.5 * r, 1.6 * r, walk * 0.2 * r, 2.2 * r);
  g.stroke();
  for (const [x, y, k] of [[-1, -0.55, 1], [1, -0.55, -1], [-1, 0.55, -1], [1, 0.55, 1]]) {
    gfStick(g, x * 0.45 * r, y * r, x * 0.95 * r, (y + k * walk * 0.25 - 0.1) * r, r * 0.16, gfMix(col, 0.8));
    gfEll(g, x * 1.0 * r, (y + k * walk * 0.25 - 0.15) * r, 0.16 * r, 0.12 * r, gfMix(col, 0.7), 0, 1);
  }
  gfEll(g, 0, 0, 0.6 * r, 1.0 * r, col);
  for (const [x, y] of [[-0.3, -0.3], [0.25, 0.1], [-0.15, 0.5], [0.3, -0.55]]) gfEll(g, x * r, y * r, 0.1 * r, 0.1 * r, '#e0a030', 0, 0);
  gfEll(g, 0, -1.15 * r, 0.5 * r, 0.36 * r, gfMix(col, 1.08));
  for (const k of [-1, 1]) gfEll(g, k * 0.3 * r, -1.2 * r, 0.09 * r, 0.09 * r, '#e8e040', 0, 1);
}
RF('rAR', (g, r, s, fr) => RKIT.mounted(g, r, s, fr, rkNewt, { dy: 0.1, ry: 0.05, man: { w: 'spear' } }));
/* Moorschlange: gewundener Leib aus Ringen, Kopf mit Giftzähnen */
RF('rMS', (g, r, s, fr) => {
  const ph = fr === 1 ? 0.4 : fr === 2 ? -0.4 : 0,
    col = '#3a5a3a',
    N = 14;
  g.save();
  g.scale(0.85, 0.85);
  for (let i = N; i >= 0; i--) {
    const t = i / N,
      y = -1.6 * r + t * 3.6 * r,
      x = Math.sin(t * 6 + ph) * 0.75 * r * (0.4 + t * 0.6),
      w = (0.42 - t * 0.28) * r;
    gfEll(g, x, y, w, w * 1.1, i % 2 ? col : gfMix(col, 1.15), 0, i === N ? 1.2 : 0.8);
    if (i % 3 === 0) gfEll(g, x, y, w * 0.4, w * 0.4, '#c8b040', 0, 0);
  }
  gfEll(g, 0, -1.85 * r, 0.42 * r, 0.5 * r, gfMix(col, 1.1));
  for (const k of [-1, 1]) {
    gfEll(g, k * 0.2 * r, -2.0 * r, 0.08 * r, 0.06 * r, '#e8e040', 0, 0);
    gfStick(g, k * 0.1 * r, -2.3 * r, k * 0.12 * r, -2.45 * r, r * 0.05, RFEL.bone);
  }
  g.restore();
  return true;
});
/* Seuchenglocke: Karren mit großer Glocke unter einem Galgen, Schädel */
RF('rSG', (g, r, s, fr) => {
  const S = GF_SIDE[s.side],
    sw = fr === 5 ? 0.35 : fr === 3 ? -0.35 : 0;
  g.save();
  g.scale(0.85, 0.85);
  for (const k of [-1, 1]) gfEll(g, k * 0.95 * r, 0.4 * r, 0.2 * r, 0.5 * r, '#2a221e', 0, 1.2);
  gfPoly(g, [[-0.85 * r, -0.2 * r], [0.85 * r, -0.2 * r], [0.75 * r, 1.1 * r], [-0.75 * r, 1.1 * r]], '#4a3a28');
  for (const k of [-1, 1]) gfStick(g, k * 0.7 * r, 0.9 * r, k * 0.6 * r, -1.0 * r, r * 0.14, '#3a2a1a');
  gfStick(g, -0.75 * r, -0.95 * r, 0.75 * r, -0.95 * r, r * 0.14, '#3a2a1a');
  g.save();
  g.translate(0, -0.95 * r);
  g.rotate(sw);
  gfStick(g, 0, 0, 0, 0.3 * r, r * 0.06, '#222');
  gfPoly(g, [[-0.25 * r, 0.3 * r], [0.25 * r, 0.3 * r], [0.48 * r, 0.95 * r], [-0.48 * r, 0.95 * r]], '#8a7a3a', 1.4);
  gfEll(g, 0, 0.98 * r, 0.12 * r, 0.1 * r, '#3a3a2a', 0, 0);
  g.restore();
  gfEll(g, 0, 0.6 * r, 0.22 * r, 0.2 * r, RFEL.bone, 0, 1);
  for (const k of [-1, 1]) gfEll(g, k * 0.08 * r, 0.57 * r, 0.05 * r, 0.05 * r, '#7ae04a', 0, 0);
  gfPoly(g, [[-0.5 * r, 0.85 * r], [0.5 * r, 0.85 * r], [0.5 * r, 1.08 * r], [-0.5 * r, 1.08 * r]], S.cl);
  g.restore();
  return true;
});
/* Sumpflicht-Hexe: Stab mit leuchtender Laterne, zerlumpter Mantel */
RF('rSH', (g, r, s, fr) => {
  for (let i = -3; i <= 3; i++) gfPoly(g, [[i * 0.18 * r, 0], [(i * 0.18 + 0.12) * r, 0], [(i * 0.2 + 0.06) * r, (0.9 + (i % 2) * 0.15) * r]], i % 2 ? '#3a4a34' : '#2a3628', 1);
  return RKIT.man(g, r, s, fr, { w: '', heavy: false }, () => {
    gfStick(g, 0.45 * r, 0.4 * r, 0.6 * r, -1.35 * r, r * 0.12, '#4a3a28');
    gfStick(g, 0.6 * r, -1.35 * r, 0.95 * r, -1.5 * r, r * 0.08, '#4a3a28');
    gfEll(g, 0.95 * r, -1.3 * r, 0.22 * r, 0.26 * r, '#3a3a2a', 0, 1.2);
    gfEll(g, 0.95 * r, -1.3 * r, 0.14 * r, 0.17 * r, '#c8f060', 0, 0);
    gfEll(g, 0, -0.02 * r, 0.44 * r, 0.42 * r, '#2a3628', 0, 1.2);
  });
});
/* Kranich: weiß, schwarze Schwungfedern, langer Hals, roter Scheitel, Beine nach hinten */
function rkCrane(g, r, s, fr) {
  const up = RKIT.up(fr);
  g.save();
  g.scale(0.66, 0.66);
  for (const k of [-1, 1]) RKIT.wing(g, r, k, 0.3, -0.3, 2.7 * up, '#f2f2ee', '#1a1a1e');
  for (const k of [-1, 1]) gfStick(g, k * 0.12 * r, 0.6 * r, k * 0.18 * r, 2.3 * r, r * 0.08, '#3a3a3a');
  gfEll(g, 0, 0.1 * r, 0.42 * r, 0.85 * r, '#f2f2ee');
  gfStick(g, 0, -0.6 * r, 0, -1.75 * r, r * 0.16, '#f2f2ee');
  gfStick(g, 0, -0.9 * r, 0, -1.6 * r, r * 0.1, '#1a1a1e');
  gfEll(g, 0, -1.9 * r, 0.2 * r, 0.24 * r, '#f2f2ee');
  gfEll(g, 0, -1.95 * r, 0.1 * r, 0.1 * r, '#d02020', 0, 0);
  gfPoly(g, [[-0.06 * r, -2.08 * r], [0.06 * r, -2.08 * r], [0, -2.5 * r]], '#5a5a40', 1);
  RKIT.saddle(g, r, s, 0.0, 0.4, 0.3);
  RKIT.rider(g, r, s, fr, 0.1, 0.6, { heavy: false, noLook: 1, w: 'jav' });
  g.restore();
  return true;
}
RF('rKN', rkCrane);

/* ---------- Geheime Abarten (19-rare-combo.js, Florens, 2.12., 23:47: „Auch die neuen seltenen Einheiten berücksichtigen“) ----------
   Abart mit Fähigkeit, Wert oder Zusatzplatz ('fa'/'we'/'sl'): Figur der gewöhnlichen Kombination (Stufen-Schmuck inklusive)
   und auf dem Rücken das Zeichen ihrer seltenen Einheit – violetter Rand wie beim Rahmen seltener Einheiten.
   Abart einer neuen Truppengattung ('ne'): behält den Körper, also die Figur der seltenen Einheit (gfPaint über gift),
   ebenfalls mit Zeichen (beim Reiter auf dem Rücken, sonst in der Mitte).
   RMARK: seltene Einheit → [Farbe, Zeichen]. Neue seltene Einheit: eine Zeile ergänzen, sonst ein Stern. */
const RMARK = {
  bBZ: ['#c02020', 'skull'], bKC: ['#ece4cc', 'horn'], bES: ['#4a9a3a', 'leaf'], bTT: ['#e0a040', 'totem'], bAD: ['#f4f0e6', 'wing'], bJR: ['#f0ece0', 'wing'],
  eNM: ['#cfd8ff', 'moon'], eHR: ['#e03080', 'flame'], eAT: ['#8a80a0', 'feather'], eSA: ['#a040c0', 'shield'], eKE: ['#f07a20', 'flame'], eBS: ['#d08a3a', 'horn'],
  zKH: ['#6ad0ff', 'rune'], zPW: ['#f07a20', 'flame'], zTA: ['#b0b4ba', 'anvil'], zAG: ['#e8c04a', 'crown'], zKC: ['#e0b030', 'wing'], zBK: ['#e8c04a', 'gear'],
  oGR: ['#ffd040', 'sun'], oQR: ['#6ab04a', 'sword'], oSK: ['#ece4cc', 'horn'], oRT: ['#7ad0ff', 'gem'], oWR: ['#6a9a4a', 'wing'], oSS: ['#c04020', 'sword'],
  hDS: ['#e0e4ea', 'sword'], hKX: ['#e8c04a', 'crown'], hDU: ['#f4f0e6', 'star'], hKO: ['#e8c04a', 'banner'], hPX: ['#ff8a20', 'flame'], hBO: ['#e8c04a', 'gear'],
  gPK: ['#d04030', 'shroom'], gKF: ['#e8c04a', 'feather'], gWH: ['#e8f4ff', 'star'], gMR: ['#7ae04a', 'skull'], gES: ['#e0c060', 'sickle'], gDK: ['#6a9a3a', 'leaf'],
  rSL: ['#a8b860', 'reed'], rAR: ['#6ab0a0', 'wave'], rMS: ['#c8b040', 'snake'], rSG: ['#c8b040', 'bell'], rSH: ['#c8f060', 'gem'], rKN: ['#f2f2ee', 'wing']
};
const RMK = { hit: 0, rim: '#c9a0ff', y: 0.62, R: 0.34 };
/* Zeichen in einem Kreis vom Radius R um (0, 0) */
function rkGlyph(g, R, col, k) {
  const L = (pts, w = 0.22) => {
      g.strokeStyle = col;
      g.lineWidth = R * w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x * R, y * R) : g.moveTo(x * R, y * R)));
      g.stroke();
    },
    D = (x, y, rx, ry = rx, c = col) => gfEll(g, x * R, y * R, rx * R, ry * R, c, 0, 0),
    P = pts => gfPoly(g, pts.map(([x, y]) => [x * R, y * R]), col, 0);
  switch (k) {
    case 'skull': D(0, -0.12, 0.5, 0.45); P([[-0.3, 0.15], [0.3, 0.15], [0.22, 0.5], [-0.22, 0.5]]); D(-0.2, -0.1, 0.13, 0.13, '#111'); D(0.2, -0.1, 0.13, 0.13, '#111'); break;
    case 'horn': L([[-0.5, 0.4], [-0.1, 0.2], [0.3, -0.15], [0.45, -0.55]], 0.3); break;
    case 'leaf': P([[0, -0.65], [0.45, -0.1], [0.2, 0.45], [0, 0.6], [-0.2, 0.45], [-0.45, -0.1]]); L([[0, -0.4], [0, 0.6]], 0.1); break;
    case 'totem': for (const y of [-0.45, 0, 0.45]) D(0, y, 0.3, 0.2); break;
    case 'wing': P([[-0.6, 0.3], [-0.2, -0.5], [0.6, -0.6], [0.3, -0.1], [0.5, 0.1], [0.1, 0.25]]); break;
    case 'moon': D(0, 0, 0.55); D(0.22, -0.12, 0.45, 0.45, '#1a1420'); break;
    case 'flame': P([[0, -0.65], [0.4, 0], [0.3, 0.45], [0, 0.6], [-0.3, 0.45], [-0.4, 0]]); D(0, 0.2, 0.18, 0.25, '#ffe080'); break;
    case 'feather': P([[0.4, -0.6], [0.15, 0.2], [-0.35, 0.6], [-0.1, 0.05]]); L([[0.4, -0.6], [-0.4, 0.62]], 0.08); break;
    case 'shield': P([[-0.45, -0.5], [0.45, -0.5], [0.4, 0.1], [0, 0.6], [-0.4, 0.1]]); break;
    case 'rune': L([[-0.2, -0.55], [-0.2, 0.55]]); L([[-0.2, -0.3], [0.3, -0.55]]); L([[-0.2, 0.05], [0.3, -0.2]]); break;
    case 'anvil': P([[-0.6, -0.3], [0.55, -0.3], [0.3, 0], [0.2, 0.15], [0.35, 0.45], [-0.35, 0.45], [-0.2, 0.15], [-0.25, 0], [-0.6, -0.15]]); break;
    case 'crown': P([[-0.55, 0.35], [-0.55, -0.35], [-0.27, 0], [0, -0.5], [0.27, 0], [0.55, -0.35], [0.55, 0.35]]); break;
    case 'sun':
      D(0, 0, 0.3);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        L([[Math.cos(a) * 0.42, Math.sin(a) * 0.42], [Math.cos(a) * 0.65, Math.sin(a) * 0.65]], 0.14);
      }
      break;
    case 'sword': L([[0, -0.65], [0, 0.45]], 0.2); L([[-0.35, 0.25], [0.35, 0.25]], 0.18); L([[0, 0.45], [0, 0.65]], 0.25); break;
    case 'gem': P([[0, -0.6], [0.45, -0.1], [0, 0.6], [-0.45, -0.1]]); D(-0.1, -0.15, 0.1, 0.1, '#fff'); break;
    case 'star': P([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.27 : 0.65; return [Math.cos(a) * q, Math.sin(a) * q]; })); break;
    case 'banner': L([[-0.35, -0.6], [-0.35, 0.6]], 0.14); P([[-0.3, -0.55], [0.5, -0.55], [0.35, -0.25], [0.5, 0.05], [-0.3, 0.05]]); break;
    case 'gear': D(0, 0, 0.42); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; D(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.14); } D(0, 0, 0.16, 0.16, '#1a1420'); break;
    case 'shroom': P([[-0.6, 0], [-0.4, -0.45], [0, -0.6], [0.4, -0.45], [0.6, 0]]); L([[0, 0], [0, 0.55]], 0.3); D(-0.2, -0.25, 0.08, 0.08, '#f4ead4'); D(0.2, -0.3, 0.08, 0.08, '#f4ead4'); break;
    case 'sickle':
      g.strokeStyle = col;
      g.lineWidth = R * 0.18;
      g.beginPath();
      g.arc(0.05 * R, -0.05 * R, 0.45 * R, Math.PI * 1.0, Math.PI * 1.9);
      g.stroke();
      L([[-0.4, 0], [-0.25, 0.55]], 0.16);
      break;
    case 'reed': for (const x of [-0.3, 0, 0.3]) L([[x, 0.6], [x * 1.3, -0.4]], 0.12); D(0, -0.45, 0.1, 0.22); break;
    case 'wave': L([[-0.6, 0.1], [-0.3, -0.2], [0, 0.1], [0.3, -0.2], [0.6, 0.1]], 0.2); L([[-0.6, 0.45], [-0.3, 0.15], [0, 0.45], [0.3, 0.15], [0.6, 0.45]], 0.14); break;
    case 'snake': L([[-0.4, 0.55], [0.3, 0.3], [-0.3, -0.05], [0.3, -0.35], [0, -0.55]], 0.22); break;
    case 'bell': P([[-0.15, -0.5], [0.15, -0.5], [0.45, 0.35], [-0.45, 0.35]]); D(0, 0.45, 0.12); break;
    default: rkGlyph(g, R, col, 'star');
  }
}
/* Abzeichen der Gabe; in gfMan auf dem Rücken (y > 0), bei Wesen und Geschützen in der Mitte (rkMarkLate) */
function rkMark(g, r, s, y = RMK.y, sc = 1) {
  const [col, k] = RMARK[s.mark] || ['#f4f0e6', 'star'],
    R = RMK.R * r * sc;
  RMK.hit = 1;
  g.save();
  g.translate(0, y * r);
  gfEll(g, 0, 0, R * 1.18, R * 1.18, RMK.rim, 0, 1.6);
  gfEll(g, 0, 0, R, R, '#1a1420', 0, 0);
  rkGlyph(g, R * 0.85, col, k);
  g.restore();
}
/* geheime Abart: als ihre gewöhnliche Kombination malen, mit Zeichen (gfPaint) */
const rkSecret = s => {
  const V = U[s.u] || {},
    R = V.rsec && RARE[V.gift];
  if (!R) return s;
  /* neue Truppengattung: Körper der seltenen Einheit (RFIG über gift), Zeichen trotzdem, damit man die Abart erkennt */
  return R.k !== 'ne' && V.src && U[V.src[0]] ? { ...s, u: V.src[0], mark: V.gift } : { ...s, mark: V.gift };
};
