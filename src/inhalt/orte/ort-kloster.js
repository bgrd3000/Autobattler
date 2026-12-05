/* Autobattler · Besonderer Ort „Das Kloster der Schreiber“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('kloster', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [138, 139],
  karte: {
    n: 'Das Kloster der Schreiber',
    site: 'kloster',
    bio: 'herbst',
    d: 'Die Mönche sind geflohen, die Bibliothek ist geblieben. In einem Pult liegt eine Karte, die zu einem Drachenhort führt.',
    hills: [[40, 50, 6, 0.5, 1.4, 0], ...mir([64, 30, 6, 0.3, 1.8, -20])],
    fields: mir([16, 34, 12, 8]),
    marks: mirM(['schrein', 22, 54, 3]),
    forest: mir([70, 14, 5])
  },
  ort: {
    n: 'Das Kloster der Schreiber',
    w: 'zwei Teile der Schatzkarte für den Sieger',
    win: who => {
      if (who !== 'me') {
        who.stash.push({ type: 'st', k: 'a', q: 4 });
        return {};
      }
      const t = tmapGain(2);
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.kloster.n, ic: '🗺', t3: 'Zwei Teile der Schatzkarte', note: t };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.4 * u);
      D.rect(X - 2.4 * u, Y - 1.6 * u, 4.8 * u, 3.2 * u), D.fill('#6b4a2a', '#3a220f', 0.25);
      D.rect(X - 2 * u, Y - 1.3 * u, 1.9 * u, 2.6 * u), D.fill('#efe4c4', '#8a7a5a', 0.1);
      D.rect(X + 0.1 * u, Y - 1.3 * u, 1.9 * u, 2.6 * u), D.fill('#efe4c4', '#8a7a5a', 0.1);
      g.strokeStyle = '#7a2a2a';
      g.lineWidth = 0.12 * u;
      g.beginPath();
      g.moveTo(X + 0.4 * u, Y - 0.8 * u);
      g.lineTo(X + 1.2 * u, Y);
      g.lineTo(X + 0.6 * u, Y + 0.8 * u);
      g.stroke();
      D.circ(X + 1.2 * u, Y, 0.2 * u), D.fill('#c8323a');
    }
  },
  stimmung: { d: ['30,24,14', 0.35, 4, 0], l: [['255,230,170', 0.4, 4]], sky: ['255,200,140', 0.2], p: ['dust', ['255,240,200'], 30] }
});
