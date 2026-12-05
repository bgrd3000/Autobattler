/* Autobattler · Besonderer Ort „Das Glasmeer“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('glas', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [158, 159],
  karte: {
    n: 'Das Glasmeer',
    site: 'glas',
    bio: 'wueste',
    d: 'Ein Blitzschlag schmolz hier die Dünen zu Glas. In den Splittern stecken Steine, die man sonst nirgends findet.',
    rubble: mir([26, 42, 2.6], [54, 44, 2.2], [40, 34, 2]),
    hills: mir([10, 30, 8, 0.5, 2, 20], [70, 56, 6, 0.4, 1.4, 0])
  },
  ort: {
    n: 'Das Glasmeer',
    w: 'zwei seltene Steine (Güte 3) und edler Kristall für den Sieger',
    win: who => {
      const L = [0, 1].map(() => ({ type: 'st', k: ESR[rnd(ESR.length)], q: 3 })),
        k = { type: 'st', k: 'k', q: 6 };
      (who === 'me' ? S.stash : who.stash).push(...L, k);
      if (who === 'me') L.forEach(s => (S.col[s.k] = (S.col[s.k] || 0) + 1));
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.glas.n, items: [...L, k], t3: [...L, k].map(stName).join(', '), note: 'Alles liegt im Lager.' };
    },
    draw: (g, X, Y, u, D) => {
      [[-1.6, -0.8, '#a8e0ff'], [1.2, -1.4, '#d0f0ff'], [0.4, 1, '#88c8f0'], [-1, 1.6, '#c0e8ff'], [2, 0.8, '#e0f8ff']].forEach(([dx, dy, c]) => {
        D.poly([[X + dx * u, Y + (dy - 1.4) * u], [X + (dx + 0.9) * u, Y + dy * u], [X + dx * u, Y + (dy + 0.8) * u], [X + (dx - 0.9) * u, Y + dy * u]], 1, 0, 0);
        D.fill(c, '#ffffff', 0.1);
      });
    }
  },
  stimmung: { d: ['10,16,30', 0.5, 4, 16], l: [['190,235,255', 0.5, 8]], p: ['spark', ['200,240,255', '255,255,255', '160,210,255'], 90] }
});
