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
