/* Messwerkzeug Kollision (claude/kollision.md, 21-kollision.js): feste Paarungen auf offenem Feld, je Teil an/aus.
   Misst Siegquote, Dauer, tiefste Überlappung zweier Feinde, Einbrüche, Pikenhalt, Treffer je Kugel.
   Aufruf: node tools/kollision.js [N]           alle Paarungen, N Saaten (Standard 40), KOLL an gegen aus
           node tools/kollision.js [N] <a> <b>   nur Einheit a gegen b
   TEIL=kugel,piken: nur diese Teile an. Ändert keine Spielwerte. RD = anderer Quellordner. */
const path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener(){}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `globalThis.G = { KOLL, zero, seed: v => { __s = v >>> 0; }, dims: () => ({ GW, GH, ZY }),
  sim: (a, b) => simulate(a, b, false, {}, {}, { w: 'klar' }), sat };`;
const ctx = vm.createContext({ console, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'kollision' });
const G = ctx.G;
let uid = 1;
const reg = (t, x, y) => ({ uid: uid++, t, s: 1, b: G.zero(), f: 0, pos: { x, y }, el: '', q: 0 });
/* Paarungen: [Name, Heer A, Heer B] – A unten (Seite 0), B oben */
const PAARE = [
  ['Lanzenreiter gegen Axtkrieger', ['hLA'], ['bAX']],
  ['Hauerritter gegen Speerträger', ['oHR'], ['bSP']],
  ['Steppenreiter gegen Klingenschar', ['bRE'], ['eMY']],
  ['Langpikeniere gegen Axtkrieger', ['hPI'], ['bAX']],
  ['Spießknechte gegen Lanzenreiter', ['oBG'], ['hLA']],
  ['Hellebardiere gegen Minotauren', ['zHB'], ['eMI']],
  ['Axtknechte gegen Klingenschar', ['oHA'], ['eMY']],
  ['Schildträger gegen Moorratten', ['bSH'], ['rMR']],
  ['Kanone + Schildträger gegen 3 Blöcke', ['zKA', 'zTK'], ['bAX', 'bSP', 'bAX']],
  ['Kanone + Schildträger gegen 3 hintereinander', ['zKA', 'zTK'], ['bAX', 'bSP', 'bAX'], 1]
];
function lauf(A, B, seed, tief) {
  G.seed(seed);
  const { GW, GH, ZY } = G.dims(),
    yA = ZY + 6,
    yB = GH - yA,
    pl = A.map((t, i) => reg(t, GW / 2 + (i - (A.length - 1) / 2) * 16, yA)),
    en = B.map((t, i) => (tief ? reg(t, GW / 2, yB - i * 9) : reg(t, GW / 2 + (i - (B.length - 1) / 2) * 16, yB)));
  const r = G.sim(pl, en);
  let ov = 0,
    einb = 0,
    kug = 0,
    kugN = 0;
  for (const f of r.frames) {
    for (const e of f.ev) {
      if (e.einb) einb++;
      if (e.k === 'shot' && /zKA/.test(e.n)) (kug += 1 + (e.extra ? e.extra.length : 0)), kugN++;
    }
    const us = f.us.filter(o => !o.sg && o.w);
    for (let i = 0; i < us.length; i++)
      for (let j = i + 1; j < us.length; j++)
        if (us[i].side !== us[j].side) ov = Math.max(ov, -G.sat(us[i], us[j]).gap);
  }
  return { w: r.out === 'win' ? 1 : 0, dur: r.dur, ov, einb, kug, kugN };
}
function messen(A, B, n, an, tief) {
  /* TEIL=kugel,piken: nur diese Teile an */
  const teil = (process.env.TEIL || 'reiter,misch,piken,kugel').split(',');
  for (const k of ['reiter', 'misch', 'piken', 'kugel']) G.KOLL[k] = an && teil.includes(k) ? 1 : 0;
  const S = { w: 0, dur: 0, ov: 0, einb: 0, kug: 0, kugN: 0 };
  for (let i = 0; i < n; i++) {
    const r = lauf(A, B, 1000 + i * 7919, tief);
    for (const k in S) S[k] = k === 'ov' ? Math.max(S.ov, r.ov) : S[k] + r[k];
  }
  return S;
}
const n = +process.argv[2] || 40,
  nur = process.argv[3] ? [[process.argv[3] + ' gegen ' + process.argv[4], [process.argv[3]], [process.argv[4]]]] : PAARE;
const f = (x, d = 0) => x.toFixed(d);
console.log(`N = ${n} je Paarung; Sieg = Anteil Siege von A; ov = tiefste Überlappung zweier Feinde (Schritt)`);
for (const [nm, A, B, tief] of nur) {
  const aus = messen(A, B, n, 0, tief),
    an = messen(A, B, n, 1, tief);
  console.log(
    `${nm.padEnd(40)} Sieg ${f((aus.w / n) * 100)} → ${f((an.w / n) * 100)} %  Dauer ${f(aus.dur / n)} → ${f(an.dur / n)} s  ov ${f(aus.ov, 2)} → ${f(an.ov, 2)}  Einbrüche ${f(an.einb / n, 1)}` +
      (an.kugN || aus.kugN ? `  Blöcke je Kugel ${f(aus.kug / Math.max(1, aus.kugN), 2)} → ${f(an.kug / Math.max(1, an.kugN), 2)}` : '')
  );
}
