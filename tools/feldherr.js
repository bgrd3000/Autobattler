/* Feldherr-Vergleich (tools/feldherr.js, Doc claude/general-ki.md): Ist der kluge General (23-feldherr.js, GKI)
   besser als der alte? Dieselbe Schlacht (gleiche Saat, gleiche Heere, gleiche Karte) dreimal:
     alt   – beide Seiten ohne GKI (GKI.seite = [0, 0])
     A     – nur Seite 0 klug ([1, 0])
     B     – nur Seite 1 klug ([0, 1])
   Klug gewinnt = (Sieg 0 in A + Sieg 1 in B) / 2; so hebt sich der Vorteil einer Seite auf. Beide Heere bekommen einen
   General (sonst plant niemand). KI-Heere aus echten Feldzügen (Draft, aiBuild, Strategie), wie tools/strategie.js.
   Ändert keine Spielwerte.

   Aufruf: node tools/feldherr.js [feldzüge je Volk] [schlachten]       (Standard 2, 6)
   Umgebung: SEED (Startwert), FK=ba,de,… (Völker), JOBS=k/n (Teilauftrag), OUT (JSON), RD (Spielstand),
             SET=res=0,TAKT.flanke=2,… (Werte des klugen Generals oder anderer Schalter setzen, für Versuche)
           node tools/feldherr.js report a.json b.json …   (Teilergebnisse zusammenfassen) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');

function report(L) {
  const n = L.length,
    s = k => L.reduce((a, r) => a + r[k], 0),
    pct = v => ((100 * v) / Math.max(1, n)).toFixed(1) + ' %';
  const klug = (s('wA0') + (n - s('wB0'))) / 2;
  /* Streuung: Standardfehler des Anteils, grob */
  const p = klug / Math.max(1, n),
    se = Math.sqrt((p * (1 - p)) / Math.max(1, n)) * 100;
  console.log(`${n} Schlachten × 3`);
  console.log(`Seite 0 gewinnt (beide alt):   ${pct(s('w00'))}`);
  console.log(`Kluger General gewinnt:        ${pct(klug)}  (± ${se.toFixed(1)})`);
  console.log(`  als Seite 0: ${pct(s('wA0'))}, als Seite 1: ${pct(n - s('wB0'))}`);
  const geaendert = L.filter(r => r.wA0 !== r.w00 || r.wB0 !== r.w00).length;
  console.log(`Ausgang geändert in ${pct(geaendert)} der Schlachten`);
  console.log(`Eigene Reststärke klug/alt:    ${pct((s('hA0') + s('hB1')) / 2)} / ${pct((s('h0') + s('h1')) / 2)}`);
  console.log(`Flanken-/Rückentreffer je Schlacht: alt ${(s('fl00') / 2 / n).toFixed(1)} je Seite, klug ${(s('flK') / 2 / n).toFixed(1)}, Gegner des Klugen ${(s('flA') / 2 / n).toFixed(1)}`);
  const tk = {};
  for (const r of L) for (const k in r.tk) tk[k] = (tk[k] || 0) + r.tk[k];
  console.log('Neue Aufgaben (Regiment-Takte je Schlacht): ' + Object.entries(tk).map(([k, v]) => `${k} ${(v / n).toFixed(0)}`).join(', '));
  const vk = {};
  for (const r of L) {
    for (const [f, w] of [[r.fa, r.wA0], [r.fb, 1 - r.wB0]]) {
      vk[f] = vk[f] || [0, 0];
      vk[f][0] += w;
      vk[f][1]++;
    }
  }
  console.log('Kluger General nach Volk: ' + Object.entries(vk).sort().map(([f, [w, m]]) => `${f} ${Math.round((100 * w) / m)} % (${m})`).join(', '));
}
if (process.argv[2] === 'report') {
  report(process.argv.slice(3).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))));
  process.exit(0);
}

const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `
globalThis.A = {
  U,
  seed: v => { __s = v >>> 0; },
  click: (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } }),
  S: () => S,
  gki: () => (typeof GKI !== 'undefined' ? GKI : null),
  /* Schalter des Spiels für SET=NAME.feld=wert (z. B. TAKT.flanke=2) */
  cfg: n => ({ TAKT: typeof TAKT !== 'undefined' ? TAKT : null, LANE, LINEX, BEFK }[n]),
  vs: (i, j) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army) return null;
    const A0 = { ...aiSide(a), gen: Math.max(1, aiSide(a).gen || 0) };
    const A1 = { ...A0, abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    return battle(A1, { ...aiSide(b), gen: Math.max(1, aiSide(b).gen || 0) }, S.map, S.wx);
  }
};`;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${bridge}`, ctx, { filename: 'feldherr' });
const A = ctx.A,
  U = A.U,
  G = A.gki();
if (!G) {
  console.log('Dieser Stand hat keinen klugen General (GKI).');
  process.exit(1);
}
for (const kv of (process.env.SET || '').split(',').filter(Boolean)) {
  const [p, v] = kv.split('='),
    [o, f] = p.includes('.') ? p.split('.') : ['GKI', p],
    Z = o === 'GKI' ? G : A.cfg(o);
  Z[f] = Array.isArray(Z[f]) ? Z[f].map(() => +v) : +v;
}

const FK = (process.env.FK || 'ba,de,he,or,zw,gr,mb,sr').split(',');
const runs = +(process.argv[2] || 2),
  nb = +(process.argv[3] || 6),
  SEED = +(process.env.SEED || 20261212),
  [jk, jn] = (process.env.JOBS || '0/1').split('/').map(Number);
const NEU = ['res', 'hilf', 'abw'];
function lauf(i, j, mask, sd) {
  G.seite = mask;
  A.seed(sd);
  const r = A.vs(i, j);
  if (!r) return null;
  const F = r.frames || [],
    last = F.length ? F[F.length - 1].us.filter(o => !U[o.t].king) : [],
    hp = s => last.filter(o => o.side === s).reduce((a, o) => a + Math.max(0, o.hp), 0) / Math.max(1, last.filter(o => o.side === s).reduce((a, o) => a + o.max, 0)),
    tk = {};
  const fl = [0, 0];
  for (const f of F) {
    for (const o of f.us) if (NEU.includes(o.tkk)) tk[o.tkk] = (tk[o.tkk] || 0) + 1;
    for (const e of f.ev || []) if ((e.flank || e.rear) && (e.side === 0 || e.side === 1)) fl[e.side]++;
  }
  return { w: r.out === 'win' ? 1 : 0, h0: hp(0), h1: hp(1), tk, fl };
}
const OUT = [];
let job = 0;
for (let r = 0; r < runs; r++)
  for (const F of FK) {
    if (job++ % jn !== jk) continue;
    A.seed(SEED + r * 97 + FK.indexOf(F) * 7);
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
        const sd = 555 + b * 13 + i + r * 1009;
        const o = lauf(i, j, [0, 0], sd),
          a = lauf(i, j, [1, 0], sd),
          bb = lauf(i, j, [0, 1], sd);
        if (!o || !a || !bb) continue;
        const tk = {};
        for (const x of [a.tk, bb.tk]) for (const k in x) tk[k] = (tk[k] || 0) + x[k] / 2;
        OUT.push({ fa: S.ai[i].fac, fb: S.ai[j].fac, r: S.round, w00: o.w, wA0: a.w, wB0: bb.w, h0: o.h0, h1: o.h1, hA0: a.h0, hB1: bb.h1, tk, fl00: o.fl[0] + o.fl[1], flK: a.fl[0] + bb.fl[1], flA: a.fl[1] + bb.fl[0] });
      }
      G.seite = [1, 1];
      A.click('skip');
      /* Niederlagen zurücksetzen, sonst endet der Feldzug nach drei verlorenen Schlachten (wie tools/balance.js) */
      if (S.tab && S.tab['']) S.tab[''].l = 0;
      A.click('next');
      if (S.phase === 'route') A.click('route' + S.ropts[0]);
    }
  }
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(OUT));
else report(OUT);
