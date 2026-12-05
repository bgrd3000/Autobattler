/* Autobattler · Besonderer Ort „Der Königsstein“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('koenig', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [128, 129],
  karte: {
    n: 'Der Königsstein',
    site: 'koenig',
    d: 'Auf diesem Hügel wurden die alten Könige gekrönt. Der Stein trägt noch den Abdruck ihrer Füße – und ihren Mantel.',
    hills: [[40, 50, 7, 0.7, 1.3, 0], ...mir([14, 34, 6, 0.3, 1.6, 40])],
    marks: mirM(['statue', 26, 40, 3]),
    hedges: [[8, 40, 26, 40], [72, 60, 54, 60]],
    fields: mir([62, 30, 12, 7])
  },
  ort: {
    n: 'Der Königsstein',
    w: 'der Mantel der alten Könige für den Sieger',
    ar: ['xKO', 'Mantel der alten Könige', { arm: 2, hp: 10 }, { holy: 1 }, 'GE', '#f2c64c', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.4 * u, 2.4 * u);
      D.rect(X - 3 * u, Y - 2 * u, 6 * u, 4 * u), D.fill('#9a958a', '#4e4a43', 0.3);
      D.rect(X - 2.2 * u, Y - 1.3 * u, 4.4 * u, 2.6 * u), D.fill('#b5b0a4');
      D.ell(X - 0.8 * u, Y, 0.6 * u, 1 * u), D.fill('#7a766e');
      D.ell(X + 0.8 * u, Y, 0.6 * u, 1 * u), D.fill('#7a766e');
      D.poly([[X - 1.4, Y - 2.6], [X - 1.4, Y - 3.8], [X - 0.7, Y - 3.2], [X, Y - 4.2], [X + 0.7, Y - 3.2], [X + 1.4, Y - 3.8], [X + 1.4, Y - 2.6]], u, X, Y), D.fill('#f2c64c', '#7a5a14', 0.15);
    }
  },
  stimmung: { d: ['40,30,10', 0.3, 4, 0], l: [['255,224,140', 0.45, 6]], sky: ['255,210,120', 0.22] }
});
