/* Autobattler · Besonderer Ort „Quelle der Jugend“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('quelle', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [124, 125],
  karte: {
    n: 'Quelle der Jugend',
    site: 'quelle',
    bio: 'bluete',
    d: 'Blühende Wiesen um eine klare Quelle, gefasst in alten Marmor. Wer aus ihr trinkt, heißt es, altert nie.',
    lakes: mir([16, 40, 4, 3, 1.4]),
    forest: mir([4, 30, 5, 1.6, 60], [60, 22, 4]),
    hills: mir([66, 40, 6, 0.3, 1.6, 20])
  },
  ort: {
    n: 'Quelle der Jugend',
    w: 'der Kelch der Quelle für den Sieger',
    ar: ['xQU', 'Kelch der Quelle', { hp: 12, arm: 1 }, { mend: 3 }, 'KL', '#9fe8d0', 'a'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.ell(X, Y, 4 * u, 3 * u), D.fill('#d8d4cc', '#7a766e', 0.3);
      D.ell(X, Y, 3 * u, 2.2 * u), D.fill('#4fb0c8', '#2a6a7a', 0.2);
      D.ell(X - 0.8 * u, Y - 0.6 * u, 1.2 * u, 0.6 * u), D.fill('rgba(255,255,255,0.35)');
      D.circ(X, Y - 0.3 * u, 0.7 * u), D.fill('#f2c64c', '#7a5a14', 0.15);
    }
  },
  stimmung: { d: ['20,40,30', 0.22, 4, 0], l: [['180,255,230', 0.42, 6], ['255,240,190', 0.4, 2.5]], p: ['mote', ['220,255,240', '255,240,200'], 40] }
});
