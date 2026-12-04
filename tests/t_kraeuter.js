// Kräuter-Rezepte: Zaubersprüche aus seltenen Steinen und Paaren von Grundsteinen, Würfe nach Güte (17-kraeuter.js, 21-zauber.js)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const KRK = e => Object.keys(RES).find(k => RES[k].el === e);
const trank = (wq, ...els) => forgeDef(`fxu${wq}_${els.map(e => KRK(e) + '2').join('')}`);
{
  /* Wahl */
  chk(Object.keys(KZ.rare).every(e => RELI[trank(3, 'i', e)].use.k === KZ.rare[e]), 'jeder seltene Stein ergibt seinen Zauber (9)');
  chk(Object.keys(KZ.pair).every(p => RELI[trank(3, p[0], p[1])].use.k === KZ.pair[p]), 'jedes Paar von Grundsteinen ergibt seinen Zauber (10)');
  chk(new Set([...Object.values(KZ.rare), ...Object.values(KZ.pair)]).size === 19 && Object.values(KZ.rare).concat(Object.values(KZ.pair)).every(k => KZS[k] && ZB[k] && USEN[k]), '19 verschiedene Zauber, jeder mit Daten, Wirkung und Text');
  chk(RELI[trank(3, 'f', 'z')].use.k === 'blitz', 'seltener Stein geht vor dem Paar');
  chk(RELI[trank(2, 'i')].use.k === 'heal' && RELI[trank(2, 'd')].use.k === 'fire' && RELI[trank(3, 'f', 'f')].use.k === 'rage', 'ein Grundstein allein: der Trank wie bisher');
  /* Würfe nach Güte */
  chk(RELI[trank(3, 'f', 'b')].use.x === 1 && RELI[trank(4, 'f', 'b')].use.x === 2 && RELI[trank(6, 'f', 'b')].use.x === 3, 'Würfe: Güte 1–3 einmal, 4–5 zweimal, 6 dreimal');
  const d = relDescQ(trank(4, 'f', 'b'), 4);
  chk(/Feuersturm/.test(d) && /2-mal je Schlacht/.test(d) && !/undefined|NaN/.test(d), 'Beschreibung: ' + d);
  chk(RELI[trank(6, 'f', 'b')].use.v >= RELI[trank(5, 'f', 'b')].use.v * 1.5, 'Güte 6 doppelt so stark');
  chk(Object.keys(KZS).every(k => { const s = USEN[k](KZS[k].max); return s.length > 20 && !/undefined|NaN/.test(s); }), 'alle Texte ohne Lücken');
}
/* Schlacht: jeder Zauber wird gewirkt, ein Wurf je Güte, Bericht zählt */
{
  const m = mkMap(0);
  const C = Object.keys(CHR).find(k => !CHR[k].gen);
  const FOOT = Object.keys(U).find(k => U[k].cls === 'foot' && !isRanged(k) && !U[k].rare && U[k].fac === 'ba') || 'bAX';
  const lauf = id => {
    mapDims(m);
    const A = [0, 1, 2].map(() => Object.assign(mk(FOOT), { pos: { x: 0, y: 0 } })),
      B = [0, 1, 2, 3].map(() => Object.assign(mk(FOOT), { pos: { x: 0, y: 0 } }));
    A[0].ch = { id: 990, c: C, lv: 3, q: 0, eq: { c: { r: id, q: 4 } } };
    place(A, 0, m);
    place(B, 1, m);
    const r = simulate(A, B, true, null, null, { map: m, w: 'klar', genFree: [0, 0] });
    return (r.rep.find(o => o.side === 0 && o.ch) || {}).gx;
  };
  const ks = [...Object.values(KZ.rare), ...Object.values(KZ.pair)];
  const nie = [];
  for (const k of ks) {
    const e = Object.entries(KZ.rare).find(([, v]) => v === k), p = Object.entries(KZ.pair).find(([, v]) => v === k);
    const id = e ? trank(4, 'i', e[0]) : trank(4, p[0][0], p[0][1]);
    let g = null;
    for (let i = 0; i < 10 && !(g && g.u && g.u.k === k); i++) g = lauf(id);
    if (!(g && g.u && g.u.k === k)) nie.push(k);
  }
  chk(!nie.length, 'jeder Zauber wird in der Schlacht gewirkt' + (nie.length ? ' – nie: ' + nie.join(', ') : ''));
  /* zweimal bei Güte 4 */
  let c2 = 0;
  for (let i = 0; i < 4; i++) { const g = lauf(trank(4, 'f', 'd')); if (g && g.u) c2 = Math.max(c2, g.u.c || 1); }
  chk(c2 === 2, 'Höllenfeuer Güte 4: zwei Würfe (' + c2 + ')');
  let c1 = 0;
  for (let i = 0; i < 3; i++) { const g = lauf(trank(3, 'f', 'd')); if (g && g.u) c1 = Math.max(c1, g.u.c || 1); }
  chk(c1 === 1, 'Güte 3: ein Wurf (' + c1 + ')');
}
chk(/Zaubersprüche|Zauber/.test(rulesHTML()) && /Paar/.test(rulesHTML()), 'Regeln nennen Zauber aus Paaren');
