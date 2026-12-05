/* Autobattler · Besonderer Ort „Der Obsidianaltar“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('obsidian', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [162, 163],
  karte: {
    n: 'Der Obsidianaltar',
    site: 'obsidian',
    bio: 'asche',
    d: 'Ein Altar aus schwarzem Glas auf erkalteter Lava. Darauf liegt eine Klinge, die jede Rüstung durchschneidet.',
    ash: [[40, 50, 12], ...mir([16, 30, 6])],
    lava: mir([28, 36, 1.8], [64, 56, 2.2]),
    hills: mir([8, 60, 6, 0.5, 1.4, 0])
  },
  ort: {
    n: 'Der Obsidianaltar',
    w: 'die Obsidianklinge für den Sieger',
    ar: ['xOB', 'Obsidianklinge', { atk: 5 }, { pierceM: 1 }, 'LI', '#3a3040', 'w'],
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.4 * u, 2.4 * u);
      D.rect(X - 3 * u, Y - 2 * u, 6 * u, 4 * u), D.fill('#1a1620', '#000', 0.3);
      D.rect(X - 2.6 * u, Y - 1.6 * u, 2 * u, 1.2 * u), D.fill('rgba(160,120,220,0.25)');
      g.save();
      g.translate(X, Y);
      g.rotate(0.5);
      D.poly([[-0.3, 1.6], [0, -2.6], [0.3, 1.6]], u, 0, 0), D.fill('#2a2030', '#b48cff', 0.12);
      D.rect(-1 * u, 1.4 * u, 2 * u, 0.4 * u), D.fill('#8a6ab8');
      g.restore();
    }
  },
  stimmung: { d: ['10,4,16', 0.62, 2.5, 10], l: [['180,120,255', 0.45, 5]], p: ['ember', ['200,140,255'], 30] }
});
