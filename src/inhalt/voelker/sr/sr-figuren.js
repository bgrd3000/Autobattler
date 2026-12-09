/* Autobattler · Sonnenreich: Figuren der seltenen Einheiten und Echsenkopf der Porträts (claude/sonnenreich.md).
   Je seltener Einheit ein Zeichner RF(Kürzel, (g, r, s, fr) => …) – Draufsicht, Blick nach −y, r = halber Körper.
   Lädt nach 48-gfx-rare.js (RKIT) und nach den Porträt-Bausteinen (CPX_ART). */

/* Porträt: Echsenkopf (halbe Breite, gespiegelt): Schuppenkamm, breite Schnauze, Auge seitlich, Zahnreihe */
CPX_ART.headLizard = { sym: 1, y: 3, L: [
  '.............ooo',
  '............oSSS',
  '..........ooSSsS',
  '........ooSSSSSS',
  '.......oSSSSsSSS',
  '......oSSSSSSSSS',
  '.....oSSSsSSSSSS',
  '.....oSSSSSSSSSS',
  '....oSSoeeSSSSSS',
  '....oSSSoSSSSSSS',
  '....osSSSSSSSSSS',
  '....osSSSSSSSSSS',
  '.....osSSSSSSSSS',
  '.....owwwwwwwwww',
  '......ozzzzzzzzz',
  '.......osSSSSSSS',
  '........oooooooo'
] };

/* Läufer-Echse als Reittier (für RKIT.mounted) */
function srkRaptor(g, r, fr, col) {
  const c = col || '#7a9a4a',
    run = fr === 1 ? 1 : fr === 2 ? -1 : 0;
  gfStick(g, 0, 0.5 * r, -run * 0.3 * r, 1.9 * r, r * 0.24, gfMix(c, 0.85));
  for (const k of [-1, 1]) gfStick(g, k * 0.32 * r, 0.25 * r, k * 0.55 * r, (0.65 + k * run * 0.25) * r, r * 0.2, gfMix(c, 0.75));
  gfEll(g, 0, 0, 0.42 * r, 0.8 * r, c);
  gfStick(g, 0, -0.55 * r, 0, -1.15 * r, r * 0.2, c);
  gfEll(g, 0, -1.3 * r, 0.2 * r, 0.32 * r, gfMix(c, 1.08));
  for (const k of [-1, 1]) gfEll(g, k * 0.1 * r, -1.35 * r, 0.05 * r, 0.05 * r, '#e8c040', 0, 0);
}
/* Feuerechsenreiter: rotbraune Läufer, Glut vor dem Maul */
RF('sFE', (g, r, s, fr) =>
  RKIT.mounted(g, r, s, fr, (g2, r2, f2) => {
    srkRaptor(g2, r2, f2, '#9a5a2a');
    gfEll(g2, 0, -1.75 * r2, 0.16 * r2, 0.2 * r2, fr === 3 || fr === 4 ? '#ffb040' : '#e8702a', 0, 0);
  }, { dy: 0.05, ry: 0.05, man: { w: 'jav' } })
);
/* Sandschleicher: Sandtuch über dem Rücken, zwei Dolche */
RF('sGS', (g, r, s, fr) =>
  RKIT.man(g, r, s, fr, { w: 'jav', heavy: false }, () => {
    gfEll(g, 0, 0.2 * r, 0.6 * r, 0.7 * r, 'rgba(216,184,120,.85)', 0, 1);
    for (const k of [-1, 1]) gfStick(g, k * 0.45 * r, 0, k * 0.65 * r, -0.6 * r, r * 0.07, '#d8d8d0');
  })
);
/* Tempelbulle: Hornechse mit vergoldeten Hörnern und Decke */
RF('sTB', (g, r, s, fr) => {
  const c = '#6a7a4a',
    walk = fr === 1 ? 1 : fr === 2 ? -1 : 0;
  gfStick(g, 0, 0.7 * r, walk * 0.2 * r, 1.6 * r, r * 0.3, gfMix(c, 0.85));
  for (const [x, y] of [[-1, -0.4], [1, -0.4], [-1, 0.5], [1, 0.5]]) gfStick(g, x * 0.45 * r, y * r, x * 0.9 * r, (y + walk * 0.15) * r, r * 0.2, gfMix(c, 0.75));
  gfEll(g, 0, 0.1 * r, 0.75 * r, 0.95 * r, c);
  gfPoly(g, [[-0.6 * r, -0.2 * r], [0.6 * r, -0.2 * r], [0.55 * r, 0.6 * r], [-0.55 * r, 0.6 * r]], '#8a3a2a', 1);
  gfPoly(g, [[-0.6 * r, -0.2 * r], [0.6 * r, -0.2 * r], [0.6 * r, -0.05 * r], [-0.6 * r, -0.05 * r]], '#e0b040');
  gfEll(g, 0, -0.9 * r, 0.8 * r, 0.32 * r, gfMix(c, 1.12), 0, 1.2);
  gfEll(g, 0, -1.15 * r, 0.32 * r, 0.32 * r, gfMix(c, 1.05));
  for (const k of [-1, 1]) gfPoly(g, [[k * 0.18 * r, -1.25 * r], [k * 0.3 * r, -1.3 * r], [k * 0.28 * r, -1.95 * r]], '#e0b040', 1);
  gfPoly(g, [[-0.07 * r, -1.4 * r], [0.07 * r, -1.4 * r], [0, -1.75 * r]], '#e0b040', 1);
  gfEll(g, 0, 0.25 * r, 0.3 * r, 0.2 * r, GF_SIDE[s.side].cl, 0, 1);
  return true;
});
/* Sonnenspiegel: Geschützgestell mit großem runden Goldspiegel, der blitzt */
RF('sSG', (g, r, s, fr) => {
  g.save();
  g.scale(0.85, 0.85);
  for (const k of [-1, 1]) gfEll(g, k * 0.95 * r, 0.4 * r, 0.2 * r, 0.5 * r, '#2a221e', 0, 1.2);
  gfPoly(g, [[-0.85 * r, -0.2 * r], [0.85 * r, -0.2 * r], [0.75 * r, 1.1 * r], [-0.75 * r, 1.1 * r]], '#6a4a2a');
  gfEll(g, 0, -0.6 * r, 0.75 * r, 0.75 * r, '#a07a3a', 0, 1.4);
  gfEll(g, 0, -0.6 * r, 0.6 * r, 0.6 * r, fr === 3 || fr === 4 ? '#fff4c0' : '#f0d060', 0, 0);
  gfEll(g, -0.2 * r, -0.8 * r, 0.16 * r, 0.12 * r, 'rgba(255,255,255,.7)', 0, 0);
  gfPoly(g, [[-0.5 * r, 0.85 * r], [0.5 * r, 0.85 * r], [0.5 * r, 1.08 * r], [-0.5 * r, 1.08 * r]], GF_SIDE[s.side].cl);
  g.restore();
  return true;
});
/* Sonnenorakel: langer Mantel, Stab mit Sonnenscheibe */
RF('sOR', (g, r, s, fr) => {
  for (let i = -3; i <= 3; i++) gfPoly(g, [[i * 0.18 * r, 0], [(i * 0.18 + 0.12) * r, 0], [(i * 0.2 + 0.06) * r, (0.95 + (i % 2) * 0.12) * r]], i % 2 ? '#8a3a2a' : '#a04a30', 1);
  return RKIT.man(g, r, s, fr, { w: '', heavy: false }, () => {
    gfStick(g, 0.45 * r, 0.4 * r, 0.6 * r, -1.3 * r, r * 0.1, '#6a4a2a');
    gfEll(g, 0.6 * r, -1.45 * r, 0.26 * r, 0.26 * r, '#e0b040', 0, 1.2);
    gfEll(g, 0.6 * r, -1.45 * r, 0.12 * r, 0.12 * r, '#fff4c0', 0, 0);
  });
});
/* Flugechse: ledrige Schwingen, langer Hals, Reiter */
RF('sFL', (g, r, s, fr) => {
  const up = RKIT.up(fr);
  g.save();
  g.scale(0.7, 0.7);
  for (const k of [-1, 1]) RKIT.bat(g, r, k, 0.35, -0.2, 2.6 * up, '#7a6a4a', '#4a3a2a');
  gfStick(g, 0, 0.6 * r, 0, 1.9 * r, r * 0.12, '#6a7a4a');
  gfEll(g, 0, 0.1 * r, 0.38 * r, 0.8 * r, '#6a7a4a');
  gfStick(g, 0, -0.6 * r, 0, -1.5 * r, r * 0.14, '#6a7a4a');
  gfEll(g, 0, -1.7 * r, 0.18 * r, 0.3 * r, '#7a8a5a');
  gfPoly(g, [[-0.05 * r, -1.95 * r], [0.05 * r, -1.95 * r], [0, -2.45 * r]], '#c8b080', 1);
  RKIT.saddle(g, r, s, 0.0, 0.3, 0.3);
  RKIT.rider(g, r, s, fr, 0.05, 0.5, { heavy: false, noLook: 1, w: 'jav' });
  g.restore();
  return true;
});
