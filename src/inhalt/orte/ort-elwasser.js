/* Autobattler · Elementar-Ort „Der Quellsee“ (Florens, 6.12., Ideenliste Prio 20: Orte, an denen Elementare beschworen werden).
   Schlachtfeld, Ort und Stimmung wie jeder besondere Ort (regOrt, 20-ort-register.js). Belohnung: elOrtWin
   (33-elementar-orte.js) – der Sieger beschwört ein Wasser-Elementar; ein Wasser-Stein aus dem Lager bestimmt die Stufe (Güte 1–3). */
regOrt('elwasser', {
  karte: {
    n: 'Der Quellsee',
    nd: 'dem Quellsee',
    site: 'elwasser',
    bio: 'sumpf',
    d: 'Ein See ohne Zufluss, der nie austrocknet. In mondlosen Nächten steigt aus ihm eine Gestalt aus Wasser.',
    lakes: mir([40, 50, 6, 4, 1.4], [18, 30, 3, 2.4, 1.2]),
    swamp: mir([28, 40, 4], [62, 34, 4.4]),
    forest: mir([6, 62, 5, 1.4, 80])
  },
  ort: {
    n: 'Der Quellsee',
    nd: 'dem Quellsee',
    w: 'der Sieger beschwört ein Wasser-Elementar (ein Wasser-Stein im Lager bestimmt die Stufe)',
    win: who => elOrtWin('I', 'elwasser', who),
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      D.ell(X, Y, 4 * u, 2.8 * u), D.fill('#2a5a7a', '#0e2a3a', 0.3);
      D.ell(X, Y, 2.8 * u, 1.8 * u), D.fill('#5ab4ff');
      D.ell(X - 0.8 * u, Y - 0.5 * u, 1.2 * u, 0.5 * u), D.fill('rgba(255,255,255,0.35)');
      D.poly([[X - 0.5, Y + 0.4], [X, Y - 2.4], [X + 0.5, Y + 0.4]], u, X, Y), D.fill('rgba(170,225,255,0.75)');
    }
  },
  stimmung: { d: ['8,20,34', 0.4, 3, 10], l: [['120,200,255', 0.5, 6], ['220,245,255', 0.4, 2.4]], p: ['fog', ['190,225,255'], 30] }
});
