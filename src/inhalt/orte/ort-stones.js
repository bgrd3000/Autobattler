/* Autobattler · Besonderer Ort: Sternenkrater (stones) – einer der ersten fünf Orte (Umbau Stufe 5, claude/umbau-stufe-5d.md).
   Karte, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js). Seine Belohnung regelt 33-heroes.js (Held, Artefakt
   oder Steine); die Stimmung malt er selbst (dk dunkle Schicht, lt Lichtschicht – Werkzeuge in 41-site-mood.js). */
regOrt('stones', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [118, 123],
  karte: {
    n: 'Sternenkrater',
    site: 'stones',
    bio: 'asche',
    d: 'Nachts schlug hier ein Stern ein. Der Krater glüht noch, ringsum liegen Trümmer und funkelnde Splitter – seltene Steine für den Sieger.',
    rubble: mir([31, 46, 2.2], [36, 40, 2], [45, 40, 2], [50, 46, 2.2], [24, 30, 3]),
    marks: mirM(['kristall', 18, 44, 4]),
    hills: mir([58, 24, 7, 0.2, 2, 0])
  },
  ort: { n: 'Sternenkrater', w: 'zwei seltene Steine für den Sieger' },
  /* Sternenkrater: Nacht, der Krater glüht, Splitter funkeln über das Feld */
  stimmung: {
    dk: (g, W, H, X, Y, u) => moodDark(g, W, H, X, Y, 3 * u, 12 * u, '6,10,34', 0.62),
    lt: (g, W, H, X, Y, u) => {
      moodGlow(g, X, Y, 9 * u, '150,140,255', 0.45);
      moodGlow(g, X, Y, 4 * u, '200,240,255', 0.6);
      const r = moodRnd(23),
        C = ['200,160,255', '130,210,255', '255,224,120', '255,140,160'];
      for (let i = 0; i < 70; i++) {
        const a = r() * 7,
          d = (4 + r() * r() * 40) * u,
          x = X + Math.cos(a) * d * 0.9,
          y = Y + Math.sin(a) * d * 1.1;
        moodGlow(g, x, y, (0.5 + r() * 0.9) * u, C[i % 4], 0.7);
      }
    }
  }
});
