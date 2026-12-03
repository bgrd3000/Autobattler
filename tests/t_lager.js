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
// Nach dem Fall: die Gegner jagen die Überlebenden (Florens, 3.12., 21:53)
{
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
  const campT = Object.keys(U).find(k => U[k].king),
    siegeT = Object.keys(U).find(k => roleOf({ t: k }) === 'siege');
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; return o; };
  const c = mkB(campT, 0, 60, 140), a = mkB('bAX', 0, 20, 40), b = mkB('bAX', 0, 100, 60), e = mkB('bAX', 1, 90, 120);
  const us = [c, a, b, e];
  CTX.us = us; CTX.ev = []; CTX.mor = [100, 100]; CTX.ml = [10, 10];
  const pt = { x: 60, y: 140, adv: 1 };
  chk(lagerJagd(e, pt) === pt, 'Lager steht: Ziel bleibt');
  hurt(c, c.hp + 5, us, e);
  chk(lagerJagd(e, pt) === b, 'Lager gefallen: statt Punkt der nächste Überlebende');
  chk(lagerJagd(e, a) === a && lagerJagd(e, null) === null && lagerJagd(e, { stay: 1 }).stay, 'Feind als Ziel, Stehenbleiben bleiben unverändert');
  b.x = 75; b.y = 40; a.x = 70; a.y = 40; /* a jetzt nur wenig näher: Ziel wird gehalten */
  chk(lagerJagd(e, pt) === b, 'Ziel wird gehalten, solange kein anderer deutlich näher ist');
  b.hp = 0;
  chk(lagerJagd(e, pt) === a, 'fällt das Ziel, kommt der nächste');
  if (siegeT) {
    const g = mkB(siegeT, 1, 90, 125);
    chk(lagerJagd(g, pt) === pt, 'Geschütze bleiben in Stellung');
  }
  chk(lagerJagd(a, pt) === pt, 'eigene Seite (Lager gefallen) jagt nicht');
  LAGERJAGD.on = 0;
  chk(lagerJagd(e, pt) === pt, 'Schalter aus: wie vorher');
  LAGERJAGD.on = 1;
}
