/* Autobattler · Besonderer Ort „Die Moorlaterne“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('laterne', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [140, 141],
  karte: {
    n: 'Die Moorlaterne',
    site: 'laterne',
    bio: 'heide',
    d: 'Mitten im Moor brennt eine Laterne, die niemand angezündet hat. Wer sie trägt, findet jeden Weg – und wird nicht gesehen.',
    swamp: mir([20, 44, 5], [58, 40, 4], [10, 62, 4], [34, 32, 3]),
    forest: mir([70, 22, 4, 1.4, 30])
  },
  ort: {
    n: 'Die Moorlaterne',
    w: 'die Moorlaterne für den Sieger',
    ar: ['xLA', 'Moorlaterne', { hp: 6, ini: 1 }, { shade: 1 }, 'MA', '#b8f080', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 1.6 * u, 1.2 * u);
      D.rect(X - 0.15 * u, Y - 4 * u, 0.3 * u, 4.2 * u), D.fill('#3a2a1e');
      D.rect(X - 0.9 * u, Y - 3.8 * u, 1.8 * u, 0.25 * u), D.fill('#3a2a1e');
      D.circ(X + 0.8 * u, Y - 2.8 * u, 0.8 * u), D.fill('#d8ff9a', '#4a6a2a', 0.15);
      D.circ(X + 0.8 * u, Y - 2.8 * u, 0.35 * u), D.fill('#ffffff');
    }
  },
  stimmung: { d: ['10,22,14', 0.62, 2, 8], l: [['200,255,140', 0.55, 4], ['255,255,220', 0.5, 1.2]], p: ['fog', ['190,220,190'], 26] }
});
