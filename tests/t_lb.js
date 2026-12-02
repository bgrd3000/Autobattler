/* Bestenliste im Spiel (44-scores.js): Liste mit Rahmen für die besten Drei, Statistik, ältere Server-Antwort */
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
lbTake([{ id: 'a', name: 'A', fac: 'zw', nb: 4, w: 4, l: 0, sc: 900, won: true, t: Date.now() }]);
chk(LB.list.length === 1 && LB.stats === null, 'ältere Antwort (nur Liste) wird verstanden');
const list = ['A', 'B', 'C', 'D'].map((n, i) => ({ id: n, name: n + '<x>', fac: FK[i], nb: 0, lv: 1, n: 5, w: 4 - i, l: i, sc: 900 - i * 100, won: i < 2, bs: i ? undefined : 260, t: Date.UTC(2026, 11, 1, 12) }));
lbTake({
  list,
  stats: { n: 4, avg: 750, best: 900, bs: 260, won: 2, w: 10, l: 6, fac: Object.fromEntries(FK.map((f, i) => [f, { n: i < 4 ? 1 : 0, avg: 900 - i * 100, best: 900 - i * 100, won: i < 2 ? 1 : 0 }])) }
});
LB.mine = 'C';
const h = lbTable();
chk((h.match(/class="lbr top1/g) || []).length === 1 && /lbr top2/.test(h) && /lbr top3 me/.test(h) && !/top4/.test(h), 'Rahmen um die besten Drei, eigener Eintrag markiert');
chk(/A&#60;x&#62;/.test(h) && !/<x>/.test(h), 'Namen werden maskiert');
chk(/Ø 225 je Schlacht/.test(h) && /beste 260/.test(h) && /4 Schlachten, 4–0/.test(h) && /5 Heere/.test(h) && /1 Leben/.test(h) && /1\.12\./.test(h), 'Kennzahlen je Eintrag');
chk(/Feldzüge/.test(h) && /750/.test(h) && /<b>4<\/b><small>Ø Schlachten/.test(h) && /63 %/.test(h) && !/>gewonnen<\/small>/.test(h) && /beste Schlacht/.test(h), 'Gesamtstatistik');
chk((h.match(/<tr><td>/g) || []).length === 4, 'Statistik je Volk nur für Völker mit Einträgen');
chk(!/undefined|NaN/.test(h), 'keine Lücken');
lbTake({ list: [], stats: { n: 0 } });
chk(/Noch keine Einträge/.test(lbTable()) && !/lbst/.test(lbTable()), 'leere Liste ohne Statistik');
S.scB = { 1: 120, 2: 310, 3: 90 };
chk(bestBattle() === 310 && runRes().bs === 310, 'beste Schlacht wird mitgeschickt');
