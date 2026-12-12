/* Autobattler · Kleine Fundstücke in Faux-3D (Florens, 12.12.: „Die Kleinigkeiten müssten dann auch faux-3d sein“).
   Vogelscheuche, Heuhaufen, Bienenkörbe, Grenzstein, Holzstapel, Hochsitz, Steinmännchen, Baumstumpf, Ameisenhaufen,
   Windgebeugter Baum, Schneemann, Schlitten, Kaktus, Tonkrüge, Verkohlter Karren, Zerbrochene Waffen, Hügelgrab mit
   Schwert stehen aufrecht auf der Bühne. Liegendes (Schild, Wagenrad, Feuerstelle, Seerosen, Boot, Steg …) bleibt flach.
   Je Fundstück: boden(g, x, y, r, P, C) malt statt des flachen Bildes nur Schatten/Boden (findDraw, 41-terrain-finds.js),
   teile(o) liefert [{ dx, dy, bild, platt? }] – dx/dy = Fuß in Schritten vor der Vergrößerung (FIND_K · STEH.gross).
   platt: wird niedergetrampelt, wenn eine Armee darüber zieht (41-stehend.js). Neues Fundstück: Eintrag in KLEIN3. */
const klein3Schatten = (g, x, y, rx, ry, P) => fdE(g, x + rx * 0.3, y + ry * 0.4, rx, ry, 0, SHD, P);
const klein3Ton = (L, t) => L[Math.max(0, Math.min(L.length - 1, Math.round(t)))];

/* ---------- Grundformen (Bildpunkte, P = STEH.px je Schritt) ---------- */
/* Walze: Halbmesser R, Höhe H (Schritte); Seite aus Leiter L, Deckel oben(dx, dy) */
function klein3Walze(key, R, H, L, oben) {
  const P = STEH.px,
    r = Math.max(2, R * P),
    ry = r * 0.6,
    hh = Math.round(H * P),
    b = Math.ceil(2 * r) + 2,
    h = Math.ceil(hh + 2 * ry) + 3,
    cx = b / 2,
    fy = h - 2;
  return stehBild(key, b, h, cx, fy, F => {
    for (let x = 0; x < b; x++) {
      const dx = (x + 0.5 - cx) / r;
      if (Math.abs(dx) >= 1) continue;
      const e = Math.sqrt(1 - dx * dx) * ry;
      for (let y = Math.round(fy - ry - hh); y <= fy - ry + e; y++) F.set(x, y, klein3Ton(L, 4 - dx * 1.6 + stehRaster(x, y) * 0.5));
      for (let y = Math.round(fy - ry - hh - e); y <= fy - ry - hh + e; y++) {
        const dy = (y - (fy - ry - hh)) / ry;
        F.set(x, y, oben(dx, dy));
      }
    }
    F.rand([34, 26, 20], 220);
  });
}
/* Kuppel (Hügel, Heuhaufen, Bienenkorb, Schneeball): Halbmesser R, Höhe H; farbe(dx, dy) mit dy −1 oben … 1 unten */
function klein3Kuppel(F, cx, fy, R, H, farbe) {
  const P = STEH.px,
    r = R * P,
    hh = H * P;
  for (let y = Math.floor(fy - hh); y <= fy; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = (x + 0.5 - cx) / r,
        dy = (y + 0.5 - fy) / hh;
      if (dx * dx + dy * dy > 1 || dy > 0) continue;
      F.set(x, y, farbe(dx, dy + 1, x, y));
    }
}
/* Linie aus Bildpunkten */
function klein3Linie(F, x0, y0, x1, y1, c, d = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5 + 1;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      y = y0 + ((y1 - y0) * i) / n;
    for (let k = 0; k < d; k++) F.set(x + k, y, c);
  }
}
const klein3Rahmen = (F, a = 220) => F.rand([34, 26, 20], a);

/* ---------- Maler ---------- */
const K3L = {
  holz: stehLeiter('#7a5a3a'),
  dunkelholz: stehLeiter('#4a3420'),
  stroh: stehLeiter('#c8a44a'),
  stein: stehLeiter('#948e80'),
  sand: stehLeiter('#b88458'),
  schnee: stehLeiter('#eef2f6', [0.62, 0.74, 0.84, 0.92, 1, 1.03, 1.06]),
  gruen: stehLeiter('#5a8040'),
  ton: stehLeiter('#a8643a'),
  huegel: stehLeiter('#6a7a44'),
  kohle: stehLeiter('#3a2e26')
};
function klein3Vogelscheuche(kraehe) {
  const P = STEH.px,
    b = Math.round(2.2 * P),
    h = Math.round(1.9 * P),
    cx = Math.round(b / 2),
    fy = h - 1;
  return stehBild('k3scheuche|' + (kraehe ? 1 : 0) + '|' + P, b, h, cx, fy, F => {
    const arm = fy - Math.round(1.25 * P);
    klein3Linie(F, cx, fy, cx, fy - Math.round(1.7 * P), K3L.holz[2], 2);
    klein3Linie(F, 2, arm, b - 3, arm, K3L.holz[3], 1);
    /* Hemd */
    for (let y = arm - 1; y < arm + Math.round(0.6 * P); y++) for (let x = cx - 4; x <= cx + 4; x++) F.set(x, y, stehTon([122, 90, 60], x < cx ? 1.1 : 0.9));
    /* Strohbüschel an Ärmeln und Saum */
    for (const sx of [2, b - 4]) for (let k = 0; k < 3; k++) F.set(sx + k, arm + 1 + (k % 2), K3L.stroh[5]);
    for (let x = cx - 4; x <= cx + 4; x += 2) F.set(x, arm + Math.round(0.6 * P), K3L.stroh[4]);
    /* Kopf (Sack) und Hut */
    klein3Kuppel(F, cx + 0.5, arm - 1, 0.22, 0.38, dx => K3L.stroh[dx < 0 ? 5 : 4]);
    for (let x = cx - 5; x <= cx + 5; x++) F.set(x, arm - Math.round(0.38 * P) - 1, [60, 44, 30]);
    for (let y = 0; y < 3; y++) for (let x = cx - 2; x <= cx + 2; x++) F.set(x, arm - Math.round(0.38 * P) - 2 - y, [74, 54, 36]);
    if (kraehe) for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, -1], [2, -1], [3, -1]]) F.set(b - 8 + dx, arm - 1 + dy, [26, 26, 30]);
    klein3Rahmen(F);
  });
}
function klein3Korb(n) {
  const P = STEH.px,
    w = Math.round((n * 0.8 + 0.3) * P),
    h = Math.round(0.95 * P),
    fy = h - 1;
  return stehBild('k3koerbe|' + n + '|' + P, w + 2, h + 2, w / 2 + 1, fy, F => {
    /* Bank */
    for (let x = 1; x <= w; x++) F.set(x, fy - 3, K3L.holz[4]);
    for (const x of [2, w - 1]) for (let y = fy - 3; y <= fy; y++) F.set(x, y, K3L.holz[2]);
    for (let i = 0; i < n; i++)
      klein3Kuppel(F, 1 + Math.round((i + 0.6) * 0.8 * P), fy - 3, 0.3, 0.55, (dx, dy, x, y) =>
        y % 3 === 0 ? K3L.stroh[2] : (i === 1 && Math.abs(dx) < 0.2 && dy > 0.75 ? [40, 30, 20] : klein3Ton(K3L.stroh, 4.5 - dx * 1.5))
      );
    klein3Rahmen(F);
  });
}
function klein3Grenzstein(sand, schnee) {
  const P = STEH.px,
    w = Math.round(0.5 * P),
    hh = Math.round(0.8 * P),
    L = sand ? K3L.sand : K3L.stein;
  return stehBild('k3grenz|' + (sand ? 1 : 0) + (schnee ? 1 : 0) + '|' + P, w + 2, hh + 5, w / 2 + 1, hh + 3, F => {
    bau3Kiste(F, 1, hh + 3, w, 3, hh - 2, L);
    for (let x = 2; x < w; x++) F.set(x, Math.round(hh * 0.55), L[1]);
    if (schnee) for (let x = 1; x <= w; x++) for (let y = 0; y < 3; y++) F.set(x, y + 1, K3L.schnee[5]);
    klein3Rahmen(F);
  });
}
function klein3Hochsitz() {
  const P = STEH.px,
    b = Math.round(1.3 * P),
    h = Math.round(2.6 * P),
    fy = h - 1,
    kb = Math.round(0.9 * P),
    ox = Math.round((b - kb) / 2),
    ky = fy - Math.round(1.5 * P);
  return stehBild('k3hochsitz|' + P, b + 2, h + 2, b / 2 + 1, fy, F => {
    /* Beine (vorn gespreizt), Leiter vorn */
    for (const [x0, x1] of [[ox, ox - 2], [ox + kb, ox + kb + 2]]) klein3Linie(F, x0, ky, x1, fy, K3L.dunkelholz[3], 2);
    for (let y = ky + 4; y < fy; y += 4) klein3Linie(F, b / 2 - 3, y, b / 2 + 3, y, K3L.holz[4]);
    klein3Linie(F, b / 2 - 3, ky, b / 2 - 4, fy, K3L.holz[3]);
    klein3Linie(F, b / 2 + 3, ky, b / 2 + 4, fy, K3L.holz[3]);
    /* Kanzel mit Sehschlitz und Pultdach */
    bau3Kiste(F, ox, ky, kb, Math.round(P * 0.35), Math.round(P * 0.55), K3L.holz);
    for (let x = ox + 2; x < ox + kb - 2; x++) F.set(x, ky - Math.round(P * 0.4), [30, 22, 16]);
    for (let y = 0; y < 3; y++) for (let x = ox - 1; x <= ox + kb; x++) F.set(x, ky - Math.round(P * 0.9) - y + (x - ox) * 0.08, K3L.dunkelholz[y ? 4 : 5]);
    klein3Rahmen(F);
  });
}
function klein3Steinmann(sand, schnee) {
  const P = STEH.px,
    L = sand ? K3L.sand : K3L.stein,
    b = Math.round(1 * P),
    h = Math.round(1.1 * P),
    fy = h - 1;
  return stehBild('k3steinmann|' + (sand ? 1 : 0) + (schnee ? 1 : 0) + '|' + P, b + 2, h + 2, b / 2 + 1, fy, F => {
    let y = fy;
    for (const [r, hh] of [[0.45, 0.3], [0.34, 0.26], [0.24, 0.22], [0.14, 0.16]]) {
      klein3Kuppel(F, b / 2 + 1, y, r, hh * 1.3, (dx, dy) => klein3Ton(L, 4.5 - dx * 1.5 - (1 - dy) * 0.6));
      y -= Math.round(hh * P);
    }
    if (schnee) klein3Kuppel(F, b / 2 + 1, y + 2, 0.15, 0.12, () => K3L.schnee[5]);
    klein3Rahmen(F);
  });
}
function klein3Schneemann() {
  const P = STEH.px,
    b = Math.round(1.6 * P),
    h = Math.round(1.6 * P),
    cx = b / 2,
    fy = h - 1;
  return stehBild('k3schneemann|' + P, b, h, cx, fy, F => {
    const S = K3L.schnee;
    klein3Kuppel(F, cx, fy, 0.5, 0.75, dx => klein3Ton(S, 4.5 - dx * 2));
    klein3Kuppel(F, cx, fy - Math.round(0.6 * P), 0.36, 0.55, dx => klein3Ton(S, 4.5 - dx * 2));
    klein3Kuppel(F, cx, fy - Math.round(1.05 * P), 0.25, 0.38, dx => klein3Ton(S, 5 - dx * 2));
    const ky = fy - Math.round(1.2 * P);
    F.set(cx - 2, ky, [26, 26, 26]);
    F.set(cx + 1, ky, [26, 26, 26]);
    for (let k = 0; k < 3; k++) F.set(cx + k, ky + 2, [224, 112, 32]);
    for (let x = cx - 4; x <= cx + 4; x++) F.set(x, fy - Math.round(0.88 * P), [176, 48, 48]);
    klein3Linie(F, cx - 4, fy - Math.round(0.7 * P), cx - 9, fy - Math.round(1 * P), K3L.dunkelholz[3]);
    klein3Linie(F, cx + 4, fy - Math.round(0.7 * P), cx + 9, fy - Math.round(0.95 * P), K3L.dunkelholz[3]);
    klein3Rahmen(F, 160);
  });
}
function klein3Schlitten() {
  const P = STEH.px,
    w = Math.round(1.1 * P),
    d = Math.round(0.9 * P);
  return stehBild('k3schlitten|' + P, w + 4, d + 10, w / 2 + 2, d + 8, F => {
    bau3Kiste(F, 2, d + 6, w, d, 3, K3L.holz);
    /* Kufen, vorn hochgebogen */
    for (const y of [d + 7, 7]) {
      for (let x = 1; x <= w + 1; x++) F.set(x, y, [58, 58, 64]);
      F.set(w + 2, y - 1, [58, 58, 64]);
      F.set(w + 3, y - 2, [58, 58, 64]);
    }
    klein3Rahmen(F, 160);
  });
}
function klein3Kaktus(v) {
  const P = STEH.px,
    hh = Math.round((1.3 + (v % 3) * 0.25) * P),
    b = Math.round(1.1 * P),
    cx = Math.round(b / 2),
    fy = hh + 1;
  return stehBild('k3kaktus|' + v + '|' + P, b + 2, hh + 3, cx, fy, F => {
    const L = K3L.gruen,
      saeule = (x0, y0, y1, w) => {
        for (let y = y1; y <= y0; y++)
          for (let x = x0 - w; x <= x0 + w; x++) {
            const t = 4 - ((x - x0) / w) * 1.6 + ((x - x0 + 10) % 2 ? 0 : -0.5);
            F.set(x, y, klein3Ton(L, y === y1 ? t + 1 : t));
          }
      };
    saeule(cx, fy, fy - hh + 2, 2);
    const a = fy - Math.round(hh * (0.45 + (v % 2) * 0.1));
    for (let x = cx - 6; x < cx - 2; x++) F.set(x, a, L[3]);
    saeule(cx - 6, a, a - Math.round(P * 0.45), 1);
    if (v % 3) {
      for (let x = cx + 3; x < cx + 6; x++) F.set(x, a + 4, L[3]);
      saeule(cx + 6, a + 4, a + 4 - Math.round(P * 0.35), 1);
    }
    if (v % 4 === 1) F.set(cx, fy - hh + 1, [224, 80, 128]);
    klein3Rahmen(F);
  });
}
function klein3Krug() {
  const P = STEH.px,
    b = Math.round(0.6 * P),
    hh = Math.round(0.75 * P),
    cx = b / 2;
  return stehBild('k3krug|' + P, b + 2, hh + 3, cx + 1, hh + 1, F => {
    for (let y = 0; y < hh; y++) {
      const t = y / hh,
        w = (t < 0.18 ? 0.45 : Math.sin(Math.PI * (0.15 + t * 0.85)) * 0.95 + 0.05) * cx;
      for (let x = Math.round(cx - w); x <= cx + w; x++) F.set(x + 1, y + 1, y < 2 ? [58, 32, 20] : klein3Ton(K3L.ton, 4.5 - ((x - cx) / cx) * 1.6));
    }
    klein3Rahmen(F);
  });
}
function klein3Waffen() {
  const P = STEH.px,
    b = Math.round(1.8 * P),
    h = Math.round(1.3 * P),
    fy = h - 1;
  return stehBild('k3waffen|' + P, b, h, b / 2, fy, F => {
    /* abgebrochener Speer schräg im Boden, Schwert senkrecht, Schild angelehnt */
    klein3Linie(F, 3, fy - 2, Math.round(b * 0.45), fy - Math.round(1.1 * P), K3L.holz[3]);
    klein3Linie(F, Math.round(b * 0.7), fy, Math.round(b * 0.7), fy - Math.round(0.9 * P), [160, 164, 168]);
    klein3Linie(F, Math.round(b * 0.7) - 2, fy - Math.round(0.75 * P), Math.round(b * 0.7) + 2, fy - Math.round(0.75 * P), [122, 96, 64]);
    klein3Kuppel(F, Math.round(b * 0.3), fy, 0.32, 0.6, (dx, dy) => (dx * dx + (dy - 0.5) ** 2 < 0.04 ? [170, 174, 178] : klein3Ton(stehLeiter('#6a6e72'), 4 - dx * 1.5)));
    klein3Rahmen(F);
  });
}
function klein3Grab() {
  const P = STEH.px,
    b = Math.round(2.1 * P),
    h = Math.round(1.5 * P),
    cx = b / 2,
    fy = h - 1;
  return stehBild('k3grab|' + P, b, h, cx, fy, F => {
    klein3Kuppel(F, cx, fy, 0.95, 0.55, (dx, dy, x, y) => klein3Ton(K3L.huegel, 4.2 - dx * 1.4 - (1 - dy) * 0.4 + (stehZ(x, y, 4) > 0.85 ? -1 : 0)));
    const top = fy - Math.round(0.5 * P);
    klein3Linie(F, cx, top, cx, top - Math.round(0.8 * P), [176, 180, 184]);
    klein3Linie(F, cx + 1, top, cx + 1, top - Math.round(0.8 * P), [120, 124, 128]);
    klein3Linie(F, cx - 3, top - Math.round(0.55 * P), cx + 4, top - Math.round(0.55 * P), [122, 96, 64]);
    F.set(cx, top - Math.round(0.8 * P) - 1, [217, 166, 60]);
    klein3Rahmen(F);
  });
}
/* dunkle (verkohlte) Fassung eines Bildes */
function klein3Verkohlt(key) {
  const k2 = key + '|kohle',
    Q = STEH.B.get(key);
  if (STEH.B.has(k2) || !Q) return k2;
  return stehBild(k2, Q.F.b, Q.F.h, Q.fx, Q.fy, G => {
    for (let i = 0; i < Q.F.D.length; i += 4) {
      if (!Q.F.D[i + 3]) continue;
      const p = i / 4,
        x = p % Q.F.b,
        y = (p / Q.F.b) | 0,
        l = (Q.F.D[i] + Q.F.D[i + 1] + Q.F.D[i + 2]) / 3;
      G.set(x, y, stehZ(x, y, 9) > 0.96 ? [240, 120, 40] : [l * 0.35 + 12, l * 0.3 + 8, l * 0.28 + 6]);
    }
  });
}

/* ---------- Einträge ---------- */
const KLEIN3 = {
  Vogelscheuche: {
    boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.6, 1.1, 0.35, P),
    teile: o => [{ dx: 0, dy: 0.6, bild: klein3Vogelscheuche(o.r > 0.6), platt: 1 }]
  },
  Heuhaufen: {
    boden: (g, x, y, r, P) => {
      for (let i = 0; i < 1 + ((r * 2) | 0); i++) klein3Schatten(g, x - 0.6 + i * 1.5, y + (i % 2) * 0.8 + 0.4, 0.8, 0.4, P);
    },
    teile: o => [...Array(1 + ((o.r * 2) | 0))].map((_, i) => ({ dx: -0.6 + i * 1.5, dy: (i % 2) * 0.8 + 0.5, bild: dorf3Heu(), platt: 1 }))
  },
  Bienenkörbe: { boden: (g, x, y, r, P) => klein3Schatten(g, x + 0.4, y + 0.5, 1.2, 0.35, P), teile: () => [{ dx: 0.4, dy: 0.5, bild: klein3Korb(3), platt: 1 }] },
  Grenzstein: { boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.3, 0.35, 0.2, P), teile: o => [{ dx: 0, dy: 0.3, bild: klein3Grenzstein(o.C.sand, o.C.snow) }] },
  Holzstapel: { boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.4, 1, 0.35, P), teile: () => [{ dx: 0, dy: 0.4, bild: dorf3Holz(), platt: 1 }] },
  Hochsitz: { boden: (g, x, y, r, P) => klein3Schatten(g, x + 0.6, y + 0.7, 1, 0.5, P), teile: () => [{ dx: 0, dy: 0.6, bild: klein3Hochsitz() }] },
  Steinmännchen: { boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.3, 0.5, 0.25, P), teile: o => [{ dx: 0, dy: 0.3, bild: klein3Steinmann(o.C.sand, o.C.snow), platt: 1 }] },
  Baumstumpf: {
    boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.2, 0.6, 0.3, P),
    teile: o => {
      const s = 0.45 + o.r * 0.25;
      return [{ dx: 0, dy: s * 0.6, bild: klein3Walze('k3stumpf|' + s.toFixed(2) + (o.C.snow ? 's' : ''), s, 0.35, K3L.dunkelholz, (dx, dy) => (o.C.snow ? K3L.schnee[5] : Math.abs(Math.hypot(dx, dy / 1) - 0.5) < 0.08 ? [110, 76, 40] : [200, 160, 112])) }];
    }
  },
  Ameisenhaufen: {
    boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.2, 0.7, 0.3, P),
    teile: () => [{ dx: 0, dy: 0.3, bild: stehBild('k3ameisen|' + STEH.px, Math.round(1.4 * STEH.px), Math.round(0.8 * STEH.px), 0.7 * STEH.px, 0.8 * STEH.px - 1, F => {
      klein3Kuppel(F, 0.7 * STEH.px, 0.8 * STEH.px - 1, 0.6, 0.55, (dx, dy, x, y) => (stehZ(x, y, 2) > 0.9 ? [42, 26, 14] : klein3Ton(stehLeiter('#7a5a36'), 4.5 - dx * 1.5 - (1 - dy) * 0.5)));
      klein3Rahmen(F, 160);
    }), platt: 1 }]
  },
  'Windgebeugter Baum': {
    boden: (g, x, y, r, P) => fdE(g, x + 1, y + 1.1, 1.3, 0.8, 0.6, 'rgba(10,22,8,.3)', P),
    teile: o => {
      const L = TREES[o.C.bio] || TREES.gras;
      return [{ dx: 0.2, dy: 0.4, bild: b3Bild('akazie', L[0].c[0], Math.floor(o.r * 3) % 3, false), k: 0.28 }];
    }
  },
  Schneemann: { boden: (g, x, y, r, P) => fdE(g, x + 0.2, y + 0.4, 0.6, 0.3, 0, 'rgba(80,100,120,.3)', P), teile: () => [{ dx: 0, dy: 0.4, bild: klein3Schneemann(), platt: 1 }] },
  Schlitten: { boden: (g, x, y, r, P) => fdE(g, x + 0.15, y + 0.5, 0.7, 0.4, 0, 'rgba(80,100,120,.3)', P), teile: () => [{ dx: 0, dy: 0.5, bild: klein3Schlitten(), platt: 1 }] },
  Kaktus: {
    boden: (g, x, y, r, P) => {
      for (let i = 0; i < 1 + ((r * 3) | 0); i++) klein3Schatten(g, x + i * 0.9 + 0.3, y + (i % 2) * 0.6 + 0.2, 0.5, 0.2, P);
    },
    teile: o => [...Array(1 + ((o.r * 3) | 0))].map((_, i) => ({ dx: i * 0.9, dy: (i % 2) * 0.6 + 0.2, bild: klein3Kaktus(i + ((o.r * 7) | 0)) }))
  },
  Tonkrüge: {
    boden: (g, x, y, r, P) => {
      for (let i = 0; i < 3; i++) klein3Schatten(g, x + i * 0.65, y + (i === 1 ? 0.4 : 0) + 0.25, 0.32, 0.16, P);
      if (r > 0.5) [[0.4, 1.1, 0.12], [0.75, 1, 0.1], [0.55, 1.35, 0.08]].forEach(([a, b, c]) => fdC(g, x + a, y + b, c, '#a8643a', P));
    },
    teile: () => [0, 1, 2].map(i => ({ dx: i * 0.65, dy: (i === 1 ? 0.4 : 0) + 0.25, bild: klein3Krug(), platt: 1 }))
  },
  'Verkohlter Karren': {
    boden: (g, x, y, r, P) => fdE(g, x + 0.3, y + 0.5, 1.2, 0.5, 0, 'rgba(0,0,0,.4)', P),
    teile: () => [{ dx: 0, dy: 0.5, bild: klein3Verkohlt(dorf3Karren()), platt: 1 }]
  },
  'Zerbrochene Waffen': { boden: (g, x, y, r, P) => klein3Schatten(g, x, y + 0.5, 0.9, 0.3, P), teile: () => [{ dx: 0, dy: 0.5, bild: klein3Waffen(), platt: 1 }] },
  'Hügelgrab mit Schwert': { boden: (g, x, y, r, P) => fdE(g, x + 0.25, y + 0.3, 1.05, 0.6, 0, SHD, P), teile: () => [{ dx: 0, dy: 0.45, bild: klein3Grab() }] }
};

/* Quelle für die Bühne */
regSteh('klein', R =>
  findList(R)
    .filter(o => KLEIN3[o.f.k])
    .flatMap(o =>
      KLEIN3[o.f.k].teile(o).map((t, k) => {
        const G = FIND_K * STEH.gross;
        return {
          id: 'k' + o.x.toFixed(2) + ',' + o.y.toFixed(2) + ':' + k,
          bild: t.bild,
          x: o.x + t.dx * G,
          y: o.y + t.dy * G,
          k: G * (t.k || 1),
          ...(t.platt ? { platt: stehPlattBild(t.bild), tritt: 0.5 * G } : {})
        };
      })
    )
);
