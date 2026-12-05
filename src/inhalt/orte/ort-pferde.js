/* Autobattler · Besonderer Ort „Die Tränke der Wildpferde“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('pferde', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [152, 153],
  karte: {
    n: 'Die Tränke der Wildpferde',
    site: 'pferde',
    bio: 'steppe',
    d: 'An einem Wasserloch in der Steppe sammelt sich jeden Abend eine Herde wilder Pferde. Wer hier siegt, kann sie zähmen.',
    lakes: mir([28, 42, 3, 2.4, 1.2]),
    hills: mir([66, 28, 7, 0.3, 2, 20], [8, 60, 6, 0.3, 1.6, 0])
  },
  ort: {
    n: 'Die Tränke der Wildpferde',
    w: 'Reiterei und zwei Pferde für den Sieger',
    win: who => {
      const f = who === 'me' ? S.fac : who.fac,
        t = evBasic(f, 'reiter') || evBasic(f, 'leicht');
      const P = [0, 1].map(() => ({ type: 'st', k: 'o', q: 3 }));
      (who === 'me' ? S.stash : who.stash).push(...P);
      if (t) (who === 'me' ? S.units : who.units).push(who === 'me' ? mk(t) : mk(t, ''));
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.pferde.n, ic: t ? unitIcon(t) : '', items: P, t3: `${t ? U[t].n + ' und ' : ''}2 Pferde (Güte 3)`, note: 'Die Reiter stehen in deiner Reserve, die Pferde im Lager.' };
    },
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y, 3 * u, 2 * u), D.fill('#4a90b0', '#2a5a70', 0.2);
      [[-3.2, -1.6, 0.4], [3, -1.2, -0.3], [-2.6, 2.2, -0.2], [2.8, 2, 0.5]].forEach(([dx, dy, r]) => {
        g.save();
        g.translate(X + dx * u, Y + dy * u);
        g.rotate(r);
        D.ell(0, 0, 1.2 * u, 0.5 * u), D.fill('#7a5232', '#3a220f', 0.1);
        D.ell(1.2 * u, -0.2 * u, 0.5 * u, 0.3 * u), D.fill('#7a5232');
        g.restore();
      });
    }
  },
  stimmung: { d: ['30,24,14', 0.22, 5, 0], l: [['150,220,255', 0.35, 4]], sky: ['255,190,110', 0.24], p: ['dust', ['230,210,170'], 40] }
});
