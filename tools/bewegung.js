/* Bewegungs-Messung (Dez 2026, claude/bewegung-reiter-wasser.md): Drehen, Wasser/Hindernisse, Reiterei.
   Spielt echte Feldzüge (KI gegen KI wie tools/armee.js) und misst über Haken im Spiel je Takt:
     Drehen   – Richtungsumkehr (Pendeln) je Regiment und Minute, Sprünge > 60° in einem Takt,
                Umformen (Wende, Kolonne ↔ Linie) je Minute und davon „schnell hintereinander“ (< 6 s)
     Wasser   – Takte, in denen ein Regiment marschieren will, aber kaum vorankommt, am Wasser bzw. sonst;
                Takte blockiert durch Freunde (Stau)
     Reiterei – Sturmangriffe je Reiter-Regiment, davon frontal/Flanke/Rücken, in Speere; Zeit bis zum ersten Kontakt
   Aufruf: node tools/bewegung.js [feldzüge je volk] [schlachten je feldzug]   (Standard 2, 6)
   Umgebung: RD (Spielstand, Standard src), OUT (JSON), SET=MOVX.on=0,… (Schalter im Spiel) */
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
const bridge = `
const MV = { on: false, b: null, kehrt: [], kN: {}, dbg: [], dbgC: '', tr: '', trN: 0, trace: [], bat: 0 };
const mvNew = () => ({ ticks: 0, wantW: 0, festW: 0, festO: 0, rev: 0, jump: 0, jumpRf: 0, hangT: 0, rf: 0, rfFast: 0, want: 0, hangW: 0, hangO: 0, blk: 0,
  cav: {}, cavT0: [], wet: 0, why: {}, whyF: {}, revW: {}, nkT: {}, nkRuck: {}, nkRev: {} });
{
  const angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const sep0 = separate;
  separate = function (us) {
    sep0(us);
    if (!MV.on || !CTX) return;
    const M = MV.b;
    /* Nach dem Fall des feindlichen Lagers: was tun die Regimenter der Seite, die es genommen hat? */
    for (const s of [0, 1]) {
      const c = us.find(o => o.side === s && UB(o).king);
      if (!c || c.hp > 0) continue;
      const foes = us.filter(o => o.side === s && o.hp > 0 && !UB(o).king);
      if (!foes.length) continue;
      const L = M.lg || (M.lg = {});
      for (const u of us) {
        if (u.side === s || u.hp <= 0 || UB(u).king) continue;
        const g = u._gl,
          nf = Math.min(...foes.map(o => gapAB(u, o)));
        const k = u.flee ? 'flieht' : u.pin ? 'nahkampf' : CTX.t - (u.shT ?? -9) <= 2.5 ? 'schiesst' : !g || g.stay ? 'steht' : g.id != null && g.side !== u.side ? 'zum-feind' : g.id != null ? 'zum-freund' : 'zum-punkt';
        L[k] = (L[k] || 0) + 1;
        if (k === 'steht' || k === 'zum-punkt') { const w = (u._ph || '?') + (u.task ? '/' + u.task.k : '') + (nf > 40 ? '/fern' : '/nah') + (g && !g.stay ? (Math.hypot(g.x - c.x, g.y - c.y) < 8 ? '/lagerplatz' : g.adv ? '/vorruecken' : '/punkt') : ''); const W = M.lgW || (M.lgW = {}); W[w] = (W[w] || 0) + 1; }
      }
    }
    /* Schützen ohne Munition: was tun sie? (MUN=1 zeigt die Gründe fürs Stehen) */
    for (const u of us) {
      if (u.hp <= 0 || !u.am0 || u.am > 0 || !isRanged(u.t) || UB(u).nomelee || UB(u).king || ROLE[u.t] === 'artillerie') continue;
      const foes = us.filter(o => o.side !== u.side && o.hp > 0 && !UB(o).king);
      if (!foes.length) continue;
      const g = u._gl, L = M.mu || (M.mu = {});
      const k = u.flee ? 'flieht' : u.pin ? 'nahkampf' : !g || g.stay ? 'steht' : g.id != null && g.side !== u.side ? 'zum-feind' : g.id != null ? 'zum-freund' : 'zum-punkt';
      L[k] = (L[k] || 0) + 1;
      if (k !== 'nahkampf' && k !== 'zum-feind') { const w = (u._ph || '?') + '/' + kindOf(u) + '/' + roleOf(u) + (u.task ? '/' + u.task.k : '') + '/' + u.ord; const W = M.muW || (M.muW = {}); W[w] = (W[w] || 0) + 1; }
    }
    for (const u of us) {
      if (u.hp <= 0 || UB(u).king || u.sg || u.cls === 'fly') continue;
      const m = u._mv || (u._mv = { fa: u.fa, d1: 0, d2: 0, w: u.w, rfE: -99, rf: 0 });
      M.ticks++;
      const d = angd(u.fa, m.fa);
      if (Math.abs(d) > 1.05 && !u.rfT) { if (m.rf) M.jumpRf++; else M.jump++; }
      /* Pendeln: Drehung in Gegenrichtung zur Drehung der letzten zwei Takte (beide merklich) */
      const prev = Math.abs(m.d1) > 0.08 ? m.d1 : m.d2;
      if (Math.abs(d) > 0.08 && Math.abs(prev) > 0.08 && Math.sign(d) !== Math.sign(prev)) { M.rev++; const w = u._mvG ? 'marsch' : u.pin ? 'nahkampf' : u.rfT ? 'wende' : 'stand'; M.revW[w] = (M.revW[w] || 0) + 1; }
      /* Kehrt: Blick um ≥ 130° gegenüber dem Blick vor ≤ 3 s */
      m.h = m.h || [];
      m.h.push([CTX.t, u.fa]);
      while (m.h.length && CTX.t - m.h[0][0] > 3) m.h.shift();
      if (CTX.t - (m.kT ?? -9) > 4 && m.h.some(([, f]) => Math.abs(angd(u.fa, f)) > 2.27)) {
        m.kT = CTX.t;
        const foes = CTX.us.filter(o => o.side !== u.side && o.hp > 0 && !UB(o).king);
        const nf = foes.sort((a, b) => gapAB(u, a) - gapAB(u, b))[0];
        const g = u._gl;
        const why = [u._ph || '?', u.flee ? 'flieht' : '', u.rfT ? 'wende' : 'schwenk',
          g && !g.stay ? (Math.abs(angd(Math.atan2(g.y - u.y, g.x - u.x), m.h[0][1])) > 2 ? 'ziel-hinten' : 'ziel-vorn') : 'kein-ziel',
          g && g.id != null ? (g.side === u.side ? 'ziel-freund' : 'ziel-feind') : g ? 'ziel-punkt' : '',
          u.task ? 'task-' + u.task.k : '', u.byp ? 'umgehen' : '', u.lurk ? 'lauert' : ''].filter(Boolean).join(' ');
        MV.kN[why] = (MV.kN[why] || 0) + 1;
        if (MV.kehrt.length < 60) MV.kehrt.push({ t: CTX.t, u: u.t, rolle: ROLE[u.t], cls: u.cls, why, nf: nf ? +gapAB(u, nf).toFixed(0) : -1, nfHinten: nf ? Math.abs(angd(Math.atan2(nf.y - u.y, nf.x - u.x), m.h[0][1])) > 2 : null, pin: !!u.pin, hp: +(u.hp / u.max).toFixed(2), g: g && !g.stay ? [Math.round(g.x - u.x), Math.round(g.y - u.y)] : null });
      }
      /* Nahkampf-Flackern: Takt mit Feind in Reichweite (≤ 1,5) – Ruck (> 30° in einem Takt) und Richtungsumkehr */
      if (CTX.us.some(o => o.side !== u.side && o.hp > 0 && !UB(o).king && gapAB(u, o) <= 1.5)) {
        const k = (u.sg ? 'einzel' : 'block') + '/' + (u._ph || '?');
        M.nkT[k] = (M.nkT[k] || 0) + 1;
        if (Math.abs(d) > 0.52) { M.nkRuck[k] = (M.nkRuck[k] || 0) + 1; const w = 'ruck:' + (m.rf ? (m.rq ? 'ende-90-kolonne' : m.rl ? 'ende-zurueck-linie' : 'ende-wende') : u.rfT ? 'waehrend' : 'sonst:' + (u._ph || '?')); M.why[w] = (M.why[w] || 0) + 1; }
        if (Math.abs(d) > 0.08 && Math.abs(prev) > 0.08 && Math.sign(d) !== Math.sign(prev)) M.nkRev[k] = (M.nkRev[k] || 0) + 1;
      }
      m.d2 = m.d1;
      m.d1 = d;
      m.fa = u.fa;
      /* Umformen: Beginn einer Wende/eines Umformens oder Breitenwechsel (Kolonne ↔ Linie) */
      const rfS = (u.rfT && !m.rf) || (Math.abs(u.w - m.w) > 1 && !u.rfT && !m.rf && Math.abs(u.n - (m.n || u.n)) < 1);
      if (rfS) {
        M.rf++;
        const w = u.rfT ? u._rfW || '?' : 'kolonne';
        M.why[w] = (M.why[w] || 0) + 1;
        if (CTX.t - m.rfE < 6) { M.rfFast++; M.whyF[w] = (M.whyF[w] || 0) + 1; }
        m.rfE = CTX.t;
      }
      m.rf = u.rfT ? 1 : 0;
      m.rq = u.rfQ ? 1 : 0;
      m.rl = u.rfL ? 1 : 0;
      m.w = u.w;
      m.n = u.n;
      if (u._mvG) {
        M.want++;
        const g = u._mvG,
          d0 = Math.hypot(g.x - g.ux, g.y - g.uy),
          d1 = Math.hypot(g.x - u.x, g.y - u.y),
          need = Math.min(d0, Math.max(0.3, u.spd * DT * 0.15));
        if (CTX._hw == null) { let w = 0; if (CTX.R) for (let i = 0; i < CTX.R.dep.length; i += 7) if (CTX.R.dep[i] > 0.6) { w = 1; break; } CTX._hw = w; }
        if (CTX._hw) M.wantW++;
        const hang = d0 > 3 && Math.hypot(u.x - g.ux, u.y - g.uy) < Math.max(0.15, u.spd * DT * 0.12) && !u.pin;
        m.hs = hang && !u.rfT ? (m.hs || 0) + 1 : 0;
        if (m.hs === 6) { const nw = nearWater(u, Math.max(6, u.r + 3), 0.3); if (nw) M.festW++; else M.festO++;
          if (MV.dbg.length < 40 && (!MV.dbgC || u.cls === MV.dbgC)) MV.dbg.push({ w: nw, t: CTX.t, u: u.t, cls: u.cls, x: +u.x.toFixed(1), y: +u.y.toFixed(1), fa: +u.fa.toFixed(2), w_: +u.w.toFixed(1), col: !!u.col, q: !!u.qcol, g: [+g.x.toFixed(1), +g.y.toFixed(1)], gd: +d0.toFixed(1), wet: wetPts(u, u.x, u.y).length, dep: CTX.R ? +dR(CTX.R, u.x, u.y).toFixed(2) : 0, blk: (u.blkT || 0) > CTX.t, clr: clearLine(u.cls, u.x, u.y, g.x, g.y), wp: u.wp ? [+u.wp.x.toFixed(1), +u.wp.y.toFixed(1)] : null, foe: Math.min(99, ...CTX.us.filter(o => o.side !== u.side && o.hp > 0).map(o => +gapAB(u, o).toFixed(1))), lurk: !!u.lurk, task: u.task && u.task.k, fl: (() => { const f = flow(u.cls, nI(g.x, g.y)), c = nI(u.x, u.y); return [passArr(u.cls)[c], +f[c].toFixed(1), +f[nI(g.x,g.y)].toFixed(1)]; })(), sh: [u.hgT, u.looseT > CTX.t, !!u.byp], stl: u.stl, acc: +(u.acc||0).toFixed(2) }); }
        if (hang) {
          if (u.rfT || Math.abs(d) > 0.05) M.hangT++;
          else if (nearWater(u, Math.max(6, u.r + 3), 0.3)) M.hangW++;
          else M.hangO++;
        }
        if ((u.blkT || 0) > CTX.t) M.blk++;
        if (CTX.R && wetPts(u, u.x, u.y).length && dR(CTX.R, u.x, u.y) <= 0.05) M.wet++;
        u._mvG = null;
      }
      if (MV.tr && MV.trN < 4000 && typeof rtStyle === 'function' && rtStyle(u) === MV.tr) {
        MV.trN++;
        const g = CTX.us.find(o => o.id === u.rtG);
        MV.trace.push([MV.bat, u.id, CTX.t, u.rtP || '-', u.rtFl ? 'F' : '', +u.x.toFixed(0), +u.y.toFixed(0), g ? +gapAB(u, g).toFixed(0) : -1, g ? (g.pin ? 'P' : '') + roleOf(g) : '', u.pin ? 'PIN' : '', u.task ? u.task.k : '', (u._trG || '-') + (u.byp ? 'BYP' : ''), +(frontY(u.side, CTX.us) || 0).toFixed(0), u.side].join(' '));
      }
      if (u.cls === 'cav' && !u.pin && M.cavT0[u.id] == null && (u.dmgD || 0) > 0) M.cavT0[u.id] = CTX.t;
    }
  };
  const tag = (fn, why) => function (u, ...a) {
    const b = u && u.rfT;
    const r = fn(u, ...a);
    if (u && !b && u.rfT) u._rfW = why;
    return r;
  };
  turnTo = tag(turnTo, 'dreh');
  qcolBack = tag(qcolBack, 'zurueck');
  const melee0 = actMelee;
  actMelee = function (A) {
    const b = A.u.rfT;
    A.u._ph = 'nahkampf';
    const r = melee0(A);
    if (!b && A.u.rfT) A.u._rfW = 'nah';
    return r;
  };
  /* Kehrt-Analyse: Phase merken, in der act() endet */
  const st0 = actStatus, pin0 = actPin, ab0 = actAbilities, rg0 = actRanged, gl0 = actGoal;
  actStatus = function (u, ...a) { u._ph = 'status'; return st0(u, ...a); };
  actPin = function (A) { A.u._ph = 'pin'; return pin0(A); };
  actAbilities = function (A) { A.u._ph = 'faehigkeit'; return ab0(A); };
  actRanged = function (A) { A.u._ph = 'fernkampf'; return rg0(A); };
  actGoal = function (A) { A.u._ph = 'marsch'; const g = gl0(A); A.u._gl = g; return g; };
  const am0 = actMove;
  actMove = function (A, goal) {
    if (MV.on && goal && !goal.stay) A.u._mvG = { x: goal.x, y: goal.y, ux: A.u.x, uy: A.u.y };
    if (MV.on) A.u._trG = goal && !goal.stay ? 'G' + Math.round(goal.x) + ',' + Math.round(goal.y) + (goal.id != null ? '#' + goal.id : '') : 'stay';
    return am0(A, goal);
  };
  const hm0 = hitMods;
  hitMods = function (u, t, us, B, T, ranged, ev, a) {
    const run = u.run || 0;
    const r = hm0(u, t, us, B, T, ranged, ev, a);
    if (MV.on && !ranged && B.cls === 'cav' && run >= chgRun(B)) {
      const k = (ROLE[u.t] || '?') + (u.fm === 'wedge' ? '/Keil' : ''),
        C = MV.b.cav[k] || (MV.b.cav[k] = { chg: 0, front: 0, flank: 0, rear: 0, pike: 0, blocked: 0 });
      const an = angD(Math.atan2(u.y - t.y, u.x - t.x), t.fa);
      if (r.chg) {
        C.chg++;
        C[an > 2.4 ? 'rear' : an > 1.4 ? 'flank' : 'front']++;
        const z = 'z_' + roleOf(t) + (an > 1.4 ? '_seite' : '_vorn');
        C[z] = (C[z] || 0) + 1;
      } else if (T.pike) C.pike++;
      else C.blocked++;
    }
    return r;
  };
}
globalThis.A = {
  MV, mvNew, U,
  /* Szene: gleiche Heere auf beiden Seiten – Linie aus 4 Blöcken, dahinter Schützen, Keil in der Mitte hinten,
     leichte Reiterei am rechten Flügel. Ohne Karte (freies Feld). */
  szene: (seed, narrow) => {
    __s = seed >>> 0;
    const pick = (r, f) => Object.keys(U).find(t => ROLE[t] === r && f(U[t], t));
    const T = {
      lin: pick('linie', B => B.cls === 'foot' && !B.rng && !B.line),
      sch: pick('schuetzen', B => B.cls === 'foot'),
      keil: pick('reiter', (B, t) => FMX[t] === 'wedge' && !B.hunt),
      lei: pick('leicht', (B, t) => B.cls === 'cav' && !isRanged(t) && !B.hunt)
    };
    let uid = 1;
    const reg = (t, x, y) => ({ uid: uid++, t, s: 1, b: zero(), f: 0, pos: { x, y }, el: '', q: 0 });
    const army = (y0, k) => [
      ...(narrow ? [-18, 0, 18] : [-27, -9, 9, 27]).map(dx => reg(T.lin, GW / 2 + dx, y0)),
      reg(T.sch, GW / 2 - 12, y0 + 12 * k), reg(T.sch, GW / 2 + 12, y0 + 12 * k),
      reg(T.keil, GW / 2, y0 + 24 * k), reg(T.lei, GW / 2 + 46 * k, y0 + 6 * k)
    ];
    const yA = ZY + 6;
    const r = simulate(army(yA, 1), army(GH - yA, -1), false, {}, {}, { w: 'klar' });
    return { T, r };
  },
  seed: v => { __s = v >>> 0; },
  click: (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } }),
  S: () => S,
  lat: () => isLat(S.map),
  cfg: k => eval(k),
  cavCount: arr => arr.filter(u => U[u.t] && U[u.t].cls === 'cav').reduce((m, u) => { const k = (ROLE[u.t] || '?') + (FMX[u.t] === 'wedge' ? '/Keil' : ''); m[k] = (m[k] || 0) + 1; return m; }, {}),
  aiVsAi: (i, j) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army) return null;
    const A0 = aiSide(a);
    const A1 = { ...A0, abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    return battle(A1, aiSide(b), S.map, S.wx);
  }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'bewegung' });
const A = ctx.A;
for (const kv of (process.env.SET || '').split(',').filter(Boolean)) {
  const [p, v] = kv.split('='),
    [k, f] = p.split('.');
  try {
    A.cfg(k)[f] = +v;
  } catch (e) {
    console.error('SET unbekannt: ' + p);
  }
}
if (process.env.SZENE) {
  const T = A.mvNew();
  A.MV.tr = process.env.TR || '';
  let info;
  for (let k = 0; k < +process.env.SZENE; k++) {
    A.MV.b = A.mvNew();
    A.MV.bat = k;
    A.MV.on = true;
    info = A.szene(1000 + k, !!process.env.SZB);
    A.MV.on = false;
    for (const q in A.MV.b.cav) {
      const C = T.cav[q] || (T.cav[q] = { chg: 0, front: 0, flank: 0, rear: 0, pike: 0, blocked: 0 });
      for (const z in A.MV.b.cav[q]) C[z] = (C[z] || 0) + A.MV.b.cav[q][z];
    }
  }
  console.log(JSON.stringify({ typen: info.T, reiterei: T.cav }, null, 1));
  if (process.env.TR) fs.writeFileSync('/tmp/trace.txt', A.MV.trace.join('\n'));
  process.exit(0);
}
const FK = (process.env.FAC || 'ba,de,he,or,zw').split(',');
const runs = +(process.argv[2] || 2),
  nb = +(process.argv[3] || 6);
const T = Object.assign(A.mvNew(), { lg: {}, lgW: {}, lgN: 0, lgWin: {}, mu: {}, muW: {} }),
  cavN = {};
let nBat = 0,
  dur = 0;
const t0 = Date.now();
for (let r = 0; r < runs; r++)
  for (const F of FK) {
    A.seed(20261202 + r * 97 + FK.indexOf(F) * 7);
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
        if (!S.ai[j] || !S.ai[i].army || !S.ai[j].army) continue;
        A.MV.b = A.mvNew();
        A.MV.bat = nBat;
        A.MV.tr = process.env.TR || '';
        A.MV.dbgC = process.env.DBGC || '';
        A.MV.on = true;
        const res = A.aiVsAi(i, j);
        A.MV.on = false;
        if (!res) continue;
        nBat++;
        dur += res.dur || 0;
        const M = A.MV.b;
        for (const k of ['ticks', 'wantW', 'festW', 'festO', 'rev', 'jump', 'jumpRf', 'hangT', 'rf', 'rfFast', 'want', 'hangW', 'hangO', 'blk', 'wet']) T[k] += M[k];
        for (const q of ['lg', 'lgW']) for (const k in M[q] || {}) T[q][k] = (T[q][k] || 0) + M[q][k];
        if (M.lg) { T.lgN++; { const kk = (res.out || res.win) + (res.timeout ? '/zeit' : ''); T.lgWin[kk] = (T.lgWin[kk] || 0) + 1; } }
        for (const q of ['mu', 'muW']) for (const k in M[q] || {}) T[q][k] = (T[q][k] || 0) + M[q][k];
        for (const q of ['why', 'whyF', 'revW', 'nkT', 'nkRuck', 'nkRev']) for (const k in M[q]) T[q][k] = (T[q][k] || 0) + M[q][k];
        for (const k in M.cav) {
          const C = T.cav[k] || (T.cav[k] = { chg: 0, front: 0, flank: 0, rear: 0, pike: 0, blocked: 0 });
          for (const q in C) C[q] += M.cav[k][q];
        }
        const cc = A.cavCount([...S.ai[i].army, ...S.ai[j].army].filter(u => u.pos));
        for (const k in cc) cavN[k] = (cavN[k] || 0) + cc[k];
      }
      A.click('skip');
      A.click('next');
      if (S.phase === 'route') A.click('route' + S.ropts[0]);
    }
  }
const min = T.ticks * 0.5 / 60;
const out = {
  schlachten: nBat,
  dauer: +(dur / Math.max(1, nBat)).toFixed(1),
  pendelnJeMin: +(T.rev / min).toFixed(3),
  pendelnArt: Object.fromEntries(Object.entries(T.revW).map(([k, v]) => [k, +(v / min).toFixed(3)])),
  nahkampf: Object.fromEntries(Object.entries(T.nkT).map(([k, v]) => [k, { min: +(v * 0.5 / 60).toFixed(1), ruckJeMin: +((T.nkRuck[k] || 0) / (v * 0.5 / 60)).toFixed(2), umkehrJeMin: +((T.nkRev[k] || 0) / (v * 0.5 / 60)).toFixed(2) }])),
  spruengeJeMin: +(T.jump / min).toFixed(3),
  spruengeWendeJeMin: +(T.jumpRf / min).toFixed(3),
  haengtDrehen: +((100 * T.hangT) / Math.max(1, T.want)).toFixed(2) + ' %',
  umformenJeMin: +(T.rf / min).toFixed(3),
  umformenSchnellJeMin: +(T.rfFast / min).toFixed(3),
  umformenArt: Object.fromEntries(Object.entries(T.why).map(([k, v]) => [k, +(v / min).toFixed(3)])),
  umformenSchnellArt: Object.fromEntries(Object.entries(T.whyF).map(([k, v]) => [k, +(v / min).toFixed(3)])),
  haengtWasser: +((100 * T.hangW) / Math.max(1, T.want)).toFixed(2) + ' %',
  haengtSonst: +((100 * T.hangO) / Math.max(1, T.want)).toFixed(2) + ' %',
  festWasserJeMinWasserkarte: +(T.festW / Math.max(1, T.wantW * 0.5 / 60)).toFixed(3),
  festSonstJeMin: +(T.festO / Math.max(1, T.want * 0.5 / 60)).toFixed(3),
  stau: +((100 * T.blk) / Math.max(1, T.want)).toFixed(2) + ' %',
  umrissNass: +((100 * T.wet) / Math.max(1, T.want)).toFixed(2) + ' %',
  reiterei: Object.fromEntries(
    Object.entries(T.cav).map(([k, C]) => [k, { ...C, regimenter: cavN[k] || 0, jeRegiment: +(C.chg / Math.max(1, cavN[k] || 0)).toFixed(2) }])
  ),
  /* nach dem Fall eines Lagers: Takte der Seite, die es genommen hat (LAGER=1 zeigt die Gründe fürs Stehen) */
  lagerDanach: { schlachten: T.lgN, sieger: T.lgWin, takte: T.lg, ...(process.env.LAGER ? { stehtWarum: Object.fromEntries(Object.entries(T.lgW).sort((a, b) => b[1] - a[1]).slice(0, 25)) } : {}) },
  /* Schützen ohne Munition (MUN=1 zeigt, warum sie nicht zum Feind gehen) */
  ohneMunition: { takte: T.mu, ...(process.env.MUN ? { warum: Object.fromEntries(Object.entries(T.muW).sort((a, b) => b[1] - a[1]).slice(0, 25)) } : {}) },
  sek: Math.round((Date.now() - t0) / 1000)
};
console.log(JSON.stringify(out, null, 1));
if (process.env.TR) fs.writeFileSync('/tmp/trace.txt', A.MV.trace.join('\n'));
if (process.env.KEHRT) fs.writeFileSync(process.env.KEHRT, JSON.stringify({ zahl: Object.entries(A.MV.kN).sort((a, b) => b[1] - a[1]), faelle: A.MV.kehrt }, null, 0).replace(/},{/g, '},\n{'));
if (process.env.DBG) fs.writeFileSync(process.env.DBG, JSON.stringify(A.MV.dbg, null, 0).replace(/},{/g, '},\n{'));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out));
