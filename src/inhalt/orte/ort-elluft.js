/* Autobattler · Elementar-Ort „Die Windharfe“ (Florens, 6.12., Ideenliste Prio 20: Orte, an denen Elementare beschworen werden).
   Schlachtfeld, Ort und Stimmung wie jeder besondere Ort (regOrt, 20-ort-register.js). Belohnung: elOrtWin
   (33-elementar-orte.js) – der Sieger beschwört ein Luft-Elementar; ein Luft-Stein aus dem Lager bestimmt die Stufe (Güte 1–3). */
regOrt('elluft', {
  karte: {
    n: 'Die Windharfe',
    nd: 'der Windharfe',
    site: 'elluft',
    bio: 'steppe',
    d: 'Auf einem kahlen Hügel stehen Steine mit Löchern, durch die der Wind singt. Wer den Ton trifft, ruft den Sturm.',
    hills: mir([40, 50, 7, 0.5, 1.6, 0], [12, 30, 5, 0.3, 1.4, 20]),
    rubble: mir([30, 44, 1.6], [56, 40, 1.4]),
    marks: mirM(['obelisk', 24, 52, 2])
  },
  ort: {
    n: 'Die Windharfe',
    nd: 'der Windharfe',
    w: 'der Sieger beschwört ein Luft-Elementar (ein Luft-Stein im Lager bestimmt die Stufe)',
    win: who => elOrtWin('B', 'elluft', who),
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.6 * u, 2.4 * u);
      for (const dx of [-2.4, -0.8, 0.8, 2.4]) {
        D.rect(X + (dx - 0.4) * u, Y - 2.6 * u, 0.8 * u, 3.4 * u), D.fill('#b8b4aa', '#5a564e', 0.2);
        D.circ(X + dx * u, Y - 1.6 * u, 0.25 * u), D.fill('#3a3630');
      }
      D.ell(X, Y - 3.2 * u, 3.4 * u, 0.6 * u), D.fill('rgba(225,245,255,0.45)');
    }
  },
  stimmung: { d: ['20,26,34', 0.3, 3, 14], l: [['220,240,255', 0.45, 6]], p: ['dust', ['230,240,250', '200,215,230'], 50] }
});
