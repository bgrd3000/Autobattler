/* Armee-Test: Sieht eine Schlacht aus wie zwei Armeen – oder wie viele Einheiten, die herumlaufen?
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

/* ── Kennzahlen einer Schlacht (aus den Kampfbildern) ─────────────────────────────────────────── */
const MOUNT = t => ['cav', 'fly', 'beast'].includes(U[t].cls);
function metrics(res) {
  const F = res.frames || [];
  if (!F.length) return null;
  const { GH } = A.dims();
  let n = 0,
    nnSum = 0,
    lone = 0,
    behind = 0,
    depthSum = 0,
    skew = 0,
    skewN = 0,
    depthN = 0,
    idle = 0,
    idleN = 0,
    contact = null;
  const pathL = {},
    first = {},
    last = {};
  for (const f of F) {
    const us = f.us.filter(o => o.hp > 0 && !U[o.t].king && !o.fl);
    const hit = f.us.some(o => !U[o.t].king && o.hp < o.max);
    if (hit && contact == null) contact = f.t;
    for (const s of [0, 1]) {
      const mine = us.filter(o => o.side === s),
        foes = us.filter(o => o.side !== s);
      if (!mine.length || !foes.length) continue;
      const fy = foes.reduce((a, o) => a + o.y, 0) / foes.length;
      for (const o of mine) {
        let nn = 1e9;
        for (const p of mine) if (p !== o) nn = Math.min(nn, Math.hypot(p.x - o.x, p.y - o.y));
        if (mine.length > 1) {
          nnSum += Math.min(nn, 80);
          lone += nn > 25 ? 1 : 0;
          n++;
        }
        /* hinter der feindlichen Mitte (Seite 0 kommt von unten, y groß) – Reiterei und Flieger ausgenommen */
        if (!MOUNT(o.t) && (s === 0 ? o.y < fy : o.y > fy)) behind++;
        /* ziellos: marschiert nach dem ersten Treffer ohne Ziel */
        if (contact != null) {
          idleN++;
          if (o.ac === 'w' && !(o.tg >= 0)) idle++;
        }
        if (!pathL[o.id]) pathL[o.id] = 0;
        if (last[o.id]) pathL[o.id] += Math.hypot(o.x - last[o.id].x, o.y - last[o.id].y);
        else first[o.id] = { x: o.x, y: o.y };
        last[o.id] = { x: o.x, y: o.y, t: o.t };
      }
      /* Schräglage: Winkel des Nahkampf-Fußvolks gegen die Frontrichtung (Grad; 0 = parallel zur Front) */
      for (const o of mine) {
        if (MOUNT(o.t) || A.isRanged(o.t)) continue;
        const F = s ? Math.PI / 2 : -Math.PI / 2;
        skew += Math.abs(Math.atan2(Math.sin(o.fa - F), Math.cos(o.fa - F))) * (180 / Math.PI);
        skewN++;
      }
      /* Fronttiefe: Streuung nach vorn/hinten des Fußvolks im Nahkampf (ohne Schützen, Reiterei) */
      const ft = mine.filter(o => !MOUNT(o.t) && !A.isRanged(o.t));
      if (ft.length >= 3) {
        const m = ft.reduce((a, o) => a + o.y, 0) / ft.length;
        depthSum += Math.sqrt(ft.reduce((a, o) => a + (o.y - m) ** 2, 0) / ft.length);
        depthN++;
      }
    }
  }
  /* Umweg: Weg je Regiment geteilt durch die gerade Strecke (1 = schnurgerade; Reiterei ausgenommen) */
  const detours = Object.keys(pathL)
    .filter(id => !MOUNT(last[id].t))
    .map(id => pathL[id] / Math.max(10, Math.hypot(last[id].x - first[id].x, last[id].y - first[id].y)));
  const behindN = n || 1;
  return {
    dur: res.dur || F[F.length - 1].t,
    contact: contact == null ? null : contact,
    nn: nnSum / (n || 1),
    lone: lone / (n || 1),
    behind: behind / behindN,
    depth: depthN ? depthSum / depthN : 0,
    skew: skewN ? skew / skewN : 0,
    idle: idleN ? idle / idleN : 0,
    detour: detours.length ? detours.reduce((a, b) => a + b, 0) / detours.length : 1,
    out: res.out
  };
}

/* ── Feldzüge ─────────────────────────────────────────────────────────────────────────────────── */
const FK = ['ba', 'de', 'he', 'or', 'zw'];
const runs = +(process.argv[2] || 4),
  nb = +(process.argv[3] || 6),
  MODES = (process.env.MODES || 'fog,touch,open').split(',');
const out = { modes: {}, n: 0 };
/* SHOT=<datei>: eine Schlacht (KI gegen KI, ab Runde 5, gerade Karte) in allen drei Modi mit gleicher Saat */
if (process.env.SHOT) {
  const shots = [];
  for (const F of (process.env.SHOTFAC || 'he,or').split(',')) {
    A.FOGX.mode = 'fog';
    A.seed(4242 + F.charCodeAt(0));
    A.click('restart');
    A.click('fac', F);
    const S = A.S();
    for (let b = 0; b < 12 && S.phase !== 'over'; b++) {
      if (S.picks > 0) A.click('autoD');
      A.click('go', 'deploy');
      if (S.round >= 5 && !A.lat() && S.ai[1] && S.ai[0].army.length >= 7) {
        const one = { fac: F, round: S.round, ai: [S.ai[0].fac, S.ai[1].fac], modes: {} };
        /* SHOTCMP=LINEX: dieselbe Schlacht mit Schalter aus (vorher) und an (nachher) */
        const cmp = process.env.SHOTCMP,
          runs2 = cmp
            ? [['vorher', 0], ['nachher', 1]]
            : (process.env.SHOTMODES || 'fog,touch,open').split(',').map(m => [m, null]);
        for (const [mode, on] of runs2) {
          A.FOGX.mode = cmp ? 'fog' : mode;
          if (cmp) A.cfg()[cmp].on = on;
          A.seed(777);
          const res = A.aiVsAi(0, 1);
          if (cmp) A.cfg()[cmp].on = 0;
          one.modes[mode] = { m: metrics(res), frames: res.frames.filter((_, k) => k % 5 === 0).map(f => ({ t: f.t, us: f.us.filter(o => o.hp > 0).map(o => ({ x: o.x, y: o.y, s: o.side, w: o.w, d: o.d, fa: o.fa, c: U[o.t].cls, r: A.role(o.t), k: !!U[o.t].king, f: o.fl, ac: o.ac, t: o.t, tk: o.tkk })) })) };
        }
        shots.push(one);
        break;
      }
      A.click('autoP');
      A.click('council');
      A.click('fight');
      A.click('skip');
      A.click('next');
      if (S.phase === 'route') A.click('route' + S.ropts[0]);
    }
  }
  fs.writeFileSync(process.env.SHOT, JSON.stringify(shots));
  console.log(shots.map(x => x.fac + ' R' + x.round + ' ' + x.ai.join('/') + ' ' + Object.entries(x.modes).map(([k, v]) => k + ':' + v.m.out + ' ' + v.m.dur.toFixed(0) + 's').join(' ')).join('\n'));
  process.exit(0);
}
let snap = null;
for (const mode of MODES) {
  A.FOGX.mode = mode;
  const L = (out.modes[mode] = []);
  for (let r = 0; r < runs; r++)
    for (const F of FK) {
      /* gleiche Saat je Modus: gleiche Heere und Karten in Runde 1; danach laufen die Feldzüge auseinander */
      A.seed(20261130 + r * 97 + FK.indexOf(F) * 7);
      A.click('restart');
      A.click('fac', F);
      const S = A.S();
      for (let b = 0; b < nb && S.phase !== 'over'; b++) {
        if (S.picks > 0) A.click('autoD');
        A.click('go', 'deploy');
        A.click('autoP');
        A.click('council');
        A.click('fight');
        /* gemessen werden die beiden Schlachten KI gegen KI dieser Runde (Heere 1–2 und 3–4) */
        for (const [i, j] of process.env.SWAP ? [[1, 0], [3, 2]] : [[0, 1], [2, 3]]) {
          if (!S.ai[j]) continue;
          const res = A.aiVsAi(i, j);
          if (!res || !res.frames) continue;
          const m = metrics(res);
          if (m) L.push({ fac: S.ai[i].fac + '-' + S.ai[j].fac, round: S.round, lat: A.lat() ? 1 : 0, big: A.big(), ...m });
          if (process.env.SNAP && r === 0 && F === 'he' && b === 5 && i === 0)
            (snap = snap || {})[mode] = res.frames
              .filter((_, k) => k % 5 === 0)
              .map(f => ({ t: f.t, us: f.us.filter(o => o.hp > 0).map(o => ({ x: o.x, y: o.y, s: o.side, w: o.w, d: o.d, fa: o.fa, c: U[o.t].cls, r: A.role(o.t), k: !!U[o.t].king, f: o.fl })) }));
        }
        A.click('skip');
        A.click('next');
        if (S.phase === 'route') A.click('route' + S.ropts[0]);
      }
    }
}
/* Zusammenfassung */
const avg = (L, k) => L.reduce((a, x) => a + (x[k] || 0), 0) / Math.max(1, L.length);
const rows = [];
for (const mode of MODES)
 for (const [lab, L] of [['alle', out.modes[mode]], ['ab R4', out.modes[mode].filter(x => x.round >= 4)]]) {
  rows.push(
    [
      (mode + ' ' + lab).padEnd(12),
      String(L.length).padStart(4),
      avg(L, 'contact').toFixed(1).padStart(6),
      avg(L, 'dur').toFixed(1).padStart(6),
      avg(L, 'nn').toFixed(1).padStart(6),
      (avg(L, 'lone') * 100).toFixed(0).padStart(5) + ' %',
      (avg(L, 'behind') * 100).toFixed(0).padStart(5) + ' %',
      avg(L, 'depth').toFixed(1).padStart(6),
      (avg(L, 'skew').toFixed(0) + '°').padStart(6),
      (avg(L, 'idle') * 100).toFixed(0).padStart(5) + ' %',
      avg(L, 'detour').toFixed(2).padStart(6),
      ((L.filter(x => x.out === 'win').length / Math.max(1, L.length)) * 100).toFixed(0).padStart(4) + ' %'
    ].join(' ')
  );
 }
console.log('Modus        Schl. Kontakt  Dauer  Nachb. vereinz. dahinter  Tiefe  Schräg ziellos Umweg  Sieg unten');
rows.forEach(r => console.log(r));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out));
if (snap) fs.writeFileSync(process.env.SNAP, JSON.stringify(snap));
