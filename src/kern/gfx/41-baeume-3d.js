/* Autobattler · Stehende Bäume (Faux-3D, 41-stehend.js): jeder Baum des Waldes als aufrechtes Pixelbild – Stamm unten,
   Krone darüber, schräg von oben gesehen wie die Figuren. Licht von oben links (wie das Gelände), dunkler Pixelrand.
   Je Baumart, Farbe und Abwandlung (3) ein Bild in Bezugsgröße (B3.ref Schritte Kronenhalbmesser), gestreckt auf die
   Größe des Baums. Arten wie in TREES (Landschaftspakete): laub, birke, nadel, akazie, palme, tot, dazu busch.
   Lage und Größe kommen unverändert aus taSammeln (41-terrain-art.js) – der Wald steht dort, wo er immer stand.
   Neue Baumart: Eintrag in B3_ART (malen(F, P) zeichnet Bildpunkt für Bildpunkt, P = Maße). */
const B3 = {
  ref: 2 /* Kronenhalbmesser der Bezugsbilder in Schritten */,
  abw: 3 /* Abwandlungen je Art und Farbe */,
  /* Licht von oben links vorn */
  L: (() => {
    const v = [-0.55, -0.7, 0.55],
      n = Math.hypot(...v);
    return v.map(a => a / n);
  })(),
  rinde: ['#6a5038', '#5a4430', '#7a5c40'],
  schnee: stehLeiter('#e8eef2', [0.78, 0.86, 0.94, 1, 1.04, 1.08, 1.1])
};

/* Kugelhaufen (Laubkrone, Busch, Schirmkrone): Bildpunkt für Bildpunkt die vorderste Kugel, Licht über die Normale,
   Blattbüschel als Rauschen, Rastern an den Tonstufen. K = [[x, y, r, z, sy]] (sy: Stauchung in y) */
function b3Kugeln(F, K, leiter, o = {}) {
  const [lx, ly, lz] = B3.L,
    v = o.v || 0;
  for (let y = 0; y < F.h; y++)
    for (let x = 0; x < F.b; x++) {
      let best = -1e9,
        n = null,
        rand = 0;
      for (const [kx, ky, r, kz, sy = 1] of K) {
        const dx = (x + 0.5 - kx) / r,
          dy = (y + 0.5 - ky) / (r * sy),
          d2 = dx * dx + dy * dy;
        if (d2 >= 1) continue;
        const dz = Math.sqrt(1 - d2),
          z = kz + dz * r;
        if (z > best) {
          best = z;
          n = [dx, dy * (sy < 1 ? 0.6 : 1), dz];
          rand = d2;
        }
      }
      if (!n) continue;
      /* Lücken in lichten Kronen */
      if (o.luecken && rand > 0.55 && stehZ(x >> 1, y >> 1, v + 9) < o.luecken) continue;
      let b = n[0] * lx + n[1] * ly + n[2] * lz;
      /* ganze Krone: unten rechts im Eigenschatten */
      b -= ((x - o.cx) / o.R + (y - o.cy) / o.R) * 0.12;
      /* Büschel: grobes und feines Rauschen; Kugelränder dunkler (trennt die Ballen) */
      b += (stehZ(x >> 1, y >> 1, v) - 0.5) * 0.42 + (stehZ(x, y, v + 3) - 0.5) * 0.14;
      if (rand > 0.78) b -= 0.18;
      b += stehRaster(x, y) * 0.16;
      if (o.schnee && n[1] < -0.2 && b > 0.15 && stehZ(x >> 1, y, v + 5) > 0.25) {
        F.set(x, y, B3.schnee[Math.max(0, Math.min(6, Math.round((b + 0.2) * 5)))]);
        continue;
      }
      F.set(x, y, leiter[Math.max(0, Math.min(leiter.length - 1, Math.round((b + 0.15) * 4.2)))]);
    }
}
/* Stamm: senkrechte Säule mit Licht links, Rindenstriche, Wurzelansatz. x Mitte, y0 oben, y1 Fuß, w Breite */
function b3Stamm(F, x, y0, y1, w, farbe, o = {}) {
  const Lt = stehLeiter(farbe, [0.5, 0.68, 0.85, 1, 1.18]);
  for (let y = Math.floor(y0); y < y1; y++) {
    const fuss = y >= y1 - 2 ? 1 : 0,
      ww = w + fuss * 2,
      lean = o.lean ? o.lean((y - y0) / (y1 - y0)) : 0,
      x0 = Math.round(x + lean - ww / 2);
    for (let k = 0; k < ww; k++) {
      const u = (k + 0.5) / ww;
      let t = u < 0.3 ? 4 : u < 0.55 ? 3 : u < 0.8 ? 2 : 1;
      if (stehZ(x0 + k, y >> 1, 21) > 0.82) t = Math.max(0, t - 1);
      if (o.birke && stehZ(k, y, 23) > 0.78) t = 0;
      if (o.ringe && y % 3 === 0) t = Math.max(0, t - 1);
      F.set(x0 + k, y, (o.leiter || Lt)[t]);
    }
  }
}
/* Linie aus Bildpunkten (Äste, Wedel), Breite w, Licht oben links: linker/oberer Rand heller */
function b3Linie(F, x0, y0, x1, y1, w, L) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = x0 + (x1 - x0) * t,
      y = y0 + (y1 - y0) * t,
      ww = Math.max(1, w * (1 - t * 0.5));
    for (let a = -ww / 2; a < ww / 2; a += 1)
      for (let b = -ww / 2; b < ww / 2; b += 1) {
        const lit = a + b < -0.5 ? 1 : a + b > 0.5 ? -1 : 0;
        F.set(x + a, y + b, L[Math.max(0, Math.min(L.length - 1, 2 + lit))]);
      }
  }
}

/* Maße eines Bildes aus Kronenhalbmesser R (Bildpunkte) */
const B3_ART = {
  laub: {
    masse: R => ({ b: Math.ceil(R * 2.5) + 4, h: Math.ceil(R * 3.05) + 4, kx: 0, ky: R * 1.25 + 2 }),
    malen(F, P, c, v, schnee) {
      const { R, cx, cy, fy } = P,
        z = k => stehZ(k, v, 41),
        /* Abwandlung: rund, breit, hoch */
        fx = [1, 1.14, 0.9][v % 3],
        fyk = [1, 0.86, 1.12][v % 3],
        K = [[cx, cy + R * 0.05, R * 0.7, R * 0.05]];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * 6.283 + v * 1.7 + z(k) * 0.4,
          d = R * (0.42 + z(k + 9) * 0.14),
          x = cx + Math.cos(a) * d * fx,
          y = cy + Math.sin(a) * d * 0.9 * fyk;
        K.push([x, y, R * (0.4 + z(k + 20) * 0.12), (y - cy) * 0.5 + z(k + 30) * 2]);
      }
      /* Kuppe oben */
      K.push([cx - R * 0.15, cy - R * 0.45, R * 0.45, -R * 0.1]);
      b3Stamm(F, cx, cy + R * 0.2, fy, Math.max(3, Math.round(R * 0.2)), B3.rinde[v % 3]);
      b3Kugeln(F, K, stehLeiter(c), { v, cx, cy, R, schnee });
      F.rand(stehTon(stehRGB(c), 0.28));
    }
  },
  busch: {
    masse: R => ({ b: Math.ceil(R * 2.6) + 4, h: Math.ceil(R * 1.9) + 4, ky: R * 1.0 + 2 }),
    malen(F, P, c, v, schnee) {
      const { R, cx, cy } = P,
        z = k => stehZ(k, v, 43),
        K = [[cx, cy, R * 0.72, 0, 0.85]];
      for (let k = 0; k < 4; k++) K.push([cx + (z(k) - 0.5) * R * 1.3, cy + (z(k + 5) - 0.4) * R * 0.5, R * (0.42 + z(k + 9) * 0.15), z(k + 2) * 3, 0.85]);
      b3Kugeln(F, K, stehLeiter(schnee ? '#5a7064' : c), { v, cx, cy, R, schnee });
      F.rand(stehTon(stehRGB(c), 0.28));
    }
  },
  birke: {
    masse: R => ({ b: Math.ceil(R * 1.9) + 4, h: Math.ceil(R * 3.6) + 4, ky: R * 1.35 + 2 }),
    malen(F, P, c, v, schnee) {
      const { R, cx, cy, fy } = P,
        z = k => stehZ(k, v, 47),
        K = [];
      /* schmale, hohe Krone aus übereinander gesetzten Ballen */
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        K.push([cx + (z(k) - 0.5) * R * 0.5, cy - R * 0.85 + t * R * 1.6, R * (0.34 + Math.sin(t * 3.1) * 0.16 + z(k + 7) * 0.06), t * 4]);
      }
      b3Stamm(F, cx, cy - R * 0.4, fy, Math.max(2, Math.round(R * 0.15)), '#e4dfd2', { birke: true });
      b3Kugeln(F, K, stehLeiter(c), { v, cx, cy, R, schnee, luecken: 0.35 });
      F.rand(stehTon(stehRGB(c), 0.3));
    }
  },
  nadel: {
    masse: R => ({ b: Math.ceil(R * 2.1) + 4, h: Math.ceil(R * 3.5) + 4, ky: R * 1.3 + 2 }),
    malen(F, P, c, v, schnee) {
      const { R, cx, fy } = P,
        L = stehLeiter(c),
        top = 2,
        hc = fy - R * 0.45 - top,
        n = 4 + (v % 2),
        wb = R * 0.95;
      b3Stamm(F, cx, fy - R * 0.9, fy, Math.max(2, Math.round(R * 0.16)), B3.rinde[(v + 1) % 3]);
      for (let y = top; y < top + hc; y++) {
        const t = (y - top) / hc,
          i = Math.min(n - 1, Math.floor(t * n)),
          u = t * n - i,
          /* Etage: oben schmal, unten breit; ganze Form ein Kegel */
          eb = wb * Math.pow((i + 1) / n, 0.85),
          /* oberste Etage läuft spitz zu */
          w = eb * (i ? 0.42 + 0.58 * Math.pow(u, 0.8) : Math.pow(u, 0.9)) + (i ? (stehZ(y, i, v + 51) - 0.5) * 2 : 0);
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
          const nx = (x + 0.5 - cx) / Math.max(1, w);
          if (Math.abs(nx) > 1) continue;
          /* hängende Spitzen am Etagenrand */
          if (u > 0.86 && Math.abs(nx) > 0.35 && stehZ(x, i, v + 53) < 0.45) continue;
          let b = 0.55 - nx * 0.5 + (u - 0.5) * 0.25 - (u < 0.16 && i > 0 ? 0.3 : 0) - (1 - nx * nx) * 0 + (stehZ(x >> 1, y, v + 55) - 0.5) * 0.35;
          b += stehRaster(x, y) * 0.16;
          if (schnee && u > 0.12 && u < 0.5 && nx < 0.5 && stehZ(x, y >> 1, v + 57) > 0.3) {
            F.set(x, y, B3.schnee[Math.max(0, Math.min(6, Math.round(b * 5 + 1)))]);
            continue;
          }
          F.set(x, y, L[Math.max(0, Math.min(6, Math.round(b * 4.4)))]);
        }
      }
      F.rand(stehTon(stehRGB(c), 0.26));
    }
  },
  akazie: {
    masse: R => ({ b: Math.ceil(R * 2.8) + 4, h: Math.ceil(R * 2.7) + 4, ky: R * 0.7 + 2 }),
    malen(F, P, c, v, schnee) {
      const { R, cx, cy, fy } = P,
        z = k => stehZ(k, v, 61),
        Lr = stehLeiter(B3.rinde[v % 3], [0.5, 0.7, 0.9, 1.05, 1.2]),
        K = [];
      /* Stamm gabelt sich in zwei schräge Äste */
      b3Linie(F, cx, fy, cx + (z(1) - 0.5) * 2, cy + R * 0.9, Math.max(2, R * 0.16), Lr);
      b3Linie(F, cx, cy + R * 0.95, cx - R * 0.55, cy + R * 0.15, Math.max(2, R * 0.12), Lr);
      b3Linie(F, cx, cy + R * 0.95, cx + R * 0.5, cy + R * 0.2, Math.max(2, R * 0.12), Lr);
      for (let k = 0; k < 7; k++) K.push([cx + (k / 6 - 0.5) * R * 2 + (z(k) - 0.5) * 3, cy + (z(k + 9) - 0.5) * R * 0.3, R * (0.38 + z(k + 4) * 0.12), z(k + 2) * 3, 0.42]);
      b3Kugeln(F, K, stehLeiter(c), { v, cx, cy, R, schnee });
      F.rand(stehTon(stehRGB(c), 0.28));
    }
  },
  palme: {
    masse: R => ({ b: Math.ceil(R * 2.7) + 4, h: Math.ceil(R * 3.4) + 4, ky: R * 0.9 + 2 }),
    malen(F, P, c, v) {
      const { R, cx, cy, fy } = P,
        z = k => stehZ(k, v, 67),
        lean = (z(1) - 0.5) * R * 0.9,
        L = stehLeiter(c),
        Ls = stehLeiter('#8a6c48', [0.5, 0.68, 0.85, 1, 1.15]);
      /* Stamm: gebogen, Ringe */
      b3Stamm(F, cx, cy, fy, Math.max(2, Math.round(R * 0.14)), '#8a6c48', { lean: t => lean * (1 - t) * (1 - t), ringe: true, leiter: Ls });
      const tx = cx + lean,
        ty = cy;
      /* Wedel: hintere zuerst (dunkler), dann vordere */
      const W = [];
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * 6.283 + v * 0.7 + z(k) * 0.3;
        W.push([a, Math.sin(a)]);
      }
      W.sort((p, q) => p[1] - q[1]);
      for (const [a, sa] of W) {
        const lg = R * (1.05 + z(a * 10) * 0.2),
          dunkel = sa < -0.2 ? -1 : 0,
          lit = Math.cos(a) < 0 ? 1 : 0;
        for (let s = 0; s <= 1; s += 1 / (lg * 1.5)) {
          const x = tx + Math.cos(a) * lg * s,
            y = ty + Math.sin(a) * lg * s * 0.55 + lg * 0.45 * s * s;
          const t = Math.max(0, Math.min(6, 3 + dunkel + lit + (s > 0.7 ? -1 : 0)));
          F.set(x, y, L[t]);
          F.set(x, y + 1, L[Math.max(0, t - 2)]);
          /* Fiederblätter */
          if (s > 0.15 && Math.round(s * lg) % 2 === 0) {
            const q = (1 - s) * R * 0.28;
            for (let e = 1; e < q; e++) {
              F.set(x - Math.sin(a) * e * 0.6, y + e * 0.8, L[Math.max(0, t - 1)]);
              F.set(x + Math.sin(a) * e * 0.6, y + e * 0.8, L[Math.max(0, t - 1)]);
            }
          }
        }
      }
      /* Nüsse */
      for (let k = 0; k < 3; k++) F.set(tx - 1 + k, ty + 2, [86, 60, 34]);
      F.rand(stehTon(stehRGB(c), 0.26), 255);
    }
  },
  tot: {
    masse: R => ({ b: Math.ceil(R * 2.3) + 4, h: Math.ceil(R * 3.0) + 4, ky: R * 1.2 + 2 }),
    malen(F, P, c, v, schnee) {
      const { R, cx, fy } = P,
        z = k => stehZ(k, v, 71),
        L = stehLeiter(c, [0.5, 0.68, 0.85, 1, 1.18]);
      const ast = (x, y, a, lg, w, tiefe, s) => {
        const x1 = x + Math.cos(a) * lg,
          y1 = y + Math.sin(a) * lg;
        b3Linie(F, x, y, x1, y1, w, L);
        if (schnee && w >= 2) F.set(x1 - 1, y1 - 1, B3.schnee[5]);
        if (tiefe <= 0) return;
        ast(x1, y1, a - 0.45 - z(s) * 0.3, lg * 0.68, Math.max(1, w * 0.62), tiefe - 1, s * 3 + 1);
        ast(x1, y1, a + 0.4 + z(s + 1) * 0.3, lg * 0.62, Math.max(1, w * 0.62), tiefe - 1, s * 3 + 2);
      };
      ast(cx, fy, -Math.PI / 2 + (z(2) - 0.5) * 0.2, R * 1.1, Math.max(3, R * 0.22), 3, 1);
      F.rand(stehTon(stehRGB(c), 0.4), 200);
    }
  }
};

/* Bild einer Baumart (Schlüssel für stehBild) */
function b3Bild(k, c, v, schnee) {
  const A = B3_ART[k] || B3_ART.laub,
    R = Math.round(B3.ref * STEH.px * STEH.gross * (k === 'busch' ? 0.5 : 0.95)),
    M = A.masse(R),
    cx = M.b / 2,
    cy = M.ky,
    fy = M.h - 3;
  return stehBild('b3|' + k + '|' + c + '|' + v + '|' + (schnee ? 1 : 0) + '|' + STEH.px + '|' + STEH.gross, M.b, M.h, cx, fy, F => A.malen(F, { R, cx, cy, fy }, c, v, schnee));
}

/* Quelle für die Bühne: alle Bäume der Karte (Lage aus taSammeln) */
regSteh('baeume', R => {
  const snowy = R.bio === 'winter',
    T = taSammeln(R, true);
  return T.map(t => {
    const k = B3_ART[t.sp.k] ? t.sp.k : 'laub',
      v = Math.floor(t.r * B3.abw) % B3.abw,
      ref = k === 'busch' ? 0.5 : 1;
    const bild = b3Bild(k, t.c, v, snowy || !!t.sp.snow),
      o = { id: 'b' + t.x.toFixed(2) + ',' + t.y.toFixed(2), bild, x: t.x, y: t.y, k: t.s / (B3.ref * ref) };
    /* Büsche werden niedergetrampelt, wenn eine Armee darüber zieht */
    if (k === 'busch') Object.assign(o, { platt: stehPlattBild(bild), tritt: t.s * STEH.gross * 0.6 });
    return o;
  });
});
