// Völkerstrategien (22-volk-strat.js): nur fürs eigene Volk, Wirkungen im Kampf, ganze Schlachten
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
const VS = Object.keys(STRAT).filter(k => STRAT[k].fac);
{
  const facs = [...new Set(VS.map(k => STRAT[k].fac))];
  chk(VS.length === 15 && facs.length === 7 && facs.every(f => VS.filter(k => STRAT[k].fac === f).length >= 2), 'fünfzehn Völkerstrategien, je Volk mindestens zwei (' + VS.join(', ') + ')');
  chk(VS.every(k => SBILD[k] && STRAT[k].n && STRAT[k].d && !STRAT[k].hist && FAC[STRAT[k].fac]), 'jede mit Schaubild, Name, Text, gültigem Volk, ohne historisches Vorbild');
  chk(VS.every(k => stratOpen(k, STRAT[k].fac) && !stratOpen(k, STRAT[k].fac === 'zw' ? 'ba' : 'zw')), 'wählbar nur fürs eigene Volk');
  chk(Object.keys(STRAT).filter(k => !STRAT[k].fac).every(k => stratOpen(k, 'mb')), 'die allgemeinen für alle');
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
// Fit und Wahl je Volk
for (const k of VS) {
  const f = STRAT[k].fac;
  newRun();
  setFac(f);
  const A = army(f, WANT);
  chk(A.length >= 4, `${FAC[f].n}: Testheer (${A.length} Regimenter)`);
  chk(stratFit(k, A).ok, `${STRAT[k].n} passt zu einem gemischten Heer (${stratFit(k, A).why})`);
  const other = VS.find(x => STRAT[x].fac !== f);
  chk(stratFit(other, A).off && !stratBest(A).includes(other), `${FAC[f].n}: fremde Völkerstrategie (${STRAT[other].n}) gesperrt und nie empfohlen`);
}
// Wirkungen im Kampf
{
  newRun();
  setFac('ba');
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', { form: ['blutrausch', 'tercio'] }), { t: 10 });
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; o.fa = side ? Math.PI / 2 : -Math.PI / 2; return o; };
  const a = mkB('bAX', 0, 60, 80), z = mkB('bAX', 1, 60, 74);
  CTX.us = [a, z];
  stratFx(0, 'kill', a, z);
  chk(a.rageT === 20 && a.rageV === VSTRAT.rausch.atk && stratFx(0, 'mor', a) === VSTRAT.rausch.mor, 'Blutrausch: nach einer Vernichtung rasend, flieht nicht');
  chk(stratFx(1, 'kill', z, a) === 0 && !z.rageT, 'die Gegenseite (Tercio) hat keine Raserei');
  const pk = Object.keys(U).find(t => U[t].fac === 'he' && roleOf({ t }) === 'pike'),
    sh = Object.keys(U).find(t => U[t].fac === 'he' && roleOf({ t }) === 'shoot'),
    p1 = mkB(pk, 1, 40, 30), s1 = mkB(sh, 1, 46, 30), s2 = mkB(sh, 1, 100, 30);
  CTX.us = [a, z, p1, s1, s2];
  chk(stratFx(1, 'noFlank', p1, CTX.us) && stratFx(1, 'noFlank', s1, CTX.us) && !stratFx(1, 'noFlank', s2, CTX.us), 'Tercio: Pike und Schützen neben ihr ohne Flanke, Schützen allein nicht');
  CTX.form = ['grollschwur', 'sumpfflut'];
  a.hp = a.max; chk(stratFx(0, 'mor', a) === VSTRAT.groll.mor, 'Grollschwur: über halben LP besteht die Mutprobe');
  a.hp = a.max * 0.4; chk(stratFx(0, 'mor', a) === 0, 'Grollschwur: darunter nicht');
  const n1 = mkB('bAX', 1, 60, 64), n2 = mkB('bAX', 1, 120, 34);
  CTX.us = [a, z, n1, n2];
  stratFx(1, 'fall', z, CTX.us);
  chk(n1.rageT > CTX.t && !(n2.rageT > CTX.t), 'Flut aus dem Sumpf: Nachbarn eines Gefallenen schlagen härter zu, Ferne nicht');
}
// Warten auf die Bindung: Lanzenwellen, Sklavenschild
{
  const s = 0, us = [{ side: 0, hp: 5, t: Object.keys(U).find(t => U[t].fac === 'or' && roleOf({ t }) === 'cav'), wave: 1, x: 10, y: 0 }];
  const u2 = { side: 0, hp: 5, t: us[0].t, wave: 2, x: 30, y: 0 };
  us.push(u2);
  chk(!VREL.welle(u2, us), 'zweite Welle wartet, solange die erste frei reitet');
  us[0].pin = true;
  chk(VREL.welle(u2, us), 'zweite Welle reitet, sobald die erste gebunden ist');
  chk(!VREL.front(u2, us), 'Sklavenschild: gebundene Reiterei zählt nicht als Bindung der Front');
}
// ganze Schlachten mit jeder Völkerstrategie: kein Fehler, Aufgaben werden verteilt
for (const k of VS) {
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
// Keine echten Schlachten mehr in Fenster und Regeln (Florens, 4.12., 04:52)
{
  const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
  click('restart');
  click('fac', 'he');
  click('autoD');
  click('go', 'deploy');
  click('autoP');
  const H = stratModal() + rulesHTML();
  chk(!/Vorbild|Cannae|Gaugamela|Crécy|Azincourt|Leuktra|Leuthen|Killiecrankie|Liegnitz|Carrhae|Arausio|Sempach|Arsuf|Nieuwpoort|Pavia|Dunsinane|Hemmingstedt/.test(H) && Object.values(STRAT).every(f => !f.hist), 'Strategie-Fenster und Regeln nennen keine echte Schlacht');
}
// zweite Reihe (22-volk-strat-2.js): Haken spd und setup, Warten mit Frist
{
  const a = { side: 0, t: Object.keys(U).find(t => !U[t].king && roleOf({ t }) === 'cav'), hp: 10, am0: 8, am: 8, ld: 6 };
  CTX = simCtx(null, 'klar', {});
  CTX.form = ['ueberfall', 'linie'];
  CTX.t = 5;
  chk(stratFx(0, 'spd', a) === VSTRAT2.ueberfall.spd && stratFx(1, 'spd', a) === 0, 'Blitzüberfall: schneller in den ersten Sekunden, nur die eigene Seite');
  CTX.t = 30;
  chk(stratFx(0, 'spd', a) === 0, 'Blitzüberfall: danach normales Tempo');
  CTX.form = ['eisenwall', 'linie'];
  stratFx(0, 'setup', [a], 0);
  chk(a.am0 === 10 && a.am === 10, 'Eisenwall: 25 % mehr Munition (' + a.am0 + ')');
  CTX.form = ['hammerschlag', 'linie'];
  const m0 = CTX.mor[0];
  stratFx(0, 'setup', [a], 0);
  chk(CTX.mor[0] === m0 + VSTRAT2.hammer.mor, 'Hammerschlag: mehr Moral');
  CTX.t = 3;
  chk(!VREL.spaet(a, [a]), 'Wartende warten, solange vorn niemand kämpft');
  CTX.t = VSTRAT2.wartT;
  chk(VREL.spaet(a, [a]), 'Wartende brechen spätestens nach der Frist los');
  CTX = null;
}
