/* Autobattler · Barbaren: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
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

/* ── Eigene Figur statt des Höhlenbären-Bildes (Florens, 10.12., claude/figuren-eigen.md) ── */
/* Schreckensbär: größer, fast schwarz, Knochendornen den Rücken entlang, Narben, glühende Augen, Schädel an der Kette */
RF('bSB', (g, r, s, fr) => {
  g.save();
  g.scale(1.18, 1.18);
  gfQuad(g, r, s, fr, 'bear');
  gfEll(g, 0, 0.05 * r, 0.62 * r, 0.9 * r, '#2a1e18', 0, 0);
  for (let i = 0; i < 5; i++) gfPoly(g, [[-0.12 * r, (-0.6 + i * 0.32) * r], [0.12 * r, (-0.6 + i * 0.32) * r], [0, (-0.86 + i * 0.32) * r]], RFEL.bone, 0.8);
  for (const [x, y] of [[-0.4, -0.3], [0.35, 0.2]]) gfStick(g, x * r, y * r, (x + 0.2) * r, (y + 0.28) * r, r * 0.05, '#8a2a22');
  gfEll(g, 0, -1.02 * r, 0.16 * r, 0.14 * r, RFEL.bone, 0, 1);
  for (const k of [-1, 1]) gfEll(g, k * 0.13 * r, -1.42 * r, 0.06 * r, 0.05 * r, '#ff5a2a', 0, 0);
  g.restore();
  return true;
});
