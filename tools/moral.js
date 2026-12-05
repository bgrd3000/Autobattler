/* Moral-Messung (Ideenliste Punkt 13, Priorität 2): Wie oft entscheidet Moral eine Schlacht, und welche Quellen wirken
   wie stark? Ändert nichts am Spiel – legt nur Hüllen um morTest, hurt und simOutcome und zählt.
   Spielt Feldzüge; in jeder Runde kämpfen alle KI-Heere paarweise gegeneinander (beide Seiten je einmal unten).
     node tools/moral.js [feldzüge] [runden]         Standard 4, 10
     RD=<quellordner> OFFS=<saat-versatz> JSON=<datei>
   Gemessen:
     Ausgang      – Vernichtung (Verlierer ohne kampffähige Regimenter), Moral-Bruch (Heeresmoral 0, Regimenter leben
                    noch), Zeitablauf; beim Bruch: wie viele Regimenter des Verlierers noch stehen
     Mutproben    – Anzahl und Fehlschläge je Grund (loss, fear, flank, rear, charge, alone, …)
     Fluchten     – je Schlacht, erste Flucht (Sekunde), Sammeln, mehrfach geflohene Regimenter
     Heeresmoral  – woher die Verluste kommen (Regiment vernichtet, Flucht, Lager fällt, Beschuss in Stellung, Zauber …)
                    und was zurückkommt (Sammeln u. a.) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){},getPropertyValue(){return ''}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
const messung = `
const MZ = { n: 0, aus: {}, brkLeben: [], brkFrisch: [], probe: {}, fehl: {}, flucht: 0, endFlucht: 0, fliehendTot: 0, mehrfach: 0, erste: [], quelle: {}, zurueck: 0, start: 0, ende: [], dauer: [] };
const MZadd = (k, d) => (MZ.quelle[k] = (MZ.quelle[k] || 0) + d);
let MZb = null; /* laufende Schlacht */
morTest = huelle('morTest', morTest, function (weiter, o, us, why, xm) {
  if (!CTX || o.flee || !o.ld || o.hp <= 0) return weiter(o, us, why, xm);
  const m0 = CTX.mor[o.side], r = weiter(o, us, why, xm);
  MZ.probe[why] = (MZ.probe[why] || 0) + 1;
  if (o.flee) {
    MZ.fehl[why] = (MZ.fehl[why] || 0) + 1;
    MZadd('Flucht', CTX.mor[o.side] - m0);
    MZ.flucht++;
    if (MZb && MZb.erste == null) MZb.erste = CTX.t;
  }
  return r;
});
hurt = huelle('hurt', hurt, function (weiter, t, v, us, src) {
  if (!CTX) return weiter(t, v, us, src);
  const s = t.side, m0 = CTX.mor[s], hp0 = t.hp, o0 = src ? CTX.mor[src.side] : 0, r = weiter(t, v, us, src);
  const d = CTX.mor[s] - m0;
  if (d) MZadd(hp0 > 0 && t.hp <= 0 ? (UB(t).king ? 'Lager fällt' : 'Regiment vernichtet') : 'Beschuss in Stellung', d);
  if (hp0 > 0 && t.hp <= 0 && t.flee) MZ.fliehendTot = (MZ.fliehendTot || 0) + 1;
  if (src && src.side !== s && CTX.mor[src.side] - o0 > 0) MZadd('Seelenraub (zurück)', CTX.mor[src.side] - o0);
  return r;
});
simOutcome = huelle('simOutcome', simOutcome, function (weiter, us) {
  const r = weiter(us);
  if (!MZb) return r;
  MZ.n++;
  const ver = r.out === 'win' ? 1 : 0,
    reg = us.filter(o => o.side === ver && !UB(o).king),
    leben = reg.filter(o => o.hp > 0),
    frisch = leben.filter(o => !o.flee);
  const art = r.timeout ? 'Zeitablauf' : CTX.mor[ver] <= 0 && leben.length ? 'Moral-Bruch' : 'Vernichtung';
  MZ.aus[art] = (MZ.aus[art] || 0) + 1;
  if (art === 'Moral-Bruch') {
    MZ.brkLeben.push(leben.length / Math.max(1, reg.length));
    MZ.brkFrisch.push(frisch.length / Math.max(1, reg.length));
  }
  /* gesammelt = Fluchten, die nicht mit Tod oder Flucht bis zum Ende ausgehen (Zählung in morTest/hurt) */
  MZ.endFlucht = (MZ.endFlucht || 0) + us.filter(o => o.hp > 0 && o.flee && !UB(o).king).length;
  MZ.mehrfach += us.filter(o => (o.flc || 0) > 1).length;
  if (MZb.erste != null) MZ.erste.push(MZb.erste);
  MZ.ende.push(CTX.mor[ver], CTX.mor[1 - ver]);
  MZ.dauer.push(CTX.t);
  const start = MZb.start;
  /* was nicht zugeordnet ist (Sammeln, Zauber, Volksregeln): Rest der Bilanz */
  MZb.rest = [0, 1].map(s => CTX.mor[s] - start[s]);
  return r;
});
globalThis.E = {
  FK, MZ,
  seed: v => { __s = v >>> 0; },
  click: (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } }),
  S: () => S,
  duel: (i, j) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army) return null;
    const A1 = { ...aiSide(a), abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    /* Startmoral merken: über den ersten Takt (Volksregeln ändern sie beim Aufstellen) */
    MZb = { erste: null, start: [100, 100] };
    const sum0 = Object.values(MZ.quelle).reduce((a, b) => a + b, 0);
    const r = battle(A1, aiSide(b), S.map, S.wx);
    const sum1 = Object.values(MZ.quelle).reduce((a, b) => a + b, 0);
    if (MZb.rest) MZ.zurueck += MZb.rest[0] + MZb.rest[1] - (sum1 - sum0);
    MZb = null;
    return r.out;
  },
  evClose: () => { if (S.evt && typeof EVT !== 'undefined') { try { evPick(0); } catch (e) {} } }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${messung}`, ctx, { filename: 'moral' });
const E = ctx.E,
  N = +process.argv[2] || 4,
  NB = +process.argv[3] || 10,
  t0 = Date.now();
for (let run = 0; run < N; run++) {
  const RUN = run + +(process.env.OFFS || 0);
  E.seed(2000 + RUN * 131);
  E.click('restart');
  const fac = E.FK[RUN % E.FK.length];
  E.click('fac', fac);
  const S = E.S();
  S.cfg.lives = 5;
  for (let r = 0; r < NB && S.phase !== 'over'; r++) {
    if (S.picks > 0) E.click('autoD');
    for (let i = 0; i < S.ai.length; i++) for (let j = 0; j < S.ai.length; j++) if (i !== j) E.duel(i, j);
    E.click('go', 'deploy');
    E.click('autoP');
    E.click('fight');
    E.click('skip');
    if (S.tab['']) S.tab[''].l = 0;
    E.click('next');
    E.evClose();
    if (S.phase === 'route') E.click('route0');
  }
  process.stderr.write(`Feldzug ${run + 1}/${N} (${fac}) bis Runde ${S.round} – ${Math.round((Date.now() - t0) / 1000)} s\n`);
}
const M = JSON.parse(JSON.stringify(E.MZ));
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(M));
else bericht(M);

function bericht(M) {
  const pc = (a, b) => (b ? Math.round((100 * a) / b) + ' %' : '–'),
    mit = L => (L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0),
    med = L => (L.length ? L.slice().sort((a, b) => a - b)[Math.floor(L.length / 2)] : 0);
  console.log(`Schlachten (KI gegen KI): ${M.n}`);
  console.log('\nAusgang                 Anteil');
  for (const k of ['Vernichtung', 'Moral-Bruch', 'Zeitablauf']) console.log(`  ${k.padEnd(20)} ${pc(M.aus[k] || 0, M.n).padStart(6)}`);
  if (M.brkLeben.length)
    console.log(`  beim Moral-Bruch stehen vom Verlierer noch ${pc(mit(M.brkLeben), 1)} der Regimenter (davon nicht auf der Flucht ${pc(mit(M.brkFrisch), 1)})`);
  console.log('\nMutproben je Grund      Proben   je Schlacht   verpatzt');
  const P = Object.keys(M.probe).sort((a, b) => M.probe[b] - M.probe[a]);
  for (const k of P) console.log(`  ${k.padEnd(20)} ${String(M.probe[k]).padStart(7)}   ${(M.probe[k] / M.n).toFixed(1).padStart(10)}   ${pc(M.fehl[k] || 0, M.probe[k]).padStart(7)}`);
  const ges = M.flucht - (M.endFlucht || 0) - (M.fliehendTot || 0);
  console.log(`\nFluchten je Schlacht ${(M.flucht / M.n).toFixed(1)}: danach gesammelt ${pc(ges, M.flucht)}, auf der Flucht gefallen ${pc(M.fliehendTot || 0, M.flucht)}, am Ende noch auf der Flucht ${pc(M.endFlucht || 0, M.flucht)}; mehrfach geflohene Regimenter je Schlacht ${(M.mehrfach / M.n).toFixed(1)}`);
  console.log(`erste Flucht: in ${pc(M.erste.length, M.n)} der Schlachten, Median nach ${Math.round(med(M.erste))} s (Schlacht dauert Median ${Math.round(med(M.dauer))} s)`);
  console.log('\nHeeresmoral (Start 100) – Summe je Schlacht und Seite');
  const Q = Object.entries(M.quelle).sort((a, b) => a[1] - b[1]);
  for (const [k, v] of Q) console.log(`  ${k.padEnd(26)} ${(v / M.n / 2).toFixed(1).padStart(7)}`);
  console.log(`  ${'Sammeln, Zauber, Volk u. a.'.padEnd(26)} ${(M.zurueck / M.n / 2).toFixed(1).padStart(7)}`);
  console.log(`Heeresmoral am Ende: Median Verlierer ${Math.round(med(M.ende.filter((_, i) => i % 2 === 0)))}, Sieger ${Math.round(med(M.ende.filter((_, i) => i % 2 === 1)))}`);
}
module.exports = { bericht };
