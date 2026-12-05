/* Endlos-Messung: Wird der Feldzug gegen die KI mit der Zeit zu leicht?
   Spielt lange Feldzüge (eigene Niederlagen werden nicht gezählt, damit der Feldzug weiterläuft). In jeder Runde
   kämpft ein „Spieler-Ersatz“ – KI-Heer 0, das klug baut (verschmilzt und kombiniert alles, behält eine Reserve) –
   gegen die übrigen KI-Heere, beide Seiten je einmal unten. Gemessen je Abschnitt von Schlachten:
     sieg  – Siegquote des Spieler-Ersatzes gegen die KI-Heere
     kraft – Stärke seines Feldes geteilt durch die der KI (Σ LP × Angriff der aufgestellten Regimenter)
   Aufruf: node tools/endlos.js [läufe] [schlachten]          (Standard 10, 20)
   Umgebung: RD (Spielstand, Standard src), SMART=0|1 (wie die KI-Heere 1–4 bauen; Standard 0 = alt),
             HP, ATK, EVERY, FROM (Druck, siehe AIX in 33-ai-endlos.js), ST, GE (Schwierigkeit), OUT (JSON) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){},getPropertyValue(){return ''}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `
globalThis.E = {
  AIX, FK,
  seed: v => { __s = v >>> 0; },
  click: (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } }),
  S: () => S,
  /* Stärke des aufgestellten Feldes (ohne König) */
  power: ai => (ai.army || []).filter(u => !isK(u)).reduce((t, u) => { const q = stats(u); return t + q.hp * Math.max(1, q.atk); }, 0),
  duel: (i, j) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army) return null;
    const A1 = { ...aiSide(a), abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    return battle(A1, aiSide(b), S.map, S.wx).out;
  },
  evClose: () => { if (S.evt && typeof EVT !== 'undefined') { try { evPick(0); } catch (e) {} } }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'endlos' });
const E = ctx.E;
const N = +process.argv[2] || 10,
  NB = +process.argv[3] || 20,
  SMART = +(process.env.SMART || 0);
for (const k of ['hp', 'atk', 'from']) if (process.env[k.toUpperCase()]) E.AIX[k] = +process.env[k.toUpperCase()];
if (process.env.EVERY) E.AIX.atkEvery = +process.env.EVERY;
const BAND = [[1, 4], [5, 8], [9, 12], [13, 16], [17, 20], [21, 30]].filter(b => b[0] <= NB);
const acc = BAND.map(() => ({ w: 0, n: 0, pw: 0, pn: 0 }));
const bandOf = r => BAND.findIndex(([a, b]) => r >= a && r <= b);
const t0 = Date.now();
for (let run = 0; run < N; run++) {
  const RUN = run + +(process.env.OFFS || 0);
  E.seed(1000 + RUN * 77);
  E.click('restart');
  /* Schwierigkeit (47-schwierigkeit.js): ST=0|1 (Start), GE=0|1|2 (Gegner) */
  if (process.env.ST) E.S().cfg.st = +process.env.ST;
  if (process.env.GE) E.S().cfg.ge = +process.env.GE;
  const fac = E.FK[RUN % E.FK.length];
  E.click('fac', fac);
  const S = E.S();
  S.cfg.lives = 5;
  /* MIX=1: zwei KI-Heere bauen klug, zwei wie bisher – wechselnd je Lauf (gleicht Sitz und Volk aus); gemessen wird
     klug gegen alt. Sonst: KI 0 klug (P0), die übrigen nach SMART. */
  const MIX = +(process.env.MIX || 0),
    sm = MIX ? [RUN % 4, (RUN + 1) % 4] : [0];
  S.ai.forEach((a, i) => (a.smart = MIX ? (sm.includes(i) ? 1 : SMART) : i === 0 ? +(process.env.P0 ?? 1) : SMART));
  /* der Spieler-Ersatz bekommt auch keinen Charakter-Vorsprung der Schwierigkeit */
  (MIX ? sm : [0]).forEach(i => (S.ai[i].noDiff = 1));
  const me = MIX ? sm : [0],
    foes = S.ai.map((a, i) => i).filter(i => !me.includes(i));
  for (let r = 0; r < NB && S.phase !== 'over'; r++) {
    if (S.picks > 0) E.click('autoD');
    const R = S.round,
      bi = bandOf(R);
    /* Spieler-Ersatz (KI 0) gegen die anderen KI-Heere, beide Seiten je einmal unten */
    /* der Spieler-Ersatz bekommt keinen Druck-Bonus */
    me.forEach(i => (S.ai[i].army || []).forEach(u => (u.kip = 0)));
    if (bi >= 0) {
      for (const i of me)
        for (const j of foes)
          for (const [x, y] of [[i, j], [j, i]]) {
            const o = E.duel(x, y);
            if (!o) continue;
            acc[bi].n++;
            if ((o === 'win') === (x === i)) acc[bi].w++;
          }
      const p0 = me.map(i => E.power(S.ai[i])).reduce((a, b) => a + b, 0) / me.length,
        po = foes.map(i => E.power(S.ai[i])),
        pm = po.reduce((a, b) => a + b, 0) / po.length;
      if (pm > 0) {
        acc[bi].pw += p0 / pm;
        acc[bi].pn++;
      }
    }
    E.click('go', 'deploy');
    E.click('autoP');
    E.click('fight');
    E.click('skip');
    if (S.tab['']) S.tab[''].l = 0;
    E.click('next');
    E.evClose();
    if (S.phase === 'route') E.click('route0');
  }
  process.stderr.write(`Lauf ${run + 1}/${N} (${fac}) bis Schlacht ${S.round} – ${Math.round((Date.now() - t0) / 1000)} s\n`);
}
const out = BAND.map(([a, b], i) => ({
  schlachten: `${a}–${b}`,
  sieg: acc[i].n ? Math.round((100 * acc[i].w) / acc[i].n) : null,
  kraft: acc[i].pn ? +(acc[i].pw / acc[i].pn).toFixed(2) : null,
  n: acc[i].n
}));
console.log(`KI-Heere bauen ${SMART ? 'klug' : 'wie bisher'}; Druck: ${E.AIX.hp} % LP je Schlacht ab ${E.AIX.from}${E.AIX.atkEvery ? `, +${E.AIX.atk} Angriff alle ${E.AIX.atkEvery}` : ''}`);
console.log('Schlachten  Sieg Spieler-Ersatz  Kraft-Verhältnis  Duelle');
for (const o of out) console.log(`${o.schlachten.padEnd(10)}  ${String(o.sieg).padStart(5)} %          ${String(o.kraft).padStart(5)}         ${o.n}`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out, null, 1));
