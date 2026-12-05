/* Autobattler · Besonderer Ort: Gruftfeld (crown) – einer der ersten fünf Orte (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Karte, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js). Seine Belohnung regelt 33-heroes.js (Held, Artefakt
   oder Steine); die Stimmung malt er selbst (dk dunkle Schicht, lt Lichtschicht – Werkzeuge in 41-site-mood.js). */
regOrt('crown', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [116, 121],
  karte: {
    n: 'Gruftfeld',
    site: 'crown',
    bio: 'heide',
    d: 'Ein vergessener Friedhof der Gruftkönige. Kalter Nebel liegt zwischen den Grabsteinen, in der Mitte steht die offene Gruft.',
    marks: [['friedhof', 40, 50, 8, 0], ...mirM(['obelisk', 26, 34, 3], ['friedhof', 14, 28, 5, 90])],
    swamp: mir([12, 62, 3], [64, 30, 2.4]),
    forest: mir([2, 40, 5, 2, 90])
  },
  ort: { n: 'Krone in der Gruft', w: 'die Krone der Gruftkönige für den Sieger', ar: ['xCR', 'Krone der Gruftkönige', { arm: 2, hp: 10 }, { dread: 1 }, 'GE', '#f2c64c'] },
  /* Gruftfeld: kaltes Blau, Bodennebel, fahles Leuchten aus der Gruft */
  stimmung: {
    dk: (g, W, H, X, Y, u) => {
      moodDark(g, W, H, X, Y, 1 * u, 6 * u, '14,24,52', 0.48);
      const r = moodRnd(11);
      for (let i = 0; i < 26; i++) {
        const x = r() * W,
          y = r() * H,
          rr = (5 + r() * 9) * u;
        const gr = g.createRadialGradient(x, y, 0, x, y, rr);
        gr.addColorStop(0, 'rgba(200,214,232,0.2)');
        gr.addColorStop(1, 'rgba(200,214,232,0)');
        g.fillStyle = gr;
        g.save();
        g.translate(x, y);
        g.scale(1.8, 1);
        g.translate(-x, -y);
        g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
        g.restore();
      }
    },
    lt: (g, W, H, X, Y, u) => {
      moodGlow(g, X, Y, 6 * u, '150,255,190', 0.4);
      moodGlow(g, X, Y - 0.6 * u, 2.5 * u, '255,224,120', 0.5);
    }
  }
});
