/* Autobattler · Besonderer Ort „Die gefrorene Armee“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('eisheer', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [148, 149],
  karte: {
    n: 'Die gefrorene Armee',
    site: 'eisheer',
    bio: 'winter',
    d: 'Ein ganzes Regiment, erstarrt im Eis mitten im Angriff. Man sagt, wer die Schlacht hier gewinnt, taut es auf – und es folgt ihm.',
    lakes: [[40, 50, 9, 5, 2], ...mir([12, 36, 4, 3, 1.4])],
    forest: mir([62, 20, 6, 1.6, 0], [74, 44, 4])
  },
  ort: {
    n: 'Die gefrorene Armee',
    w: 'ein erfahrenes Regiment taut auf und folgt dem Sieger',
    win: who => {
      const f = who === 'me' ? S.fac : who.fac,
        t = site2Best(f);
      if (!t) return null;
      const x = who === 'me' ? mk(t) : mk(t, '');
      if (x.s != null) x.s = Math.max(x.s || 1, 2);
      (who === 'me' ? S.units : who.units).push(x);
      return { gen: 1, kick: 'Eine Entdeckung', h: SITE2.eisheer.n, ic: unitIcon(t), t3: `${U[t].n} ★★`, note: `${roleName(t)}, zwei Sterne. Steht in deiner Reserve.` };
    },
    draw: (g, X, Y, u, D) => {
      D.ell(X, Y, 4 * u, 2.6 * u), D.fill('rgba(190,230,255,0.85)', '#6a9ab8', 0.25);
      for (let i = 0; i < 12; i++) {
        const x = X + ((i % 4) - 1.5) * 1.5 * u,
          y = Y + (Math.floor(i / 4) - 1) * 1.2 * u;
        D.circ(x, y, 0.45 * u), D.fill('#5a6a7a', '#2a3a4a', 0.1);
        D.rect(x - 0.08 * u, y - 1.4 * u, 0.16 * u, 1.3 * u), D.fill('#8a9aa8');
      }
      D.ell(X - 1.6 * u, Y - 1 * u, 1.6 * u, 0.6 * u), D.fill('rgba(255,255,255,0.35)');
    }
  },
  stimmung: { d: ['12,24,48', 0.52, 3, 14], l: [['150,210,255', 0.5, 8]], p: ['snow', ['230,245,255'], 60] }
});
