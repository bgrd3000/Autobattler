/* Autobattler · Besonderer Ort „Der Mammutfriedhof“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('mammut', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [146, 147],
  karte: {
    n: 'Der Mammutfriedhof',
    site: 'mammut',
    bio: 'winter',
    d: 'Hier sind die letzten Mammuts gestorben. Ihre Stoßzähne ragen aus dem Schnee wie Rippen eines Riesen.',
    hills: mir([20, 40, 7, 0.4, 1.6, 30], [64, 44, 6, 0.3, 1.4, 0]),
    rubble: mir([32, 40, 2], [48, 38, 1.8]),
    forest: mir([4, 26, 6, 1.4, 80])
  },
  ort: {
    n: 'Der Mammutfriedhof',
    w: 'die Stoßzahn-Standarte für den Sieger',
    ar: ['xMA', 'Stoßzahn-Standarte', { hp: 10, arm: 1 }, { steady: 1, fear: 1 }, 'GE', '#efe4c4', 'b'],
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y + 0.4 * u, 3 * u, 1.6 * u), D.fill('#c8c2b8', '#7a746a', 0.2);
      g.strokeStyle = '#f2ead8';
      g.lineWidth = 0.6 * u;
      g.lineCap = 'round';
      for (const i of [-1, 1]) {
        g.beginPath();
        g.moveTo(X + i * 1.2 * u, Y);
        g.quadraticCurveTo(X + i * 4 * u, Y - 0.6 * u, X + i * 2.6 * u, Y - 4 * u);
        g.stroke();
      }
      g.lineCap = 'butt';
    }
  },
  stimmung: { d: ['20,30,44', 0.38, 4, 0], l: [['230,240,255', 0.3, 5]], p: ['snow', ['240,250,255'], 70] }
});
