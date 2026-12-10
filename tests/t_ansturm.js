// Sturmangriff wächst mit dem Anlauf (21-combat.js, chgK): Reiterei ab 16 Schritt, voll ab 32
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
  const cavT = Object.keys(U).find(k => U[k].cls === 'cav' && !U[k].charge && !U[k].king && !U[k].rare);
  const footT = 'bAX';
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; o.fa = side ? Math.PI / 2 : -Math.PI / 2; return o; };
  const ks = [];
  for (const run of [0, 16, 20, 24, 32, 48]) {
    const u = mkB(cavT, 0, 60, 80), t = mkB(footT, 1, 60, 74);
    CTX.us = [u, t];
    u.run = run;
    const r = hitMods(u, t, CTX.us, UB(u), UB(t), false, {}, 100);
    ks.push([run, r.a, r.chg]);
  }
  const A = Object.fromEntries(ks.map(([r, a]) => [r, a]));
  chk(A[0] === A[16], 'bis 16 Schritt kein Zuschlag (' + A[0] + ' / ' + A[16] + ')');
  chk(A[16] < A[20] && A[20] < A[24] && A[24] < A[32], 'Zuschlag wächst mit dem Anlauf: ' + ks.map(k => k[0] + '→' + k[1]).join(', '));
  chk(A[32] === A[48], 'ab 32 Schritt voller Zuschlag, darüber nicht mehr');
  chk(Math.abs(A[24] - (A[0] + A[32]) / 2) <= 2, 'nach 24 Schritt etwa der halbe Zuschlag');
  const u = mkB(cavT, 0, 60, 80); u.run = 20;
  chk(chgK(u, UB(u)) < CHGRUN.show, 'Staubwolke erst ab halbem Zuschlag (20 Schritt: ' + chgK(u, UB(u)).toFixed(2) + ')');
}
// Zuschläge addieren sich mit Deckel; Durchbruch stapelt nicht mit dem Sturmangriff (Florens, 3.12., 22:40)
{
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; o.fa = side ? Math.PI / 2 : -Math.PI / 2; return o; };
  /* Zuschlag des Sturmangriffs allein: voller Anlauf gegen keinen Anlauf (andere Zuschläge wie Schlachtruf kürzen sich heraus) */
  const hm = (t, fm, run) => { const u = mkB(t, 0, 60, 80), z = mkB('bAX', 1, 60, 74); if (fm) u.fm = fm; CTX.us = [u, z]; u.run = run; return hitMods(u, z, CTX.us, UB(u), UB(z), false, {}, 100).a; };
  const full = (t, fm) => Math.round((100 * hm(t, fm, 40)) / hm(t, fm, 0));
  const ss = full('hSS');
  /* seit 10.12. Flieger mit Sturmangriff (charge wie die Adlerreiter, claude/modelle-echt.md): Zuschlag gedeckelt */
  chk(U.hSS.den === 5 && U.hSS.cls === 'fly' && ss === Math.round(100 * (1 + Math.min(CHGB.max, CHGB.charge + CHGB.wedge + 3 * CHGB.den))), 'Sturmschwadron (Flieger) im Keil gegen Fußvolk: ×' + ss / 100 + ' (als Reiterei ×2,05)');
  const chT = Object.keys(U).find(k => U[k].charge && U[k].cls === 'cav' && U[k].den >= 5);
  const ch = chT ? full(chT, 'wedge') : 0;
  chk(!chT || Math.abs(ch - 100 * (1 + CHGB.max)) <= 1, 'Ansturm + Keil + Wucht gedeckelt: ' + (chT || '-') + ' ×' + ch / 100 + ' (höchstens ×' + (1 + CHGB.max) + ')');
  const u = mkB('hSS', 0, 60, 80);
  u.brkN = 3; u.run = 40;
  chk(brkMult(u, false, UB(u)) === 1 && u.brkN === 3, 'Durchbruch-Zuschlag nicht beim Sturmangriff, kein Angriff verbraucht');
  u.run = 0;
  chk(brkMult(u, false, UB(u)) === BRK.atk && u.brkN === 2, 'ohne Anlauf wirkt der Durchbruch-Zuschlag');
  const ev = [];
  u.brkT = 0; breakThrough(u, ev); const t1 = u.brkT;
  CTX.t += 2; u.brkN = 1; breakThrough(u, ev);
  chk(u.brkT === t1 && u.brkN === 1 && ev.length === 1, 'kein neuer Durchbruch, solange der letzte läuft');
  CTX.t += BRK.t; breakThrough(u, ev);
  chk(u.brkN === BRK.n && ev.length === 2, 'danach wieder');
}
