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
    gfWl(g, x => gfWeapon(x, w, r, P, fr, fc, side));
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
const RFIG = {},
  /* Kontur je eigener Figur, wo die Figur im Bild klein gemalt und auf dem Feld groß gezogen wird (o.ol, Bildpunkte) */
  RFOL = {};
const RF = (ids, fn, o) => ids.split(' ').forEach(t => ((RFIG[t] = fn), o && o.ol && (RFOL[t] = o.ol)));
const RFEL = { fire: '#f07a20', blood: '#9a1a1a', gold: '#e8c04a', bronze: '#c0803a', rune: '#6ad0ff', moon: '#cfd8ff', bone: '#ece4cc', ghost: '#e8f4ff', toxic: '#9ae04a' };

/* Die Zeichner der seltenen Einheiten stehen bei ihrem Volk: src/inhalt/voelker/<kürzel>/<kürzel>-figuren.js */
/* ---------- Geheime Abarten (19-rare-combo.js, Florens, 2.12., 23:47: „Auch die neuen seltenen Einheiten berücksichtigen“) ----------
   Abart mit Fähigkeit, Wert oder Zusatzplatz ('fa'/'we'/'sl'): Figur der gewöhnlichen Kombination (Stufen-Schmuck inklusive)
   und auf dem Rücken das Zeichen ihrer seltenen Einheit – violetter Rand wie beim Rahmen seltener Einheiten.
   Abart einer neuen Truppengattung ('ne'): behält den Körper, also die Figur der seltenen Einheit (gfPaint über gift),
   ebenfalls mit Zeichen (beim Reiter auf dem Rücken, sonst in der Mitte).
   RMARK: seltene Einheit → [Farbe, Zeichen]. Neue seltene Einheit: eine Zeile ergänzen, sonst ein Stern. */
const RMARK = volkTeilFlach('zeichen');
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
