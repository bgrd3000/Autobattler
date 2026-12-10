/* Autobattler · Zwerge: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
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
/* Panzerreiter: Zwerg in Vollplatte auf gepanzertem Bergross, Lanze */
RF('zPR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#5a4a3a',
    onMount: (g, r) => gfEll(g, 0, 0.25 * r, 0.62 * r, 0.9 * r, '#8a8e94', 0, 1),
    post: (g, r) => RKIT.plate(g, r, '#9a9ea4', 0.6, 0.36)
  })
);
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

/* ── Eigene Figuren für Einheiten mit gleichem Bild (Florens, 10.12., claude/figuren-eigen.md) ── */
/* Königliche Kanonade: Schütze mit Handkanone auf der Schulter (Bronze, Goldbänder), Krone am Helm, Mündungsfeuer beim Schuss */
RF('zKK', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: '', heavy: true }, () => {
    gfStick(g, 0.45 * r, 0.55 * r, 0.45 * r, -1.25 * r, r * 0.26, '#b8893e');
    for (const y of [0.25, -0.5]) gfStick(g, 0.3 * r, y * r, 0.6 * r, y * r, r * 0.07, RFEL.gold);
    gfEll(g, 0.45 * r, -1.25 * r, 0.12 * r, 0.12 * r, '#111', 0, 0);
    if (fr === 5) gfEll(g, 0.45 * r, -1.55 * r, 0.22 * r, 0.28 * r, '#ffb040', 0, 0);
    RKIT.crown(g, r, -0.05, 0.85, RFEL.gold);
  })
);
/* Wandelnde Festung: Zwerg hinter einer mannshohen Mauerpavese mit Zinnen und Zahnrad-Wappen */
RF('zWF', (g, r, s, fr) => {
  RKIT.man(g, r, s, fr, { w: '', heavy: true });
  const S = GF_SIDE[s.side];
  gfPoly(g, [[-0.9 * r, -1.0 * r], [0.9 * r, -1.0 * r], [0.9 * r, -0.55 * r], [-0.9 * r, -0.55 * r]], '#8a8680', 1.4);
  for (const x of [-0.9, -0.38, 0.14, 0.62]) gfPoly(g, [[x * r, -1.0 * r], [(x + 0.28) * r, -1.0 * r], [(x + 0.28) * r, -1.2 * r], [x * r, -1.2 * r]], '#9a968e', 1);
  for (const x of [-0.45, 0.3]) gfStick(g, x * r, -0.98 * r, x * r, -0.57 * r, r * 0.03, '#5a5650');
  gfEll(g, 0, -0.78 * r, 0.17 * r, 0.17 * r, S.cl, 0, 1);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    gfStick(g, Math.cos(a) * 0.1 * r, -0.78 * r + Math.sin(a) * 0.1 * r, Math.cos(a) * 0.24 * r, -0.78 * r + Math.sin(a) * 0.24 * r, r * 0.06, RFEL.gold);
  }
  gfEll(g, 0, -0.78 * r, 0.08 * r, 0.08 * r, RFEL.gold, 0, 0);
  return true;
});
/* Orgelgeschütz: Lafette mit fünf Läufen nebeneinander, beim Schuss Mündungsfeuer aus jedem zweiten */
RF('zFB', (g, r, s, fr) => {
  const P = GF_FAC.zw,
    S = GF_SIDE[s.side],
    rec = fr === 5 ? 0.2 * r : 0;
  g.save();
  g.scale(0.8, 0.8);
  for (const k of [-1, 1]) gfPoly(g, [[k * 0.85 * r, -0.1 * r], [k * 1.15 * r, -0.1 * r], [k * 1.15 * r, 0.75 * r], [k * 0.85 * r, 0.75 * r]], gfMix(P.wood, 0.7));
  gfPoly(g, [[-0.85 * r, -0.3 * r], [0.85 * r, -0.3 * r], [0.7 * r, 1.2 * r], [-0.7 * r, 1.2 * r]], P.wood);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.32 * r;
    gfStick(g, x, 0.45 * r + rec, x, -1.3 * r + rec, r * 0.2, '#b8893e');
    gfEll(g, x, -1.3 * r + rec, 0.09 * r, 0.09 * r, '#111', 0, 0);
    if (fr === 5 && i % 2 === 0) gfEll(g, x, -1.55 * r, 0.14 * r, 0.2 * r, '#ffb040', 0, 0);
  }
  gfStick(g, -0.75 * r, 0.1 * r, 0.75 * r, 0.1 * r, r * 0.1, RFEL.gold);
  gfPoly(g, [[-0.6 * r, 0.75 * r], [0.6 * r, 0.75 * r], [0.55 * r, 1.15 * r], [-0.55 * r, 1.15 * r]], S.cl);
  g.restore();
  return true;
});
