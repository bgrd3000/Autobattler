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

/* ── Neue Einheiten aus „Völker schärfen“ (Aufträge B–E, 9./10.12.) – Florens, 10.12.: „Für die neuen Einheiten neue Grafiken
   erstellen“ (claude/grafik-neu-12.md). Solange die Einheit im Spiel fehlt, bleibt der Eintrag ungenutzt. ── */
/* Gestalten des Hains aus 19-volk-gr.js (Hirsch, Krähe) über VOLK.gr.gfx.paint */
/* (paint verschiebt die Zeichenfläche ohne save/restore – darum hier eingeklammert) */
const grVolk = (g, r, s, fr, b) => {
  g.save();
  const ok = VOLK.gr && VOLK.gr.gfx && VOLK.gr.gfx.paint(g, r, { ...s, b }, fr);
  g.restore();
  return ok;
};
/* Reiter auf dem Hirsch: dieselben Maße wie VOLK.gr.gfx.paint (Kopf des Reiters bei y ≈ 0) */
const grAufReiter = (g, r, fn) => {
  g.save();
  g.scale(GF_RIDE.m, GF_RIDE.m);
  g.translate(0, (GF_RIDE.dy + 0.28) * r);
  g.scale(GF_RIDE.r / GF_RIDE.m, GF_RIDE.r / GF_RIDE.m);
  fn();
  g.restore();
};
/* Rabenreiter: Riesenrabe (größer als die Krähen), Totenjäger mit Speer obenauf */
RF('gRR', (g, r, s, fr) => {
  g.save();
  g.scale(1.3, 1.3);
  grVolk(g, r, s, fr, 'fly');
  g.restore();
  RKIT.rider(g, r, { ...s, w: 'spear' }, fr, 0.0, 0.55, { heavy: false, noLook: 1 });
  return true;
});
/* Der Wilde Jäger: größerer Hirsch, Jäger im zerfetzten dunklen Umhang, mit mächtigem Geweih, grün glühenden Augen und Jagdhorn */
RF('gWJ', (g, r, s, fr) => {
  g.save();
  g.scale(1.12, 1.12);
  grVolk(g, r, { ...s, w: 'spear', heavy: true }, fr, 'cav');
  grAufReiter(g, r, () => {
    for (let i = -3; i <= 3; i++) gfPoly(g, [[i * 0.24 * r, 0.1 * r], [(i * 0.24 + 0.18) * r, 0.1 * r], [(i * 0.27 + 0.09) * r, (1.25 + (i % 2) * 0.25) * r]], i % 2 ? '#2a3428' : '#1e2a20', 1);
    gfEll(g, 0, 0.15 * r, 0.62 * r, 0.3 * r, '#1e2a20', 0, 1.2);
    for (const k of [-1, 1]) {
      gfStick(g, k * 0.2 * r, -0.15 * r, k * 1.6 * r, -1.35 * r, r * 0.18, '#ece4cc');
      gfStick(g, k * 0.75 * r, -0.62 * r, k * 0.55 * r, -1.65 * r, r * 0.15, '#ece4cc');
      gfStick(g, k * 1.2 * r, -1.0 * r, k * 2.0 * r, -1.1 * r, r * 0.14, '#ece4cc');
      gfStick(g, k * 1.45 * r, -1.25 * r, k * 1.5 * r, -1.9 * r, r * 0.12, '#ece4cc');
    }
    gfEll(g, 0, -0.02 * r, 0.4 * r, 0.4 * r, '#2a3428', 0, 1.2);
    for (const k of [-1, 1]) gfEll(g, k * 0.13 * r, -0.2 * r, 0.08 * r, 0.06 * r, '#9af07a', 0, 0);
    g.strokeStyle = '#c8b48a';
    g.lineWidth = r * 0.16;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(-0.75 * r, 0.3 * r, 0.32 * r, -0.3, 2.3);
    g.stroke();
  });
  g.restore();
  return true;
});
/* Nebelschar: Dornbogner auf Geisterhirschen in nebelgrauen Kapuzenmänteln */
RF('gNS', (g, r, s, fr) => {
  grVolk(g, r, { ...s, w: 'bow' }, fr, 'cav');
  grAufReiter(g, r, () => {
    RKIT.cloak(g, r, '#8a9a90', '#cfe0d8', 1.25, 0.85);
    gfEll(g, 0, -0.03 * r, 0.44 * r, 0.44 * r, '#9aaaa0', 0, 1.2);
    gfEll(g, 0, -0.2 * r, 0.22 * r, 0.12 * r, '#1e2620', 0, 0);
  });
  return true;
});

/* ── Eigene Figuren für Einheiten mit gleichem oder Grundbild (Florens, 10.12., claude/figuren-eigen.md) ── */
/* Krähenwolke: drei Krähen im Pulk, die vordere mit fahlem Auge auf dem Rücken (sie sucht die Anführer) */
RF('gKW', (g, r, s, fr) => {
  for (const [x, y, k, d] of [[-0.75, 0.75, 0.55, 1], [0.8, 0.6, 0.55, 2], [0, -0.1, 0.85, 0]]) {
    g.save();
    g.translate(x * r, y * r);
    g.scale(k, k);
    grVolk(g, r, s, d ? (fr + d) % 3 : fr, 'fly');
    g.restore();
  }
  gfEll(g, 0, -0.05 * r, 0.17 * r, 0.12 * r, '#e8ecd8', 0, 1);
  gfEll(g, 0, -0.05 * r, 0.07 * r, 0.07 * r, '#5ac04a', 0, 0);
  return true;
});
/* Baumschrate: Knorrlinge, die zu Bäumen gewachsen sind – kleiner Baumriese (VOLK.gr.gfx.tree) */
RF('gBS', (g, r, s, fr) => {
  g.save();
  g.scale(0.82, 0.82);
  VOLK.gr.gfx.tree(g, r, s, fr);
  g.restore();
  return true;
});
