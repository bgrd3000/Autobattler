/* Kritische Treffer (0.18): Einheiten, Gegenstände, Kampf, Anzeige, Texte */
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const CU = Object.keys(CRITU);
chk(CU.length === FK.length && FK.every(f => CU.some(t => U[t].fac === f)), 'je Volk eine Krit-Einheit');
chk(CU.every(t => U[t].crit > 0 && !U[t][CRITU[t].drop]), 'Fähigkeit getauscht: Krit statt der alten');
chk(Object.keys(RARE).filter(t => U[RARE[t].base] && U[RARE[t].base].crit).every(t => U[t].crit === U[RARE[t].base].crit), 'seltene Einheiten erben Krit von ihrer Vorlage');
chk(abilList(U.hAD).some(x => /Krit/.test(x[0]) && /20 %/.test(x[1])), 'Einheitenkarte zeigt Krit');
/* Gegenstände */
/* seit 10.12. (alte Rezept-Gegenstände entfernt, claude/aufraeumen-code-stile.md): Krit tragen die Artefakt-Klinge und
   jede geschmiedete Waffe aus Kristall der Güte 6 (Güte-6-Fähigkeit der Waffe, gruppen.js) – mit jedem Element-Stein */
const st = (k, q) => ({ type: 'st', k, q: q || 1 });
for (const e of ESK) forgeDef(fgKey('k', 6, [st(e, 2)], -1));
const it = Object.keys(RELI).filter(r => RELI[r].tr && RELI[r].tr.crit);
chk(it.length >= 3 && it.every(r => slotOf(r) === 'w') && it.includes('xSW'), 'Krit-Gegenstände sind Waffen (' + it.map(r => RELI[r].n).join(', ') + ')');
chk(!forgeDef(fgKey('k', 5, [st('F', 2)], -1)) || !(RELI[forgeDef(fgKey('k', 5, [st('F', 2)], -1))].tr || {}).crit, 'Krit erst auf Güte 6 des Kristalls');
chk(trQ({ crit: 0.2 }, 6).crit > trQ({ crit: 0.2 }, 2).crit && trQ({ crit: 0.2 }, 6).crit <= 0.6, 'Krit wächst mit der Güte (höchstens 60 %)');
chk(TRC.crit && /Krit/.test(TRC.crit(0.2)), 'Fähigkeitstext');
/* Kampf: Krit verdoppelt den Schaden nach Rüstung */
{
  const mkU = (t, side) => {
    const o = mk(t, '');
    return Object.assign(o, { hp: 999, side, pos: { x: 50, y: 50 } });
  };
  const r = Math.random,
    us = [],
    A = mkU('hAD', 0),
    D = mkU('hPI', 1);
  const run = rnd => {
    Math.random = () => rnd;
    const a = bu(A, 0),
      d = bu(D, 1),
      ev = { k: 'hit' },
      hp0 = (d.hp = 999);
    us.length = 0;
    us.push(a, d);
    hit(a, d, us, 0, ev, 0, 1);
    Math.random = r;
    return [hp0 - d.hp, ev];
  };
  try {
    const [v0, e0] = run(0.99),
      [v1, e1] = run(0);
    chk(v1 === v0 * CRITM && e1.crit && !e0.crit, 'kritischer Treffer: doppelter Schaden (' + v0 + ' → ' + v1 + ')');
  } catch (e) {
    chk(false, 'Kampftest: ' + e.message);
  }
}
/* Anzeige */
chk(/kritisch/.test(evTxt({ k: 'hit', side: 0, n: 'hAD', tn: 'hPI', v: 8, crit: 1 })), 'Kampflog nennt kritische Treffer');
chk(/Kritische Treffer/.test(rulesHTML()) && !/undefined|NaN/.test(rulesHTML()), 'Regeln erklären Krit');
/* Schlachten laufen mit Krit-Einheiten fehlerfrei */
{
  let bad = 0;
  const p = CU.slice(0, 3).map(t => mk(t, '')),
    q = CU.slice(3).map(t => mk(t, ''));
  p.forEach((x, j) => (x.pos = { x: 15 + j * 15, y: 60 }));
  q.forEach((x, j) => (x.pos = { x: 15 + j * 15, y: 30 }));
  const K = y => Object.assign(mk('KNG'), { pos: { x: 40, y }, kr: 1, ins: [] });
  try {
    const z = simulate([...p, K(75)], [...q, K(10)], true);
    if (!z.out) bad++;
  } catch (e) {
    bad++;
    console.log(e.message);
  }
  chk(!bad, 'Schlacht mit Krit-Einheiten ohne Fehler');
}
