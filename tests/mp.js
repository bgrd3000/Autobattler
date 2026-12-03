/* Mehrspieler-Server ohne Browser: komplette Feldzüge mit 1–5 Menschen (Bots), dazu Drehung der Gastsicht.
   Aufruf: node tests/mp.js */
const fs = require('fs');
const os = require('os');
const path = require('path');
const MP = require('../mp.js');
const T = MP._t;
let fail = 0,
  ok = 0;
const chk = (c, m) => (c ? ok++ : (fail++, console.log('  FAIL ' + m)));
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-'));
MP.init(path.join(__dirname, '..'), data);
const X = T.X();
/* seit 0.20 endlos: Ende, wenn kein Mensch mehr übrig ist; old = ältere Partie mit fester Zahl Schlachten */
const CASES = [
  { NH: 1 },
  { NH: 2, lives: 1 },
  { NH: 3 },
  { NH: 5, lives: 1 },
  { NH: 1, n: 3, facs: ['zw', 'or'], lives: 5 },
  { NH: 2, n: 2 },
  { NH: 2, n: 4, facs: ['zw', 'or', 'ba'], lives: 1 },
  { NH: 3, leave: 'draft' },
  { NH: 3, leave: 'build' },
  { NH: 2, n: 2, leave: 'route' },
  { NH: 2, n: 4, old: 4 }
];
for (const C of CASES) {
  const NH = C.NH,
    LV = C.leave,
    n = C.n || 5,
    lv = C.lives || 3;
  const G = T.create('Test', 'P0', NH, C);
  if (C.old) G.nb = C.old; /* ältere Partie mit fester Länge */
  chk(C.old || (G.nb === 0 && G.lives === lv), `${NH}/${n}: endlos mit ${lv} Leben`);
  for (let i = 1; i < NH; i++) T.join(G, 'P' + i);
  if (NH === 1) T.start(G);
  const H = G.seats.map((s, i) => i).filter(i => G.seats[i].k === 'h');
  chk(G.seats.length === n && G.status === 'run', `${NH} Menschen: ${n} Plätze, Spiel läuft`);
  const facs = C.facs || X.MPX.facs(); /* alle Völker, auch die neuen (19-volk-*.js) */
  H.forEach((s, i) => T.setFac(G, s, facs[i]));
  let dup = false;
  try {
    if (NH > 1) T.setFac(G, H[1], facs[0]);
  } catch (e) {
    dup = true;
  }
  chk(NH === 1 || dup || G.phase !== 'fac', 'Volk doppelt wählen geht nicht');
  const E = f => {
    X.setS({ round: G.round, uid: G.uid, map: { i: 0, n: '', mods: [] }, units: [] });
    const r = f(X.MPX);
    G.uid = X.getS().uid;
    return JSON.parse(JSON.stringify(r));
  };
  const sh = {};
  H.forEach(s => (sh[s] = E(M => M.ai('bot' + s, G.seats[s].fac))));
  let guard = 0,
    flipOk = true,
    pvp = 0,
    outOk = true,
    lastR = 0;
  while (G.status !== 'over' && guard++ < 5000) {
    /* Ausgeschiedene: keine Paarung, kein Pack */
    if (G.round !== lastR) {
      lastR = G.round;
      const outS = G.seats.map((x, i) => i).filter(i => G.seats[i].out);
      if (G.pairs.some(p => outS.includes(p.a) || outS.includes(p.b))) outOk = false;
      if (G.phase === 'draft' && outS.some(s => G.dr.q[s].length)) outOk = false;
    }
    if (LV && G.round === (LV === 'draft' ? 3 : 2) && G.phase === LV && H.length === NH) {
      const who = H[H.length - 1];
      T.leave(G, who);
      H.pop();
      chk(G.seats[who].k === 'ai', `Aussteiger ${LV}: Platz wird KI`);
      continue;
    }
    if (G.phase === 'draft') {
      let did = false;
      for (const s of H) {
        if (!G.dr) break; /* Draft eben fertig geworden */
        const q = G.dr.q[s];
        if (!q.length) continue;
        const it = T.pick(G, s, q[0].id, 0);
        sh[s].stash.push({ type: 'st', k: it.k, q: it.q || 1 });
        sh[s].col[it.k] = (sh[s].col[it.k] || 0) + 1;
        did = true;
      }
      if (!did) break;
    } else if (G.phase === 'build') {
      for (const s of H) {
        const p = G.pairs.find(q => q.a === s || q.b === s);
        if (G.sub[s] || !p || G.seats[s].out) continue;
        const v = T.view(G, s);
        X.setS({ round: G.round, uid: G.uid, map: v.pair.map, units: [] });
        const a = JSON.parse(JSON.stringify(sh[s])),
          side = JSON.parse(JSON.stringify(X.MPX.testSide(a)));
        G.uid = X.getS().uid;
        Object.assign(sh[s], { units: a.units, stash: a.stash, chr: a.chr });
        T.ready(G, s, side, []);
        if (p.done && !v.pair.ai) {
          pvp++;
          for (const z of [p.a, p.b]) {
            const r = JSON.parse(fs.readFileSync(path.join(data, 'mp', `${G.id}-${z}.res.json`), 'utf8'));
            const f0 = r.r.frames[0].us,
              my = f0.filter(u => u.side === 0),
              y = my.reduce((t, u) => t + u.y, 0) / my.length;
            if (!(y > X.GH / 2)) flipOk = false;
          }
        }
      }
    } else if (G.phase === 'route') {
      for (const s of H) if (G.routeOpts[s]) T.route(G, s, G.routeOpts[s][0]);
    } else break;
  }
  const Hs = G.seats.map((x, i) => i).filter(i => G.seats[i].k === 'h');
  if (C.old) chk(G.status === 'over' && G.round === C.old, `${NH}/${n}: alte Partie endet nach ${C.old} Schlachten (${G.round})`);
  else {
    const alive = G.seats.filter(x => !x.out).length;
    chk(G.status === 'over' && (Hs.every(s => G.seats[s].out) || alive === 1), `${NH}/${n}: endet, wenn kein Mensch (oder nur ein Heer) übrig ist (Runde ${G.round})`);
    chk(Hs.filter(s => G.seats[s].out).every(s => G.tab[s].l === lv) && Hs.filter(s => !G.seats[s].out).every(s => G.tab[s].l < lv), `${NH}/${n}: Ausgeschiedene haben genau ${lv} Niederlagen, Übrige weniger`);
    chk(outOk, `${NH}/${n}: Ausgeschiedene ohne Paarung und Pack`);
  }
  chk(
    G.seats.every(x => (C.facs || facs).includes(x.fac)),
    `${NH}/${n}: nur gewählte Völker`
  );
  const games = Object.values(G.tab).reduce((t, x) => t + x.w + x.d + x.l, 0);
  if (C.old) chk(games === C.old * 2 * Math.floor(n / 2), `${NH}/${n}: Schlachten je Runde in der Rangliste (${games})`);
  chk(flipOk, `${NH} Menschen: Gast sieht sein Heer unten (${pvp} Menschenduelle)`);
}
{
  const G = T.create('Ende', 'P0', 2);
  T.join(G, 'P1');
  T.setFac(G, 0, 'zw');
  T.setFac(G, 1, 'or');
  T.leave(G, 1);
  chk(G.status === 'run' && G.seats[1].k === 'ai', 'Gast steigt aus, Spiel läuft weiter');
  T.leave(G, 0);
  chk(G.status === 'over' && T.view(G, 0).ended, 'Gastgeber beendet für alle');
}
{
  /* Aufräumen: allein gespielte Partien nach 14 Tagen, andere (und offene Einladungen) nach 45 Tagen */
  const day = 864e5,
    mk = (nh, startIt) => {
      const G = T.create('Alt', 'P0', nh);
      if (startIt) T.start(G);
      return G;
    },
    soloG = mk(1, true),
    duo = mk(2, false),
    duoRun = mk(2, false);
  T.join(duoRun, 'P1');
  const files = id => fs.readdirSync(path.join(data, 'mp')).filter(f => f.startsWith(id)).length;
  chk(T.solo(soloG) && !T.solo(duo) && !T.solo(duoRun), 'Aufräumen: allein / Einladung / zu zweit erkannt');
  const now = Date.now();
  [soloG, duo, duoRun].forEach(G => (G.upd = now - 20 * day));
  T.prune(now);
  chk(!T.games.has(soloG.id) && files(soloG.id) === 0, 'Aufräumen: allein gespielte Partie nach 20 Tagen samt Dateien gelöscht');
  chk(T.games.has(duo.id) && T.games.has(duoRun.id), 'Aufräumen: Partien zu zweit und Einladungen bleiben nach 20 Tagen');
  [duo, duoRun].forEach(G => (G.upd = now - 46 * day));
  T.prune(now);
  chk(!T.games.has(duo.id) && !T.games.has(duoRun.id), 'Aufräumen: nach 46 Tagen verfällt jede Partie');
}
{
  /* Feldzug-Teile (46-mp-feld.js): Kampfwirkungen (u.xb), Wirkungen auf das KI-Heer (fev) und Wetterwunsch gegen KI */
  const G = T.create('Feld', 'P0', 1);
  T.start(G);
  T.setFac(G, 0, 'zw');
  const E = f => {
    X.setS({ round: G.round, uid: G.uid, map: { i: 0, n: '', mods: [] }, units: [] });
    const r = f(X.MPX);
    G.uid = X.getS().uid;
    return JSON.parse(JSON.stringify(r));
  };
  const me = E(M => M.ai('bot', 'zw'));
  for (let g = 0; g < 200 && G.phase === 'draft'; g++) {
    const q = G.dr.q[0];
    if (!q.length) break;
    const it = T.pick(G, 0, q[0].id, 0);
    me.stash.push({ type: 'st', k: it.k, q: it.q || 1 });
  }
  const p = G.pairs.find(q => q.a === 0 || q.b === 0),
    v = T.view(G, 0);
  chk(G.phase === 'build' && p && v.pair.ai && v.pair.foeAI && v.pair.foeAI.army.length, 'Feld: gegen KI, dessen Heer kommt mit der Ansicht');
  X.setS({ round: G.round, uid: G.uid, map: v.pair.map, units: [] });
  const side = JSON.parse(JSON.stringify(X.MPX.testSide(me)));
  G.uid = X.getS().uid;
  const reg = side.us.find(u => u.pos && !/^KNG/.test(u.t));
  reg.xb = { atk: 99, ld0: 1, evil: 1 };
  reg.ev = { atk: 50 };
  const foe = v.pair.foeAI.army.filter(u => !X.MPX.isKing(u)),
    fev = {};
  foe.slice(0, 2).forEach(u => (fev[u.uid] = { out: 1 }));
  if (foe[2]) fev[foe[2].uid] = { wnd: 30, atk: -99 };
  T.ready(G, 0, side, [], { fev, wx: 'nebel' });
  const r = JSON.parse(fs.readFileSync(path.join(data, 'mp', `${G.id}-0.res.json`), 'utf8')).r,
    f0 = r.frames[0].us,
    n1 = f0.filter(u => u.side === 1).length,
    n1all = v.pair.foeAI.army.filter(u => u.pos).length;
  chk(p.done && n1 === n1all - Math.min(2, foe.length - 1), `Feld: „fehlt“ nimmt bis zu zwei KI-Regimenter vom Feld (${n1} von ${n1all})`);
  chk(G.sub[0].wx === 'nebel' && G.sub[0].fev, 'Feld: Wetterwunsch und Wirkungen gespeichert');
  /* Prüfungen im Kern: Grenzen und u.ev raus */
  const A = E(M => ({ us: [{ t: 'x', xb: { atk: 99, evil: 1 }, ev: { atk: 50 } }] }));
  X.setS({ round: 1, uid: 1, map: { i: 0, n: '', mods: [] }, units: [] });
  const c = X.MPX.sideClean(A).us[0];
  chk(c.xb.atk === 10 && !c.xb.evil && !c.ev, 'Feld: u.xb in Grenzen, u.ev der Menschen gilt nicht');
  chk(X.MPX.wxOk('nebel') && !X.MPX.wxOk('lava'), 'Feld: nur bekanntes Wetter');
}
fs.rmSync(data, { recursive: true, force: true });
console.log(`mp.js: ${ok} ok, ${fail} Fehler`);
process.exit(fail ? 1 : 0);
