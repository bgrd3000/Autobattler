/* Autobattler · Orks: Figuren der seltenen Einheiten (Umbau Stufe 4, claude/umbau-stufe-4.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Bausteine: RKIT, rkGriffin, RMOUNT, RFEL (48-gfx-rare.js) und die Werkzeuge aus 48-gfx-*. Lädt nach 48-gfx-rare.js. */
/* ── Ork-Ritter ── */
/* Gralsritter: Schimmel mit weißer Schabracke und Sonne, goldene Lanze, Sonnenhelmzier */
RF('oGR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#ece8e0',
    onMount: (g, r) => {
      gfEll(g, 0, 0.2 * r, 0.66 * r, 1.05 * r, '#f4f0e6', 0, 1.2);
      RKIT.gem(g, r, 0, 0.75, RFEL.gold, 0.22);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        gfStick(g, Math.cos(a) * 0.28 * r, 0.75 * r + Math.sin(a) * 0.28 * r, Math.cos(a) * 0.42 * r, 0.75 * r + Math.sin(a) * 0.42 * r, r * 0.06, RFEL.gold);
      }
    },
    man: { w: 'lance' },
    post: (g, r) => {
      RKIT.plate(g, r, '#e8e4dc', 0.6, 0.36);
      RKIT.crown(g, r, -0.05, 0.9, RFEL.gold);
    }
  })
);
/* Questritter: Zweihänder über der Schulter, grüner Pilgermantel, Rabenschwingen am Helm */
RF('oQR', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'horse', {
    hc: '#5a4a3a',
    man: { w: 'sword' },
    pre: (g, r) => RKIT.cloak(g, r, '#2e5a2a', '#c8b060', 1.05),
    post: (g, r) => {
      gfStick(g, -0.55 * r, 0.5 * r, 0.55 * r, -1.0 * r, r * 0.16, '#d8dce2');
      gfStick(g, -0.4 * r, 0.25 * r, -0.6 * r, 0.05 * r, r * 0.12, RFEL.gold);
      for (const k of [-1, 1]) gfPoly(g, [[k * 0.25 * r, -0.05 * r], [k * 0.75 * r, -0.35 * r], [k * 0.55 * r, 0.1 * r]], '#1a1a1e', 1);
    }
  })
);
/* Sturmkeiler: gepanzerter Keiler mit Stoßzähnen, Ork mit Turmschild */
RF('oSK', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, 'boar', {
    m: 1.05,
    onMount: (g, r) => gfBarding(g, r, s, { bw: 0.84, bl: 1.05 }, '#5a4434'),
    man: { w: 'spear' },
    post: (g, r) => {
      gfPoly(g, [[-1.05 * r, -0.85 * r], [-0.3 * r, -0.85 * r], [-0.3 * r, 0.15 * r], [-1.05 * r, 0.15 * r]], '#7a5a2a', 1.6);
      gfStick(g, -1.0 * r, -0.35 * r, -0.35 * r, -0.35 * r, r * 0.12, '#c04020');
    }
  })
);
/* Reliquienträger: vergoldeter Schrein auf dem Rücken mit Kerzen */
RF('oRT', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'hammer', heavy: false }, () => {
    gfPoly(g, [[-0.55 * r, 0.15 * r], [0.55 * r, 0.15 * r], [0.55 * r, 0.95 * r], [-0.55 * r, 0.95 * r]], RFEL.gold, 1.4);
    gfPoly(g, [[-0.4 * r, 0.3 * r], [0.4 * r, 0.3 * r], [0.4 * r, 0.8 * r], [-0.4 * r, 0.8 * r]], '#8a2a2a', 1);
    RKIT.gem(g, r, 0, 0.55, '#7ad0ff', 0.12);
    for (const x of [-0.42, 0.42]) {
      gfEll(g, x * r, 0.2 * r, 0.07 * r, 0.12 * r, '#f4ecd0', 0, 0.8);
      gfEll(g, x * r, 0.08 * r, 0.06 * r, 0.08 * r, '#ffd040', 0, 0);
    }
  })
);
/* Wyvern: grün, ledrige Schwingen, langer Hals mit Hörnern, Stachelschwanz */
function rkWyvern(g, r, s, fr) {
  const up = RKIT.up(fr),
    col = '#4a6a3a',
    belly = '#a8a060';
  g.save();
  g.scale(0.66, 0.66);
  for (const k of [-1, 1]) RKIT.bat(g, r, k, 0.4, -0.4, 2.7 * up, gfMix(col, 0.85), '#2a3a22');
  /* Schwanz mit Stachel */
  g.strokeStyle = col;
  g.lineWidth = r * 0.3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 0.8 * r);
  g.quadraticCurveTo(0.6 * r, 1.6 * r, -0.1 * r, 2.3 * r);
  g.stroke();
  gfPoly(g, [[-0.35 * r, 2.2 * r], [0.15 * r, 2.25 * r], [-0.15 * r, 2.7 * r]], '#d8d0b0', 1.2);
  gfEll(g, 0, 0.1 * r, 0.55 * r, 1.0 * r, col);
  gfEll(g, 0, 0.1 * r, 0.3 * r, 0.75 * r, belly, 0, 0);
  for (let i = 0; i < 4; i++) gfPoly(g, [[-0.1 * r, (-0.5 + i * 0.4) * r], [0.1 * r, (-0.5 + i * 0.4) * r], [0, (-0.75 + i * 0.4) * r]], '#2a3a22', 0.8);
  gfStick(g, 0, -0.7 * r, 0, -1.55 * r, r * 0.36, col);
  gfEll(g, 0, -1.75 * r, 0.3 * r, 0.42 * r, gfMix(col, 1.1));
  for (const k of [-1, 1]) {
    gfStick(g, k * 0.18 * r, -1.85 * r, k * 0.42 * r, -1.55 * r, r * 0.08, '#e8e0c8');
    gfEll(g, k * 0.13 * r, -1.9 * r, 0.06 * r, 0.06 * r, '#ffd030', 0, 0);
  }
  RKIT.saddle(g, r, s, -0.1, 0.45, 0.32);
  RKIT.rider(g, r, s, fr, -0.05, 0.62, { heavy: true, noLook: 1, w: 'lance' });
  g.restore();
  return true;
}
RF('oWR', rkWyvern);
/* Speerschleuder: Skorpion mit riesigem Speer und Kronenwimpel */
RF('oSS', (g, r, s, fr) => {
  g.save();
  g.scale(0.82, 0.82);
  gfEngine(g, r, { ...s, b: 'balli' }, fr);
  if (fr !== 5) {
    gfStick(g, 0, 0.9 * r, 0, -1.7 * r, r * 0.14, '#5a4028');
    gfPoly(g, [[0, -2.15 * r], [0.2 * r, -1.65 * r], [-0.2 * r, -1.65 * r]], '#c8ccd2', 1.2);
  }
  RKIT.banner(g, r, 0.9, 1.0, '#c04020', RFEL.gold, (x, y) => RKIT.gem(g, r, x / r, y / r, RFEL.gold, 0.12), 1.4);
  g.restore();
  return true;
});

/* ── Neue Einheiten aus „Völker schärfen“ (Aufträge B–E, 9./10.12.) – Florens, 10.12.: „Für die neuen Einheiten neue Grafiken
   erstellen“ (claude/grafik-neu-12.md). Solange die Einheit im Spiel fehlt, bleibt der Eintrag ungenutzt. ── */
/* Kapitelritter: Ordensritter mit weißer Schabracke und rotem Kreuz, Rauchfass des Kaplans */
RF('oKO', (g, r, s, fr) =>
  RKIT.mounted(g, r, { ...s, w: 'lance' }, fr, 'boar', {
    onMount: (g, r) => {
      gfEll(g, 0, 0.12 * r, 0.8 * r, 0.75 * r, '#ece6d6', 0, 1.2);
      gfStick(g, 0, -0.4 * r, 0, 0.62 * r, r * 0.16, '#a82828');
      gfStick(g, -0.5 * r, 0.05 * r, 0.5 * r, 0.05 * r, r * 0.16, '#a82828');
    },
    pre: (g, r) => RKIT.cloak(g, r, '#ece6d6', '#c9a24a', 0.9),
    post: (g, r) => {
      gfStick(g, -0.12 * r, 0.25 * r, 0.12 * r, 0.25 * r, r * 0.09, '#a82828');
      gfStick(g, 0, 0.1 * r, 0, 0.42 * r, r * 0.09, '#a82828');
      gfStick(g, -0.55 * r, -0.2 * r, -0.85 * r, 0.25 * r, r * 0.03, '#8a8a8a');
      gfEll(g, -0.85 * r, 0.32 * r, 0.13 * r, 0.13 * r, '#c9a24a', 0, 1);
      gfEll(g, -0.85 * r, 0.32 * r, 0.05 * r, 0.05 * r, '#ffd070', 0, 0);
    }
  })
);
/* Armbrustreiter: leichter Keilerreiter mit Armbrust, Bolzenköcher und Satteltaschen */
RF('oAR', (g, r, s, fr) =>
  RKIT.mounted(g, r, { ...s, w: 'xbow' }, fr, 'boar', {
    onMount: (g, r) => {
      for (const k of [-1, 1]) gfPoly(g, [[k * 0.55 * r, 0.25 * r], [k * 0.9 * r, 0.2 * r], [k * 0.88 * r, 0.62 * r], [k * 0.55 * r, 0.65 * r]], '#6a4a2c', 1);
    },
    man: { heavy: false },
    post: (g, r) => {
      gfPoly(g, [[0.3 * r, 0.15 * r], [0.52 * r, 0.1 * r], [0.6 * r, 0.62 * r], [0.38 * r, 0.66 * r]], '#5a3a22', 1);
      for (const k of [0, 1, 2]) gfStick(g, (0.36 + k * 0.07) * r, 0.14 * r, (0.38 + k * 0.07) * r, -0.08 * r, r * 0.035, '#d8d0c0');
    }
  })
);
/* Königliche Jagd: großer Keiler, grüner Jagdmantel mit Goldsaum, Jagdhorn, Federbusch, ein Hund läuft neben her */
RF('oKJ', (g, r, s, fr) => {
  g.save();
  g.translate(-1.05 * r, -0.35 * r);
  g.scale(0.42, 0.42);
  gfQuad(g, r, { ...s, ride: false }, fr, 'hound');
  g.restore();
  return RKIT.mounted(g, r, { ...s, w: 'lance' }, fr, 'boar', {
    m: 1.08,
    onMount: (g, r) => gfEll(g, 0, 0.12 * r, 0.78 * r, 0.62 * r, '#2f5a2a', 0, 1.2),
    pre: (g, r) => RKIT.cloak(g, r, '#2f5a2a', '#c9a24a', 1),
    post: (g, r) => {
      g.strokeStyle = '#c9a24a';
      g.lineWidth = r * 0.12;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(-0.55 * r, 0.2 * r, 0.28 * r, -0.4, 2.2);
      g.stroke();
      gfEll(g, -0.42 * r, 0.47 * r, 0.1 * r, 0.1 * r, '#e8c04a', 0, 1);
      RKIT.plume(g, r, '#e8e0c8', 0.7, 0.2, 0.08, 0.2);
    }
  });
});
