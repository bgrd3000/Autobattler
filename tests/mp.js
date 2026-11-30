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
const CASES = [
  { NH: 1 },
  { NH: 2 },
  { NH: 3 },
  { NH: 5 },
  { NH: 1, n: 3, nb: 4, facs: ['zw', 'or'] },
  { NH: 2, n: 2, nb: 6 },
  { NH: 2, n: 4, nb: 4, facs: ['zw', 'or', 'ba'] },
  { NH: 3, leave: 'draft' },
  { NH: 3, leave: 'build' },
  { NH: 2, n: 2, nb: 4, leave: 'route' }
];
for (const C of CASES) {
  const NH = C.NH,
    LV = C.leave,
    n = C.n || 5,
    nb = C.nb || 8;
  const G = T.create('Test', 'P0', NH, C);
  for (let i = 1; i < NH; i++) T.join(G, 'P' + i);
  if (NH === 1) T.start(G);
  const H = G.seats.map((s, i) => i).filter(i => G.seats[i].k === 'h');
  chk(G.seats.length === n && G.status === 'run', `${NH} Menschen: ${n} Plätze, Spiel läuft`);
  const facs = C.facs || ['zw', 'or', 'ba', 'de', 'he'];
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
    pvp = 0;
  while (G.status !== 'over' && guard++ < 5000) {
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
        if (G.sub[s] || !p) continue;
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
  chk(
    G.status === 'over' && G.round === nb,
    `${NH}/${n}: Feldzug bis Schlacht ${nb} (${G.status} ${G.round})`
  );
  chk(
    G.seats.every(x => (C.facs || facs).includes(x.fac)),
    `${NH}/${n}: nur gewählte Völker`
  );
  const games = Object.values(G.tab).reduce((t, x) => t + x.w + x.d + x.l, 0);
  chk(games === nb * 2 * Math.floor(n / 2), `${NH}/${n}: Schlachten je Runde in der Rangliste (${games})`);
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
fs.rmSync(data, { recursive: true, force: true });
console.log(`mp.js: ${ok} ok, ${fail} Fehler`);
process.exit(fail ? 1 : 0);
