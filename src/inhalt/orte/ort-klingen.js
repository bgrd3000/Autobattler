/* Autobattler · Besonderer Ort „Feld der tausend Klingen“ – Schlachtfeld, Ort und Stimmung an einer Stelle (regOrt, 20-ort-register.js).
   karte = das Schlachtfeld (wie jede Karte in 20-world.js; der Ort liegt in der Mitte bei 40|50, site = Schlüssel des Orts;
   die große Fassung für das letzte Drittel des Feldzugs entsteht von selbst) · ort = Name, w was der Sieger bekommt,
   ar Artefakt ODER win(who) eigene Belohnung, draw(g, X, Y, u, D) Bild in der Mitte · stimmung = d Abdunkeln, l Leuchten,
   p Teilchen, sky Licht vom Horizont (41-site-mood2.js). */
regOrt('klingen', {
  karte: {
    n: 'Feld der tausend Klingen',
    nd: 'dem Feld der tausend Klingen',
    site: 'klingen',
    d: 'Hier fielen zwei Heere an einem Tag. Ihre Waffen stecken noch im Boden, und die besten davon sind kaum verrostet.',
    rubble: mir([28, 46, 2.2], [52, 44, 2.2], [34, 36, 1.8], [20, 52, 2]),
    hills: mir([10, 30, 8, 0.4, 1.8, 30]),
    marks: mirM(['friedhof', 64, 40, 4, 90])
  },
  ort: {
    n: 'Feld der tausend Klingen',
    nd: 'dem Feld der tausend Klingen',
    w: 'zwei Waffen der Güte 5 für den Sieger',
    win: who => {
      const L = [evRel('w', 5), evRel('w', 5)].filter(Boolean);
      if (!L.length) return null;
      if (who === 'me') L.forEach(r => S.stash.push({ type: 'rel', r, q: 5 }));
      else who.stash.push({ type: 'st', k: RK[rnd(RK.length)], q: 4 });
      return { gen: 1, kick: 'Glückwunsch', h: SITE2.klingen.n, items: L.map(r => ({ type: 'rel', r, q: 5 })), t3: L.map(r => RELI[r].n).join(', '), note: 'Waffen der Güte 5 – liegen im Lager, anlegen im Reiter „Ausrüsten“.' };
    },
    draw: (g, X, Y, u, D) => {
      for (let i = 0; i < 9; i++) {
        const a = -0.8 + (i / 8) * 1.6,
          x = X + (i - 4) * 0.8 * u,
          y = Y + ((i * 7) % 3) * 0.6 * u;
        g.save();
        g.translate(x, y);
        g.rotate(a * 0.4);
        D.rect(-0.18 * u, -3 * u, 0.36 * u, 3 * u), D.fill('#c8ced6', '#4e5660', 0.1);
        D.rect(-0.8 * u, -0.4 * u, 1.6 * u, 0.35 * u), D.fill('#8a6a3a');
        g.restore();
      }
    }
  },
  stimmung: { d: ['50,24,20', 0.4, 4, 0], l: [['230,236,246', 0.35, 5]], sky: ['255,120,80', 0.24] }
});
