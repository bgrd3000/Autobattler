/* Völker-Balance: KI-Heer gegen KI-Heer über ganze Feldzüge.
   Spielt Feldzüge (Spieler-Ersatz baut automatisch, verliert nie endgültig) und lässt in jeder Runde jedes KI-Heer
   gegen jedes andere kämpfen – beide Seiten getauscht, auf einer Kopie der Karte der Runde. Alle Heere entstehen
   mit denselben Regeln (Draft, aiBuild), so misst die Siegquote je Volk die Stärke des Volkes, nicht des Spielers.
   Dazu je Einheitentyp: Siegquote des Heeres, in dem sie stand, gegen die Siegquote ihres Volkes (Ausreißer finden).
   Ändert keine Spielwerte. Versuchsweise Änderungen: PATCH=datei.js[,datei2.js] wird nach dem Spiel geladen.

   Aufruf: node tools/balance.js [feldzüge] [runden]     (Standard 14, 10)
   Umgebung: JOBS=k/n (Teilauftrag, k ab 0), SEED, OUT (JSON), RD (Spielstand), PATCH,
             FOCUS=gr,mb (nur Schlachten mit diesen Völkern), NEM=1 (Erzfeind mitmessen, siehe unten)
   Erzfeind (33-glory.js) ist abgeschaltet: wer den Spieler-Ersatz schlägt, wird Erzfeind. Bis 10.12. war er dann in
   allen Schlachten stärker (Sitz 1 gewann 66 %, ohne Erzfeind 58 %); seitdem nur gegen den Spieler – die Schlachten
   hier zählen wie Duelle der KI-Heere (GLQ.duell). Ergebnisse vor dem 10.12. enthalten den Erzfeind.
             node tools/balance.js report a.json b.json …   (Teilergebnisse zusammenfassen)
   Jeder Feldzug läuft in einem frisch geladenen Spiel – Läufe mit einem und mit mehreren Prozessen (JOBS) sind
   gleich (Fehlerrunde 10.12.). (Übernommen aus feature/voelker-schaerfen-zbd2, Patch.) */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');

function report(files) {
  const B = files.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))).flatMap(x => x.b);
  const facs = [...new Set(B.flatMap(b => [b.a, b.d]))].sort();
  const pct = (w, n) => (n ? ((100 * w) / n).toFixed(0).padStart(3) + ' %' : '   – ');
  const st = (L, f) => {
    let w = 0,
      n = 0;
    for (const b of L) {
      if (b.a === b.d) continue;
      if (b.a === f) (n++, (w += b.w));
      if (b.d === f) (n++, (w += 1 - b.w));
    }
    return [w, n];
  };
  console.log(`${B.length} Schlachten (ohne Spiegelpaare: ${B.filter(b => b.a !== b.d).length})`);
  const bands = [[1, 4], [5, 8], [9, 99]];
  console.log('Volk   gesamt      R1–4   R5–8   R9+');
  const tot = {};
  for (const f of facs) {
    const [w, n] = st(B, f);
    tot[f] = n ? w / n : 0.5;
    console.log(f.padEnd(5), pct(w, n), String(n).padStart(4), ...bands.map(([a, z]) => pct(...st(B.filter(b => b.r >= a && b.r <= z), f))));
  }
  const av = f => {
    const L = B.filter(b => b.va != null).flatMap(b => [b.a === f ? b.va : null, b.d === f ? b.vd : null]).filter(x => x != null);
    return L.length ? (L.reduce((a, x) => a + x, 0) / L.length).toFixed(1) : '–';
  };
  console.log('Heereswert im Schnitt: ' + facs.map(f => f + ' ' + av(f)).join(', '));
  console.log('\nPaare (Zeile gewinnt gegen Spalte):');
  console.log('      ' + facs.map(f => f.padStart(6)).join(''));
  for (const f of facs)
    console.log(
      f.padEnd(6) +
        facs
          .map(g => {
            if (f === g) return '     ·';
            const L = B.filter(b => (b.a === f && b.d === g) || (b.a === g && b.d === f));
            const w = L.reduce((s, b) => s + (b.a === f ? b.w : 1 - b.w), 0);
            return L.length ? ((100 * w) / L.length).toFixed(0).padStart(6) : '     –';
          })
          .join('')
    );
  /* Einheiten: Siegquote des Heeres mit der Einheit minus Siegquote des Volkes (in denselben Schlachten) */
  const U = {};
  for (const b of B) {
    if (b.a === b.d) continue;
    for (const [L, f, w] of [[b.ua, b.a, b.w], [b.ud, b.d, 1 - b.w]])
      for (const t of new Set(L)) {
        const o = (U[t] = U[t] || { f, n: 0, w: 0 });
        o.n++;
        o.w += w;
      }
  }
  const rows = Object.entries(U)
    .filter(([, o]) => o.n >= 25)
    .map(([t, o]) => ({ t, f: o.f, n: o.n, q: o.w / o.n, d: o.w / o.n - tot[o.f] }))
    .sort((a, b) => b.d - a.d);
  const nm = files.length && JSON.parse(fs.readFileSync(files[0], 'utf8')).names;
  const line = r => `${(r.t + ' ' + ((nm && nm[r.t]) || '')).padEnd(28)} ${r.f}  ${String(r.n).padStart(4)}  ${(r.q * 100).toFixed(0).padStart(3)} %  ${(r.d >= 0 ? '+' : '') + (r.d * 100).toFixed(0)}`;
  console.log('\nEinheiten über ihrem Volk (mind. 25 Schlachten):');
  rows.slice(0, 15).forEach(r => console.log(line(r)));
  console.log('\nEinheiten unter ihrem Volk:');
  rows.slice(-15).forEach(r => console.log(line(r)));
}
if (process.argv[2] === 'report') {
  report(process.argv.slice(3));
  process.exit(0);
}

const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const patch = (process.env.PATCH || '')
  .split(',')
  .filter(Boolean)
  .map(f => fs.readFileSync(f, 'utf8'))
  .join('\n');
const stub = `let __s=1;Math.random=()=>((__s=(Math.imul(__s,1103515245)+12345)>>>0)/4294967296);
const mkEl=()=>({get parentElement(){return mkEl()},addEventListener(){},getBoundingClientRect(){return{left:0,top:0,width:80,height:100}},innerHTML:'',textContent:'',hidden:false,style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},append(){},remove(){},setAttribute(){},querySelector(){return mkEl()},querySelectorAll(){return[]},animate(){},offsetWidth:0});
const els={};var CLICK;globalThis.document={currentScript:{src:'test'},getElementById:id=>els[id]||(els[id]=mkEl()),createElement:mkEl,createElementNS:mkEl,addEventListener:(t,f)=>{if(t==='click')CLICK=f}};
globalThis.setInterval=()=>0;globalThis.clearInterval=()=>0;globalThis.setTimeout=()=>0;globalThis.clearTimeout=()=>0;globalThis.performance={now:()=>0};`;
const bridge = `
globalThis.A = {
  seed: v => { __s = v >>> 0; },
  click: (a, v) => CLICK({ target: { closest: () => ({ dataset: { a, v } }) } }),
  S: () => S, U, FK,
  val: L => L.filter(u => !U[u.t].king).reduce((t, u) => t + (U[u.t].val || 1) * (MULT[u.s] || 1), 0),
  /* KI i (unten) gegen KI j (oben) auf einer Kopie der Karte – die Karte der Runde bleibt unverändert */
  fight: (i, j) => {
    const a = S.ai[i], b = S.ai[j];
    if (!a.army || !b.army || !a.army.length || !b.army.length) return null;
    const A0 = aiSide(a);
    const A1 = { ...A0, abs: 0, us: a.army.map(u => ({ ...u, pos: u.pos ? flipP(u.pos) : u.pos })) };
    const m = { ...S.map, mods: (S.map.mods || []).slice() };
    delete m._c; delete m._cl;
    /* KI gegen KI wie ein Duell im Spiel: der Erzfeind ist hier nicht stärker (33-glory.js, GLQ.duell) */
    if (typeof GLQ !== 'undefined') GLQ.duell = (GLQ.duell || 0) + 1;
    try { return battle(A1, aiSide(b), m, S.wx); } finally { if (typeof GLQ !== 'undefined') GLQ.duell--; }
  }
};`;
/* Jeder Feldzug in einem frisch geladenen Spiel: sonst erben spätere Feldzüge Zwischenspeicher der früheren (z. B.
   geschmiedete Gegenstände in RELI, die beim ersten Zugriff mit Zufall entstehen) – Läufe mit einem und mit mehreren
   Prozessen wichen deshalb voneinander ab (Fehlerrunde 10.12.). */
const ohneNem = process.env.NEM === '1' ? '' : 'nemAfter = function () {};';
const frisch = () => {
  const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
  vm.runInContext(`${stub}\n${game}\n${ohneNem}\n${patch}\n${bridge}`, ctx, { filename: 'balance' });
  return ctx.A;
};
let A = frisch();
const camps = +(process.argv[2] || 14),
  rounds = +(process.argv[3] || 10);
const [jk, jn] = (process.env.JOBS || '0/1').split('/').map(Number);
const FOCUS = process.env.FOCUS ? process.env.FOCUS.split(',') : null;
const seed0 = +(process.env.SEED || 4122026);
const FK = [...A.FK];
const out = { b: [], names: Object.fromEntries(Object.entries(A.U).map(([t, u]) => [t, u.n])) };
const t0 = Date.now();
for (let c = jk; c < camps; c += jn) {
  if (c !== jk) A = frisch();
  A.seed(seed0 + c * 131);
  A.click('restart');
  A.click('fac', FK[c % FK.length]);
  const S = A.S();
  for (let r = 0; r < rounds && S.phase !== 'over'; r++) {
    if (S.picks > 0) A.click('autoD');
    A.click('go', 'deploy');
    A.click('autoP');
    A.click('council');
    A.click('fight');
    const n = S.ai.length;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        if (FOCUS && !FOCUS.includes(S.ai[i].fac) && !FOCUS.includes(S.ai[j].fac)) continue;
        const res = A.fight(i, j);
        if (!res) continue;
        out.b.push({
          c,
          i,
          j,
          r: S.round,
          a: S.ai[i].fac,
          d: S.ai[j].fac,
          w: res.out === 'win' ? 1 : 0,
          tb: res.tb ? 1 : 0,
          dur: Math.round(res.dur || 0),
          ua: S.ai[i].army.filter(u => !A.U[u.t].king).map(u => u.t),
          ud: S.ai[j].army.filter(u => !A.U[u.t].king).map(u => u.t),
          va: A.val(S.ai[i].army),
          vd: A.val(S.ai[j].army)
        });
      }
    A.click('skip');
    if (S.tab && S.tab['']) S.tab[''].l = 0;
    A.click('next');
    if (S.phase === 'route') A.click('route' + S.ropts[0]);
  }
  process.stderr.write(`Feldzug ${c + 1}/${camps}: ${out.b.length} Schlachten, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
}
const f = process.env.OUT || `/tmp/bal_${jk}.json`;
fs.writeFileSync(f, JSON.stringify(out));
if (jn === 1) report([f]);
