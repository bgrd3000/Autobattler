/* Sucht GEARP-Werte, die ein Ziel treffen (Koordinatensuche über tools/gear-tune.js, mehrere Läufe parallel).
   Aufruf: node tools/gear-fit.js <Ziel Güte 3 in %> <Ziel Güte 6 in %> [Runden] [N] [Einheiten]
   Start: FIT_START='{"atk":…}' (sonst die Werte aus dem Spielstand). Protokoll: FIT_LOG (Standard /tmp/gear-fit.log) */
const { spawn } = require('child_process'),
  fs = require('fs'),
  path = require('path'),
  os = require('os');
const T3 = 1 + +process.argv[2] / 100,
  T6 = 1 + +process.argv[3] / 100,
  ROUNDS = +process.argv[4] || 6,
  N = process.argv[5] || '16',
  NU = process.argv[6] || '30',
  LOG = process.env.FIT_LOG || '/tmp/gear-fit.log',
  JOBS = Math.max(1, Math.min(4, os.cpus().length));
const log = s => (fs.appendFileSync(LOG, s + '\n'), console.log(s));
let seq = 0;
function evalGP(gp, seed) {
  return new Promise(res => {
    const out = path.join(os.tmpdir(), `gf-${process.pid}-${seq++}.json`);
    const p = spawn('node', [path.join(__dirname, 'gear-tune.js'), N, NU], {
      env: { ...process.env, GP: JSON.stringify(gp), OUT: out, SEED: String(seed) },
      stdio: 'ignore'
    });
    p.on('exit', () => {
      const d = JSON.parse(fs.readFileSync(out, 'utf8'));
      fs.unlinkSync(out);
      res({ q3: d.all.q3, q6: d.all.q6, by: d.by });
    });
  });
}
/* Abweichung: relativ zum Zuschlag, beide Güten gleich gewichtet, dazu Gleichmaß über die Sterne */
function err(r) {
  const e = (v, t) => (v - t) / (t - 1);
  let s = e(r.q3, T3) ** 2 + e(r.q6, T6) ** 2;
  for (const st of [1, 2, 3]) s += 0.15 * (e(r.by[st].q3.med, T3) ** 2 + e(r.by[st].q6.med, T6) ** 2);
  return s;
}
async function pool(tasks) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: JOBS }, async () => {
      while (i < tasks.length) {
        const k = i++;
        out[k] = await tasks[k]();
      }
    })
  );
  return out;
}
(async () => {
  let cur = process.env.FIT_START ? JSON.parse(process.env.FIT_START) : { atk: 0.07, hp: 0.012, q: 0.33, arm: 1, aq: 0.25 };
  const STEP = { atk: 0.02, hp: 0.004, q: 0.12, arm: 0.2, aq: 0.1 },
    MIN = { atk: 0, hp: 0, q: 0, arm: 0.3, aq: 0 },
    MAX = { atk: 0.3, hp: 0.05, q: 1, arm: 1.2, aq: 0.4 };
  const keys = (process.env.FIT_KEYS || 'atk,hp,q,arm,aq').split(',');
  const pct = v => (v >= 1 ? '+' : '') + Math.round((v - 1) * 100) + ' %';
  const show = (gp, r) => `${JSON.stringify(gp)} → Güte 3 ${pct(r.q3)} (★ ${pct(r.by[1].q3.med)}, ★★ ${pct(r.by[2].q3.med)}, ★★★ ${pct(r.by[3].q3.med)}) · Güte 6 ${pct(r.q6)} (★ ${pct(r.by[1].q6.med)}, ★★ ${pct(r.by[2].q6.med)}, ★★★ ${pct(r.by[3].q6.med)}) · Fehler ${err(r).toFixed(3)}`;
  log(`Ziel Güte 3 ${pct(T3)}, Güte 6 ${pct(T6)} · ${ROUNDS} Runden · N ${N}, ${NU} Einheiten · ${new Date().toISOString()}`);
  let best = await evalGP(cur, 1000);
  log('Start  ' + show(cur, best));
  for (let r = 0; r < ROUNDS; r++) {
    const seed = 1000; /* gleiche Stichprobe für alle Kandidaten, damit Unterschiede nicht Rauschen sind */
    const cands = [];
    for (const k of keys)
      for (const d of [-1, 1]) {
        const v = Math.round(Math.min(MAX[k], Math.max(MIN[k], cur[k] + d * STEP[k])) * 1000) / 1000;
        if (v !== cur[k]) cands.push({ ...cur, [k]: v });
      }
    const res = await pool(cands.map(c => () => evalGP(c, seed)));
    let bi = -1;
    res.forEach((x, i) => {
      if (err(x) < err(bi < 0 ? best : res[bi]) - 1e-9) bi = i;
    });
    if (bi < 0) {
      for (const k of keys) STEP[k] = Math.round(STEP[k] * 500) / 1000;
      log(`Runde ${r + 1}: keine Verbesserung, Schritt halbiert`);
      continue;
    }
    cur = cands[bi];
    best = res[bi];
    log(`Runde ${r + 1}: ` + show(cur, best));
  }
  /* Bestätigung mit anderer Stichprobe */
  const chk = await evalGP(cur, 777);
  log('Prüfung (andere Stichprobe) ' + show(cur, chk));
  log('ERGEBNIS ' + JSON.stringify(cur));
})();
