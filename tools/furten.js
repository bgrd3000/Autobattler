/* Furten-Messung (Dez 2026, claude/furten.md): Wie gut kommen Regimenter über Flüsse mit Furten?
   Je Karte mit Fluss und Furt dieselbe gemischte Aufstellung auf beiden Seiten (Linie, Schwere, Schützen, Reiterei,
   Tier, Geschütz), mehrere Saaten. Gemessen je Regiment ab Schlachtbeginn:
     Kontakt  – Zeit bis zum ersten Nahkampf (Schützen und Geschütze zählen nicht)
     ohne     – Anteil der Nahkämpfer, die nie in den Nahkampf kommen
     Stau     – Takte, in denen ein Regiment von Freunden blockiert ist (u.blkT), je Regiment und Minute
     hängt    – Takte am Wasser ohne Vorankommen (will marschieren, bewegt sich < 0,1 Schritt), je Regiment und Minute
   Aufruf: node tools/furten.js [saaten]   (Standard 4)   Umgebung: RD (Spielstand), KARTE=Nr (nur diese Karte),
   JSON=1 (Rohwerte), PATCH=datei.js (Versuch ohne Code-Änderung, läuft nach dem Spiel), DBG=1 (console.error aus dem
   Spiel bzw. dem PATCH durchreichen) */
const path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `
const FURTM = { on: false, R: new Map() };
{
  const sep0 = separate;
  separate = function (us) {
    sep0(us);
    if (!FURTM.on || !CTX) return;
    for (const u of us) {
      if (u.hp <= 0 || UB(u).king) continue;
      const r = FURTM.R.get(u) || (FURTM.R.set(u, { t: u.t, cls: u.cls, nah: !isRanged(u.t), k: null, blk: 0, hang: 0, n: 0, x: u.x, y: u.y }), FURTM.R.get(u));
      r.n++;
      if (u.pin && r.k == null) r.k = CTX.t;
      if ((u.blkT || 0) > CTX.t) r.blk++;
      const mv = Math.hypot(u.x - r.x, u.y - r.y);
      if (!u.pin && u.lg && Math.hypot(u.lg.x - u.x, u.lg.y - u.y) > 3 && mv < 0.1 && CTX.R) {
        let nass = false;
        for (let a = 0; a < 8 && !nass; a++) nass = dR(CTX.R, u.x + Math.cos(a * 0.785) * (u.r + 3), u.y + Math.sin(a * 0.785) * (u.r + 3)) > 0.3;
        if (nass) r.hang++;
      }
      r.x = u.x;
      r.y = u.y;
    }
  };
}
/* Karten mit Furt: vor einem PATCH festgestellt, damit Versuche dieselben Karten messen */
const FURTK = MAPS.map((M, i) => ({ i, n: M.n, big: !!M.big, furt: (M.rivers || []).some(R => R.p.some(p => p[2] < 1) && R.p.some(p => p[2] >= 1.5)) }));
globalThis.A = {
  FURTM,
  karten: () => FURTK,
  lauf: (mi, seed) => {
    __s = seed >>> 0;
    const m = { i: mi, v: 0 };
    mapDims(m);
    const pick = (f) => Object.keys(U).filter(t => !U[t].king && f(U[t], t)).sort()[0];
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
    FURTM.R = new Map();
    FURTM.on = true;
    const r = simulate(heer(yA, 1), heer(GH - yA, -1), true, {}, {}, { w: 'klar', map: m });
    FURTM.on = false;
    return { T, dur: r.dur || 0, R: [...FURTM.R.values()] };
  }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error: process.env.DBG ? console.error : () => {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}\n${process.env.PATCH ? require('fs').readFileSync(process.env.PATCH, 'utf8') : ''}`, ctx, { filename: 'furten' });
const A = ctx.A;
const n = +(process.argv[2] || 4);
const K = A.karten().filter(k => k.furt && !k.big && (!process.env.KARTE || k.i === +process.env.KARTE));
const KL = {},
  zeilen = [],
  G = { k: [], ohne: 0, nah: 0, blk: 0, hang: 0, n: 0, dur: 0, laeufe: 0 };
for (const k of K) {
  const Z = { k: [], ohne: 0, nah: 0, blk: 0, hang: 0, n: 0, dur: 0, laeufe: n };
  for (let s = 0; s < n; s++) {
    const r = A.lauf(k.i, 7001 + s * 131);
    Z.dur += r.dur;
    for (const q of r.R) {
      const C = KL[q.cls] || (KL[q.cls] = { k: [], ohne: 0, nah: 0, blk: 0, hang: 0, n: 0, dur: 0, laeufe: 0 });
      C.blk += q.blk;
      C.hang += q.hang;
      C.n += q.n;
      if (q.nah) q.k == null ? C.ohne++ : C.k.push(q.k), C.nah++;
      Z.blk += q.blk;
      Z.hang += q.hang;
      Z.n += q.n;
      if (!q.nah) continue;
      Z.nah++;
      if (q.k == null) Z.ohne++;
      else Z.k.push(q.k);
    }
  }
  for (const f of ['ohne', 'nah', 'blk', 'hang', 'n', 'dur', 'laeufe']) G[f] += Z[f];
  G.k.push(...Z.k);
  zeilen.push([k.i, k.n, Z]);
}
const med = a => (a.length ? a.slice().sort((p, q) => p - q)[a.length >> 1] : 0);
/* Takt = 0,5 s → je Regiment und Minute: Takte / (Regiment-Takte / 120) */
const fmt = Z => ({
  kontaktMedian: +med(Z.k).toFixed(1),
  kontaktMittel: +(Z.k.reduce((s, v) => s + v, 0) / Math.max(1, Z.k.length)).toFixed(1),
  ohneKontakt: +((100 * Z.ohne) / Math.max(1, Z.nah)).toFixed(1),
  stau: +((Z.blk * 120) / Math.max(1, Z.n)).toFixed(2),
  haengt: +((Z.hang * 120) / Math.max(1, Z.n)).toFixed(2),
  dauer: +(Z.dur / Math.max(1, Z.laeufe)).toFixed(0)
});
if (process.env.JSON) console.log(JSON.stringify({ karten: zeilen.map(([i, nm, Z]) => ({ i, nm, ...fmt(Z) })), alle: fmt(G) }, null, 1));
else {
  console.log('Karte'.padEnd(42) + 'Kontakt(Med/Mittel s)  ohne%  Stau/min  hängt/min  Dauer');
  for (const [i, nm, Z] of zeilen) {
    const f = fmt(Z);
    console.log(`${String(i).padStart(3)} ${nm.padEnd(38)} ${String(f.kontaktMedian).padStart(6)} / ${String(f.kontaktMittel).padEnd(6)}     ${String(f.ohneKontakt).padStart(5)}  ${String(f.stau).padStart(7)}  ${String(f.haengt).padStart(8)}   ${f.dauer}`);
  }
  for (const c in KL) {
    const f = fmt(KL[c]);
    console.log(`  Klasse ${c.padEnd(34)} ${String(f.kontaktMedian).padStart(6)} / ${String(f.kontaktMittel).padEnd(6)}     ${String(f.ohneKontakt).padStart(5)}  ${String(f.stau).padStart(7)}  ${String(f.haengt).padStart(8)}`);
  }
  const f = fmt(G);
  console.log(`ALLE${' '.repeat(39)}${String(f.kontaktMedian).padStart(6)} / ${String(f.kontaktMittel).padEnd(6)}     ${String(f.ohneKontakt).padStart(5)}  ${String(f.stau).padStart(7)}  ${String(f.haengt).padStart(8)}   ${f.dauer}`);
}
