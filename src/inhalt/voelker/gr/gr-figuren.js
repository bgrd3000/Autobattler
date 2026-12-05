/* Autobattler · Welkender Hain: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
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
