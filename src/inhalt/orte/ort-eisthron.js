/* Autobattler · Besonderer Ort „Der Eisthron“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('eisthron', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [144, 145],
  karte: {
    n: 'Der Eisthron',
    site: 'eisthron',
    bio: 'winter',
    d: 'Auf einem gefrorenen See steht ein Thron aus blauem Eis. Die Krone darauf ist kalt genug, um Stahl zu sprengen.',
    lakes: mir([18, 38, 6, 4, 1.6], [60, 30, 4, 3, 1.4]),
    hills: mir([6, 60, 8, 0.6, 1.4, 0]),
    forest: mir([70, 50, 4])
  },
  ort: {
    n: 'Der Eisthron',
    w: 'die Eiskrone für den Sieger',
    ar: ['xEI', 'Eiskrone', { arm: 3, hp: 8 }, { freeze: 1 }, 'GE', '#9fd8ff', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.4 * u);
      D.poly([[X - 2.6, Y + 1.8], [X - 2.6, Y - 1.4], [X - 1.6, Y - 3.6], [X - 0.6, Y - 1.8], [X, Y - 4.4], [X + 0.6, Y - 1.8], [X + 1.6, Y - 3.6], [X + 2.6, Y - 1.4], [X + 2.6, Y + 1.8]], u, X, Y), D.fill('#bfe6ff', '#4a7a9a', 0.2);
      D.rect(X - 1.6 * u, Y - 0.6 * u, 3.2 * u, 2 * u), D.fill('#8ac8f0');
      D.poly([[X - 0.9, Y - 0.2], [X - 0.9, Y - 1.1], [X - 0.45, Y - 0.6], [X, Y - 1.3], [X + 0.45, Y - 0.6], [X + 0.9, Y - 1.1], [X + 0.9, Y - 0.2]], u, X, Y), D.fill('#e8f6ff', '#4a7a9a', 0.1);
    }
  },
  stimmung: { d: ['14,30,56', 0.45, 3, 12], l: [['180,230,255', 0.5, 6]], p: ['snow', ['240,250,255'], 90] }
});
