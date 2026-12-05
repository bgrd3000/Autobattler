/* Autobattler · Besonderer Ort „Die verlassene Kaserne“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('kaserne', {
  /* feste Plätze in MAPS: [normale Karte, große Karte] */
  nr: [130, 131],
  karte: {
    n: 'Die verlassene Kaserne',
    site: 'kaserne',
    d: 'Ein Grenzfort, dessen Besatzung nie abgezogen wurde. Im Keller wartet ein ganzes Regiment – vergessen, aber nicht vergangen.',
    ruins: [[40, 50, 7], ...mir([20, 36, 4])],
    rubble: mir([30, 44, 2.4], [54, 40, 2]),
    forest: mir([4, 60, 6, 1.6, 90], [70, 20, 5]),
    marks: mirM(['turm', 22, 50, 3])
  },
  ort: {
    n: 'Die verlassene Kaserne',
    w: 'ein vergessenes Regiment schließt sich dem Sieger an',
    win: who => {
      const f = who === 'me' ? S.fac : who.fac,
        R = Object.keys(U).filter(t => U[t].fac === f && U[t].rare && U[t].hp && !U[t].king),
        t = R.length ? R[rnd(R.length)] : site2Best(f);
      if (!t) return null;
      if (who === 'me') S.units.push(mk(t));
      else who.units.push(mk(t, ''));
      return { gen: 1, kick: 'Eine Entdeckung', h: SITE2.kaserne.n, ic: unitIcon(t), t3: U[t].n, note: `${U[t].rare ? 'Seltene Einheit – ' : ''}${roleName(t)}. Steht in deiner Reserve.` };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.rect(X - 3.6 * u, Y - 2.4 * u, 7.2 * u, 4.8 * u), D.fill('#6a645a', '#3a362f', 0.35);
      D.rect(X - 2.8 * u, Y - 1.6 * u, 5.6 * u, 3.2 * u), D.fill('#3a3631');
      D.rect(X - 0.6 * u, Y - 0.6 * u, 1.2 * u, 1.2 * u), D.fill('#1a1816');
      D.rect(X + 2.4 * u, Y - 5 * u, 0.3 * u, 4 * u), D.fill('#5a3a1e');
      D.poly([[X + 2.7, Y - 4.9], [X + 4.6, Y - 4.4], [X + 2.7, Y - 3.7]], u, X, Y), D.fill('#7a2a2a', '#3a1010', 0.12);
    }
  },
  stimmung: { d: ['20,22,28', 0.5, 3, 12], l: [['255,170,90', 0.32, 4]], p: ['dust', ['200,190,170'], 30] }
});
