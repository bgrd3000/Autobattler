/* Messung „Karten 4×“ (11.12., claude/karten-4x.md): Wie schlagen sich Schlachten auf den großen Karten, mit und ohne
   Test-Schalter KGR (vierfache Fläche, Startzone gleich tief)? Je große Karte dieselbe gemischte Aufstellung wie in
   tools/furten.js auf beiden Seiten, vorn in der Aufstellungszone, mehrere Saaten. Gemessen:
     Kontakt – Zeit bis zum ersten Nahkampf je Nahkämpfer (Median), ohne% – Nahkämpfer, die nie in den Nahkampf kommen,
     Dauer – Schlachtlänge (s), offen% – Schlachten ohne Sieger (Stillstand oder Zeitgrenze), ms – Rechenzeit je Schlacht.
   Aufruf: node tools/karten4x.js [saaten=3]   Umgebung: KGR=1 (Schalter an), RD (Spielstand) */
const path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `
const KM = { on: false, R: new Map() };
{
  const sep0 = separate;
  separate = function (us) {
    sep0(us);
    if (!KM.on || !CTX) return;
    for (const u of us) {
      if (u.hp <= 0 || UB(u).king) continue;
      const r = KM.R.get(u) || (KM.R.set(u, { nah: !isRanged(u.t), k: null }), KM.R.get(u));
      if (u.pin && r.k == null) r.k = CTX.t;
    }
  };
}
if (__KGR) kgrSet(true);
globalThis.A = {
  karten: () => MAPS.map((M, i) => ({ i, n: M.n, big: !!M.big, site: !!M.site })),
  lauf: (mi, seed) => {
    __s = seed >>> 0;
    const m = { i: mi, v: 0 };
    mapDims(m);
    const pick = f => Object.keys(U).filter(t => !U[t].king && f(U[t], t)).sort()[0];
    const T = {
      lin: pick((B, t) => ROLE[t] === 'linie' && B.cls === 'foot' && !B.rng && !B.line),
      sw: pick((B, t) => B.cls === 'heavy' && !isRanged(t)),
      sch: pick((B, t) => ROLE[t] === 'schuetzen' && B.cls === 'foot'),
      rt: pick((B, t) => B.cls === 'cav' && !isRanged(t) && !B.hunt),
      ti: pick((B, t) => B.cls === 'beast' && !isRanged(t)),
      gs: pick((B, t) => B.cls === 'siege')
    };
    let uid = 1;
    const reg = (t, x, y) => ({ uid: uid++, t, s: 1, b: zero(), f: 0, pos: { x, y }, el: '', q: 0 });
    const heer = (y0, k) => [
      ...[-27, -9, 9, 27].map(dx => reg(T.lin, GW / 2 + dx, y0)),
      reg(T.sw, GW / 2 - 40, y0 + 4 * k), reg(T.sw, GW / 2 + 40, y0 + 4 * k),
      reg(T.sch, GW / 2 - 14, y0 + 12 * k), reg(T.sch, GW / 2 + 14, y0 + 12 * k),
      reg(T.rt, GW / 2 - 30, y0 + 20 * k), reg(T.rt, GW / 2 + 30, y0 + 20 * k),
      reg(T.ti, GW / 2, y0 + 22 * k), reg(T.gs, GW / 2, y0 + 32 * k)
    ];
    const yA = ZY + 4;
    KM.R = new Map();
    KM.on = true;
    const t0 = Date.now();
    const r = simulate(heer(yA, 1), heer(GH - yA, -1), true, {}, {}, { w: 'klar', map: m });
    KM.on = false;
    return { ms: Date.now() - t0, dur: r.dur || 0, sieg: r.win != null ? r.win : r.w, R: [...KM.R.values()], GW, GH, ZY, res: r };
  }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error: process.env.DBG ? console.error : () => {} }, process: { exitCode: 0, env: {} }, URL, __KGR: !!process.env.KGR });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'karten4x' });
const A = ctx.A;
const n = +(process.argv[2] || 3);
const K = A.karten().filter(k => k.big && !k.site);
const med = a => (a.length ? a.slice().sort((p, q) => p - q)[a.length >> 1] : NaN);
const G = { k: [], ohne: 0, nah: 0, dur: [], offen: 0, ms: [] };
console.log('Karte'.padEnd(34) + 'Feld      Kontakt  ohne%  Dauer  offen  ms');
for (const k of K) {
  const Z = { k: [], ohne: 0, nah: 0, dur: [], offen: 0, ms: [] };
  let dim = '';
  for (let s = 0; s < n; s++) {
    const r = A.lauf(k.i, 7001 + s * 131);
    dim = r.GW + '×' + r.GH;
    Z.dur.push(r.dur);
    Z.ms.push(r.ms);
    if (process.env.DBG && s === 0) console.error(Object.keys(r.res));
    if (r.res.timeout) Z.offen++;
    for (const q of r.R) if (q.nah) (Z.nah++, q.k == null ? Z.ohne++ : Z.k.push(q.k));
  }
  for (const f of ['ohne', 'nah', 'offen']) G[f] += Z[f];
  for (const f of ['k', 'dur', 'ms']) G[f].push(...Z[f]);
  const z = Z;
  console.log(`${String(k.i).padStart(3)} ${k.n.slice(0, 29).padEnd(30)} ${dim.padEnd(9)} ${String(med(z.k)).padStart(6)}  ${((100 * z.ohne) / Math.max(1, z.nah)).toFixed(0).padStart(5)}  ${String(med(z.dur)).padStart(5)}  ${String(z.offen).padStart(3)}/${n}  ${med(z.ms)}`);
}
console.log(`ALLE${' '.repeat(39)} ${String(med(G.k)).padStart(6)}  ${((100 * G.ohne) / Math.max(1, G.nah)).toFixed(0).padStart(5)}  ${String(med(G.dur)).padStart(5)}  ${G.offen}  ${med(G.ms)}`);
