/* Autobattler · Besonderer Ort „Das Grab der Sandkönigin“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('koenigin', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [156, 157],
  karte: {
    n: 'Das Grab der Sandkönigin',
    site: 'koenigin',
    bio: 'wueste',
    d: 'In einer Oase liegt das Grab einer Königin, die die Zeit anhalten konnte. Ihr Stundenglas rinnt noch immer.',
    lakes: mir([22, 36, 3.6, 2.6, 1.4]),
    forest: mir([28, 30, 2.6], [16, 42, 2.4]),
    hills: mir([66, 50, 7, 0.4, 1.8, 10])
  },
  ort: {
    n: 'Das Grab der Sandkönigin',
    w: 'das Stundenglas der Sandkönigin für den Sieger',
    ar: ['xSQ', 'Stundenglas der Sandkönigin', { ini: 3, hp: 6 }, { rewind: 3 }, 'MA', '#f0d090', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.2 * u);
      D.rect(X - 2.6 * u, Y - 1.8 * u, 5.2 * u, 3.6 * u), D.fill('#c8a870', '#6a5230', 0.3);
      D.rect(X - 0.8 * u, Y - 1.4 * u, 1.6 * u, 0.3 * u), D.fill('#7a5a14');
      D.rect(X - 0.8 * u, Y + 1.1 * u, 1.6 * u, 0.3 * u), D.fill('#7a5a14');
      D.poly([[X - 0.6, Y - 1.1], [X + 0.6, Y - 1.1], [X, Y], [X + 0.6, Y + 1.1], [X - 0.6, Y + 1.1], [X, Y]], u, X, Y), D.fill('rgba(220,240,255,0.8)', '#6a8aa0', 0.08);
      D.poly([[X - 0.35, Y + 1.05], [X + 0.35, Y + 1.05], [X, Y + 0.5]], u, X, Y), D.fill('#f0d090');
    }
  },
  stimmung: { d: ['26,18,30', 0.45, 3, 0], l: [['255,230,160', 0.45, 5]], sky: ['120,90,200', 0.22], p: ['dust', ['240,220,170'], 40] }
});
