// Zweite Strategien der Völker (22-strat-volk-2.js) auf 22-strat-volk.js: Schaubilder, Wirkungen, ganze Schlachten
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const V2 = ['blutrausch', 'sklavenschild', 'grollschwur', 'tercio'];
{
  const VS = Object.keys(STRAT).filter(k => STRAT[k].fac);
  chk(VS.length === FK.length + V2.length && V2.every(k => VS.includes(k)), 'je Volk eine Strategie plus die zweiten (' + VS.length + ': ' + VS.join(', ') + ')');
  chk(Object.keys(STRAT).every(k => SBILD[k]), 'jede Strategie hat ein Schaubild');
  chk(Object.keys(STRAT).every(k => !STRAT[k].hist), 'keine historischen Vorbilder');
  const by = {};
  VS.forEach(k => (by[STRAT[k].fac] = (by[STRAT[k].fac] || 0) + 1));
  chk(by.ba === 2 && by.de === 2 && by.zw === 2 && by.he === 2 && by.or === 1 && by.gr === 1 && by.mb === 1, 'Barbaren, Dunkelelfen, Zwerge, Hochelfen je zwei, die übrigen eine');
}
/* Heer eines Volkes: je Rolle Einheiten der Stufe 1–2 (ohne seltene) */
const army = (f, want) => {
  const pool = Object.keys(U).filter(t => U[t].fac === f && !U[t].king && !U[t].rare && !U[t].cre && (U[t].tier || 1) <= 2);
  const out = [];
  for (const [r, n] of Object.entries(want)) {
    const L = pool.filter(t => roleOf({ t }) === r);
    for (let i = 0; i < n && L.length; i++) out.push(mk(L[i % L.length], ''));
  }
  return out;
};
const WANT = { line: 3, pike: 2, cav: 2, shoot: 2, mon: 1 };
for (const k of V2) {
  const f = STRAT[k].fac;
  newRun();
  setFac(f);
  const A = army(f, WANT);
  chk(stratFit(k, A).ok, `${STRAT[k].n} passt zu einem gemischten Heer (${stratFit(k, A).why})`);
  const other = V2.find(x => STRAT[x].fac !== f);
  chk(!stratFit(other, A).ok && !stratBest(A).includes(other), `${FAC[f].n}: ${STRAT[other].n} gesperrt`);
}
// Wirkungen über die Hüllen um hurt, morTest, hitMods
{
  newRun();
  setFac('ba');
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', { form: ['blutrausch', 'tercio'] }), { t: 10 });
  const mkB = (t, side, x, y, fa) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; o.fa = fa; return o; };
  const a = mkB('bAX', 0, 60, 80, -Math.PI / 2), z = mkB('bAX', 1, 60, 74, Math.PI / 2);
  simSetup([a, z], {});
  CTX.t = 10;
  z.hp = 1;
  hurt(z, 5, CTX.us, a);
  chk(z.hp <= 0 && a.rageT === 20 && a.rageV === SVX2.rausch.atk, 'Blutrausch: Vernichtung macht rasend (über die Hülle um hurt)');
  chk(sv2F(0, 'mor') && STRAT.blutrausch.mor(a) === SVX2.rausch.mor && !sv2F(1, 'mor'), 'Blutrausch: rasend besteht die Mutprobe; Tercio hat keinen Mut-Zuschlag');
  /* Mutprobe: mit Zuschlag 20 besteht auch ein Regiment mit Standhaftigkeit 1 immer */
  let pass = 0;
  for (let i = 0; i < 40; i++) { a.flee = 0; a.ld = 1; a.hp = a.max; morTest(a, CTX.us, 'flank'); pass += a.flee ? 0 : 1; }
  chk(pass === 40, 'Hülle um morTest: rasend 40 von 40 Mutproben bestanden (' + pass + ')');
  const pk = Object.keys(U).find(t => U[t].fac === 'he' && roleOf({ t }) === 'pike' && !U[t].rare),
    sh = Object.keys(U).find(t => U[t].fac === 'he' && roleOf({ t }) === 'shoot' && !U[t].rare),
    p1 = mkB(pk, 1, 40, 30, Math.PI / 2), s1 = mkB(sh, 1, 46, 30, Math.PI / 2), s2 = mkB(sh, 1, 100, 30, Math.PI / 2);
  CTX.us = [a, p1, s1, s2];
  chk(STRAT.tercio.sq(p1, CTX.us) && STRAT.tercio.sq(s1, CTX.us) && !STRAT.tercio.sq(s2, CTX.us), 'Tercio: Pike und Schützen daneben als Karree, Schützen allein nicht');
  /* Angriff von der Seite auf die Schützen neben der Pike: mit Tercio kein Flankenzuschlag (Piken stehen ohnehin als Karree) */
  const side = mkB('bAX', 0, 52, 30, Math.PI);
  CTX.us = [side, p1, s1, s2];
  const fm0 = s1.fm, ev1 = {}, r1 = hitMods(side, s1, CTX.us, UB(side), UB(s1), false, ev1, 100);
  CTX.form = ['blutrausch', 'linie'];
  const ev2 = {}, r2 = hitMods(side, s1, CTX.us, UB(side), UB(s1), false, ev2, 100);
  chk(!ev1.flank && !ev1.rear && (ev2.flank || ev2.rear) && r1.a < r2.a && s1.fm === fm0 && fm0 !== 'square', `Tercio: Schützen ohne Flankenzuschlag (${r1.a} gegen ${r2.a} ohne Tercio), Formation danach wieder wie vorher`);
  CTX.form = ['grollschwur', 'linie'];
  a.hp = a.max; chk(STRAT.grollschwur.mor(a) === SVX2.groll.mor, 'Grollschwur: über halben LP besteht die Mutprobe');
  a.hp = a.max * 0.4; chk(STRAT.grollschwur.mor(a) === 0, 'Grollschwur: darunter nicht');
}
// ganze Schlachten mit jeder neuen Strategie
for (const k of V2) {
  const f = STRAT[k].fac;
  newRun();
  setFac(f);
  S.map = mkMap(0);
  const K = S.units.find(isK), A = army(f, WANT), EK = S.ai[0].king, E = army('zw', { line: 3, shoot: 2, cav: 1 });
  place([K, ...A], 0, S.map);
  place([EK, ...E], 1, S.map);
  let r, err = '';
  try {
    r = simulate([K, ...A], [EK, ...E], false, null, null, { map: S.map, w: 'klar', form: [k, 'linie'], genFree: [3, 3] });
  } catch (e) { err = e.message; }
  const tk = new Set(r ? r.frames.flatMap(F => F.us.filter(o => o.side === 0 && o.tk).map(o => o.tk)) : []);
  chk(!err && r && r.out, `${STRAT[k].n}: Schlacht läuft (${err || r.out}; Aufgaben: ${[...tk].join(', ')})`);
}
