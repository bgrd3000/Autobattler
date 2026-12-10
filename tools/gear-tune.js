/* Gegenstands-Messung: Wie viel stärker macht volle Ausrüstung (Waffe, Rüstung, Banner) ein Regiment?
   Lädt die Spielmodule wie tools/duel.js in eine VM. Ändert keine Spielwerte, misst nur.

   Maß: Spiegel-Duell – dasselbe Regiment mit Ausrüstung gegen sich selbst ohne. Gemessen wird der Vorsprung
   (Rest-LP-Anteil der Ausrüstungsseite minus Rest-LP-Anteil der Gegenseite, −1 … +1). Als Maßstab kämpft dasselbe
   Regiment mit künstlich mehr LP (×1,2 … ×3) gegen sich selbst; daraus wird abgelesen, welchem LP-Zuschlag die
   Ausrüstung entspricht („so stark wie dasselbe Regiment mit +x % LP“). Zum Vergleich: ein Stern mehr.

   Aufruf:  node tools/gear-tune.js [N] [Einheiten]
     N          Duelle je Einheit und Fall (Standard 30)
     Einheiten  Stichprobe (Standard 40; 0 = alle)
   Umgebung:
     RD=<Ordner mit module.json oder, bei alten Ständen, order.json und js/>   anderer Spielstand
     GP='{"atk":0.06,"hp":0.01,"q":0.33}'  überschreibt GEARP (nur wenn der Stand GEARP kennt)
     STARS=1,2,3   Sterne der Regimenter (Standard 1,2,3)
     QS=3,6        Güten der Ausrüstung (Standard 3,6)
     SLOTS=wrb     welche Plätze belegt werden (Standard wrb; z. B. w = nur Waffe)
     NOTR=1 (Fähigkeiten der Gegenstände aus), NOFLAT=arm,ini,ld,spd (feste Werte aus) – zum Zerlegen der Wirkung
     SEED, OUT (JSON mit Rohwerten) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD); /* Auslieferungsstand: ohne die Module unter hold */
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
/* Brücke: LP-Maßstab (u.tm vervielfacht die LP), Rest-LP je Seite am Ende der Schlacht */
const bridge = `
const END = { a: 0, b: 0 };
{
  const stats0 = stats;
  stats = function (u) {
    const s = stats0(u);
    if (u.tm) s.hp = Math.max(1, Math.round(s.hp * u.tm));
    return s;
  };
  const res0 = simResult;
  simResult = function (us, frames, o) {
    const sh = sd => {
      let h = 0, m = 0;
      for (const x of us) if (x.side === sd && !x.sg && x.n1) { h += Math.max(0, x.hp); m += x.n1 * x.hpp; }
      return m ? h / m : 0;
    };
    END.a = sh(0); END.b = sh(1);
    return res0(us, frames, o);
  };
}
${process.env.NOTR ? 'eqTr = () => ({});' : ''}
${process.env.NOFLAT ? '{ const e0 = eqStats; eqStats = o => { const s = e0(o); for (const k of process_NOFLAT) delete s[k]; return s; }; }'.replace('process_NOFLAT', JSON.stringify(process.env.NOFLAT.split(','))) : ''}
globalThis.G = {
  U, RELI, RS, slotOf, zero, END, ESK, ESR, GQ6,
  /* alte Stände: gearMake (Rezept-Gegenstände, bis 10.12.); sonst die Schmiede (17-forge.js) */
  craft: stones => {
    const st = [];
    if (typeof gearMake === 'function') { const r = gearMake(stones, st); return { id: r.R.r, q: r.q }; }
    if (!forgeOk(stones)) throw new Error('keine Schmiede-Auswahl');
    const r = forgeMake(stones, st, [], []);
    return { id: r.R.r, q: r.q };
  },
  GEARP: typeof GEARP !== 'undefined' ? GEARP : null,
  stats: u => stats(u),
  isRare: t => typeof isRareU !== 'undefined' && isRareU(t),
  seed: v => { __s = v >>> 0; },
  sim: (a, b) => simulate(a, b, true, {}, {}, { w: 'klar' }),
  dims: () => ({ GW, GH, ZY })
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'gear-tune' });
const G = ctx.G,
  U = G.U;
if (process.env.GP) {
  if (!G.GEARP) throw new Error('Dieser Stand kennt GEARP nicht');
  Object.assign(G.GEARP, JSON.parse(process.env.GP));
}

const N = +process.argv[2] || 30,
  NU = process.argv[3] == null ? 40 : +process.argv[3],
  STARS = (process.env.STARS || '1,2,3').split(',').map(Number),
  QS = (process.env.QS || '3,6').split(',').map(Number),
  SLOTS = process.env.SLOTS || 'wrb',
  SEED = +process.env.SEED || 20261201;
/* eigener Zufall für die Auswahl (der Spielzufall wird je Duell gesetzt) */
let rs = SEED >>> 0;
const rnd = n => ((rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0), Math.floor((rs / 4294967296) * n));

/* Einheiten: ohne Lager, Wesen und seltene; Stichprobe gleichmäßig über Völker und Stufen */
let units = Object.keys(U).filter(t => !U[t].king && !U[t].cre && !G.isRare(t) && U[t].fac);
if (NU && NU < units.length) {
  const pick = [];
  const pool = units.slice();
  while (pick.length < NU) pick.push(pool.splice(rnd(pool.length), 1)[0]);
  units = pick;
}
/* Gegenstände je Platz – so, wie sie im Spiel entstehen (Schmiede, auf alten Ständen gearMake): 1–3 Steine, mindestens ein
   Ausrüstungs-Rohstoff; Auswahlen, die die Schmiede nicht annimmt, werden übersprungen.
   „gewöhnlich“: Rohstoffe Güte 1–3 und einfache Element-Steine (gemessen bei Güte 3);
   „edel“: dazu ein edler Rohstoff (Güte 4–6) oder ein seltener Element-Stein (gemessen bei Güte 6). */
function craftPool(noble, want = 400) {
  const P = { w: [], r: [], b: [] };
  const res = q => ({ type: 'st', k: G.GQ6[rnd(G.GQ6.length)], q });
  const el = rare => ({ type: 'st', k: (rare ? G.ESR : G.ESK)[rnd((rare ? G.ESR : G.ESK).length)], q: 1 });
  for (let i = 0; i < want * 12 && Math.min(P.w.length, P.r.length, P.b.length) < want; i++) {
    const n = 1 + rnd(3),
      st = [res(noble && rnd(2) ? 4 + rnd(3) : 1 + rnd(3))];
    while (st.length < n) st.push(rnd(5) < 3 ? res(1 + rnd(3)) : el(false));
    if (noble && !st.some(x => x.q >= 4)) st[st.length > 1 ? 1 : 0] = st.length > 1 ? el(true) : res(4 + rnd(3));
    let c;
    try {
      c = G.craft(st);
    } catch (e) {
      continue;
    }
    const sl = G.slotOf(c.id);
    if (P[sl] && P[sl].length < want) P[sl].push(c.id);
  }
  return P;
}
const POOLQ = { lo: craftPool(false), hi: craftPool(true) };
const poolFor = q => (q >= 5 ? POOLQ.hi : POOLQ.lo);
let uid = 1;
const reg = (t, s, x, y, o = {}) => Object.assign({ uid: uid++, t, s, b: G.zero(), f: 0, pos: { x, y }, el: '', q: 0 }, o);
/* ein Spiegel-Duell; mk(seite) baut das Regiment; liefert den Vorsprung der Seite A */
function duel(t, s, optA, optB, seed, flip) {
  G.seed(seed);
  const { GW, GH, ZY } = G.dims(),
    yA = ZY + 6,
    yB = GH - yA;
  const A = reg(t, s, GW / 2, flip ? yB : yA, optA),
    B = reg(t, s, GW / 2, flip ? yA : yB, optB);
  flip ? G.sim([B], [A]) : G.sim([A], [B]);
  return flip ? G.END.b - G.END.a : G.END.a - G.END.b;
}
const mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const med = a => {
  const b = a.slice().sort((x, y) => x - y);
  return b.length ? (b.length % 2 ? b[b.length >> 1] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : NaN;
};
function avg(t, s, mkA, mkB, n, salt) {
  let v = 0;
  for (let i = 0; i < n; i++) v += duel(t, s, mkA(i), mkB(i), SEED + salt * 7919 + i * 104729 + s * 31, i & 1);
  return v / n;
}
const gear = q => () => {
  const eq = {};
  const P = poolFor(q);
  for (const sl of SLOTS) eq[sl] = { r: P[sl][rnd(P[sl].length)], q };
  return { eq };
};
const MS = [1, 1.15, 1.3, 1.5, 1.75, 2, 2.5, 3, 4];
/* Vorsprung → gleichwertiger LP-Faktor (lineare Interpolation auf der Maßstabs-Kurve der Einheit) */
function equiv(curve, v) {
  if (v <= curve[0]) return MS[0] - (curve[0] - v); /* schwächer als ohne: grob */
  for (let i = 1; i < MS.length; i++)
    if (v <= curve[i]) {
      const d = curve[i] - curve[i - 1];
      return d > 1e-9 ? MS[i - 1] + ((v - curve[i - 1]) / d) * (MS[i] - MS[i - 1]) : MS[i];
    }
  return MS[MS.length - 1];
}

const rows = [];
let salt = 1;
for (const s of STARS)
  for (const t of units) {
    const none = () => ({});
    /* Maßstab: monoton machen (Rauschen glätten) */
    const curve = MS.map(m => avg(t, s, () => ({ tm: m }), none, Math.max(12, N >> 1), salt++));
    curve[0] = 0;
    for (let i = 1; i < curve.length; i++) curve[i] = Math.max(curve[i], curve[i - 1]);
    const row = { t, n: U[t].n, tier: U[t].tier, s, curve };
    for (const q of QS) {
      const v = avg(t, s, gear(q), none, N, salt++);
      row['q' + q] = equiv(curve, v);
      row['v' + q] = v;
    }
    /* ein Stern mehr gegen sich selbst (Maßstab der schwächeren Seite) */
    if (s < 3) {
      let v = 0;
      const n = Math.max(12, N >> 1);
      for (let i = 0; i < n; i++) {
        G.seed(SEED + salt * 7919 + i * 104729);
        const { GW, GH, ZY } = G.dims(),
          yA = ZY + 6,
          yB = GH - yA,
          A = reg(t, s + 1, GW / 2, i & 1 ? yB : yA),
          B = reg(t, s, GW / 2, i & 1 ? yA : yB);
        i & 1 ? G.sim([B], [A]) : G.sim([A], [B]);
        v += i & 1 ? G.END.b - G.END.a : G.END.a - G.END.b;
      }
      salt++;
      row.star = equiv(curve, v / n);
    }
    rows.push(row);
  }

const pct = x => (x >= 0 ? '+' : '') + Math.round((x - 1) * 100) + ' %';
const out = { n: N, units: units.length, slots: SLOTS, gp: G.GEARP ? { ...G.GEARP } : null, by: {} };
if (process.env.SHOW) for (const k of ['lo', 'hi']) for (const sl of 'wrb') console.log(k, sl, POOLQ[k][sl].length, [...new Set(POOLQ[k][sl])].length, 'verschiedene, z. B.', POOLQ[k][sl].slice(0, 5).map(id => G.RELI[id].n + ' ' + JSON.stringify(G.RS[id] || {}) + JSON.stringify(G.RELI[id].tr || {})).join(' ; '));
console.log(`Gegenstände: ${SLOTS} · ${units.length} Einheiten · ${N} Duelle je Fall · GEARP ${JSON.stringify(out.gp)}`);
console.log('Sterne | ' + QS.map(q => `Güte ${q}: Median (Mittel, Viertel)`).join(' | ') + ' | ein Stern mehr');
for (const s of STARS) {
  const R = rows.filter(r => r.s === s);
  const cell = k => {
    const a = R.map(r => r[k]).sort((x, y) => x - y);
    return `${pct(med(a))} (${pct(mean(a))}, ${pct(a[Math.floor(a.length / 4)])} … ${pct(a[Math.floor((a.length * 3) / 4)])})`;
  };
  out.by[s] = {};
  for (const q of QS) out.by[s]['q' + q] = { med: med(R.map(r => r['q' + q])), mean: mean(R.map(r => r['q' + q])) };
  if (s < 3) out.by[s].star = med(R.map(r => r.star));
  console.log(`${'★'.repeat(s).padEnd(3)}   | ${QS.map(q => cell('q' + q)).join(' | ')} | ${s < 3 ? pct(med(R.map(r => r.star))) : '–'}`);
}
const all = k => med(rows.map(r => r[k]));
out.all = {};
for (const q of QS) out.all['q' + q] = all('q' + q);
console.log('alle  | ' + QS.map(q => pct(all('q' + q))).join(' | '));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...out, rows }, null, 1));
