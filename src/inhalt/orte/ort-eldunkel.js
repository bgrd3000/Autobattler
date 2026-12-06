/* Autobattler · Elementar-Ort „Der Schattenbrunnen“ (Florens, 6.12., Ideenliste Prio 20: Orte, an denen Elementare beschworen werden).
   Schlachtfeld, Ort und Stimmung wie jeder besondere Ort (regOrt, 20-ort-register.js). Belohnung: elOrtWin
   (33-elementar-orte.js) – der Sieger beschwört ein Dunkelheit-Elementar; ein Dunkelheit-Stein aus dem Lager bestimmt die Stufe (Güte 1–3). */
regOrt('eldunkel', {
  karte: {
    n: 'Der Schattenbrunnen',
    nd: 'dem Schattenbrunnen',
    site: 'eldunkel',
    bio: 'totes',
    d: 'Ein Brunnen ohne Grund mitten im toten Land. Kein Licht reicht hinein – aber manches kommt heraus.',
    ruins: [[40, 50, 5], ...mir([20, 32, 3])],
    rubble: mir([30, 44, 2], [56, 38, 1.8]),
    hills: mir([8, 60, 6, 0.4, 1.4, 0])
  },
  ort: {
    n: 'Der Schattenbrunnen',
    nd: 'dem Schattenbrunnen',
    w: 'der Sieger beschwört ein Dunkelheit-Elementar (ein Dunkelheit-Stein im Lager bestimmt die Stufe)',
    win: who => elOrtWin('D', 'eldunkel', who),
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 3.4 * u, 2.6 * u);
      D.ell(X, Y, 3.2 * u, 2.4 * u), D.fill('#4a4450', '#18141c', 0.35);
      D.ell(X, Y, 2.2 * u, 1.6 * u), D.fill('#08060c');
      D.ell(X, Y - 0.2 * u, 1.2 * u, 0.8 * u), D.fill('rgba(138,107,184,0.55)');
    }
  },
  stimmung: { d: ['10,6,16', 0.6, 3, 14], l: [['138,107,184', 0.45, 5]], p: ['fog', ['90,70,120'], 35] }
});
