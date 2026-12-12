/* Messung Sichtlinien (12.12., claude/sichtlinien.md): Rechenzeit und Sicht je Schlacht, Sichtlinien an/aus.
   Je Karte dieselbe gemischte Aufstellung auf beiden Seiten (wie tools/karten4x.js), mehrere Saaten. Gemessen:
     ms – Rechenzeit je Schlacht ohne Bilder (KI-Schlachten, Balance), msB – mit Bildern (eigene Schlacht; die
     Nebelmaske rechnet ihr Sichtfeld erst beim Abspielen), sicht% – Anteil der Feinde, die Seite 0 im Mittel sieht, erst – Sekunde, ab der Seite 0 den ersten
     Feind sieht, Dauer – Schlachtlänge (s), KB – Größe der Schlachtbilder.
   Aufruf: node tools/sicht.js [saaten=2] [karten=12]   Umgebung: AUS=1 (Sichtlinien aus = alte Kegel), RD (Spielstand),
   GROSS=1 (Test „Karten 4×“) */
const path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `
if (typeof SICHT !== 'undefined' && __AUS) SICHT.on = 0;
if (__GROSS) kgrSet(true);
globalThis.A = {
  karten: () => MAPS.map((M, i) => ({ i, n: M.n, site: !!M.site })),
  lauf: (mi, seed, bilder) => {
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
    const t0 = Date.now();
    const r = simulate(heer(yA, 1), heer(GH - yA, -1), !bilder, {}, {}, { w: 'klar', map: m });
    const ms = Date.now() - t0;
    let sicht = 0, n = 0, erst = -1;
    for (const f of r.frames || []) {
      const fe = f.us.filter(u => u.side === 1 && !U[u.t].king).length;
      if (!fe) continue;
      const v = (f.v0 || []).filter(id => f.us.some(u => u.id === id && !U[u.t].king)).length;
      sicht += v / fe;
      n++;
      if (erst < 0 && v) erst = f.t;
    }
    return { ms, dur: r.dur || 0, sicht: n ? sicht / n : NaN, erst, kb: r.frames ? Math.round(JSON.stringify(r.frames).length / 1024) : 0 };
  }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error: () => {} }, process: { exitCode: 0, env: {} }, URL, __AUS: !!process.env.AUS, __GROSS: !!process.env.GROSS });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'sicht' });
const A = ctx.A;
const n = +(process.argv[2] || 2),
  nk = +(process.argv[3] || 12);
const all = A.karten().filter(k => !k.site),
  K = all.filter((k, j) => j % Math.max(1, Math.floor(all.length / nk)) === 0).slice(0, nk);
const med = a => (a.length ? a.slice().sort((p, q) => p - q)[a.length >> 1] : NaN);
const sum = { ms: [], msB: [], sicht: [], erst: [], dur: [], kb: [] };
console.log((process.env.AUS ? 'Sichtlinien AUS (alte Kegel)' : 'Sichtlinien AN') + (process.env.GROSS ? ', Karten 4×' : ''));
console.log('Karte'.padEnd(34) + '   ms   msB  sicht%  erst  Dauer    KB');
for (const k of K) {
  const z = { ms: [], msB: [], sicht: [], erst: [], dur: [], kb: [] };
  for (let s = 0; s < n; s++) {
    const seed = 9001 + s * 77;
    const a = A.lauf(k.i, seed, false),
      b = A.lauf(k.i, seed, true);
    z.ms.push(a.ms);
    z.msB.push(b.ms);
    z.sicht.push(b.sicht);
    z.erst.push(b.erst);
    z.dur.push(b.dur);
    z.kb.push(b.kb);
  }
  for (const f of ['ms', 'msB', 'sicht', 'erst', 'dur', 'kb']) sum[f].push(...z[f]);
  console.log(`${String(k.i).padStart(3)} ${k.n.slice(0, 29).padEnd(30)} ${String(med(z.ms)).padStart(5)} ${String(med(z.msB)).padStart(5)}  ${(100 * med(z.sicht)).toFixed(0).padStart(5)}  ${String(med(z.erst)).padStart(4)}  ${String(med(z.dur)).padStart(5)}  ${String(med(z.kb)).padStart(5)}`);
}
console.log(`ALLE${' '.repeat(30)} ${String(med(sum.ms)).padStart(5)} ${String(med(sum.msB)).padStart(5)}  ${(100 * med(sum.sicht)).toFixed(0).padStart(5)}  ${String(med(sum.erst)).padStart(4)}  ${String(med(sum.dur)).padStart(5)}  ${String(med(sum.kb)).padStart(5)}`);
