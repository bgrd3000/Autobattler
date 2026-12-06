/* Autobattler · Elementar-Ort „Das Herz des Berges“ (Florens, 6.12., Ideenliste Prio 20: Orte, an denen Elementare beschworen werden).
   Schlachtfeld, Ort und Stimmung wie jeder besondere Ort (regOrt, 20-ort-register.js). Belohnung: elOrtWin
   (33-elementar-orte.js) – der Sieger beschwört ein Erde-Elementar; ein Erde-Stein aus dem Lager bestimmt die Stufe (Güte 1–3). */
regOrt('elerde', {
  karte: {
    n: 'Das Herz des Berges',
    nd: 'dem Herzen des Berges',
    site: 'elerde',
    bio: 'heide',
    d: 'Ein Felsenkreis, in dessen Mitte der Boden pocht wie ein Herz. Wer ihn verteidigt, weckt den Berg.',
    hills: mir([22, 36, 7, 0.6, 1.4, 0], [60, 26, 6, 0.5, 1.4, 30]),
    rubble: mir([34, 46, 2.4], [48, 40, 2]),
    forest: mir([6, 62, 5, 1.4, 70])
  },
  ort: {
    n: 'Das Herz des Berges',
    nd: 'dem Herzen des Berges',
    w: 'der Sieger beschwört ein Erde-Elementar (ein Erde-Stein im Lager bestimmt die Stufe)',
    win: who => elOrtWin('R', 'elerde', who),
    draw: (g, X, Y, u, D) => {
      D.sh(X, Y, 4 * u, 3 * u);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        D.circ(X + Math.cos(a) * 3 * u, Y + Math.sin(a) * 2.2 * u, 0.7 * u), D.fill('#8a7a62', '#3a3226', 0.2);
      }
      D.ell(X, Y, 1.6 * u, 1.2 * u), D.fill('#c08a4f', '#5a3a1a', 0.25);
      D.ell(X, Y, 0.7 * u, 0.5 * u), D.fill('#ffcf7a');
    }
  },
  stimmung: { d: ['24,18,10', 0.4, 3, 12], l: [['220,160,90', 0.45, 5]], p: ['dust', ['190,160,120'], 40] }
});
