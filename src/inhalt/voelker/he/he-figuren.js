/* Autobattler · Hochelfen: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
/* ── Hochelfen ── */
/* Doppelsöldner: Zweihänder über der Schulter, riesige Puffärmel, breiter Federhut */
RF('hDS', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: '', heavy: false }, (P, S) => {
    for (const k of [-1, 1]) {
      gfEll(g, k * 0.72 * r, -0.05 * r, 0.32 * r, 0.3 * r, S.cl, 0, 1.2);
      for (const d of [-0.12, 0.12]) gfStick(g, (k * 0.72 + d) * r, -0.25 * r, (k * 0.72 + d) * r, 0.15 * r, r * 0.06, '#f2c64c');
    }
    /* Zweihänder: lang, aber schlank (10.12.; vorher r · 0.17 – wirkte wie ein Balken), dünne Kontur über gfWl */
    gfWl(g, x => {
      gfStick(x, -0.7 * r, 0.75 * r, 0.75 * r, -1.45 * r, r * 0.09, '#d8dce2');
      gfStick(x, -0.25 * r, 0.12 * r, 0.05 * r, 0.35 * r, r * 0.08, RFEL.gold);
    });
    gfEll(g, 0, -0.02 * r, 0.52 * r, 0.46 * r, '#3a2a2a', 0, 1.2);
    RKIT.plume(g, r, '#f2c64c', 0.75, 0.22, 0.3, -0.5);
    RKIT.plume(g, r, '#c03030', 0.6, 0.18, 0.1, -0.2);
  })
);
/* Kronschützen: Büchse, Patronengurt, Krone am Hut */
RF('hKX', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'gun', heavy: false }, () => {
    gfStick(g, -0.55 * r, -0.2 * r, 0.5 * r, 0.35 * r, r * 0.12, '#4a3a2a');
    for (let i = 0; i < 5; i++) gfEll(g, (-0.4 + i * 0.2) * r, (-0.12 + i * 0.1) * r, 0.05 * r, 0.07 * r, RFEL.gold, 0, 0);
    gfEll(g, 0, -0.02 * r, 0.48 * r, 0.42 * r, '#2a3a5a', 0, 1.2);
    RKIT.crown(g, r, -0.05, 0.8);
  })
);
/* Duellanten: Degen und Parierdolch, Halbmantel über einer Schulter */
RF('hDU', (g, r, s, fr) => {
  gfPoly(g, [[-0.75 * r, -0.1 * r], [0.1 * r, -0.1 * r], [0.0 * r, 0.85 * r], [-0.7 * r, 0.7 * r]], '#1e2a4a');
  return RKIT.man(g, r, s, fr, { w: 'sword', heavy: false }, (P) => {
    RKIT.left(g, r, 'dagger', P, fr, s.fc, s.side, -0.35);
    RKIT.plume(g, r, '#f4f0e6', 0.7, 0.18, -0.25, 0.4);
  });
});
/* Kronstandarte: große Fahne mit Krone, Fahnenträger in Gold */
RF('hKO', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: '', heavy: true }, (P, S) => {
    RKIT.plate(g, r, RFEL.gold, 0.58, 0.34);
    RKIT.banner(g, r, 0.35, 0.0, S.cl, RFEL.gold, (x, y) => {
      g.save();
      g.translate(x, y);
      RKIT.crown(g, r, 0, 0.75);
      g.restore();
    }, 1.95);
  })
);
/* Phönix: Flammenschwingen in Rot, Orange und Gold, lange Feuerschleppe, kleiner Kopf mit Kamm */
function rkPhoenix(g, r, s, fr) {
  const up = RKIT.up(fr);
  g.save();
  g.scale(0.62, 0.62);
  for (const k of [-1, 1]) {
    RKIT.wing(g, r, k, 0.35, -0.4, 2.6 * up, '#d84a1a', '#ffd040');
    gfEll(g, k * 1.0 * r, -0.55 * r, 0.5 * r, 0.22 * r, '#f08a20', k * 0.2, 0);
  }
  for (let i = -2; i <= 2; i++) {
    const L = 1.1 + (2 - Math.abs(i)) * 0.35;
    gfPoly(g, [[i * 0.12 * r, 0.6 * r], [(i * 0.35 - 0.12) * r, (0.6 + L) * r], [i * 0.38 * r, (0.85 + L) * r], [(i * 0.35 + 0.12) * r, (0.6 + L) * r]], i % 2 ? '#ffd040' : '#e85a1a', 1);
  }
  gfEll(g, 0, 0.05 * r, 0.45 * r, 0.9 * r, '#c83a1a');
  gfEll(g, 0, -1.05 * r, 0.26 * r, 0.3 * r, '#e85a1a');
  for (const k of [-1, 0, 1]) gfEll(g, k * 0.12 * r, -1.38 * r, 0.07 * r, 0.2 * r, '#ffd040', k * 0.3, 0);
  gfPoly(g, [[-0.08 * r, -1.3 * r], [0.08 * r, -1.3 * r], [0, -1.5 * r]], '#ffe080', 1);
  RKIT.saddle(g, r, s, 0.0, 0.42, 0.3);
  RKIT.rider(g, r, s, fr, 0.1, 0.62, { heavy: true, noLook: 1, w: 'spear' });
  g.restore();
  return true;
}
RF('hPX', rkPhoenix);
/* Bolzenorgel: Reihe aus fünf Bolzenrinnen auf Rädern */
RF('hBO', (g, r, s, fr) => {
  const P = GF_FAC.he,
    S = GF_SIDE[s.side];
  g.save();
  g.scale(0.82, 0.82);
  for (const k of [-1, 1]) gfEll(g, k * 1.05 * r, 0.4 * r, 0.2 * r, 0.48 * r, '#2a221e', 0, 1.2);
  gfPoly(g, [[-0.95 * r, -0.3 * r], [0.95 * r, -0.3 * r], [0.85 * r, 1.0 * r], [-0.85 * r, 1.0 * r]], P.wood);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.36 * r;
    gfStick(g, x, 0.6 * r, x, -1.0 * r + (fr === 5 && i % 2 ? -0.4 * r : 0), r * 0.14, '#8a8e96');
    gfPoly(g, [[x, -1.25 * r + (fr === 5 && i % 2 ? -0.4 * r : 0)], [x + 0.08 * r, -1.0 * r], [x - 0.08 * r, -1.0 * r]], '#d8dce2', 0.8);
  }
  gfStick(g, -0.9 * r, -0.1 * r, 0.9 * r, -0.1 * r, r * 0.12, RFEL.gold);
  gfPoly(g, [[-0.6 * r, 0.75 * r], [0.6 * r, 0.75 * r], [0.6 * r, 1.0 * r], [-0.6 * r, 1.0 * r]], S.cl);
  g.restore();
  return true;
});

/* ── Neue Einheiten aus „Völker schärfen“ (Aufträge B–E, 9./10.12.) – Florens, 10.12.: „Für die neuen Einheiten neue Grafiken
   erstellen“ (claude/grafik-neu-12.md). Solange die Einheit im Spiel fehlt, bleibt der Eintrag ungenutzt. ── */
/* Adler: seit „Völker schärfen“ ohne Reiter (Florens, 10.12., claude/figuren-eigen.md) – Riesenadler, nur das Geschirr in Seitenfarbe */
RF('hAD', (g, r, s, fr) =>
  rkEagle(g, r, s, fr, { span: 2.3, col: '#e8dcc0', tip: '#8a7a5a', head: '#fbf8f0', tail: '#fbf8f0', beak: '#e8b030', rider: 0 })
);
/* Himmelsreiter: größerer Adler mit goldenen Schwungfedern, Ritter in Silberharnisch mit blauem Federbusch */
RF('hAG', (g, r, s, fr) => {
  rkEagle(g, r, { ...s, w: 'lance' }, fr, { m: 0.76, span: 2.3, col: '#f2ead6', tip: '#c9a24a', head: '#fbf8f0', tail: '#c9a24a', beak: '#e8b030', rider: 0.66, man: { heavy: true } });
  RKIT.plume(g, r * 0.76, '#4a7ad0', 0.8, 0.22, 0, 0.15);
  return true;
});
/* Sturmschwadron: seit 10.12. Flieger (Florens: „Sturmschwadron bei den Hochelfen sollten flieger sein. Inkl neuem Modell.“).
   Geflügeltes Sturmross: Schimmel in blauer Panzerdecke mit Silberplatten, Stirnplatte mit Dorn, weite weiße Schwingen mit
   blauen Spitzen; Kürassier in Silberharnisch mit Lanze und blauem Federbusch. Klein ins Bild gemalt wie der Pegasus (GF_PEG) –
   auf dem Feld zieht der weite Abstand (abstand 3.6) es groß; darum dünnere Kontur (GF_OL_RIDE). */
const HE_STURM = { m: 0.6, wing: 2.5, col: '#f4f1ea', tip: '#4a6ab0', bard: '#2e4a8a', plate: '#c8ccd4', plume: '#4a7ad0' };
RF('hSS', (g, r, s, fr) => {
  const H = HE_STURM,
    up = RKIT.up(fr),
    f = RKIT.still(fr);
  g.save();
  g.scale(H.m, H.m);
  g.translate(0, GF_RIDE.dy * r);
  /* Schwingen an den Schultern des Rosses */
  for (const k of [-1, 1]) RKIT.wing(g, r, k, 0.35, -0.85, H.wing * up, H.col, H.tip, { n: 6 });
  /* Ross mit Schabracke */
  gfQuad(g, r, { ...s, ride: true, heavy: true, hc: H.col }, f, 'horse');
  /* Panzerdecke: Halsplatten und Kruppe in Blau mit Silberrand */
  gfEll(g, 0, 0.85 * r, 0.5 * r, 0.42 * r, H.bard);
  gfStick(g, -0.42 * r, 0.85 * r, 0.42 * r, 0.85 * r, r * 0.06, H.plate);
  for (const y of [-1.55, -1.8]) gfEll(g, 0, y * r, 0.24 * r, 0.12 * r, H.plate, 0, 1);
  /* Stirnplatte mit Dorn */
  const hy = -(1.4 + 0.6 + 0.3 * 0.8) * r;
  gfPoly(g, [[-0.16 * r, hy + 0.14 * r], [0.16 * r, hy + 0.14 * r], [0.1 * r, hy - 0.18 * r], [-0.1 * r, hy - 0.18 * r]], H.plate, 1);
  gfPoly(g, [[-0.05 * r, hy - 0.16 * r], [0.05 * r, hy - 0.16 * r], [0, hy - 0.42 * r]], gfMix(H.plate, 1.15), 1);
  /* Kürassier wie bei der Reiterei: etwas zurück, Reitergröße (GF_PEG.r) */
  g.translate(0, 0.28 * r);
  g.scale(GF_PEG.r / H.m, GF_PEG.r / H.m);
  gfMan(g, r, { ...s, heavy: true, w: 'lance', noLook: 1 }, f);
  RKIT.plume(g, r, H.plume, 0.75, 0.2, 0, 0.15);
  g.restore();
  return true;
}, { ol: GF_OL_RIDE });
