// Ohne Munition in den Nahkampf (22-munition.js, Florens 3.12., 22:49)
const chk = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok', m); };
{
  const m = mkMap(0); mapDims(m);
  CTX = Object.assign(simCtx(m, 'klar', {}), { t: 10 });
  const mkB = (t, side, x, y) => { const o = bu(Object.assign(mk(t), { pos: { x, y } }), side, {}); o.x = x; o.y = y; return o; };
  const K = Object.keys(U);
  const archT = K.find(t => ROLE[t] === 'schuetzen' && U[t].cls === 'foot' && isRanged(t) && !U[t].nomelee && ammoOf(t) > 0),
    artT = K.find(t => ROLE[t] === 'artillerie' && isRanged(t) && ammoOf(t) > 0),
    hcT = K.find(t => U[t].cls === 'cav' && isRanged(t) && !U[t].nomelee && ammoOf(t) > 0 && !isHunter({ t }));
  chk(archT && artT, 'Testeinheiten gefunden: ' + archT + ', ' + artT + ', ' + hcT);
  const a = mkB(archT, 0, 60, 100), e1 = mkB('bAX', 1, 60, 60), e2 = mkB('bAX', 1, 20, 130);
  const us = [a, e1, e2];
  CTX.us = us; CTX.ev = []; CTX.mor = [100, 100]; CTX.ml = [10, 10];
  const k0 = kindOf(a);
  chk(a.am > 0 && !ausgeschossen(a) && k0 === 'shoot', 'mit Munition: Schützen (' + k0 + ')');
  a.am = 0;
  chk(ausgeschossen(a) && ['line', 'stoss'].includes(kindOf(a)), 'ohne Munition: Nahkämpfer (' + kindOf(a) + ')');
  const A = { u: a, foes: [e1, e2] };
  chk(munGoal(A, { x: 60, y: 120 }) === e1 && munGoal(A, null) === e1, 'Punkt oder Stehen → nächster gesehener Feind');
  chk(munGoal(A, e2) === e2, 'Feind als Ziel bleibt');
  a.ord = 'halt';
  chk(munGoal(A, null) === null, '„Halten“ bleibt stehen');
  a.ord = 'auto';
  CTX.mor[0] = 20;
  chk(munGoal(A, null) === null, 'Moral unter 25: bleibt');
  CTX.mor[0] = 100;
  chk(munGoal({ u: a, foes: [] }, null) === null, 'kein Feind in Sicht: wie vorher');
  const art = mkB(artT, 0, 70, 120);
  art.am = 0;
  chk(!ausgeschossen(art) && kindOf(art) === 'siege', 'Geschütze bleiben Geschütze');
  if (hcT) {
    const h = mkB(hcT, 0, 80, 120);
    h.am = 0;
    chk(kindOf(h) === 'cav' && roleOf(h) === 'cav', 'berittene Schützen werden Reiterei');
  }
  MUNX.on = 0;
  chk(kindOf(a) === k0, 'Schalter aus: wie vorher');
  MUNX.on = 1;
}
