/* Veredeln (19-refine.js): drei gleiche Steine → einer eine Güte besser, in der Alchemie */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const st = (k, q) => ({ type: 'st', k, q });
const pick = ks => {
  S.stash = ks.map(([k, q]) => st(k, q));
  S.alc = [];
  S.alcOut = null;
};
click('restart');
click('fac', 'zw');
/* Namen und Grenzen */
chk(stName(st('F', 1)) === 'Feuer-Stein' && stName(st('F', 2)) === 'Glutstein' && stName(st('F', 3)) === 'Flammenherz', 'Namen veredelter Element-Steine');
chk(Object.keys(RES).filter(k => RES[k].el).every(k => ELQN[k] && ELQN[k].length === 2), 'jedes Element hat zwei veredelte Namen');
{
  const all = Object.values(ELQN).flat();
  chk(new Set(all).size === all.length, 'Namen eindeutig');
}
chk(stQMax('F') === 3 && stQMax('e') === 6 && stQMax('s') === 6, 'Obergrenze: Element 3, alle Rohstoffe 6 (0.18)');
chk(typeof refine === 'undefined' && typeof QMAX === 'undefined', 'alte 2er-Veredelung entfernt');
/* Rohstoff: 3× Eisen (2) → Stahl (3) */
pick([['e', 2], ['e', 2], ['e', 2], ['h', 1]]);
chk(refinable(S.stash[0]) && !refinable(S.stash[3]), 'nur Rohstoffe mit drei gleichen dürfen in die Fassungen');
[0, 1, 2].forEach(i => click('alcPick', i));
/* Knöpfe des Alchemie-Reiters: seit dem Werkstatt-Bild (42-forge-fx.js) heißt die Aktion alcGo; Veredeln trägt data-wk="schleif" */
const isRefBtn = h => /data-a="alcRefine"/.test(h) || /data-a="alcGo" data-wk="schleif"/.test(h),
  isCmbBtn = h => /data-a="alcCombine"/.test(h) || /data-a="alcGo"(?! data-wk="schleif")/.test(h);
chk(S.alc.length === 3 && isRefBtn(enchPanel()) && !isCmbBtn(enchPanel()), "Veredeln statt Kombinieren");
click('alcRefine');
chk(S.stash.length === 2 && S.stash.some(s => s.k === 'e' && s.q === 3) && S.alcOut && S.alcOut.type === 'st', '3× Eisen → Stahl');
chk(/Stahl/.test(enchPanel()) && !/undefined|NaN/.test(enchPanel()), 'Ergebniskarte zeigt den neuen Stein');
/* Grenze erreicht: 3× Götterstahl (Güte 6) lässt sich nicht weiter veredeln */
pick([['e', 6], ['e', 6], ['e', 6]]);
chk(!refinable(S.stash[0]) && !canRefine3(S.stash), 'Güte 6 ist die höchste Güte');
/* ungleiche Güte zählt nicht */
pick([['k', 1], ['k', 1], ['k', 2]]);
chk(!canRefine3(S.stash), 'gleiche Güte nötig');
/* edler Rohstoff bis 6 */
pick([['s', 5], ['s', 5], ['s', 5]]);
[0, 1, 2].forEach(i => click('alcPick', i));
click('alcRefine');
chk(S.stash.length === 1 && S.stash[0].q === 6, 'edler Rohstoff bis Güte 6');
/* Element-Steine: 3× Feuer → Glutstein; beide Wege wählbar */
pick([['F', 1], ['F', 1], ['F', 1]]);
[0, 1, 2].forEach(i => click('alcPick', i));
{
  const h = enchPanel();
  chk(isRefBtn(h) && !isCmbBtn(h) && /Glutstein/.test(h), '3× Feuer: nur Veredeln, kein Kombinieren');
}
click('alcRefine');
chk(S.stash.length === 1 && S.stash[0].k === 'F' && S.stash[0].q === 2, '3× Feuer → Glutstein (Güte 2)');
chk(/<svg/.test(gemSVG(S.stash[0])) && (elPips(S.stash[0]).match(/<circle/g) || []).length === 2 && gemSVG(S.stash[0]).includes(elPips(S.stash[0])), 'Stein zeigt seine Güte');
/* Wirkung: höhere Güte des Alchemie-Ergebnisses, gleiches Rezept */
chk(alcVal(st('F', 2)) === 2 && alcVal(st('F', 3)) === 3 && alcVal(st('L', 2)) === 3, 'Wert in der Alchemie');
chk(alcQ([st('F', 3), st('I', 1)]) === alcQ([st('F', 1), st('I', 1)]) + 2, 'Güte des Ergebnisses steigt');
pick([['F', 2], ['I', 1]]);
click('alcPick', 0);
click('alcPick', 1);
const k0 = alcResult('fi');
click('alcCombine');
void k0;
chk(!S.alcOut && S.stash.length === 2, 'Element-Steine allein ergeben nichts mehr (Schmiede braucht Werkstoff)');
/* Glutstein → Flammenherz, dann Schluss */
pick([['F', 2], ['F', 2], ['F', 2]]);
[0, 1, 2].forEach(i => click('alcPick', i));
click('alcRefine');
chk(S.stash[0].q === 3 && stName(S.stash[0]) === 'Flammenherz', '3× Glutstein → Flammenherz');
pick([['F', 3], ['F', 3], ['F', 3]]);
chk(!refinable(S.stash[0]), 'Flammenherz ist die höchste Stufe');
/* Bauen-Reiter: kein Veredeln mehr, nur Hinweis */
pick([['e', 1], ['e', 1], ['e', 1]]);
S.selS = [0, 1];
S.btab = 'units';
render();
chk(!/data-a="refine"/.test(document.getElementById('acts').innerHTML + document.getElementById('navb').innerHTML), 'kein alter Veredeln-Knopf beim Bauen');
/* Regeln */
chk(/Veredeln/.test(rulesHTML()) && /Glutstein/.test(rulesHTML()) && !/undefined|NaN/.test(rulesHTML()), 'Regeln erklären das Veredeln');
/* drei gleiche werden immer veredelt */
chk(ALC.fff && ALC.fff.u && ALC.iii && ALC.rrr, 'Rezepte auf drei gleichen Elementen bleiben (0.17)');
pick([['F', 1], ['F', 1], ['F', 2]]);
[0, 1, 2].forEach(i => click('alcPick', i));
click('alcCombine');
chk(!S.alcOut && S.stash.length === 3, 'Feuer + Feuer + Glutstein: gemischte Güte, kein Veredeln und ohne Werkstoff nichts');
pick([['I', 1], ['I', 1], ['I', 1]]);
[0, 1, 2].forEach(i => click('alcPick', i));
click('alcCombine');
chk(S.stash.length === 1 && S.stash[0].k === 'I' && S.stash[0].q === 2, 'Kombinieren mit drei gleichen veredelt trotzdem');
pick([['F', 3], ['F', 3], ['F', 3]]);
[0, 1, 2].forEach(i => click('alcPick', i));
chk(!isRefBtn(enchPanel()) && /data-a="alc(Combine|Go)"[^>]* disabled/.test(enchPanel()), 'höchste Güte: kein Veredeln, ohne Werkstoff kein Kombinieren');
{
  const ai = S.ai[0];
  ai.stash = [st('B', 1), st('B', 1), st('B', 1), st('F', 1), st('I', 1), st('R', 1)];
  const n0 = ai.units.length + (ai.chr || []).length;
  aiBuild(ai, 2);
  chk(ai.stash.some(s => s.k === 'B' && s.q === 2) && !ai.stash.some(s => s.k === 'B' && s.q === 1), 'KI veredelt drei gleiche, wenn mehr als 5 Element-Steine da sind, und hebt den Stein für die Schmiede auf');
  const ai2 = S.ai[0];
  ai2.stash = [st('B', 1), st('B', 1), st('B', 1)];
  aiBuild(ai2, 2);
  chk(ai2.stash.filter(s => s.k === 'B' && s.q === 1).length === 3, 'mit wenigen Steinen veredelt die KI nicht (Veredeln kostet Gesamtgüte)');
}
{
  const names = new Set([...Object.values(RELI).map(r => r.n), ...Object.values(U).map(u => u.n), ...Object.values(CHR).map(c => c.n), ...Object.values(GRN).flat(), ...Object.values(RES).map(r => r.n), ...GEARR.map(r => r.n || '')]);
  chk(!Object.values(ELQN).flat().some(n => names.has(n)), 'Namen veredelter Steine kollidieren mit nichts im Spiel');
}
