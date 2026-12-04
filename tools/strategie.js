/* Strategie-Test (tools/strategie.js): Verhalten sich die Heere je nach Strategie anders?
   Gleiche Schlacht (gleiche Saat, gleiche Heere, gleiche Karte) einmal je Strategie für Seite 0; Seite 1 immer
   Schlachtreihe. Beide Seiten bekommen einen General, damit der Plan läuft. Aufruf: node tools/strategie.js [feldzüge je Volk] [schlachten]
   Grundlage: der Kopf von tools/armee.js.
   ---- Kopf aus armee.js ----
   Armee-Test: Sieht eine Schlacht aus wie zwei Armeen – oder wie viele Einheiten, die herumlaufen?
   Spielt echte Feldzüge (automatisch gebautes Heer gegen KI-Heere, alle Karten, Wetter, Strategien) und misst in
   jedem Kampfbild, wie geschlossen die Heere bleiben. Vergleicht den Nebel des Krieges:
     fog   – wie im Spiel (Sichtkegel 90° nach vorn, 8 Schritt rundum)
     touch – der Nebel fällt, sobald der erste Treffer gefallen ist (beide Seiten sehen dann alles)
     open  – kein Nebel, alles von Anfang an sichtbar
   Ändert keine Spielwerte; der Nebel wird nur im Test über eine Hülle um computeV() abgeschaltet.

   Aufruf: node tools/armee.js [feldzüge je Volk] [schlachten je feldzug]   (Standard 4, 6)
   Umgebung: RD (Spielstand), MODES=fog,touch,open, OUT (JSON mit Kennzahlen), SNAP=<datei> (Kampfbilder einer
   Schlacht je Modus für tools/armee_bild.py) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const order = JSON.parse(fs.readFileSync(path.join(RD, 'order.json'), 'utf8'));
const BJ = path.join(RD, 'build.json');
const hold = fs.existsSync(BJ) ? JSON.parse(fs.readFileSync(BJ, 'utf8')).hold || [] : [];
const game = order
  .filter(f => !hold.includes(f))
  .map(f => fs.readFileSync(path.join(RD, 'js', f), 'utf8'))
  .join('\n');
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
/* Nebel-Schalter: Hülle um computeV */
const bridge = `
const FOGX = { mode: 'fog' };
{
  const computeV0 = computeV;
  computeV = function (us) {
    computeV0(us);
    if (FOGX.mode === 'fog') return;
    if (FOGX.mode === 'touch' && !us.some(o => !UB(o).king && o.hp < o.max)) return;
    const al = us.filter(o => o.hp > 0);
    for (const s of [0, 1]) {
      const V = new Set(al.filter(o => o.side !== s).map(o => o.id));
      CTX.V[s] = V;
      for (const o of al) if (o.side !== s) CTX.mem[s].set(o.id, { x: o.x, y: o.y, t: CTX.t, k: !!UB(o).king });
    }
  };
}
globalThis.A = {
  FOGX, U,
  seed: v => { __s = v >>> 0; },
  click: (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } }),
  S: () => S,
  dims: () => ({ GW, GH }),
  isRanged, isK: u => !!U[u.t].king,
  /* Schalter des Spiels, die der Test ab- oder umstellen kann (OFF=LINEX,…) */
  cfg: () => ({ LINEX: typeof LINEX !== 'undefined' ? LINEX : null, LANE: typeof LANE !== 'undefined' ? LANE : null, FOGLIFT: typeof FOGLIFT !== 'undefined' ? FOGLIFT : null }),
  /* KI gegen KI wie eine echte Schlacht: beide Heere mit Strategie und Aufstellung aus aiBuild, A nach unten gedreht */
  lat: () => isLat(S.map),
  big: () => (typeof mapBig === 'function' && mapBig(S.map) ? 1 : 0),
  strats: () => Object.keys(STRAT),
  fit: (k, ai) => STRAT[k].fit && stratFit(k, ai.army.filter(u => !U[u.t].king)).ok && (!STRAT[k].fac || STRAT[k].fac === ai.fac),
  /* KI gegen KI, Seite 0 mit vorgegebener Strategie (und General), Seite 1 Schlachtreihe */
  vsForm: (i, j, k) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army) return null;
    const A0 = { ...aiSide(a), form: k, gen: Math.max(1, aiSide(a).gen || 0) };
    const A1 = { ...A0, abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    if (STRAT[k] && STRAT[k].place) formPos([{ t: 'x', pos: null }].filter(() => 0).concat(A1.us.filter(u => !U[u.t].king)), 0, S.map, STRAT[k].place);
    const B = { ...aiSide(b), form: 'linie', gen: Math.max(1, aiSide(b).gen || 0) };
    return battle(A1, B, S.map, S.wx);
  },
  aiVsAi: (i, j) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army) return null;
    const A0 = aiSide(a);
    const A1 = { ...A0, abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    return battle(A1, aiSide(b), S.map, S.wx);
  }, role: t => (typeof ROLE !== 'undefined' && ROLE[t]) || ''
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'armee' });
const A = ctx.A,
  U = A.U;
/* OFF=LINEX,LANE: diese Schalter im Spiel ausschalten (Vergleich vorher/nachher im selben Stand) */
for (const k of (process.env.OFF || '').split(',').filter(Boolean)) if (A.cfg()[k]) A.cfg()[k].on = 0;
/* SET=LINEX.go=0,…: einzelne Werte eines Schalters setzen */
for (const kv of (process.env.SET || '').split(',').filter(Boolean)) {
  const [path, v] = kv.split('='),
    [k, f] = path.split('.');
  if (A.cfg()[k]) A.cfg()[k][f] = +v;
}


const FK = (process.env.FK || 'ba,de,he,or,zw,gr,mb').split(',');
const runs = +(process.argv[2] || 2), nb = +(process.argv[3] || 6);
const R = {};
const MOUNT = t => ['cav', 'fly', 'beast'].includes(U[t].cls);
function measure(res) {
  const F = res.frames || [];
  if (!F.length) return null;
  let contact = null, adv = 0, advN = 0, mv = 0, mvN = 0;
  const tk = {}, y0 = {};
  let tkN = 0;
  for (const f of F) {
    const us = f.us.filter(o => o.hp > 0 && !U[o.t].king && !o.fl);
    if (contact == null && f.us.some(o => !U[o.t].king && o.hp < o.max)) contact = f.t;
    for (const o of us) {
      if (o.side !== 0) continue;
      if (y0[o.id] == null) y0[o.id] = o.y;
      if (f.t <= 20.01 && f.t > 19.4 && !MOUNT(o.t)) { adv += y0[o.id] - o.y; advN++; }
      if (o.tkk) { tk[o.tkk] = (tk[o.tkk] || 0) + 1; tkN++; }
      if (f.t <= 30) { mvN++; if (o.ac === 'w') mv++; }
    }
  }
  const last = F[F.length - 1].us.filter(o => !U[o.t].king);
  const hp = s => last.filter(o => o.side === s).reduce((a, o) => a + Math.max(0, o.hp), 0) / Math.max(1, last.filter(o => o.side === s).reduce((a, o) => a + o.max, 0));
  return { win: res.out === 'win' ? 1 : 0, dur: res.dur || F[F.length - 1].t, contact: contact ?? 0, adv: advN ? adv / advN : 0, mv: mvN ? mv / mvN : 0, hp0: hp(0), hp1: hp(1), tk, tkN };
}
for (let r = 0; r < runs; r++)
  for (const F of FK) {
    A.seed(20261204 + r * 97 + FK.indexOf(F) * 7);
    A.click('restart');
    A.click('fac', F);
    const S = A.S();
    for (let b = 0; b < nb && S.phase !== 'over'; b++) {
      if (S.picks > 0) A.click('autoD');
      A.click('go', 'deploy');
      A.click('autoP');
      A.click('council');
      A.click('fight');
      for (const [i, j] of [[0, 1], [2, 3]]) {
        if (!S.ai[j] || !S.ai[i].army || !S.ai[i].army.length) continue;
        let mL = null; /* dieselbe Schlacht als Schlachtreihe – zum paarweisen Vergleich */
        for (const k of ['linie', ...A.strats().filter(k => k !== 'linie' && (!process.env.ONLY || process.env.ONLY.split(',').includes(k)))]) {
          if (!A.fit(k, S.ai[i])) continue;
          A.seed(555 + b * 13 + i);
          const res = A.vsForm(i, j, k);
          const m = res && measure(res);
          if (!m) continue;
          if (k === 'linie') mL = m;
          const T = (R[k] = R[k] || { n: 0, win: 0, dur: 0, contact: 0, adv: 0, mv: 0, hp0: 0, hp1: 0, tk: {}, tkN: 0, lw: 0, lh0: 0, lh1: 0 });
          if (mL) { T.lw += mL.win; T.lh0 += mL.hp0; T.lh1 += mL.hp1; }
          T.n++;
          for (const q of ['win', 'dur', 'contact', 'adv', 'mv', 'hp0', 'hp1']) T[q] += m[q];
          for (const q in m.tk) T.tk[q] = (T.tk[q] || 0) + m.tk[q];
          T.tkN += m.tkN;
        }
      }
      A.click('skip');
      A.click('next');
      if (S.phase === 'route') A.click('route' + S.ropts[0]);
    }
  }
const out = {};
for (const k in R) {
  const T = R[k];
  out[k] = {
    schlachten: T.n,
    sieg: Math.round((100 * T.win) / T.n) + ' %',
    siegAlsSchlachtreihe: Math.round((100 * T.lw) / T.n) + ' %',
    staerkeAlsSchlachtreihe: Math.round((100 * T.lh0) / T.n) + ' % / ' + Math.round((100 * T.lh1) / T.n) + ' %',
    dauer: +(T.dur / T.n).toFixed(1),
    ersterTreffer: +(T.contact / T.n).toFixed(1),
    vorgerueckt20s: +(T.adv / T.n).toFixed(1),
    marschiertBis30s: Math.round((100 * T.mv) / T.n) + ' %',
    eigeneStaerke: Math.round((100 * T.hp0) / T.n) + ' %',
    feindStaerke: Math.round((100 * T.hp1) / T.n) + ' %',
    aufgaben: Object.fromEntries(Object.entries(T.tk).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([q, v]) => [q, Math.round((100 * v) / T.tkN) + ' %']))
  };
}
console.log(JSON.stringify(out, null, 1));
