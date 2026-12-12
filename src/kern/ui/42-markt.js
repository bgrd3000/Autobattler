/* Autobattler · Bildstreifen beim Draft: Steinbruch und Markt (Florens, 10.12.: „weiterer bildstreifen beim draft“,
   Multiple-Choice: „Steinbruch und Markt“ – im Draft werden Steine gewählt).

   Links bricht das Volk Steine aus einem gestuften Bruch, ein Kran hebt Blöcke, ein Karren fährt sie zum Markt; rechts
   liegen an Ständen mit Sonnendach Edelsteine, Erz, Kräuter und Kristalle aus, Händler und Käufer gehen umher.
   Himmel und Ferne kommen aus der Kulisse des Volkes (platz.himmel, platz.luft, platz.ferne, 42-kulissen.js) und
   gleiten wie dort leicht mit der Maus; der Bruch, die Stände und alles Nahe stehen fest. Bewegt: Figuren, Kran-Seil,
   Karren, Splitter, Funkeln.

   Aufbau wie die Werkstatt (42-werkstatt.js): das Stehende einmal in Puffer (kulStehend), das Bewegte je Bild.
   Farben: MARKT_STIL, je Volk überschreibbar mit platz.markt in der Kulisse (inhalt/voelker/<v>/<v>-kulisse.js).
   Eigener Streifen #draftScene oben in der Draft-Tafel (#draftP); Aufruf draftScene() aus tabScene() (42-tabscene.js).
   Lädt nach 42-kulissen.js und 42-werkstatt.js. */

const MARKT_STIL = {
  fels: ['#4a4640', '#625c54', '#7a746a', '#948c80'], /* Schatten … Licht */
  boden: ['#4a3e2c', '#5e4e38'],
  holz: ['#3d2a18', '#6b4a2a'],
  ware: ['#d84a4a', '#5fb8ff', '#6bd66b', '#e8d46b', '#b07cff', '#e8742c', '#c8d4d8']
};
function marktStil() {
  const K = typeof kulVolk === 'function' && kulVolk();
  return Object.assign({}, MARKT_STIL, (K && K.platz && K.platz.markt) || {});
}
const DSC = { cv: null, L: null };

/* Plan je Breite: Bruch links, Kran, Weg, Stände rechts */
function marktPlan(Wv, gy) {
  const bruch = Math.round(Wv * 0.26),
    kran = bruch + 6,
    m0 = Math.round(Wv * 0.56),
    n = Math.max(2, Math.min(5, Math.floor((Wv - m0 - 4) / 26))),
    ab = (Wv - m0 - 4) / n;
  return {
    bruch,
    kran,
    weg: [kran + 8, m0 - 14],
    staende: Array.from({ length: n }, (_, i) => ({ x: Math.round(m0 + i * ab + (ab - 22) / 2), i })),
    /* Stufen des Bruchs: von links oben nach rechts unten (x-Ende, Höhe über dem Boden) */
    stufen: [
      [Math.round(bruch * 0.45), Math.round(gy * 0.5)],
      [Math.round(bruch * 0.75), Math.round(gy * 0.32)],
      [bruch, Math.round(gy * 0.16)]
    ]
  };
}

/* ── das Stehende hinten: Bruch, Kran, Boden, Rückwand der Stände ── w: Helfer aus werkW (42-werkstatt.js) ── */
function marktFest(w, L, st) {
  const { P, d, gy } = w,
    F = typeof tsFolk === 'function' ? tsFolk() : { flag: ['#8a2a34', '#e0d8c0'], cloth: ['#5a4a3a'] };
  /* Boden: Weg aus gestampfter Erde mit Radspuren */
  P(-4, gy, w.o.W, 6, st.boden[0]);
  d(-4, gy, w.o.W, 0.5, st.boden[1]);
  for (let x = L.weg[0]; x < L.weg[1] + 30; x += 3) d(x, gy + 1.5, 2, 0.5, '#3a3022');
  /* Bruch: gestufte Felswand mit Schichten, Bohrspuren, Moos auf den Kanten */
  let x0 = -4;
  for (const [x1, h] of L.stufen) {
    P(x0, gy - h, x1 - x0, h, st.fels[1]);
    for (let y = gy - h + 2; y < gy; y += 2.5) d(x0, y, x1 - x0, 0.5, st.fels[0]); /* Schichten */
    for (let x = x0 + 2; x < x1 - 1; x += 4 + kulH(x, h) * 3) d(x, gy - h + 0.5, 0.5, Math.min(h - 1, 3 + kulH(x, 9) * 4), st.fels[0]); /* Bohrspuren */
    P(x0, gy - h, x1 - x0, 0.5, st.fels[3]); /* Lichtkante der Stufe */
    d(x1 - 0.5, gy - h, 0.5, h, st.fels[0]);
    for (let x = x0 + 1; x < x1; x += 5) if (kulH(x, 3) < 0.5) d(x, gy - h - 0.5, 1.5, 0.5, '#5a7a3a');
    x0 = x1;
  }
  /* Leitern zwischen den Stufen */
  L.stufen.slice(1).forEach(([x1, h], i) => {
    const lx = L.stufen[i][0] + 2,
      oben = L.stufen[i][1];
    for (let y = gy - oben; y < gy - h; y += 1.5) d(lx, y, 2, 0.5, st.holz[1]);
    d(lx, gy - oben - 1, 0.5, oben - h + 1, st.holz[0]);
    d(lx + 2, gy - oben - 1, 0.5, oben - h + 1, st.holz[0]);
  });
  /* gebrochene Blöcke am Fuß des Bruchs */
  [
    [L.bruch + 1, 4, 3],
    [L.bruch + 5, 3, 2],
    [L.bruch - 6, 3, 2]
  ].forEach(([x, b, h]) => {
    P(x, gy - h, b, h, st.fels[2]);
    d(x, gy - h, b, 0.5, st.fels[3]);
    d(x + b - 0.5, gy - h, 0.5, h, st.fels[0]);
  });
  /* Kran: Mast, Ausleger über den Bruch, Seilrolle, Gegengewicht */
  const k = L.kran,
    top = Math.max(2, gy - 22);
  P(k, top, 1, gy - top, st.holz[0]);
  d(k + 0.5, top, 0.5, gy - top, st.holz[1]);
  for (let i = 0; i < 12; i++) d(k - 0.5 - i, top + 1 + i * 0.25, 0.5, 0.5, st.holz[1]); /* Ausleger */
  P(k - 12, top + 3, 1.5, 1, st.holz[0]);
  P(k + 1, top + 1, 3, 0.5, st.holz[1]);
  P(k + 2.5, top + 1.5, 2, 2.5, st.fels[1]); /* Gegengewicht */
  d(k - 1, gy - 1, 3, 1, st.holz[0]);
  /* Wegweiser zum Markt */
  P(L.weg[1] + 4, gy - 7, 0.5, 7, st.holz[0]);
  P(L.weg[1] + 4.5, gy - 7, 5, 2, st.holz[1]);
  d(L.weg[1] + 5, gy - 6.5, 3.5, 0.5, '#3a2a18');
  /* Stände: Pfosten, Sonnendach in den Farben des Volkes, Rückwand mit Ware */
  for (const s of L.staende) {
    const x = s.x,
      [a, b] = [F.flag[s.i % F.flag.length], F.flag[(s.i + 1) % F.flag.length]],
      dach = gy - 14;
    P(x, dach, 1, 14, st.holz[0]);
    P(x + 21, dach, 1, 14, st.holz[0]);
    for (let i = 0; i < 24; i += 2) P(x - 1 + i, dach - 2, 2, 2.5, (i / 2) % 2 ? a : b);
    for (let i = 0; i < 24; i += 2) d(x - 1 + i, dach + 0.5, 1.5, 0.5, (i / 2) % 2 ? a : b); /* Fransen */
    d(x - 1, dach - 2, 24, 0.5, '#ffffff40');
    /* Ware hängt unter dem Dach: Kräuterbündel, Säckchen */
    for (let i = 0; i < 4; i++) {
      d(x + 3 + i * 5, dach + 1, 0.5, 1.5, '#8a7a5a');
      P(x + 2.5 + i * 5, dach + 2.5, 1.5, 2, i % 2 ? '#6a8a3a' : '#8a6a44');
    }
  }
}

/* ── vorn: Ladentische der Stände (vor den Händlern) ── */
function marktTische(w, L, st) {
  const { P, d, gy } = w;
  for (const s of L.staende) {
    const x = s.x + 1,
      ty = gy - 5;
    P(x, ty, 20, 5, st.holz[0]);
    P(x - 0.5, ty, 21, 1, st.holz[1]);
    d(x - 0.5, ty, 21, 0.5, '#8a6a44');
    for (let i = 1; i < 4; i++) d(x + i * 5, ty + 1, 0.5, 4, '#2a1c10');
    /* Ware auf dem Tisch: Haufen in den Farben der Steine, Barren, eine Waage */
    for (let i = 0; i < 4; i++) {
      const c = st.ware[(s.i * 3 + i) % st.ware.length],
        hx = x + 1.5 + i * 4.5;
      if ((s.i + i) % 3 === 2) {
        P(hx, ty - 1, 3, 1, '#a8a8b4'); /* Barren */
        d(hx, ty - 1, 3, 0.5, '#d8d8e4');
        P(hx + 0.5, ty - 2, 2, 1, '#a8a8b4');
      } else {
        P(hx, ty - 1, 3.5, 1, c);
        P(hx + 0.5, ty - 2, 2.5, 1, c);
        d(hx + 1, ty - 2.5, 1, 0.5, c);
        d(hx + 0.5, ty - 2, 0.5, 0.5, '#ffffff');
      }
    }
  }
}

/* ── Bewegtes: Kran-Seil mit Block, Splitter am Bruch, Funkeln der Ware ── */
function marktLeben(w, L, st) {
  const { P, d, gy, t, o } = w,
    k = L.kran,
    top = Math.max(2, gy - 22),
    hub = (Math.sin(t * 0.5) + 1) / 2,
    seil = top + 4 + hub * (gy - top - 12);
  d(k - 11.5, top + 3.5, 0.5, seil - top - 3.5, '#c8b890');
  P(k - 13, seil, 3.5, 2.5, st.fels[2]);
  d(k - 13, seil, 3.5, 0.5, st.fels[3]);
  /* Splitter bei jedem Schlag der Steinhauer */
  L.stufen.slice(0, 2).forEach(([x1, h], i) => {
    const c = (t * 1.4 + i * 0.5) % 1;
    if (c < 0.25)
      for (let j = 0; j < 3; j++) {
        const a = c / 0.25;
        P(x1 - 3 + (j - 1) * a * 3, gy - h - 4 - a * 3 + a * a * 4, 0.5, 0.5, j % 2 ? st.fels[3] : '#ffe08a');
      }
  });
  /* Funkeln auf der Ware */
  for (const s of L.staende) {
    const a = (t * 0.7 + s.i * 0.37) % 1;
    if (a < 0.3) {
      const x = s.x + 2.5 + (Math.floor(t * 0.7 + s.i) % 4) * 4.5;
      o.a(1 - a / 0.3);
      P(x, gy - 8, 0.5, 1.5, '#ffffff');
      P(x - 0.5, gy - 7.5, 1.5, 0.5, '#ffffff');
      o.a(1);
    }
  }
}

/* ── Karren: fährt beladen zum Markt, leer zurück ── in Einheiten des Streifens (Transform k) ── */
function marktKarren(g, L, gy, t, F) {
  const [a, b] = L.weg,
    weg = b - a,
    ph = (t * 4) % (2 * weg),
    hin = ph < weg,
    x = Math.round(hin ? a + ph : b - (ph - weg)),
    rad = Math.floor(t * 6) % 2;
  /* Schieber hinter dem Karren (auf dem Hinweg links, zurück rechts) */
  tsMan(g, hin ? x - 5 : x + 9, gy, F.cloth[0], Math.floor(t * 4) % 2, null);
  tpx(g, x, gy - 5, 8, 2, '#6b4a2a');
  tfd(g, x, gy - 5, 8, 0.5, '#8a6a44');
  tpx(g, hin ? x - 2 : x + 8, gy - 6, 2, 1, '#3d2a18'); /* Griff */
  if (hin) {
    tpx(g, x + 1, gy - 7, 3, 2, '#7a746a');
    tpx(g, x + 4, gy - 8, 3, 3, '#948c80');
    tfd(g, x + 4, gy - 8, 3, 0.5, '#b0a898');
  }
  tpx(g, x + 2, gy - 3, 3, 3, '#3d2a18');
  tfd(g, x + 3, gy - 3 + rad, 1, 1, '#8a6a44'); /* Speiche dreht */
}

/* Bild des Draft-Streifens; W, H in Einheiten (Transform k aus burgLayer) */
function marktZeichne(g, W, H, t) {
  if (!g.save || !g.setTransform || typeof kulO !== 'function') return;
  const k = (g.getTransform && g.getTransform().a) || 1,
    Wp = W * k,
    Hp = H * k,
    st = marktStil(),
    K = typeof kulVolk === 'function' && kulVolk(),
    Sz = K && K.platz,
    f = (typeof S !== 'undefined' && S && S.fac) || '_',
    F = typeof tsFolk === 'function' ? tsFolk() : null,
    gy = H - 4;
  let e = null;
  const pass = fn => {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    try {
      const o = kulO(g, Wp, Hp, t, k, gy, gy, KULP.R);
      e = kulPuffer(f, 'markt', o);
      if (!e.L) e.L = { plan: (Sz && Sz.plan && Sz.plan(o)) || {}, markt: marktPlan(o.Wv, gy) };
      o.L = e.L.plan;
      fn(o, e.L.markt);
      g.globalAlpha = 1;
    } finally {
      g.restore();
    }
  };
  pass((o, M) => {
    /* Himmel und Ferne des Volkes; ohne Kulisse ein schlichter Taghimmel */
    if (Sz && Sz.himmel) kulStehend(e, Sz.himmel, 'himmel', 'himmel', o, Wp, Hp);
    else o.sky(['#5a8ab8', '#7aa4c8', '#9cbcd4', '#bcd0d8']);
    if (Sz && Sz.luft) {
      o.ebene('himmel');
      Sz.luft(o, o.L);
    }
    if (Sz && Sz.ferne) kulStehend(e, Sz.ferne, 'ferne', 'ferne', o, Wp, Hp);
    kulStehend(e, po => marktFest(werkW(po, st, M), M, st), 'bruch', 'nah', o, Wp, Hp);
    o.ebene('nah');
    marktLeben(werkW(o, st, M), M, st);
  });
  const M = e && e.L && e.L.markt;
  if (!M || !F || typeof tsMan !== 'function') return;
  /* Steinhauer auf den Stufen: holen aus und schlagen */
  M.stufen.slice(0, 2).forEach(([x1, h], i) => {
    const x = x1 - 7,
      y = gy - h,
      c = (t * 1.4 + i * 0.5) % 1;
    tsMan(g, x, y, F.cloth[(i + 1) % F.cloth.length], 0, F.helm);
    if (c < 0.25) {
      tfd(g, x + 3, y - 6, 2.5, 0.5, '#6b5433');
      tpx(g, x + 5, y - 6, 1, 2, '#8f949e');
    } else {
      tfd(g, x + 2.5, y - 11, 0.5, 5, '#6b5433');
      tpx(g, x + 1.5, y - 12, 3, 1, '#8f949e');
    }
  });
  marktKarren(g, M, gy, t, F);
  /* Händler hinter den Tischen, winken ab und zu */
  M.staende.forEach(s => {
    const x = s.x + 9;
    tsMan(g, x, gy - 1, F.cloth[(s.i + 2) % F.cloth.length], 0, null);
    if (Math.sin(t * 1.3 + s.i * 2) > 0.7) tpx(g, x + 3, gy - 12, 1, 3, F.skin || '#d9a67a');
  });
  pass(o => kulStehend(e, po => marktTische(werkW(po, st, M), M, st), 'tische', 'nah', o, Wp, Hp));
  /* Käufer schlendern vor den Ständen auf und ab */
  const m0 = M.staende[0].x - 4,
    span = Math.max(10, W - m0 - 6);
  for (let i = 0; i < 2; i++) {
    const ph = (t * (2 + i) + i * span * 0.6) % (2 * span),
      x = Math.round(m0 + (ph < span ? ph : 2 * span - ph));
    tsMan(g, x, gy + 1, F.cloth[(i + 3) % F.cloth.length], Math.floor(t * 4 + i) % 2, i ? F.helm : null);
  }
}

/* Streifen anlegen (einmal) und anstoßen; aus tabScene() bei jedem Zeichnen der Tafeln */
function draftScene() {
  if (typeof document === 'undefined' || !document.createElement || typeof burgLayer !== 'function') return;
  const on = typeof S !== 'undefined' && S && S.phase === 'build' && S.step === 'draft';
  if (!DSC.cv) {
    const tafel = document.getElementById('draftP');
    if (!tafel || !tafel.prepend) return;
    const c = document.createElement('canvas');
    if (!c.getContext) return;
    c.id = 'draftScene';
    c.className = 'tabsc dsc';
    c.setAttribute('aria-hidden', 'true');
    c.title = 'Steinbruch und Markt';
    tafel.prepend(c);
    DSC.cv = c;
    DSC.L = burgLayer({
      cv: () => (DSC.cv && S.phase === 'build' && S.step === 'draft' && DSC.cv.offsetParent ? DSC.cv : null),
      /* wie die Reiter-Streifen: am PC (hoher Streifen) zwei Bildschirmpunkte je Pixel, am Handy einer */
      px: () => (DSC.cv && DSC.cv.clientHeight >= 100 ? 2 : 1),
      k: () => 2,
      /* Midjourney-Bild „markt“ des Volkes (42-streifen-bild.js), sonst gezeichnet */
      draw: (g, W, H, t) => (typeof sbZeichne === 'function' && sbZeichne('markt', g, W, H, t)) || marktZeichne(g, W, H, t),
      ev: []
    });
  }
  if (on && typeof burgKick === 'function') burgKick();
}
