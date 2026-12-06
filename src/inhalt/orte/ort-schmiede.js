/* Autobattler · Besonderer Ort „Die Schmiede des Feuerriesen“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('schmiede', {
  karte: {
    n: 'Die Schmiede des Feuerriesen',
    nd: 'der Schmiede des Feuerriesen',
    site: 'schmiede',
    bio: 'asche',
    d: 'Ein Amboss so groß wie ein Haus, daneben eine Esse, die nie erkaltet. Wer hier siegt, darf seine Waffen in ihr härten.',
    lava: mir([24, 40, 2.4], [56, 36, 2]),
    ash: mir([14, 54, 6], [60, 26, 5]),
    rubble: mir([32, 34, 2])
  },
  ort: {
    n: 'Die Schmiede des Feuerriesen',
    nd: 'der Schmiede des Feuerriesen',
    w: 'alle angelegten Waffen und Rüstungen des Siegers werden um eine Güte besser',
    win: who => {
      if (who !== 'me') {
        who.stash.push({ type: 'st', k: 'e', q: 5 });
        return {};
      }
      let n = 0;
      S.units.forEach(x =>
        Object.entries(x.eq || {}).forEach(([sl, e]) => {
          if (e && e.r && ['w', 'r'].includes(sl) && (e.q || 2) < 6) (e.q = (e.q || 2) + 1), n++;
        })
      );
      let extra = '';
      if (!n) {
        const r = evRel('w', 4);
        if (r) S.stash.push({ type: 'rel', r, q: 4 }), (extra = `Ohne angelegte Waffen schmiedet der Riese dir eine: ${RELI[r].n} (Güte 4).`);
      }
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.schmiede.n, ic: '⚒', t3: n ? `${n} Waffen und Rüstungen gehärtet` : 'Eine neue Klinge', note: n ? 'Jede angelegte Waffe und Rüstung ist eine Güte besser (höchstens 6).' : extra };
    },
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.6 * u, 2.4 * u);
      D.poly([[X - 3, Y - 1], [X + 3, Y - 1], [X + 2, Y + 0.4], [X + 1, Y + 0.4], [X + 1.4, Y + 1.8], [X - 1.4, Y + 1.8], [X - 1, Y + 0.4], [X - 2, Y + 0.4]], u, X, Y), D.fill('#3a3a40', '#121216', 0.25);
      D.rect(X - 2.4 * u, Y - 1.4 * u, 4.8 * u, 0.5 * u), D.fill('#5a5a62');
      D.circ(X + 3.4 * u, Y + 1.6 * u, 1.2 * u), D.fill('#ff6a1a');
      D.circ(X + 3.4 * u, Y + 1.6 * u, 0.6 * u), D.fill('#ffe07a');
    }
  },
  stimmung: { d: ['26,8,4', 0.55, 3, 12], l: [['255,120,40', 0.55, 6], ['255,220,120', 0.5, 2.4]], p: ['ember', ['255,140,50', '255,200,90'], 60] }
});
