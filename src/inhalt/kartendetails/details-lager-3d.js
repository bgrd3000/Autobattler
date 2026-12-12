/* Autobattler · Armeelager in Faux-3D (Florens, 12.12.: „Die Lager auch!“ – „Die Kleinigkeiten müssten dann auch
   faux-3d sein“). Die Lager der Völker sind Draufsichten (40 × 40, campObjSVG in 41-board-figuren.js) aus Hilfen wie
   zelt, yurt, striped, poly, fass, pfahl, fahne … Mit stehender Grafik ersetzt dieses Modul diese Hilfen für einen
   Aufruf durch Aufzeichner: Was ein Volk mit ihnen baut, steht als Pixelbild auf der Bühne (regSteh('lager')); was es
   frei als SVG zeichnet (Wege, Mauern, Teiche, Felle …), bleibt als Bodenbild unter den Figuren liegen.
   Dazu: Palisade und Banner je Lagerstufe (42-lager-waechst.js), Kleinzeug um das Lager (41-camp.js meldet es in
   LAGER3.klein), kleine Dinge werden niedergetrampelt, Zelte fallen um, wenn das Lager fällt.
   Neue Hilfe eines Volkes: Maler in LAGER3_MALER (Größen in Lager-Einheiten, s = Schritte je Einheit). */
const LAGER3 = {
  spanne: 2.3 /* Breite des Lagers = Halbmesser der Lager-Einheit · 2,3 (wie das Feldzeichen, 41-board-ebenen.js) */,
  r0: 5 /* Halbmesser, falls noch keine Schlacht läuft */,
  klein: [[], []] /* Kleinzeug aus paintCamps (41-camp.js): { art, x, y } in Schritten */,
  boden: [null, null] /* Bodenbild je Seite: { key, sp } */,
  fall: [false, false],
  takt: 0,
  tiefe: 0.55
};
/* Hilfen, die stehend gemalt werden (die übrigen bleiben im Bodenbild) */
const LAGER3_HILFEN = ['fire', 'yurt', 'ridge', 'striped', 'poly', 'pagoda', 'fass', 'kiste', 'pfahl', 'zelt', 'kessel', 'staender', 'fahne', 'stein', 'rauch'];

/* ---------- Maler ---------- */
/* Rundbau (Jurte, Pavillon): Wand als Zylinder, Dach als Kegel; Farben je Winkel a (0 = rechts, π/2 = vorn).
   Die Grundfläche ist in der Tiefe gestaucht (LAGER3.tiefe), sonst wirkt der Kegel von oben wie eine Scheibe. */
function lager3Rund(key, R, wand, kegel, fWand, fDach, spitze) {
  const P = STEH.px,
    Rp = R * P,
    Wp = Math.round(wand * P * H3.kv),
    Kp = Math.round(kegel * P * H3.kv),
    b = Math.ceil(2 * Rp) + 6,
    T = LAGER3.tiefe,
    h = Math.ceil(2 * Rp * T + Wp + Kp) + 8,
    cx = b / 2,
    cy = h - 3 - Rp * T;
  return stehBild(key, b, h, cx, cy + Rp * T, F => {
    const pts = [];
    const st = 0.45 / Math.max(4, Rp);
    for (let a = 0; a < 6.283; a += st) {
      const ca = Math.cos(a),
        sa = Math.sin(a);
      for (let hh = 0; hh < Wp; hh += 0.6) pts.push([sa * Rp, cx + ca * Rp, cy + sa * Rp * T - hh, fWand(a, hh / Wp)]);
      for (let r = 0; r <= Rp + 0.8; r += 0.6) pts.push([sa * r + 0.01, cx + ca * r, cy + sa * r * T - Wp - (1 - r / Rp) * Kp, fDach(a, r / Rp)]);
    }
    pts.sort((p, q) => p[0] - q[0]);
    for (const [, x, y, c] of pts) if (c) F.set(x, y, c);
    if (spitze) spitze(F, cx, cy - Wp - Kp);
    F.rand([38, 28, 22], 230);
  });
}
/* Licht je Winkel: links hinten hell, rechts vorn dunkel (0 … 1) */
const lager3Licht = a => 0.5 - 0.5 * Math.cos(a + 0.75);
const lager3Ton = (L, t) => L[Math.max(0, Math.min(L.length - 1, Math.round(t)))];

/* Firstzelt: w quer, d tief (Schritte); quer = Giebel nach vorn */
function lager3First(w, d, c, sh, quer) {
  const P = STEH.px,
    W = Math.round(w * P),
    D = Math.round(d * P),
    Hh = Math.round(Math.min(quer ? w : d, 1.6) * 0.75 * P),
    b = W + 6,
    h = D + Hh + 6,
    ox = 3,
    fy = h - 3,
    Lc = stehLeiter(c),
    Ls = stehLeiter(sh);
  return stehBild('l3first|' + [W, D, c, sh, quer ? 1 : 0].join('|'), b, h, ox + W / 2, fy, F => {
    if (!quer) {
      /* First quer: vordere Dachfläche bis zum First, dahinter ein Streifen der hinteren */
      const yR = fy - Math.round(D / 2) - Hh,
        yB = fy - D;
      if (yB < yR) h3Fuellen(F, [[ox, yR], [ox + W, yR], [ox + W, yB], [ox, yB]], (x, y) => lager3Ton(Ls, 3 + stehRaster(x, y)));
      h3Fuellen(F, [[ox, fy], [ox + W, fy], [ox + W, yR], [ox, yR]], (x, y) => lager3Ton(Lc, 4 - ((y - yR) / (fy - yR)) * 1.2 + stehRaster(x, y) * 0.6));
      for (let x = ox; x <= ox + W; x++) F.set(x, yR, Lc[6]);
      /* Eingang: dunkler Spalt in der Mitte */
      for (let y = fy - Math.round(Hh * 0.6); y <= fy; y++) F.set(ox + Math.round(W / 2), y, [40, 30, 24]);
    } else {
      /* Giebel vorn: Dachflächen laufen nach hinten, vorn das Giebeldreieck mit Eingang */
      const mx = ox + W / 2,
        hg = Hh;
      h3Fuellen(F, [[ox, fy], [mx, fy - hg], [mx, fy - hg - D], [ox, fy - D]], (x, y) => lager3Ton(Lc, 4.5 + stehRaster(x, y) * 0.6));
      h3Fuellen(F, [[mx, fy - hg], [ox + W, fy], [ox + W, fy - D], [mx, fy - hg - D]], (x, y) => lager3Ton(Ls, 3 + stehRaster(x, y) * 0.6));
      h3Fuellen(F, [[ox, fy], [mx, fy - hg + 1], [ox + W, fy]], (x, y) => lager3Ton(Lc, 3 + stehRaster(x, y) * 0.5));
      h3Fuellen(F, [[mx - W * 0.16, fy], [mx, fy - hg * 0.62], [mx + W * 0.16, fy]], () => [42, 32, 26]);
    }
    /* Spannseile zu den Heringen */
    for (const [x0, x1] of [[ox, ox - 2], [ox + W, ox + W + 2]]) for (let t = 0; t <= 1; t += 0.2) F.set(x0 + (x1 - x0) * t, fy - 4 + 4 * t, [70, 56, 40]);
    F.rand([38, 28, 22], 230);
  });
}
/* Block (Mauerwerk): w breit, d tief, Höhe ≈ 0,8 · w (Schritte) */
function lager3Block(w, d, c) {
  const P = STEH.px,
    W = Math.round(w * P),
    D = Math.round(d * P * 0.5),
    H = Math.round(Math.min(w, 3) * 0.8 * P * H3.kv),
    L = stehLeiter(c);
  return stehBild('l3block|' + [W, D, c].join('|'), W + 2, D + H + 3, W / 2 + 1, D + H + 1, F => {
    bau3Kiste(F, 1, D + H + 1, W, D, H, L, (x, y, oben) => (!oben && (y % 4 === 3 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0) ? -1 : 0));
    F.rand([30, 26, 22], 230);
  });
}
/* Pfahl (zugespitzt), Fahne, Waffenständer, Feuer (mit Kessel), Stein */
function lager3Pfahl(r, c) {
  const P = STEH.px,
    w = Math.max(2, Math.round(r * P * 2)),
    hh = Math.round(P * 1.1),
    L = stehLeiter(c);
  return stehBild('l3pfahl|' + w + '|' + c, w + 2, hh + 3, w / 2 + 1, hh + 1, F => {
    for (let y = 0; y < hh; y++) {
      const spitz = y < w ? Math.ceil(((w - y) / 2) * 0.9) : 0;
      for (let x = spitz; x < w - spitz; x++) F.set(x + 1, y + 1, L[x === 0 ? 5 : x === w - 1 ? 2 : 4]);
    }
    F.rand([38, 28, 22], 200);
  });
}
function lager3Fahne(c, gross) {
  const P = STEH.px,
    hh = Math.round(P * 2.2 * gross),
    fb = Math.round(P * 1.2 * gross),
    fh = Math.round(P * 0.7 * gross),
    L = stehLeiter(c);
  return stehBild('l3fahne|' + c + '|' + hh, fb + 4, hh + 3, 2, hh + 1, F => {
    for (let y = 0; y < hh; y++) F.set(1, y + 1, [59, 42, 24]);
    F.set(1, 0, [217, 166, 60]);
    for (let y = 0; y < fh; y++)
      for (let x = 0; x < fb; x++) {
        /* Wimpel mit Schwalbenschwanz, leicht wehend */
        if (x > fb - 4 && Math.abs(y - fh / 2) < (x - (fb - 4)) * 0.9) continue;
        const wy = Math.round(Math.sin(x * 0.5) * 0.8);
        F.set(x + 2, y + 2 + wy, L[y < 2 ? 5 : 4 - (x % 6 === 5 ? 1 : 0)]);
      }
    F.rand([30, 22, 16], 220);
  });
}
function lager3Staender(n, c) {
  const P = STEH.px,
    w = Math.round(n * 1.4 * 0.29 * P) + 2,
    hh = Math.round(P * 1.3),
    Lc = stehRGB(c);
  return stehBild('l3staender|' + n + '|' + c, w + 2, hh + 3, w / 2 + 1, hh + 1, F => {
    for (let y = hh - 1; y >= 0; y--) {
      F.set(1, y + 1, [90, 58, 26]);
      F.set(w, y + 1, [90, 58, 26]);
    }
    for (let x = 1; x <= w; x++) F.set(x, Math.round(hh * 0.45), [110, 72, 34]);
    for (let k = 0; k < n; k++) {
      const x = 2 + Math.round(((k + 0.5) * (w - 2)) / n);
      for (let y = 3; y < hh + 1; y++) F.set(x, y, [74, 52, 30]);
      F.set(x, 2, Lc);
      F.set(x, 1, stehTon(Lc, 1.2));
      F.set(x - 1, 3, stehTon(Lc, 0.8));
      F.set(x + 1, 3, stehTon(Lc, 0.8));
    }
  });
}
function lager3Feuer(kessel) {
  const P = STEH.px,
    r = Math.round(P * 0.55),
    b = 2 * r + 4,
    h = r + Math.round(P * (kessel ? 1.2 : 0.8)) + 4,
    fy = h - 2;
  return stehBild('l3feuer|' + (kessel || '') + '|' + P, b, h, b / 2, fy, F => {
    /* Steinkreis */
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * 6.283,
        x = b / 2 + Math.cos(a) * r,
        y = fy - r / 2 + Math.sin(a) * r * 0.5;
      F.set(x, y, k % 2 ? [138, 134, 128] : [168, 164, 156]);
      F.set(x + 1, y, [110, 106, 100]);
    }
    /* Flammen */
    for (let x = -2; x <= 2; x++) {
      const hh = 4 + (2 - Math.abs(x)) * 2;
      for (let y = 0; y < hh; y++) F.set(b / 2 + x, fy - r / 2 - y, y > hh - 2 ? [255, 214, 106] : y > hh / 2 ? [240, 138, 42] : [200, 70, 30]);
    }
    if (kessel) {
      const L = stehLeiter('#2a2a2a'),
        k = stehRGB(kessel);
      for (let y = 0; y < 5; y++) for (let x = -4; x <= 4; x++) if (Math.abs(x) < 5 - (y > 3 ? 1 : 0)) F.set(b / 2 + x, fy - r / 2 - 4 - y, L[x < 0 ? 4 : 2]);
      for (let x = -3; x <= 3; x++) F.set(b / 2 + x, fy - r / 2 - 9, k);
      for (let y = 0; y < 12; y++) {
        F.set(b / 2 - 6, fy - r / 2 - y, [74, 52, 30]);
        F.set(b / 2 + 6, fy - r / 2 - y, [74, 52, 30]);
      }
      for (let x = -6; x <= 6; x++) F.set(b / 2 + x, fy - r / 2 - 12, [74, 52, 30]);
    }
    F.rand([30, 22, 16], 200);
  });
}
function lager3Stein(r, c) {
  const P = STEH.px,
    R = Math.max(3, Math.round(r * P)),
    L = stehLeiter(c);
  return stehBild('l3stein|' + R + '|' + c, 2 * R + 2, Math.round(R * 1.4) + 3, R + 1, Math.round(R * 1.4) + 1, F => {
    for (let y = 0; y < R * 1.4; y++)
      for (let x = 0; x < 2 * R; x++) {
        const dx = (x + 0.5 - R) / R,
          dy = (y + 0.5 - R * 0.9) / (R * 0.9);
        if (dx * dx + dy * dy > 1 || (y > R * 1.3 && Math.abs(dx) > 0.7)) continue;
        F.set(x + 1, y + 1, lager3Ton(L, 4 - dx * 1.5 - dy * 1.2 + stehRaster(x, y)));
      }
    F.rand([30, 26, 22], 220);
  });
}

/* Maler je Hilfe: (Argumente wie die Draufsicht-Hilfe, s) → [{ u, v, bild, k?, platt?, zelt? }] (u, v in Lager-Einheiten = Fuß) */
const LAGER3_MALER = {
  zelt: ([x, y, w, h, c, sh, d = 0], s) => {
    const quer = Math.abs(Math.sin((d * Math.PI) / 180)) > 0.7,
      [bw, bd] = quer ? [h, w] : [w, h];
    return [{ u: x, v: y + bd / 2, bild: lager3First(bw * s, bd * s, c, sh, true), zelt: 1 }];
  },
  /* Firstzelte immer mit dem Giebel nach vorn: so liest man sie als Zelt (quer wirkte die Dachfläche wie eine Wand) */
  ridge: ([x, y, w, h, c, sh], s) => [{ u: x, v: y + h / 2, bild: lager3First(w * s, h * s, c, sh, true), zelt: 1 }],
  yurt: ([x, y, r, c, sh], s) => {
    const Lw = stehLeiter(c),
      Ld = stehLeiter(sh);
    const key = 'l3yurt|' + (r * s).toFixed(2) + '|' + c + '|' + sh;
    return [
      {
        u: x,
        v: y + r * LAGER3.tiefe,
        zelt: 1,
        bild: lager3Rund(key, r * s, r * s * 0.55, r * s * 0.7, (a, t) => lager3Ton(Lw, 2.5 + lager3Licht(a) * 2.5 + (Math.round(a * 8) % 3 === 0 ? -1 : 0)), (a, q) =>
          q < 0.18 ? [40, 30, 22] : lager3Ton(Ld, 2.5 + lager3Licht(a) * 3 + (q > 0.95 ? -1 : 0))
        )
      }
    ];
  },
  striped: ([x, y, r, a1, a2, n = 12], s) => {
    const A = stehLeiter(a1),
      B = stehLeiter(a2),
      seg = a => ((Math.floor((a / 6.2832) * n) % 2) + 2) % 2,
      key = 'l3streif|' + (r * s).toFixed(2) + '|' + a1 + '|' + a2 + '|' + n;
    return [
      {
        u: x,
        v: y + r * LAGER3.tiefe,
        zelt: 1,
        bild: lager3Rund(key, r * s, r * s * 0.6, r * s * 1, (a, t) => lager3Ton(seg(a) ? A : B, 2.5 + lager3Licht(a) * 2.5), (a, q) =>
          lager3Ton(seg(a) ? A : B, 3 + lager3Licht(a) * 2.6 + (q > 0.95 ? -1.5 : 0))
        , (F, cx, ty) => {
          for (let k = 0; k < 4; k++) F.set(cx, ty - k, [217, 166, 60]);
          for (let k = 0; k < 4; k++) F.set(cx + 1 + k, ty - 3 + (k > 2 ? 1 : 0), stehRGB(a1));
        })
      }
    ];
  },
  poly: ([x, y, r, n, c, sh, tr = '#000'], s) => {
    const A = stehLeiter(c),
      B = stehLeiter(sh),
      Tr = stehRGB(tr),
      seg = a => ((Math.floor((a / 6.2832) * n + 0.5) % 2) + 2) % 2,
      key = 'l3poly|' + (r * s).toFixed(2) + '|' + n + '|' + c + '|' + sh + '|' + tr;
    return [
      {
        u: x,
        v: y + r * LAGER3.tiefe,
        zelt: 1,
        bild: lager3Rund(key, r * s, r * s * 0.5, r * s * 1.1, (a, t) => (t > 0.85 ? Tr : lager3Ton(A, 2.6 + lager3Licht(a) * 2.4)), (a, q) =>
          q > 0.93 ? Tr : lager3Ton(seg(a) ? B : A, 3 + lager3Licht(a) * 2.6)
        , (F, cx, ty) => {
          for (let k = 0; k < 3; k++) F.set(cx, ty - k, Tr);
        })
      }
    ];
  },
  pagoda: ([x, y, w, c, g], s) => {
    const A = stehLeiter(c),
      key = 'l3pagode|' + (w * s).toFixed(2) + '|' + c + '|' + g;
    return [{ u: x, v: y + (w / 2) * LAGER3.tiefe, zelt: 1, bild: lager3Rund(key, (w / 2) * s, w * s * 0.35, w * s * 0.55, a => lager3Ton(A, 2 + lager3Licht(a) * 2.5), (a, q) => (q > 0.9 ? stehRGB(g) : lager3Ton(A, 3.2 + lager3Licht(a) * 2.4))) }];
  },
  fass: ([x, y, sc = 1], s) => [{ u: x, v: y + 1.2 * sc, bild: dorf3Fass(), k: (sc * 1.25 * s) / 0.3, platt: 1 }],
  /* kleine Kiste wie im Dorf; groß (ab 4 Einheiten) ein gemauerter Block in der Farbe c (Bergfried, Wagen) */
  kiste: ([x, y, w = 2.6, h = 2.2, c], s) =>
    w < 4 ? [{ u: x, v: y + h / 2, bild: dorf3Kiste(), k: (w * s) / 0.56, platt: 1 }] : [{ u: x, v: y + h / 2, bild: lager3Block(w * s, h * s, c || '#a07a48') }],
  pfahl: ([x, y, r = 0.8, c = '#6b4a2a'], s) => [{ u: x, v: y + r, bild: lager3Pfahl(r * s, c) }],
  fahne: ([x, y, c, sc = 1]) => [{ u: x, v: y, bild: lager3Fahne(c, Math.max(0.55, sc * 0.8)), zelt: 1 }],
  staender: ([x, y, n = 4, c = '#c8c8c8'], s) => [{ u: x, v: y + 0.4, bild: lager3Staender(n, c), platt: 1 }],
  fire: ([x, y]) => [{ u: x, v: y + 1.5, bild: lager3Feuer() }],
  kessel: ([x, y, c = '#6aa040']) => [{ u: x, v: y + 1.5, bild: lager3Feuer(c) }],
  stein: ([x, y, r = 1, c = '#8d8a80'], s) => [{ u: x, v: y + r * 0.6, bild: lager3Stein(r * s, c) }],
  /* Rauch steigt als Partikel (39-gfx-life-fx.js); im Bodenbild wäre er ein Fleck */
  rauch: () => []
};

/* ---------- Lager eines Volkes aufnehmen: stehende Teile + Bodenbild (SVG) ---------- */
function lager3Erfassen(fac, side) {
  const K = typeof CAMPK !== 'undefined' && CAMPK;
  if (!K) return { teile: [], svg: '' };
  const f = CAMPO[fac] ? fac : 'ba',
    /* wie campObjSVG (41-board-figuren.js): Lager der neuen Völker aus VOLK[fac].camp */
    body = !CAMPO[fac] && VOLK[fac] && VOLK[fac].camp ? () => VOLK[fac].camp(K) : CAMPO[f],
    teile = [],
    alt = {};
  for (const k of LAGER3_HILFEN) {
    alt[k] = K[k];
    K[k] = (...a) => {
      teile.push([k, a]);
      return '';
    };
  }
  let svg = '';
  try {
    svg = body();
  } finally {
    Object.assign(K, alt);
  }
  return { teile, svg };
}

/* Lage und Größe des Lagers einer Seite (Bildschirm-Schritte): aus der laufenden Schlacht, sonst aus campSpot */
function lager3Ort(side) {
  const fr = typeof S !== 'undefined' && S && S.frames && S.frames[S.fi],
    u = fr && fr.us && fr.us.find(q => q.side === side && U[q.t] && U[q.t].king);
  if (u) return { x: u.x, y: u.y, b: u.r * LAGER3.spanne };
  const m = typeof campMap === 'function' && campMap();
  if (!m || typeof campSpot !== 'function') return null;
  const p = campSpot(m, side),
    [x, y] = isLat(m) ? toDisp(p.x, p.y) : [p.x, p.y];
  return { x, y, b: LAGER3.r0 * LAGER3.spanne };
}

/* ---------- Quelle für die Bühne ---------- */
regSteh('lager', R => {
  const out = [];
  if (typeof S === 'undefined' || !S) return out;
  for (const side of [0, 1]) {
    /* das feindliche Lager erst in der Schlacht (beim Aufstellen zeigt das Feldzeichen es auch nicht) */
    if (side && S.phase !== 'battle') continue;
    const fac = side ? S.opp && S.opp.fac : S.fac,
      O = lager3Ort(side);
    if (!fac || !O) continue;
    const s = O.b / 40,
      /* Seite 1 ist um 180° gedreht (wie das Feldzeichen) */
      ort = (u, v) => (side ? [O.x - (u - 20) * s, O.y - (v - 20) * s] : [O.x + (u - 20) * s, O.y + (v - 20) * s]),
      { teile, svg } = lager3Erfassen(fac, side);
    /* Palisade und Banner je Lagerstufe (eigene Seite, nicht im Mehrspieler) */
    const st = !side && !S.mp && typeof lgStage === 'function' ? lgStage(S) : 0,
      ring = (n, r, gap) => {
        for (let k = 0; k < n; k++) {
          const t = -Math.PI / 2 + ((k + 0.5) * 2 * Math.PI) / n;
          if (Math.abs(Math.atan2(Math.sin(t + Math.PI / 2), Math.cos(t + Math.PI / 2))) < gap) continue;
          teile.push(['pfahl', [20 + Math.cos(t) * r, 20 + Math.sin(t) * r, 0.7, '#6b4a2a']]);
        }
      };
    if (st >= 2) ring(32, 18, 0.3);
    if (st >= 4) ring(28, 15.6, 0.34);
    const fl = typeof TS_FOLK !== 'undefined' ? (TS_FOLK[fac] || TS_FOLK.ba).flag : null;
    for (let i = 0; i < st; i++) {
      const a = Math.PI * (0.8 + i * 0.47);
      teile.push(['fahne', [20 + Math.cos(a) * 15, 20 + Math.sin(a) * 15 + 3, fl ? fl[0] : '#c0392b', 0.7]]);
    }
    /* Feldzeichen in Armeefarbe in der Mitte */
    teile.push(['fahne', [20, 15, armF(side).fl, 1.4]]);
    teile.forEach(([k, a], i) => {
      for (const t of (LAGER3_MALER[k] || (() => []))(a, s)) {
        const [x, y] = ort(t.u, t.v);
        out.push({
          id: 'L' + side + ':' + i + ':' + k,
          bild: t.bild,
          x,
          y,
          k: t.k || 1,
          /* Kleinzeug wird niedergetrampelt, Zelte fallen erst, wenn das Lager fällt */
          ...(t.platt || t.zelt ? { platt: stehPlattBild(t.bild), tritt: t.zelt ? -1 : 0.5 } : {}),
          lager: side
        });
      }
    });
    lager3Boden(side, svg, O);
  }
  /* Kleinzeug um die Lager (41-camp.js) */
  LAGER3.klein.forEach((L, side) =>
    L.forEach((d, i) => {
      const bild = d.art === 'pfahl' ? lager3Pfahl(0.2, '#6a4a2a') : d.art === 'holz' ? dorf3Holz() : d.art === 'heu' ? dorf3Heu() : d.art === 'kiste' ? dorf3Kiste() : dorf3Fass();
      out.push({ id: 'Lk' + side + ':' + i, bild, x: d.x, y: d.y, k: d.art === 'pfahl' ? 1 : 1.3, ...(d.art === 'pfahl' ? {} : { platt: stehPlattBild(bild), tritt: 0.5 }) });
    })
  );
  return out;
});

/* Bodenbild (freie SVG-Teile des Lagers) als Sprite unter allen stehenden Dingen */
function lager3Boden(side, svg, O) {
  if (typeof GFX === 'undefined' || !GFX.ok || !GFX.L.models) return;
  const alt = LAGER3.boden[side],
    key = svg + '|' + O.x + ',' + O.y + ',' + O.b;
  if (alt && alt.key === key) return;
  if (alt && alt.sp && !alt.sp.destroyed) alt.sp.destroy({ texture: true, textureSource: true });
  LAGER3.boden[side] = { key, sp: null };
  const N = Math.round(O.b * 16),
    img = new Image();
  img.onload = () => {
    if (LAGER3.boden[side].key !== key || !GFX.L.models) return;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    c.getContext('2d').drawImage(img, 0, 0, N, N);
    const sp = new PIXI.Sprite(PIXI.Texture.from(c)),
      L = GFX.L.models,
      par = L.parent,
      ruhig = STEH.ruhig;
    sp.anchor.set(0.5);
    sp.x = O.x;
    sp.y = O.y;
    sp.width = sp.height = O.b;
    if (side) sp.rotation = Math.PI;
    par.addChildAt(sp, par.getChildIndex(ruhig && ruhig.parent === par ? ruhig : L));
    LAGER3.boden[side].sp = sp;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${svg}</svg>`);
}
function lager3BodenWeg() {
  LAGER3.boden.forEach((b, i) => {
    if (b && b.sp && !b.sp.destroyed) b.sp.destroy({ texture: true, textureSource: true });
    LAGER3.boden[i] = null;
  });
}
/* Stehend: das Feldzeichen zeigt nur noch Lebensbalken und Auswahl, das Lager selbst steht auf der Bühne */
campObjSVG = huelle('campObjSVG', campObjSVG, function (weiter, fac, side) {
  return stehAn() ? '<svg viewBox="0 0 40 40" class="campo"></svg>' : weiter(fac, side);
});
/* Fällt ein Lager in der Schlacht, fallen seine Zelte und Fahnen um */
function lager3Pruefen() {
  if (typeof S === 'undefined' || !S || S.phase !== 'battle' || !S.frames) return;
  const fr = S.frames[S.fi];
  if (!fr || !fr.us) return;
  for (const side of [0, 1]) {
    if (LAGER3.fall[side]) continue;
    const u = fr.us.find(q => q.side === side && U[q.t] && U[q.t].king);
    if (u && u.hp > 0) continue;
    if (!S.frames[0].us.some(q => q.side === side && U[q.t] && U[q.t].king)) continue;
    LAGER3.fall[side] = true;
    for (const e of STEH.S.values()) if (e.o.lager === side && e.o.platt && !STEH.platt.has(e.o.id)) stehPlatt(e);
  }
}
hookOn('paint', (cv, R, part) => {
  LAGER3.R = R;
  LAGER3.phase = typeof S !== 'undefined' && S ? S.phase : '';
  if (!part) LAGER3.fall = [false, false];
  if (!stehAn()) lager3BodenWeg();
});
hookOn('gfxReady', () =>
  GFX.app.ticker.add(() => {
    const t = performance.now();
    if (t - LAGER3.takt < 400 || !STEH.S.size) return;
    LAGER3.takt = t;
    /* Schlacht beginnt ohne Neumalen: jetzt das feindliche Lager aufstellen */
    if (S && S.phase !== LAGER3.phase && LAGER3.R) {
      LAGER3.phase = S.phase;
      if (stehAn()) stehSync(LAGER3.R);
    }
    lager3Pruefen();
  })
);
