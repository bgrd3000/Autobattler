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
    /* Bild: ELBILD.feuer (ort-el-bild.js) */
    draw: (g, X, Y, u, D) => ELBILD.feuer(g, X, Y, u, D)
  },
  stimmung: { d: ['30,10,4', 0.5, 3, 12], l: [['255,110,40', 0.6, 6], ['255,220,120', 0.5, 2.4]], p: ['ember', ['255,140,50', '255,210,90'], 60] }
});
