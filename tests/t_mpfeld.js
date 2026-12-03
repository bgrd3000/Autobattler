/* Mehrspieler: Feldzug-Teile online (46-mp-feld.js, MPON/mpXb in 35-mpcore.js; claude/mehrspieler-features.md) */
const click = (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } });
const chk = (c, m) => {
  if (!c) {
    console.log('FAIL', m);
    process.exitCode = 1;
  } else console.log('ok', m);
};
const start = f => {
  click('restart');
  click('fac', f || 'zw');
  click('autoD');
};
const posAll = L => L.forEach((u, i) => (u.pos = u.pos || { x: 10 + 4 * i, y: 20 }));
const clone = o => JSON.parse(JSON.stringify(o));
const mpOn = (foe, round = 3) => {
  S.mp = { id: 'g', t: 't', r: round, rest: false, wait: '' };
  S.round = round;
  S.mpFoe = S.opp = foe;
  S.phase = 'build';
  S.step = 'build';
};

/* ── Tabelle ── */
{
  start('zw');
  chk(!mpOff('events'), 'Einzelspiel: nichts gesperrt');
  mpOn({ n: 'Bob', fac: 'or', seat: 1, human: true, units: [], army: [] });
  chk(!mpOff('events') && !mpOff('glory') && mpOff('rekruten') && mpOff('konter'), 'Mehrspieler: Ereignisse/Ruhm an, Rekruten/Konter aus');
  S.mp = null;
}

/* ── Kampfwirkungen mitschicken: Server rechnet dasselbe Kampfbild ── */
{
  start('zw');
  const L = S.units.filter(u => !U[u.t].king);
  posAll(S.units);
  const u = L[0];
  u.vw = 5; /* ruhmreich: +1 Mut, +1 Angriff (33-glory) */
  u.gn = 'Die Eisernen von Test';
  u.ev = { atk: 2, wnd: 30, fear: 1 };
  const full = bu(u, 0),
    x = mpXb(u);
  chk(x && x.atk === 3 && x.hpF > 0.6 && x.hpF < 0.8 && x.fear === 1, 'mpXb: Ruhm + Ereignis als Zuschlag');
  chk(u.ev && u.ev.atk === 2 && EVB.length > 5, 'mpXb lässt u.ev und EVB unverändert');
  /* auf dem Server: Kopie, nicht in S.units; u.ev entfernt */
  const A = mpSideClean({ us: [{ ...clone(u), xb: x }] }),
    c = A.us[0];
  chk(!c.ev && c.xb.atk === 3, 'mpSideClean: u.ev weg, u.xb geprüft');
  const b = bu(c, 0);
  chk(b.atk === full.atk && b.ld === full.ld && b.hp === full.hp && b.max === full.max && b.fear === full.fear, `Server-Kampfbild = Browser (Angriff ${b.atk}/${full.atk}, LP ${b.hp}/${full.hp})`);
  /* Grenzen gegen veränderte Browser */
  const y = mpXbClean({ atk: 99, maxR: 9, hpF: 0, evil: 1 });
  chk(y.atk === MPXB.atk[1] && y.maxR === 2 && y.hpF === MPXB.hpF[0] && !('evil' in y), 'mpXbClean: Grenzen, unbekannte Felder weg');
  /* ohne Wirkung kein u.xb; mpSideOut entfernt u.ev */
  delete u.ev;
  u.vw = 0;
  delete u.gn;
  S.mp = { id: 'g', t: 't', r: 1 };
  const O = mpSideOut();
  chk(O.us.every(v => !v.ev) && O.us.filter(v => v.xb).length === 0, 'mpSideOut: ohne Wirkungen kein u.xb');
  L[1] && ((L[1].ev = { atk: 3 }), (L[1].pos = L[1].pos || { x: 30, y: 20 }));
  const O2 = mpSideOut();
  chk(!L[1] || O2.us.some(v => v.xb && v.xb.atk === 3), 'mpSideOut: Ereignis-Wirkung reist als u.xb');
  S.mp = null;
}

/* ── Wirkungen auf ein KI-Heer ── */
{
  const f = mpFevClean({ 1: { atk: -20, out: 1 }, 2: { out: 1 }, 3: { out: 1 }, 4: { bad: 5 } });
  chk(f[1].atk === -6 && f[1].out && f[2].out && !(f[3] && f[3].out) && !f[4], 'mpFevClean: Grenzen, höchstens 2 fehlen');
  start('zw');
  const K = S.units.find(isK),
    R = S.units.filter(u => !isK(u));
  const ai = { army: [{ ...clone(K), uid: 1 }, { ...clone(R[0]), uid: 5 }, { ...clone(R[1] || R[0]), uid: 6 }] };
  const B = mpFevOn(ai, { 5: { out: 1 }, 6: { out: 1 } });
  chk(B.army.some(u => u.uid !== 1), 'mpFevOn: ein Regiment bleibt immer');
  const C = mpFevOn(ai, { 5: { out: 1 }, 6: { wnd: 30 } });
  chk(C.army.length === 2 && C.army.find(u => u.uid === 6).ev.wnd === 30 && ai.army[2].ev === undefined, 'mpFevOn: fehlt weg, Wirkung an Kopie');
}

/* ── Gegen Menschen: eigene statt gegnerischer Wirkungen ── */
{
  start('zw');
  posAll(S.units);
  S.map = S.map || mkMap(0);
  mpOn({ n: 'Bob', fac: 'or', seat: 1, human: true, units: [], army: [] });
  const d = ewD.out(2);
  chk(/Angriff/.test(d) && !/fehlt/.test(d), 'Mensch: „Feind fehlt“ beschrieben als eigener Angriff');
  ew.out(2);
  chk(evRegs().some(u => u.ev && u.ev.atk === EWQ.big), 'Mensch: „Feind fehlt“ wirkt als +Angriff aufs eigene Heer');
  const n0 = (S.map.mods || []).length;
  ew.terr('swamp', 'foe');
  const M = S.map.mods.slice(n0);
  chk(M.length && M.every(m => m.k === 'X'), 'Mensch: Sumpf vor seiner Front → Palisaden vor deiner');
  const w0 = S.wx;
  ew.wx('frost');
  chk(S.wx === w0 && evRegs().some(u => u.ev && u.ev.calm), 'Mensch: Wetter bleibt, dafür fliehen nicht');
  ew.wnd([], 35);
  chk(evRegs().some(u => u.ev && u.ev.hpP === 35), 'Mensch: „Feind angeschlagen“ → +35 % LP eigen');
  const own = evRegs().slice(0, 1);
  const a0 = own[0].ev ? own[0].ev.atk || 0 : 0;
  ew.big(own, 'atk', -2);
  chk((own[0].ev.atk || 0) === a0 - 2, 'Mensch: eigene Nachteile bleiben');
  /* gegen KI wirkt alles auf sein Heer */
  start('zw');
  posAll(S.units);
  const foe = { n: 'KI', fac: 'or', seat: 2, human: false, army: clone(S.units.filter(u => !U[u.t].king).slice(0, 3)), units: [] };
  foe.army.forEach((u, i) => (u.uid = 9000 + i));
  mpOn(foe);
  mpFoeSync({ pair: { foe: 2 } });
  chk(S.opp.units === S.opp.army, 'KI: Heer für die Ereignisse sichtbar (evFoe)');
  ew.out(1);
  ew.wx('nebel');
  const X = mpFoeOut();
  chk(X.fev && Object.values(X.fev).some(e => e.out) && X.wx === 'nebel', 'KI: Wirkung und Wetterwunsch werden mitgeschickt');
  S.mp = null;
}

/* ── Nach dem Draft: Ereignis und Rede einmal je Runde ── */
{
  start('zw');
  Object.assign(EVQ, { p: 1 });
  const ai = S.ai[0];
  Object.assign(ai, { seat: 1, human: false, army: ai.army && ai.army.length ? ai.army : ai.units });
  mpOn(ai);
  S.evLast = { out: 'win' };
  mpLate();
  chk(S.mpLateR === S.round && S.foeTalk && S.foeTalk.gn, 'mpLate: Rede mit General');
  chk(!!S.evt, 'mpLate: Ereignis gezogen');
  const E = S.evt;
  mpLate();
  chk(S.evt === E, 'mpLate: nur einmal je Runde');
  mpGenSave();
  const gn = S.opp.gn;
  S.ai = [{ n: S.opp.n, seat: 1, fac: 'or' }, { n: 'Mensch', seat: 2, human: true, fac: 'ba' }];
  mpGenLoad();
  chk(S.ai[0].gn === gn && S.ai[1].gn === 'Mensch', 'Generäle bleiben über Runden; Mensch = eigener Name');
  /* gegen einen Menschen: Rede ohne Heer */
  S.evt = null;
  mpOn({ n: 'Anna', fac: 'ba', seat: 2, human: true, units: [], army: [] }, 4);
  mpLate();
  chk(S.foeTalk && S.foeTalk.gn === 'Anna' && !S.foeTalk.core.length && !S.foeTalk.P.some(p => /0 Regimenter/.test(p)), 'Rede gegen Menschen: sein Name, kein Heer verraten');
  /* aussetzen: nichts */
  S.evt = null;
  S.foeTalk = null;
  mpOn({ n: 'Anna', fac: 'ba', seat: 2, human: true, units: [], army: [] }, 5);
  S.mp.rest = true;
  mpLate();
  chk(!S.evt && !S.foeTalk, 'Aussetzen: kein Ereignis, keine Rede');
  Object.assign(EVQ, EVQ0);
  S.mp = null;
}

/* ── Nach der Schlacht im Mehrspieler: Ruhm, Serie, Fehde zählen ── */
{
  start('zw');
  const u = S.units.find(x => !U[x.t].king);
  posAll(S.units);
  mpOn({ n: 'Anna', fac: 'ba', seat: 2, human: true, units: [], army: [], gn: 'Anna' });
  u.vw = 2;
  S.round = 6;
  hookEmit('battle', { out: 'win', casU: [[0, u.uid, 0]], rep: [{ side: 0, sg: false, id: u.uid, alive: true, n0: 10, n: 10 }] });
  chk(S.evLast && S.evLast.out === 'win' && S.evStreak >= 1, 'Mehrspieler: Ausgang zählt für Ereignisse und Übermut');
  chk(u.vw === 3, 'Mehrspieler: Regiment zählt den Sieg (Ruhm)');
  S.mp = null;
}

/* ── Rundenmeldung der Haken bleibt im Mehrspieler erhalten ── */
{
  start('zw');
  chk(typeof S.msgHk === 'string', 'startRound merkt Meldungen der Haken (S.msgHk)');
}
