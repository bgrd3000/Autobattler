/* Autobattler · Besonderer Ort: Wachtturm im Abendrot (hero) – einer der ersten fünf Orte (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Karte, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js). Seine Belohnung regelt 33-heroes.js (Held, Artefakt
   oder Steine); die Stimmung malt er selbst (dk dunkle Schicht, lt Lichtschicht – Werkzeuge in 41-site-mood.js). */
regOrt('hero', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [115, 120],
  karte: {
    n: 'Wachtturm im Abendrot',
    site: 'hero',
    d: 'Ein Hügel mit dem Lagerfeuer eines einsamen Kriegers, im roten Licht der sinkenden Sonne. Wer den Hügel nimmt, gewinnt einen Gefährten.',
    hills: [[40, 50, 8, 0.9, 1.5, 0], ...mir([14, 30, 6, 0.2, 2, 20])],
    ruins: mir([30, 44, 2.2]),
    forest: mir([4, 26, 5, 1.8, 80], [70, 40, 3]),
    marks: mirM(['turm', 18, 56, 4])
  },
  ort: { n: 'Wartender Held', w: 'ein Held schließt sich dem Sieger an' },
  /* Wachtturm im Abendrot: warmes Licht von links oben, Schatten nach rechts unten, Feuerschein am Lager */
  stimmung: {
    dk: (g, W, H) => {
      const gr = g.createLinearGradient(0, 0, W, H);
      gr.addColorStop(0, 'rgba(80,20,30,0.2)');
      gr.addColorStop(0.5, 'rgba(70,20,44,0.42)');
      gr.addColorStop(1, 'rgba(26,10,40,0.66)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    },
    lt: (g, W, H, X, Y, u) => {
      const gr = g.createLinearGradient(0, 0, W * 0.8, H * 0.8);
      gr.addColorStop(0, 'rgba(255,96,40,0.26)');
      gr.addColorStop(0.6, 'rgba(255,80,40,0.08)');
      gr.addColorStop(1, 'rgba(255,110,50,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      moodGlow(g, X + 1.8 * u, Y + 1.2 * u, 7 * u, '255,150,60', 0.6);
    }
  }
});
