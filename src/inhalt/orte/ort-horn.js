/* Autobattler · Besonderer Ort: Hügelgrab der Ahnen (horn) – einer der ersten fünf Orte (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Karte, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js). Seine Belohnung regelt 33-heroes.js (Held, Artefakt
   oder Steine); die Stimmung malt er selbst (dk dunkle Schicht, lt Lichtschicht – Werkzeuge in 41-site-mood.js). */
regOrt('horn', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [117, 122],
  karte: {
    n: 'Hügelgrab der Ahnen',
    site: 'horn',
    bio: 'heide',
    d: 'Ein flacher Grabhügel in der Heide, umringt von alten Steinkreisen. In der Dämmerung glüht das Horn der Ahnen auf seiner Kuppe.',
    hills: [[40, 50, 6, 0.6, 1.2, 0], ...mir([62, 28, 6, 0.2, 2, 30])],
    marks: mirM(['steinkreis', 16, 32, 5]),
    forest: mir([70, 52, 3.4], [6, 70, 4, 1.6, 60])
  },
  ort: { n: 'Horn im Hügelgrab', w: 'das Horn der Ahnen für den Sieger', ar: ['xHO', 'Horn der Ahnen', { hp: 8, ini: 1 }, { holy: 1 }, 'GE', '#e8dcc0'] },
  /* Hügelgrab: Dämmerung (violett zum Rand, Bernstein am Horizont), das Horn glüht auf der Kuppe */
  stimmung: {
    dk: (g, W, H, X, Y, u) => moodDark(g, W, H, X, Y, 3 * u, 0.55 * H, '40,24,64', 0.42),
    lt: (g, W, H, X, Y, u) => {
      const gr = g.createLinearGradient(0, 0, 0, H * 0.45);
      gr.addColorStop(0, 'rgba(255,170,80,0.26)');
      gr.addColorStop(1, 'rgba(255,170,80,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      moodGlow(g, X + 2 * u, Y - 1 * u, 3.5 * u, '255,206,110', 0.32);
    }
  }
});
