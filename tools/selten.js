/* Seltene Mechaniken messen (Ideenliste Punkt 7, Priorität 13: „Mehr Ereignisse, die wenig genutzte Mechaniken in den
   Mittelpunkt rücken“ – zuerst messen, was selten vorkommt). Ändert nichts am Spiel.
   Spielt Feldzüge wie ein Spieler mit Autoknöpfen (Draft, Aufstellen, Kampf, erste Karte, erste Wahl im Ereignis) und zählt:
     Ereignisse   – welche gezogen werden (Hülle um evDraw) und welche nie
     Chronik      – Einträge je Art (Taten, Fehde, Erzfeind, Aufträge …)
     Heer         – Rollen und seltene Einheiten im eigenen Heer, Charaktere, Gegenstände
     Feldzug      – besondere Orte, Bosse, Schatzkarte, Drachenhort, Aufträge, Völker-Ruf …
     node tools/selten.js [feldzüge] [schlachten]       Standard 7 (je Volk einer), 16
     OFFS=<saat-versatz> JSON=<datei> */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const RD = process.env.RD || path.join(__dirname, '..', 'src');
const game = require('./lade').quelle(RD);
const stub = fs.readFileSync(path.join(__dirname, 'moral.js'), 'utf8').match(/const stub = `([\s\S]*?)`;/)[1];
const messung = `
const SZ = { ev: {}, chron: {}, rolle: {}, rare: 0, rareT: {}, chr: [], rel: [], orte: 0, boss: 0, felder: 0, flags: {}, runden: 0 };
evDraw = huelle('evDraw', evDraw, function (weiter, ...a) { const E = weiter(...a); if (E) SZ.ev[E.id] = (SZ.ev[E.id] || 0) + 1; return E; });
SZ.ok = {}; SZ.err = {}; SZ.grund = {};
globalThis.SZ = SZ;
/* je Runde: wäre das Ereignis ziehbar? Fehler in need/ok merken (evDraw schluckt sie) */
globalThis.SZpruef = () => {
  let X;
  try { X = evCtx(); } catch (e) { SZ.err.__ctx = e.message; return; }
  for (const id of Object.keys(EVT)) {
    const T = EVT[id];
    let g = '';
    try {
      if (T.need && !T.need(X)) g = 'need';
      else if (T.ok && !T.ok(X)) g = 'ok';
    } catch (e) { SZ.err[id] = e.message; g = 'fehler'; }
    if (!g) {
      let w = T.w || (T.need ? EVQ.wt : 1);
      for (const f of EVWF) w = f(id, T, X, w) ?? w;
      SZ.w = SZ.w || {}; SZ.w[id] = (SZ.w[id] || 0) + w;
      SZ.wSum = (SZ.wSum || 0) + w;
    }
    if (!g) SZ.ok[id] = (SZ.ok[id] || 0) + 1; else SZ.grund[id + ':' + g] = (SZ.grund[id + ':' + g] || 0) + 1;
  }
};
globalThis.SZrunde = () => {
  SZ.runden++;
  for (const u of S.units) { const r = ROLE[u.t] || '-'; SZ.rolle[r] = (SZ.rolle[r] || 0) + 1; if (U[u.t] && U[u.t].rare) { SZ.rare++; SZ.rareT[u.t] = 1; } }
  SZ.chr.push((S.chr || []).length + S.units.filter(u => u.ch).length);
  SZ.rel.push(S.stash.filter(s => s.type === 'rel').length + S.units.reduce((a, u) => a + Object.keys(u.eq || {}).length, 0));
  if (S.map && MAPS[S.map.i] && MAPS[S.map.i].site) SZ.orte++;
  SZ.felder++;
};
globalThis.SZende = () => {
  for (const e of S.chron || []) SZ.chron[e.k] = (SZ.chron[e.k] || 0) + 1;
  const f = (k, c) => (SZ.flags[k] = (SZ.flags[k] || 0) + (c ? 1 : 0));
  f('Schatzkarte', S.tmap); f('Drachenhort', S.hortOn); f('Erzfeind', S.nem); f('Boss besiegt', S.bossW); f('Auftrag', S.qR && Object.keys(S.qR).length);
  f('Völkerbund', S.vrBund && Object.keys(S.vrBund).length); f('Fehde', S.feh && Object.keys(S.feh).length); f('Gefährten-Meinung', S.gefMsg);
  f('Vermächtnis', S.erbDone); f('Hain-Modus', S.hainMode);
};
globalThis.SZevt = () => Object.keys(EVT);
`;
const N = +process.argv[2] || 7,
  NB = +process.argv[3] || 16;
const ctx = vm.createContext({ console: { log() {}, warn() {}, error() {} }, process: { exitCode: 0, env: {} }, URL });
vm.runInContext(`${stub}\n${game}\n${messung}\nglobalThis.__click=(a,v)=>CLICK({target:{closest:()=>({dataset:{a,v}})}});globalThis.__S=()=>S;globalThis.__FK=FK;globalThis.__seed=v=>{__s=v>>>0};`, ctx, { filename: 'selten' });
const t0 = Date.now();
for (let run = 0; run < N; run++) {
  const R = run + +(process.env.OFFS || 0);
  ctx.__seed(4242 + R * 101);
  ctx.__click('restart');
  ctx.__click('fac', ctx.__FK[R % ctx.__FK.length]);
  const S = ctx.__S();
  S.cfg.lives = 5;
  for (let r = 0; r < NB && S.phase !== 'over'; r++) {
    if (S.picks > 0) ctx.__click('autoD');
    ctx.SZrunde();
    ctx.SZpruef();
    ctx.__click('go', 'deploy');
    ctx.__click('autoP');
    ctx.__click('fight');
    ctx.__click('skip');
    if (S.tab['']) S.tab[''].l = 0;
    ctx.__click('next');
    if (S.evt) ctx.__click('evtPick', 0);
    if (S.phase === 'route') ctx.__click('route0');
  }
  ctx.SZende();
  process.stderr.write(`Feldzug ${run + 1}/${N} (${S.fac}) bis Schlacht ${S.round} – ${Math.round((Date.now() - t0) / 1000)} s\n`);
}
const Z = ctx.SZ,
  alle = ctx.SZevt(),
  nie = alle.filter(k => !Z.ev[k]),
  gez = Object.values(Z.ev).reduce((a, b) => a + b, 0);
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify({ ...Z, alle, N }));
const o = [];
o.push(`Feldzüge ${N}, Schlachten je Feldzug bis ${NB}, gespielte Runden ${Z.runden}`);
o.push(`\nEreignisse: ${alle.length} bekannt, ${gez} gezogen, ${nie.length} nie gezogen`);
o.push('  häufigste: ' + Object.entries(Z.ev).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(', '));
o.push('  nie: ' + nie.join(', '));
o.push('\nChronik je Art (Summe): ' + Object.entries(Z.chron).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
const rs = Object.values(Z.rolle).reduce((a, b) => a + b, 0);
o.push('\nRollen im eigenen Heer (Anteil über alle Runden): ' + Object.entries(Z.rolle).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((100 * v) / rs)} %`).join(', '));
o.push(`Seltene Einheiten: ${Z.rare} Regiment-Runden, ${Object.keys(Z.rareT).length} verschiedene`);
const avg = a => (a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '0');
o.push(`Charaktere im Schnitt ${avg(Z.chr)}, Gegenstände im Schnitt ${avg(Z.rel)}; besondere Orte ${Z.orte} von ${Z.felder} Schlachtfeldern`);
o.push('\nFeldzüge mit …: ' + Object.entries(Z.flags).map(([k, v]) => `${k} ${v}/${N}`).join(', '));
console.log(o.join('\n'));
