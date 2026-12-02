// Fall des Lagers (21-lager.js): Moral −30, die Schlacht läuft weiter
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
  const campT = Object.keys(U).find(k => U[k].king);
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; return o; };
  const c = mkB(campT, 0, 60, 140), a = mkB('bAX', 0, 60, 100), e = mkB('bAX', 1, 60, 130);
  const us = [c, a, e];
  CTX.us = us; CTX.ev = [];
  CTX.mor = [80, 100];
  CTX.ml = [10, 10];
  chk(simAlive(us, 0), 'vor dem Fall kampffähig');
  hurt(c, c.hp + 5, us, e);
  chk(c.hp <= 0 && CTX.mor[0] === 80 - LAGERFALL.mor, 'Lager fällt: Moral ' + CTX.mor[0] + ' (80 − ' + LAGERFALL.mor + ')');
  chk(simAlive(us, 0), 'Seite bleibt kampffähig – die Schlacht endet nicht');
  chk(CTX.ev.some(x => x.k === 'campfall' && x.side === 0) && typeof VTXT.campfall === 'function' && /Lager/.test(VTXT.campfall(CTX.ev.find(x => x.k === 'campfall'))), 'Ereignis und Text im Kampfbericht');
  hurt(c, 10, us, e);
  chk(CTX.mor[0] === 80 - LAGERFALL.mor, 'Malus nur einmal');
  CTX.mor[0] = 20; c.kdU = 0; c.hp = 5; c.dd = 0;
  hurt(c, 10, us, e);
  chk(CTX.mor[0] === 0 && !simAlive(us, 0), 'bei wenig Moral bricht die Armee durch den Fall (Moral 0)');
}
