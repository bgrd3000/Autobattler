/* Autobattler · Besonderer Ort „Die Hütte der Kräuterhexe“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('hexe', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [134, 135],
  karte: {
    n: 'Die Hütte der Kräuterhexe',
    site: 'hexe',
    bio: 'herbst',
    d: 'Mitten im Herbstwald steht eine schiefe Hütte, aus deren Kessel es seit hundert Jahren dampft. Die Hexe ist fort. Ihre Vorräte nicht.',
    forest: mir([6, 40, 9, 2, 80], [26, 30, 5], [58, 16, 7, 1.6, 10], [70, 46, 4]),
    swamp: mir([28, 44, 2.6])
  },
  ort: {
    n: 'Die Hütte der Kräuterhexe',
    w: 'drei edle Rohstoffe (Güte 5) und ein seltener Stein für den Sieger',
    win: who => {
      const L = [0, 1, 2].map(() => ({ type: 'st', k: ['u', 'a', 'k'][rnd(3)], q: 5 })),
        r = { type: 'st', k: ESR[rnd(ESR.length)], q: 2 };
      (who === 'me' ? S.stash : who.stash).push(...L, r);
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.hexe.n, items: [...L, r], t3: [...L, r].map(stName).join(', '), note: 'Alles liegt im Lager.' };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3 * u, 2.4 * u);
      D.circ(X, Y, 2.4 * u), D.fill('#2a2622', '#111', 0.3);
      D.circ(X, Y, 1.8 * u), D.fill('#5ab04a');
      D.circ(X - 0.5 * u, Y - 0.4 * u, 0.4 * u), D.fill('#a8f08a');
      D.circ(X + 0.6 * u, Y + 0.3 * u, 0.3 * u), D.fill('#a8f08a');
      [[-2.6, 1.6], [2.6, 1.6], [0, -2.6]].forEach(([dx, dy]) => (D.circ(X + dx * u, Y + dy * u, 0.5 * u), D.fill('#ff8a2f')));
    }
  },
  stimmung: { d: ['14,26,12', 0.6, 2.5, 9], l: [['140,255,110', 0.5, 4]], p: ['fog', ['180,230,170'], 20] }
});
