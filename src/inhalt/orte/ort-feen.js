/* Autobattler · Besonderer Ort „Der Feenring“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('feen', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [126, 127],
  karte: {
    n: 'Der Feenring',
    site: 'feen',
    bio: 'bluete',
    d: 'Ein Kreis aus Pilzen und Glockenblumen auf einer Lichtung. Nachts tanzen hier Lichter – und manchmal bleibt etwas zurück.',
    forest: mir([10, 44, 7, 1.4, 80], [56, 24, 5], [30, 30, 3]),
    hills: mir([70, 60, 6, 0.3, 1.4, 0])
  },
  ort: {
    n: 'Der Feenring',
    w: 'das Banner des Feenvolks für den Sieger',
    ar: ['xFE', 'Banner des Feenvolks', { ini: 2, hp: 6 }, { dodge: 0.2 }, 'GE', '#d9a8ff', 'b'],
    draw: (g, X, Y, u, D) => {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2,
          x = X + Math.cos(a) * 3.6 * u,
          y = Y + Math.sin(a) * 2.8 * u;
        D.ell(x + 0.3 * u, y + 0.3 * u, 0.7 * u, 0.5 * u), D.fill('rgba(0,0,0,0.3)');
        D.circ(x, y, 0.65 * u), D.fill(i % 3 ? '#e8e0f0' : '#c0504a', '#5a4a5a', 0.12);
        D.circ(x - 0.2 * u, y - 0.2 * u, 0.15 * u), D.fill('#ffffff');
      }
      D.circ(X, Y, 0.9 * u), D.fill('#e8c8ff', '#7a5a9a', 0.12);
    }
  },
  stimmung: { d: ['30,16,50', 0.5, 3, 14], l: [['220,170,255', 0.45, 6]], p: ['spark', ['230,190,255', '190,230,255', '255,220,250'], 80] }
});
