/* Autobattler · Besonderer Ort „Der Galgenhügel“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('galgen', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [142, 143],
  karte: {
    n: 'Der Galgenhügel',
    site: 'galgen',
    bio: 'heide',
    d: 'Auf dem kahlen Hügel steht der alte Galgen. Das Beil des Henkers lehnt daran – niemand wagt, es zu berühren.',
    hills: [[40, 50, 8, 0.8, 1.2, 0]],
    marks: mirM(['obelisk', 20, 36, 2.5]),
    swamp: mir([66, 34, 4]),
    forest: mir([4, 46, 5, 1.6, 70])
  },
  ort: {
    n: 'Der Galgenhügel',
    w: 'das Henkersbeil für den Sieger',
    ar: ['xGA', 'Henkersbeil', { atk: 4 }, { dread: 1 }, 'LI', '#8a8f98', 'w'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 1.6 * u);
      D.rect(X - 2.6 * u, Y - 0.2 * u, 0.5 * u, 1.4 * u), D.fill('#3a2a1e');
      D.rect(X - 2.6 * u, Y - 5 * u, 0.5 * u, 5 * u), D.fill('#4a3424', '#1a120a', 0.12);
      D.rect(X - 2.6 * u, Y - 5 * u, 4.4 * u, 0.5 * u), D.fill('#4a3424', '#1a120a', 0.12);
      g.strokeStyle = '#a89a70';
      g.lineWidth = 0.15 * u;
      g.beginPath();
      g.moveTo(X + 1.4 * u, Y - 4.5 * u);
      g.lineTo(X + 1.4 * u, Y - 2.6 * u);
      g.arc(X + 1.4 * u, Y - 2.1 * u, 0.5 * u, -Math.PI / 2, Math.PI * 1.5);
      g.stroke();
      D.poly([[X + 0.2, Y + 0.6], [X + 1.6, Y - 0.6], [X + 2.2, Y + 0.4], [X + 1.2, Y + 1.2]], u, X, Y), D.fill('#c8ced6', '#4e5660', 0.12);
    }
  },
  stimmung: { d: ['18,16,26', 0.55, 3, 0], l: [['200,210,230', 0.25, 5]], sky: ['170,60,70', 0.26], p: ['fog', ['190,190,210'], 16] }
});
