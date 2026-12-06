/* Autobattler · Elementar-Ort „Der Glutkessel“ (Florens, 6.12., Ideenliste Prio 20: Orte, an denen Elementare beschworen werden).
   Schlachtfeld, Ort und Stimmung wie jeder besondere Ort (regOrt, 20-ort-register.js). Belohnung: elOrtWin
   (33-elementar-orte.js) – der Sieger beschwört ein Feuer-Elementar; ein Feuer-Stein aus dem Lager bestimmt die Stufe (Güte 1–3). */
regOrt('elfeuer', {
  karte: {
    n: 'Der Glutkessel',
    nd: 'dem Glutkessel',
    site: 'elfeuer',
    bio: 'asche',
    d: 'Ein erloschener Krater, in dessen Grund noch immer Glut atmet. Wer ihn hält, kann das Feuer rufen.',
    lava: mir([40, 50, 3], [24, 38, 1.6]),
    ash: mir([30, 46, 9], [62, 30, 5]),
    hills: mir([8, 58, 6, 0.4, 1.4, 0])
  },
  ort: {
    n: 'Der Glutkessel',
    nd: 'dem Glutkessel',
    w: 'der Sieger beschwört ein Feuer-Elementar (ein Feuer-Stein im Lager bestimmt die Stufe)',
    win: who => elOrtWin('F', 'elfeuer', who),
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.ell(X, Y, 4 * u, 3 * u), D.fill('#3a2a22', '#120a06', 0.35);
      D.ell(X, Y, 2.6 * u, 1.9 * u), D.fill('#ff6a1a', '#7a2a08', 0.2);
      D.ell(X, Y - 0.2 * u, 1.4 * u, 1 * u), D.fill('#ffd27a');
      D.poly([[X - 0.6, Y], [X, Y - 2.6], [X + 0.6, Y]], u, X, Y), D.fill('rgba(255,180,60,0.8)');
    }
  },
  stimmung: { d: ['30,10,4', 0.5, 3, 12], l: [['255,110,40', 0.6, 6], ['255,220,120', 0.5, 2.4]], p: ['ember', ['255,140,50', '255,210,90'], 60] }
});
