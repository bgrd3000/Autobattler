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
