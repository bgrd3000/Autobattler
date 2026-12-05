/* Autobattler · Besonderer Ort „Halle der Wilden Jagd“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('jagd', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [136, 137],
  karte: {
    n: 'Halle der Wilden Jagd',
    site: 'jagd',
    bio: 'herbst',
    d: 'Ein Jagdhaus aus schwarzen Stämmen, an den Wänden Geweihe von Tieren, die es nicht mehr gibt. Auf dem Ehrenplatz liegt das Horn der Jagd.',
    forest: mir([2, 34, 8, 2.4, 90], [62, 26, 6], [20, 22, 5], [34, 40, 3]),
    hills: mir([68, 50, 6, 0.4, 1.4, 0])
  },
  ort: {
    n: 'Halle der Wilden Jagd',
    w: 'das Horn der Wilden Jagd für den Sieger',
    ar: ['xJA', 'Horn der Wilden Jagd', { ini: 2, atk: 2 }, { hunt: 3 }, 'GE', '#c48a52', 'b'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.6 * u, 2.4 * u);
      D.rect(X - 3.4 * u, Y - 2 * u, 6.8 * u, 4 * u), D.fill('#3a2a1e', '#1a120a', 0.3);
      for (let i = -1; i <= 1; i += 2) {
        g.strokeStyle = '#e8dcc0';
        g.lineWidth = 0.3 * u;
        g.beginPath();
        g.moveTo(X, Y - 0.6 * u);
        g.quadraticCurveTo(X + i * 2.6 * u, Y - 1.2 * u, X + i * 3 * u, Y - 3.6 * u);
        g.moveTo(X + i * 1.6 * u, Y - 1 * u);
        g.lineTo(X + i * 2 * u, Y - 2.6 * u);
        g.stroke();
      }
      D.circ(X, Y - 0.4 * u, 0.8 * u), D.fill('#c48a52', '#5a3a1e', 0.15);
    }
  },
  stimmung: { d: ['24,14,8', 0.55, 3, 10], l: [['255,180,100', 0.4, 4]], p: ['ember', ['255,170,80'], 24] }
});
