/* Autobattler · Besonderer Ort „Der versunkene Tempel“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('tempel', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [154, 155],
  karte: {
    n: 'Der versunkene Tempel',
    site: 'tempel',
    bio: 'wueste',
    d: 'Nur das Dach ragt noch aus dem Sand. Darunter schläft ein goldener Skarabäus, der Tote zurückruft.',
    marks: [['pyramide', 40, 50, 6, 0], ...mirM(['obelisk', 24, 38, 2.5])],
    rubble: mir([58, 34, 2.4], [12, 46, 2]),
    hills: mir([68, 54, 8, 0.4, 1.8, 0])
  },
  ort: {
    n: 'Der versunkene Tempel',
    w: 'der goldene Skarabäus für den Sieger',
    ar: ['xTE', 'Goldener Skarabäus', { hp: 8, ini: 1 }, { rebirth: 1 }, 'MA', '#ffd75a', 'a'],
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y, 1.6 * u, 2 * u), D.fill('#e0b040', '#7a5a14', 0.2);
      D.ell(X, Y - 2.2 * u, 0.8 * u, 0.6 * u), D.fill('#c89a30', '#7a5a14', 0.15);
      g.strokeStyle = '#7a5a14';
      g.lineWidth = 0.12 * u;
      g.beginPath();
      g.moveTo(X, Y - 2 * u);
      g.lineTo(X, Y + 2 * u);
      g.stroke();
      [-1, 1].forEach(i => (D.ell(X + i * 2 * u, Y - 0.6 * u, 1.2 * u, 0.4 * u), D.fill('rgba(255,230,140,0.6)')));
    }
  },
  stimmung: { d: ['30,20,6', 0.4, 3, 12], l: [['255,220,110', 0.55, 6]], p: ['dust', ['255,230,170'], 50] }
});
