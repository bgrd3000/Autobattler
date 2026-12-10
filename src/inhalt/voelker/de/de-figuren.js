/* Autobattler · Dunkelelfen: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
/* ── Dunkelelfen ── */
/* Nachtklingen: zwei Krummschwerter, Kapuze, Mondsichel */
RF('eNM', (g, r, s, fr) => {
  RKIT.cloak(g, r, '#1c1424', '#6a5a8a', 1.15, 0.62);
  return RKIT.man(g, r, s, fr, { w: 'sword', heavy: false }, (P) => {
    RKIT.left(g, r, 'sword', P, fr, s.fc, s.side, -0.55);
    g.strokeStyle = RFEL.moon;
    g.lineWidth = r * 0.1;
    g.beginPath();
    g.arc(0, 0.55 * r, 0.26 * r, Math.PI * 0.2, Math.PI * 1.3);
    g.stroke();
  });
});
/* Albtraum-Ross: schwarz, rote Augen, Flammenmähne */
function rkNightmare(g, r, fr) {
  gfQuad(g, r, { fc: 'de', side: 0, ride: true, hc: '#16121a' }, fr, 'horse');
  for (let i = 0; i < 5; i++) gfEll(g, (i % 2 ? 0.1 : -0.1) * r, (-1.1 + i * 0.25) * r, 0.12 * r, 0.2 * r, i % 2 ? '#c02060' : '#7a1aa0', 0, 0.8);
  for (const k of [-1, 1]) gfEll(g, k * 0.15 * r, -2.15 * r, 0.06 * r, 0.06 * r, '#ff3030', 0, 0);
}
RF('eHR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, rkNightmare, {
    man: { heavy: false },
    pre: (g, r) => RKIT.cloak(g, r, '#2a0e2a', '#c02060', 1.05, 0.6),
    post: (g, r) => RKIT.plume(g, r, '#c02060', 0.85, 0.16)
  })
);
/* Rabenschützinnen: Bogen, Rabenfedermantel, Rabe auf der Schulter */
RF('eAT', (g, r, s, fr) => {
  for (let i = -3; i <= 3; i++) gfEll(g, i * 0.2 * r, (0.55 + Math.abs(i) * -0.04) * r, 0.14 * r, 0.42 * r, i % 2 ? '#141018' : '#241c2c', i * 0.12, 1);
  return RKIT.man(g, r, s, fr, { w: 'bow', heavy: false }, () => {
    gfEll(g, 0.55 * r, -0.05 * r, 0.2 * r, 0.3 * r, '#141018', 0.3, 1.2);
    gfEll(g, 0.62 * r, -0.3 * r, 0.12 * r, 0.12 * r, '#141018', 0, 1);
    gfPoly(g, [[0.6 * r, -0.4 * r], [0.7 * r, -0.4 * r], [0.66 * r, -0.55 * r]], '#c8a040', 0.6);
  });
});
/* Schwarze Garde: schwarzer Plattenpanzer, hoher Turmschild mit Dornen, Speer */
RF('eSA', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'spear', heavy: true }, () => {
    RKIT.plate(g, r, '#1a161e');
    gfPoly(g, [[-1.0 * r, -1.05 * r], [-0.35 * r, -1.05 * r], [-0.3 * r, 0.05 * r], [-0.65 * r, 0.3 * r], [-1.0 * r, 0.05 * r]], '#221a28', 1.6);
    for (const y of [-0.85, -0.45, -0.05]) gfPoly(g, [[-1.0 * r, y * r], [-1.25 * r, (y + 0.08) * r], [-1.0 * r, (y + 0.16) * r]], '#b8903f', 1);
    RKIT.gem(g, r, -0.66, -0.5, '#c02060', 0.13);
    RKIT.plume(g, r, '#3a1840', 0.7, 0.18);
  })
);
/* Feuerkatapult: Wurfarm mit brennendem Korb */
RF('eKE', (g, r, s, fr) => {
  g.save();
  g.scale(0.8, 0.8);
  gfEngine(g, r, { ...s, b: 'cata' }, fr);
  const ay = fr === 5 ? -1.2 * r : 0.95 * r;
  gfEll(g, 0, ay, 0.36 * r, 0.36 * r, '#3a2a20', 0, 1.2);
  for (const [x, y, c] of [[0, -0.1, RFEL.fire], [-0.12, 0.05, '#ffd040'], [0.12, 0.08, '#ffd040']]) gfEll(g, x * r, ay + y * r, 0.16 * r, 0.2 * r, c, 0, 0);
  g.restore();
  return true;
});
/* Bronzestiere: Bronzeleib mit glühenden Nähten, Hörner, Feuer aus den Nüstern */
function rkBull(g, r, fr, col, glow) {
  const walk = fr === 1 ? 1 : fr === 2 ? -1 : 0,
    dk = gfMix(col, 0.6);
  for (const [x, y, k] of [[-1, -0.6, 1], [1, -0.6, -1], [-1, 0.65, -1], [1, 0.65, 1]]) gfEll(g, x * 0.62 * r, (y + k * walk * 0.18) * r, 0.2 * r, 0.3 * r, dk, 0, 1.2);
  gfStick(g, 0, 1.0 * r, walk * 0.15 * r, 1.55 * r, r * 0.1, dk);
  gfEll(g, 0, 0.05 * r, 0.86 * r, 1.0 * r, col);
  gfEll(g, 0, -0.55 * r, 0.9 * r, 0.55 * r, gfMix(col, 1.1), 0, 0);
  g.strokeStyle = glow;
  g.lineWidth = r * 0.08;
  for (const y of [-0.1, 0.55]) {
    g.beginPath();
    g.moveTo(-0.6 * r, y * r);
    g.quadraticCurveTo(0, (y + 0.15) * r, 0.6 * r, y * r);
    g.stroke();
  }
  /* Nackenbuckel, breiter Schädel mit Maul und Nasenring */
  gfEll(g, 0, -0.85 * r, 0.7 * r, 0.42 * r, gfMix(col, 0.9), 0, 0);
  gfPoly(g, [[-0.45 * r, -1.0 * r], [0.45 * r, -1.0 * r], [0.38 * r, -1.55 * r], [0.25 * r, -1.8 * r], [-0.25 * r, -1.8 * r], [-0.38 * r, -1.55 * r]], gfMix(col, 1.05));
  gfEll(g, 0, -1.78 * r, 0.3 * r, 0.16 * r, gfMix(col, 0.8), 0, 1);
  g.strokeStyle = RFEL.gold;
  g.lineWidth = r * 0.06;
  g.beginPath();
  g.arc(0, -1.86 * r, 0.12 * r, 0, 7);
  g.stroke();
  for (const k of [-1, 1]) {
    g.strokeStyle = '#111';
    g.lineWidth = r * 0.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(k * 0.35 * r, -1.15 * r);
    g.quadraticCurveTo(k * 1.0 * r, -1.15 * r, k * 0.85 * r, -1.75 * r);
    g.stroke();
    g.strokeStyle = RFEL.bone;
    g.lineWidth = r * 0.11;
    g.stroke();
    gfEll(g, k * 0.22 * r, -1.35 * r, 0.08 * r, 0.08 * r, glow, 0, 0);
  }
  if (fr === 4 || fr === 5) for (const k of [-1, 1]) gfEll(g, k * 0.15 * r, -1.95 * r, 0.12 * r, 0.24 * r, RFEL.fire, 0, 0);
}
RF('eBS', (g, r, s, fr) => {
  g.save();
  g.scale(0.95, 0.95);
  rkBull(g, r, fr, RFEL.bronze, '#ff8a20');
  g.restore();
  return true;
});

/* ── Neue Einheiten aus „Völker schärfen“ (Aufträge B–E, 9./10.12.) – Florens, 10.12.: „Für die neuen Einheiten neue Grafiken
   erstellen“ (claude/grafik-neu-12.md). Solange die Einheit im Spiel fehlt, bleibt der Eintrag ungenutzt. ── */
/* Schattenpirscher: Kapuze, dunkler Umhang mit violettem Saum, Wurfdornen in der Hand, Köcher, Schattenschleier */
RF('eSZ', (g, r, s, fr) => {
  g.save();
  g.globalAlpha = 0.45;
  for (const [x, y, a] of [[-0.5, 0.75, 0.5], [0.45, 0.95, 0.42], [0, 1.15, 0.36]]) gfEll(g, x * r, y * r, a * r, a * 0.7 * r, '#4a3a6a', 0, 0);
  g.restore();
  RKIT.cloak(g, r, '#1e1a26', '#7a5aa0', 1.05, 0.7);
  return RKIT.man(g, r, s, fr, { w: 'jav', heavy: false }, () => {
    gfStick(g, -0.2 * r, 0.15 * r, -0.5 * r, 0.75 * r, r * 0.16, '#3a2a20');
    for (const k of [0, 1, 2]) gfStick(g, (-0.22 - k * 0.06) * r, 0.1 * r, (-0.12 - k * 0.06) * r, -0.1 * r, r * 0.04, '#c8c0b0');
    gfEll(g, 0, -0.04 * r, 0.42 * r, 0.42 * r, '#2a2434', 0, 1.2);
    gfEll(g, 0, -0.2 * r, 0.2 * r, 0.12 * r, '#0e0c12', 0, 0);
    for (const k of [-1, 1]) gfEll(g, k * 0.08 * r, -0.22 * r, 0.035 * r, 0.03 * r, '#c9a0ff', 0, 0);
  });
});
